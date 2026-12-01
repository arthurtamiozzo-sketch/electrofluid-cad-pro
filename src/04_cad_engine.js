/* ============================================================================
   ElectroFluid CAD Pro — Motor CAD Vetorial SVG, Multi-folhas, Roteamento & Cross-Ref
   ============================================================================ */

(function () {
  "use strict";

  const GRID = 20;
  const MAX_HISTORY = 50;
  const AUTOSAVE_KEY = "electrofluid_cad_pro_autosave_v1";

  const PAPER_SIZES = {
    A4: { width: 1120, height: 790 },
    A3: { width: 1580, height: 1120 },
  };

  function uid(prefix) {
    return prefix + "_" + Math.random().toString(36).slice(2, 9);
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function createEmptyProject() {
    return {
      version: "1.0",
      meta: {
        title: "Novo Projeto ElectroFluid",
        institution: "Automação Industrial",
        author: "Projetista",
        reviewer: "",
        date: todayISO(),
        revision: "Rev. 01",
        scale: "S/E",
        paperSize: "A4",
      },
      activeSheetId: "sheet_1",
      sheets: [
        {
          id: "sheet_1",
          name: "Folha 1 - Principal",
          components: [],
          wires: [],
          junctions: [],
          texts: [],
        },
      ],
      ladder: {
        rungs: [
          {
            id: "r1",
            comment: "Exemplo: Selo principal I0.0 / I0.1 -> Q0.0",
            branches: [
              [
                { type: "XIC", address: "I0.0" },
                { type: "XIO", address: "I0.1" },
              ],
              [
                { type: "XIC", address: "Q0.0" },
                { type: "XIO", address: "I0.1" },
              ],
            ],
            output: { type: "OTE", address: "Q0.0", preset: 0 },
          },
        ],
      },
      bomSpecs: {},
    };
  }

  // ==================== GEOMETRIA & PINOS ====================

  function snapVal(v, enabled) {
    if (!enabled) return Math.round(v);
    return Math.round(v / GRID) * GRID;
  }

  function getSymbolDef(type) {
    return (window.SYMBOLS && window.SYMBOLS[type]) || null;
  }

  function getComponentPorts(comp) {
    const def = getSymbolDef(comp.type);
    if (!def) return [];
    const basePorts = typeof def.getPorts === "function" ? def.getPorts(comp) : def.ports || [];
    const rot = ((Number(comp.rotation) || 0) % 360 + 360) % 360;
    const rad = (rot * Math.PI) / 180;
    const cos = Math.round(Math.cos(rad));
    const sin = Math.round(Math.sin(rad));
    const fx = comp.flipX ? -1 : 1;

    return basePorts.map((p) => {
      const lx = p.x * fx;
      const ly = p.y;
      const rx = lx * cos - ly * sin;
      const ry = lx * sin + ly * cos;
      return {
        id: p.id,
        label: p.label,
        domain: p.domain || def.domain,
        role: p.role || null,
        localX: rx,
        localY: ry,
        x: comp.x + rx,
        y: comp.y + ry,
      };
    });
  }

  function getPortWorldPos(comp, portId) {
    const ports = getComponentPorts(comp);
    return ports.find((p) => p.id === portId) || null;
  }

  function computeOrthogonalPath(p1, p2, existingPoints) {
    if (existingPoints && existingPoints.length > 2) {
      const pts = existingPoints.map((pt) => ({ x: pt.x, y: pt.y }));
      pts[0] = { x: p1.x, y: p1.y };
      pts[pts.length - 1] = { x: p2.x, y: p2.y };
      // Mantém o primeiro e o último segmento ortogonais
      if (pts.length >= 3) {
        const oldFirst = existingPoints[0];
        const second = pts[1];
        if (Math.abs(oldFirst.x - second.x) < 2) {
          pts[1].x = p1.x;
        } else {
          pts[1].y = p1.y;
        }
        const oldLast = existingPoints[existingPoints.length - 1];
        const prevLast = pts[pts.length - 2];
        if (Math.abs(oldLast.x - prevLast.x) < 2) {
          pts[pts.length - 2].x = p2.x;
        } else {
          pts[pts.length - 2].y = p2.y;
        }
      }
      return simplifyPoints(pts);
    }

    if (p1.x === p2.x || p1.y === p2.y) {
      return [
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y },
      ];
    }

    const midY = snapVal((p1.y + p2.y) / 2, true);
    if (Math.abs(p1.y - p2.y) >= Math.abs(p1.x - p2.x)) {
      return simplifyPoints([
        { x: p1.x, y: p1.y },
        { x: p1.x, y: midY },
        { x: p2.x, y: midY },
        { x: p2.x, y: p2.y },
      ]);
    }
    const midX = snapVal((p1.x + p2.x) / 2, true);
    return simplifyPoints([
      { x: p1.x, y: p1.y },
      { x: midX, y: p1.y },
      { x: midX, y: p2.y },
      { x: p2.x, y: p2.y },
    ]);
  }

  function simplifyPoints(pts) {
    if (!pts || pts.length <= 2) return pts || [];
    const dedup = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const prev = dedup[dedup.length - 1];
      if (prev.x !== pts[i].x || prev.y !== pts[i].y) {
        dedup.push({ x: pts[i].x, y: pts[i].y });
      }
    }
    if (dedup.length <= 2) return dedup;
    const out = [dedup[0]];
    for (let i = 1; i < dedup.length - 1; i++) {
      const a = out[out.length - 1];
      const b = dedup[i];
      const c = dedup[i + 1];
      const colinearX = a.x === b.x && b.x === c.x;
      const colinearY = a.y === b.y && b.y === c.y;
      if (!colinearX && !colinearY) {
        out.push(b);
      }
    }
    out.push(dedup[dedup.length - 1]);
    return out;
  }

  function pointToSegmentDist(px, py, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return { dist: Math.hypot(px - a.x, py - a.y), x: a.x, y: a.y };
    let t = ((px - a.x) * dx + (py - a.y) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const projX = a.x + t * dx;
    const projY = a.y + t * dy;
    return { dist: Math.hypot(px - projX, py - projY), x: projX, y: projY };
  }

  // ==================== MOTOR CAD PRINCIPAL ====================

  const CAD = {
    project: createEmptyProject(),
    undoStack: [],
    redoStack: [],
    clipboard: null,

    tool: "select", // select | wire_electric | wire_pneumatic | wire_hydraulic | text | pan | place
    placeType: null,
    selectedIds: new Set(),
    snapEnabled: true,
    showGrid: true,

    view: { x: 40, y: 20, zoom: 0.92 },

    // Estado interativo transitório
    _drag: null,
    _pan: null,
    _marquee: null,
    _wiring: null,
    _mouseWorld: { x: 0, y: 0 },
    _spaceDown: false,
    _activeSimPress: null,
    _xrefCache: {},
    _listeners: [],

    init() {
      this.svg = document.getElementById("cad-svg");
      this.viewport = document.getElementById("canvas-viewport");
      this.worldG = document.getElementById("cad-world");
      this.layerSheet = document.getElementById("layer-sheet");
      this.layerWires = document.getElementById("layer-wires");
      this.layerJunctions = document.getElementById("layer-junctions");
      this.layerComponents = document.getElementById("layer-components");
      this.layerTexts = document.getElementById("layer-texts");
      this.layerOverlay = document.getElementById("layer-overlay");
      this.tooltip = document.getElementById("cad-tooltip");

      this.loadAutosave();
      this._bindEvents();
      this.fitToScreen();
      this.render();
    },

    onChange(fn) {
      if (typeof fn === "function") this._listeners.push(fn);
    },

    _notify(eventType) {
      this._listeners.forEach((fn) => {
        try {
          fn(eventType || "update");
        } catch (err) {
          console.error(err);
        }
      });
    },

    getPaperDims() {
      const size = this.project?.meta?.paperSize || "A4";
      return PAPER_SIZES[size] || PAPER_SIZES.A4;
    },

    getActiveSheet() {
      const s = this.project.sheets.find((sh) => sh.id === this.project.activeSheetId);
      if (s) return s;
      this.project.activeSheetId = this.project.sheets[0].id;
      return this.project.sheets[0];
    },

    getComponentById(id, sheet) {
      const sh = sheet || this.getActiveSheet();
      return sh.components.find((c) => c.id === id) || null;
    },

    getComponentPorts,
    getPortWorldPos,

    // ==================== HISTÓRICO & PERSISTÊNCIA ====================

    pushHistory() {
      this.undoStack.push(deepClone(this.project));
      if (this.undoStack.length > MAX_HISTORY) {
        this.undoStack.shift();
      }
      this.redoStack = [];
      this.saveAutosave();
    },

    undo() {
      if (!this.undoStack.length) return;
      this.redoStack.push(deepClone(this.project));
      this.project = this.undoStack.pop();
      this.selectedIds.clear();
      this.saveAutosave();
      this.render();
      this._notify("history");
    },

    redo() {
      if (!this.redoStack.length) return;
      this.undoStack.push(deepClone(this.project));
      this.project = this.redoStack.pop();
      this.selectedIds.clear();
      this.saveAutosave();
      this.render();
      this._notify("history");
    },

    saveAutosave() {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(this.project));
      } catch (_e) {
        // Ignora cota cheia
      }
    },

    loadAutosave() {
      try {
        const raw = localStorage.getItem(AUTOSAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.sheets) && parsed.sheets.length > 0) {
            this.project = parsed;
            if (!this.project.ladder) this.project.ladder = { rungs: [] };
            if (!this.project.bomSpecs) this.project.bomSpecs = {};
            return true;
          }
        }
      } catch (_e) {
        // fallback para novo projeto
      }
      return false;
    },

    loadProject(projData, skipHistory) {
      if (!skipHistory) this.pushHistory();
      this.project = deepClone(projData);
      if (!this.project.meta) this.project.meta = createEmptyProject().meta;
      if (!this.project.sheets || !this.project.sheets.length) {
        this.project.sheets = createEmptyProject().sheets;
      }
      if (!this.project.activeSheetId) {
        this.project.activeSheetId = this.project.sheets[0].id;
      }
      if (!this.project.ladder) this.project.ladder = { rungs: [] };
      if (!this.project.bomSpecs) this.project.bomSpecs = {};
      this.selectedIds.clear();
      this._wiring = null;
      this.saveAutosave();
      this.fitToScreen();
      this.render();
      this._notify("project_loaded");
    },

    newProject() {
      this.pushHistory();
      this.project = createEmptyProject();
      this.selectedIds.clear();
      this._wiring = null;
      this.saveAutosave();
      this.fitToScreen();
      this.render();
      this._notify("project_loaded");
    },

    // ==================== MULTI-FOLHAS ====================

    setActiveSheet(sheetId) {
      if (this.project.activeSheetId === sheetId) return;
      this.project.activeSheetId = sheetId;
      this.selectedIds.clear();
      this._wiring = null;
      this.saveAutosave();
      this.render();
      this._notify("sheet_changed");
    },

    addSheet(name) {
      this.pushHistory();
      const idx = this.project.sheets.length + 1;
      const newSheet = {
        id: uid("sheet"),
        name: name || `Folha ${idx} - Auxiliar`,
        components: [],
        wires: [],
        junctions: [],
        texts: [],
      };
      this.project.sheets.push(newSheet);
      this.project.activeSheetId = newSheet.id;
      this.selectedIds.clear();
      this.saveAutosave();
      this.render();
      this._notify("sheet_changed");
    },

    renameSheet(sheetId, newName) {
      const sh = this.project.sheets.find((s) => s.id === sheetId);
      if (!sh || !newName || !newName.trim()) return;
      this.pushHistory();
      sh.name = newName.trim();
      this.saveAutosave();
      this.render();
      this._notify("sheet_changed");
    },

    deleteSheet(sheetId) {
      if (this.project.sheets.length <= 1) return;
      this.pushHistory();
      const idx = this.project.sheets.findIndex((s) => s.id === sheetId);
      if (idx === -1) return;
      this.project.sheets.splice(idx, 1);
      if (this.project.activeSheetId === sheetId) {
        this.project.activeSheetId = this.project.sheets[Math.max(0, idx - 1)].id;
      }
      this.selectedIds.clear();
      this.saveAutosave();
      this.render();
      this._notify("sheet_changed");
    },

    // ==================== TAG AUTO-INCREMENTO & CRUD ====================

    nextAvailableTag(prefix) {
      const cleanPrefix = (prefix || "C").replace(/\d+$/, "") || prefix || "C";
      const used = new Set();
      this.project.sheets.forEach((sh) => {
        sh.components.forEach((c) => {
          if (c.tag) used.add(c.tag);
        });
      });

      // Se o prefixo já tem número (ex: L1, +24V, 1S1), verifica se já está livre
      if (!used.has(prefix) && /\d/.test(prefix)) {
        return prefix;
      }

      let n = 1;
      while (used.has(cleanPrefix + n)) n++;
      return cleanPrefix + n;
    },

    incrementTag(tag) {
      if (!tag) return this.nextAvailableTag("C");
      const m = String(tag).match(/^(.*?)(\d+)$/);
      const base = m ? m[1] : tag;
      let num = m ? parseInt(m[2], 10) + 1 : 2;
      const used = new Set();
      this.project.sheets.forEach((sh) => {
        sh.components.forEach((c) => used.add(c.tag));
      });
      while (used.has(base + num)) num++;
      return base + num;
    },

    addComponent(type, x, y, customProps) {
      const def = getSymbolDef(type);
      if (!def) return null;
      this.pushHistory();
      const sh = this.getActiveSheet();
      const sx = snapVal(x, this.snapEnabled);
      const sy = snapVal(y, this.snapEnabled);
      const comp = {
        id: uid("c"),
        type,
        tag: this.nextAvailableTag(def.tagPrefix),
        x: sx,
        y: sy,
        rotation: 0,
        flipX: false,
        props: deepClone(Object.assign({}, def.defaultProps || {}, customProps || {})),
      };
      sh.components.push(comp);
      this.selectedIds = new Set([comp.id]);
      this.saveAutosave();
      this.render();
      this._notify("selection");
      return comp;
    },

    addText(x, y, text) {
      if (!text || !text.trim()) return null;
      this.pushHistory();
      const sh = this.getActiveSheet();
      const t = {
        id: uid("t"),
        x: snapVal(x, this.snapEnabled),
        y: snapVal(y, this.snapEnabled),
        text: text.trim(),
        fontSize: 13,
      };
      sh.texts.push(t);
      this.selectedIds = new Set([t.id]);
      this.saveAutosave();
      this.render();
      this._notify("selection");
      return t;
    },

    rotateSelection(deltaDeg) {
      if (!this.selectedIds.size) return;
      const sh = this.getActiveSheet();
      const movedIds = new Set();
      let changed = false;
      sh.components.forEach((c) => {
        if (this.selectedIds.has(c.id)) {
          if (!changed) {
            this.pushHistory();
            changed = true;
          }
          c.rotation = ((Number(c.rotation) || 0) + (deltaDeg || 90) + 360) % 360;
          movedIds.add(c.id);
        }
      });
      if (changed) {
        this.updateConnectedWires(movedIds);
        this.saveAutosave();
        this.render();
        this._notify("selection");
      }
    },

    flipSelection() {
      if (!this.selectedIds.size) return;
      const sh = this.getActiveSheet();
      const movedIds = new Set();
      let changed = false;
      sh.components.forEach((c) => {
        if (this.selectedIds.has(c.id)) {
          if (!changed) {
            this.pushHistory();
            changed = true;
          }
          c.flipX = !c.flipX;
          movedIds.add(c.id);
        }
      });
      if (changed) {
        this.updateConnectedWires(movedIds);
        this.saveAutosave();
        this.render();
        this._notify("selection");
      }
    },

    duplicateSelection() {
      if (!this.selectedIds.size) return;
      const sh = this.getActiveSheet();
      const compsToCopy = sh.components.filter((c) => this.selectedIds.has(c.id));
      const textsToCopy = sh.texts.filter((t) => this.selectedIds.has(t.id));
      if (!compsToCopy.length && !textsToCopy.length) return;

      this.pushHistory();
      const newSel = new Set();
      compsToCopy.forEach((c) => {
        const clone = deepClone(c);
        clone.id = uid("c");
        clone.x += 40;
        clone.y += 40;
        clone.tag = this.incrementTag(c.tag);
        sh.components.push(clone);
        newSel.add(clone.id);
      });
      textsToCopy.forEach((t) => {
        const clone = deepClone(t);
        clone.id = uid("t");
        clone.x += 40;
        clone.y += 40;
        sh.texts.push(clone);
        newSel.add(clone.id);
      });
      this.selectedIds = newSel;
      this.saveAutosave();
      this.render();
      this._notify("selection");
    },

    copySelection() {
      const sh = this.getActiveSheet();
      const comps = sh.components.filter((c) => this.selectedIds.has(c.id));
      const texts = sh.texts.filter((t) => this.selectedIds.has(t.id));
      if (!comps.length && !texts.length) return;
      this.clipboard = { comps: deepClone(comps), texts: deepClone(texts) };
    },

    pasteClipboard() {
      if (!this.clipboard) return;
      const sh = this.getActiveSheet();
      this.pushHistory();
      const newSel = new Set();
      this.clipboard.comps.forEach((c) => {
        const clone = deepClone(c);
        clone.id = uid("c");
        clone.x += 40;
        clone.y += 40;
        clone.tag = this.incrementTag(c.tag);
        sh.components.push(clone);
        newSel.add(clone.id);
      });
      this.clipboard.texts.forEach((t) => {
        const clone = deepClone(t);
        clone.id = uid("t");
        clone.x += 40;
        clone.y += 40;
        sh.texts.push(clone);
        newSel.add(clone.id);
      });
      this.selectedIds = newSel;
      this.saveAutosave();
      this.render();
      this._notify("selection");
    },

    deleteSelection() {
      if (!this.selectedIds.size) return;
      const sh = this.getActiveSheet();
      this.pushHistory();
      const removedComps = new Set();
      sh.components = sh.components.filter((c) => {
        if (this.selectedIds.has(c.id)) {
          removedComps.add(c.id);
          return false;
        }
        return true;
      });
      sh.wires = sh.wires.filter((w) => {
        if (this.selectedIds.has(w.id)) return false;
        if (w.from && w.from.compId && removedComps.has(w.from.compId)) return false;
        if (w.to && w.to.compId && removedComps.has(w.to.compId)) return false;
        return true;
      });
      sh.texts = sh.texts.filter((t) => !this.selectedIds.has(t.id));
      sh.junctions = sh.junctions.filter((j) => !this.selectedIds.has(j.id));
      this.cleanupOrphanJunctions(sh);
      this.selectedIds.clear();
      this.saveAutosave();
      this.render();
      this._notify("selection");
    },

    cleanupOrphanJunctions(sheet) {
      const sh = sheet || this.getActiveSheet();
      sh.junctions = (sh.junctions || []).filter((j) => {
        let touches = 0;
        sh.wires.forEach((w) => {
          if (w.domain !== j.domain) return;
          for (let i = 0; i < w.points.length - 1; i++) {
            const res = pointToSegmentDist(j.x, j.y, w.points[i], w.points[i + 1]);
            if (res.dist < 3) {
              touches++;
              break;
            }
          }
        });
        return touches >= 2;
      });
    },

    updateConnectedWires(compIdSet) {
      if (!compIdSet || !compIdSet.size) return;
      const sh = this.getActiveSheet();
      sh.wires.forEach((w) => {
        const fromMoved = w.from && w.from.compId && compIdSet.has(w.from.compId);
        const toMoved = w.to && w.to.compId && compIdSet.has(w.to.compId);
        if (!fromMoved && !toMoved) return;

        const oldStart = w.points[0];
        const oldEnd = w.points[w.points.length - 1];
        let pStart = oldStart;
        let pEnd = oldEnd;
        if (fromMoved) {
          const comp = this.getComponentById(w.from.compId, sh);
          const port = comp ? getPortWorldPos(comp, w.from.portId) : null;
          if (port) pStart = { x: port.x, y: port.y };
        }
        if (toMoved) {
          const comp = this.getComponentById(w.to.compId, sh);
          const port = comp ? getPortWorldPos(comp, w.to.portId) : null;
          if (port) pEnd = { x: port.x, y: port.y };
        }

        if (
          oldStart &&
          oldEnd &&
          pStart.x === oldStart.x &&
          pStart.y === oldStart.y &&
          pEnd.x === oldEnd.x &&
          pEnd.y === oldEnd.y
        ) {
          return;
        }

        if (w.points.length <= 4) {
          w.points = computeOrthogonalPath(pStart, pEnd, null);
        } else {
          w.points = computeOrthogonalPath(pStart, pEnd, w.points);
        }
      });
    },

    // ==================== ROTEAMENTO DE FIOS & JUNÇÕES ====================

    setTool(toolName, placeType) {
      this.tool = toolName;
      this.placeType = placeType || null;
      this._wiring = null;
      this.updateViewportCursor();
      this.renderOverlay();
      this._notify("tool");
    },

    updateViewportCursor() {
      if (!this.viewport) return;
      this.viewport.classList.remove("mode-pan", "mode-wire", "mode-place", "mode-text");
      if (this.tool === "pan" || this._spaceDown) {
        this.viewport.classList.add("mode-pan");
      } else if (this.tool.startsWith("wire_")) {
        this.viewport.classList.add("mode-wire");
      } else if (this.tool === "place") {
        this.viewport.classList.add("mode-place");
      } else if (this.tool === "text") {
        this.viewport.classList.add("mode-text");
      }
    },

    getToolDomain() {
      if (this.tool === "wire_electric") return "electric";
      if (this.tool === "wire_pneumatic") return "pneumatic";
      if (this.tool === "wire_hydraulic") return "hydraulic";
      return null;
    },

    findPortAt(wx, wy, domainFilter, radius = 13) {
      const sh = this.getActiveSheet();
      let best = null;
      let bestDist = radius;
      for (const comp of sh.components) {
        const ports = getComponentPorts(comp);
        for (const p of ports) {
          if (domainFilter && p.domain !== domainFilter) continue;
          const d = Math.hypot(wx - p.x, wy - p.y);
          if (d <= bestDist) {
            bestDist = d;
            best = { comp, port: p };
          }
        }
      }
      return best;
    },

    findWireAt(wx, wy, domainFilter, radius = 8) {
      const sh = this.getActiveSheet();
      let best = null;
      let bestDist = radius;
      for (const w of sh.wires) {
        if (domainFilter && w.domain !== domainFilter) continue;
        for (let i = 0; i < w.points.length - 1; i++) {
          const proj = pointToSegmentDist(wx, wy, w.points[i], w.points[i + 1]);
          if (proj.dist <= bestDist) {
            bestDist = proj.dist;
            best = {
              wire: w,
              x: snapVal(proj.x, this.snapEnabled),
              y: snapVal(proj.y, this.snapEnabled),
            };
          }
        }
      }
      return best;
    },

    addJunctionIfMissing(sh, x, y, domain) {
      if (!sh.junctions) sh.junctions = [];
      const exists = sh.junctions.some((j) => j.x === x && j.y === y && j.domain === domain);
      if (!exists) {
        sh.junctions.push({ id: uid("j"), x, y, domain });
      }
    },

    // ==================== CROSS-REFERENCE & ERC ====================

    computeCrossReferences() {
      const { width } = this.getPaperDims();
      const colW = (width - 35) / 10;
      const getCol = (x) => Math.max(1, Math.min(10, Math.floor((x - 25) / colW) + 1));

      const coils = {}; // tag -> { sheetIdx, col, ref, type }
      const linksByTag = {}; // tag -> { na: [], nc: [], power: [], valves: [], sensors: [] }

      this.project.sheets.forEach((sh, sIdx) => {
        const sheetNum = sIdx + 1;
        sh.components.forEach((c) => {
          const ref = `${sheetNum}.${getCol(c.x)}`;
          const tag = (c.tag || "").trim();
          if (!tag) return;

          if (c.type === "el_coil_k" || c.type === "el_coil_ton" || c.type === "el_coil_tof" || c.type === "el_coil_y" || c.type === "el_overload") {
            coils[tag] = { sheetNum, col: getCol(c.x), ref, type: c.type, compId: c.id };
          }

          if (!linksByTag[tag]) {
            linksByTag[tag] = { na: [], nc: [], power: [], valves: [], sensors: [] };
          }

          if (c.type === "el_contact_no" || c.type === "el_contact_ton_no" || c.type === "el_ol_no") {
            linksByTag[tag].na.push(ref);
          } else if (c.type === "el_contact_nc" || c.type === "el_contact_ton_nc" || c.type === "el_ol_nc") {
            linksByTag[tag].nc.push(ref);
          } else if (c.type === "el_contact_3p") {
            linksByTag[tag].power.push(ref);
          } else if (c.type === "el_limit_no" || c.type === "el_limit_nc" || c.type === "el_sensor_3w") {
            linksByTag[tag].sensors.push(ref);
          }

          const props = c.props || {};
          if (props.leftTag && (props.leftActuation === "solenoid" || props.leftActuation === "roller")) {
            const lt = props.leftTag.trim();
            if (!linksByTag[lt]) linksByTag[lt] = { na: [], nc: [], power: [], valves: [], sensors: [] };
            linksByTag[lt].valves.push(ref);
          }
          if (props.rightTag && (props.rightActuation === "solenoid" || props.rightActuation === "roller")) {
            const rt = props.rightTag.trim();
            if (!linksByTag[rt]) linksByTag[rt] = { na: [], nc: [], power: [], valves: [], sensors: [] };
            linksByTag[rt].valves.push(ref);
          }
        });
      });

      this._xrefCache = { coils, linksByTag };
      return this._xrefCache;
    },

    validateERC() {
      const issues = [];
      const xrefs = this.computeCrossReferences();
      const coilTagCounts = {};
      const sensorRulerTags = new Set();

      this.project.sheets.forEach((sh) => {
        sh.components.forEach((c) => {
          if (c.props && c.props.sensors) {
            String(c.props.sensors)
              .split(",")
              .forEach((part) => {
                const t = part.split("@")[0].trim();
                if (t) sensorRulerTags.add(t);
              });
          }
          if (c.type === "el_coil_k" || c.type === "el_coil_ton" || c.type === "el_coil_tof" || c.type === "el_coil_y") {
            const tag = (c.tag || "").trim();
            if (tag) coilTagCounts[tag] = (coilTagCounts[tag] || 0) + 1;
          }
        });
      });

      this.project.sheets.forEach((sh, sIdx) => {
        const sNum = sIdx + 1;
        // Mapa rápido de portas conectadas nesta folha
        const connectedPorts = new Set();
        sh.wires.forEach((w) => {
          if (w.from && w.from.compId) connectedPorts.add(w.from.compId + ":" + w.from.portId);
          if (w.to && w.to.compId) connectedPorts.add(w.to.compId + ":" + w.to.portId);
          // Verifica também proximidade geométrica
          const p0 = w.points[0];
          const pN = w.points[w.points.length - 1];
          sh.components.forEach((c) => {
            getComponentPorts(c).forEach((pt) => {
              if ((pt.x === p0.x && pt.y === p0.y) || (pt.x === pN.x && pt.y === pN.y)) {
                connectedPorts.add(c.id + ":" + pt.id);
              }
            });
          });
        });

        sh.components.forEach((c) => {
          const def = getSymbolDef(c.type);
          const tag = (c.tag || "").trim();
          if (!tag) {
            issues.push({
              level: "warning",
              sheetId: sh.id,
              compId: c.id,
              message: `[Folha ${sNum}] Componente ${def ? def.name : c.type} sem TAG definido.`,
            });
          }

          if (
            (c.type === "el_coil_k" || c.type === "el_coil_ton" || c.type === "el_coil_tof" || c.type === "el_coil_y") &&
            coilTagCounts[tag] > 1
          ) {
            issues.push({
              level: "error",
              sheetId: sh.id,
              compId: c.id,
              message: `[Folha ${sNum}] Bobina duplicada com o mesmo TAG "${tag}".`,
            });
          }

          // Contatos sem bobina mestre
          if (
            c.type === "el_contact_no" ||
            c.type === "el_contact_nc" ||
            c.type === "el_contact_3p" ||
            c.type === "el_contact_ton_no" ||
            c.type === "el_contact_ton_nc" ||
            c.type === "el_ol_nc" ||
            c.type === "el_ol_no"
          ) {
            if (tag && !xrefs.coils[tag]) {
              issues.push({
                level: "warning",
                sheetId: sh.id,
                compId: c.id,
                message: `[Folha ${sNum}] Contato "${tag}" não possui bobina/relé mestre correspondente.`,
              });
            }
          }

          // Solenoides / Roletes sem par
          const props = c.props || {};
          ["left", "right"].forEach((side) => {
            const act = props[side + "Actuation"];
            const aTag = (props[side + "Tag"] || "").trim();
            if (act === "solenoid" && aTag && !xrefs.coils[aTag]) {
              issues.push({
                level: "warning",
                sheetId: sh.id,
                compId: c.id,
                message: `[Folha ${sNum}] Válvula "${tag}" aciona solenoide "${aTag}", mas nenhuma bobina "${aTag}" foi encontrada.`,
              });
            }
            if (act === "roller" && aTag && !sensorRulerTags.has(aTag)) {
              issues.push({
                level: "warning",
                sheetId: sh.id,
                compId: c.id,
                message: `[Folha ${sNum}] Rolete "${aTag}" da válvula "${tag}" não está configurado na régua de nenhum cilindro.`,
              });
            }
          });

          // Portas críticas desconectadas
          const ports = getComponentPorts(c);
          if (c.type === "el_vfd_weg") {
            const disconnected = ports.filter((pt) => !connectedPorts.has(c.id + ":" + pt.id));
            if (disconnected.length === ports.length) {
              issues.push({
                level: "warning",
                sheetId: sh.id,
                compId: c.id,
                message: `[Folha ${sNum}] "${tag || def.name}" está totalmente desconectado.`,
              });
            } else {
              const critical = ["L1", "L2", "L3", "U", "V", "W"];
              const missingCritical = disconnected.filter((p) => critical.includes(p.id));
              if (missingCritical.length > 0) {
                issues.push({
                  level: "error",
                  sheetId: sh.id,
                  compId: c.id,
                  message: `[Folha ${sNum}] Inversor "${tag}" possui terminal(is) de potência desconectado(s): ${missingCritical
                    .map((p) => p.label)
                    .join(", ")}.`,
                });
              }
            }
          } else if (c.type === "el_potentiometer") {
            const disconnected = ports.filter((pt) => !connectedPorts.has(c.id + ":" + pt.id));
            if (disconnected.length === ports.length) {
              issues.push({
                level: "warning",
                sheetId: sh.id,
                compId: c.id,
                message: `[Folha ${sNum}] "${tag || def.name}" está totalmente desconectado.`,
              });
            } else if (disconnected.some((p) => p.id === "AI1")) {
              issues.push({
                level: "error",
                sheetId: sh.id,
                compId: c.id,
                message: `[Folha ${sNum}] Potenciômetro "${tag}" está com o cursor AI1 desconectado.`,
              });
            }
          } else if (c.type !== "plc_compact" && c.type !== "el_overload") {
            const disconnected = ports.filter((pt) => !connectedPorts.has(c.id + ":" + pt.id));
            if (disconnected.length > 0 && disconnected.length === ports.length) {
              issues.push({
                level: "warning",
                sheetId: sh.id,
                compId: c.id,
                message: `[Folha ${sNum}] "${tag || def.name}" está totalmente desconectado.`,
              });
            } else if (
              (c.type.startsWith("el_coil_") || c.type === "el_motor_3p" || c.type === "el_lamp") &&
              disconnected.some((p) => p.id !== "PE")
            ) {
              issues.push({
                level: "error",
                sheetId: sh.id,
                compId: c.id,
                message: `[Folha ${sNum}] Carga/Bobina "${tag}" possui terminal(is) desconectado(s): ${disconnected
                  .filter((p) => p.id !== "PE")
                  .map((p) => p.label)
                  .join(", ")}.`,
              });
            }
          }
        });
      });

      return issues;
    },

    // ==================== ZOOM, PAN & COORDENADAS ====================

    screenToWorld(clientX, clientY) {
      const rect = this.svg.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: (sx - this.view.x) / this.view.zoom,
        y: (sy - this.view.y) / this.view.zoom,
      };
    },

    applyViewTransform() {
      if (this.worldG) {
        this.worldG.setAttribute(
          "transform",
          `translate(${this.view.x}, ${this.view.y}) scale(${this.view.zoom})`
        );
      }
      const zoomEl = document.getElementById("status-zoom");
      if (zoomEl) zoomEl.textContent = `${Math.round(this.view.zoom * 100)}%`;
    },

    fitToScreen() {
      if (!this.svg) return;
      const rect = this.svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const { width, height } = this.getPaperDims();
      const pad = 28;
      const zx = (rect.width - pad * 2) / width;
      const zy = (rect.height - pad * 2) / height;
      const zoom = Math.max(0.25, Math.min(1.6, Math.min(zx, zy)));
      this.view.zoom = zoom;
      this.view.x = Math.round((rect.width - width * zoom) / 2);
      this.view.y = Math.round((rect.height - height * zoom) / 2);
      this.applyViewTransform();
    },

    focusComponent(sheetId, compId) {
      if (sheetId && this.project.activeSheetId !== sheetId) {
        this.setActiveSheet(sheetId);
      }
      const comp = this.getComponentById(compId);
      if (!comp) return;
      this.selectedIds = new Set([compId]);
      const rect = this.svg.getBoundingClientRect();
      this.view.x = Math.round(rect.width / 2 - comp.x * this.view.zoom);
      this.view.y = Math.round(rect.height / 2 - comp.y * this.view.zoom);
      this.applyViewTransform();
      this.render();
      this._notify("selection");
    },

    // ==================== RENDERIZAÇÃO SVG ====================

    buildSheetFrameSVG(sheet, sheetIndex, totalSheets) {
      const { width, height } = this.getPaperDims();
      const meta = this.project.meta || {};
      const mLeft = 25;
      const mOther = 10;
      const innerW = width - mLeft - mOther;
      const innerH = height - mOther * 2;
      const colW = innerW / 10;
      const rowH = innerH / 6;

      let zones = "";
      for (let i = 1; i <= 10; i++) {
        const cx = mLeft + (i - 0.5) * colW;
        const lx = mLeft + i * colW;
        zones += `<text x="${cx}" y="${mOther + 9}" class="sheet-zone-label">${i}</text>`;
        zones += `<text x="${cx}" y="${height - mOther - 8}" class="sheet-zone-label">${i}</text>`;
        if (i < 10) {
          zones += `<line x1="${lx}" y1="${mOther}" x2="${lx}" y2="${mOther + 16}" class="sheet-zone-line"/>`;
          zones += `<line x1="${lx}" y1="${height - mOther - 16}" x2="${lx}" y2="${height - mOther}" class="sheet-zone-line"/>`;
        }
      }
      const rows = ["A", "B", "C", "D", "E", "F"];
      for (let r = 0; r < 6; r++) {
        const cy = mOther + (r + 0.5) * rowH;
        const ly = mOther + (r + 1) * rowH;
        zones += `<text x="${mLeft - 10}" y="${cy}" class="sheet-zone-label">${rows[r]}</text>`;
        zones += `<text x="${width - mOther - 8}" y="${cy}" class="sheet-zone-label">${rows[r]}</text>`;
        if (r < 5) {
          zones += `<line x1="${mLeft - 16}" y1="${ly}" x2="${mLeft}" y2="${ly}" class="sheet-zone-line"/>`;
          zones += `<line x1="${width - mOther - 16}" y1="${ly}" x2="${width - mOther}" y2="${ly}" class="sheet-zone-line"/>`;
        }
      }

      // Carimbo técnico ABNT NBR 10582 no canto inferior direito
      const tbW = 410;
      const tbH = 82;
      const tbX = width - mOther - 16 - tbW;
      const tbY = height - mOther - 16 - tbH;

      const titleBlock = `
        <g class="sheet-titleblock">
          <rect x="${tbX}" y="${tbY}" width="${tbW}" height="${tbH}" class="titleblock-bg"/>
          <line x1="${tbX}" y1="${tbY + 28}" x2="${tbX + tbW}" y2="${tbY + 28}" class="sheet-frame"/>
          <line x1="${tbX}" y1="${tbY + 55}" x2="${tbX + tbW}" y2="${tbY + 55}" class="sheet-frame"/>
          <line x1="${tbX + 210}" y1="${tbY + 28}" x2="${tbX + 210}" y2="${tbY + tbH}" class="sheet-frame"/>
          <line x1="${tbX + 315}" y1="${tbY + 28}" x2="${tbX + 315}" y2="${tbY + tbH}" class="sheet-frame"/>

          <text x="${tbX + 6}" y="${tbY + 9}" class="titleblock-label">PROJETO</text>
          <text x="${tbX + 6}" y="${tbY + 22}" class="titleblock-value">${esc(meta.title || "Sem título")}</text>

          <text x="${tbX + 6}" y="${tbY + 37}" class="titleblock-label">INSTITUIÇÃO / EMPRESA</text>
          <text x="${tbX + 6}" y="${tbY + 49}" class="titleblock-value">${esc(meta.institution || "-")}</text>

          <text x="${tbX + 216}" y="${tbY + 37}" class="titleblock-label">PROJETISTA</text>
          <text x="${tbX + 216}" y="${tbY + 49}" class="titleblock-value">${esc(meta.author || "-")}</text>

          <text x="${tbX + 321}" y="${tbY + 37}" class="titleblock-label">DATA / REV.</text>
          <text x="${tbX + 321}" y="${tbY + 49}" class="titleblock-value">${esc(meta.date || "")} ${esc(meta.revision || "")}</text>

          <text x="${tbX + 6}" y="${tbY + 64}" class="titleblock-label">FOLHA</text>
          <text x="${tbX + 6}" y="${tbY + 76}" class="titleblock-value">${esc(sheet.name)}</text>

          <text x="${tbX + 216}" y="${tbY + 64}" class="titleblock-label">REVISOR / ESCALA</text>
          <text x="${tbX + 216}" y="${tbY + 76}" class="titleblock-value">${esc(meta.reviewer || "-")} • ${esc(meta.scale || "S/E")}</text>

          <text x="${tbX + 321}" y="${tbY + 64}" class="titleblock-label">PRANCHA</text>
          <text x="${tbX + 321}" y="${tbY + 76}" class="titleblock-value">${sheetIndex + 1} / ${totalSheets} (${esc(meta.paperSize || "A4")})</text>
        </g>
      `;

      const gridRect = this.showGrid
        ? `<rect x="${mLeft}" y="${mOther + 16}" width="${innerW - 16}" height="${innerH - 32}" fill="url(#cad-grid-major)" pointer-events="none"/>`
        : "";

      return `
        <rect x="0" y="0" width="${width}" height="${height}" class="sheet-paper"/>
        ${gridRect}
        <rect x="${mLeft}" y="${mOther}" width="${innerW}" height="${innerH}" class="sheet-frame"/>
        <rect x="${mLeft}" y="${mOther + 16}" width="${innerW - 16}" height="${innerH - 32}" class="sheet-frame"/>
        ${zones}
        ${titleBlock}
      `;
    },

    computeWireClasses(w, simState, isInteractive) {
      const classes = ["cad-wire", `domain-${w.domain}`];
      if (w.wireType === "power") classes.push("wire-power");
      if (isInteractive && this.selectedIds.has(w.id)) classes.push("selected");

      const ws = simState && simState.wireStates ? simState.wireStates[w.id] : null;
      if (ws) {
        if (ws.shortCircuit) {
          classes.push("short-circuit");
        } else if (ws.energized) {
          classes.push("energized");
          if (ws.potential === "0V") classes.push("energized-0v");
          else if (ws.potential === "N") classes.push("energized-n");
          else if (ws.potential === "L2") classes.push("energized-l2");
          else if (ws.potential === "L3") classes.push("energized-l3");
          else if (ws.potential === "P24") classes.push("energized-24v");
        }
        if (ws.pressurized) classes.push("pressurized");
      }
      return classes;
    },

    buildWireSVG(w, simState, isInteractive) {
      const ptsStr = (w.points || []).map((p) => `${p.x},${p.y}`).join(" ");
      if (!ptsStr) return "";
      const classes = this.computeWireClasses(w, simState, isInteractive);

      const hit = isInteractive
        ? `<polyline points="${ptsStr}" class="cad-wire-hit" data-wire-id="${esc(w.id)}"/>`
        : "";
      return `
        <g class="cad-wire-group" data-wire-id="${esc(w.id)}">
          ${hit}
          <polyline points="${ptsStr}" class="${classes.join(" ")}" data-wire-id="${esc(w.id)}"/>
        </g>
      `;
    },

    buildComponentInnerSVG(comp, simState, xrefs, isInteractive) {
      const def = getSymbolDef(comp.type);
      if (!def) return "";
      const rot = ((Number(comp.rotation) || 0) % 360 + 360) % 360;
      const fx = comp.flipX ? -1 : 1;
      const hw = (def.width || 60) / 2 + 8;
      const hh = (def.height || 60) / 2 + 8;

      const body = def.render(comp, simState);

      // Pinos (rotacionam com o corpo, rótulo desfaz rotação para leitura limpa)
      const basePorts = typeof def.getPorts === "function" ? def.getPorts(comp) : def.ports || [];
      const portsSvg = basePorts
        .map((p) => {
          const invTransform = `scale(${fx},1) rotate(${-rot})`;
          return `
            <g class="cad-port" data-comp-id="${esc(comp.id)}" data-port-id="${esc(p.id)}" data-domain="${esc(p.domain || def.domain)}" data-label="${esc(p.label)}">
              <circle cx="${p.x}" cy="${p.y}" r="8" class="cad-port-hit"/>
              <circle cx="${p.x}" cy="${p.y}" r="2.6" class="cad-port-dot"/>
              ${
                p.hideLabel
                  ? ""
                  : `<text x="${p.x + 6}" y="${p.y - 5}" transform="translate(${p.x},${p.y}) ${invTransform} translate(${-p.x},${-p.y})" class="cad-port-label">${esc(p.label)}</text>`
              }
            </g>
          `;
        })
        .join("");

      // Tag & Referência Cruzada
      const tag = comp.tag || "";
      const tagX = def.width ? def.width / 2 + 6 : 24;
      let xrefHtml = "";
      if (xrefs && tag) {
        if (comp.type === "el_coil_k" || comp.type === "el_coil_ton" || comp.type === "el_coil_tof") {
          const link = xrefs.linksByTag[tag];
          if (link) {
            const parts = [];
            if (link.power.length) parts.push(`P:${link.power.join(",")}`);
            if (link.na.length) parts.push(`NA:${link.na.join(",")}`);
            if (link.nc.length) parts.push(`NF:${link.nc.join(",")}`);
            if (parts.length) {
              xrefHtml = `<text x="0" y="${hh + 12}" class="comp-xref" text-anchor="middle">${esc(parts.join(" | "))}</text>`;
            }
          }
        } else if (comp.type === "el_coil_y") {
          const link = xrefs.linksByTag[tag];
          if (link && link.valves.length) {
            xrefHtml = `<text x="0" y="${hh + 12}" class="comp-xref" text-anchor="middle">[${esc(link.valves.join(","))}]</text>`;
          }
        } else if (
          comp.type === "el_contact_no" ||
          comp.type === "el_contact_nc" ||
          comp.type === "el_contact_3p" ||
          comp.type === "el_contact_ton_no" ||
          comp.type === "el_contact_ton_nc" ||
          comp.type === "el_ol_nc" ||
          comp.type === "el_ol_no"
        ) {
          const master = xrefs.coils[tag];
          if (master) {
            xrefHtml = `<text x="${tagX}" y="8" class="comp-xref">[${esc(master.ref)}]</text>`;
          }
        }
      }

      const hitRect = isInteractive
        ? `<rect x="${-hw}" y="${-hh}" width="${hw * 2}" height="${hh * 2}" fill="transparent" stroke="none"/>`
        : "";

      return `
        <rect x="${-hw}" y="${-hh}" width="${hw * 2}" height="${hh * 2}" rx="3" fill="none" class="comp-selection-box"/>
        <g transform="rotate(${rot}) scale(${fx}, 1)">
          ${hitRect}
          ${body}
          ${portsSvg}
        </g>
        ${tag ? `<text x="${tagX}" y="-4" class="comp-tag">${esc(tag)}</text>` : ""}
        ${xrefHtml}
      `;
    },

    buildComponentSVG(comp, simState, xrefs, isInteractive) {
      const inner = this.buildComponentInnerSVG(comp, simState, xrefs, isInteractive);
      if (!inner) return "";
      const selected = isInteractive && this.selectedIds.has(comp.id);
      return `
        <g class="cad-comp${selected ? " selected" : ""}" data-comp-id="${esc(comp.id)}" transform="translate(${comp.x}, ${comp.y})">
          ${inner}
        </g>
      `;
    },

    _computeTopologySignature(sh) {
      const wires = sh.wires || [];
      const comps = sh.components || [];
      const juncs = sh.junctions || [];
      const texts = sh.texts || [];
      return {
        sheetId: sh.id,
        wireSig: wires.map((w) => w.id + ":" + (w.points || []).map((p) => `${p.x},${p.y}`).join(" ")).join("|"),
        compSig: comps.map((c) => `${c.id}:${c.type}:${c.x},${c.y},${c.rotation || 0},${c.flipX ? 1 : 0},${c.tag || ""},${c.props?.model || ""}`).join("|"),
        juncSig: juncs.map((j) => `${j.id}:${j.x},${j.y},${j.domain}`).join("|"),
        textSig: texts.map((t) => `${t.id}:${t.x},${t.y},${t.fontSize || 13},${t.text || ""}`).join("|"),
      };
    },

    render() {
      const sh = this.getActiveSheet();
      const sIdx = this.project.sheets.indexOf(sh);
      const xrefs = this.computeCrossReferences();
      const simState = window.SIM ? window.SIM.simState : null;

      this.layerSheet.innerHTML = this.buildSheetFrameSVG(sh, sIdx, this.project.sheets.length);
      this.renderDynamicLayers(sh, simState, xrefs);
      this._liveCache = this._computeTopologySignature(sh);
      this.renderOverlay();
      this.applyViewTransform();
      this.verifyCanvasIntegrity(false);
    },

    renderLive() {
      const sh = this.getActiveSheet();
      const simState = window.SIM ? window.SIM.simState : null;
      const sig = this._computeTopologySignature(sh);
      const cache = this._liveCache;

      if (
        !cache ||
        cache.sheetId !== sig.sheetId ||
        cache.wireSig !== sig.wireSig ||
        cache.compSig !== sig.compSig ||
        cache.juncSig !== sig.juncSig ||
        cache.textSig !== sig.textSig
      ) {
        this.renderDynamicLayers(sh, simState, this._xrefCache);
        this._liveCache = sig;
        this.verifyCanvasIntegrity(true);
        return;
      }

      // Atualização não-destrutiva em-lugar: preserva pontos/DOM dos fios e animações CSS
      const wireNodes = new Map();
      this.layerWires.querySelectorAll(".cad-wire").forEach((el) => {
        const wid = el.getAttribute("data-wire-id");
        if (wid) wireNodes.set(wid, el);
      });

      const compNodes = new Map();
      this.layerComponents.querySelectorAll(".cad-comp").forEach((el) => {
        const cid = el.getAttribute("data-comp-id");
        if (cid) compNodes.set(cid, el);
      });

      const validWires = (sh.wires || []).filter((w) => w.points && w.points.length > 0);
      const validComps = (sh.components || []).filter((c) => getSymbolDef(c.type));

      if (wireNodes.size !== validWires.length || compNodes.size !== validComps.length) {
        this.renderDynamicLayers(sh, simState, this._xrefCache);
        this._liveCache = sig;
        this.verifyCanvasIntegrity(true);
        return;
      }

      for (let i = 0; i < validWires.length; i++) {
        const w = validWires[i];
        const el = wireNodes.get(w.id);
        if (!el) {
          this.renderDynamicLayers(sh, simState, this._xrefCache);
          this._liveCache = sig;
          this.verifyCanvasIntegrity(true);
          return;
        }
        const nextClass = this.computeWireClasses(w, simState, true).join(" ");
        if (el.getAttribute("class") !== nextClass) {
          el.setAttribute("class", nextClass);
        }
      }

      for (let i = 0; i < validComps.length; i++) {
        const c = validComps[i];
        const el = compNodes.get(c.id);
        if (!el) {
          this.renderDynamicLayers(sh, simState, this._xrefCache);
          this._liveCache = sig;
          this.verifyCanvasIntegrity(true);
          return;
        }
        const selected = this.selectedIds.has(c.id);
        el.classList.toggle("selected", selected);
        const inner = this.buildComponentInnerSVG(c, simState, this._xrefCache, true);
        if (el._efLastInner !== inner) {
          el.innerHTML = inner;
          el._efLastInner = inner;
        }
      }

      this.verifyCanvasIntegrity(true);
    },

    verifyCanvasIntegrity(allowAutoHeal) {
      if (!this.svg || !this.layerWires || !this.layerComponents) return true;
      if (typeof this.layerWires.querySelectorAll !== "function") return true;
      const sh = this.getActiveSheet();
      if (!sh) return true;

      const expectedWires = (sh.wires || []).filter((w) => w.points && w.points.length > 0);
      const expectedComps = (sh.components || []).filter((c) => getSymbolDef(c.type));
      const wireEls = this.layerWires.querySelectorAll(".cad-wire");
      const compEls = this.layerComponents.querySelectorAll(".cad-comp");

      let ok = wireEls.length === expectedWires.length && compEls.length === expectedComps.length;
      if (ok) {
        for (let i = 0; i < wireEls.length; i++) {
          const pts = wireEls[i].getAttribute ? wireEls[i].getAttribute("points") : "ok";
          if (!pts || !pts.trim()) {
            ok = false;
            break;
          }
        }
      }

      if (!ok && allowAutoHeal && !this._healingIntegrity) {
        console.warn("[ElectroFluid CAD] Divergência na camada vetorial detectada; reconstruindo canvas.");
        this._healingIntegrity = true;
        try {
          this._liveCache = null;
          this.render();
        } finally {
          this._healingIntegrity = false;
        }
      }
      return ok;
    },

    renderDynamicLayers(sh, simState, xrefs) {
      this.layerWires.innerHTML = (sh.wires || []).map((w) => this.buildWireSVG(w, simState, true)).join("");

      this.layerJunctions.innerHTML = (sh.junctions || [])
        .map((j) => {
          const fill =
            j.domain === "pneumatic" ? "#38bdf8" : j.domain === "hydraulic" ? "#f59e0b" : "#e2e8f0";
          return `<circle cx="${j.x}" cy="${j.y}" r="3.8" fill="${fill}" class="cad-junction" data-junction-id="${esc(j.id)}"/>`;
        })
        .join("");

      this.layerComponents.innerHTML = (sh.components || [])
        .map((c) => this.buildComponentSVG(c, simState, xrefs, true))
        .join("");

      // Registrar snapshot interno inicial em cada nó para diffing rápido em renderLive()
      if (this.layerComponents && typeof this.layerComponents.querySelectorAll === "function") {
        const compMap = new Map((sh.components || []).map((c) => [c.id, c]));
        this.layerComponents.querySelectorAll(".cad-comp").forEach((el) => {
          const c = compMap.get(el.getAttribute("data-comp-id"));
          if (c) el._efLastInner = this.buildComponentInnerSVG(c, simState, xrefs, true);
        });
      }

      this.layerTexts.innerHTML = (sh.texts || [])
        .map((t) => {
          const sel = this.selectedIds.has(t.id);
          return `<text x="${t.x}" y="${t.y}" font-size="${Number(t.fontSize) || 13}" font-weight="600" class="cad-text-node${
            sel ? " selected" : ""
          }" data-text-id="${esc(t.id)}">${esc(t.text)}</text>`;
        })
        .join("");
    },

    renderOverlay() {
      let html = "";
      if (this._marquee) {
        const x = Math.min(this._marquee.x1, this._marquee.x2);
        const y = Math.min(this._marquee.y1, this._marquee.y2);
        const w = Math.abs(this._marquee.x2 - this._marquee.x1);
        const h = Math.abs(this._marquee.y2 - this._marquee.y1);
        html += `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="marquee-box"/>`;
      }

      if (this._wiring && this._wiring.points.length > 0) {
        const last = this._wiring.points[this._wiring.points.length - 1];
        const mx = snapVal(this._mouseWorld.x, this.snapEnabled);
        const my = snapVal(this._mouseWorld.y, this.snapEnabled);
        const tail = computeOrthogonalPath(last, { x: mx, y: my }, null);
        const full = simplifyPoints(this._wiring.points.concat(tail.slice(1)));
        const ptsStr = full.map((p) => `${p.x},${p.y}`).join(" ");
        html += `<polyline points="${ptsStr}" class="wire-preview"/>`;

        const hitPort = this.findPortAt(this._mouseWorld.x, this._mouseWorld.y, this._wiring.domain, 14);
        if (hitPort) {
          html += `<circle cx="${hitPort.port.x}" cy="${hitPort.port.y}" r="6" fill="none" stroke="#22c55e" stroke-width="2"/>`;
        }
      }

      if (this.tool === "place" && this.placeType) {
        const def = getSymbolDef(this.placeType);
        if (def) {
          const gx = snapVal(this._mouseWorld.x, this.snapEnabled);
          const gy = snapVal(this._mouseWorld.y, this.snapEnabled);
          const ghost = { id: "ghost", type: this.placeType, tag: def.tagPrefix, x: gx, y: gy, rotation: 0, flipX: false, props: def.defaultProps };
          html += `<g opacity="0.55" pointer-events="none" transform="translate(${gx},${gy})">${def.render(ghost, null)}</g>`;
        }
      }

      this.layerOverlay.innerHTML = html;
    },

    buildStandaloneSheetSVG(sheet, sheetIndex, totalSheets, theme) {
      const { width, height } = this.getPaperDims();
      const xrefs = this.computeCrossReferences();
      const simState = window.SIM && window.SIM.isRunningOrPaused() ? window.SIM.simState : null;
      const activeTheme =
        theme ||
        (window.UI && window.UI.currentTheme) ||
        (typeof document !== "undefined" && document.documentElement && document.documentElement.getAttribute("data-theme")) ||
        "dark";
      const isLight = activeTheme === "light";

      const prevGrid = this.showGrid;
      this.showGrid = false;
      const frame = this.buildSheetFrameSVG(sheet, sheetIndex, totalSheets);
      this.showGrid = prevGrid;

      const wires = (sheet.wires || []).map((w) => this.buildWireSVG(w, simState, false)).join("");
      const junctions = (sheet.junctions || [])
        .map((j) => {
          const jFill = isLight
            ? j.domain === "pneumatic"
              ? "#0284c7"
              : j.domain === "hydraulic"
              ? "#d97706"
              : "#0f172a"
            : j.domain === "pneumatic"
            ? "#38bdf8"
            : j.domain === "hydraulic"
            ? "#f59e0b"
            : "#e2e8f0";
          return `<circle cx="${j.x}" cy="${j.y}" r="3.6" fill="${jFill}" stroke="${isLight ? "#ffffff" : "#0f172a"}" stroke-width="1" class="cad-junction"/>`;
        })
        .join("");
      const comps = (sheet.components || []).map((c) => this.buildComponentSVG(c, simState, xrefs, false)).join("");
      const texts = (sheet.texts || [])
        .map(
          (t) =>
            `<text x="${t.x}" y="${t.y}" font-size="${Number(t.fontSize) || 13}" font-weight="600" class="cad-text-node">${esc(t.text)}</text>`
        )
        .join("");

      const lightCss = isLight
        ? `
          .sheet-paper{fill:#ffffff;stroke:#64748b;stroke-width:1.5}
          .sheet-frame{fill:none;stroke:#334155;stroke-width:1.2}
          .sheet-zone-line{stroke:#94a3b8;stroke-width:0.8}
          .sheet-zone-label{fill:#475569;font-family:monospace;font-size:10px;font-weight:600;text-anchor:middle;dominant-baseline:central}
          .titleblock-bg{fill:#f8fafc;stroke:#334155;stroke-width:1}
          .titleblock-label{fill:#64748b;font-family:sans-serif;font-size:7.5px;font-weight:700}
          .titleblock-value{fill:#0f172a;font-family:sans-serif;font-size:10px;font-weight:600}
          .comp-tag{fill:#0f172a;font-family:monospace;font-size:10.5px;font-weight:700}
          .comp-xref{fill:#475569;font-family:monospace;font-size:8.5px}
          .comp-telemetry{fill:#0369a1;font-family:monospace;font-size:9px;font-weight:700}
          .cad-port-dot{fill:#ffffff;stroke:#475569;stroke-width:1.1}
          .cad-port-label{fill:#475569;font-family:monospace;font-size:8px}
          .cad-wire{fill:none;stroke-linecap:round;stroke-linejoin:round}
          .cad-wire.domain-electric{stroke:#334155;stroke-width:1.8}
          .cad-wire.domain-electric.wire-power{stroke-width:2.3}
          .cad-wire.domain-electric.energized{stroke:#dc2626;stroke-width:2.5}
          .cad-wire.domain-electric.energized-0v,.cad-wire.domain-electric.energized-n{stroke:#2563eb}
          .cad-wire.domain-electric.energized-l2{stroke:#d97706}
          .cad-wire.domain-electric.energized-l3{stroke:#7e22ce}
          .cad-wire.domain-electric.energized-24v{stroke:#16a34a;stroke-width:2.5}
          .cad-wire.domain-pneumatic{stroke:#0284c7;stroke-width:2}
          .cad-wire.domain-pneumatic.pressurized{stroke:#0369a1;stroke-width:2.6}
          .cad-wire.domain-hydraulic{stroke:#d97706;stroke-width:2.4}
          .cad-wire.domain-hydraulic.pressurized{stroke:#b45309;stroke-width:3}
          .cad-text-node{fill:#1e293b;font-family:sans-serif}
          [stroke="#e2e8f0"]:not(.sym-keep-dark):not(.sym-keep-dark *),[stroke="#f8fafc"]:not(.sym-keep-dark):not(.sym-keep-dark *){stroke:#0f172a}
          [stroke="#cbd5e1"]:not(.sym-keep-dark):not(.sym-keep-dark *){stroke:#1e293b}
          [stroke="#94a3b8"]:not(.sym-keep-dark):not(.sym-keep-dark *){stroke:#475569}
          [stroke="#86efac"]:not(.sym-keep-dark):not(.sym-keep-dark *){stroke:#15803d}
          [stroke="#fde68a"]:not(.sym-keep-dark):not(.sym-keep-dark *){stroke:#b45309}
          [stroke="#38bdf8"]:not(.sym-keep-dark):not(.sym-keep-dark *){stroke:#0284c7}
          [stroke="#293545"]:not(.sym-keep-dark):not(.sym-keep-dark *){stroke:#94a3b8}
          [fill="#e2e8f0"]:not(.sym-keep-dark):not(.sym-keep-dark *),[fill="#f8fafc"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#0f172a}
          [fill="#cbd5e1"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#1e293b}
          [fill="#94a3b8"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#334155}
          [fill="#64748b"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#475569}
          [fill="#18202a"]:not(.sym-keep-dark):not(.sym-keep-dark *),[fill="#141b24"]:not(.sym-keep-dark):not(.sym-keep-dark *),[fill="#131922"]:not(.sym-keep-dark):not(.sym-keep-dark *),[fill="#111822"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#ffffff}
          .vfd-chassis{fill:#f1f5f9;fill-opacity:0.92}
          [fill="#0e1319"]:not(.sym-keep-dark):not(.sym-keep-dark *),[fill="#1e293b"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#e2e8f0}
          [fill="#86efac"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#15803d}
          [fill="#fbbf24"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#b45309}
          [fill="#fde68a"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#f59e0b}
          [fill="#60a5fa"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#1d4ed8}
          [fill="#38bdf8"]:not(.sym-keep-dark):not(.sym-keep-dark *){fill:#0284c7}
        `
        : `
          .sheet-paper{fill:#131922;stroke:#334155;stroke-width:1.5}
          .sheet-frame{fill:none;stroke:#475569;stroke-width:1.2}
          .sheet-zone-line{stroke:#334155;stroke-width:0.8}
          .sheet-zone-label{fill:#94a3b8;font-family:monospace;font-size:10px;font-weight:600;text-anchor:middle;dominant-baseline:central}
          .titleblock-bg{fill:#161e29;stroke:#475569;stroke-width:1}
          .titleblock-label{fill:#64748b;font-family:sans-serif;font-size:7.5px;font-weight:700}
          .titleblock-value{fill:#e2e8f0;font-family:sans-serif;font-size:10px;font-weight:600}
          .comp-tag{fill:#f8fafc;font-family:monospace;font-size:10.5px;font-weight:700}
          .comp-xref{fill:#94a3b8;font-family:monospace;font-size:8.5px}
          .comp-telemetry{fill:#38bdf8;font-family:monospace;font-size:9px;font-weight:700}
          .cad-port-dot{fill:#1e293b;stroke:#94a3b8;stroke-width:1.1}
          .cad-port-label{fill:#94a3b8;font-family:monospace;font-size:8px}
          .cad-wire{fill:none;stroke-linecap:round;stroke-linejoin:round}
          .cad-wire.domain-electric{stroke:#94a3b8;stroke-width:1.8}
          .cad-wire.domain-electric.wire-power{stroke-width:2.3}
          .cad-wire.domain-electric.energized{stroke:#ef4444;stroke-width:2.5}
          .cad-wire.domain-electric.energized-0v,.cad-wire.domain-electric.energized-n{stroke:#3b82f6}
          .cad-wire.domain-electric.energized-l2{stroke:#f59e0b}
          .cad-wire.domain-electric.energized-l3{stroke:#a855f7}
          .cad-wire.domain-electric.energized-24v{stroke:#22c55e;stroke-width:2.5}
          .cad-wire.domain-pneumatic{stroke:#38bdf8;stroke-width:2}
          .cad-wire.domain-hydraulic{stroke:#f59e0b;stroke-width:2.4}
          .cad-text-node{fill:#cbd5e1;font-family:sans-serif}
        `;

      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
        <style>${lightCss}</style>
        ${frame}${wires}${junctions}${comps}${texts}
      </svg>`;
    },

    // ==================== EVENTOS DE MOUSE / TECLADO ====================

    _bindEvents() {
      if (this._eventsBound) return;
      const vp = this.viewport;
      if (!vp || !this.svg) return;
      this._eventsBound = true;

      // Wheel Zoom no cursor
      vp.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          const rect = this.svg.getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const my = e.clientY - rect.top;
          const factor = e.deltaY < 0 ? 1.12 : 0.89;
          const nextZoom = Math.max(0.25, Math.min(4.0, this.view.zoom * factor));
          const scale = nextZoom / this.view.zoom;
          this.view.x = mx - (mx - this.view.x) * scale;
          this.view.y = my - (my - this.view.y) * scale;
          this.view.zoom = nextZoom;
          this.applyViewTransform();
        },
        { passive: false }
      );

      // Drag & Drop vindo da biblioteca
      vp.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
      });

      vp.addEventListener("drop", (e) => {
        e.preventDefault();
        const type = e.dataTransfer ? e.dataTransfer.getData("text/plain") : null;
        if (type && getSymbolDef(type)) {
          const w = this.screenToWorld(e.clientX, e.clientY);
          this.addComponent(type, w.x, w.y);
          this.setTool("select");
        }
      });

      vp.addEventListener("contextmenu", (e) => {
        if (this._wiring) {
          e.preventDefault();
          this._wiring = null;
          this.renderOverlay();
        }
      });

      vp.addEventListener("pointerdown", (e) => this._onPointerDown(e));
      window.addEventListener("pointermove", (e) => this._onPointerMove(e));
      window.addEventListener("pointerup", (e) => this._onPointerUp(e));
      vp.addEventListener("dblclick", (e) => this._onDoubleClick(e));

      // Atalhos de teclado
      window.addEventListener("keydown", (e) => {
        const tagName = document.activeElement ? document.activeElement.tagName : "";
        const inInput = tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT";
        if (inInput) return;

        if (e.code === "Space") {
          e.preventDefault();
          this._spaceDown = true;
          this.updateViewportCursor();
          return;
        }

        const ctrl = e.ctrlKey || e.metaKey;
        if (ctrl && e.key.toLowerCase() === "z") {
          e.preventDefault();
          this.undo();
        } else if (ctrl && e.key.toLowerCase() === "y") {
          e.preventDefault();
          this.redo();
        } else if (ctrl && e.key.toLowerCase() === "d") {
          e.preventDefault();
          this.duplicateSelection();
        } else if (ctrl && e.key.toLowerCase() === "c") {
          e.preventDefault();
          this.copySelection();
        } else if (ctrl && e.key.toLowerCase() === "v") {
          e.preventDefault();
          this.pasteClipboard();
        } else if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault();
          this.deleteSelection();
        } else if (e.key.toLowerCase() === "r" && !ctrl) {
          this.rotateSelection(90);
        } else if (e.key.toLowerCase() === "f" && !ctrl) {
          this.flipSelection();
        } else if (e.key.toLowerCase() === "v" && !ctrl) {
          this.setTool("select");
        } else if (e.key.toLowerCase() === "w" && !ctrl) {
          this.setTool("wire_electric");
        } else if (e.key.toLowerCase() === "p" && !ctrl) {
          this.setTool("wire_pneumatic");
        } else if (e.key.toLowerCase() === "h" && !ctrl) {
          this.setTool("wire_hydraulic");
        } else if (e.key.toLowerCase() === "t" && !ctrl) {
          this.setTool("text");
        } else if (e.key.toLowerCase() === "g" && !ctrl) {
          this.snapEnabled = !this.snapEnabled;
          this._notify("snap");
        } else if (e.key === "Escape") {
          if (this._wiring) {
            this._wiring = null;
            this.renderOverlay();
          } else {
            this.setTool("select");
          }
        } else if (e.key === "F9") {
          e.preventDefault();
          this.fitToScreen();
        }
      });

      window.addEventListener("keyup", (e) => {
        if (e.code === "Space") {
          this._spaceDown = false;
          this.updateViewportCursor();
        }
      });
    },

    _onPointerDown(e) {
      const world = this.screenToWorld(e.clientX, e.clientY);
      this._mouseWorld = world;

      // Pan (Botão do meio, ferramenta pan ou espaço)
      if (e.button === 1 || this.tool === "pan" || this._spaceDown) {
        this._pan = { startX: e.clientX, startY: e.clientY, origX: this.view.x, origY: this.view.y };
        this.viewport.classList.add("panning");
        return;
      }

      if (e.button !== 0) return;

      // Se simulação rodando, permite interação direta nos componentes
      if (window.SIM && window.SIM.isRunningOrPaused()) {
        const compEl = e.target.closest(".cad-comp");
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
      }

      // Inserção por clique (Place)
      if (this.tool === "place" && this.placeType) {
        this.addComponent(this.placeType, world.x, world.y);
        if (!e.shiftKey) this.setTool("select");
        return;
      }

      // Inserção de texto
      if (this.tool === "text") {
        this._openInlineTextEditor(world.x, world.y, null);
        return;
      }

      // Roteamento de fio / tubo / mangueira
      const wireDomain = this.getToolDomain();
      if (wireDomain) {
        this._handleWiringClick(world, wireDomain);
        return;
      }

      // Ferramenta Selecionar: Verifica clique em texto, componente ou fio
      const textEl = e.target.closest(".cad-text-node");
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

      // Clique em pino com ferramenta select inicia fio automático do domínio do pino!
      const portEl = e.target.closest(".cad-port");
      if (portEl) {
        const dom = portEl.dataset.domain || "electric";
        this.setTool("wire_" + dom);
        this._handleWiringClick(world, dom);
        return;
      }

      const compEl = e.target.closest(".cad-comp");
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
          if (this.selectedIds.has(c.id)) {
            items.push({ kind: "comp", ref: c, origX: c.x, origY: c.y });
          }
        });
        sh.texts.forEach((t) => {
          if (this.selectedIds.has(t.id)) {
            items.push({ kind: "text", ref: t, origX: t.x, origY: t.y });
          }
        });
        this._drag = {
          kind: "move",
          startWorld: world,
          moved: false,
          snapshotSaved: false,
          items,
        };
        this.render();
        this._notify("selection");
        return;
      }

      const wireEl = e.target.closest("[data-wire-id]");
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

      // Clique no vazio: Marquee
      if (!e.shiftKey) this.selectedIds.clear();
      this._marquee = { x1: world.x, y1: world.y, x2: world.x, y2: world.y };
      this.render();
      this._notify("selection");
    },

    _handleWiringClick(world, domain) {
      const sh = this.getActiveSheet();
      const hitPort = this.findPortAt(world.x, world.y, domain, 14);
      const hitWire = !hitPort ? this.findWireAt(world.x, world.y, domain, 10) : null;

      if (!this._wiring) {
        if (hitPort) {
          this._wiring = {
            domain,
            points: [{ x: hitPort.port.x, y: hitPort.port.y }],
            from: { compId: hitPort.comp.id, portId: hitPort.port.id },
          };
        } else if (hitWire) {
          this._wiring = {
            domain,
            points: [{ x: hitWire.x, y: hitWire.y }],
            from: { compId: null, portId: null },
            startJunction: { x: hitWire.x, y: hitWire.y },
          };
        } else {
          const sx = snapVal(world.x, this.snapEnabled);
          const sy = snapVal(world.y, this.snapEnabled);
          this._wiring = {
            domain,
            points: [{ x: sx, y: sy }],
            from: { compId: null, portId: null },
          };
        }
        this.renderOverlay();
        return;
      }

      // Finalizando em pino
      if (hitPort) {
        const last = this._wiring.points[this._wiring.points.length - 1];
        const tail = computeOrthogonalPath(last, { x: hitPort.port.x, y: hitPort.port.y }, null);
        const pts = simplifyPoints(this._wiring.points.concat(tail.slice(1)));
        if (pts.length >= 2) {
          this.pushHistory();
          if (this._wiring.startJunction) {
            this.addJunctionIfMissing(sh, this._wiring.startJunction.x, this._wiring.startJunction.y, domain);
          }
          sh.wires.push({
            id: uid("w"),
            domain,
            wireType: this._inferWireType(domain, this._wiring.from, { compId: hitPort.comp.id, portId: hitPort.port.id }),
            points: pts,
            from: this._wiring.from,
            to: { compId: hitPort.comp.id, portId: hitPort.port.id },
          });
          this.saveAutosave();
        }
        this._wiring = null;
        this.render();
        return;
      }

      // Finalizando em fio existente -> cria nó de junção
      if (hitWire) {
        const last = this._wiring.points[this._wiring.points.length - 1];
        const tail = computeOrthogonalPath(last, { x: hitWire.x, y: hitWire.y }, null);
        const pts = simplifyPoints(this._wiring.points.concat(tail.slice(1)));
        if (pts.length >= 2) {
          this.pushHistory();
          if (this._wiring.startJunction) {
            this.addJunctionIfMissing(sh, this._wiring.startJunction.x, this._wiring.startJunction.y, domain);
          }
          this.addJunctionIfMissing(sh, hitWire.x, hitWire.y, domain);
          sh.wires.push({
            id: uid("w"),
            domain,
            wireType: domain === "electric" ? "command" : domain,
            points: pts,
            from: this._wiring.from,
            to: { compId: null, portId: null },
          });
          this.saveAutosave();
        }
        this._wiring = null;
        this.render();
        return;
      }

      // Ponto intermediário ortogonal
      const sx = snapVal(world.x, this.snapEnabled);
      const sy = snapVal(world.y, this.snapEnabled);
      const last = this._wiring.points[this._wiring.points.length - 1];
      const seg = computeOrthogonalPath(last, { x: sx, y: sy }, null);
      this._wiring.points = simplifyPoints(this._wiring.points.concat(seg.slice(1)));
      this.renderOverlay();
    },

    _inferWireType(domain, from, to) {
      if (domain !== "electric") return domain;
      const sh = this.getActiveSheet();
      const c1 = from && from.compId ? this.getComponentById(from.compId, sh) : null;
      const c2 = to && to.compId ? this.getComponentById(to.compId, sh) : null;
      const powerTypes = new Set(["el_src_3p", "el_src_l1", "el_src_l2", "el_src_l3", "el_brk_3p", "el_contact_3p", "el_overload", "el_motor_3p", "el_motor_6p"]);
      const vfdPowerPorts = new Set(["L1", "L2", "L3", "PE", "U", "V", "W"]);
      const isVfdPower1 = c1 && c1.type === "el_vfd_weg" && from && vfdPowerPorts.has(from.portId);
      const isVfdPower2 = c2 && c2.type === "el_vfd_weg" && to && vfdPowerPorts.has(to.portId);
      if ((c1 && powerTypes.has(c1.type)) || (c2 && powerTypes.has(c2.type)) || isVfdPower1 || isVfdPower2) return "power";
      return "command";
    },

    _onPointerMove(e) {
      const world = this.screenToWorld(e.clientX, e.clientY);
      this._mouseWorld = world;

      const coordEl = document.getElementById("status-coords");
      if (coordEl) {
        coordEl.textContent = `X: ${snapVal(world.x, this.snapEnabled)}  Y: ${snapVal(world.y, this.snapEnabled)}`;
      }

      if (this._potDrag && window.SIM) {
        const dx = e.clientX - this._potDrag.startClientX;
        const dy = this._potDrag.startClientY - e.clientY;
        if (Math.hypot(dx, dy) > 4) {
          this._potDrag.moved = true;
          const nextPct = Math.max(0, Math.min(100, Math.round(this._potDrag.initPct + (dx + dy) * 0.6)));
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
        const dx = snapVal(world.x - this._drag.startWorld.x, this.snapEnabled);
        const dy = snapVal(world.y - this._drag.startWorld.y, this.snapEnabled);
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

      this._updateTooltip(e);
    },

    _onPointerUp(_e) {
      if (this._potDrag && window.SIM) {
        if (!this._potDrag.moved) {
          const step = this._potDrag.startWorldX < this._potDrag.comp.x ? -10 : 10;
          const nextPct = Math.max(0, Math.min(100, Math.round((this._potDrag.initPct + step) / 5) * 5));
          window.SIM.setPotentiometerValue(this._potDrag.comp, nextPct);
        }
        this._potDrag = null;
      }

      if (this._activeSimPress && window.SIM) {
        window.SIM.handlePointerUp(this._activeSimPress);
        this._activeSimPress = null;
      }

      if (this._pan) {
        this._pan = null;
        this.viewport.classList.remove("panning");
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
            if (c.x >= xMin && c.x <= xMax && c.y >= yMin && c.y <= yMax) {
              this.selectedIds.add(c.id);
            }
          });
          sh.texts.forEach((t) => {
            if (t.x >= xMin && t.x <= xMax && t.y >= yMin && t.y <= yMax) {
              this.selectedIds.add(t.id);
            }
          });
          this.render();
          this._notify("selection");
        }
        this._marquee = null;
        this.renderOverlay();
      }
    },

    _onDoubleClick(e) {
      const compEl = e.target.closest(".cad-comp");
      if (compEl) {
        const comp = this.getComponentById(compEl.dataset.compId);
        if (comp && comp.type === "plc_compact" && window.UI) {
          window.UI.openModal("modal-ladder");
          return;
        }
      }

      const textEl = e.target.closest(".cad-text-node");
      if (textEl) {
        const sh = this.getActiveSheet();
        const t = sh.texts.find((x) => x.id === textEl.dataset.textId);
        if (t) {
          this._openInlineTextEditor(t.x, t.y, t);
        }
      }
    },

    _openInlineTextEditor(wx, wy, existingTextObj) {
      const existing = document.getElementById("cad-inline-text-input");
      if (existing) existing.remove();

      const input = document.createElement("input");
      input.id = "cad-inline-text-input";
      input.type = "text";
      input.value = existingTextObj ? existingTextObj.text : "";
      input.placeholder = "Digite o texto técnico + Enter";
      input.style.position = "absolute";
      input.style.left = Math.max(10, this.view.x + wx * this.view.zoom) + "px";
      input.style.top = Math.max(10, this.view.y + wy * this.view.zoom - 14) + "px";
      input.style.zIndex = "80";
      input.style.minWidth = "190px";
      input.style.borderColor = "#38bdf8";

      const commit = () => {
        const val = input.value.trim();
        input.remove();
        if (existingTextObj) {
          if (val && val !== existingTextObj.text) {
            this.pushHistory();
            existingTextObj.text = val;
            this.saveAutosave();
            this.render();
          }
        } else if (val) {
          this.addText(wx, wy, val);
          this.setTool("select");
        }
      };

      input.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          commit();
        } else if (ev.key === "Escape") {
          input.remove();
          this.setTool("select");
        }
      });
      input.addEventListener("blur", commit);
      this.viewport.appendChild(input);
      setTimeout(() => input.focus(), 10);
    },

    _updateTooltip(e) {
      if (!this.tooltip) return;
      const portEl = e.target.closest ? e.target.closest(".cad-port") : null;
      if (portEl) {
        const compId = portEl.dataset.compId;
        const portId = portEl.dataset.portId;
        const label = portEl.dataset.label;
        const dom = portEl.dataset.domain;
        let extra = "";
        if (window.SIM && window.SIM.isRunningOrPaused()) {
          const info = window.SIM.getPortTelemetry(compId, portId);
          if (info) extra = ` | ${info}`;
        }
        const rect = this.viewport.getBoundingClientRect();
        this.tooltip.textContent = `Pino ${label} (${dom})${extra}`;
        this.tooltip.style.left = e.clientX - rect.left + 12 + "px";
        this.tooltip.style.top = e.clientY - rect.top - 28 + "px";
        this.tooltip.hidden = false;
        return;
      }

      if (window.SIM && window.SIM.isRunningOrPaused()) {
        const compEl = e.target.closest ? e.target.closest(".cad-comp") : null;
        if (compEl) {
          const info = window.SIM.getComponentTelemetry(compEl.dataset.compId);
          if (info) {
            const rect = this.viewport.getBoundingClientRect();
            this.tooltip.textContent = info;
            this.tooltip.style.left = e.clientX - rect.left + 12 + "px";
            this.tooltip.style.top = e.clientY - rect.top - 28 + "px";
            this.tooltip.hidden = false;
            return;
          }
        }
      }

      this.tooltip.hidden = true;
    },
  };

  window.CAD = CAD;
})();
