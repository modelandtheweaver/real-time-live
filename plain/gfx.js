// The renderer. A scene fills three lists each frame, and this draws them:
// - the beam: segments of light (x0, y0, x1, y1, colour, width) on a phosphor that keeps a fading afterglow;
// - the raster: a list of blits (shaders/blitter.wgsl) that make a 320 x 180 screen of 4-bit colours, moved by the
//   display's tricks (a sine per row, a tear, a mosaic), and, when asked, risen into a voxel landscape (voxel.wgsl);
// - the real world: the raster's blocks as a city, ray traced at full resolution under a sky computed from the
//   physics (sky.wgsl, real.wgsl), or that picture digitised back onto the raster (digitize.wgsl);
// - the look: the palette, the gains, the bloom;
// - lettering in a real typeface (type.js), laid on the finished frame;
// - verse 3's network (learn.js), learning a finished frame and drawing its picture of it;
// - the album: frames of the film kept as it plays (the bridge's recap, hook 1's snapshots), with their mipmaps, drawn
//   back as prints that can tilt and bend (draw.picture).
// Then: the real picture, phosphor and raster composed as light, bloom, tone and grain, to the canvas, and the
// lettering over it. Scene coordinates are units of a
// 1080p frame (x 0..1920, y 0..1080 down); raster coordinates are its own pixels.

import { createLearn, LEARN, BENCH_FLOPS } from './learn.js';
import { parseModule, specialise } from './wgsl.js';

const SHADERS = ['common', 'world', 'beam', 'blitter', 'voxel', 'sky', 'city', 'real', 'facade', 'shadow', 'path', 'land', 'digitize', 'compose',
  'bloom', 'final', 'type', 'warm', 'album'];
const HDR = 'rgba16float';
const BLOOM_LEVELS = 6;
export const RASTER = { w: 320, h: 180 };
const MAX = { segs: 1 << 16, ops: 256, faces: 1 << 15, text: 1 << 13, glyphs: 8192, segs3: 16384, pictures: 64 };
// the album: frames kept as the film plays (gfx.keep), each a layer of its own with its mipmaps (shown at up to the
// frame's size, and shrunk to a point)
const MAKING = 8;                                 // shader modules and pipelines being made at once (createGfx): one at
                                                  // a time made the city's kernels 5.6 times slower, all at once froze the screen
const LATER_AT_ONCE = 2;                          // and of those wanted later (the later lane), at most this many: on a
                                                  // 4-core Windows machine, two compiles the most before the frames pay
// (the shading's kernels for the ground and the glass apart, each with the whole kernel that does their work while they're
// made: the lean plan's start makes the whole ones and these after, gfx.splitLater)
export const APART = { realShadeTop: 'realShadeRest', realTileGround: 'realShadeRest', realShadeWallsRest: 'realShadeWalls',
  realShadeGlass: 'realShadeWalls' };
export const ALBUM = { n: 18, w: 1920, h: 1080, levels: 11 };
const WORLD_BEAM = 64 * 64 * 72 + 8192 + 256 * 6 * 2; // real.wgsl's worldBeam: a window of 64 x 64 blocks, 72 lines
                                                  // each, the rain, and the rays of "raytrace" (two lines per ray and leg)
const OP_BYTES = 80;
const CAUSTIC = 600 * 500 * 2;                    // path.wgsl's photon grid over the plaza: two lights' cells, 600 x 500

export const MINTERM = { copy: 0xcc, cookie: 0xca, xor: 0x66, invert: 0x55, keepInside: 0xa0, clear: 0x00 };
export const MASK = { all: 0, sprite: 1, triangle: 2, circle: 3, above: 4, dark: 5 };
export const SOURCE = { object: 0, text: 1, xor: 2, flat: 3, bar: 4 };

export async function createGfx(device, canvas, format, timed, { type, onModule, first = null, ownModules = true, cut = true } = {}) {
  // Shader modules and pipelines made one at a time, asynchronously: Chrome makes them on its GPU process's main thread,
  // where it also draws the page, so asked for all at once they held the screen still for seconds at a time (the loading
  // screen froze for 13 s while the city's kernels were made; and past about 30 s the GPU's watchdog kills the process)
  // (and those wanted later, in a lane of their own: begun only when nothing else is waiting, LATER_AT_ONCE at a time, so
  // they take the cores the start-up's frames leave free, and few of them once the film plays)
  const queue = [], laterQueue = [];
  let running = 0, runningLater = 0;
  const begin = ([f, ok, no], later) => {
    running++;
    if (later) runningLater++;
    f().then(ok, no).finally(() => { running--; if (later) runningLater--; pump(); });
  };
  const pump = () => {
    while (running < MAKING && queue.length) begin(queue.shift(), false);
    while (running < MAKING && runningLater < LATER_AT_ONCE && laterQueue.length) begin(laterQueue.shift(), true);
  };
  const made = (f, later = false) => new Promise((ok, no) => { (later ? laterQueue : queue).push([f, ok, no]); pump(); });
  const computeAsync = (desc, later = false) => made(async () => device.createComputePipelineAsync(await own(desc)), later);
  const renderAsync = desc => made(async () => device.createRenderPipelineAsync(await own(desc)));
  const settle = async o => Object.fromEntries(await Promise.all(Object.entries(o).map(async ([k, v]) => [k, await v])));
  const code = Object.fromEntries(await Promise.all(SHADERS.map(async n =>
    [n, await fetch(`shaders/${n}.wgsl`).then(r => r.text())])));
  const WORLD = ['sky', 'city', 'real', 'digitize'];                    // these share world.wgsl: the world's uniform and the sky's table
  const headOf = name => code.common + '\n' + (WORLD.includes(name) ? code.world + '\n' : '');
  // (the path tracer is the real city's too: its surfaces, its walk through the map; and the city pass's walls, and the
  // maps of its heights and the sun's shadow; and the camera's rays' first hits, drawn)
  const bodyOf = name => name === 'real' ? [code.real, code.facade, code.shadow, code.path, code.land].join('\n') : code[name];
  const module = name => made(async () => {
    const head = headOf(name), body = bodyOf(name);
    // (the city's whole module not made when each kernel has its own: 0.2 s of Chrome's GPU process for nothing)
    if (name === 'real' && ownModules) {
      onModule?.(name, ['common', 'world', 'real', 'facade', 'shadow', 'path', 'land'].map(n => [`shaders/${n}.wgsl`, code[n]]));
      return null;
    }
    const m = device.createShaderModule({ label: name, code: head + body });
    const info = await m.getCompilationInfo();
    for (const msg of info.messages) {
      const line = msg.lineNum - head.split('\n').length + 1;
      console[msg.type === 'error' ? 'error' : 'warn'](`${name}.wgsl ${line}:${msg.linePos} ${msg.message}`);
    }
    // (the loading screen shows each file as its module is compiled)
    const files = ['common', ...(WORLD.includes(name) ? ['world'] : []),
      ...(name === 'real' ? ['real', 'facade', 'shadow', 'path', 'land'] : [name])];
    onModule?.(name, files.map(n => [`shaders/${n}.wgsl`, code[n]]));
    return m;
  });
  // Each kernel of the city's module made from a module of its own (wgsl.js): only what its entry points reach, the
  // overrides that choose the kernel (PIXELS, DROP, LAND_LIST) written in and the branches they decide cut; FEAT left an
  // override, so every mix's kernel shares one module (Chrome reads each module on the GPU process's main thread, where it
  // also draws the page: a module a pipeline, 152 for the mixes, was 5.7 s of reading here, against 0.2 s for the whole,
  // and the loading screen froze 27 times; 36, 0.9 s, made one at a time below). On a Windows machine Chrome's compilers
  // read all of a stage's module, Tint 1 to 1.4 s a stage of the whole city's for the smallest, and DXC all of the
  // shading for each of its kernels, whatever PIXELS kept. Made when a pipeline that wants it first begins (a stage given
  // as REAL). own=0 in the URL: the whole module (ownModules).
  const REAL = {};
  const realParsed = ownModules ? parseModule(headOf('real') + bodyOf('real')) : null;
  // (each made once the one before has been read, a frame apart: in a burst they held the loading screen still. allFeatures
  // makes its own at once, ownNow)
  const owned = new Map();
  let gate = Promise.resolve();
  const make = m => {
    if (!m.module) {
      m.module = device.createShaderModule({ label: `real ${m.key}`, code: m.code });
      m.read = m.module.getCompilationInfo().then(info => {
        for (const msg of info.messages) if (msg.type === 'error') console.error(`real ${m.key} ${msg.lineNum}:${msg.linePos} ${msg.message}: ${m.code.split('\n')[msg.lineNum - 1]}`);
      }).catch(e => console.error(`real ${m.key}`, e));
    }
    return m.module;
  };
  const ownModule = (entries, constants) => {
    const key = entries.join('+') + JSON.stringify(constants);
    let m = owned.get(key);
    if (!m) {
      // (but the glass walls' kernel, PIXELS 10, only what it reaches, its branches uncut: cut, the driver here made it
      // slower for the same picture, 3.5 to 3.6 ms at 1:12 at 4K against 3.1 to 3.4, whichever function's were cut; uncut,
      // as the whole module's. cut=0 in the URL: none cut, for comparing)
      const { code } = specialise(realParsed, entries, constants, { cut: cut && constants.PIXELS !== 10, open: ['FEAT'] });
      owned.set(key, m = { key, code, feat: /\boverride FEAT\b/.test(code), module: null });
      m.made = gate = gate.then(async () => { make(m); await m.read; await new Promise(r => setTimeout(r, 16)); });
    }
    return m;
  };
  const ownWith = (desc, wait) => {
    const stages = ['compute', 'vertex', 'fragment'].filter(k => desc[k]?.module === REAL);
    if (!stages.length) return desc;
    const out = { ...desc };
    if (!realParsed) { for (const k of stages) out[k] = { ...desc[k], module: realM }; return out; }
    const { FEAT, ...chosen } = Object.assign({}, ...stages.map(k => desc[k].constants ?? {}));
    const m = ownModule(stages.map(k => desc[k].entryPoint), chosen);
    const fill = () => {
      for (const k of stages) {
        out[k] = { ...desc[k], module: make(m) };
        if (FEAT !== undefined && m.feat) out[k].constants = { FEAT }; else delete out[k].constants;
      }
      return out;
    };
    return wait ? m.made.then(fill) : fill();
  };
  const own = desc => ownWith(desc, true), ownNow = desc => ownWith(desc, false);
  const [beamM, blitM, voxM, skyM, cityM, realM, digitM, composeM, bloomM, finalM, typeM, warmM, albumM] =
    await Promise.all(['beam', 'blitter', 'voxel', 'sky', 'city', 'real', 'digitize', 'compose', 'bloom', 'final',
      'type', 'warm', 'album'].map(module));

  const V = GPUShaderStage.VERTEX, FR = GPUShaderStage.FRAGMENT, C = GPUShaderStage.COMPUTE;
  const bgl = (entries) => device.createBindGroupLayout({ entries: entries.map((e, i) => ({ binding: i, ...e })) });
  const uni = vis => ({ visibility: vis, buffer: { type: 'uniform' } });
  const tex = (type = 'float') => ({ visibility: FR, texture: { sampleType: type } });
  const L = {
    beam: bgl([uni(V | FR)]),
    blit: bgl([uni(C), { visibility: C, buffer: { type: 'read-only-storage' } },
      { visibility: C, buffer: { type: 'read-only-storage' } }, { visibility: C, buffer: { type: 'read-only-storage' } },
      { visibility: C, storageTexture: { access: 'write-only', format: 'r32uint' } }, uni(C)]),
    voxel: bgl([uni(C), { visibility: C, texture: { sampleType: 'uint' } },
      { visibility: C, storageTexture: { access: 'write-only', format: 'r32uint' } }, uni(C)]),
    sky: bgl([uni(C), uni(C), { visibility: C, storageTexture: { access: 'write-only', format: HDR } },
      { visibility: C, buffer: { type: 'storage' } }]),
    city: bgl([uni(C), uni(C), { visibility: C, texture: { sampleType: 'uint' } },
      { visibility: C, storageTexture: { access: 'write-only', format: 'rgba32float' } }]),
    // the real city's three passes, each with what it reads and writes (real.wgsl's bindings by number)
    ...(() => {
      const at = (binding, e) => ({ binding, visibility: C, ...e });
      const common = [at(0, { buffer: { type: 'uniform' } }), at(1, { buffer: { type: 'uniform' } }),
        at(2, { texture: { sampleType: 'unfilterable-float' } }), at(3, { texture: { sampleType: 'float' } }),
        at(4, { sampler: { type: 'filtering' } }), at(5, { buffer: { type: 'read-only-storage' } })];
      const lay = entries => device.createBindGroupLayout({ entries: [...common, ...entries] });
      // (and the blocks' tallest, which the walk through the map skips by: shadow.wgsl's)
      const detail = [at(19, { buffer: { type: 'read-only-storage' } }), at(21, { buffer: { type: 'read-only-storage' } }),
        at(30, { texture: { sampleType: 'unfilterable-float' } }), at(32, { texture: { sampleType: 'unfilterable-float' } }),
        // (and each block of the window, worked out once a frame: shadow.wgsl's cellsPass)
        at(38, { buffer: { type: 'read-only-storage' } }), at(40, { buffer: { type: 'read-only-storage' } })];
      // (what the shading reads and writes)
      const shading = [...detail, at(28, { texture: { sampleType: 'unfilterable-float' } }),
        at(34, { texture: { sampleType: 'unfilterable-float' } }),
        at(6, { storageTexture: { access: 'write-only', format: HDR } }),
        at(8, { texture: { sampleType: 'uint' } }), at(10, { texture: { sampleType: 'unfilterable-float' } }),
        at(15, { buffer: { type: 'read-only-storage' } }), at(16, { buffer: { type: 'read-only-storage' } }),
        at(18, { texture: { sampleType: 'unfilterable-float' } })];
      return {
        // (the city pass's blocks and things, worked out once a frame: read by every pass that walks the city)
        realPrimary: lay([at(7, { storageTexture: { access: 'write-only', format: 'rg32uint' } }),
          at(42, { storageTexture: { access: 'write-only', format: 'r32float' } }), ...detail]),
        // (the pixels the drawing left empty from above the roofs, walked: land.wgsl's landFill)
        realLandFill: lay([at(7, { storageTexture: { access: 'write-only', format: 'rg32uint' } }),
          at(41, { texture: { sampleType: 'unfilterable-float' } }), ...detail]),
        realMirror: lay([at(8, { texture: { sampleType: 'uint' } }),
          at(9, { storageTexture: { access: 'write-only', format: HDR } }), ...detail]),
        realMassing: lay([at(20, { buffer: { type: 'storage' } })]),
        realThings: lay([at(22, { buffer: { type: 'storage' } }), at(43, { buffer: { type: 'storage' } })]),
        realTall: lay([at(29, { storageTexture: { access: 'write-only', format: 'r32float' } })]),
        realCells: lay([at(19, { buffer: { type: 'read-only-storage' } }), at(37, { buffer: { type: 'storage' } }),
          at(39, { buffer: { type: 'storage' } }), at(51, { buffer: { type: 'storage' } })]),
        // (the city's boxes drawn, the camera's rays' first hits: land.wgsl)
        realLand: device.createBindGroupLayout({ entries: [
          { binding: 0, visibility: V | FR, buffer: { type: 'uniform' } }, { binding: 1, visibility: V | FR, buffer: { type: 'uniform' } },
          { binding: 2, visibility: V | FR, texture: { sampleType: 'unfilterable-float' } },
          { binding: 52, visibility: V | FR, buffer: { type: 'read-only-storage' } }] }),
        realTallGroup: lay([at(30, { texture: { sampleType: 'unfilterable-float' } }),
          at(31, { storageTexture: { access: 'write-only', format: 'r32float' } })]),
        // (the city's heights and the sun's shadow over them, once a frame: shadow.wgsl)
        realHeights: lay([...detail, at(23, { storageTexture: { access: 'write-only', format: 'r32float' } })]),
        realSweep: lay([...detail, at(24, { texture: { sampleType: 'unfilterable-float' } }), at(57, { texture: { sampleType: 'unfilterable-float' } }),
          at(25, { storageTexture: { access: 'write-only', format: HDR } }), at(56, { buffer: { type: 'storage' } })]),
        // (the light reaching each pixel the camera sees: the sun's, the sky's, the Model's; shadow.wgsl's light pass)
        realLight: lay([...detail, at(8, { texture: { sampleType: 'uint' } }),
          at(24, { texture: { sampleType: 'unfilterable-float' } }), at(26, { texture: { sampleType: 'unfilterable-float' } }),
          at(27, { storageTexture: { access: 'write-only', format: HDR } })]),
        realModelLight: lay([...detail, at(8, { texture: { sampleType: 'uint' } }),
          at(33, { storageTexture: { access: 'write-only', format: 'r32float' } })]),
        // (and the tiles the ground is in, listed by the rest's pipeline without it, for the ground's: real.wgsl's tileMain)
        realShade: lay([...shading, at(54, { buffer: { type: 'storage' } })]),
        realShadeTiles: lay([...shading, at(55, { buffer: { type: 'read-only-storage' } })]),
        // (the spheres' pass, writing each sphere pixel's leaf, what its last ray met, and listing them; and the leaves'
        // pipelines, shading them: real.wgsl's orbs and leafShade)
        realShadeOrbs: lay([...shading, at(45, { storageTexture: { access: 'write-only', format: 'rgba32uint' } }),
          at(46, { storageTexture: { access: 'write-only', format: 'rgba32uint' } }), at(49, { buffer: { type: 'storage' } })]),
        realLeaves: lay([...shading, at(47, { texture: { sampleType: 'uint' } }), at(48, { texture: { sampleType: 'uint' } }),
          at(50, { buffer: { type: 'read-only-storage' } })]),
        // "make it real" (path.wgsl): the paths, summed; the photons through the glass
        realPath: lay([...detail, at(8, { texture: { sampleType: 'uint' } }), at(13, { buffer: { type: 'storage' } }),
          at(15, { buffer: { type: 'read-only-storage' } }), at(17, { buffer: { type: 'storage' } })]),
        realPhotons: lay([...detail, at(14, { buffer: { type: 'storage' } })]),
        realBeam: lay([...detail, at(11, { buffer: { type: 'read-only-storage' } }), at(12, { buffer: { type: 'storage' } })]),
      };
    })(),
    digitize: bgl([uni(C), uni(C), { visibility: C, texture: { sampleType: 'unfilterable-float' } },
      { visibility: C, storageTexture: { access: 'write-only', format: 'r32uint' } }]),
    compose: bgl([uni(FR), tex('unfilterable-float'), tex('uint'), tex('unfilterable-float'), tex('unfilterable-float'), tex(), tex(),
      { visibility: FR, sampler: { type: 'filtering' } }]),
    bloom: bgl([uni(FR), tex(), { visibility: FR, sampler: { type: 'filtering' } }]),
    final: bgl([uni(FR), tex(), tex(), { visibility: FR, sampler: { type: 'filtering' } }, tex(), tex('unfilterable-float')]),
    type: bgl([uni(V | FR), tex(), { visibility: FR, sampler: { type: 'filtering' } }]),
    // (the album: a mipmap level made from the one above it; the prints drawn from its layers)
    albumDown: device.createBindGroupLayout({ entries: [{ binding: 1, ...tex() }, { binding: 2, visibility: FR, sampler: { type: 'filtering' } }] }),
    album: device.createBindGroupLayout({ entries: [{ binding: 0, ...uni(V | FR) }, { binding: 2, visibility: FR, sampler: { type: 'filtering' } },
      { binding: 3, visibility: FR, texture: { sampleType: 'float', viewDimension: '2d-array' } }] }),
  };
  const layout = l => device.createPipelineLayout({ bindGroupLayouts: [l] });
  const add = { color: { operation: 'add', srcFactor: 'one', dstFactor: 'one' }, alpha: { operation: 'add', srcFactor: 'one', dstFactor: 'one' } };
  // (a dark speck over the traced picture: what's there kept by as much as the speck doesn't cover)
  const darken = { color: { operation: 'add', srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, alpha: { operation: 'add', srcFactor: 'one', dstFactor: 'one-minus-src-alpha' } };
  const render = (m, l, fs, fmt, blend, extra = {}) => renderAsync({
    layout: layout(l), vertex: { module: m, entryPoint: 'vs', ...extra.vertex },
    fragment: { module: m, entryPoint: fs, targets: [{ format: fmt, ...(blend ? { blend } : {}) }] },
    primitive: extra.primitive || { topology: 'triangle-list' },
  });
  // The heavy pipelines specialised for what the frame may need (real.wgsl's FEAT): a mix's made in the background the
  // first time it's wanted (createComputePipelineAsync), or before the film plays (prepare: the film's own mixes,
  // feat_masks.json); settled() resolves when none is still being made (the stills and timings wait for it).
  const SPECIAL = {
    realPrimary: ['primary', L.realPrimary, {}], realLandFill: ['landFill', L.realLandFill, {}], realMirror: ['reflections', L.realMirror, {}],
    realLight: ['lightPass', L.realLight, {}], realModelLight: ['modelLightPass', L.realModelLight, {}],
    realShadeRest: ['main', L.realShade, { PIXELS: 4 }], realShadeWalls: ['main', L.realShade, { PIXELS: 3 }],
    realShadeTop: ['main', L.realShade, { PIXELS: 8 }],
    realShadeWallsRest: ['main', L.realShade, { PIXELS: 9 }], realShadeGlass: ['main', L.realShade, { PIXELS: 10 }],
    realTileGround: ['tileMain', L.realShadeTiles, { PIXELS: 7 }],
    realShadeOrbs: ['orbs', L.realShadeOrbs, {}], realLeafWalls: ['leafShade', L.realLeaves, { PIXELS: 5 }],
    realLeafRest: ['leafShade', L.realLeaves, { PIXELS: 6 }],
  };
  // And the same with every feature (FEAT's default), for a frame whose mix isn't made yet: made only the first time one
  // is wanted (a still's first frame of a moment, a mix feat_masks.json doesn't list, opts.special false), so the film's
  // start-up doesn't wait for them. With the shading whole too, for timing (opts.split: false, one pipeline for every
  // pixel; 'orbs', the city's pixels and the spheres' apart).
  const ALL = {
    ...Object.fromEntries(['realPrimary', 'realLandFill', 'realMirror', 'realLight', 'realModelLight', 'realShadeRest',
      'realShadeWalls', 'realShadeOrbs', 'realLeafWalls', 'realLeafRest'].map(k => [k, SPECIAL[k]])),
    realShade: ['main', L.realShade, {}], realShadeCity: ['main', L.realShade, { PIXELS: 1 }],
    realShadeOrbsAll: ['main', L.realShade, { PIXELS: 2 }],
  };
  let all = null;
  const allFeatures = () => (all ??= Object.fromEntries(Object.entries(ALL).map(([k, [entryPoint, l, constants]]) =>
    [k, device.createComputePipeline(ownNow({ layout: layout(l), compute: { module: REAL, entryPoint, constants } }))])));
  // (and the water drop's own pass, the spheres' kernels made a second way: real.wgsl's DROP; made for a mix only when a
  // frame of it has the drop)
  const DROPS = {
    dropOrbs: ['orbs', L.realShadeOrbs, { DROP: 1 }], dropLeafWalls: ['leafShade', L.realLeaves, { PIXELS: 5, DROP: 1 }],
    dropLeafRest: ['leafShade', L.realLeaves, { PIXELS: 6, DROP: 1 }],
  };
  // A mix's pipelines are made one by one, as they're first wanted, and kept by name: `names`, those the frame binds (by
  // default all the table's); the mix is ready for it once each of them is made. (All fourteen made for every mix, the
  // film's fifteen mixes were 210 pipelines, of which its frames bind 126: on a slow compiler, a Windows machine's
  // Direct3D, the start-up took over ten minutes.)
  // (later: made in the later lane, behind everything else)
  const making = new Set(), madeLater = new Set();
  const specialFor = (table, special) => (mask, names = Object.keys(table), later = false) => {
    let m = special.get(mask);
    if (!m) special.set(mask, m = { pipes: {}, pending: new Set(), failed: false });
    if (m.failed) return null;
    let ready = true;
    for (const k of names) {
      if (m.pipes[k]) continue;
      ready = false;
      if (m.pending.has(k)) continue;
      m.pending.add(k);
      const [entryPoint, l, constants] = table[k];
      const job = computeAsync({ layout: layout(l), compute: { module: REAL, entryPoint, constants: { ...constants, FEAT: mask } } }, later)
        .then(p => { m.pipes[k] = p; })
        .catch(e => { console.error('specialised pipeline', mask, k, e); m.failed = true; })
        .finally(() => { m.pending.delete(k); making.delete(job); madeLater.delete(job); });
      making.add(job);
      if (later) madeLater.add(job);
    }
    return ready ? m.pipes : null;
  };
  const special = new Map(), dropSpecial = new Map(), pipesFor = specialFor(SPECIAL, special), dropPipesFor = specialFor(DROPS, dropSpecial);
  // (the plan's own kernels asked for before everything else, when the plan is known before the shaders are (main.js's
  // first: the lean plan's): the longest compiles begun first, the initial set's many small ones filling the cores round
  // them. On a 4-core Windows machine each stage waited for the one before's last, slowest compiles)
  if (first) {
    pipesFor(first.mask, first.names.filter(k => SPECIAL[k]));
    dropPipesFor(first.mask, first.names.filter(k => DROPS[k]));
  }
  const P = await settle({
    beam: render(beamM, L.beam, 'fs', HDR, add, {
      vertex: { buffers: [{ arrayStride: 32, stepMode: 'instance', attributes: [
        { shaderLocation: 0, offset: 0, format: 'float32x4' }, { shaderLocation: 1, offset: 16, format: 'float32x4' }] }] },
      primitive: { topology: 'triangle-strip' },
    }),
    // (and light into the traced picture, in its scale of the frame: the city's own lights under the dark specks)
    beamReal: render(beamM, L.beam, 'fs', HDR, add, {
      vertex: { entryPoint: 'vsReal', buffers: [{ arrayStride: 32, stepMode: 'instance', attributes: [
        { shaderLocation: 0, offset: 0, format: 'float32x4' }, { shaderLocation: 1, offset: 16, format: 'float32x4' }] }] },
      primitive: { topology: 'triangle-strip' },
    }),
    // (the world's dark specks, the starlings: beam.wgsl's vsDark, into the traced picture)
    specks: render(beamM, L.beam, 'fsDark', HDR, darken, {
      vertex: { entryPoint: 'vsDark', buffers: [{ arrayStride: 32, stepMode: 'instance', attributes: [
        { shaderLocation: 0, offset: 0, format: 'float32x4' }, { shaderLocation: 1, offset: 16, format: 'float32x4' }] }] },
      primitive: { topology: 'triangle-strip' },
    }),
    blit: computeAsync({ layout: layout(L.blit), compute: { module: blitM, entryPoint: 'main' } }),
    voxel: computeAsync({ layout: layout(L.voxel), compute: { module: voxM, entryPoint: 'main' } }),
    skyTable: computeAsync({ layout: layout(L.sky), compute: { module: skyM, entryPoint: 'table' } }),
    skyLight: computeAsync({ layout: layout(L.sky), compute: { module: skyM, entryPoint: 'light' } }),
    city: computeAsync({ layout: layout(L.city), compute: { module: cityM, entryPoint: 'main' } }),
    // (the street's things, drawn after the walk: real.wgsl's thingVs and thingFs, each thing its box)
    realThingsDrawn: renderAsync({ layout: 'auto',
      vertex: { module: REAL, entryPoint: 'thingVs' }, fragment: { module: REAL, entryPoint: 'thingFs', targets: [{ format: 'rg32uint' }] },
      primitive: { topology: 'triangle-list', cullMode: 'front' },
      depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'less' } }),
    // (the camera's rays' first hits drawn, not walked: land.wgsl's, each pipeline a kind of thing; the depth reversed)
    ...(() => {
      const land = (vs, fs, cullMode, constants = {}) => renderAsync({ layout: layout(L.realLand),
        vertex: { module: REAL, entryPoint: vs, constants }, fragment: { module: REAL, entryPoint: fs,
          targets: [{ format: 'rg32uint' }, { format: 'r32float' }] },
        primitive: { topology: 'triangle-list', cullMode },
        depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'greater' } });
      return { landBoxes: land('landBoxVs', 'landBoxFs', 'back', { LAND_LIST: 0 }), landTanks: land('landBoxVs', 'landTankFs', 'back', { LAND_LIST: 1 }),
        landBoxesFar: land('landBoxVs', 'landBoxFarFs', 'back', { LAND_LIST: 2 }), landTanksFar: land('landBoxVs', 'landTankFarFs', 'back', { LAND_LIST: 3 }),
        landPortalBoxes: land('landPortalVs', 'landPortalBoxFs', 'back', { LAND_LIST: 4 }),
        landPortalTanks: land('landPortalVs', 'landPortalTankFs', 'back', { LAND_LIST: 5 }),
        landPortalGround: land('landPortalGroundVs', 'landPortalGroundFs', 'none'),
        landQuads: land('landQuadVs', 'landQuadFs', 'none'), landSpire: land('landSpireVs', 'landSpireFs', 'back'),
        landLetters: land('landLetterVs', 'landLetterFs', 'front'),
        landOrbs: land('landOrbVs', 'landOrbFs', 'front'), landGround: land('landGroundVs', 'landGroundFs', 'none') };
    })(),
    realLeafReset: computeAsync({ layout: layout(L.realShadeOrbs), compute: { module: REAL, entryPoint: 'leafReset' } }),
    realLeafArgs: computeAsync({ layout: layout(L.realShadeOrbs), compute: { module: REAL, entryPoint: 'leafArgs' } }),
    realTileReset: computeAsync({ layout: layout(L.realShade), compute: { module: REAL, entryPoint: 'tileReset' } }),
    realTileArgs: computeAsync({ layout: layout(L.realShade), compute: { module: REAL, entryPoint: 'tileArgs' } }),
    realBeam: computeAsync({ layout: layout(L.realBeam), compute: { module: REAL, entryPoint: 'worldBeam' } }),
    realMassing: computeAsync({ layout: layout(L.realMassing), compute: { module: REAL, entryPoint: 'massing' } }),
    realThings: computeAsync({ layout: layout(L.realThings), compute: { module: REAL, entryPoint: 'thingsPass' } }),
    realThingsReset: computeAsync({ layout: layout(L.realThings), compute: { module: REAL, entryPoint: 'thingsReset' } }),
    realCells: computeAsync({ layout: layout(L.realCells), compute: { module: REAL, entryPoint: 'cellsPass' } }),
    realLandReset: computeAsync({ layout: layout(L.realCells), compute: { module: REAL, entryPoint: 'landReset' } }),
    realTall: computeAsync({ layout: layout(L.realTall), compute: { module: REAL, entryPoint: 'tallPass' } }),
    realTallGroup: computeAsync({ layout: layout(L.realTallGroup), compute: { module: REAL, entryPoint: 'tallGroupPass' } }),
    realHeights: computeAsync({ layout: layout(L.realHeights), compute: { module: REAL, entryPoint: 'heightsPass' } }),
    realSweep: computeAsync({ layout: layout(L.realSweep), compute: { module: REAL, entryPoint: 'sunSweep' } }),
    realSweepLocal: computeAsync({ layout: layout(L.realSweep), compute: { module: REAL, entryPoint: 'sunSweepLocal' } }),
    realMatte: computeAsync({ layout: layout(L.realPath), compute: { module: REAL, entryPoint: 'pathMatte' } }),
    realRays: computeAsync({ layout: layout(L.realPath), compute: { module: REAL, entryPoint: 'pathRays' } }),
    realGloss: computeAsync({ layout: layout(L.realPath), compute: { module: REAL, entryPoint: 'pathGloss' } }),
    realRough: computeAsync({ layout: layout(L.realPath), compute: { module: REAL, entryPoint: 'pathRough' } }),
    realPhotons: computeAsync({ layout: layout(L.realPhotons), compute: { module: REAL, entryPoint: 'photons' } }),
    digitize: computeAsync({ layout: layout(L.digitize), compute: { module: digitM, entryPoint: 'main' } }),
    warm: computeAsync({ layout: 'auto', compute: { module: warmM, entryPoint: 'main' } }),
    // (the light, and the phosphor for the next frame: compose.wgsl)
    compose: renderAsync({ layout: layout(L.compose), vertex: { module: composeM, entryPoint: 'vs' },
      fragment: { module: composeM, entryPoint: 'fs', targets: [{ format: HDR }, { format: HDR }] }, primitive: { topology: 'triangle-list' } }),
    down: render(bloomM, L.bloom, 'down', HDR),
    up: render(bloomM, L.bloom, 'up', HDR, add),
    final: render(finalM, L.final, 'fs', format),
    grab: render(finalM, L.final, 'grab', 'rgba16float'),
    thumb: render(finalM, L.final, 'thumb', 'rgba8unorm'),
    type: render(typeM, L.type, 'fs', format, {
      color: { operation: 'add', srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
      alpha: { operation: 'add', srcFactor: 'one', dstFactor: 'one-minus-src-alpha' } }, {
      vertex: { buffers: [{ arrayStride: 48, stepMode: 'instance', attributes: [
        { shaderLocation: 0, offset: 0, format: 'float32x4' }, { shaderLocation: 1, offset: 16, format: 'float32x4' },
        { shaderLocation: 2, offset: 32, format: 'float32x4' }] }] },
      primitive: { topology: 'triangle-strip' },
    }),
    albumDown: render(albumM, L.albumDown, 'down', 'rgba8unorm'),
    picture: render(albumM, L.album, 'picture', format, {
      color: { operation: 'add', srcFactor: 'one', dstFactor: 'one-minus-src-alpha' },
      alpha: { operation: 'add', srcFactor: 'one', dstFactor: 'one-minus-src-alpha' } }, {
      vertex: { entryPoint: 'pictureVs', buffers: [{ arrayStride: 96, stepMode: 'instance', attributes: [0, 1, 2, 3, 4, 5].map(i =>
        ({ shaderLocation: i, offset: i * 16, format: 'float32x4' })) }] },
    }),
  });

  // (which features the frame's uniforms ask for: real.wgsl's F_*)
  const featMask = () => (realF[75] > 0.5 ? 4 : 0) | (realF[44] < 1e5 ? 8 : 0) | (realF[128] > 0 ? 16 : 0)
    | (realF[83] > 0 || realF[87] > 0 ? 32 : 0) | (realF[123] > 0.5 ? 64 : 0) | (realF[108] > 0.5 ? 128 : 0)
    | (realF[145] > 0 ? 256 : 0) | (realF[100] > 0 ? 512 : 0) | (realF[1] > 1300 ? 1024 : 0)
    | (realF[24] > 0 || realF[66] < 1e5 ? 2048 : 0) | (realF[76] > 0 || realF[77] > 0 ? 4096 : 0)
    | (realF[150] & (32768 | 131072) ? 8192 : 0) | (realF[150] & 524288 ? 0 : 16384)
    | (realF[156] > 0 ? 65536 : 0) | (realF[234] > 0 ? 131072 : 0);

  // The water drop's box on the frame (frame units, whole ones), from its outline as the camera sees it: the cone from the
  // camera touching it, its edge projected as cameraRay casts (off the middle, an ellipse), with a margin; and how many
  // rays a unit, 4K's (2), or fewer where the leaf textures (the canvas's size) can't hold that many. Null: not in view.
  function dropBoxOf(r, s) {
    const E = r.cam, d = [0, 1, 2].map(i => s[i] - E[i]), D = Math.hypot(...d);
    if (D <= s[3] * 1.01) return null;
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const yaw = r.yaw, pitch = r.pitch ?? 0;
    const fwd = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], right = [Math.cos(yaw), 0, Math.sin(yaw)];
    const up = cross(right, fwd);
    const k = Math.tan(r.fov / 2), ky = k * 1080 / 1920, shift = r.shift ?? 0;
    const u = d.map(x => x / D);
    const e = cross(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]), el = Math.hypot(...e);
    const e1 = e.map(x => x / el), e2 = cross(u, e1);
    const sa = s[3] / D, ca = Math.sqrt(1 - sa * sa);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * 2 * Math.PI;
      const v = [0, 1, 2].map(j => u[j] * ca + (e1[j] * Math.cos(a) + e2[j] * Math.sin(a)) * sa);
      const f = dot(v, fwd);
      // (its edge reaching behind the camera: the whole frame)
      if (f < 0.05) { x0 = y0 = -Infinity; x1 = y1 = Infinity; break; }
      const x = (dot(v, right) / f / k + 1) / 2 * 1920, y = (1 - ((dot(v, up) / f - shift) / ky + 1) / 2) * 1080;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    x0 = Math.max(0, Math.floor(x0 - 3)); y0 = Math.max(0, Math.floor(y0 - 3));
    x1 = Math.min(1920, Math.ceil(x1 + 3)); y1 = Math.min(1080, Math.ceil(y1 + 3));
    if (x1 <= x0 || y1 <= y0) return null;
    const kk = Math.min(2, Math.sqrt(canvas.width * canvas.height / ((x1 - x0) * (y1 - y0))));
    return { x0, y0, k: kk, w: Math.floor((x1 - x0) * kk), h: Math.floor((y1 - y0) * kk) };
  }

  const buf = (size, usage) => device.createBuffer({ size, usage: usage | GPUBufferUsage.COPY_DST });
  const frameBuf = buf(656, GPUBufferUsage.UNIFORM);
  const displayBuf = buf(48, GPUBufferUsage.UNIFORM);
  const voxBuf = buf(64, GPUBufferUsage.UNIFORM);
  const realBuf = buf(2560, GPUBufferUsage.UNIFORM);
  const causticBuf = buf(CAUSTIC * 4, GPUBufferUsage.STORAGE);
  // the city pass's: each block of the plan's massing (facade.wgsl's CellDetail, 8 x 16 bytes), and the trees and cars
  // of a window of blocks round the camera (25 entries of 16 bytes a block)
  const cellBuf = buf(128 * 64 * 128, GPUBufferUsage.STORAGE);
  const THINGS_WIN = 80;
  const thingsBuf = buf(THINGS_WIN * THINGS_WIN * 25 * 16, GPUBufferUsage.STORAGE);
  // (and those of them in view, listed for their drawing: the indirect draw's four numbers, then each one's place)
  const thingDrawBuf = buf(16 + THINGS_WIN * THINGS_WIN * 24 * 4, GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT);
  const ambBuf = buf(128, GPUBufferUsage.STORAGE);
  // (the work for nothing that keeps the GPU's clock up in frames with no city: warm.wgsl)
  const WARM_GROUPS = 1024;
  const warmBuf = buf(16, GPUBufferUsage.UNIFORM), warmSink = buf(256, GPUBufferUsage.STORAGE);
  const warmBg = device.createBindGroup({ layout: P.warm.getBindGroupLayout(0), entries: [
    { binding: 1, resource: { buffer: warmBuf } }, { binding: 2, resource: { buffer: warmSink } }] });
  // the city's heights and the sun's shadow (shadow.wgsl): a texel every half unit over one repeat of the city (the
  // plan's, five times over each way the avenues, every fifth road, don't fit it), made for the map's size when the
  // first real frame gives it
  // (the sun's sweep in stretches of SWEEP_SEG texels, each line's warm-up reaching back at most SWEEP_BACK stretches: its
  // 1000 units at least 0.5 units a texel)
  const MAP_TEXEL = 0.5, SWEEP_SEG = 128, SWEEP_BACK = Math.ceil(2000 / SWEEP_SEG);
  // the blocks' tallest, a window of 320 x 320 of them round the camera, and of 5 x 5 groups of them
  const TALL_WIN = 320;
  const tallUsage = GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING;
  const tall = device.createTexture({ size: [TALL_WIN, TALL_WIN], format: 'r32float', usage: tallUsage });
  const tallGroup = device.createTexture({ size: [TALL_WIN / 5, TALL_WIN / 5], format: 'r32float', usage: tallUsage });
  // and each block of it worked out (shadow.wgsl's CellRec, 80 bytes), and its pods and bridges (10 x 16 bytes)
  const recBuf = buf(TALL_WIN * TALL_WIN * 80, GPUBufferUsage.STORAGE);
  // the city's boxes in view, listed by the cells pass for their drawing (land.wgsl): six lists' indirect draws' numbers
  // (the boxes and the water tanks in the camera's own reach, beyond it from above the roofs, and in the district of the
  // drop's city of cities), then each list's boxes
  // (32 bytes each; land.wgsl's LAND_CAPS, after each list's indirect draw)
  const landBuf = buf(6 * 16 + (262144 + 32768 + 131072 + 16384 + 2048 + 512) * 32, GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT);
  const partsBuf = buf(TALL_WIN * TALL_WIN * 160, GPUBufferUsage.STORAGE);
  let maps = { n: [1, 1] };
  // (the sun's shadow map eased from the last frame's, a fifth of the way a frame, while the sun moves on from where it
  // was: shadow.wgsl's sunSweep; which of the two maps this frame's is, and the last sweep's sun)
  const SHADOW_EASE = 0.2;
  let lastSweep = null, sweepK = 0;
  const makeMaps = n => {
    maps.heights?.destroy(); maps.shadows?.forEach(t => t.destroy()); maps.local?.destroy();
    const usage = GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING, most = Math.max(...n);
    maps = { n, heights: device.createTexture({ size: n, format: 'r32float', usage }),
      // (two, this frame's written as the last frame's is read: the sweep eases each line from it)
      shadows: [0, 1].map(() => device.createTexture({ size: n, format: HDR, usage })), made: true,
      // (each stretch's own S, line by stretch: shadow.wgsl's sunSweepLocal)
      local: buf((Math.ceil(most / SWEEP_SEG) + SWEEP_BACK) * most * 8, GPUBufferUsage.STORAGE) };
  };
  makeMaps([1, 1]);
  const segBuf = buf(MAX.segs * 32, GPUBufferUsage.VERTEX);
  const seg3Buf = buf(MAX.segs3 * 48, GPUBufferUsage.STORAGE);
  const worldSegBuf = buf((MAX.segs3 + WORLD_BEAM) * 32, GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX);
  const opsBuf = buf(MAX.ops * OP_BYTES, GPUBufferUsage.STORAGE);
  const facesBuf = buf(MAX.faces * 32, GPUBufferUsage.STORAGE);
  const textBuf = buf(MAX.text * 16, GPUBufferUsage.STORAGE);
  const glyphBuf = buf(MAX.glyphs * 48, GPUBufferUsage.VERTEX);
  const pictureBuf = buf(MAX.pictures * 96, GPUBufferUsage.VERTEX);
  const rasterTex = () => device.createTexture({ size: [RASTER.w, RASTER.h], format: 'r32uint',
    usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC });
  const raster = rasterTex(), risen = rasterTex(), digits = rasterTex();
  const SKY = [128, 64];
  const skyLut = device.createTexture({ size: SKY, format: HDR, usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING });
  const PLAN = [128, 64];                          // the city's plan: two copies of the map's blocks each way, at most
  // (each block's building, and verse 3's die's: city.wgsl)
  const plan = device.createTexture({ size: PLAN, format: 'rgba32float', usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING });
  const around = device.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'repeat', addressModeV: 'clamp-to-edge' });
  const linear = device.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge' });
  const trilinear = device.createSampler({ magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear', addressModeU: 'clamp-to-edge',
    addressModeV: 'clamp-to-edge', maxAnisotropy: 8 });

  // what the scene writes each frame
  const segs = new Float32Array(MAX.segs * 8);
  const segs3 = new Float32Array(MAX.segs3 * 12);
  const opsBytes = new ArrayBuffer(MAX.ops * OP_BYTES);
  const opsU = new Uint32Array(opsBytes), opsF = new Float32Array(opsBytes);
  const facesBytes = new ArrayBuffer(MAX.faces * 32);
  const facesF = new Float32Array(facesBytes), facesU = new Uint32Array(facesBytes);
  const text = new Float32Array(MAX.text * 4);
  const glyphs = new Float32Array(MAX.glyphs * 12);
  const pictures = new Float32Array(MAX.pictures * 24);
  const frameF = new Float32Array(164);
  const displayF = new Float32Array(12), displayU = new Uint32Array(displayF.buffer), voxF = new Float32Array(16);
  const realF = new Float32Array(640);
  let nDark = 0, nSegs = 0, nSegs3 = 0, nOps = 0, nFaces = 0, nText = 0, nGlyphs = 0, nPictures = 0;
  // (the pictures and lettering laid after draw.over(): a second layer, over the first's lettering)
  let overPictures = -1, overGlyphs = -1;
  // the album, and which of its layers hold a frame
  const album = device.createTexture({ size: [ALBUM.w, ALBUM.h, ALBUM.n], mipLevelCount: ALBUM.levels, format: 'rgba8unorm',
    usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
  // (each layer's levels, to draw into and to make the next from)
  const albumLevels = [...Array(ALBUM.n)].map((_, layer) => [...Array(ALBUM.levels)].map((_, mip) =>
    album.createView({ dimension: '2d', baseArrayLayer: layer, arrayLayerCount: 1, baseMipLevel: mip, mipLevelCount: 1 })));
  const kept = new Set();
  const DISPLAY = { mosaic: 1, limitY: RASTER.h, wobble: [0, 0, 0], tear: [0, 0], voxel: null };
  let real = null, learnSpec = null;
  const learn = await createLearn(device, computeAsync);
  let display = { ...DISPLAY };
  // the path tracer's sum: a new epoch whenever the scene asks for one (a cut, a "make") or the clock jumps; and how many
  // frames are in it since
  let pathEpoch = 0, pathAsked = null, pathFrames = 0, pathJumped = true, frameNo = 0;
  // the hand-back from the path tracer: whether the frame before was path traced, and whether it's held (taken from the
  // frame before as the hand-back began; if that wasn't traced, after a jump, nothing is held and the city shows at once)
  let wasTraced = false, held = false, holdNow = false;

  const draw = {
    // a segment of the beam's path; a dot when a == b
    seg(x0, y0, x1, y1, r, g, b, sigma) {
      if (nSegs >= MAX.segs) return;
      const o = nSegs++ * 8;
      segs[o] = x0; segs[o + 1] = y0; segs[o + 2] = x1; segs[o + 3] = y1;
      segs[o + 4] = r; segs[o + 5] = g; segs[o + 6] = b; segs[o + 7] = sigma;
    },
    // a segment in the real world (world units), drawn by the beam over the traced picture: projected through the
    // camera, and hidden where a building stands in front of it (hide); width in world units, or negative in frame
    // units (a point keeps its size however far off); a sign on a wall (`on`: +1 its building to the west, -1 to the
    // east, and `top`, how high it reaches) is drawn only where a building that tall holds it up
    // (open: square ends, for a piece of a chain, so its joins don't add up to beads)
    // (a colour below zero: a dark speck, drawn into the traced picture as a darkening, not the beam's light: the
    // starlings against the dawn; how dark, from 0 to 1, its size)
    // (unbent: drawn where it is even behind the glass sphere while it bends the beam's lines, real.wgsl's dropOn)
    seg3(a, b, [r, g, bl], width = -2, hide = true, on = 0, top = 0, open = false, unbent = false) {
      if (nSegs3 >= MAX.segs3) return;
      if (r < 0) nDark++;
      segs3.set([...a, width, ...b, on * top, r, g, bl, (hide ? 1 : 0) + (open ? 2 : 0) + (unbent ? 8 : 0)], nSegs3++ * 12);
    },
    // many at once, from a list of their numbers as seg3 lays them out (12 a segment), for the flocks
    segs3(list, n) {
      n = Math.min(n, MAX.segs3 - nSegs3);
      if (n <= 0) return;
      segs3.set(list.subarray(0, n * 12), nSegs3 * 12);
      for (let i = 0; i < n; i++) if (list[i * 12 + 8] < 0) { nDark++; }
      nSegs3 += n;
    },
    // a face for an object blit (raster pixels), its colour an index
    face(ax, ay, bx, by, cx, cy, color) {
      if (nFaces >= MAX.faces) return -1;
      const o = nFaces * 8;
      facesF[o] = ax; facesF[o + 1] = ay; facesF[o + 2] = bx; facesF[o + 3] = by; facesF[o + 4] = cx; facesF[o + 5] = cy;
      facesU[o + 6] = color;
      return nFaces++;
    },
    // a stroke of raster lettering (raster pixels)
    stroke(x0, y0, x1, y1) {
      if (nText >= MAX.text) return -1;
      const o = nText * 4;
      text[o] = x0; text[o + 1] = y0; text[o + 2] = x1; text[o + 3] = y1;
      return nText++;
    },
    // the display's tricks this frame: { mosaic, limitY, wobble: [amplitude, radians per row, phase], tear: [y, dx],
    // voxel: { cam: [x, y, height, heading], horizon, scale, rise, far, cell, mapW, mapH, perLevel, fov } }
    display(d) { display = { ...display, ...d }; },
    // the real world this frame: { cam: [x, y, z], yaw, pitch, fov, shift (the lens's, up the frame), sun: [x, y, z] (towards it), sunPower, exposure, haze, lights, clock, rise, street, wet, sunSize,
    // path: { on, bounces, epoch (a new value starts the sum again), keep (the most frames summed), photons (from each
    // lamp through the glass, a frame; 0: none), every (a sample gets a path every 1, 2 or 4 frames) } (path.wgsl, hook
    // 2's "make it real"), handBack (the last path traced frame held, and its share of this one, 1 to 0), paving: { reach,
    // from: [x, z] } (hook 2's flagstones over the plaza: how far they've spread from there, each way; units), moonSun:
    // [x, y, z, phase] (towards the sun as it lights moonDisc's moon, and the angle at the moon between the sun and us),
    // spire: { cell: [x, z], top, apart } (hook 2's rise: a tower carried on up, coming apart from `apart` up to `top`),
    // rush (how far the camera climbs in a frame, for the walls' blur),
    // reflections, cell, mapW, mapH, perLevel, digitize (true: onto the raster, for the tube), beamWindow: [x, z] (the
    // blocks round which worldBeam draws what verse 2's waves leave), verse2: { model: [x, y, z], power, color,
    // ring: [x, z, speed, width], waves: [4 times], fog: [density, top, level, 0], fill: [x, y, z, strength], checker,
    // puddles (how much of the wet road mirrors: 0..1, the rest blurred wet asphalt),
    // line2: { depth, rain, wetAt, glassAt, wetFrom: [x, z], glassFrom: [x, z] }, line3: { lightsAt, from: [x, z] },
    // murk: [density low, density above, level, layer height], whitted: { glass: [x, y, z, r], mirror: [x, y, z, r],
    // plaza: [x0, z0, x1, z1], rays: [t, x, y, z], orbs: [the glass sphere's mirror share, the rays' speed, 0, 0] },
    // glitch: [how torn, the tear's pattern, 0, 0] } }
    real(r) { real = r; },
    // verse 3's network this frame (learn.js): { seed, noise (how noisy its grids start), grab (the frame it learns, a
    // key), grabNow (this frame is grabbed as the one it learns, once it's drawn: every frame, while it learns as the
    // camera moves), steps (taken by now), insets (its panels' pictures: learn.js's show), base (1: black under them,
    // not its picture), gain (how bright what it draws), cover (how much of the scene that hides), bench (the GPU's
    // speed measured) }
    learn(l) { learnSpec = l; },
    learnState: () => learn.state,
    // a line of lettering in a typeface, on the finished frame: { text, x, y (its baseline, frame units), cap (the
    // capitals' height), color: [r, g, b] (as shown, 0..1), alpha, tracking (ems), align: 'left' | 'center',
    // glyphAlpha(i, ch) (each glyph's own share), face: 'sans' (Lato) | 'mono' (Fira Code) }; returns its width
    type({ text, x, y, cap, color = [1, 1, 1], alpha = 1, tracking = 0, align = 'left', glyphAlpha = null, face = 'sans' }) {
      if (!type) return 0;
      const { quads, width } = type.layout(text, cap, tracking, face);
      const x0 = align === 'center' ? x - width / 2 : x;
      quads.forEach((q, i) => {
        if (nGlyphs >= MAX.glyphs || q.ch === ' ') return;
        const a = alpha * (glyphAlpha ? glyphAlpha(i, q.ch) : 1);
        if (a <= 0) return;
        const o = nGlyphs++ * 12;
        glyphs.set([x0 + q.x0, y + q.top, x0 + q.x0 + q.w, y + q.top + q.h, ...q.uv, ...color, a], o);
      });
      return width;
    },
    typeWidth: (text, cap, tracking = 0, face = 'sans') => type ? type.layout(text, cap, tracking, face).width : 0,
    // a monospace face's advance for capitals `cap` tall
    monoAdvance: (cap, face = 'mono') => type ? type.advance(face) * cap : 0,
    // a flat rectangle on the finished frame, under what's laid after it (the editor's panels, its selection and caret)
    rect(x0, y0, x1, y1, color, alpha = 1) {
      if (!type || nGlyphs >= MAX.glyphs || alpha <= 0 || x1 <= x0 || y1 <= y0) return;
      glyphs.set([x0, y0, x1, y1, ...type.cell.solid, ...color, alpha], nGlyphs++ * 12);
    },
    // a soft round glow on the finished frame, `r` units to where it fades out
    glow(x, y, r, color, alpha = 1) {
      if (!type || nGlyphs >= MAX.glyphs || alpha <= 0) return;
      glyphs.set([x - r, y - r, x + r, y + r, ...type.cell.glow, ...color, alpha], nGlyphs++ * 12);
    },
    // one of the album's frames as a print, laid over the finished frame: its four corners in depth ([x, y, z]: top
    // left, top right, bottom left, bottom right; x and y frame units as on the screen at depth 0, z away from it), seen
    // in perspective from `focal` in front of the screen round the vanishing point `vp`; its layer, how strong; false if
    // the layer has no frame yet. (Drawn in the order given: the furthest first.) `print`: [kind (0 the recap's pale
    // border, 1 an instant print's, album.wgsl), how far it has developed (0..1)]
    picture(corners, layer, alpha = 1, tint = [1, 1, 1], vp = [960, 540], focal = 1600, print = [0, 1]) {
      if (nPictures >= MAX.pictures || !kept.has(layer) || alpha <= 0) return false;
      pictures.set([...corners.flatMap((c, i) => [...c, print[i] ?? 0]), layer, alpha, ...vp, ...tint, focal], nPictures++ * 24);
      return true;
    },
    // what's laid from here on goes over what was laid before, its lettering too (hook 1's print, over the editor)
    over() { if (overPictures < 0) { overPictures = nPictures; overGlyphs = nGlyphs; } },
    // the renderer's own numbers, for the panels: the GPU's ms for the last frame it timed, and the size drawn at
    stats: () => stats,
    faceCount: () => nFaces,
    strokeCount: () => nText,
    // a blit: { kind, minterm, mask, first, count, value, box: [x0, y0, x1, y1], m0: [4], m1: [4] }
    blit(op) {
      if (nOps >= MAX.ops) return;
      const o = nOps++ * (OP_BYTES / 4);
      opsU[o] = op.kind; opsU[o + 1] = op.minterm; opsU[o + 2] = op.mask ?? 0;
      opsU[o + 3] = op.first ?? 0; opsU[o + 4] = op.count ?? 0; opsU[o + 5] = op.value ?? 0;
      const box = op.box || [0, 0, RASTER.w, RASTER.h];
      opsF.set(box, o + 8);
      opsF.set(op.m0 || [0, 0, 0, 0], o + 12);
      opsF.set(op.m1 || [0, 0, 0, 0], o + 16);
    },
  };

  const albumBg = device.createBindGroup({ layout: L.album, entries: [{ binding: 0, resource: { buffer: frameBuf } },
    { binding: 2, resource: trilinear }, { binding: 3, resource: album.createView({ dimension: '2d-array' }) }] });
  const albumDownBg = albumLevels.map(views => views.slice(0, -1).map(view => device.createBindGroup({ layout: L.albumDown,
    entries: [{ binding: 1, resource: view }, { binding: 2, resource: linear }] })));

  // The text mode's screen (compose.wgsl's textCell, verse 1 in the editor): the live code, a character in each cell a
  // raster pixel wide and two tall, white on black at the canvas's own size, so each is drawn a pixel to a pixel; the
  // code as one stream, its spaces run together, row after row (codeScreen sets it)
  let codeText = '';
  function fillCode() {
    if (!T?.code || !codeText) return;
    const [w, h] = size, k = h / 1080, cw = 6 * k, ch = 12 * k;
    const cols = Math.ceil(w / cw), rows = Math.ceil(h / ch);
    const c = new OffscreenCanvas(w, h), g = c.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    // (Fira Code's advance is 0.6 of its size: a size that makes it the cell's width)
    g.font = `400 100px "Fira Code"`;
    const em = 100 * cw / g.measureText('M').width;
    g.font = `400 ${em}px "Fira Code"`;
    g.fillStyle = '#fff';
    g.textBaseline = 'alphabetic';
    let at = 0;
    for (let r = 0; r < rows; r++) {
      let line = '';
      while (line.length < cols) { const more = codeText.slice(at, at + cols - line.length); line += more; at = (at + more.length) % codeText.length; }
      for (let i = 0; i < cols; i++) if (line[i] !== ' ') g.fillText(line[i], i * cw, r * ch + 0.8 * ch);
    }
    device.queue.copyExternalImageToTexture({ source: c }, { texture: T.code }, [w, h]);
  }

  // the textures that follow the canvas's size
  let size = [0, 0], T = null;
  function resize(w, h) {
    if (size[0] === w && size[1] === h) return;
    size = [w, h];
    for (const t of Object.values(T || {})) t.destroy?.();
    const hdr = (sw, sh, mips = 1) => device.createTexture({ size: [sw, sh], format: HDR, mipLevelCount: mips,
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
    const bw = Math.max(1, w >> 1), bh = Math.max(1, h >> 1);
    const levels = Math.min(BLOOM_LEVELS, Math.floor(Math.log2(Math.min(bw, bh))));
    // (the phosphor in two textures, last frame's read as this frame's is written: compose.wgsl)
    T = { beamNow: hdr(w, h), phosphorA: hdr(w, h), phosphorB: hdr(w, h), scene: hdr(w, h), bloom: hdr(bw, bh, levels),
      // (and drawn into: the dark specks)
      real: device.createTexture({ size: [w, h], format: HDR,
        usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT }),
      // (hook 2's last path traced frame, held while the city's own light takes over from it)
      held: device.createTexture({ size: [w, h], format: HDR, usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST }),
      // (where each pixel's ray landed, packed in 8 bytes: real.wgsl's landAt)
      land: device.createTexture({ size: [w, h], format: 'rg32uint',
        usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }),
      // (each sphere pixel's leaf, what its last ray met, for the walls' and the rest's pipelines to shade: real.wgsl's orbs)
      leafA: device.createTexture({ size: [w, h], format: 'rgba32uint', usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }),
      leafB: device.createTexture({ size: [w, h], format: 'rgba32uint', usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }),
      // (and the leaves listed, the walls' then the rest's, each list's indirect dispatch and count first)
      leafList: device.createBuffer({ size: (8 + 2 * w * h) * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT }),
      // (the tiles the ground is in: an indirect dispatch's numbers and the count, then the list)
      groundTiles: device.createBuffer({ size: (4 + Math.ceil(w / 8) * Math.ceil(h / 8)) * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.INDIRECT }),
      // (the things drawn: their depth)
      thingDepth: device.createTexture({ size: [w, h], format: 'depth32float', usage: GPUTextureUsage.RENDER_ATTACHMENT }),
      // (how far each pixel's ray went, for the things pass)
      primT: device.createTexture({ size: [w, h], format: 'r32float',
        usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }),
      mirror: device.createTexture({ size: [w, h], format: HDR, usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }),
      light: device.createTexture({ size: [w, h], format: HDR, usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }),
      modelLight: device.createTexture({ size: [w, h], format: 'r32float', usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }),
      // the network's picture, at half the size
      learned: device.createTexture({ size: [bw, bh], format: HDR, usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }),
      // the water drop traced on its own (real.wgsl's DROP), at 4K's density whatever the canvas: up to the whole frame
      drop: device.createTexture({ size: [3840, 2160], format: HDR, usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING }),
      // the text mode's screen of code, at the canvas's own size (fillCode)
      code: device.createTexture({ size: [w, h], format: 'r8unorm',
        usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT }) };
    fillCode();
    learn.bind(T.learned.createView(), bw, bh);
    T.levels = levels;
    // the path tracer's sum, a sample for each two by two pixels: its diffuse light and its reflection
    T.accum = device.createBuffer({ size: Math.max(1, (w >> 1) * (h >> 1)) * 48, usage: GPUBufferUsage.STORAGE });
    T.rays = device.createBuffer({ size: Math.max(1, (w >> 1) * (h >> 1)) * 64, usage: GPUBufferUsage.STORAGE });
    T.bloomViews = [...Array(levels)].map((_, i) => T.bloom.createView({ baseMipLevel: i, mipLevelCount: 1 }));
    const bg = (l, entries) => device.createBindGroup({ layout: l, entries: entries.map((r, i) => ({ binding: i, resource: r })) });
    const F = { buffer: frameBuf };
    T.bg = {
      beam: bg(L.beam, [F]),
      blit: bg(L.blit, [F, { buffer: opsBuf }, { buffer: facesBuf }, { buffer: textBuf }, raster.createView(), { buffer: displayBuf }]),
      voxel: bg(L.voxel, [F, raster.createView(), risen.createView(), { buffer: voxBuf }]),
      sky: bg(L.sky, [F, { buffer: realBuf }, skyLut.createView(), { buffer: ambBuf }]),
      city: bg(L.city, [F, { buffer: realBuf }, raster.createView(), plan.createView()]),
      ...(() => {
        const withBinding = (l, entries) => device.createBindGroup({ layout: l, entries: entries.map(([binding, resource]) => ({ binding, resource })) });
        const common = [[0, F], [1, { buffer: realBuf }], [2, plan.createView()], [3, skyLut.createView()], [4, around], [5, { buffer: ambBuf }]];
        const detail = [[19, { buffer: cellBuf }], [21, { buffer: thingsBuf }], [30, tall.createView()], [32, tallGroup.createView()],
          [38, { buffer: recBuf }], [40, { buffer: partsBuf }]];
        const shadingEntries = [...common, ...detail, [28, T.light.createView()], [34, T.modelLight.createView()], [6, T.real.createView()],
          [8, T.land.createView()], [10, T.mirror.createView()], [15, { buffer: causticBuf }], [16, { buffer: T.accum }], [18, T.held.createView()]];
        return {
          realPrimary: withBinding(L.realPrimary, [...common, ...detail, [7, T.land.createView()], [42, T.primT.createView()]]),
          realLandFill: withBinding(L.realLandFill, [...common, ...detail, [7, T.land.createView()], [41, T.primT.createView()]]),
          realThingsDrawn: withBinding(P.realThingsDrawn.getBindGroupLayout(0), [[0, F], [1, { buffer: realBuf }], [21, { buffer: thingsBuf }],
            [41, T.primT.createView()], [44, { buffer: thingDrawBuf }]]),
          realMirror: withBinding(L.realMirror, [...common, ...detail, [8, T.land.createView()], [9, T.mirror.createView()]]),
          realMassing: withBinding(L.realMassing, [...common, [20, { buffer: cellBuf }]]),
          realThings: withBinding(L.realThings, [...common, [22, { buffer: thingsBuf }], [43, { buffer: thingDrawBuf }]]),
          realTall: withBinding(L.realTall, [...common, [29, tall.createView()]]),
          realCells: withBinding(L.realCells, [...common, [19, { buffer: cellBuf }], [37, { buffer: recBuf }], [39, { buffer: partsBuf }],
            [51, { buffer: landBuf }]]),
          realLand: withBinding(L.realLand, [[0, F], [1, { buffer: realBuf }], [2, plan.createView()], [52, { buffer: landBuf }]]),
          realTallGroup: withBinding(L.realTallGroup, [...common, [30, tall.createView()], [31, tallGroup.createView()]]),
          realHeights: withBinding(L.realHeights, [...common, ...detail, [23, maps.heights.createView()]]),
          // (each twice: writing the first shadow map, reading the second; and the other way round)
          realSweep: [0, 1].map(k => withBinding(L.realSweep, [...common, ...detail, [24, maps.heights.createView()],
            [25, maps.shadows[k].createView()], [57, maps.shadows[1 - k].createView()], [56, { buffer: maps.local }]])),
          realLight: [0, 1].map(k => withBinding(L.realLight, [...common, ...detail, [8, T.land.createView()], [24, maps.heights.createView()],
            [26, maps.shadows[k].createView()], [27, T.light.createView()]])),
          realModelLight: withBinding(L.realModelLight, [...common, ...detail, [8, T.land.createView()], [33, T.modelLight.createView()]]),
          realShade: withBinding(L.realShade, [...shadingEntries, [54, { buffer: T.groundTiles }]]),
          realShadeTiles: withBinding(L.realShadeTiles, [...shadingEntries, [55, { buffer: T.groundTiles }]]),
          realShadeOrbs: withBinding(L.realShadeOrbs, [...shadingEntries, [45, T.leafA.createView()], [46, T.leafB.createView()],
            [49, { buffer: T.leafList }]]),
          realLeaves: withBinding(L.realLeaves, [...shadingEntries, [47, T.leafA.createView()], [48, T.leafB.createView()],
            [50, { buffer: T.leafList }]]),
          ...(() => {
            const into = shadingEntries.map(([b, r]) => [b, b === 6 ? T.drop.createView() : r]);
            return {
              dropOrbs: withBinding(L.realShadeOrbs, [...into, [45, T.leafA.createView()], [46, T.leafB.createView()], [49, { buffer: T.leafList }]]),
              dropLeaves: withBinding(L.realLeaves, [...into, [47, T.leafA.createView()], [48, T.leafB.createView()], [50, { buffer: T.leafList }]]),
            };
          })(),
          realPath: withBinding(L.realPath, [...common, ...detail, [8, T.land.createView()], [13, { buffer: T.accum }], [15, { buffer: causticBuf }],
            [17, { buffer: T.rays }]]),
          realPhotons: withBinding(L.realPhotons, [...common, ...detail, [14, { buffer: causticBuf }]]),
          realBeam: withBinding(L.realBeam, [...common, ...detail, [11, { buffer: seg3Buf }], [12, { buffer: worldSegBuf }]]),
        };
      })(),
      digitize: bg(L.digitize, [F, { buffer: realBuf }, T.real.createView(), digits.createView()]),
      // (each twice: reading phosphorA, then phosphorB)
      compose: [T.phosphorA, T.phosphorB].map(ph => bg(L.compose, [F, ph.createView(), raster.createView(), T.real.createView(), T.beamNow.createView(),
        T.code.createView(), T.drop.createView(), linear])),
      composeRisen: [T.phosphorA, T.phosphorB].map(ph => bg(L.compose, [F, ph.createView(), risen.createView(), T.real.createView(), T.beamNow.createView(),
        T.code.createView(), T.drop.createView(), linear])),
      composeDigits: [T.phosphorA, T.phosphorB].map(ph => bg(L.compose, [F, ph.createView(), digits.createView(), T.real.createView(), T.beamNow.createView(),
        T.code.createView(), T.drop.createView(), linear])),
      down: [bg(L.bloom, [F, T.scene.createView(), linear]), ...T.bloomViews.slice(0, -1).map(v => bg(L.bloom, [F, v, linear]))],
      up: T.bloomViews.slice(1).map(v => bg(L.bloom, [F, v, linear])),
      final: bg(L.final, [F, T.scene.createView(), T.bloomViews[0], linear, T.learned.createView(), T.real.createView()]),
      ...(type ? { type: bg(L.type, [F, type.texture.createView(), linear]) } : {}),
    };
    T.clear = true;
  }

  // The GPU's time for the frame (timestamps at its start and end), and with `profile` on, each pass's own (every
  // compute stage in a pass of its own, so it can be timed; a little slower than the frame as it's really drawn).
  let querySet, resolveBuf, readBuf, reading = false;
  const QUERIES = 128;
  const stats = { gpuMs: 0, segs: 0, ops: 0, faces: 0, passes: null };
  if (timed) {
    querySet = device.createQuerySet({ type: 'timestamp', count: QUERIES });
    resolveBuf = device.createBuffer({ size: QUERIES * 8, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC });
    readBuf = device.createBuffer({ size: QUERIES * 8, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
  }

  // (the lettering's atlas, drawn while the shaders compiled: main.js)
  type = await type;
  return {
    draw, stats, profile: false,
    // (false: all but those made in the later lane, which the film can do without: the lean plan's start)
    settled: (all = true) => Promise.all([...making].filter(j => all || !madeLater.has(j))),
    making: () => making.size,
    // the pipelines specialised for each of these mixes of features made now, not when the film first wants one: made
    // as it plays, the frames hung while they were (Chrome's compiling holds the GPU's queue up), up to a second each
    // (feat_masks.json); progress(done, of) as each set is ready
    // (lists: for each mix, the pipelines its frames bind, the city's and the drop's (feat_masks.json's `pipelines`); a
    // mix not in it, all the city's; 'all', the drop's too)
    async prepare(masks, progress = () => {}, lists = null) {
      let done = 0;
      const wait = async (f, made, m) => { while (!f() && !made.get(m)?.failed) await Promise.race([...making]); };
      await Promise.all(masks.map(async m => {
        const names = lists?.[m], every = names === 'all' || !names;
        await wait(() => pipesFor(m, every ? undefined : names.filter(k => SPECIAL[k])), special, m);
        const drop = names === 'all' ? Object.keys(DROPS) : names?.filter(k => DROPS[k]) ?? [];
        if (drop.length) await wait(() => dropPipesFor(m, drop), dropSpecial, m);
        progress(++done, masks.length, m);
      }));
    },
    // (the kernels a mix specialises, for the loading screen: their names and entry points)
    kernelsOf: names => Object.entries(names ? { ...SPECIAL, ...DROPS } : SPECIAL)
      .filter(([name]) => !names || names === 'all' || names.includes(name)).map(([name, [entry]]) => ({ name, entry })),
    begin() { nDark = nSegs = nSegs3 = nOps = nFaces = nText = nGlyphs = nPictures = 0; overPictures = overGlyphs = -1; display = { ...DISPLAY }; real = null; learnSpec = null; },
    // the moment whose frame the network has (learn.js)
    learnGrabbed: () => learn.state.grabbed,
    // (the frame it learns forgotten, so it's grabbed again as the film plays: after drawing ahead, main.js's prepare)
    forgetLearned: () => { learn.state.grabbed = null; },
    // whether the last frame drew numbers still on their way back from the GPU (the network's loss, the GPU's speed)
    behind: () => !!learnSpec && ((learnSpec.steps != null && learn.state.lossSteps < learn.state.done) || (learnSpec.bench && !learn.state.flops)),
    // the raster as it stands, for working out shots: 320 x 180 colour indices
    async readRaster() {
      const out = device.createBuffer({ size: RASTER.w * RASTER.h * 4, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
      const enc = device.createCommandEncoder();
      enc.copyTextureToBuffer({ texture: raster }, { buffer: out, bytesPerRow: RASTER.w * 4 }, [RASTER.w, RASTER.h]);
      device.queue.submit([enc.finish()]);
      await out.mapAsync(GPUMapMode.READ);
      const data = Array.from(new Uint32Array(out.getMappedRange()));
      out.unmap(); out.destroy();
      return data;
    },
    // (for checks: where pixel x, y's ray landed in the frame just drawn: its distance and level, its kind, face, sub and
    // cell, as the land texture has them, and how far that is from the camera (primT: the drawing's, -1 where walked))
    async readLand(x, y) {
      const out = device.createBuffer({ size: 512, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
      const enc = device.createCommandEncoder();
      enc.copyTextureToBuffer({ texture: T.land, origin: [x, y] }, { buffer: out, bytesPerRow: 256 }, [1, 1]);
      enc.copyTextureToBuffer({ texture: T.primT, origin: [x, y] }, { buffer: out, offset: 256, bytesPerRow: 256 }, [1, 1]);
      device.queue.submit([enc.finish()]);
      await out.mapAsync(GPUMapMode.READ);
      const u = new Uint32Array(out.getMappedRange().slice(0)), f = new Float32Array(u.buffer);
      out.unmap(); out.destroy();
      // (the level only in the city of cities, where the distance's lowest bits hold it; the cell counted from the camera's)
      const code = u[1] & 1023, levels = realF[231] > 1;
      return { t: f[0], level: levels && f[0] > 0 ? (u[0] & 7) - 4 : 0, kind: code & 15, face: (code >> 4) & 7, sub: code >> 7,
        cellFromCamera: [((u[1] >> 10) & 2047) - 1024, (u[1] >>> 21) - 1024], primT: f[64] };
    },
    clearPhosphor() { if (T) T.clear = true; pathJumped = true; },
    // The frame just drawn, kept in one of the album's layers with its mipmaps (the bridge's "fed it all our pictures",
    // hook 1's snapshots): the finished frame as final.wgsl tones it, without the lettering.
    keep(layer) {
      if (!T) return;
      const enc = device.createCommandEncoder();
      device.queue.writeBuffer(frameBuf, 96 * 4, new Float32Array([0, 0, ALBUM.w, ALBUM.h]));
      let p = enc.beginRenderPass({ colorAttachments: [{ view: albumLevels[layer][0], loadOp: 'clear', storeOp: 'store' }] });
      p.setPipeline(P.thumb); p.setBindGroup(0, T.bg.final); p.draw(3); p.end();
      for (let mip = 1; mip < ALBUM.levels; mip++) {
        p = enc.beginRenderPass({ colorAttachments: [{ view: albumLevels[layer][mip], loadOp: 'clear', storeOp: 'store' }] });
        p.setPipeline(P.albumDown); p.setBindGroup(0, albumDownBg[layer][mip - 1]); p.draw(3); p.end();
      }
      device.queue.submit([enc.finish()]);
      kept.add(layer);
    },
    kept: layer => kept.has(layer),
    // the text mode's code (verse 1 in the editor): one stream of it, its spaces run together
    codeScreen(text) { codeText = text.replace(/\s+/g, ' ').trim(); fillCode(); },
    // look: { decay, beamGain, rasterGain, bloom, exposure, grain, film, realGain, palette: Float32Array(64) }
    render(t, look, target) {
      // (the maps' size follows the map's: their bind groups made again with the canvas's textures' when it changes)
      if (real) {
        const n = [real.mapW, real.mapH].map(m => {
          const blocks = Math.round(2 * m / real.cell);
          return Math.round((blocks % 5 ? blocks * 5 : blocks) * real.cell / MAP_TEXEL);
        });
        if (n[0] !== maps.n[0] || n[1] !== maps.n[1]) { makeMaps(n); size = [0, 0]; this.mapsMade = (this.mapsMade ?? 0) + 1; }
      }
      resize(canvas.width, canvas.height);
      frameF.set([canvas.width, canvas.height, t, this.tapeSoft ?? 1, look.decay, look.beamGain, look.rasterGain, look.bloom,
        look.exposure, look.grain, this.grainSeed ?? Math.random() * 100, RASTER.w, RASTER.h, look.shockFlat ?? 1, look.film ?? 0,
        real ? look.realGain ?? 0 : 0]);
      frameF.set(look.palette, 16);
      frameF.set([...(look.panel || [0, 0, 0, 0]), look.panelDim || 0, ...(look.flare || [0, 0, 0])], 80);
      const ls = learnSpec;
      frameF.set([ls?.gain ?? 0, ls?.cover ?? 0, LEARN.w, LEARN.h], 88);
      // (the real picture traced smaller when it's only seen smaller: look.realScale, the ending's window and the tube; not
      // while path traced)
      const rs = real && !real.path?.on && look.realScale > 0 && look.realScale < 1 ? look.realScale : 1;
      frameF.set([...(look.squeeze || [1, 1, 960, 540]), 0, 0, 0, 0, look.squeezeGain ?? 1, rs, 0, 0], 92);
      // the picture in a window of the editor (the ending): its rect (frame units), and the editor's own colour round it
      frameF.set([...(look.window || [0, 0, 1920, 1080]), ...(look.editorBg || [0, 0, 0]), look.window ? 1 : 0], 104);
      // the build's "ex-or, mask it, flip the bit" (final.wgsl's bits)
      frameF.set([...(look.xorFx || [0, 0, 0, 1]), ...(look.maskA || [0, 0, 0, 0]), ...(look.maskB || [0, 0, 0, 0]),
        ...(look.flipFx || [0, 0, 0, 0]), ...(look.dof || [0, 0, 0, 0]), ...(look.vcr || [0, 0, 0, 0]), ...(look.vcr2 || [0, 0, 0, 0]),
        look.text ?? 0, look.textScroll ?? 0, 0, 0, ...(look.shock || [0, 0, 0, 0]), ...(look.view || [0, 0, 0, 0]), 0, 0, 0, 0, 0, 0, 0, 0,
        ...(look.shock2 || [0, 0, 0, 0])], 112);
      device.queue.writeBuffer(frameBuf, 0, frameF);
      displayF.set([0, display.mosaic, display.limitY, 0, ...display.wobble, 0, ...display.tear, 0, 0]);
      displayU[0] = nOps;
      device.queue.writeBuffer(displayBuf, 0, displayF);
      const vox = display.voxel;
      if (vox) {
        voxF.set([...vox.cam, vox.horizon, vox.scale, vox.rise, vox.far, vox.cell, vox.mapW, vox.mapH, vox.perLevel,
          display.limitY, vox.fov, 0, 0]);
        device.queue.writeBuffer(voxBuf, 0, voxF);
      }
      let orbsOn = false, modelLit = false, S = null, specialised = false, landOn = false, landFill = false, portalDrawn = false, portalOwn = false;
      let groundApart = false, glassApart = false;
      let dropBox = null, D = null;
      if (real) {
        // (a camera of the developer's own, for checks: opts.cam, cam=X,Y,Z,YAW,PITCH,FOV in the URL; the scene's light)
        const oc = this.camOverride;
        const r = oc ? { ...real, cam: oc.slice(0, 3), yaw: oc[3], pitch: oc[4], fov: oc[5] ?? real.fov, shift: 0 } : real;
        this.lastView = { cam: r.cam, yaw: r.yaw, pitch: r.pitch ?? 0, fov: r.fov, shift: r.shift ?? 0 };   // (for checks)
        // (the world's own clock: the song's time, unless the scene draws the world as it stood at another moment, as the
        // ending's rewind does: r.worldTime)
        const wt = r.worldTime ?? t;
        realF.set([...r.cam, 1, r.yaw, r.pitch ?? 0, r.fov, r.shift ?? 0,
          r.cell, r.mapW, r.mapH, r.perLevel, ...r.sun, r.sunPower ?? 20, r.exposure ?? 1, r.haze ?? 0.0012, r.lights ?? 0,
          r.clock ?? 0, r.rise ?? 1, r.scale ?? 1, r.street ?? 1, r.reflections ? 1 : 0, r.wet ?? 0, r.sunSize ?? 0.012, 0, r.moon ?? 0,
          r.tubeRows ?? RASTER.h, 0, 0, 0]);
        // verse 2's (real.wgsl): the Model, the waves that rebuild the city round it, the fog, the old pipeline's lamp
        const v = r.verse2;
        realF.set(v ? [...v.model, v.power, ...v.color, wt, ...v.ring, ...v.waves, ...v.fog, ...v.fill, v.checker, v.puddles ?? 1,
          (v.rainShutter ?? 1) - 1, v.windowsFrom ?? 0]
          : [0, 0, 0, 0, 0, 0, 0, wt, 0, 0, 1, 1, 1e6, 1e6, 1e6, 1e6, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0], 32);
        // (the build's raindrop, water: every line again, flagged, for real.wgsl's emit to draw where the drop bends it; and
        // verse 2's glass sphere, glass, its lines bent the same way but no pass of its own: whitted.lens)
        const water = r.verse2?.whitted;
        if (water && water.orbs?.[3] > 1 && water.glass?.[3] > 0 && !(water.orbs[0] >= 0.5) && nSegs3 && this.dropLines !== false) {
          const n = Math.min(nSegs3, MAX.segs3 - nSegs3);
          segs3.copyWithin(nSegs3 * 12, 0, n * 12);
          for (let k = 0; k < n; k++) segs3[(nSegs3 + k) * 12 + 11] += 4;
          nSegs3 += n;
        }
        // (beamCells false: the window's masts and lights left out, its rain kept)
        realF.set([...(r.beamWindow || [0, 0]), r.beamWindow && r.beamCells !== false ? 1 : 0, nSegs3], 60);
        const l2 = v?.line2;
        realF.set(l2 ? [l2.depth, l2.rain, l2.wetAt, l2.glassAt, ...l2.wetFrom, ...l2.glassFrom] : [0, 0, 1e6, 1e6, 0, 0, 0, 0], 64);
        const l3 = v?.line3;
        realF.set(l3 ? [l3.lightsAt, ...l3.from, 1] : [1e6, 0, 0, 0], 72);
        realF.set(v?.murk || [0, 0, 0, 0], 76);
        const wh = v?.whitted;
        orbsOn = !!wh && (wh.glass[3] > 0 || wh.mirror[3] > 0);
        modelLit = !!v && v.power > 0;
        realF.set(wh ? [...wh.glass, ...wh.mirror, ...wh.plaza, ...wh.rays, ...wh.orbs]
          : [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1e6, 0, 0, 0, 0, 100, 0, 0], 80);
        realF.set(v?.glitch || [0, 0, 0, 0], 100);
        realF.set(r.moonDisc || [0, 0, 0, 0], 104);
        const pt = r.path?.on ? r.path : null;
        if (pt) {
          if (pt.epoch !== pathAsked || pathJumped) { pathEpoch++; pathFrames = 0; pathAsked = pt.epoch; pathJumped = false; }
          pathFrames++;
        }
        // (paused, nothing moves: the sum keeps every path, and clears as far as it can)
        realF.set(pt ? [1, pt.bounces, pathEpoch, frameNo, look.paused ? 1e6 : Math.max(1, (pt.keep ?? 32) / (pt.every ?? 1)), pt.photons ?? 0, pt.debug ?? 0,
          pt.every ?? 1] : [0, 0, 0, frameNo, 1, 0, 0, 0], 108);
        // the Cornell box: { x0, x1, z0, z1, height, lamp (its size), bright (its radiance), rise, on (the lamp), open, drain
        // (the floor's white gone back to the checkerboard) }
        const bx = pt?.box;
        realF.set(bx ? [bx.x0, bx.height, bx.z0, bx.lamp, bx.x1, bx.bright, bx.z1, 1, bx.rise, bx.on, bx.open, bx.drain ?? 0]
          : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 116);
        // and the words hung in it, solid: { segs (x0, y0, x1, y1 each, up to 64: along the box from z0, up from the
        // foot), ends (each word's), cut (between the words, and the line's ends), height, radius (the rods'), x (where they
        // hang), foot, shown (how many words) }
        const wd = bx?.words;
        realF.set(wd?.shown ? [wd.shown, wd.radius, wd.x, wd.foot, ...wd.ends, wd.height, ...wd.cut] : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 260);
        if (wd?.shown) realF.set(wd.segs.subarray(0, 256), 272);
        // (as neon: { neon: [r, g, b] the lit tubes' light, glow (how much more of it the walls get), lit: [each word's,
        // 0..1], reach (of their glow on the box) })
        realF.set(wd?.shown && wd.neon ? [...wd.neon, wd.glow ?? 1, ...wd.lit, wd.reach ?? 5] : [0, 0, 0, 0, 0, 0, 0, 0], 528);
        // hook 1's word in the clouds: { strength, width, spread, at: [x, y, z], clock, segs (az0, el0, az1, el1 each, up to 24) }
        const sw = r.skyWord;
        realF.set(sw ? [sw.strength, sw.width, sw.segs.length / 4, sw.spread, ...sw.at, sw.clock] : [0, 0, 0, 0, 0, 0, 0, 0], 536);
        if (sw) realF.set(sw.segs.subarray(0, 96), 544);
        // verse 3's die: { front (how far it has spread), at: [x, z], unshadowed (the light's shadows skipped), cpu, gpu (lit
        // up to this column), tpu (the wave's cells; negative: none) }
        const die = r.die;
        realF.set(die ? [die.front, ...die.at, die.unshadowed ? 1 : 0, die.cpu ?? 0, die.gpu ?? -10, die.tpu ?? -1, wt]
          : [0, 0, 0, 0, 0, 0, -1, wt], 128);
        // the hand-back: the last path traced frame's share of this one
        const hand = r.handBack ?? 0;
        if (hand <= 0 || pathJumped) held = false;
        holdNow = hand > 0 && !held && wasTraced && !pathJumped;
        if (holdNow) held = true;
        // and hook 2's flagstones: how far they've spread, from where
        realF.set([held ? hand : 0, r.paving?.reach ?? 0, ...(r.paving?.from ?? [0, 0])], 136);
        realF.set(r.moonSun || [0, 1, 0, 0], 140);
        realF.set(r.spire ? [r.spire.cell[0], r.spire.top, r.spire.cell[1], r.spire.apart] : [0, 0, 0, 0], 144);
        // (and the city pass's parts switched off, for timing: facade.wgsl's off())
        realF.set([r.rush ?? 0, 0, (this.cityOff ?? 0) | (r.cityOff ?? 0), 0], 148);
        // (the camera's rays' first hits drawn, not walked (land.wgsl), but for the per-block cache off, or the camera high
        // above the roofs, where most of what it sees lies beyond the window of blocks the drawing lists; just above them,
        // the pixels the drawing leaves empty are walked (landFill); opts.landRaster false, the walk always, for timing)
        const ceilingY = 7 * Math.fround(r.perLevel) * (r.rise ?? 1) + 2.31 + (r.dance ? r.dance.most : 0);
        // (in the city of cities, its levels drawn too, each the district's boxes where the camera sees them (land.wgsl's
        // landPortalVs); from the first level the camera has fallen through, they're all it sees but the frame's corners,
        // walked (landFill), and the outermost city's own lists are left out)
        const levels = r.portal?.scale > 1;
        landOn = this.landRaster !== false && !((this.cityOff ?? 0) & 262144) && r.cam[1] < ceilingY + 300;
        portalDrawn = landOn && levels;
        portalOwn = portalDrawn && (r.portal.fallen ?? 0) >= 1;
        const above = r.cam[1] > ceilingY - 1;
        landFill = landOn && above && !portalOwn;
        // (and from above the roofs the window of blocks worked out once a frame (shadow.wgsl's) set half its width ahead of
        // the camera, the way it looks: the walk's rays near the horizon reach far past it, and off the window each block
        // is worked out where it's met. Round the camera, its 160 blocks each way hold all that the camera's rays reach below
        // the roofs.)
        const ahead = above ? 80 * Math.cos(r.pitch ?? 0) : 0;
        realF.set([Math.round(Math.sin(r.yaw) * ahead), Math.round(-Math.cos(r.yaw) * ahead)], 29);
        realF.set([...maps.n, landOn ? 1 : 0, landFill ? 1 : 0], 152);
        // (eased only from the frame before, the same way across the map, the sun moved on less than a quarter of a degree:
        // not across a cut, a seek or a frame of another moment drawn between; opts.shadowEase false, never)
        let ease = 1;
        if (real.sun[1] > 0) {
          const sn = real.sun, xMajor = Math.abs(sn[0]) >= Math.abs(sn[2]), sign = Math.sign(xMajor ? sn[0] : sn[2]);
          const ls = lastSweep;
          if (ls && ls.frame === frameNo - 1 && !maps.made && ls.xMajor === xMajor && ls.sign === sign && this.shadowEase !== false
            && sn[0] * ls.sun[0] + sn[1] * ls.sun[1] + sn[2] * ls.sun[2] > Math.cos(0.004) * Math.hypot(...sn) * Math.hypot(...ls.sun)) ease = SHADOW_EASE;
          lastSweep = { frame: frameNo, sun: [...sn], xMajor, sign };
          sweepK = 1 - sweepK;
          maps.made = false;
        }
        realF.set([ease, 0, 0, 0], 256);
        // the drop's dance: { amount, speed, reach, dt (the envelope's spacing), at: [x, z], most (units), env (64 samples,
        // the newest first) }
        const dn = r.dance;
        realF.set(dn ? [dn.amount, dn.speed, dn.reach, dn.dt, ...dn.at, 0, dn.most] : [0, 1, 1, 1, 0, 0, 0, 0], 156);
        if (dn) realF.set(dn.env, 164);
        // the drop's city of cities: { at: [x, y, z] (the fixed point), scale (0: the tower alone, its levels not open yet),
        // cell: [x, z] (the tower's block), half (its lot's half width), top (the box over its roof), fallen (the levels the
        // camera has fallen through), roof (the tower's) }; the camera's rays walked through its levels (real.wgsl's
        // tracePortal), not drawn
        const po = r.portal;
        realF.set(po ? [...po.at, po.scale, ...po.cell, po.half, po.top, po.fallen ?? 0, po.roof, portalDrawn ? 1 : 0, 0] : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 228);
        realF.set([...(r.rainShift || [0, 0, 0]), 0], 240);
        // (hook 1's launch: the horizon lit behind the skyline, real.wgsl's horizonGlow)
        realF.set([r.horizonGlow?.az ?? 0, r.horizonGlow?.strength ?? 0, 0, 0], 244);
        wasTraced = !!pt;
        Object.assign(stats, { pathFrames: pt ? pathFrames : 0, paths: pt ? (canvas.width >> 1) * (canvas.height >> 1) / (pt.every ?? 1) : 0,
          photons: pt ? 3 * (pt.photons ?? 0) : 0 });
        // (opts.featOr: features added to every frame's mix, for timing what merging mixes costs; 221180 all the film's)
        this.lastMask = featMask() | (this.featOr ?? 0);
        // the water drop by the lens traced on its own (real.wgsl's DROP), once its pipelines are made (opts.dropPass false:
        // not, for comparing): a box round it, for its pass and for compose to lay it over the city
        dropBox = this.dropPass !== false && !pt && water && !water.lens && water.orbs?.[3] > 1 && water.glass?.[3] > 0 && !(water.orbs[0] >= 0.5)
          ? dropBoxOf(r, water.glass) : null;
        D = dropBox && dropPipesFor(this.lastMask);
        const dropWanted = !!dropBox;
        if (!D) dropBox = null;
        const db = dropBox ? [dropBox.x0, dropBox.y0, dropBox.k, 1, dropBox.w, dropBox.h, 0, 0] : [0, 0, 0, 0, 0, 0, 0, 0];
        realF.set(db, 248);
        frameF.set(db, 152);
        device.queue.writeBuffer(frameBuf, 152 * 4, frameF, 152, 8);
        device.queue.writeBuffer(realBuf, 0, realF);
        // (the specialised pipelines this frame binds, as the passes below choose them)
        const needFor = (ground, glass) => [landOn ? (landFill || portalOwn ? 'realLandFill' : null) : 'realPrimary',
          ...(pt ? [] : ['realMirror', Math.fround(r.sun[1]) > Math.fround(-0.08) ? 'realLight' : null, modelLit ? 'realModelLight' : null]),
          ...(orbsOn && !pt && this.split !== false && this.split !== 'orbs' ? ['realShadeOrbs', 'realLeafWalls', 'realLeafRest'] : []),
          ...(this.split === false || this.split === 'orbs' ? [] : ground ? ['realShadeTop', 'realTileGround'] : ['realShadeRest']),
          ...(this.split === false || this.split === 'orbs' ? [] : glass ? ['realShadeWallsRest', 'realShadeGlass'] : ['realShadeWalls']),
        ].filter(Boolean);
        groundApart = this.groundApart !== false;
        glassApart = realF[44] < 1e5 && this.glassApart !== false;
        let need = needFor(groundApart, glassApart);
        let ready = this.special !== false && pipesFor(this.lastMask, need, !!this.splitLater);
        // (the lean plan's start, gfx.splitLater: the ground's and the glass's own kernels made in the later lane, the whole
        // ones doing their work until they're made: the same picture, bit for bit but for single levels at a few dozen
        // pixels, and up to 1 to 2 ms slower at 4K)
        if (!ready && this.splitLater && this.special !== false && (groundApart || glassApart)) {
          const whole = needFor(false, false);
          if ((ready = pipesFor(this.lastMask, whole))) { need = whole; groundApart = glassApart = false; }
        }
        S = ready || allFeatures();
        specialised = !!ready;
        // (for feat_masks.json's `pipelines`: which of a mix's specialised pipelines the frame binds, so only those need
        // making before the film plays)
        if (this.pipesSeen) {
          const seen = this.pipesSeen, watch = o => new Proxy(o, { get: (p, k) => (seen.add(String(k)), p[k]) });
          for (const k of need) seen.add('need:' + k);
          if (ready) S = watch(S); else seen.add('(not ready)');
          if (D) D = watch(D); else if (dropWanted) seen.add('(drop not ready)');
        }
      }
      if (nSegs) device.queue.writeBuffer(segBuf, 0, segs, 0, nSegs * 8);
      if (nSegs3) device.queue.writeBuffer(seg3Buf, 0, segs3, 0, nSegs3 * 12);
      const nWorld = real ? nSegs3 + (real.beamWindow ? WORLD_BEAM : 0) : 0;
      if (nOps) device.queue.writeBuffer(opsBuf, 0, opsBytes, 0, nOps * OP_BYTES);
      if (nFaces) device.queue.writeBuffer(facesBuf, 0, facesBytes, 0, nFaces * 32);
      if (nText) device.queue.writeBuffer(textBuf, 0, text, 0, nText * 4);
      if (nGlyphs) device.queue.writeBuffer(glyphBuf, 0, glyphs, 0, nGlyphs * 12);
      if (nPictures) device.queue.writeBuffer(pictureBuf, 0, pictures, 0, nPictures * 24);
      Object.assign(stats, { segs: nSegs, ops: nOps, faces: nFaces, w: canvas.width, h: canvas.height });
      frameNo++;

      const enc = device.createCommandEncoder();
      const traced = real?.path?.on;
      // (paused, the photons through the glass are kept as they last landed, not shot again)
      const shoot = traced && real.path.photons && !look.paused;
      if (shoot) enc.clearBuffer(causticBuf);
      // (the frame before, path traced, held for the hand-back)
      if (holdNow) enc.copyTextureToTexture({ texture: T.real }, { texture: T.held }, [canvas.width, canvas.height]);
      const prof = timed && this.profile, marks = [];
      // a pass's timestamps: in profiling, its own pair; otherwise the frame's start (the first pass) and end (the last)
      const stampFor = (name, first, last) => {
        if (prof) { const k = marks.length; marks.push(name); return { querySet, beginningOfPassWriteIndex: 2 * k, endOfPassWriteIndex: 2 * k + 1 }; }
        if (!timed || (!first && !last)) return null;
        return { querySet, ...(first ? { beginningOfPassWriteIndex: 0 } : {}), ...(last ? { endOfPassWriteIndex: 1 } : {}) };
      };
      const pass = (view, load, clear = [0, 0, 0, 1], name = 'render', last = false) => {
        const ts = stampFor(name, false, last);
        return enc.beginRenderPass({ colorAttachments: [{ view, loadOp: load, storeOp: 'store', clearValue: clear }],
          ...(ts ? { timestampWrites: ts } : {}) });
      };
      // the compute work in stages: one pass for them all, or (profiling) a pass each
      let cp = enc.beginComputePass(prof ? { timestampWrites: stampFor('raster') } : (timed ? { timestampWrites: stampFor('', true) } : {}));
      const stage = name => { if (prof) { cp.end(); cp = enc.beginComputePass({ timestampWrites: stampFor(name) }); } };

      // the raster: every blit, every pixel
      cp.setPipeline(P.blit);
      cp.setBindGroup(0, T.bg.blit);
      cp.dispatchWorkgroups(Math.ceil(RASTER.w / 8), Math.ceil(RASTER.h / 8));
      if (vox) {
        cp.setPipeline(P.voxel);
        cp.setBindGroup(0, T.bg.voxel);
        cp.dispatchWorkgroups(Math.ceil(RASTER.w / 8), Math.ceil(RASTER.h / 8));
      }
      // (a frame with no city: work for nothing, so the GPU's clock is up when the city comes in: warm.wgsl)
      if (!real && this.keepWarm !== false) {
        device.queue.writeBuffer(warmBuf, 0, new Uint32Array([this.warmIters ?? 60000, 0, 0, 0]));
        cp.setPipeline(P.warm); cp.setBindGroup(0, warmBg); cp.dispatchWorkgroups(WARM_GROUPS);
      }
      // the real world: the sky, then the city under it, then (for the tube) the city digitised onto the raster
      if (real) {
        stage('sky, plan');
        cp.setBindGroup(0, T.bg.sky);
        cp.setPipeline(P.skyTable); cp.dispatchWorkgroups(SKY[0] / 8, SKY[1] / 8);
        cp.setPipeline(P.skyLight); cp.dispatchWorkgroups(1);
        cp.setPipeline(P.city); cp.setBindGroup(0, T.bg.city); cp.dispatchWorkgroups(PLAN[0] / 8, PLAN[1] / 8);
        // (each block's massing, and the trees and cars round the camera, once a frame)
        stage('blocks, things');
        cp.setPipeline(P.realMassing); cp.setBindGroup(0, T.bg.realMassing); cp.dispatchWorkgroups(PLAN[0] / 8, PLAN[1] / 8);
        cp.setPipeline(P.realThingsReset); cp.setBindGroup(0, T.bg.realThings); cp.dispatchWorkgroups(1);
        cp.setPipeline(P.realThings); cp.dispatchWorkgroups(THINGS_WIN / 8, THINGS_WIN / 8);
        // (the blocks' tallest, for the walk through the map to skip by)
        stage('tallest');
        cp.setBindGroup(0, T.bg.realCells);
        cp.setPipeline(P.realLandReset); cp.dispatchWorkgroups(1);
        cp.setPipeline(P.realCells); cp.dispatchWorkgroups(TALL_WIN / 8, TALL_WIN / 8);
        cp.setPipeline(P.realTall); cp.setBindGroup(0, T.bg.realTall); cp.dispatchWorkgroups(TALL_WIN / 8, TALL_WIN / 8);
        cp.setPipeline(P.realTallGroup); cp.setBindGroup(0, T.bg.realTallGroup); cp.dispatchWorkgroups(TALL_WIN / 5 / 8, TALL_WIN / 5 / 8);
        // (the city's heights, for the sky's openness by day and the sun's shadow; and the shadow, while the sun is up)
        const sunY = real.sun[1];
        if (sunY > -0.08) {
          stage('heights');
          const [nx, nz] = maps.n;
          cp.setPipeline(P.realHeights); cp.setBindGroup(0, T.bg.realHeights); cp.dispatchWorkgroups(Math.ceil(nx / 8), Math.ceil(nz / 8));
          if (sunY > 0) {
            stage('sweep');
            // (each stretch of a line a thread: first each stretch's own, those its warm-ups reach before the line's start too,
            // then each walked from what's before it)
            const stretches = back => Math.max(nz * (Math.ceil(nx / SWEEP_SEG) + back), nx * (Math.ceil(nz / SWEEP_SEG) + back));
            cp.setBindGroup(0, T.bg.realSweep[sweepK]);
            cp.setPipeline(P.realSweepLocal); cp.dispatchWorkgroups(Math.ceil(stretches(SWEEP_BACK) / 64));
            cp.setPipeline(P.realSweep); cp.dispatchWorkgroups(Math.ceil(stretches(0) / 64));
          }
        }
        if (shoot) {
          stage('photons');
          cp.setPipeline(P.realPhotons); cp.setBindGroup(0, T.bg.realPhotons); cp.dispatchWorkgroups(Math.ceil(3 * real.path.photons / 64));
        }
        const rw = Math.floor(canvas.width * rs), rh = Math.floor(canvas.height * rs);
        const groups = [Math.ceil(rw / 8), Math.ceil(rh / 8)];
        if (landOn) {
          // the city's boxes, its water tanks, the Cornell box's panels, the spire, the spheres and the ground, drawn (the
          // nearest kept, its depth reversed), where each pixel's ray lands into the land texture and primT
          cp.end();
          const ts = prof ? stampFor('primary rays') : null;
          const rp = enc.beginRenderPass({ colorAttachments: [
            { view: T.land.createView(), loadOp: 'clear', storeOp: 'store', clearValue: [3212836864, 0, 0, 0] },
            { view: T.primT.createView(), loadOp: 'clear', storeOp: 'store', clearValue: [-1, 0, 0, 0] }],
            depthStencilAttachment: { view: T.thingDepth.createView(), depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'discard' },
            ...(ts ? { timestampWrites: ts } : {}) });
          rp.setViewport(0, 0, rw, rh, 0, 1);
          rp.setBindGroup(0, T.bg.realLand);
          if (!portalOwn) {
            rp.setPipeline(P.landBoxes); rp.drawIndirect(landBuf, 0);
            rp.setPipeline(P.landTanks); rp.drawIndirect(landBuf, 16);
          }
          if (landFill) { rp.setPipeline(P.landBoxesFar); rp.drawIndirect(landBuf, 32); rp.setPipeline(P.landTanksFar); rp.drawIndirect(landBuf, 48); }
          if (portalDrawn) {
            rp.setPipeline(P.landPortalBoxes); rp.drawIndirect(landBuf, 64);
            rp.setPipeline(P.landPortalTanks); rp.drawIndirect(landBuf, 80);
            rp.setPipeline(P.landPortalGround); rp.draw(6, 7);
          }
          rp.setPipeline(P.landQuads); rp.draw(6, 4);
          if (real.path?.on && real.path.box?.words?.shown) { rp.setPipeline(P.landLetters); rp.draw(36, 64); }
          rp.setPipeline(P.landSpire); rp.draw(36);
          rp.setPipeline(P.landOrbs); rp.draw(36, 2);
          if (!portalOwn) { rp.setPipeline(P.landGround); rp.draw(6); }
          rp.end();
          cp = enc.beginComputePass(prof ? { timestampWrites: stampFor('land fill') } : {});
          if (landFill || portalOwn) { cp.setPipeline(S.realLandFill); cp.setBindGroup(0, T.bg.realLandFill); cp.dispatchWorkgroups(...groups); }
        } else {
          stage('primary rays');
          cp.setPipeline(S.realPrimary); cp.setBindGroup(0, T.bg.realPrimary); cp.dispatchWorkgroups(...groups);
        }
        // (the street's things, drawn: those in view, as the things pass listed them)
        {
          cp.end();
          const ts = prof ? stampFor('things') : null;
          const rp = enc.beginRenderPass({ colorAttachments: [{ view: T.land.createView(), loadOp: 'load', storeOp: 'store' }],
            depthStencilAttachment: { view: T.thingDepth.createView(), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' },
            ...(ts ? { timestampWrites: ts } : {}) });
          rp.setViewport(0, 0, rw, rh, 0, 1);
          rp.setPipeline(P.realThingsDrawn); rp.setBindGroup(0, T.bg.realThingsDrawn);
          rp.drawIndirect(thingDrawBuf, 0);
          rp.end();
          cp = enc.beginComputePass({});
        }
        if (traced) {
          // the paths, a sample for each two by two pixels (the reflections are theirs)
          const half = [Math.ceil((rw >> 1) / 8), Math.ceil((rh >> 1) / 8)];
          stage('matte paths');
          cp.setPipeline(P.realMatte); cp.setBindGroup(0, T.bg.realPath); cp.dispatchWorkgroups(...half);
          stage('gloss rays');
          cp.setPipeline(P.realRays); cp.setBindGroup(0, T.bg.realPath); cp.dispatchWorkgroups(...half);
          stage('gloss paths');
          cp.setPipeline(P.realGloss); cp.setBindGroup(0, T.bg.realPath); cp.dispatchWorkgroups(...half);
          stage('rough paths');
          cp.setPipeline(P.realRough); cp.setBindGroup(0, T.bg.realPath); cp.dispatchWorkgroups(...half);
        } else {
          stage('reflections');
          cp.setPipeline(S.realMirror); cp.setBindGroup(0, T.bg.realMirror);       // (at half resolution)
          cp.dispatchWorkgroups(Math.ceil(rw / 16), Math.ceil(rh / 16));
        }
        if (!traced) {
          // (with the sun down, the light pass's answer is the same everywhere and the shading has it without the pass:
          // real.wgsl's shade; the test as the shader makes it, in single floats)
          if (Math.fround(real.sun[1]) > Math.fround(-0.08)) {
            stage('light');
            cp.setPipeline(S.realLight); cp.setBindGroup(0, T.bg.realLight[sweepK]); cp.dispatchWorkgroups(...groups);
          }
          if (modelLit) {
            stage('model light');
            cp.setPipeline(S.realModelLight); cp.setBindGroup(0, T.bg.realModelLight); cp.dispatchWorkgroups(...groups);
          }
        }
        // (opts.split, for timing: false, one pipeline for every pixel; 'orbs', the spheres' apart; otherwise the walls'
        // apart too, and the spheres' pass first: what each sphere pixel's last ray met is shaded by the walls' pipeline or
        // the rest's, real.wgsl's orbs)
        if (this.split === false) {
          stage('shading');
          cp.setPipeline(allFeatures().realShade); cp.setBindGroup(0, T.bg.realShade); cp.dispatchWorkgroups(...groups);
        } else if (this.split === 'orbs') {
          stage('shading');
          cp.setPipeline(allFeatures().realShadeCity); cp.setBindGroup(0, T.bg.realShade); cp.dispatchWorkgroups(...groups);
          if (orbsOn && !traced) {
            stage('spheres');
            cp.setPipeline(allFeatures().realShadeOrbsAll); cp.setBindGroup(0, T.bg.realShade); cp.dispatchWorkgroups(...groups);
          }
        } else {
          if (orbsOn && !traced) {
            stage('spheres');
            cp.setBindGroup(0, T.bg.realShadeOrbs);
            cp.setPipeline(P.realLeafReset); cp.dispatchWorkgroups(1);
            cp.setPipeline(S.realShadeOrbs); cp.dispatchWorkgroups(...groups);
            cp.setPipeline(P.realLeafArgs); cp.dispatchWorkgroups(1);
            stage('sphere leaves');
            cp.setBindGroup(0, T.bg.realLeaves);
            cp.setPipeline(S.realLeafWalls); cp.dispatchWorkgroupsIndirect(T.leafList, 0);
            cp.setPipeline(S.realLeafRest); cp.dispatchWorkgroupsIndirect(T.leafList, 16);
          }
          stage('shading');
          // (once this moment's pipelines are made, the rest in two: all but the ground over the whole frame, listing the
          // tiles the ground is in, then the ground's over them (real.wgsl's PIXELS 8 and 7); until then, the rest whole)
          cp.setBindGroup(0, T.bg.realShade);
          if (specialised && groundApart) {
            cp.setPipeline(P.realTileReset); cp.dispatchWorkgroups(1);
            cp.setPipeline(S.realShadeTop); cp.dispatchWorkgroups(...groups);
            cp.setPipeline(P.realTileArgs); cp.dispatchWorkgroups(1);
            stage('ground');
            cp.setBindGroup(0, T.bg.realShadeTiles); cp.setPipeline(S.realTileGround); cp.dispatchWorkgroupsIndirect(T.groundTiles, 0);
          } else {
            cp.setPipeline(S.realShadeRest); cp.dispatchWorkgroups(...groups);
          }
          stage('walls');
          cp.setBindGroup(0, T.bg.realShade);
          // (while verse 2's world is on screen (real.wgsl's F_V2), the walls in two: those its "alpha" turned all to glass,
          // in a kernel of a curtain wall's code alone, and the rest: PIXELS 10 and 9)
          if (specialised && glassApart) {
            cp.setPipeline(S.realShadeWallsRest); cp.dispatchWorkgroups(...groups);
            stage('glass');
            cp.setBindGroup(0, T.bg.realShade); cp.setPipeline(S.realShadeGlass); cp.dispatchWorkgroups(...groups);
          } else {
            cp.setPipeline(S.realShadeWalls); cp.dispatchWorkgroups(...groups);
          }
        }
        // the water drop on its own: its rays, then the leaves of those that left it for the city, into its own texture
        if (dropBox) {
          stage('drop');
          cp.setBindGroup(0, T.bg.dropOrbs);
          cp.setPipeline(P.realLeafReset); cp.dispatchWorkgroups(1);
          cp.setPipeline(D.dropOrbs); cp.dispatchWorkgroups(Math.ceil(dropBox.w / 8), Math.ceil(dropBox.h / 8));
          cp.setPipeline(P.realLeafArgs); cp.dispatchWorkgroups(1);
          stage('drop leaves');
          cp.setBindGroup(0, T.bg.dropLeaves);
          cp.setPipeline(D.dropLeafWalls); cp.dispatchWorkgroupsIndirect(T.leafList, 0);
          cp.setPipeline(D.dropLeafRest); cp.dispatchWorkgroupsIndirect(T.leafList, 16);
        }
        stage('world beam');
        if (nWorld) { cp.setPipeline(P.realBeam); cp.setBindGroup(0, T.bg.realBeam); cp.dispatchWorkgroups(Math.ceil(nWorld / 64)); }
        if (real.digitize) {
          cp.setPipeline(P.digitize); cp.setBindGroup(0, T.bg.digitize);
          cp.dispatchWorkgroups(Math.ceil(RASTER.w / 8), Math.ceil(RASTER.h / 8));
        }
      }
      // verse 3's network: its steps, then its picture
      // (outside profiling, its steps, its picture and the measuring of the GPU's speed each in a pass of its own, timed,
      // for the panels)
      stats.learnSteps = 0;
      let learnTimed = 0, benched = false;
      const learning = ls && (ls.steps != null || ls.insets || ls.bench);
      if (learning) {
        const own = timed && !prof;
        const ownPass = (a, b) => { cp.end(); cp = enc.beginComputePass({ timestampWrites: { querySet, beginningOfPassWriteIndex: a, endOfPassWriteIndex: b } }); };
        const lp = { get cp() { return cp; }, stage };
        if (ls.steps != null) {
          if (own) ownPass(2, 3);
          stats.learnSteps = learn.steps(lp, ls);
          learnTimed = own ? stats.learnSteps : 0;
        }
        if (ls.insets || ls.gain) {
          if (own) ownPass(4, 5);
          learn.show(lp, ls.insets || [], ls.base ?? 0);
        }
        if (ls.bench) {
          if (own) ownPass(6, 7); else stage('flops');
          learn.bench(lp);
          benched = own;
        }
        learn.send();
      }
      cp.end();

      // the dark specks into the traced picture (worldBeam has projected them with the rest). With them, the city's own
      // lights, its masts' and towers' warning lights, into the traced picture first, so the specks darken them too: the
      // towers' red lights shone through the starlings
      // (in one pass: each pass over the 4K picture loads and stores it, 0.2 ms)
      const cityLights = !!(real && nDark && nSegs3 && nWorld > nSegs3);
      if (real && nDark && nSegs3) {
        const ps = pass(T.real.createView(), 'load', [0, 0, 0, 1], 'specks');
        ps.setBindGroup(0, T.bg.beam); ps.setVertexBuffer(0, worldSegBuf);
        if (cityLights) { ps.setPipeline(P.beamReal); ps.draw(4, nWorld - nSegs3, 0, nSegs3); }
        ps.setPipeline(P.specks); ps.draw(4, nSegs3); ps.end();
      }
      // the beam now (the city's own lights in it already, if the specks are: above), then onto the phosphor
      let p = pass(T.beamNow.createView(), 'clear', [0, 0, 0, 0], 'beam');
      if (nSegs) {
        p.setPipeline(P.beam); p.setBindGroup(0, T.bg.beam); p.setVertexBuffer(0, segBuf); p.draw(4, nSegs);
      }
      if (nWorld) {
        p.setPipeline(P.beam); p.setBindGroup(0, T.bg.beam); p.setVertexBuffer(0, worldSegBuf); p.draw(4, cityLights ? nSegs3 : nWorld);
      }
      p.end();

      // light, and the phosphor (last frame's, faded, under this frame's beam; cleared after a jump), then bloom
      const prev = T.ph ?? 0;
      T.ph = 1 - prev;
      if (T.clear) { p = pass([T.phosphorA, T.phosphorB][prev].createView(), 'clear', [0, 0, 0, 0], 'compose'); p.end(); T.clear = false; }
      const ts = stampFor('compose');
      p = enc.beginRenderPass({ colorAttachments: [
        { view: T.scene.createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] },
        { view: [T.phosphorA, T.phosphorB][1 - prev].createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }],
        ...(ts ? { timestampWrites: ts } : {}) });
      p.setPipeline(P.compose);
      p.setBindGroup(0, (real?.digitize ? T.bg.composeDigits : vox ? T.bg.composeRisen : T.bg.compose)[prev]); p.draw(3); p.end();
      for (let i = 0; i < T.levels; i++) {
        p = pass(T.bloomViews[i], 'clear', [0, 0, 0, 1], 'bloom'); p.setPipeline(P.down); p.setBindGroup(0, T.bg.down[i]); p.draw(3); p.end();
      }
      for (let i = T.levels - 2; i >= 0; i--) {
        p = pass(T.bloomViews[i], 'load', [0, 0, 0, 1], 'bloom'); p.setPipeline(P.up); p.setBindGroup(0, T.bg.up[i]); p.draw(3); p.end();
      }
      p = pass(target, 'clear', [0, 0, 0, 1], 'final', true);
      p.setPipeline(P.final); p.setBindGroup(0, T.bg.final); p.draw(3);
      // (the first layer's pictures and lettering, then the second's: draw.over())
      const pu = overPictures < 0 ? nPictures : overPictures, gu = overGlyphs < 0 ? nGlyphs : overGlyphs;
      for (const [p0, p1, g0, g1] of [[0, pu, 0, gu], [pu, nPictures, gu, nGlyphs]]) {
        if (p1 > p0) { p.setPipeline(P.picture); p.setBindGroup(0, albumBg); p.setVertexBuffer(0, pictureBuf); p.draw(6 * 64, p1 - p0, 0, p0); }
        if (g1 > g0) { p.setPipeline(P.type); p.setBindGroup(0, T.bg.type); p.setVertexBuffer(0, glyphBuf); p.draw(4, g1 - g0, 0, g0); }
      }
      p.end();
      // the finished frame, for the network to learn
      if (ls?.grabNow) {
        p = enc.beginRenderPass({ colorAttachments: [{ view: learn.target.createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }] });
        p.setPipeline(P.grab); p.setBindGroup(0, T.bg.final); p.draw(3); p.end();
        learn.state.grabbed = ls.grab;
      }
      const mapLoss = ls?.steps != null ? learn.readLoss(enc) : null;

      const readNow = timed && !reading, n = prof ? marks.length * 2 : learning ? 8 : 2;
      if (timed) enc.resolveQuerySet(querySet, 0, n, resolveBuf, 0);
      if (readNow) enc.copyBufferToBuffer(resolveBuf, 0, readBuf, 0, n * 8);
      device.queue.submit([enc.finish()]);
      mapLoss?.();
      if (readNow) {
        reading = true;
        readBuf.mapAsync(GPUMapMode.READ).then(() => {
          const ts = new BigUint64Array(readBuf.getMappedRange());
          if (prof) {
            // each pass's ms, the same name's passes added up (the bloom's levels)
            const passes = {};
            marks.forEach((m, k) => { passes[m] = (passes[m] || 0) + Number(ts[2 * k + 1] - ts[2 * k]) / 1e6; });
            stats.passes = passes;
            stats.gpuMs = Number(ts[n - 1] - ts[0]) / 1e6;
          } else {
            stats.gpuMs = Number(ts[1] - ts[0]) / 1e6;
            stats.passes = null;
            // the network's step, as timed (its steps' pass over how many it took)
            if (learnTimed) {
              const ms = Number(ts[3] - ts[2]) / 1e6 / learnTimed, st = learn.state;
              st.msPerStep = st.msPerStep ? st.msPerStep * 0.8 + ms * 0.2 : ms;
            }
            if (benched) {
              const f = BENCH_FLOPS / (Number(ts[7] - ts[6]) / 1e9), st = learn.state;
              st.flops = st.flops ? st.flops * 0.7 + f * 0.3 : f;
            }
          }
          readBuf.unmap();
          reading = false;
        });
      }
    },
  };
}
