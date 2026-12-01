import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const cssPath = path.join(root, 'src', '01_styles.css');
const mobileCssPath = path.join(root, 'scripts', 'mobile_assets', 'mobile_touch.css');
const mobileSymbolsPath = path.join(root, 'scripts', 'mobile_assets', 'mobile_symbols_patch.js');
const mobileJsPath = path.join(root, 'scripts', 'mobile_assets', 'mobile_touch.js');

let html = fs.readFileSync(htmlPath, 'utf8');
const desktopCss = fs.readFileSync(cssPath, 'utf8');
const mobileCss = fs.readFileSync(mobileCssPath, 'utf8');

if (/<\/style/i.test(desktopCss) || /<\/style/i.test(mobileCss)) {
  throw new Error('CSS contains </style which would break inline <style> tag');
}

// 1. Viewport touch + título mobile
html = html.replace(
  /<meta\s+name=["']viewport["'][^>]*>/i,
  '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />'
);
html = html.replace(
  /<title>[\s\S]*?<\/title>/i,
  '<title>ElectroFluid CAD Pro Mobile — Touch &amp; Simulador Multifísico</title>'
);

// 2. CSS inline (desktop + mobile touch layer)
const cssLinkRe = /<link\s+rel=["']stylesheet["']\s+href=["']src\/01_styles\.css["']\s*\/?>/i;
if (!cssLinkRe.test(html)) {
  throw new Error('Could not find src/01_styles.css <link> placeholder in index.html');
}
html = html.replace(cssLinkRe, () => `<style>\n${desktopCss}\n\n${mobileCss}\n    </style>`);

// 3. Injeção do botão Menu Mobile na topbar + ID no grupo desktop de ferramentas
if (!html.includes('<nav class="topbar-menus"')) {
  throw new Error('Could not find topbar-menus in index.html');
}
html = html.replace(
  '<nav class="topbar-menus" aria-label="Menu principal">',
  '<button type="button" id="btn-mobile-menu" class="mobile-menu-trigger" aria-label="Abrir Menu Principal">☰ Menu</button>\n        <nav class="topbar-menus" aria-label="Menu principal">'
);
html = html.replace(
  '<div class="toolbar-group" role="toolbar" aria-label="Ferramentas CAD">',
  '<div id="toolbar-cad-desktop" class="toolbar-group" role="toolbar" aria-label="Ferramentas CAD">'
);

// 4. Melhorar rótulos dos botões de recolher Biblioteca/Inspetor e textos de ajuda para toque
html = html.replace(
  '<button type="button" id="btn-collapse-left" class="panel-collapse-btn" title="Minimizar Biblioteca" aria-label="Minimizar Biblioteca">«</button>',
  '<button type="button" id="btn-collapse-left" class="panel-collapse-btn" title="Fechar Biblioteca" aria-label="Fechar Biblioteca">✕ Fechar</button>'
);
html = html.replace(
  '<button type="button" id="btn-collapse-right" class="panel-collapse-btn" title="Minimizar Inspetor" aria-label="Minimizar Inspetor">»</button>',
  '<button type="button" id="btn-collapse-right" class="panel-collapse-btn" title="Fechar Inspetor" aria-label="Fechar Inspetor">✕ Fechar</button>'
);
html = html.replace(
  'Clique ou arraste um símbolo para a prancha. Em simulação, clique nos componentes para atuar.',
  'Toque em um símbolo para inseri-lo na prancha. Durante a simulação, toque para atuar.'
);
html = html.replace(
  /<strong>Clique<\/strong> no símbolo\/TAG para editar[\s\S]*?<strong>Duplo clique<\/strong> alterna NA\/NF[\s\S]*?<strong>IN \/ OUT \/ M<\/strong> clicáveis para teste/,
  '<strong>Toque</strong> no símbolo ou TAG para editar &nbsp;•&nbsp; <strong>IN / OUT / M</strong> clicáveis para testar'
);

// 5. Controles flutuantes na prancha (barra contextual + zoom FAB)
const tooltipMarker = '<div id="cad-tooltip" class="cad-tooltip" hidden role="tooltip"></div>';
if (!html.includes(tooltipMarker)) {
  throw new Error('Could not find cad-tooltip marker');
}
html = html.replace(
  tooltipMarker,
  `${tooltipMarker}
          <div id="mobile-floating-bar" class="mobile-floating-bar" hidden></div>
          <div class="mobile-zoom-fab" aria-label="Controles de Zoom">
            <button type="button" id="mob-zoom-in" class="mobile-zoom-btn" aria-label="Aumentar Zoom">+</button>
            <button type="button" id="mob-zoom-out" class="mobile-zoom-btn" aria-label="Diminuir Zoom">−</button>
            <button type="button" id="mob-zoom-fit" class="mobile-zoom-btn fit" aria-label="Ajustar Tela">Fit</button>
          </div>`
);

// 6. Backdrop, Dock inferior, Menu Mobile, Bandeja de Ferramentas e Seletor de Folhas
const footerEndMarker = '</footer>\n    </div>';
if (!html.includes(footerEndMarker)) {
  throw new Error('Could not find footer end marker');
}

const mobileShellMarkup = `</footer>

      <!-- Dock Inferior Fixo para Polegares -->
      <nav id="mobile-bottom-dock" class="mobile-bottom-dock" aria-label="Navegação Mobile">
        <button type="button" id="mob-dock-library" class="mobile-dock-btn" aria-label="Abrir Biblioteca de Símbolos">
          <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="11" y="3" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="3" y="11" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="11" y="11" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>
          <span>Biblioteca</span>
        </button>
        <button type="button" id="mob-dock-tools" class="mobile-dock-btn" aria-label="Ferramentas CAD">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 15h6V5h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="3" cy="15" r="2" fill="currentColor"/><circle cx="17" cy="5" r="2" fill="currentColor"/></svg>
          <span id="mob-dock-tool-label">Sel.</span>
        </button>
        <button type="button" id="mob-dock-inspector" class="mobile-dock-btn" aria-label="Abrir Inspetor de Propriedades">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 5h12M4 10h12M4 15h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          <span>Inspetor</span>
          <span id="mob-insp-badge" class="mobile-dock-badge" hidden></span>
        </button>
        <button type="button" id="mob-dock-sheets" class="mobile-dock-btn" aria-label="Alternar Folhas">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h7l4 4v10H5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 3v4h4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>
          <span id="mob-dock-sheet-label">Folha 1</span>
        </button>
        <button type="button" id="mob-dock-ladder" class="mobile-dock-btn" aria-label="Abrir Editor CLP Ladder">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3v14M16 3v14M4 7h4M12 7h4M8 5v4M12 5v4M4 13h12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
          <span>Ladder</span>
        </button>
      </nav>

      <div id="mobile-drawer-backdrop" class="mobile-drawer-backdrop" hidden></div>

      <!-- Menu Principal Mobile -->
      <div id="mobile-action-menu" class="mobile-action-menu" hidden role="dialog" aria-label="Menu de Ações">
        <div class="mobile-menu-header">
          <h3>Menu ElectroFluid Mobile</h3>
          <button type="button" id="btn-mobile-menu-close" class="panel-collapse-btn">✕</button>
        </div>

        <div class="mobile-menu-section">
          <div class="mobile-menu-section-title">Tema &amp; Velocidade</div>
          <div class="mobile-grid-3">
            <button type="button" id="mob-theme-dark" class="mobile-menu-btn">🌙 Escuro</button>
            <button type="button" id="mob-theme-light" class="mobile-menu-btn">☀ Claro</button>
            <select id="mob-sim-speed" aria-label="Velocidade da Simulação" style="min-height:44px;font-size:13px;">
              <option value="0.25">0.25x</option>
              <option value="0.5">0.5x</option>
              <option value="1" selected>1x</option>
              <option value="2">2x</option>
            </select>
          </div>
        </div>

        <div class="mobile-menu-section">
          <div class="mobile-menu-section-title">Projeto &amp; Exportação</div>
          <div class="mobile-grid-2">
            <button type="button" id="mob-btn-new" class="mobile-menu-btn">📄 Novo Projeto</button>
            <button type="button" id="mob-btn-open" class="mobile-menu-btn">📂 Abrir .efcad</button>
            <button type="button" id="mob-btn-save" class="mobile-menu-btn">💾 Salvar .efcad</button>
            <button type="button" id="mob-btn-bom" class="mobile-menu-btn">📋 Lista BOM</button>
            <button type="button" id="mob-btn-titleblock" class="mobile-menu-btn">🏷 Carimbo ABNT</button>
            <button type="button" id="mob-btn-ladder" class="mobile-menu-btn">⚡ Editor Ladder</button>
            <button type="button" id="mob-btn-trajeto" class="mobile-menu-btn">📈 Trajeto-Passo</button>
            <button type="button" id="mob-btn-erc" class="mobile-menu-btn">✅ Validar ERC</button>
            <button type="button" id="mob-btn-svg" class="mobile-menu-btn">🖼 Exportar SVG</button>
            <button type="button" id="mob-btn-png" class="mobile-menu-btn">📷 Exportar PNG</button>
            <button type="button" id="mob-btn-bom-csv" class="mobile-menu-btn">📊 BOM (.csv)</button>
            <button type="button" id="mob-btn-pdf" class="mobile-menu-btn">🖨 Imprimir/PDF</button>
          </div>
        </div>

        <div class="mobile-menu-section">
          <div class="mobile-menu-section-title">Edição &amp; Prancha</div>
          <div class="mobile-grid-2">
            <button type="button" id="mob-btn-undo" class="mobile-menu-btn">↶ Desfazer</button>
            <button type="button" id="mob-btn-redo" class="mobile-menu-btn">↷ Refazer</button>
            <button type="button" id="mob-btn-rotate" class="mobile-menu-btn">↻ Girar 90°</button>
            <button type="button" id="mob-btn-flip" class="mobile-menu-btn">⇄ Espelhar</button>
            <button type="button" id="mob-btn-dup" class="mobile-menu-btn">⧉ Duplicar</button>
            <button type="button" id="mob-btn-del" class="mobile-menu-btn danger">🗑 Excluir</button>
            <button type="button" id="mob-btn-fit" class="mobile-menu-btn">⛶ Ajustar Tela</button>
          </div>
        </div>

        <div class="mobile-menu-section" style="margin-bottom:0;">
          <div class="mobile-menu-section-title">Circuitos-Exemplo</div>
          <button type="button" class="mobile-example-btn" data-mob-example="ex1_direct_start"><span>1. Partida Direta com Selo</span><small>Elétrica</small></button>
          <button type="button" class="mobile-example-btn" data-mob-example="ex2_reversing"><span>2. Reversão c/ Intertravamento</span><small>Elétrica</small></button>
          <button type="button" class="mobile-example-btn" data-mob-example="ex3_star_delta"><span>3. Estrela-Triângulo Temporizada</span><small>Elétrica</small></button>
          <button type="button" class="mobile-example-btn" data-mob-example="ex4_pneumatic_auto"><span>4. Ciclo Pneumático A+ A-</span><small>Pneumática</small></button>
          <button type="button" class="mobile-example-btn" data-mob-example="ex5_electropneumatic_seq"><span>5. Eletropneumática A+ B+ A- B-</span><small>Eletropneum.</small></button>
          <button type="button" class="mobile-example-btn" data-mob-example="ex6_plc_ladder"><span>6. Automação com CLP Ladder</span><small>Misto</small></button>
          <button type="button" class="mobile-example-btn" data-mob-example="ex7_weg_vfd"><span>7. Inversor WEG CFW300 + Motor 3~</span><small>Elétrica</small></button>
        </div>
      </div>

      <!-- Bandeja de Ferramentas CAD -->
      <div id="mobile-tool-tray" class="mobile-popover-sheet" hidden role="dialog" aria-label="Ferramentas CAD">
        <div class="mobile-menu-header">
          <h3>Ferramentas de Desenho</h3>
          <button type="button" id="btn-mobile-tool-close" class="panel-collapse-btn">✕</button>
        </div>
        <div class="mobile-grid-2">
          <button type="button" class="mobile-menu-btn active" data-mob-tool="select">↖ Selecionar / Mover</button>
          <button type="button" class="mobile-menu-btn" data-mob-tool="pan">✋ Mover Prancha (Pan)</button>
          <button type="button" class="mobile-menu-btn" data-mob-tool="wire_electric">⚡ Fio Elétrico</button>
          <button type="button" class="mobile-menu-btn" data-mob-tool="wire_pneumatic">💨 Tubo Pneumático</button>
          <button type="button" class="mobile-menu-btn" data-mob-tool="wire_hydraulic">🛢 Mang. Hidráulica</button>
          <button type="button" class="mobile-menu-btn" data-mob-tool="text">T Texto Técnico</button>
          <button type="button" id="mob-btn-snap" class="mobile-menu-btn active">Snap: ON</button>
          <button type="button" id="mob-btn-grid" class="mobile-menu-btn active">Grade: ON</button>
        </div>
      </div>

      <!-- Seletor de Folhas Mobile -->
      <div id="mobile-sheet-popover" class="mobile-popover-sheet" hidden role="dialog" aria-label="Folhas do Projeto">
        <div class="mobile-menu-header">
          <h3>Folhas do Projeto</h3>
          <div style="display:flex;gap:6px;">
            <button type="button" id="mob-btn-add-sheet" class="mobile-float-btn primary">+ Folha</button>
            <button type="button" id="btn-mobile-sheet-close" class="panel-collapse-btn">✕</button>
          </div>
        </div>
        <div id="mobile-sheet-list"></div>
      </div>
    </div>`;

html = html.replace(footerEndMarker, () => mobileShellMarkup);

// 7. Carrega os scripts em memória e injeta os 3 novos símbolos no solver elétrico sem alterar os arquivos originais
let code02 = fs.readFileSync(path.join(root, 'src/02_symbols_electrical.js'), 'utf8');
let code03 = fs.readFileSync(path.join(root, 'src/03_symbols_fluid_plc.js'), 'utf8');
let codePatchSymbols = fs.readFileSync(mobileSymbolsPath, 'utf8');
let code04 = fs.readFileSync(path.join(root, 'src/04_cad_engine.js'), 'utf8');
let code05 = fs.readFileSync(path.join(root, 'src/05_sim_engine.js'), 'utf8');
let code06 = fs.readFileSync(path.join(root, 'src/06_templates_ui.js'), 'utf8');
let codeMobileJs = fs.readFileSync(mobileJsPath, 'utf8');

// Injeta avaliação elétrica dos 3 novos símbolos dentro de SIM._solveElectric
const markerEmerg = `              case "el_btn_emerg":\n                if (!(st.pressed || st.latched)) unionPorts(c.id, "1", "2");\n                break;`;
if (!code05.includes(markerEmerg)) {
  throw new Error('Could not find el_btn_emerg marker in src/05_sim_engine.js');
}
code05 = code05.replace(
  markerEmerg,
  `${markerEmerg}\n              case "el_btn_emerg_no":\n                if (st.pressed || st.latched) unionPorts(c.id, "3", "4");\n                break;`
);

const markerTonNc = `              case "el_contact_ton_nc":\n                st.open = !!this.simState.timerDone[tag];\n                if (!st.open) unionPorts(c.id, "15", "16");\n                break;`;
if (!code05.includes(markerTonNc)) {
  throw new Error('Could not find el_contact_ton_nc marker in src/05_sim_engine.js');
}
code05 = code05.replace(
  markerTonNc,
  `${markerTonNc}
              case "el_contact_spdt":
                st.closed = !!this.simState.coilActive[tag];
                if (st.closed) unionPorts(c.id, "11", "14");
                else unionPorts(c.id, "11", "12");
                break;
              case "el_contact_ton_spdt":
                st.closed = !!this.simState.timerDone[tag];
                if (st.closed) unionPorts(c.id, "15", "18");
                else unionPorts(c.id, "15", "16");
                break;`
);

const markerEnergized = `            } else if (c.type === "el_brk_1p" || c.type === "el_fuse" || c.type === "el_btn_nc" || c.type === "el_btn_emerg" || c.type === "el_limit_nc" || c.type === "el_contact_nc" || c.type === "el_ol_nc" || c.type === "el_contact_ton_nc") {`;
if (!code05.includes(markerEnergized)) {
  throw new Error('Could not find energized check marker in src/05_sim_engine.js');
}
code05 = code05.replace(
  markerEnergized,
  `            } else if (c.type === "el_contact_spdt" || c.type === "el_contact_ton_spdt" || c.type === "el_btn_emerg_no") {
              const pCom = c.type === "el_contact_spdt" ? "11" : c.type === "el_contact_ton_spdt" ? "15" : "3";
              const pots = getPortPots(c.id, pCom);
              st.energized = !!(pots && pots.size);
${markerEnergized}`
);

const scriptChunks = [
  { name: 'src/02_symbols_electrical.js', code: code02 },
  { name: 'src/03_symbols_fluid_plc.js', code: code03 },
  { name: 'mobile_symbols_patch.js', code: codePatchSymbols },
  { name: 'src/04_cad_engine.js', code: code04 },
  { name: 'src/05_sim_engine.js (mobile-extended)', code: code05 },
  { name: 'src/06_templates_ui.js', code: code06 },
  { name: 'mobile_touch.js', code: codeMobileJs },
];

for (const ch of scriptChunks) {
  if (/<\/script/i.test(ch.code)) {
    throw new Error(`${ch.name} contains </script which would break inline <script> tag`);
  }
}

const preBootDiagnosticScript = `<script>
      (function () {
        window.__EFCAD_BOOT_ERRORS__ = [];
        window.__EFCAD_SHOW_ERR__ = function (msg) {
          window.__EFCAD_BOOT_ERRORS__.push(String(msg));
          console.error('[ElectroFluid Mobile Standalone]', msg);
          function show() {
            var b = document.getElementById('startup-error-banner');
            var m = document.getElementById('startup-error-message');
            if (b && m) {
              m.textContent = ' ' + window.__EFCAD_BOOT_ERRORS__.join(' | ');
              b.hidden = false;
            }
          }
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', show);
          } else {
            show();
          }
        };
        window.addEventListener('error', function (ev) {
          if (!window.__EFCAD_READY_OK__ && ev && ev.message) {
            window.__EFCAD_SHOW_ERR__(ev.message);
          }
        });
      })();
    </script>`;

const postBootCheckScript = `<script>
      (function () {
        function verifyMobileStandalone() {
          var missing = [];
          if (!window.SYMBOLS || Object.keys(window.SYMBOLS).length < 60) missing.push('SYMBOLS');
          if (!window.SYMBOLS || !window.SYMBOLS.el_btn_emerg_no || !window.SYMBOLS.el_contact_spdt || !window.SYMBOLS.el_contact_ton_spdt) {
            missing.push('Novos Símbolos Mobile');
          }
          if (!window.CAD || !window.CAD.project) missing.push('CAD');
          if (!window.SIM || typeof window.SIM.step !== 'function') missing.push('SIM');
          if (!window.UI || !window.UI._initialized) missing.push('UI');
          if (document.querySelectorAll('#lib-categories .lib-item').length === 0) missing.push('Biblioteca vazia');
          if (missing.length > 0 && typeof window.__EFCAD_SHOW_ERR__ === 'function') {
            window.__EFCAD_SHOW_ERR__('Falha na auto-checagem mobile standalone: ' + missing.join(', '));
          }
        }
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', function () {
            setTimeout(verifyMobileStandalone, 60);
          });
        } else {
          setTimeout(verifyMobileStandalone, 60);
        }
      })();
    </script>`;

const scriptBlockRegex = /<!-- ==================== SCRIPTS ORDENADOS DO SISTEMA ==================== -->[\s\S]*?<\/body>/i;
if (!scriptBlockRegex.test(html)) {
  throw new Error('Could not find script block in index.html');
}

const inlineScripts = scriptChunks.map(
  (ch) => `    <!-- Embedded: ${ch.name} -->\n    <script>\n${ch.code}\n    </script>`
);

const replacementScripts = [
  '<!-- ==================== SCRIPTS EMBUTIDOS OFFLINE MOBILE (STANDALONE) ==================== -->',
  `    ${preBootDiagnosticScript}`,
  ...inlineScripts,
  `    ${postBootCheckScript}`,
  '  </body>',
].join('\n');

html = html.replace(scriptBlockRegex, () => replacementScripts);

// Verifica pureza offline (sem recursos externos, sem type="module", sem fetch())
if (
  /<script[^>]+src=/i.test(html) ||
  /<link[^>]+rel=["']stylesheet["']/i.test(html) ||
  /type=["']module["']/i.test(html) ||
  /\bfetch\s*\(/i.test(html)
) {
  throw new Error('Mobile standalone HTML contains forbidden external links, module scripts, or fetch()!');
}

const outPath = path.join(root, 'electrofluid-cad-pro-mobile.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Generated ${outPath} (${Buffer.byteLength(html, 'utf8')} bytes)`);
