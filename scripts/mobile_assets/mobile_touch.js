/* ============================================================================
   ElectroFluid CAD Pro Mobile — Controlador Touch, Multi-Toque & UX Responsiva
   ============================================================================ */
(function () {
  "use strict";

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isMobileLayout() {
    if (typeof window === "undefined") return true;
    if (window.innerWidth <= 1024) return true;
    try {
      if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return true;
    } catch (_e) {}
    return false;
  }

  // ==================== 1. EXTENSÃO DO SIMULADOR (NOVO SÍMBOLO) ====================
  if (window.SIM) {
    const origIsInteractive = window.SIM.isInteractiveType.bind(window.SIM);
    window.SIM.isInteractiveType = function (type) {
      return origIsInteractive(type) || type === "el_btn_emerg_no";
    };

    const origHandleDown = window.SIM.handlePointerDown.bind(window.SIM);
    window.SIM.handlePointerDown = function (comp, shiftKey) {
      if (comp && comp.type === "el_btn_emerg_no") {
        const st = this.simState.compStates[comp.id] || (this.simState.compStates[comp.id] = {});
        st.latched = !st.latched;
        st.pressed = st.latched;
        if (this.simState.paused && !this.simState.fault) {
          this.step(0);
        } else if (window.CAD) {
          window.CAD.renderLive();
        }
        this._emit("tick");
        return;
      }
      return origHandleDown(comp, shiftKey);
    };

    // Alterna travamento em 1 toque (substitui Shift+Clique no celular)
    window.SIM.toggleLatchComp = function (comp) {
      if (!comp) return;
      const st = this.simState.compStates[comp.id] || (this.simState.compStates[comp.id] = {});
      const t = comp.type;
      if (t === "el_btn_no" || t === "el_btn_nc" || t === "el_btn_double" || t === "el_btn_emerg" || t === "el_btn_emerg_no" || t === "el_sel_switch") {
        st.latched = !st.latched;
        st.pressed = st.latched;
      } else if (t.startsWith("pn_v") || t.startsWith("hy_v")) {
        st.latched = !st.latched;
        st.manualPressed = st.latched;
      } else if (t === "el_brk_1p" || t === "el_brk_3p" || t === "el_overload") {
        this.handlePointerDown(comp, false);
        return;
      }
      if (this.simState.paused && !this.simState.fault) {
        this.step(0);
      } else if (this.simState.running && !this.simState.fault) {
        this.step(0);
      } else if (window.CAD) {
        window.CAD.renderLive();
      }
      this._emit("tick");
    };
  }

  // ==================== 2. EXTENSÃO CAD: XREF, ERC, SVG & GESTOS TOUCH ====================
  if (window.CAD) {
    const CAD = window.CAD;

    // Cross-references para novos contatos SPDT
    const origComputeXref = CAD.computeCrossReferences.bind(CAD);
    CAD.computeCrossReferences = function () {
      const cache = origComputeXref();
      const { width } = this.getPaperDims();
      const colW = (width - 35) / 10;
      const getCol = (x) => Math.max(1, Math.min(10, Math.floor((x - 25) / colW) + 1));

      this.project.sheets.forEach((sh, sIdx) => {
        const sheetNum = sIdx + 1;
        (sh.components || []).forEach((c) => {
          if (c.type !== "el_contact_spdt" && c.type !== "el_contact_ton_spdt") return;
          const tag = (c.tag || "").trim();
          if (!tag) return;
          const ref = `${sheetNum}.${getCol(c.x)}`;
          if (!cache.linksByTag[tag]) {
            cache.linksByTag[tag] = { na: [], nc: [], power: [], valves: [], sensors: [] };
          }
          cache.linksByTag[tag].na.push(ref);
          cache.linksByTag[tag].nc.push(ref);
        });
      });

      this._xrefCache = cache;
      return cache;
    };

    // Validação ERC para contatos SPDT sem bobina mestre
    const origValidateERC = CAD.validateERC.bind(CAD);
    CAD.validateERC = function () {
      const issues = origValidateERC();
      const xrefs = this._xrefCache || this.computeCrossReferences();
      this.project.sheets.forEach((sh, sIdx) => {
        const sNum = sIdx + 1;
        (sh.components || []).forEach((c) => {
          if (c.type === "el_contact_spdt" || c.type === "el_contact_ton_spdt") {
            const tag = (c.tag || "").trim();
            if (tag && !xrefs.coils[tag]) {
              issues.push({
                level: "warning",
                sheetId: sh.id,
                compId: c.id,
                message: `[Folha ${sNum}] Contato reversível "${tag}" não possui bobina/relé mestre correspondente.`,
              });
            }
          }
        });
      });
      return issues;
    };

    // Adiciona referência cruzada visual no SVG dos contatos SPDT
    const origBuildInner = CAD.buildComponentInnerSVG.bind(CAD);
    CAD.buildComponentInnerSVG = function (comp, simState, xrefs, isInteractive) {
      let html = origBuildInner(comp, simState, xrefs, isInteractive);
      if (
        xrefs &&
        comp.tag &&
        (comp.type === "el_contact_spdt" || comp.type === "el_contact_ton_spdt")
      ) {
        const master = xrefs.coils[comp.tag.trim()];
        if (master) {
          const def = window.SYMBOLS[comp.type];
          const tagX = def && def.width ? def.width / 2 + 6 : 46;
          html += `<text x="${tagX}" y="8" class="comp-xref">[${esc(master.ref)}]</text>`;
        }
      }
      return html;
    };

    // Destaca pino de origem enquanto estiver roteando fio no touch
    const origRenderOverlay = CAD.renderOverlay.bind(CAD);
    CAD.renderOverlay = function () {
      origRenderOverlay();
      if (this._wiring && this._wiring.points && this._wiring.points.length > 0 && this.layerOverlay) {
        const p0 = this._wiring.points[0];
        const col =
          this._wiring.domain === "pneumatic"
            ? "#38bdf8"
            : this._wiring.domain === "hydraulic"
            ? "#f59e0b"
            : "#22c55e";
        this.layerOverlay.insertAdjacentHTML(
          "beforeend",
          `<circle cx="${p0.x}" cy="${p0.y}" r="10" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-width="2.2" pointer-events="none"/>`
        );
      }
    };

    // Controle de estado multi-toque e flags mobile
    CAD._touchPointers = new Map();
    CAD._pinch = null;
    CAD._pinchLock = false;
    CAD._mobileMultiPlace = false;
    CAD._mobileNudgeOpen = false;

    CAD.nudgeSelection = function (dx, dy) {
      if (!this.selectedIds || !this.selectedIds.size) return;
      const sh = this.getActiveSheet();
      if (!sh) return;
      this.pushHistory();
      const movedIds = new Set();
      sh.components.forEach((c) => {
        if (this.selectedIds.has(c.id)) {
          c.x += dx;
          c.y += dy;
          movedIds.add(c.id);
        }
      });
      sh.texts.forEach((t) => {
        if (this.selectedIds.has(t.id)) {
          t.x += dx;
          t.y += dy;
        }
      });
      if (movedIds.size) this.updateConnectedWires(movedIds);
      this.saveAutosave();
      this.render();
      this._notify("selection");
    };

    CAD.undoLastWiringPoint = function () {
      if (!this._wiring || !this._wiring.points) return;
      if (this._wiring.points.length > 1) {
        this._wiring.points.pop();
        this.renderOverlay();
      } else {
        this._wiring = null;
        this.renderOverlay();
      }
      if (window.UI && typeof window.UI.updateMobileFloatingBar === "function") {
        window.UI.updateMobileFloatingBar();
      }
    };

    CAD._findTouchPort = function (world, domainFilter, radius) {
      return this.findPortAt(world.x, world.y, domainFilter, radius);
    };

    CAD._handleMobileWiringTap = function (world, domain) {
      const sh = this.getActiveSheet();
      const portRadius = 26;
      const wireRadius = 18;
      const hitPort = this.findPortAt(world.x, world.y, domain, portRadius);
      const hitWire = !hitPort ? this.findWireAt(world.x, world.y, domain, wireRadius) : null;

      if (!this._wiring) {
        if (hitPort) {
          this._wiring = {
            domain,
            points: [{ x: hitPort.port.x, y: hitPort.port.y }],
            from: { compId: hitPort.comp.id, portId: hitPort.port.id },
            fromLabel: `${hitPort.comp.tag || "Comp"}.${hitPort.port.label}`,
          };
        } else if (hitWire) {
          this._wiring = {
            domain,
            points: [{ x: hitWire.x, y: hitWire.y }],
            from: { compId: null, portId: null },
            startJunction: { x: hitWire.x, y: hitWire.y },
            fromLabel: "Nó de Fio",
          };
        } else {
          const sx = Math.round(world.x / 20) * 20;
          const sy = Math.round(world.y / 20) * 20;
          this._wiring = {
            domain,
            points: [{ x: sx, y: sy }],
            from: { compId: null, portId: null },
            fromLabel: `(${sx},${sy})`,
          };
        }
        this.renderOverlay();
        if (window.UI && window.UI.updateMobileFloatingBar) window.UI.updateMobileFloatingBar();
        return;
      }

      // Evita fechar fio no mesmo pino de origem acidentalmente
      if (
        hitPort &&
        this._wiring.from &&
        this._wiring.from.compId === hitPort.comp.id &&
        this._wiring.from.portId === hitPort.port.id
      ) {
        return;
      }

      // Finaliza em pino ou fio usando o motor original
      if (hitPort || hitWire) {
        const snapWorld = hitPort
          ? { x: hitPort.port.x, y: hitPort.port.y }
          : { x: hitWire.x, y: hitWire.y };
        this._handleWiringClick(snapWorld, domain);
      } else {
        this._handleWiringClick(world, domain);
      }

      if (window.UI && window.UI.updateMobileFloatingBar) window.UI.updateMobileFloatingBar();
    };

    // Override _onPointerDown / _onPointerMove / _onPointerUp para multi-toque completo
    CAD._onPointerDown = function (e) {
      if (window.UI && typeof window.UI.closeMobilePopovers === "function") {
        window.UI.closeMobilePopovers();
      }

      const world = this.screenToWorld(e.clientX, e.clientY);
      this._mouseWorld = world;

      if (e.pointerId !== undefined) {
        this._touchPointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
      }

      // 2 dedos -> Inicia Pinch-to-Zoom + Pan e cancela ações de 1 dedo
      if (this._touchPointers.size >= 2) {
        this._drag = null;
        this._marquee = null;
        this._potDrag = null;
        this._pendingPlace = null;
        this._pendingText = null;
        this._pendingWire = null;
        this._pendingSelectPan = null;
        if (this._activeSimPress && window.SIM) {
          window.SIM.handlePointerUp(this._activeSimPress);
          this._activeSimPress = null;
        }
        const pts = Array.from(this._touchPointers.values());
        const dx = pts[1].clientX - pts[0].clientX;
        const dy = pts[1].clientY - pts[0].clientY;
        this._pinch = {
          startDist: Math.max(10, Math.hypot(dx, dy)),
          startZoom: this.view.zoom,
          startMidX: (pts[0].clientX + pts[1].clientX) / 2,
          startMidY: (pts[0].clientY + pts[1].clientY) / 2,
          startViewX: this.view.x,
          startViewY: this.view.y,
        };
        this._pinchLock = true;
        return;
      }

      if (this._pinchLock) return;

      // Botão do meio, tool pan ou Espaço
      if (e.button === 1 || this.tool === "pan" || this._spaceDown) {
        this._pan = { startX: e.clientX, startY: e.clientY, origX: this.view.x, origY: this.view.y };
        if (this.viewport) this.viewport.classList.add("panning");
        return;
      }

      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;

      const isTouch = e.pointerType === "touch" || e.pointerType === "pen";

      // Modo Simulação: interação direta por toque + 1-finger pan no vazio
      if (window.SIM && window.SIM.isRunningOrPaused()) {
        const compEl = e.target && e.target.closest ? e.target.closest(".cad-comp") : null;
        if (compEl) {
          const comp = this.getComponentById(compEl.dataset.compId);
          if (comp && comp.type === "el_potentiometer") {
            const initPct = Number(comp.props?.valuePct ?? 50);
            this._potDrag = {
              comp,
              startClientX: e.clientX,
              startClientY: e.clientY,
              startWorldX: world.x,
              initPct,
              moved: false,
            };
            this.selectedIds = new Set([comp.id]);
            this._notify("selection");
            return;
          }
          if (comp && window.SIM.isInteractiveType(comp.type)) {
            window.SIM.handlePointerDown(comp, e.shiftKey);
            this._activeSimPress = comp;
            this.selectedIds = new Set([comp.id]);
            this._notify("selection");
            return;
          }
          if (comp) {
            this.selectedIds = new Set([comp.id]);
            this.renderLive();
            this._notify("selection");
            return;
          }
        }
        // Toque no vazio durante simulação -> Pan 1 dedo
        this._pan = { startX: e.clientX, startY: e.clientY, origX: this.view.x, origY: this.view.y };
        return;
      }

      // Modo Inserção (Place): aguarda pointerup sem arraste para evitar drop acidental ao pinçar
      if (this.tool === "place" && this.placeType) {
        this._pendingPlace = {
          startX: e.clientX,
          startY: e.clientY,
          world,
          moved: false,
          keepTool: !!e.shiftKey || !!this._mobileMultiPlace,
        };
        return;
      }

      // Modo Texto
      if (this.tool === "text") {
        this._pendingText = {
          startX: e.clientX,
          startY: e.clientY,
          world,
          moved: false,
        };
        return;
      }

      // Modo Fio / Tubo / Mangueira: toque conecta, arraste > 12px faz pan sem perder o fio
      const wireDomain = this.getToolDomain();
      if (wireDomain) {
        this._pendingWire = {
          domain: wireDomain,
          startX: e.clientX,
          startY: e.clientY,
          world,
        };
        return;
      }

      // Modo Selecionar: Texto, Pino, Componente, Fio ou Pan no vazio
      const textEl = e.target && e.target.closest ? e.target.closest(".cad-text-node") : null;
      if (textEl) {
        const id = textEl.dataset.textId;
        if (e.shiftKey) {
          if (this.selectedIds.has(id)) this.selectedIds.delete(id);
          else this.selectedIds.add(id);
        } else if (!this.selectedIds.has(id)) {
          this.selectedIds = new Set([id]);
        }
        const sh = this.getActiveSheet();
        const t = sh.texts.find((x) => x.id === id);
        if (t) {
          this._drag = {
            kind: "move",
            startClientX: e.clientX,
            startClientY: e.clientY,
            startWorld: world,
            moved: false,
            snapshotSaved: false,
            items: [{ kind: "text", ref: t, origX: t.x, origY: t.y }],
          };
        }
        this.render();
        this._notify("selection");
        return;
      }

      const portEl = e.target && e.target.closest ? e.target.closest(".cad-port") : null;
      if (portEl) {
        const dom = portEl.dataset.domain || "electric";
        this.setTool("wire_" + dom);
        this._handleMobileWiringTap(world, dom);
        return;
      }

      const compEl = e.target && e.target.closest ? e.target.closest(".cad-comp") : null;
      if (compEl) {
        const id = compEl.dataset.compId;
        if (e.shiftKey) {
          if (this.selectedIds.has(id)) this.selectedIds.delete(id);
          else this.selectedIds.add(id);
        } else if (!this.selectedIds.has(id)) {
          this.selectedIds = new Set([id]);
        }
        const sh = this.getActiveSheet();
        const items = [];
        sh.components.forEach((c) => {
          if (this.selectedIds.has(c.id)) items.push({ kind: "comp", ref: c, origX: c.x, origY: c.y });
        });
        sh.texts.forEach((t) => {
          if (this.selectedIds.has(t.id)) items.push({ kind: "text", ref: t, origX: t.x, origY: t.y });
        });
        this._drag = {
          kind: "move",
          startClientX: e.clientX,
          startClientY: e.clientY,
          startWorld: world,
          moved: false,
          snapshotSaved: false,
          items,
        };
        this.render();
        this._notify("selection");
        return;
      }

      const wireEl = e.target && e.target.closest ? e.target.closest("[data-wire-id]") : null;
      if (wireEl) {
        const id = wireEl.dataset.wireId;
        if (e.shiftKey) {
          if (this.selectedIds.has(id)) this.selectedIds.delete(id);
          else this.selectedIds.add(id);
        } else {
          this.selectedIds = new Set([id]);
        }
        this.render();
        this._notify("selection");
        return;
      }

      // Toque no vazio: no touch faz Pan de 1 dedo (toque rápido sem mover desmarca seleção)
      if (isTouch || isMobileLayout()) {
        this._pendingSelectPan = {
          startX: e.clientX,
          startY: e.clientY,
          origX: this.view.x,
          origY: this.view.y,
          moved: false,
        };
        return;
      }

      if (!e.shiftKey) this.selectedIds.clear();
      this._marquee = { x1: world.x, y1: world.y, x2: world.x, y2: world.y };
      this.render();
      this._notify("selection");
    };

    CAD._onPointerMove = function (e) {
      if (e.pointerId !== undefined && this._touchPointers.has(e.pointerId)) {
        this._touchPointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
      }

      // Pinch-to-zoom + Pan simultâneo
      if (this._pinch && this._touchPointers.size >= 2 && this.svg) {
        const pts = Array.from(this._touchPointers.values());
        const dist = Math.max(10, Math.hypot(pts[1].clientX - pts[0].clientX, pts[1].clientY - pts[0].clientY));
        const midX = (pts[0].clientX + pts[1].clientX) / 2;
        const midY = (pts[0].clientY + pts[1].clientY) / 2;
        const rect = this.svg.getBoundingClientRect();
        const localMidX = midX - rect.left;
        const localMidY = midY - rect.top;
        const prevLocalMidX = this._pinch.startMidX - rect.left;
        const prevLocalMidY = this._pinch.startMidY - rect.top;

        const nextZoom = Math.max(0.25, Math.min(4.0, this._pinch.startZoom * (dist / this._pinch.startDist)));
        const scale = nextZoom / this._pinch.startZoom;

        this.view.zoom = nextZoom;
        this.view.x = localMidX - (prevLocalMidX - this._pinch.startViewX) * scale;
        this.view.y = localMidY - (prevLocalMidY - this._pinch.startViewY) * scale;
        this.applyViewTransform();
        return;
      }

      if (this._pinchLock) return;

      const world = this.screenToWorld(e.clientX, e.clientY);
      this._mouseWorld = world;

      const coordEl = document.getElementById("status-coords");
      if (coordEl) {
        const snap = this.snapEnabled ? 20 : 1;
        coordEl.textContent = `X: ${Math.round(world.x / snap) * snap}  Y: ${Math.round(world.y / snap) * snap}`;
      }

      if (this._pendingPlace) {
        if (Math.hypot(e.clientX - this._pendingPlace.startX, e.clientY - this._pendingPlace.startY) > 12) {
          this._pendingPlace.moved = true;
          this._pan = {
            startX: this._pendingPlace.startX,
            startY: this._pendingPlace.startY,
            origX: this.view.x,
            origY: this.view.y,
          };
          this._pendingPlace = null;
        }
        return;
      }

      if (this._pendingText) {
        if (Math.hypot(e.clientX - this._pendingText.startX, e.clientY - this._pendingText.startY) > 12) {
          this._pendingText.moved = true;
        }
        return;
      }

      if (this._pendingWire) {
        if (Math.hypot(e.clientX - this._pendingWire.startX, e.clientY - this._pendingWire.startY) > 12) {
          this._pan = {
            startX: this._pendingWire.startX,
            startY: this._pendingWire.startY,
            origX: this.view.x,
            origY: this.view.y,
          };
          this._pendingWire = null;
        }
        return;
      }

      if (this._pendingSelectPan) {
        const dist = Math.hypot(e.clientX - this._pendingSelectPan.startX, e.clientY - this._pendingSelectPan.startY);
        if (dist > 6 || this._pendingSelectPan.moved) {
          this._pendingSelectPan.moved = true;
          this.view.x = this._pendingSelectPan.origX + (e.clientX - this._pendingSelectPan.startX);
          this.view.y = this._pendingSelectPan.origY + (e.clientY - this._pendingSelectPan.startY);
          this.applyViewTransform();
        }
        return;
      }

      if (this._potDrag && window.SIM) {
        const dx = e.clientX - this._potDrag.startClientX;
        const dy = this._potDrag.startClientY - e.clientY;
        if (Math.hypot(dx, dy) > 6) {
          this._potDrag.moved = true;
          const nextPct = Math.max(0, Math.min(100, Math.round(this._potDrag.initPct + (dx + dy) * 0.5)));
          window.SIM.setPotentiometerValue(this._potDrag.comp, nextPct);
        }
        return;
      }

      if (this._pan) {
        this.view.x = this._pan.origX + (e.clientX - this._pan.startX);
        this.view.y = this._pan.origY + (e.clientY - this._pan.startY);
        this.applyViewTransform();
        return;
      }

      if (this._drag && this._drag.kind === "move") {
        // Exige deslocamento mínimo de 7px em tela para não mover componente durante toque rápido
        if (!this._drag.moved && Math.hypot(e.clientX - this._drag.startClientX, e.clientY - this._drag.startClientY) < 7) {
          return;
        }
        const step = this.snapEnabled ? 20 : 1;
        const dx = Math.round((world.x - this._drag.startWorld.x) / step) * step;
        const dy = Math.round((world.y - this._drag.startWorld.y) / step) * step;
        if (dx !== 0 || dy !== 0) {
          if (!this._drag.snapshotSaved) {
            this.pushHistory();
            this._drag.snapshotSaved = true;
          }
          this._drag.moved = true;
          const movedIds = new Set();
          this._drag.items.forEach((it) => {
            it.ref.x = it.origX + dx;
            it.ref.y = it.origY + dy;
            if (it.kind === "comp") movedIds.add(it.ref.id);
          });
          this.updateConnectedWires(movedIds);
          this.render();
        }
        return;
      }

      if (this._marquee) {
        this._marquee.x2 = world.x;
        this._marquee.y2 = world.y;
        this.renderOverlay();
        return;
      }

      if (this._wiring || this.tool === "place") {
        this.renderOverlay();
      }
    };

    CAD._onPointerUp = function (e) {
      if (e && e.pointerId !== undefined) {
        this._touchPointers.delete(e.pointerId);
      }

      if (this._pinchLock) {
        if (this._touchPointers.size === 0) {
          this._pinch = null;
          this._pinchLock = false;
        }
        return;
      }

      if (this._pendingPlace) {
        const pp = this._pendingPlace;
        this._pendingPlace = null;
        if (!pp.moved && this.tool === "place" && this.placeType) {
          this.addComponent(this.placeType, pp.world.x, pp.world.y);
          if (!pp.keepTool) this.setTool("select");
        }
        return;
      }

      if (this._pendingText) {
        const pt = this._pendingText;
        this._pendingText = null;
        if (!pt.moved) {
          this._openInlineTextEditor(pt.world.x, pt.world.y, null);
        }
        return;
      }

      if (this._pendingWire) {
        const pw = this._pendingWire;
        this._pendingWire = null;
        this._handleMobileWiringTap(pw.world, pw.domain);
        return;
      }

      if (this._pendingSelectPan) {
        const sp = this._pendingSelectPan;
        this._pendingSelectPan = null;
        if (!sp.moved) {
          this.selectedIds.clear();
          this.render();
          this._notify("selection");
        }
        return;
      }

      if (this._potDrag && window.SIM) {
        // No touch, toque curto seleciona o potenciômetro e abre o controle deslizante na barra flutuante
        this._potDrag = null;
        if (window.UI && window.UI.updateMobileFloatingBar) window.UI.updateMobileFloatingBar();
      }

      if (this._activeSimPress && window.SIM) {
        window.SIM.handlePointerUp(this._activeSimPress);
        this._activeSimPress = null;
      }

      if (this._pan) {
        this._pan = null;
        if (this.viewport) this.viewport.classList.remove("panning");
      }

      if (this._drag) {
        if (this._drag.moved) {
          this.saveAutosave();
          this._notify("selection");
        }
        this._drag = null;
      }

      if (this._marquee) {
        const xMin = Math.min(this._marquee.x1, this._marquee.x2);
        const xMax = Math.max(this._marquee.x1, this._marquee.x2);
        const yMin = Math.min(this._marquee.y1, this._marquee.y2);
        const yMax = Math.max(this._marquee.y1, this._marquee.y2);
        if (xMax - xMin > 6 || yMax - yMin > 6) {
          const sh = this.getActiveSheet();
          sh.components.forEach((c) => {
            if (c.x >= xMin && c.x <= xMax && c.y >= yMin && c.y <= yMax) this.selectedIds.add(c.id);
          });
          sh.texts.forEach((t) => {
            if (t.x >= xMin && t.x <= xMax && t.y >= yMin && t.y <= yMax) this.selectedIds.add(t.id);
          });
          this.render();
          this._notify("selection");
        }
        this._marquee = null;
        this.renderOverlay();
      }
    };

    // Garante limpeza de ponteiros em pointercancel (gesto interrompido pelo OS)
    window.addEventListener("pointercancel", (e) => {
      if (CAD._touchPointers && e.pointerId !== undefined) {
        CAD._touchPointers.delete(e.pointerId);
        if (CAD._touchPointers.size === 0) {
          CAD._pinch = null;
          CAD._pinchLock = false;
        }
      }
      CAD._pendingPlace = null;
      CAD._pendingText = null;
      CAD._pendingWire = null;
      CAD._pendingSelectPan = null;
      CAD._pan = null;
      CAD._drag = null;
      if (CAD._activeSimPress && window.SIM) {
        window.SIM.handlePointerUp(CAD._activeSimPress);
        CAD._activeSimPress = null;
      }
    });

    // Editor de texto em-tela amigável ao teclado virtual do celular
    CAD._openInlineTextEditor = function (wx, wy, existingTextObj) {
      const existing = document.getElementById("cad-inline-text-wrap");
      if (existing) existing.remove();

      const wrap = document.createElement("div");
      wrap.id = "cad-inline-text-wrap";
      wrap.className = "mobile-floating-bar";
      wrap.style.top = "14px";
      wrap.style.bottom = "auto";
      wrap.innerHTML = `
        <input id="cad-inline-text-input" type="text" placeholder="Texto técnico..." value="${esc(existingTextObj ? existingTextObj.text : "")}" style="min-width:170px;min-height:38px;font-size:14px;" />
        <button type="button" id="cad-inline-text-ok" class="mobile-float-btn primary">✓ OK</button>
        <button type="button" id="cad-inline-text-cancel" class="mobile-float-btn">✕</button>
      `;

      const input = wrap.querySelector("#cad-inline-text-input");
      const closeWrap = () => {
        if (wrap.parentNode) wrap.remove();
      };
      const commit = () => {
        const val = input.value.trim();
        closeWrap();
        if (existingTextObj) {
          if (val && val !== existingTextObj.text) {
            this.pushHistory();
            existingTextObj.text = val;
            this.saveAutosave();
            this.render();
            this._notify("selection");
          }
        } else if (val) {
          this.addText(wx, wy, val);
          this.setTool("select");
        }
      };

      const okBtn = wrap.querySelector("#cad-inline-text-ok");
      const cancelBtn = wrap.querySelector("#cad-inline-text-cancel");
      if (okBtn) okBtn.addEventListener("click", commit);
      if (cancelBtn) {
        cancelBtn.addEventListener("click", () => {
          closeWrap();
          this.setTool("select");
        });
      }
      if (input) {
        input.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter") {
            ev.preventDefault();
            commit();
          } else if (ev.key === "Escape") {
            closeWrap();
            this.setTool("select");
          }
        });
      }

      if (this.viewport) this.viewport.appendChild(wrap);
      setTimeout(() => input && input.focus(), 20);
    };
  }

  // ==================== 3. EXTENSÃO DE UI PARA TOUCH & MOBILE ====================
  if (window.UI) {
    const UI = window.UI;

    // Status de simulação para os 3 novos símbolos
    const origGetSimStatus = UI.getComponentSimStatus.bind(UI);
    UI.getComponentSimStatus = function (comp) {
      const sim = window.SIM ? window.SIM.simState : null;
      const st = sim && sim.compStates ? sim.compStates[comp.id] || {} : {};
      const runningOrPaused = !!(sim && (sim.running || sim.paused || sim.fault));
      if (runningOrPaused) {
        if (comp.type === "el_btn_emerg_no") {
          const isLatched = !!(st.pressed !== undefined ? st.pressed : comp.props?.latched);
          return isLatched ? { text: "Acionado / Fechado (3-4)", cls: "active" } : { text: "Aberto (Repouso)", cls: "" };
        }
        if (comp.type === "el_contact_spdt") {
          return st.closed ? { text: "Ativo: 11↔14 Fechado", cls: "active" } : { text: "Repouso: 11↔12 Fechado", cls: "" };
        }
        if (comp.type === "el_contact_ton_spdt") {
          return st.closed ? { text: "Temporizado: 15↔18 Fechado", cls: "active" } : { text: "Repouso: 15↔16 Fechado", cls: "" };
        }
      }
      return origGetSimStatus(comp);
    };

    // Adiciona Nudge 20px + X/Y editáveis + Travar/Destravar Touch + Editar Texto no Inspetor
    const origRenderInspector = UI.renderInspector.bind(UI);
    UI.renderInspector = function () {
      origRenderInspector();
      const bodyEl = document.getElementById("inspector-body");
      if (!bodyEl || !window.CAD) return;

      const sh = window.CAD.getActiveSheet();
      const selIds = Array.from(window.CAD.selectedIds);
      if (selIds.length !== 1) {
        this.updateMobileDockIndicators();
        return;
      }

      const comp = sh.components.find((c) => c.id === selIds[0]);
      const textObj = !comp ? sh.texts.find((t) => t.id === selIds[0]) : null;

      if (comp) {
        const isSim = !!(window.SIM && window.SIM.isRunningOrPaused());
        // Se simulação rodando e componente é interativo, adiciona controle direto Touch no topo
        if (isSim && window.SIM.isInteractiveType(comp.type)) {
          const simMeta = this.getComponentSimStatus(comp);
          const ctrlBox = document.createElement("div");
          ctrlBox.className = "inspector-section";
          ctrlBox.innerHTML = `
            <div class="inspector-section-title">Controle por Toque (Simulação)</div>
            <div class="insp-actions">
              <button type="button" id="mob-insp-actuate" class="insp-btn" style="grid-column:span 2;background:var(--accent-cyan-dim);border-color:var(--accent-cyan);">
                ⚡ Acionar / Travar (${esc(comp.tag || "Comp")})
              </button>
            </div>
          `;
          bodyEl.insertBefore(ctrlBox, bodyEl.firstChild);
          const actBtn = ctrlBox.querySelector("#mob-insp-actuate");
          if (actBtn) {
            actBtn.addEventListener("click", () => {
              window.SIM.toggleLatchComp(comp);
              this.renderInspector();
              this.updateMobileFloatingBar();
            });
          }
        }

        // Adiciona X/Y editável e Nudge 20px no inspetor
        const nudgeSec = document.createElement("div");
        nudgeSec.className = "inspector-section";
        nudgeSec.innerHTML = `
          <div class="inspector-section-title">Ajuste Fino de Posição (Grade 20px)</div>
          <div class="insp-row-2">
            <div class="insp-field">
              <label for="mob-insp-x">X (px)</label>
              <input id="mob-insp-x" type="number" step="20" value="${comp.x}" />
            </div>
            <div class="insp-field">
              <label for="mob-insp-y">Y (px)</label>
              <input id="mob-insp-y" type="number" step="20" value="${comp.y}" />
            </div>
          </div>
          <div class="mobile-nudge-card">
            <div class="mobile-nudge-grid">
              <span></span>
              <button type="button" class="mobile-nudge-btn" data-nudge="0,-20" aria-label="Mover para cima">▲</button>
              <span></span>
              <button type="button" class="mobile-nudge-btn" data-nudge="-20,0" aria-label="Mover para esquerda">◀</button>
              <button type="button" class="mobile-nudge-btn" data-nudge="0,20" aria-label="Mover para baixo">▼</button>
              <button type="button" class="mobile-nudge-btn" data-nudge="20,0" aria-label="Mover para direita">▶</button>
            </div>
          </div>
        `;
        bodyEl.appendChild(nudgeSec);

        const ix = nudgeSec.querySelector("#mob-insp-x");
        const iy = nudgeSec.querySelector("#mob-insp-y");
        const applyXY = () => {
          if (!ix || !iy) return;
          const nx = Math.round((Number(ix.value) || 0) / (window.CAD.snapEnabled ? 20 : 1)) * (window.CAD.snapEnabled ? 20 : 1);
          const ny = Math.round((Number(iy.value) || 0) / (window.CAD.snapEnabled ? 20 : 1)) * (window.CAD.snapEnabled ? 20 : 1);
          window.CAD.pushHistory();
          comp.x = nx;
          comp.y = ny;
          window.CAD.updateConnectedWires(new Set([comp.id]));
          window.CAD.saveAutosave();
          window.CAD.render();
          this.renderInspector();
        };
        if (ix) ix.addEventListener("change", applyXY);
        if (iy) iy.addEventListener("change", applyXY);

        nudgeSec.querySelectorAll("[data-nudge]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const [dx, dy] = btn.dataset.nudge.split(",").map(Number);
            window.CAD.nudgeSelection(dx, dy);
          });
        });

        // Quando clicar em "Editar Ladder" dentro do inspetor, fecha o inspetor drawer antes de abrir o modal
        const ldrBtn = bodyEl.querySelector("#insp-open-ladder");
        if (ldrBtn) {
          ldrBtn.addEventListener("click", () => {
            this.setPanelCollapsed("right", true, true);
          });
        }
      } else if (textObj) {
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "insp-btn";
        editBtn.style.marginTop = "8px";
        editBtn.style.width = "100%";
        editBtn.textContent = "✎ Editar Conteúdo do Texto";
        editBtn.addEventListener("click", () => {
          this.setPanelCollapsed("right", true, true);
          window.CAD._openInlineTextEditor(textObj.x, textObj.y, textObj);
        });
        bodyEl.appendChild(editBtn);
      }

      this.updateMobileDockIndicators();
      this.updateMobileFloatingBar();
    };

    // Fecha o drawer da Biblioteca automaticamente ao tocar em um item para inserir
    const libCatEl = document.getElementById("lib-categories");
    if (libCatEl) {
      libCatEl.addEventListener("click", (ev) => {
        const card = ev.target && ev.target.closest ? ev.target.closest(".lib-item[data-symbol-id]") : null;
        if (!card) return;
        if (isMobileLayout()) {
          UI.setPanelCollapsed("left", true, true);
        }
        UI.updateMobileFloatingBar();
      });
    }

    const origApplyTheme = UI.applyTheme.bind(UI);
    UI.applyTheme = function (theme, persist = true) {
      origApplyTheme(theme, persist);
      const isLight = this.currentTheme === "light";
      const mDark = document.getElementById("mob-theme-dark");
      const mLight = document.getElementById("mob-theme-light");
      if (mDark) mDark.classList.toggle("active", !isLight);
      if (mLight) mLight.classList.toggle("active", isLight);
    };

    // Sincroniza backdrop e botões do dock ao abrir/recolher painéis laterais
    const origSetPanelCollapsed = UI.setPanelCollapsed.bind(UI);
    UI.setPanelCollapsed = function (side, collapsed, skipFit) {
      if (!collapsed && isMobileLayout()) {
        // Abre apenas um drawer por vez no celular para não sobrepor
        const other = side === "left" ? "right" : "left";
        origSetPanelCollapsed(other, true, true);
        this.closeMobilePopovers();
      }
      origSetPanelCollapsed(side, collapsed, skipFit);
      this.syncMobileDrawersUI();
    };

    UI.syncMobileDrawersUI = function () {
      const leftOpen = !this._panelCollapsed.left;
      const rightOpen = !this._panelCollapsed.right;
      const bd = document.getElementById("mobile-drawer-backdrop");
      if (bd) {
        bd.hidden = !(isMobileLayout() && (leftOpen || rightOpen));
      }
      const dockLib = document.getElementById("mob-dock-library");
      const dockInsp = document.getElementById("mob-dock-inspector");
      if (dockLib) dockLib.classList.toggle("active", leftOpen);
      if (dockInsp) dockInsp.classList.toggle("active", rightOpen);
    };

    UI.closeMobilePopovers = function () {
      ["mobile-action-menu", "mobile-tool-tray", "mobile-sheet-popover"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.hidden = true;
      });
      const menuBtn = document.getElementById("btn-mobile-menu");
      if (menuBtn) menuBtn.classList.remove("active");
      const toolBtn = document.getElementById("mob-dock-tools");
      if (toolBtn) toolBtn.classList.remove("active");
      const sheetBtn = document.getElementById("mob-dock-sheets");
      if (sheetBtn) sheetBtn.classList.remove("active");
    };

    UI.updateMobileDockIndicators = function () {
      if (!window.CAD) return;
      const sh = window.CAD.getActiveSheet();
      const sheetLbl = document.getElementById("mob-dock-sheet-label");
      if (sheetLbl && sh) {
        const clean = sh.name.replace(/^Folha\s*/i, "Folha ").split(" - ")[0].trim();
        sheetLbl.textContent = clean.slice(0, 12);
      }
      const badge = document.getElementById("mob-insp-badge");
      if (badge) {
        badge.hidden = !(window.CAD.selectedIds && window.CAD.selectedIds.size > 0);
      }
      const toolLbl = document.getElementById("mob-dock-tool-label");
      if (toolLbl) {
        const map = {
          select: "Sel.",
          wire_electric: "Fio",
          wire_pneumatic: "Tubo",
          wire_hydraulic: "Hidr.",
          text: "Texto",
          pan: "Pan",
          place: "Inserir",
        };
        toolLbl.textContent = map[window.CAD.tool] || "Ferram.";
      }
      document.body.classList.toggle("ef-wiring-mode", !!(window.CAD.getToolDomain && window.CAD.getToolDomain()));
    };

    UI.renderMobileSheetPopover = function () {
      const listEl = document.getElementById("mobile-sheet-list");
      if (!listEl || !window.CAD) return;
      const sheets = window.CAD.project.sheets || [];
      const activeId = window.CAD.project.activeSheetId;
      listEl.innerHTML = "";
      sheets.forEach((sh) => {
        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.gap = "6px";
        row.style.marginBottom = "6px";

        const selBtn = document.createElement("button");
        selBtn.type = "button";
        selBtn.className = "mobile-menu-btn" + (sh.id === activeId ? " active" : "");
        selBtn.style.flex = "1";
        selBtn.textContent = sh.name;
        selBtn.addEventListener("click", () => {
          window.CAD.setActiveSheet(sh.id);
          this.closeMobilePopovers();
        });
        row.appendChild(selBtn);

        if (sheets.length > 1) {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "mobile-menu-btn danger";
          delBtn.style.minWidth = "44px";
          delBtn.style.justifyContent = "center";
          delBtn.textContent = "🗑";
          delBtn.addEventListener("click", () => {
            window.CAD.deleteSheet(sh.id);
            this.renderMobileSheetPopover();
          });
          row.appendChild(delBtn);
        }
        listEl.appendChild(row);
      });

      const activeSh = window.CAD.getActiveSheet();
      if (activeSh) {
        const renRow = document.createElement("div");
        renRow.style.display = "flex";
        renRow.style.gap = "6px";
        renRow.style.marginTop = "10px";
        renRow.style.paddingTop = "10px";
        renRow.style.borderTop = "1px solid var(--border-subtle)";
        renRow.innerHTML = `
          <input type="text" id="mob-sheet-rename-input" value="${esc(activeSh.name)}" placeholder="Nome da folha..." style="flex:1;min-height:40px;font-size:13px;" />
          <button type="button" id="mob-sheet-rename-btn" class="mobile-float-btn primary">Renomear</button>
        `;
        const renBtn = renRow.querySelector("#mob-sheet-rename-btn");
        const renInp = renRow.querySelector("#mob-sheet-rename-input");
        if (renBtn && renInp) {
          renBtn.addEventListener("click", () => {
            const val = renInp.value.trim();
            if (val) {
              window.CAD.renameSheet(activeSh.id, val);
              this.renderMobileSheetPopover();
            }
          });
        }
        listEl.appendChild(renRow);
      }
    };

    // Barra flutuante contextual na prancha (zero mouse / zero teclado)
    UI.updateMobileFloatingBar = function () {
      const bar = document.getElementById("mobile-floating-bar");
      if (!bar || !window.CAD) return;

      const CAD = window.CAD;
      const SIM = window.SIM;
      const isSim = !!(SIM && SIM.isRunningOrPaused());
      const bindBarClick = (sel, fn) => {
        const el = bar.querySelector(sel);
        if (el) el.addEventListener("click", fn);
      };

      // 1. Modo Inserir Símbolo (Place)
      if (!isSim && CAD.tool === "place" && CAD.placeType) {
        const def = window.SYMBOLS ? window.SYMBOLS[CAD.placeType] : null;
        const name = def ? def.name : CAD.placeType;
        bar.hidden = false;
        bar.innerHTML = `
          <span class="mobile-float-label">Toque p/ inserir: ${esc(name)}</span>
          <button type="button" id="mob-fl-multi" class="mobile-float-btn${CAD._mobileMultiPlace ? " active" : ""}">Multi: ${CAD._mobileMultiPlace ? "ON" : "OFF"}</button>
          <button type="button" id="mob-fl-cancel" class="mobile-float-btn danger">Cancelar</button>
        `;
        bindBarClick("#mob-fl-multi", () => {
          CAD._mobileMultiPlace = !CAD._mobileMultiPlace;
          this.updateMobileFloatingBar();
        });
        bindBarClick("#mob-fl-cancel", () => {
          CAD._mobileMultiPlace = false;
          CAD.setTool("select");
        });
        return;
      }

      // 2. Modo Fio / Tubo / Mangueira
      const wDom = CAD.getToolDomain ? CAD.getToolDomain() : null;
      if (!isSim && wDom) {
        const domName = wDom === "pneumatic" ? "Tubo Pneum." : wDom === "hydraulic" ? "Mang. Hidr." : "Fio Elétrico";
        bar.hidden = false;
        if (CAD._wiring) {
          bar.innerHTML = `
            <span class="mobile-float-label">De ${esc(CAD._wiring.fromLabel || "Origem")} → Toque no destino</span>
            <button type="button" id="mob-fl-wire-undo" class="mobile-float-btn">↺ Ponto</button>
            <button type="button" id="mob-fl-wire-cancel" class="mobile-float-btn danger">Cancelar</button>
          `;
          bindBarClick("#mob-fl-wire-undo", () => CAD.undoLastWiringPoint());
          bindBarClick("#mob-fl-wire-cancel", () => {
            CAD._wiring = null;
            CAD.renderOverlay();
            this.updateMobileFloatingBar();
          });
        } else {
          bar.innerHTML = `
            <span class="mobile-float-label">${esc(domName)}: toque no borne de origem</span>
            <button type="button" id="mob-fl-wire-done" class="mobile-float-btn primary">Concluir</button>
          `;
          bindBarClick("#mob-fl-wire-done", () => CAD.setTool("select"));
        }
        return;
      }

      // 3. Seleção ativa (Edição ou Simulação)
      const selIds = Array.from(CAD.selectedIds || []);
      if (selIds.length === 0) {
        bar.hidden = true;
        bar.innerHTML = "";
        return;
      }

      const sh = CAD.getActiveSheet();
      const comp = selIds.length === 1 ? sh.components.find((c) => c.id === selIds[0]) : null;
      const textObj = !comp && selIds.length === 1 ? sh.texts.find((t) => t.id === selIds[0]) : null;

      if (isSim) {
        if (!comp) {
          bar.hidden = true;
          bar.innerHTML = "";
          return;
        }
        if (comp.type === "el_potentiometer") {
          const pct = Math.max(0, Math.min(100, Number(comp.props?.valuePct ?? 50)));
          bar.hidden = false;
          bar.innerHTML = `
            <span class="mobile-float-label">${esc(comp.tag || "RP1")}</span>
            <div class="mobile-pot-slider-wrap">
              <button type="button" id="mob-pot-minus" class="mobile-float-btn">-10%</button>
              <input id="mob-pot-range" type="range" min="0" max="100" step="1" value="${Math.round(pct)}" />
              <button type="button" id="mob-pot-plus" class="mobile-float-btn">+10%</button>
              <span id="mob-pot-val" class="mobile-pot-val">${Math.round(pct)}%</span>
            </div>
          `;
          const range = bar.querySelector("#mob-pot-range");
          const valEl = bar.querySelector("#mob-pot-val");
          const apply = (v) => {
            const p = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
            if (range) range.value = String(p);
            if (valEl) valEl.textContent = `${p}%`;
            SIM.setPotentiometerValue(comp, p);
          };
          if (range) range.addEventListener("input", () => apply(range.value));
          bindBarClick("#mob-pot-minus", () => apply((range ? Number(range.value) : pct) - 10));
          bindBarClick("#mob-pot-plus", () => apply((range ? Number(range.value) : pct) + 10));
          return;
        }

        if (comp.type === "el_vfd_weg") {
          const st = (SIM.simState.compStates && SIM.simState.compStates[comp.id]) || {};
          const hmiRun = !!(comp.props && comp.props.hmiRun);
          bar.hidden = false;
          bar.innerHTML = `
            <span class="mobile-float-label">${esc(comp.tag || "U1")} (${Number(st.outFreqHz || 0).toFixed(1)}Hz)</span>
            <button type="button" id="mob-vfd-hmi" class="mobile-float-btn${hmiRun ? " danger" : " primary"}">${hmiRun ? "■ Parar HMI" : "▶ RUN HMI"}</button>
            <button type="button" id="mob-open-insp" class="mobile-float-btn">⚙ Parâmetros</button>
          `;
          bindBarClick("#mob-vfd-hmi", () => {
            if (!comp.props) comp.props = {};
            comp.props.hmiRun = !comp.props.hmiRun;
            SIM.step(0);
            this.renderInspector();
            this.updateMobileFloatingBar();
          });
          bindBarClick("#mob-open-insp", () => this.setPanelCollapsed("right", false));
          return;
        }

        if (SIM.isInteractiveType(comp.type)) {
          const st = (SIM.simState.compStates && SIM.simState.compStates[comp.id]) || {};
          const isLatched = !!(st.latched || st.closed || st.tripped);
          bar.hidden = false;
          bar.innerHTML = `
            <span class="mobile-float-label">${esc(comp.tag || "Atuador")}</span>
            <button type="button" id="mob-sim-latch" class="mobile-float-btn${isLatched ? " active" : " primary"}">⚡ Travar / Alternar</button>
            <button type="button" id="mob-open-insp" class="mobile-float-btn">⚙</button>
          `;
          bindBarClick("#mob-sim-latch", () => {
            SIM.toggleLatchComp(comp);
            this.renderInspector();
            this.updateMobileFloatingBar();
          });
          bindBarClick("#mob-open-insp", () => this.setPanelCollapsed("right", false));
          return;
        }

        bar.hidden = true;
        bar.innerHTML = "";
        return;
      }

      // Modo Edição com seleção
      bar.hidden = false;
      const lbl = comp ? comp.tag || comp.type : textObj ? "Texto" : `${selIds.length} itens`;
      bar.innerHTML = `
        <span class="mobile-float-label">${esc(lbl)}</span>
        ${comp && comp.type === "plc_compact" ? `<button type="button" id="mob-fl-ladder" class="mobile-float-btn primary">⚡ Ladder</button>` : ""}
        ${textObj ? `<button type="button" id="mob-fl-edit-text" class="mobile-float-btn primary">✎ Editar</button>` : ""}
        ${comp ? `<button type="button" id="mob-fl-rot" class="mobile-float-btn">↻ 90°</button>` : ""}
        <button type="button" id="mob-fl-nudge-toggle" class="mobile-float-btn${CAD._mobileNudgeOpen ? " active" : ""}">✥ Mover</button>
        <button type="button" id="mob-fl-insp" class="mobile-float-btn">⚙</button>
        <button type="button" id="mob-fl-del" class="mobile-float-btn danger">🗑</button>
        ${
          CAD._mobileNudgeOpen
            ? `<div style="width:100%;display:flex;justify-content:center;gap:6px;padding-top:4px;border-top:1px solid var(--border-subtle);">
                 <button type="button" class="mobile-float-btn" data-fl-nudge="-20,0">◀</button>
                 <button type="button" class="mobile-float-btn" data-fl-nudge="0,-20">▲</button>
                 <button type="button" class="mobile-float-btn" data-fl-nudge="0,20">▼</button>
                 <button type="button" class="mobile-float-btn" data-fl-nudge="20,0">▶</button>
               </div>`
            : ""
        }
      `;

      bindBarClick("#mob-fl-ladder", () => this.openModal("modal-ladder"));
      if (textObj) bindBarClick("#mob-fl-edit-text", () => CAD._openInlineTextEditor(textObj.x, textObj.y, textObj));
      bindBarClick("#mob-fl-rot", () => CAD.rotateSelection(90));
      bindBarClick("#mob-fl-nudge-toggle", () => {
        CAD._mobileNudgeOpen = !CAD._mobileNudgeOpen;
        this.updateMobileFloatingBar();
      });
      bindBarClick("#mob-fl-insp", () => this.setPanelCollapsed("right", false));
      bindBarClick("#mob-fl-del", () => CAD.deleteSelection());
      bar.querySelectorAll("[data-fl-nudge]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const [dx, dy] = btn.dataset.flNudge.split(",").map(Number);
          CAD.nudgeSelection(dx, dy);
        });
      });
    };

    // Evita popup automático de teclado no popover Ladder no celular
    const origOpenContactPop = UI._openLadderContactPopover.bind(UI);
    UI._openLadderContactPopover = function (rIdx, bIdx, nIdx, anchorEl) {
      origOpenContactPop(rIdx, bIdx, nIdx, anchorEl);
      if (isMobileLayout()) {
        setTimeout(() => {
          const inp = document.getElementById("ldr-pop-addr");
          if (inp && document.activeElement === inp) {
            inp.blur();
            if (window.getSelection) window.getSelection().removeAllRanges();
          }
        }, 35);
      }
    };

    const origSyncToolbar = UI.syncToolbarState.bind(UI);
    UI.syncToolbarState = function () {
      origSyncToolbar();
      this.updateMobileDockIndicators();
      this.updateMobileFloatingBar();
      document.querySelectorAll("#mobile-tool-tray [data-mob-tool]").forEach((btn) => {
        btn.classList.toggle("active", !!(window.CAD && window.CAD.tool === btn.dataset.mobTool));
      });
      const mSnap = document.getElementById("mob-btn-snap");
      if (mSnap && window.CAD) {
        mSnap.classList.toggle("active", window.CAD.snapEnabled);
        mSnap.textContent = `Snap: ${window.CAD.snapEnabled ? "ON" : "OFF"}`;
      }
      const mGrid = document.getElementById("mob-btn-grid");
      if (mGrid && window.CAD) {
        mGrid.classList.toggle("active", window.CAD.showGrid);
        mGrid.textContent = `Grade: ${window.CAD.showGrid ? "ON" : "OFF"}`;
      }
    };

    const origRenderTabs = UI.renderSheetTabs.bind(UI);
    UI.renderSheetTabs = function () {
      origRenderTabs();
      this.updateMobileDockIndicators();
      const pop = document.getElementById("mobile-sheet-popover");
      if (pop && !pop.hidden) this.renderMobileSheetPopover();
    };

    const origUpdateSimUI = UI.updateSimUI.bind(UI);
    UI.updateSimUI = function (kind) {
      origUpdateSimUI(kind);
      if (kind === "status" || kind === "fault") {
        this.updateMobileFloatingBar();
      } else if (window.CAD && window.CAD.selectedIds && window.CAD.selectedIds.size === 1) {
        const sh = window.CAD.getActiveSheet();
        const id = Array.from(window.CAD.selectedIds)[0];
        const comp = sh && sh.components.find((c) => c.id === id);
        if (comp && comp.type === "el_vfd_weg") {
          const barLabel = document.querySelector("#mobile-floating-bar .mobile-float-label");
          const st = window.SIM && window.SIM.simState.compStates[comp.id];
          if (barLabel && st) {
            barLabel.textContent = `${comp.tag || "U1"} (${Number(st.outFreqHz || 0).toFixed(1)}Hz)`;
          }
        }
      }
    };

    const origOpenModal = UI.openModal.bind(UI);
    UI.openModal = function (id) {
      this.closeMobilePopovers();
      if (isMobileLayout()) {
        this.setPanelCollapsed("left", true, true);
        this.setPanelCollapsed("right", true, true);
      }
      return origOpenModal(id);
    };

    // ==================== 4. BINDING DOS NOVOS CONTROLES MOBILE ====================
    function bindMobileControls() {
      const backdrop = document.getElementById("mobile-drawer-backdrop");
      if (backdrop) {
        backdrop.addEventListener("click", () => {
          UI.setPanelCollapsed("left", true, true);
          UI.setPanelCollapsed("right", true, true);
          UI.closeMobilePopovers();
        });
      }

      // Botão Menu ☰
      const btnMenu = document.getElementById("btn-mobile-menu");
      const menuEl = document.getElementById("mobile-action-menu");
      if (btnMenu && menuEl) {
        btnMenu.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = menuEl.hidden;
          UI.closeMobilePopovers();
          if (willOpen) {
            UI.setPanelCollapsed("left", true, true);
            UI.setPanelCollapsed("right", true, true);
            menuEl.hidden = false;
            btnMenu.classList.add("active");
          }
        });
      }
      const btnMenuClose = document.getElementById("btn-mobile-menu-close");
      if (btnMenuClose) btnMenuClose.addEventListener("click", () => UI.closeMobilePopovers());

      // Popover de Ferramentas
      const btnTools = document.getElementById("mob-dock-tools");
      const toolTray = document.getElementById("mobile-tool-tray");
      if (btnTools && toolTray) {
        btnTools.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = toolTray.hidden;
          UI.closeMobilePopovers();
          if (willOpen) {
            UI.setPanelCollapsed("left", true, true);
            UI.setPanelCollapsed("right", true, true);
            toolTray.hidden = false;
            btnTools.classList.add("active");
          }
        });
      }
      const btnToolClose = document.getElementById("btn-mobile-tool-close");
      if (btnToolClose) btnToolClose.addEventListener("click", () => UI.closeMobilePopovers());

      document.querySelectorAll("#mobile-tool-tray [data-mob-tool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (window.CAD) window.CAD.setTool(btn.dataset.mobTool);
          UI.closeMobilePopovers();
        });
      });

      // Popover de Folhas
      const btnSheets = document.getElementById("mob-dock-sheets");
      const sheetPop = document.getElementById("mobile-sheet-popover");
      if (btnSheets && sheetPop) {
        btnSheets.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = sheetPop.hidden;
          UI.closeMobilePopovers();
          if (willOpen) {
            UI.setPanelCollapsed("left", true, true);
            UI.setPanelCollapsed("right", true, true);
            UI.renderMobileSheetPopover();
            sheetPop.hidden = false;
            btnSheets.classList.add("active");
          }
        });
      }
      const btnSheetClose = document.getElementById("btn-mobile-sheet-close");
      if (btnSheetClose) btnSheetClose.addEventListener("click", () => UI.closeMobilePopovers());

      const btnMobAddSheet = document.getElementById("mob-btn-add-sheet");
      if (btnMobAddSheet) {
        btnMobAddSheet.addEventListener("click", () => {
          if (window.CAD) window.CAD.addSheet();
          UI.renderMobileSheetPopover();
        });
      }

      // Dock: Biblioteca, Inspetor, Ladder
      const dockLib = document.getElementById("mob-dock-library");
      if (dockLib) {
        dockLib.addEventListener("click", () => {
          UI.setPanelCollapsed("left", !UI._panelCollapsed.left, true);
        });
      }
      const dockInsp = document.getElementById("mob-dock-inspector");
      if (dockInsp) {
        dockInsp.addEventListener("click", () => {
          UI.setPanelCollapsed("right", !UI._panelCollapsed.right, true);
        });
      }
      const dockLadder = document.getElementById("mob-dock-ladder");
      if (dockLadder) {
        dockLadder.addEventListener("click", () => UI.openModal("modal-ladder"));
      }

      // Zoom FAB (+ / - / Fit)
      const zoomBy = (factor) => {
        if (!window.CAD || !window.CAD.svg) return;
        const rect = window.CAD.svg.getBoundingClientRect();
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const nextZoom = Math.max(0.25, Math.min(4.0, window.CAD.view.zoom * factor));
        const scale = nextZoom / window.CAD.view.zoom;
        window.CAD.view.x = cx - (cx - window.CAD.view.x) * scale;
        window.CAD.view.y = cy - (cy - window.CAD.view.y) * scale;
        window.CAD.view.zoom = nextZoom;
        window.CAD.applyViewTransform();
      };
      const btnZIn = document.getElementById("mob-zoom-in");
      const btnZOut = document.getElementById("mob-zoom-out");
      const btnZFit = document.getElementById("mob-zoom-fit");
      if (btnZIn) btnZIn.addEventListener("click", () => zoomBy(1.22));
      if (btnZOut) btnZOut.addEventListener("click", () => zoomBy(0.82));
      if (btnZFit) btnZFit.addEventListener("click", () => window.CAD && window.CAD.fitToScreen());

      // Ações delegadas do Menu Mobile -> acionam os mesmos handlers existentes
      const mapClicks = {
        "mob-btn-new": "btn-new",
        "mob-btn-open": "btn-open",
        "mob-btn-save": "btn-save",
        "mob-btn-pdf": "btn-export-pdf",
        "mob-btn-svg": "btn-export-svg",
        "mob-btn-png": "btn-export-png",
        "mob-btn-bom-csv": "btn-export-bom",
        "mob-btn-undo": "btn-undo",
        "mob-btn-redo": "btn-redo",
        "mob-btn-rotate": "btn-rotate",
        "mob-btn-flip": "btn-flip",
        "mob-btn-dup": "btn-duplicate",
        "mob-btn-del": "btn-delete",
        "mob-btn-erc": "btn-run-erc",
        "mob-btn-ladder": "btn-open-ladder",
        "mob-btn-bom": "btn-open-bom",
        "mob-btn-titleblock": "btn-open-titleblock",
        "mob-btn-snap": "btn-toggle-snap",
        "mob-btn-grid": "btn-toggle-grid",
        "mob-btn-fit": "btn-fit",
      };
      Object.entries(mapClicks).forEach(([mobId, origId]) => {
        const mEl = document.getElementById(mobId);
        const oEl = document.getElementById(origId);
        if (mEl && oEl) {
          mEl.addEventListener("click", () => {
            if (mobId !== "mob-btn-snap" && mobId !== "mob-btn-grid") UI.closeMobilePopovers();
            oEl.click();
          });
        }
      });

      // Abrir Trajeto-Passo ou Console ERC pelo Menu Mobile
      const btnTraj = document.getElementById("mob-btn-trajeto");
      if (btnTraj) {
        btnTraj.addEventListener("click", () => {
          UI.closeMobilePopovers();
          UI.setDrawerCollapsed(false);
          UI.setDrawerTab("trajeto");
        });
      }

      // Velocidade da simulação espelhada no Menu Mobile
      const mobSpeed = document.getElementById("mob-sim-speed");
      const origSpeed = document.getElementById("sim-speed");
      if (mobSpeed && origSpeed) {
        mobSpeed.value = origSpeed.value;
        mobSpeed.addEventListener("change", () => {
          origSpeed.value = mobSpeed.value;
          window.SIM.setSpeed(mobSpeed.value);
        });
      }

      // Exemplos no Menu Mobile
      document.querySelectorAll("#mobile-action-menu [data-mob-example]").forEach((btn) => {
        btn.addEventListener("click", () => {
          UI.closeMobilePopovers();
          UI.loadExample(btn.dataset.mobExample);
        });
      });

      // Tema no Menu Mobile
      const mobDark = document.getElementById("mob-theme-dark");
      const mobLight = document.getElementById("mob-theme-light");
      if (mobDark) mobDark.addEventListener("click", () => UI.applyTheme("dark", true));
      if (mobLight) mobLight.addEventListener("click", () => UI.applyTheme("light", true));
      UI.applyTheme(UI.currentTheme || "dark", false);

      // Fecha painéis laterais ao iniciar ou redimensionar para tela mobile/touch para dar foco total à prancha
      let lastMobile = isMobileLayout();
      if (lastMobile) {
        UI.setPanelCollapsed("left", true, true);
        UI.setPanelCollapsed("right", true, true);
      }
      UI.syncToolbarState();
      if (window.CAD && typeof window.CAD.fitToScreen === "function") {
        setTimeout(() => window.CAD.fitToScreen(), 40);
      }
      if (typeof window.addEventListener === "function") {
        window.addEventListener("resize", () => {
          const nowMobile = isMobileLayout();
          if (nowMobile && !lastMobile) {
            UI.setPanelCollapsed("left", true, true);
            UI.setPanelCollapsed("right", true, true);
          }
          lastMobile = nowMobile;
          UI.syncMobileDrawersUI();
          if (window.CAD && typeof window.CAD.fitToScreen === "function") {
            window.CAD.fitToScreen();
          }
        });
      }
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bindMobileControls);
    } else {
      bindMobileControls();
    }
  }
})();
