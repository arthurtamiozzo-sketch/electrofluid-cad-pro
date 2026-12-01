/* ============================================================================
   ElectroFluid CAD Pro — Biblioteca Vetorial Pneumática, Hidráulica (ISO 1219) & CLP (IEC 61131-3)
   ============================================================================ */

(function () {
  "use strict";

  window.SYMBOLS = window.SYMBOLS || {};

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getCompState(comp, simState) {
    if (!simState || !simState.compStates) return {};
    return simState.compStates[comp.id] || {};
  }

  function reg(def) {
    window.SYMBOLS[def.id] = def;
  }

  // ==================== HELPERS DE ACIONAMENTOS ISO 1219 ====================

  function renderActuatorSymbol(side, type, tag, active, strokeCol) {
    if (!type || type === "none") return "";
    const dir = side === "left" ? -1 : 1; // -1 esquerda, +1 direita
    const x0 = dir === -1 ? 0 : 0; // relativo ao ponto de encaixe do lado
    const col = active ? "#22c55e" : strokeCol;
    const tagTxt = tag
      ? `<text x="${dir * 16}" y="-14" fill="${active ? "#22c55e" : "#94a3b8"}" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${esc(tag)}</text>`
      : "";

    if (type === "spring") {
      // Mola em zigue-zague
      const pts = [
        [0, 0],
        [dir * 4, -7],
        [dir * 8, 7],
        [dir * 12, -7],
        [dir * 16, 7],
        [dir * 20, -7],
        [dir * 24, 0],
      ]
        .map((p) => p.join(","))
        .join(" ");
      return `<polyline points="${pts}" fill="none" stroke="${strokeCol}" stroke-width="1.5" stroke-linejoin="round"/>`;
    }

    if (type === "manual_btn") {
      return `
        <line x1="${x0}" y1="-4" x2="${dir * 16}" y2="-4" stroke="${col}" stroke-width="1.6"/>
        <line x1="${x0}" y1="4" x2="${dir * 16}" y2="4" stroke="${col}" stroke-width="1.6"/>
        <path d="M${dir * 16},-9 L${dir * 16},9 A6,9 0 0,${dir === 1 ? 1 : 0} ${dir * 16},-9 Z" fill="${active ? "rgba(34,197,94,0.35)" : "#18202a"}" stroke="${col}" stroke-width="1.6"/>
      `;
    }

    if (type === "manual_lever") {
      return `
        <line x1="0" y1="0" x2="${dir * 18}" y2="0" stroke="${col}" stroke-width="1.6"/>
        <line x1="${dir * 18}" y1="8" x2="${dir * 24}" y2="-12" stroke="${col}" stroke-width="2"/>
        <circle cx="${dir * 24}" cy="-13" r="3" fill="${active ? "#22c55e" : col}"/>
      `;
    }

    if (type === "roller") {
      return `
        <line x1="0" y1="-4" x2="${dir * 15}" y2="-4" stroke="${col}" stroke-width="1.5"/>
        <line x1="0" y1="4" x2="${dir * 15}" y2="4" stroke="${col}" stroke-width="1.5"/>
        <circle cx="${dir * 21}" cy="0" r="6" fill="${active ? "rgba(34,197,94,0.3)" : "#18202a"}" stroke="${col}" stroke-width="1.6"/>
        <circle cx="${dir * 21}" cy="0" r="1.5" fill="${col}"/>
        ${tagTxt}
      `;
    }

    if (type === "solenoid") {
      return `
        <rect x="${dir === -1 ? -24 : 0}" y="-10" width="24" height="20" fill="${active ? "rgba(34,197,94,0.3)" : "#18202a"}" stroke="${col}" stroke-width="1.6"/>
        <line x1="${dir === -1 ? -24 : 0}" y1="10" x2="${dir === -1 ? 0 : 24}" y2="-10" stroke="${col}" stroke-width="1.4"/>
        ${tagTxt}
      `;
    }

    if (type === "pneumatic_pilot") {
      return `
        <rect x="${dir === -1 ? -22 : 0}" y="-9" width="22" height="18" fill="${active ? "rgba(56,189,248,0.22)" : "#18202a"}" stroke="${col}" stroke-width="1.5"/>
        <polygon points="${dir * 16},0 ${dir * 6},-5 ${dir * 6},5" fill="${col}"/>
        ${tagTxt}
      `;
    }

    return "";
  }

  // Helper genérico para renderizar caixas de válvulas 60x40 por câmara
  function renderValveBox2Pos(comp, simState, cfg) {
    const st = getCompState(comp, simState);
    const props = comp.props || {};
    const pos = Number(st.spoolPos !== undefined ? st.spoolPos : comp.props?.latched ? 0 : 1); // 0 = esquerdo (acionado), 1 = direito (repouso)
    const shiftX = pos === 0 ? 60 : 0; // desloca o corpo +60px quando esquerdo está alinhado às portas
    const col = st.pressurized ? cfg.activeColor : "#e2e8f0";
    const boxLeft = -90 + shiftX;
    const boxRight = -30 + shiftX;
    const boxW = 60;

    const leftPilotLine =
      props.leftActuation === "pneumatic_pilot"
        ? `<line x1="-120" y1="0" x2="${-112 + shiftX}" y2="0" stroke="${st.leftActive ? cfg.activeColor : "#cbd5e1"}" stroke-width="1.6" stroke-dasharray="3 2"/>`
        : "";
    const rightPilotLine =
      props.rightActuation === "pneumatic_pilot" && shiftX === 0
        ? `<line x1="52" y1="0" x2="60" y2="0" stroke="${st.rightActive ? cfg.activeColor : "#cbd5e1"}" stroke-width="1.6" stroke-dasharray="3 2"/>`
        : "";

    return `
      <!-- Portas fixas na prancha -->
      ${cfg.portLines(col)}
      ${leftPilotLine}
      ${rightPilotLine}
      <!-- Carretel móvel -->
      <g transform="translate(${shiftX}, 0)">
        <rect x="-90" y="-20" width="60" height="40" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <rect x="-30" y="-20" width="60" height="40" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        ${cfg.leftChamber(col)}
        ${cfg.rightChamber(col)}
        <g transform="translate(-90, 0)">
          ${renderActuatorSymbol("left", props.leftActuation, props.leftTag, !!st.leftActive, "#cbd5e1")}
        </g>
        <g transform="translate(30, 0)">
          ${renderActuatorSymbol("right", props.rightActuation, props.rightTag, !!st.rightActive, "#cbd5e1")}
        </g>
      </g>
      <!-- Referência invisível para manter largura -->
      <text x="${(boxLeft + boxRight + boxW) / 2 - 9999}" y="0" font-size="1"></text>
    `;
  }

  function renderValveBox3Pos(comp, simState, cfg) {
    const st = getCompState(comp, simState);
    const props = comp.props || {};
    const pos = Number(st.spoolPos ?? 1); // 0 = esq, 1 = centro, 2 = dir
    const shiftX = pos === 0 ? 60 : pos === 2 ? -60 : 0;
    const col = st.pressurized ? cfg.activeColor : "#e2e8f0";
    const centerType = props.centerType || "closed";

    return `
      ${cfg.portLines(col)}
      <g transform="translate(${shiftX}, 0)">
        <rect x="-90" y="-20" width="60" height="40" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <rect x="-30" y="-20" width="60" height="40" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <rect x="30" y="-20" width="60" height="40" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        ${cfg.leftChamber(col)}
        ${cfg.centerChamber(col, centerType)}
        ${cfg.rightChamber(col)}
        <g transform="translate(-90, 0)">
          ${renderActuatorSymbol("left", props.leftActuation, props.leftTag, !!st.leftActive, "#cbd5e1")}
        </g>
        <g transform="translate(90, 0)">
          ${renderActuatorSymbol("right", props.rightActuation, props.rightTag, !!st.rightActive, "#cbd5e1")}
        </g>
      </g>
    `;
  }

  function arrowUp(x, y1, y2, col) {
    return `
      <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${col}" stroke-width="1.6"/>
      <polygon points="${x},${y2} ${x - 3.5},${y2 + 6} ${x + 3.5},${y2 + 6}" fill="${col}"/>
    `;
  }

  function arrowDown(x, y1, y2, col) {
    return `
      <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${col}" stroke-width="1.6"/>
      <polygon points="${x},${y2} ${x - 3.5},${y2 - 6} ${x + 3.5},${y2 - 6}" fill="${col}"/>
    `;
  }

  function tPlug(x, y, up, col) {
    const stem = up ? y - 8 : y + 8;
    return `
      <line x1="${x}" y1="${y}" x2="${x}" y2="${stem}" stroke="${col}" stroke-width="1.6"/>
      <line x1="${x - 6}" y1="${stem}" x2="${x + 6}" y2="${stem}" stroke="${col}" stroke-width="1.8"/>
    `;
  }

  function valvePorts(comp, basePorts, leftX, rightX, domain) {
    const props = comp.props || {};
    const out = basePorts.slice();
    if (props.leftActuation === "pneumatic_pilot") {
      out.push({ id: "14", label: "14", x: leftX, y: 0, domain });
    }
    if (props.rightActuation === "pneumatic_pilot") {
      out.push({ id: "12", label: "12", x: rightX, y: 0, domain });
    }
    return out;
  }

  // ==================== PNEUMÁTICA (ISO 1219-1) ====================

  reg({
    id: "pn_src",
    name: "Fonte de Ar Comprimido",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "0Z",
    width: 40,
    height: 40,
    ports: [{ id: "1", label: "1", x: 0, y: -20, domain: "pneumatic", role: "SUPPLY" }],
    defaultProps: { pressureBar: 6.0, description: "Suprimento de Ar Comprimido" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.pressurized ? "#38bdf8" : "#e2e8f0";
      const bar = Number(comp.props?.pressureBar ?? 6).toFixed(1);
      return `
        <line x1="0" y1="-20" x2="0" y2="-4" stroke="${col}" stroke-width="1.8"/>
        <polygon points="0,-4 -11,14 11,14" fill="none" stroke="${col}" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="0" cy="8" r="2.2" fill="${col}"/>
        <text x="0" y="25" fill="#38bdf8" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${bar} bar</text>
      `;
    },
  });

  reg({
    id: "pn_frl",
    name: "Unidade FRL (Conservação)",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "0Z",
    width: 80,
    height: 60,
    ports: [
      { id: "1", label: "1", x: -40, y: 0, domain: "pneumatic" },
      { id: "2", label: "2", x: 40, y: 0, domain: "pneumatic" },
    ],
    defaultProps: { pressureBar: 6.0, description: "Conjunto Filtro + Regulador c/ Manômetro + Lubrificador" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.pressurized ? "#38bdf8" : "#e2e8f0";
      const pOut = st.pressureOut !== undefined ? Number(st.pressureOut).toFixed(1) : Number(comp.props?.pressureBar ?? 6).toFixed(1);
      return `
        <line x1="-40" y1="0" x2="-28" y2="0" stroke="${col}" stroke-width="1.8"/>
        <line x1="28" y1="0" x2="40" y2="0" stroke="${col}" stroke-width="1.8"/>
        <rect x="-28" y="-14" width="56" height="28" rx="2" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <!-- Filtro -->
        <line x1="-22" y1="-10" x2="-10" y2="10" stroke="${col}" stroke-width="1.2" stroke-dasharray="2 2"/>
        <!-- Regulador / Seta -->
        <line x1="0" y1="14" x2="0" y2="-14" stroke="${col}" stroke-width="1.3"/>
        <circle cx="0" cy="-22" r="7" fill="#18202a" stroke="${col}" stroke-width="1.5"/>
        <line x1="0" y1="-22" x2="4" y2="-26" stroke="#22c55e" stroke-width="1.4"/>
        <!-- Lubrificador -->
        <line x1="16" y1="-14" x2="16" y2="-3" stroke="${col}" stroke-width="1.4"/>
        <text x="0" y="26" fill="#38bdf8" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${pOut} bar</text>
      `;
    },
  });

  reg({
    id: "pn_gauge",
    name: "Manômetro Pneumático",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "P",
    width: 40,
    height: 40,
    ports: [{ id: "1", label: "1", x: 0, y: 20, domain: "pneumatic" }],
    defaultProps: { description: "Indicador de Pressão (bar)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const p = Number(st.pressure || 0);
      const col = p > 0.1 ? "#38bdf8" : "#e2e8f0";
      const ang = -120 + Math.min(10, p) * 24;
      return `
        <line x1="0" y1="12" x2="0" y2="20" stroke="${col}" stroke-width="1.8"/>
        <circle cx="0" cy="-2" r="14" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <g transform="translate(0,-2) rotate(${ang})">
          <line x1="0" y1="2" x2="0" y2="-10" stroke="#22c55e" stroke-width="1.6"/>
        </g>
        <text x="0" y="-22" fill="${col}" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${p.toFixed(1)} bar</text>
      `;
    },
  });

  reg({
    id: "pn_exhaust",
    name: "Escape / Silenciador",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "R",
    width: 30,
    height: 40,
    ports: [{ id: "3", label: "3", x: 0, y: -20, domain: "pneumatic" }],
    defaultProps: { description: "Escape com Silenciador" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.exhausting ? "#38bdf8" : "#94a3b8";
      return `
        <line x1="0" y1="-20" x2="0" y2="-4" stroke="${col}" stroke-width="1.8"/>
        <polygon points="0,12 -9,-4 9,-4" fill="${st.exhausting ? "rgba(56,189,248,0.25)" : "none"}" stroke="${col}" stroke-width="1.6"/>
      `;
    },
  });

  // --- Válvula 3/2 NF ---
  reg({
    id: "pn_v32_nc",
    name: "Válvula 3/2 Vias NF",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "V",
    width: 160,
    height: 80,
    ports: [
      { id: "2", label: "2", x: 0, y: -40, domain: "pneumatic" },
      { id: "1", label: "1", x: -20, y: 40, domain: "pneumatic" },
      { id: "3", label: "3", x: 20, y: 40, domain: "pneumatic" },
    ],
    getPorts(comp) {
      return valvePorts(comp, this.ports, -120, 60, "pneumatic");
    },
    defaultProps: {
      leftActuation: "manual_btn",
      rightActuation: "spring",
      leftTag: "",
      rightTag: "",
      latched: false,
      description: "Válvula Direcional 3/2 Vias Normalmente Fechada",
    },
    render(comp, simState) {
      return renderValveBox2Pos(comp, simState, {
        activeColor: "#38bdf8",
        portLines: (col) => `
          <line x1="0" y1="-40" x2="0" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="-20" y1="20" x2="-20" y2="40" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="20" x2="20" y2="40" stroke="${col}" stroke-width="1.8"/>
        `,
        leftChamber: (col) => `
          <line x1="-80" y1="20" x2="-60" y2="-20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="-60,-20 -65,-14 -59,-11" fill="${col}"/>
          ${tPlug(-40, 20, true, col)}
        `,
        rightChamber: (col) => `
          ${tPlug(-20, 20, true, col)}
          <line x1="0" y1="-20" x2="20" y2="20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="20,20 14,15 19,12" fill="${col}"/>
        `,
      });
    },
  });

  // --- Válvula 3/2 NA ---
  reg({
    id: "pn_v32_na",
    name: "Válvula 3/2 Vias NA",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "V",
    width: 160,
    height: 80,
    ports: [
      { id: "2", label: "2", x: 0, y: -40, domain: "pneumatic" },
      { id: "1", label: "1", x: -20, y: 40, domain: "pneumatic" },
      { id: "3", label: "3", x: 20, y: 40, domain: "pneumatic" },
    ],
    getPorts(comp) {
      return valvePorts(comp, this.ports, -120, 60, "pneumatic");
    },
    defaultProps: {
      leftActuation: "manual_btn",
      rightActuation: "spring",
      leftTag: "",
      rightTag: "",
      latched: false,
      description: "Válvula Direcional 3/2 Vias Normalmente Aberta",
    },
    render(comp, simState) {
      return renderValveBox2Pos(comp, simState, {
        activeColor: "#38bdf8",
        portLines: (col) => `
          <line x1="0" y1="-40" x2="0" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="-20" y1="20" x2="-20" y2="40" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="20" x2="20" y2="40" stroke="${col}" stroke-width="1.8"/>
        `,
        leftChamber: (col) => `
          ${tPlug(-80, 20, true, col)}
          <line x1="-60" y1="-20" x2="-40" y2="20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="-40,20 -46,15 -41,12" fill="${col}"/>
        `,
        rightChamber: (col) => `
          <line x1="-20" y1="20" x2="0" y2="-20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="0,-20 -5,-14 1,-11" fill="${col}"/>
          ${tPlug(20, 20, true, col)}
        `,
      });
    },
  });

  // --- Válvula 5/2 Vias ---
  reg({
    id: "pn_v52",
    name: "Válvula 5/2 Vias",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "V",
    width: 180,
    height: 80,
    ports: [
      { id: "4", label: "4", x: -20, y: -40, domain: "pneumatic" },
      { id: "2", label: "2", x: 20, y: -40, domain: "pneumatic" },
      { id: "5", label: "5", x: -20, y: 40, domain: "pneumatic" },
      { id: "1", label: "1", x: 0, y: 40, domain: "pneumatic" },
      { id: "3", label: "3", x: 20, y: 40, domain: "pneumatic" },
    ],
    getPorts(comp) {
      return valvePorts(comp, this.ports, -120, 60, "pneumatic");
    },
    defaultProps: {
      leftActuation: "solenoid",
      rightActuation: "spring",
      leftTag: "Y1",
      rightTag: "",
      latched: false,
      description: "Válvula Direcional 5/2 Vias (configurável duplo piloto/solenoide/mola)",
    },
    render(comp, simState) {
      return renderValveBox2Pos(comp, simState, {
        activeColor: "#38bdf8",
        portLines: (col) => `
          <line x1="-20" y1="-40" x2="-20" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="-40" x2="20" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="-20" y1="20" x2="-20" y2="40" stroke="${col}" stroke-width="1.8"/>
          <line x1="0" y1="20" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="20" x2="20" y2="40" stroke="${col}" stroke-width="1.8"/>
        `,
        leftChamber: (col) => `
          <!-- 1 -> 4, 2 -> 3, 5 fechado -->
          <line x1="-60" y1="20" x2="-80" y2="-20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="-80,-20 -79,-13 -74,-16" fill="${col}"/>
          <line x1="-40" y1="-20" x2="-40" y2="20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="-40,20 -43,14 -37,14" fill="${col}"/>
          ${tPlug(-80, 20, true, col)}
        `,
        rightChamber: (col) => `
          <!-- 1 -> 2, 4 -> 5, 3 fechado -->
          <line x1="0" y1="20" x2="20" y2="-20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="20,-20 14,-16 19,-13" fill="${col}"/>
          <line x1="-20" y1="-20" x2="-20" y2="20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="-20,20 -23,14 -17,14" fill="${col}"/>
          ${tPlug(20, 20, true, col)}
        `,
      });
    },
  });

  // --- Válvula 5/3 Vias ---
  reg({
    id: "pn_v53",
    name: "Válvula 5/3 Vias",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "V",
    width: 240,
    height: 80,
    ports: [
      { id: "4", label: "4", x: -20, y: -40, domain: "pneumatic" },
      { id: "2", label: "2", x: 20, y: -40, domain: "pneumatic" },
      { id: "5", label: "5", x: -20, y: 40, domain: "pneumatic" },
      { id: "1", label: "1", x: 0, y: 40, domain: "pneumatic" },
      { id: "3", label: "3", x: 20, y: 40, domain: "pneumatic" },
    ],
    getPorts(comp) {
      return valvePorts(comp, this.ports, -120, 120, "pneumatic");
    },
    defaultProps: {
      centerType: "closed",
      leftActuation: "solenoid",
      rightActuation: "solenoid",
      leftTag: "Y1",
      rightTag: "Y2",
      description: "Válvula 5/3 Vias Centrada por Mola (Centro Fechado / Aberto)",
    },
    render(comp, simState) {
      return renderValveBox3Pos(comp, simState, {
        activeColor: "#38bdf8",
        portLines: (col) => `
          <line x1="-20" y1="-40" x2="-20" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="-40" x2="20" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="-20" y1="20" x2="-20" y2="40" stroke="${col}" stroke-width="1.8"/>
          <line x1="0" y1="20" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="20" x2="20" y2="40" stroke="${col}" stroke-width="1.8"/>
        `,
        leftChamber: (col) => `
          <line x1="-60" y1="20" x2="-80" y2="-20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="-80,-20 -79,-13 -74,-16" fill="${col}"/>
          <line x1="-40" y1="-20" x2="-40" y2="20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="-40,20 -43,14 -37,14" fill="${col}"/>
          ${tPlug(-80, 20, true, col)}
        `,
        centerChamber: (col, centerType) =>
          centerType === "open"
            ? `
              ${tPlug(0, 20, true, col)}
              ${arrowDown(-20, -20, 20, col)}
              ${arrowDown(20, -20, 20, col)}
            `
            : `
              ${tPlug(-20, -20, false, col)}
              ${tPlug(20, -20, false, col)}
              ${tPlug(-20, 20, true, col)}
              ${tPlug(0, 20, true, col)}
              ${tPlug(20, 20, true, col)}
            `,
        rightChamber: (col) => `
          <line x1="60" y1="20" x2="80" y2="-20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="80,-20 74,-16 79,-13" fill="${col}"/>
          <line x1="40" y1="-20" x2="40" y2="20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="40,20 37,14 43,14" fill="${col}"/>
          ${tPlug(80, 20, true, col)}
        `,
      });
    },
  });

  // --- Reguladora de Fluxo Unidirecional ---
  reg({
    id: "pn_flow_ctrl",
    name: "Reguladora de Fluxo Unidir.",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "V",
    width: 80,
    height: 50,
    ports: [
      { id: "1", label: "1", x: -40, y: 0, domain: "pneumatic" },
      { id: "2", label: "2", x: 40, y: 0, domain: "pneumatic" },
    ],
    defaultProps: { flowPct: 45, description: "Estranguladora com Retenção (5% a 100%)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.pressurized ? "#38bdf8" : "#e2e8f0";
      const pct = Number(comp.props?.flowPct ?? 45);
      return `
        <line x1="-40" y1="0" x2="40" y2="0" stroke="${col}" stroke-width="1.8"/>
        <path d="M-16,-7 Q0,-1 16,-7" fill="none" stroke="${col}" stroke-width="1.6"/>
        <path d="M-16,7 Q0,1 16,7" fill="none" stroke="${col}" stroke-width="1.6"/>
        <line x1="-12" y1="12" x2="12" y2="-12" stroke="${col}" stroke-width="1.4"/>
        <polygon points="12,-12 6,-11 11,-6" fill="${col}"/>
        <polyline points="-24,0 -24,18 24,18 24,0" fill="none" stroke="${col}" stroke-width="1.4"/>
        <polyline points="-4,13 4,18 -4,23" fill="none" stroke="${col}" stroke-width="1.5"/>
        <circle cx="5" cy="18" r="3" fill="#18202a" stroke="${col}" stroke-width="1.4"/>
        <text x="0" y="-17" fill="#38bdf8" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${pct}%</text>
      `;
    },
  });

  // --- Válvula Alternadora (OU) ---
  reg({
    id: "pn_or",
    name: "Válvula Alternadora (OU)",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "V",
    width: 80,
    height: 60,
    ports: [
      { id: "1", label: "1", x: -40, y: 20, domain: "pneumatic" },
      { id: "1b", label: "1'", x: 40, y: 20, domain: "pneumatic" },
      { id: "2", label: "2", x: 0, y: -40, domain: "pneumatic" },
    ],
    defaultProps: { description: "Elemento Lógico OU (Shuttle Valve)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.pressurized ? "#38bdf8" : "#e2e8f0";
      const ballX = st.ballPos === "left" ? -10 : st.ballPos === "right" ? 10 : 0;
      return `
        <rect x="-24" y="-16" width="48" height="44" rx="2" fill="#18202a" stroke="${col}" stroke-width="1.6"/>
        <line x1="-40" y1="20" x2="-14" y2="20" stroke="${col}" stroke-width="1.8"/>
        <line x1="14" y1="20" x2="40" y2="20" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-40" x2="0" y2="20" stroke="${col}" stroke-width="1.8"/>
        <polyline points="-18,14 -12,20 -18,26" fill="none" stroke="${col}" stroke-width="1.4"/>
        <polyline points="18,14 12,20 18,26" fill="none" stroke="${col}" stroke-width="1.4"/>
        <circle cx="${ballX}" cy="20" r="4.5" fill="${col}"/>
        <text x="-15" y="-6" fill="#94a3b8" font-size="8" font-weight="700" font-family="monospace">OR</text>
      `;
    },
  });

  // --- Válvula de Simultaneidade (E) ---
  reg({
    id: "pn_and",
    name: "Válvula de Simultaneidade (E)",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "V",
    width: 80,
    height: 60,
    ports: [
      { id: "1", label: "1", x: -40, y: 20, domain: "pneumatic" },
      { id: "1b", label: "1'", x: 40, y: 20, domain: "pneumatic" },
      { id: "2", label: "2", x: 0, y: -40, domain: "pneumatic" },
    ],
    defaultProps: { description: "Elemento Lógico E (Dual-Pressure Valve)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.pressurized ? "#38bdf8" : "#e2e8f0";
      return `
        <rect x="-24" y="-16" width="48" height="44" rx="2" fill="#18202a" stroke="${col}" stroke-width="1.6"/>
        <line x1="-40" y1="20" x2="-12" y2="20" stroke="${col}" stroke-width="1.8"/>
        <line x1="12" y1="20" x2="40" y2="20" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-40" x2="0" y2="4" stroke="${col}" stroke-width="1.8"/>
        <path d="M-10,12 L-10,28 M10,12 L10,28 M-10,20 L10,20" stroke="${col}" stroke-width="1.8"/>
        <text x="-16" y="-6" fill="#94a3b8" font-size="8" font-weight="700" font-family="monospace">AND</text>
      `;
    },
  });

  // --- Escape Rápido ---
  reg({
    id: "pn_quick_exhaust",
    name: "Válvula Escape Rápido",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "V",
    width: 60,
    height: 60,
    ports: [
      { id: "1", label: "1", x: -40, y: 0, domain: "pneumatic" },
      { id: "2", label: "2", x: 0, y: -40, domain: "pneumatic" },
      { id: "3", label: "3", x: 0, y: 40, domain: "pneumatic" },
    ],
    defaultProps: { description: "Válvula de Escape Rápido" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.pressurized ? "#38bdf8" : "#e2e8f0";
      return `
        <rect x="-20" y="-20" width="40" height="40" fill="#18202a" stroke="${col}" stroke-width="1.6"/>
        <line x1="-40" y1="0" x2="-10" y2="0" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-40" x2="0" y2="0" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="8" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <circle cx="-4" cy="0" r="4" fill="${col}"/>
        <polygon points="0,34 -5,26 5,26" fill="${col}"/>
      `;
    },
  });

  // --- Helper para Régua de Sensores ---
  function parseSensorRuler(str) {
    if (!str) return [];
    return String(str)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((part) => {
        const [tag, posStr] = part.split("@");
        const pos = Math.max(0, Math.min(100, Number(posStr ?? 0)));
        return { tag: (tag || "").trim(), pos: isNaN(pos) ? 0 : pos };
      })
      .filter((s) => s.tag);
  }

  function renderSensorRulerSVG(sensors, currentPct) {
    if (!sensors.length) return "";
    // Régua entre x=-50 (0%) e x=30 (100%) -> span 80px
    const items = sensors
      .map((s) => {
        const sx = -50 + (s.pos / 100) * 80;
        const hit = Math.abs(currentPct - s.pos) <= 4;
        return `
          <line x1="${sx}" y1="-34" x2="${sx}" y2="-26" stroke="${hit ? "#22c55e" : "#64748b"}" stroke-width="1.5"/>
          <rect x="${sx - 12}" y="-48" width="24" height="14" rx="2" fill="${hit ? "rgba(34,197,94,0.25)" : "#141b24"}" stroke="${hit ? "#22c55e" : "#475569"}" stroke-width="1"/>
          <text x="${sx}" y="-41" fill="${hit ? "#86efac" : "#cbd5e1"}" font-size="7.5" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">${esc(s.tag)}</text>
        `;
      })
      .join("");
    return `
      <line x1="-54" y1="-30" x2="34" y2="-30" stroke="#475569" stroke-width="1" stroke-dasharray="3 2"/>
      ${items}
    `;
  }

  // --- Cilindro Simples Ação ---
  reg({
    id: "pn_cyl_single",
    name: "Cilindro Simples Ação",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "1A",
    width: 160,
    height: 80,
    ports: [{ id: "A", label: "1", x: -60, y: 40, domain: "pneumatic" }],
    defaultProps: { sensors: "1S1@0,1S2@100", strokeSpeed: 1.0, description: "Atuador Linear Simples Ação Retorno por Mola" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const pos = Math.max(0, Math.min(1, Number(st.pos ?? 0)));
      const pct = pos * 100;
      const travel = pos * 64; // pistão vai de -48 até +16
      const pistonX = -48 + travel;
      const col = st.pressurized ? "#38bdf8" : "#e2e8f0";
      const sensors = parseSensorRuler(comp.props?.sensors);

      return `
        ${renderSensorRulerSVG(sensors, pct)}
        <!-- Câmara -->
        <rect x="-65" y="-20" width="96" height="40" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <!-- Entrada A -->
        <line x1="-60" y1="20" x2="-60" y2="40" stroke="${col}" stroke-width="1.8"/>
        <!-- Mola de retorno -->
        <polyline points="${pistonX + 8},0 ${pistonX + 12},-10 ${pistonX + 16},10 ${pistonX + 20},-10 ${pistonX + 24},10 29,0" fill="none" stroke="#94a3b8" stroke-width="1.3"/>
        <!-- Pistão e haste -->
        <rect x="${pistonX}" y="-18" width="8" height="36" fill="${st.pressurized ? "#38bdf8" : "#cbd5e1"}"/>
        <rect x="${pistonX + 8}" y="-4" width="66" height="8" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1"/>
        <text x="-17" y="34" fill="#38bdf8" font-size="8.5" font-weight="700" text-anchor="middle" font-family="monospace">${Math.round(pct)}%</text>
      `;
    },
  });

  // --- Cilindro Dupla Ação ---
  reg({
    id: "pn_cyl_double",
    name: "Cilindro Dupla Ação",
    category: "Pneumática",
    domain: "pneumatic",
    standard: "ISO 1219-1",
    tagPrefix: "1A",
    width: 180,
    height: 80,
    ports: [
      { id: "A", label: "A", x: -60, y: 40, domain: "pneumatic" },
      { id: "B", label: "B", x: 20, y: 40, domain: "pneumatic" },
    ],
    defaultProps: { sensors: "1S1@0,1S2@100", strokeSpeed: 1.0, description: "Atuador Linear Dupla Ação com Régua de Sensores" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const pos = Math.max(0, Math.min(1, Number(st.pos ?? 0)));
      const pct = pos * 100;
      const pistonX = -50 + pos * 64;
      const colA = st.pA > 0.2 ? "#38bdf8" : "#e2e8f0";
      const colB = st.pB > 0.2 ? "#38bdf8" : "#e2e8f0";
      const sensors = parseSensorRuler(comp.props?.sensors);

      return `
        ${renderSensorRulerSVG(sensors, pct)}
        <rect x="-66" y="-20" width="96" height="40" fill="#18202a" stroke="#e2e8f0" stroke-width="1.8"/>
        <line x1="-60" y1="20" x2="-60" y2="40" stroke="${colA}" stroke-width="1.8"/>
        <line x1="20" y1="20" x2="20" y2="40" stroke="${colB}" stroke-width="1.8"/>
        <!-- Preenchimento das câmaras -->
        <rect x="-65" y="-19" width="${Math.max(0, pistonX + 65)}" height="38" fill="rgba(56,189,248,${st.pA > 0.2 ? 0.24 : 0.03})"/>
        <rect x="${pistonX + 8}" y="-19" width="${Math.max(0, 29 - (pistonX + 8))}" height="38" fill="rgba(56,189,248,${st.pB > 0.2 ? 0.24 : 0.03})"/>
        <!-- Pistão e Haste -->
        <rect x="${pistonX}" y="-18" width="8" height="36" fill="#cbd5e1"/>
        <rect x="${pistonX + 8}" y="-4" width="68" height="8" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1"/>
        <text x="-18" y="34" fill="#38bdf8" font-size="8.5" font-weight="700" text-anchor="middle" font-family="monospace">${Math.round(pct)}%</text>
      `;
    },
  });

  // ==================== HIDRÁULICA (ISO 1219-1) ====================

  reg({
    id: "hy_power_unit",
    name: "Unidade Hidráulica",
    category: "Hidráulica",
    domain: "hydraulic",
    standard: "ISO 1219-1",
    tagPrefix: "0H",
    width: 100,
    height: 80,
    ports: [
      { id: "P", label: "P", x: -20, y: -40, domain: "hydraulic", role: "SUPPLY" },
      { id: "T", label: "T", x: 20, y: -40, domain: "hydraulic", role: "TANK" },
    ],
    defaultProps: { pressureBar: 100, description: "Unidade Hidráulica (Bomba + Motor + Reservatório)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.pressurized ? "#f59e0b" : "#e2e8f0";
      const bar = Number(comp.props?.pressureBar ?? 100);
      return `
        <line x1="-20" y1="-40" x2="-20" y2="-16" stroke="${col}" stroke-width="2"/>
        <line x1="20" y1="-40" x2="20" y2="10" stroke="#f59e0b" stroke-width="1.8"/>
        <!-- Bomba -->
        <circle cx="-20" cy="-2" r="14" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <polygon points="-20,-15 -26,-5 -14,-5" fill="${col}"/>
        <!-- Motor -->
        <circle cx="-48" cy="-2" r="11" fill="#18202a" stroke="${col}" stroke-width="1.6"/>
        <text x="-48" y="-1" fill="${col}" font-size="9" font-weight="700" text-anchor="middle" dominant-baseline="central">M</text>
        <line x1="-37" y1="-2" x2="-34" y2="-2" stroke="${col}" stroke-width="2"/>
        <!-- Tanque -->
        <polyline points="-8,6 -8,24 34,24 34,6" fill="none" stroke="#f59e0b" stroke-width="1.8"/>
        <line x1="-20" y1="12" x2="-20" y2="20" stroke="${col}" stroke-width="1.6"/>
        <text x="12" y="34" fill="#f59e0b" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${bar} bar</text>
      `;
    },
  });

  reg({
    id: "hy_tank",
    name: "Tanque Hidráulico",
    category: "Hidráulica",
    domain: "hydraulic",
    standard: "ISO 1219-1",
    tagPrefix: "T",
    width: 40,
    height: 40,
    ports: [{ id: "T", label: "T", x: 0, y: -20, domain: "hydraulic", role: "TANK" }],
    defaultProps: { description: "Retorno ao Reservatório (Tanque)" },
    render() {
      const col = "#f59e0b";
      return `
        <line x1="0" y1="-20" x2="0" y2="6" stroke="${col}" stroke-width="1.8"/>
        <polyline points="-14,-2 -14,12 14,12 14,-2" fill="none" stroke="${col}" stroke-width="2"/>
      `;
    },
  });

  reg({
    id: "hy_relief",
    name: "Válvula Limitadora de Pressão",
    category: "Hidráulica",
    domain: "hydraulic",
    standard: "ISO 1219-1",
    tagPrefix: "VR",
    width: 80,
    height: 60,
    ports: [
      { id: "P", label: "P", x: -40, y: 0, domain: "hydraulic" },
      { id: "T", label: "T", x: 40, y: 0, domain: "hydraulic" },
    ],
    defaultProps: { maxBar: 100, description: "Válvula de Alívio / Segurança Hidráulica" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.relieving ? "#ef4444" : "#f59e0b";
      const maxBar = Number(comp.props?.maxBar ?? 100);
      return `
        <line x1="-40" y1="0" x2="-18" y2="0" stroke="${col}" stroke-width="1.8"/>
        <line x1="18" y1="0" x2="40" y2="0" stroke="${col}" stroke-width="1.8"/>
        <rect x="-18" y="-18" width="36" height="36" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <line x1="-18" y1="0" x2="10" y2="0" stroke="${col}" stroke-width="1.5"/>
        <polygon points="10,0 3,-4 3,4" fill="${col}"/>
        <polyline points="-28,0 -28,24 0,24 0,18" fill="none" stroke="${col}" stroke-width="1.2" stroke-dasharray="3 2"/>
        <polyline points="18,-4 24,-8 28,4 32,-4" fill="none" stroke="${col}" stroke-width="1.4"/>
        <text x="0" y="-23" fill="#f59e0b" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${maxBar} bar</text>
      `;
    },
  });

  reg({
    id: "hy_check",
    name: "Válvula de Retenção",
    category: "Hidráulica",
    domain: "hydraulic",
    standard: "ISO 1219-1",
    tagPrefix: "VC",
    width: 80,
    height: 40,
    ports: [
      { id: "1", label: "1", x: -40, y: 0, domain: "hydraulic" },
      { id: "2", label: "2", x: 40, y: 0, domain: "hydraulic" },
    ],
    defaultProps: { description: "Válvula Unidirecional de Retenção" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.pressurized ? "#f59e0b" : "#e2e8f0";
      return `
        <line x1="-40" y1="0" x2="-8" y2="0" stroke="${col}" stroke-width="1.8"/>
        <line x1="8" y1="0" x2="40" y2="0" stroke="${col}" stroke-width="1.8"/>
        <polyline points="-4,-10 10,0 -4,10" fill="none" stroke="${col}" stroke-width="1.8"/>
        <circle cx="-3" cy="0" r="6" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
      `;
    },
  });

  reg({
    id: "hy_flow_ctrl",
    name: "Reguladora de Vazão Hidr.",
    category: "Hidráulica",
    domain: "hydraulic",
    standard: "ISO 1219-1",
    tagPrefix: "VF",
    width: 80,
    height: 50,
    ports: [
      { id: "1", label: "1", x: -40, y: 0, domain: "hydraulic" },
      { id: "2", label: "2", x: 40, y: 0, domain: "hydraulic" },
    ],
    defaultProps: { flowPct: 50, description: "Estranguladora Hidráulica Ajustável" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.pressurized ? "#f59e0b" : "#e2e8f0";
      const pct = Number(comp.props?.flowPct ?? 50);
      return `
        <line x1="-40" y1="0" x2="40" y2="0" stroke="${col}" stroke-width="1.8"/>
        <path d="M-16,-7 Q0,-1 16,-7" fill="none" stroke="${col}" stroke-width="1.6"/>
        <path d="M-16,7 Q0,1 16,7" fill="none" stroke="${col}" stroke-width="1.6"/>
        <line x1="-12" y1="12" x2="12" y2="-12" stroke="${col}" stroke-width="1.5"/>
        <polygon points="12,-12 6,-11 11,-6" fill="${col}"/>
        <text x="0" y="-17" fill="#f59e0b" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${pct}%</text>
      `;
    },
  });

  reg({
    id: "hy_v42",
    name: "Válvula Direcional 4/2",
    category: "Hidráulica",
    domain: "hydraulic",
    standard: "ISO 1219-1",
    tagPrefix: "VH",
    width: 180,
    height: 80,
    ports: [
      { id: "A", label: "A", x: -20, y: -40, domain: "hydraulic" },
      { id: "B", label: "B", x: 20, y: -40, domain: "hydraulic" },
      { id: "P", label: "P", x: -20, y: 40, domain: "hydraulic" },
      { id: "T", label: "T", x: 20, y: 40, domain: "hydraulic" },
    ],
    defaultProps: {
      leftActuation: "solenoid",
      rightActuation: "spring",
      leftTag: "Y1",
      rightTag: "",
      latched: false,
      description: "Válvula Hidráulica Direcional 4/2 Vias",
    },
    render(comp, simState) {
      return renderValveBox2Pos(comp, simState, {
        activeColor: "#f59e0b",
        portLines: (col) => `
          <line x1="-20" y1="-40" x2="-20" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="-40" x2="20" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="-20" y1="20" x2="-20" y2="40" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="20" x2="20" y2="40" stroke="${col}" stroke-width="1.8"/>
        `,
        leftChamber: (col) => `
          ${arrowUp(-80, 20, -20, col)}
          ${arrowDown(-40, -20, 20, col)}
        `,
        rightChamber: (col) => `
          <line x1="-20" y1="20" x2="20" y2="-20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="20,-20 13,-18 18,-13" fill="${col}"/>
          <line x1="-20" y1="-20" x2="20" y2="20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="20,20 18,13 13,18" fill="${col}"/>
        `,
      });
    },
  });

  reg({
    id: "hy_v43",
    name: "Válvula Direcional 4/3",
    category: "Hidráulica",
    domain: "hydraulic",
    standard: "ISO 1219-1",
    tagPrefix: "VH",
    width: 240,
    height: 80,
    ports: [
      { id: "A", label: "A", x: -20, y: -40, domain: "hydraulic" },
      { id: "B", label: "B", x: 20, y: -40, domain: "hydraulic" },
      { id: "P", label: "P", x: -20, y: 40, domain: "hydraulic" },
      { id: "T", label: "T", x: 20, y: 40, domain: "hydraulic" },
    ],
    defaultProps: {
      centerType: "closed", // closed | tandem | open
      leftActuation: "solenoid",
      rightActuation: "solenoid",
      leftTag: "Y1",
      rightTag: "Y2",
      description: "Válvula Hidráulica 4/3 Vias (Centro Fechado / Tandem / Aberto)",
    },
    render(comp, simState) {
      return renderValveBox3Pos(comp, simState, {
        activeColor: "#f59e0b",
        portLines: (col) => `
          <line x1="-20" y1="-40" x2="-20" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="-40" x2="20" y2="-20" stroke="${col}" stroke-width="1.8"/>
          <line x1="-20" y1="20" x2="-20" y2="40" stroke="${col}" stroke-width="1.8"/>
          <line x1="20" y1="20" x2="20" y2="40" stroke="${col}" stroke-width="1.8"/>
        `,
        leftChamber: (col) => `
          ${arrowUp(-80, 20, -20, col)}
          ${arrowDown(-40, -20, 20, col)}
        `,
        centerChamber: (col, centerType) => {
          if (centerType === "tandem") {
            return `
              ${tPlug(-20, -20, false, col)}
              ${tPlug(20, -20, false, col)}
              <polyline points="-20,20 -20,8 20,8 20,20" fill="none" stroke="${col}" stroke-width="1.6"/>
              <polygon points="20,20 17,14 23,14" fill="${col}"/>
            `;
          }
          if (centerType === "open") {
            return `
              <polyline points="-20,-20 -20,20 20,20 20,-20" fill="none" stroke="${col}" stroke-width="1.5"/>
              <line x1="-20" y1="0" x2="20" y2="0" stroke="${col}" stroke-width="1.5"/>
            `;
          }
          return `
            ${tPlug(-20, -20, false, col)}
            ${tPlug(20, -20, false, col)}
            ${tPlug(-20, 20, true, col)}
            ${tPlug(20, 20, true, col)}
          `;
        },
        rightChamber: (col) => `
          <line x1="40" y1="20" x2="80" y2="-20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="80,-20 73,-18 78,-13" fill="${col}"/>
          <line x1="40" y1="-20" x2="80" y2="20" stroke="${col}" stroke-width="1.6"/>
          <polygon points="80,20 78,13 73,18" fill="${col}"/>
        `,
      });
    },
  });

  reg({
    id: "hy_cyl_double",
    name: "Cilindro Hidráulico Dupla Ação",
    category: "Hidráulica",
    domain: "hydraulic",
    standard: "ISO 1219-1",
    tagPrefix: "1A",
    width: 180,
    height: 80,
    ports: [
      { id: "A", label: "A", x: -60, y: 40, domain: "hydraulic" },
      { id: "B", label: "B", x: 20, y: 40, domain: "hydraulic" },
    ],
    defaultProps: { sensors: "1S1@0,1S2@100", strokeSpeed: 0.8, description: "Atuador Linear Hidráulico Dupla Ação" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const pos = Math.max(0, Math.min(1, Number(st.pos ?? 0)));
      const pct = pos * 100;
      const pistonX = -50 + pos * 64;
      const colA = st.pA > 1 ? "#f59e0b" : "#e2e8f0";
      const colB = st.pB > 1 ? "#f59e0b" : "#e2e8f0";
      const sensors = parseSensorRuler(comp.props?.sensors);

      return `
        ${renderSensorRulerSVG(sensors, pct)}
        <rect x="-66" y="-20" width="96" height="40" fill="#18202a" stroke="#f59e0b" stroke-width="1.8"/>
        <line x1="-60" y1="20" x2="-60" y2="40" stroke="${colA}" stroke-width="2"/>
        <line x1="20" y1="20" x2="20" y2="40" stroke="${colB}" stroke-width="2"/>
        <rect x="-65" y="-19" width="${Math.max(0, pistonX + 65)}" height="38" fill="rgba(245,158,11,${st.pA > 1 ? 0.28 : 0.05})"/>
        <rect x="${pistonX + 8}" y="-19" width="${Math.max(0, 29 - (pistonX + 8))}" height="38" fill="rgba(245,158,11,${st.pB > 1 ? 0.28 : 0.05})"/>
        <rect x="${pistonX}" y="-18" width="8" height="36" fill="#fde68a"/>
        <rect x="${pistonX + 8}" y="-5" width="68" height="10" fill="#d97706" stroke="#fde68a" stroke-width="1"/>
        <text x="-18" y="34" fill="#f59e0b" font-size="8.5" font-weight="700" text-anchor="middle" font-family="monospace">${Math.round(pct)}%</text>
      `;
    },
  });

  reg({
    id: "hy_motor",
    name: "Motor Hidráulico Bidirecional",
    category: "Hidráulica",
    domain: "hydraulic",
    standard: "ISO 1219-1",
    tagPrefix: "MH",
    width: 80,
    height: 60,
    ports: [
      { id: "A", label: "A", x: -40, y: 0, domain: "hydraulic" },
      { id: "B", label: "B", x: 40, y: 0, domain: "hydraulic" },
    ],
    defaultProps: { description: "Motor Hidráulico Bidirecional" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const dir = st.dir || "STOP";
      const angle = Number(st.angle || 0);
      const col = dir !== "STOP" ? "#f59e0b" : "#e2e8f0";
      return `
        <line x1="-40" y1="0" x2="-20" y2="0" stroke="${col}" stroke-width="2"/>
        <line x1="20" y1="0" x2="40" y2="0" stroke="${col}" stroke-width="2"/>
        <circle cx="0" cy="0" r="20" fill="#18202a" stroke="${col}" stroke-width="2"/>
        <polygon points="-20,0 -11,-5 -11,5" fill="${col}"/>
        <polygon points="20,0 11,-5 11,5" fill="${col}"/>
        <g transform="rotate(${angle})">
          <line x1="-10" y1="0" x2="10" y2="0" stroke="${col}" stroke-width="1.3" stroke-opacity="0.5"/>
          <line x1="0" y1="-10" x2="0" y2="10" stroke="${col}" stroke-width="1.3" stroke-opacity="0.5"/>
        </g>
        ${
          dir !== "STOP"
            ? `<text x="0" y="30" fill="#f59e0b" font-size="8.5" font-weight="700" text-anchor="middle" font-family="monospace">${dir === "CW" ? "↻ HOR" : "↺ ANTI"}</text>`
            : ""
        }
      `;
    },
  });

  // ==================== CLP (IEC 61131-3) ====================

  reg({
    id: "plc_compact",
    name: "CLP Compacto 8E / 8S",
    category: "CLP",
    domain: "electric",
    standard: "IEC 61131-3",
    tagPrefix: "PLC",
    width: 400,
    height: 160,
    ports: [
      { id: "P24", label: "+24V", x: -180, y: -80, domain: "electric" },
      { id: "0V", label: "0V", x: -140, y: -80, domain: "electric" },
      { id: "I0.0", label: "I0.0", x: -100, y: -80, domain: "electric" },
      { id: "I0.1", label: "I0.1", x: -60, y: -80, domain: "electric" },
      { id: "I0.2", label: "I0.2", x: -20, y: -80, domain: "electric" },
      { id: "I0.3", label: "I0.3", x: 20, y: -80, domain: "electric" },
      { id: "I0.4", label: "I0.4", x: 60, y: -80, domain: "electric" },
      { id: "I0.5", label: "I0.5", x: 100, y: -80, domain: "electric" },
      { id: "I0.6", label: "I0.6", x: 140, y: -80, domain: "electric" },
      { id: "I0.7", label: "I0.7", x: 180, y: -80, domain: "electric" },
      { id: "Q0.0", label: "Q0.0", x: -100, y: 80, domain: "electric" },
      { id: "Q0.1", label: "Q0.1", x: -60, y: 80, domain: "electric" },
      { id: "Q0.2", label: "Q0.2", x: -20, y: 80, domain: "electric" },
      { id: "Q0.3", label: "Q0.3", x: 20, y: 80, domain: "electric" },
      { id: "Q0.4", label: "Q0.4", x: 60, y: 80, domain: "electric" },
      { id: "Q0.5", label: "Q0.5", x: 100, y: 80, domain: "electric" },
      { id: "Q0.6", label: "Q0.6", x: 140, y: 80, domain: "electric" },
      { id: "Q0.7", label: "Q0.7", x: 180, y: 80, domain: "electric" },
    ],
    defaultProps: { description: "Controlador Lógico Programável 8DI / 8DO (Duplo clique abre Ladder)" },
    render(comp, simState) {
      const plc = simState && simState.plc ? simState.plc : {};
      const st = getCompState(comp, simState);
      const powered = !!st.powered;
      const running = !!(simState && simState.running && powered);
      const inputs = plc.inputs || {};
      const outputs = plc.outputs || {};

      let topPins = "";
      let botPins = "";
      const topXs = [-180, -140, -100, -60, -20, 20, 60, 100, 140, 180];
      const topIds = ["P24", "0V", "I0.0", "I0.1", "I0.2", "I0.3", "I0.4", "I0.5", "I0.6", "I0.7"];
      topXs.forEach((x, idx) => {
        const id = topIds[idx];
        const on = id === "P24" ? powered : id === "0V" ? powered : !!inputs[id];
        topPins += `
          <line x1="${x}" y1="-80" x2="${x}" y2="-56" stroke="${on ? "#22c55e" : "#94a3b8"}" stroke-width="1.6"/>
          <circle cx="${x}" cy="-44" r="3.5" fill="${on ? "#22c55e" : "#1e293b"}" stroke="#475569" stroke-width="1"/>
          <text x="${x}" y="-32" fill="#cbd5e1" font-size="7.5" font-weight="700" text-anchor="middle" font-family="monospace">${id === "P24" ? "+24" : id}</text>
        `;
      });

      const botXs = [-100, -60, -20, 20, 60, 100, 140, 180];
      for (let i = 0; i < 8; i++) {
        const x = botXs[i];
        const id = "Q0." + i;
        const on = !!outputs[id];
        botPins += `
          <line x1="${x}" y1="56" x2="${x}" y2="80" stroke="${on ? "#22c55e" : "#94a3b8"}" stroke-width="1.6"/>
          <circle cx="${x}" cy="44" r="3.5" fill="${on ? "#22c55e" : "#1e293b"}" stroke="#475569" stroke-width="1"/>
          <text x="${x}" y="35" fill="#cbd5e1" font-size="7.5" font-weight="700" text-anchor="middle" font-family="monospace">${id}</text>
        `;
      }

      return `
        <rect x="-196" y="-56" width="392" height="112" rx="4" fill="#18202a" stroke="${powered ? "#38bdf8" : "#64748b"}" stroke-width="2"/>
        <rect x="-188" y="-18" width="376" height="36" rx="2" fill="#0e1319" stroke="#293545" stroke-width="1"/>
        <text x="-176" y="-3" fill="#f8fafc" font-size="11" font-weight="700" font-family="monospace">CLP IEC 61131-3</text>
        <text x="-176" y="10" fill="#64748b" font-size="8" font-family="monospace">Duplo clique: Editor Ladder</text>
        <!-- LEDs PWR & RUN -->
        <circle cx="122" cy="-4" r="4" fill="${powered ? "#38bdf8" : "#334155"}"/>
        <text x="132" y="-1" fill="#94a3b8" font-size="8" font-weight="700" font-family="monospace">PWR</text>
        <circle cx="122" cy="9" r="4" fill="${running ? "#22c55e" : "#334155"}"/>
        <text x="132" y="12" fill="#94a3b8" font-size="8" font-weight="700" font-family="monospace">RUN</text>
        ${topPins}
        ${botPins}
      `;
    },
  });
})();
