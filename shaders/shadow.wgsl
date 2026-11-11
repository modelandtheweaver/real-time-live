// The sun's shadows and the sky's openness from maps worked out once a frame (for speed). Every
// pixel walked the map's cells towards the sun, up to 96 of them, and looked at twelve blocks round it for the sky; in
// the city pass that was 4 to 14 ms of a 4K frame. Now:
// - the heights: the city as a height map, a texel every half unit over one repeat of the city (the copy nearest the
//   camera, so the plaza, verse 3's die and the waves are in it where they are), every building's boxes in it. (The
//   plan repeats every two copies of the map, but every fifth road is an avenue, so the city as a whole repeats only
//   when both do: in z, 38 blocks against 5, every 190 blocks. A map of the plan's repeat alone had the avenues in the
//   wrong places further off, and the shadows of buildings that weren't there.);
// - the shadow: for each texel, how high a point there must stand to see the sun past every building (S), and how far
//   off the building that decides it stands. Worked out by sweeping lines across the map away from the sun, a step a
//   texel, carrying S along (S here = the higher of this texel's building and S a step back towards the sun, less the
//   sun's climb over the step), so each texel costs one step, not a walk;
// - each pixel still walks its first few units towards the sun exactly (sunlit, real.wgsl), so a shadow is sharp where
//   it meets what casts it, and reads the map for everything further off, where the shadow's own blur is wider than a
//   texel; the sky's openness reads the heights instead of working out each block it looks at.

@group(0) @binding(23) var heightsW: texture_storage_2d<r32float, write>;
@group(0) @binding(24) var heights: texture_2d<f32>;
@group(0) @binding(25) var shadowW: texture_storage_2d<rgba16float, write>;
@group(0) @binding(26) var shadowMap: texture_2d<f32>;
@group(0) @binding(57) var shadowPrev: texture_2d<f32>;    // (the last frame's, for the sweep to ease from)
@group(0) @binding(27) var lightW: texture_storage_2d<rgba16float, write>;   // the light pass's (real.wgsl's lightAt)
@group(0) @binding(28) var lightTex: texture_2d<f32>;
@group(0) @binding(33) var modelLightW: texture_storage_2d<r32float, write>;  // the Model's light's (real.wgsl's modelLightAt)
@group(0) @binding(34) var modelLightTex: texture_2d<f32>;

const MAP_TEXEL = 0.5;                               // units
const NEAR = 20.0;                                   // how far across each pixel walks towards the sun itself (units)
const SWEEP_SEG = 128;                               // texels of a line each thread of the sweep writes

// the maps' size in texels: one repeat of the city (the plan's, two copies of the map each way, five times over where
// the avenues don't fit it), worked out by gfx.js once a frame and given in R.maps (as worked out here, it had an
// integer modulo, slow on a GPU, in every look at the heights)
fn mapN() -> vec2i { return vec2i(R.maps.xy); }

// a texel of the maps for a point anywhere in the world (the plan repeats, so the maps do)
fn mapTexel(p: vec2f) -> vec2i {
  let N = R.maps.xy;
  let f = floor(p / MAP_TEXEL);
  return vec2i(f - N * floor(f / N));
}
fn mapHeight(p: vec2f) -> f32 { return textureLoad(heights, mapTexel(p), 0).r; }

// The heights pass: each texel, as the copy of the plan nearest the camera has it.
@compute @workgroup_size(8, 8) fn heightsPass(@builtin(global_invocation_id) id: vec3u) {
  let N = mapN();
  if (i32(id.x) >= N.x || i32(id.y) >= N.y) { return; }
  let P = vec2f(N) * MAP_TEXEL;
  let q = (vec2f(id.xy) + 0.5) * MAP_TEXEL;
  let p = q + P * round((R.cam.xz - q) / P);
  let c = vec2i(floor(p / R.map.x));
  // (the block as the cells pass worked it out: each of its 250 or so texels worked out its massing afresh)
  let rec = cellOf(c);
  var h = 0.0;
  if (rec.b.x > 0.0) {
    // (the building's boxes; with its setbacks off, for timing, its one box)
    var m: Mass;
    m.n = 1; m.f0 = rec.lot; m.t0 = rec.b.x;
    if (!off(2048u)) { m = recMass(rec); }
    h = heightIn(p, m);
  }
  textureStore(heightsW, vec2i(id.xy), vec4f(h, 0.0, 0.0, 0.0));
}

// The sun, level: which way it is (towards it), and how far its ray climbs for each unit across. (None wanted: down, or
// so high there's no way across to speak of.)
fn sunAcross() -> vec3f {
  let s = sunDir();
  let hl = length(s.xz);
  if (s.y <= 0.0 || hl < 0.02) { return vec3f(0.0); }
  return vec3f(s.xz / hl, s.y / hl);
}

// The sweep's lines: along the axis nearer the sun's direction (major), a texel apart across it (minor), each a line
// through the sun's direction; held sheared, each line its own row of the shadow map (a texel for each column it
// crosses), so a line's S is kept where the line really is, not rounded to the nearest texel (a shadow's sides came out
// in steps of a texel).
struct Lines { xMajor: bool, nMaj: f32, nMin: f32, slope: f32, dMaj: f32 };
fn sweepLines(d: vec2f) -> Lines {
  let N = vec2f(mapN());
  var l: Lines;
  l.xMajor = abs(d.x) >= abs(d.y);
  l.nMaj = select(N.y, N.x, l.xMajor);
  l.nMin = select(N.x, N.y, l.xMajor);
  l.dMaj = select(d.y, d.x, l.xMajor);
  l.slope = select(d.x, d.y, l.xMajor) / l.dMaj;      // a line's shift across for a column along, in texels
  return l;
}
fn lineTexel(l: Lines, major: f32, minor: f32) -> vec2i {
  return select(vec2i(i32(minor), i32(major)), vec2i(i32(major), i32(minor)), l.xMajor);
}
fn wrapTo(x: f32, n: f32) -> f32 { return x - n * floor(x / n); }

// The sweep: each line walked away from the sun, a column at a time, carrying S along; starting far enough towards the sun
// for anything that could shade a texel to be in its S (the warm-up: as far as the tallest building could still shade
// the ground from, so a long shadow isn't cut off at a line; no further than 1000 units, the sun on the horizon); the
// heights read where the line crosses each column, between the two texels there.
//
// In stretches of SWEEP_SEG columns, each a thread, in two passes. Each thread once walked its warm-up too, up
// to 2000 columns at dawn, and the sweep's time was that chain of reads (0.85 to 1.55 ms at 4K at dawn, no less with
// half the threads). But a stretch's walk is a max-plus sum: S at its end is the greater of S at its start, fallen by its
// length, and what its own columns make of S from nothing (from where the last of them that decides it stands). So
// first each stretch works out the latter on its own (sunSweepLocal, the stretches the warm-ups reach past the map's
// edge too); then each stretch walks the part of its warm-up that's in a stretch it doesn't wholly cover, takes the
// whole stretches after that from the first pass, and walks its own columns. No chain is longer than about 300 reads.
struct Sweep { l: Lines, k: f32, step: f32, nMaj: i32, nMin: i32, away: i32, warm: i32, segs: i32, back: i32 };
fn sweepOf() -> Sweep {
  var w: Sweep;
  let a = sunAcross();
  w.k = a.z;
  w.l = sweepLines(a.xy);
  w.nMaj = i32(w.l.nMaj);
  w.nMin = i32(w.l.nMin);
  w.away = select(1, -1, w.l.dMaj > 0.0);              // a column's step away from the sun
  w.step = MAP_TEXEL / abs(w.l.dMaj);                  // and its length along the line (units)
  w.warm = i32(ceil(min((top() + 0.5) / w.k, 1000.0) / w.step));
  w.segs = (w.nMaj + SWEEP_SEG - 1) / SWEEP_SEG;
  w.back = (w.warm + SWEEP_SEG - 1) / SWEEP_SEG;       // (the stretches before the line's first that warm-ups reach)
  return w;
}
// (the u'th column of a line in the order it's walked, away from the sun from the line's end towards it; u < 0 carries on
// past the map's edge, where the line wraps round, as the plan repeats)
fn sweepCol(w: Sweep, u: i32) -> i32 { return select(w.nMaj - 1 - u, u, w.away > 0); }
// (the city's height where a line crosses a column: worked out from the block it's in, at the point itself.
// Read from the heights between the two texels there, every line met a tower's edge at the same fraction of a texel
// (the lines are a texel apart), at every block of a column alike (the blocks are a whole number of texels apart), and
// as the sun turned, the towers of a whole block column moved a row in the same frame: at dawn the shadows on the low
// blocks' roofs jumped in bursts every 10 or 11 frames (final hook 1, 2:28.98). Each edge where it really is, each line
// meets it at its own moment. The block's boxes kept while the line's in it, 16 columns.)
struct HCache { c: vec2i, m: Mass };
fn hCache() -> HCache {
  var h: HCache;
  h.c = vec2i(-2147483647);
  return h;
}
fn sweepH(w: Sweep, line: i32, col: i32, hc: ptr<function, HCache>) -> f32 {
  let c = f32(col);
  let v = f32(line) + c * w.l.slope;
  // (the point, in the copy of the plan nearest the camera, as the heights pass has it)
  let q = (select(vec2f(v, c), vec2f(c, v), w.l.xMajor) + 0.5) * MAP_TEXEL;
  let P = vec2f(mapN()) * MAP_TEXEL;
  let p = q + P * round((R.cam.xz - q) / P);
  let b = vec2i(floor(p / R.map.x));
  if (any(b != (*hc).c)) {
    (*hc).c = b;
    let rec = cellOf(b);
    var m: Mass;
    m.n = 1; m.f0 = vec4f(1.0, 1.0, 0.0, 0.0);
    if (rec.b.x > 0.0) {
      m.f0 = rec.lot; m.t0 = rec.b.x;
      if (!off(2048u)) { m = recMass(rec); }
    }
    (*hc).m = m;
  }
  return heightIn(p, (*hc).m);
}
// (a column's step: S falls by the sun's climb over it, and a building as high or higher decides it from there)
fn sweepStep(w: Sweep, st: vec2f, H: f32) -> vec2f {
  let S = max(st.x - w.k * w.step, -1e4);
  if (H > 0.0 && H >= S) { return vec2f(H, 0.0); }
  return vec2f(S, st.y + w.step);
}
// each stretch's own S at its end, and how far back what decides it stands, from nothing at its start: line by stretch,
// the stretches from -back
@group(0) @binding(56) var<storage, read_write> sweepLocal: array<vec2f>;
@compute @workgroup_size(64) fn sunSweepLocal(@builtin(global_invocation_id) id: vec3u) {
  if (sunAcross().z <= 0.0) { return; }
  let w = sweepOf();
  let line = i32(id.x) % w.nMin;
  let j = i32(id.x) / w.nMin - w.back;
  if (j >= w.segs - 1) { return; }
  var st = vec2f(-1e4, 0.0);
  var hc = hCache();
  for (var u = j * SWEEP_SEG; u < (j + 1) * SWEEP_SEG; u++) { st = sweepStep(w, st, sweepH(w, line, sweepCol(w, u), &hc)); }
  sweepLocal[(j + w.back) * w.nMin + line] = st;
}
@compute @workgroup_size(64) fn sunSweep(@builtin(global_invocation_id) id: vec3u) {
  if (sunAcross().z <= 0.0) { return; }
  let w = sweepOf();
  let line = i32(id.x) % w.nMin;
  let j = i32(id.x) / w.nMin;
  if (j >= w.segs) { return; }
  let u0 = j * SWEEP_SEG;
  // the warm-up: the columns of its first stretch from where it begins, walked; the whole stretches after, as the first
  // pass found them (S fallen by the stretch's length, or the stretch's own, where that's as high: from its own building)
  let begin = u0 - w.warm;
  let j0 = i32(floor(f32(begin) / f32(SWEEP_SEG)));
  var st = vec2f(-1e4, 0.0);
  var hc = hCache();
  for (var u = begin; u < min((j0 + 1) * SWEEP_SEG, u0); u++) { st = sweepStep(w, st, sweepH(w, line, sweepCol(w, u), &hc)); }
  let fall = w.k * w.step * f32(SWEEP_SEG);
  let run = w.step * f32(SWEEP_SEG);
  for (var jj = j0 + 1; jj < j; jj++) {
    let own = sweepLocal[(jj + w.back) * w.nMin + line];
    let S = max(st.x - fall, -1e4);
    st = select(vec2f(S, st.y + run), own, own.x > -1e4 && own.x >= S);
  }
  // its own columns, written: eased from the last frame's (R.sweep.x of the way). A line is a sample: as the
  // sun turned, a far tower's shadow edge passing between two lines lit or shaded everything between them at once (a
  // street lamp and a wedge of the road beside it at 2:28.98), and a deciding building giving way to another, as near
  // as high, changed the shadow's softness at once; the walk has no lines, and glides. Eased, each step a ramp over a
  // few frames. (None to be lit: S at -60, so an ease into shade passes through the penumbra.)
  let hist = R.sweep.x < 1.0;
  for (var u = u0; u < min(u0 + SWEEP_SEG, w.nMaj); u++) {
    let col = sweepCol(w, u);
    st = sweepStep(w, st, sweepH(w, line, col, &hc));
    let at = lineTexel(w.l, f32(col), f32(line));
    var keep = vec2f(max(st.x, -60.0), st.y);
    if (hist) { keep = mix(textureLoad(shadowPrev, at, 0).xy, keep, R.sweep.x); }
    textureStore(shadowW, at, vec4f(keep, 0.0, 0.0));
  }
}

// How lit a point is by the sun past NEAR units across, from the shadow map: like the walk, how far above the deciding
// roof the ray passes, over the penumbra's width there (0.035 of the way along the ray), for each of the four texels
// round the point's place NEAR units towards the sun (in the lines' sheared grid), blended.
fn farLit(m: vec4f, y: f32, a: vec3f, hl: f32) -> f32 {
  if (m.x <= -1e3) { return 1.0; }
  let along = NEAR + m.y;
  return clamp((y + a.z * along - (m.x + a.z * m.y)) / (0.035 * along / hl), 0.0, 1.0);
}
// (a column's two lines round L; past the map's last column, its first, where the lines have moved on by the map's
// length times their slope)
fn farColumn(l: Lines, c: f32, L: f32, y: f32, a: vec3f, hl: f32) -> f32 {
  var cc = c;
  var LL = L;
  if (cc >= l.nMaj) { cc -= l.nMaj; LL += l.nMaj * l.slope; }
  let l0 = floor(LL);
  let la = wrapTo(l0, l.nMin);
  let lb = select(la + 1.0, 0.0, la + 1.0 >= l.nMin);
  let ma = textureLoad(shadowMap, lineTexel(l, cc, la), 0);
  let mb = textureLoad(shadowMap, lineTexel(l, cc, lb), 0);
  return mix(farLit(ma, y, a, hl), farLit(mb, y, a, hl), LL - l0);
}
fn sunFar(p: vec3f) -> f32 {
  let a = sunAcross();
  if (a.z <= 0.0) { return 1.0; }
  let hl = length(sunDir().xz);
  let l = sweepLines(a.xy);
  // the point's place in the texels' own coordinates (a texel's middle at a whole number), then in the lines'
  let q = (p.xz + a.xy * NEAR) / MAP_TEXEL - 0.5;
  let u = wrapTo(select(q.y, q.x, l.xMajor), l.nMaj);
  let v = wrapTo(select(q.x, q.y, l.xMajor), l.nMin);
  let L = v - u * l.slope;
  let c0 = floor(u);
  return mix(farColumn(l, c0, L, p.y, a, hl), farColumn(l, c0 + 1.0, L, p.y, a, hl), u - c0);
}

// The light pass: for each pixel the camera's ray landed on (not the sky, the spheres, nor a path traced frame), how much
// of the sun's, the sky's and the Model's light reaches it (real.wgsl's lightAt), for the shading to read.
@compute @workgroup_size(8, 8) fn lightPass(@builtin(global_invocation_id) id: vec3u) {
  if (f32(id.x) >= realRes().x || f32(id.y) >= realRes().y) { return; }
  let g = landAt(vec2i(id.xy));
  var out = vec4f(0.0);
  if (g.x > 0.0 && !isOrb(g) && !pathOn()) {
    portalL = landLevel(vec2i(id.xy));
    let h = landed(g);
    let rd = cameraRay(vec2f(id.xy) + 0.5);
    let p = eyePos() + rd * h.t;
    out = vec4f(lightAt(p, surfaceNormal(p, h), h), 0.0, 0.0);
  }
  textureStore(lightW, vec2i(id.xy), out);
}
// (and the Model's, while it lights the city)
@compute @workgroup_size(8, 8) fn modelLightPass(@builtin(global_invocation_id) id: vec3u) {
  if (f32(id.x) >= realRes().x || f32(id.y) >= realRes().y) { return; }
  let g = landAt(vec2i(id.xy));
  var mv = 0.0;
  if (g.x > 0.0 && !isOrb(g) && !pathOn()) {
    portalL = landLevel(vec2i(id.xy));
    let rd = cameraRay(vec2f(id.xy) + 0.5);
    // (out of its light's reach, from the land texture's distance, before the hit's rebuilt: modelLightAt's own test, a
    // unit to spare. Most of the frame is beyond it, and every pixel rebuilt its hit only to find so)
    let L = modelPos() - (eyePos() + rd * g.x);
    let reach = sqrt(max(modelPower(), 0.0) * 40.0) + 1.0;
    if (dot(L, L) < reach * reach) {
      let h = landed(g);
      let p = eyePos() + rd * h.t;
      mv = modelLightAt(p, surfaceNormal(p, h), h);
    }
  }
  textureStore(modelLightW, vec2i(id.xy), vec4f(mv, 0.0, 0.0, 0.0));
}

// --- the cells' tallest, for the walk through the map (trace, real.wgsl) ---------------------------------------------
// For each block of a window round the camera, the highest anything the walk could meet there stands: its building and
// what's on its roof (2.3 over it at most), its pods and bridges (under its roof), its trees, cars and lamps (the walk
// looks for them only below 3 units); and for each 5 x 5 blocks of it, the highest of theirs. A ray above a block's
// tallest skips the block's work; above a group's, it skips the group. (At the foot of hook 2's tower, every ray up past
// the roofs did each block's whole work, 10 ms of a 4K frame's primary rays.)
const TALL_WIN = 320;                                // blocks each way (2560 units)
const TALL_GROUP = 5;
@group(0) @binding(29) var tallW: texture_storage_2d<r32float, write>;
@group(0) @binding(30) var tallTex: texture_2d<f32>;
@group(0) @binding(31) var tallGroupW: texture_storage_2d<r32float, write>;
@group(0) @binding(32) var tallGroupTex: texture_2d<f32>;
// (the window's corner: round the camera, or, from above the roofs, ahead of it, R.tube.yz blocks, as far as its rays reach
// off: gfx.js)
fn tallOrigin() -> vec2i { return vec2i(floor(R.cam.xz / R.map.x)) - vec2i(TALL_WIN / 2) + vec2i(R.tube.yz); }
fn tallestHere(c: vec2i) -> f32 {
  let b = block(c);
  return select(0.0, b.x + 2.3, b.x > 0.0 && !hollow(c));
}
@compute @workgroup_size(8, 8) fn tallPass(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= u32(TALL_WIN) || id.y >= u32(TALL_WIN)) { return; }
  textureStore(tallW, vec2i(id.xy), vec4f(tallestHere(tallOrigin() + vec2i(id.xy)), 0.0, 0.0, 0.0));
}
@compute @workgroup_size(8, 8) fn tallGroupPass(@builtin(global_invocation_id) id: vec3u) {
  let n = TALL_WIN / TALL_GROUP;
  if (id.x >= u32(n) || id.y >= u32(n)) { return; }
  var h = 0.0;
  for (var j = 0; j < TALL_GROUP * TALL_GROUP; j++) {
    h = max(h, textureLoad(tallTex, vec2i(id.xy) * TALL_GROUP + vec2i(j % TALL_GROUP, j / TALL_GROUP), 0).r);
  }
  textureStore(tallGroupW, vec2i(id.xy), vec4f(h, 0.0, 0.0, 0.0));
}
// (the tallest in block c, or in its group; off the window, the block's worked out there and then, so a ray far off
// (from above the roofs, the walk's start is often off the window) still passes over the blocks it's above without
// working each of them out in full; a group off the window, nothing to skip)
fn tallest(c: vec2i) -> f32 {
  let w = c - tallOrigin();
  if (any(w < vec2i(0)) || any(w >= vec2i(TALL_WIN))) { return tallestHere(c); }
  return textureLoad(tallTex, w, 0).r;
}
// (a group by its place in the window, counted from the window's corner)
fn tallestGroup(g: vec2i) -> f32 {
  if (any(g < vec2i(0)) || any(g >= vec2i(TALL_WIN / TALL_GROUP))) { return 1e9; }
  return textureLoad(tallGroupTex, g, 0).r;
}

// --- each block of the window, worked out once a frame ---------------------------------------------------------------
// What the walk through the map (trace) wants of a block, for each block of the tallest's window: its lot, its height
// and kind, whether it's hollow (verse 2) or a unit of verse 3's die, how far the neon city has grown on it, its boxes
// (the city pass's setbacks); and the neon city's pods and bridges on it. Every ray worked these out afresh for each block
// it entered (the plan, the plaza, the die and its ripple, four roads' widths, the massing; a pod's or a bridge's each
// working out the block's massing again): about 180 instructions a step. Off the window, worked out as before.
struct CellRec { lot: vec4f, b: vec4f, f1: vec4f, f2: vec4f, t: vec4f };
@group(0) @binding(37) var<storage, read_write> cellRecW: array<CellRec>;
@group(0) @binding(38) var<storage, read> cellRec: array<CellRec>;
@group(0) @binding(39) var<storage, read_write> cellPartsW: array<vec4f>;
@group(0) @binding(40) var<storage, read> cellParts: array<vec4f>;
const REC_HOLLOW = 1u;
const REC_UNIT = 2u;
const REC_GLASS = 4u;                                 // (verse 2's "alpha" has turned its towers all to glass)
// (b: the building's height, its kind (the phosphor's bit), the flags, the neon city's growth there; t: the three boxes'
// tops, and how many boxes)
fn cellCompute(c: vec2i) -> CellRec {
  var r: CellRec;
  let b = block(c);
  r.lot = lot(c);
  var m: Mass;
  m.n = 1; m.f0 = r.lot; m.f1 = r.lot; m.f2 = r.lot; m.t0 = b.x; m.t1 = b.x; m.t2 = b.x;
  if (b.x > 0.0) { m = massOf(c, b); }
  let unit = unitAt(c) > 0.0;
  let flags = select(0u, REC_HOLLOW, hollow(c)) | select(0u, REC_UNIT, unit)
    | select(0u, REC_GLASS, feat(F_V2) && !unit && glassAlpha(c, 9.0) >= 1.0);
  r.b = vec4f(b.x, b.y, f32(flags), select(0.0, grown(c), b.x >= 15.0));
  r.f1 = m.f1;
  r.f2 = m.f2;
  r.t = vec4f(m.t0, m.t1, m.t2, f32(m.n));
  return r;
}
fn recIndex(c: vec2i) -> i32 {
  let w = c - tallOrigin();
  if (any(w < vec2i(0)) || any(w >= vec2i(TALL_WIN)) || off(262144u)) { return -1; }
  return w.y * TALL_WIN + w.x;
}
fn cellOf(c: vec2i) -> CellRec {
  let ri = recIndex(c);
  if (ri >= 0) { return cellRec[ri]; }
  return cellCompute(c);
}
fn recFlag(r: CellRec, f: u32) -> bool { return (u32(r.b.z) & f) != 0u; }
fn recMass(r: CellRec) -> Mass {
  var m: Mass;
  m.n = i32(r.t.w); m.f0 = r.lot; m.f1 = r.f1; m.f2 = r.f2; m.t0 = r.t.x; m.t1 = r.t.y; m.t2 = r.t.z;
  return m;
}
// (a pod or a bridge of block c: k, 0 to PARTS - 1)
fn partOf(c: vec2i, r: CellRec, k: i32) -> array<vec3f, 2> {
  let ri = recIndex(c);
  if (ri < 0) { return part(c, r.b.x, r.lot, r.b.w, k); }
  let a = cellParts[ri * 10 + k * 2];
  let b = cellParts[ri * 10 + k * 2 + 1];
  return array<vec3f, 2>(a.xyz, vec3f(a.w, b.xy));
}
@compute @workgroup_size(8, 8) fn cellsPass(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= u32(TALL_WIN) || id.y >= u32(TALL_WIN)) { return; }
  let c = tallOrigin() + vec2i(id.xy);
  let i = i32(id.y) * TALL_WIN + i32(id.x);
  let r = cellCompute(c);
  cellRecW[i] = r;
  // (and, while the camera's rays are drawn, not walked, the block's boxes listed for the drawing: in the camera's own
  // reach, or, from above the roofs, beyond it; in the drop's city of cities, the district its levels hold, and from its
  // first level in, nothing else: land.wgsl)
  let built = landRaster() && r.b.x > 0.0 && !recFlag(r, REC_HOLLOW);
  let far = !landBlockNear(c);
  let draw = built && !portalOwn() && (!far || landAbove()) && landBlockInView(c, r.b.x);
  let lists = select(0u, 2u, far);
  if (draw) { landBuilding(c, r, lists); }
  let district = built && portalDrawn() && portalDistrict(c);
  if (district) { landBuilding(c, r, 4u); }
  if (r.b.w > 0.0 && r.b.x >= 15.0) {
    for (var k = 0; k < PARTS; k++) {
      let e = part(c, r.b.x, r.lot, r.b.w, k);
      cellPartsW[i * 10 + k * 2] = vec4f(e[0], e[1].x);
      cellPartsW[i * 10 + k * 2 + 1] = vec4f(e[1].yz, 0.0, 0.0);
      if (draw) { landBox(c, e[0], e[1], 4 + k, 0, false, lists); }
      if (district) { landBox(c, e[0], e[1], 4 + k, 0, false, 4u); }
    }
  }
}
