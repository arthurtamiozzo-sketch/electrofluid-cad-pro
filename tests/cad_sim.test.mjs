import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function loadSandbox() {
  const storage = new Map();
  const noop = () => {};
  const makeEl = () => ({
    innerHTML: '',
    textContent: '',
    hidden: true,
    disabled: false,
    dataset: {},
    style: {},
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute: noop,
    addEventListener: noop,
    appendChild: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ width: 1200, height: 800, left: 0, top: 0 }),
  });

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
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    addEventListener: noop,
    removeEventListener: noop,
    innerWidth: 1440,
    innerHeight: 900,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    document: {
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
        setAttribute(k, v) { this._attrs[k] = String(v); },
        getAttribute(k) { return this._attrs[k] || null; },
      },
      activeElement: null,
    },
  };
  sandbox.window = sandbox;

  const files = [
    'src/02_symbols_electrical.js',
    'src/03_symbols_fluid_plc.js',
    'src/04_cad_engine.js',
    'src/05_sim_engine.js',
    'src/06_templates_ui.js',
  ];

  const ctx = vm.createContext(sandbox);
  for (const rel of files) {
    const code = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }

  // Initialize CAD project state without DOM rendering
  ctx.CAD.render = noop;
  ctx.CAD.renderLive = noop;
  ctx.CAD.renderOverlay = noop;
  ctx.CAD.fitToScreen = noop;
  ctx.CAD.applyViewTransform = noop;
  ctx.CAD.newProject();

  return ctx;
}

test('Symbol libraries satisfy global contract and 20px grid alignment', () => {
  const ctx = loadSandbox();
  const defs = Object.values(ctx.SYMBOLS);
  assert.ok(defs.length >= 45, `Expected >=45 symbols, got ${defs.length}`);

  for (const def of defs) {
    assert.ok(def.id && def.name && def.category && def.domain && def.standard && def.tagPrefix);
    assert.equal(typeof def.render, 'function');
    const dummy = { id: 't1', type: def.id, tag: def.tagPrefix, x: 0, y: 0, rotation: 0, flipX: false, props: def.defaultProps || {} };
    const ports = typeof def.getPorts === 'function' ? def.getPorts(dummy) : def.ports;
    assert.ok(Array.isArray(ports) && ports.length > 0, `Symbol ${def.id} must define ports`);
    for (const pt of ports) {
      assert.equal(Math.abs(pt.x % 20), 0, `${def.id} port ${pt.id} x=${pt.x} not multiple of 20`);
      assert.equal(Math.abs(pt.y % 20), 0, `${def.id} port ${pt.id} y=${pt.y} not multiple of 20`);
    }
    const svg = def.render(dummy, null);
    assert.equal(typeof svg, 'string');
    assert.ok(svg.length > 10);
  }
});

test('CAD port rotation/flip transforms and Undo/Redo work accurately', () => {
  const ctx = loadSandbox();
  const comp = ctx.CAD.addComponent('pn_flow_ctrl', 520, 240);
  comp.rotation = 90;
  const ports = ctx.CAD.getComponentPorts(comp);
  // pn_flow_ctrl base ports: 1(-40,0), 2(40,0) -> rot 90deg -> 1(520,200)? (x'= -y, y'= x) -> 1(520,200), 2(520,280)
  const p1 = ports.find((p) => p.id === '1');
  const p2 = ports.find((p) => p.id === '2');
  assert.deepEqual({ x: p1.x, y: p1.y }, { x: 520, y: 200 });
  assert.deepEqual({ x: p2.x, y: p2.y }, { x: 520, y: 280 });

  const initialCount = ctx.CAD.getActiveSheet().components.length;
  assert.equal(initialCount, 1);
  ctx.CAD.undo();
  assert.equal(ctx.CAD.getActiveSheet().components.length, 0);
  ctx.CAD.redo();
  assert.equal(ctx.CAD.getActiveSheet().components.length, 1);
});

test('All 7 example circuits pass ERC with 0 errors and 0 warnings', () => {
  const ctx = loadSandbox();
  assert.ok(Object.keys(ctx.UI.examples).length >= 7);
  for (const [key, proj] of Object.entries(ctx.UI.examples)) {
    ctx.CAD.loadProject(proj);
    const erc = ctx.CAD.validateERC();
    assert.equal(erc.length, 0, `Example ${key} produced ERC issues: ${JSON.stringify(erc)}`);
  }
});

test('ex1 direct start & ex2 reversing interlock & CCW rotation', () => {
  const ctx = loadSandbox();

  // ex1
  ctx.CAD.loadProject(ctx.UI.examples.ex1_direct_start);
  ctx.SIM.reset();
  const s1_ex1 = ctx.CAD.project.sheets[1].components.find((c) => c.tag === 'S1');
  ctx.SIM.handlePointerDown(s1_ex1, false);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);
  ctx.SIM.handlePointerUp(s1_ex1);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);
  const m1_ex1 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === 'M1');
  assert.equal(ctx.SIM.simState.coilActive.K1, true);
  assert.equal(ctx.SIM.simState.compStates[m1_ex1.id].dir, 'CW');

  // ex2 CCW with interlock
  ctx.CAD.loadProject(ctx.UI.examples.ex2_reversing);
  ctx.SIM.reset();
  const s2_ex2 = ctx.CAD.project.sheets[1].components.find((c) => c.tag === 'S2');
  const s1_ex2 = ctx.CAD.project.sheets[1].components.find((c) => c.tag === 'S1');
  ctx.SIM.handlePointerDown(s2_ex2, false);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);
  ctx.SIM.handlePointerUp(s2_ex2);
  ctx.SIM.handlePointerDown(s1_ex2, false);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);
  ctx.SIM.handlePointerUp(s1_ex2);
  const m1_ex2 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === 'M1');
  assert.equal(ctx.SIM.simState.fault, null);
  assert.equal(ctx.SIM.simState.coilActive.K2, true);
  assert.equal(ctx.SIM.simState.coilActive.K1, undefined);
  assert.equal(ctx.SIM.simState.compStates[m1_ex2.id].dir, 'CCW');
});

test('ex3 star-delta transitions from STAR to DELTA after 3000ms', () => {
  const ctx = loadSandbox();
  ctx.CAD.loadProject(ctx.UI.examples.ex3_star_delta);
  ctx.SIM.reset();
  const s1 = ctx.CAD.project.sheets[1].components.find((c) => c.tag === 'S1');
  const m1 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === 'M1');
  ctx.SIM.handlePointerDown(s1, false);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);
  ctx.SIM.handlePointerUp(s1);
  for (let i = 0; i < 10; i++) ctx.SIM.step(20);
  assert.equal(ctx.SIM.simState.fault, null);
  assert.equal(ctx.SIM.simState.compStates[m1.id].mode, 'STAR');

  for (let i = 0; i < 160; i++) ctx.SIM.step(20);
  assert.equal(ctx.SIM.simState.compStates[m1.id].mode, 'DELTA');
});

test('ex4 pneumatic auto isolates domains and retains FRL pressure + A+ A- cycle', () => {
  const ctx = loadSandbox();
  ctx.CAD.loadProject(ctx.UI.examples.ex4_pneumatic_auto);
  ctx.SIM.reset();
  const v0 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === 'V0');
  const z2 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === '0Z2');
  const a1 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === '1A1');
  ctx.SIM.handlePointerDown(v0, false);

  let maxPos = 0;
  let returnedAfterPeak = false;
  for (let i = 0; i < 280; i++) {
    ctx.SIM.step(20);
    const p = ctx.SIM.simState.compStates[a1.id].pos;
    if (p > maxPos) maxPos = p;
    if (maxPos > 0.9 && p < 0.2) returnedAfterPeak = true;
  }

  assert.equal(ctx.SIM.simState.compStates[z2.id].pressureOut, 6);
  assert.equal(ctx.SIM.simState.compStates[z2.id].pressurized, true);
  assert.ok(maxPos > 0.9, `Expected cylinder to extend, maxPos=${maxPos}`);
  assert.equal(returnedAfterPeak, true, 'Expected cylinder to retract after reaching 1S2');
  assert.ok(ctx.SIM.simState.stepHistory.length > 0);
});

test('ex5 sequence A+ B+ A- B- and ex6 PLC Ladder TON + CTU 3 cycles', () => {
  const ctx = loadSandbox();

  // ex5
  ctx.CAD.loadProject(ctx.UI.examples.ex5_electropneumatic_seq);
  ctx.SIM.reset();
  const s1_5 = ctx.CAD.project.sheets[1].components.find((c) => c.tag === 'S1');
  const a1_5 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === '1A1');
  const a2_5 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === '2A1');
  ctx.SIM.handlePointerDown(s1_5, false);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);
  ctx.SIM.handlePointerUp(s1_5);

  let sawABExtended = false;
  for (let i = 0; i < 240; i++) {
    ctx.SIM.step(20);
    const p1 = ctx.SIM.simState.compStates[a1_5.id].pos;
    const p2 = ctx.SIM.simState.compStates[a2_5.id].pos;
    if (p1 > 0.9 && p2 > 0.9) sawABExtended = true;
  }
  assert.equal(sawABExtended, true);
  assert.equal(ctx.SIM.simState.compStates[a1_5.id].pos, 0);
  assert.equal(ctx.SIM.simState.compStates[a2_5.id].pos, 0);

  // ex6
  ctx.CAD.loadProject(ctx.UI.examples.ex6_plc_ladder);
  ctx.SIM.reset();
  const s1_6 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === 'S1');
  ctx.SIM.handlePointerDown(s1_6, false);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);
  ctx.SIM.handlePointerUp(s1_6);
  for (let i = 0; i < 650; i++) ctx.SIM.step(20);
  assert.equal(ctx.SIM.simState.plc.counters.C0.acc, 3);
  assert.equal(ctx.SIM.simState.plc.outputs['Q0.2'], true);
});

test('Short-circuit detection stops simulation and trips protection', () => {
  const ctx = loadSandbox();
  const c24 = ctx.CAD.addComponent('el_src_24v', 200, 200);
  const c0v = ctx.CAD.addComponent('el_src_0v', 200, 300);
  const brk = ctx.CAD.addComponent('el_brk_1p', 300, 200);
  ctx.CAD.getActiveSheet().wires.push({
    id: 'w_sc',
    domain: 'electric',
    wireType: 'command',
    points: [{ x: 200, y: 220 }, { x: 200, y: 280 }],
    from: { compId: c24.id, portId: 'P24' },
    to: { compId: c0v.id, portId: '0V' },
  });
  ctx.SIM.reset();
  ctx.SIM.simState.running = true;
  ctx.SIM.step(20);
  assert.ok(ctx.SIM.simState.fault);
  assert.equal(ctx.SIM.simState.running, false);
  assert.equal(ctx.SIM.simState.compStates[brk.id].tripped, true);
});

test('Wire SVG coordinates and DOM nodes remain intact during live simulation ticks', () => {
  const ctx = loadSandbox();
  ctx.CAD.loadProject(ctx.UI.examples.ex1_direct_start);

  // Switch to Command 24V sheet (contains strictly vertical and horizontal wires)
  ctx.CAD.setActiveSheet('s_cmd');
  const sh = ctx.CAD.getActiveSheet();
  const s1 = sh.components.find((c) => c.tag === 'S1');

  // Verify buildWireSVG keeps straight vertical/horizontal wire coordinates across sim states
  const vertWire = sh.wires.find((w) => w.id === 'wc5');
  const svgOff = ctx.CAD.buildWireSVG(vertWire, ctx.SIM.simState, true);
  assert.ok(svgOff.includes('points="240,420 240,520"'));

  ctx.SIM.reset();
  ctx.SIM.handlePointerDown(s1, false);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);
  ctx.SIM.handlePointerUp(s1);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);

  const classesOn = ctx.CAD.computeWireClasses(vertWire, ctx.SIM.simState, true);
  assert.ok(classesOn.includes('energized'));
  assert.ok(classesOn.includes('energized-24v'));
  const svgOn = ctx.CAD.buildWireSVG(vertWire, ctx.SIM.simState, true);
  assert.ok(svgOn.includes('points="240,420 240,520"'));

  // Pneumatic pressurized wire also keeps exact coordinates
  ctx.CAD.loadProject(ctx.UI.examples.ex4_pneumatic_auto);
  ctx.SIM.reset();
  const pnSh = ctx.CAD.getActiveSheet();
  const v0 = pnSh.components.find((c) => c.tag === 'V0');
  ctx.SIM.handlePointerDown(v0, false);
  for (let i = 0; i < 6; i++) ctx.SIM.step(20);
  const pressurizedWire = pnSh.wires.find((w) => ctx.SIM.simState.wireStates[w.id]?.pressurized);
  assert.ok(pressurizedWire, 'Expected at least one pressurized pneumatic wire');
  const pnSvg = ctx.CAD.buildWireSVG(pressurizedWire, ctx.SIM.simState, true);
  const expectedPts = pressurizedWire.points.map((p) => `${p.x},${p.y}`).join(' ');
  assert.ok(pnSvg.includes(`points="${expectedPts}"`));
  assert.ok(pnSvg.includes('pressurized'));
});

test('Real CAD.renderLive updates classes in place without wiping wire elements or points', () => {
  const ctx = loadSandbox();
  // Re-evaluate 04_cad_engine.js to get original renderLive while keeping project loaded
  const code = fs.readFileSync(path.resolve(process.cwd(), 'src/04_cad_engine.js'), 'utf8');
  vm.runInContext(code, ctx, { filename: 'src/04_cad_engine.js' });

  ctx.CAD.svg = { namespaceURI: 'http://www.w3.org/2000/svg' };
  ctx.CAD.layerSheet = { innerHTML: '' };
  ctx.CAD.layerWires = { innerHTML: '', querySelectorAll: () => [] };
  ctx.CAD.layerComponents = { innerHTML: '', querySelectorAll: () => [] };
  ctx.CAD.layerJunctions = { innerHTML: '' };
  ctx.CAD.layerTexts = { innerHTML: '' };
  ctx.CAD.layerOverlay = { innerHTML: '' };
  ctx.CAD.fitToScreen = () => {};
  ctx.CAD.applyViewTransform = () => {};

  ctx.CAD.loadProject(ctx.UI.examples.ex1_direct_start);
  ctx.CAD.setActiveSheet('s_cmd');
  const sh = ctx.CAD.getActiveSheet();
  const s1 = sh.components.find((c) => c.tag === 'S1');

  let innerClearedCount = 0;
  const mockWires = sh.wires.map((w) => {
    const attrs = {
      'data-wire-id': w.id,
      points: w.points.map((p) => `${p.x},${p.y}`).join(' '),
      class: 'cad-wire domain-electric',
    };
    return {
      getAttribute: (k) => attrs[k] || null,
      setAttribute: (k, v) => {
        attrs[k] = v;
      },
      attrs,
    };
  });
  const mockComps = sh.components.map((c) => ({
    getAttribute: (k) => (k === 'data-comp-id' ? c.id : null),
    classList: { toggle: () => {} },
    innerHTML: '',
  }));

  ctx.CAD.layerWires = {
    set innerHTML(_v) {
      innerClearedCount++;
    },
    querySelectorAll: () => mockWires,
  };
  ctx.CAD.layerComponents = {
    set innerHTML(_v) {
      innerClearedCount++;
    },
    querySelectorAll: () => mockComps,
  };
  ctx.CAD._liveCache = ctx.CAD._computeTopologySignature(sh);

  ctx.SIM.reset();
  innerClearedCount = 0;
  ctx.SIM.handlePointerDown(s1, false);
  for (let i = 0; i < 5; i++) ctx.SIM.step(20);

  // layerWires.innerHTML must NOT have been wiped during simulation ticks!
  assert.equal(innerClearedCount, 0);
  const wc5Node = mockWires.find((n) => n.attrs['data-wire-id'] === 'wc5');
  assert.equal(wc5Node.attrs.points, '240,420 240,520');
  assert.ok(wc5Node.attrs.class.includes('energized'));
});

test('SIM.togglePlcBit evaluates Ladder rungs in standalone preview mode including seal-in latch', () => {
  const ctx = loadSandbox();
  ctx.CAD.newProject();
  ctx.CAD.project.ladder = {
    rungs: [
      {
        id: 'r_seal',
        comment: 'Selo M0.0 e saída Q0.0',
        branches: [
          [
            { type: 'XIC', address: 'I0.0' },
            { type: 'XIO', address: 'I0.1' },
          ],
          [
            { type: 'XIC', address: 'M0.0' },
            { type: 'XIO', address: 'I0.1' },
          ],
        ],
        output: { type: 'OTE', address: 'M0.0', preset: 0 },
      },
      {
        id: 'r_out',
        comment: 'Aciona Q0.0',
        branches: [[{ type: 'XIC', address: 'M0.0' }]],
        output: { type: 'OTE', address: 'Q0.0', preset: 0 },
      },
    ],
  };

  ctx.SIM.reset();
  assert.equal(ctx.SIM.simState.plc.previewActive, false);

  // Liga I0.0 -> fecha selo M0.0 e energiza Q0.0
  ctx.SIM.togglePlcBit('I0.0');
  assert.equal(ctx.SIM.simState.plc.previewActive, true);
  assert.equal(ctx.SIM.simState.plc.inputs['I0.0'], true);
  assert.equal(ctx.SIM.simState.plc.memory['M0.0'], true);
  assert.equal(ctx.SIM.simState.plc.outputs['Q0.0'], true);
  assert.equal(ctx.SIM.simState.plc.rungStates[0].rungPower, true);

  // Solta I0.0 -> selo M0.0 mantém degrau energizado pelo ramo paralelo 1
  ctx.SIM.togglePlcBit('I0.0');
  assert.equal(ctx.SIM.simState.plc.inputs['I0.0'], undefined);
  assert.equal(ctx.SIM.simState.plc.memory['M0.0'], true);
  assert.equal(ctx.SIM.simState.plc.outputs['Q0.0'], true);
  assert.equal(ctx.SIM.simState.plc.rungStates[0].branchStates[0].branchOn, false);
  assert.equal(ctx.SIM.simState.plc.rungStates[0].branchStates[1].branchOn, true);

  // Aciona I0.1 (NF XIO abre) -> desliga selo e Q0.0
  ctx.SIM.togglePlcBit('I0.1');
  assert.equal(ctx.SIM.simState.plc.memory['M0.0'], false);
  assert.equal(ctx.SIM.simState.plc.outputs['Q0.0'], false);
});

test('Ladder SVG builder renders industrial rails, orthogonal OR junctions, OTL/OTU/TON, and energized classes', () => {
  const ctx = loadSandbox();
  ctx.CAD.loadProject(ctx.UI.examples.ex6_plc_ladder);
  ctx.SIM.reset();

  const rungs = ctx.CAD.project.ladder.rungs;
  const layout = ctx.UI._computeLadderLayout(rungs);
  assert.ok(layout.SVG_W >= 960);
  assert.ok(layout.RAIL_L < layout.SPLIT_X);
  assert.ok(layout.MERGE_X < layout.OUT_X);
  assert.ok(layout.OUT_X < layout.RAIL_R);

  // Rung 0 in ex6 has parallel seal-in OR branches (I0.0 AND I0.1 AND NOT C0)
  const r0 = rungs[0];
  ctx.SIM.togglePlcBit('I0.1');
  ctx.SIM.togglePlcBit('I0.0');
  const r0State = ctx.SIM.simState.plc.rungStates[0];
  const vis0 = ctx.UI._computeRungVisualState(r0, r0State, ctx.SIM.simState.plc);
  assert.equal(vis0.railLeftOn, true);
  assert.equal(vis0.rungPower, true);
  assert.equal(vis0.branchVisuals[0].tailOn, true);

  const svg0 = ctx.UI._buildLadderRungSVG(r0, 0, r0State, ctx.SIM.simState.plc, layout);
  assert.ok(svg0.includes('data-ldr-rail="left"'));
  assert.ok(svg0.includes('data-ldr-rail="right"'));
  assert.ok(svg0.includes('data-ldr-key="split-drop"'));
  assert.ok(svg0.includes('data-ldr-key="merge-v-1"'));
  assert.ok(svg0.includes('ldr-wire energized'));
  assert.ok(svg0.includes('ldr-symbol cond-true energized'));

  // Test OTL (S), OTU (R), and TON block symbols
  const svgOtl = ctx.UI._buildLadderRungSVG(
    { id: 'r_set', branches: [[{ type: 'XIC', address: 'I0.0' }]], output: { type: 'OTL', address: 'M0.1', preset: 0 } },
    1,
    { rungPower: true, branchStates: [{ branchOn: true, contactStates: [true] }] },
    ctx.SIM.simState.plc,
    layout
  );
  assert.ok(svgOtl.includes('class="ldr-coil-inner">S</text>'));

  const svgOtu = ctx.UI._buildLadderRungSVG(
    { id: 'r_rst', branches: [[{ type: 'XIO', address: 'I0.1' }]], output: { type: 'OTU', address: 'M0.1', preset: 0 } },
    2,
    { rungPower: true, branchStates: [{ branchOn: true, contactStates: [true] }] },
    ctx.SIM.simState.plc,
    layout
  );
  assert.ok(svgOtu.includes('class="ldr-coil-inner">R</text>'));

  const svgTon = ctx.UI._buildLadderRungSVG(
    { id: 'r_ton', branches: [[{ type: 'XIC', address: 'M0.0' }]], output: { type: 'TON', address: 'T0', preset: 2000 } },
    3,
    { rungPower: true, branchStates: [{ branchOn: true, contactStates: [true] }] },
    ctx.SIM.simState.plc,
    layout
  );
  assert.ok(svgTon.includes('class="ldr-block-title">TON</text>'));
  assert.ok(svgTon.includes('PT:2000ms'));
  assert.ok(svgTon.includes('data-ldr-acc="3"'));
});

test('renderLadderLive updates classes in place without wiping ladder-sheet when structure is unchanged', () => {
  const ctx = loadSandbox();
  ctx.CAD.loadProject(ctx.UI.examples.ex6_plc_ladder);
  ctx.SIM.reset();

  const rungs = ctx.CAD.project.ladder.rungs;
  ctx.UI._ladderRenderedSig = ctx.UI._getLadderStructSignature(rungs);

  let wipedCount = 0;
  const classRegistry = new Map();
  const nodeRegistry = new Map();
  const getClassObj = (key) => {
    if (!classRegistry.has(key)) {
      const set = new Set();
      classRegistry.set(key, set);
    }
    const set = classRegistry.get(key);
    return {
      toggle: (cls, force) => {
        if (force) set.add(cls);
        else set.delete(cls);
      },
      contains: (cls) => set.has(cls),
    };
  };

  const accNode = { textContent: '' };
  const fakeSheet = {
    querySelector: (sel) => {
      if (sel === '.ladder-rail-bar.left') return { classList: getClassObj('bar-left') };
      if (sel === '.ladder-rail-bar.right') return { classList: getClassObj('bar-right') };
      return null;
    },
  };
  const fakeBlocks = rungs.map((_r, rIdx) => {
    const fakeSvg = {
      querySelectorAll: () => [],
      querySelector: (sel) => {
        if (sel === '[data-ldr-acc]') return rIdx === 1 ? accNode : null;
        const key = `r${rIdx}:${sel}`;
        if (!nodeRegistry.has(key)) nodeRegistry.set(key, { classList: getClassObj(key) });
        return nodeRegistry.get(key);
      },
    };
    return {
      classList: getClassObj(`block-${rIdx}`),
      querySelector: (sel) => (sel === '.ladder-rung-svg' ? fakeSvg : null),
    };
  });

  const fakeContainer = {
    set innerHTML(_v) {
      wipedCount++;
    },
    querySelector: (sel) => {
      if (sel === '.ladder-sheet') return fakeSheet;
      const m = sel.match(/data-rung-idx="(\d+)"/);
      return m ? fakeBlocks[Number(m[1])] : null;
    },
  };

  const origGetEl = ctx.document.getElementById;
  ctx.document.getElementById = (id) => (id === 'ladder-rungs-container' ? fakeContainer : origGetEl(id));

  ctx.SIM.togglePlcBit('I0.1');
  ctx.SIM.togglePlcBit('I0.0');
  ctx.UI.renderLadderLive();

  assert.equal(wipedCount, 0, 'renderLadderLive must not wipe DOM when rung signature is unchanged');
  assert.equal(classRegistry.get('bar-left').has('energized'), true);
  assert.equal(classRegistry.get('block-0').has('rung-energized'), true);
  assert.equal(classRegistry.get("r0:[data-ldr-key='trunk-out']").has('energized'), true);
});

test('SIM.stop fully resets coils, NO/3P contacts, wires, motors, cylinders, valves, PLC, and Inspector without residual state', () => {
  const ctx = loadSandbox();

  // 1. Direct start (ex1): latch K1 -> K1 13-14 & K1 3P close & turn green -> Stop resets all
  ctx.CAD.loadProject(ctx.UI.examples.ex1_direct_start);
  let renderCalls = 0;
  ctx.CAD.render = () => { renderCalls++; };

  ctx.SIM.start();
  const s1 = ctx.CAD.project.sheets[1].components.find((c) => c.tag === 'S1');
  const k1Coil = ctx.CAD.project.sheets[1].components.find((c) => c.type === 'el_coil_k' && c.tag === 'K1');
  const k1No = ctx.CAD.project.sheets[1].components.find((c) => c.type === 'el_contact_no' && c.tag === 'K1');
  const k1Power = ctx.CAD.project.sheets[0].components.find((c) => c.type === 'el_contact_3p' && c.tag === 'K1');
  const m1 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === 'M1');
  const wCmd = ctx.CAD.project.sheets[1].wires.find((w) => w.id === 'wc5');

  ctx.SIM.handlePointerDown(s1, false);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);
  ctx.SIM.handlePointerUp(s1);
  for (let i = 0; i < 4; i++) ctx.SIM.step(20);

  assert.equal(ctx.SIM.simState.coilActive.K1, true);
  assert.equal(ctx.SIM.simState.compStates[k1No.id].closed, true);
  assert.ok(ctx.SYMBOLS.el_contact_no.render(k1No, ctx.SIM.simState).includes('#22c55e'));
  assert.equal(ctx.UI.getComponentSimStatus(k1No).text, 'Fechado (Ativo)');

  renderCalls = 0;
  ctx.SIM.stop();

  assert.equal(ctx.SIM.simState.running, false);
  assert.equal(ctx.SIM.simState.paused, false);
  assert.equal(ctx.SIM.simState.timeMs, 0);
  assert.equal(ctx.SIM.simState.fault, null);
  assert.equal(Object.keys(ctx.SIM.simState.coilActive).length, 0);
  assert.equal(Object.keys(ctx.SIM.simState.wireStates).length, 0);
  assert.equal(Object.keys(ctx.SIM.simState.portStates).length, 0);
  assert.ok(renderCalls >= 1, 'Expected full CAD.render() on Stop');

  // K1 coil, K1 13-14 NO contact, K1 3P contact, and M1 must all be at rest without green highlights
  assert.equal(ctx.SIM.simState.compStates[k1Coil.id].energized, false);
  assert.equal(ctx.SYMBOLS.el_coil_k.render(k1Coil, ctx.SIM.simState).includes('#22c55e'), false);

  assert.equal(ctx.SIM.simState.compStates[k1No.id].closed, false);
  const k1NoSvgStopped = ctx.SYMBOLS.el_contact_no.render(k1No, ctx.SIM.simState);
  assert.equal(k1NoSvgStopped.includes('#22c55e'), false);
  assert.ok(k1NoSvgStopped.includes('x1="-11"'), 'K1 13-14 must render open blade after Stop');

  assert.equal(ctx.SIM.simState.compStates[k1Power.id].closed, false);
  assert.equal(ctx.SYMBOLS.el_contact_3p.render(k1Power, ctx.SIM.simState).includes('#22c55e'), false);
  assert.equal(ctx.SIM.simState.compStates[m1.id].dir, 'STOP');
  assert.equal(ctx.CAD.computeWireClasses(wCmd, ctx.SIM.simState, true).includes('energized'), false);
  assert.equal(ctx.UI.getComponentSimStatus(k1No).text, 'Parado (Repouso)');

  // 2. Edit-mode locked switch stays latched after Stop, while runtime-only Shift+click latch clears
  ctx.CAD.newProject();
  const swEdit = ctx.CAD.addComponent('el_sel_switch', 200, 200);
  swEdit.props.latched = true;
  const btnRuntime = ctx.CAD.addComponent('el_btn_no', 320, 200);

  ctx.SIM.start();
  ctx.SIM.handlePointerDown(btnRuntime, true); // Shift+click runtime latch
  assert.equal(ctx.SIM.simState.compStates[btnRuntime.id].latched, true);
  assert.equal(ctx.SIM.simState.compStates[swEdit.id].latched, true);

  ctx.SIM.stop();
  assert.equal(ctx.SIM.simState.compStates[btnRuntime.id].latched, false);
  assert.equal(ctx.SIM.simState.compStates[btnRuntime.id].pressed, false);
  assert.equal(ctx.SIM.simState.compStates[swEdit.id].latched, true);
  assert.equal(ctx.SIM.simState.compStates[swEdit.id].pressed, true);
  assert.equal(ctx.UI.getComponentSimStatus(swEdit).text, 'Parado (Travada em Edição)');

  // 3. Pneumatic + StepHistory reset on Stop
  ctx.CAD.loadProject(ctx.UI.examples.ex4_pneumatic_auto);
  ctx.SIM.start();
  const v0 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === 'V0');
  const a1 = ctx.CAD.project.sheets[0].components.find((c) => c.tag === '1A1');
  ctx.SIM.handlePointerDown(v0, false);
  for (let i = 0; i < 30; i++) ctx.SIM.step(20);
  assert.ok(ctx.SIM.simState.compStates[a1.id].pos > 0);
  assert.ok(ctx.SIM.simState.stepHistory.length > 0);
  ctx.SIM.stop();
  assert.equal(ctx.SIM.simState.compStates[a1.id].pos, 0);
  assert.equal(ctx.SIM.simState.compStates[v0.id].spoolPos, 1);
  assert.equal(ctx.SIM.simState.compStates[v0.id].manualPressed, false);
  assert.equal(ctx.SIM.simState.stepHistory.length, 0);

  // 4. PLC Ladder memory/outputs/timers/counters reset on Stop
  ctx.CAD.loadProject(ctx.UI.examples.ex6_plc_ladder);
  ctx.SIM.togglePlcBit('I0.1');
  ctx.SIM.togglePlcBit('I0.0');
  ctx.SIM.togglePlcBit('Q0.0');
  assert.equal(ctx.SIM.simState.plc.previewActive, true);
  assert.equal(ctx.SIM.simState.plc.memory['M0.0'], true);
  assert.equal(ctx.SIM.simState.plc.outputs['Q0.0'], true);
  ctx.SIM.stop();
  assert.equal(ctx.SIM.simState.plc.previewActive, false);
  assert.equal(Object.keys(ctx.SIM.simState.plc.outputs).length, 0);
  assert.equal(Object.keys(ctx.SIM.simState.plc.memory).length, 0);
  assert.equal(Object.keys(ctx.SIM.simState.plc.timers).length, 0);
  assert.equal(Object.keys(ctx.SIM.simState.plc.counters).length, 0);
});

test('WEG VFD (CFW300/CFW08) pins 1-12, AI1 V/I modes, DI GND switching, DO1 SPDT relay, motor ramp/reversal, and Stop reset', () => {
  const ctx = loadSandbox();
  ctx.CAD.loadProject(ctx.UI.examples.ex7_weg_vfd);

  const sh = ctx.CAD.getActiveSheet();
  const u1 = sh.components.find((c) => c.tag === 'U1');
  const rp1 = sh.components.find((c) => c.tag === 'RP1');
  const s1 = sh.components.find((c) => c.tag === 'S1');
  const s2 = sh.components.find((c) => c.tag === 'S2');
  const m1 = sh.components.find((c) => c.tag === 'M1');
  const h1 = sh.components.find((c) => c.tag === 'H1'); // 12:DO1-NA
  const h2 = sh.components.find((c) => c.tag === 'H2'); // 10:DO1-NF

  // 1. Verify CFW300 pins 1-12 & CFW08 label toggle preserving port IDs
  const cfw300Ports = ctx.CAD.getComponentPorts(u1);
  assert.equal(cfw300Ports.find((p) => p.id === 'L1').label, 'L1');
  assert.equal(cfw300Ports.find((p) => p.id === 'DI1').label, '1:DI1');
  assert.equal(cfw300Ports.find((p) => p.id === 'GND').label, '5:GND');
  assert.equal(cfw300Ports.find((p) => p.id === 'AI1_I').label, '6:AI1(I)');
  assert.equal(cfw300Ports.find((p) => p.id === 'GND_A').label, '7:GND');
  assert.equal(cfw300Ports.find((p) => p.id === 'AI1').label, '8:AI1(V)');
  assert.equal(cfw300Ports.find((p) => p.id === 'P10V').label, '9:+10V');
  assert.equal(cfw300Ports.find((p) => p.id === 'DO1_NF').label, '10:DO1-NF');
  assert.equal(cfw300Ports.find((p) => p.id === 'DO1_C').label, '11:DO1-C');
  assert.equal(cfw300Ports.find((p) => p.id === 'DO1_NA').label, '12:DO1-NA');

  u1.props.model = 'CFW08';
  const cfw08Ports = ctx.CAD.getComponentPorts(u1);
  assert.equal(cfw08Ports.find((p) => p.id === 'L1').label, 'R/L1');
  assert.equal(cfw08Ports.find((p) => p.id === 'L2').label, 'S/L2');
  assert.equal(cfw08Ports.find((p) => p.id === 'L3').label, 'T/L3');
  assert.equal(cfw08Ports.find((p) => p.id === 'DO1_NF').label, '10:RL-NF');
  assert.equal(ctx.CAD.validateERC().length, 0);
  u1.props.model = 'CFW300';

  // 2. Start simulation: idle DO1 is C<->NF so H2 lights up and H1 stays off
  ctx.SIM.start();
  ctx.SIM.step(0);
  const stU = ctx.SIM.simState.compStates[u1.id];
  const stM = ctx.SIM.simState.compStates[m1.id];
  const stH1 = ctx.SIM.simState.compStates[h1.id];
  const stH2 = ctx.SIM.simState.compStates[h2.id];

  assert.equal(stU.powered, true);
  assert.equal(stU.vfdStatus, 'PRONTO');
  assert.equal(stU.outFreqHz, 0);
  assert.equal(stU.doActive, false);
  assert.equal(stH1.energized, false);
  assert.equal(stH2.energized, true);
  assert.equal(stM.dir, 'STOP');

  // 3. Set potentiometer to 100% (10.0V on pin 8 -> 60.0 Hz) and close S1 (5:GND -> 1:DI1)
  ctx.SIM.setPotentiometerValue(rp1, 100);
  ctx.SIM.handlePointerDown(s1, false);
  ctx.SIM.handlePointerUp(s1);

  // After 500ms (25 ticks * 20ms) with P100=2.0s, outFreqHz ramps midway (~15 Hz), DO1 switches C<->NA (H1 on, H2 off)
  for (let i = 0; i < 25; i++) ctx.SIM.step(20);
  assert.equal(stU.diStates.DI1, true);
  assert.equal(stU.vfdStatus, 'ACELERANDO');
  assert.ok(stU.outFreqHz > 5 && stU.outFreqHz < 45, `Expected intermediate accel freq, got ${stU.outFreqHz}`);
  assert.equal(stM.dir, 'CW');
  assert.equal(stU.doActive, true);
  assert.equal(stH1.energized, true);
  assert.equal(stH2.energized, false);

  // Measure motor angular step at ~15 Hz
  ctx.SIM.setPotentiometerValue(rp1, 21); // ~15 Hz (3 + 0.21*57 = 14.97 Hz)
  for (let i = 0; i < 40; i++) ctx.SIM.step(20);
  const lowFreq = stU.outFreqHz;
  const aLowBefore = stM.angle;
  ctx.SIM.step(20);
  const deltaLow = (stM.angle - aLowBefore + 360) % 360;

  // Ramp up to 60 Hz (100%) and measure angular step at 60 Hz
  ctx.SIM.setPotentiometerValue(rp1, 100);
  for (let i = 0; i < 140; i++) ctx.SIM.step(20);
  assert.equal(stU.vfdStatus, 'EXECUTANDO');
  assert.ok(Math.abs(stU.outFreqHz - 60) < 0.2, `Expected ~60Hz, got ${stU.outFreqHz}`);
  assert.equal(stU.rpm, 1750);
  assert.equal(stU.aoLabel.startsWith('10.00 V'), true);
  assert.equal(stM.freqHz, stU.outFreqHz);
  assert.equal(stM.rpm, 1750);

  const aHighBefore = stM.angle;
  ctx.SIM.step(20);
  const deltaHigh = (stM.angle - aHighBefore + 360) % 360;
  assert.ok(deltaHigh > deltaLow * 3.0, `Expected faster rotation at 60Hz (${deltaHigh}) vs ~15Hz (${deltaLow}), lowFreq=${lowFreq}`);

  // 4. Test DO1 AT_SPEED & READY & FAULT modes
  u1.props.doMode = 'AT_SPEED';
  ctx.SIM.step(20);
  assert.equal(stU.doActive, true);
  ctx.SIM.setPotentiometerValue(rp1, 10);
  ctx.SIM.step(20);
  assert.equal(stU.doActive, false, 'DO1 AT_SPEED must drop during decel');

  u1.props.doMode = 'READY';
  ctx.SIM.step(20);
  assert.equal(stU.doActive, true);

  u1.props.doMode = 'FAULT';
  ctx.SIM.step(20);
  assert.equal(stU.doActive, false);
  u1.props.doMode = 'RUN';
  ctx.SIM.setPotentiometerValue(rp1, 100);
  for (let i = 0; i < 140; i++) ctx.SIM.step(20);

  // 5. Close S2 (5:GND -> 2:DI2 = REV) -> decelerates smoothly to 0 then reverses to CCW
  ctx.SIM.handlePointerDown(s2, false);
  ctx.SIM.handlePointerUp(s2);
  ctx.SIM.step(20);
  assert.equal(stU.diStates.DI2, true);
  assert.equal(stU.vfdStatus, 'DESACELERANDO');

  for (let i = 0; i < 250; i++) ctx.SIM.step(20);
  assert.equal(stU.outDir, 'CCW');
  assert.equal(stM.dir, 'CCW');
  assert.ok(stU.signedFreqHz < -55, `Expected CCW negative signedFreqHz, got ${stU.signedFreqHz}`);
  assert.ok(ctx.SYMBOLS.el_motor_3p.render(m1, ctx.SIM.simState).includes('↺ ANTI'));

  // 6. Test AI1 current mode (4-20mA on pin 6 AI1_I) vs voltage mode (0-10V on pin 8 AI1) + Min/Max Hz + Gain/Offset
  u1.props.ai1Mode = '4-20mA';
  ctx.SIM.step(20);
  // RP1 is still wired to pin 8 (AI1), so pin 6 (AI1_I) sees no signal -> 0% -> 4.0 mA -> clamps to p133MinHz (3 Hz)
  assert.equal(stU.ai1RawPct, 0);
  assert.equal(stU.ai1SignalLabel, '4.0 mA');

  // Rewire RP1:AI1 from pin 8 to pin 6 (AI1_I) and set RP1 to 4-20mA at 50%
  const wAi1 = sh.wires.find((w) => w.id === 'vw18');
  wAi1.to = { compId: u1.id, portId: 'AI1_I' };
  const p6 = ctx.CAD.getComponentPorts(u1).find((p) => p.id === 'AI1_I');
  wAi1.points[wAi1.points.length - 1] = { x: p6.x, y: p6.y };
  rp1.props.signalMode = '4-20mA';
  ctx.SIM.setPotentiometerValue(rp1, 50);
  u1.props.p133MinHz = 10;
  u1.props.p134MaxHz = 50;
  u1.props.ai1Gain = 1.0;
  u1.props.ai1Offset = 0.0;
  for (let i = 0; i < 160; i++) ctx.SIM.step(20);
  assert.equal(stU.ai1RawPct, 50);
  assert.equal(stU.ai1SignalLabel, '12.0 mA');
  assert.ok(Math.abs(stU.outFreqHz - 30) < 0.3, `Expected 30Hz midpoint of [10,50], got ${stU.outFreqHz}`);

  // 7. Test Stop resets VFD, DO1 relay, lamps, and Motor cleanly
  ctx.SIM.stop();
  assert.equal(ctx.SIM.simState.compStates[u1.id].outFreqHz, 0);
  assert.equal(ctx.SIM.simState.compStates[u1.id].signedFreqHz, 0);
  assert.equal(ctx.SIM.simState.compStates[u1.id].rpm, 0);
  assert.equal(ctx.SIM.simState.compStates[u1.id].doActive, false);
  assert.equal(ctx.SIM.simState.compStates[u1.id].vfdStatus, 'DESENERGIZADO');
  assert.equal(ctx.SIM.simState.compStates[m1.id].dir, 'STOP');
  assert.equal(ctx.SIM.simState.compStates[m1.id].freqHz, 0);
  assert.equal(ctx.SIM.simState.compStates[m1.id].rpm, 0);
  assert.equal(ctx.SIM.simState.compStates[m1.id].angle, 0);
});

test('Theme switcher toggles Dark/Light Mode, falls back safely when localStorage throws in file://, and themes exported SVG', () => {
  const ctx = loadSandbox();

  // Default theme is dark
  assert.equal(ctx.UI.getSavedTheme(), 'dark');
  ctx.UI.applyTheme('light', true);
  assert.equal(ctx.UI.currentTheme, 'light');
  assert.equal(ctx.document.documentElement.getAttribute('data-theme'), 'light');
  assert.equal(ctx.document.body.getAttribute('data-theme'), 'light');
  assert.equal(ctx.UI.getSavedTheme(), 'light');

  // Standalone SVG export reflects active theme
  const sh = ctx.CAD.getActiveSheet();
  const svgLight = ctx.CAD.buildStandaloneSheetSVG(sh, 0, 1);
  assert.ok(svgLight.includes('.sheet-paper{fill:#ffffff;'));

  ctx.UI.applyTheme('dark', true);
  assert.equal(ctx.UI.currentTheme, 'dark');
  assert.equal(ctx.document.documentElement.getAttribute('data-theme'), 'dark');
  const svgDark = ctx.CAD.buildStandaloneSheetSVG(sh, 0, 1);
  assert.ok(svgDark.includes('.sheet-paper{fill:#131922;'));

  // Simulate browser blocking localStorage under file:// protocol
  ctx.localStorage = {
    getItem() { throw new Error('SecurityError'); },
    setItem() { throw new Error('SecurityError'); },
  };
  ctx.UI.applyTheme('light', true);
  assert.equal(ctx.UI.currentTheme, 'light');
  assert.equal(ctx.UI.getSavedTheme(), 'light');
  assert.equal(ctx.document.documentElement.getAttribute('data-theme'), 'light');
});





