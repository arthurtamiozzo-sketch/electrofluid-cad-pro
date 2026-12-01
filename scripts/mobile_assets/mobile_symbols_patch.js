/* ============================================================================
   ElectroFluid CAD Pro Mobile — Símbolos Adicionais IEC 60617
   (Emergência Cogumelo NA, Contato C-NA-NF 11-12-14, Contato Temp. C-NA-NF 15-16-18)
   ============================================================================ */
(function () {
  "use strict";
  if (!window.SYMBOLS) return;

  function getCompState(comp, simState) {
    if (!simState || !simState.compStates) return {};
    return simState.compStates[comp.id] || {};
  }

  function reg(def) {
    window.SYMBOLS[def.id] = def;
  }

  // 1. Botão de Emergência Cogumelo NA (3-4)
  reg({
    id: "el_btn_emerg_no",
    name: "Emergência Cogumelo NA",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "S0",
    width: 60,
    height: 80,
    ports: [
      { id: "3", label: "3", x: 0, y: -40, domain: "electric" },
      { id: "4", label: "4", x: 0, y: 40, domain: "electric" },
    ],
    defaultProps: {
      latched: false,
      description: "Botão de Emergência Cogumelo NA c/ Trava (fecha 3-4 ao pressionar)",
    },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const pressed = !!(st.pressed !== undefined ? st.pressed : comp.props?.latched);
      const col = pressed ? "#22c55e" : "#e2e8f0";
      return `
        <line x1="0" y1="-40" x2="0" y2="-14" stroke="${col}" stroke-width="1.8"/>
        <line x1="0" y1="14" x2="0" y2="40" stroke="${col}" stroke-width="1.8"/>
        ${
          pressed
            ? `<line x1="0" y1="-14" x2="0" y2="14" stroke="#22c55e" stroke-width="2.2"/>`
            : `<line x1="-11" y1="-14" x2="0" y2="14" stroke="${col}" stroke-width="2.1"/>`
        }
        <line x1="-18" y1="0" x2="${pressed ? -1 : -6}" y2="0" stroke="${col}" stroke-width="1.3" stroke-dasharray="3 2"/>
        <path d="M-18,-9 A9,9 0 0,0 -18,9 Z" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2"/>
        <polyline points="-10,-4 -7,0 -10,4" fill="none" stroke="${col}" stroke-width="1.2"/>
      `;
    },
  });

  // 2. Contato Auxiliar Reversível C-NA-NF (11-12-14)
  reg({
    id: "el_contact_spdt",
    name: "Contato Auxiliar C-NA-NF (11-12-14)",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "K",
    width: 80,
    height: 80,
    ports: [
      { id: "11", label: "11", x: 0, y: -40, domain: "electric" },
      { id: "12", label: "12", x: -20, y: 40, domain: "electric" },
      { id: "14", label: "14", x: 20, y: 40, domain: "electric" },
    ],
    defaultProps: {
      description: "Contato Auxiliar Reversível SPDT 11(C)-12(NF)-14(NA) (vincule TAG à bobina K)",
    },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = !!st.closed;
      const energized = !!st.energized;
      const comCol = closed ? "#22c55e" : energized ? "#38bdf8" : "#e2e8f0";
      const ncCol = !closed && energized ? "#22c55e" : !closed ? "#e2e8f0" : "#64748b";
      const noCol = closed ? "#22c55e" : "#e2e8f0";
      return `
        <!-- Comum 11 -->
        <line x1="0" y1="-40" x2="0" y2="-16" stroke="${comCol}" stroke-width="1.8"/>
        <circle cx="0" cy="-16" r="2.2" fill="${comCol}"/>
        <!-- Ramo NF 12 -->
        <line x1="-20" y1="40" x2="-20" y2="16" stroke="${ncCol}" stroke-width="1.8"/>
        <line x1="-20" y1="16" x2="-10" y2="16" stroke="${ncCol}" stroke-width="1.8"/>
        <!-- Ramo NA 14 -->
        <line x1="20" y1="40" x2="20" y2="16" stroke="${noCol}" stroke-width="1.8"/>
        <line x1="20" y1="16" x2="12" y2="16" stroke="${noCol}" stroke-width="1.8"/>
        <!-- Lâmina Comutadora -->
        ${
          closed
            ? `<line x1="0" y1="-16" x2="15" y2="16" stroke="#22c55e" stroke-width="2.2"/>`
            : `<line x1="0" y1="-16" x2="-14" y2="16" stroke="${comCol}" stroke-width="2.2"/>`
        }
      `;
    },
  });

  // 3. Contato Temporizado Reversível C-NA-NF (15-16-18)
  reg({
    id: "el_contact_ton_spdt",
    name: "Contato Temporizado C-NA-NF (15-16-18)",
    category: "Elétrica Comando",
    domain: "electric",
    standard: "IEC 60617",
    tagPrefix: "KT",
    width: 80,
    height: 80,
    ports: [
      { id: "15", label: "15", x: 0, y: -40, domain: "electric" },
      { id: "16", label: "16", x: -20, y: 40, domain: "electric" },
      { id: "18", label: "18", x: 20, y: 40, domain: "electric" },
    ],
    defaultProps: {
      description: "Contato Temporizado Reversível SPDT 15(C)-16(NF)-18(NA) (vincule TAG à bobina KT)",
    },
    render(comp, simState) {
      const st = getCompState(comp, simState);
      const closed = !!st.closed;
      const energized = !!st.energized;
      const comCol = closed ? "#22c55e" : energized ? "#38bdf8" : "#e2e8f0";
      const ncCol = !closed && energized ? "#22c55e" : !closed ? "#e2e8f0" : "#64748b";
      const noCol = closed ? "#22c55e" : "#e2e8f0";
      return `
        <!-- Comum 15 -->
        <line x1="0" y1="-40" x2="0" y2="-16" stroke="${comCol}" stroke-width="1.8"/>
        <circle cx="0" cy="-16" r="2.2" fill="${comCol}"/>
        <!-- Ramo NF 16 -->
        <line x1="-20" y1="40" x2="-20" y2="16" stroke="${ncCol}" stroke-width="1.8"/>
        <line x1="-20" y1="16" x2="-10" y2="16" stroke="${ncCol}" stroke-width="1.8"/>
        <!-- Ramo NA 18 -->
        <line x1="20" y1="40" x2="20" y2="16" stroke="${noCol}" stroke-width="1.8"/>
        <line x1="20" y1="16" x2="12" y2="16" stroke="${noCol}" stroke-width="1.8"/>
        <!-- Lâmina Comutadora -->
        ${
          closed
            ? `<line x1="0" y1="-16" x2="15" y2="16" stroke="#22c55e" stroke-width="2.2"/>`
            : `<line x1="0" y1="-16" x2="-14" y2="16" stroke="${comCol}" stroke-width="2.2"/>`
        }
        <!-- Arco Temporizador IEC 60617 -->
        <line x1="-18" y1="-2" x2="${closed ? 5 : -7}" y2="-2" stroke="${comCol}" stroke-width="1.1" stroke-dasharray="2 2"/>
        <path d="M-24,-9 A6,7 0 0,0 -24,5" fill="none" stroke="${comCol}" stroke-width="1.5"/>
      `;
    },
  });
})();
