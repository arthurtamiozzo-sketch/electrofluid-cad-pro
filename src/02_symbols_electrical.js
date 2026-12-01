/* ============================================================================
   ElectroFluid CAD Pro — Biblioteca Vetorial Elétrica (IEC 60617)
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

  // ==================== FONTES E ALIMENTAÇÃO ====================

  reg({
    id: "el_src_l1",
    name: "Fase L1",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "L1",
    width: 40,
    height: 40,
    ports: [{ id: "L1", label: "L1", x: 0, y: 20, domain: "electric", role: "L1" }],
    defaultProps: { voltage: "220/380V", description: "Alimentação Fase L1" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.energized ? "#ef4444" : "#e2e8f0";
      return `
        <circle cx="0" cy="-6" r="10" fill="none" stroke="${col}" stroke-width="1.8"/>
        <text x="0" y="-5.5" fill="${col}" font-size="9" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">L1</text>
        <line x1="0" y1="4" x2="0" y2="20" stroke="${col}" stroke-width="1.8"/>
      `;
    },
  });

  reg({
    id: "el_src_l2",
    name: "Fase L2",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "L2",
    width: 40,
    height: 40,
    ports: [{ id: "L2", label: "L2", x: 0, y: 20, domain: "electric", role: "L2" }],
    defaultProps: { voltage: "220/380V", description: "Alimentação Fase L2" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.energized ? "#f59e0b" : "#e2e8f0";
      return `
        <circle cx="0" cy="-6" r="10" fill="none" stroke="${col}" stroke-width="1.8"/>
        <text x="0" y="-5.5" fill="${col}" font-size="9" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">L2</text>
        <line x1="0" y1="4" x2="0" y2="20" stroke="${col}" stroke-width="1.8"/>
      `;
    },
  });

  reg({
    id: "el_src_l3",
    name: "Fase L3",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "L3",
    width: 40,
    height: 40,
    ports: [{ id: "L3", label: "L3", x: 0, y: 20, domain: "electric", role: "L3" }],
    defaultProps: { voltage: "220/380V", description: "Alimentação Fase L3" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.energized ? "#a855f7" : "#e2e8f0";
      return `
        <circle cx="0" cy="-6" r="10" fill="none" stroke="${col}" stroke-width="1.8"/>
        <text x="0" y="-5.5" fill="${col}" font-size="9" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">L3</text>
        <line x1="0" y1="4" x2="0" y2="20" stroke="${col}" stroke-width="1.8"/>
      `;
    },
  });

  reg({
    id: "el_src_3p",
    name: "Rede Trifásica 3~+PE",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "X",
    width: 100,
    height: 40,
    ports: [
      { id: "L1", label: "L1", x: -20, y: 20, domain: "electric", role: "L1" },
      { id: "L2", label: "L2", x: 0, y: 20, domain: "electric", role: "L2" },
      { id: "L3", label: "L3", x: 20, y: 20, domain: "electric", role: "L3" },
      { id: "PE", label: "PE", x: 40, y: 20, domain: "electric", role: "PE" },
    ],
    defaultProps: { voltage: "380V 3~ 60Hz", description: "Alimentação Trifásica 3~ + PE" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const c1 = st.energized ? "#ef4444" : "#e2e8f0";
      const c2 = st.energized ? "#f59e0b" : "#e2e8f0";
      const c3 = st.energized ? "#a855f7" : "#e2e8f0";
      const cpe = "#22c55e";
      return `
        <rect x="-32" y="-18" width="84" height="22" rx="3" fill="#18202a" stroke="#475569" stroke-width="1.4"/>
        <text x="10" y="-10" fill="#94a3b8" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">3~ 380V + PE</text>
        <line x1="-20" y1="4" x2="-20" y2="20" stroke="${c1}" stroke-width="2"/>
        <line x1="0" y1="4" x2="0" y2="20" stroke="${c2}" stroke-width="2"/>
        <line x1="20" y1="4" x2="20" y2="20" stroke="${c3}" stroke-width="2"/>
        <line x1="40" y1="4" x2="40" y2="20" stroke="${cpe}" stroke-width="1.8" stroke-dasharray="3 2"/>
        <text x="-20" y="0" fill="${c1}" font-size="7.5" font-weight="700" text-anchor="middle" font-family="monospace">L1</text>
        <text x="0" y="0" fill="${c2}" font-size="7.5" font-weight="700" text-anchor="middle" font-family="monospace">L2</text>
        <text x="20" y="0" fill="${c3}" font-size="7.5" font-weight="700" text-anchor="middle" font-family="monospace">L3</text>
        <text x="40" y="0" fill="${cpe}" font-size="7.5" font-weight="700" text-anchor="middle" font-family="monospace">PE</text>
      `;
    },
  });

  reg({
    id: "el_src_n",
    name: "Neutro N",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "N",
    width: 40,
    height: 40,
    ports: [{ id: "N", label: "N", x: 0, y: -20, domain: "electric", role: "N" }],
    defaultProps: { description: "Condutor Neutro" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.energized ? "#3b82f6" : "#e2e8f0";
      return `
        <line x1="0" y1="-20" x2="0" y2="-4" stroke="${col}" stroke-width="1.8"/>
        <circle cx="0" cy="6" r="10" fill="none" stroke="${col}" stroke-width="1.8"/>
        <text x="0" y="6.5" fill="${col}" font-size="9.5" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">N</text>
      `;
    },
  });

  reg({
    id: "el_src_pe",
    name: "Terra PE",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "PE",
    width: 40,
    height: 40,
    ports: [{ id: "PE", label: "PE", x: 0, y: -20, domain: "electric", role: "PE" }],
    defaultProps: { description: "Aterramento de Proteção (PE)" },
    render() {
      const col = "#22c55e";
      return `
        <line x1="0" y1="-20" x2="0" y2="0" stroke="${col}" stroke-width="1.8"/>
        <line x1="-13" y1="0" x2="13" y2="0" stroke="${col}" stroke-width="2"/>
        <line x1="-8.5" y1="5" x2="8.5" y2="5" stroke="${col}" stroke-width="1.8"/>
        <line x1="-4" y1="10" x2="4" y2="10" stroke="${col}" stroke-width="1.6"/>
      `;
    },
  });

  reg({
    id: "el_src_24v",
    name: "Fonte +24VCC",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "+24V",
    width: 40,
    height: 40,
    ports: [{ id: "P24", label: "+24V", x: 0, y: 20, domain: "electric", role: "P24" }],
    defaultProps: { voltage: "24VCC", description: "Fonte de Comando +24VCC" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.energized ? "#22c55e" : "#e2e8f0";
      return `
        <rect x="-18" y="-18" width="36" height="18" rx="3" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <text x="0" y="-9" fill="${col}" font-size="8.5" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">+24V</text>
        <line x1="0" y1="0" x2="0" y2="20" stroke="${col}" stroke-width="1.8"/>
      `;
    },
  });

  reg({
    id: "el_src_0v",
    name: "Referência 0VCC",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "0V",
    width: 40,
    height: 40,
    ports: [{ id: "0V", label: "0V", x: 0, y: -20, domain: "electric", role: "0V" }],
    defaultProps: { voltage: "0VCC", description: "Referência Negativa 0VCC" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const col = st.energized ? "#3b82f6" : "#e2e8f0";
      return `
        <line x1="0" y1="-20" x2="0" y2="0" stroke="${col}" stroke-width="1.8"/>
        <rect x="-15" y="0" width="30" height="16" rx="3" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <text x="0" y="8.5" fill="${col}" font-size="8.5" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">0V</text>
      `;
    },
  });

  // ==================== PROTEÇÃO E MANOBRA ====================

  reg({
    id: "el_brk_1p",
    name: "Disjuntor 1P",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "Q",
    width: 40,
    height: 80,
    ports: [
      { id: "1", label: "1", x: 0, y: -40, domain: "electric" },
      { id: "2", label: "2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { closed: true, tripped: false, ratingA: "6A", description: "Disjuntor Termomagnético Monopolar" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = st.closed !== undefined ? st.closed : comp.props?.closed !== false;
      const tripped = !!(st.tripped || comp.props?.tripped);
      const col = tripped ? "#ef4444" : closed && st.energized ? "#22c55e" : "#e2e8f0";
      const blade = closed
        ? `<line x1="0" y1="-16" x2="0" y2="16" stroke="${col}" stroke-width="2.2"/>`
        : `<line x1="-13" y1="-14" x2="0" y2="16" stroke="${col}" stroke-width="2.2"/>`;
      return `
        <line x1="0" y1="-40" x2="0" y2="-16" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="16" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="-5" y1="-19" x2="5" y2="-13" stroke="${col}" stroke-width="1.6"/>
        <line x1="-5" y1="-13" x2="5" y2="-19" stroke="${col}" stroke-width="1.6"/>
        ${blade}
        <rect x="-15" y="-5" width="7" height="10" fill="none" stroke="${col}" stroke-width="1.2"/>
        ${tripped ? `<text x="14" y="0" fill="#ef4444" font-size="8" font-weight="700" font-family="monospace">TRIP</text>` : ""}
      `;
    },
  });

  reg({
    id: "el_brk_3p",
    name: "Disjuntor 3P",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "Q",
    width: 80,
    height: 80,
    ports: [
      { id: "1", label: "1", x: -20, y: -40, domain: "electric" },
      { id: "2", label: "2", x: -20, y: 40, domain: "electric" },
      { id: "3", label: "3", x: 0, y: -40, domain: "electric" },
      { id: "4", label: "4", x: 0, y: 40, domain: "electric" },
      { id: "5", label: "5", x: 20, y: -40, domain: "electric" },
      { id: "6", label: "6", x: 20, y: 40, domain: "electric" },
    ],
    defaultProps: { closed: true, tripped: false, ratingA: "16A", description: "Disjuntor Motor Tripolar" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = st.closed !== undefined ? st.closed : comp.props?.closed !== false;
      const tripped = !!(st.tripped || comp.props?.tripped);
      const col = tripped ? "#ef4444" : closed && st.energized ? "#22c55e" : "#e2e8f0";
      const xs = [-20, 0, 20];
      const poles = xs
        .map((x) => {
          const blade = closed
            ? `<line x1="${x}" y1="-15" x2="${x}" y2="15" stroke="${col}" stroke-width="2"/>`
            : `<line x1="${x - 10}" y1="-13" x2="${x}" y2="15" stroke="${col}" stroke-width="2"/>`;
          return `
            <line x1="${x}" y1="-40" x2="${x}" y2="-15" stroke="${col}" stroke-width="1.8"/>
            <line x1="${x}" y1="15" x2="${x}" y2="40" stroke="${col}" stroke-width="1.8"/>
            <line x1="${x - 4}" y1="-18" x2="${x + 4}" y2="-12" stroke="${col}" stroke-width="1.4"/>
            <line x1="${x - 4}" y1="-12" x2="${x + 4}" y2="-18" stroke="${col}" stroke-width="1.4"/>
            ${blade}
          `;
        })
        .join("");
      const linkX = closed ? -20 : -25;
      return `
        ${poles}
        <line x1="${linkX}" y1="0" x2="${linkX + 40}" y2="0" stroke="${col}" stroke-width="1.2" stroke-dasharray="3 2"/>
        ${tripped ? `<text x="27" y="-2" fill="#ef4444" font-size="8" font-weight="700" font-family="monospace">TRIP</text>` : ""}
      `;
    },
  });

  reg({
    id: "el_fuse",
    name: "Fusível",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "F",
    width: 40,
    height: 80,
    ports: [
      { id: "1", label: "1", x: 0, y: -40, domain: "electric" },
      { id: "2", label: "2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { blown: false, ratingA: "4A", description: "Fusível Cartucho gG" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const blown = !!(st.blown || comp.props?.blown);
      const col = blown ? "#ef4444" : st.energized ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-16" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="16" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <rect x="-7" y="-16" width="14" height="32" fill="none" stroke="${col}" stroke-width="1.8"/>
        ${
          blown
            ? `<line x1="-4" y1="-4" x2="4" y2="4" stroke="#ef4444" stroke-width="1.8"/>`
            : `<line x1="0" y1="-16" x2="0" y2="16" stroke="${col}" stroke-width="1.6"/>`
        }
      `;
    },
  });

  reg({
    id: "el_overload",
    name: "Relé Térmico 3P + Aux",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "FT",
    width: 140,
    height: 80,
    ports: [
      { id: "1", label: "1", x: -40, y: -40, domain: "electric" },
      { id: "2", label: "2", x: -40, y: 40, domain: "electric" },
      { id: "3", label: "3", x: -20, y: -40, domain: "electric" },
      { id: "4", label: "4", x: -20, y: 40, domain: "electric" },
      { id: "5", label: "5", x: 0, y: -40, domain: "electric" },
      { id: "6", label: "6", x: 0, y: 40, domain: "electric" },
      { id: "95", label: "95", x: 40, y: -40, domain: "electric" },
      { id: "96", label: "96", x: 40, y: 40, domain: "electric" },
      { id: "97", label: "97", x: 60, y: -40, domain: "electric" },
      { id: "98", label: "98", x: 60, y: 40, domain: "electric" },
    ],
    defaultProps: { tripped: false, settingA: "6.3A", description: "Relé de Sobrecarga Térmico (clique p/ testar)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const tripped = !!(st.tripped !== undefined ? st.tripped : comp.props?.tripped);
      const pCol = tripped ? "#ef4444" : st.energized ? "#22c55e" : "#e2e8f0";
      const powerPoles = [-40, -20, 0]
        .map(
          (x) => `
          <line x1="${x}" y1="-40" x2="${x}" y2="-10" stroke="${pCol}" stroke-width="1.8"/>
          <polyline points="${x},-10 ${x - 6},-10 ${x - 6},10 ${x},10" fill="none" stroke="${pCol}" stroke-width="1.6"/>
          <line x1="${x}" y1="10" x2="${x}" y2="40" stroke="${pCol}" stroke-width="1.8"/>
        `
        )
        .join("");

      const ncCol = tripped ? "#64748b" : "#e2e8f0";
      const noCol = tripped ? "#22c55e" : "#e2e8f0";
      const ncContact = tripped
        ? `<line x1="31" y1="-12" x2="40" y2="14" stroke="${ncCol}" stroke-width="1.8"/>`
        : `<line x1="40" y1="-14" x2="46" y2="14" stroke="${ncCol}" stroke-width="1.8"/>`;
      const noContact = tripped
        ? `<line x1="60" y1="-14" x2="60" y2="14" stroke="${noCol}" stroke-width="2"/>`
        : `<line x1="51" y1="-12" x2="60" y2="14" stroke="${noCol}" stroke-width="1.8"/>`;

      return `
        ${powerPoles}
        <line x1="-40" y1="0" x2="40" y2="0" stroke="${tripped ? "#ef4444" : "#64748b"}" stroke-width="1.1" stroke-dasharray="3 2"/>
        <rect x="-50" y="-22" width="120" height="44" rx="2" fill="none" stroke="${tripped ? "#ef4444" : "#475569"}" stroke-width="1" stroke-dasharray="4 3"/>
        <!-- Aux 95-96 NF -->
        <line x1="40" y1="-40" x2="40" y2="-14" stroke="${ncCol}" stroke-width="1.6"/>
        <line x1="40" y1="14" x2="40" y2="40" stroke="${ncCol}" stroke-width="1.6"/>
        <line x1="40" y1="-14" x2="47" y2="-14" stroke="${ncCol}" stroke-width="1.6"/>
        ${ncContact}
        <!-- Aux 97-98 NA -->
        <line x1="60" y1="-40" x2="60" y2="-14" stroke="${noCol}" stroke-width="1.6"/>
        <line x1="60" y1="14" x2="60" y2="40" stroke="${noCol}" stroke-width="1.6"/>
        ${noContact}
        <g class="sym-keep-dark">
          <rect x="-12" y="-17" width="18" height="11" rx="2" fill="${tripped ? "#ef4444" : "#334155"}" stroke="#94a3b8" stroke-width="1"/>
          <text x="-3" y="-11" fill="#ffffff" font-size="6.5" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">${tripped ? "TRIP" : "TEST"}</text>
        </g>
      `;
    },
  });

  reg({
    id: "el_ol_nc",
    name: "Contato Térmico NF (95-96)",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "FT",
    width: 40,
    height: 80,
    ports: [
      { id: "95", label: "95", x: 0, y: -40, domain: "electric" },
      { id: "96", label: "96", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Contato Auxiliar NF de Relé Térmico (mesmo TAG do FT)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const open = !!st.tripped;
      const col = open ? "#ef4444" : st.energized ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-14" x2="7" y2="-14" stroke="${col}" stroke-width="1.8"/>
        ${
          open
            ? `<line x1="-10" y1="-12" x2="0" y2="14" stroke="${col}" stroke-width="2"/>`
            : `<line x1="0" y1="-14" x2="6" y2="14" stroke="${col}" stroke-width="2"/>`
        }
        <polyline points="-14,-6 -18,-6 -18,6 -14,6" fill="none" stroke="${col}" stroke-width="1.3"/>
        <line x1="-14" y1="0" x2="-4" y2="0" stroke="${col}" stroke-width="1" stroke-dasharray="2 2"/>
      `;
    },
  });

  reg({
    id: "el_ol_no",
    name: "Contato Térmico NA (97-98)",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "FT",
    width: 40,
    height: 80,
    ports: [
      { id: "97", label: "97", x: 0, y: -40, domain: "electric" },
      { id: "98", label: "98", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Contato Auxiliar NA de Relé Térmico (mesmo TAG do FT)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = !!st.tripped;
      const col = closed ? "#f59e0b" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        ${
          closed
            ? `<line x1="0" y1="-14" x2="0" y2="14" stroke="${col}" stroke-width="2"/>`
            : `<line x1="-10" y1="-12" x2="0" y2="14" stroke="${col}" stroke-width="2"/>`
        }
        <polyline points="-14,-6 -18,-6 -18,6 -14,6" fill="none" stroke="${col}" stroke-width="1.3"/>
        <line x1="-14" y1="0" x2="-4" y2="0" stroke="${col}" stroke-width="1" stroke-dasharray="2 2"/>
      `;
    },
  });

  // ==================== BOTOEIRAS E SENSORES ====================

  reg({
    id: "el_btn_no",
    name: "Botoeira NA",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "S",
    width: 50,
    height: 80,
    ports: [
      { id: "3", label: "3", x: 0, y: -40, domain: "electric" },
      { id: "4", label: "4", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { latched: false, description: "Botão Pulsador NA (Shift+Clique p/ travar)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const active = !!(st.pressed !== undefined ? st.pressed : comp.props?.latched);
      const col = active ? "#22c55e" : "#e2e8f0";
      const shift = active ? 0 : -11;
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="${shift}" y1="-14" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>
        <line x1="-18" y1="0" x2="${active ? -1 : -6}" y2="0" stroke="${col}" stroke-width="1.3" stroke-dasharray="3 2"/>
        <polyline points="-18,-8 -22,-8 -22,8 -18,8" fill="none" stroke="${col}" stroke-width="1.6"/>
      `;
    },
  });

  reg({
    id: "el_btn_nc",
    name: "Botoeira NF",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "S",
    width: 50,
    height: 80,
    ports: [
      { id: "1", label: "1", x: 0, y: -40, domain: "electric" },
      { id: "2", label: "2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { latched: false, description: "Botão Pulsador NF (Shift+Clique p/ travar)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const active = !!(st.pressed !== undefined ? st.pressed : comp.props?.latched);
      const col = active ? "#ef4444" : st.energized ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-14" x2="8" y2="-14" stroke="${col}" stroke-width="1.8"/>
        ${
          active
            ? `<line x1="-10" y1="-12" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>`
            : `<line x1="0" y1="-14" x2="7" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
        <line x1="-18" y1="0" x2="${active ? -5 : 3}" y2="0" stroke="${col}" stroke-width="1.3" stroke-dasharray="3 2"/>
        <polyline points="-18,-8 -22,-8 -22,8 -18,8" fill="none" stroke="${col}" stroke-width="1.6"/>
      `;
    },
  });

  reg({
    id: "el_btn_double",
    name: "Botoeira Dupla NA+NF",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "S",
    width: 80,
    height: 80,
    ports: [
      { id: "1", label: "1", x: -20, y: -40, domain: "electric" },
      { id: "2", label: "2", x: -20, y: 40, domain: "electric" },
      { id: "3", label: "3", x: 20, y: -40, domain: "electric" },
      { id: "4", label: "4", x: 20, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Botoeira Conjugada NF + NA" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const active = !!st.pressed;
      const col = active ? "#22c55e" : "#e2e8f0";
      return `
        <!-- Bloco NF (1-2) -->
        <line x1="-20" y1="-40" x2="-20" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="-20" y1="14" x2="-20" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="-20" y1="-14" x2="-13" y2="-14" stroke="${col}" stroke-width="1.8"/>
        ${
          active
            ? `<line x1="-29" y1="-12" x2="-20" y2="14" stroke="${col}" stroke-width="2"/>`
            : `<line x1="-20" y1="-14" x2="-14" y2="14" stroke="${col}" stroke-width="2"/>`
        }
        <!-- Bloco NA (3-4) -->
        <line x1="20" y1="-40" x2="20" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="20" y1="14" x2="20" y2="40" stroke="${col}" stroke-width="1.8"/>
        ${
          active
            ? `<line x1="20" y1="-14" x2="20" y2="14" stroke="${col}" stroke-width="2"/>`
            : `<line x1="10" y1="-12" x2="20" y2="14" stroke="${col}" stroke-width="2"/>`
        }
        <line x1="-34" y1="0" x2="15" y2="0" stroke="${col}" stroke-width="1.2" stroke-dasharray="3 2"/>
        <polyline points="-34,-8 -38,-8 -38,8 -34,8" fill="none" stroke="${col}" stroke-width="1.6"/>
      `;
    },
  });

  reg({
    id: "el_btn_emerg",
    name: "Emergência Cogumelo NF",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "S0",
    width: 60,
    height: 80,
    ports: [
      { id: "1", label: "1", x: 0, y: -40, domain: "electric" },
      { id: "2", label: "2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { latched: false, description: "Botão de Emergência Cogumelo c/ Trava" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const pressed = !!(st.pressed !== undefined ? st.pressed : comp.props?.latched);
      const col = pressed ? "#ef4444" : st.energized ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-14" x2="8" y2="-14" stroke="${col}" stroke-width="1.8"/>
        ${
          pressed
            ? `<line x1="-10" y1="-12" x2="0" y2="14" stroke="#ef4444" stroke-width="2.1"/>`
            : `<line x1="0" y1="-14" x2="7" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
        <line x1="-18" y1="0" x2="${pressed ? -5 : 3}" y2="0" stroke="${col}" stroke-width="1.3" stroke-dasharray="3 2"/>
        <path d="M-18,-9 A9,9 0 0,0 -18,9 Z" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2"/>
        <polyline points="-10,-4 -7,0 -10,4" fill="none" stroke="${col}" stroke-width="1.2"/>
      `;
    },
  });

  reg({
    id: "el_sel_switch",
    name: "Chave Seletora 2 Pos.",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "S",
    width: 50,
    height: 80,
    ports: [
      { id: "3", label: "3", x: 0, y: -40, domain: "electric" },
      { id: "4", label: "4", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { latched: false, description: "Chave Seletora Mantida 0-1" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = !!(st.pressed !== undefined ? st.pressed : comp.props?.latched);
      const col = closed ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        ${
          closed
            ? `<line x1="0" y1="-14" x2="0" y2="14" stroke="${col}" stroke-width="2.2"/>`
            : `<line x1="-11" y1="-14" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
        <line x1="-18" y1="0" x2="${closed ? 0 : -6}" y2="0" stroke="${col}" stroke-width="1.3" stroke-dasharray="3 2"/>
        <polyline points="-22,-6 -18,0 -22,6" fill="none" stroke="${col}" stroke-width="1.5"/>
        <line x1="-16" y1="-7" x2="-20" y2="7" stroke="${col}" stroke-width="1.5"/>
      `;
    },
  });

  reg({
    id: "el_limit_no",
    name: "Fim de Curso NA",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "1S1",
    width: 60,
    height: 80,
    ports: [
      { id: "13", label: "13", x: 0, y: -40, domain: "electric" },
      { id: "14", label: "14", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Chave Fim de Curso Rolete NA (vincule à régua ex: 1S1)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = !!st.active;
      const col = closed ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        ${
          closed
            ? `<line x1="0" y1="-14" x2="0" y2="14" stroke="${col}" stroke-width="2.2"/>`
            : `<line x1="-11" y1="-13" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
        <line x1="-17" y1="0" x2="${closed ? 0 : -6}" y2="0" stroke="${col}" stroke-width="1.2" stroke-dasharray="3 2"/>
        <circle cx="-21" cy="0" r="4.5" fill="none" stroke="${col}" stroke-width="1.5"/>
      `;
    },
  });

  reg({
    id: "el_limit_nc",
    name: "Fim de Curso NF",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "1S2",
    width: 60,
    height: 80,
    ports: [
      { id: "21", label: "21", x: 0, y: -40, domain: "electric" },
      { id: "22", label: "22", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Chave Fim de Curso Rolete NF (vincule à régua)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const open = !!st.active;
      const col = open ? "#f59e0b" : st.energized ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-14" x2="8" y2="-14" stroke="${col}" stroke-width="1.8"/>
        ${
          open
            ? `<line x1="-10" y1="-12" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>`
            : `<line x1="0" y1="-14" x2="7" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
        <line x1="-17" y1="0" x2="${open ? -5 : 3}" y2="0" stroke="${col}" stroke-width="1.2" stroke-dasharray="3 2"/>
        <circle cx="-21" cy="0" r="4.5" fill="none" stroke="${col}" stroke-width="1.5"/>
      `;
    },
  });

  reg({
    id: "el_sensor_3w",
    name: "Sensor Magnético/Indutivo 3 Fios",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "1S1",
    width: 60,
    height: 80,
    ports: [
      { id: "P24", label: "+24V", x: 0, y: -40, domain: "electric" },
      { id: "OUT", label: "OUT", x: -20, y: 40, domain: "electric" },
      { id: "0V", label: "0V", x: 20, y: 40, domain: "electric" },
    ],
    defaultProps: { sensorType: "magnetic", description: "Sensor PNP 3 fios (acoplável à régua pelo TAG)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const detected = !!st.active;
      const powered = !!st.powered;
      const col = detected && powered ? "#22c55e" : powered ? "#38bdf8" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-18" stroke="#ef4444" stroke-width="1.6"/>
        <line x1="-20" y1="18" x2="-20" y2="40" stroke="${detected && powered ? "#22c55e" : "#e2e8f0"}" stroke-width="1.6"/>
        <line x1="20" y1="18" x2="20" y2="40" stroke="#3b82f6" stroke-width="1.6"/>
        <polygon points="0,-18 24,0 0,18 -24,0" fill="#18202a" stroke="${col}" stroke-width="1.8"/>
        <line x1="-12" y1="-6" x2="-12" y2="6" stroke="${col}" stroke-width="1.3"/>
        <line x1="12" y1="-6" x2="12" y2="6" stroke="${col}" stroke-width="1.3"/>
        <circle cx="0" cy="0" r="4" fill="${detected && powered ? "#22c55e" : "#334155"}"/>
      `;
    },
  });

  // ==================== BOBINAS E CONTATOS ====================

  reg({
    id: "el_coil_k",
    name: "Bobina Contator/Relé",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "K",
    width: 60,
    height: 80,
    ports: [
      { id: "A1", label: "A1", x: 0, y: -40, domain: "electric" },
      { id: "A2", label: "A2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Bobina de Contator / Relé Auxiliar" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const on = !!st.energized;
      const col = on ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <rect x="-18" y="-14" width="36" height="28" fill="${on ? "rgba(34,197,94,0.22)" : "#18202a"}" stroke="${col}" stroke-width="2"/>
      `;
    },
  });

  reg({
    id: "el_coil_ton",
    name: "Temporizador TON",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "KT",
    width: 60,
    height: 80,
    ports: [
      { id: "A1", label: "A1", x: 0, y: -40, domain: "electric" },
      { id: "A2", label: "A2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { presetMs: 3000, description: "Relé Temporizador Retardo na Energização (TON)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const on = !!st.energized;
      const done = !!st.done;
      const col = done ? "#22c55e" : on ? "#f59e0b" : "#e2e8f0";
      const preset = Number(comp.props?.presetMs || 3000);
      const elapsed = Number(st.elapsedMs || 0);
      const pct = Math.min(1, Math.max(0, elapsed / Math.max(1, preset)));
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <rect x="-20" y="-14" width="40" height="28" fill="${done ? "rgba(34,197,94,0.2)" : "#18202a"}" stroke="${col}" stroke-width="2"/>
        <rect x="-20" y="-14" width="12" height="28" fill="none" stroke="${col}" stroke-width="1.5"/>
        <line x1="-20" y1="-14" x2="-8" y2="14" stroke="${col}" stroke-width="1.4"/>
        <line x1="-8" y1="-14" x2="-20" y2="14" stroke="${col}" stroke-width="1.4"/>
        <text x="6" y="0" fill="${col}" font-size="8" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">TON</text>
        ${
          on
            ? `<rect x="-20" y="16" width="${40 * pct}" height="3" fill="${done ? "#22c55e" : "#f59e0b"}"/>`
            : ""
        }
      `;
    },
  });

  reg({
    id: "el_coil_tof",
    name: "Temporizador TOF",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "KT",
    width: 60,
    height: 80,
    ports: [
      { id: "A1", label: "A1", x: 0, y: -40, domain: "electric" },
      { id: "A2", label: "A2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { presetMs: 3000, description: "Relé Temporizador Retardo na Desenergização (TOF)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const on = !!st.energized;
      const done = !!st.done;
      const col = done ? "#22c55e" : on ? "#38bdf8" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <rect x="-20" y="-14" width="40" height="28" fill="${done ? "rgba(34,197,94,0.2)" : "#18202a"}" stroke="${col}" stroke-width="2"/>
        <rect x="-20" y="-14" width="12" height="28" fill="${col}" fill-opacity="0.35" stroke="${col}" stroke-width="1.5"/>
        <text x="6" y="0" fill="${col}" font-size="8" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">TOF</text>
      `;
    },
  });

  reg({
    id: "el_coil_y",
    name: "Bobina Solenoide",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "Y",
    width: 60,
    height: 80,
    ports: [
      { id: "A1", label: "A1", x: 0, y: -40, domain: "electric" },
      { id: "A2", label: "A2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Solenoide de Eletroválvula (vincular pelo TAG Y)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const on = !!st.energized;
      const col = on ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <rect x="-18" y="-14" width="36" height="28" fill="${on ? "rgba(34,197,94,0.22)" : "#18202a"}" stroke="${col}" stroke-width="2"/>
        <line x1="-18" y1="14" x2="18" y2="-14" stroke="${col}" stroke-width="1.6"/>
      `;
    },
  });

  reg({
    id: "el_contact_no",
    name: "Contato Auxiliar NA",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "K",
    width: 40,
    height: 80,
    ports: [
      { id: "13", label: "13", x: 0, y: -40, domain: "electric" },
      { id: "14", label: "14", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Contato Auxiliar NA (vincule TAG à bobina K)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = !!st.closed;
      const col = closed ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        ${
          closed
            ? `<line x1="0" y1="-14" x2="0" y2="14" stroke="${col}" stroke-width="2.2"/>`
            : `<line x1="-11" y1="-12" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
      `;
    },
  });

  reg({
    id: "el_contact_nc",
    name: "Contato Auxiliar NF",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "K",
    width: 40,
    height: 80,
    ports: [
      { id: "21", label: "21", x: 0, y: -40, domain: "electric" },
      { id: "22", label: "22", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Contato Auxiliar NF (vincule TAG à bobina K)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const open = !!st.open;
      const col = open ? "#f59e0b" : st.energized ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-14" x2="8" y2="-14" stroke="${col}" stroke-width="1.8"/>
        ${
          open
            ? `<line x1="-10" y1="-12" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>`
            : `<line x1="0" y1="-14" x2="7" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
      `;
    },
  });

  reg({
    id: "el_contact_ton_no",
    name: "Contato Temporizado NA",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "KT",
    width: 50,
    height: 80,
    ports: [
      { id: "17", label: "17", x: 0, y: -40, domain: "electric" },
      { id: "18", label: "18", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Contato Temporizado NA (vincule TAG à bobina KT)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = !!st.closed;
      const col = closed ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        ${
          closed
            ? `<line x1="0" y1="-14" x2="0" y2="14" stroke="${col}" stroke-width="2.2"/>`
            : `<line x1="-11" y1="-12" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
        <line x1="-14" y1="0" x2="${closed ? 0 : -6}" y2="0" stroke="${col}" stroke-width="1.1" stroke-dasharray="2 2"/>
        <path d="M-19,-7 A6,7 0 0,0 -19,7" fill="none" stroke="${col}" stroke-width="1.4"/>
      `;
    },
  });

  reg({
    id: "el_contact_ton_nc",
    name: "Contato Temporizado NF",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "KT",
    width: 50,
    height: 80,
    ports: [
      { id: "15", label: "15", x: 0, y: -40, domain: "electric" },
      { id: "16", label: "16", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Contato Temporizado NF (vincule TAG à bobina KT)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const open = !!st.open;
      const col = open ? "#f59e0b" : st.energized ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-14" x2="8" y2="-14" stroke="${col}" stroke-width="1.8"/>
        ${
          open
            ? `<line x1="-10" y1="-12" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>`
            : `<line x1="0" y1="-14" x2="7" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
        <line x1="-14" y1="0" x2="${open ? -5 : 3}" y2="0" stroke="${col}" stroke-width="1.1" stroke-dasharray="2 2"/>
        <path d="M-19,-7 A6,7 0 0,0 -19,7" fill="none" stroke="${col}" stroke-width="1.4"/>
      `;
    },
  });

  reg({
    id: "el_contact_3p",
    name: "Contato de Potência 3P",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "K",
    width: 80,
    height: 80,
    ports: [
      { id: "1", label: "1", x: -20, y: -40, domain: "electric" },
      { id: "2", label: "2", x: -20, y: 40, domain: "electric" },
      { id: "3", label: "3", x: 0, y: -40, domain: "electric" },
      { id: "4", label: "4", x: 0, y: 40, domain: "electric" },
      { id: "5", label: "5", x: 20, y: -40, domain: "electric" },
      { id: "6", label: "6", x: 20, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Contatos Principais Tripolares de Potência (vincular pelo TAG K)" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = !!st.closed;
      const col = closed ? "#22c55e" : "#e2e8f0";
      const xs = [-20, 0, 20];
      const poles = xs
        .map((x) => {
          const blade = closed
            ? `<line x1="${x}" y1="-15" x2="${x}" y2="15" stroke="${col}" stroke-width="2.2"/>`
            : `<line x1="${x - 10}" y1="-12" x2="${x}" y2="15" stroke="${col}" stroke-width="2"/>`;
          return `
            <line x1="${x}" y1="-40" x2="${x}" y2="-15" stroke="${col}" stroke-width="1.8"/>
            <line x1="${x}" y1="15" x2="${x}" y2="40" stroke="${col}" stroke-width="1.8"/>
            ${blade}
          `;
        })
        .join("");
      const lx = closed ? -20 : -25;
      return `
        ${poles}
        <line x1="${lx}" y1="0" x2="${lx + 40}" y2="0" stroke="${col}" stroke-width="1.1" stroke-dasharray="3 2"/>
      `;
    },
  });

  // ==================== CARGAS ====================

  reg({
    id: "el_motor_3p",
    name: "Motor Trifásico 3~",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "M",
    width: 80,
    height: 80,
    ports: [
      { id: "U1", label: "U1", x: -20, y: -40, domain: "electric" },
      { id: "V1", label: "V1", x: 0, y: -40, domain: "electric" },
      { id: "W1", label: "W1", x: 20, y: -40, domain: "electric" },
      { id: "PE", label: "PE", x: 40, y: -40, domain: "electric" },
    ],
    defaultProps: { powerKw: "3.0 kW", nomRpm: 1750, description: "Motor Assíncrono Trifásico Gaiola de Esquilo" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const dir = st.dir || "STOP"; // CW | CCW | FAULT | STOP
      const angle = Number(st.angle || 0);
      const freqHz = Number(st.freqHz || 0);
      const rpm = Math.round(Number(st.rpm || 0));
      const running = dir === "CW" || dir === "CCW";
      const col = dir === "FAULT" ? "#ef4444" : running ? "#22c55e" : "#e2e8f0";
      const dirArc =
        dir === "CW"
          ? `<path d="M-29,-2 A30,30 0 0,1 27,-12" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/><polyline points="23,-17 28,-11 21,-9" fill="none" stroke="#38bdf8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
          : dir === "CCW"
          ? `<path d="M29,-2 A30,30 0 0,0 -27,-12" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round"/><polyline points="-23,-17 -28,-11 -21,-9" fill="none" stroke="#f59e0b" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
          : "";
      return `
        <line x1="-20" y1="-40" x2="-20" y2="-18" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-40" x2="0" y2="-18" stroke="${col}" stroke-width="1.8"/>
        <line x1="20" y1="-40" x2="20" y2="-18" stroke="${col}" stroke-width="1.8"/>
        <polyline points="40,-40 40,8 22,8" fill="none" stroke="#22c55e" stroke-width="1.4" stroke-dasharray="3 2"/>
        ${dirArc}
        <circle cx="0" cy="8" r="24" fill="${running ? "rgba(34,197,94,0.14)" : "#18202a"}" stroke="${col}" stroke-width="2.2"/>
        <g transform="translate(0,8) rotate(${angle})">
          <line x1="-18" y1="0" x2="18" y2="0" stroke="${col}" stroke-width="1.4" stroke-opacity="0.55"/>
          <line x1="0" y1="-18" x2="0" y2="18" stroke="${col}" stroke-width="1.4" stroke-opacity="0.55"/>
          <circle cx="0" cy="-14" r="2.2" fill="${running ? "#38bdf8" : col}" fill-opacity="${running ? "0.95" : "0.45"}"/>
        </g>
        <text x="0" y="4" fill="${col}" font-size="13" font-weight="700" text-anchor="middle" dominant-baseline="central">M</text>
        <text x="0" y="18" fill="${col}" font-size="8.5" font-weight="700" text-anchor="middle" font-family="monospace">3~</text>
        ${
          running
            ? `<text x="0" y="42" fill="${dir === "CW" ? "#22c55e" : "#f59e0b"}" font-size="8.5" font-weight="700" text-anchor="middle" font-family="monospace">${dir === "CW" ? "↻ HOR" : "↺ ANTI"} • ${freqHz.toFixed(1)}Hz</text>
               <text x="0" y="53" fill="#38bdf8" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${rpm} RPM</text>`
            : dir === "FAULT"
            ? `<text x="0" y="42" fill="#ef4444" font-size="8.5" font-weight="700" text-anchor="middle" font-family="monospace">FALTA FASE</text>`
            : ""
        }
      `;
    },
  });

  reg({
    id: "el_motor_6p",
    name: "Motor 6 Pontas (Y/Δ)",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "M",
    width: 80,
    height: 80,
    ports: [
      { id: "U1", label: "U1", x: -20, y: -40, domain: "electric" },
      { id: "V1", label: "V1", x: 0, y: -40, domain: "electric" },
      { id: "W1", label: "W1", x: 20, y: -40, domain: "electric" },
      { id: "W2", label: "W2", x: -20, y: 40, domain: "electric" },
      { id: "U2", label: "U2", x: 0, y: 40, domain: "electric" },
      { id: "V2", label: "V2", x: 20, y: 40, domain: "electric" },
    ],
    defaultProps: { powerKw: "7.5 kW", nomRpm: 1750, description: "Motor Trifásico 6 Pontas para Partida Y-Δ" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const mode = st.mode || "STOP"; // STAR | DELTA | FAULT | STOP
      const angle = Number(st.angle || 0);
      const freqHz = Number(st.freqHz || (mode !== "STOP" && mode !== "FAULT" ? 60 : 0));
      const rpm = Math.round(Number(st.rpm || (mode === "DELTA" ? 1750 : mode === "STAR" ? 1150 : 0)));
      const running = mode !== "STOP" && mode !== "FAULT";
      const col = mode === "FAULT" ? "#ef4444" : running ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="-20" y1="-40" x2="-20" y2="-20" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="-40" x2="0" y2="-20" stroke="${col}" stroke-width="1.8"/>
        <line x1="20" y1="-40" x2="20" y2="-20" stroke="${col}" stroke-width="1.8"/>
        <line x1="-20" y1="20" x2="-20" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="20" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <line x1="20" y1="20" x2="20" y2="40" stroke="${col}" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="22" fill="${running ? "rgba(34,197,94,0.14)" : "#18202a"}" stroke="${col}" stroke-width="2.2"/>
        <g transform="rotate(${angle})">
          <line x1="-15" y1="0" x2="15" y2="0" stroke="${col}" stroke-width="1.3" stroke-opacity="0.5"/>
          <line x1="0" y1="-15" x2="0" y2="15" stroke="${col}" stroke-width="1.3" stroke-opacity="0.5"/>
          <circle cx="0" cy="-12" r="2" fill="${running ? "#38bdf8" : col}" fill-opacity="${running ? "0.95" : "0.45"}"/>
        </g>
        <text x="0" y="-3" fill="${col}" font-size="12" font-weight="700" text-anchor="middle" dominant-baseline="central">M</text>
        <text x="0" y="10" fill="${col}" font-size="8" font-weight="700" text-anchor="middle" font-family="monospace">${mode === "STAR" ? "3~ Y" : mode === "DELTA" ? "3~ Δ" : "3~ Y/Δ"}</text>
        ${
          running
            ? `<text x="34" y="18" fill="#38bdf8" font-size="8" font-weight="700" font-family="monospace">${freqHz.toFixed(0)}Hz ${rpm}RPM</text>`
            : ""
        }
      `;
    },
  });

  reg({
    id: "el_vfd_weg",
    name: "Inversor WEG CFW08 / CFW300",
    category: "Elétrica Potência",
    domain: "electric",
    standard: "IEC 60617 / WEG",
    tagPrefix: "U",
    width: 200,
    height: 200,
    getPorts(comp) {
      const is08 = comp?.props?.model === "CFW08";
      return [
        { id: "L1", label: is08 ? "R/L1" : "L1", x: -40, y: -100, domain: "electric", hideLabel: true },
        { id: "L2", label: is08 ? "S/L2" : "L2", x: -20, y: -100, domain: "electric", hideLabel: true },
        { id: "L3", label: is08 ? "T/L3" : "L3", x: 0, y: -100, domain: "electric", hideLabel: true },
        { id: "PE", label: "PE", x: 20, y: -100, domain: "electric", hideLabel: true },
        { id: "U", label: "U", x: -40, y: 100, domain: "electric", hideLabel: true },
        { id: "V", label: "V", x: -20, y: 100, domain: "electric", hideLabel: true },
        { id: "W", label: "W", x: 0, y: 100, domain: "electric", hideLabel: true },
        { id: "DI1", label: "1:DI1", x: -100, y: -60, domain: "electric", hideLabel: true },
        { id: "DI2", label: "2:DI2", x: -100, y: -40, domain: "electric", hideLabel: true },
        { id: "DI3", label: "3:DI3", x: -100, y: -20, domain: "electric", hideLabel: true },
        { id: "DI4", label: "4:DI4", x: -100, y: 0, domain: "electric", hideLabel: true },
        { id: "GND", label: "5:GND", x: -100, y: 20, domain: "electric", hideLabel: true },
        { id: "AI1_I", label: is08 ? "6:AI1-mA" : "6:AI1(I)", x: 100, y: -80, domain: "electric", hideLabel: true },
        { id: "GND_A", label: "7:GND", x: 100, y: -60, domain: "electric", hideLabel: true },
        { id: "AI1", label: is08 ? "8:AI1-V" : "8:AI1(V)", x: 100, y: -40, domain: "electric", hideLabel: true },
        { id: "P10V", label: "9:+10V", x: 100, y: -20, domain: "electric", hideLabel: true },
        { id: "DO1_NF", label: is08 ? "10:RL-NF" : "10:DO1-NF", x: 100, y: 20, domain: "electric", hideLabel: true },
        { id: "DO1_C", label: is08 ? "11:RL-C" : "11:DO1-C", x: 100, y: 40, domain: "electric", hideLabel: true },
        { id: "DO1_NA", label: is08 ? "12:RL-NA" : "12:DO1-NA", x: 100, y: 60, domain: "electric", hideLabel: true },
      ];
    },
    defaultProps: {
      model: "CFW300",
      refSource: "AI1",
      direction: "CW",
      hmiRun: false,
      hmiFreqHz: 45.0,
      p100AccelSec: 3.0,
      p101DecelSec: 3.0,
      p102Accel2Sec: 6.0,
      p103Decel2Sec: 6.0,
      p133MinHz: 3.0,
      p134MaxHz: 60.0,
      jogHz: 5.0,
      p121Hz: 15.0,
      p122Hz: 30.0,
      p123Hz: 45.0,
      p124Hz: 60.0,
      di1Func: "RUN_STOP",
      di2Func: "REV",
      di3Func: "JOG",
      di4Func: "RESET",
      ai1Mode: "0-10V",
      ai1Gain: 1.0,
      ai1Offset: 0.0,
      aoMode: "FREQ",
      doMode: "RUN",
      nomRpm: 1750,
      nomCurrentA: 6.2,
      description: "Inversor de Frequência WEG CFW300 / CFW08",
    },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const props = comp.props || {};
      const model = props.model === "CFW08" ? "CFW08" : "CFW300";
      const powered = !!st.powered;
      const fault = !!st.fault;
      const outFreq = Number(st.outFreqHz || 0);
      const outDir = st.outDir || "STOP";
      const rpm = Math.round(Number(st.rpm || 0));
      const vfdStatus = st.vfdStatus || (powered ? "PRONTO" : "OFF");
      const running = outFreq > 0.05;
      const doOn = !!st.doActive;
      const col = fault ? "#ef4444" : running ? "#22c55e" : powered ? "#38bdf8" : "#cbd5e1";
      const diSt = st.diStates || {};
      const inLabels = model === "CFW08" ? ["R/L1", "S/L2", "T/L3", "PE"] : ["L1", "L2", "L3", "PE"];
      const inCols = [powered ? "#ef4444" : "#94a3b8", powered ? "#f59e0b" : "#94a3b8", powered ? "#a855f7" : "#94a3b8", "#22c55e"];

      const leftRows = [
        { k: "DI1", txt: "1 DI1", y: -60 },
        { k: "DI2", txt: "2 DI2", y: -40 },
        { k: "DI3", txt: "3 DI3", y: -20 },
        { k: "DI4", txt: "4 DI4", y: 0 },
      ];

      const diSvg = leftRows
        .map((r) => {
          const on = !!diSt[r.k];
          return `
            <line x1="-100" y1="${r.y}" x2="-88" y2="${r.y}" stroke="${on ? "#22c55e" : "#94a3b8"}" stroke-width="1.5"/>
            <circle cx="-83" cy="${r.y}" r="2.4" fill="${on ? "#22c55e" : "#1e293b"}" stroke="${on ? "#86efac" : "#475569"}" stroke-width="0.9"/>
            <text x="-78" y="${r.y + 3}" fill="${on ? "#86efac" : "#94a3b8"}" font-size="6.8" font-weight="700" font-family="monospace">${r.txt}</text>
          `;
        })
        .join("");

      const statusShort =
        vfdStatus === "ACELERANDO"
          ? "ACC"
          : vfdStatus === "DESACELERANDO"
          ? "DEC"
          : vfdStatus === "EXECUTANDO"
          ? "RUN"
          : vfdStatus === "JOG"
          ? "JOG"
          : vfdStatus === "FALHA"
          ? "ERR"
          : powered
          ? "RDY"
          : "OFF";

      const isCurrMode = props.ai1Mode === "4-20mA" || props.ai1Mode === "0-20mA";

      return `
        <!-- Gabinete WEG (fundo) -->
        <rect class="vfd-chassis" x="-88" y="-88" width="176" height="176" rx="5" fill="#131922" stroke="${col}" stroke-width="2" fill-opacity="0.35"/>

        <!-- Terminais de Potência Topo (L1/L2/L3/PE) -->
        ${[-40, -20, 0, 20]
          .map(
            (tx, i) => `
            <line x1="${tx}" y1="-100" x2="${tx}" y2="-88" stroke="${inCols[i]}" stroke-width="1.8" ${i === 3 ? 'stroke-dasharray="3 2"' : ""}/>
            <text x="${tx}" y="-78" fill="${inCols[i]}" font-size="6.8" font-weight="700" text-anchor="middle" font-family="monospace">${inLabels[i]}</text>
          `
          )
          .join("")}

        <!-- Terminais do Motor Base (U/V/W) -->
        ${[
          { x: -40, lbl: "U" },
          { x: -20, lbl: "V" },
          { x: 0, lbl: "W" },
        ]
          .map(
            (m) => `
            <line x1="${m.x}" y1="88" x2="${m.x}" y2="100" stroke="${running ? "#22c55e" : "#94a3b8"}" stroke-width="1.8"/>
            <text x="${m.x}" y="82" fill="${running ? "#86efac" : "#94a3b8"}" font-size="7.5" font-weight="700" text-anchor="middle" font-family="monospace">${m.lbl}</text>
          `
          )
          .join("")}

        <!-- Terminais Controle Esquerda (1..5) -->
        ${diSvg}
        <line x1="-100" y1="20" x2="-88" y2="20" stroke="#3b82f6" stroke-width="1.5"/>
        <text x="-78" y="23" fill="#60a5fa" font-size="6.8" font-weight="700" font-family="monospace">5 GND</text>

        <!-- Terminais Analógica Direita (6..9) -->
        <line x1="88" y1="-80" x2="100" y2="-80" stroke="${isCurrMode && powered ? "#38bdf8" : "#94a3b8"}" stroke-width="1.5"/>
        <text x="84" y="-77" fill="${isCurrMode ? "#38bdf8" : "#64748b"}" font-size="6.8" font-weight="700" text-anchor="end" font-family="monospace">6 AI1(I)</text>
        <line x1="88" y1="-60" x2="100" y2="-60" stroke="#3b82f6" stroke-width="1.5"/>
        <text x="84" y="-57" fill="#60a5fa" font-size="6.8" font-weight="700" text-anchor="end" font-family="monospace">7 GND</text>
        <line x1="88" y1="-40" x2="100" y2="-40" stroke="${!isCurrMode && powered ? "#38bdf8" : "#94a3b8"}" stroke-width="1.5"/>
        <text x="84" y="-37" fill="${!isCurrMode ? "#38bdf8" : "#64748b"}" font-size="6.8" font-weight="700" text-anchor="end" font-family="monospace">8 AI1(V)</text>
        <line x1="88" y1="-20" x2="100" y2="-20" stroke="${powered ? "#f59e0b" : "#94a3b8"}" stroke-width="1.5"/>
        <text x="84" y="-17" fill="#fbbf24" font-size="6.8" font-weight="700" text-anchor="end" font-family="monospace">9 +10V</text>

        <!-- Terminais Relé DO1 Direita (10..12) -->
        <line x1="88" y1="20" x2="100" y2="20" stroke="${!doOn && powered ? "#f59e0b" : "#94a3b8"}" stroke-width="1.5"/>
        <text x="84" y="23" fill="${!doOn ? "#fbbf24" : "#64748b"}" font-size="6.8" font-weight="700" text-anchor="end" font-family="monospace">10 DO-NF</text>
        <line x1="88" y1="40" x2="100" y2="40" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="84" y="43" fill="#e2e8f0" font-size="6.8" font-weight="700" text-anchor="end" font-family="monospace">11 DO-C</text>
        <line x1="88" y1="60" x2="100" y2="60" stroke="${doOn ? "#22c55e" : "#94a3b8"}" stroke-width="1.5"/>
        <text x="84" y="63" fill="${doOn ? "#86efac" : "#64748b"}" font-size="6.8" font-weight="700" text-anchor="end" font-family="monospace">12 DO-NA</text>

        <g class="sym-keep-dark vfd-brand-hdr">
          <rect x="-46" y="-70" width="92" height="16" rx="3" fill="#0c2d48"/>
          <text x="-40" y="-59" fill="#38bdf8" font-size="9" font-weight="800" font-family="sans-serif">WEG</text>
          <text x="40" y="-59" fill="#f8fafc" font-size="9" font-weight="700" text-anchor="end" font-family="monospace">${model}</text>
        </g>

        <!-- Display IHM 7-Segmentos -->
        <g class="sym-keep-dark vfd-lcd-box">
          <rect x="-44" y="-50" width="88" height="36" rx="3" fill="#070b10" stroke="#334155" stroke-width="1.2"/>
          <text x="0" y="-34" fill="${fault ? "#ef4444" : running ? "#22c55e" : powered ? "#38bdf8" : "#94a3b8"}" font-size="13.5" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="monospace">${outFreq.toFixed(1)} Hz</text>
          <text x="0" y="-20" fill="#cbd5e1" font-size="7.5" font-weight="600" text-anchor="middle" font-family="monospace">${outDir === "CW" ? "↻ HOR" : outDir === "CCW" ? "↺ ANTI" : "■ PARADO"} • ${rpm} RPM</text>
        </g>

        <!-- Status & Leitura AI1 -->
        <rect x="-44" y="-8" width="88" height="22" rx="3" fill="#18202a" stroke="#293545" stroke-width="1"/>
        <text x="-38" y="6" fill="${col}" font-size="8.5" font-weight="700" font-family="monospace">${statusShort}</text>
        <text x="38" y="6" fill="#cbd5e1" font-size="7.8" text-anchor="end" font-family="monospace">AI1:${Math.round(Number(st.ai1RawPct || 0))}%</text>

        <!-- Indicador Interno Relé DO1 (C <-> NF / NA) -->
        <rect x="-44" y="20" width="88" height="40" rx="3" fill="#111822" stroke="#293545" stroke-width="1"/>
        <text x="-38" y="33" fill="#94a3b8" font-size="7.2" font-weight="700" font-family="monospace">RL DO1: ${esc(props.doMode || "RUN")}</text>
        <circle cx="14" cy="40" r="2" fill="#e2e8f0"/>
        <circle cx="32" cy="31" r="2" fill="${!doOn ? "#f59e0b" : "#475569"}"/>
        <circle cx="32" cy="49" r="2" fill="${doOn ? "#22c55e" : "#475569"}"/>
        <line x1="14" y1="40" x2="32" y2="${doOn ? "49" : "31"}" stroke="${doOn ? "#22c55e" : "#f59e0b"}" stroke-width="1.8" stroke-linecap="round"/>
        <text x="-38" y="51" fill="${doOn ? "#86efac" : "#fbbf24"}" font-size="7.2" font-weight="700" font-family="monospace">${doOn ? "C↔NA (ON)" : "C↔NF (OFF)"}</text>

        <!-- Rodapé parâmetros rápidos -->
        <text x="48" y="79" fill="#64748b" font-size="7" text-anchor="middle" font-family="monospace">${esc(props.refSource || "AI1")} ${Number(props.p133MinHz ?? 3).toFixed(0)}-${Number(props.p134MaxHz ?? 60).toFixed(0)}Hz</text>
      `;
    },
  });

  reg({
    id: "el_potentiometer",
    name: "Potenciômetro (AI1 0-10V)",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "RP",
    width: 80,
    height: 80,
    ports: [
      { id: "P10V", label: "+10V", x: 0, y: -40, domain: "electric" },
      { id: "AI1", label: "AI1", x: 40, y: 0, domain: "electric" },
      { id: "GND", label: "GND", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: {
      valuePct: 50,
      resistance: "10 kΩ (>=5kΩ)",
      signalMode: "0-10V",
      description: "Potenciômetro Externo (>= 5 kΩ) de Referência AI1",
    },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const pct = Math.max(0, Math.min(100, Number(st.valuePct !== undefined ? st.valuePct : comp.props?.valuePct ?? 50)));
      const powered = !!st.powered;
      const col = powered ? "#38bdf8" : "#e2e8f0";
      const deg = -135 + (pct / 100) * 270;
      const rad = ((deg - 90) * Math.PI) / 180;
      const nx = Math.cos(rad) * 14;
      const ny = Math.sin(rad) * 14;
      const mode = comp.props?.signalMode || "0-10V";
      const valTxt =
        mode === "4-20mA"
          ? `${(4 + (pct / 100) * 16).toFixed(1)}mA`
          : mode === "0-20mA"
          ? `${((pct / 100) * 20).toFixed(1)}mA`
          : `${(pct / 10).toFixed(1)}V`;
      return `
        <line x1="0" y1="-40" x2="0" y2="-20" stroke="${powered ? "#f59e0b" : col}" stroke-width="1.8"/>
        <line x1="0" y1="20" x2="0" y2="40" stroke="${powered ? "#3b82f6" : col}" stroke-width="1.8"/>
        <line x1="20" y1="0" x2="40" y2="0" stroke="${powered ? "#22c55e" : col}" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="20" fill="#18202a" stroke="${col}" stroke-width="2"/>
        <path d="M-13,13 A18,18 0 1,1 13,13" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
        <line x1="0" y1="0" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#22c55e" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="0" cy="0" r="3.5" fill="${col}"/>
        <text x="-26" y="-4" fill="#f8fafc" font-size="8.5" font-weight="700" text-anchor="end" font-family="monospace">${Math.round(pct)}%</text>
        <text x="-26" y="7" fill="#38bdf8" font-size="7.5" font-weight="600" text-anchor="end" font-family="monospace">${valTxt}</text>
      `;
    },
  });

  reg({
    id: "el_lamp",
    name: "Lâmpada Piloto",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "H",
    width: 40,
    height: 80,
    ports: [
      { id: "X1", label: "X1", x: 0, y: -40, domain: "electric" },
      { id: "X2", label: "X2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { color: "#22c55e", description: "Sinalizador Luminoso LED 24V/220V" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const on = !!st.energized;
      const lampColor = esc(comp.props?.color || "#22c55e");
      const stroke = on ? lampColor : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${stroke}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${stroke}" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="14" fill="${on ? lampColor : "#18202a"}" fill-opacity="${on ? "0.38" : "1"}" stroke="${stroke}" stroke-width="2"/>
        <line x1="-10" y1="-10" x2="10" y2="10" stroke="${stroke}" stroke-width="1.8"/>
        <line x1="10" y1="-10" x2="-10" y2="10" stroke="${stroke}" stroke-width="1.8"/>
      `;
    },
  });

  reg({
    id: "el_buzzer",
    name: "Buzina / Sirene",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "H",
    width: 50,
    height: 80,
    ports: [
      { id: "X1", label: "X1", x: 0, y: -40, domain: "electric" },
      { id: "X2", label: "X2", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: { description: "Sinalizador Acústico Industrial" },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const on = !!st.energized;
      const col = on ? "#f59e0b" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        <path d="M-14,-12 L-14,12 L4,12 L16,18 L16,-18 L4,-12 Z" fill="${on ? "rgba(245,158,11,0.28)" : "#18202a"}" stroke="${col}" stroke-width="1.8" stroke-linejoin="round"/>
        ${
          on
            ? `<path d="M21,-7 A10,10 0 0,1 21,7" fill="none" stroke="#f59e0b" stroke-width="1.5"/>`
            : ""
        }
      `;
    },
  });
})();
