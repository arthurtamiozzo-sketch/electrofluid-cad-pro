import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const MOBILE_HTML_PATH = path.resolve(process.cwd(), 'electrofluid-cad-pro-mobile.html');

function extractInlineScripts(html) {
  const scripts = [];
  const re = /<script>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    scripts.push(m[1]);
  }
  return scripts;
}

function loadMobileStandaloneSandbox({ blockLocalStorage = false } = {}) {
  const html = fs.readFileSync(MOBILE_HTML_PATH, 'utf8');
  const scripts = extractInlineScripts(html);
  assert.ok(scripts.length >= 8, `Expected >=8 inline scripts in mobile HTML, got ${scripts.length}`);

  const storage = new Map();
  const noop = () => {};
  const makeEl = () => ({
    innerHTML: '',
    textContent: '',
    value: '',
    hidden: true,
    disabled: false,
    dataset: {},
    style: {},
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute: noop,
    getAttribute: () => null,
    addEventListener: noop,
    appendChild: noop,
    insertAdjacentHTML: noop,
    insertBefore: noop,
    remove: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: () => null,
    getBoundingClientRect: () => ({ width: 390, height: 680, left: 0, top: 0 }),
  });

  const brokenStorage = {
    getItem() {
      throw new Error('SecurityError: storage blocked in file://');
    },
    setItem() {
      throw new Error('SecurityError: storage blocked in file://');
    },
    removeItem() {
      throw new Error('SecurityError: storage blocked in file://');
    },
  };

  const sandbox = {
    console,
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    Int32Array,
    Float64Array,
    Uint8Array,
    Date,
    setTimeout: () => 0,
    clearTimeout: noop,
    setInterval,
    clearInterval,
    addEventListener: noop,
    removeEventListener: noop,
    innerWidth: 390,
    innerHeight: 844,
    localStorage: blockLocalStorage
      ? brokenStorage
      : {
          getItem: (k) => (storage.has(k) ? storage.get(k) : null),
          setItem: (k, v) => storage.set(k, String(v)),
          removeItem: (k) => storage.delete(k),
        },
    document: {
      readyState: 'complete',
      addEventListener: noop,
      getElementById: () => makeEl(),
      querySelectorAll: () => [],
      querySelector: () => null,
      createElement: () => makeEl(),
      documentElement: {
        _attrs: {},
        setAttribute(k, v) { this._attrs[k] = String(v); },
        getAttribute(k) { return this._attrs[k] || null; },
      },
      body: {
        _attrs: {},
        classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
        setAttribute(k, v) { this._attrs[k] = String(v); },
        getAttribute(k) { return this._attrs[k] || null; },
      },
      activeElement: null,
    },
  };
  sandbox.window = sandbox;

  const ctx = vm.createContext(sandbox);
  for (let i = 0; i < scripts.length; i++) {
    vm.runInContext(scripts[i], ctx, { filename: `mobile_inline_${i}.js` });
  }

  ctx.CAD.render = noop;
  ctx.CAD.renderLive = noop;
  ctx.CAD.renderOverlay = noop;
  ctx.CAD.fitToScreen = noop;
  ctx.CAD.applyViewTransform = noop;
  ctx.CAD.newProject();
  return { ctx, html };
}

test('Mobile standalone HTML has zero external dependencies and includes touch shell markup', () => {
  const html = fs.readFileSync(MOBILE_HTML_PATH, 'utf8');
  assert.equal(/<script[^>]+src=/i.test(html), false, 'Must not contain external <script src>');
  assert.equal(/<link[^>]+rel=["']stylesheet["']/i.test(html), false, 'Must not contain external stylesheet <link>');
  assert.equal(/type=["']module["']/i.test(html), false, 'Must not contain type="module"');
  assert.equal(/\bfetch\s*\(/i.test(html), false, 'Must not contain fetch()');

  assert.ok(html.includes('id="mobile-bottom-dock"'));
  assert.ok(html.includes('id="mobile-floating-bar"'));
  assert.ok(html.includes('id="mobile-action-menu"'));
  assert.ok(html.includes('id="mobile-tool-tray"'));
  assert.ok(html.includes('id="mobile-sheet-popover"'));
  assert.ok(html.includes('touch-action: none'));
});

test('Mobile bundle includes all desktop symbols plus the 3 new IEC 60617 symbols aligned to 20px grid', () => {
  const { ctx } = loadMobileStandaloneSandbox();
  const required = ['el_btn_emerg_no', 'el_contact_spdt', 'el_contact_ton_spdt'];
  for (const id of required) {
    assert.ok(ctx.SYMBOLS[id], `Missing required symbol ${id}`);
  }

  const defs = Object.values(ctx.SYMBOLS);
  assert.ok(defs.length >= 60, `Expected >=60 symbols in mobile bundle, got ${defs.length}`);
  for (const def of defs) {
    const dummy = { id: 't1', type: def.id, tag: def.tagPrefix, x: 0, y: 0, rotation: 0, flipX: false, props: def.defaultProps || {} };
    const ports = typeof def.getPorts === 'function' ? def.getPorts(dummy) : def.ports;
    assert.ok(Array.isArray(ports) && ports.length > 0);
    for (const pt of ports) {
      assert.equal(Math.abs(pt.x % 20), 0, `${def.id} port ${pt.id} x=${pt.x} not multiple of 20`);
      assert.equal(Math.abs(pt.y % 20), 0, `${def.id} port ${pt.id} y=${pt.y} not multiple of 20`);
    }
    const svg = def.render(dummy, null);
    assert.ok(typeof svg === 'string' && svg.length > 10);
  }
});

test('el_btn_emerg_no & el_contact_spdt (11-12-14) simulate accurately and reset on Stop', () => {
  const { ctx } = loadMobileStandaloneSandbox();
  ctx.CAD.loadProject({
    version: '1.0',
    meta: { title: 'Teste SPDT + Emerg NA', paperSize: 'A4' },
    activeSheetId: 's1',
    sheets: [
      {
        id: 's1',
        name: 'Folha 1',
        components: [
          { id: 'p24', type: 'el_src_24v', tag: '+24V', x: 200, y: 60, rotation: 0, flipX: false, props: {} },
          { id: 'p0v', type: 'el_src_0v', tag: '0V', x: 200, y: 400, rotation: 0, flipX: false, props: {} },
          { id: 'em', type: 'el_btn_emerg_no', tag: 'S0', x: 200, y: 140, rotation: 0, flipX: false, props: { latched: false } },
          { id: 'k1', type: 'el_coil_k', tag: 'K1', x: 200, y: 280, rotation: 0, flipX: false, props: {} },
          { id: 'spdt', type: 'el_contact_spdt', tag: 'K1', x: 380, y: 180, rotation: 0, flipX: false, props: {} },
          { id: 'h_nc', type: 'el_lamp', tag: 'H1', x: 320, y: 300, rotation: 0, flipX: false, props: {} },
          { id: 'h_na', type: 'el_lamp', tag: 'H2', x: 440, y: 300, rotation: 0, flipX: false, props: {} },
        ],
        wires: [
          { id: 'w1', domain: 'electric', wireType: 'command', points: [{ x: 200, y: 80 }, { x: 200, y: 100 }], from: { compId: 'p24', portId: 'P24' }, to: { compId: 'em', portId: '3' } },
          { id: 'w2', domain: 'electric', wireType: 'command', points: [{ x: 200, y: 180 }, { x: 200, y: 240 }], from: { compId: 'em', portId: '4' }, to: { compId: 'k1', portId: 'A1' } },
          { id: 'w3', domain: 'electric', wireType: 'command', points: [{ x: 200, y: 320 }, { x: 200, y: 380 }], from: { compId: 'k1', portId: 'A2' }, to: { compId: 'p0v', portId: '0V' } },
          { id: 'w4', domain: 'electric', wireType: 'command', points: [{ x: 200, y: 80 }, { x: 380, y: 80 }, { x: 380, y: 140 }], from: { compId: 'p24', portId: 'P24' }, to: { compId: 'spdt', portId: '11' } },
          { id: 'w5', domain: 'electric', wireType: 'command', points: [{ x: 360, y: 220 }, { x: 320, y: 220 }, { x: 320, y: 260 }], from: { compId: 'spdt', portId: '12' }, to: { compId: 'h_nc', portId: 'X1' } },
          { id: 'w6', domain: 'electric', wireType: 'command', points: [{ x: 400, y: 220 }, { x: 440, y: 220 }, { x: 440, y: 260 }], from: { compId: 'spdt', portId: '14' }, to: { compId: 'h_na', portId: 'X1' } },
          { id: 'w7', domain: 'electric', wireType: 'command', points: [{ x: 320, y: 340 }, { x: 320, y: 380 }, { x: 200, y: 380 }], from: { compId: 'h_nc', portId: 'X2' }, to: { compId: 'p0v', portId: '0V' } },
          { id: 'w8', domain: 'electric', wireType: 'command', points: [{ x: 440, y: 340 }, { x: 440, y: 380 }, { x: 200, y: 380 }], from: { compId: 'h_na', portId: 'X2' }, to: { compId: 'p0v', portId: '0V' } },
        ],
        junctions: [],
        texts: [],
      },
    ],
    ladder: { rungs: [] },
    bomSpecs: {},
  });

  // Repouso: Emergência NA aberta -> K1 OFF -> 11-12 fechado (H1 ON, H2 OFF)
  ctx.SIM.reset();
  ctx.SIM.stepOnce();
  assert.equal(ctx.SIM.simState.compStates.k1.energized, false);
  assert.equal(ctx.SIM.simState.compStates.h_nc.energized, true);
  assert.equal(ctx.SIM.simState.compStates.h_na.energized, false);

  // Toca Emergência Cogumelo NA -> trava fechada -> K1 ON -> 11-14 fechado (H1 OFF, H2 ON)
  assert.equal(ctx.SIM.isInteractiveType('el_btn_emerg_no'), true);
  const emComp = ctx.CAD.getComponentById('em');
  ctx.SIM.handlePointerDown(emComp, false);
  ctx.SIM.step(20);
  ctx.SIM.step(20);
  assert.equal(ctx.SIM.simState.compStates.k1.energized, true);
  assert.equal(ctx.SIM.simState.compStates.spdt.closed, true);
  assert.equal(ctx.SIM.simState.compStates.h_nc.energized, false);
  assert.equal(ctx.SIM.simState.compStates.h_na.energized, true);

  // Stop reseta tudo ao repouso
  ctx.SIM.stop();
  assert.equal(ctx.SIM.simState.compStates.k1.energized, false);
  assert.equal(ctx.SIM.simState.compStates.em.pressed, false);
  assert.equal(ctx.SIM.simState.compStates.spdt.closed, false);
});

test('el_contact_ton_spdt (15-16-18) switches from 15-16 to 15-18 when KT1 times out', () => {
  const { ctx } = loadMobileStandaloneSandbox();
  ctx.CAD.loadProject({
    version: '1.0',
    meta: { title: 'Teste TON SPDT', paperSize: 'A4' },
    activeSheetId: 's1',
    sheets: [
      {
        id: 's1',
        name: 'Folha 1',
        components: [
          { id: 'p24', type: 'el_src_24v', tag: '+24V', x: 200, y: 60, rotation: 0, flipX: false, props: {} },
          { id: 'p0v', type: 'el_src_0v', tag: '0V', x: 200, y: 400, rotation: 0, flipX: false, props: {} },
          { id: 'kt1', type: 'el_coil_ton', tag: 'KT1', x: 200, y: 200, rotation: 0, flipX: false, props: { presetMs: 200 } },
          { id: 't_spdt', type: 'el_contact_ton_spdt', tag: 'KT1', x: 380, y: 180, rotation: 0, flipX: false, props: {} },
          { id: 'h_nc', type: 'el_lamp', tag: 'H1', x: 320, y: 300, rotation: 0, flipX: false, props: {} },
          { id: 'h_na', type: 'el_lamp', tag: 'H2', x: 440, y: 300, rotation: 0, flipX: false, props: {} },
        ],
        wires: [
          { id: 'w1', domain: 'electric', wireType: 'command', points: [{ x: 200, y: 80 }, { x: 200, y: 160 }], from: { compId: 'p24', portId: 'P24' }, to: { compId: 'kt1', portId: 'A1' } },
          { id: 'w2', domain: 'electric', wireType: 'command', points: [{ x: 200, y: 240 }, { x: 200, y: 380 }], from: { compId: 'kt1', portId: 'A2' }, to: { compId: 'p0v', portId: '0V' } },
          { id: 'w3', domain: 'electric', wireType: 'command', points: [{ x: 200, y: 80 }, { x: 380, y: 80 }, { x: 380, y: 140 }], from: { compId: 'p24', portId: 'P24' }, to: { compId: 't_spdt', portId: '15' } },
          { id: 'w4', domain: 'electric', wireType: 'command', points: [{ x: 360, y: 220 }, { x: 320, y: 220 }, { x: 320, y: 260 }], from: { compId: 't_spdt', portId: '16' }, to: { compId: 'h_nc', portId: 'X1' } },
          { id: 'w5', domain: 'electric', wireType: 'command', points: [{ x: 400, y: 220 }, { x: 440, y: 220 }, { x: 440, y: 260 }], from: { compId: 't_spdt', portId: '18' }, to: { compId: 'h_na', portId: 'X1' } },
          { id: 'w6', domain: 'electric', wireType: 'command', points: [{ x: 320, y: 340 }, { x: 320, y: 380 }, { x: 200, y: 380 }], from: { compId: 'h_nc', portId: 'X2' }, to: { compId: 'p0v', portId: '0V' } },
          { id: 'w7', domain: 'electric', wireType: 'command', points: [{ x: 440, y: 340 }, { x: 440, y: 380 }, { x: 200, y: 380 }], from: { compId: 'h_na', portId: 'X2' }, to: { compId: 'p0v', portId: '0V' } },
        ],
        junctions: [],
        texts: [],
      },
    ],
    ladder: { rungs: [] },
    bomSpecs: {},
  });

  ctx.SIM.reset();
  ctx.SIM.step(40);
  assert.equal(ctx.SIM.simState.compStates.h_nc.energized, true);
  assert.equal(ctx.SIM.simState.compStates.h_na.energized, false);

  for (let i = 0; i < 12; i++) ctx.SIM.step(20);
  assert.equal(ctx.SIM.simState.timerDone.KT1, true);
  assert.equal(ctx.SIM.simState.compStates.h_nc.energized, false);
  assert.equal(ctx.SIM.simState.compStates.h_na.energized, true);
});

test('Touch wiring tap, 20px nudge, 1-tap latch toggle, and file:// theme fallback work cleanly', () => {
  const { ctx } = loadMobileStandaloneSandbox({ blockLocalStorage: true });

  // Theme works safely when localStorage throws
  ctx.UI.applyTheme('light', true);
  assert.equal(ctx.UI.currentTheme, 'light');
  assert.equal(ctx.document.documentElement.getAttribute('data-theme'), 'light');

  // Add 2 components and wire them via 2 touch taps
  const src = ctx.CAD.addComponent('el_src_24v', 200, 100);
  const coil = ctx.CAD.addComponent('el_coil_k', 200, 200);
  assert.equal(ctx.CAD.getActiveSheet().wires.length, 0);

  ctx.CAD._handleMobileWiringTap({ x: 200, y: 120 }, 'electric'); // P24
  assert.ok(ctx.CAD._wiring);
  ctx.CAD._handleMobileWiringTap({ x: 200, y: 160 }, 'electric'); // A1
  assert.equal(ctx.CAD._wiring, null);
  assert.equal(ctx.CAD.getActiveSheet().wires.length, 1);

  // Nudge coil 20px right, verify connected wire updated
  ctx.CAD.selectedIds = new Set([coil.id]);
  ctx.CAD.nudgeSelection(20, 0);
  assert.equal(coil.x, 220);
  const w = ctx.CAD.getActiveSheet().wires[0];
  assert.equal(w.points[w.points.length - 1].x, 220);

  // 1-tap latch toggle replaces Shift+Click
  const btn = ctx.CAD.addComponent('el_btn_no', 300, 200);
  ctx.SIM.reset();
  ctx.SIM.toggleLatchComp(btn);
  assert.equal(ctx.SIM.simState.compStates[btn.id].latched, true);
  assert.equal(ctx.SIM.simState.compStates[btn.id].pressed, true);
});
