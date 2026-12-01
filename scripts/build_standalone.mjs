import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const cssPath = path.join(root, 'src', '01_styles.css');
const scriptFiles = [
  'src/02_symbols_electrical.js',
  'src/03_symbols_fluid_plc.js',
  'src/04_cad_engine.js',
  'src/05_sim_engine.js',
  'src/06_templates_ui.js',
];

let html = fs.readFileSync(htmlPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');

if (/<\/style/i.test(css)) {
  throw new Error('CSS contains </style which would break inline <style> tag');
}

const cssLinkRe = /<link\s+rel=["']stylesheet["']\s+href=["']src\/01_styles\.css["']\s*\/?>/i;
if (!cssLinkRe.test(html)) {
  throw new Error('Could not find src/01_styles.css <link> placeholder in index.html');
}

html = html.replace(cssLinkRe, () => `<style>\n${css}\n    </style>`);

const preBootDiagnosticScript = `<script>
      (function () {
        window.__EFCAD_BOOT_ERRORS__ = [];
        window.__EFCAD_SHOW_ERR__ = function (msg) {
          window.__EFCAD_BOOT_ERRORS__.push(String(msg));
          console.error('[ElectroFluid Standalone]', msg);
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
        function verifyStandalone() {
          var missing = [];
          if (!window.SYMBOLS || Object.keys(window.SYMBOLS).length < 45) missing.push('SYMBOLS');
          if (!window.CAD || !window.CAD.project) missing.push('CAD');
          if (!window.SIM || typeof window.SIM.step !== 'function') missing.push('SIM');
          if (!window.UI || !window.UI._initialized) missing.push('UI');
          if (document.querySelectorAll('#lib-categories .lib-item').length === 0) missing.push('Biblioteca vazia');
          if (missing.length > 0 && typeof window.__EFCAD_SHOW_ERR__ === 'function') {
            window.__EFCAD_SHOW_ERR__('Falha na auto-checagem standalone: ' + missing.join(', '));
          }
        }
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', function () {
            setTimeout(verifyStandalone, 50);
          });
        } else {
          setTimeout(verifyStandalone, 50);
        }
      })();
    </script>`;

const scriptBlockRegex = /<!-- ==================== SCRIPTS ORDENADOS DO SISTEMA ==================== -->[\s\S]*?<\/body>/i;
if (!scriptBlockRegex.test(html)) {
  throw new Error('Could not find script block in index.html');
}

const inlineScripts = scriptFiles.map((rel) => {
  const code = fs.readFileSync(path.join(root, rel), 'utf8');
  if (/<\/script/i.test(code)) {
    throw new Error(`${rel} contains </script which would break inline <script> tag`);
  }
  return `    <!-- Embedded: ${rel} -->\n    <script>\n${code}\n    </script>`;
});

const replacementScripts = [
  '<!-- ==================== SCRIPTS EMBUTIDOS OFFLINE (STANDALONE) ==================== -->',
  `    ${preBootDiagnosticScript}`,
  ...inlineScripts,
  `    ${postBootCheckScript}`,
  '  </body>',
].join('\n');

html = html.replace(scriptBlockRegex, () => replacementScripts);

// Verify no external script/stylesheet links remain
if (/<script[^>]+src=/i.test(html) || /<link[^>]+rel=["']stylesheet["']/i.test(html) || /type=["']module["']/i.test(html)) {
  throw new Error('Standalone HTML still contains external script/stylesheet/module references!');
}

const outPath = path.join(root, 'electrofluid-cad-pro-standalone.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Generated ${outPath} (${Buffer.byteLength(html, 'utf8')} bytes)`);
