// The city made real. The raster's blocks, the same height map the voxel shot rose from, stand as buildings, and
// every pixel is ray traced through them: a walk across the map's grid, cell by cell (Amanatides and Woo's DDA), with
// each cell's building an exact box. Then the light, as a photograph would have it:
// - the sun, through the air (sky.wgsl), with each building's shadow traced back towards it and softened where it
//   only just clears a roof;
// - the sky's light, less where the buildings round a point hide it (the highest angle they rise to, in a few
//   directions), and what the ground and the walls across throw back into the shadows;
// - facades of windows by the storey, filtered to the pixel so they never shimmer; glass that reflects the sky and the
//   street (a second ray, traced), rooms behind it, and at night some of them lit;
// - streets, pavements, squares, solar panels on some roofs; at night the cars' lights as a long exposure draws them;
// - the haze between, the sky's own colour along the view.
//
// In three passes, each small enough for the GPU to run many at once: where each pixel's ray lands (primary), what
// a reflection there sees (mirror), and the light (main).

@group(0) @binding(2) var plan: texture_2d<f32>;
@group(0) @binding(3) var skyTex: texture_2d<f32>;
@group(0) @binding(4) var samp: sampler;
@group(0) @binding(5) var<storage, read> amb: array<vec4f, 8>;
@group(0) @binding(6) var outTex: texture_storage_2d<rgba16float, write>;
@group(0) @binding(7) var landW: texture_storage_2d<rg32uint, write>;    // where the ray landed: t, kind and face, cell (landAt)
@group(0) @binding(8) var land: texture_2d<u32>;
// what each sphere pixel sees at the end of its bounces, for the walls' and the rest's pipelines to shade (orbs, below)
@group(0) @binding(45) var leafAW: texture_storage_2d<rgba32uint, write>;
@group(0) @binding(46) var leafBW: texture_storage_2d<rgba32uint, write>;
@group(0) @binding(47) var leafA: texture_2d<u32>;
@group(0) @binding(48) var leafB: texture_2d<u32>;
@group(0) @binding(41) var primT: texture_2d<f32>;                       // how far each pixel's ray went (the things pass)
@group(0) @binding(42) var primTW: texture_storage_2d<r32float, write>;
@group(0) @binding(9) var mirrorW: texture_storage_2d<rgba16float, write>;  // what a reflection there sees
@group(0) @binding(10) var mirror: texture_2d<f32>;
@group(0) @binding(18) var heldTex: texture_2d<f32>;                     // hook 2's last path traced frame, held

fn skyAt(d: vec3f) -> vec3f { return textureSampleLevel(skyTex, samp, skyUV(d), 0.0).rgb; }
fn sunDir() -> vec3f { return R.sun.xyz; }
fn sunLight() -> vec3f { return amb[5].rgb; }

fn hash1(p: vec2f) -> f32 { return hash(p * 0.0131 + vec2f(0.37, 0.71)); }

// --- the map --------------------------------------------------------------------------------------------------
fn grid() -> vec2i { return vec2i(i32(R.map.y / R.map.x + 0.5), i32(R.map.z / R.map.x + 0.5)); }

// whether a point is in verse 2's plaza
fn inPlaza(xz: vec2f) -> bool { return all(xz > R.plaza.xy) && all(xz < R.plaza.zw); }

// a block's building: its height, and the phosphor bit it had (amber: warm stone), from the plan (city.wgsl); none in
// the plaza
fn block(c: vec2i) -> vec2f {
  if (inPlaza((vec2f(c) + 0.5) * R.map.x)) { return vec2f(0.0); }
  let n = vec2f(grid() * 2);
  let w = vec2f(c) - n * floor(vec2f(c) / n);               // (in floats: an integer modulo is slow on a GPU)
  let b = textureLoad(plan, vec2i(w), 0);
  if (!dieOn()) {
    if (portalCell(c)) { return vec2f(portalRoof(), b.g); }
    if (danceOn() && b.r > 0.0) { return vec2f(b.r + danceLift((vec2f(c) + 0.5) * R.map.x, b.r), b.g); }
    return b.rg;
  }
  // verse 3: where the Model's change has reached, the die's block instead, risen or settled to its height; and the
  // landing's ripple running through them all
  let k = dieShare(c);
  return vec2f(max(0.0, mix(b.r, b.b, k) + ripple((vec2f(c) + 0.5) * R.map.x)), select(b.g, 0.0, k > 0.5));
}

// Verse 3's landing, an echo of verse 2's strike, the whole scene rippling out: a ring runs out from where the Model
// came down, across the city and the die, the blocks rising and dropping as it passes, a line of its light along the
// ground at its front. Its speed, units a second.
const RIPPLE = 320.0;
fn dieOn() -> bool { return feat(F_DIE) && R.die.x > 0.0; }
fn rippleAge() -> f32 { return select(-1.0, R.dieLit.x + 0.05, dieOn()); }
fn ripple(xz: vec2f) -> f32 {
  let age = rippleAge();
  if (age < 0.0 || age > 2.6) { return 0.0; }
  let d = length(xz - R.die.yz);
  let s = d - RIPPLE * age;
  return 5.0 * exp(-s * s / 3200.0) * cos(s * 0.075) * exp(-d / 900.0) * (1.0 - smoothstep(1.6, 2.6, age));
}
fn rippleLight(xz: vec2f) -> vec3f {
  let age = rippleAge();
  if (age < 0.0 || age > 2.4) { return vec3f(0.0); }
  let d = length(xz - R.die.yz);
  let x = (d - RIPPLE * age) / 7.0;
  return R.modelCol.rgb * 2.5 * exp(-x * x) * exp(-d / 700.0) * (1.0 - smoothstep(1.4, 2.4, age));
}

// The drop: the city dancing on the bass. The bass as it's played, sent out from the Model as sound from a speaker: a
// block leaps as each note reaches it and settles back, the nearer first, the taller the further (R.danceEnv: the
// notes' envelope over the last moments, a sample every R.dance.w seconds, the newest first; it spreads R.dance.y units a
// second and fades over R.dance.z).
fn danceOn() -> bool { return feat(F_DANCE) && R.dance.x > 0.0; }
// a block's height as planned, before the dance lifts it
fn planHeight(c: vec2i) -> f32 {
  if (portalCell(c)) { return portalRoof(); }
  let n = vec2f(grid() * 2);
  let w = vec2f(c) - n * floor(vec2f(c) / n);
  return textureLoad(plan, vec2i(w), 0).r;
}
// (the bass as heard at xz, as it fades with the distance)
fn danceHeard(xz: vec2f) -> f32 {
  let d = length(xz - R.danceAt.xy);
  let s = d / (R.dance.y * R.dance.w);
  if (s >= 62.0) { return 0.0; }
  let i = u32(s);
  let j = i + 1u;
  let e = mix(R.danceEnv[i >> 2u][i & 3u], R.danceEnv[j >> 2u][j & 3u], s - f32(i));
  return R.dance.x * e * exp(-d / R.dance.z);
}
fn danceLift(xz: vec2f, h: f32) -> f32 { return danceHeard(xz) * (1.5 + 0.22 * h); }

// The drop's city of cities. On the roof of one tower (R.portal2.xy, its block) the city again, R.portal.w times smaller
// about the fixed point R.portal.xyz: a box over the roof, as wide as the lot and as high as the smaller city's tallest,
// where a ray carries on into that city, in its own coordinates (scaled up about the fixed point: the same city, the
// same tower in its middle), and out again where it leaves the district the box holds; on the same tower's roof there,
// the city again, PORTAL_DEPTH levels in. The fixed point is as high over the roof as makes the smaller city's ground
// the roof. Every level is the same city, so a camera falling towards the fixed point sees the same picture each time it
// has fallen into the box: the drop puts it back up by the scale then, now in the district a level bigger than the box
// (R.portal3.x times, at most PORTAL_OUT), and a ray that leaves the district carries on in the bigger city round it. A
// pixel is worked out and shaded in the coordinates of the level its ray ends in, as if the camera stood where it stands
// there (eyePos), and the Model's light as it stands there too (modelPos, modelPower).
const PORTAL_DEPTH = 3;
const PORTAL_OUT = 3;
fn portalOn() -> bool { return feat(F_PORTAL) && R.portal.w > 1.0; }
// (the tower, one box with nothing on its roof, from just before the levels open: R.portal2.z, its lot's half width)
fn portalCell(c: vec2i) -> bool { return feat(F_PORTAL) && R.portal2.z > 0.0 && all(c == vec2i(R.portal2.xy)); }
fn portalRoof() -> f32 { return R.portal3.y; }
fn levelScale(L: i32) -> f32 { return pow(R.portal.w, f32(L)); }
fn camAt(L: i32) -> vec3f { return R.portal.xyz + (R.cam.xyz - R.portal.xyz) * levelScale(L); }
// (the box over the roof; and the district it holds, as big as it is in the next level in)
fn portalBox() -> array<vec3f, 2> {
  let F = R.portal.xyz;
  let a = R.portal2.z;
  return array<vec3f, 2>(vec3f(F.x - a, portalRoof(), F.z - a), vec3f(F.x + a, R.portal2.w, F.z + a));
}
fn portalOuter() -> array<vec3f, 2> {
  let b = portalBox();
  let F = R.portal.xyz;
  return array<vec3f, 2>(F + (b[0] - F) * R.portal.w, F + (b[1] - F) * R.portal.w);
}
// where a ray from o enters and leaves a box (entry > exit: it misses)
fn slab(o: vec3f, inv: vec3f, lo: vec3f, hi: vec3f) -> vec2f {
  let ta = (lo - o) * inv;
  let tb = (hi - o) * inv;
  let tn = min(ta, tb);
  let tf = max(ta, tb);
  return vec2f(max(max(tn.x, tn.y), tn.z), min(min(tf.x, tf.y), tf.z));
}
// The camera's ray through the levels: what it meets, the level that's in, its distance from the camera as it stands
// in that level (far: in the outermost's units)
struct Ported { h: Hit, L: i32 };
fn tracePortal(rd: vec3f, far: f32, steps: i32, detail: bool) -> Ported {
  let inv = recip(rd);
  let S = R.portal.w;
  let B = portalBox();
  let O = portalOuter();
  let K = min(i32(R.portal3.x), PORTAL_OUT);
  var L = 0;
  var ts = 0.0;
  var out: Ported;
  out.h.kind = 0;
  out.h.t = far;
  out.L = 0;
  var left = false;                                   // (just out of a box: a straight ray can't go back into it)
  for (var k = 0; k < 2 * (PORTAL_DEPTH + PORTAL_OUT) + 2; k++) {
    let o = camAt(L);
    let sc = levelScale(L);
    var te = far * max(sc, 1.0);
    var into = false;
    var outOf = false;
    if (L < PORTAL_DEPTH && !left) {
      let b = slab(o, inv, B[0], B[1]);
      if (b.x < b.y && b.x >= ts && b.x < te) { te = b.x; into = true; }
    }
    if (L > -K) {
      let r = slab(o, inv, O[0], O[1]);
      if (r.y < te) { te = r.y; into = false; outOf = true; }
    }
    if (te > ts) {
      let h = trace(o + rd * ts, rd, te - ts, steps, detail);
      if (h.kind != 0) { out.h = h; out.h.t = h.t + ts; out.L = L; return out; }
    }
    if (into) { ts = te * S; L += 1; left = false; continue; }
    if (outOf) { ts = te / S; L -= 1; left = true; continue; }
    break;
  }
  return out;
}
// The levels drawn, not walked (land.wgsl's landPortalVs; R.portal3.z, gfx.js's): the levels out round the camera's
// (portalOut), and from the first level the camera has fallen through, the outermost city's own lists left out
// (portalOwn).
fn portalDrawn() -> bool { return portalOn() && R.portal3.z > 0.5; }
fn portalOut() -> i32 { return min(i32(R.portal3.x), PORTAL_OUT); }
fn portalOwn() -> bool { return portalDrawn() && portalOut() >= 1; }
// (a block of the district the levels hold: any of it in the district's square)
fn portalDistrict(c: vec2i) -> bool {
  let O = portalOuter();
  let lo = vec2f(c) * R.map.x;
  return all(lo < O[1].xz) && all(lo + R.map.x > O[0].xz);
}
// how many levels are drawn of the district, and which each is: the camera's own and those in it, then those round it
// out to the outermost (before the camera has fallen through one, the levels in the outermost city only)
fn portalSlots() -> u32 {
  if (!portalDrawn()) { return 0u; }
  return u32(select(PORTAL_DEPTH, PORTAL_DEPTH + 1 + portalOut(), portalOut() >= 1));
}
fn portalSlotLevel(slot: u32) -> i32 {
  let first = select(1, 0, portalOut() >= 1);
  let s = i32(slot);
  return select(PORTAL_DEPTH - s, first + s, s <= PORTAL_DEPTH - first);
}
// a point of level L's city where the camera sees it: scaled about the fixed point
fn fromLevel(p: vec3f, L: i32) -> vec3f { return R.portal.xyz + (p - R.portal.xyz) * levelScale(-L); }

// (each pixel's level, while it's worked out: 0 but in the city of cities)
var<private> portalL: i32 = 0;
fn eyePos() -> vec3f { return select(R.cam.xyz, camAt(portalL), portalL != 0); }
fn modelPos() -> vec3f { return select(R.model.xyz, R.portal.xyz + (R.model.xyz - R.portal.xyz) * levelScale(portalL), portalL != 0); }
fn modelPower() -> f32 { return select(R.model.w, R.model.w * levelScale(2 * portalL), portalL != 0); }
// (the level a pixel's ray ended in, kept in the three lowest bits of its distance in the land texture, 4 over it)
fn landLevel(p: vec2i) -> i32 {
  let x = textureLoad(land, p, 0).x;
  // (the sky, as the drawing's clear left it: the camera's own)
  return select(0, i32(x & 7u) - 4, portalOn() && bitcast<f32>(x) > 0.0);
}

// verse 3's die: how far a block has become the die's (0..1, as the change from where the Model landed passes it), and
// which block of the die it is then (city.wgsl's numbering; 0: none)
fn dieShare(c: vec2i) -> f32 { return smoothstep(0.0, 40.0, R.die.x - length((vec2f(c) + 0.5) * R.map.x - R.die.yz)); }
fn unitAt(c: vec2i) -> f32 {
  if (!dieOn() || dieShare(c) < 0.5) { return 0.0; }
  let n = vec2f(grid() * 2);
  let w = vec2f(c) - n * floor(vec2f(c) / n);
  return textureLoad(plan, vec2i(w), 0).a;
}
fn dieOf(u: f32) -> DieBlock {
  let row = floor((u - 1.0) / 128.0);
  return dieBlockAt(vec2i(i32(u - 1.0 - row * 128.0), i32(row)));
}

// A die's building lit: its roof as it rises (the CPU running, each flickering as it works), brighter once it's a tower;
// and on "TPU" a flash as the weave's two threads cross over it (the systolic array's multiply and add: the threads
// skewed so a row's and a column's numbers reach each crossing together, so the crossings run corner to corner).
const WEAVE = 0.012;                                  // seconds a row or a column later each thread starts
fn dieWeave(d: DieBlock) -> f32 {
  if (R.dieLit.z < 0.0) { return 0.0; }
  let x = R.dieLit.z - (d.rc.x + d.rc.y) * WEAVE;
  return exp(-x * x / 0.0016) * 3.0 + select(0.0, 0.12, x > 0.0);
}
// (the towers' own light lowered while the weave runs, so its crossings read)
fn dieCalm() -> f32 { return 1.0 - 0.7 * smoothstep(0.0, 0.15, R.dieLit.z) * (1.0 - smoothstep(1.4, 1.8, R.dieLit.z)); }
// a crossing's flash runs from the Model's green to white
fn dieFlash(w: f32) -> vec3f { return mix(R.modelCol.rgb, vec3f(0.85, 1.0, 0.9), clamp(w * 0.4, 0.0, 0.8)) * w; }
fn dieGlow(c: vec2i, f: vec2f, size: vec2f) -> vec3f {
  let u = unitAt(c);
  if (u <= 0.0) { return vec3f(0.0); }
  let d = dieOf(u);
  let tick = floor(R.dieLit.w * 10.0 + hash1(vec2f(c) * 0.7) * 10.0);
  let run = d.risen * (0.45 + 0.55 * step(0.35, hash1(vec2f(c) * 1.3 + vec2f(tick, 0.0))));
  let k = run * (0.32 + 0.2 * min(d.floors, 1.0)) * dieCalm();
  let edge = min(min(f.x, f.y), min(size.x - f.x, size.y - f.y));
  return (R.modelCol.rgb * k + dieFlash(dieWeave(d))) * smoothstep(0.0, 0.8, edge);
}
// its walls: dark, a line of light round each floor it has stacked
fn dieWall(c: vec2i, y: f32, fw: f32) -> vec3f {
  let d = dieOf(unitAt(c));
  let above = y - mix(0.12, d.base, d.risen);
  if (above <= 0.0) { return vec3f(0.006); }
  let band = pulses(above / DIE_FLOOR, 0.18, fw / DIE_FLOOR);
  return vec3f(0.006) + (R.modelCol.rgb * 0.22 * dieCalm() + dieFlash(dieWeave(d)) * 0.6) * band;
}

// the plant room on a tall building's roof: a smaller box, set somewhere on it
fn plant(c: vec2i, lo: vec3f, hi: vec3f) -> array<vec3f, 2> {
  let k = vec2f(hash1(vec2f(c) * 9.1 + 4.0), hash1(vec2f(c) * 2.3 + 8.0));
  let size = (hi.xz - lo.xz) * (0.3 + 0.25 * k);
  let at = lo.xz + 0.6 + (hi.xz - lo.xz - size - 1.2) * k.yx;
  return array<vec3f, 2>(vec3f(at.x, hi.y, at.y), vec3f(at.x + size.x, hi.y + 1.0 + k.x * 1.2, at.y + size.y));
}

// The half-width of the road along a line of the grid: every fifth an avenue, two and a half times as wide.
fn road(k: i32) -> f32 { return select(R.misc.z, R.misc.z * 2.4, fract(f32(k) * 0.2 + 0.01) < 0.05); }

// a block's building's footprint, inside the roads round it: x0, z0, x1, z1
fn lot(c: vec2i) -> vec4f {
  let C = R.map.x;
  return vec4f(f32(c.x) * C + road(c.x), f32(c.y) * C + road(c.y), f32(c.x + 1) * C - road(c.x + 1), f32(c.y + 1) * C - road(c.y + 1));
}

fn heightAt(p: vec2f) -> f32 {
  let c = vec2i(floor(p / R.map.x));
  let l = lot(c);
  if (p.x < l.x || p.y < l.y || p.x > l.z || p.y > l.w) { return 0.0; }
  return block(c).x;
}
// (the city pass: the highest of a building's boxes standing at p, for its own block, whose massing is known)
fn heightIn(p: vec2f, m: Mass) -> f32 {
  if (p.x < m.f0.x || p.y < m.f0.y || p.x > m.f0.z || p.y > m.f0.w) { return 0.0; }
  var y = m.t0;
  if (m.n > 1 && all(p >= m.f1.xy) && all(p <= m.f1.zw)) { y = m.t1; }
  if (m.n > 2 && all(p >= m.f2.xy) && all(p <= m.f2.zw)) { y = m.t2; }
  return y;
}
// the height at p as a point in block c0 (massing m0) sees it: its own block's boxes, the others' as their blocks
fn heightSeen(p: vec2f, c0: vec2i, m0: Mass, own: bool) -> f32 {
  if (own && all(vec2i(floor(p / R.map.x)) == c0)) { return heightIn(p, m0); }
  return heightAt(p);
}

fn top() -> f32 { return 7.0 * R.map.w * R.misc.x + 0.01 + select(0.0, R.danceAt.w, danceOn()); }
// the highest anything the rays meet stands: the roofs' plant rooms (the neon city's masts are thin enough for the beam
// to draw them, so the rays don't have to climb to them)
fn ceiling() -> f32 { return top() + 2.3; }

// --- hook 2's spire --------------------------------------------------------------------------------------------
// As the camera rises up the tower at the plaza's corner into the night, along its side, the tower carries on up past
// its roof (R.spire), its walls the same building's (landed: kind 13), and from R.spire.w it comes apart square by
// square: a square lights as a pixel, in the phosphors' green or amber, then goes, more of them the higher, till none
// is left at its top. (The city's walk through its map stops at its tallest roof:
// the spire is found apart, a box, as the Cornell box is.)
fn spireOn() -> bool { return feat(F_SPIRE) && R.spire.y > 0.0; }
fn spireBox() -> array<vec3f, 2> {
  let c = vec2i(R.spire.xz);
  let l = lot(c);
  return array<vec3f, 2>(vec3f(l.x, block(c).x, l.y), vec3f(l.z, R.spire.y, l.w));
}
// A square of a wall of the spire: (whether it's gone, how much it glows). Squares of a unit, but once the camera climbs
// more than a storey a frame, columns: a square's flicker as it streams past is a smear up and down on film.
fn spireBit(p: vec3f, n: vec3f) -> vec2f {
  let k0 = (p.y - R.spire.w) / max(R.spire.y - R.spire.w, 1.0);   // 0 where it starts to come apart, 1 at its top
  if (k0 <= -0.3) { return vec2f(0.0); }
  let along = select(p.x, p.z, abs(n.x) > 0.5);
  let face = f32(faceIndex(n)) * 1000.0;
  let sq = floor(vec2f(along, p.y));
  let k = select(lattice(sq + vec2f(face, 5000.0)), lattice(vec2f(sq.x + face, 7000.0)), R.rush.x > 1.5);
  let goneAt = k0 * 1.15 - 0.1;                                   // the squares below this one's height are gone
  return vec2f(select(0.0, 1.0, k < goneAt), smoothstep(goneAt + 0.3, goneAt, k));
}
// Where a ray meets the spire before `far`: (t, its face's normal as kind-and-face code's face), or t < 0; the squares
// that have gone let it through.
fn spireHit(ro: vec3f, rd: vec3f, far: f32) -> vec2f {
  if (!spireOn()) { return vec2f(-1.0, 0.0); }
  let b = spireBox();
  let inv = 1.0 / select(rd, vec3f(1e-9), abs(rd) < vec3f(1e-9));
  let h = box(ro, inv, rd, b[0], b[1]);
  if (h.t >= far || h.t >= 1e8) { return vec2f(-1.0, 0.0); }
  let p = ro + rd * h.t;
  if (spireBit(p, h.n).x > 0.5) { return vec2f(-1.0, 0.0); }
  return vec2f(h.t, f32(faceIndex(h.n)));
}

// (sub: which of a building's boxes (the city pass's massing: facade.wgsl), or which thing on its roof)
struct Hit { t: f32, n: vec3f, c: vec2i, kind: i32, h: f32, mat: f32, lo: vec3f, hi: vec3f, sub: i32 };

struct Box { t: f32, n: vec3f };

fn box(ro: vec3f, inv: vec3f, rd: vec3f, lo: vec3f, hi: vec3f) -> Box {
  let ta = (lo - ro) * inv;
  let tc = (hi - ro) * inv;
  let tn = min(ta, tc);
  let tf = max(ta, tc);
  let tN = max(max(tn.x, tn.y), tn.z);
  let tF = min(min(tf.x, tf.y), tf.z);
  var b: Box;
  b.t = select(1e9, tN, tN <= tF && tN > 0.0);
  if (tN == tn.x) { b.n = vec3f(-sign(rd.x), 0.0, 0.0); }
  else if (tN == tn.y) { b.n = vec3f(0.0, -sign(rd.y), 0.0); }
  else { b.n = vec3f(0.0, 0.0, -sign(rd.z)); }
  return b;
}

fn recip(v: vec3f) -> vec3f { return 1.0 / select(v, sign(v + 1e-30) * 1e-8, abs(v) < vec3f(1e-8)); }

// --- verse 2: the city rebuilt round the Model --------------------------------------------------------------
// Four waves spread from where the Model came down, one on each word of the line: behind the first the city is its
// vertices only (drawn by the beam: worldBeam below), behind the second its faces come back, flat, with their normals,
// behind the third they're textured, and behind the fourth the fog rolls in. A building changes all at once, when a
// wave reaches its middle; the ground as each wave's front crosses it.
fn verse2() -> bool { return feat(F_V2) && R.waves.x < 1e5; }
fn waveR(k: i32) -> f32 { return (R.modelCol.w - R.waves[k]) * R.ring.z; }
fn stageAt(xz: vec2f) -> f32 {
  if (!verse2()) { return 0.0; }
  let d = length(xz - R.ring.xy);
  return step(d, waveR(0)) + step(d, waveR(1)) + step(d, waveR(2)) + step(d, waveR(3));
}
fn middle(c: vec2i) -> vec2f { return (vec2f(c) + 0.5) * R.map.x; }
fn stageOf(c: vec2i) -> f32 { return stageAt(middle(c)); }
// the seconds since wave k passed a point (negative: it hasn't yet)
fn since(k: i32, xz: vec2f) -> f32 { return (waveR(k) - length(xz - R.ring.xy)) / R.ring.z; }
// a building the first wave has passed and the second not yet: only its vertices are left
fn hollow(c: vec2i) -> bool {
  if (!verse2()) { return false; }
  let d = length(middle(c) - R.ring.xy);
  return d <= waveR(0) && d > waveR(1);
}

// Line 2: the road goes wet in a wave from where the Model was on "gloss", and the rain's drops ring its puddles.
fn wetAt(xz: vec2f) -> f32 {
  if (!feat(F_WET)) { return 0.0; }
  let r = (R.modelCol.w - R.line2.z) * R.ring.z;
  return max(R.lens.x, smoothstep(r, r - 6.0, length(xz - R.from2.xy)));
}

// The puddles where the road dips (0..1): a mirror there, and elsewhere wet asphalt. How much of the road they cover is
// the scene's to say (R.look2.y), and they gather in the gutters first.
fn puddle(xz: vec2f) -> f32 {
  let n = noise(xz * 0.31) * 0.6 + noise(xz * 1.3 + 4.0) * 0.4;
  let C = R.map.x;
  let f = abs(fract(xz / C + 0.5) - 0.5) * C;                   // from the nearest road's centre line, each way
  let gutter = smoothstep(0.6, 1.2, min(f.x, f.y)) * 0.12;
  let cut = mix(0.85, 0.2, R.look2.y);
  return smoothstep(cut - 0.04, cut + 0.04, n + gutter);
}

// Hook 2's flagstones, in the box's version (the default; not h2=built): once the Cornell box has come down, the plaza that was Whitted's
// checkerboard is paved in granite, a city's plaza, real stone in the rain. They spread from the box a square of
// the old checkerboard at a time (R.hand.y: how far they've reached from R.hand.zw, each way); in the box its floor's
// white drains to them (path.wgsl's boxWhite).
fn paved(xz: vec2f) -> bool {
  if (R.hand.y <= 0.0) { return false; }
  let sq = floor(xz * 0.5);
  let d = abs(sq * 2.0 + 1.0 - R.hand.zw);
  return max(d.x, d.y) + lattice(sq + vec2f(0.0, 4000.0)) * 2.0 < R.hand.y;
}
// Courses 1.6 units deep, some split in two, each of slabs of its own length (1.6 to 3.2), set off from the next; each
// slab its own granite, grey a little warm or a little cool; the joints dark, a little water in them, and here and
// there a slab sunk a little, a puddle in its hollow, or a low spot in the paving where the water lies across several.
struct Stone { albedo: vec3f, water: f32 };
fn flagstone(xz: vec2f, fw: f32) -> Stone {
  let j0 = floor(xz.y / 1.6);
  let split = lattice(vec2f(j0, 6000.0)) < 0.45;
  var H = 1.6;
  var j = j0 * 2.0;
  var fy = xz.y - j0 * 1.6;
  if (split) { H = 0.8; j += floor(fy / 0.8); fy -= floor(fy / 0.8) * 0.8; }
  let L = 1.6 + 1.6 * lattice(vec2f(j, 1000.0));
  let x = xz.x + lattice(vec2f(j, 2000.0)) * L;
  let i = floor(x / L);
  let f = vec2f(x - i * L, fy);
  let id = vec2f(i, j);
  let edge = min(min(f.x, L - f.x), min(f.y, H - f.y));          // how far in from its joint
  let joint = (1.0 - smoothstep(0.03, 0.03 + max(fw, 0.012), edge)) * clamp(1.5 - fw * 8.0, 0.0, 1.0);
  let detail = clamp(1.0 - fw * 3.0, 0.0, 1.0);
  let tone = 0.12 + 0.18 * lattice(id + vec2f(3000.0, 0.0));
  let tint = mix(vec3f(0.93, 0.97, 1.06), vec3f(1.06, 1.0, 0.91), lattice(id + vec2f(4000.0, 0.0)));
  let grain = 1.0 + (noise(xz * 11.0 + id * 1.7) - 0.5) * 0.4 * detail;
  var st: Stone;
  st.albedo = mix(vec3f(tone) * tint * grain, vec3f(0.025), joint * 0.9);
  let sunk = select(0.0, 1.0, lattice(id + vec2f(5000.0, 0.0)) < 0.18);
  let hollow = sunk * smoothstep(0.42, 0.5, min(edge / 0.45, 1.0) * 0.55 + noise(xz * 2.3 + id * 3.1) * 0.45);
  let low = smoothstep(0.66, 0.72, noise(xz * 0.21 + 37.0) * 0.75 + noise(xz * 1.1 + 5.0) * 0.25);
  st.water = max(joint * 0.3, max(hollow, low));
  return st;
}

// The ground's normal under the rain: rings spreading from drops landing, two grids of them, each drop at its own
// moment; smoothed away where a pixel covers too much road to show them.
fn rippled(xz: vec2f, fw: f32) -> vec3f {
  let rain = R.line2.y;
  if (rain <= 0.0 || fw > 0.4) { return vec3f(0.0, 1.0, 0.0); }
  var g = vec2f(0.0);
  for (var layer = 0; layer < 2; layer++) {
    let q = xz / 0.8 + f32(layer) * vec2f(0.37, 0.61);
    let c = floor(q);
    let f = fract(q) - 0.5;
    let k = c + f32(layer) * 41.0;
    let at = (vec2f(lattice(k + 3.0), lattice(k + 7.0)) - 0.5) * 0.4;
    let phase = fract(R.modelCol.w * 1.7 + lattice(k));
    let d = f - at;
    let len = max(length(d), 1e-4);
    let x = (len - phase * 0.42) / 0.045;
    g += d / len * (-2.0 * x * exp(-x * x)) * (1.0 - phase) * (1.0 - phase);
  }
  let k = rain * 0.09 * (1.0 - fw / 0.4);
  return normalize(vec3f(-g.x * k, 1.0, -g.y * k));
}

// "alpha": the towers turn to glass in a wave from where the Model was, each one's old facade fading out over its new
// glass in a quarter of a second (alpha blending, as the word says). Only the towers: the low blocks keep their walls.
fn glassAlpha(c: vec2i, h: f32) -> f32 {
  if (h < 9.0 || R.line2.w > 1e5) { return 0.0; }
  let r = (R.modelCol.w - R.line2.w) * R.ring.z;
  return smoothstep(0.0, 0.25 * R.ring.z, r - length(middle(c) - R.from2.zw));
}

// Rain beading on glass ("bump": a bump map, Blinn 1978): a drop in some cells of a fine grid on the wall, each a
// little dome that tilts the normal; more of them as the rain sets in, none where a pixel is too coarse to show them.
fn beaded(n: vec3f, p: vec3f, fw: f32) -> vec3f {
  let rain = R.line2.y;
  if (rain <= 0.0 || fw > 0.04 || abs(n.y) > 0.5) { return n; }
  let tg = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), abs(n.x) > 0.5);
  let uv = vec2f(dot(p, tg), p.y) / 0.09;
  let c = floor(uv);
  let k = c + n.xz * vec2f(13.0, 7.0);
  if (lattice(k) > rain * 0.45) { return n; }
  let at = (vec2f(lattice(k + 5.0), lattice(k + 9.0)) - 0.5) * 0.4;
  let r = 0.1 + 0.18 * lattice(k + 2.0);
  let d = fract(uv) - 0.5 - at;
  let q = length(d) / r;
  if (q >= 1.0) { return n; }
  let tilt = d / r * 0.5 * (1.0 - fw / 0.04);
  return normalize(n + tg * tilt.x + vec3f(0.0, tilt.y, 0.0));
}

// The dystopia's murk: smog along the streets, and a thicker layer above the towers' middles that their tops are lost
// in, both lit from below by the city, so the sky glows. How much of a ray's light gets through, between 0 and t: the
// length of the ray in each layer (the low one from the ground up, the high one from R.murk.w up to 400).
fn inLayer(ro: vec3f, rd: vec3f, t: f32, a: f32, b: f32) -> f32 {
  if (abs(rd.y) < 1e-4) { return select(0.0, t, ro.y >= a && ro.y <= b); }
  let sa = (a - ro.y) / rd.y;
  let sb = (b - ro.y) / rd.y;
  return max(0.0, min(t, max(sa, sb)) - max(0.0, min(sa, sb)));
}
fn murkDepth(ro: vec3f, rd: vec3f, t0: f32) -> f32 {
  if (R.murk.z <= 0.0) { return 0.0; }
  // (but all of it in the city of cities' levels, where the camera stands as far up as the level is small: as much smog
  // in each, so a level looks the same when the camera has fallen into it)
  let t = min(t0, select(900.0, 1e9, portalL != 0));
  // by day the sun burns a hole in it, so it shows, and its light comes through round it
  let day = smoothstep(-0.02, 0.15, sunDir().y) * (1.0 - R.lens.w);
  let hole = 1.0 - 0.85 * day * pow(max(dot(rd, sunDir()), 0.0), 60.0);
  return (R.murk.x * inLayer(ro, rd, t, -1.0, R.murk.w) + R.murk.y * inLayer(ro, rd, t, R.murk.w, 400.0)) * hole;
}

fn murked(ro: vec3f, rd: vec3f, t: f32, col: vec3f) -> vec3f {
  if (!feat(F_MURK)) { return col; }
  let od = murkDepth(ro, rd, t);
  if (od <= 0.0) { return col; }
  let T = exp(-od);
  // the city's light in it: sodium and neon, more of it in the low smog along the streets; and by day (or under the
  // moon) the sky's light and the sun's, brightest towards the sun, as an overcast is
  let day = smoothstep(-0.02, 0.15, sunDir().y) * (1.0 - R.lens.w);
  var glow = mix(vec3f(0.05, 0.03, 0.05), vec3f(0.035, 0.028, 0.045), smoothstep(0.0, 0.3, rd.y)) * R.murk.z * (1.0 - day);
  let mu = max(dot(rd, sunDir()), 0.0);
  glow += amb[0].rgb * 0.16 + sunLight() * max(sunDir().y, 0.0) * (0.012 + 0.08 * pow(mu, 12.0));
  return col * T + glow * (1.0 - T);
}

// "shader": the city's lights come back on, in a wave from where the Model is when it's sung. The seconds since the
// wave reached a point (negative: not yet); behind it the windows come on one by one (each room at its own share of
// the rising level), and the neon flickers into life.
fn lightsSince(xz: vec2f) -> f32 {
  if (R.line3.x > 1e5) { return -1.0; }
  return (R.modelCol.w - R.line3.x) - length(xz - R.line3.yz) / 160.0;
}
fn neonCity() -> bool { return feat(F_NEON) && R.line3.w > 0.5; }

const NEONS = array<vec3f, 5>(vec3f(1.0, 0.08, 0.55), vec3f(0.05, 0.8, 1.0), vec3f(0.55, 0.15, 1.0), vec3f(1.0, 0.45, 0.05),
                             vec3f(1.0, 0.06, 0.12));

// Round the plaza, the neon turned down (a variant, R.orbs.z: how far), so the spheres and the Model hold the eye and
// the buildings' neon doesn't confuse it: the towers nearest it the dimmest.
fn plazaCalm(c: vec2i) -> f32 {
  if (R.orbs.z <= 0.0) { return 1.0; }
  let p = middle(c);
  let d = length(max(max(R.plaza.xy - p, p - R.plaza.zw), vec2f(0.0)));
  return 1.0 - R.orbs.z * 0.85 * (1.0 - smoothstep(80.0, 480.0, d));
}

// A tower's neon (the neon city): a colour of its own, or none (some towers stay dark).
fn neonOf(c: vec2i) -> vec3f { return neonHue(c) * plazaCalm(c); }
fn neonHue(c: vec2i) -> vec3f {
  let k = hash1(vec2f(c) * 3.3 + 2.0);
  if (k > 0.62) { return vec3f(0.0); }
  let pick = floor(hash1(vec2f(c) * 5.1 + 7.0) * 5.0);
  var col = vec3f(1.0, 0.08, 0.55);                                   // magenta
  if (pick == 1.0) { col = vec3f(0.05, 0.8, 1.0); }                   // cyan
  if (pick == 2.0) { col = vec3f(0.55, 0.15, 1.0); }                  // violet
  if (pick == 3.0) { col = vec3f(1.0, 0.45, 0.05); }                  // amber
  if (pick == 4.0) { col = vec3f(1.0, 0.06, 0.12); }                  // red
  return col;
}

// Neon starting: a tube at its moment blinks a few times before it holds (by the song's clock, so it's the same every
// time).
fn starting(since: f32, seed: f32) -> f32 {
  if (since <= 0.0) { return 0.0; }
  if (since > 0.22) { return 1.0; }
  return step(0.45, hash1(vec2f(floor(R.modelCol.w * 40.0), seed)));
}

// A tower's neon tubes, up its corners and round its roof, and a band every eight storeys on some: the light of the
// tube seen across a pixel's footprint (so a far one is a thin even line, never a sparkle), and its glow on the wall.
fn neonTubes(c: vec2i, hgt: f32, along: f32, a0: f32, a1: f32, y: f32, fw: f32) -> vec3f {
  let col = neonOf(c);
  if (hgt < 9.0 || dot(col, col) == 0.0) { return vec3f(0.0); }
  let on = starting(lightsSince(middle(c)) - hash1(vec2f(c) * 1.7) * 0.3, f32(c.x) * 7.0 + f32(c.y));
  if (on <= 0.0) { return vec3f(0.0); }
  let w = max(fw, 0.06);
  var d = min(along - a0, a1 - along);
  d = min(d, hgt - 0.35 - y);
  if (hash1(vec2f(c) * 9.7) < 0.5) { d = min(d, abs(fract(y / 8.0 + 0.5) - 0.5) * 8.0); }
  let tube = exp(-d * d / (w * w)) * 0.06 / w;
  let spill = exp(-d / 0.5) * 0.06;
  // (in the drop, flaring as each note reaches the tower, as it leaps)
  let flare = select(1.0, 1.0 + 2.5 * danceHeard(middle(c)), danceOn());
  return col * (tube * 9.0 + spill) * on * flare;
}

// --- the dystopia's architecture ------------------------------------------------------------------------------
// In the neon city the towers grow what a city built upwards grows, out of themselves as the lights reach them: a
// glazed pod of three to five storeys cantilevered out over the street; skybridges, each half growing out from its
// tower to meet the other's over the middle of the road; and a mast on the roof, drawn by the beam (worldBeam). Each
// stays inside its own block (out over the road only as far as the road's middle), so the grid walk finds it in the
// block it belongs to.

// How far a tower has grown its additions (0..1): from when the lights reach it, a little after its neon.
fn grown(c: vec2i) -> f32 {
  if (!neonCity() || unitAt(c) > 0.0) { return 0.0; }        // (none on verse 3's die)
  return smoothstep(0.1, 0.75, lightsSince(middle(c)) - hash1(vec2f(c) * 1.7) * 0.3);
}

// A skybridge's own number, the same from the towers at both its ends: the road it crosses and the block along it.
fn bridgeKey(c: vec2i, k: i32) -> vec2f {
  let onX = k < 3;
  let line = select(c.y, c.x, onX) + select(0, 1, ((k - 1) & 1) == 1);
  return vec2f(f32(line), f32(select(c.x, c.y, onX))) + select(vec2f(0.0, 500.0), vec2f(0.0), onX);
}

// Addition k of tower c (height h, footprint l, grown g): 0, its pod; 1 to 4, half a skybridge on its -x, +x, -z or
// +z side; 5, its mast. As a box (lo, hi), or an empty one (lo.x > hi.x) where there's none.
// (in the drop, where the towers dance, each placed by the tower's height as planned, so a pod stays on its storeys and
// a skybridge stays put while the roofs leap)
const PARTS = 5;                                // (the mast, k 5, is the beam's)
fn part(c: vec2i, h0: f32, l0: vec4f, g: f32, k: i32) -> array<vec3f, 2> {
  let none = array<vec3f, 2>(vec3f(1.0), vec3f(0.0));
  let h = select(h0, planHeight(c), danceOn());
  let fc = vec2f(c);
  // (the building's own footprint at the part's height, set back as it may be)
  let m = massOf(c, block(c));
  if (k == 0) {
    let s = hash1(fc * 6.7 + 3.0);
    if (h < 18.0 || s > 0.55) { return none; }
    let hp = 3.0 + floor(hash1(fc * 4.9 + 6.0) * 3.0);
    let y0 = 13.0 + floor(hash1(fc * 2.9 + 1.0) * max(h - 14.0 - hp, 1.0));
    let l = footAt(m, y0 + hp);
    if (footAt(m, y0).x != l.x) { return none; }               // (not across a setback)
    var lo = vec3f(l.x, y0, l.y);
    var hi = vec3f(l.z, y0 + hp, l.w);
    // out over the road on one side, or both sides along one axis; set in from the walls across it
    let both = s < 0.2;
    let pos = hash1(fc * 1.9 + 2.0) < 0.5;
    if (hash1(fc * 8.3) < 0.5) {
      if (both || !pos) { lo.x -= (road(c.x) - 0.3) * g; }
      if (both || pos) { hi.x += (road(c.x + 1) - 0.3) * g; }
      lo.z += 0.6; hi.z -= 0.6;
    } else {
      if (both || !pos) { lo.z -= (road(c.y) - 0.3) * g; }
      if (both || pos) { hi.z += (road(c.y + 1) - 0.3) * g; }
      lo.x += 0.6; hi.x -= 0.6;
    }
    return array<vec3f, 2>(lo, hi);
  }
  if (k == 5) {
    if (h < 25.0 || hash1(fc * 7.7 + 1.0) > 0.5) { return none; }
    let tb = massTop(m);
    let pr = roofItem(c, tb[0], tb[1], 0, facadeOf(c, block(c).y, h, -1).kind);
    let m = (pr[0].xz + pr[1].xz) * 0.5;
    let tall = (6.0 + 12.0 * hash1(fc * 3.7)) * g;
    return array<vec3f, 2>(vec3f(m.x - 0.17, pr[1].y, m.y - 0.17), vec3f(m.x + 0.17, pr[1].y + tall, m.y + 0.17));
  }
  // a skybridge's half, across the road on side k - 1; both halves pick it by the road and the block along it
  let sd = k - 1;
  let onX = sd < 2;
  let pos = (sd & 1) == 1;
  let line = select(c.y, c.x, onX) + select(0, 1, pos);
  let q = bridgeKey(c, k);
  if (hash1(q * 3.1 + 0.7) > 0.35) { return none; }
  let yb = 15.0 + 3.0 * floor(hash1(q * 5.3) * 3.0);
  if (h < yb + 3.0) { return none; }
  let sgn = select(-1, 1, pos);
  let across = c + select(vec2i(0, sgn), vec2i(sgn, 0), onX);
  if (select(block(across).x, planHeight(across), danceOn()) < yb + 3.0) { return none; }
  let l = footAt(m, yb + 1.8);
  let C = R.map.x;
  let edge = f32(line) * C;
  let k2 = hash1(q * 7.1);
  if (onX) {
    let zc = mix(l.y + 1.3, l.w - 1.3, k2);
    let x0 = select(l.x, l.z, pos);
    let x1 = x0 + (edge - x0) * g;
    return array<vec3f, 2>(vec3f(min(x0, x1), yb, zc - 0.9), vec3f(max(x0, x1), yb + 1.8, zc + 0.9));
  }
  let xc = mix(l.x + 1.3, l.z - 1.3, k2);
  let z0 = select(l.y, l.w, pos);
  let z1 = z0 + (edge - z0) * g;
  return array<vec3f, 2>(vec3f(xc - 0.9, yb, min(z0, z1)), vec3f(xc + 0.9, yb + 1.8, max(z0, z1)));
}

// The Model as a ray sees it: its point and its halo, if the ray passes it before `far`. In a reflection, the Model's
// own image in the glass or the wet road, ray traced.
fn modelSeen(ro: vec3f, rd: vec3f, far: f32) -> vec3f {
  if (modelPower() <= 0.0) { return vec3f(0.0); }
  let m = modelPos() - ro;
  let s0 = dot(m, rd);
  if (s0 <= 0.0 || s0 > far) { return vec3f(0.0); }
  let h2 = max(dot(m, m) - s0 * s0, 0.0);
  return R.modelCol.rgb * (6.0 * exp(-h2 / 0.008) + 0.4 * exp(-h2 / 0.2));
}

// --- Whitted's spheres -----------------------------------------------------------------------------------------
// The plaza's two floodlights, on masts at its sides: cool white, so the checkerboard's red and yellow read under the
// Model's green; their light, and its shadows of the spheres (the glass's lighter), on the floor.
const FLOODS = array<vec3f, 2>(vec3f(147.0, 13.0, -141.0), vec3f(175.0, 13.0, -159.0));
const FLOOD_COL = vec3f(0.85, 0.9, 1.0);
fn floodE(p: vec3f, n: vec3f) -> vec3f {
  if (R.plaza.x >= R.plaza.z) { return vec3f(0.0); }
  var e = vec3f(0.0);
  for (var i = 0; i < 2; i++) {
    let L = FLOODS[i] - p;
    let d2 = dot(L, L);
    let l = L * inverseSqrt(d2);
    var k = 160.0 * max(dot(n, l), 0.0) / d2;
    let d = sqrt(d2);
    let ta = orbHit(p, l, R.orbA);
    if (ta > 0.0 && ta < d) { k *= 0.4; }
    let tb = orbHit(p, l, R.orbB);
    if (tb > 0.0 && tb < d) { k = 0.0; }
    e += FLOOD_COL * k;
  }
  return e;
}
// the floodlights' lamps as a ray passes them, in a reflection
fn floodsSeen(ro: vec3f, rd: vec3f) -> vec3f {
  if (R.plaza.x >= R.plaza.z || lampOn() > 0.0) { return vec3f(0.0); }
  var e = vec3f(0.0);
  for (var i = 0; i < 2; i++) {
    let m = FLOODS[i] - ro;
    let s0 = dot(m, rd);
    if (s0 > 0.0) { e += FLOOD_COL * 3.0 * exp(-max(dot(m, m) - s0 * s0, 0.0) / 0.02); }
  }
  return e;
}

// In the plaza, Turner Whitted's picture of 1980, the first ray-traced one: a glass sphere and a mirror sphere over a
// checkerboard. Kinds 10 (glass) and 11 (mirror).

// Where a ray from outside first meets sphere s (centre, radius), or -1.
fn orbHit(ro: vec3f, rd: vec3f, s: vec4f) -> f32 {
  if (s.w <= 0.0) { return -1.0; }
  let o = ro - s.xyz;
  let b = dot(o, rd);
  let c = dot(o, o) - s.w * s.w;
  let disc = b * b - c;
  if (disc < 0.0) { return -1.0; }
  let t = -b - sqrt(disc);
  return select(-1.0, t, t > 1e-4);
}

// The nearer of the two spheres a ray meets before `far`: (t, which: 0 glass, 1 mirror), or t < 0.
fn orbsHit(ro: vec3f, rd: vec3f, far: f32) -> vec2f {
  if (!feat(F_ORBS)) { return vec2f(-1.0, 0.0); }
  let ta = orbHit(ro, rd, R.orbA);
  let tb = orbHit(ro, rd, R.orbB);
  var best = vec2f(-1.0, 0.0);
  if (ta > 0.0 && ta < far) { best = vec2f(ta, 0.0); }
  if (tb > 0.0 && tb < far && (best.x < 0.0 || tb < best.x)) { best = vec2f(tb, 1.0); }
  return best;
}

// The first thing a ray meets: kind 0, nothing (the sky); 1, the ground; 2, a building; 3, a plant room on a roof.
// (detail: the roofs' things too; only the camera's own rays look for them, the others' walks kept lean. The street's
// trees, cars, lamps and signals, which only the camera's rays meet too, are drawn after the walk: thingVs.)
var<private> traceSteps: f32;                       // (for checks: the blocks a walk did the work of, and passed over)
var<private> traceSkips: f32;
fn trace(ro: vec3f, rd: vec3f, far: f32, steps: i32, detail: bool) -> Hit {
  var hit: Hit;
  hit.t = far;
  hit.kind = 0;
  let C = R.map.x;
  let tp = ceiling();
  let inv = recip(rd);
  var c = vec2i(floor(ro.xz / C));
  let up = rd.xz > vec2f(0.0);
  let st = select(vec2i(-1), vec2i(1), up);
  let dt = abs(vec2f(C) * inv.xz);
  var tm = ((vec2f(c) + select(vec2f(0.0), vec2f(1.0), up)) * C - ro.xz) * inv.xz;
  var t0 = 0.0;
  let tg = select(1e9, -ro.y * inv.y, rd.y < 0.0);
  // (shadow.wgsl's tallest: where the ray passes over everything in a group of blocks, on past it; over everything in a
  // block, none of the block's work)
  let skip = !off(65536u);
  let origin = tallOrigin();
  var gEnd = -1.0;
  for (var i = 0; i < steps; i++) {
    var t1 = min(tm.x, tm.y);
    if (skip && t0 >= gEnd) {
      let gw = vec2i(floor(vec2f(c - origin) / f32(TALL_GROUP)));
      let glo = vec2f(origin + gw * TALL_GROUP) * C;
      let gt = (select(glo, glo + f32(TALL_GROUP) * C, up) - ro.xz) * inv.xz;
      gEnd = min(gt.x, gt.y);
      let yg = ro.y + rd.y * min(gEnd, far);
      if (min(ro.y + rd.y * t0, yg) > tallestGroup(gw)) {
        if (gEnd > far || (rd.y >= 0.0 && yg > tp)) { return hit; }
        t0 = gEnd;
        if (feat(F_DEBUG)) { traceSkips += 1.0; }
        let cn = vec2i(floor((ro.xz + rd.xz * (gEnd + 1e-3)) / C));
        // (the ray's budget of steps spent on every block it passed, as the walk cell by cell would have: a reflection's
        // look far across the city stops where it always did)
        i += max(abs(cn.x - c.x) + abs(cn.y - c.y), 1) - 1;
        c = cn;
        tm = ((vec2f(c) + select(vec2f(0.0), vec2f(1.0), up)) * C - ro.xz) * inv.xz;
        continue;
      }
    }
    // (a block looked up only where the ray's as low as its tallest thing: its ground, if the ray comes down to it there,
    // is no higher. The street's trees and cars, drawn after the walk now (thingVs), no longer hold a ray in every block
    // it crosses below 3 units: at the plaza's level and along the streets, 0.1 to 0.4 ms of a 4K frame.)
    let lowY = min(ro.y + rd.y * t0, ro.y + rd.y * min(t1, far));
    if (!skip || lowY <= tallest(c)) {
    if (feat(F_DEBUG)) { traceSteps += 1.0; }
    let rec = cellOf(c);
    let b = rec.b.xy;
    if (b.x > 0.0 && !recFlag(rec, REC_HOLLOW)) {
      let l = rec.lot;
      let lo = vec3f(l.x, 0.0, l.y);
      let hi = vec3f(l.z, b.x, l.w);
      var bx = box(ro, inv, rd, lo, hi);
      var kind = 2;
      var sub = 0;
      var blo = lo;
      var bhi = hi;
      let yA = ro.y + rd.y * t0;
      let yB = ro.y + rd.y * min(t1, far);
      let items = detail && max(yA, yB) > b.x && min(yA, yB) < b.x + 2.0 && !off(4u);
      if (bx.t < 1e8 || items) {
        // the building's boxes (the nearest of them, if the ray meets the block's at all), and what
        // stands on its roof (if the ray passes through the band over it they stand in)
        let m = recMass(rec);
        if (m.n > 1 && bx.t < 1e8 && !off(8u)) {
          bx.t = 1e9;
          for (var k = 0; k < m.n; k++) {
            let e = massBox(m, k);
            let bk = box(ro, inv, rd, e[0], e[1]);
            if (bk.t < bx.t) { bx = bk; sub = k; blo = e[0]; bhi = e[1]; }
          }
        }
        let tb = massTop(m);
        if (items && !recFlag(rec, REC_UNIT)) {
          for (var k = 0; k < 4; k++) {
            let e = roofItem(c, tb[0], tb[1], k, 0);
            if (e[0].x < e[1].x) {
              var bi: Box;
              if (k == 1) { bi = tankHit(ro, rd, inv, e[0], e[1]); } else { bi = box(ro, inv, rd, e[0], e[1]); }
              if (bi.t < bx.t) { bx = bi; kind = 3; sub = k; blo = e[0]; bhi = e[1]; }
            }
          }
        }
      }
      // the neon city's pods and skybridges (kinds 4 to 8), none lower than 13 units: only looked for where the ray is
      // that high in this block
      if (b.x >= 15.0 && max(yA, yB) > 13.0 && min(yA, yB) < b.x) {
        if (rec.b.w > 0.0) {
          for (var k = 0; k < PARTS; k++) {
            let e = partOf(c, rec, k);
            if (e[0].x < e[1].x) {
              let be = box(ro, inv, rd, e[0], e[1]);
              if (be.t < bx.t) { bx = be; kind = 4 + k; blo = e[0]; bhi = e[1]; }
            }
          }
        }
      }
      if (bx.t < tg && bx.t < 1e8) {
        hit.t = bx.t; hit.kind = kind; hit.c = c; hit.h = bhi.y; hit.mat = b.y; hit.lo = blo;
        hit.hi = bhi; hit.n = bx.n; hit.sub = select(sub, 0, kind >= 4);
        return hit;
      }
    }
    if (tg >= t0 && tg <= t1) {
      hit.t = tg; hit.kind = 1; hit.n = vec3f(0.0, 1.0, 0.0); hit.c = c;
      return hit;
    }
    }
    if ((rd.y >= 0.0 && ro.y + rd.y * t1 > tp) || t1 > far) { return hit; }
    if (tm.x < tm.y) { c.x += st.x; tm.x += dt.x; } else { c.y += st.y; tm.y += dt.y; }
    t0 = t1;
  }
  return hit;
}

// The sun's light at a point: 0 behind a building, softened where the ray towards the sun only just clears a roof.
// Walked cell by cell for the first NEAR units across (shadow.wgsl), so a shadow is sharp where it meets what casts it;
// past that, the shadow map's.
fn sunlit(ro: vec3f) -> f32 {
  let rd = sunDir();
  if (rd.y <= 0.0) { return 0.0; }
  let C = R.map.x;
  let tp = top();
  let inv = recip(rd);
  var c = vec2i(floor(ro.xz / C));
  let up = rd.xz > vec2f(0.0);
  let st = select(vec2i(-1), vec2i(1), up);
  let dt = abs(vec2f(C) * inv.xz);
  var tm = ((vec2f(c) + select(vec2f(0.0), vec2f(1.0), up)) * C - ro.xz) * inv.xz;
  var lit = 1.0;
  var t0 = 0.0;
  // (the walk's reach along the ray: as far as NEAR units across, with the map's to follow; or, the map off, no further
  // than 200 units: a low sun's shadow rays run nearly level across a hundred blocks, and the shadows of towers further
  // off than that are lost in the haze anyway)
  let mapped = sunAcross().z > 0.0 && !off(16384u);
  let reach = select(200.0, NEAR / length(rd.xz), mapped);
  // (the map's answer first, where the walk can't rise clear of the roofs before it ends (a cell beyond its reach): in
  // the map's shadow, nothing the walk finds could light the point, so it isn't made. At dawn, with long shadows over the
  // streets, the walk was 0.8 to 1.5 ms of a 4K frame.)
  var far = -1.0;
  if (mapped && !off(16777216u) && ro.y + rd.y * (reach + 2.0 * C / length(rd.xz)) < tp) {
    far = sunFar(ro);
    if (far <= 0.0) { return 0.0; }
  }
  var tIn = 0.0;
  var cleared = false;
  for (var i = 0; i < 96; i++) {
    if (select(min(tm.x, tm.y), tIn, mapped) > reach) { break; }
    // (a street tree's shadow, dappled, or a car's)
    if (!off(2u) && i < 2 && ro.y + rd.y * t0 < 3.0) {
      let th = thingsHit(ro, rd, inv, c, max(t0, 0.01), min(tm.x, tm.y), true);
      if (th.t < 1e8) { lit = min(lit, 0.3); }
    }
    t0 = min(tm.x, tm.y);
    // (the block as worked out once a frame: shadow.wgsl's cellOf)
    let rec = cellOf(c);
    let b = rec.b.xy;
    if (b.x > ro.y + 0.0) {
      // (each of the building's boxes in turn)
      var m: Mass;
      m.n = 1; m.f0 = rec.lot; m.t0 = b.x;
      if (!off(2048u)) {
        // (only if the block's whole box would shadow the point)
        let l = m.f0;
        let ta = (l.xy - ro.xz) * inv.xz;
        let tc = (l.zw - ro.xz) * inv.xz;
        let tn = max(min(ta.x, tc.x), min(ta.y, tc.y));
        let tf = min(max(ta.x, tc.x), max(ta.y, tc.y));
        if (tn <= tf && tf > 0.0 && ro.y + rd.y * max(tn, 0.0) < b.x + 0.035 * max(tn, 0.3) && !off(64u)) { m = recMass(rec); }
        else { m.n = 0; }
      }
      for (var k = 0; k < m.n; k++) {
        let f = select(select(m.f0, m.f1, k == 1), m.f2, k == 2);
        let top = select(select(m.t0, m.t1, k == 1), m.t2, k == 2);
        if (top <= ro.y) { continue; }
        let ta = (f.xy - ro.xz) * inv.xz;
        let tc = (f.zw - ro.xz) * inv.xz;
        let tn = max(min(ta.x, tc.x), min(ta.y, tc.y));
        let tf = min(max(ta.x, tc.x), max(ta.y, tc.y));
        if (tn <= tf && tf > 0.0) {
          let t = max(tn, 0.0);
          let clear = ro.y + rd.y * t - top;               // how far above the roof the ray passes
          if (clear < 0.0) { return 0.0; }
          lit = min(lit, clear / (0.035 * max(t, 0.3)));
        }
      }
    }
    let t1 = min(tm.x, tm.y);
    if (ro.y + rd.y * t1 > tp) { cleared = true; break; }
    if (tm.x < tm.y) { c.x += st.x; tm.x += dt.x; } else { c.y += st.y; tm.y += dt.y; }
    tIn = t1;
  }
  if (mapped && !cleared) {
    if (far < 0.0) { far = sunFar(ro); }
    lit = min(lit, far);
  }
  return smoothstep(0.0, 1.0, lit);
}

// (the heights the sky's openness looks at: the heights map's (shadow.wgsl), or, the maps off, each block's worked out)
fn skySeen(p: vec2f, c0: vec2i, m0: Mass, own: bool) -> f32 {
  if (!off(16384u)) { return mapHeight(p); }
  return heightSeen(p, c0, m0, own);
}

// How much of the sky a point sees: in a few directions (four ways at three distances for a roof, three and three for a
// wall), the highest angle the buildings round it rise to; its own block as its boxes, so a setback's terrace sees the
// sky its tower leaves it.
fn openSky(p: vec3f, n: vec3f) -> f32 {
  let c0 = vec2i(floor(p.xz / R.map.x));
  let own = !off(32u);
  var m0: Mass;
  if (own && off(16384u)) { m0 = massOf(c0, block(c0)); }
  if (n.y > 0.5) {
    var v = 0.0;
    for (var k = 0; k < 4; k++) {
      let a = f32(k) * PI * 0.5 + 0.39;
      let d = vec2f(cos(a), sin(a));
      var m = 0.0;
      var dist = 2.2;
      for (var j = 0; j < 3; j++) {
        m = max(m, (skySeen(p.xz + d * dist, c0, m0, own) - p.y) / dist);
        dist *= 3.3;
      }
      v += 1.0 / (1.0 + m * m);
    }
    return v * 0.25;
  }
  var v = 0.0;
  var wsum = 0.0;
  for (var k = 0; k < 3; k++) {
    let a = (f32(k) - 1.0) * 0.9;
    let d = vec2f(n.x * cos(a) - n.z * sin(a), n.x * sin(a) + n.z * cos(a));
    var m = 0.0;
    var dist = 2.2;
    for (var j = 0; j < 3; j++) {
      m = max(m, (skySeen(p.xz + n.xz * 0.05 + d * dist, c0, m0, own) - p.y) / dist);
      dist *= 3.3;
    }
    let al = atan(m);
    let w = cos(a);
    v += w * (1.0 - (2.0 * al + sin(2.0 * al)) / PI);
    wsum += w;
  }
  return v / wsum;
}

fn skyLight(n: vec3f) -> vec3f {
  if (n.y > 0.5) { return amb[0].rgb; }
  if (n.x > 0.5) { return amb[1].rgb; }
  if (n.x < -0.5) { return amb[2].rgb; }
  if (n.z > 0.5) { return amb[3].rgb; }
  return amb[4].rgb;
}

// What the ground and the buildings send back into the parts of the sky they hide: sunlit and skylit surfaces of a
// quarter albedo, on average half in shadow.
fn bounce() -> vec3f { return (sunLight() * max(sunDir().y, 0.0) * 0.5 + amb[0].rgb) * 0.22; }

// The Model's light, where it's shading (shade sets these; the reflections' quick look leaves them off): a point of
// light, falling off as the square of the distance, and shadowed.
var<private> here: vec3f;
var<private> modelVis: f32;
var<private> fillOn: f32;

fn modelE(n: vec3f) -> vec3f {
  if (modelVis <= 0.0) { return vec3f(0.0); }
  let L = modelPos() - here;
  let d2 = dot(L, L);
  return R.modelCol.rgb * modelPower() * max(dot(n, L), 0.0) * inverseSqrt(d2) / (d2 + 0.3) * modelVis;
}

// The old pipeline's lamp, while the city is rebuilt: one direction, and a little light all round, so flat faces read.
fn fillE(n: vec3f) -> vec3f {
  return vec3f(0.55, 0.62, 0.75) * R.fill.w * fillOn * (max(dot(n, R.fill.xyz), 0.0) + 0.2);
}

// Whether the Model sees a point: a ray traced towards it, stopped by the buildings between.
fn seesModel(ro: vec3f) -> f32 {
  let L = modelPos() - ro;
  let dist = length(L);
  let h = trace(ro, L / dist, dist, 64, false);
  if (h.kind >= 2 && h.t < dist - 0.05) { return 0.0; }
  return orbsLet(ro, L / dist, dist);
}

// How much of the Model's light reaches a point past the spheres: none behind the mirror; behind the glass, the light
// the sphere caught gathered into a smaller disc (a ball lens, its focus half a radius beyond its far side), so a
// bright caustic in the middle of a shadow, then spreading out past the focus.
fn orbsLet(ro: vec3f, rd: vec3f, dist: f32) -> f32 {
  if (orbHit(ro, rd, R.orbB) > 0.0 && orbHit(ro, rd, R.orbB) < dist) { return 0.0; }
  let s = R.orbA;
  let ta = orbHit(ro, rd, s);
  if (ta <= 0.0 || ta >= dist || length(modelPos() - s.xyz) < s.w) { return 1.0; }
  // along the axis from the Model through the sphere's centre: how far past the centre the point is, and off the axis
  let ax = normalize(s.xyz - modelPos());
  let d = dot(ro - s.xyz, ax);
  let off = length(ro - s.xyz - ax * d);
  let f = 1.5 * s.w;
  let beam = max(s.w * abs(d - f) / f, s.w * 0.06);
  return (s.w * s.w) / (beam * beam) * 0.85 * exp(-2.0 * off * off / (beam * beam));
}

// (the city pass's photo grade: the shadows lit by a bluer sky and less of the sunlit ground's warmth, as a
// photograph's shadows are)
fn skyFill() -> vec3f { return vec3f(0.84, 0.95, 1.18); }
fn bounceFill() -> f32 { return 0.72; }
fn diffuse(n: vec3f, albedo: vec3f, sun: f32, open: f32) -> vec3f {
  var e = sunLight() * max(dot(n, sunDir()), 0.0) * sun + skyLight(n) * skyFill() * open + bounce() * bounceFill() * (1.0 - open)
    + modelE(n) + fillE(n);
  if (abs(n.y) < 0.5) { e += bounce() * bounceFill() * 0.5; }   // a wall sees the ground below it too
  return albedo / PI * e;
}

// A pattern of pulses (each `on` wide in a period of 1, centred) averaged over a window of width w round x: the
// facade's windows filtered to the pixel's footprint, so at a distance they settle to their average, never shimmer.
fn pulseInt(x: f32, on: f32) -> f32 { return floor(x) * on + clamp(fract(x) - (0.5 - on * 0.5), 0.0, on); }
fn pulses(x: f32, on: f32, w: f32) -> f32 {
  if (w < 1e-4) { return select(0.0, 1.0, abs(fract(x) - 0.5) < on * 0.5); }
  return (pulseInt(x + w * 0.5, on) - pulseInt(x - w * 0.5, on)) / w;
}

fn ggx(n: vec3f, v: vec3f, l: vec3f, a: f32) -> f32 {
  let h = normalize(v + l);
  let nh = max(dot(n, h), 0.0);
  let a2 = a * a;
  let d = nh * nh * (a2 - 1.0) + 1.0;
  return a2 / (PI * d * d) * max(dot(n, l), 0.0) / (4.0 * max(dot(n, v), 0.05) * max(dot(n, l), 0.05));
}

fn fresnel(f0: f32, c: f32) -> f32 { return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }

struct Style { wall: vec3f, glassW: f32, glassH: f32, bay: f32, tint: vec3f, f0: f32 };

fn style(c: vec2i, mat: f32) -> Style {
  let h = hash1(vec2f(c) * 7.3 + 1.1);
  let k = hash1(vec2f(c) * 3.1 + 5.7);
  var st: Style;
  st.tint = vec3f(1.0);
  st.f0 = 0.1;                                  // office glass is coated: it mirrors more than plain glass
  if (mat > 0.5 || h < 0.22) {                 // stone: sandstone or brick, small windows
    st.wall = select(vec3f(0.36, 0.15, 0.09), vec3f(0.55, 0.43, 0.3), k < 0.6) * (0.85 + 0.3 * hash1(vec2f(c) + 9.0));
    st.glassW = 0.42; st.glassH = 0.5; st.bay = 0.95;
    st.f0 = 0.07;
  } else if (h < 0.55) {                        // a glass tower: curtain wall, thin mullions
    st.wall = vec3f(0.07, 0.08, 0.09);
    st.glassW = 0.9; st.glassH = 0.86; st.bay = 1.25;
    st.tint = select(select(vec3f(0.62, 0.78, 0.8), vec3f(0.8, 0.66, 0.5), k < 0.3), vec3f(0.66, 0.7, 0.76), k > 0.7);
    st.f0 = 0.16;
  } else if (h < 0.8) {                         // concrete offices
    st.wall = vec3f(0.42, 0.41, 0.38) * (0.85 + 0.3 * k);
    st.glassW = 0.58; st.glassH = 0.56; st.bay = 1.05;
  } else {                                      // white bands, ribbon windows
    st.wall = vec3f(0.62, 0.62, 0.6);
    st.glassW = 1.0; st.glassH = 0.48; st.bay = 1.0;
    st.tint = vec3f(0.6, 0.66, 0.7);
  }
  return st;
}

// --- the shading ------------------------------------------------------------------------------------------------

// How much light gets through the haze between two points: the haze thickest at the ground and thinning with height
// (by e every 120 units, about 360 metres), so a view across the streets fades and a view down from above stays clear.
fn through(ro: vec3f, rd: vec3f, t: f32) -> f32 {
  let H = 120.0;
  let dy = rd.y * t;
  var od = R.env.y * exp(-ro.y / H) * t;
  // (as the difference of the two ends' densities: from high up, the city of cities' deeper levels, one of them
  // underflows to 0 where its product with the other's overflow was NaN)
  if (abs(dy) > 1e-3) { od = R.env.y * H * (exp(-ro.y / H) - exp(-(ro.y + dy) / H)) / rd.y; }
  // (clearer air, as a photograph on a good day has it; the far end of an avenue still lost in it)
  return exp(-od * 0.6);
}

// The glass sphere silvered (R.orbs.x, 0 to 1: verse 2's "it doesn't end" one way, hook 2's pull off the mirror the
// other): a front spreading round it from the point facing the mirror sphere, a mirror behind it and glass ahead, its
// edge a seam of light, so it never turns from glass to mirror all at once. n: the point's normal on the glass sphere;
// 1 a mirror.
fn silverFront(n: vec3f) -> f32 {
  let d = R.orbB.xyz - R.orbA.xyz;
  let a = acos(clamp(dot(n, d / max(length(d), 1e-4)), -1.0, 1.0)) / 3.14159265;   // 0 facing the mirror, 1 away
  return a - (R.orbs.x * 1.08 - 0.04);
}
fn silver(n: vec3f) -> f32 {
  if (R.orbs.x <= 0.0 || R.orbs.x >= 1.0 || R.orbB.w <= 0.0) { return select(0.0, 1.0, R.orbs.x > 0.5); }
  return select(0.0, 1.0, silverFront(n) < 0.0);
}
fn silverSeam(n: vec3f) -> f32 {
  if (R.orbs.x <= 0.0 || R.orbs.x >= 1.0 || R.orbB.w <= 0.0) { return 0.0; }
  let e = silverFront(n) / 0.008;
  return exp(-e * e) * smoothstep(0.0, 0.06, R.orbs.x) * (1.0 - smoothstep(0.94, 1.0, R.orbs.x));
}

// A cheap look at what a reflection meets: lit by the sun without a shadow test, the facades as their average.
fn glance(ro: vec3f, rd: vec3f) -> vec3f {
  let h = trace(ro, rd, 300.0, 44, false);
  let o = orbsHit(ro, rd, select(h.t, 1e9, h.kind == 0));
  if (o.x > 0.0) {
    // a sphere: the mirror shows what's round it, the glass what's behind it, both as the night's haze, and the Model
    let s = select(R.orbA, R.orbB, o.y > 0.5);
    let q = ro + rd * o.x;
    let n = normalize(q - s.xyz);
    let r = reflect(rd, n);
    if (o.y > 0.5 || silver(n) > 0.5) { return (haze(r) * 1.5 + modelSeen(q, r, 1e4)) * 0.85; }
    let F = fresnel(0.04, -dot(rd, n));
    return haze(rd) * (1.0 - F) * 0.9 + (haze(r) + modelSeen(q, r, 1e4)) * F + modelSeen(ro, rd, 1e4) * (1.0 - F);
  }
  if (h.kind == 0) {
    if (rd.y < 0.0) { return amb[6].rgb; }
    return skyAt(rd) + modelSeen(ro, rd, 1e4);
  }
  let p = ro + rd * h.t;
  here = p + h.n * 0.02;
  modelVis = select(0.0, 1.0, modelPower() > 0.0);
  let rebuilt = stageOf(h.c) >= 1.0;
  fillOn = select(0.0, 1.0, rebuilt);
  var col: vec3f;
  if (h.kind == 1) {
    col = diffuse(h.n, vec3f(0.1), 0.6, 0.6);
  } else if (h.kind >= TREE) {
    // the city pass's trees and cars, as their average
    col = diffuse(h.n, select(vec3f(0.2), vec3f(0.06, 0.09, 0.03), h.kind == TREE), 0.7, 0.7);
  } else if (h.kind >= 4) {
    // the dystopia's additions, as their average: dark, a pod's lit floors, a bridge's corridor, and their neon
    let lit = select(select(0.0, 0.06, h.kind <= 8), 0.16, h.kind == 4) * R.env.z;
    col = diffuse(h.n, vec3f(0.05), 0.7, 0.7) + vec3f(1.0, 0.5, 0.2) * lit + partNeon(h.c) * 0.05;
  } else {
    let st = style(h.c, h.mat);
    let glass = st.glassW * st.glassH;
    col = diffuse(h.n, st.wall * (1.0 - glass) + vec3f(0.04) * glass, 0.7, 0.7);
    let back = smoothstep(0.0, 0.45, lightsSince(middle(h.c)));
    col = mix(col, diffuse(h.n, vec3f(0.03), 0.7, 0.7), glassAlpha(h.c, h.h));
    col += vec3f(1.0, 0.72, 0.45) * glass * select(R.env.z, back * R.env.z, rebuilt) * 0.06;
    if (neonCity() && h.kind == 2 && abs(h.n.y) < 0.5) {
      let along = select(p.x, p.z, abs(h.n.x) > 0.5);
      col += neonTubes(h.c, h.h, along, select(h.lo.x, h.lo.z, abs(h.n.x) > 0.5), select(h.hi.x, h.hi.z, abs(h.n.x) > 0.5), p.y, 0.15);
    }
  }
  let fog = through(ro, rd, h.t);
  return col * fog + amb[6].rgb * (1.0 - fog) + modelSeen(ro, rd, h.t);
}

// What a ray meets among the spheres and after them: off the mirror (and off the two of them, back and forth, up to
// eight times), in and out of the glass, bent each way (Snell; never trapped inside a sphere), with the little the glass
// reflects as a quick look round; the Model wherever the ray passes it, inside the glass too; and then the city, fully
// shaded at the first or second sphere, a quick look deeper in. (Nothing stands between a sphere and the camera's ray,
// which the first pass made sure of, or between the two spheres, out in the open plaza.)
// (its bounces: what they add, how they tint what's seen after them, and the ray that leaves the spheres; which sphere it
// leaves, 0 or 1)
struct Bounced { add: vec3f, tint: vec3f, ro: vec3f, rd: vec3f, n: i32, orb: u32 };
fn orbPath(ro0: vec3f, rd0: vec3f) -> vec3f {
  let b = orbBounces(ro0, rd0);
  if (b.n > 2) { return b.add + b.tint * glance(b.ro, b.rd); }
  return b.add + b.tint * seenFrom(b.ro, b.rd);
}
fn orbBounces(ro0: vec3f, rd0: vec3f) -> Bounced {
  var ro = ro0;
  var rd = rd0;
  var tint = vec3f(1.0);
  var add = vec3f(0.0);
  var bounces = 0;
  var orb = 0u;
  for (var i = 0; i < 8; i++) {
    let o = orbsHit(ro, rd, 1e9);
    if (o.x < 0.0) { break; }
    bounces = i + 1;
    orb = select(0u, 1u, o.y > 0.5);
    add += tint * modelSeen(ro, rd, o.x);
    if (i > 0) { add += tint * floodsSeen(ro, rd); }
    let s = select(R.orbA, R.orbB, o.y > 0.5);
    let p = ro + rd * o.x;
    let n = normalize(p - s.xyz);
    let r = reflect(rd, n);
    let mirror = select(silver(n), 1.0, o.y > 0.5);
    let F = mix(fresnel(0.04, -dot(rd, n)), 0.9, mirror);
    // (the silvering's front, a seam of light)
    if (o.y < 0.5) { add += tint * silverSeam(n) * vec3f(0.95, 1.0, 1.1) * 1.4 / max(R.env.x, 1e-3); }
    if (F > 0.5) {
      // a mirror: on round it, a little darker each time
      tint *= vec3f(0.86, 0.87, 0.9) * F / 0.9;
      ro = p + n * 1e-3;
      rd = r;
      continue;
    }
    add += tint * F * (haze(r) * 1.5 + modelSeen(p, r, 1e4) + floodsSeen(p, r));
    let ior = select(R.orbs.w, 1.5, R.orbs.w <= 0.0);
    let r1 = refract(rd, n, 1.0 / ior);
    let t2 = -2.0 * dot(r1, p - s.xyz);
    let q = p + r1 * t2;
    let n2 = normalize(q - s.xyz);
    add += tint * (1.0 - F) * modelSeen(p, r1, t2);
    tint *= (1.0 - F) * vec3f(0.93, 0.97, 0.96);
    ro = q + n2 * 1e-3;
    rd = refract(r1, -n2, ior);
  }
  return Bounced(add, tint, ro, rd, bounces, orb);
}

// The city as a ray from a sphere sees it, shaded as the camera's own rays are (the windows, the neon, the wet), its
// own reflections a quick look; filtered coarsely, since a sphere shrinks what it shows.
fn seenFrom(ro: vec3f, rd: vec3f) -> vec3f {
  let h = trace(ro, rd, 600.0, 120, false);
  if (orbsHit(ro, rd, select(h.t, 1e9, h.kind == 0)).x > 0.0) { return glance(ro, rd); }
  if (h.kind == 0) { return mix(haze(rd), sky(rd), smoothstep(-0.005, 0.03, rd.y)) + modelSeen(ro, rd, 1e4); }
  return seenShaded(ro, rd, h);
}
fn seenShaded(ro: vec3f, rd: vec3f, h: Hit) -> vec3f {
  deep = true;
  let r = reflect(rd, h.n);
  var col = shade(ro, rd, h, pixelAngle() * 3.0, select(haze(r), amb[6].rgb, r.y < 0.0) * 1.2);
  deep = false;
  let fog = through(ro, rd, h.t);
  col = col * fog + haze(rd) * (1.0 - fog);
  return murked(ro, rd, h.t, col) + modelSeen(ro, rd, h.t);
}

// The cars' lights on a street at night, as a long exposure draws them: white one way, red the other.
fn trails(p: vec3f, fw: f32, lights: f32) -> vec3f {
  let C = R.map.x;
  var e = vec3f(0.0);
  for (var axis = 0; axis < 2; axis++) {
    let across = select(p.x, p.z, axis == 1);
    let along = select(p.z, p.x, axis == 1);
    let off = (fract(across / C + 0.5) - 0.5) * C;              // from the road's centre line
    let k = i32(floor(across / C + 0.5));
    let s = road(k);
    if (abs(off) > s) { continue; }
    let id = f32(k) + f32(axis) * 31.0;
    let lane = s * 0.45;
    let w = max(0.07, fw);
    let line = exp(-0.5 * pow((abs(off) - lane) / w, 2.0)) * 0.07 / w;
    let dir = select(-1.0, 1.0, off > 0.0);
    let traffic = smoothstep(0.35, 0.75, hash1(vec2f(floor(along / 5.0 - dir * R.env.w * 6.0), id)));
    let col = select(vec3f(1.0, 0.08, 0.03), vec3f(1.0, 0.85, 0.6), off > 0.0);
    e += col * line * (0.3 + 0.7 * traffic);
  }
  return e * lights * 6.0;
}

// A wave's front as it crosses the ground: a line of the Model's light, fading as it spreads.
fn fronts(xz: vec2f) -> vec3f {
  if (!verse2()) { return vec3f(0.0); }
  let d = length(xz - R.ring.xy);
  var e = 0.0;
  for (var k = 0; k < 4; k++) {
    let r = waveR(k);
    if (r > 0.0) { let x = (d - r) / R.ring.w; e += exp(-x * x) * exp(-r / 220.0); }
  }
  return R.modelCol.rgb * e * 0.6;
}

// The flat faces of the second wave, and the test checker of the third: the old pipeline's pictures.
fn flat(n: vec3f, albedo: vec3f) -> vec3f { return albedo / PI * (modelE(n) + fillE(n)); }

fn checker(p: vec3f, n: vec3f, fw: f32) -> f32 {
  let uv = select(select(p.xy, p.zy, abs(n.x) > 0.5), p.xz, abs(n.y) > 0.5);
  let a = pulses(uv.x * 0.5, 0.5, fw * 0.5);
  let b = pulses(uv.y * 0.5, 0.5, fw * 0.5);
  return a * b + (1.0 - a) * (1.0 - b);
}

// A tower's addition's own neon: its tower's colour, or (a dark tower's) one of the others, so every pod and bridge
// has its tube.
fn partNeon(c: vec2i) -> vec3f {
  let own = neonOf(c);
  if (dot(neonHue(c), neonHue(c)) > 0.0) { return own; }
  return select(vec3f(0.05, 0.8, 1.0), vec3f(1.0, 0.45, 0.05), hash1(vec2f(c) * 2.2) < 0.5) * plazaCalm(c);
}

// A neon tube along a line, seen across a pixel's footprint (d: how far from it), and its glow on the surface.
fn tubeAt(d: f32, fw: f32) -> f32 {
  let w = max(fw, 0.05);
  return exp(-d * d / (w * w)) * 0.06 / w * 9.0 + exp(-abs(d) / 0.4) * 0.06;
}

// The pods, the bridges and the masts. A pod's sides are glazed and bright inside, floor by floor, offices and flats
// as the streets below never are; a bridge's are a lit corridor in a dark frame; their undersides are concrete with a
// grid of downlights; a neon tube runs round each one's lower edges. A mast is dark steel.
fn shadePart(p: vec3f, n: vec3f, rd: vec3f, h: Hit, fw: f32, sun: f32, open: f32, refl: vec3f, lights: f32) -> vec3f {
  let v = -rd;
  if (h.kind == 9) { return diffuse(n, vec3f(0.05, 0.05, 0.055), sun, open); }
  // (a bridge's neon is the bridge's own, the same from both ends)
  var neon = partNeon(h.c);
  if (h.kind >= 5) { neon = NEONS[i32(hash1(bridgeKey(h.c, h.kind - 4) * 2.3) * 4.99)] * plazaCalm(h.c); }
  neon *= starting(lightsSince(middle(h.c)) - 0.25, f32(h.c.x) * 3.0 + f32(h.c.y) * 5.0 + f32(h.kind));
  let detail = clamp(1.0 - fw * 1.2, 0.0, 1.0);
  if (n.y < -0.5) {
    let f = p.xz - h.lo.xz;
    let size = h.hi.xz - h.lo.xz;
    let edge = min(min(f.x, f.y), min(size.x - f.x, size.y - f.y));
    let down = pulses(f.x / 1.5, 0.14, fw / 1.5) * pulses(f.y / 1.5, 0.14, fw / 1.5) * lights;
    return diffuse(n, vec3f(0.12), sun, open) + vec3f(1.0, 0.85, 0.65) * down * 1.6 + neon * tubeAt(edge - 0.12, fw);
  }
  let along = select(p.x, p.z, abs(n.x) > 0.5);
  let a0 = select(h.lo.x, h.lo.z, abs(n.x) > 0.5);
  let a1 = select(h.hi.x, h.hi.z, abs(n.x) > 0.5);
  let y = p.y - h.lo.y;
  let F = fresnel(0.12, dot(n, v));
  var col: vec3f;
  if (h.kind == 4) {
    // a pod: a curtain wall of tall panes on dark mullions, a slab at each floor; behind the glass the floors, most of
    // them lit, the light brightest along the ceiling and falling off down the room, the room's contents dark against it
    let bay = (a1 - a0) / max(1.0, round((a1 - a0) / 0.8));
    let u = (along - a0) / bay;
    let pane = pulses(u, 0.9, fw / bay) * pulses(y - 0.06, 0.82, fw);
    let fl = floor(y);
    let fy = fract(y);
    let on = mix(0.75, select(0.0, 1.0, hash1(vec2f(fl, 2.0) + vec2f(h.c) * 29.0 + n.xz * 3.0) < 0.75), detail) * lights;
    let k = hash1(vec2f(h.c) * 4.4);
    let warm = select(select(vec3f(1.0, 0.5, 0.18), vec3f(0.2, 0.8, 0.9), k < 0.3), vec3f(1.0, 0.3, 0.55), k > 0.85);
    let ceil = 0.2 + 0.8 * smoothstep(0.25, 0.85, fy) + 2.0 * exp(-pow((fy - 0.84) / max(0.035, fw), 2.0)) * min(1.0, 0.035 / max(fw, 0.035));
    let stuff = pulses(u * 2.3 + hash1(vec2f(floor(u * 2.3), fl) + vec2f(h.c)) * 0.6, 0.35, fw * 2.3 / bay) * step(fy, 0.42) * detail;
    let room = warm * on * 0.5 * ceil * (1.0 - 0.8 * stuff);
    col = (room * (1.0 - F) + refl * F) * pane + diffuse(n, vec3f(0.04), sun, open) * (1.0 - pane);
    col += neon * (tubeAt(y - 0.08, fw) + tubeAt(h.hi.y - p.y - 0.08, fw) * 0.6);
  } else {
    // a bridge: its corridor's glazing, lit cool and even, between a deck and a roof
    let band = pulses((y - 0.9) / 1.3 + 0.5, 0.85, fw / 1.3) * step(0.3, along - a0) * step(0.3, a1 - along);
    let mull = pulses((along - a0) / 0.6, 0.9, fw / 0.6);
    let lit = vec3f(0.6, 0.75, 0.9) * 0.45 * lights;
    col = (lit * (1.0 - F) + refl * F) * band * mull + diffuse(n, vec3f(0.06), sun, open) * (1.0 - band * mull);
    col += neon * tubeAt(y - 0.06, fw);
  }
  return col;
}

// The surface's normal where a ray landed (a water tank's drum: its normal round from its axis; landed only knows the
// face of its box).
fn surfaceNormal(p: vec3f, h: Hit) -> vec3f {
  let tank = h.kind == 3 && h.sub == 1;
  if (tank && abs(h.n.y) < 0.5 && p.y > h.lo.y + 0.45) { return normalize(vec3f(p.x - (h.lo.x + h.hi.x) * 0.5, 0.0, p.z - (h.lo.z + h.hi.z) * 0.5)); }
  return h.n;
}

// How much light reaches a point the camera sees, worked out in passes of their own before the shading (the light
// passes, shadow.wgsl), so the shading's kernel stays smaller: the sun's (0 in shadow), the sky's (how much of it the
// point sees); and (modelLightAt) the Model's, 0 where a building stands between, a whole walk through the map in its
// kernel, so in a pass of its own, only while the Model lights the city.
fn lightAt(p: vec3f, n: vec3f, h: Hit) -> vec2f {
  let pe = p + n * 0.01;
  var sun = 0.85;
  // (none on hook 2's spire, h.lo.y above the ground: nothing up there to cast a shadow on it)
  if (R.die.w < 0.5 && h.lo.y < 0.5 && !off(8192u)) { sun = sunlit(pe); }
  // (at night the sky lends next to no light, so how much of it a point sees isn't worth its looks; nor, seen from high
  // above, verse 3's: R.die.w)
  var open = 0.6;
  if (sunDir().y > -0.08 && R.die.w < 0.5 && !off(4096u)) { open = openSky(pe, n); }
  return vec2f(sun, open);
}
fn modelLightAt(p: vec3f, n: vec3f, h: Hit) -> f32 {
  let pe = p + n * 0.01;
  // (a tree's leaves let its light through: no hard shadow on them; the Model's light is a point, and the walls' edges
  // threw squares across the canopies)
  let L = modelPos() - pe;
  // (a branch, not a select: a select makes both its sides, and a tree's pixels walked a shadow ray for nothing)
  if (modelPower() > 0.0 && dot(L, L) < modelPower() * 40.0 && dot(L, n) > 0.0) {
    if (h.kind == TREE) { return 1.0; }
    return seesModel(pe);
  }
  return 0.0;
}

fn shade(ro: vec3f, rd: vec3f, h: Hit, pa: f32, refl: vec3f) -> vec3f {
  let p = ro + rd * h.t;
  let n = surfaceNormal(p, h);
  let fw = h.t * pa / max(abs(dot(rd, n)), 0.25);           // the pixel's footprint on the surface
  let pe = p + n * 0.01;
  // the light reaching it: the light pass's; in what a sphere shows, the sun's shadows, the sky's occlusion and the
  // Model's shadows guessed, too small there to see
  var sun = 0.85;
  var open = 0.6;
  here = pe;
  modelVis = 0.0;
  if (deep) {
    let L = modelPos() - pe;
    if (modelPower() > 0.0 && dot(L, L) < modelPower() * 40.0 && dot(L, n) > 0.0) { modelVis = 1.0; }
  } else if (sunDir().y > -0.08) {
    let lt = textureLoad(lightTex, pix, 0);
    sun = lt.x;
    open = lt.y;
  } else {
    // (the sun down, the light pass isn't run (gfx.js): its answer is lightAt's for every pixel, known without its walks,
    // 0.6 ms of a 4K frame by night. As its half floats hold them.)
    sun = select(0.85009765625, 0.0, R.die.w < 0.5 && h.lo.y < 0.5 && !off(8192u));
    open = 0.60009765625;
  }
  if (!deep && modelPower() > 0.0) { modelVis = textureLoad(modelLightTex, pix, 0).r; }
  // (for checks: the sun's light alone in red, the sky's openness in green)
  if (feat(F_DEBUG) && off(32768u)) { return vec3f(sun, open, 0.0) * 0.5 / max(R.env.x, 1e-3); }
  let v = -rd;
  let C = R.map.x;
  var col = vec3f(0.0);

  // verse 2: how far the city has been rebuilt here
  var lights = R.env.z;
  var stage = 0.0;
  if (verse2()) {
    stage = select(stageOf(h.c), stageAt(p.xz), h.kind == 1);
    if (stage >= 1.0) { lights = 0.0; fillOn = 1.0; }
    let since3 = lightsSince(select(middle(h.c), p.xz, h.kind == 1));
    if (since3 > 0.0) { lights = R.env.z * smoothstep(0.0, 0.45, since3); }
  }
  let glow = select(vec3f(0.0), fronts(p.xz), h.kind == 1);
  if (stage >= 1.0 && stage < 2.0) { return glow; }         // only the vertices: the beam draws them
  if (stage >= 2.0 && stage < 3.0) {
    return flat(n, select(vec3f(0.32), vec3f(0.12), h.kind == 1)) + glow;
  }
  if (stage >= 3.0) {
    let at = select(middle(h.c), p.xz, h.kind == 1);
    if (since(2, at) < R.look2.x) { return flat(n, vec3f(mix(0.06, 0.5, checker(p, n, fw)))) + glow; }
  }

  // (the walls' pipelines, PIXELS 3 and 5, have only walls to shade: the rest's code isn't in their kernels; and the rest's,
  // PIXELS 4 and 6,
  // none)
  if (!wallsOnly() && !groundOnly() && h.kind >= TREE) { return streetThing(p, n, rd, h, fw, sun, open, lights); }

  if (!wallsOnly() && !noGround() && h.kind == 1) {
    // the ground: roads, pavements by the buildings, squares where no building stands
    let c = vec2i(floor(p.xz / C));
    let f = p.xz - vec2f(c) * C;
    let l = lot(c);
    let inRoad = p.x < l.x || p.z < l.y || p.x > l.z || p.z > l.w;
    var albedo = vec3f(0.07, 0.07, 0.075);
    let plaza = inPlaza(p.xz);
    var stone = Stone(vec3f(0.0), -1.0);                           // (water < 0: not paved)
    if (plaza && paved(p.xz)) {
      // hook 2's flagstones
      stone = flagstone(p.xz, fw);
      albedo = stone.albedo;
    } else if (plaza) {
      // the plaza's floor: Whitted's checkerboard, red and yellow, squares of two units
      let a = pulses(p.x * 0.25, 0.5, fw * 0.25);
      let b = pulses(p.z * 0.25, 0.5, fw * 0.25);
      albedo = mix(vec3f(0.5, 0.05, 0.03), vec3f(0.62, 0.5, 0.08), a * b + (1.0 - a) * (1.0 - b));
    } else if (!inRoad && block(c).x <= 0.0) {
      // the parks
      albedo = parkAlbedo(p.xz, l, fw);
    } else if (inRoad) {
      // the streets (facade.wgsl), and the cars' shade on them
      albedo = select(streetAlbedo(p.xz, fw), vec3f(0.1), off(256u));
      if (!off(16u)) { albedo *= carShade(p.xz, c); }
    } else {
      albedo = vec3f(0.26, 0.25, 0.23) * (0.9 + 0.2 * pulses(f.x, 0.94, fw) * pulses(f.y, 0.94, fw));
    }
    // (verse 3: in the die the streets are its substrate, dark, the street lamps out, a faint gold trace down each)
    let dz = select(0.0, dieShare(c), dieOn());
    if (dz > 0.0) { lights *= 1.0 - dz; albedo = mix(albedo, vec3f(0.03, 0.03, 0.035), dz); }
    col = diffuse(n, albedo, sun, open);
    if (dz > 0.0) {
      let a = min(min(f.x, C - f.x), min(f.y, C - f.y));
      col += vec3f(0.9, 0.62, 0.25) * 0.06 * dz * (1.0 - smoothstep(0.0, max(fw, 0.08) + 0.08, a));
    }
    if (dieOn()) { col += rippleLight(p.xz); }
    if (plaza) { col += albedo / PI * floodE(pe, n); }
    // the street lamps at night: sodium light in pools along the pavements, a lamp every 3 units (the city pass: under
    // its lamps, where they stand)
    if (lights > 0.0 && !plaza) {
      col += albedo / PI * lampPools(p.xz) * lights;
    } else if (lights > 0.0 && !plaza) {
      let along = select(p.x, p.z, abs(f.x - C * 0.5) > abs(f.y - C * 0.5));
      let across = min(min(f.x, C - f.x), min(f.y, C - f.y));
      let alongX = abs(f.x - C * 0.5) > abs(f.y - C * 0.5);
      let s = road(i32(floor(select(p.z, p.x, alongX) / C + 0.5)));
      let d = vec2f(fract(along / 3.0 + 0.5) * 3.0 - 1.5, across - (s - 0.25));
      col += albedo / PI * vec3f(1.0, 0.55, 0.2) * lights * 3.0 / (dot(d, d) + 2.2);
    }
    // wet: the sky and the lights in it, sharp in the puddles; on the wet asphalt between them blurred and drawn out
    // towards the eye, as rain on a road draws a light out into a streak; and the Model's own light streaked too
    let wet = wetAt(p.xz);
    if (wet > 0.0) {
      let nb = rippled(p.xz, fw);
      let F = fresnel(0.04, dot(nb, v)) * wet;
      let pud = select(puddle(p.xz), stone.water, stone.water >= 0.0);
      // (the asphalt's sheen patchy, as the water lies thicker or thinner on it; the stone's a little brighter)
      let sheen = (0.18 + 0.25 * noise(p.xz * 2.7 + 9.0) * (1.0 - min(fw * 2.0, 0.5))) * select(1.0, 1.4, stone.water >= 0.0);
      let blurred = select(streaked(pix), refl * 0.6, deep);
      col = mix(col * (1.0 - 0.45 * wet), mix(blurred * sheen, refl, pud), mix(F, F * 0.7 + 0.1, pud));
      if (modelVis > 0.0) {
        let L = modelPos() - here;
        let d2 = dot(L, L);
        col += R.modelCol.rgb * modelPower() / (d2 + 0.3) * ggx(nb, v, L * inverseSqrt(d2), 0.1) * wet * 0.25 * modelVis;
      }
    }
    if (!plaza) {
      if (R.look2.w > 0.0) { col += carStreaks(p, fw, lights); } else { col += trails(p, fw, lights); }
    }
    return col + glow;
  }

  if (!wallsOnly() && !groundOnly() && n.y > 0.5) {
    // a roof: gravel, a parapet round its edge, and solar panels on some
    let f = p.xz - h.lo.xz;
    let size = h.hi.xz - h.lo.xz;
    let edge = min(min(f.x, f.y), min(size.x - f.x, size.y - f.y));
    // (verse 3: a unit of the die, dark until it's lit)
    if (unitAt(h.c) > 0.0) { return diffuse(n, vec3f(0.05, 0.055, 0.06), sun, open) + dieGlow(h.c, f, size); }
    if (!off(512u)) {
      // (a branch: a select would shade every roof pixel as both)
      if (h.kind == 3) { return roofThing(p, n, rd, h, fw, sun, open); }
      return roofTop(p, n, rd, h, fw, sun, open);
    }
    var albedo = vec3f(0.23, 0.22, 0.21) * (0.85 + 0.3 * hash1(vec2f(h.c) * 2.7));
    if (edge < 0.22) { albedo = vec3f(0.36, 0.35, 0.33); }
    let panels = hash1(vec2f(h.c) * 5.9 + 2.0) < 0.3 && edge > 0.7;
    if (panels) {
      let g = pulses(f.x / 0.9, 0.86, fw / 0.9) * pulses(f.y / 1.6, 0.9, fw / 1.6);
      albedo = mix(vec3f(0.3), vec3f(0.025, 0.03, 0.05), g);
      col = diffuse(n, albedo, sun, open);
      let F = fresnel(0.04, dot(n, v)) * g;
      col += F * skyAt(reflect(rd, n)) + sunLight() * sun * ggx(n, v, sunDir(), 0.18) * F;
    } else {
      col = diffuse(n, albedo, sun, open);
    }
    return col;
  }

  if (!wallsOnly() && !groundOnly() && h.kind == 3) { return roofThing(p, n, rd, h, fw, sun, open); }
  if (!wallsOnly() && !groundOnly() && h.kind >= 4) { return shadePart(p, n, rd, h, fw, sun, open, refl, lights); }
  if (restOnly()) { return col; }

  // (verse 3: a building of the die)
  if (unitAt(h.c) > 0.0) { return dieWall(h.c, p.y, fw); }

  // a wall: storeys of windows; the corners and the top solid
  let along = select(p.x, p.z, abs(n.x) > 0.5);
  let a0 = select(h.lo.x, h.lo.z, abs(n.x) > 0.5);
  let a1 = select(h.hi.x, h.hi.z, abs(n.x) > 0.5);
  // (up and down, the blur of the camera's climb in half a frame, as a film's shutter has it: hook 2's rise)
  let fwy = max(fw, R.rush.x * 0.5);
  // the corners rounded a little: near a vertical edge the surface turns towards the side wall, so a corner catches
  // the light of both faces (no narrower than the pixel, so it never sparkles)
  let tangent = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), abs(n.x) > 0.5);
  let rounding = max(0.07, fw);
  let strength = 0.07 / rounding;
  var ns = n;
  if (along - a0 < rounding) { ns = normalize(n - tangent * (1.0 - (along - a0) / rounding) * strength); }
  else if (a1 - along < rounding) { ns = normalize(n + tangent * (1.0 - (a1 - along) / rounding) * strength); }
  // the walls (facade.wgsl): the tower's own, or (verse 2's "alpha") turned to a curtain wall of glass
  var lamplit = vec3f(0.4);
  let ga = glassAlpha(h.c, h.h);
  if (glassOnly()) {
    // (the all-glass walls' pipeline: a curtain wall, and nothing else's code in its kernel)
    col = facadeWall(p, n, rd, h, fw, fwy, sun, open, refl, lights, ns, CURTAIN);
  } else if (!off(128u)) {
    // (the facade, and while verse 2's "alpha" turns it to glass, the curtain wall over it: one call in a loop, so the
    // kernel holds one copy of the facades, not two)
    for (var k = 0; k < 2; k++) {
      if ((k == 0 && ga >= 1.0) || (k == 1 && ga <= 0.0)) { continue; }
      let fc = facadeWall(p, n, rd, h, fw, fwy, sun, open, refl, lights, ns, select(-1, CURTAIN, k == 1));
      col = select(fc, mix(col, fc, ga), k == 1);
    }
  } else {
  let st = style(h.c, h.mat);
  lamplit = st.wall;
  // a whole number of bays to each wall, spaced to fit it, so the windows sit evenly and none is cut at a corner
  let bay = (a1 - a0) / max(1.0, round((a1 - a0) / st.bay));
  let u = (along - a0) / bay;
  let storey = 1.0;
  var gw = st.glassW;
  var gh = st.glassH;
  if (p.y < 1.3) { gw = 0.92; gh = 0.8; }                    // the ground floor: shop fronts
  let solid = smoothstep(0.1, 0.2, min(along - a0, a1 - along)) * step(p.y, h.h - 0.45);
  let opening = pulses(u, gw, fw / bay) * pulses(p.y / storey - 0.08, gh, fwy / storey) * solid;
  // each window in a thin frame
  let fr = 0.07;
  let glass = pulses(u, max(gw - fr / bay, 0.0), fw / bay) * pulses(p.y / storey - 0.08, gh - fr, fwy / storey) * solid;
  let frame = max(opening - glass, 0.0);
  // each window its own room: some with blinds down, and at night some lit
  let win = vec2f(floor(u), floor(p.y / storey)) + vec2f(h.c) * 37.0 + n.xz * 11.0;
  let r1 = hash1(win);
  let r2 = hash1(win + 17.3);
  let detail = clamp(1.0 - fwy * 1.2, 0.0, 1.0);            // the rooms one by one up close, their average far off
  let blinds = mix(0.18, select(0.0, 0.7, r2 < 0.18), detail);
  var room = vec3f(0.02) + vec3f(0.3, 0.29, 0.27) * blinds * (diffuse(n, vec3f(1.0), sun, open) * 0.6 + bounce() * 0.3);
  let share = select(0.42, 0.34, neonCity()) * lights;     // at night, not every room's light is on
  let lit = mix(share, select(0.0, 1.0, r1 < share), detail);
  var warm = select(vec3f(1.0, 0.86, 0.66), vec3f(1.0, 0.62, 0.32), r2 > 0.4);
  if (neonCity()) {
    // the neon city's rooms: cool white screens, and some cyan, magenta and amber
    let k = hash1(win + 5.1);
    warm = select(select(select(vec3f(0.55, 0.65, 0.85), vec3f(0.3, 0.8, 1.0), k > 0.7), vec3f(1.0, 0.3, 0.75), k > 0.86),
                  vec3f(1.0, 0.6, 0.3), k > 0.94) * 0.7 * mix(1.0, plazaCalm(h.c), 0.7);
  }
  room += warm * lit * 0.3 * (0.6 + 0.8 * mix(0.5, r2, detail)) * select(1.0, 1.6, p.y < 1.3);
  let F = fresnel(st.f0, dot(n, v));
  let glint = sunLight() * sun * ggx(n, v, sunDir(), 0.06);
  let pane = (room * (1.0 - F) + (refl + glint) * F) * st.tint;
  // the wall: each panel a shade of its own, and the street's grime low down
  let panel = hash1(vec2f(floor(u), floor(p.y)) + vec2f(h.c) * 13.0 + n.xz * 5.0);
  var albedo = st.wall * mix(1.0, 0.93 + 0.14 * panel, detail) * (0.8 + 0.2 * smoothstep(0.0, 14.0, p.y));
  if (neonCity() && lights > 0.0) {
    // the dystopia's grime: the rain's stains run down the walls from every sill, darker low down
    let streak = smoothstep(0.35, 0.9, noise(vec2f(u * 2.7 + f32(h.c.x) * 3.1, p.y * 0.18 + f32(h.c.y) * 1.7)));
    albedo *= mix(1.0, 1.0 - 0.55 * streak, detail) * mix(1.0, 0.7, smoothstep(10.0, 0.0, p.y));
  }
  let wall = diffuse(ns, albedo, sun, open) + sunLight() * sun * ggx(ns, v, sunDir(), 0.5) * 0.03;
  let metal = diffuse(n, vec3f(0.07, 0.075, 0.08), sun, open) + sunLight() * sun * ggx(n, v, sunDir(), 0.3) * 0.2;
  col = wall * (1.0 - opening) + metal * frame + pane * glass;
  // "alpha": the tower turned to glass, its old facade faded out over it: a curtain wall with thin mullions, dark rooms
  // behind, mirroring the street, the sky and the Model, beaded with rain
  if (ga > 0.0) {
    let nb = beaded(n, p, fw);
    let Fg = fresnel(0.14, dot(nb, v));
    let bayG = (a1 - a0) / max(1.0, round((a1 - a0) / 1.25));
    let paneG = pulses((along - a0) / bayG, 0.94, fw / bayG) * pulses(p.y - 0.04, 0.92, fwy) * solid;
    // (the Model's own image in the glass comes with the reflection: modelSeen, ray traced)
    // behind the glass, offices: a whole floor lit or not, in the building's own light (cool white mostly; in the
    // neon city now and then a floor in a colour)
    // (and in the build's time-lapse, each floor's lights going off or on every six of the world's seconds or so, each
    // at its own moment, from when the clock is let go: R.look2.w)
    var turn = 0.0;
    if (R.look2.w > 0.0) {
      turn = floor(max(0.0, (R.modelCol.w - R.look2.w) / 6.0 + hash1(vec2f(floor(p.y), 5.0) + vec2f(h.c) * 13.0)));
    }
    let floorK = hash1(vec2f(floor(p.y), 3.0) + vec2f(h.c) * 19.0 + turn * vec2f(7.3, 1.9));
    let share = select(0.3, 0.16, neonCity());                // (the dystopia's towers mostly dark)
    let floorOn = mix(share, select(0.0, 1.0, floorK < share), detail) * lights;
    var office = vec3f(0.7, 0.8, 1.0);
    if (neonCity()) {
      let k = hash1(vec2f(floor(p.y), 7.0) + vec2f(h.c) * 23.0);
      office = select(select(vec3f(0.6, 0.75, 1.0), vec3f(0.2, 0.75, 1.0), k > 0.75), vec3f(1.0, 0.25, 0.7), k > 0.9);
    }
    let behind = office * floorOn * 0.14 * (0.7 + 0.6 * hash1(vec2f(floor((along - a0) / bayG), floor(p.y)) + vec2f(h.c)));
    let gl = refl * Fg + (vec3f(0.004, 0.005, 0.007) + behind) * (1.0 - Fg);
    let mull = diffuse(n, vec3f(0.03, 0.033, 0.036), sun, open);
    col = mix(col, gl * paneG + mull * (1.0 - paneG), ga);
  }
  }
  if (neonCity()) { col += neonTubes(h.c, h.h, along, a0, a1, p.y, fwy); }
  // hook 2's spire, coming apart: a square lit as a pixel before it goes, in the phosphors' green or amber, each square
  // a little apart from the next
  if (h.lo.y > 0.5) {
    let bit = spireBit(p, n);
    if (bit.y > 0.0) {
      // (a square its own colour; at speed, a column's, its streak one light)
      let sq = floor(vec2f(along, select(p.y, 0.0, R.rush.x > 1.5)));
      let amber = lattice(sq + vec2f(f32(faceIndex(n)) * 1000.0, 9000.0)) > 0.7;
      let ph = select(vec3f(0.08, 1.0, 0.16), vec3f(1.0, 0.62, 0.12), amber);
      let gap = pulses(along, 0.86, fw) * pulses(p.y, 0.86, fwy);
      col = mix(col, ph * 2.4 * gap, bit.y);
    }
  }
  // the street lamps' glow on the lowest storeys at night
  col += vec3f(1.0, 0.55, 0.22) * lamplit * lights * 0.1 * exp(-p.y * 0.6);
  return col;
}

// The haze's colour: the sky low down all round, and some of the sky's colour along the view (less looking down, where
// the view's azimuth means nothing).
fn haze(rd: vec3f) -> vec3f {
  let along = skyAt(normalize(vec3f(rd.x, max(rd.y, 0.0) * 0.35 + 0.02, rd.z)));
  return mix(amb[6].rgb, along, 0.55 * smoothstep(0.15, 0.5, length(rd.xz))) + horizonGlow(rd) * 0.6;
}

// an integer hash (PCG) for the noise's lattice: exact however far out the clouds reach
fn pcg(n: u32) -> u32 {
  let h = n * 747796405u + 2891336453u;
  let w = ((h >> ((h >> 28u) + 4u)) ^ h) * 277803737u;
  return (w >> 22u) ^ w;
}
fn lattice(i: vec2f) -> f32 {
  let v = bitcast<vec2u>(vec2i(i));
  return f32(pcg(v.x + pcg(v.y)) >> 8u) / 16777216.0;
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(lattice(i), lattice(i + vec2f(1.0, 0.0)), u.x), mix(lattice(i + vec2f(0.0, 1.0)), lattice(i + vec2f(1.0, 1.0)), u.x), u.y);
}

fn fbm(p0: vec2f) -> f32 {
  var p = p0;
  var a = 0.5;
  var s = 0.0;
  for (var i = 0; i < 5; i++) {
    s += a * noise(p);
    p = mat2x2f(1.6, 1.2, -1.2, 1.6) * p + vec2f(3.1, 1.7);
    a *= 0.5;
  }
  return s;
}

// Clouds: a thin deck four and a half kilometres up, drifting (racing, in the time-lapse). Lit from the sun at their
// own height, so they still glow after it has set on the street, brightest towards the sun, and from the sky.
// Hook 1's time-lapse: TIME formed in the deck, cloud writing for the sunset to light. The word's strokes are
// directions from where it's seen, so it reads from there, laid on the deck as long, low letters; a point of the deck
// is where it was when the word formed (the clouds drift: 2.8 and 1.05 units a second of the clock, as q's offset has
// it), and how far its direction is from a stroke makes the cloud there, broken up by the deck's own noise and spreading
// as it ages; the deck's own clouds thinned round it, so the word stands clear of them. (x: its cloud; y: how much the
// deck's own is thinned there.)
fn cloudWord(p: vec2f, q: vec2f) -> vec2f {
  if (R.skyWord.x <= 0.0) { return vec2f(0.0); }
  let p0 = p + vec2f(2.8, 1.05) * (R.env.w - R.skyWordAt.w);
  let v = vec3f(p0.x, 1500.0, p0.y) - R.skyWordAt.xyz;
  let az = atan2(v.x, -v.z);
  let el = atan2(v.y, length(v.xz));
  var best = 1e9;
  for (var i = 0; i < i32(R.skyWord.z); i++) {
    let s = R.skyWordSegs[i];
    let a = s.xy;
    let b = s.zw;
    let pa = vec2f((az - a.x) * cos(el), el - a.y);
    let ba = vec2f((b.x - a.x) * cos(el), b.y - a.y);
    let h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0);
    best = min(best, dot(pa - ba * h, pa - ba * h));
  }
  let w = R.skyWord.y + R.skyWord.w;
  let lumps = 0.75 + 0.5 * noise(q * 5.3 + 3.0);
  return vec2f(R.skyWord.x * exp(-best / (w * w)) * lumps, min(R.skyWord.x * 1.4, 1.0) * exp(-best / (16.0 * w * w)));
}
fn clouds(rd: vec3f, col: vec3f) -> vec3f {
  if (rd.y < 0.01 || R.cam.y > 1500.0) { return col; }
  let t = (1500.0 - R.cam.y) / rd.y;
  let deck = R.cam.xz + rd.xz * t;
  let q = deck / 700.0 + vec2f(R.env.w * 0.004, R.env.w * 0.0015);
  let cw = cloudWord(deck, q);
  let d = (fbm(q) + 0.5 * noise(q * 3.1 + 7.0) - 0.25) * (1.0 - 0.55 * cw.y) + cw.x;
  let cover = smoothstep(0.42, 0.72, d);
  let mu = max(dot(rd, sunDir()), 0.0);
  let lit = amb[7].rgb * (0.05 + 0.25 * pow(mu, 8.0)) * (0.6 + 0.4 * smoothstep(0.42, 0.9, d)) + amb[0].rgb * 0.07;
  let far = exp(-t * R.env.y * 0.18) * smoothstep(0.01, 0.1, rd.y);
  return mix(col, lit, cover * far);
}

// The cloud deck from above, once the camera has risen through it: its top lit by the sun or the moon (or the city's
// glow from below, at night), over whatever is under it; and inside it, close to its height, a whiteout.
fn deckAbove(rd: vec3f, t: f32, col: vec3f) -> vec3f {
  let H = 1500.0;
  let inside = 1.0 - smoothstep(0.0, 90.0, abs(R.cam.y - H));
  var out = col;
  if (R.cam.y > H && rd.y < 0.0) {
    let tc = (H - R.cam.y) / rd.y;
    if (tc < t) {
      let q = (R.cam.xz + rd.xz * tc) / 700.0 + vec2f(R.env.w * 0.004, R.env.w * 0.0015);
      let d = fbm(q) + 0.5 * noise(q * 3.1 + 7.0) - 0.25;
      let cover = smoothstep(0.3, 0.6, d);
      let lit = amb[7].rgb * 0.18 * (0.5 + 0.5 * smoothstep(0.3, 0.9, d)) + amb[0].rgb * 0.1 + vec3f(0.02, 0.012, 0.018) * R.murk.z;
      out = mix(col, lit, cover * exp(-tc * 0.0004));
    }
  }
  let fogCol = amb[0].rgb * 0.12 + vec3f(0.015, 0.01, 0.014);
  return mix(out, fogCol, inside * 0.9);
}

// A moon beside the sun (hook 2's dusk, and left in the sky after): its disc mottled with its seas, a crescent lit from
// the sun's side (R.moonSun), the rest of it faintly lit by the earth, and a little glow round it in the wet air; in
// front of the smog (it's bright enough to show through it), behind the rain. How much of the pixel it covers, and its
// light.
fn moonDiscAt(rd: vec3f) -> vec4f {
  if (R.moonDisc.w <= 0.0) { return vec4f(0.0); }
  let m = R.moonDisc.xyz;
  let c = dot(rd, m);
  let a = acos(min(c, 1.0)) / R.moonDisc.w;
  let q = (rd - m * c) / R.moonDisc.w;                      // across the disc, in its radii
  let seas = 0.6 + 0.4 * smoothstep(0.35, 0.65, noise(vec2f(q.x + q.z, q.y) * 3.0 + 5.0));
  let disc = 1.0 - smoothstep(0.94, 1.0, a);
  // the ball's face here, and the light on it: from the sun's side, at the phase's angle from us
  let n = q - m * sqrt(max(1.0 - dot(q, q), 0.0));
  let u = normalize(R.moonSun.xyz - m * dot(R.moonSun.xyz, m) + vec3f(0.0, -1e-4, 0.0));
  let L = -m * cos(R.moonSun.w) + u * sin(R.moonSun.w);
  let lit = smoothstep(-0.05, 0.07, dot(n, L));
  let share = 0.5 * (1.0 + cos(R.moonSun.w));                 // how much of it is lit
  let glow = vec3f(0.6, 0.65, 0.8) * 0.18 * (0.3 + 0.7 * share) * exp(-max(a - 1.0, 0.0) * 1.5);
  // (its dark part mostly the sky's, and the glow of the wet air in front of it: the earth's light on it is faint, a ghost)
  return vec4f(vec3f(0.92, 0.93, 1.0) * 1.6 * seas * mix(0.01, 1.0, lit) * disc + glow * (1.0 - 0.5 * disc), disc * mix(0.12, 1.0, lit));
}

// Stars, once the sun is well down: a few thousand, on a grid over the sky, each a point of its own brightness.
fn stars(rd: vec3f) -> vec3f {
  let dark = max(smoothstep(-0.08, -0.16, sunDir().y), R.lens.w * 0.7);
  if (dark <= 0.0 || rd.y < 0.02) { return vec3f(0.0); }
  let q = vec2f(atan2(rd.x, -rd.z), asin(rd.y)) * 160.0;
  let cell = floor(q);
  let k = lattice(cell);
  let at = vec2f(lattice(cell + 11.0), lattice(cell + 23.0)) * 0.8 + 0.1;
  let d = length(fract(q) - at);
  let bright = pow(k, 30.0) * 0.06;
  return vec3f(0.9, 0.95, 1.0) * bright * exp(-d * d * 18.0) * dark * smoothstep(0.02, 0.2, rd.y);
}

// Hook 1's launch (R.glow): the horizon behind the skyline lit in the Model's green (the phosphor's) as it goes up from
// beyond it, low and wide, in the sky and in the haze the far city fades into
fn horizonGlow(rd: vec3f) -> vec3f {
  if (R.glow.y <= 0.0) { return vec3f(0.0); }
  var da = atan2(rd.x, -rd.z) - R.glow.x;
  da = da - 6.2831853 * round(da / 6.2831853);
  return vec3f(0.08, 1.0, 0.16) * R.glow.y * exp(-da * da / 0.012) * exp(-max(rd.y, 0.0) / 0.06);
}

fn sky(rd: vec3f) -> vec3f {
  var col = clouds(rd, skyAt(rd)) + stars(rd) + horizonGlow(rd);
  // the sun's disc, darker at its rim
  let c = dot(rd, sunDir());
  let size = R.lens.y;
  if (c > cos(size)) {
    let x = acos(min(c, 1.0)) / size;
    if (R.lens.w > 0.5 && R.moonDisc.w > 0.0) {
      // (the moon in the sky already, as moonDiscAt draws it)
    } else if (R.lens.w > 0.5) {
      // the moon: its disc grey, mottled with its seas, lit evenly to the rim
      let q = (rd - sunDir() * c) / size;
      let seas = 0.62 + 0.38 * smoothstep(0.35, 0.65, noise(vec2f(q.x + q.z, q.y) * 3.0 + 5.0));
      col += sunLight() * vec3f(0.95, 0.97, 1.0) / (PI * size * size) * seas * 4.0;
    } else {
      col += sunLight() / (PI * size * size) * (0.4 + 0.6 * sqrt(max(1.0 - x * x, 0.0)));
    }
  }
  return col;
}

// A flat lens with a vertical shift (voxel.wgsl's camera is the same lens, so the two cities line up).
fn cameraRay(fc: vec2f) -> vec3f {
  let px = fc / realRes();
  let yaw = R.view.x;
  let pitch = R.view.y;
  let fwd = vec3f(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
  let right = vec3f(cos(yaw), 0.0, sin(yaw));
  let up = cross(right, fwd);
  let k = tan(R.view.z * 0.5);
  let sx = (px.x * 2.0 - 1.0) * k;
  let sy = ((1.0 - px.y) * 2.0 - 1.0) * k * realRes().y / realRes().x + R.view.w;
  return normalize(fwd + right * sx + up * sy);
}

fn pixelAngle() -> f32 {
  return 2.0 * tan(R.view.z * 0.5) / select(realRes().x, UNITS.x * R.drop.z, DROP);
}

const FACES = array<vec3f, 6>(vec3f(1.0, 0.0, 0.0), vec3f(-1.0, 0.0, 0.0), vec3f(0.0, 1.0, 0.0), vec3f(0.0, -1.0, 0.0),
                              vec3f(0.0, 0.0, 1.0), vec3f(0.0, 0.0, -1.0));

fn faceIndex(n: vec3f) -> i32 {
  if (abs(n.x) > 0.5) { return select(1, 0, n.x > 0.0); }
  if (abs(n.y) > 0.5) { return select(3, 2, n.y > 0.0); }
  return select(5, 4, n.z > 0.0);
}

// A landing read back: the hit rebuilt from its distance, kind and face (kind + 16 x face), and cell.
// The land texture, 8 bytes a pixel: t (its bits), then kind + 16 x face + 128 x sub (10 bits) and the cell, as blocks
// from the camera's (11 bits each way). Every pass after the walk reads it whole, and as four floats, 16 bytes, it was
// 133 MB a read at 4K; landAt gives it back as those four floats (t, code, cell).
fn camCell() -> vec2i { return vec2i(floor(R.cam.xz / R.map.x)); }
fn landPack(g: vec4f) -> vec4u {
  let d = clamp(vec2i(g.zw) - camCell() + 1024, vec2i(0), vec2i(2047));
  return vec4u(landBits(g.x), u32(g.y) | (u32(d.x) << 10u) | (u32(d.y) << 21u), 0u, 0u);
}
// a landing's distance as the land texture keeps it: in the city of cities, the camera's own level, 0, in its lowest bits
// (landLevel)
fn landBits(t: f32) -> u32 {
  let x = bitcast<u32>(t);
  return select(x, (x & ~7u) | 4u, portalOn());
}
fn landAt(p: vec2i) -> vec4f { return unpackLand(textureLoad(land, p, 0).xy); }
fn unpackLand(v: vec2u) -> vec4f {
  let d = vec2i(i32((v.y >> 10u) & 2047u), i32(v.y >> 21u)) - 1024 + camCell();
  return vec4f(bitcast<f32>(v.x), f32(v.y & 1023u), vec2f(d));
}

fn landed(g: vec4f) -> Hit {
  var h: Hit;
  h.t = g.x;
  let code = i32(g.y);
  h.kind = code & 15;
  h.n = FACES[(code >> 4) & 7];
  h.sub = code >> 7;
  h.c = vec2i(g.zw);
  if (h.kind == 12) { h.n = boxQuad(code >> 4).n; h.c = vec2i(code >> 4, 0); }
  if (h.kind == 13) {
    // the spire: a wall of its tower, the tower's own box carried on up from its roof
    let b = spireBox();
    h.kind = 2;
    h.h = R.spire.y;
    h.mat = block(h.c).y;
    h.lo = b[0];
    h.hi = b[1];
    return h;
  }
  if (h.kind >= 2 && h.kind < 10) {
    // (its block, as worked out once a frame: shadow.wgsl's cellOf)
    let rec = cellOf(h.c);
    let b = rec.b.xy;
    h.h = b.x;
    h.mat = b.y;
    let l = rec.lot;
    h.lo = vec3f(l.x, 0.0, l.y);
    h.hi = vec3f(l.z, b.x, l.w);
    if (h.kind <= 3 && !off(1024u)) {
      // the building's box it landed on, or the thing on its roof
      let m = recMass(rec);
      if (h.kind == 2) { let e = massBox(m, h.sub); h.lo = e[0]; h.hi = e[1]; h.h = e[1].y; }
      else {
        let tb = massTop(m);
        let e = roofItem(h.c, tb[0], tb[1], h.sub, 0);
        h.lo = e[0]; h.hi = e[1]; h.h = e[1].y;
      }
    } else if (h.kind == 3) { let pr = plant(h.c, h.lo, h.hi); h.lo = pr[0]; h.hi = pr[1]; }
    if (h.kind >= 4) { let e = partOf(h.c, rec, h.kind - 4); h.lo = e[0]; h.hi = e[1]; h.h = e[1].y; }
  }
  return h;
}

// Pass 1: where each pixel's ray lands (t < 0: the sky).
@compute @workgroup_size(8, 8) fn primary(@builtin(global_invocation_id) id: vec3u) {
  if (f32(id.x) >= realRes().x || f32(id.y) >= realRes().y) { return; }
  let rd = cameraRay(vec2f(id.xy) + 0.5);
  let ro = R.cam.xyz;
  let tp = ceiling();
  var out = vec4f(-1.0, 0.0, 0.0, 0.0);
  // (the drop's city of cities: through the levels, its distance as the camera stands in the level it ends in, and the
  // level in its lowest bits)
  if (portalOn()) {
    let pp = tracePortal(rd, 1100.0, 180, true);
    var lv = vec4u(landPack(out).xy, 0u, 0u);
    if (pp.h.kind != 0) {
      let h = pp.h;
      lv = landPack(vec4f(h.t, f32(h.kind + 16 * faceIndex(h.n) + 128 * h.sub), vec2f(h.c)));
      lv.x = (lv.x & ~7u) | u32(pp.L + 4);
    }
    textureStore(landW, vec2i(id.xy), lv);
    textureStore(primTW, vec2i(id.xy), vec4f(select(-1.0, pp.h.t / levelScale(pp.L), pp.h.kind != 0)));
    return;
  }
  // (the Cornell box's panels, path.wgsl's: what's behind one needn't be walked to)
  let b0 = boxHit(ro, rd, 1e9);
  if (!(ro.y > tp && rd.y >= 0.0)) {
    var skip = 0.0;
    if (ro.y > tp) { skip = (ro.y - tp) / -rd.y; }
    // (from high up, a ray that only meets the roofs more than 4000 units off sees them lost in the haze: not walked)
    if (skip > 4000.0) { textureStore(landW, vec2i(id.xy), landPack(out)); textureStore(primTW, vec2i(id.xy), vec4f(out.x)); return; }
    let h = trace(ro + rd * skip, rd, select(1100.0, b0.x - skip, b0.x > 0.0), 180, true);
    if (h.kind != 0) { out = vec4f(h.t + skip, f32(h.kind + 16 * faceIndex(h.n) + 128 * h.sub), vec2f(h.c)); }
  }
  let o = orbsHit(ro, rd, select(1e9, out.x, out.x > 0.0));
  if (o.x > 0.0 && !(o.y < 0.5 && dropPass())) { out = vec4f(o.x, 10.0 + o.y, 0.0, 0.0); }
  // hook 2's Cornell box (path.wgsl): kind 12, and which panel
  let bq = boxHit(ro, rd, select(1e9, out.x, out.x > 0.0));
  if (bq.x > 0.0) { out = vec4f(bq.x, 12.0 + 16.0 * bq.y, 0.0, 0.0); }
  // and the words hung in it, its part 4
  let lq = lettersHit(ro, rd, select(1e9, out.x, out.x > 0.0));
  if (lq > 0.0) { out = vec4f(lq, 12.0 + 16.0 * 4.0, 0.0, 0.0); }
  // hook 2's spire: kind 13, its cell
  let sp = spireHit(ro, rd, select(1e9, out.x, out.x > 0.0));
  if (sp.x > 0.0) { out = vec4f(sp.x, 13.0 + 16.0 * sp.y, R.spire.x, R.spire.z); }
  textureStore(landW, vec2i(id.xy), landPack(out));
  textureStore(primTW, vec2i(id.xy), vec4f(out.x));
}

// Pass 1, its second half: the street's trees, cars, lamps and signals, drawn. Each thing in view (the things pass lists
// them) drawn as its box (thingBounds), and each pixel the box covers testing its own ray against the thing inside
// (thingOne), no further than what the first half met (primT), the nearest kept by the depth test; the land texture keeps
// it. They were once looked for in the walk itself, block by block, which made its kernel bigger and every
// ray slower (2.3 ms of a 4K frame's primary rays at 0:38.5), then in a walk of their own over the stretch of each ray
// low enough to meet one (1.6 to 2 ms in the streets); drawn, the rasterizer finds the pixels a thing could be in, so no
// ray looks at things it doesn't pass (0.3 to 1.5 ms). (Its box's far faces drawn: one fragment a pixel, the camera
// inside the box or not.)
struct ThingV { @builtin(position) pos: vec4f, @location(0) @interpolate(flat) e: vec4f, @location(1) @interpolate(flat) c: vec2i,
                // (a tree's crown, its five spheres, worked out once for the tree, not at every pixel it covers: hashes, a
                // sine and a cosine each)
                @location(2) @interpolate(flat) k0: vec4f, @location(3) @interpolate(flat) k1: vec4f, @location(4) @interpolate(flat) k2: vec4f,
                @location(5) @interpolate(flat) k3: vec4f, @location(6) @interpolate(flat) k4: vec4f };
@vertex fn thingVs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> ThingV {
  var o: ThingV;
  o.pos = vec4f(0.0, 0.0, -1.0, 1.0);                  // (nowhere: outside what's drawn)
  if (off(1u)) { return o; }
  // (each instance one of the things in view, as the things pass listed them)
  let id = thingIds[4u + ii];
  let blk = id >> 5u;
  let base = blk * (THINGS_PER + THINGS_HEAD);
  let e = things[base + THINGS_HEAD + (id & 31u)];
  let bnd = thingBounds(e);
  // the box's corner for this vertex: its 12 triangles, two to a face
  let corner = CUBE[vi];
  let p = select(bnd[0], bnd[1], vec3<bool>((corner & 1u) != 0u, (corner & 2u) != 0u, (corner & 4u) != 0u));
  // the camera's projection, as cameraRay casts it
  let B = camBasis();
  let k = tan(R.view.z * 0.5);
  let d = p - R.cam.xyz;
  let f = dot(d, B[0]);
  o.pos = vec4f(dot(d, B[1]) / k, (dot(d, B[2]) - R.view.w * f) / (k * realRes().y / realRes().x), (f - 0.02) * 0.5, f);
  o.e = e;
  if (isTree(e.z)) {
    let tr = treeCrownFoot(e.x, e.y, e.z);
    o.k0 = crown(tr, 0); o.k1 = crown(tr, 1); o.k2 = crown(tr, 2); o.k3 = crown(tr, 3); o.k4 = crown(tr, 4);
  }
  let w = vec2u(blk % u32(THINGS_WIN), blk / u32(THINGS_WIN));
  o.c = thingsOrigin() + vec2i(w);
  return o;
}
const CUBE = array<u32, 36>(0u, 2u, 1u, 1u, 2u, 3u, 4u, 5u, 6u, 5u, 7u, 6u, 0u, 1u, 4u, 1u, 5u, 4u,
                            2u, 6u, 3u, 3u, 6u, 7u, 0u, 4u, 2u, 2u, 4u, 6u, 1u, 3u, 5u, 3u, 7u, 5u);
struct ThingF { @location(0) land: vec4u, @builtin(frag_depth) depth: f32 };
// (a tree drawn: as thingOne tests it, its crown's spheres as its vertices worked them out)
fn crownDrawn(ro: vec3f, rd: vec3f, sp: vec4f, best: ptr<function, Thing>) {
  let ts = sphereT(ro, rd, sp);
  if (ts < (*best).t) { (*best).t = ts; (*best).kind = TREE; (*best).n = normalize(ro + rd * ts - sp.xyz); (*best).sub = 0; }
}
fn treeDrawn(ro: vec3f, rd: vec3f, inv: vec3f, v: ThingV, best: ptr<function, Thing>) {
  let e = v.e;
  let s0 = treeSize(e.z);
  let bnd = thingBounds(e);
  let bb = box(ro, inv, rd, bnd[0], bnd[1]);
  if (bb.t >= (*best).t) { return; }
  let trunk = box(ro, inv, rd, vec3f(e.x - 0.05, 0.0, e.y - 0.05), vec3f(e.x + 0.05, 1.4 * s0, e.y + 0.05));
  if (trunk.t < (*best).t) { (*best).t = trunk.t; (*best).kind = TREE; (*best).n = trunk.n; }
  crownDrawn(ro, rd, v.k0, best); crownDrawn(ro, rd, v.k1, best); crownDrawn(ro, rd, v.k2, best);
  crownDrawn(ro, rd, v.k3, best); crownDrawn(ro, rd, v.k4, best);
}
@fragment fn thingFs(v: ThingV) -> ThingF {
  let rd = cameraRay(v.pos.xy);
  let ro = R.cam.xyz;
  // (from very high up the walk isn't made, and nor are the things looked for: as primary)
  let tp = ceiling();
  if (ro.y > tp && (rd.y >= 0.0 || (ro.y - tp) / -rd.y > 4000.0)) { discard; }
  // (the ray tested from just short of the thing, not from the camera: a sphere's test from far off loses its edges and
  // its normal to rounding, speckling the crowns seen from high up. Nothing of a thing is 4 units from its place at 1.5 up.)
  let tn = max(dot(vec3f(v.e.x, 1.5, v.e.y) - ro, rd) - 4.0, 0.0);
  // (no further than what the walk met: a thing wholly behind a wall passed over at once, before its tests, 0.15 to 0.3
  // ms of a 4K frame at street level; one partly behind it, at its box)
  let got = textureLoad(primT, vec2i(v.pos.xy), 0).r;
  if (got > 0.0 && got <= tn) { discard; }
  let limit = select(1e9, got - tn, got > 0.0);
  var best: Thing;
  best.t = limit;
  if (isTree(v.e.z)) { treeDrawn(ro + rd * tn, rd, recip(rd), v, &best); }
  else { thingOne(ro + rd * tn, rd, recip(rd), v.e, 0.0, false, &best); }
  if (best.t >= limit || best.t >= 1e8) { discard; }
  best.t += tn;
  if (got > 0.0 && best.t >= got) { discard; }  var o: ThingF;
  o.land = landPack(vec4f(best.t, f32(best.kind + 16 * faceIndex(best.n) + 128 * best.sub), vec2f(v.c)));
  o.depth = min(best.t / 8192.0, 1.0);
  return o;
}

// Pass 2: what a reflection sees, where there's glass to show it or a wet street.
// At half resolution: one reflection for each 2 x 2 block of pixels, traced from the block's lower right pixel and
// spread over the block by the shading (mirrorAt); the rain blurs reflections more than that anyway.
@compute @workgroup_size(8, 8) fn reflections(@builtin(global_invocation_id) id: vec3u) {
  let px = vec2i(id.xy) * 2 + vec2i(1);
  if (f32(px.x) >= realRes().x || f32(px.y) >= realRes().y) { return; }
  let g = landAt(px);
  let rd = cameraRay(vec2f(px) + 0.5);
  var col = vec3f(0.0);
  portalL = landLevel(px);
  if (g.x > 0.0) {
    let h = landed(g);
    let wall = (h.kind == 2 || (h.kind >= 4 && h.kind <= 8)) && abs(h.n.y) < 0.5;
    let at = eyePos() + rd * h.t;
    let street = h.kind == 1 && wetAt(at.xz) > 0.0;
    if (wall || street) {
      var nn = h.n;
      let fw = h.t * pixelAngle() / max(abs(dot(rd, h.n)), 0.25);
      if (street) { nn = rippled(at.xz, fw); } else { nn = beaded(h.n, at, fw); }
      let r = reflect(rd, nn);
      let pe = eyePos() + rd * h.t + h.n * 0.02;
      // (hook 2's spire, h.lo.y above the ground: what its glass mirrors is the sky, or the city's glow far below, smeared
      // by the camera's climb, not worth tracing: it cost 4 ms at 4K where it fills the frame)
      if (R.misc.w > 0.5 && h.t < 260.0 && h.lo.y < 0.5) { col = glance(pe, r); }
      else { col = select(skyAt(r), amb[6].rgb, r.y < 0.0) * select(0.6, 1.0, street); }
    }
  }
  textureStore(mirrorW, vec2i(id.xy), vec4f(col, 1.0));
}

// The fog of verse 2's fourth wave: a layer low over the streets, rolling out from where the Model came down, a flat
// colour as the 90s drew fog, and lit from inside by the Model. What a ray loses and gains on its way through the part
// of the layer the wave has reached (a cylinder round where the Model came down, cut off at the layer's top).
fn fogSpan(ro: vec3f, rd: vec3f, t: f32) -> vec2f {
  let r = waveR(3);
  if (R.fog.x <= 0.0 || !verse2() || r <= 0.0) { return vec2f(0.0); }
  var a = 0.0;
  var b = t;
  let top = R.fog.y;
  if (abs(rd.y) > 1e-5) {
    let ty = (top - ro.y) / rd.y;
    if (rd.y > 0.0) { b = min(b, ty); } else { a = max(a, ty); }
  } else if (ro.y > top) { return vec2f(0.0); }
  let o = ro.xz - R.ring.xy;
  let A = dot(rd.xz, rd.xz);
  let B = dot(o, rd.xz);
  let Cc = dot(o, o) - r * r;
  if (A > 1e-8) {
    let disc = B * B - A * Cc;
    if (disc <= 0.0) { return vec2f(0.0); }
    let sq = sqrt(disc);
    a = max(a, (-B - sq) / A);
    b = min(b, (-B + sq) / A);
  } else if (Cc > 0.0) { return vec2f(0.0); }
  return vec2f(a, max(a, b));
}

fn fogged(ro: vec3f, rd: vec3f, t: f32, col: vec3f) -> vec3f {
  let ab = fogSpan(ro, rd, t);
  let a = ab.x;
  let b = ab.y;
  if (b <= a) { return col; }
  let T = exp(-R.fog.x * (b - a));
  // the Model's light scattered towards us along the way: the closed form of the integral of 1 / (s² + h²)
  let m = modelPos() - ro;
  let s0 = dot(m, rd);
  let h = sqrt(max(dot(m, m) - s0 * s0, 0.05));
  let lit = R.modelCol.rgb * modelPower() * R.fog.w * (atan((b - s0) / h) - atan((a - s0) / h)) / h / (4.0 * PI);
  return col * T + vec3f(0.42, 0.5, 0.58) * R.fog.z * (1.0 - T) + lit;
}

// The reflection seen in wet asphalt at a pixel: what's reflected at the pixels above it (further up the road), averaged
// down the frame, nearer ones more, so a light's image is drawn out into a streak towards the eye.
var<private> pix: vec2i;
var<private> deep: bool;                             // shading what's seen through a sphere (no frame to borrow from)
// (each block of two by two pixels reads the same: worked out once a block in a pass of its own, no faster;
// the eleven looks are mostly the cache's)
fn streaked(p: vec2i) -> vec3f {
  let stride = max(1, i32(realRes().y / 360.0));
  let hi = vec2i((realRes() - 2.0) * 0.5);
  let at = vec2i((vec2f(p) - 1.0) * 0.5);
  var acc = vec3f(0.0);
  var wsum = 0.0;
  for (var k = -1; k < 10; k++) {
    // (and a little to each side, alternately, so even a vertical tube's image spreads)
    let w = exp(-f32(max(k, 0)) * 0.22);
    let side = select(-1, 1, (k & 1) == 0) * stride;
    acc += textureLoad(mirror, clamp(at + vec2i(side, -k * stride), vec2i(0), hi), 0).rgb * w;
    wsum += w;
  }
  return acc / wsum;
}

// What the half-resolution reflections show at a pixel: the four nearest blocks' reflections, blended.
fn mirrorAt(p: vec2i) -> vec3f {
  let f = (vec2f(p) - 1.0) * 0.5;
  let i0 = vec2i(floor(f));
  let w = f - floor(f);
  let hi = vec2i((realRes() - 2.0) * 0.5);
  let a = textureLoad(mirror, clamp(i0, vec2i(0), hi), 0).rgb;
  let b = textureLoad(mirror, clamp(i0 + vec2i(1, 0), vec2i(0), hi), 0).rgb;
  let c = textureLoad(mirror, clamp(i0 + vec2i(0, 1), vec2i(0), hi), 0).rgb;
  let d = textureLoad(mirror, clamp(i0 + vec2i(1, 1), vec2i(0), hi), 0).rgb;
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
}

// --- behind the curtain ----------------------------------------------------------------------------------------
// The glitch: the frame torn into bands on the beat, each band shifted and showing the picture as the machine has it:
// the boxes' wireframe, the depth buffer, the normals, or the old tube's raster, the workings behind it exposed. Each
// band's look, height and shift from the tear's pattern (R.glitch.y); how many bands tear from R.glitch.x. 0: the
// picture; 1 wireframe; 2 depth; 3 normals; 4 the tube.
struct Tear { mode: i32, shift: f32, edge: f32 };
fn tearAt(y: f32) -> Tear {
  var tr: Tear;
  tr.mode = 0;
  tr.shift = 0.0;
  tr.edge = 1e9;
  if (!feat(F_GLITCH) || R.glitch.x <= 0.0) { return tr; }
  let u = y / realRes().y;
  // bands of uneven height: cut where a hash of the pattern says
  let rows = 7.0 + floor(hash1(vec2f(R.glitch.y, 1.0)) * 9.0);
  let q = u * rows + hash1(vec2f(R.glitch.y, 2.0));
  let band = floor(q);
  let k = hash1(vec2f(band, R.glitch.y * 3.1));
  tr.edge = min(fract(q), 1.0 - fract(q)) * realRes().y / rows;      // pixels to the band's nearest edge
  if (k > R.glitch.x * 0.85 + 0.15 * step(0.99, R.glitch.x)) { return tr; }
  tr.mode = 1 + i32(hash1(vec2f(band, R.glitch.y + 7.0)) * 3.999);
  tr.shift = (hash1(vec2f(band, R.glitch.y + 13.0)) - 0.5) * 0.12 * realRes().x * R.glitch.x;
  return tr;
}

// A box's edges where a ray meets it, as lines a pixel or two wide (fw: the pixel's footprint there).
fn wire(p: vec3f, n: vec3f, lo: vec3f, hi: vec3f, fw: f32) -> f32 {
  let a = min(p - lo, hi - p);
  // the two distances across the face (the third is along its normal, zero)
  var d = vec2f(a.y, a.z);
  if (abs(n.y) > 0.5) { d = vec2f(a.x, a.z); }
  if (abs(n.z) > 0.5) { d = vec2f(a.x, a.y); }
  return 1.0 - smoothstep(fw * 0.8, fw * 2.0, min(d.x, d.y));
}

// The frame as the machine has it, for a torn band.
fn behind(mode: i32, g: vec4f, rd: vec3f) -> vec3f {
  let ro = R.cam.xyz;
  if (g.x < 0.0) { return vec3f(0.0); }
  let t = g.x;
  let p = ro + rd * t;
  let code = i32(g.y) & 15;
  var n = vec3f(0.0, 1.0, 0.0);
  var h: Hit;
  if (code >= 10) {
    n = normalize(p - select(R.orbA, R.orbB, code == 11).xyz);
  } else {
    h = landed(g);
    n = h.n;
  }
  if (mode == 2) { let d = exp(-t / 30.0); return vec3f(pow(d, 2.2)); }
  if (mode == 3) { return (n * 0.5 + 0.5) * 0.8; }
  if (mode == 1) {
    // the wireframe: each box's edges, the ground's grid of blocks, the spheres' lines of latitude and longitude
    var on = 0.0;
    let fwf = t * pixelAngle() / max(abs(dot(rd, n)), 0.2);
    if (code >= 10) {
      let s = select(R.orbA, R.orbB, code == 11);
      let q = p - s.xyz;
      let lat = asin(clamp(q.y / s.w, -1.0, 1.0)) / (PI / 12.0);
      let lon = atan2(q.x, q.z) / (PI / 12.0);
      let w = fwf / s.w / (PI / 12.0);
      on = max(1.0 - smoothstep(w, w * 2.5, abs(fract(lat + 0.5) - 0.5)), 1.0 - smoothstep(w, w * 2.5, abs(fract(lon + 0.5) - 0.5)));
    } else if (h.kind == 1) {
      let f = abs(fract(p.xz / R.map.x + 0.5) - 0.5) * R.map.x;
      on = 1.0 - smoothstep(fwf * 0.8, fwf * 2.0, min(f.x, f.y));
    } else {
      on = wire(p, n, h.lo, h.hi, fwf);
    }
    return mix(vec3f(0.01, 0.015, 0.02), vec3f(0.6, 1.0, 0.7) * 1.2, on);
  }
  // the tube: the frame at the raster's 320 x 180, its brightness in the phosphor's few levels, dithered
  return vec3f(0.0);
}

// Which pixels a pipeline of the shading pass shades (gfx.js makes one of each): 0, all of them; 1, all but the
// spheres'; 2, only the spheres'; 3, only the walls (the facades, the heaviest); 4, all but the spheres' and the walls.
// (The spheres traced at half the size, a quarter of their cost, broke the thin neon lines they mirror into steps.)
// A bigger kernel keeps fewer pixels in flight: what a sphere shows is the city shaded over again, a second copy of the
// shading in the kernel, and every pixel paid for it; and the facades' code made the streets' and the roofs' slower.
// Each pipeline's kernel holds only its own pixels' code.
override PIXELS: u32 = 0u;
fn wallsOnly() -> bool { return PIXELS == 3u || PIXELS == 5u || PIXELS == 9u || PIXELS == 10u; }
// (and, while verse 2's world is on screen, the walls' pipeline in two: 10, the walls its "alpha" turned all to glass,
// its kernel holding only a curtain wall's code; 9, the rest. Hook 2's rise up a glass tower's face filled the frame with
// them: 6 ms of walls at 4K.)
fn glassOnly() -> bool { return PIXELS == 10u; }
// (from the land texture as it stands, before anything's worked out: the block's record says whether the alpha has
// reached it, and a box 9 high or more is turned to glass there: glassAlpha's. Tested after the hit was rebuilt, the rest's
// kernel ran 2 ms slower at 4K in verse 2's streets.)
fn allGlass(g: vec4f) -> bool {
  let code = i32(g.y);
  if (off(128u) || (code & 15) != 2) { return false; }
  let ri = recIndex(vec2i(g.zw));
  if (ri < 0) { return false; }
  let r = cellRec[ri];
  let sub = code >> 7;
  return (u32(r.b.z) & REC_GLASS) != 0u && select(select(r.t.x, r.t.y, sub == 1), r.t.z, sub == 2) >= 9.0;
}
fn restOnly() -> bool { return PIXELS == 4u || PIXELS == 6u || PIXELS == 7u || PIXELS == 8u; }
// (and the rest's in two: 7, the ground (the streets, the parks, the plaza); 8, all else of it (the roofs, the street's
// things, the pods and bridges, the sky, the torn bands): each kernel smaller, and the ground's pixels much alike)
fn groundOnly() -> bool { return PIXELS == 7u; }
fn noGround() -> bool { return PIXELS == 8u; }
fn isGround(g: vec4f) -> bool { return g.x > 0.0 && (i32(g.y) & 15) == 1; }

// The ground's pipeline over only the tiles of 8 x 8 pixels that hold some ground (a pipeline over the whole frame that
// finds nothing to do in most of it still costs 0.2 ms at 4K), listed as the rest's other pipeline (PIXELS 8) goes over the
// whole frame, each of its groups a tile; the list's indirect dispatch (up to 512 tiles across, as many rows as it takes)
// and its count, then the tiles. (The walls' pipeline over its own tiles was slower: the tiles in the list aren't
// neighbours, and the walls look at their neighbours' reflections. Sorted in a pass of their own, 0.25 ms.)
struct TileList { x: u32, y: u32, z: u32, n: atomic<u32>, tiles: array<u32> };
@group(0) @binding(54) var<storage, read_write> groundTilesW: TileList;
@group(0) @binding(55) var<storage, read> groundTiles: array<u32>;    // (the same: its count at 3, tiles from 4)
// (whether a pixel is the ground's pipeline's, as main has its pixels)
fn groundPixel(id0: vec3u) -> bool {
  if (f32(id0.x) >= realRes().x || f32(id0.y) >= realRes().y || pathOn()) { return false; }
  if (feat(F_DEBUG) && off(131072u)) { return false; }               // (the walk's heat map: the rest's, ground and all)
  let tear = tearAt(f32(id0.y));
  var id = id0;
  if (tear.mode != 0) {
    if (tear.mode != 4) { return false; }
    id.x = u32(clamp(f32(id0.x) + tear.shift, 0.0, realRes().x - 1.0));
    let cell = realRes().y / 180.0;
    id = vec3u(vec2u((floor(vec2f(id.xy) / cell) + 0.5) * cell), 0u);
  }
  return isGround(landAt(vec2i(id.xy)));
}
@compute @workgroup_size(1) fn tileReset() { groundTilesW.x = 0u; groundTilesW.y = 1u; groundTilesW.z = 1u; atomicStore(&groundTilesW.n, 0u); }
@compute @workgroup_size(1) fn tileArgs() {
  let n = atomicLoad(&groundTilesW.n);
  groundTilesW.x = min(n, 512u);
  groundTilesW.y = (n + 511u) / 512u;
}
var<workgroup> wgGround: atomic<u32>;
// (the ground's pipeline, PIXELS 7, over its tiles)
@compute @workgroup_size(8, 8) fn tileMain(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_id) lid: vec3u) {
  let i = wg.y * 512u + wg.x;
  if (i >= groundTiles[3]) { return; }
  let tile = groundTiles[4u + i];
  shadePixel(vec3u((tile & 0xffffu) * 8u + lid.x, (tile >> 16u) * 8u + lid.y, 0u));
}
// (a landing that's a wall: a building's, or the spire's, facing across, not up or down)
fn isWall(g: vec4f) -> bool {
  let code = i32(g.y);
  let kind = code & 15;
  let face = (code >> 4) & 7;
  return g.x > 0.0 && (kind == 2 || kind == 13) && face != 2 && face != 3;
}

// Pass 3: the light.
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id0: vec3u, @builtin(local_invocation_index) li: u32,
                                       @builtin(workgroup_id) wg: vec3u) {
  // (the rest's pipeline without the ground, PIXELS 8: its group's tile listed for the ground's, if any of it is ground)
  if (PIXELS == 8u) {
    if (li == 0u) { atomicStore(&wgGround, 0u); }
    workgroupBarrier();
    if (groundPixel(id0)) { atomicStore(&wgGround, 1u); }
    workgroupBarrier();
    if (li == 0u && atomicLoad(&wgGround) != 0u) { groundTilesW.tiles[atomicAdd(&groundTilesW.n, 1u)] = wg.x | (wg.y << 16u); }
  }
  shadePixel(id0);
}
fn shadePixel(id0: vec3u) {
  if (f32(id0.x) >= realRes().x || f32(id0.y) >= realRes().y) { return; }
  // hook 2's "make it real": the frame path traced (path.wgsl)
  if (pathOn()) { if (PIXELS != 2u && !wallsOnly() && PIXELS != 7u) { pathFrame(vec2i(id0.xy)); } return; }
  // a torn band: its picture shifted along, or as the machine has it
  let tear = tearAt(f32(id0.y));
  var id = id0;
  if (tear.mode != 0) {
    if ((PIXELS == 2u || wallsOnly() || PIXELS == 7u) && tear.mode != 4) { return; }
    id.x = u32(clamp(f32(id0.x) + tear.shift, 0.0, realRes().x - 1.0));
    if (tear.mode == 4) {
      // the tube: one sample for each of the raster's pixels
      let cell = realRes().y / 180.0;
      id = vec3u(vec2u((floor(vec2f(id.xy) / cell) + 0.5) * cell), 0u);
    } else {
      let g0 = landAt(vec2i(id.xy));
      var c = behind(tear.mode, g0, cameraRay(vec2f(id.xy) + 0.5));
      if (tear.edge < 2.5) { c += vec3f(1.0, 0.1, 0.2) * 0.8; }
      textureStore(outTex, vec2i(id0.xy), vec4f(c, 1.0));
      return;
    }
  }
  let g = landAt(vec2i(id.xy));
  // (for checks: how many blocks the camera's ray did the work of, green 10, yellow 40, red 100 or more; blue, the groups
  // it passed over)
  if (feat(F_DEBUG) && off(131072u) && PIXELS != 2u && !wallsOnly() && PIXELS != 7u) {
    traceSteps = 0.0;
    traceSkips = 0.0;
    let rd0 = cameraRay(vec2f(id.xy) + 0.5);
    let h0 = trace(R.cam.xyz, rd0, 1100.0, 180, true);
    let s = traceSteps;
    let heat = select(select(mix(vec3f(1.0, 0.9, 0.0), vec3f(1.0, 0.0, 0.0), clamp((s - 40.0) / 60.0, 0.0, 1.0)),
                             mix(vec3f(0.0, 0.6, 0.0), vec3f(1.0, 0.9, 0.0), (s - 10.0) / 30.0), s < 40.0),
                      vec3f(0.0, s / 10.0 * 0.6, 0.0), s < 10.0);
    textureStore(outTex, vec2i(id0.xy), vec4f((heat + vec3f(0.0, 0.0, min(traceSkips / 10.0, 1.0))) * 0.5 / max(R.env.x, 1e-3), 1.0));
    return;
  }
  if ((PIXELS == 1u && isOrb(g)) || (PIXELS == 2u && !isOrb(g))) { return; }
  if (((PIXELS == 3u || PIXELS == 9u || PIXELS == 10u) && !isWall(g)) || (PIXELS == 4u && (isWall(g) || isOrb(g)))) { return; }
  if ((PIXELS == 7u && !isGround(g)) || (PIXELS == 8u && (isWall(g) || isOrb(g) || isGround(g)))) { return; }
  if ((PIXELS == 9u && allGlass(g)) || (PIXELS == 10u && !allGlass(g))) { return; }
  portalL = landLevel(vec2i(id.xy));
  let rd = cameraRay(vec2f(id.xy) + 0.5);
  var col: vec3f;
  var t = 4000.0;
  if (g.x < 0.0) {
    col = mix(haze(rd), sky(rd), smoothstep(-0.005, 0.03, rd.y));   // the sky fades into the haze at the horizon
  } else if (isOrb(g)) {
    if (PIXELS != 1u && !wallsOnly() && PIXELS != 4u && PIXELS != 7u && PIXELS != 8u) { col = orbPath(R.cam.xyz, rd); }
    t = g.x;
  } else if (PIXELS != 2u) {
    let h = landed(g);
    pix = vec2i(id.xy);
    col = shade(eyePos(), rd, h, pixelAngle(), mirrorAt(vec2i(id.xy)));
    let fog = through(eyePos(), rd, h.t);
    col = col * fog + haze(rd) * (1.0 - fog);
    t = h.t;
  }
  finishPixel(id0, rd, g, t, col, tear.mode == 4);
}

// The camera's ray's last steps, for a pixel shaded: the fog and the smog along it, the moon, the cloud deck, "buffer",
// the tube, hook 2's hand-back.
fn finishPixel(id0: vec3u, rd: vec3f, g: vec4f, t: f32, col0: vec3f, tube: bool) {
  var col = fogged(eyePos(), rd, t, col0);
  col = murked(eyePos(), rd, t, col);
  if (g.x < 0.0) { let md = moonDiscAt(rd); col = col * (1.0 - md.w) + md.rgb; }
  if (feat(F_HIGH) && R.cam.y > 1300.0) { col = deckAbove(rd, t, col); }
  // "buffer": the frame as its depth buffer, near white and far black (Catmull, 1974)
  if (R.line2.x > 0.0) {
    let depth = select(0.0, exp(-t / 18.0), g.x >= 0.0);
    col = mix(col, vec3f(0.8 * pow(depth, 2.6) / R.env.x), R.line2.x);
  }
  if (tube) {
    // the tube's raster: green phosphor in four levels, dithered on the raster's own pixels
    let cell = vec2u(vec2f(id0.xy) / (realRes().y / 180.0));
    let bayer = f32(((cell.x & 1u) * 2u + (cell.y & 1u) * 3u) & 3u) / 4.0;
    let lum = dot(col * R.env.x, vec3f(0.3, 0.55, 0.15));
    let level = floor(clamp(pow(lum, 0.6) * 3.2 + bayer, 0.0, 3.0)) / 3.0;
    textureStore(outTex, vec2i(id0.xy), vec4f(vec3f(0.08, 1.0, 0.16) * level * 0.9, 1.0));
    return;
  }
  // (hook 2's hand-back: the last path traced frame, held, giving way to this one)
  var shown = col * R.env.x;
  if (R.hand.x > 0.0) { shown = mix(shown, textureLoad(heldTex, vec2i(id0.xy), 0).rgb, R.hand.x); }
  textureStore(outTex, vec2i(id0.xy), vec4f(shown, 1.0));
}

// The spheres' pass (the shading split, gfx.js): each sphere pixel's bounces, and the ray that leaves them traced; where
// it meets the city, what it met left for the walls' pipeline or the rest's to shade (main, above), each with only its
// own code. Shaded here, in a kernel holding all the city's shading, a sphere's pixels ran it all: neighbours in a
// sphere see a wall, a street, a roof, and each group of them ran every kind of shading in turn; split, the spheres took
// 1.1 to 2 ms of a 4K frame in hook 2 and the ending, from 1.6 to 2.9. (Shaded in the camera's walls' and rest's
// pipelines instead, they put a second copy of the shading in each, and the camera's own pixels paid.) Each pixel's leaf: the ray's start (which sphere, and where on it, an octahedral
// direction in 15 bits each way), its direction (octahedral, in single floats), what it met (as the land texture has it);
// then what the bounces add and how they tint it (half floats).
fn octOf(n: vec3f) -> vec2f {
  let e = n.xy / (abs(n.x) + abs(n.y) + abs(n.z));
  return select(e, (1.0 - abs(e.yx)) * select(vec2f(-1.0), vec2f(1.0), e >= vec2f(0.0)), n.z < 0.0);
}
fn octPack(n: vec3f, bits: u32) -> u32 {
  let m = f32((1u << bits) - 1u);
  let q = vec2u(round(clamp(octOf(n) * 0.5 + 0.5, vec2f(0.0), vec2f(1.0)) * m));
  return (q.x << bits) | q.y;
}
fn octUnpack(u: u32, bits: u32) -> vec3f {
  let m = (1u << bits) - 1u;
  return octDir(vec2f(f32((u >> bits) & m), f32(u & m)) / f32(m) * 2.0 - 1.0);
}
fn octDir(e: vec2f) -> vec3f {
  var n = vec3f(e, 1.0 - abs(e.x) - abs(e.y));
  let k = max(-n.z, 0.0);
  n.x += select(k, -k, n.x >= 0.0);
  n.y += select(k, -k, n.y >= 0.0);
  return normalize(n);
}
// (each group of 64 pixels counts its own leaves, then takes its places in the lists at once: one atomic a group, not one a
// pixel on the same two counters)
var<workgroup> wgN: array<atomic<u32>, 2>;
var<workgroup> wgBase: array<u32, 2>;
@compute @workgroup_size(8, 8) fn orbs(@builtin(global_invocation_id) id0: vec3u, @builtin(local_invocation_index) li: u32) {
  if (li == 0u) { atomicStore(&wgN[0], 0u); atomicStore(&wgN[1], 0u); }
  workgroupBarrier();
  let list = orbPixel(id0);
  var mine = 0u;
  if (list < 2u) { mine = atomicAdd(&wgN[list], 1u); }
  workgroupBarrier();
  if (li == 0u) {
    let n = vec2u(atomicLoad(&wgN[0]), atomicLoad(&wgN[1]));
    if (n.x > 0u) { wgBase[0] = atomicAdd(&leafLists.n0, n.x); }
    if (n.y > 0u) { wgBase[1] = atomicAdd(&leafLists.n1, n.y); }
  }
  workgroupBarrier();
  if (list < 2u) { leafLists.ids[wgBase[list] + mine + select(0u, leafCap(), list == 1u)] = id0.x | (id0.y << 16u); }
}
// The drop's own pass (gfx.js, while R.drop.z): the water drop by the lens, the one thing in focus, traced on its own at
// R.drop.z rays a frame unit (4K's: on a 1080p screen, four to a pixel) over a box round it (from R.drop.xy, R.drop2.xy
// rays each way), into a texture of its own that compose lays over the city traced round it, at a share of the frame
// and out of focus (the drop left out of the camera's rays there). The spheres' pass and its leaves made a second way:
// each ray's leaf kept in the leaf textures in the order of the rays, a row of the box after another.
override DROP: bool = false;
fn dropPass() -> bool { return R.drop.z > 0.0; }
// (where in the frame a ray of the box is, as cameraRay takes it)
fn dropFc(id: vec2u) -> vec2f { return (R.drop.xy + (vec2f(id) + 0.5) / R.drop.z) / UNITS * realRes(); }
fn leafTexel(id: vec2u) -> vec2i {
  if (!DROP) { return vec2i(id); }
  let n = id.y * u32(R.drop2.x) + id.x;
  let w = u32(F.res.x);
  return vec2i(i32(n % w), i32(n / w));
}

// (a sphere pixel shaded here, or its leaf left: 0, to the walls' list; 1, to the rest's; 2, neither)
fn orbPixel(id0: vec3u) -> u32 {
  if (DROP) {
    // (the drop's pass: the drop where it's met, nothing (clear) where it isn't)
    if (f32(id0.x) >= R.drop2.x || f32(id0.y) >= R.drop2.y) { return 2u; }
    let rd = cameraRay(dropFc(id0.xy));
    let t = orbHit(R.cam.xyz, rd, R.orbA);
    if (t <= 0.0) { textureStore(outTex, vec2i(id0.xy), vec4f(0.0)); return 2u; }
    return orbShade(id0, rd, vec4f(t, 10.0, 0.0, 0.0), false);
  }
  if (f32(id0.x) >= realRes().x || f32(id0.y) >= realRes().y) { return 2u; }
  if (pathOn()) { return 2u; }
  // (a torn band's the rest's pipeline's; the tube's, its raster's own pixels)
  let tear = tearAt(f32(id0.y));
  var id = id0;
  if (tear.mode != 0) {
    if (tear.mode != 4) { return 2u; }
    id.x = u32(clamp(f32(id0.x) + tear.shift, 0.0, realRes().x - 1.0));
    let cell = realRes().y / 180.0;
    id = vec3u(vec2u((floor(vec2f(id.xy) / cell) + 0.5) * cell), 0u);
  }
  let g = landAt(vec2i(id.xy));
  if (!isOrb(g)) { return 2u; }
  return orbShade(id0, cameraRay(vec2f(id.xy) + 0.5), g, tear.mode == 4);
}
fn orbShade(id0: vec3u, rd: vec3f, g: vec4f, tube: bool) -> u32 {
  let b = orbBounces(R.cam.xyz, rd);
  var col: vec3f;
  if (b.n > 2) {
    col = b.add + b.tint * glance(b.ro, b.rd);
  } else {
    let h = trace(b.ro, b.rd, 600.0, 120, false);
    if (orbsHit(b.ro, b.rd, select(h.t, 1e9, h.kind == 0)).x > 0.0) {
      col = b.add + b.tint * glance(b.ro, b.rd);
    } else if (h.kind == 0) {
      col = b.add + b.tint * (mix(haze(b.rd), sky(b.rd), smoothstep(-0.005, 0.03, b.rd.y)) + modelSeen(b.ro, b.rd, 1e4));
    } else {
      // (the start: on the sphere it left, just off it, as orbBounces leaves it)
      let s = select(R.orbA, R.orbB, b.orb == 1u);
      let hit = landPack(vec4f(h.t, f32(h.kind + 16 * faceIndex(h.n) + 128 * h.sub), vec2f(h.c)));
      let e = octOf(b.rd);
      textureStore(leafAW, leafTexel(id0.xy), vec4u((b.orb << 30u) | octPack(normalize(b.ro - s.xyz), 15u), bitcast<u32>(e.x), hit.x, hit.y));
      let add = min(b.add, vec3f(6e4));
      textureStore(leafBW, leafTexel(id0.xy), vec4u(pack2x16float(add.rg), pack2x16float(vec2f(add.b, b.tint.r)), pack2x16float(b.tint.gb),
                                                     bitcast<u32>(e.y)));
      return select(1u, 0u, isWall(unpackLand(hit.xy)));
    }
  }
  finishPixel(id0, rd, g, g.x, col, tube);
  return 2u;
}

// The leaves, listed by the spheres' pass: those whose last ray met a wall, then the rest (from leafCap()), each list's
// count after its indirect dispatch's three numbers (leafArgs). Each list shaded by a pipeline of its own (leafShade,
// PIXELS 5 the walls', 6 the rest's), so neither the camera's walls nor its rest carry a second copy of the shading.
struct LeafLists { a0: vec3u, n0: atomic<u32>, a1: vec3u, n1: atomic<u32>, ids: array<u32> };
@group(0) @binding(49) var<storage, read_write> leafLists: LeafLists;
@group(0) @binding(50) var<storage, read> leafIds: array<u32>;      // (the same, read by leafShade: counts at 3 and 7, ids from 8)
fn leafCap() -> u32 { return select(u32(realRes().x) * u32(realRes().y), u32(F.res.x) * u32(F.res.y), DROP); }
@compute @workgroup_size(1) fn leafReset() {
  atomicStore(&leafLists.n0, 0u);
  atomicStore(&leafLists.n1, 0u);
}
@compute @workgroup_size(1) fn leafArgs() {
  leafLists.a0 = vec3u((atomicLoad(&leafLists.n0) + 63u) / 64u, 1u, 1u);
  leafLists.a1 = vec3u((atomicLoad(&leafLists.n1) + 63u) / 64u, 1u, 1u);
}
@compute @workgroup_size(64) fn leafShade(@builtin(global_invocation_id) gid: vec3u) {
  let rest = PIXELS == 6u;
  if (gid.x >= leafIds[select(3u, 7u, rest)]) { return; }
  let q = leafIds[8u + gid.x + select(0u, leafCap(), rest)];
  let id0 = vec3u(q & 0xffffu, q >> 16u, 0u);
  // (the pixel the camera's ray samples: the tube's, its raster's own; none in the drop's pass)
  var tube = false;
  var id = id0;
  if (!DROP) {
    let tear = tearAt(f32(id0.y));
    if (tear.mode == 4) {
      tube = true;
      id.x = u32(clamp(f32(id0.x) + tear.shift, 0.0, realRes().x - 1.0));
      let cell = realRes().y / 180.0;
      id = vec3u(vec2u((floor(vec2f(id.xy) / cell) + 0.5) * cell), 0u);
    }
  }
  let la = textureLoad(leafA, leafTexel(id0.xy), 0);
  let lb = textureLoad(leafB, leafTexel(id0.xy), 0);
  let s = select(R.orbA, R.orbB, (la.x >> 30u) == 1u);
  let ro = s.xyz + octUnpack(la.x & 0x3fffffffu, 15u) * (s.w + 1e-3);
  let rv = octDir(vec2f(bitcast<f32>(la.y), bitcast<f32>(lb.w)));
  let add = vec3f(unpack2x16float(lb.x), unpack2x16float(lb.y).x);
  let tint = vec3f(unpack2x16float(lb.y).y, unpack2x16float(lb.z));
  pix = vec2i(id.xy);
  let col = add + tint * seenShaded(ro, rv, landed(unpackLand(la.zw)));
  if (DROP) {
    let rd = cameraRay(dropFc(id0.xy));
    let t = orbHit(R.cam.xyz, rd, R.orbA);
    finishPixel(id0, rd, vec4f(t, 10.0, 0.0, 0.0), t, col, false);
    return;
  }
  finishPixel(id0, cameraRay(vec2f(id.xy) + 0.5), landAt(vec2i(id.xy)), landAt(vec2i(id.xy)).x, col, tube);
}

// --- the world drawn by the beam ------------------------------------------------------------------------------
// Lines and points in the world, drawn by the beam over the traced picture (gfx.js draws what this writes as beam
// segments): the scene's own (the Model, the lyric), each projected through the camera and hidden where a building
// stands in front of it; and, in verse 2, what the waves leave of the buildings in a window of the map round the
// camera: each one's eight vertices behind the first wave, and its normals behind the second.

// a.w: the width (world units; negative: frame units); b.w: for a sign on a wall, which side its building is (the sign
// of it: + west, - east) and how high the sign reaches (its size), so it's only drawn where a building that tall holds
// it up; col.w: + 1 to hide behind buildings, + 2 for square ends (a piece of a chain: the Model's trail, smooth round
// its bends, where round ends added up to a bead at each join)
struct Seg3 { a: vec4f, b: vec4f, col: vec4f };
@group(0) @binding(11) var<storage, read> segs3: array<Seg3>;
@group(0) @binding(12) var<storage, read_write> beamOut: array<vec4f>;

const PER_CELL = 72u;                                 // 8 vertices, then up to 64 normals
const WIN = 64;                                       // the window's cells each way

fn camBasis() -> array<vec3f, 3> {
  let yaw = R.view.x;
  let pitch = R.view.y;
  let fwd = vec3f(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
  let right = vec3f(cos(yaw), 0.0, sin(yaw));
  return array<vec3f, 3>(fwd, right, cross(right, fwd));
}

// a point in frame units (1920 x 1080), and its depth along the view
fn toFrame(p: vec3f, B: array<vec3f, 3>) -> vec3f {
  let d = p - R.cam.xyz;
  let f = dot(d, B[0]);
  let k = tan(R.view.z * 0.5);
  let sx = dot(d, B[1]) / f / k;
  let sy = (dot(d, B[2]) / f - R.view.w) / (k * 9.0 / 16.0);
  return vec3f((sx + 1.0) * 960.0, (1.0 - sy) * 540.0, f);
}

// whether the camera sees a point (a ray traced to it)
fn seen(p: vec3f) -> bool {
  let L = p - R.cam.xyz;
  let dist = length(L);
  let rd = L / dist;
  var skip = 0.0;
  let tp = ceiling();
  if (R.cam.y > tp && rd.y < 0.0) { skip = (R.cam.y - tp) / -rd.y; }
  if (skip >= dist) { return true; }
  if (boxHit(R.cam.xyz, rd, dist * 0.997 - 0.08).x > 0.0) { return false; }
  let h = trace(R.cam.xyz + rd * skip, rd, dist - skip, 200, false);
  return !(h.kind >= 2 && h.t + skip < dist * 0.997 - 0.08);
}

fn none(i: u32) { beamOut[2u * i] = vec4f(-1e5); beamOut[2u * i + 1u] = vec4f(0.0); }

// The build's raindrop (Whitted's glass sphere made water: R.orbs.w its index): what the beam draws behind it is hidden
// by it, and seen through it as the drop bends it, upside down and small, across the whole of its wide view (the signs the
// light painting wrote in the air too, inverted with the rest). gfx.js sends each line twice while it's on, the second
// flagged (beamCopy): drawn only as the drop bends it. A point behind the drop:
// the camera's ray the drop bends onto it, found in the plane through the camera, the drop's middle and the point (each
// ray in, bent twice, out); returned as a point on that ray as far off as the point (w 1), or the point as it was (w 0:
// out of the drop's reach). Not `wide`: whether the drop hides the point (w 1).
var<private> beamCopy: bool;
var<private> beamUnbent: bool;     // (a line drawn where it is whatever the drop does: the Model's own)
fn dropOn() -> bool { return R.orbs.w > 1.0 && R.orbA.w > 0.0 && R.orbs.x < 0.5; }
fn dropRayAt(a: f32, L: f32, rad: f32, n: f32, z: f32) -> f32 {
  let d = vec2f(cos(a), sin(a));
  let C = vec2f(L, 0.0);
  let s = L * d.y;
  let t1 = L * d.x - sqrt(max(rad * rad - s * s, 0.0));
  let p1 = d * t1;
  let r1 = refract(vec3f(d, 0.0), vec3f((p1 - C) / rad, 0.0), 1.0 / n).xy;
  let p2 = p1 + r1 * (-2.0 * dot(r1, p1 - C));
  let d2 = refract(vec3f(r1, 0.0), vec3f(-(p2 - C) / rad, 0.0), n).xy;
  return p2.y + (z - p2.x) / max(d2.x, 1e-4) * d2.y;
}
fn dropSeen(p: vec3f, wide: bool) -> vec4f {
  let E = R.cam.xyz;
  let toC = R.orbA.xyz - E;
  let L = length(toC);
  let u = toC / L;
  let v = p - E;
  let z = dot(v, u);
  let w = v - u * z;
  let rho = length(w);
  let amax = asin(min(R.orbA.w / L, 0.999));
  if (z <= L) { return vec4f(p, 0.0); }
  if (!wide) { return vec4f(p, select(0.0, 1.0, atan2(rho, z) < amax)); }
  let e = select(w / rho, normalize(cross(u, vec3f(0.0, 1.0, 0.0))), rho < 1e-5);
  // (a ray in above the axis comes out below it, past the drop's focus: the point's ray is the other side, found by
  // halving the range)
  var lo = -amax * 0.999;
  var hi = 0.0;
  if (dropRayAt(lo, L, R.orbA.w, R.orbs.w, z) < rho) { return vec4f(p, 0.0); }
  for (var k = 0; k < 22; k++) {
    let m = 0.5 * (lo + hi);
    if (dropRayAt(m, L, R.orbA.w, R.orbs.w, z) > rho) { lo = m; } else { hi = m; }
  }
  let a = 0.5 * (lo + hi);
  return vec4f(E + (u * cos(a) + e * sin(a)) * length(v), 1.0);
}

fn emit(i: u32, a0: vec3f, b0: vec3f, col: vec3f, width: f32, hide: bool) {
  let B = camBasis();
  var a = a0;
  var b = b0;
  let near = 0.05;
  let fa = dot(a - R.cam.xyz, B[0]);
  let fb = dot(b - R.cam.xyz, B[0]);
  if (fa < near && fb < near) { none(i); return; }
  if (fa < near) { a = mix(a, b, (near - fa) / (fb - fa)); }
  if (fb < near) { b = mix(b, a, (near - fb) / (fa - fb)); }
  var bent = false;
  if (dropOn() && !beamUnbent) {
    let da = dropSeen(a, beamCopy);
    let db = dropSeen(b, beamCopy);
    if (beamCopy) {
      // (the copy: both ends where the drop bends them, or not drawn)
      if (da.w < 0.5 || db.w < 0.5) { none(i); return; }
      a = da.xyz;
      b = db.xyz;
      bent = true;
    } else if (da.w > 0.5 || db.w > 0.5) { none(i); return; }
  } else if (beamCopy) { none(i); return; }
  let m = (a + b) * 0.5;
  if (hide && !bent && !seen(m)) { none(i); return; }
  let toM = m - R.cam.xyz;
  let fs = fogSpan(R.cam.xyz, normalize(toM), length(toM));
  let through = exp(-R.fog.x * (fs.y - fs.x) - murkDepth(R.cam.xyz, normalize(toM), length(toM)));
  let pa = toFrame(a, B);
  let pb = toFrame(b, B);
  let f = min(pa.z, pb.z);
  var sigma = -width;
  if (width > 0.0) { sigma = width * 960.0 / (tan(R.view.z * 0.5) * f); }
  // (seen through the drop: fine, as it shrinks what it shows, and a little dimmer)
  if (bent) { sigma = min(abs(sigma), 1.3) * sign(sigma); }
  beamOut[2u * i] = vec4f(pa.xy, pb.xy);
  beamOut[2u * i + 1u] = vec4f(col * through * select(1.0, 0.75, bent), sigma);
}

// The rain: drops in a box round the camera, each falling at its own speed and wrapping round the box as the camera
// moves, drawn as the streak it makes in a 30th of a second; faintly lit by the city, and green near the Model.
const RAIN = 8192u;
fn rainDrop(i: u32, k: u32) {
  let fk = f32(k);
  // (it falls from the cloud deck: thinning as the camera rises towards it, none above)
  if (k >= RAIN || fk >= R.line2.y * f32(RAIN) * (1.0 - smoothstep(300.0, 1450.0, R.cam.y))) { none(i); return; }
  let B = vec3f(36.0, 22.0, 36.0);
  let f = camBasis()[0];
  let lo = R.cam.xyz + vec3f(f.x, 0.0, f.z) * 14.0 - B * 0.5 + vec3f(0.0, 6.0, 0.0);
  let speed = 10.0 + 4.0 * lattice(vec2f(fk, 4.0));
  var q = vec3f(lattice(vec2f(fk, 1.0)), lattice(vec2f(fk, 2.0)), lattice(vec2f(fk, 3.0))) * B + R.rainShift.xyz;
  q.y -= R.modelCol.w * speed;
  q = q - B * floor((q - lo) / B);
  if (q.y < 0.05) { none(i); return; }
  // (none falls inside the Cornell box, under its ceiling)
  if (boxFloor(q.xz) && q.y < R.box0.y * R.box2.x + 0.5) { none(i); return; }
  let L = modelPos() - q;
  var col = vec3f(0.6, 0.65, 0.75) * 0.05 + R.modelCol.rgb * R.model.w * 0.002 / (dot(L, L) + 1.0);
  // (the streak is how far it falls while the shutter's open: longer as the world's clock runs faster, the build's, and
  // a bead of light when it stops, brighter, the light it catches no longer spread along a streak)
  let shutter = 1.0 + R.look2.z;
  col *= select(1.0 / sqrt(shutter), mix(7.0, 1.0, shutter), shutter < 1.0);
  emit(i, q, q + vec3f(0.04, speed / 30.0, 0.0) * shutter, col, 0.008, true);
}

// "raytrace": the Model's burst of rays, traced through the city as Whitted's tracer traced them. Each ray goes to what
// it meets, and on off a mirror (the glass towers, the pods and bridges, the wet road, the mirror sphere) or through the
// glass sphere, bent going in and coming out, until something dull stops it or it has gone six ways. Drawn by the beam:
// a pulse of light running along each path at R.orbs.y units a second, and behind it, faintly, the last of the path it
// has taken, so each bounce stays drawn for a moment. Two lines per ray and leg (the pulse, the path).
const RAYS = 256u;
const LEGS = 6u;
fn rayLeg(i: u32, k0: u32) {
  let age = R.modelCol.w - R.rays.x;
  let k = k0 >> 1u;
  let trail = (k0 & 1u) == 1u;
  if (k >= RAYS * LEGS || R.rays.x > 1e5 || age <= 0.0 || age > 1.3) { none(i); return; }
  let r = k / LEGS;
  let leg = k - r * LEGS;
  let front = age * R.orbs.y;
  let tail = 12.0;
  // its direction: spread over a cone ahead of the Model, up the canyon (away from the camera), most near level
  let az = (fract(f32(r) * 0.6180339) - 0.5) * 2.3;
  let el = asin(mix(-0.32, 0.42, (f32(r) + 0.5) / f32(RAYS)));
  var d = vec3f(sin(az) * cos(el), sin(el), -cos(az) * cos(el));
  var p = R.rays.yzw;
  var walked = 0.0;
  var bright = 1.0;
  var inGlass = false;
  for (var s = 0u; s <= leg; s++) {
    var tHit: f32;
    var kind: i32;
    var n: vec3f;
    var tall = 0.0;
    if (inGlass) {
      tHit = -2.0 * dot(d, p - R.orbA.xyz);
      kind = 12;
      n = normalize(p + d * tHit - R.orbA.xyz);
    } else {
      let h = trace(p, d, 220.0, 90, false);
      tHit = h.t;
      kind = h.kind;
      n = h.n;
      tall = h.h;
      let o = orbsHit(p, d, h.t);
      if (o.x > 0.0) {
        tHit = o.x;
        kind = 10 + i32(o.y);
        n = normalize(p + d * o.x - select(R.orbA, R.orbB, o.y > 0.5).xyz);
      }
    }
    if (s == leg) {
      // this leg: the part the pulse is on now, or all of it the light has reached
      let a = select(max(walked, front - tail), walked, trail);
      let b = min(walked + tHit, front);
      if (b <= a) { none(i); return; }
      // (all of it gone before "light", on the cut)
      let gone = 1.0 - smoothstep(0.38, 0.54, age);
      var col = (R.modelCol.rgb * 1.3 + vec3f(0.25)) * exp(-(front - b) / tail * 1.6) * bright * gone;
      if (trail) { col = R.modelCol.rgb * 0.08 * bright * gone * exp(-max(front - b, 0.0) / 28.0); }
      emit(i, p + d * (a - walked), p + d * (b - walked), col, select(-1.25, -0.8, trail), true);
      return;
    }
    walked += tHit;
    if (walked > front || kind == 0) { none(i); return; }
    let q = p + d * tHit;
    if (kind == 10) {
      // into the glass, bent towards the normal
      d = refract(d, n, 1.0 / 1.5);
      p = q - n * 1e-3;
      inGlass = true;
      bright *= 0.92;
    } else if (kind == 12) {
      // and out of it, bent away
      d = refract(d, -n, 1.5);
      p = q + n * 1e-3;
      inGlass = false;
      bright *= 0.92;
    } else if (kind == 1 || kind == 11 || (kind >= 4 && kind <= 8) || (kind == 2 && tall >= 9.0)) {
      d = reflect(d, n);
      p = q + n * 1e-3;
      bright *= select(0.75, 0.92, kind == 11);
    } else {
      none(i);
      return;
    }
  }
  none(i);
}

@compute @workgroup_size(64) fn worldBeam(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  let nScene = u32(R.win.w);
  if (i < nScene) {
    let s = segs3[i];
    if (s.b.w != 0.0) {
      let wall = vec2f(0.5 * (s.a.x + s.b.x) - sign(s.b.w) * 1.5, 0.5 * (s.a.z + s.b.z));
      if (block(vec2i(floor(wall / R.map.x))).x < abs(s.b.w) + 0.4) { none(i); return; }
    }
    let flags = u32(s.col.w + 0.5);
    beamCopy = (flags & 4u) != 0u;
    beamUnbent = (flags & 8u) != 0u;
    emit(i, s.a.xyz, s.b.xyz, s.col.rgb, s.a.w, (flags & 1u) != 0u);
    // (square ends: the beam's width sent negative, beam.wgsl)
    if ((flags & 2u) != 0u) { beamOut[2u * i + 1u].w = -beamOut[2u * i + 1u].w; }
    return;
  }
  let j = i - nScene;
  let cellSlots = u32(WIN * WIN) * PER_CELL;
  // (the raytrace burst's rays, traced through the glass sphere already: not bent again)
  if (j >= cellSlots + RAIN) { beamUnbent = true; rayLeg(i, j - cellSlots - RAIN); return; }
  if (j >= cellSlots) { rainDrop(i, j - cellSlots); return; }
  if (R.win.z <= 0.0) { none(i); return; }
  let cellNo = j / PER_CELL;
  let slot = j - cellNo * PER_CELL;
  if (cellNo >= u32(WIN * WIN)) { return; }
  let row = i32(cellNo) / WIN;
  let c = vec2i(i32(R.win.x) - WIN / 2 + (i32(cellNo) - row * WIN), i32(R.win.y) - WIN / 2 + row);
  let b = block(c);
  let mid = middle(c);
  if (slot >= 68u) {
    // the dystopia's towers: a red warning light on two corners of the roof and at the top of its mast, if it has one,
    // each tower blinking at its own moment (aircraft lights, slow), lost in the murk with distance; and the mast
    // itself, a thin line of steel catching the city's glow
    if (!neonCity() || b.x < 15.0 || lightsSince(mid) <= 0.0 || unitAt(c) > 0.0) { none(i); return; }
    let l = lot(c);
    let m = part(c, b.x, l, grown(c), 5);
    let mx = (m[0] + m[1]) * 0.5;
    if (slot == 71u) {
      if (m[0].x > m[1].x) { none(i); return; }
      emit(i, vec3f(mx.x, m[0].y, mx.z), vec3f(mx.x, m[1].y, mx.z), vec3f(0.5, 0.3, 0.5) * 0.05, 0.12, true);
      return;
    }
    let blink = fract(R.modelCol.w * 0.55 + hash1(vec2f(c) * 4.3));
    if (blink > 0.22) { none(i); return; }
    let tb = massTop(massOf(c, b));
    let rt = vec4f(tb[0].xz, tb[1].xz);
    var at = select(vec3f(rt.x + 0.2, b.x + 0.25, rt.y + 0.2), vec3f(rt.z - 0.2, b.x + 0.25, rt.w - 0.2), slot == 69u);
    if (slot == 70u) {
      if (m[0].x > m[1].x) { none(i); return; }
      at = vec3f(mx.x, m[1].y + 0.1, mx.z);
    }
    emit(i, at, at, vec3f(1.0, 0.05, 0.02) * 3.5 * (1.0 - blink / 0.22), -2.2, true);
    return;
  }
  let sv = since(0, mid);                              // since the vertices were left
  let sn = since(1, mid);                              // since the faces came back
  let st = since(2, mid);                              // since they were textured
  if (b.x <= 0.0 || sv < 0.0 || st > 0.35) { none(i); return; }
  let l = lot(c);
  let lo = vec3f(l.x, 0.0, l.y);
  let hi = vec3f(l.z, b.x, l.w);
  let fade = 1.0 - smoothstep(0.0, 0.35, st);
  if (slot < 8u) {
    // a vertex: a point, brightest as the wave reaches it
    let v = select(lo, hi, vec3<bool>((slot & 1u) != 0u, (slot & 4u) != 0u, (slot & 2u) != 0u));
    let flash = 1.0 + 3.0 * exp(-sv * 8.0);
    emit(i, v, v, vec3f(0.7, 0.85, 1.0) * 0.7 * flash * fade, -1.1, true);
    return;
  }
  if (sn < 0.0) { none(i); return; }
  // a normal: a short line out of a face, a few to a wall (two across, one every five storeys) and one on the roof;
  // the brighter the more it faces the Model, as a sunflower turns to the sun
  let k = slot - 8u;
  var at: vec3f;
  var n: vec3f;
  if (k < 56u) {
    let wall = k / 14u;
    let r = k - wall * 14u;
    let col = f32(r & 1u);
    let y = 2.5 + 5.0 * f32(r >> 1u);
    if (y > b.x - 0.5) { none(i); return; }
    let u = 0.25 + 0.5 * col;
    if (wall == 0u) { n = vec3f(-1.0, 0.0, 0.0); at = vec3f(lo.x, y, mix(lo.z, hi.z, u)); }
    else if (wall == 1u) { n = vec3f(1.0, 0.0, 0.0); at = vec3f(hi.x, y, mix(lo.z, hi.z, u)); }
    else if (wall == 2u) { n = vec3f(0.0, 0.0, -1.0); at = vec3f(mix(lo.x, hi.x, u), y, lo.z); }
    else { n = vec3f(0.0, 0.0, 1.0); at = vec3f(mix(lo.x, hi.x, u), y, hi.z); }
  } else if (k < 60u) {
    let q = k - 56u;
    n = vec3f(0.0, 1.0, 0.0);
    at = vec3f(mix(lo.x, hi.x, 0.3 + 0.4 * f32(q & 1u)), b.x, mix(lo.z, hi.z, 0.3 + 0.4 * f32(q >> 1u)));
  } else { none(i); return; }
  var face = 0.0;
  if (modelPower() > 0.0) { face = max(dot(normalize(modelPos() - at), n), 0.0); }
  let grow = smoothstep(0.0, 0.12, sn);
  let col = mix(vec3f(0.25, 0.4, 0.9) * 0.35, R.modelCol.rgb * 1.4, face * face);
  emit(i, at + n * 0.02, at + n * (0.02 + 1.8 * grow), col * fade, -1.0, true);
}
