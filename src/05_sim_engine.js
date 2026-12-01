/* ============================================================================
   ElectroFluid CAD Pro — Motor de Simulação Multifísica
   (Elétrico + Curto-Circuito + CLP Ladder + Fluídico + Diagrama Trajeto-Passo)
   ============================================================================ */

(function () {
  "use strict";

  const DT_MS = 20;
  const MAX_STEP_HISTORY = 320;

  function makeInitialSimState() {
    return {
      running: false,
      paused: false,
      fault: null, // { message, wireIds: Set }
      timeMs: 0,
      speed: 1.0,
      compStates: {},
      wireStates: {},
      portStates: {},
      coilActive: {},
      timerDone: {},
      sensorActive: {},
      trippedTags: {},
      plc: {
        powered: false,
        previewActive: false,
        inputs: {},
        outputs: {},
        memory: {},
        manualInputs: {},
        manualOutputs: {},
        timers: {},
        counters: {},
        rungStates: [],
      },
      stepHistory: [],
    };
  }

  // ==================== UNION-FIND PARA GRAFOS DE REDE ====================

  class UnionFind {
    constructor(n) {
      this.parent = new Int32Array(n);
      for (let i = 0; i < n; i++) this.parent[i] = i;
    }
    find(x) {
      while (this.parent[x] !== x) {
        this.parent[x] = this.parent[this.parent[x]];
        x = this.parent[x];
      }
      return x;
    }
    union(a, b) {
      const ra = this.find(a);
      const rb = this.find(b);
      if (ra !== rb) this.parent[rb] = ra;
    }
  }

  function pointToSegDist(px, py, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - a.x, py - a.y);
    let t = ((px - a.x) * dx + (py - a.y) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
  }

  function pointTouchesWire(x, y, wire) {
    const pts = wire.points || [];
    for (let i = 0; i < pts.length - 1; i++) {
      if (pointToSegDist(x, y, pts[i], pts[i + 1]) <= 2.5) return true;
    }
    return false;
  }

  function parseSensors(str) {
    if (!str) return [];
    return String(str)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((part) => {
        const [tag, posStr] = part.split("@");
        return { tag: (tag || "").trim(), pos: Math.max(0, Math.min(100, Number(posStr ?? 0))) };
      })
      .filter((s) => s.tag);
  }

  // Constrói mapeamento de portas + fios por folha e domínio
  function buildDomainNetwork(sheet, domain) {
    const portNodes = []; // { key, comp, port, x, y }
    const portIndexByKey = {};
    const wires = (sheet.wires || []).filter((w) => w.domain === domain);

    (sheet.components || []).forEach((comp) => {
      const ports = window.CAD.getComponentPorts(comp);
      ports.forEach((p) => {
        if (p.domain !== domain) return;
        const key = `${comp.id}:${p.id}`;
        portIndexByKey[key] = portNodes.length;
        portNodes.push({ key, comp, port: p, x: p.x, y: p.y });
      });
    });

    const totalPorts = portNodes.length;
    const uf = new UnionFind(totalPorts + wires.length);

    // Liga fios aos pinos (por ID explícito ou proximidade) e fios a fios (junções / T)
    wires.forEach((w, wIdx) => {
      const wNode = totalPorts + wIdx;
      const pts = w.points || [];
      if (w.from && w.from.compId) {
        const idx = portIndexByKey[`${w.from.compId}:${w.from.portId}`];
        if (idx !== undefined) uf.union(wNode, idx);
      }
      if (w.to && w.to.compId) {
        const idx = portIndexByKey[`${w.to.compId}:${w.to.portId}`];
        if (idx !== undefined) uf.union(wNode, idx);
      }

      // Conexão geométrica pino <-> fio
      if (pts.length >= 2) {
        const p0 = pts[0];
        const pN = pts[pts.length - 1];
        for (let i = 0; i < totalPorts; i++) {
          const pn = portNodes[i];
          if (Math.hypot(pn.x - p0.x, pn.y - p0.y) <= 2.5 || Math.hypot(pn.x - pN.x, pn.y - pN.y) <= 2.5) {
            uf.union(wNode, i);
          }
        }
      }
    });

    // Junções explícitas e toques de extremidade em segmentos
    (sheet.junctions || []).forEach((j) => {
      if (j.domain !== domain) return;
      let firstWireNode = -1;
      wires.forEach((w, wIdx) => {
        if (pointTouchesWire(j.x, j.y, w)) {
          const wNode = totalPorts + wIdx;
          if (firstWireNode === -1) firstWireNode = wNode;
          else uf.union(firstWireNode, wNode);
        }
      });
    });

    for (let i = 0; i < wires.length; i++) {
      const ptsA = wires[i].points || [];
      if (ptsA.length < 2) continue;
      const ends = [ptsA[0], ptsA[ptsA.length - 1]];
      for (let j = i + 1; j < wires.length; j++) {
        for (const end of ends) {
          if (pointTouchesWire(end.x, end.y, wires[j])) {
            uf.union(totalPorts + i, totalPorts + j);
          }
        }
        const ptsB = wires[j].points || [];
        if (ptsB.length >= 2) {
          if (pointTouchesWire(ptsB[0].x, ptsB[0].y, wires[i]) || pointTouchesWire(ptsB[ptsB.length - 1].x, ptsB[ptsB.length - 1].y, wires[i])) {
            uf.union(totalPorts + i, totalPorts + j);
          }
        }
      }
    }

    return { portNodes, portIndexByKey, wires, totalPorts, uf };
  }

  // ==================== MOTOR DE SIMULAÇÃO ====================

  const SIM = {
    simState: makeInitialSimState(),
    _timerHandle: null,
    _listeners: [],

    onUpdate(fn) {
      if (typeof fn === "function") this._listeners.push(fn);
    },

    _emit(kind) {
      this._listeners.forEach((fn) => {
        try {
          fn(kind || "tick");
        } catch (err) {
          console.error(err);
        }
      });
    },

    isRunningOrPaused() {
      return this.simState.running || this.simState.paused;
    },

    start() {
      if (this.simState.fault) {
        this.reset();
      }
      if (!this.simState.running && !this.simState.paused) {
        this._initAllCompStates();
      }
      this.simState.running = true;
      this.simState.paused = false;
      this._startLoop();
      this._emit("status");
    },

    pause() {
      if (!this.simState.running) return;
      this.simState.running = false;
      this.simState.paused = true;
      this._stopLoop();
      this._emit("status");
    },

    stop() {
      this._stopLoop();
      if (window.CAD) window.CAD._activeSimPress = null;
      this.reset();
      this._emit("status");
    },

    stepOnce() {
      if (!this.simState.running && !this.simState.paused) {
        this._initAllCompStates();
        this.simState.paused = true;
      }
      if (this.simState.fault) return;
      this.step(DT_MS);
      this._emit("tick");
    },

    setSpeed(mult) {
      this.simState.speed = Math.max(0.1, Number(mult) || 1.0);
      this._emit("status");
    },

    clearHistory() {
      this.simState.stepHistory = [];
      this._emit("tick");
    },

    reset() {
      const speed = this.simState.speed;
      this.simState = makeInitialSimState();
      this.simState.speed = speed;
      this._initAllCompStates();
      if (window.CAD) {
        window.CAD._activeSimPress = null;
        window.CAD._liveCache = null;
        if (window.CAD.tooltip) window.CAD.tooltip.hidden = true;
        if (typeof window.CAD.render === "function") {
          window.CAD.render();
        } else if (typeof window.CAD.renderLive === "function") {
          window.CAD.renderLive();
        }
      }
    },

    _startLoop() {
      this._stopLoop();
      this._timerHandle = setInterval(() => {
        if (!this.simState.running || this.simState.fault) return;
        this.step(DT_MS * this.simState.speed);
      }, DT_MS);
    },

    _stopLoop() {
      if (this._timerHandle) {
        clearInterval(this._timerHandle);
        this._timerHandle = null;
      }
    },

    _initAllCompStates() {
      const proj = window.CAD ? window.CAD.project : null;
      if (!proj) return;
      proj.sheets.forEach((sh) => {
        sh.components.forEach((c) => {
          if (!this.simState.compStates[c.id]) {
            const isBreaker = c.type === "el_brk_1p" || c.type === "el_brk_3p";
            const isValve = c.type.startsWith("pn_v") || c.type.startsWith("hy_v");
            const initialLatched = !!c.props?.latched;
            this.simState.compStates[c.id] = {
              closed: isBreaker ? c.props?.closed !== false : false,
              open: false,
              active: false,
              powered: false,
              tripped: !!c.props?.tripped,
              blown: !!c.props?.blown,
              pressed: initialLatched,
              latched: initialLatched,
              manualPressed: isValve ? initialLatched : false,
              pos: 0,
              spoolPos: isValve && initialLatched ? 0 : 1,
              angle: 0,
              dir: "STOP",
              mode: "STOP",
              freqHz: 0,
              rpm: 0,
              elapsedMs: 0,
              done: false,
              wasEnergized: false,
              energized: false,
              pressurized: false,
              pressure: 0,
              pA: 0,
              pB: 0,
              leftActive: false,
              rightActive: false,
              exhausting: false,
              relieving: false,
              ballPos: "center",
              valuePct: c.type === "el_potentiometer" ? Number(c.props?.valuePct ?? 50) : undefined,
              diStates: c.type === "el_vfd_weg" ? { DI1: false, DI2: false, DI3: false, DI4: false } : undefined,
              ai1RawPct: 0,
              ai1SignalLabel:
                c.props?.ai1Mode === "4-20mA"
                  ? "4.0 mA"
                  : c.props?.ai1Mode === "0-20mA"
                  ? "0.0 mA"
                  : "0.00 V",
              refFreqHz: 0,
              outFreqHz: 0,
              signedFreqHz: 0,
              outDir: "STOP",
              currentA: 0,
              aoValue: 0,
              aoLabel: "0.00 V (0%)",
              doActive: false,
              doRelayLabel: "C↔NF (OFF)",
              vfdStatus: "DESENERGIZADO",
              fault: false,
              faultReason: "",
              _prevReset: false,
            };
          }
        });
      });
    },

    // ==================== INTERAÇÃO DIRETA NA SIMULAÇÃO ====================

    isInteractiveType(type) {
      return [
        "el_btn_no",
        "el_btn_nc",
        "el_btn_double",
        "el_btn_emerg",
        "el_sel_switch",
        "el_brk_1p",
        "el_brk_3p",
        "el_overload",
        "el_potentiometer",
        "pn_v32_nc",
        "pn_v32_na",
        "pn_v52",
        "pn_v53",
        "hy_v42",
        "hy_v43",
      ].includes(type);
    },

    setPotentiometerValue(comp, pct) {
      if (!comp || comp.type !== "el_potentiometer") return;
      const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      if (!comp.props) comp.props = {};
      comp.props.valuePct = clamped;
      const st = this.simState.compStates[comp.id] || (this.simState.compStates[comp.id] = {});
      st.valuePct = clamped;

      if (this.simState.paused && !this.simState.fault) {
        this.step(0);
      } else if (window.CAD) {
        if (this.simState.running) this.step(0);
        else window.CAD.renderLive();
      }
      this._emit("tick");
    },

    handlePointerDown(comp, shiftKey) {
      if (!comp) return;
      const st = this.simState.compStates[comp.id] || (this.simState.compStates[comp.id] = {});
      const t = comp.type;

      if (t === "el_btn_no" || t === "el_btn_nc" || t === "el_btn_double") {
        if (shiftKey) {
          st.latched = !st.latched;
          st.pressed = st.latched;
        } else {
          st.pressed = true;
        }
      } else if (t === "el_btn_emerg" || t === "el_sel_switch") {
        st.latched = !st.latched;
        st.pressed = st.latched;
      } else if (t === "el_brk_1p" || t === "el_brk_3p") {
        if (st.tripped) {
          st.tripped = false;
          st.closed = true;
        } else {
          st.closed = !st.closed;
        }
      } else if (t === "el_overload") {
        st.tripped = !st.tripped;
      } else if (t.startsWith("pn_v") || t.startsWith("hy_v")) {
        const props = comp.props || {};
        if (props.leftActuation === "manual_lever" || shiftKey) {
          st.latched = !st.latched;
          st.manualPressed = st.latched;
        } else {
          st.manualPressed = true;
        }
      }

      if (this.simState.paused && !this.simState.fault) {
        this.step(0);
      } else if (window.CAD) {
        window.CAD.renderLive();
      }
      this._emit("tick");
    },

    handlePointerUp(comp) {
      if (!comp) return;
      const st = this.simState.compStates[comp.id];
      if (!st) return;
      const t = comp.type;
      if ((t === "el_btn_no" || t === "el_btn_nc" || t === "el_btn_double") && !st.latched) {
        st.pressed = false;
      }
      if ((t.startsWith("pn_v") || t.startsWith("hy_v")) && !st.latched) {
        st.manualPressed = false;
      }
      if (this.simState.paused && !this.simState.fault) {
        this.step(0);
      } else if (window.CAD) {
        window.CAD.renderLive();
      }
      this._emit("tick");
    },

    // ==================== PASSO DETERMINÍSTICO ====================

    step(dtMs) {
      const proj = window.CAD ? window.CAD.project : null;
      if (!proj) return;
      this._initAllCompStates();
      this.simState.timeMs += dtMs;

      // 1. Atualiza estado de sensores de régua (baseado na posição atual dos cilindros)
      this._updateSensorStates(proj);

      // 2. Solver Elétrico (multi-iteração para convergência de selos e contatos)
      this._solveElectric(proj, dtMs);
      if (this.simState.fault) {
        this.simState.running = false;
        this.simState.paused = true;
        this._stopLoop();
        if (window.CAD) window.CAD.renderLive();
        this._emit("fault");
        return;
      }

      // 3. Runtime CLP Ladder
      this._solvePLC(proj, dtMs);

      // Re-executa elétrico brevemente caso o CLP tenha ligado alguma saída Q0.x neste scan
      this._solveElectric(proj, 0);

      // 4. Solver Fluídico (Pneumática + Hidráulica)
      this._solveFluid(proj, dtMs);

      // 5. Atualiza novamente sensores após deslocamento dos cilindros
      this._updateSensorStates(proj);

      // 6. Registra histórico Trajeto-Passo
      if (dtMs > 0) {
        this._recordStepHistory(proj);
      }

      if (window.CAD) window.CAD.renderLive();
      this._emit("tick");
    },

    _updateSensorStates(proj) {
      const active = {};
      proj.sheets.forEach((sh) => {
        sh.components.forEach((c) => {
          if (c.type === "pn_cyl_single" || c.type === "pn_cyl_double" || c.type === "hy_cyl_double") {
            const st = this.simState.compStates[c.id] || { pos: 0 };
            const pct = (st.pos || 0) * 100;
            const sensors = parseSensors(c.props?.sensors);
            sensors.forEach((s) => {
              if (Math.abs(pct - s.pos) <= 4) {
                active[s.tag] = true;
              }
            });
          }
        });
      });
      this.simState.sensorActive = active;

      // Espelha nos símbolos de fim de curso / sensores 3 fios
      proj.sheets.forEach((sh) => {
        sh.components.forEach((c) => {
          if (c.type === "el_limit_no" || c.type === "el_limit_nc" || c.type === "el_sensor_3w") {
            const st = this.simState.compStates[c.id];
            st.active = !!active[(c.tag || "").trim()];
          }
        });
      });
    },

    // ==================== SOLVER ELÉTRICO ====================

    _solveElectric(proj, dtMs) {
      // Atualiza estado de relés térmicos disparados por TAG
      const trippedTags = {};
      proj.sheets.forEach((sh) => {
        sh.components.forEach((c) => {
          if (c.type === "el_overload") {
            const st = this.simState.compStates[c.id];
            if (st.tripped && c.tag) trippedTags[c.tag.trim()] = true;
          }
        });
      });
      this.simState.trippedTags = trippedTags;

      // Constrói redes por folha uma vez por passo
      const sheetNets = proj.sheets.map((sh) => ({
        sheet: sh,
        net: buildDomainNetwork(sh, "electric"),
      }));

      // Função pura para calcular próximo degrau da rampa do inversor WEG
      const computeVfdRamp = (st, props, targetSignedHz, dt) => {
        const minHz = Math.max(0, Number(props.p133MinHz ?? 3.0));
        const maxHz = Math.max(minHz + 0.1, Number(props.p134MaxHz ?? 60.0));
        const ramp2 = !!st._ramp2Active;
        const tAcc = Math.max(0.1, Number(ramp2 ? props.p102Accel2Sec : props.p100AccelSec) || 3.0);
        const tDec = Math.max(0.1, Number(ramp2 ? props.p103Decel2Sec : props.p101DecelSec) || 3.0);
        const rateAcc = maxHz / tAcc;
        const rateDec = maxHz / tDec;

        let cur = Number(st.signedFreqHz || 0);
        if (!st.powered || st.fault) {
          return 0;
        }
        if (dt <= 0) return cur;

        let dtRem = dt / 1000;
        // Se houver inversão de sentido, primeiro desacelera até 0 Hz com P101
        if (cur !== 0 && targetSignedHz !== 0 && Math.sign(cur) !== Math.sign(targetSignedHz)) {
          const toZero = Math.abs(cur);
          const decStep = rateDec * dtRem;
          if (decStep >= toZero) {
            dtRem -= toZero / rateDec;
            cur = 0;
          } else {
            return cur - Math.sign(cur) * decStep;
          }
        }

        const diff = targetSignedHz - cur;
        if (Math.abs(diff) <= 1e-4) return targetSignedHz;
        const accelerating = Math.abs(targetSignedHz) > Math.abs(cur);
        const rate = accelerating ? rateAcc : rateDec;
        const stepHz = rate * dtRem;
        if (Math.abs(diff) <= stepHz) return targetSignedHz;
        return cur + Math.sign(diff) * stepHz;
      };

      const vfdPendingCommits = new Map();
      let prevDoSig = "";

      // Loop de convergência para contatos/bobinas e relé DO1 (máx 4 iterações)
      for (let iter = 0; iter < 4; iter++) {
        const prevCoils = JSON.stringify(this.simState.coilActive);
        const nextCoils = {};
        const nextVfdDo = {};
        vfdPendingCommits.clear();

        for (const { sheet, net } of sheetNets) {
          const { portNodes, portIndexByKey, wires, totalPorts, uf } = net;
          const dynamicUF = new UnionFind(uf.parent.length);
          dynamicUF.parent.set(uf.parent);

          const unionPorts = (compId, pA, pB) => {
            const ia = portIndexByKey[`${compId}:${pA}`];
            const ib = portIndexByKey[`${compId}:${pB}`];
            if (ia !== undefined && ib !== undefined) dynamicUF.union(ia, ib);
          };

          // Fecha arestas condutivas dos dispositivos de manobra/contatos
          (sheet.components || []).forEach((c) => {
            const st = this.simState.compStates[c.id];
            const tag = (c.tag || "").trim();
            switch (c.type) {
              case "el_brk_1p":
                if (st.closed && !st.tripped) unionPorts(c.id, "1", "2");
                break;
              case "el_brk_3p":
                if (st.closed && !st.tripped) {
                  unionPorts(c.id, "1", "2");
                  unionPorts(c.id, "3", "4");
                  unionPorts(c.id, "5", "6");
                }
                break;
              case "el_fuse":
                if (!st.blown) unionPorts(c.id, "1", "2");
                break;
              case "el_overload":
                unionPorts(c.id, "1", "2");
                unionPorts(c.id, "3", "4");
                unionPorts(c.id, "5", "6");
                if (st.tripped) unionPorts(c.id, "97", "98");
                else unionPorts(c.id, "95", "96");
                break;
              case "el_ol_nc":
                st.tripped = !!trippedTags[tag];
                if (!st.tripped) unionPorts(c.id, "95", "96");
                break;
              case "el_ol_no":
                st.tripped = !!trippedTags[tag];
                if (st.tripped) unionPorts(c.id, "97", "98");
                break;
              case "el_btn_no":
              case "el_sel_switch":
                if (st.pressed || st.latched) unionPorts(c.id, "3", "4");
                break;
              case "el_btn_nc":
              case "el_btn_emerg":
                if (!(st.pressed || st.latched)) unionPorts(c.id, "1", "2");
                break;
              case "el_btn_double":
                if (st.pressed) unionPorts(c.id, "3", "4");
                else unionPorts(c.id, "1", "2");
                break;
              case "el_limit_no":
                if (st.active) unionPorts(c.id, "13", "14");
                break;
              case "el_limit_nc":
                if (!st.active) unionPorts(c.id, "21", "22");
                break;
              case "el_contact_no":
                st.closed = !!this.simState.coilActive[tag];
                if (st.closed) unionPorts(c.id, "13", "14");
                break;
              case "el_contact_nc":
                st.open = !!this.simState.coilActive[tag];
                if (!st.open) unionPorts(c.id, "21", "22");
                break;
              case "el_contact_ton_no":
                st.closed = !!this.simState.timerDone[tag];
                if (st.closed) unionPorts(c.id, "17", "18");
                break;
              case "el_contact_ton_nc":
                st.open = !!this.simState.timerDone[tag];
                if (!st.open) unionPorts(c.id, "15", "16");
                break;
              case "el_contact_3p":
                st.closed = !!this.simState.coilActive[tag];
                if (st.closed) {
                  unionPorts(c.id, "1", "2");
                  unionPorts(c.id, "3", "4");
                  unionPorts(c.id, "5", "6");
                }
                break;
              case "el_vfd_weg":
                if (st.doActive) unionPorts(c.id, "DO1_C", "DO1_NA");
                else unionPorts(c.id, "DO1_C", "DO1_NF");
                break;
            }
          });

          // Injeta potenciais em raízes do grafo
          const rootPotentials = new Map(); // root -> Set<string>
          const addPot = (portIdx, pot) => {
            if (portIdx === undefined) return;
            const r = dynamicUF.find(portIdx);
            if (!rootPotentials.has(r)) rootPotentials.set(r, new Set());
            rootPotentials.get(r).add(pot);
          };

          (sheet.components || []).forEach((c) => {
            const st = this.simState.compStates[c.id];
            switch (c.type) {
              case "el_src_l1":
                addPot(portIndexByKey[`${c.id}:L1`], "L1");
                st.energized = true;
                break;
              case "el_src_l2":
                addPot(portIndexByKey[`${c.id}:L2`], "L2");
                st.energized = true;
                break;
              case "el_src_l3":
                addPot(portIndexByKey[`${c.id}:L3`], "L3");
                st.energized = true;
                break;
              case "el_src_3p":
                addPot(portIndexByKey[`${c.id}:L1`], "L1");
                addPot(portIndexByKey[`${c.id}:L2`], "L2");
                addPot(portIndexByKey[`${c.id}:L3`], "L3");
                addPot(portIndexByKey[`${c.id}:PE`], "PE");
                st.energized = true;
                break;
              case "el_src_n":
                addPot(portIndexByKey[`${c.id}:N`], "N");
                st.energized = true;
                break;
              case "el_src_pe":
                addPot(portIndexByKey[`${c.id}:PE`], "PE");
                break;
              case "el_src_24v":
                addPot(portIndexByKey[`${c.id}:P24`], "P24");
                st.energized = true;
                break;
              case "el_src_0v":
                addPot(portIndexByKey[`${c.id}:0V`], "0V");
                st.energized = true;
                break;
            }
          });

          const getPortPots = (compId, portId) => {
            const idx = portIndexByKey[`${compId}:${portId}`];
            if (idx === undefined) return null;
            return rootPotentials.get(dynamicUF.find(idx)) || null;
          };

          // Inversores WEG: verifica alimentação trifásica e injeta barramentos auxiliares +24V / 0V / +10V / GND
          (sheet.components || []).forEach((c) => {
            if (c.type !== "el_vfd_weg") return;
            const st = this.simState.compStates[c.id];
            const pL1 = getPortPots(c.id, "L1");
            const pL2 = getPortPots(c.id, "L2");
            const pL3 = getPortPots(c.id, "L3");
            const f1 = pL1 ? ["L1", "L2", "L3"].find((x) => pL1.has(x)) : null;
            const f2 = pL2 ? ["L1", "L2", "L3"].find((x) => pL2.has(x)) : null;
            const f3 = pL3 ? ["L1", "L2", "L3"].find((x) => pL3.has(x)) : null;
            const present = [f1, f2, f3].filter(Boolean);
            st.powered = present.length === 3 && new Set(present).size === 3;
            st.energized = st.powered;
            if (present.length > 0 && !st.powered) {
              st.fault = true;
              st.faultReason = "Falta de fase na entrada do inversor";
            }
            if (st.powered) {
              addPot(portIndexByKey[`${c.id}:GND`], "AGND");
              addPot(portIndexByKey[`${c.id}:GND_A`], "AGND");
              addPot(portIndexByKey[`${c.id}:P10V`], "P10V");
            }
          });

          // Sensores 3 fios, CLP e Potenciômetros
          const analogRootPct = new Map();
          (sheet.components || []).forEach((c) => {
            const st = this.simState.compStates[c.id];
            if (c.type === "el_sensor_3w") {
              const p24 = rootPotentials.get(dynamicUF.find(portIndexByKey[`${c.id}:P24`]));
              const p0v = rootPotentials.get(dynamicUF.find(portIndexByKey[`${c.id}:0V`]));
              st.powered = !!(p24 && p24.has("P24") && p0v && p0v.has("0V"));
              if (st.powered && st.active) {
                addPot(portIndexByKey[`${c.id}:OUT`], "P24");
              }
            } else if (c.type === "plc_compact") {
              const p24 = rootPotentials.get(dynamicUF.find(portIndexByKey[`${c.id}:P24`]));
              const p0v = rootPotentials.get(dynamicUF.find(portIndexByKey[`${c.id}:0V`]));
              st.powered = !!(p24 && p24.has("P24") && p0v && p0v.has("0V"));
              if (st.powered) {
                for (let q = 0; q < 8; q++) {
                  const qAddr = "Q0." + q;
                  if (this.simState.plc.outputs[qAddr]) {
                    addPot(portIndexByKey[`${c.id}:${qAddr}`], "P24");
                  }
                }
              }
            } else if (c.type === "el_potentiometer") {
              const p10 = getPortPots(c.id, "P10V");
              const pGnd = getPortPots(c.id, "GND");
              const aiIdx = portIndexByKey[`${c.id}:AI1`];
              const sigMode = c.props?.signalMode || "0-10V";
              const isCurrPot = sigMode === "4-20mA" || sigMode === "0-20mA";
              const hasTop = !!(p10 && (p10.has("P10V") || p10.has("P24")));
              const hasBot = !!(pGnd && (pGnd.has("AGND") || pGnd.has("0V")));
              let connectedToVfdCurr = false;
              if (isCurrPot && aiIdx !== undefined) {
                const rAi = dynamicUF.find(aiIdx);
                for (const shComp of sheet.components || []) {
                  if (shComp.type === "el_vfd_weg" && this.simState.compStates[shComp.id]?.powered) {
                    const vfdI = portIndexByKey[`${shComp.id}:AI1_I`];
                    if (vfdI !== undefined && dynamicUF.find(vfdI) === rAi) {
                      connectedToVfdCurr = true;
                      break;
                    }
                  }
                }
              }
              const valPct = Math.max(0, Math.min(100, Number(c.props?.valuePct ?? st.valuePct ?? 50)));
              st.valuePct = valPct;
              st.powered = hasBot && (hasTop || connectedToVfdCurr);
              st.energized = st.powered;
              if (st.powered && aiIdx !== undefined) {
                const rAi = dynamicUF.find(aiIdx);
                analogRootPct.set(rAi, { pct: valPct, mode: sigMode });
                addPot(aiIdx, "AI1");
              }
            }
          });

          // Avalia Inversores WEG (DI1..DI4, AI1 V/I, rampa prévia, DO1 relé e saída U/V/W)
          const vfdRootDrive = new Map();
          (sheet.components || []).forEach((c) => {
            if (c.type !== "el_vfd_weg") return;
            const st = this.simState.compStates[c.id];
            const props = c.props || {};
            const diStates = { DI1: false, DI2: false, DI3: false, DI4: false };
            ["DI1", "DI2", "DI3", "DI4"].forEach((k) => {
              const pots = getPortPots(c.id, k);
              diStates[k] = !!(st.powered && pots && (pots.has("AGND") || pots.has("P24")));
            });
            st.diStates = diStates;

            const hasFunc = (fn) =>
              (props.di1Func === fn && diStates.DI1) ||
              (props.di2Func === fn && diStates.DI2) ||
              (props.di3Func === fn && diStates.DI3) ||
              (props.di4Func === fn && diStates.DI4);

            const resetIn = hasFunc("RESET");
            if (resetIn && !st._prevReset && st.powered) {
              st.fault = false;
              st.faultReason = "";
            }
            st._prevReset = resetIn;

            const aiMode = props.ai1Mode === "4-20mA" || props.ai1Mode === "0-20mA" ? props.ai1Mode : "0-10V";
            const isCurrMode = aiMode === "4-20mA" || aiMode === "0-20mA";
            const aiPortId = isCurrMode ? "AI1_I" : "AI1";
            const aiIdx = portIndexByKey[`${c.id}:${aiPortId}`];
            const sigObj = aiIdx !== undefined ? analogRootPct.get(dynamicUF.find(aiIdx)) : null;
            let rawAnalog = 0;
            if (st.powered && sigObj !== null && sigObj !== undefined) {
              const srcPct = typeof sigObj === "object" ? Number(sigObj.pct || 0) : Number(sigObj || 0);
              const srcMode = typeof sigObj === "object" ? sigObj.mode || "0-10V" : "0-10V";
              if (isCurrMode) {
                const ma = srcMode === "4-20mA" ? 4 + (srcPct / 100) * 16 : (srcPct / 100) * 20;
                rawAnalog =
                  aiMode === "4-20mA"
                    ? Math.max(0, Math.min(100, ((ma - 4) / 16) * 100))
                    : Math.max(0, Math.min(100, (ma / 20) * 100));
              } else {
                rawAnalog = srcPct;
              }
            }
            const gain = Number(props.ai1Gain ?? 1.0);
            const offset = Number(props.ai1Offset ?? 0.0);
            const scaledPct = st.powered ? Math.max(0, Math.min(100, rawAnalog * gain + offset)) : 0;
            st.ai1RawPct = scaledPct;
            st.ai1SignalLabel = isCurrMode
              ? `${(aiMode === "4-20mA" ? 4 + (scaledPct / 100) * 16 : (scaledPct / 100) * 20).toFixed(1)} mA`
              : `${(scaledPct / 10).toFixed(2)} V`;

            const minHz = Math.max(0, Number(props.p133MinHz ?? 3.0));
            const maxHz = Math.max(minHz + 0.1, Number(props.p134MaxHz ?? 60.0));
            const clampHz = (v) => Math.max(minHz, Math.min(maxHz, v));

            const diFuncs = [props.di1Func, props.di2Func, props.di3Func, props.di4Func];
            const runAssigned = diFuncs.some((f) => f === "RUN_STOP" || f === "FWD_ONLY" || f === "REV_ONLY");
            const fwdOnlyIn = hasFunc("FWD_ONLY");
            const revOnlyIn = hasFunc("REV_ONLY");
            const diRun = runAssigned ? hasFunc("RUN_STOP") || fwdOnlyIn || revOnlyIn : false;
            const runCmd = diRun || !!props.hmiRun;
            const jogCmd = hasFunc("JOG");
            st._ramp2Active = hasFunc("RAMP2");

            const baseCw = props.direction !== "CCW";
            const revActive = hasFunc("REV");
            let isCw = revActive ? !baseCw : baseCw;
            if (fwdOnlyIn && !revOnlyIn) isCw = true;
            else if (revOnlyIn && !fwdOnlyIn) isCw = false;
            const dirSign = isCw ? 1 : -1;

            let refHz = 0;
            if (st.powered && !st.fault) {
              if (jogCmd) {
                refHz = clampHz(Number(props.jogHz ?? 5.0));
              } else if (runCmd) {
                if (props.refSource === "HMI") {
                  refHz = clampHz(Number(props.hmiFreqHz ?? 45.0));
                } else if (props.refSource === "MULTISPEED") {
                  const idxMs = (hasFunc("MS_B0") ? 1 : 0) + (hasFunc("MS_B1") ? 2 : 0);
                  const msArr = [
                    Number(props.p121Hz ?? 15),
                    Number(props.p122Hz ?? 30),
                    Number(props.p123Hz ?? 45),
                    Number(props.p124Hz ?? 60),
                  ];
                  refHz = clampHz(msArr[idxMs] || 15);
                } else {
                  refHz = clampHz(minHz + (scaledPct / 100) * (maxHz - minHz));
                }
              }
            }

            const targetSignedHz = (jogCmd || runCmd) && st.powered && !st.fault ? dirSign * refHz : 0;
            const nextSigned = computeVfdRamp(st, props, targetSignedHz, dtMs);
            const nextOutHz = Math.abs(nextSigned);
            const nextDir = nextSigned > 0.05 ? "CW" : nextSigned < -0.05 ? "CCW" : "STOP";
            const nextRpm = Math.round((Number(props.nomRpm || 1750) * nextOutHz) / 60);
            const nextCurr = nextOutHz > 0.05 ? +(Number(props.nomCurrentA || 6.2) * (0.28 + 0.72 * (nextOutHz / maxHz))).toFixed(1) : 0;

            let vfdStatus = "DESENERGIZADO";
            if (st.fault) vfdStatus = "FALHA";
            else if (st.powered) {
              if (nextOutHz <= 0.05 && Math.abs(targetSignedHz) <= 0.05) vfdStatus = "PRONTO";
              else if (jogCmd && nextOutHz > 0.05) vfdStatus = "JOG";
              else if (Math.abs(nextSigned - targetSignedHz) > 0.15) {
                const decel =
                  Math.abs(targetSignedHz) < Math.abs(nextSigned) ||
                  (targetSignedHz !== 0 && Math.sign(targetSignedHz) !== Math.sign(nextSigned));
                vfdStatus = decel ? "DESACELERANDO" : "ACELERANDO";
              } else {
                vfdStatus = "EXECUTANDO";
              }
            }

            const aoFrac =
              props.aoMode === "CURRENT"
                ? Math.min(1, nextCurr / Math.max(0.1, Number(props.nomCurrentA || 6.2)))
                : Math.min(1, nextOutHz / maxHz);
            const aoVal = +(aoFrac * 10).toFixed(2);
            const atSpeed = st.powered && !st.fault && nextOutHz > 0.05 && Math.abs(Math.abs(nextSigned) - Math.abs(targetSignedHz)) <= 0.25;
            const doOn =
              props.doMode === "FAULT"
                ? !!st.fault
                : props.doMode === "READY"
                ? st.powered && !st.fault
                : props.doMode === "AT_SPEED"
                ? atSpeed
                : nextOutHz > 0.05;

            st.doActive = doOn;
            nextVfdDo[c.id] = doOn;

            vfdPendingCommits.set(c.id, {
              refFreqHz: refHz,
              signedFreqHz: nextSigned,
              outFreqHz: nextOutHz,
              outDir: nextDir,
              rpm: nextRpm,
              currentA: nextCurr,
              vfdStatus,
              aoValue: aoVal,
              aoLabel: `${aoVal.toFixed(2)} V (${Math.round(aoFrac * 100)}%)`,
              doActive: doOn,
              doRelayLabel: doOn ? "C↔NA (ON)" : "C↔NF (OFF)",
            });

            if (st.powered && nextOutHz > 0.05) {
              const info = { freqHz: nextOutHz, dir: nextDir, vfdId: c.id };
              ["U", "V", "W"].forEach((pid) => {
                const idx = portIndexByKey[`${c.id}:${pid}`];
                if (idx !== undefined) {
                  addPot(idx, "VFD_" + pid);
                  vfdRootDrive.set(dynamicUF.find(idx), info);
                }
              });
            }
          });

          // Verifica Curto-Circuito em qualquer nó
          for (const [root, pots] of rootPotentials.entries()) {
            const short24 = pots.has("P24") && pots.has("0V");
            const short10 = pots.has("P10V") && pots.has("AGND");
            const acPots = ["L1", "L2", "L3", "N", "PE"].filter((x) => pots.has(x));
            const vfdPots = ["VFD_U", "VFD_V", "VFD_W"].filter((x) => pots.has(x));
            const shortAC = acPots.length >= 2 || vfdPots.length >= 2 || (vfdPots.length >= 1 && acPots.length >= 1);
            if (short24 || short10 || shortAC) {
              const badWires = new Set();
              wires.forEach((w, idx) => {
                if (dynamicUF.find(totalPorts + idx) === root) {
                  badWires.add(w.id);
                  this.simState.wireStates[w.id] = { energized: true, shortCircuit: true, potential: "FAULT" };
                }
              });
              // Desarma proteções da folha
              (sheet.components || []).forEach((c) => {
                if (c.type === "el_brk_1p" || c.type === "el_brk_3p") {
                  this.simState.compStates[c.id].tripped = true;
                  this.simState.compStates[c.id].closed = false;
                } else if (c.type === "el_fuse") {
                  this.simState.compStates[c.id].blown = true;
                } else if (c.type === "el_vfd_weg") {
                  this.simState.compStates[c.id].fault = true;
                  this.simState.compStates[c.id].faultReason = "Curto-circuito na saída";
                  this.simState.compStates[c.id].outFreqHz = 0;
                  this.simState.compStates[c.id].signedFreqHz = 0;
                  this.simState.compStates[c.id].vfdStatus = "FALHA";
                  this.simState.compStates[c.id].doActive = c.props?.doMode === "FAULT";
                }
              });
              const joined = acPots.concat(vfdPots);
              const desc = short24
                ? "+24VCC ligado diretamente em 0V"
                : short10
                ? "+10V do inversor ligado diretamente em GND"
                : `Curto entre potenciais (${joined.join(" ↔ ")})`;
              this.simState.fault = {
                message: `${desc} na ${sheet.name}. Proteção desarmada!`,
                wireIds: badWires,
              };
              return;
            }
          }

          // Salva estados dos fios e portas
          wires.forEach((w, idx) => {
            const pots = rootPotentials.get(dynamicUF.find(totalPorts + idx));
            let pot = null;
            if (pots && pots.size) {
              pot = pots.values().next().value;
            }
            this.simState.wireStates[w.id] = {
              energized: !!pot,
              potential: pot,
              shortCircuit: false,
            };
          });

          portNodes.forEach((pn, idx) => {
            const pots = rootPotentials.get(dynamicUF.find(idx));
            this.simState.portStates[pn.key] = {
              potential: pots && pots.size ? pots.values().next().value : null,
            };
          });

          // Avalia bobinas e cargas
          const validPair = (pA, pB) => {
            if (!pA || !pB || !pA.size || !pB.size) return false;
            if ((pA.has("P24") && pB.has("0V")) || (pA.has("0V") && pB.has("P24"))) return true;
            const ac = ["L1", "L2", "L3", "N"];
            for (const a of pA) {
              for (const b of pB) {
                if (a !== b && ac.includes(a) && ac.includes(b)) return true;
              }
            }
            return false;
          };

          (sheet.components || []).forEach((c) => {
            const st = this.simState.compStates[c.id];
            const tag = (c.tag || "").trim();

            if (c.type === "el_coil_k" || c.type === "el_coil_y") {
              const on = validPair(getPortPots(c.id, "A1"), getPortPots(c.id, "A2"));
              st.energized = on;
              if (on && tag) nextCoils[tag] = true;
            } else if (c.type === "el_coil_ton" || c.type === "el_coil_tof") {
              const on = validPair(getPortPots(c.id, "A1"), getPortPots(c.id, "A2"));
              st.energized = on;
              if (on && tag) nextCoils[tag] = true;
            } else if (c.type === "el_lamp" || c.type === "el_buzzer") {
              st.energized = validPair(getPortPots(c.id, "X1"), getPortPots(c.id, "X2"));
            } else if (c.type === "el_brk_1p" || c.type === "el_fuse" || c.type === "el_btn_nc" || c.type === "el_btn_emerg" || c.type === "el_limit_nc" || c.type === "el_contact_nc" || c.type === "el_ol_nc" || c.type === "el_contact_ton_nc") {
              const firstPid = c.type === "el_ol_nc" ? "95" : c.type === "el_contact_nc" ? "21" : c.type === "el_limit_nc" ? "21" : c.type === "el_contact_ton_nc" ? "15" : "1";
              const pots = getPortPots(c.id, firstPid);
              st.energized = !!(pots && pots.size);
            } else if (c.type === "el_motor_3p") {
              const iU = portIndexByKey[`${c.id}:U1`];
              const iV = portIndexByKey[`${c.id}:V1`];
              const iW = portIndexByKey[`${c.id}:W1`];
              const dU = iU !== undefined ? vfdRootDrive.get(dynamicUF.find(iU)) : null;
              const dV = iV !== undefined ? vfdRootDrive.get(dynamicUF.find(iV)) : null;
              const dW = iW !== undefined ? vfdRootDrive.get(dynamicUF.find(iW)) : null;
              const pU = getPortPots(c.id, "U1");
              const pV = getPortPots(c.id, "V1");
              const pW = getPortPots(c.id, "W1");

              const vU = pU ? ["VFD_U", "VFD_V", "VFD_W"].find((x) => pU.has(x)) : null;
              const vV = pV ? ["VFD_U", "VFD_V", "VFD_W"].find((x) => pV.has(x)) : null;
              const vW = pW ? ["VFD_U", "VFD_V", "VFD_W"].find((x) => pW.has(x)) : null;
              const vPresent = [vU, vV, vW].filter(Boolean);

              if (vPresent.length > 0) {
                if (new Set(vPresent).size < 3) {
                  st.dir = "FAULT";
                  st.freqHz = 0;
                  st.rpm = 0;
                } else {
                  const seq = `${vU}-${vV}-${vW}`;
                  const phaseCw = seq === "VFD_U-VFD_V-VFD_W" || seq === "VFD_V-VFD_W-VFD_U" || seq === "VFD_W-VFD_U-VFD_V";
                  const drive = dU || dV || dW;
                  const driveCw = !drive || drive.dir !== "CCW";
                  const cw = phaseCw ? driveCw : !driveCw;
                  const freq = drive ? drive.freqHz : 0;
                  st.dir = freq > 0.05 ? (cw ? "CW" : "CCW") : "STOP";
                  st.freqHz = freq;
                  st.rpm = Math.round(((Number(c.props?.nomRpm) || 1750) * freq) / 60);
                  if (dtMs > 0 && freq > 0.05) {
                    const delta = (cw ? 1 : -1) * (freq / 60) * 18 * (dtMs / DT_MS);
                    st.angle = ((st.angle || 0) + delta + 360) % 360;
                  }
                }
              } else {
                const fU = pU ? ["L1", "L2", "L3"].find((x) => pU.has(x)) : null;
                const fV = pV ? ["L1", "L2", "L3"].find((x) => pV.has(x)) : null;
                const fW = pW ? ["L1", "L2", "L3"].find((x) => pW.has(x)) : null;
                const present = [fU, fV, fW].filter(Boolean);
                if (present.length === 0) {
                  st.dir = "STOP";
                  st.freqHz = 0;
                  st.rpm = 0;
                } else if (new Set(present).size < 3) {
                  st.dir = "FAULT";
                  st.freqHz = 0;
                  st.rpm = 0;
                } else {
                  const seq = `${fU}-${fV}-${fW}`;
                  const cw = seq === "L1-L2-L3" || seq === "L2-L3-L1" || seq === "L3-L1-L2";
                  st.dir = cw ? "CW" : "CCW";
                  st.freqHz = 60;
                  st.rpm = Number(c.props?.nomRpm) || 1750;
                  if (dtMs > 0) {
                    const delta = (cw ? 1 : -1) * 18 * (dtMs / DT_MS);
                    st.angle = ((st.angle || 0) + delta + 360) % 360;
                  }
                }
              }
            } else if (c.type === "el_motor_6p") {
              const pU1 = getPortPots(c.id, "U1");
              const pV1 = getPortPots(c.id, "V1");
              const pW1 = getPortPots(c.id, "W1");
              const fU = pU1 ? ["L1", "L2", "L3"].find((x) => pU1.has(x)) : null;
              const fV = pV1 ? ["L1", "L2", "L3"].find((x) => pV1.has(x)) : null;
              const fW = pW1 ? ["L1", "L2", "L3"].find((x) => pW1.has(x)) : null;
              const topOk = fU && fV && fW && fU !== fV && fV !== fW && fU !== fW;

              const rW2 = dynamicUF.find(portIndexByKey[`${c.id}:W2`]);
              const rU2 = dynamicUF.find(portIndexByKey[`${c.id}:U2`]);
              const rV2 = dynamicUF.find(portIndexByKey[`${c.id}:V2`]);
              const starShort = rW2 === rU2 && rU2 === rV2;

              const pW2 = getPortPots(c.id, "W2");
              const pU2 = getPortPots(c.id, "U2");
              const pV2 = getPortPots(c.id, "V2");
              const bW2 = pW2 ? ["L1", "L2", "L3"].find((x) => pW2.has(x)) : null;
              const bU2 = pU2 ? ["L1", "L2", "L3"].find((x) => pU2.has(x)) : null;
              const bV2 = pV2 ? ["L1", "L2", "L3"].find((x) => pV2.has(x)) : null;
              const deltaOk = bW2 && bU2 && bV2 && bU2 !== fU && bV2 !== fV && bW2 !== fW && bW2 !== bU2 && bU2 !== bV2 && bW2 !== bV2;

              if (!fU && !fV && !fW) {
                st.mode = "STOP";
                st.freqHz = 0;
                st.rpm = 0;
              } else if (!topOk) {
                st.mode = "FAULT";
                st.freqHz = 0;
                st.rpm = 0;
              } else if (deltaOk) {
                st.mode = "DELTA";
                st.freqHz = 60;
                st.rpm = Number(c.props?.nomRpm) || 1750;
                if (dtMs > 0) st.angle = ((st.angle || 0) + 18 * (dtMs / DT_MS)) % 360;
              } else if (starShort) {
                st.mode = "STAR";
                st.freqHz = 60;
                st.rpm = Math.round((Number(c.props?.nomRpm) || 1750) * 0.65);
                if (dtMs > 0) st.angle = ((st.angle || 0) + 10 * (dtMs / DT_MS)) % 360;
              } else {
                st.mode = "STOP";
                st.freqHz = 0;
                st.rpm = 0;
              }
            }
          });
        }

        this.simState.coilActive = nextCoils;
        const doSig = JSON.stringify(nextVfdDo);
        if (JSON.stringify(nextCoils) === prevCoils && (iter > 0 ? doSig === prevDoSig : Object.keys(nextVfdDo).length === 0)) {
          break;
        }
        prevDoSig = doSig;
      }

      // Comita estado da rampa do inversor WEG uma única vez após convergência
      vfdPendingCommits.forEach((vals, compId) => {
        const st = this.simState.compStates[compId];
        if (st) Object.assign(st, vals);
      });

      // Atualiza temporizadores TON/TOF após estabilização
      if (dtMs > 0) {
        const nextTimers = {};
        proj.sheets.forEach((sh) => {
          (sh.components || []).forEach((c) => {
            const st = this.simState.compStates[c.id];
            const tag = (c.tag || "").trim();
            const preset = Math.max(100, Number(c.props?.presetMs || 3000));

            if (c.type === "el_coil_ton") {
              if (st.energized) {
                st.elapsedMs = Math.min(preset, (st.elapsedMs || 0) + dtMs);
                st.done = st.elapsedMs >= preset;
              } else {
                st.elapsedMs = 0;
                st.done = false;
              }
              if (tag) nextTimers[tag] = !!st.done;
            } else if (c.type === "el_coil_tof") {
              if (st.energized) {
                st.done = true;
                st.elapsedMs = 0;
                st.wasEnergized = true;
              } else if (st.wasEnergized) {
                st.elapsedMs = (st.elapsedMs || 0) + dtMs;
                if (st.elapsedMs >= preset) {
                  st.done = false;
                  st.wasEnergized = false;
                }
              } else {
                st.done = false;
              }
              if (tag) nextTimers[tag] = !!st.done;
            }
          });
        });
        this.simState.timerDone = nextTimers;
      }
    },

    // ==================== RUNTIME CLP LADDER ====================

    togglePlcBit(addr) {
      const a = String(addr || "").trim().toUpperCase();
      if (!a) return;
      const plc = this.simState.plc;
      if (a.startsWith("I")) {
        plc.manualInputs[a] = !plc.manualInputs[a];
      } else if (a.startsWith("Q")) {
        const next = !(plc.outputs[a] || plc.manualOutputs[a]);
        plc.manualOutputs[a] = next;
        plc.outputs[a] = next;
      } else if (a.startsWith("M")) {
        plc.memory[a] = !plc.memory[a];
      }

      if (this.isRunningOrPaused()) {
        this.step(0);
      } else {
        const proj = window.CAD ? window.CAD.project : null;
        plc.previewActive = true;
        plc.powered = true;
        plc.inputs = {};
        Object.keys(plc.manualInputs).forEach((k) => {
          if (plc.manualInputs[k]) plc.inputs[k] = true;
        });
        this._evalLadderRungs(proj, 0);
        Object.keys(plc.manualOutputs).forEach((k) => {
          if (plc.manualOutputs[k]) plc.outputs[k] = true;
        });
        this._emit("tick");
      }
    },

    _evalLadderRungs(proj, dtMs) {
      const plcState = this.simState.plc;
      const readBit = (addr) => {
        const a = (addr || "").trim().toUpperCase();
        if (a.startsWith("I")) return !!plcState.inputs[a];
        if (a.startsWith("Q")) return !!plcState.outputs[a];
        if (a.startsWith("M")) return !!plcState.memory[a];
        if (a.startsWith("T")) return !!(plcState.timers[a] && plcState.timers[a].dn);
        if (a.startsWith("C")) return !!(plcState.counters[a] && plcState.counters[a].dn);
        return false;
      };

      const writeBit = (addr, val) => {
        const a = (addr || "").trim().toUpperCase();
        if (a.startsWith("Q")) plcState.outputs[a] = !!val;
        else if (a.startsWith("M")) plcState.memory[a] = !!val;
      };

      const rungs = (proj && proj.ladder && proj.ladder.rungs) || [];
      plcState.rungStates = rungs.map((rung) => {
        const branchStates = (rung.branches || []).map((branch) => {
          const contactStates = branch.map((node) => {
            const val = readBit(node.address);
            return node.type === "XIO" ? !val : val;
          });
          const branchOn = contactStates.length > 0 && contactStates.every(Boolean);
          return { branchOn, contactStates };
        });

        const rungPower = branchStates.some((b) => b.branchOn);
        const out = rung.output;
        if (out && out.address) {
          const addr = out.address.trim().toUpperCase();
          const preset = Number(out.preset || 0);
          if (out.type === "OTE") {
            writeBit(addr, rungPower);
          } else if (out.type === "OTL") {
            if (rungPower) writeBit(addr, true);
          } else if (out.type === "OTU") {
            if (rungPower) writeBit(addr, false);
          } else if (out.type === "TON") {
            const t = plcState.timers[addr] || (plcState.timers[addr] = { accMs: 0, preMs: preset || 1000, dn: false });
            t.preMs = Math.max(100, preset || 1000);
            if (rungPower) {
              t.accMs = Math.min(t.preMs, t.accMs + dtMs);
              t.dn = t.accMs >= t.preMs;
            } else {
              t.accMs = 0;
              t.dn = false;
            }
          } else if (out.type === "TOF") {
            const t = plcState.timers[addr] || (plcState.timers[addr] = { accMs: 0, preMs: preset || 1000, dn: false, wasOn: false });
            t.preMs = Math.max(100, preset || 1000);
            if (rungPower) {
              t.dn = true;
              t.accMs = 0;
              t.wasOn = true;
            } else if (t.wasOn) {
              t.accMs += dtMs;
              if (t.accMs >= t.preMs) {
                t.dn = false;
                t.wasOn = false;
              }
            } else {
              t.dn = false;
            }
          } else if (out.type === "CTU") {
            const c = plcState.counters[addr] || (plcState.counters[addr] = { acc: 0, pre: preset || 3, dn: false, prevCu: false });
            c.pre = Math.max(1, preset || 3);
            if (rungPower && !c.prevCu) {
              c.acc += 1;
            }
            c.dn = c.acc >= c.pre;
            c.prevCu = rungPower;
          } else if (out.type === "CTD") {
            const c = plcState.counters[addr] || (plcState.counters[addr] = { acc: preset || 3, pre: preset || 3, dn: false, prevCd: false });
            c.pre = Math.max(1, preset || 3);
            if (rungPower && !c.prevCd) {
              c.acc = Math.max(0, c.acc - 1);
            }
            c.dn = c.acc <= 0;
            c.prevCd = rungPower;
          }
        }
        return { rungPower, branchStates };
      });
    },

    _solvePLC(proj, dtMs) {
      const plcState = this.simState.plc;
      let hasPlcComp = false;
      let anyPowered = false;
      const newInputs = {};

      proj.sheets.forEach((sh) => {
        (sh.components || []).forEach((c) => {
          if (c.type === "plc_compact") {
            hasPlcComp = true;
            const st = this.simState.compStates[c.id];
            if (st.powered) {
              anyPowered = true;
              for (let i = 0; i < 8; i++) {
                const addr = "I0." + i;
                const ps = this.simState.portStates[`${c.id}:${addr}`];
                if (ps && ps.potential === "P24") {
                  newInputs[addr] = true;
                }
              }
            }
          }
        });
      });

      if (plcState.manualInputs) {
        Object.keys(plcState.manualInputs).forEach((k) => {
          if (plcState.manualInputs[k]) newInputs[k] = true;
        });
      }

      const rungs = (proj.ladder && proj.ladder.rungs) || [];
      const standaloneActive = !hasPlcComp && rungs.length > 0 && (this.isRunningOrPaused() || plcState.previewActive);
      plcState.powered = anyPowered || standaloneActive;
      plcState.inputs = newInputs;

      if (!plcState.powered) {
        plcState.outputs = {};
        if (plcState.manualOutputs) {
          Object.keys(plcState.manualOutputs).forEach((k) => {
            if (plcState.manualOutputs[k]) plcState.outputs[k] = true;
          });
        }
        plcState.rungStates = [];
        return;
      }

      this._evalLadderRungs(proj, dtMs);
      if (plcState.manualOutputs) {
        Object.keys(plcState.manualOutputs).forEach((k) => {
          if (plcState.manualOutputs[k]) plcState.outputs[k] = true;
        });
      }
    },

    // ==================== SOLVER FLUÍDICO (PNEUMÁTICA & HIDRÁULICA) ====================

    _solveFluid(proj, dtMs) {
      this._solveFluidDomain(proj, "pneumatic", dtMs);
      this._solveFluidDomain(proj, "hydraulic", dtMs);
    },

    _solveFluidDomain(proj, domain, dtMs) {
      const dtSec = dtMs / 1000;
      const pilotThreshold = domain === "hydraulic" ? 10 : 1.5;

      proj.sheets.forEach((sh) => {
        const net = buildDomainNetwork(sh, domain);
        const { portNodes, portIndexByKey, wires, totalPorts, uf } = net;

        const prefix = domain === "pneumatic" ? "pn_" : "hy_";

        // 1. Atualiza posições dos carretéis das válvulas conforme prioridade:
        // Manual > Solenoide > Piloto Pneumático (do ciclo anterior) > Mola
        (sh.components || []).forEach((c) => {
          if (!c.type.startsWith(prefix + "v")) return;
          const st = this.simState.compStates[c.id];
          const props = c.props || {};

          const evalSide = (side) => {
            const act = props[side + "Actuation"];
            const aTag = (props[side + "Tag"] || "").trim();
            if (act === "manual_btn" || act === "manual_lever") {
              return side === "left" ? !!(st.manualPressed || st.latched) : false;
            }
            if (act === "solenoid") {
              return !!(aTag && this.simState.coilActive[aTag]);
            }
            if (act === "roller") {
              return !!(aTag && this.simState.sensorActive[aTag]);
            }
            if (act === "pneumatic_pilot") {
              const pId = side === "left" ? "14" : "12";
              const ps = this.simState.portStates[`${c.id}:${pId}`];
              return !!(ps && ps.pressure >= pilotThreshold);
            }
            return false;
          };

          const leftOn = evalSide("left");
          const rightOn = evalSide("right");
          st.leftActive = leftOn;
          st.rightActive = rightOn;

          const is3Pos = c.type === "pn_v53" || c.type === "hy_v43";
          if (is3Pos) {
            if (leftOn && !rightOn) st.spoolPos = 0;
            else if (rightOn && !leftOn) st.spoolPos = 2;
            else st.spoolPos = 1;
          } else {
            if (leftOn && !rightOn) {
              st.spoolPos = 0;
            } else if (rightOn && !leftOn) {
              st.spoolPos = 1;
            } else if (props.rightActuation === "spring") {
              st.spoolPos = 1;
            } else if (props.leftActuation === "spring") {
              st.spoolPos = 0;
            }
            // Se duplo piloto/solenoide e ambos desligados, mantém spoolPos (biestável!)
          }
        });

        // 2. Constrói conexões internas das válvulas & componentes passivos e propaga pressões
        const dynamicUF = new UnionFind(uf.parent.length);
        dynamicUF.parent.set(uf.parent);

        const unionPorts = (compId, pA, pB) => {
          const ia = portIndexByKey[`${compId}:${pA}`];
          const ib = portIndexByKey[`${compId}:${pB}`];
          if (ia !== undefined && ib !== undefined) dynamicUF.union(ia, ib);
        };

        // Fontes fixas por raiz
        const nodePressure = new Float64Array(uf.parent.length);
        const nodeTank = new Uint8Array(uf.parent.length);
        const nodeFlowFactor = new Float64Array(uf.parent.length);
        nodeFlowFactor.fill(1.0);

        const setPortPressure = (compId, portId, bar, flowFactor) => {
          const idx = portIndexByKey[`${compId}:${portId}`];
          if (idx === undefined) return;
          const r = dynamicUF.find(idx);
          if (bar > nodePressure[r]) nodePressure[r] = bar;
          if (flowFactor !== undefined && flowFactor < nodeFlowFactor[r]) {
            nodeFlowFactor[r] = flowFactor;
          }
        };

        const markPortTank = (compId, portId) => {
          const idx = portIndexByKey[`${compId}:${portId}`];
          if (idx === undefined) return;
          nodeTank[dynamicUF.find(idx)] = 1;
        };

        // Topologia das válvulas direcionais no passo atual
        (sh.components || []).forEach((c) => {
          if (!c.type.startsWith(prefix)) return;
          const st = this.simState.compStates[c.id];
          if (c.type === "pn_v32_nc") {
            if (st.spoolPos === 0) unionPorts(c.id, "1", "2");
            else unionPorts(c.id, "2", "3");
          } else if (c.type === "pn_v32_na") {
            if (st.spoolPos === 0) unionPorts(c.id, "2", "3");
            else unionPorts(c.id, "1", "2");
          } else if (c.type === "pn_v52") {
            if (st.spoolPos === 0) {
              unionPorts(c.id, "1", "4");
              unionPorts(c.id, "2", "3");
            } else {
              unionPorts(c.id, "1", "2");
              unionPorts(c.id, "4", "5");
            }
          } else if (c.type === "pn_v53") {
            if (st.spoolPos === 0) {
              unionPorts(c.id, "1", "4");
              unionPorts(c.id, "2", "3");
            } else if (st.spoolPos === 2) {
              unionPorts(c.id, "1", "2");
              unionPorts(c.id, "4", "5");
            } else if (c.props?.centerType === "open") {
              unionPorts(c.id, "4", "5");
              unionPorts(c.id, "2", "3");
            }
          } else if (c.type === "hy_v42") {
            if (st.spoolPos === 0) {
              unionPorts(c.id, "P", "A");
              unionPorts(c.id, "B", "T");
            } else {
              unionPorts(c.id, "P", "B");
              unionPorts(c.id, "A", "T");
            }
          } else if (c.type === "hy_v43") {
            if (st.spoolPos === 0) {
              unionPorts(c.id, "P", "A");
              unionPorts(c.id, "B", "T");
            } else if (st.spoolPos === 2) {
              unionPorts(c.id, "P", "B");
              unionPorts(c.id, "A", "T");
            } else if (c.props?.centerType === "tandem") {
              unionPorts(c.id, "P", "T");
            } else if (c.props?.centerType === "open") {
              unionPorts(c.id, "P", "T");
              unionPorts(c.id, "A", "T");
              unionPorts(c.id, "B", "T");
            }
          } else if (c.type === "pn_exhaust") {
            markPortTank(c.id, "3");
          } else if (c.type === "hy_tank") {
            markPortTank(c.id, "T");
          }
        });

        // Propagação iterativa através de componentes direcionais / restritores / lógica
        for (let pass = 0; pass < 6; pass++) {
          (sh.components || []).forEach((c) => {
            if (!c.type.startsWith(prefix)) return;
            const st = this.simState.compStates[c.id];
            if (c.type === "pn_src") {
              const bar = Number(c.props?.pressureBar ?? 6.0);
              setPortPressure(c.id, "1", bar, 1.0);
              st.pressurized = bar > 0.1;
            } else if (c.type === "hy_power_unit") {
              const bar = Number(c.props?.pressureBar ?? 100);
              setPortPressure(c.id, "P", bar, 1.0);
              markPortTank(c.id, "T");
              st.pressurized = bar > 1;
            } else if (c.type === "pn_frl") {
              const i1 = portIndexByKey[`${c.id}:1`];
              const p1 = i1 !== undefined ? nodePressure[dynamicUF.find(i1)] : 0;
              const pSet = Number(c.props?.pressureBar ?? 6.0);
              const out = Math.min(p1, pSet);
              setPortPressure(c.id, "2", out, 1.0);
              st.pressureOut = out;
              st.pressurized = out > 0.2;
            } else if (c.type === "pn_flow_ctrl" || c.type === "hy_flow_ctrl") {
              const i1 = portIndexByKey[`${c.id}:1`];
              const i2 = portIndexByKey[`${c.id}:2`];
              const p1 = i1 !== undefined ? nodePressure[dynamicUF.find(i1)] : 0;
              const p2 = i2 !== undefined ? nodePressure[dynamicUF.find(i2)] : 0;
              const ff = Math.max(0.05, Math.min(1, Number(c.props?.flowPct ?? 45) / 100));
              if (p1 > 0.1) setPortPressure(c.id, "2", p1, ff);
              if (p2 > 0.1) setPortPressure(c.id, "1", p2, ff);
              st.pressurized = Math.max(p1, p2) > 0.2;
            } else if (c.type === "hy_check") {
              const i1 = portIndexByKey[`${c.id}:1`];
              const p1 = i1 !== undefined ? nodePressure[dynamicUF.find(i1)] : 0;
              if (p1 > 0.1) setPortPressure(c.id, "2", p1, 1.0);
              st.pressurized = p1 > 0.2;
            } else if (c.type === "hy_relief") {
              const iP = portIndexByKey[`${c.id}:P`];
              const pP = iP !== undefined ? nodePressure[dynamicUF.find(iP)] : 0;
              const maxB = Number(c.props?.maxBar ?? 100);
              st.relieving = pP > maxB;
              if (st.relieving && iP !== undefined) {
                nodePressure[dynamicUF.find(iP)] = maxB;
              }
            } else if (c.type === "pn_or") {
              const i1 = portIndexByKey[`${c.id}:1`];
              const i1b = portIndexByKey[`${c.id}:1b`];
              const p1 = i1 !== undefined ? nodePressure[dynamicUF.find(i1)] : 0;
              const p1b = i1b !== undefined ? nodePressure[dynamicUF.find(i1b)] : 0;
              const out = Math.max(p1, p1b);
              st.ballPos = p1 > p1b + 0.1 ? "right" : p1b > p1 + 0.1 ? "left" : "center";
              st.pressurized = out > 0.2;
              setPortPressure(c.id, "2", out, 1.0);
            } else if (c.type === "pn_and") {
              const i1 = portIndexByKey[`${c.id}:1`];
              const i1b = portIndexByKey[`${c.id}:1b`];
              const p1 = i1 !== undefined ? nodePressure[dynamicUF.find(i1)] : 0;
              const p1b = i1b !== undefined ? nodePressure[dynamicUF.find(i1b)] : 0;
              const out = p1 > 0.5 && p1b > 0.5 ? Math.min(p1, p1b) : 0;
              st.pressurized = out > 0.2;
              setPortPressure(c.id, "2", out, 1.0);
            } else if (c.type === "pn_quick_exhaust") {
              const i1 = portIndexByKey[`${c.id}:1`];
              const p1 = i1 !== undefined ? nodePressure[dynamicUF.find(i1)] : 0;
              st.pressurized = p1 > 0.2;
              if (p1 > 0.2) setPortPressure(c.id, "2", p1, 1.0);
            }
          });
        }

        // Atualiza pressões em fios, portas, manômetros e válvulas
        wires.forEach((w, idx) => {
          const r = dynamicUF.find(totalPorts + idx);
          const p = nodePressure[r];
          this.simState.wireStates[w.id] = {
            pressurized: p > 0.2,
            pressure: p,
          };
        });

        portNodes.forEach((pn, idx) => {
          const r = dynamicUF.find(idx);
          this.simState.portStates[pn.key] = {
            pressure: nodePressure[r],
            flowFactor: nodeFlowFactor[r],
          };
        });

        // Atualiza atuadores e indicadores
        (sh.components || []).forEach((c) => {
          if (!c.type.startsWith(prefix)) return;
          const st = this.simState.compStates[c.id];
          if (c.type === "pn_gauge") {
            const ps = this.simState.portStates[`${c.id}:1`];
            st.pressure = ps ? ps.pressure : 0;
          } else if (c.type.startsWith("pn_v") || c.type.startsWith("hy_v")) {
            const pIn = this.simState.portStates[`${c.id}:${domain === "hydraulic" ? "P" : "1"}`];
            st.pressurized = !!(pIn && pIn.pressure > 0.2);
          } else if (c.type === "pn_cyl_single") {
            const psA = this.simState.portStates[`${c.id}:A`] || { pressure: 0, flowFactor: 1 };
            st.pA = psA.pressure;
            st.pressurized = psA.pressure > 0.2;
            const spd = Number(c.props?.strokeSpeed || 1.0) * (psA.flowFactor || 1.0);
            if (dtSec > 0) {
              if (psA.pressure > 0.8) {
                st.pos = Math.min(1, (st.pos || 0) + spd * 0.9 * dtSec);
              } else {
                st.pos = Math.max(0, (st.pos || 0) - spd * 0.8 * dtSec);
              }
            }
          } else if (c.type === "pn_cyl_double" || c.type === "hy_cyl_double") {
            const psA = this.simState.portStates[`${c.id}:A`] || { pressure: 0, flowFactor: 1 };
            const psB = this.simState.portStates[`${c.id}:B`] || { pressure: 0, flowFactor: 1 };
            st.pA = psA.pressure;
            st.pB = psB.pressure;
            const thresh = domain === "hydraulic" ? 2.0 : 0.4;
            const baseSpd = Number(c.props?.strokeSpeed || 1.0);
            if (dtSec > 0) {
              if (psA.pressure > psB.pressure + thresh) {
                const ff = Math.min(psA.flowFactor || 1, psB.flowFactor || 1);
                st.pos = Math.min(1, (st.pos || 0) + baseSpd * ff * 0.95 * dtSec);
              } else if (psB.pressure > psA.pressure + thresh) {
                const ff = Math.min(psA.flowFactor || 1, psB.flowFactor || 1);
                st.pos = Math.max(0, (st.pos || 0) - baseSpd * ff * 0.95 * dtSec);
              }
            }
          } else if (c.type === "hy_motor") {
            const psA = this.simState.portStates[`${c.id}:A`] || { pressure: 0 };
            const psB = this.simState.portStates[`${c.id}:B`] || { pressure: 0 };
            if (psA.pressure > psB.pressure + 2) {
              st.dir = "CW";
              if (dtMs > 0) st.angle = ((st.angle || 0) + 12 * (dtMs / DT_MS)) % 360;
            } else if (psB.pressure > psA.pressure + 2) {
              st.dir = "CCW";
              if (dtMs > 0) st.angle = ((st.angle || 0) - 12 * (dtMs / DT_MS) + 360) % 360;
            } else {
              st.dir = "STOP";
            }
          }
        });
      });
    },

    _recordStepHistory(proj) {
      const actuators = {};
      let hasActuator = false;
      proj.sheets.forEach((sh) => {
        (sh.components || []).forEach((c) => {
          if (c.type === "pn_cyl_single" || c.type === "pn_cyl_double" || c.type === "hy_cyl_double") {
            hasActuator = true;
            const st = this.simState.compStates[c.id] || { pos: 0 };
            const label = c.tag || c.id;
            actuators[label] = Math.round((st.pos || 0) * 100);
          }
        });
      });
      if (!hasActuator) return;

      const hist = this.simState.stepHistory;
      hist.push({ t: +(this.simState.timeMs / 1000).toFixed(2), actuators });
      if (hist.length > MAX_STEP_HISTORY) hist.shift();
    },

    // ==================== TELEMETRIA PARA TOOLTIPS ====================

    getPortTelemetry(compId, portId) {
      const ps = this.simState.portStates[`${compId}:${portId}`];
      if (!ps) return "";
      if (ps.potential) return `Potencial: ${ps.potential}`;
      if (ps.pressure !== undefined) return `Pressão: ${ps.pressure.toFixed(1)} bar`;
      return "";
    },

    getComponentTelemetry(compId) {
      const st = this.simState.compStates[compId];
      if (!st) return "";
      if (st.vfdStatus !== undefined && st.diStates !== undefined) {
        return `Inversor: ${Number(st.outFreqHz || 0).toFixed(1)} Hz • ${Math.round(st.rpm || 0)} RPM (${st.vfdStatus})`;
      }
      if (st.valuePct !== undefined && st.diStates === undefined && st.pos === undefined) {
        return `Potenciômetro: ${Math.round(st.valuePct)}%`;
      }
      if (st.pos !== undefined && (st.pA !== undefined || st.pressurized !== undefined)) {
        return `Curso: ${Math.round(st.pos * 100)}%`;
      }
      if (st.dir && st.dir !== "STOP") {
        const hz = st.freqHz ? ` • ${Number(st.freqHz).toFixed(1)} Hz (${Math.round(st.rpm || 0)} RPM)` : "";
        return `Motor: ${st.dir}${hz}`;
      }
      if (st.mode && st.mode !== "STOP") return `Regime: ${st.mode}`;
      if (st.energized) return "Energizado";
      return "";
    },
  };

  window.SIM = SIM;
})();
