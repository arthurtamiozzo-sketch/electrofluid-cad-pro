/* ============================================================================
   ElectroFluid CAD Pro — Interface, Inspetor, Editor Ladder, BOM, Exportações & Exemplos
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

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ==================== 6 CIRCUITOS-EXEMPLO ====================

  function buildExamples() {
    const today = new Date().toISOString().slice(0, 10);

    return {
      ex1_direct_start: {
        version: "1.0",
        meta: {
          title: "1. Partida Direta de Motor 3~ com Selo",
          institution: "ElectroFluid Engenharia",
          author: "Eng. Automação",
          reviewer: "IEC 60617",
          date: today,
          revision: "Rev. 01",
          scale: "S/E",
          paperSize: "A4",
        },
        activeSheetId: "s_pot",
        sheets: [
          {
            id: "s_pot",
            name: "Folha 1 - Potência",
            components: [
              { id: "c1", type: "el_src_3p", tag: "X1", x: 300, y: 100, rotation: 0, flipX: false, props: { voltage: "380V 3~ 60Hz" } },
              { id: "c2", type: "el_brk_3p", tag: "Q1", x: 300, y: 200, rotation: 0, flipX: false, props: { closed: true } },
              { id: "c3", type: "el_contact_3p", tag: "K1", x: 300, y: 340, rotation: 0, flipX: false, props: {} },
              { id: "c4", type: "el_overload", tag: "FT1", x: 320, y: 480, rotation: 0, flipX: false, props: { tripped: false } },
              { id: "c5", type: "el_motor_3p", tag: "M1", x: 300, y: 620, rotation: 0, flipX: false, props: { powerKw: "3.0 kW" } },
            ],
            wires: [
              { id: "w1", domain: "electric", wireType: "power", points: [{ x: 280, y: 120 }, { x: 280, y: 160 }], from: { compId: "c1", portId: "L1" }, to: { compId: "c2", portId: "1" } },
              { id: "w2", domain: "electric", wireType: "power", points: [{ x: 300, y: 120 }, { x: 300, y: 160 }], from: { compId: "c1", portId: "L2" }, to: { compId: "c2", portId: "3" } },
              { id: "w3", domain: "electric", wireType: "power", points: [{ x: 320, y: 120 }, { x: 320, y: 160 }], from: { compId: "c1", portId: "L3" }, to: { compId: "c2", portId: "5" } },
              { id: "w4", domain: "electric", wireType: "power", points: [{ x: 280, y: 240 }, { x: 280, y: 300 }], from: { compId: "c2", portId: "2" }, to: { compId: "c3", portId: "1" } },
              { id: "w5", domain: "electric", wireType: "power", points: [{ x: 300, y: 240 }, { x: 300, y: 300 }], from: { compId: "c2", portId: "4" }, to: { compId: "c3", portId: "3" } },
              { id: "w6", domain: "electric", wireType: "power", points: [{ x: 320, y: 240 }, { x: 320, y: 300 }], from: { compId: "c2", portId: "6" }, to: { compId: "c3", portId: "5" } },
              { id: "w7", domain: "electric", wireType: "power", points: [{ x: 280, y: 380 }, { x: 280, y: 440 }], from: { compId: "c3", portId: "2" }, to: { compId: "c4", portId: "1" } },
              { id: "w8", domain: "electric", wireType: "power", points: [{ x: 300, y: 380 }, { x: 300, y: 440 }], from: { compId: "c3", portId: "4" }, to: { compId: "c4", portId: "3" } },
              { id: "w9", domain: "electric", wireType: "power", points: [{ x: 320, y: 380 }, { x: 320, y: 440 }], from: { compId: "c3", portId: "6" }, to: { compId: "c4", portId: "5" } },
              { id: "w10", domain: "electric", wireType: "power", points: [{ x: 280, y: 520 }, { x: 280, y: 580 }], from: { compId: "c4", portId: "2" }, to: { compId: "c5", portId: "U1" } },
              { id: "w11", domain: "electric", wireType: "power", points: [{ x: 300, y: 520 }, { x: 300, y: 580 }], from: { compId: "c4", portId: "4" }, to: { compId: "c5", portId: "V1" } },
              { id: "w12", domain: "electric", wireType: "power", points: [{ x: 320, y: 520 }, { x: 320, y: 580 }], from: { compId: "c4", portId: "6" }, to: { compId: "c5", portId: "W1" } },
              { id: "w13", domain: "electric", wireType: "power", points: [{ x: 340, y: 120 }, { x: 340, y: 140 }, { x: 400, y: 140 }, { x: 400, y: 560 }, { x: 340, y: 560 }, { x: 340, y: 580 }], from: { compId: "c1", portId: "PE" }, to: { compId: "c5", portId: "PE" } },
            ],
            junctions: [],
            texts: [{ id: "t1", x: 140, y: 60, text: "CIRCUITO DE POTÊNCIA — 380V 3~", fontSize: 14 }],
          },
          {
            id: "s_cmd",
            name: "Folha 2 - Comando 24V",
            components: [
              { id: "k_24", type: "el_src_24v", tag: "+24V", x: 240, y: 60, rotation: 0, flipX: false, props: {} },
              { id: "k_0v", type: "el_src_0v", tag: "0V", x: 240, y: 660, rotation: 0, flipX: false, props: {} },
              { id: "k_q2", type: "el_brk_1p", tag: "Q2", x: 240, y: 120, rotation: 0, flipX: false, props: { closed: true } },
              { id: "k_ft", type: "el_ol_nc", tag: "FT1", x: 240, y: 200, rotation: 0, flipX: false, props: {} },
              { id: "k_s0", type: "el_btn_nc", tag: "S0", x: 240, y: 280, rotation: 0, flipX: false, props: {} },
              { id: "k_s1", type: "el_btn_no", tag: "S1", x: 240, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "k_selo", type: "el_contact_no", tag: "K1", x: 360, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "k_coil", type: "el_coil_k", tag: "K1", x: 240, y: 560, rotation: 0, flipX: false, props: {} },
              { id: "k_no_h1", type: "el_contact_no", tag: "K1", x: 500, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "k_h1", type: "el_lamp", tag: "H1", x: 500, y: 560, rotation: 0, flipX: false, props: { color: "#22c55e" } },
              { id: "k_ft_no", type: "el_ol_no", tag: "FT1", x: 640, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "k_h2", type: "el_lamp", tag: "H2", x: 640, y: 560, rotation: 0, flipX: false, props: { color: "#ef4444" } },
            ],
            wires: [
              { id: "wc1", domain: "electric", wireType: "command", points: [{ x: 240, y: 80 }, { x: 240, y: 80 }], from: { compId: "k_24", portId: "P24" }, to: { compId: "k_q2", portId: "1" } },
              { id: "wc2", domain: "electric", wireType: "command", points: [{ x: 240, y: 160 }, { x: 240, y: 160 }], from: { compId: "k_q2", portId: "2" }, to: { compId: "k_ft", portId: "95" } },
              { id: "wc3", domain: "electric", wireType: "command", points: [{ x: 240, y: 240 }, { x: 240, y: 240 }], from: { compId: "k_ft", portId: "96" }, to: { compId: "k_s0", portId: "1" } },
              { id: "wc4", domain: "electric", wireType: "command", points: [{ x: 240, y: 320 }, { x: 240, y: 340 }], from: { compId: "k_s0", portId: "2" }, to: { compId: "k_s1", portId: "3" } },
              { id: "wc5", domain: "electric", wireType: "command", points: [{ x: 240, y: 420 }, { x: 240, y: 520 }], from: { compId: "k_s1", portId: "4" }, to: { compId: "k_coil", portId: "A1" } },
              { id: "wc6", domain: "electric", wireType: "command", points: [{ x: 240, y: 600 }, { x: 240, y: 640 }], from: { compId: "k_coil", portId: "A2" }, to: { compId: "k_0v", portId: "0V" } },
              // Selo K1
              { id: "wc7", domain: "electric", wireType: "command", points: [{ x: 240, y: 320 }, { x: 360, y: 320 }, { x: 360, y: 340 }], from: { compId: null, portId: null }, to: { compId: "k_selo", portId: "13" } },
              { id: "wc8", domain: "electric", wireType: "command", points: [{ x: 360, y: 420 }, { x: 360, y: 440 }, { x: 240, y: 440 }], from: { compId: "k_selo", portId: "14" }, to: { compId: null, portId: null } },
              // Sinaleiro H1
              { id: "wc9", domain: "electric", wireType: "command", points: [{ x: 240, y: 160 }, { x: 500, y: 160 }, { x: 500, y: 340 }], from: { compId: null, portId: null }, to: { compId: "k_no_h1", portId: "13" } },
              { id: "wc10", domain: "electric", wireType: "command", points: [{ x: 500, y: 420 }, { x: 500, y: 520 }], from: { compId: "k_no_h1", portId: "14" }, to: { compId: "k_h1", portId: "X1" } },
              { id: "wc11", domain: "electric", wireType: "command", points: [{ x: 500, y: 600 }, { x: 500, y: 640 }, { x: 240, y: 640 }], from: { compId: "k_h1", portId: "X2" }, to: { compId: null, portId: null } },
              // Sinaleiro Falha H2
              { id: "wc12", domain: "electric", wireType: "command", points: [{ x: 500, y: 160 }, { x: 640, y: 160 }, { x: 640, y: 340 }], from: { compId: null, portId: null }, to: { compId: "k_ft_no", portId: "97" } },
              { id: "wc13", domain: "electric", wireType: "command", points: [{ x: 640, y: 420 }, { x: 640, y: 520 }], from: { compId: "k_ft_no", portId: "98" }, to: { compId: "k_h2", portId: "X1" } },
              { id: "wc14", domain: "electric", wireType: "command", points: [{ x: 640, y: 600 }, { x: 640, y: 640 }, { x: 500, y: 640 }], from: { compId: "k_h2", portId: "X2" }, to: { compId: null, portId: null } },
            ],
            junctions: [
              { id: "j1", x: 240, y: 160, domain: "electric" },
              { id: "j2", x: 500, y: 160, domain: "electric" },
              { id: "j3", x: 240, y: 320, domain: "electric" },
              { id: "j4", x: 240, y: 440, domain: "electric" },
              { id: "j5", x: 240, y: 640, domain: "electric" },
              { id: "j6", x: 500, y: 640, domain: "electric" },
            ],
            texts: [
              { id: "tc1", x: 140, y: 50, text: "COMANDO 24VCC — CLIQUE EM PLAY E APERTE S1", fontSize: 13 },
              { id: "tc2", x: 460, y: 665, text: "H1: Motor Ligado | H2: Falha Térmica (clique em FT1 na Folha 1)", fontSize: 11 },
            ],
          },
        ],
        ladder: { rungs: [] },
        bomSpecs: {},
      },

      ex2_reversing: {
        version: "1.0",
        meta: {
          title: "2. Partida com Reversão e Intertravamento",
          institution: "ElectroFluid Engenharia",
          author: "Eng. Automação",
          reviewer: "IEC 60617",
          date: today,
          revision: "Rev. 01",
          scale: "S/E",
          paperSize: "A4",
        },
        activeSheetId: "r_pot",
        sheets: [
          {
            id: "r_pot",
            name: "Folha 1 - Potência Reversão",
            components: [
              { id: "rp1", type: "el_src_3p", tag: "X1", x: 300, y: 100, rotation: 0, flipX: false, props: {} },
              { id: "rp2", type: "el_brk_3p", tag: "Q1", x: 300, y: 200, rotation: 0, flipX: false, props: { closed: true } },
              { id: "rp_k1", type: "el_contact_3p", tag: "K1", x: 300, y: 360, rotation: 0, flipX: false, props: {} },
              { id: "rp_k2", type: "el_contact_3p", tag: "K2", x: 460, y: 360, rotation: 0, flipX: false, props: {} },
              { id: "rp_ft", type: "el_overload", tag: "FT1", x: 320, y: 520, rotation: 0, flipX: false, props: {} },
              { id: "rp_m1", type: "el_motor_3p", tag: "M1", x: 300, y: 660, rotation: 0, flipX: false, props: {} },
            ],
            wires: [
              { id: "rw1", domain: "electric", wireType: "power", points: [{ x: 280, y: 120 }, { x: 280, y: 160 }], from: { compId: "rp1", portId: "L1" }, to: { compId: "rp2", portId: "1" } },
              { id: "rw2", domain: "electric", wireType: "power", points: [{ x: 300, y: 120 }, { x: 300, y: 160 }], from: { compId: "rp1", portId: "L2" }, to: { compId: "rp2", portId: "3" } },
              { id: "rw3", domain: "electric", wireType: "power", points: [{ x: 320, y: 120 }, { x: 320, y: 160 }], from: { compId: "rp1", portId: "L3" }, to: { compId: "rp2", portId: "5" } },
              { id: "rw4", domain: "electric", wireType: "power", points: [{ x: 280, y: 240 }, { x: 280, y: 320 }], from: { compId: "rp2", portId: "2" }, to: { compId: "rp_k1", portId: "1" } },
              { id: "rw5", domain: "electric", wireType: "power", points: [{ x: 300, y: 240 }, { x: 300, y: 320 }], from: { compId: "rp2", portId: "4" }, to: { compId: "rp_k1", portId: "3" } },
              { id: "rw6", domain: "electric", wireType: "power", points: [{ x: 320, y: 240 }, { x: 320, y: 320 }], from: { compId: "rp2", portId: "6" }, to: { compId: "rp_k1", portId: "5" } },
              // Derivações p/ K2 (topo igual L1, L2, L3)
              { id: "rw7", domain: "electric", wireType: "power", points: [{ x: 280, y: 260 }, { x: 440, y: 260 }, { x: 440, y: 320 }], from: { compId: null, portId: null }, to: { compId: "rp_k2", portId: "1" } },
              { id: "rw8", domain: "electric", wireType: "power", points: [{ x: 300, y: 280 }, { x: 460, y: 280 }, { x: 460, y: 320 }], from: { compId: null, portId: null }, to: { compId: "rp_k2", portId: "3" } },
              { id: "rw9", domain: "electric", wireType: "power", points: [{ x: 320, y: 300 }, { x: 480, y: 300 }, { x: 480, y: 320 }], from: { compId: null, portId: null }, to: { compId: "rp_k2", portId: "5" } },
              // Saída K1 -> FT1
              { id: "rw10", domain: "electric", wireType: "power", points: [{ x: 280, y: 400 }, { x: 280, y: 480 }], from: { compId: "rp_k1", portId: "2" }, to: { compId: "rp_ft", portId: "1" } },
              { id: "rw11", domain: "electric", wireType: "power", points: [{ x: 300, y: 400 }, { x: 300, y: 480 }], from: { compId: "rp_k1", portId: "4" }, to: { compId: "rp_ft", portId: "3" } },
              { id: "rw12", domain: "electric", wireType: "power", points: [{ x: 320, y: 400 }, { x: 320, y: 480 }], from: { compId: "rp_k1", portId: "6" }, to: { compId: "rp_ft", portId: "5" } },
              // Saída K2 invertida (L1<->L3): 2->W1(320), 4->V1(300), 6->U1(280)
              { id: "rw13", domain: "electric", wireType: "power", points: [{ x: 440, y: 400 }, { x: 440, y: 440 }, { x: 320, y: 440 }], from: { compId: "rp_k2", portId: "2" }, to: { compId: null, portId: null } },
              { id: "rw14", domain: "electric", wireType: "power", points: [{ x: 460, y: 400 }, { x: 460, y: 420 }, { x: 300, y: 420 }], from: { compId: "rp_k2", portId: "4" }, to: { compId: null, portId: null } },
              { id: "rw15", domain: "electric", wireType: "power", points: [{ x: 480, y: 400 }, { x: 480, y: 460 }, { x: 280, y: 460 }], from: { compId: "rp_k2", portId: "6" }, to: { compId: null, portId: null } },
              // FT1 -> M1
              { id: "rw16", domain: "electric", wireType: "power", points: [{ x: 280, y: 560 }, { x: 280, y: 620 }], from: { compId: "rp_ft", portId: "2" }, to: { compId: "rp_m1", portId: "U1" } },
              { id: "rw17", domain: "electric", wireType: "power", points: [{ x: 300, y: 560 }, { x: 300, y: 620 }], from: { compId: "rp_ft", portId: "4" }, to: { compId: "rp_m1", portId: "V1" } },
              { id: "rw18", domain: "electric", wireType: "power", points: [{ x: 320, y: 560 }, { x: 320, y: 620 }], from: { compId: "rp_ft", portId: "6" }, to: { compId: "rp_m1", portId: "W1" } },
            ],
            junctions: [
              { id: "rj1", x: 280, y: 260, domain: "electric" },
              { id: "rj2", x: 300, y: 280, domain: "electric" },
              { id: "rj3", x: 320, y: 300, domain: "electric" },
              { id: "rj4", x: 320, y: 440, domain: "electric" },
              { id: "rj5", x: 300, y: 420, domain: "electric" },
              { id: "rj6", x: 280, y: 460, domain: "electric" },
            ],
            texts: [{ id: "rt1", x: 140, y: 55, text: "REVERSÃO TRIFÁSICA (K1 HORÁRIO / K2 ANTI-HORÁRIO)", fontSize: 13 }],
          },
          {
            id: "r_cmd",
            name: "Folha 2 - Comando Reversão",
            components: [
              { id: "rc_24", type: "el_src_24v", tag: "+24V", x: 200, y: 60, rotation: 0, flipX: false, props: {} },
              { id: "rc_0v", type: "el_src_0v", tag: "0V", x: 200, y: 660, rotation: 0, flipX: false, props: {} },
              { id: "rc_q2", type: "el_brk_1p", tag: "Q2", x: 200, y: 120, rotation: 0, flipX: false, props: { closed: true } },
              { id: "rc_ft", type: "el_ol_nc", tag: "FT1", x: 200, y: 200, rotation: 0, flipX: false, props: {} },
              { id: "rc_s0", type: "el_btn_nc", tag: "S0", x: 200, y: 280, rotation: 0, flipX: false, props: {} },
              // Ramo K1 (Horário)
              { id: "rc_s1", type: "el_btn_no", tag: "S1", x: 200, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "rc_k1_selo", type: "el_contact_no", tag: "K1", x: 320, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "rc_k2_nc", type: "el_contact_nc", tag: "K2", x: 200, y: 480, rotation: 0, flipX: false, props: {} },
              { id: "rc_k1", type: "el_coil_k", tag: "K1", x: 200, y: 580, rotation: 0, flipX: false, props: {} },
              // Ramo K2 (Anti-horário)
              { id: "rc_s2", type: "el_btn_no", tag: "S2", x: 460, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "rc_k2_selo", type: "el_contact_no", tag: "K2", x: 580, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "rc_k1_nc", type: "el_contact_nc", tag: "K1", x: 460, y: 480, rotation: 0, flipX: false, props: {} },
              { id: "rc_k2", type: "el_coil_k", tag: "K2", x: 460, y: 580, rotation: 0, flipX: false, props: {} },
            ],
            wires: [
              { id: "rcw1", domain: "electric", wireType: "command", points: [{ x: 200, y: 80 }, { x: 200, y: 80 }], from: { compId: "rc_24", portId: "P24" }, to: { compId: "rc_q2", portId: "1" } },
              { id: "rcw2", domain: "electric", wireType: "command", points: [{ x: 200, y: 160 }, { x: 200, y: 160 }], from: { compId: "rc_q2", portId: "2" }, to: { compId: "rc_ft", portId: "95" } },
              { id: "rcw3", domain: "electric", wireType: "command", points: [{ x: 200, y: 240 }, { x: 200, y: 240 }], from: { compId: "rc_ft", portId: "96" }, to: { compId: "rc_s0", portId: "1" } },
              { id: "rcw4", domain: "electric", wireType: "command", points: [{ x: 200, y: 320 }, { x: 200, y: 340 }], from: { compId: "rc_s0", portId: "2" }, to: { compId: "rc_s1", portId: "3" } },
              { id: "rcw5", domain: "electric", wireType: "command", points: [{ x: 200, y: 420 }, { x: 200, y: 440 }], from: { compId: "rc_s1", portId: "4" }, to: { compId: "rc_k2_nc", portId: "21" } },
              { id: "rcw6", domain: "electric", wireType: "command", points: [{ x: 200, y: 520 }, { x: 200, y: 540 }], from: { compId: "rc_k2_nc", portId: "22" }, to: { compId: "rc_k1", portId: "A1" } },
              { id: "rcw7", domain: "electric", wireType: "command", points: [{ x: 200, y: 620 }, { x: 200, y: 640 }], from: { compId: "rc_k1", portId: "A2" }, to: { compId: "rc_0v", portId: "0V" } },
              // Selo K1
              { id: "rcw8", domain: "electric", wireType: "command", points: [{ x: 200, y: 320 }, { x: 320, y: 320 }, { x: 320, y: 340 }], from: { compId: null, portId: null }, to: { compId: "rc_k1_selo", portId: "13" } },
              { id: "rcw9", domain: "electric", wireType: "command", points: [{ x: 320, y: 420 }, { x: 320, y: 440 }, { x: 200, y: 440 }], from: { compId: "rc_k1_selo", portId: "14" }, to: { compId: null, portId: null } },
              // Ramo K2
              { id: "rcw10", domain: "electric", wireType: "command", points: [{ x: 320, y: 320 }, { x: 460, y: 320 }, { x: 460, y: 340 }], from: { compId: null, portId: null }, to: { compId: "rc_s2", portId: "3" } },
              { id: "rcw11", domain: "electric", wireType: "command", points: [{ x: 460, y: 420 }, { x: 460, y: 440 }], from: { compId: "rc_s2", portId: "4" }, to: { compId: "rc_k1_nc", portId: "21" } },
              { id: "rcw12", domain: "electric", wireType: "command", points: [{ x: 460, y: 520 }, { x: 460, y: 540 }], from: { compId: "rc_k1_nc", portId: "22" }, to: { compId: "rc_k2", portId: "A1" } },
              { id: "rcw13", domain: "electric", wireType: "command", points: [{ x: 460, y: 620 }, { x: 460, y: 640 }, { x: 200, y: 640 }], from: { compId: "rc_k2", portId: "A2" }, to: { compId: null, portId: null } },
              // Selo K2
              { id: "rcw14", domain: "electric", wireType: "command", points: [{ x: 460, y: 320 }, { x: 580, y: 320 }, { x: 580, y: 340 }], from: { compId: null, portId: null }, to: { compId: "rc_k2_selo", portId: "13" } },
              { id: "rcw15", domain: "electric", wireType: "command", points: [{ x: 580, y: 420 }, { x: 580, y: 440 }, { x: 460, y: 440 }], from: { compId: "rc_k2_selo", portId: "14" }, to: { compId: null, portId: null } },
            ],
            junctions: [
              { id: "rcj1", x: 200, y: 320, domain: "electric" },
              { id: "rcj2", x: 320, y: 320, domain: "electric" },
              { id: "rcj3", x: 460, y: 320, domain: "electric" },
              { id: "rcj4", x: 200, y: 440, domain: "electric" },
              { id: "rcj5", x: 460, y: 440, domain: "electric" },
              { id: "rcj6", x: 200, y: 640, domain: "electric" },
            ],
            texts: [{ id: "rct1", x: 140, y: 50, text: "COMANDO COM INTERTRAVAMENTO ELÉTRICO (S1: HOR / S2: ANTI / S0: DESL)", fontSize: 12 }],
          },
        ],
        ladder: { rungs: [] },
        bomSpecs: {},
      },

      ex3_star_delta: {
        version: "1.0",
        meta: {
          title: "3. Partida Estrela-Triângulo Temporizada",
          institution: "ElectroFluid Engenharia",
          author: "Eng. Automação",
          reviewer: "IEC 60617",
          date: today,
          revision: "Rev. 01",
          scale: "S/E",
          paperSize: "A4",
        },
        activeSheetId: "yd_pot",
        sheets: [
          {
            id: "yd_pot",
            name: "Folha 1 - Potência Y-Δ",
            components: [
              { id: "yd_x1", type: "el_src_3p", tag: "X1", x: 240, y: 80, rotation: 0, flipX: false, props: {} },
              { id: "yd_q1", type: "el_brk_3p", tag: "Q1", x: 240, y: 160, rotation: 0, flipX: false, props: { closed: true } },
              { id: "yd_k1", type: "el_contact_3p", tag: "K1", x: 240, y: 320, rotation: 0, flipX: false, props: {} },
              { id: "yd_ft", type: "el_overload", tag: "FT1", x: 260, y: 420, rotation: 0, flipX: false, props: {} },
              { id: "yd_m1", type: "el_motor_6p", tag: "M1", x: 240, y: 540, rotation: 0, flipX: false, props: { powerKw: "7.5 kW" } },
              { id: "yd_k2", type: "el_contact_3p", tag: "K2", x: 460, y: 400, rotation: 0, flipX: false, props: {} },
              { id: "yd_k3", type: "el_contact_3p", tag: "K3", x: 640, y: 400, rotation: 0, flipX: false, props: {} },
            ],
            wires: [
              { id: "yw1", domain: "electric", wireType: "power", points: [{ x: 220, y: 100 }, { x: 220, y: 120 }], from: { compId: "yd_x1", portId: "L1" }, to: { compId: "yd_q1", portId: "1" } },
              { id: "yw2", domain: "electric", wireType: "power", points: [{ x: 240, y: 100 }, { x: 240, y: 120 }], from: { compId: "yd_x1", portId: "L2" }, to: { compId: "yd_q1", portId: "3" } },
              { id: "yw3", domain: "electric", wireType: "power", points: [{ x: 260, y: 100 }, { x: 260, y: 120 }], from: { compId: "yd_x1", portId: "L3" }, to: { compId: "yd_q1", portId: "5" } },
              { id: "yw4", domain: "electric", wireType: "power", points: [{ x: 220, y: 200 }, { x: 220, y: 280 }], from: { compId: "yd_q1", portId: "2" }, to: { compId: "yd_k1", portId: "1" } },
              { id: "yw5", domain: "electric", wireType: "power", points: [{ x: 240, y: 200 }, { x: 240, y: 280 }], from: { compId: "yd_q1", portId: "4" }, to: { compId: "yd_k1", portId: "3" } },
              { id: "yw6", domain: "electric", wireType: "power", points: [{ x: 260, y: 200 }, { x: 260, y: 280 }], from: { compId: "yd_q1", portId: "6" }, to: { compId: "yd_k1", portId: "5" } },
              { id: "yw7", domain: "electric", wireType: "power", points: [{ x: 220, y: 360 }, { x: 220, y: 380 }], from: { compId: "yd_k1", portId: "2" }, to: { compId: "yd_ft", portId: "1" } },
              { id: "yw8", domain: "electric", wireType: "power", points: [{ x: 240, y: 360 }, { x: 240, y: 380 }], from: { compId: "yd_k1", portId: "4" }, to: { compId: "yd_ft", portId: "3" } },
              { id: "yw9", domain: "electric", wireType: "power", points: [{ x: 260, y: 360 }, { x: 260, y: 380 }], from: { compId: "yd_k1", portId: "6" }, to: { compId: "yd_ft", portId: "5" } },
              { id: "yw10", domain: "electric", wireType: "power", points: [{ x: 220, y: 460 }, { x: 220, y: 500 }], from: { compId: "yd_ft", portId: "2" }, to: { compId: "yd_m1", portId: "U1" } },
              { id: "yw11", domain: "electric", wireType: "power", points: [{ x: 240, y: 460 }, { x: 240, y: 500 }], from: { compId: "yd_ft", portId: "4" }, to: { compId: "yd_m1", portId: "V1" } },
              { id: "yw12", domain: "electric", wireType: "power", points: [{ x: 260, y: 460 }, { x: 260, y: 500 }], from: { compId: "yd_ft", portId: "6" }, to: { compId: "yd_m1", portId: "W1" } },
              // Alimentação K2 (Triângulo)
              { id: "yw13", domain: "electric", wireType: "power", points: [{ x: 220, y: 220 }, { x: 440, y: 220 }, { x: 440, y: 360 }], from: { compId: null, portId: null }, to: { compId: "yd_k2", portId: "1" } },
              { id: "yw14", domain: "electric", wireType: "power", points: [{ x: 240, y: 240 }, { x: 460, y: 240 }, { x: 460, y: 360 }], from: { compId: null, portId: null }, to: { compId: "yd_k2", portId: "3" } },
              { id: "yw15", domain: "electric", wireType: "power", points: [{ x: 260, y: 260 }, { x: 480, y: 260 }, { x: 480, y: 360 }], from: { compId: null, portId: null }, to: { compId: "yd_k2", portId: "5" } },
              // Saída K2 -> W2, U2, V2
              { id: "yw16", domain: "electric", wireType: "power", points: [{ x: 440, y: 440 }, { x: 440, y: 620 }, { x: 220, y: 620 }, { x: 220, y: 580 }], from: { compId: "yd_k2", portId: "2" }, to: { compId: "yd_m1", portId: "W2" } },
              { id: "yw17", domain: "electric", wireType: "power", points: [{ x: 460, y: 440 }, { x: 460, y: 640 }, { x: 240, y: 640 }, { x: 240, y: 580 }], from: { compId: "yd_k2", portId: "4" }, to: { compId: "yd_m1", portId: "U2" } },
              { id: "yw18", domain: "electric", wireType: "power", points: [{ x: 480, y: 440 }, { x: 480, y: 660 }, { x: 260, y: 660 }, { x: 260, y: 580 }], from: { compId: "yd_k2", portId: "6" }, to: { compId: "yd_m1", portId: "V2" } },
              // Ponte Estrela K3 (1-3-5 juntos) e saída ligada a W2, U2, V2
              { id: "yw19", domain: "electric", wireType: "power", points: [{ x: 620, y: 360 }, { x: 620, y: 340 }, { x: 660, y: 340 }, { x: 660, y: 360 }], from: { compId: "yd_k3", portId: "1" }, to: { compId: "yd_k3", portId: "5" } },
              { id: "yw20", domain: "electric", wireType: "power", points: [{ x: 640, y: 360 }, { x: 640, y: 340 }], from: { compId: "yd_k3", portId: "3" }, to: { compId: null, portId: null } },
              { id: "yw21", domain: "electric", wireType: "power", points: [{ x: 620, y: 440 }, { x: 620, y: 620 }, { x: 440, y: 620 }], from: { compId: "yd_k3", portId: "2" }, to: { compId: null, portId: null } },
              { id: "yw22", domain: "electric", wireType: "power", points: [{ x: 640, y: 440 }, { x: 640, y: 640 }, { x: 460, y: 640 }], from: { compId: "yd_k3", portId: "4" }, to: { compId: null, portId: null } },
              { id: "yw23", domain: "electric", wireType: "power", points: [{ x: 660, y: 440 }, { x: 660, y: 660 }, { x: 480, y: 660 }], from: { compId: "yd_k3", portId: "6" }, to: { compId: null, portId: null } },
            ],
            junctions: [
              { id: "yj1", x: 220, y: 220, domain: "electric" },
              { id: "yj2", x: 240, y: 240, domain: "electric" },
              { id: "yj3", x: 260, y: 260, domain: "electric" },
              { id: "yj4", x: 640, y: 340, domain: "electric" },
              { id: "yj5", x: 440, y: 620, domain: "electric" },
              { id: "yj6", x: 460, y: 640, domain: "electric" },
              { id: "yj7", x: 480, y: 660, domain: "electric" },
            ],
            texts: [{ id: "yt1", x: 100, y: 50, text: "PARTIDA ESTRELA-TRIÂNGULO: K1 (REDE) | K3 (Y) | K2 (Δ)", fontSize: 13 }],
          },
          {
            id: "yd_cmd",
            name: "Folha 2 - Comando Y-Δ",
            components: [
              { id: "yc_24", type: "el_src_24v", tag: "+24V", x: 200, y: 60, rotation: 0, flipX: false, props: {} },
              { id: "yc_0v", type: "el_src_0v", tag: "0V", x: 200, y: 660, rotation: 0, flipX: false, props: {} },
              { id: "yc_q2", type: "el_brk_1p", tag: "Q2", x: 200, y: 120, rotation: 0, flipX: false, props: { closed: true } },
              { id: "yc_ft", type: "el_ol_nc", tag: "FT1", x: 200, y: 200, rotation: 0, flipX: false, props: {} },
              { id: "yc_s0", type: "el_btn_nc", tag: "S0", x: 200, y: 280, rotation: 0, flipX: false, props: {} },
              { id: "yc_s1", type: "el_btn_no", tag: "S1", x: 200, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "yc_selo", type: "el_contact_no", tag: "K1", x: 320, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "yc_k1", type: "el_coil_k", tag: "K1", x: 200, y: 580, rotation: 0, flipX: false, props: {} },
              { id: "yc_kt1", type: "el_coil_ton", tag: "KT1", x: 340, y: 580, rotation: 0, flipX: false, props: { presetMs: 3000 } },
              { id: "yc_kt_nc", type: "el_contact_ton_nc", tag: "KT1", x: 480, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "yc_k2_nc", type: "el_contact_nc", tag: "K2", x: 480, y: 480, rotation: 0, flipX: false, props: {} },
              { id: "yc_k3", type: "el_coil_k", tag: "K3", x: 480, y: 580, rotation: 0, flipX: false, props: {} },
              { id: "yc_kt_no", type: "el_contact_ton_no", tag: "KT1", x: 640, y: 380, rotation: 0, flipX: false, props: {} },
              { id: "yc_k3_nc", type: "el_contact_nc", tag: "K3", x: 640, y: 480, rotation: 0, flipX: false, props: {} },
              { id: "yc_k2", type: "el_coil_k", tag: "K2", x: 640, y: 580, rotation: 0, flipX: false, props: {} },
            ],
            wires: [
              { id: "ycw1", domain: "electric", wireType: "command", points: [{ x: 200, y: 80 }, { x: 200, y: 80 }], from: { compId: "yc_24", portId: "P24" }, to: { compId: "yc_q2", portId: "1" } },
              { id: "ycw2", domain: "electric", wireType: "command", points: [{ x: 200, y: 160 }, { x: 200, y: 160 }], from: { compId: "yc_q2", portId: "2" }, to: { compId: "yc_ft", portId: "95" } },
              { id: "ycw3", domain: "electric", wireType: "command", points: [{ x: 200, y: 240 }, { x: 200, y: 240 }], from: { compId: "yc_ft", portId: "96" }, to: { compId: "yc_s0", portId: "1" } },
              { id: "ycw4", domain: "electric", wireType: "command", points: [{ x: 200, y: 320 }, { x: 200, y: 340 }], from: { compId: "yc_s0", portId: "2" }, to: { compId: "yc_s1", portId: "3" } },
              { id: "ycw5", domain: "electric", wireType: "command", points: [{ x: 200, y: 420 }, { x: 200, y: 540 }], from: { compId: "yc_s1", portId: "4" }, to: { compId: "yc_k1", portId: "A1" } },
              { id: "ycw6", domain: "electric", wireType: "command", points: [{ x: 200, y: 620 }, { x: 200, y: 640 }], from: { compId: "yc_k1", portId: "A2" }, to: { compId: "yc_0v", portId: "0V" } },
              // Selo
              { id: "ycw7", domain: "electric", wireType: "command", points: [{ x: 200, y: 320 }, { x: 320, y: 320 }, { x: 320, y: 340 }], from: { compId: null, portId: null }, to: { compId: "yc_selo", portId: "13" } },
              { id: "ycw8", domain: "electric", wireType: "command", points: [{ x: 320, y: 420 }, { x: 320, y: 440 }, { x: 200, y: 440 }], from: { compId: "yc_selo", portId: "14" }, to: { compId: null, portId: null } },
              // KT1 em paralelo com K1
              { id: "ycw9", domain: "electric", wireType: "command", points: [{ x: 200, y: 440 }, { x: 340, y: 440 }, { x: 340, y: 540 }], from: { compId: null, portId: null }, to: { compId: "yc_kt1", portId: "A1" } },
              { id: "ycw10", domain: "electric", wireType: "command", points: [{ x: 340, y: 620 }, { x: 340, y: 640 }, { x: 200, y: 640 }], from: { compId: "yc_kt1", portId: "A2" }, to: { compId: null, portId: null } },
              // Ramo K3 (Estrela)
              { id: "ycw11", domain: "electric", wireType: "command", points: [{ x: 340, y: 440 }, { x: 420, y: 440 }, { x: 420, y: 320 }, { x: 480, y: 320 }, { x: 480, y: 340 }], from: { compId: null, portId: null }, to: { compId: "yc_kt_nc", portId: "15" } },
              { id: "ycw12", domain: "electric", wireType: "command", points: [{ x: 480, y: 420 }, { x: 480, y: 440 }], from: { compId: "yc_kt_nc", portId: "16" }, to: { compId: "yc_k2_nc", portId: "21" } },
              { id: "ycw13", domain: "electric", wireType: "command", points: [{ x: 480, y: 520 }, { x: 480, y: 540 }], from: { compId: "yc_k2_nc", portId: "22" }, to: { compId: "yc_k3", portId: "A1" } },
              { id: "ycw14", domain: "electric", wireType: "command", points: [{ x: 480, y: 620 }, { x: 480, y: 640 }, { x: 340, y: 640 }], from: { compId: "yc_k3", portId: "A2" }, to: { compId: null, portId: null } },
              // Ramo K2 (Triângulo)
              { id: "ycw15", domain: "electric", wireType: "command", points: [{ x: 480, y: 320 }, { x: 640, y: 320 }, { x: 640, y: 340 }], from: { compId: null, portId: null }, to: { compId: "yc_kt_no", portId: "17" } },
              { id: "ycw16", domain: "electric", wireType: "command", points: [{ x: 640, y: 420 }, { x: 640, y: 440 }], from: { compId: "yc_kt_no", portId: "18" }, to: { compId: "yc_k3_nc", portId: "21" } },
              { id: "ycw17", domain: "electric", wireType: "command", points: [{ x: 640, y: 520 }, { x: 640, y: 540 }], from: { compId: "yc_k3_nc", portId: "22" }, to: { compId: "yc_k2", portId: "A1" } },
              { id: "ycw18", domain: "electric", wireType: "command", points: [{ x: 640, y: 620 }, { x: 640, y: 640 }, { x: 480, y: 640 }], from: { compId: "yc_k2", portId: "A2" }, to: { compId: null, portId: null } },
            ],
            junctions: [
              { id: "ycj1", x: 200, y: 320, domain: "electric" },
              { id: "ycj2", x: 200, y: 440, domain: "electric" },
              { id: "ycj3", x: 320, y: 440, domain: "electric" },
              { id: "ycj4", x: 340, y: 440, domain: "electric" },
              { id: "ycj5", x: 480, y: 320, domain: "electric" },
              { id: "ycj6", x: 200, y: 640, domain: "electric" },
              { id: "ycj7", x: 340, y: 640, domain: "electric" },
              { id: "ycj8", x: 480, y: 640, domain: "electric" },
            ],
            texts: [{ id: "yct1", x: 140, y: 45, text: "APERTE S1: ARRANCA EM ESTRELA (Y) E COMUTA PARA TRIÂNGULO (Δ) APÓS 3s", fontSize: 12 }],
          },
        ],
        ladder: { rungs: [] },
        bomSpecs: {},
      },

      ex4_pneumatic_auto: {
        version: "1.0",
        meta: {
          title: "4. Ciclo Pneumático Automático A+ A-",
          institution: "ElectroFluid Engenharia",
          author: "Eng. Automação",
          reviewer: "ISO 1219-1",
          date: today,
          revision: "Rev. 01",
          scale: "S/E",
          paperSize: "A4",
        },
        activeSheetId: "pn_s1",
        sheets: [
          {
            id: "pn_s1",
            name: "Folha 1 - Pneumática A+ A-",
            components: [
              { id: "p_src", type: "pn_src", tag: "0Z1", x: 80, y: 620, rotation: 0, flipX: false, props: { pressureBar: 6.0 } },
              { id: "p_frl", type: "pn_frl", tag: "0Z2", x: 180, y: 580, rotation: 0, flipX: false, props: { pressureBar: 6.0 } },
              { id: "p_v0", type: "pn_v32_nc", tag: "V0", x: 160, y: 460, rotation: 0, flipX: false, props: { leftActuation: "manual_lever", rightActuation: "spring", latched: false } },
              { id: "p_s1", type: "pn_v32_nc", tag: "1S1", x: 400, y: 460, rotation: 0, flipX: false, props: { leftActuation: "roller", rightActuation: "spring", leftTag: "1S1" } },
              { id: "p_s2", type: "pn_v32_nc", tag: "1S2", x: 780, y: 460, rotation: 0, flipX: false, props: { leftActuation: "roller", rightActuation: "spring", leftTag: "1S2" } },
              { id: "p_v1", type: "pn_v52", tag: "1V1", x: 560, y: 360, rotation: 0, flipX: false, props: { leftActuation: "pneumatic_pilot", rightActuation: "pneumatic_pilot" } },
              { id: "p_fc1", type: "pn_flow_ctrl", tag: "1V2", x: 520, y: 240, rotation: 90, flipX: false, props: { flowPct: 45 } },
              { id: "p_fc2", type: "pn_flow_ctrl", tag: "1V3", x: 600, y: 240, rotation: 90, flipX: false, props: { flowPct: 45 } },
              { id: "p_cyl", type: "pn_cyl_double", tag: "1A1", x: 580, y: 120, rotation: 0, flipX: false, props: { sensors: "1S1@0,1S2@100", strokeSpeed: 1.0 } },
            ],
            wires: [
              // Ar comprimido -> FRL -> Linha P (y=540)
              { id: "pw1", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 80, y: 600 }, { x: 80, y: 580 }, { x: 140, y: 580 }], from: { compId: "p_src", portId: "1" }, to: { compId: "p_frl", portId: "1" } },
              { id: "pw2", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 220, y: 580 }, { x: 220, y: 540 }, { x: 140, y: 540 }, { x: 140, y: 500 }], from: { compId: "p_frl", portId: "2" }, to: { compId: "p_v0", portId: "1" } },
              { id: "pw3", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 220, y: 540 }, { x: 560, y: 540 }, { x: 560, y: 400 }], from: { compId: null, portId: null }, to: { compId: "p_v1", portId: "1" } },
              { id: "pw4", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 560, y: 540 }, { x: 760, y: 540 }, { x: 760, y: 500 }], from: { compId: null, portId: null }, to: { compId: "p_s2", portId: "1" } },
              // V0 -> 1S1 -> Piloto 14 de 1V1
              { id: "pw5", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 160, y: 420 }, { x: 160, y: 400 }, { x: 260, y: 400 }, { x: 260, y: 520 }, { x: 380, y: 520 }, { x: 380, y: 500 }], from: { compId: "p_v0", portId: "2" }, to: { compId: "p_s1", portId: "1" } },
              { id: "pw6", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 400, y: 420 }, { x: 400, y: 360 }, { x: 440, y: 360 }], from: { compId: "p_s1", portId: "2" }, to: { compId: "p_v1", portId: "14" } },
              // 1S2 -> Piloto 12 de 1V1
              { id: "pw7", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 780, y: 420 }, { x: 780, y: 360 }, { x: 620, y: 360 }], from: { compId: "p_s2", portId: "2" }, to: { compId: "p_v1", portId: "12" } },
              // 1V1 -> Reguladoras -> Cilindro 1A1
              { id: "pw8", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 540, y: 320 }, { x: 540, y: 300 }, { x: 520, y: 300 }, { x: 520, y: 280 }], from: { compId: "p_v1", portId: "4" }, to: { compId: "p_fc1", portId: "2" } },
              { id: "pw9", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 520, y: 200 }, { x: 520, y: 160 }], from: { compId: "p_fc1", portId: "1" }, to: { compId: "p_cyl", portId: "A" } },
              { id: "pw10", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 580, y: 320 }, { x: 580, y: 300 }, { x: 600, y: 300 }, { x: 600, y: 280 }], from: { compId: "p_v1", portId: "2" }, to: { compId: "p_fc2", portId: "2" } },
              { id: "pw11", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 600, y: 200 }, { x: 600, y: 160 }], from: { compId: "p_fc2", portId: "1" }, to: { compId: "p_cyl", portId: "B" } },
            ],
            junctions: [
              { id: "pj1", x: 220, y: 540, domain: "pneumatic" },
              { id: "pj2", x: 560, y: 540, domain: "pneumatic" },
            ],
            texts: [{ id: "pt1", x: 100, y: 60, text: "CLIQUE EM PLAY E ACIONE A ALAVANCA V0 PARA INICIAR O CICLO CONTÍNUO A+ A-", fontSize: 13 }],
          },
        ],
        ladder: { rungs: [] },
        bomSpecs: {},
      },

      ex5_electropneumatic_seq: {
        version: "1.0",
        meta: {
          title: "5. Sequência Eletropneumática A+ B+ A- B-",
          institution: "ElectroFluid Engenharia",
          author: "Eng. Automação",
          reviewer: "ISO 1219 / IEC 60617",
          date: today,
          revision: "Rev. 01",
          scale: "S/E",
          paperSize: "A4",
        },
        activeSheetId: "ep_pn",
        sheets: [
          {
            id: "ep_pn",
            name: "Folha 1 - Pneumática A & B",
            components: [
              { id: "ep_src", type: "pn_src", tag: "0Z1", x: 120, y: 580, rotation: 0, flipX: false, props: { pressureBar: 6.0 } },
              { id: "ep_frl", type: "pn_frl", tag: "0Z2", x: 220, y: 540, rotation: 0, flipX: false, props: { pressureBar: 6.0 } },
              { id: "ep_v1", type: "pn_v52", tag: "1V1", x: 340, y: 380, rotation: 0, flipX: false, props: { leftActuation: "solenoid", rightActuation: "solenoid", leftTag: "Y1", rightTag: "Y2" } },
              { id: "ep_v2", type: "pn_v52", tag: "2V1", x: 740, y: 380, rotation: 0, flipX: false, props: { leftActuation: "solenoid", rightActuation: "solenoid", leftTag: "Y3", rightTag: "Y4" } },
              { id: "ep_c1", type: "pn_cyl_double", tag: "1A1", x: 360, y: 160, rotation: 0, flipX: false, props: { sensors: "1S1@0,1S2@100", strokeSpeed: 1.2 } },
              { id: "ep_c2", type: "pn_cyl_double", tag: "2A1", x: 760, y: 160, rotation: 0, flipX: false, props: { sensors: "2S1@0,2S2@100", strokeSpeed: 1.2 } },
            ],
            wires: [
              { id: "epw1", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 120, y: 560 }, { x: 120, y: 540 }, { x: 180, y: 540 }], from: { compId: "ep_src", portId: "1" }, to: { compId: "ep_frl", portId: "1" } },
              { id: "epw2", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 260, y: 540 }, { x: 260, y: 500 }, { x: 340, y: 500 }, { x: 340, y: 420 }], from: { compId: "ep_frl", portId: "2" }, to: { compId: "ep_v1", portId: "1" } },
              { id: "epw3", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 340, y: 500 }, { x: 740, y: 500 }, { x: 740, y: 420 }], from: { compId: null, portId: null }, to: { compId: "ep_v2", portId: "1" } },
              { id: "epw4", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 320, y: 340 }, { x: 320, y: 260 }, { x: 300, y: 260 }, { x: 300, y: 200 }], from: { compId: "ep_v1", portId: "4" }, to: { compId: "ep_c1", portId: "A" } },
              { id: "epw5", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 360, y: 340 }, { x: 360, y: 260 }, { x: 380, y: 260 }, { x: 380, y: 200 }], from: { compId: "ep_v1", portId: "2" }, to: { compId: "ep_c1", portId: "B" } },
              { id: "epw6", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 720, y: 340 }, { x: 720, y: 260 }, { x: 700, y: 260 }, { x: 700, y: 200 }], from: { compId: "ep_v2", portId: "4" }, to: { compId: "ep_c2", portId: "A" } },
              { id: "epw7", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 760, y: 340 }, { x: 760, y: 260 }, { x: 780, y: 260 }, { x: 780, y: 200 }], from: { compId: "ep_v2", portId: "2" }, to: { compId: "ep_c2", portId: "B" } },
            ],
            junctions: [{ id: "epj1", x: 340, y: 500, domain: "pneumatic" }],
            texts: [{ id: "ept1", x: 100, y: 60, text: "ATUADORES 1A1 (A) E 2A1 (B) — COMANDO NA FOLHA 2 (APERTE S1)", fontSize: 13 }],
          },
          {
            id: "ep_cmd",
            name: "Folha 2 - Comando Sequencial",
            components: [
              { id: "ec_24", type: "el_src_24v", tag: "+24V", x: 120, y: 60, rotation: 0, flipX: false, props: {} },
              { id: "ec_0v", type: "el_src_0v", tag: "0V", x: 120, y: 660, rotation: 0, flipX: false, props: {} },
              { id: "ec_s0", type: "el_btn_emerg", tag: "S0", x: 120, y: 140, rotation: 0, flipX: false, props: {} },
              // Passo 1 (K1 -> Y1: A+)
              { id: "ec_s1", type: "el_btn_no", tag: "S1", x: 120, y: 240, rotation: 0, flipX: false, props: {} },
              { id: "ec_2s1", type: "el_limit_no", tag: "2S1", x: 120, y: 340, rotation: 0, flipX: false, props: {} },
              { id: "ec_k1_s", type: "el_contact_no", tag: "K1", x: 220, y: 280, rotation: 0, flipX: false, props: {} },
              { id: "ec_k2_nc", type: "el_contact_nc", tag: "K2", x: 120, y: 440, rotation: 0, flipX: false, props: {} },
              { id: "ec_k1", type: "el_coil_k", tag: "K1", x: 120, y: 560, rotation: 0, flipX: false, props: {} },
              // Passo 2 (K2 -> Y3: B+)
              { id: "ec_k1_a", type: "el_contact_no", tag: "K1", x: 340, y: 240, rotation: 0, flipX: false, props: {} },
              { id: "ec_1s2", type: "el_limit_no", tag: "1S2", x: 340, y: 340, rotation: 0, flipX: false, props: {} },
              { id: "ec_k2_s", type: "el_contact_no", tag: "K2", x: 440, y: 280, rotation: 0, flipX: false, props: {} },
              { id: "ec_k3_nc", type: "el_contact_nc", tag: "K3", x: 340, y: 440, rotation: 0, flipX: false, props: {} },
              { id: "ec_k2", type: "el_coil_k", tag: "K2", x: 340, y: 560, rotation: 0, flipX: false, props: {} },
              // Passo 3 (K3 -> Y2: A-)
              { id: "ec_k2_a", type: "el_contact_no", tag: "K2", x: 560, y: 240, rotation: 0, flipX: false, props: {} },
              { id: "ec_2s2", type: "el_limit_no", tag: "2S2", x: 560, y: 340, rotation: 0, flipX: false, props: {} },
              { id: "ec_k3_s", type: "el_contact_no", tag: "K3", x: 660, y: 280, rotation: 0, flipX: false, props: {} },
              { id: "ec_k4_nc", type: "el_contact_nc", tag: "K4", x: 560, y: 440, rotation: 0, flipX: false, props: {} },
              { id: "ec_k3", type: "el_coil_k", tag: "K3", x: 560, y: 560, rotation: 0, flipX: false, props: {} },
              // Passo 4 (K4 -> Y4: B-)
              { id: "ec_k3_a", type: "el_contact_no", tag: "K3", x: 780, y: 240, rotation: 0, flipX: false, props: {} },
              { id: "ec_1s1", type: "el_limit_no", tag: "1S1", x: 780, y: 340, rotation: 0, flipX: false, props: {} },
              { id: "ec_k4_s", type: "el_contact_no", tag: "K4", x: 880, y: 280, rotation: 0, flipX: false, props: {} },
              { id: "ec_2s1_nc", type: "el_limit_nc", tag: "2S1", x: 780, y: 440, rotation: 0, flipX: false, props: {} },
              { id: "ec_k4", type: "el_coil_k", tag: "K4", x: 780, y: 560, rotation: 0, flipX: false, props: {} },
              // Solenoides Y1, Y3, Y2, Y4 em paralelo com K1..K4
              { id: "ec_y1", type: "el_coil_y", tag: "Y1", x: 220, y: 560, rotation: 0, flipX: false, props: {} },
              { id: "ec_y3", type: "el_coil_y", tag: "Y3", x: 440, y: 560, rotation: 0, flipX: false, props: {} },
              { id: "ec_y2", type: "el_coil_y", tag: "Y2", x: 660, y: 560, rotation: 0, flipX: false, props: {} },
              { id: "ec_y4", type: "el_coil_y", tag: "Y4", x: 880, y: 560, rotation: 0, flipX: false, props: {} },
            ],
            wires: [
              // Alimentação geral +24 -> S0 -> barramento y=180
              { id: "ecw1", domain: "electric", wireType: "command", points: [{ x: 120, y: 80 }, { x: 120, y: 100 }], from: { compId: "ec_24", portId: "P24" }, to: { compId: "ec_s0", portId: "1" } },
              { id: "ecw2", domain: "electric", wireType: "command", points: [{ x: 120, y: 180 }, { x: 120, y: 200 }], from: { compId: "ec_s0", portId: "2" }, to: { compId: "ec_s1", portId: "3" } },
              { id: "ecw3", domain: "electric", wireType: "command", points: [{ x: 120, y: 280 }, { x: 120, y: 300 }], from: { compId: "ec_s1", portId: "4" }, to: { compId: "ec_2s1", portId: "13" } },
              { id: "ecw4", domain: "electric", wireType: "command", points: [{ x: 120, y: 380 }, { x: 120, y: 400 }], from: { compId: "ec_2s1", portId: "14" }, to: { compId: "ec_k2_nc", portId: "21" } },
              { id: "ecw5", domain: "electric", wireType: "command", points: [{ x: 120, y: 480 }, { x: 120, y: 520 }], from: { compId: "ec_k2_nc", portId: "22" }, to: { compId: "ec_k1", portId: "A1" } },
              { id: "ecw6", domain: "electric", wireType: "command", points: [{ x: 120, y: 600 }, { x: 120, y: 640 }], from: { compId: "ec_k1", portId: "A2" }, to: { compId: "ec_0v", portId: "0V" } },
              { id: "ecw7", domain: "electric", wireType: "command", points: [{ x: 120, y: 180 }, { x: 220, y: 180 }, { x: 220, y: 240 }], from: { compId: null, portId: null }, to: { compId: "ec_k1_s", portId: "13" } },
              { id: "ecw8", domain: "electric", wireType: "command", points: [{ x: 220, y: 320 }, { x: 220, y: 380 }, { x: 120, y: 380 }], from: { compId: "ec_k1_s", portId: "14" }, to: { compId: null, portId: null } },
              { id: "ecw9", domain: "electric", wireType: "command", points: [{ x: 120, y: 500 }, { x: 220, y: 500 }, { x: 220, y: 520 }], from: { compId: null, portId: null }, to: { compId: "ec_y1", portId: "A1" } },
              { id: "ecw10", domain: "electric", wireType: "command", points: [{ x: 220, y: 600 }, { x: 220, y: 640 }, { x: 120, y: 640 }], from: { compId: "ec_y1", portId: "A2" }, to: { compId: null, portId: null } },
              // Passo 2
              { id: "ecw11", domain: "electric", wireType: "command", points: [{ x: 220, y: 180 }, { x: 340, y: 180 }, { x: 340, y: 200 }], from: { compId: null, portId: null }, to: { compId: "ec_k1_a", portId: "13" } },
              { id: "ecw12", domain: "electric", wireType: "command", points: [{ x: 340, y: 280 }, { x: 340, y: 300 }], from: { compId: "ec_k1_a", portId: "14" }, to: { compId: "ec_1s2", portId: "13" } },
              { id: "ecw13", domain: "electric", wireType: "command", points: [{ x: 340, y: 380 }, { x: 340, y: 400 }], from: { compId: "ec_1s2", portId: "14" }, to: { compId: "ec_k3_nc", portId: "21" } },
              { id: "ecw14", domain: "electric", wireType: "command", points: [{ x: 340, y: 480 }, { x: 340, y: 520 }], from: { compId: "ec_k3_nc", portId: "22" }, to: { compId: "ec_k2", portId: "A1" } },
              { id: "ecw15", domain: "electric", wireType: "command", points: [{ x: 340, y: 600 }, { x: 340, y: 640 }, { x: 220, y: 640 }], from: { compId: "ec_k2", portId: "A2" }, to: { compId: null, portId: null } },
              { id: "ecw16", domain: "electric", wireType: "command", points: [{ x: 340, y: 180 }, { x: 440, y: 180 }, { x: 440, y: 240 }], from: { compId: null, portId: null }, to: { compId: "ec_k2_s", portId: "13" } },
              { id: "ecw17", domain: "electric", wireType: "command", points: [{ x: 440, y: 320 }, { x: 440, y: 380 }, { x: 340, y: 380 }], from: { compId: "ec_k2_s", portId: "14" }, to: { compId: null, portId: null } },
              { id: "ecw18", domain: "electric", wireType: "command", points: [{ x: 340, y: 500 }, { x: 440, y: 500 }, { x: 440, y: 520 }], from: { compId: null, portId: null }, to: { compId: "ec_y3", portId: "A1" } },
              { id: "ecw19", domain: "electric", wireType: "command", points: [{ x: 440, y: 600 }, { x: 440, y: 640 }, { x: 340, y: 640 }], from: { compId: "ec_y3", portId: "A2" }, to: { compId: null, portId: null } },
              // Passo 3
              { id: "ecw20", domain: "electric", wireType: "command", points: [{ x: 440, y: 180 }, { x: 560, y: 180 }, { x: 560, y: 200 }], from: { compId: null, portId: null }, to: { compId: "ec_k2_a", portId: "13" } },
              { id: "ecw21", domain: "electric", wireType: "command", points: [{ x: 560, y: 280 }, { x: 560, y: 300 }], from: { compId: "ec_k2_a", portId: "14" }, to: { compId: "ec_2s2", portId: "13" } },
              { id: "ecw22", domain: "electric", wireType: "command", points: [{ x: 560, y: 380 }, { x: 560, y: 400 }], from: { compId: "ec_2s2", portId: "14" }, to: { compId: "ec_k4_nc", portId: "21" } },
              { id: "ecw23", domain: "electric", wireType: "command", points: [{ x: 560, y: 480 }, { x: 560, y: 520 }], from: { compId: "ec_k4_nc", portId: "22" }, to: { compId: "ec_k3", portId: "A1" } },
              { id: "ecw24", domain: "electric", wireType: "command", points: [{ x: 560, y: 600 }, { x: 560, y: 640 }, { x: 440, y: 640 }], from: { compId: "ec_k3", portId: "A2" }, to: { compId: null, portId: null } },
              { id: "ecw25", domain: "electric", wireType: "command", points: [{ x: 560, y: 180 }, { x: 660, y: 180 }, { x: 660, y: 240 }], from: { compId: null, portId: null }, to: { compId: "ec_k3_s", portId: "13" } },
              { id: "ecw26", domain: "electric", wireType: "command", points: [{ x: 660, y: 320 }, { x: 660, y: 380 }, { x: 560, y: 380 }], from: { compId: "ec_k3_s", portId: "14" }, to: { compId: null, portId: null } },
              { id: "ecw27", domain: "electric", wireType: "command", points: [{ x: 560, y: 500 }, { x: 660, y: 500 }, { x: 660, y: 520 }], from: { compId: null, portId: null }, to: { compId: "ec_y2", portId: "A1" } },
              { id: "ecw28", domain: "electric", wireType: "command", points: [{ x: 660, y: 600 }, { x: 660, y: 640 }, { x: 560, y: 640 }], from: { compId: "ec_y2", portId: "A2" }, to: { compId: null, portId: null } },
              // Passo 4
              { id: "ecw29", domain: "electric", wireType: "command", points: [{ x: 660, y: 180 }, { x: 780, y: 180 }, { x: 780, y: 200 }], from: { compId: null, portId: null }, to: { compId: "ec_k3_a", portId: "13" } },
              { id: "ecw30", domain: "electric", wireType: "command", points: [{ x: 780, y: 280 }, { x: 780, y: 300 }], from: { compId: "ec_k3_a", portId: "14" }, to: { compId: "ec_1s1", portId: "13" } },
              { id: "ecw31", domain: "electric", wireType: "command", points: [{ x: 780, y: 380 }, { x: 780, y: 400 }], from: { compId: "ec_1s1", portId: "14" }, to: { compId: "ec_2s1_nc", portId: "21" } },
              { id: "ecw32", domain: "electric", wireType: "command", points: [{ x: 780, y: 480 }, { x: 780, y: 520 }], from: { compId: "ec_2s1_nc", portId: "22" }, to: { compId: "ec_k4", portId: "A1" } },
              { id: "ecw33", domain: "electric", wireType: "command", points: [{ x: 780, y: 600 }, { x: 780, y: 640 }, { x: 660, y: 640 }], from: { compId: "ec_k4", portId: "A2" }, to: { compId: null, portId: null } },
              { id: "ecw34", domain: "electric", wireType: "command", points: [{ x: 780, y: 180 }, { x: 880, y: 180 }, { x: 880, y: 240 }], from: { compId: null, portId: null }, to: { compId: "ec_k4_s", portId: "13" } },
              { id: "ecw35", domain: "electric", wireType: "command", points: [{ x: 880, y: 320 }, { x: 880, y: 380 }, { x: 780, y: 380 }], from: { compId: "ec_k4_s", portId: "14" }, to: { compId: null, portId: null } },
              { id: "ecw36", domain: "electric", wireType: "command", points: [{ x: 780, y: 500 }, { x: 880, y: 500 }, { x: 880, y: 520 }], from: { compId: null, portId: null }, to: { compId: "ec_y4", portId: "A1" } },
              { id: "ecw37", domain: "electric", wireType: "command", points: [{ x: 880, y: 600 }, { x: 880, y: 640 }, { x: 780, y: 640 }], from: { compId: "ec_y4", portId: "A2" }, to: { compId: null, portId: null } },
            ],
            junctions: [
              { id: "ecj1", x: 120, y: 180, domain: "electric" },
              { id: "ecj2", x: 220, y: 180, domain: "electric" },
              { id: "ecj3", x: 340, y: 180, domain: "electric" },
              { id: "ecj4", x: 440, y: 180, domain: "electric" },
              { id: "ecj5", x: 560, y: 180, domain: "electric" },
              { id: "ecj6", x: 660, y: 180, domain: "electric" },
              { id: "ecj7", x: 780, y: 180, domain: "electric" },
              { id: "ecj8", x: 120, y: 380, domain: "electric" },
              { id: "ecj9", x: 340, y: 380, domain: "electric" },
              { id: "ecj10", x: 560, y: 380, domain: "electric" },
              { id: "ecj11", x: 780, y: 380, domain: "electric" },
              { id: "ecj12", x: 120, y: 500, domain: "electric" },
              { id: "ecj13", x: 340, y: 500, domain: "electric" },
              { id: "ecj14", x: 560, y: 500, domain: "electric" },
              { id: "ecj15", x: 780, y: 500, domain: "electric" },
              { id: "ecj16", x: 120, y: 640, domain: "electric" },
              { id: "ecj17", x: 220, y: 640, domain: "electric" },
              { id: "ecj18", x: 340, y: 640, domain: "electric" },
              { id: "ecj19", x: 440, y: 640, domain: "electric" },
              { id: "ecj20", x: 560, y: 640, domain: "electric" },
              { id: "ecj21", x: 660, y: 640, domain: "electric" },
              { id: "ecj22", x: 780, y: 640, domain: "electric" },
            ],
            texts: [{ id: "ect1", x: 240, y: 60, text: "COMANDO SEQUENCIAL A+ B+ A- B- (APERTE S1)", fontSize: 13 }],
          },
        ],
        ladder: { rungs: [] },
        bomSpecs: {},
      },

      ex6_plc_ladder: {
        version: "1.0",
        meta: {
          title: "6. Automação com CLP Ladder (Selo + TON 2s + CTU 3 Ciclos)",
          institution: "ElectroFluid Engenharia",
          author: "Eng. Automação",
          reviewer: "IEC 61131-3",
          date: today,
          revision: "Rev. 01",
          scale: "S/E",
          paperSize: "A4",
        },
        activeSheetId: "plc_s1",
        sheets: [
          {
            id: "plc_s1",
            name: "Folha 1 - CLP & Eletropneumática",
            components: [
              { id: "pl_24", type: "el_src_24v", tag: "+24V", x: 120, y: 60, rotation: 0, flipX: false, props: {} },
              { id: "pl_0v", type: "el_src_0v", tag: "0V", x: 160, y: 200, rotation: 0, flipX: false, props: {} },
              { id: "pl_s1", type: "el_btn_no", tag: "S1", x: 200, y: 160, rotation: 0, flipX: false, props: {} },
              { id: "pl_s0", type: "el_btn_nc", tag: "S0", x: 240, y: 160, rotation: 0, flipX: false, props: {} },
              { id: "pl_1s1", type: "el_limit_no", tag: "1S1", x: 280, y: 160, rotation: 0, flipX: false, props: {} },
              { id: "pl_1s2", type: "el_limit_no", tag: "1S2", x: 320, y: 160, rotation: 0, flipX: false, props: {} },
              { id: "pl_cpu", type: "plc_compact", tag: "PLC1", x: 300, y: 340, rotation: 0, flipX: false, props: {} },
              { id: "pl_y1", type: "el_coil_y", tag: "Y1", x: 200, y: 500, rotation: 0, flipX: false, props: {} },
              { id: "pl_y2", type: "el_coil_y", tag: "Y2", x: 240, y: 500, rotation: 0, flipX: false, props: {} },
              { id: "pl_h2", type: "el_lamp", tag: "H2", x: 280, y: 500, rotation: 0, flipX: false, props: { color: "#f59e0b" } },
              { id: "pl_0v_b", type: "el_src_0v", tag: "0V", x: 200, y: 620, rotation: 0, flipX: false, props: {} },
              // Pneumática à direita
              { id: "pl_air", type: "pn_src", tag: "0Z1", x: 640, y: 520, rotation: 0, flipX: false, props: { pressureBar: 6.0 } },
              { id: "pl_v1", type: "pn_v52", tag: "1V1", x: 760, y: 400, rotation: 0, flipX: false, props: { leftActuation: "solenoid", rightActuation: "solenoid", leftTag: "Y1", rightTag: "Y2" } },
              { id: "pl_cyl", type: "pn_cyl_double", tag: "1A1", x: 780, y: 160, rotation: 0, flipX: false, props: { sensors: "1S1@0,1S2@100", strokeSpeed: 1.1 } },
            ],
            wires: [
              // Barramento +24V topo (y=100)
              { id: "plw1", domain: "electric", wireType: "command", points: [{ x: 120, y: 80 }, { x: 120, y: 260 }], from: { compId: "pl_24", portId: "P24" }, to: { compId: "pl_cpu", portId: "P24" } },
              { id: "plw2", domain: "electric", wireType: "command", points: [{ x: 120, y: 100 }, { x: 200, y: 100 }, { x: 200, y: 120 }], from: { compId: null, portId: null }, to: { compId: "pl_s1", portId: "3" } },
              { id: "plw3", domain: "electric", wireType: "command", points: [{ x: 200, y: 100 }, { x: 240, y: 100 }, { x: 240, y: 120 }], from: { compId: null, portId: null }, to: { compId: "pl_s0", portId: "1" } },
              { id: "plw4", domain: "electric", wireType: "command", points: [{ x: 240, y: 100 }, { x: 280, y: 100 }, { x: 280, y: 120 }], from: { compId: null, portId: null }, to: { compId: "pl_1s1", portId: "13" } },
              { id: "plw5", domain: "electric", wireType: "command", points: [{ x: 280, y: 100 }, { x: 320, y: 100 }, { x: 320, y: 120 }], from: { compId: null, portId: null }, to: { compId: "pl_1s2", portId: "13" } },
              // 0V do CLP e entradas I0.0..I0.3
              { id: "plw6", domain: "electric", wireType: "command", points: [{ x: 160, y: 180 }, { x: 160, y: 260 }], from: { compId: "pl_0v", portId: "0V" }, to: { compId: "pl_cpu", portId: "0V" } },
              { id: "plw7", domain: "electric", wireType: "command", points: [{ x: 200, y: 200 }, { x: 200, y: 260 }], from: { compId: "pl_s1", portId: "4" }, to: { compId: "pl_cpu", portId: "I0.0" } },
              { id: "plw8", domain: "electric", wireType: "command", points: [{ x: 240, y: 200 }, { x: 240, y: 260 }], from: { compId: "pl_s0", portId: "2" }, to: { compId: "pl_cpu", portId: "I0.1" } },
              { id: "plw9", domain: "electric", wireType: "command", points: [{ x: 280, y: 200 }, { x: 280, y: 260 }], from: { compId: "pl_1s1", portId: "14" }, to: { compId: "pl_cpu", portId: "I0.2" } },
              { id: "plw10", domain: "electric", wireType: "command", points: [{ x: 320, y: 200 }, { x: 320, y: 260 }], from: { compId: "pl_1s2", portId: "14" }, to: { compId: "pl_cpu", portId: "I0.3" } },
              // Saídas Q0.0..Q0.2 -> Y1, Y2, H2 -> 0V
              { id: "plw11", domain: "electric", wireType: "command", points: [{ x: 200, y: 420 }, { x: 200, y: 460 }], from: { compId: "pl_cpu", portId: "Q0.0" }, to: { compId: "pl_y1", portId: "A1" } },
              { id: "plw12", domain: "electric", wireType: "command", points: [{ x: 240, y: 420 }, { x: 240, y: 460 }], from: { compId: "pl_cpu", portId: "Q0.1" }, to: { compId: "pl_y2", portId: "A1" } },
              { id: "plw13", domain: "electric", wireType: "command", points: [{ x: 280, y: 420 }, { x: 280, y: 460 }], from: { compId: "pl_cpu", portId: "Q0.2" }, to: { compId: "pl_h2", portId: "X1" } },
              { id: "plw14", domain: "electric", wireType: "command", points: [{ x: 200, y: 540 }, { x: 200, y: 600 }], from: { compId: "pl_y1", portId: "A2" }, to: { compId: "pl_0v_b", portId: "0V" } },
              { id: "plw15", domain: "electric", wireType: "command", points: [{ x: 240, y: 540 }, { x: 240, y: 600 }, { x: 200, y: 600 }], from: { compId: "pl_y2", portId: "A2" }, to: { compId: null, portId: null } },
              { id: "plw16", domain: "electric", wireType: "command", points: [{ x: 280, y: 540 }, { x: 280, y: 600 }, { x: 240, y: 600 }], from: { compId: "pl_h2", portId: "X2" }, to: { compId: null, portId: null } },
              // Pneumática
              { id: "plw17", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 640, y: 500 }, { x: 760, y: 500 }, { x: 760, y: 440 }], from: { compId: "pl_air", portId: "1" }, to: { compId: "pl_v1", portId: "1" } },
              { id: "plw18", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 740, y: 360 }, { x: 740, y: 280 }, { x: 720, y: 280 }, { x: 720, y: 200 }], from: { compId: "pl_v1", portId: "4" }, to: { compId: "pl_cyl", portId: "A" } },
              { id: "plw19", domain: "pneumatic", wireType: "pneumatic", points: [{ x: 780, y: 360 }, { x: 780, y: 280 }, { x: 800, y: 280 }, { x: 800, y: 200 }], from: { compId: "pl_v1", portId: "2" }, to: { compId: "pl_cyl", portId: "B" } },
            ],
            junctions: [
              { id: "plj1", x: 120, y: 100, domain: "electric" },
              { id: "plj2", x: 200, y: 100, domain: "electric" },
              { id: "plj3", x: 240, y: 100, domain: "electric" },
              { id: "plj4", x: 280, y: 100, domain: "electric" },
              { id: "plj5", x: 200, y: 600, domain: "electric" },
              { id: "plj6", x: 240, y: 600, domain: "electric" },
            ],
            texts: [
              { id: "plt1", x: 520, y: 60, text: "CLP + LADDER: DUPLO CLIQUE NO CLP PARA VER O PROGRAMA", fontSize: 12 },
              { id: "plt2", x: 520, y: 80, text: "PLAY + APERTE S1 -> TON 2s -> 3 CICLOS (CTU C0) -> LIGA H2", fontSize: 11 },
            ],
          },
        ],
        ladder: {
          rungs: [
            {
              id: "r1",
              comment: "Selo de ciclo automático (I0.0 Liga, I0.1 Para, C0 Meta 3 ciclos)",
              branches: [
                [
                  { type: "XIC", address: "I0.0" },
                  { type: "XIC", address: "I0.1" },
                  { type: "XIO", address: "C0" },
                ],
                [
                  { type: "XIC", address: "M0.0" },
                  { type: "XIC", address: "I0.1" },
                  { type: "XIO", address: "C0" },
                ],
              ],
              output: { type: "OTE", address: "M0.0", preset: 0 },
            },
            {
              id: "r2",
              comment: "Temporizador 2s com cilindro recuado (1S1 = I0.2)",
              branches: [
                [
                  { type: "XIC", address: "M0.0" },
                  { type: "XIC", address: "I0.2" },
                ],
              ],
              output: { type: "TON", address: "T0", preset: 2000 },
            },
            {
              id: "r3",
              comment: "Liga solenoide avanço Y1 (Q0.0) após TON 2s",
              branches: [
                [
                  { type: "XIC", address: "M0.0" },
                  { type: "XIC", address: "T0" },
                ],
              ],
              output: { type: "OTL", address: "Q0.0", preset: 0 },
            },
            {
              id: "r4",
              comment: "Desliga Y1 quando atinge fim de curso 1S2 (I0.3)",
              branches: [[{ type: "XIC", address: "I0.3" }]],
              output: { type: "OTU", address: "Q0.0", preset: 0 },
            },
            {
              id: "r5",
              comment: "Aciona retorno Y2 (Q0.1) ao atingir 1S2",
              branches: [
                [
                  { type: "XIC", address: "M0.0" },
                  { type: "XIC", address: "I0.3" },
                ],
              ],
              output: { type: "OTE", address: "Q0.1", preset: 0 },
            },
            {
              id: "r6",
              comment: "Contador de 3 ciclos completos (CTU C0)",
              branches: [
                [
                  { type: "XIC", address: "M0.0" },
                  { type: "XIC", address: "I0.3" },
                ],
              ],
              output: { type: "CTU", address: "C0", preset: 3 },
            },
            {
              id: "r7",
              comment: "Sinaliza conclusão de 3 ciclos em Q0.2 (H2)",
              branches: [[{ type: "XIC", address: "C0" }]],
              output: { type: "OTE", address: "Q0.2", preset: 0 },
            },
          ],
        },
        bomSpecs: {},
      },

      ex7_weg_vfd: {
        version: "1.0",
        meta: {
          title: "7. Inversor de Frequência WEG CFW300 + Potenciômetro + Motor 3~",
          institution: "ElectroFluid Engenharia",
          author: "Eng. Automação",
          reviewer: "IEC 60617 / WEG",
          date: today,
          revision: "Rev. 01",
          scale: "S/E",
          paperSize: "A4",
        },
        activeSheetId: "vfd_s1",
        sheets: [
          {
            id: "vfd_s1",
            name: "Folha 1 - Acionamento WEG VFD",
            components: [
              { id: "v_x1", type: "el_src_3p", tag: "X1", x: 360, y: 100, rotation: 0, flipX: false, props: { voltage: "380V 3~ 60Hz" } },
              { id: "v_q1", type: "el_brk_3p", tag: "Q1", x: 360, y: 200, rotation: 0, flipX: false, props: { closed: true } },
              {
                id: "v_u1",
                type: "el_vfd_weg",
                tag: "U1",
                x: 380,
                y: 400,
                rotation: 0,
                flipX: false,
                props: {
                  model: "CFW300",
                  refSource: "AI1",
                  direction: "CW",
                  hmiRun: false,
                  hmiFreqHz: 45.0,
                  p100AccelSec: 2.0,
                  p101DecelSec: 2.0,
                  p102Accel2Sec: 5.0,
                  p103Decel2Sec: 5.0,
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
                },
              },
              { id: "v_m1", type: "el_motor_3p", tag: "M1", x: 360, y: 640, rotation: 0, flipX: false, props: { powerKw: "3.0 kW", nomRpm: 1750 } },
              { id: "v_pe", type: "el_src_pe", tag: "PE", x: 440, y: 600, rotation: 0, flipX: false, props: {} },
              { id: "v_s1", type: "el_sel_switch", tag: "S1", x: 140, y: 380, rotation: 0, flipX: false, props: { latched: false, description: "Habilita Gira/Para (1:DI1 ↔ 5:GND)" } },
              { id: "v_s2", type: "el_sel_switch", tag: "S2", x: 200, y: 500, rotation: 0, flipX: false, props: { latched: false, description: "Reversão de Sentido (2:DI2 ↔ 5:GND)" } },
              { id: "v_rp1", type: "el_potentiometer", tag: "RP1", x: 660, y: 340, rotation: 0, flipX: false, props: { valuePct: 50, signalMode: "0-10V" } },
              { id: "v_24", type: "el_src_24v", tag: "+24V", x: 540, y: 480, rotation: 0, flipX: false, props: {} },
              { id: "v_h1", type: "el_lamp", tag: "H1", x: 600, y: 580, rotation: 0, flipX: false, props: { color: "#22c55e", description: "Sinalização Inversor Em Execução (12:DO1-NA)" } },
              { id: "v_h2", type: "el_lamp", tag: "H2", x: 700, y: 580, rotation: 0, flipX: false, props: { color: "#f59e0b", description: "Sinalização Inversor Parado / NF (10:DO1-NF)" } },
              { id: "v_0v", type: "el_src_0v", tag: "0V", x: 600, y: 680, rotation: 0, flipX: false, props: {} },
            ],
            wires: [
              // Alimentação Trifásica X1 -> Q1 -> U1
              { id: "vw1", domain: "electric", wireType: "power", points: [{ x: 340, y: 120 }, { x: 340, y: 160 }], from: { compId: "v_x1", portId: "L1" }, to: { compId: "v_q1", portId: "1" } },
              { id: "vw2", domain: "electric", wireType: "power", points: [{ x: 360, y: 120 }, { x: 360, y: 160 }], from: { compId: "v_x1", portId: "L2" }, to: { compId: "v_q1", portId: "3" } },
              { id: "vw3", domain: "electric", wireType: "power", points: [{ x: 380, y: 120 }, { x: 380, y: 160 }], from: { compId: "v_x1", portId: "L3" }, to: { compId: "v_q1", portId: "5" } },
              { id: "vw4", domain: "electric", wireType: "power", points: [{ x: 340, y: 240 }, { x: 340, y: 300 }], from: { compId: "v_q1", portId: "2" }, to: { compId: "v_u1", portId: "L1" } },
              { id: "vw5", domain: "electric", wireType: "power", points: [{ x: 360, y: 240 }, { x: 360, y: 300 }], from: { compId: "v_q1", portId: "4" }, to: { compId: "v_u1", portId: "L2" } },
              { id: "vw6", domain: "electric", wireType: "power", points: [{ x: 380, y: 240 }, { x: 380, y: 300 }], from: { compId: "v_q1", portId: "6" }, to: { compId: "v_u1", portId: "L3" } },
              { id: "vw7", domain: "electric", wireType: "power", points: [{ x: 400, y: 120 }, { x: 420, y: 120 }, { x: 420, y: 280 }, { x: 400, y: 280 }, { x: 400, y: 300 }], from: { compId: "v_x1", portId: "PE" }, to: { compId: "v_u1", portId: "PE" } },
              // Saída U/V/W -> Motor M1 + Terra PE
              { id: "vw8", domain: "electric", wireType: "power", points: [{ x: 340, y: 500 }, { x: 340, y: 600 }], from: { compId: "v_u1", portId: "U" }, to: { compId: "v_m1", portId: "U1" } },
              { id: "vw9", domain: "electric", wireType: "power", points: [{ x: 360, y: 500 }, { x: 360, y: 600 }], from: { compId: "v_u1", portId: "V" }, to: { compId: "v_m1", portId: "V1" } },
              { id: "vw10", domain: "electric", wireType: "power", points: [{ x: 380, y: 500 }, { x: 380, y: 600 }], from: { compId: "v_u1", portId: "W" }, to: { compId: "v_m1", portId: "W1" } },
              { id: "vw11", domain: "electric", wireType: "power", points: [{ x: 440, y: 580 }, { x: 400, y: 580 }, { x: 400, y: 600 }], from: { compId: "v_pe", portId: "PE" }, to: { compId: "v_m1", portId: "PE" } },
              // Entradas Digitais CFW300 (5:GND -> S1 -> 1:DI1, S2 -> 2:DI2)
              { id: "vw12", domain: "electric", wireType: "command", points: [{ x: 280, y: 420 }, { x: 140, y: 420 }], from: { compId: "v_u1", portId: "GND" }, to: { compId: "v_s1", portId: "4" } },
              { id: "vw13", domain: "electric", wireType: "command", points: [{ x: 220, y: 420 }, { x: 220, y: 460 }, { x: 200, y: 460 }], from: { compId: null, portId: null }, to: { compId: "v_s2", portId: "3" } },
              { id: "vw14", domain: "electric", wireType: "command", points: [{ x: 140, y: 340 }, { x: 280, y: 340 }], from: { compId: "v_s1", portId: "3" }, to: { compId: "v_u1", portId: "DI1" } },
              { id: "vw15", domain: "electric", wireType: "command", points: [{ x: 200, y: 540 }, { x: 200, y: 560 }, { x: 260, y: 560 }, { x: 260, y: 360 }, { x: 280, y: 360 }], from: { compId: "v_s2", portId: "4" }, to: { compId: "v_u1", portId: "DI2" } },
              // Potenciômetro Analógico (9:+10V / 8:AI1(V) / 7:GND)
              { id: "vw16", domain: "electric", wireType: "command", points: [{ x: 480, y: 380 }, { x: 540, y: 380 }, { x: 540, y: 400 }, { x: 740, y: 400 }, { x: 740, y: 280 }, { x: 660, y: 280 }, { x: 660, y: 300 }], from: { compId: "v_u1", portId: "P10V" }, to: { compId: "v_rp1", portId: "P10V" } },
              { id: "vw17", domain: "electric", wireType: "command", points: [{ x: 480, y: 340 }, { x: 580, y: 340 }, { x: 580, y: 380 }, { x: 660, y: 380 }], from: { compId: "v_u1", portId: "GND_A" }, to: { compId: "v_rp1", portId: "GND" } },
              { id: "vw18", domain: "electric", wireType: "command", points: [{ x: 700, y: 340 }, { x: 720, y: 340 }, { x: 720, y: 260 }, { x: 560, y: 260 }, { x: 560, y: 360 }, { x: 480, y: 360 }], from: { compId: "v_rp1", portId: "AI1" }, to: { compId: "v_u1", portId: "AI1" } },
              // Relé DO1 (11:DO1-C comuta 12:DO1-NA -> H1 e 10:DO1-NF -> H2)
              { id: "vw19", domain: "electric", wireType: "command", points: [{ x: 540, y: 500 }, { x: 520, y: 500 }, { x: 520, y: 440 }, { x: 480, y: 440 }], from: { compId: "v_24", portId: "P24" }, to: { compId: "v_u1", portId: "DO1_C" } },
              { id: "vw20", domain: "electric", wireType: "command", points: [{ x: 480, y: 460 }, { x: 500, y: 460 }, { x: 500, y: 520 }, { x: 600, y: 520 }, { x: 600, y: 540 }], from: { compId: "v_u1", portId: "DO1_NA" }, to: { compId: "v_h1", portId: "X1" } },
              { id: "vw21", domain: "electric", wireType: "command", points: [{ x: 480, y: 420 }, { x: 700, y: 420 }, { x: 700, y: 540 }], from: { compId: "v_u1", portId: "DO1_NF" }, to: { compId: "v_h2", portId: "X1" } },
              { id: "vw22", domain: "electric", wireType: "command", points: [{ x: 600, y: 620 }, { x: 600, y: 660 }], from: { compId: "v_h1", portId: "X2" }, to: { compId: "v_0v", portId: "0V" } },
              { id: "vw23", domain: "electric", wireType: "command", points: [{ x: 700, y: 620 }, { x: 700, y: 640 }, { x: 600, y: 640 }], from: { compId: "v_h2", portId: "X2" }, to: { compId: null, portId: null } },
            ],
            junctions: [
              { id: "vj1", x: 220, y: 420, domain: "electric" },
              { id: "vj2", x: 600, y: 640, domain: "electric" },
            ],
            texts: [
              { id: "vt1", x: 100, y: 55, text: "WEG CFW300 (BORNES 1–12) — PLAY + FECHE S1 (GIRA/PARA) E AJUSTE RP1 (0–10V)", fontSize: 12 },
              { id: "vt2", x: 60, y: 700, text: "Relé DO1: H1 (12:NA) Run | H2 (10:NF) Parado", fontSize: 11 },
            ],
          },
        ],
        ladder: { rungs: [] },
        bomSpecs: {},
      },
    };
  }

  // ==================== CONTROLADOR DE INTERFACE (window.UI) ====================

  const THEME_STORAGE_KEY = "efcad_theme_v1";

  const UI = {
    examples: buildExamples(),
    collapsedGroups: new Set(),
    _panelCollapsed: { left: false, right: false },
    activeDrawerTab: "trajeto",
    _memoryTheme: "dark",
    currentTheme: "dark",

    getSavedTheme() {
      try {
        if (window.localStorage) {
          const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
          if (saved === "light" || saved === "dark") {
            this._memoryTheme = saved;
            return saved;
          }
        }
      } catch (_err) {
        // Fallback seguro em memória quando localStorage é bloqueado em modo file://
      }
      return this._memoryTheme === "light" ? "light" : "dark";
    },

    applyTheme(theme, persist = true) {
      const normalized = theme === "light" ? "light" : "dark";
      this.currentTheme = normalized;
      this._memoryTheme = normalized;

      if (persist) {
        try {
          if (window.localStorage) {
            window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
          }
        } catch (_err) {
          // Ignora bloqueio de storage no modo file:// mantendo fallback em memória
        }
      }

      if (document.documentElement && typeof document.documentElement.setAttribute === "function") {
        document.documentElement.setAttribute("data-theme", normalized);
      }
      if (document.body && typeof document.body.setAttribute === "function") {
        document.body.setAttribute("data-theme", normalized);
      }

      const btnDark = document.getElementById("btn-theme-dark");
      const btnLight = document.getElementById("btn-theme-light");
      if (btnDark) {
        btnDark.classList.toggle("active", normalized === "dark");
        if (typeof btnDark.setAttribute === "function") {
          btnDark.setAttribute("aria-pressed", normalized === "dark" ? "true" : "false");
        }
      }
      if (btnLight) {
        btnLight.classList.toggle("active", normalized === "light");
        if (typeof btnLight.setAttribute === "function") {
          btnLight.setAttribute("aria-pressed", normalized === "light" ? "true" : "false");
        }
      }

      if (window.SIM && window.SIM.simState && window.SIM.simState.stepHistory && window.SIM.simState.stepHistory.length >= 2) {
        this.renderStepChart();
      }
    },

    init() {
      if (this._initialized) return;
      this._initialized = true;
      this.applyTheme(this.getSavedTheme(), false);
      this._bindTopbar();
      this._bindPanelToggles();
      this._bindDrawerAndStatus();
      this._bindModals();
      this.renderLibrary("");
      this.renderSheetTabs();
      this.renderInspector();
      this.syncToolbarState();

      if (window.CAD) {
        window.CAD.onChange((ev) => {
          if (ev === "selection" || ev === "project_loaded" || ev === "history" || ev === "sheet_changed") {
            this.renderInspector();
          }
          if (ev === "sheet_changed" || ev === "project_loaded" || ev === "history") {
            this.renderSheetTabs();
          }
          if (ev === "tool" || ev === "snap") {
            this.syncToolbarState();
          }
        });
      }

      if (window.SIM) {
        window.SIM.onUpdate((kind) => {
          this.updateSimUI(kind);
        });
      }
    },

    // ==================== TOPBAR & MENUS ====================

    _bindTopbar() {
      // Dropdowns
      document.querySelectorAll(".dropdown").forEach((dd) => {
        const trigger = dd.querySelector(".menu-trigger");
        if (!trigger) return;
        trigger.addEventListener("click", (e) => {
          e.stopPropagation();
          const wasOpen = dd.classList.contains("open");
          this._closeAllDropdowns();
          if (!wasOpen) {
            dd.classList.add("open");
            trigger.setAttribute("aria-expanded", "true");
          }
        });
      });

      document.addEventListener("click", () => this._closeAllDropdowns());

      // Arquivo
      document.getElementById("btn-new").addEventListener("click", () => {
        this._closeAllDropdowns();
        window.SIM.stop();
        window.CAD.newProject();
      });

      const fileInput = document.getElementById("file-open-input");
      document.getElementById("btn-open").addEventListener("click", () => {
        this._closeAllDropdowns();
        fileInput.click();
      });
      fileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(String(reader.result));
            window.SIM.stop();
            window.CAD.loadProject(data);
          } catch (err) {
            this.showBanner("Arquivo inválido", "Não foi possível ler o projeto .efcad: " + err.message);
          }
        };
        reader.readAsText(file);
        fileInput.value = "";
      });

      document.getElementById("btn-save").addEventListener("click", () => {
        this._closeAllDropdowns();
        this.saveProjectFile();
      });
      document.getElementById("btn-export-pdf").addEventListener("click", () => {
        this._closeAllDropdowns();
        this.exportPDF();
      });
      document.getElementById("btn-export-svg").addEventListener("click", () => {
        this._closeAllDropdowns();
        this.exportSVG();
      });
      document.getElementById("btn-export-png").addEventListener("click", () => {
        this._closeAllDropdowns();
        this.exportPNG();
      });
      document.getElementById("btn-export-bom").addEventListener("click", () => {
        this._closeAllDropdowns();
        this.exportBOMCsv();
      });

      // Editar
      document.getElementById("btn-undo").addEventListener("click", () => {
        this._closeAllDropdowns();
        window.CAD.undo();
      });
      document.getElementById("btn-redo").addEventListener("click", () => {
        this._closeAllDropdowns();
        window.CAD.redo();
      });
      document.getElementById("btn-rotate").addEventListener("click", () => {
        this._closeAllDropdowns();
        window.CAD.rotateSelection(90);
      });
      document.getElementById("btn-flip").addEventListener("click", () => {
        this._closeAllDropdowns();
        window.CAD.flipSelection();
      });
      document.getElementById("btn-duplicate").addEventListener("click", () => {
        this._closeAllDropdowns();
        window.CAD.duplicateSelection();
      });
      document.getElementById("btn-delete").addEventListener("click", () => {
        this._closeAllDropdowns();
        window.CAD.deleteSelection();
      });
      document.getElementById("btn-run-erc").addEventListener("click", () => {
        this._closeAllDropdowns();
        this.runERCAndOpen();
      });

      // Exemplos
      document.querySelectorAll("#examples-menu [data-example]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this._closeAllDropdowns();
          this.loadExample(btn.dataset.example);
        });
      });

      // Ferramentas
      document.querySelectorAll(".tool-btn[data-tool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.CAD.setTool(btn.dataset.tool);
        });
      });

      // Simulação
      document.getElementById("sim-play").addEventListener("click", () => window.SIM.start());
      document.getElementById("sim-pause").addEventListener("click", () => window.SIM.pause());
      document.getElementById("sim-step").addEventListener("click", () => window.SIM.stepOnce());
      document.getElementById("sim-stop").addEventListener("click", () => {
        window.SIM.stop();
        this.hideBanner();
      });
      document.getElementById("sim-speed").addEventListener("change", (e) => {
        window.SIM.setSpeed(e.target.value);
      });

      // Botões de Modais e Seletor de Tema
      const btnThemeDark = document.getElementById("btn-theme-dark");
      const btnThemeLight = document.getElementById("btn-theme-light");
      if (btnThemeDark) {
        btnThemeDark.addEventListener("click", () => this.applyTheme("dark", true));
      }
      if (btnThemeLight) {
        btnThemeLight.addEventListener("click", () => this.applyTheme("light", true));
      }

      document.getElementById("btn-open-ladder").addEventListener("click", () => this.openModal("modal-ladder"));
      document.getElementById("btn-open-bom").addEventListener("click", () => this.openModal("modal-bom"));
      document.getElementById("btn-open-titleblock").addEventListener("click", () => this.openModal("modal-titleblock"));

      // Busca na biblioteca
      document.getElementById("lib-search").addEventListener("input", (e) => {
        this.renderLibrary(e.target.value);
      });
    },

    _closeAllDropdowns() {
      document.querySelectorAll(".dropdown.open").forEach((dd) => {
        dd.classList.remove("open");
        const trig = dd.querySelector(".menu-trigger");
        if (trig) trig.setAttribute("aria-expanded", "false");
      });
    },

    syncToolbarState() {
      const tool = window.CAD ? window.CAD.tool : "select";
      document.querySelectorAll(".tool-btn[data-tool]").forEach((btn) => {
        const active = btn.dataset.tool === tool;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      const toolLabels = {
        select: "Selecionar",
        wire_electric: "Fio Elétrico",
        wire_pneumatic: "Tubo Pneumático",
        wire_hydraulic: "Mangueira Hidráulica",
        text: "Texto Técnico",
        pan: "Pan",
        place: "Inserir Símbolo",
      };
      const stTool = document.getElementById("status-tool");
      if (stTool) stTool.textContent = "Ferramenta: " + (toolLabels[tool] || tool);

      const snapBtn = document.getElementById("btn-toggle-snap");
      if (snapBtn && window.CAD) {
        snapBtn.classList.toggle("active", window.CAD.snapEnabled);
        snapBtn.setAttribute("aria-pressed", window.CAD.snapEnabled ? "true" : "false");
        snapBtn.textContent = `Snap: ${window.CAD.snapEnabled ? "ON" : "OFF"}`;
      }
      const gridBtn = document.getElementById("btn-toggle-grid");
      if (gridBtn && window.CAD) {
        gridBtn.classList.toggle("active", window.CAD.showGrid);
        gridBtn.setAttribute("aria-pressed", window.CAD.showGrid ? "true" : "false");
        gridBtn.textContent = `Grade: ${window.CAD.showGrid ? "ON" : "OFF"}`;
      }

      const activePlaceType = window.CAD && window.CAD.tool === "place" ? window.CAD.placeType : null;
      document.querySelectorAll(".lib-item[data-symbol-id]").forEach((card) => {
        card.classList.toggle("active-place", !!activePlaceType && card.dataset.symbolId === activePlaceType);
      });
    },

    loadExample(key) {
      const ex = this.examples[key];
      if (!ex) return;
      window.SIM.stop();
      this.hideBanner();
      window.CAD.loadProject(ex);
    },

    // ==================== MINIMIZAR / REABRIR PAINÉIS LATERAIS ====================

    _bindPanelToggles() {
      const bindSide = (side, collapseId, reopenId) => {
        const colBtn = document.getElementById(collapseId);
        const reoBtn = document.getElementById(reopenId);
        if (colBtn) {
          colBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.setPanelCollapsed(side, true);
          });
        }
        if (reoBtn) {
          reoBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.setPanelCollapsed(side, false);
          });
        }
      };

      bindSide("left", "btn-collapse-left", "btn-reopen-left");
      bindSide("right", "btn-collapse-right", "btn-reopen-right");
      this.setPanelCollapsed("left", false, true);
      this.setPanelCollapsed("right", false, true);
    },

    setPanelCollapsed(side, collapsed, skipFit) {
      const isLeft = side === "left";
      const panel = document.getElementById(isLeft ? "left-panel" : "right-panel");
      const reopenBtn = document.getElementById(isLeft ? "btn-reopen-left" : "btn-reopen-right");
      const collapseBtn = document.getElementById(isLeft ? "btn-collapse-left" : "btn-collapse-right");
      const isCollapsed = !!collapsed;
      this._panelCollapsed[side] = isCollapsed;

      if (panel) {
        panel.classList.toggle("collapsed", isCollapsed);
        panel.hidden = isCollapsed;
      }
      if (reopenBtn) {
        reopenBtn.hidden = !isCollapsed;
      }
      if (collapseBtn) {
        collapseBtn.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
      }

      if (!skipFit && window.CAD && typeof window.CAD.fitToScreen === "function") {
        if (typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(() => window.CAD.fitToScreen());
        } else {
          window.CAD.fitToScreen();
        }
      }
    },

    // ==================== BIBLIOTECA LATERAL ====================

    renderLibrary(query) {
      const container = document.getElementById("lib-categories");
      if (!container || !window.SYMBOLS) return;
      const q = (query || "").trim().toLowerCase();

      const order = ["Elétrica Potência", "Elétrica Comando", "Pneumática", "Hidráulica", "CLP"];
      const groups = {};
      order.forEach((cat) => (groups[cat] = []));

      Object.values(window.SYMBOLS).forEach((def) => {
        const hay = `${def.name} ${def.category} ${def.tagPrefix} ${def.standard} ${def.id}`.toLowerCase();
        if (q && !hay.includes(q)) return;
        if (!groups[def.category]) groups[def.category] = [];
        groups[def.category].push(def);
      });

      container.innerHTML = "";
      Object.entries(groups).forEach(([cat, items]) => {
        if (!items.length) return;
        const isCollapsed = this.collapsedGroups.has(cat) && !q;
        const groupEl = document.createElement("div");
        groupEl.className = "lib-group" + (isCollapsed ? " collapsed" : "");
        groupEl.dataset.category = cat;

        const hdr = document.createElement("button");
        hdr.type = "button";
        hdr.className = "lib-group-header";
        hdr.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
        hdr.innerHTML = `<span>${esc(cat)}</span><span class="lib-group-meta"><span class="lib-group-count">${items.length}</span><span class="lib-group-chevron" aria-hidden="true">${isCollapsed ? "▸" : "▾"}</span></span>`;
        hdr.addEventListener("click", () => {
          if (this.collapsedGroups.has(cat)) this.collapsedGroups.delete(cat);
          else this.collapsedGroups.add(cat);
          const nowCollapsed = groupEl.classList.toggle("collapsed");
          hdr.setAttribute("aria-expanded", nowCollapsed ? "false" : "true");
          const chev = hdr.querySelector(".lib-group-chevron");
          if (chev) chev.textContent = nowCollapsed ? "▸" : "▾";
        });

        const grid = document.createElement("div");
        grid.className = "lib-group-grid";

        items.forEach((def) => {
          const card = document.createElement("button");
          card.type = "button";
          card.className = "lib-item";
          card.dataset.symbolId = def.id;
          card.draggable = true;
          card.title = `${def.name} (${def.standard})`;

          const w = Math.max(60, def.width || 60);
          const h = Math.max(60, def.height || 60);
          const pad = 16;
          const dummy = { id: "thumb", type: def.id, tag: def.tagPrefix, x: 0, y: 0, rotation: 0, flipX: false, props: def.defaultProps || {} };

          card.innerHTML = `
            <div class="lib-item-thumb">
              <svg viewBox="${-w / 2 - pad} ${-h / 2 - pad} ${w + pad * 2} ${h + pad * 2}">
                ${def.render(dummy, null)}
              </svg>
            </div>
            <span class="lib-item-name">${esc(def.name)}</span>
          `;

          card.addEventListener("dragstart", (e) => {
            if (e.dataTransfer) {
              e.dataTransfer.setData("text/plain", def.id);
              e.dataTransfer.effectAllowed = "copy";
            }
          });
          card.addEventListener("click", () => {
            window.CAD.setTool("place", def.id);
          });

          grid.appendChild(card);
        });

        groupEl.appendChild(hdr);
        groupEl.appendChild(grid);
        container.appendChild(groupEl);
      });

      if (!container.children.length && q) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.style.padding = "14px 8px";
        empty.style.textAlign = "center";
        empty.textContent = `Nenhum símbolo encontrado para "${query}".`;
        container.appendChild(empty);
      }
    },

    // ==================== INSPETOR CONTEXTUAL ====================

    renderInspector() {
      const titleEl = document.getElementById("inspector-title");
      const subEl = document.getElementById("inspector-subtitle");
      const bodyEl = document.getElementById("inspector-body");
      if (!bodyEl || !window.CAD) return;

      const sh = window.CAD.getActiveSheet();
      const selIds = Array.from(window.CAD.selectedIds);

      if (selIds.length === 0) {
        titleEl.textContent = sh.name;
        subEl.textContent = `${sh.components.length} componentes • ${sh.wires.length} conexões`;
        bodyEl.innerHTML = `
          <div class="inspector-section">
            <div class="inspector-section-title">Propriedades da Folha</div>
            <div class="insp-field">
              <label for="insp-sheet-name">Nome da Folha</label>
              <input id="insp-sheet-name" type="text" value="${esc(sh.name)}" />
            </div>
            <div class="insp-row-2">
              <div class="insp-field">
                <label>Formato</label>
                <input type="text" value="${esc(window.CAD.project.meta.paperSize || "A4")}" disabled />
              </div>
              <div class="insp-field">
                <label>Componentes</label>
                <input type="text" value="${sh.components.length}" disabled />
              </div>
            </div>
          </div>
          <div class="inspector-section">
            <div class="inspector-section-title">Ações Rápidas</div>
            <div class="insp-actions">
              <button type="button" id="insp-btn-erc" class="insp-btn">Validar ERC</button>
              <button type="button" id="insp-btn-fit" class="insp-btn">Ajustar Tela</button>
              <button type="button" id="insp-btn-tb" class="insp-btn">Carimbo</button>
            </div>
          </div>
        `;
        bodyEl.querySelector("#insp-sheet-name").addEventListener("change", (e) => {
          window.CAD.renameSheet(sh.id, e.target.value);
        });
        bodyEl.querySelector("#insp-btn-erc").addEventListener("click", () => this.runERCAndOpen());
        bodyEl.querySelector("#insp-btn-fit").addEventListener("click", () => window.CAD.fitToScreen());
        bodyEl.querySelector("#insp-btn-tb").addEventListener("click", () => this.openModal("modal-titleblock"));
        return;
      }

      if (selIds.length > 1) {
        titleEl.textContent = `${selIds.length} itens selecionados`;
        subEl.textContent = "Edição em lote";
        bodyEl.innerHTML = `
          <div class="inspector-section">
            <div class="inspector-section-title">Transformações</div>
            <div class="insp-actions">
              <button type="button" id="insp-rot" class="insp-btn">Rotacionar 90°</button>
              <button type="button" id="insp-flip" class="insp-btn">Espelhar</button>
              <button type="button" id="insp-dup" class="insp-btn">Duplicar</button>
              <button type="button" id="insp-del" class="insp-btn danger">Excluir</button>
            </div>
          </div>
        `;
        bodyEl.querySelector("#insp-rot").addEventListener("click", () => window.CAD.rotateSelection(90));
        bodyEl.querySelector("#insp-flip").addEventListener("click", () => window.CAD.flipSelection());
        bodyEl.querySelector("#insp-dup").addEventListener("click", () => window.CAD.duplicateSelection());
        bodyEl.querySelector("#insp-del").addEventListener("click", () => window.CAD.deleteSelection());
        return;
      }

      const id = selIds[0];
      const comp = sh.components.find((c) => c.id === id);
      const textObj = !comp ? sh.texts.find((t) => t.id === id) : null;
      const wireObj = !comp && !textObj ? sh.wires.find((w) => w.id === id) : null;

      if (textObj) {
        titleEl.textContent = "Texto Técnico";
        subEl.textContent = "Anotação vetorial";
        bodyEl.innerHTML = `
          <div class="inspector-section">
            <div class="inspector-section-title">Conteúdo</div>
            <div class="insp-field">
              <label for="insp-txt-val">Texto</label>
              <input id="insp-txt-val" type="text" value="${esc(textObj.text)}" />
            </div>
            <div class="insp-field">
              <label for="insp-txt-sz">Tamanho (px)</label>
              <input id="insp-txt-sz" type="number" min="8" max="42" value="${Number(textObj.fontSize) || 13}" />
            </div>
            <div class="insp-actions">
              <button type="button" id="insp-del" class="insp-btn danger">Excluir Texto</button>
            </div>
          </div>
        `;
        bodyEl.querySelector("#insp-txt-val").addEventListener("input", (e) => {
          textObj.text = e.target.value;
          window.CAD.saveAutosave();
          window.CAD.render();
        });
        bodyEl.querySelector("#insp-txt-sz").addEventListener("change", (e) => {
          window.CAD.pushHistory();
          textObj.fontSize = Number(e.target.value) || 13;
          window.CAD.saveAutosave();
          window.CAD.render();
        });
        bodyEl.querySelector("#insp-del").addEventListener("click", () => window.CAD.deleteSelection());
        return;
      }

      if (wireObj) {
        const simMeta = this.getWireSimStatus(wireObj);
        titleEl.textContent = "Condutor / Tubulação";
        subEl.textContent = `Domínio: ${wireObj.domain}`;
        bodyEl.innerHTML = `
          <div class="inspector-section">
            <div class="inspector-section-title">Estado na Simulação</div>
            <div id="insp-sim-status" class="insp-sim-pill ${simMeta.cls}" data-wire-id="${esc(wireObj.id)}">${esc(simMeta.text)}</div>
          </div>
          <div class="inspector-section">
            <div class="inspector-section-title">Conexão</div>
            <div class="insp-field">
              <label>Domínio</label>
              <input type="text" value="${esc(wireObj.domain)}" disabled />
            </div>
            <div class="insp-field">
              <label>Vértices</label>
              <input type="text" value="${wireObj.points.length} pontos" disabled />
            </div>
            <div class="insp-actions">
              <button type="button" id="insp-del" class="insp-btn danger">Excluir Linha</button>
            </div>
          </div>
        `;
        bodyEl.querySelector("#insp-del").addEventListener("click", () => window.CAD.deleteSelection());
        return;
      }

      if (!comp) return;
      const def = window.SYMBOLS[comp.type];
      titleEl.textContent = comp.tag || def.name;
      subEl.textContent = `${def.name} (${def.standard})`;
      const props = comp.props || (comp.props = {});
      let specificHtml = "";

      if (comp.type === "el_potentiometer") {
        const sim = window.SIM ? window.SIM.simState : null;
        const st = sim && sim.compStates ? sim.compStates[comp.id] || {} : {};
        const pct = Math.max(0, Math.min(100, Number(st.valuePct !== undefined ? st.valuePct : props.valuePct ?? 50)));
        const sigMode = props.signalMode || "0-10V";
        const sigText =
          sigMode === "4-20mA"
            ? `${(4 + (pct / 100) * 16).toFixed(1)} mA`
            : sigMode === "0-20mA"
            ? `${((pct / 100) * 20).toFixed(1)} mA`
            : `${(pct / 10).toFixed(2)} V`;
        specificHtml += `
          <div class="vfd-pot-live" data-pot-readout="${esc(comp.id)}">
            <span>Referência Analógica</span>
            <span>${Math.round(pct)}% • ${sigText}</span>
          </div>
          <div class="insp-field">
            <label for="insp-pot-pct">Posição do Potenciômetro (%)</label>
            <input id="insp-pot-pct" type="range" min="0" max="100" step="1" value="${Math.round(pct)}" />
          </div>
          <div class="insp-row-2">
            <div class="insp-field">
              <label for="insp-pot-num">Valor (%)</label>
              <input id="insp-pot-num" type="number" min="0" max="100" step="1" value="${Math.round(pct)}" />
            </div>
            <div class="insp-field">
              <label for="insp-pot-mode">Escala Saída</label>
              <select id="insp-pot-mode">
                <option value="0-10V" ${sigMode === "0-10V" ? "selected" : ""}>0–10 V (Pino 8)</option>
                <option value="4-20mA" ${sigMode === "4-20mA" ? "selected" : ""}>4–20 mA (Pino 6)</option>
                <option value="0-20mA" ${sigMode === "0-20mA" ? "selected" : ""}>0–20 mA (Pino 6)</option>
              </select>
            </div>
          </div>
        `;
      }

      if (comp.type === "el_vfd_weg") {
        const sim = window.SIM ? window.SIM.simState : null;
        const st = sim && sim.compStates ? sim.compStates[comp.id] || {} : {};
        const model = props.model === "CFW08" ? "CFW08" : "CFW300";
        const refSrc = props.refSource || "AI1";
        const dir = props.direction === "CCW" ? "CCW" : "CW";
        const diSt = st.diStates || {};
        const vfdStatus = st.vfdStatus || "DESENERGIZADO";
        const freqVal = Number(st.outFreqHz || 0).toFixed(1);
        const rpmVal = Math.round(Number(st.rpm || 0));
        const currVal = Number(st.currentA || 0).toFixed(1);
        const ai1Txt = `${st.ai1SignalLabel || "0.00 V"} (${Math.round(Number(st.ai1RawPct || 0))}%)`;
        const doTxt = st.doActive ? "C↔NA (ON)" : "C↔NF (OFF)";
        const aiMode = props.ai1Mode === "4-20mA" || props.ai1Mode === "0-20mA" ? props.ai1Mode : "0-10V";

        const diOpts = (val) => `
          <option value="NONE" ${val === "NONE" ? "selected" : ""}>Sem Função</option>
          <option value="RUN_STOP" ${val === "RUN_STOP" ? "selected" : ""}>Habilita / Gira-Para</option>
          <option value="REV" ${val === "REV" ? "selected" : ""}>Sentido Horário/Anti-horário</option>
          <option value="FWD_ONLY" ${val === "FWD_ONLY" ? "selected" : ""}>Avanço (Horário)</option>
          <option value="REV_ONLY" ${val === "REV_ONLY" ? "selected" : ""}>Reverso (Anti-horário)</option>
          <option value="RESET" ${val === "RESET" ? "selected" : ""}>Reset de Falha</option>
          <option value="RAMP2" ${val === "RAMP2" ? "selected" : ""}>2ª Rampa</option>
          <option value="JOG" ${val === "JOG" ? "selected" : ""}>JOG</option>
          <option value="MS_B0" ${val === "MS_B0" ? "selected" : ""}>Multispeed Bit 0</option>
          <option value="MS_B1" ${val === "MS_B1" ? "selected" : ""}>Multispeed Bit 1</option>
        `;

        specificHtml += `
          <div class="insp-field">
            <label for="insp-vfd-model">Modelo WEG</label>
            <select id="insp-vfd-model">
              <option value="CFW300" ${model === "CFW300" ? "selected" : ""}>WEG CFW300 (Bornes 1–12 / L1–L3)</option>
              <option value="CFW08" ${model === "CFW08" ? "selected" : ""}>WEG CFW08 (R/S/T)</option>
            </select>
          </div>
          <div class="vfd-inspector-card" data-vfd-card="${esc(comp.id)}">
            <div class="vfd-readout-grid">
              <div class="vfd-readout-box">
                <span class="vfd-readout-lbl">P005 Saída</span>
                <span class="vfd-readout-val ${Number(freqVal) > 0.05 ? "on" : ""}" data-vfd-readout="freq">${freqVal} Hz</span>
              </div>
              <div class="vfd-readout-box">
                <span class="vfd-readout-lbl">Velocidade</span>
                <span class="vfd-readout-val ${rpmVal > 0 ? "on" : ""}" data-vfd-readout="rpm">${rpmVal} RPM</span>
              </div>
              <div class="vfd-readout-box">
                <span class="vfd-readout-lbl">Corrente</span>
                <span class="vfd-readout-val" data-vfd-readout="current">${currVal} A</span>
              </div>
              <div class="vfd-readout-box">
                <span class="vfd-readout-lbl">Status</span>
                <span class="vfd-readout-val ${st.fault ? "fault" : Number(freqVal) > 0.05 ? "on" : ""}" data-vfd-readout="status">${esc(vfdStatus)}</span>
              </div>
              <div class="vfd-readout-box">
                <span class="vfd-readout-lbl">Leitura AI1</span>
                <span class="vfd-readout-val" data-vfd-readout="ai1">${esc(ai1Txt)}</span>
              </div>
              <div class="vfd-readout-box">
                <span class="vfd-readout-lbl">Relé DO1</span>
                <span class="vfd-readout-val ${st.doActive ? "on" : ""}" data-vfd-readout="do1">${esc(doTxt)}</span>
              </div>
            </div>
          </div>

          <button type="button" id="insp-vfd-hmirun" class="vfd-hmi-btn ${props.hmiRun ? "active" : ""}">
            ${props.hmiRun ? "■ Parar Comando HMI (RUN=1)" : "▶ Ligar via Tecla HMI (RUN=0)"}
          </button>

          <div class="vfd-subgrid">
            <div class="insp-field">
              <label for="insp-vfd-ref">Fonte Referência</label>
              <select id="insp-vfd-ref">
                <option value="AI1" ${refSrc === "AI1" ? "selected" : ""}>AI1 (Potenc.)</option>
                <option value="HMI" ${refSrc === "HMI" ? "selected" : ""}>Teclado / HMI</option>
                <option value="MULTISPEED" ${refSrc === "MULTISPEED" ? "selected" : ""}>Multispeed (DI)</option>
              </select>
            </div>
            <div class="insp-field">
              <label for="insp-vfd-dir">Sentido de Giro</label>
              <select id="insp-vfd-dir">
                <option value="CW" ${dir === "CW" ? "selected" : ""}>Horário (CW)</option>
                <option value="CCW" ${dir === "CCW" ? "selected" : ""}>Anti-horário (CCW)</option>
              </select>
            </div>
          </div>

          <div class="insp-field">
            <label for="insp-vfd-hmifreq">Frequência Teclado / HMI (Hz)</label>
            <input id="insp-vfd-hmifreq" type="number" min="0" max="400" step="0.5" value="${Number(props.hmiFreqHz ?? 45)}" />
          </div>

          <div class="vfd-section-box">
            <div class="vfd-section-hdr"><span>Rampas & Limites de Frequência</span></div>
            <div class="vfd-subgrid">
              <div class="insp-field">
                <label for="insp-vfd-p133">P133 Freq. Mín (Hz)</label>
                <input id="insp-vfd-p133" type="number" min="0" max="120" step="0.5" value="${Number(props.p133MinHz ?? 3)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-p134">P134 Freq. Máx (Hz)</label>
                <input id="insp-vfd-p134" type="number" min="1" max="400" step="1" value="${Number(props.p134MaxHz ?? 60)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-p100">P100 Aceleração (s)</label>
                <input id="insp-vfd-p100" type="number" min="0.1" max="120" step="0.5" value="${Number(props.p100AccelSec ?? 3)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-p101">P101 Desacel. (s)</label>
                <input id="insp-vfd-p101" type="number" min="0.1" max="120" step="0.5" value="${Number(props.p101DecelSec ?? 3)}" />
              </div>
            </div>
          </div>

          <div class="vfd-section-box">
            <div class="vfd-section-hdr"><span>Entradas Digitais (Pinos 1–4 ↔ 5:GND)</span></div>
            <div class="vfd-di-row">
              <span class="vfd-di-led ${diSt.DI1 ? "on" : ""}" data-vfd-di="DI1">DI1:${diSt.DI1 ? 1 : 0}</span>
              <select id="insp-vfd-di1">${diOpts(props.di1Func || "RUN_STOP")}</select>
            </div>
            <div class="vfd-di-row">
              <span class="vfd-di-led ${diSt.DI2 ? "on" : ""}" data-vfd-di="DI2">DI2:${diSt.DI2 ? 1 : 0}</span>
              <select id="insp-vfd-di2">${diOpts(props.di2Func || "REV")}</select>
            </div>
            <div class="vfd-di-row">
              <span class="vfd-di-led ${diSt.DI3 ? "on" : ""}" data-vfd-di="DI3">DI3:${diSt.DI3 ? 1 : 0}</span>
              <select id="insp-vfd-di3">${diOpts(props.di3Func || "JOG")}</select>
            </div>
            <div class="vfd-di-row">
              <span class="vfd-di-led ${diSt.DI4 ? "on" : ""}" data-vfd-di="DI4">DI4:${diSt.DI4 ? 1 : 0}</span>
              <select id="insp-vfd-di4">${diOpts(props.di4Func || "RESET")}</select>
            </div>
          </div>

          <div class="vfd-section-box">
            <div class="vfd-section-hdr"><span>Entrada Analógica AI1 (Pinos 6–9)</span></div>
            <div class="insp-field">
              <label for="insp-vfd-ai1mode">Modo AI1 (Tensão Pino 8 / Corrente Pino 6)</label>
              <select id="insp-vfd-ai1mode">
                <option value="0-10V" ${aiMode === "0-10V" ? "selected" : ""}>Tensão 0–10 V (Pinos 8 + 7 GND + 9 +10V)</option>
                <option value="4-20mA" ${aiMode === "4-20mA" ? "selected" : ""}>Corrente 4–20 mA (Pinos 6 + 7 GND)</option>
                <option value="0-20mA" ${aiMode === "0-20mA" ? "selected" : ""}>Corrente 0–20 mA (Pinos 6 + 7 GND)</option>
              </select>
            </div>
            <div class="vfd-subgrid">
              <div class="insp-field">
                <label for="insp-vfd-gain">Ganho AI1</label>
                <input id="insp-vfd-gain" type="number" min="0.1" max="5" step="0.1" value="${Number(props.ai1Gain ?? 1)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-offset">Offset AI1 (%)</label>
                <input id="insp-vfd-offset" type="number" min="-50" max="50" step="1" value="${Number(props.ai1Offset ?? 0)}" />
              </div>
            </div>
          </div>

          <div class="vfd-section-box">
            <div class="vfd-section-hdr">
              <span>Saída a Relé DO1 (10-NF / 11-C / 12-NA)</span>
              <span class="vfd-do-pill ${st.doActive ? "on" : ""}" data-vfd-dopill>${st.doActive ? "NA FECHADO" : "NF FECHADO"}</span>
            </div>
            <div class="insp-field">
              <label for="insp-vfd-domode">Função de Acionamento DO1</label>
              <select id="insp-vfd-domode">
                <option value="RUN" ${(props.doMode || "RUN") === "RUN" ? "selected" : ""}>Em Execução (Run)</option>
                <option value="AT_SPEED" ${props.doMode === "AT_SPEED" ? "selected" : ""}>Frequência Alcançada (Em Velocidade)</option>
                <option value="READY" ${props.doMode === "READY" ? "selected" : ""}>Sem Falha (Pronto)</option>
                <option value="FAULT" ${props.doMode === "FAULT" ? "selected" : ""}>Em Falha</option>
              </select>
            </div>
          </div>

          <details class="vfd-details">
            <summary>Parâmetros Auxiliares (2ª Rampa, JOG, Multispeed, Nominal)</summary>
            <div class="vfd-subgrid">
              <div class="insp-field">
                <label for="insp-vfd-p102">P102 2ª Acel. (s)</label>
                <input id="insp-vfd-p102" type="number" min="0.1" max="120" step="0.5" value="${Number(props.p102Accel2Sec ?? 6)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-p103">P103 2ª Desac. (s)</label>
                <input id="insp-vfd-p103" type="number" min="0.1" max="120" step="0.5" value="${Number(props.p103Decel2Sec ?? 6)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-joghz">Freq. JOG (Hz)</label>
                <input id="insp-vfd-joghz" type="number" min="0.5" max="60" step="0.5" value="${Number(props.jogHz ?? 5)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-nomrpm">RPM Nominal</label>
                <input id="insp-vfd-nomrpm" type="number" min="300" max="3600" step="10" value="${Number(props.nomRpm ?? 1750)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-p121">P121 MS1 (Hz)</label>
                <input id="insp-vfd-p121" type="number" min="0" max="400" step="1" value="${Number(props.p121Hz ?? 15)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-p122">P122 MS2 (Hz)</label>
                <input id="insp-vfd-p122" type="number" min="0" max="400" step="1" value="${Number(props.p122Hz ?? 30)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-p123">P123 MS3 (Hz)</label>
                <input id="insp-vfd-p123" type="number" min="0" max="400" step="1" value="${Number(props.p123Hz ?? 45)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-p124">P124 MS4 (Hz)</label>
                <input id="insp-vfd-p124" type="number" min="0" max="400" step="1" value="${Number(props.p124Hz ?? 60)}" />
              </div>
              <div class="insp-field">
                <label for="insp-vfd-aomode">Referência AO1</label>
                <select id="insp-vfd-aomode">
                  <option value="FREQ" ${(props.aoMode || "FREQ") === "FREQ" ? "selected" : ""}>Frequência (Fs)</option>
                  <option value="CURRENT" ${props.aoMode === "CURRENT" ? "selected" : ""}>Corrente (A)</option>
                </select>
              </div>
            </div>
          </details>
        `;
      }

      if (props.presetMs !== undefined) {
        specificHtml += `
          <div class="insp-field">
            <label for="insp-presetMs">Tempo Preset (ms)</label>
            <input id="insp-presetMs" type="number" min="100" step="100" value="${Number(props.presetMs)}" />
          </div>
        `;
      }
      if (props.pressureBar !== undefined) {
        specificHtml += `
          <div class="insp-field">
            <label for="insp-pressureBar">Pressão (bar)</label>
            <input id="insp-pressureBar" type="number" min="0" max="300" step="0.5" value="${Number(props.pressureBar)}" />
          </div>
        `;
      }
      if (props.maxBar !== undefined) {
        specificHtml += `
          <div class="insp-field">
            <label for="insp-maxBar">Pressão Máx. Alívio (bar)</label>
            <input id="insp-maxBar" type="number" min="5" max="350" step="5" value="${Number(props.maxBar)}" />
          </div>
        `;
      }
      if (props.flowPct !== undefined) {
        specificHtml += `
          <div class="insp-field">
            <label for="insp-flowPct">Abertura de Fluxo (${Number(props.flowPct)}%)</label>
            <input id="insp-flowPct" type="range" min="5" max="100" step="5" value="${Number(props.flowPct)}" />
          </div>
        `;
      }
      if (props.color !== undefined) {
        specificHtml += `
          <div class="insp-field">
            <label for="insp-color">Cor do Sinaleiro</label>
            <select id="insp-color">
              <option value="#22c55e" ${props.color === "#22c55e" ? "selected" : ""}>Verde (Ligado)</option>
              <option value="#ef4444" ${props.color === "#ef4444" ? "selected" : ""}>Vermelho (Falha / Emerg.)</option>
              <option value="#f59e0b" ${props.color === "#f59e0b" ? "selected" : ""}>Âmbar (Alerta)</option>
              <option value="#38bdf8" ${props.color === "#38bdf8" ? "selected" : ""}>Azul (Pronto)</option>
            </select>
          </div>
        `;
      }
      if (props.sensors !== undefined) {
        specificHtml += `
          <div class="insp-field">
            <label for="insp-sensors">Régua de Sensores (TAG@%)</label>
            <input id="insp-sensors" type="text" value="${esc(props.sensors)}" placeholder="Ex: 1S1@0,1S2@100" />
          </div>
          <div class="insp-field">
            <label for="insp-strokeSpeed">Velocidade do Curso</label>
            <input id="insp-strokeSpeed" type="number" min="0.2" max="5" step="0.1" value="${Number(props.strokeSpeed ?? 1)}" />
          </div>
        `;
      }
      if (props.centerType !== undefined) {
        specificHtml += `
          <div class="insp-field">
            <label for="insp-centerType">Tipo de Centro</label>
            <select id="insp-centerType">
              <option value="closed" ${props.centerType === "closed" ? "selected" : ""}>Centro Fechado</option>
              <option value="open" ${props.centerType === "open" ? "selected" : ""}>Centro Aberto</option>
              ${comp.type === "hy_v43" ? `<option value="tandem" ${props.centerType === "tandem" ? "selected" : ""}>Centro Tandem (P→T)</option>` : ""}
            </select>
          </div>
        `;
      }
      if (props.leftActuation !== undefined) {
        const actOpts = (val) => `
          <option value="manual_btn" ${val === "manual_btn" ? "selected" : ""}>Botão Pulsador</option>
          <option value="manual_lever" ${val === "manual_lever" ? "selected" : ""}>Alavanca c/ Trava</option>
          <option value="solenoid" ${val === "solenoid" ? "selected" : ""}>Solenoide (TAG Y)</option>
          <option value="pneumatic_pilot" ${val === "pneumatic_pilot" ? "selected" : ""}>Piloto Pneumático</option>
          <option value="roller" ${val === "roller" ? "selected" : ""}>Rolete Mecânico (TAG S)</option>
          <option value="spring" ${val === "spring" ? "selected" : ""}>Mola de Retorno</option>
          <option value="none" ${val === "none" ? "selected" : ""}>Nenhum</option>
        `;
        specificHtml += `
          <div class="insp-field">
            <label for="insp-leftAct">Acionamento Esquerdo</label>
            <select id="insp-leftAct">${actOpts(props.leftActuation)}</select>
          </div>
          <div class="insp-field">
            <label for="insp-leftTag">TAG Vínculo Esquerdo</label>
            <input id="insp-leftTag" type="text" value="${esc(props.leftTag || "")}" placeholder="Ex: Y1 ou 1S1" />
          </div>
          <div class="insp-field">
            <label for="insp-rightAct">Acionamento Direito</label>
            <select id="insp-rightAct">${actOpts(props.rightActuation)}</select>
          </div>
          <div class="insp-field">
            <label for="insp-rightTag">TAG Vínculo Direito</label>
            <input id="insp-rightTag" type="text" value="${esc(props.rightTag || "")}" placeholder="Ex: Y2 ou 1S2" />
          </div>
        `;
      }

      if (props.latched !== undefined) {
        const isSimActive = !!(window.SIM && window.SIM.isRunningOrPaused());
        specificHtml += `
          <label class="insp-checkbox-row" for="insp-latched">
            <input id="insp-latched" type="checkbox" ${props.latched ? "checked" : ""} ${isSimActive ? "disabled" : ""} />
            <span>Travada em repouso (Modo Edição)</span>
          </label>
        `;
      }
      if (props.closed !== undefined) {
        const isSimActive = !!(window.SIM && window.SIM.isRunningOrPaused());
        specificHtml += `
          <label class="insp-checkbox-row" for="insp-closed">
            <input id="insp-closed" type="checkbox" ${props.closed !== false ? "checked" : ""} ${isSimActive ? "disabled" : ""} />
            <span>Fechado em repouso (Modo Edição)</span>
          </label>
        `;
      }

      const simMeta = this.getComponentSimStatus(comp);
      bodyEl.innerHTML = `
        <div class="inspector-section">
          <div class="inspector-section-title">Estado na Simulação</div>
          <div id="insp-sim-status" class="insp-sim-pill ${simMeta.cls}" data-comp-id="${esc(comp.id)}">${esc(simMeta.text)}</div>
        </div>
        <div class="inspector-section">
          <div class="inspector-section-title">Identificação</div>
          <div class="insp-field">
            <label for="insp-tag">TAG do Componente</label>
            <input id="insp-tag" type="text" value="${esc(comp.tag)}" />
          </div>
          <div class="insp-field">
            <label for="insp-desc">Descrição / Especificação</label>
            <input id="insp-desc" type="text" value="${esc(props.description || "")}" />
          </div>
          <div class="insp-row-2">
            <div class="insp-field">
              <label for="insp-rot">Rotação (°)</label>
              <select id="insp-rot">
                <option value="0" ${comp.rotation === 0 ? "selected" : ""}>0°</option>
                <option value="90" ${comp.rotation === 90 ? "selected" : ""}>90°</option>
                <option value="180" ${comp.rotation === 180 ? "selected" : ""}>180°</option>
                <option value="270" ${comp.rotation === 270 ? "selected" : ""}>270°</option>
              </select>
            </div>
            <div class="insp-field">
              <label>Posição (X, Y)</label>
              <input type="text" value="${comp.x}, ${comp.y}" disabled />
            </div>
          </div>
        </div>
        ${specificHtml ? `<div class="inspector-section"><div class="inspector-section-title">Parâmetros Técnicos</div>${specificHtml}</div>` : ""}
        <div class="inspector-section">
          <div class="inspector-section-title">Ações</div>
          <div class="insp-actions">
            ${comp.type === "plc_compact" ? `<button type="button" id="insp-open-ladder" class="insp-btn">Editar Ladder</button>` : ""}
            <button type="button" id="insp-rot90" class="insp-btn">Girar 90°</button>
            <button type="button" id="insp-flip" class="insp-btn">Espelhar</button>
            <button type="button" id="insp-dup" class="insp-btn">Duplicar</button>
            <button type="button" id="insp-del" class="insp-btn danger">Excluir</button>
          </div>
        </div>
      `;

      const bindProp = (sel, key, parser, needPortRecalc) => {
        const el = bodyEl.querySelector(sel);
        if (!el) return;
        el.addEventListener("change", () => {
          window.CAD.pushHistory();
          props[key] = parser ? parser(el.value) : el.value;
          if (needPortRecalc) window.CAD.updateConnectedWires(new Set([comp.id]));
          window.CAD.saveAutosave();
          window.CAD.render();
          this.renderInspector();
        });
      };

      bodyEl.querySelector("#insp-tag").addEventListener("change", (e) => {
        window.CAD.pushHistory();
        comp.tag = e.target.value.trim();
        window.CAD.saveAutosave();
        window.CAD.render();
        titleEl.textContent = comp.tag || def.name;
      });
      bindProp("#insp-desc", "description");
      bodyEl.querySelector("#insp-rot").addEventListener("change", (e) => {
        window.CAD.pushHistory();
        comp.rotation = Number(e.target.value) || 0;
        window.CAD.updateConnectedWires(new Set([comp.id]));
        window.CAD.saveAutosave();
        window.CAD.render();
      });

      bindProp("#insp-presetMs", "presetMs", (v) => Math.max(100, Number(v) || 1000));
      bindProp("#insp-pressureBar", "pressureBar", (v) => Math.max(0, Number(v) || 0));
      bindProp("#insp-maxBar", "maxBar", (v) => Math.max(5, Number(v) || 100));
      bindProp("#insp-flowPct", "flowPct", (v) => Math.max(5, Math.min(100, Number(v) || 50)));
      bindProp("#insp-color", "color");
      bindProp("#insp-sensors", "sensors");
      bindProp("#insp-strokeSpeed", "strokeSpeed", (v) => Math.max(0.2, Number(v) || 1));
      bindProp("#insp-centerType", "centerType");
      bindProp("#insp-leftAct", "leftActuation", null, true);
      bindProp("#insp-leftTag", "leftTag");
      bindProp("#insp-rightAct", "rightActuation", null, true);
      bindProp("#insp-rightTag", "rightTag");

      // Bindings específicos para Potenciômetro
      if (comp.type === "el_potentiometer") {
        const potSlider = bodyEl.querySelector("#insp-pot-pct");
        const potNum = bodyEl.querySelector("#insp-pot-num");
        const applyPot = (val) => {
          const pct = Math.max(0, Math.min(100, Number(val) || 0));
          if (potSlider) potSlider.value = String(Math.round(pct));
          if (potNum) potNum.value = String(Math.round(pct));
          if (window.SIM && typeof window.SIM.setPotentiometerValue === "function") {
            window.SIM.setPotentiometerValue(comp, pct);
          } else {
            props.valuePct = pct;
            window.CAD.render();
          }
          this._updateInspectorSimStatus();
        };
        if (potSlider) {
          potSlider.addEventListener("input", () => applyPot(potSlider.value));
          potSlider.addEventListener("change", () => window.CAD.saveAutosave());
        }
        if (potNum) {
          potNum.addEventListener("input", () => applyPot(potNum.value));
          potNum.addEventListener("change", () => window.CAD.saveAutosave());
        }
        bindProp("#insp-pot-mode", "signalMode");
      }

      // Bindings específicos para Inversor WEG CFW08 / CFW300
      if (comp.type === "el_vfd_weg") {
        const bindVfdLive = (sel, key, parser, rerenderInsp) => {
          const el = bodyEl.querySelector(sel);
          if (!el) return;
          el.addEventListener("change", () => {
            window.CAD.pushHistory();
            props[key] = parser ? parser(el.value) : el.value;
            window.CAD.saveAutosave();
            if (window.SIM && window.SIM.isRunningOrPaused()) {
              window.SIM.step(0);
            } else {
              window.CAD.render();
            }
            if (rerenderInsp) this.renderInspector();
            else this._updateInspectorSimStatus();
          });
        };

        bindVfdLive("#insp-vfd-model", "model", null, true);
        bindVfdLive("#insp-vfd-ref", "refSource", null, false);
        bindVfdLive("#insp-vfd-dir", "direction", null, false);
        bindVfdLive("#insp-vfd-hmifreq", "hmiFreqHz", (v) => Math.max(0, Math.min(400, Number(v) || 0)), false);
        bindVfdLive("#insp-vfd-p100", "p100AccelSec", (v) => Math.max(0.1, Number(v) || 3), false);
        bindVfdLive("#insp-vfd-p101", "p101DecelSec", (v) => Math.max(0.1, Number(v) || 3), false);
        bindVfdLive("#insp-vfd-p133", "p133MinHz", (v) => Math.max(0, Number(v) || 0), false);
        bindVfdLive("#insp-vfd-p134", "p134MaxHz", (v) => Math.max(1, Number(v) || 60), false);
        bindVfdLive("#insp-vfd-di1", "di1Func", null, false);
        bindVfdLive("#insp-vfd-di2", "di2Func", null, false);
        bindVfdLive("#insp-vfd-di3", "di3Func", null, false);
        bindVfdLive("#insp-vfd-di4", "di4Func", null, false);
        bindVfdLive("#insp-vfd-ai1mode", "ai1Mode", null, false);
        bindVfdLive("#insp-vfd-gain", "ai1Gain", (v) => Math.max(0.1, Number(v) || 1), false);
        bindVfdLive("#insp-vfd-offset", "ai1Offset", (v) => Number(v) || 0, false);
        bindVfdLive("#insp-vfd-aomode", "aoMode", null, false);
        bindVfdLive("#insp-vfd-domode", "doMode", null, false);
        bindVfdLive("#insp-vfd-p102", "p102Accel2Sec", (v) => Math.max(0.1, Number(v) || 6), false);
        bindVfdLive("#insp-vfd-p103", "p103Decel2Sec", (v) => Math.max(0.1, Number(v) || 6), false);
        bindVfdLive("#insp-vfd-joghz", "jogHz", (v) => Math.max(0.5, Number(v) || 5), false);
        bindVfdLive("#insp-vfd-nomrpm", "nomRpm", (v) => Math.max(300, Number(v) || 1750), false);
        bindVfdLive("#insp-vfd-p121", "p121Hz", (v) => Math.max(0, Number(v) || 15), false);
        bindVfdLive("#insp-vfd-p122", "p122Hz", (v) => Math.max(0, Number(v) || 30), false);
        bindVfdLive("#insp-vfd-p123", "p123Hz", (v) => Math.max(0, Number(v) || 45), false);
        bindVfdLive("#insp-vfd-p124", "p124Hz", (v) => Math.max(0, Number(v) || 60), false);

        const hmiRunBtn = bodyEl.querySelector("#insp-vfd-hmirun");
        if (hmiRunBtn) {
          hmiRunBtn.addEventListener("click", () => {
            props.hmiRun = !props.hmiRun;
            hmiRunBtn.classList.toggle("active", !!props.hmiRun);
            hmiRunBtn.textContent = props.hmiRun ? "■ Parar Comando HMI (RUN=1)" : "▶ Ligar via Tecla HMI (RUN=0)";
            window.CAD.saveAutosave();
            if (window.SIM && window.SIM.isRunningOrPaused()) {
              window.SIM.step(0);
            } else {
              window.CAD.render();
            }
            this._updateInspectorSimStatus();
          });
        }
      }

      const latchedEl = bodyEl.querySelector("#insp-latched");
      if (latchedEl) {
        latchedEl.addEventListener("change", () => {
          window.CAD.pushHistory();
          props.latched = !!latchedEl.checked;
          if (window.SIM && !window.SIM.isRunningOrPaused()) {
            window.SIM.reset();
          } else {
            window.CAD.render();
          }
          window.CAD.saveAutosave();
          this.renderInspector();
        });
      }

      const closedEl = bodyEl.querySelector("#insp-closed");
      if (closedEl) {
        closedEl.addEventListener("change", () => {
          window.CAD.pushHistory();
          props.closed = !!closedEl.checked;
          if (window.SIM && !window.SIM.isRunningOrPaused()) {
            window.SIM.reset();
          } else {
            window.CAD.render();
          }
          window.CAD.saveAutosave();
          this.renderInspector();
        });
      }

      const ladderBtn = bodyEl.querySelector("#insp-open-ladder");
      if (ladderBtn) ladderBtn.addEventListener("click", () => this.openModal("modal-ladder"));
      bodyEl.querySelector("#insp-rot90").addEventListener("click", () => window.CAD.rotateSelection(90));
      bodyEl.querySelector("#insp-flip").addEventListener("click", () => window.CAD.flipSelection());
      bodyEl.querySelector("#insp-dup").addEventListener("click", () => window.CAD.duplicateSelection());
      bodyEl.querySelector("#insp-del").addEventListener("click", () => window.CAD.deleteSelection());
    },

    getWireSimStatus(wireObj) {
      const sim = window.SIM ? window.SIM.simState : null;
      if (!sim || (!sim.running && !sim.paused && !sim.fault)) {
        return { text: "Parado (Repouso)", cls: "" };
      }
      const ws = sim.wireStates && wireObj ? sim.wireStates[wireObj.id] : null;
      if (!ws) return { text: "Sem fluxo / Desenergizado", cls: "" };
      if (ws.shortCircuit) return { text: "Curto-Circuito", cls: "fault" };
      if (ws.pressurized) return { text: `Pressurizado (${Number(ws.pressure || 0).toFixed(1)} bar)`, cls: "active" };
      if (ws.energized) return { text: `Energizado (${ws.potential || "ATIVO"})`, cls: "active" };
      return { text: "Sem tensão / Sem pressão", cls: "" };
    },

    getComponentSimStatus(comp) {
      const sim = window.SIM ? window.SIM.simState : null;
      const st = sim && sim.compStates ? sim.compStates[comp.id] || {} : {};
      const runningOrPaused = !!(sim && (sim.running || sim.paused || sim.fault));
      const isLatched = !!(st.pressed !== undefined ? st.pressed : comp.props?.latched);

      if (!runningOrPaused) {
        if (comp.props?.latched) return { text: "Parado (Travada em Edição)", cls: "active" };
        if ((comp.type === "el_brk_1p" || comp.type === "el_brk_3p") && comp.props?.closed === false) {
          return { text: "Parado (Aberto em Edição)", cls: "" };
        }
        return { text: "Parado (Repouso)", cls: "" };
      }

      if (st.tripped || st.blown) return { text: "Desarmado / Falha", cls: "fault" };
      if (comp.type === "el_contact_no" || comp.type === "el_contact_ton_no" || comp.type === "el_contact_3p") {
        return st.closed ? { text: "Fechado (Ativo)", cls: "active" } : { text: "Aberto (Repouso)", cls: "" };
      }
      if (comp.type === "el_contact_nc" || comp.type === "el_contact_ton_nc") {
        return st.open ? { text: "Aberto (Acionado)", cls: "" } : { text: st.energized ? "Fechado (Energizado)" : "Fechado (Repouso)", cls: st.energized ? "active" : "" };
      }
      if (comp.type === "el_btn_no" || comp.type === "el_sel_switch") {
        return isLatched ? { text: "Acionado / Fechado", cls: "active" } : { text: "Aberto (Repouso)", cls: "" };
      }
      if (comp.type === "el_btn_nc" || comp.type === "el_btn_emerg") {
        return isLatched ? { text: "Acionado / Aberto", cls: "fault" } : { text: st.energized ? "Fechado (Energizado)" : "Fechado (Repouso)", cls: st.energized ? "active" : "" };
      }
      if (comp.type === "el_vfd_weg") {
        const freq = Number(st.outFreqHz || 0);
        const rpm = Math.round(Number(st.rpm || 0));
        if (st.fault) return { text: `FALHA (${st.faultReason || "Inversor"})`, cls: "fault" };
        if (freq > 0.05) {
          const dirTxt = st.outDir === "CCW" ? "ANTI" : "HOR";
          return { text: `${st.vfdStatus || "EXECUTANDO"} • ${freq.toFixed(1)} Hz (${dirTxt} • ${rpm} RPM)`, cls: "active" };
        }
        if (st.powered) return { text: `PRONTO • 0.0 Hz`, cls: "active" };
        return { text: "Desenergizado", cls: "" };
      }
      if (comp.type === "el_potentiometer") {
        const pct = Math.max(0, Math.min(100, Number(st.valuePct !== undefined ? st.valuePct : comp.props?.valuePct ?? 50)));
        const sigMode = comp.props?.signalMode || "0-10V";
        const sig =
          sigMode === "4-20mA"
            ? `${(4 + (pct / 100) * 16).toFixed(1)} mA`
            : sigMode === "0-20mA"
            ? `${((pct / 100) * 20).toFixed(1)} mA`
            : `${(pct / 10).toFixed(2)} V`;
        return { text: `${Math.round(pct)}% (${sig})`, cls: st.powered ? "active" : "" };
      }
      if (comp.type === "el_motor_3p") {
        if (st.dir === "FAULT") return { text: "Falta de Fase", cls: "fault" };
        if (st.dir === "CW" || st.dir === "CCW") {
          const hz = Number(st.freqHz || 60).toFixed(1);
          const rpm = Math.round(Number(st.rpm || 1750));
          return { text: `Girando (${st.dir === "CW" ? "HOR" : "ANTI"} • ${hz}Hz • ${rpm} RPM)`, cls: "active" };
        }
        return { text: "Parado", cls: "" };
      }
      if (comp.type === "el_motor_6p") {
        if (st.mode === "FAULT") return { text: "Falha", cls: "fault" };
        if (st.mode === "STAR" || st.mode === "DELTA") return { text: `Operando (${st.mode})`, cls: "active" };
        return { text: "Parado", cls: "" };
      }
      if (comp.type === "pn_cyl_single" || comp.type === "pn_cyl_double" || comp.type === "hy_cyl_double") {
        const pct = Math.round((st.pos || 0) * 100);
        return { text: `Curso: ${pct}%`, cls: pct > 0 ? "active" : "" };
      }
      if (comp.type.startsWith("pn_v") || comp.type.startsWith("hy_v")) {
        return st.spoolPos === 0 || st.spoolPos === 2
          ? { text: "Acionada", cls: "active" }
          : { text: st.pressurized ? "Repouso (Pressurizada)" : "Repouso", cls: st.pressurized ? "active" : "" };
      }
      if (st.energized) return { text: "Energizado", cls: "active" };
      if (st.pressurized) return { text: "Pressurizado", cls: "active" };
      return { text: "Desenergizado / Repouso", cls: "" };
    },

    _updateInspectorSimStatus() {
      const pill = document.getElementById("insp-sim-status");
      if (!pill || !window.CAD) return;
      const sh = window.CAD.getActiveSheet();
      if (!sh) return;
      const compId = pill.dataset.compId;
      const wireId = pill.dataset.wireId;
      let meta = null;
      let comp = null;
      if (compId) {
        comp = sh.components.find((c) => c.id === compId);
        if (comp) meta = this.getComponentSimStatus(comp);
      } else if (wireId) {
        const wire = sh.wires.find((w) => w.id === wireId);
        if (wire) meta = this.getWireSimStatus(wire);
      }
      if (!meta) return;
      pill.className = `insp-sim-pill ${meta.cls}`;
      pill.textContent = meta.text;

      const sim = window.SIM ? window.SIM.simState : null;
      const st = comp && sim && sim.compStates ? sim.compStates[comp.id] || {} : {};
      if (comp && comp.type === "el_vfd_weg") {
        const bodyEl = document.getElementById("inspector-body");
        if (!bodyEl) return;
        const freqVal = Number(st.outFreqHz || 0);
        const fEl = bodyEl.querySelector("[data-vfd-readout='freq']");
        const rEl = bodyEl.querySelector("[data-vfd-readout='rpm']");
        const cEl = bodyEl.querySelector("[data-vfd-readout='current']");
        const sEl = bodyEl.querySelector("[data-vfd-readout='status']");
        const aEl = bodyEl.querySelector("[data-vfd-readout='ai1']");
        const dEl = bodyEl.querySelector("[data-vfd-readout='do1']");
        const dPill = bodyEl.querySelector("[data-vfd-dopill]");
        if (fEl) {
          fEl.textContent = `${freqVal.toFixed(1)} Hz`;
          fEl.className = `vfd-readout-val ${freqVal > 0.05 ? "on" : ""}`;
        }
        if (rEl) {
          const rpm = Math.round(Number(st.rpm || 0));
          rEl.textContent = `${rpm} RPM`;
          rEl.className = `vfd-readout-val ${rpm > 0 ? "on" : ""}`;
        }
        if (cEl) cEl.textContent = `${Number(st.currentA || 0).toFixed(1)} A`;
        if (sEl) {
          sEl.textContent = st.vfdStatus || "DESENERGIZADO";
          sEl.className = `vfd-readout-val ${st.fault ? "fault" : freqVal > 0.05 ? "on" : ""}`;
        }
        if (aEl) aEl.textContent = `${st.ai1SignalLabel || "0.00 V"} (${Math.round(Number(st.ai1RawPct || 0))}%)`;
        if (dEl) {
          dEl.textContent = st.doActive ? "C↔NA (ON)" : "C↔NF (OFF)";
          dEl.className = `vfd-readout-val ${st.doActive ? "on" : ""}`;
        }
        if (dPill) {
          dPill.textContent = st.doActive ? "NA FECHADO" : "NF FECHADO";
          dPill.classList.toggle("on", !!st.doActive);
        }

        const diSt = st.diStates || {};
        ["DI1", "DI2", "DI3", "DI4"].forEach((k) => {
          const led = bodyEl.querySelector(`[data-vfd-di='${k}']`);
          if (led) {
            const on = !!diSt[k];
            led.classList.toggle("on", on);
            led.textContent = `${k}:${on ? 1 : 0}`;
          }
        });
      } else if (comp && comp.type === "el_potentiometer") {
        const bodyEl = document.getElementById("inspector-body");
        if (!bodyEl) return;
        const pct = Math.max(0, Math.min(100, Number(st.valuePct !== undefined ? st.valuePct : comp.props?.valuePct ?? 50)));
        const sigMode = comp.props?.signalMode || "0-10V";
        const sig =
          sigMode === "4-20mA"
            ? `${(4 + (pct / 100) * 16).toFixed(1)} mA`
            : sigMode === "0-20mA"
            ? `${((pct / 100) * 20).toFixed(1)} mA`
            : `${(pct / 10).toFixed(2)} V`;
        const readout = bodyEl.querySelector(`[data-pot-readout='${comp.id}']`);
        if (readout && readout.children.length >= 2) {
          readout.children[1].textContent = `${Math.round(pct)}% • ${sig}`;
        }
      }
    },

    // ==================== FOLHAS, GAVETA, TRAJETO-PASSO & ERC ====================

    _bindDrawerAndStatus() {
      document.getElementById("btn-add-sheet").addEventListener("click", () => window.CAD.addSheet());
      document.getElementById("btn-fit").addEventListener("click", () => window.CAD.fitToScreen());
      document.getElementById("btn-toggle-snap").addEventListener("click", () => {
        window.CAD.snapEnabled = !window.CAD.snapEnabled;
        this.syncToolbarState();
      });
      document.getElementById("btn-toggle-grid").addEventListener("click", () => {
        window.CAD.showGrid = !window.CAD.showGrid;
        window.CAD.render();
        this.syncToolbarState();
      });

      const drawer = document.getElementById("bottom-drawer");
      const toggleBtn = document.getElementById("btn-toggle-drawer");
      const setDrawerOpen = (open) => {
        drawer.classList.toggle("collapsed", !open);
        toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
        toggleBtn.textContent = open ? "▼ Recolher" : "▲ Expandir";
      };

      toggleBtn.addEventListener("click", () => {
        setDrawerOpen(drawer.classList.contains("collapsed"));
      });

      document.querySelectorAll(".drawer-tab[data-drawer-tab]").forEach((tab) => {
        tab.addEventListener("click", () => {
          this.activeDrawerTab = tab.dataset.drawerTab;
          document.querySelectorAll(".drawer-tab").forEach((t) => {
            const on = t === tab;
            t.classList.toggle("active", on);
            t.setAttribute("aria-selected", on ? "true" : "false");
          });
          document.getElementById("drawer-pane-trajeto").hidden = this.activeDrawerTab !== "trajeto";
          document.getElementById("drawer-pane-erc").hidden = this.activeDrawerTab !== "erc";
          setDrawerOpen(true);
        });
      });

      document.getElementById("btn-clear-trajeto").addEventListener("click", () => {
        window.SIM.clearHistory();
        this.renderStepChart();
      });

      document.getElementById("btn-erc-recheck").addEventListener("click", () => this.runERCAndOpen());
    },

    renderSheetTabs() {
      const container = document.getElementById("sheet-tabs");
      if (!container || !window.CAD) return;
      const sheets = window.CAD.project.sheets;
      const activeId = window.CAD.project.activeSheetId;

      container.innerHTML = "";
      sheets.forEach((sh) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sheet-tab" + (sh.id === activeId ? " active" : "");
        btn.innerHTML = `<span>${esc(sh.name)}</span>`;
        btn.addEventListener("click", () => window.CAD.setActiveSheet(sh.id));

        if (sheets.length > 1) {
          const close = document.createElement("span");
          close.className = "sheet-tab-close";
          close.textContent = "×";
          close.title = "Excluir folha";
          close.addEventListener("click", (e) => {
            e.stopPropagation();
            window.CAD.deleteSheet(sh.id);
          });
          btn.appendChild(close);
        }
        container.appendChild(btn);
      });
    },

    runERCAndOpen() {
      const issues = window.CAD.validateERC();
      const list = document.getElementById("erc-list");
      const badge = document.getElementById("erc-badge");
      const summary = document.getElementById("erc-summary");

      const errors = issues.filter((i) => i.level === "error").length;
      const warns = issues.filter((i) => i.level === "warning").length;

      badge.textContent = String(issues.length);
      badge.classList.toggle("has-errors", errors > 0);
      summary.textContent =
        issues.length === 0
          ? "Nenhum erro ou aviso encontrado. Projeto pronto para simulação!"
          : `${errors} erro(s), ${warns} aviso(s). Clique em um item para localizar.`;

      list.innerHTML = "";
      issues.forEach((iss) => {
        const li = document.createElement("li");
        li.className = "erc-item";
        li.innerHTML = `<span class="erc-level ${iss.level}">${iss.level === "error" ? "ERRO" : "AVISO"}</span><span>${esc(iss.message)}</span>`;
        li.addEventListener("click", () => {
          window.CAD.focusComponent(iss.sheetId, iss.compId);
        });
        list.appendChild(li);
      });

      document.getElementById("tab-btn-erc").click();
    },

    renderStepChart() {
      const container = document.getElementById("step-chart-container");
      if (!container || !window.SIM) return;
      const hist = window.SIM.simState.stepHistory || [];
      if (hist.length < 2) {
        container.innerHTML = `<div class="empty-state">Inicie a simulação com cilindros no circuito para registrar o Diagrama Trajeto-Passo (0–100%).</div>`;
        return;
      }

      const tags = Object.keys(hist[0].actuators || {});
      if (!tags.length) return;

      const isLight = this.currentTheme === "light";
      const palette = isLight
        ? ["#0284c7", "#16a34a", "#d97706", "#7e22ce", "#dc2626"]
        : ["#38bdf8", "#22c55e", "#f59e0b", "#a855f7", "#ef4444"];
      const W = 920;
      const H = 160;
      const padL = 72;
      const padR = 20;
      const padT = 16;
      const padB = 24;
      const rowH = (H - padT - padB) / tags.length;
      const plotW = W - padL - padR;

      const tMin = hist[0].t;
      const tMax = Math.max(tMin + 1, hist[hist.length - 1].t);

      let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" style="max-height:175px">`;
      tags.forEach((tag, idx) => {
        const yTop = padT + idx * rowH + 6;
        const yBot = padT + (idx + 1) * rowH - 8;
        const col = palette[idx % palette.length];
        svg += `<rect class="step-chart-rect" x="${padL}" y="${yTop}" width="${plotW}" height="${yBot - yTop}"/>`;
        svg += `<text x="${padL - 8}" y="${(yTop + yBot) / 2}" fill="${col}" font-size="11" font-weight="700" text-anchor="end" dominant-baseline="central" font-family="monospace">${esc(tag)}</text>`;
        svg += `<text class="step-chart-scale" x="${padL + 4}" y="${yTop + 8}" font-size="8" font-family="monospace">100%</text>`;
        svg += `<text class="step-chart-scale" x="${padL + 4}" y="${yBot - 3}" font-size="8" font-family="monospace">0%</text>`;

        const pts = hist
          .map((pt) => {
            const x = padL + ((pt.t - tMin) / (tMax - tMin)) * plotW;
            const pct = Number(pt.actuators[tag] || 0) / 100;
            const y = yBot - pct * (yBot - yTop);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(" ");
        svg += `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`;
      });

      svg += `<text class="step-chart-time" x="${padL}" y="${H - 6}" font-size="9" font-family="monospace">${tMin.toFixed(1)}s</text>`;
      svg += `<text class="step-chart-time" x="${W - padR}" y="${H - 6}" font-size="9" text-anchor="end" font-family="monospace">${tMax.toFixed(1)}s</text>`;
      svg += `</svg>`;
      container.innerHTML = svg;
    },

    // ==================== ATUALIZAÇÃO DE SIMULAÇÃO NA UI ====================

    updateSimUI(kind) {
      const st = window.SIM.simState;
      const badge = document.getElementById("sim-status-badge");
      const statusTxt = document.getElementById("sim-status-text");
      const timeEl = document.getElementById("sim-time-display");

      const playBtn = document.getElementById("sim-play");
      const pauseBtn = document.getElementById("sim-pause");
      const stopBtn = document.getElementById("sim-stop");

      let stateKey = "stopped";
      let label = "Parado";
      if (st.fault) {
        stateKey = "fault";
        label = "Curto-Circuito";
        this.showBanner("CURTO-CIRCUITO DETECTADO", st.fault.message);
      } else if (st.running) {
        stateKey = "running";
        label = "Simulando";
      } else if (st.paused) {
        stateKey = "paused";
        label = "Pausado";
      }

      document.body.setAttribute("data-status", stateKey);
      badge.className = `status-badge status-${stateKey}`;
      badge.dataset.status = stateKey;
      statusTxt.textContent = label;
      timeEl.textContent = (st.timeMs / 1000).toFixed(2) + "s";

      playBtn.disabled = st.running;
      pauseBtn.disabled = !st.running;
      stopBtn.disabled = !st.running && !st.paused && !st.fault && !(st.plc && st.plc.previewActive);
      const ldrPlay = document.getElementById("btn-ladder-sim-play");
      const ldrStop = document.getElementById("btn-ladder-sim-stop");
      if (ldrPlay) ldrPlay.disabled = st.running;
      if (ldrStop) ldrStop.disabled = !st.running && !st.paused && !st.fault && !(st.plc && st.plc.previewActive);

      if (kind === "status" && !st.fault) {
        this.hideBanner();
      }

      if (kind === "status" || kind === "fault") {
        this.renderInspector();
        this.renderStepChart();
        const ladderModal = document.getElementById("modal-ladder");
        if (ladderModal && !ladderModal.hidden) {
          this.renderLadderLive();
        }
      } else if (kind === "tick") {
        this._updateInspectorSimStatus();
        if (this.activeDrawerTab === "trajeto") {
          this.renderStepChart();
        }
        const ladderModal = document.getElementById("modal-ladder");
        if (ladderModal && !ladderModal.hidden) {
          this.renderLadderLive();
        }
      }
    },

    showBanner(title, message) {
      const b = document.getElementById("sim-alert-banner");
      document.getElementById("sim-alert-title").textContent = title;
      document.getElementById("sim-alert-message").textContent = message;
      b.hidden = false;
    },

    hideBanner() {
      document.getElementById("sim-alert-banner").hidden = true;
    },

    // ==================== MODAIS (LADDER, BOM, CARIMBO) ====================

    _bindModals() {
      document.querySelectorAll("[data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetId = btn.dataset.closeModal;
          if (targetId === "modal-ladder") this.closeLadderPopover();
          document.getElementById(targetId).hidden = true;
        });
      });

      document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
        backdrop.addEventListener("click", (e) => {
          if (e.target === backdrop) {
            if (backdrop.id === "modal-ladder") this.closeLadderPopover();
            backdrop.hidden = true;
          }
        });
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          const pop = document.getElementById("ladder-inline-popover");
          if (pop && !pop.hidden) {
            this.closeLadderPopover();
            return;
          }
          document.querySelectorAll(".modal-backdrop").forEach((m) => {
            if (!m.hidden) m.hidden = true;
          });
        }
      });

      document.getElementById("btn-ladder-add-rung").addEventListener("click", () => {
        this.closeLadderPopover();
        window.CAD.pushHistory();
        window.CAD.project.ladder.rungs.push({
          id: "r_" + Date.now(),
          comment: "Novo degrau lógico",
          branches: [[{ type: "XIC", address: "I0.0" }]],
          output: { type: "OTE", address: "Q0.0", preset: 0 },
        });
        window.CAD.saveAutosave();
        this.renderLadderModal();
      });

      const addSealBtn = document.getElementById("btn-ladder-add-seal");
      if (addSealBtn) {
        addSealBtn.addEventListener("click", () => {
          this.closeLadderPopover();
          window.CAD.pushHistory();
          window.CAD.project.ladder.rungs.push({
            id: "r_" + Date.now(),
            comment: "Partida com selo (Liga I0.0 / Desliga I0.1 / Selo Q0.0)",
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
          });
          window.CAD.saveAutosave();
          this.renderLadderModal();
        });
      }

      const ldrPlayBtn = document.getElementById("btn-ladder-sim-play");
      const ldrStopBtn = document.getElementById("btn-ladder-sim-stop");
      if (ldrPlayBtn) {
        ldrPlayBtn.addEventListener("click", () => {
          this.hideBanner();
          window.SIM.start();
          this.renderLadderLive();
        });
      }
      if (ldrStopBtn) {
        ldrStopBtn.addEventListener("click", () => {
          window.SIM.stop();
          this.hideBanner();
          this.renderLadderLive();
        });
      }

      // Fecha popover ao clicar fora dentro do modal Ladder
      const ladderDialog = document.getElementById("ladder-modal-dialog");
      if (ladderDialog) {
        ladderDialog.addEventListener("mousedown", (e) => {
          const pop = document.getElementById("ladder-inline-popover");
          if (!pop || pop.hidden) return;
          if (pop.contains(e.target)) return;
          if (e.target.closest && e.target.closest("[data-ladder-edit], [data-ladder-action]")) return;
          this.closeLadderPopover();
        });
      }

      const rungsContainer = document.getElementById("ladder-rungs-container");
      if (rungsContainer) {
        rungsContainer.addEventListener("scroll", () => {
          const pop = document.getElementById("ladder-inline-popover");
          if (pop && !pop.hidden) this.closeLadderPopover();
        });
      }

      document.getElementById("btn-bom-export-csv").addEventListener("click", () => this.exportBOMCsv());

      document.getElementById("form-titleblock").addEventListener("submit", (e) => {
        e.preventDefault();
        window.CAD.pushHistory();
        const m = window.CAD.project.meta;
        m.title = document.getElementById("tb-title").value.trim() || "Projeto";
        m.institution = document.getElementById("tb-institution").value.trim();
        m.author = document.getElementById("tb-author").value.trim();
        m.reviewer = document.getElementById("tb-reviewer").value.trim();
        m.date = document.getElementById("tb-date").value;
        m.revision = document.getElementById("tb-revision").value.trim();
        m.scale = document.getElementById("tb-scale").value.trim();
        m.paperSize = document.getElementById("tb-paperSize").value;
        window.CAD.saveAutosave();
        window.CAD.fitToScreen();
        window.CAD.render();
        document.getElementById("modal-titleblock").hidden = true;
      });
    },

    openModal(id) {
      if (id === "modal-ladder") {
        this.closeLadderPopover();
        this.renderLadderModal();
      } else if (id === "modal-bom") {
        this.renderBOMModal();
      } else if (id === "modal-titleblock") {
        this.populateTitleBlockModal();
      }
      document.getElementById(id).hidden = false;
    },

    populateTitleBlockModal() {
      const m = window.CAD.project.meta || {};
      document.getElementById("tb-title").value = m.title || "";
      document.getElementById("tb-institution").value = m.institution || "";
      document.getElementById("tb-author").value = m.author || "";
      document.getElementById("tb-reviewer").value = m.reviewer || "";
      document.getElementById("tb-date").value = m.date || "";
      document.getElementById("tb-revision").value = m.revision || "Rev. 01";
      document.getElementById("tb-scale").value = m.scale || "S/E";
      document.getElementById("tb-paperSize").value = m.paperSize || "A4";
    },

    _computeLadderLayout(rungs) {
      const maxContacts = Math.max(
        2,
        ...rungs.map((r) => Math.max(1, ...(r.branches || [[]]).map((b) => (b || []).length)))
      );
      const RAIL_L = 22;
      const SPLIT_X = 56;
      const BRANCH_PAD_L = 16;
      const SLOT_W = 114;
      const BRANCH_PAD_R = 26;
      const MERGE_X = SPLIT_X + BRANCH_PAD_L + maxContacts * SLOT_W + BRANCH_PAD_R;
      const OUT_X = Math.max(MERGE_X + 128, 960 - 122);
      const RAIL_R = OUT_X + 100;
      const SVG_W = RAIL_R + 22;
      return { maxContacts, RAIL_L, SPLIT_X, BRANCH_PAD_L, SLOT_W, BRANCH_PAD_R, MERGE_X, OUT_X, RAIL_R, SVG_W };
    },

    _getLadderStructSignature(rungs) {
      return rungs
        .map((r) => {
          const bSig = (r.branches || []).map((b) => (b || []).map((n) => `${n.type}:${n.address}`).join(",")).join(";");
          const o = r.output || {};
          return `${r.id}|${bSig}|${o.type}:${o.address}:${o.preset || 0}`;
        })
        .join("||");
    },

    _isPlcBitActive(plc, addr) {
      const a = String(addr || "").trim().toUpperCase();
      if (!a || !plc) return false;
      if (a.startsWith("I")) return !!(plc.inputs && plc.inputs[a]);
      if (a.startsWith("Q")) return !!(plc.outputs && plc.outputs[a]);
      if (a.startsWith("M")) return !!(plc.memory && plc.memory[a]);
      if (a.startsWith("T")) return !!(plc.timers && plc.timers[a] && plc.timers[a].dn);
      if (a.startsWith("C")) return !!(plc.counters && plc.counters[a] && plc.counters[a].dn);
      return false;
    },

    _computeRungVisualState(rung, rState, plc) {
      const railLeftOn = !!(plc && (plc.powered || plc.previewActive));
      const branches = rung.branches && rung.branches.length ? rung.branches : [[]];
      const bStates = (rState && rState.branchStates) || [];
      const branchVisuals = branches.map((branch, bIdx) => {
        const bs = bStates[bIdx] || { branchOn: false, contactStates: [] };
        let powerHere = railLeftOn;
        const contacts = (branch || []).map((node, nIdx) => {
          const condPass = !!(bs.contactStates && bs.contactStates[nIdx]);
          const wireInOn = powerHere;
          const symOn = powerHere && condPass;
          powerHere = symOn;
          return { condPass, wireInOn, symOn };
        });
        const tailOn = (branch || []).length > 0 && powerHere;
        return { branchOn: !!(railLeftOn && bs.branchOn), contacts, tailOn };
      });
      const rungPower = !!(railLeftOn && rState && rState.rungPower);
      const out = rung.output || { type: "OTE", address: "Q0.0", preset: 0 };
      const outAddr = String(out.address || "").trim().toUpperCase();
      const outBitOn = this._isPlcBitActive(plc, outAddr);
      const isBlock = ["TON", "TOF", "CTU", "CTD"].includes(out.type);
      const outEnergized = isBlock ? outBitOn || rungPower : rungPower || outBitOn;
      const rightWireOn = isBlock ? outBitOn : rungPower;
      return { railLeftOn, branchVisuals, rungPower, outEnergized, rightWireOn, outBitOn, outAddr, isBlock };
    },

    renderLadderIOBar() {
      const ioBar = document.getElementById("ladder-io-bar");
      if (!ioBar) return;
      const plc = window.SIM
        ? window.SIM.simState.plc
        : { inputs: {}, outputs: {}, memory: {}, manualInputs: {}, manualOutputs: {} };

      const ensureBuilt = ioBar.querySelectorAll(".io-bit-btn").length === 20;
      if (!ensureBuilt) {
        let html = `<div class="ladder-io-group"><span class="ladder-io-label">IN:</span>`;
        for (let i = 0; i < 8; i++) {
          const a = "I0." + i;
          html += `<button type="button" class="io-bit io-bit-btn" data-plc-bit="${a}" title="Clique para alternar entrada ${a}">${a}</button>`;
        }
        html += `</div><div class="ladder-io-group"><span class="ladder-io-label">OUT:</span>`;
        for (let i = 0; i < 8; i++) {
          const a = "Q0." + i;
          html += `<button type="button" class="io-bit io-bit-btn" data-plc-bit="${a}" title="Clique para forçar saída ${a}">${a}</button>`;
        }
        html += `</div><div class="ladder-io-group"><span class="ladder-io-label">MEM:</span>`;
        for (let i = 0; i < 4; i++) {
          const a = "M0." + i;
          html += `<button type="button" class="io-bit io-bit-btn" data-plc-bit="${a}" title="Clique para alternar memória ${a}">${a}</button>`;
        }
        html += `</div>`;
        ioBar.innerHTML = html;

        ioBar.querySelectorAll(".io-bit-btn[data-plc-bit]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (window.SIM && typeof window.SIM.togglePlcBit === "function") {
              window.SIM.togglePlcBit(btn.dataset.plcBit);
            }
            this.renderLadderLive();
          });
        });
      }

      ioBar.querySelectorAll(".io-bit-btn[data-plc-bit]").forEach((btn) => {
        const addr = btn.dataset.plcBit;
        let isOn = false;
        let isForced = false;
        if (addr.startsWith("I")) {
          isOn = !!(plc.inputs && plc.inputs[addr]);
          isForced = !!(plc.manualInputs && plc.manualInputs[addr]);
        } else if (addr.startsWith("Q")) {
          isOn = !!(plc.outputs && plc.outputs[addr]);
          isForced = !!(plc.manualOutputs && plc.manualOutputs[addr]);
        } else if (addr.startsWith("M")) {
          isOn = !!(plc.memory && plc.memory[addr]);
        }
        btn.classList.toggle("on", isOn);
        btn.classList.toggle("forced", isForced);
        btn.setAttribute("aria-pressed", isOn ? "true" : "false");
      });
    },

    renderLadderLive() {
      this.renderLadderIOBar();
      const container = document.getElementById("ladder-rungs-container");
      if (!container) return;
      const rungs = (window.CAD.project.ladder && window.CAD.project.ladder.rungs) || [];
      const sig = this._getLadderStructSignature(rungs);
      if (this._ladderRenderedSig !== sig || !container.querySelector(".ladder-sheet")) {
        this.renderLadderModal();
        return;
      }

      const plc = window.SIM
        ? window.SIM.simState.plc
        : { powered: false, inputs: {}, outputs: {}, memory: {}, timers: {}, counters: {}, rungStates: [] };
      const railLeftOn = !!(plc.powered || plc.previewActive);
      const anyRungOn = (plc.rungStates || []).some((rs) => rs && rs.rungPower);

      const sheet = container.querySelector(".ladder-sheet");
      if (sheet) {
        const leftBar = sheet.querySelector(".ladder-rail-bar.left");
        const rightBar = sheet.querySelector(".ladder-rail-bar.right");
        if (leftBar) leftBar.classList.toggle("energized", railLeftOn);
        if (rightBar) rightBar.classList.toggle("energized", railLeftOn && anyRungOn);
      }

      rungs.forEach((rung, rIdx) => {
        const block = container.querySelector(`.ladder-rung-block[data-rung-idx="${rIdx}"]`);
        if (!block) return;
        const rState = (plc.rungStates && plc.rungStates[rIdx]) || { rungPower: false, branchStates: [] };
        const vis = this._computeRungVisualState(rung, rState, plc);
        block.classList.toggle("rung-energized", vis.rungPower);

        const svg = block.querySelector(".ladder-rung-svg");
        if (!svg) return;

        svg.querySelectorAll("[data-ldr-rail='left']").forEach((el) => el.classList.toggle("energized", vis.railLeftOn));
        svg.querySelectorAll("[data-ldr-rail='right']").forEach((el) => el.classList.toggle("energized", vis.rightWireOn));

        // Atualiza fios e junções por chave lógica armazenada em data-ldr-key
        const branches = rung.branches && rung.branches.length ? rung.branches : [[]];
        const isMulti = branches.length > 1;
        const setElState = (selector, on) => {
          const el = svg.querySelector(selector);
          if (el) el.classList.toggle("energized", !!on);
        };

        setElState("[data-ldr-key='rail-l-junc']", vis.railLeftOn);
        setElState("[data-ldr-key='rail-l-lead']", vis.railLeftOn);
        setElState("[data-ldr-key='split-junc']", vis.railLeftOn);
        setElState("[data-ldr-key='split-drop']", vis.railLeftOn);
        svg.querySelectorAll("[data-ldr-key^='split-j-']").forEach((el) => el.classList.toggle("energized", vis.railLeftOn));

        branches.forEach((branch, bIdx) => {
          const bv = vis.branchVisuals[bIdx];
          (branch || []).forEach((_node, nIdx) => {
            const cv = bv.contacts[nIdx];
            setElState(`[data-ldr-key='w-in-${bIdx}-${nIdx}']`, cv.wireInOn);
            const symEl = svg.querySelector(`[data-ladder-edit='contact'][data-branch='${bIdx}'][data-node='${nIdx}']`);
            if (symEl) {
              symEl.classList.toggle("cond-true", cv.condPass);
              symEl.classList.toggle("energized", cv.symOn);
            }
          });
          setElState(`[data-ldr-key='w-tail-${bIdx}']`, bv.tailOn);
          if (isMulti && bIdx > 0) {
            const anyLowerOn = vis.branchVisuals.slice(bIdx).some((b) => b.branchOn);
            setElState(`[data-ldr-key='merge-v-${bIdx}']`, anyLowerOn);
            setElState(`[data-ldr-key='merge-j-${bIdx}']`, anyLowerOn);
          }
        });

        setElState("[data-ldr-key='merge-top-junc']", vis.rungPower);
        setElState("[data-ldr-key='trunk-out']", vis.rungPower);
        setElState("[data-ldr-key='wire-right']", vis.rightWireOn);
        setElState("[data-ldr-key='rail-r-junc']", vis.rightWireOn);

        const outSym = svg.querySelector("[data-ladder-edit='output']");
        if (outSym) {
          outSym.classList.toggle("energized", vis.outEnergized);
          outSym.classList.toggle("cond-true", vis.outBitOn);
        }

        const accEl = svg.querySelector("[data-ldr-acc]");
        if (accEl) {
          const out = rung.output || {};
          if (out.type === "TON" || out.type === "TOF") {
            const tm = plc.timers && plc.timers[vis.outAddr];
            const acc = tm ? Math.round(tm.accMs) : 0;
            const pre = tm ? tm.preMs : Number(out.preset || 1000);
            accEl.textContent = `ET:${acc}/${pre}ms`;
          } else if (out.type === "CTU" || out.type === "CTD") {
            const ct = plc.counters && plc.counters[vis.outAddr];
            const acc = ct ? ct.acc : out.type === "CTD" ? Number(out.preset || 3) : 0;
            const pre = ct ? ct.pre : Number(out.preset || 3);
            accEl.textContent = `CV:${acc}/${pre}`;
          }
        }
      });
    },

    _buildLadderRungSVG(rung, rIdx, rState, plc, layout) {
      const { RAIL_L, SPLIT_X, BRANCH_PAD_L, SLOT_W, MERGE_X, OUT_X, RAIL_R, SVG_W } = layout;
      const branches = rung.branches && rung.branches.length ? rung.branches : [[]];
      const isMulti = branches.length > 1;
      const out = rung.output || (rung.output = { type: "OTE", address: "Q0.0", preset: 0 });
      const vis = this._computeRungVisualState(rung, rState, plc);

      const ROW_H = 74;
      const TOP_Y = vis.isBlock && !isMulti ? 46 : 38;
      const SVG_H = Math.max(vis.isBlock ? 104 : 88, TOP_Y + (branches.length - 1) * ROW_H + 46);
      const OUT_LEFT_X = vis.isBlock ? OUT_X - 64 : OUT_X - 16;
      const OUT_RIGHT_X = vis.isBlock ? OUT_X + 64 : OUT_X + 16;

      let svg = "";

      // Barramentos verticais laterais contínuos dentro da faixa do degrau
      svg += `<line x1="${RAIL_L}" y1="0" x2="${RAIL_L}" y2="${SVG_H}" class="ldr-rail-line left${vis.railLeftOn ? " energized" : ""}" data-ldr-rail="left"/>`;
      svg += `<line x1="${RAIL_R}" y1="0" x2="${RAIL_R}" y2="${SVG_H}" class="ldr-rail-line right${vis.rightWireOn ? " energized" : ""}" data-ldr-rail="right"/>`;
      svg += `<circle cx="${RAIL_L}" cy="${TOP_Y}" r="3.2" class="ldr-junc${vis.railLeftOn ? " energized" : ""}" data-ldr-key="rail-l-junc"/>`;

      if (isMulti) {
        const botY = TOP_Y + (branches.length - 1) * ROW_H;
        svg += `<line x1="${RAIL_L}" y1="${TOP_Y}" x2="${SPLIT_X}" y2="${TOP_Y}" class="ldr-wire${vis.railLeftOn ? " energized" : ""}" data-ldr-key="rail-l-lead"/>`;
        svg += `<circle cx="${SPLIT_X}" cy="${TOP_Y}" r="3.2" class="ldr-junc${vis.railLeftOn ? " energized" : ""}" data-ldr-key="split-junc"/>`;
        svg += `<line x1="${SPLIT_X}" y1="${TOP_Y}" x2="${SPLIT_X}" y2="${botY}" class="ldr-wire${vis.railLeftOn ? " energized" : ""}" data-ldr-key="split-drop"/>`;
        for (let bi = 1; bi < branches.length - 1; bi++) {
          const jy = TOP_Y + bi * ROW_H;
          svg += `<circle cx="${SPLIT_X}" cy="${jy}" r="3" class="ldr-junc${vis.railLeftOn ? " energized" : ""}" data-ldr-key="split-j-${bi}"/>`;
        }
      }

      branches.forEach((branch, bIdx) => {
        const yb = TOP_Y + bIdx * ROW_H;
        const bv = vis.branchVisuals[bIdx];
        const branchStartX = isMulti ? SPLIT_X : RAIL_L;
        const branchEndX = isMulti ? MERGE_X : OUT_LEFT_X;

        if (!branch || branch.length === 0) {
          svg += `<line x1="${branchStartX}" y1="${yb}" x2="${branchEndX}" y2="${yb}" class="ldr-wire" data-ldr-key="w-tail-${bIdx}"/>`;
          const emptyX = SPLIT_X + BRANCH_PAD_L + SLOT_W / 2;
          svg += `
            <g class="ldr-empty-slot ldr-add-btn" data-ladder-action="add-contact" data-rung="${rIdx}" data-branch="${bIdx}">
              <title>Clique para inserir o primeiro contato</title>
              <rect x="${emptyX - 42}" y="${yb - 13}" width="84" height="26" rx="4"/>
              <text x="${emptyX}" y="${yb}">+ Contato</text>
            </g>
          `;
        } else {
          let lastRightX = branchStartX;
          branch.forEach((node, nIdx) => {
            const cx = SPLIT_X + BRANCH_PAD_L + nIdx * SLOT_W + SLOT_W / 2;
            const leftBarX = cx - 10;
            const rightBarX = cx + 10;
            const cv = bv.contacts[nIdx];
            const isSel =
              this._ladderSelection &&
              this._ladderSelection.kind === "contact" &&
              this._ladderSelection.rIdx === rIdx &&
              this._ladderSelection.bIdx === bIdx &&
              this._ladderSelection.nIdx === nIdx;

            svg += `<line x1="${lastRightX}" y1="${yb}" x2="${leftBarX}" y2="${yb}" class="ldr-wire${cv.wireInOn ? " energized" : ""}" data-ldr-key="w-in-${bIdx}-${nIdx}"/>`;

            const slash =
              node.type === "XIO"
                ? `<line x1="${cx - 7}" y1="${yb + 10}" x2="${cx + 7}" y2="${yb - 10}" class="ldr-sym-stroke"/>`
                : "";
            const symCls =
              "ldr-symbol" +
              (cv.condPass ? " cond-true" : "") +
              (cv.symOn ? " energized" : "") +
              (isSel ? " selected" : "");

            svg += `
              <g class="${symCls}" data-ladder-edit="contact" data-rung="${rIdx}" data-branch="${bIdx}" data-node="${nIdx}">
                <title>Clique para editar ${esc(node.address)} (${node.type === "XIO" ? "NF" : "NA"}) • Duplo clique alterna NA/NF</title>
                <rect x="${cx - 46}" y="${yb - 28}" width="92" height="54" rx="5" class="ldr-symbol-hit"/>
                <rect x="${cx - 12}" y="${yb - 12}" width="24" height="24" rx="2" class="ldr-sym-glow"/>
                <line x1="${leftBarX}" y1="${yb - 12}" x2="${leftBarX}" y2="${yb + 12}" class="ldr-sym-stroke"/>
                <line x1="${rightBarX}" y1="${yb - 12}" x2="${rightBarX}" y2="${yb + 12}" class="ldr-sym-stroke"/>
                ${slash}
                <text x="${cx}" y="${yb - 17}" class="ldr-addr">${esc(node.address || "I0.0")}</text>
                <text x="${cx}" y="${yb + 23}" class="ldr-sub">${node.type === "XIO" ? "NF" : "NA"}</text>
              </g>
            `;
            lastRightX = rightBarX;
          });

          svg += `<line x1="${lastRightX}" y1="${yb}" x2="${branchEndX}" y2="${yb}" class="ldr-wire${bv.tailOn ? " energized" : ""}" data-ldr-key="w-tail-${bIdx}"/>`;

          const addX = isMulti ? Math.min(branchEndX - 16, lastRightX + 36) : Math.min(OUT_LEFT_X - 38, lastRightX + 46);
          if (addX > lastRightX + 14) {
            svg += `
              <g class="ldr-add-btn" data-ladder-action="add-contact" data-rung="${rIdx}" data-branch="${bIdx}">
                <title>Inserir contato em série neste ramo</title>
                <circle cx="${addX}" cy="${yb}" r="9"/>
                <text x="${addX}" y="${yb}">+</text>
              </g>
            `;
          }
        }

        if (isMulti && bIdx > 0) {
          const anyLowerOn = vis.branchVisuals.slice(bIdx).some((b) => b.branchOn);
          const prevY = TOP_Y + (bIdx - 1) * ROW_H;
          svg += `<line x1="${MERGE_X}" y1="${yb}" x2="${MERGE_X}" y2="${prevY}" class="ldr-wire${anyLowerOn ? " energized" : ""}" data-ldr-key="merge-v-${bIdx}"/>`;
          if (bIdx < branches.length - 1) {
            svg += `<circle cx="${MERGE_X}" cy="${yb}" r="3" class="ldr-junc${anyLowerOn ? " energized" : ""}" data-ldr-key="merge-j-${bIdx}"/>`;
          }
          svg += `
            <g class="ldr-del-branch-btn" data-ladder-action="del-branch" data-rung="${rIdx}" data-branch="${bIdx}">
              <title>Remover este ramo paralelo</title>
              <circle cx="${MERGE_X + 18}" cy="${yb}" r="8.5"/>
              <text x="${MERGE_X + 18}" y="${yb}">×</text>
            </g>
          `;
        }
      });

      if (isMulti) {
        svg += `<circle cx="${MERGE_X}" cy="${TOP_Y}" r="3.2" class="ldr-junc${vis.rungPower ? " energized" : ""}" data-ldr-key="merge-top-junc"/>`;
        svg += `<line x1="${MERGE_X}" y1="${TOP_Y}" x2="${OUT_LEFT_X}" y2="${TOP_Y}" class="ldr-wire${vis.rungPower ? " energized" : ""}" data-ldr-key="trunk-out"/>`;
      }

      // Símbolo de Saída / Bloco (OTE, OTL, OTU, TON, TOF, CTU, CTD)
      const isOutSel =
        this._ladderSelection &&
        this._ladderSelection.kind === "output" &&
        this._ladderSelection.rIdx === rIdx;
      const outSymCls =
        "ldr-symbol" +
        (vis.outBitOn ? " cond-true" : "") +
        (vis.outEnergized ? " energized" : "") +
        (isOutSel ? " selected" : "");

      if (vis.isBlock) {
        const bw = 128;
        const bh = 58;
        const bx = OUT_X - bw / 2;
        const by = TOP_Y - bh / 2;
        const isTimer = out.type === "TON" || out.type === "TOF";
        let paramText = isTimer ? `PT:${Number(out.preset || 1000)}ms` : `PV:${Number(out.preset || 3)}`;
        let accText = isTimer ? `ET:0/${Number(out.preset || 1000)}ms` : `CV:0/${Number(out.preset || 3)}`;
        if (isTimer && plc.timers && plc.timers[vis.outAddr]) {
          const tm = plc.timers[vis.outAddr];
          paramText = `PT:${tm.preMs}ms`;
          accText = `ET:${Math.round(tm.accMs)}/${tm.preMs}ms`;
        } else if (!isTimer && plc.counters && plc.counters[vis.outAddr]) {
          const ct = plc.counters[vis.outAddr];
          paramText = `PV:${ct.pre}`;
          accText = `CV:${ct.acc}/${ct.pre}`;
        }

        svg += `
          <g class="${outSymCls}" data-ladder-edit="output" data-rung="${rIdx}">
            <title>Clique para editar bloco ${esc(out.type)} ${esc(vis.outAddr)}</title>
            <rect x="${bx - 6}" y="${by - 16}" width="${bw + 12}" height="${bh + 24}" rx="5" class="ldr-symbol-hit"/>
            <text x="${OUT_X}" y="${by - 5}" class="ldr-addr">${esc(vis.outAddr || "T0")}</text>
            <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="4" class="ldr-block-rect"/>
            <rect x="${bx + 1}" y="${by + 1}" width="${bw - 2}" height="18" rx="3" class="ldr-block-hdr"/>
            <text x="${OUT_X}" y="${by + 13}" class="ldr-block-title">${esc(out.type)}</text>
            <text x="${OUT_X}" y="${by + 32}" class="ldr-block-param">${esc(paramText)}</text>
            <text x="${OUT_X}" y="${by + 48}" class="ldr-block-acc" data-ldr-acc="${rIdx}">${esc(accText)}</text>
          </g>
        `;
      } else {
        const inner = out.type === "OTL" ? "S" : out.type === "OTU" ? "R" : "";
        const subLbl = out.type === "OTL" ? "SET" : out.type === "OTU" ? "RST" : "OTE";
        svg += `
          <g class="${outSymCls}" data-ladder-edit="output" data-rung="${rIdx}">
            <title>Clique para editar saída ${esc(vis.outAddr)} (${esc(out.type)})</title>
            <rect x="${OUT_X - 38}" y="${TOP_Y - 30}" width="76" height="60" rx="5" class="ldr-symbol-hit"/>
            <circle cx="${OUT_X}" cy="${TOP_Y}" r="15" class="ldr-sym-glow"/>
            <path d="M ${OUT_X - 11} ${TOP_Y - 13} A 14 14 0 0 0 ${OUT_X - 11} ${TOP_Y + 13}" class="ldr-sym-stroke"/>
            <path d="M ${OUT_X + 11} ${TOP_Y - 13} A 14 14 0 0 1 ${OUT_X + 11} ${TOP_Y + 13}" class="ldr-sym-stroke"/>
            ${inner ? `<text x="${OUT_X}" y="${TOP_Y}" class="ldr-coil-inner">${inner}</text>` : ""}
            <text x="${OUT_X}" y="${TOP_Y - 19}" class="ldr-addr">${esc(vis.outAddr || "Q0.0")}</text>
            <text x="${OUT_X}" y="${TOP_Y + 24}" class="ldr-sub">${subLbl}</text>
          </g>
        `;
      }

      svg += `<line x1="${OUT_RIGHT_X}" y1="${TOP_Y}" x2="${RAIL_R}" y2="${TOP_Y}" class="ldr-wire${vis.rightWireOn ? " energized" : ""}" data-ldr-key="wire-right"/>`;
      svg += `<circle cx="${RAIL_R}" cy="${TOP_Y}" r="3.2" class="ldr-junc${vis.rightWireOn ? " energized" : ""}" data-ldr-key="rail-r-junc"/>`;

      return `<svg class="ladder-rung-svg" width="${SVG_W}" height="${SVG_H}" viewBox="0 0 ${SVG_W} ${SVG_H}">${svg}</svg>`;
    },

    closeLadderPopover() {
      const pop = document.getElementById("ladder-inline-popover");
      if (pop) pop.hidden = true;
      this._ladderSelection = null;
      document.querySelectorAll("#ladder-rungs-container .ldr-symbol.selected").forEach((el) => {
        el.classList.remove("selected");
      });
    },

    _positionLadderPopover(pop, anchorEl) {
      if (!pop || !anchorEl || typeof anchorEl.getBoundingClientRect !== "function") return;
      const rect = anchorEl.getBoundingClientRect();
      const popW = 292;
      const popH = pop.offsetHeight || 260;
      let left = rect.right + 10;
      if (left + popW > window.innerWidth - 16) {
        left = rect.left - popW - 10;
      }
      if (left < 12) {
        left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left));
      }
      let top = rect.top - 14;
      if (top + popH > window.innerHeight - 16) {
        top = window.innerHeight - popH - 16;
      }
      if (top < 12) top = 12;
      pop.style.left = Math.round(left) + "px";
      pop.style.top = Math.round(top) + "px";
    },

    _openLadderContactPopover(rIdx, bIdx, nIdx, anchorEl) {
      const rungs = (window.CAD.project.ladder && window.CAD.project.ladder.rungs) || [];
      const rung = rungs[rIdx];
      const branch = rung && rung.branches ? rung.branches[bIdx] : null;
      const node = branch ? branch[nIdx] : null;
      const pop = document.getElementById("ladder-inline-popover");
      if (!node || !pop) return;

      this._ladderSelection = { kind: "contact", rIdx, bIdx, nIdx };
      document.querySelectorAll("#ladder-rungs-container .ldr-symbol.selected").forEach((el) => el.classList.remove("selected"));
      if (anchorEl) anchorEl.classList.add("selected");

      const quickAddrs = ["I0.0", "I0.1", "I0.2", "I0.3", "M0.0", "Q0.0", "T0", "C0"];
      pop.innerHTML = `
        <div class="ladder-pop-header">
          <span>Editar Contato (R${rIdx + 1})</span>
          <button type="button" class="mini-btn" id="ldr-pop-close" title="Fechar">×</button>
        </div>
        <div class="ladder-pop-section">
          <span class="ladder-pop-label">Tipo de Contato</span>
          <div class="ladder-pop-pills">
            <button type="button" class="ladder-pop-pill${node.type !== "XIO" ? " active" : ""}" data-set-ctype="XIC">─┤ ├─ NA (XIC)</button>
            <button type="button" class="ladder-pop-pill${node.type === "XIO" ? " active" : ""}" data-set-ctype="XIO">─┤/├─ NF (XIO)</button>
          </div>
        </div>
        <div class="ladder-pop-section">
          <label class="ladder-pop-label" for="ldr-pop-addr">Endereço / TAG</label>
          <input type="text" id="ldr-pop-addr" value="${esc(node.address)}" placeholder="Ex: I0.0, M0.0, T0" />
          <div class="ladder-pop-pills">
            ${quickAddrs.map((a) => `<button type="button" class="ladder-pop-pill${node.address === a ? " active" : ""}" data-quick-addr="${a}">${a}</button>`).join("")}
          </div>
        </div>
        <div class="ladder-pop-actions">
          <button type="button" class="mini-btn" id="ldr-pop-ins-before">+ Antes</button>
          <button type="button" class="mini-btn" id="ldr-pop-ins-after">+ Depois</button>
          <button type="button" class="mini-btn" id="ldr-pop-move-left" ${nIdx === 0 ? "disabled" : ""}>◀ Mover</button>
          <button type="button" class="mini-btn" id="ldr-pop-move-right" ${nIdx >= branch.length - 1 ? "disabled" : ""}>Mover ▶</button>
          <button type="button" class="mini-btn danger" id="ldr-pop-del">Excluir</button>
        </div>
      `;

      pop.hidden = false;
      this._positionLadderPopover(pop, anchorEl);

      const addrInput = pop.querySelector("#ldr-pop-addr");
      const commitAddr = (val) => {
        const clean = String(val || "").trim().toUpperCase();
        if (!clean || clean === node.address) return;
        window.CAD.pushHistory();
        node.address = clean;
        window.CAD.saveAutosave();
        if (window.SIM && (window.SIM.simState.plc.previewActive || window.SIM.isRunningOrPaused())) {
          window.SIM._evalLadderRungs(window.CAD.project, 0);
        }
        this.renderLadderModal();
      };

      pop.querySelector("#ldr-pop-close").addEventListener("click", () => this.closeLadderPopover());

      pop.querySelectorAll("[data-set-ctype]").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.CAD.pushHistory();
          node.type = btn.dataset.setCtype;
          window.CAD.saveAutosave();
          if (window.SIM && (window.SIM.simState.plc.previewActive || window.SIM.isRunningOrPaused())) {
            window.SIM._evalLadderRungs(window.CAD.project, 0);
          }
          this.renderLadderModal();
          const nextEl = document.querySelector(`[data-ladder-edit='contact'][data-rung='${rIdx}'][data-branch='${bIdx}'][data-node='${nIdx}']`);
          if (nextEl) this._openLadderContactPopover(rIdx, bIdx, nIdx, nextEl);
        });
      });

      pop.querySelectorAll("[data-quick-addr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          addrInput.value = btn.dataset.quickAddr;
          commitAddr(btn.dataset.quickAddr);
          const nextEl = document.querySelector(`[data-ladder-edit='contact'][data-rung='${rIdx}'][data-branch='${bIdx}'][data-node='${nIdx}']`);
          if (nextEl) this._openLadderContactPopover(rIdx, bIdx, nIdx, nextEl);
        });
      });

      addrInput.addEventListener("change", () => commitAddr(addrInput.value));
      addrInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitAddr(addrInput.value);
          this.closeLadderPopover();
        }
      });

      pop.querySelector("#ldr-pop-ins-before").addEventListener("click", () => {
        window.CAD.pushHistory();
        branch.splice(nIdx, 0, { type: "XIC", address: "I0.0" });
        window.CAD.saveAutosave();
        this.renderLadderModal();
        const nextEl = document.querySelector(`[data-ladder-edit='contact'][data-rung='${rIdx}'][data-branch='${bIdx}'][data-node='${nIdx}']`);
        if (nextEl) this._openLadderContactPopover(rIdx, bIdx, nIdx, nextEl);
      });

      pop.querySelector("#ldr-pop-ins-after").addEventListener("click", () => {
        window.CAD.pushHistory();
        branch.splice(nIdx + 1, 0, { type: "XIC", address: "I0.0" });
        window.CAD.saveAutosave();
        this.renderLadderModal();
        const nextEl = document.querySelector(`[data-ladder-edit='contact'][data-rung='${rIdx}'][data-branch='${bIdx}'][data-node='${nIdx + 1}']`);
        if (nextEl) this._openLadderContactPopover(rIdx, bIdx, nIdx + 1, nextEl);
      });

      pop.querySelector("#ldr-pop-move-left").addEventListener("click", () => {
        if (nIdx <= 0) return;
        window.CAD.pushHistory();
        const tmp = branch[nIdx - 1];
        branch[nIdx - 1] = branch[nIdx];
        branch[nIdx] = tmp;
        window.CAD.saveAutosave();
        this.renderLadderModal();
        const nextEl = document.querySelector(`[data-ladder-edit='contact'][data-rung='${rIdx}'][data-branch='${bIdx}'][data-node='${nIdx - 1}']`);
        if (nextEl) this._openLadderContactPopover(rIdx, bIdx, nIdx - 1, nextEl);
      });

      pop.querySelector("#ldr-pop-move-right").addEventListener("click", () => {
        if (nIdx >= branch.length - 1) return;
        window.CAD.pushHistory();
        const tmp = branch[nIdx + 1];
        branch[nIdx + 1] = branch[nIdx];
        branch[nIdx] = tmp;
        window.CAD.saveAutosave();
        this.renderLadderModal();
        const nextEl = document.querySelector(`[data-ladder-edit='contact'][data-rung='${rIdx}'][data-branch='${bIdx}'][data-node='${nIdx + 1}']`);
        if (nextEl) this._openLadderContactPopover(rIdx, bIdx, nIdx + 1, nextEl);
      });

      pop.querySelector("#ldr-pop-del").addEventListener("click", () => {
        window.CAD.pushHistory();
        branch.splice(nIdx, 1);
        if (branch.length === 0 && rung.branches.length > 1) {
          rung.branches.splice(bIdx, 1);
        }
        window.CAD.saveAutosave();
        this.closeLadderPopover();
        this.renderLadderModal();
      });

      setTimeout(() => {
        addrInput.focus();
        addrInput.select();
      }, 10);
    },

    _openLadderOutputPopover(rIdx, anchorEl) {
      const rungs = (window.CAD.project.ladder && window.CAD.project.ladder.rungs) || [];
      const rung = rungs[rIdx];
      const pop = document.getElementById("ladder-inline-popover");
      if (!rung || !pop) return;
      const out = rung.output || (rung.output = { type: "OTE", address: "Q0.0", preset: 0 });

      this._ladderSelection = { kind: "output", rIdx };
      document.querySelectorAll("#ladder-rungs-container .ldr-symbol.selected").forEach((el) => el.classList.remove("selected"));
      if (anchorEl) anchorEl.classList.add("selected");

      const outTypes = [
        { id: "OTE", label: "-( )- OTE" },
        { id: "OTL", label: "-(S)- SET" },
        { id: "OTU", label: "-(R)- RST" },
        { id: "TON", label: "TON" },
        { id: "TOF", label: "TOF" },
        { id: "CTU", label: "CTU" },
        { id: "CTD", label: "CTD" },
      ];
      const needPreset = ["TON", "TOF", "CTU", "CTD"].includes(out.type);
      const quickOutAddrs = ["Q0.0", "Q0.1", "Q0.2", "M0.0", "T0", "C0"];

      pop.innerHTML = `
        <div class="ladder-pop-header">
          <span>Editar Saída / Bloco (R${rIdx + 1})</span>
          <button type="button" class="mini-btn" id="ldr-pop-close" title="Fechar">×</button>
        </div>
        <div class="ladder-pop-section">
          <span class="ladder-pop-label">Instrução</span>
          <div class="ladder-pop-pills">
            ${outTypes.map((t) => `<button type="button" class="ladder-pop-pill${out.type === t.id ? " active" : ""}" data-set-otype="${t.id}">${t.label}</button>`).join("")}
          </div>
        </div>
        <div class="ladder-pop-section">
          <label class="ladder-pop-label" for="ldr-pop-out-addr">Endereço / TAG</label>
          <input type="text" id="ldr-pop-out-addr" value="${esc(out.address)}" placeholder="Ex: Q0.0, M0.0, T0, C0" />
          <div class="ladder-pop-pills">
            ${quickOutAddrs.map((a) => `<button type="button" class="ladder-pop-pill${out.address === a ? " active" : ""}" data-quick-out-addr="${a}">${a}</button>`).join("")}
          </div>
        </div>
        ${
          needPreset
            ? `<div class="ladder-pop-section">
                 <label class="ladder-pop-label" for="ldr-pop-out-pre">${out.type === "TON" || out.type === "TOF" ? "Preset Tempo (ms)" : "Preset Contagem"}</label>
                 <input type="number" id="ldr-pop-out-pre" min="1" step="${out.type === "TON" || out.type === "TOF" ? "100" : "1"}" value="${Number(out.preset || (out.type.startsWith("T") ? 2000 : 3))}" />
               </div>`
            : ""
        }
      `;

      pop.hidden = false;
      this._positionLadderPopover(pop, anchorEl);

      const addrInput = pop.querySelector("#ldr-pop-out-addr");
      const preInput = pop.querySelector("#ldr-pop-out-pre");

      const commitOut = () => {
        const nextAddr = String(addrInput.value || "").trim().toUpperCase();
        if (nextAddr) out.address = nextAddr;
        if (preInput) out.preset = Math.max(1, Number(preInput.value) || 0);
        window.CAD.saveAutosave();
        if (window.SIM && (window.SIM.simState.plc.previewActive || window.SIM.isRunningOrPaused())) {
          window.SIM._evalLadderRungs(window.CAD.project, 0);
        }
        this.renderLadderModal();
      };

      pop.querySelector("#ldr-pop-close").addEventListener("click", () => this.closeLadderPopover());

      pop.querySelectorAll("[data-set-otype]").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.CAD.pushHistory();
          out.type = btn.dataset.setOtype;
          if (out.type === "TON" || out.type === "TOF") {
            if (!out.address.startsWith("T")) out.address = "T0";
            if (!out.preset) out.preset = 2000;
          } else if (out.type === "CTU" || out.type === "CTD") {
            if (!out.address.startsWith("C")) out.address = "C0";
            if (!out.preset) out.preset = 3;
          } else if (out.address.startsWith("T") || out.address.startsWith("C")) {
            out.address = "Q0.0";
          }
          window.CAD.saveAutosave();
          if (window.SIM && (window.SIM.simState.plc.previewActive || window.SIM.isRunningOrPaused())) {
            window.SIM._evalLadderRungs(window.CAD.project, 0);
          }
          this.renderLadderModal();
          const nextEl = document.querySelector(`[data-ladder-edit='output'][data-rung='${rIdx}']`);
          if (nextEl) this._openLadderOutputPopover(rIdx, nextEl);
        });
      });

      pop.querySelectorAll("[data-quick-out-addr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          addrInput.value = btn.dataset.quickOutAddr;
          window.CAD.pushHistory();
          commitOut();
          const nextEl = document.querySelector(`[data-ladder-edit='output'][data-rung='${rIdx}']`);
          if (nextEl) this._openLadderOutputPopover(rIdx, nextEl);
        });
      });

      addrInput.addEventListener("change", () => {
        window.CAD.pushHistory();
        commitOut();
      });
      addrInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          window.CAD.pushHistory();
          commitOut();
          this.closeLadderPopover();
        }
      });
      if (preInput) {
        preInput.addEventListener("change", () => {
          window.CAD.pushHistory();
          commitOut();
        });
      }

      setTimeout(() => {
        addrInput.focus();
        addrInput.select();
      }, 10);
    },

    renderLadderModal() {
      this.renderLadderIOBar();
      const container = document.getElementById("ladder-rungs-container");
      if (!container) return;

      const plc = window.SIM
        ? window.SIM.simState.plc
        : { powered: false, inputs: {}, outputs: {}, memory: {}, timers: {}, counters: {}, rungStates: [] };
      const rungs = (window.CAD.project.ladder && window.CAD.project.ladder.rungs) || [];
      this._ladderRenderedSig = this._getLadderStructSignature(rungs);

      if (!rungs.length) {
        container.innerHTML = `<div class="empty-state" style="padding:28px;text-align:center">Nenhum degrau lógico no programa CLP. Clique em <strong>+ Novo Degrau</strong> ou <strong>+ Degrau c/ Selo</strong> para começar.</div>`;
        return;
      }

      const layout = this._computeLadderLayout(rungs);
      const railLeftOn = !!(plc.powered || plc.previewActive);
      const anyRungOn = (plc.rungStates || []).some((rs) => rs && rs.rungPower);

      const sheet = document.createElement("div");
      sheet.className = "ladder-sheet";
      sheet.style.width = layout.SVG_W + "px";

      const leftBar = document.createElement("div");
      leftBar.className = "ladder-rail-bar left" + (railLeftOn ? " energized" : "");
      leftBar.style.left = layout.RAIL_L - 1.5 + "px";
      sheet.appendChild(leftBar);

      const rightBar = document.createElement("div");
      rightBar.className = "ladder-rail-bar right" + (railLeftOn && anyRungOn ? " energized" : "");
      rightBar.style.left = layout.RAIL_R - 1.5 + "px";
      sheet.appendChild(rightBar);

      rungs.forEach((rung, rIdx) => {
        const rState = (plc.rungStates && plc.rungStates[rIdx]) || { rungPower: false, branchStates: [] };
        const vis = this._computeRungVisualState(rung, rState, plc);

        const block = document.createElement("div");
        block.className = "ladder-rung-block" + (vis.rungPower ? " rung-energized" : "");
        block.dataset.rungIdx = String(rIdx);

        const topbar = document.createElement("div");
        topbar.className = "ladder-rung-topbar";
        topbar.innerHTML = `
          <div class="ladder-rung-title">
            <span class="rung-index">R${rIdx + 1}</span>
            <input type="text" class="rung-comment-input" value="${esc(rung.comment || "")}" placeholder="Comentário do degrau..." />
          </div>
          <div class="ladder-rung-actions">
            <button type="button" class="mini-btn btn-add-series" title="Inserir contato em série">+ Contato</button>
            <button type="button" class="mini-btn btn-add-branch" title="Adicionar ramo paralelo (OR / Selo)">+ Ramo OR</button>
            <button type="button" class="mini-btn btn-rung-up" title="Mover degrau acima" ${rIdx === 0 ? "disabled" : ""}>▲</button>
            <button type="button" class="mini-btn btn-rung-down" title="Mover degrau abaixo" ${rIdx === rungs.length - 1 ? "disabled" : ""}>▼</button>
            <button type="button" class="mini-btn btn-del-rung" title="Excluir degrau" style="color:#fca5a5">Excluir</button>
          </div>
        `;

        topbar.querySelector(".rung-comment-input").addEventListener("change", (e) => {
          rung.comment = e.target.value;
          window.CAD.saveAutosave();
        });
        topbar.querySelector(".btn-add-series").addEventListener("click", () => {
          window.CAD.pushHistory();
          if (!rung.branches || !rung.branches.length) rung.branches = [[]];
          rung.branches[0].push({ type: "XIC", address: "I0.0" });
          window.CAD.saveAutosave();
          this.renderLadderModal();
          const nIdx = rung.branches[0].length - 1;
          const el = document.querySelector(`[data-ladder-edit='contact'][data-rung='${rIdx}'][data-branch='0'][data-node='${nIdx}']`);
          if (el) this._openLadderContactPopover(rIdx, 0, nIdx, el);
        });
        topbar.querySelector(".btn-add-branch").addEventListener("click", () => {
          this.closeLadderPopover();
          window.CAD.pushHistory();
          if (!rung.branches) rung.branches = [[]];
          rung.branches.push([{ type: "XIC", address: "M0.0" }]);
          window.CAD.saveAutosave();
          this.renderLadderModal();
          const bIdx = rung.branches.length - 1;
          const el = document.querySelector(`[data-ladder-edit='contact'][data-rung='${rIdx}'][data-branch='${bIdx}'][data-node='0']`);
          if (el) this._openLadderContactPopover(rIdx, bIdx, 0, el);
        });
        topbar.querySelector(".btn-rung-up").addEventListener("click", () => {
          if (rIdx <= 0) return;
          this.closeLadderPopover();
          window.CAD.pushHistory();
          const tmp = rungs[rIdx - 1];
          rungs[rIdx - 1] = rungs[rIdx];
          rungs[rIdx] = tmp;
          window.CAD.saveAutosave();
          this.renderLadderModal();
        });
        topbar.querySelector(".btn-rung-down").addEventListener("click", () => {
          if (rIdx >= rungs.length - 1) return;
          this.closeLadderPopover();
          window.CAD.pushHistory();
          const tmp = rungs[rIdx + 1];
          rungs[rIdx + 1] = rungs[rIdx];
          rungs[rIdx] = tmp;
          window.CAD.saveAutosave();
          this.renderLadderModal();
        });
        topbar.querySelector(".btn-del-rung").addEventListener("click", () => {
          this.closeLadderPopover();
          window.CAD.pushHistory();
          rungs.splice(rIdx, 1);
          window.CAD.saveAutosave();
          this.renderLadderModal();
        });
        block.appendChild(topbar);

        const svgWrap = document.createElement("div");
        svgWrap.innerHTML = this._buildLadderRungSVG(rung, rIdx, rState, plc, layout);
        const svgEl = svgWrap.firstElementChild;

        // Eventos diretos nos símbolos e botões do diagrama SVG
        svgEl.querySelectorAll("[data-ladder-edit='contact']").forEach((sym) => {
          sym.addEventListener("click", (e) => {
            e.stopPropagation();
            const bIdx = Number(sym.dataset.branch);
            const nIdx = Number(sym.dataset.node);
            this._openLadderContactPopover(rIdx, bIdx, nIdx, sym);
          });
          sym.addEventListener("dblclick", (e) => {
            e.stopPropagation();
            const bIdx = Number(sym.dataset.branch);
            const nIdx = Number(sym.dataset.node);
            const target = rung.branches[bIdx] && rung.branches[bIdx][nIdx];
            if (!target) return;
            window.CAD.pushHistory();
            target.type = target.type === "XIO" ? "XIC" : "XIO";
            window.CAD.saveAutosave();
            if (window.SIM && (window.SIM.simState.plc.previewActive || window.SIM.isRunningOrPaused())) {
              window.SIM._evalLadderRungs(window.CAD.project, 0);
            }
            this.closeLadderPopover();
            this.renderLadderModal();
          });
        });

        svgEl.querySelectorAll("[data-ladder-edit='output']").forEach((sym) => {
          sym.addEventListener("click", (e) => {
            e.stopPropagation();
            this._openLadderOutputPopover(rIdx, sym);
          });
        });

        svgEl.querySelectorAll("[data-ladder-action='add-contact']").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const bIdx = Number(btn.dataset.branch);
            const branch = rung.branches[bIdx];
            if (!branch) return;
            window.CAD.pushHistory();
            branch.push({ type: "XIC", address: "I0.0" });
            window.CAD.saveAutosave();
            this.renderLadderModal();
            const nIdx = branch.length - 1;
            const nextEl = document.querySelector(`[data-ladder-edit='contact'][data-rung='${rIdx}'][data-branch='${bIdx}'][data-node='${nIdx}']`);
            if (nextEl) this._openLadderContactPopover(rIdx, bIdx, nIdx, nextEl);
          });
        });

        svgEl.querySelectorAll("[data-ladder-action='del-branch']").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const bIdx = Number(btn.dataset.branch);
            if (!rung.branches || rung.branches.length <= 1) return;
            this.closeLadderPopover();
            window.CAD.pushHistory();
            rung.branches.splice(bIdx, 1);
            window.CAD.saveAutosave();
            this.renderLadderModal();
          });
        });

        block.appendChild(svgEl);
        sheet.appendChild(block);
      });

      container.innerHTML = "";
      container.appendChild(sheet);
    },

    // ==================== BOM (BILL OF MATERIALS) ====================

    computeBOMRows() {
      const map = new Map();
      const proj = window.CAD.project;
      const specs = proj.bomSpecs || (proj.bomSpecs = {});

      proj.sheets.forEach((sh) => {
        (sh.components || []).forEach((c) => {
          const def = window.SYMBOLS[c.type];
          if (!def) return;
          const key = c.type;
          if (!map.has(key)) {
            map.set(key, {
              type: c.type,
              name: def.name,
              standard: def.standard,
              category: def.category,
              tags: [],
              qty: 0,
              spec: specs[key] || c.props?.description || def.defaultProps?.description || def.name,
            });
          }
          const row = map.get(key);
          row.qty += 1;
          if (c.tag) row.tags.push(c.tag);
        });
      });

      return Array.from(map.values());
    },

    renderBOMModal() {
      const rows = this.computeBOMRows();
      const tbody = document.getElementById("bom-tbody");
      const sumEl = document.getElementById("bom-summary");
      const totalItems = rows.reduce((acc, r) => acc + r.qty, 0);
      sumEl.textContent = `${rows.length} tipos distintos • ${totalItems} componentes totais nas ${window.CAD.project.sheets.length} folha(s)`;

      tbody.innerHTML = "";
      rows.forEach((r, idx) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td class="mono">${idx + 1}</td>
          <td class="mono">${esc(r.tags.join(", ") || "-")}</td>
          <td><strong>${esc(r.name)}</strong></td>
          <td class="mono">${esc(r.standard)}</td>
          <td>${esc(r.category)}</td>
          <td class="mono"><strong>${r.qty}</strong></td>
          <td><input type="text" class="bom-spec-input" value="${esc(r.spec)}" /></td>
        `;
        tr.querySelector(".bom-spec-input").addEventListener("change", (e) => {
          window.CAD.project.bomSpecs[r.type] = e.target.value;
          window.CAD.saveAutosave();
        });
        tbody.appendChild(tr);
      });
    },

    // ==================== EXPORTAÇÕES NATIVAS ====================

    saveProjectFile() {
      const name = (window.CAD.project.meta.title || "projeto").replace(/[^\w\d\-]+/g, "_");
      const json = JSON.stringify(window.CAD.project, null, 2);
      downloadBlob(new Blob([json], { type: "application/json" }), `${name}.efcad`);
    },

    exportBOMCsv() {
      const rows = this.computeBOMRows();
      const lines = ["Item;TAGs;Componente;Norma;Disciplina;Quantidade;Especificacao"];
      rows.forEach((r, idx) => {
        const vals = [idx + 1, r.tags.join(", "), r.name, r.standard, r.category, r.qty, r.spec].map(
          (v) => `"${String(v).replace(/"/g, '""')}"`
        );
        lines.push(vals.join(";"));
      });
      const csv = "\uFEFF" + lines.join("\r\n");
      const name = (window.CAD.project.meta.title || "bom").replace(/[^\w\d\-]+/g, "_");
      downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), `${name}_BOM.csv`);
    },

    exportSVG() {
      const sh = window.CAD.getActiveSheet();
      const idx = window.CAD.project.sheets.indexOf(sh);
      const svgStr = window.CAD.buildStandaloneSheetSVG(sh, idx, window.CAD.project.sheets.length);
      const name = (sh.name || "folha").replace(/[^\w\d\-]+/g, "_");
      downloadBlob(new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" }), `${name}.svg`);
    },

    exportPNG() {
      const sh = window.CAD.getActiveSheet();
      const idx = window.CAD.project.sheets.indexOf(sh);
      const { width, height } = window.CAD.getPaperDims();
      const svgStr = window.CAD.buildStandaloneSheetSVG(sh, idx, window.CAD.project.sheets.length);
      const dataUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = width * 2;
          canvas.height = height * 2;
          const ctx = canvas.getContext("2d");
          ctx.scale(2, 2);
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((pngBlob) => {
            if (pngBlob) {
              const name = (sh.name || "folha").replace(/[^\w\d\-]+/g, "_");
              downloadBlob(pngBlob, `${name}_2x.png`);
            } else {
              this.showBanner("Exportação PNG", "Não foi possível gerar a imagem PNG neste navegador. Utilize Exportar SVG ou PDF.");
            }
          }, "image/png");
        } catch (err) {
          this.showBanner("Exportação PNG", "Erro ao converter prancha para PNG: " + err.message);
        }
      };
      img.onerror = () => {
        this.showBanner("Exportação PNG", "Falha ao renderizar SVG para PNG. Utilize Exportar SVG ou PDF.");
      };
      img.src = dataUrl;
    },

    exportPDF() {
      const container = document.getElementById("print-sheets-container");
      const sheets = window.CAD.project.sheets;
      container.innerHTML = sheets
        .map((sh, idx) => {
          const svgStr = window.CAD.buildStandaloneSheetSVG(sh, idx, sheets.length);
          return `<div class="print-sheet-page">${svgStr}</div>`;
        })
        .join("");

      setTimeout(() => {
        window.print();
      }, 60);
    },
  };

  window.UI = UI;

  function reportStartupError(msg) {
    console.error("[ElectroFluid CAD Pro]", msg);
    const banner = document.getElementById("startup-error-banner");
    const msgEl = document.getElementById("startup-error-message");
    if (banner && msgEl) {
      msgEl.textContent = " " + String(msg || "Falha desconhecida ao iniciar.");
      banner.hidden = false;
    }
  }

  function runStartupSelfCheck() {
    const errors = [];
    const symbolCount = window.SYMBOLS ? Object.keys(window.SYMBOLS).length : 0;
    if (!window.SYMBOLS || symbolCount < 45) {
      errors.push("Biblioteca window.SYMBOLS incompleta ou não carregada.");
    } else {
      const cats = new Set(Object.values(window.SYMBOLS).map((s) => s.category));
      ["Elétrica Potência", "Elétrica Comando", "Pneumática", "Hidráulica", "CLP"].forEach((c) => {
        if (!cats.has(c)) errors.push(`Categoria ausente na biblioteca: ${c}.`);
      });
    }
    if (!window.CAD || !window.CAD.svg || !window.CAD.project) {
      errors.push("Motor CAD (window.CAD) não inicializado.");
    }
    if (!window.SIM || typeof window.SIM.step !== "function") {
      errors.push("Motor de simulação (window.SIM) não inicializado.");
    }
    if (!window.UI || !window.UI._initialized) {
      errors.push("Controlador de interface (window.UI) não inicializado.");
    }
    const libCards = document.querySelectorAll("#lib-categories .lib-item").length;
    if (libCards === 0) {
      errors.push("Nenhum símbolo renderizado no painel Biblioteca.");
    } else if (symbolCount > 0 && libCards !== symbolCount) {
      errors.push(`Biblioteca renderizou ${libCards}/${symbolCount} símbolos.`);
    }
    const sheetTabs = document.querySelectorAll("#sheet-tabs .sheet-tab").length;
    if (sheetTabs === 0) {
      errors.push("Abas de folhas não renderizadas no rodapé.");
    }
    if (!document.getElementById("btn-collapse-left") || !document.getElementById("btn-reopen-left")) {
      errors.push("Controles de minimizar/reabrir biblioteca ausentes.");
    }
    if (window.CAD && typeof window.CAD.verifyCanvasIntegrity === "function" && !window.CAD.verifyCanvasIntegrity(true)) {
      errors.push("Camada vetorial SVG inconsistente após inicialização.");
    }

    if (errors.length > 0) {
      reportStartupError(errors.join(" | "));
      return false;
    }
    return true;
  }

  function bootElectroFluid() {
    if (window.__EFCAD_BOOTED__) return;
    window.__EFCAD_BOOTED__ = true;

    const closeErrBtn = document.getElementById("startup-error-close");
    if (closeErrBtn) {
      closeErrBtn.addEventListener("click", () => {
        const b = document.getElementById("startup-error-banner");
        if (b) b.hidden = true;
      });
    }

    try {
      if (!window.CAD || !window.UI || !window.SIM || !window.SYMBOLS) {
        throw new Error("Módulos principais (SYMBOLS/CAD/SIM/UI) não estão disponíveis.");
      }
      window.CAD.init();
      window.UI.init();
      if (
        window.CAD.project.sheets.length === 1 &&
        window.CAD.project.sheets[0].components.length === 0
      ) {
        window.UI.loadExample("ex1_direct_start");
      }
      runStartupSelfCheck();
    } catch (err) {
      reportStartupError(err && err.message ? err.message : String(err));
    }
  }

  if (typeof window.addEventListener === "function") {
    window.addEventListener("error", (ev) => {
      if (!window.__EFCAD_READY_OK__ && ev && ev.message) {
        reportStartupError(ev.message);
      }
    });
    window.addEventListener("unhandledrejection", (ev) => {
      if (!window.__EFCAD_READY_OK__ && ev && ev.reason) {
        reportStartupError(ev.reason.message || String(ev.reason));
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bootElectroFluid();
      window.__EFCAD_READY_OK__ = true;
    });
  } else {
    bootElectroFluid();
    window.__EFCAD_READY_OK__ = true;
  }
})();
