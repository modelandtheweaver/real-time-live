// The camera's rays' first hits, drawn (for speed). Where a pixel's ray lands was found by walking
// it through the city's map block by block (primary, real.wgsl), and at 4K that walk took 2.2 to 3.8 ms a frame: most
// rays do the work of ten blocks or fewer, so the cost was each block's step (its record read, its boxes tested, the
// skip maps looked at), not how far the rays went. But the city the camera sees is boxes, and finding which box each
// pixel sees first is what the rasterizer is for. So the cells pass (shadow.wgsl) lists every box of each block in view
// (its building's boxes, what stands on its roof, the neon city's pods and bridges) and each is drawn: each pixel it
// covers works out its own ray's distance to the face it covers, exactly as the walk's box test does, and the depth test
// keeps the nearest. Then the ground, the spheres, the Cornell box and the spire, each drawn the same way. The land
// texture and primT come out as the walk left them. (The walk stays for the reflections, the shadows, the spheres' last
// rays and the Model's light, and for the camera's own rays when it's above the roofs or the city's as built:
// gfx.js's landRaster.)
//
// The depth is reversed (near / the distance along the view: the precision where the city needs it), and a building's
// boxes that share a wall (a tower kept on its podium's street line, a pod not yet grown out of its tower) are each
// drawn a hair further off than the box before them (2e-5 of the way, a rank: less and they fought, more and they hid
// what stood just in front), so the box the walk would have kept (the first of the block's it tested) wins the tie. The
// things on the roofs share no face with anything, and drawn a hair further off their sides lost pixels to the roof
// behind them, seen from above.

const LAND_NEAR = 0.02;                              // the nearest the camera sees (units along the view)
const LAND_FAR = 1100.0;                             // the furthest a camera's ray goes (as the walk's: primary)
const LAND_STEPS = 180;                              // and the walk's steps: a block a step, x or z
// The lists: the boxes in the camera's own reach; the water tanks there (each tested as its drum, lid and stand); from
// above the roofs, the boxes and tanks of the window's blocks beyond it, each pixel keeping them only where its own walk
// would reach (landWalkReaches); and the drop's city of cities, the boxes and tanks of the district its levels hold (each
// drawn once for every level: landPortalVs). How many each holds, and where each starts (in boxes).
const LAND_LISTS = 6;
const LAND_CAPS = array<u32, 6>(262144u, 32768u, 131072u, 16384u, 2048u, 512u);
const LAND_AT = array<u32, 6>(0u, 262144u, 294912u, 425984u, 442368u, 444416u);
// Each list's indirect draw's four numbers, then each box as two vec4s: lo and the land texture's second word for it
// (kind, sub, cell; landPack's), hi.
struct LandArgs { corners: u32, count: atomic<u32>, first: u32, firstInstance: u32 };
struct LandDraws { args: array<LandArgs, 6>, boxes: array<vec4f> };
@group(0) @binding(51) var<storage, read_write> landDraws: LandDraws;
@group(0) @binding(52) var<storage, read> landList: array<vec4f>;    // (the same list, read by the drawing: from 6)

fn landRaster() -> bool { return R.maps.z > 0.5; }
fn landAbove() -> bool { return R.maps.w > 0.5; }                  // (the camera above the roofs: gfx.js's landFill)

// (the lists emptied before the cells pass, each frame)
@compute @workgroup_size(1) fn landReset() {
  for (var k = 0; k < LAND_LISTS; k++) {
    landDraws.args[k].corners = select(36u, 36u * portalSlots(), k >= 4);
    atomicStore(&landDraws.args[k].count, 0u);
    landDraws.args[k].first = 0u;
    landDraws.args[k].firstInstance = 0u;
  }
}

// Whether any of a box could be in view: its bounding sphere against the view's four sides and behind the camera.
fn landSeen(lo: vec3f, hi: vec3f) -> bool {
  let r = length(hi - lo) * 0.5;
  let B = camBasis();
  let d = (lo + hi) * 0.5 - R.cam.xyz;
  let f = dot(d, B[0]);
  if (f < -r) { return false; }
  let k = tan(R.view.z * 0.5);
  if (abs(dot(d, B[1])) - k * f > r * sqrt(1.0 + k * k)) { return false; }
  let ky = k * realRes().y / realRes().x;
  let top = R.view.w + ky;
  let bottom = R.view.w - ky;
  let y = dot(d, B[2]);
  return y - top * f <= r * sqrt(1.0 + top * top) && bottom * f - y <= r * sqrt(1.0 + bottom * bottom);
}

// Whether the walk from the camera reaches block c (each of its steps a block across in x or z, the skip maps' jumps
// charged as many); whether block c is in the camera's own reach (all of it reached, its nearest no further than the
// rays go: from above the roofs, every ray's walk reaches it too, starting further along); and whether it's in view (its
// square up to its roof's things).
fn landReached(c: vec2i) -> bool { let d = abs(c - camCell()); return d.x + d.y < LAND_STEPS; }
fn landBlockNear(c: vec2i) -> bool {
  if (!landReached(c)) { return false; }
  let lo = vec2f(c) * R.map.x;
  let near = clamp(R.cam.xz, lo, lo + R.map.x) - R.cam.xz;
  return dot(near, near) <= LAND_FAR * LAND_FAR;
}
fn landBlockInView(c: vec2i, h: f32) -> bool {
  let lo = vec2f(c) * R.map.x;
  return landSeen(vec3f(lo.x, 0.0, lo.y), vec3f(lo.x + R.map.x, h + 2.3, lo.y + R.map.x));
}
// (from above the roofs: whether the walk of the ray rd, from where it comes down past the roofs, reaches block c: within
// its steps, and entering the block no further on than it goes)
fn landWalkReaches(rd: vec3f, c: vec2i) -> bool {
  let ro = R.cam.xyz;
  if (rd.y >= 0.0) { return false; }
  let skip = (ro.y - ceiling()) / -rd.y;
  if (skip > 4000.0) { return false; }
  let C = R.map.x;
  let d = abs(c - vec2i(floor((ro.xz + rd.xz * max(skip, 0.0)) / C)));
  if (d.x + d.y >= LAND_STEPS) { return false; }
  let inv = recip(rd).xz;
  let ta = (vec2f(c) * C - ro.xz) * inv;
  let tb = (vec2f(c + 1) * C - ro.xz) * inv;
  return max(min(ta.x, tb.x), min(ta.y, tb.y)) <= max(skip, 0.0) + LAND_FAR;
}

// A box of block c into its list: kind (2 a building's box, 3 a thing on its roof, 4 to 8 a pod or bridge), sub (which
// of them), whether it's a water tank, and which lists (0 the camera's own reach, 2 beyond it, 4 the city of cities'
// district; a tank's the next).
fn landBox(c: vec2i, lo: vec3f, hi: vec3f, kind: i32, sub: i32, tank: bool, lists: u32) {
  if (!(lo.x < hi.x)) { return; }
  let d = clamp(c - camCell() + 1024, vec2i(0), vec2i(2047));
  let word = u32(kind + 128 * sub) | (u32(d.x) << 10u) | (u32(d.y) << 21u);
  let k = lists + select(0u, 1u, tank);
  let i = atomicAdd(&landDraws.args[k].count, 1u);
  if (i < LAND_CAPS[k]) {
    let at = 2u * (LAND_AT[k] + i);
    landDraws.boxes[at] = vec4f(lo, bitcast<f32>(word));
    landDraws.boxes[at + 1u] = vec4f(hi, 0.0);
  }
}

// Block c's building and the things on its roof, as the walk (trace) would test them: its boxes (the city pass's
// massing; or its lot's one box, the setbacks off), then what stands on its roof (not on verse 3's die). Its pods and
// bridges are listed by the cells pass as it works them out.
fn landBuilding(c: vec2i, r: CellRec, lists: u32) {
  let l = r.lot;
  let m = recMass(r);
  if (m.n > 1 && !off(8u)) {
    for (var k = 0; k < m.n; k++) { let e = massBox(m, k); landBox(c, e[0], e[1], 2, k, false, lists); }
  } else {
    landBox(c, vec3f(l.x, 0.0, l.y), vec3f(l.z, r.b.x, l.w), 2, 0, false, lists);
  }
  if (!off(4u) && !recFlag(r, REC_UNIT)) {
    let tb = massTop(m);
    for (var k = 0; k < 4; k++) {
      let e = roofItem(c, tb[0], tb[1], k, 0);
      landBox(c, e[0], e[1], 3, k, k == 1, lists);
    }
  }
}

// --- the drawing ---------------------------------------------------------------------------------------------------
struct LandV { @builtin(position) pos: vec4f, @location(0) @interpolate(flat) lo: vec4f, @location(1) @interpolate(flat) hi: vec4f,
               @location(2) @interpolate(flat) face: u32, @location(3) @interpolate(flat) level: i32 };
struct LandF { @location(0) land: vec4u, @location(1) t: vec4f, };

// a point as the camera's lens projects it (as cameraRay casts it), its depth reversed; rank: how far behind a box that
// shares its face it's drawn
fn landClip(p: vec3f, rank: f32) -> vec4f {
  let B = camBasis();
  let k = tan(R.view.z * 0.5);
  let d = p - R.cam.xyz;
  let f = dot(d, B[0]);
  return vec4f(dot(d, B[1]) / k, (dot(d, B[2]) - R.view.w * f) / (k * realRes().y / realRes().x), LAND_NEAR * (1.0 - 2e-5 * rank), f);
}
// (the box's corner for this vertex, and which face its triangle is of: CUBE's faces in turn are -z, +z, -y, +y, -x,
// +x, FACES' 5 to 0)
fn landCorner(lo: vec3f, hi: vec3f, vi: u32) -> vec3f {
  let corner = CUBE[vi];
  return select(lo, hi, vec3<bool>((corner & 1u) != 0u, (corner & 2u) != 0u, (corner & 4u) != 0u));
}
fn landNone() -> LandV { var o: LandV; o.pos = vec4f(0.0, 0.0, -1.0, 1.0); return o; }

// the city's boxes, and its water tanks, from list LAND_LIST
override LAND_LIST: u32 = 0u;
@vertex fn landBoxVs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LandV { return landBoxV(vi, ii, 0); }
// (as level L of the drop's city of cities has it, where the camera sees it: landPortalVs)
fn landBoxV(vi: u32, ii: u32, L: i32) -> LandV {
  let face = 5u - vi / 6u;
  if (ii >= LAND_CAPS[LAND_LIST]) { return landNone(); }
  let at = 6u + 2u * (LAND_AT[LAND_LIST] + ii);
  let a = landList[at];
  let b = landList[at + 1u];
  if (face == 3u && a.y <= 0.0) { return landNone(); }      // (the underside of a box on the ground: never seen)
  let word = bitcast<u32>(a.w);
  let kind = i32(word & 15u);
  let rank = select(select(0.0, 3.0, kind >= 4), f32((word >> 7u) & 7u), kind == 2);
  var o: LandV;
  var p = landCorner(a.xyz, b.xyz, vi);
  if (L != 0) { p = fromLevel(p, L); }
  o.pos = landClip(p, rank);
  o.lo = a;
  o.hi = b;
  o.face = face;
  o.level = L;
  return o;
}
// (the ray's distance to the face, as the walk's box test has it)
fn landFace(ro: vec3f, inv: vec3f, lo: vec3f, hi: vec3f, face: u32) -> f32 {
  let ax = face >> 1u;
  return (select(lo[ax], hi[ax], (face & 1u) == 0u) - ro[ax]) * inv[ax];
}
fn landBoxAt(v: LandV, rd: vec3f) -> LandF {
  let t = landFace(R.cam.xyz, recip(rd), v.lo.xyz, v.hi.xyz, v.face);
  return LandF(vec4u(landBits(t), bitcast<u32>(v.lo.w) | (v.face << 4u), 0u, 0u), vec4f(t));
}
@fragment fn landBoxFs(v: LandV) -> LandF { return landBoxAt(v, cameraRay(v.pos.xy)); }
// (a tank: its drum, lid and stand inside the box drawn, or nothing (t 1e9); nothing else stands in its box, so the box's
// own depth keeps what's behind it right)
fn landTankAt(v: LandV, rd: vec3f) -> LandF {
  let b = tankHit(R.cam.xyz, rd, recip(rd), v.lo.xyz, v.hi.xyz);
  return LandF(vec4u(landBits(b.t), bitcast<u32>(v.lo.w) | (u32(faceIndex(b.n)) << 4u), 0u, 0u), vec4f(b.t));
}
@fragment fn landTankFs(v: LandV) -> LandF {
  let o = landTankAt(v, cameraRay(v.pos.xy));
  if (o.t.x >= 1e8) { discard; }
  return o;
}
// (beyond the camera's own reach, from above the roofs: only where this pixel's walk reaches the box's block)
fn landBlockOf(word: u32) -> vec2i { return vec2i(i32((word >> 10u) & 2047u), i32(word >> 21u)) - 1024 + camCell(); }
@fragment fn landBoxFarFs(v: LandV) -> LandF {
  let rd = cameraRay(v.pos.xy);
  if (!landWalkReaches(rd, landBlockOf(bitcast<u32>(v.lo.w)))) { discard; }
  return landBoxAt(v, rd);
}
@fragment fn landTankFarFs(v: LandV) -> LandF {
  let rd = cameraRay(v.pos.xy);
  let o = landTankAt(v, rd);
  if (o.t.x >= 1e8 || !landWalkReaches(rd, landBlockOf(bitcast<u32>(v.lo.w)))) { discard; }
  return o;
}

// The drop's city of cities (real.wgsl's tracePortal), drawn. Its levels are one city, each R.portal.w times smaller about
// the fixed point than the one round it, and a ray is in one level at a time: the level whose district (portalOuter, as
// big as it is in that level) it's in and whose box over the tower's roof (portalBox, the next level's district) it isn't.
// Those regions nest, each inside the one round it, so each level's district is drawn where the camera sees it (scaled
// about the fixed point: fromLevel), each pixel works out its ray's distance in that level's own units, from the camera
// as it stands there (camAt), and keeps the face only inside that level's district; the depth test keeps the nearest of
// every level's, as the walk would have met them in turn. Before the camera has fallen through a level, the outermost
// city is drawn from its own lists and only the levels in it come from here; after, the camera is inside a district,
// every ray goes on out through the districts round it, and only what lies beyond the outermost's (seldom more than the
// frame's corners) is walked (landFill). The walk through the levels for every pixel was 4.5 to 5 ms of a 4K frame.
// (each box drawn once for every level: the levels' slots, 36 corners each)
@vertex fn landPortalVs(@builtin(vertex_index) vj: u32, @builtin(instance_index) ii: u32) -> LandV {
  let slot = vj / 36u;
  return landBoxV(vj - slot * 36u, ii, portalSlotLevel(slot));
}
// (a level's face only inside its district; the outermost's anywhere)
fn portalHolds(p: vec3f, L: i32) -> bool {
  if (L <= -portalOut()) { return true; }
  let O = portalOuter();
  return all(p > O[0] - 1e-3) && all(p < O[1] + 1e-3);
}
// (a landing in level L: its distance in the level's units, the level in its lowest bits (landLevel); and as far as the
// camera sees it)
fn landInLevel(t: f32, word: u32, L: i32) -> LandF {
  return LandF(vec4u((landBits(t) & ~7u) | u32(L + 4), word, 0u, 0u), vec4f(t / levelScale(L)));
}
@fragment fn landPortalBoxFs(v: LandV) -> LandF {
  let rd = cameraRay(v.pos.xy);
  let ro = camAt(v.level);
  let t = landFace(ro, recip(rd), v.lo.xyz, v.hi.xyz, v.face);
  if (!portalHolds(ro + rd * t, v.level)) { discard; }
  return landInLevel(t, bitcast<u32>(v.lo.w) | (v.face << 4u), v.level);
}
@fragment fn landPortalTankFs(v: LandV) -> LandF {
  let rd = cameraRay(v.pos.xy);
  let ro = camAt(v.level);
  let b = tankHit(ro, rd, recip(rd), v.lo.xyz, v.hi.xyz);
  if (b.t >= 1e8 || !portalHolds(ro + rd * b.t, v.level)) { discard; }
  return landInLevel(b.t, bitcast<u32>(v.lo.w) | (u32(faceIndex(b.n)) << 4u), v.level);
}
// (each level's ground, under its district: a rank nearer than the tower's roof in the level round it, which it lies on)
@vertex fn landPortalGroundVs(@builtin(vertex_index) vi: u32, @builtin(instance_index) slot: u32) -> LandV {
  if (slot >= portalSlots()) { return landNone(); }
  let L = portalSlotLevel(slot);
  let O = portalOuter();
  let q = array<vec2f, 6>(vec2f(0.0, 0.0), vec2f(1.0, 0.0), vec2f(0.0, 1.0), vec2f(0.0, 1.0), vec2f(1.0, 0.0), vec2f(1.0, 1.0))[vi];
  var o: LandV;
  o.pos = landClip(fromLevel(vec3f(mix(O[0].x, O[1].x, q.x), 0.0, mix(O[0].z, O[1].z, q.y)), L), -1.0);
  o.level = L;
  return o;
}
@fragment fn landPortalGroundFs(v: LandV) -> LandF {
  let rd = cameraRay(v.pos.xy);
  let ro = camAt(v.level);
  if (rd.y >= 0.0) { discard; }
  let tg = -ro.y / rd.y;
  let g = landPack(vec4f(tg, 33.0, floor((ro.xz + rd.xz * tg) / R.map.x)));
  return landInLevel(tg, g.y, v.level);
}

// The ground: a square round the camera, each pixel's ray to it as the walk has it, no further than the rays go.
@vertex fn landGroundVs(@builtin(vertex_index) vi: u32) -> LandV {
  let q = array<vec2f, 6>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0));
  var o: LandV;
  o.pos = landClip(vec3f(R.cam.x + q[vi].x * (LAND_FAR + 20.0), 0.0, R.cam.z + q[vi].y * (LAND_FAR + 20.0)), 0.0);
  return o;
}
@fragment fn landGroundFs(v: LandV) -> LandF {
  let rd = cameraRay(v.pos.xy);
  let ro = R.cam.xyz;
  if (rd.y >= 0.0) { discard; }
  let tg = -ro.y * recip(rd).y;
  if (tg > LAND_FAR || tg <= 0.0) { discard; }
  let c = vec2f(floor((ro.xz + rd.xz * tg) / R.map.x));
  if (!landReached(vec2i(c))) { discard; }
  return LandF(landPack(vec4f(tg, 33.0, c)), vec4f(tg));
}

// Whitted's spheres: each its cube drawn (its far faces, so the camera inside the cube still sees it), each pixel's ray
// tested against the sphere, its own depth written.
struct LandSphereF { @location(0) land: vec4u, @location(1) t: vec4f, @builtin(frag_depth) depth: f32 };
@vertex fn landOrbVs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LandV {
  let s = select(R.orbA, R.orbB, ii == 1u);
  // (the water drop left out while it's traced on its own: real.wgsl's DROP)
  if (!feat(F_ORBS) || s.w <= 0.0 || (ii == 0u && dropPass())) { return landNone(); }
  var o: LandV;
  o.pos = landClip(landCorner(s.xyz - s.w, s.xyz + s.w, vi), 0.0);
  o.face = ii;
  return o;
}
@fragment fn landOrbFs(v: LandV) -> LandSphereF {
  let rd = cameraRay(v.pos.xy);
  let ro = R.cam.xyz;
  let t = orbHit(ro, rd, select(R.orbA, R.orbB, v.face == 1u));
  if (t <= 0.0) { discard; }
  return LandSphereF(landPack(vec4f(t, 10.0 + f32(v.face), 0.0, 0.0)), vec4f(t), clamp(LAND_NEAR / (t * dot(rd, camBasis()[0])), 0.0, 1.0));
}

// Hook 2's Cornell box (path.wgsl): its panels, each a quad, seen from either side.
@vertex fn landQuadVs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LandV {
  if (!feat(F_BOX) || !boxOn() || R.box2.x <= 0.0 || (ii == 3u && R.box2.x < 0.98)) { return landNone(); }
  let q = boxQuad(i32(ii));
  let k = array<vec2f, 6>(vec2f(0.0, 0.0), vec2f(1.0, 0.0), vec2f(0.0, 1.0), vec2f(0.0, 1.0), vec2f(1.0, 0.0), vec2f(1.0, 1.0))[vi];
  var o: LandV;
  o.pos = landClip(q.o + q.u * k.x + q.v * k.y, 0.0);
  o.face = ii;
  return o;
}
@fragment fn landQuadFs(v: LandV) -> LandF {
  let rd = cameraRay(v.pos.xy);
  let ro = R.cam.xyz;
  let q = boxQuad(i32(v.face));
  let t = dot(q.o - ro, q.n) / dot(rd, q.n);
  if (t <= 1e-3) { discard; }
  return LandF(landPack(vec4f(t, 12.0 + 16.0 * f32(v.face), 0.0, 0.0)), vec4f(t));
}

// Hook 2's words in the Cornell box (path.wgsl's lettersHit): each rod drawn as its box, each pixel it covers meeting
// the rod itself; kind 12, its part 4.
@vertex fn landLetterVs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LandV {
  if (!lettersOn() || i32(ii) >= i32(R.boxWords[min(i32(R.boxInk.x), 3) - 1])) { return landNone(); }
  let s = letterStroke(i32(ii));
  let r = R.boxInk.y;
  var o: LandV;
  o.pos = landClip(landCorner(min(s[0], s[1]) - r, max(s[0], s[1]) + r, vi), 0.0);
  o.face = ii;
  return o;
}
@fragment fn landLetterFs(v: LandV) -> LandSphereF {
  let rd = cameraRay(v.pos.xy);
  let s = letterStroke(i32(v.face));
  let t = capsuleHit(R.cam.xyz, rd, s[0], s[1], R.boxInk.y);
  if (t <= 1e-3) { discard; }
  return LandSphereF(landPack(vec4f(t, 12.0 + 16.0 * 4.0, 0.0, 0.0)), vec4f(t), clamp(LAND_NEAR / (t * dot(rd, camBasis()[0])), 0.0, 1.0));
}

// Hook 2's spire: its box, the squares gone from it letting the ray through (spireHit's).
@vertex fn landSpireVs(@builtin(vertex_index) vi: u32) -> LandV {
  let face = 5u - vi / 6u;
  if (!spireOn() || face == 3u) { return landNone(); }
  let b = spireBox();
  var o: LandV;
  o.pos = landClip(landCorner(b[0], b[1], vi), 0.0);
  o.lo = vec4f(b[0], 0.0);
  o.hi = vec4f(b[1], 0.0);
  o.face = face;
  return o;
}
@fragment fn landSpireFs(v: LandV) -> LandF {
  let rd = cameraRay(v.pos.xy);
  let ro = R.cam.xyz;
  let inv = 1.0 / select(rd, vec3f(1e-9), abs(rd) < vec3f(1e-9));
  let t = landFace(ro, inv, v.lo.xyz, v.hi.xyz, v.face);
  if (spireBit(ro + rd * t, FACES[v.face]).x > 0.5) { discard; }
  return LandF(landPack(vec4f(t, 13.0 + 16.0 * f32(v.face), R.spire.x, R.spire.z)), vec4f(t));
}

// From above the roofs (the camera over the city's tallest), the walk starts each ray where it comes down past them and
// goes on from there, so near the horizon it reaches beyond the window of blocks the drawing lists. Those pixels, the
// ones the drawing left empty, are walked here from where the ray leaves the window (no nearer than the walk's own
// start): inside it, the drawing found nothing the walk would have reached, and nor would the walk. The ground before
// there (the drawing's own stops LAND_FAR off) where the walk reaches it; the walk's steps counted from its own start as
// before, and its reach. (What it finds is further off than any street thing, so the things drawn after it are drawn in
// front, as they should be.)
@compute @workgroup_size(8, 8) fn landFill(@builtin(global_invocation_id) id: vec3u) {
  if (f32(id.x) >= realRes().x || f32(id.y) >= realRes().y) { return; }
  if (textureLoad(primT, vec2i(id.xy), 0).r > 0.0) { return; }
  let rd = cameraRay(vec2f(id.xy) + 0.5);
  // (the city of cities, from the first level the camera has fallen through: what lies beyond the outermost level's
  // district, walked through the levels as the camera's rays were (primary))
  if (portalOwn()) {
    let pp = tracePortal(rd, 1100.0, 180, true);
    if (pp.h.kind != 0) {
      let h = pp.h;
      var lv = landPack(vec4f(h.t, f32(h.kind + 16 * faceIndex(h.n) + 128 * h.sub), vec2f(h.c)));
      lv.x = (lv.x & ~7u) | u32(pp.L + 4);
      textureStore(landW, vec2i(id.xy), lv);
    }
    return;
  }
  let ro = R.cam.xyz;
  let tp = ceiling();
  if (rd.y >= 0.0 || ro.y <= tp) { return; }
  let skip = (ro.y - tp) / -rd.y;
  if (skip > 4000.0) { return; }
  let C = R.map.x;
  let inv = recip(rd);
  // (where the ray leaves the window, a couple of blocks short of it)
  let o = vec2f(tallOrigin()) * C;
  let e = o + f32(TALL_WIN) * C;
  let tw = min((select(o.x, e.x, rd.x > 0.0) - ro.x) * inv.x, (select(o.y, e.y, rd.z > 0.0) - ro.z) * inv.z);
  let tr = max(skip, tw - 2.0 * C);
  let tg = -ro.y * inv.y;
  if (tg < tr) {
    let c = vec2f(floor((ro.xz + rd.xz * tg) / C));
    if (landWalkReaches(rd, vec2i(c))) { textureStore(landW, vec2i(id.xy), landPack(vec4f(tg, 33.0, c))); }
    return;
  }
  let d = abs(vec2i(floor((ro.xz + rd.xz * tr) / C)) - vec2i(floor((ro.xz + rd.xz * skip) / C)));
  let steps = LAND_STEPS - d.x - d.y;
  let far = skip + LAND_FAR - tr;
  if (steps <= 0 || far <= 0.0) { return; }
  let h = trace(ro + rd * tr, rd, far, steps, true);
  if (h.kind != 0) { textureStore(landW, vec2i(id.xy), landPack(vec4f(h.t + tr, f32(h.kind + 16 * faceIndex(h.n) + 128 * h.sub), vec2f(h.c)))); }
}
