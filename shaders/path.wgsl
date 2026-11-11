// "Make it real": the frame path traced (Kajiya's rendering equation, 1986), for hook 2's first line. Appended to
// real.wgsl (the same module: its walk through the city, its spheres, its surfaces). Where the rest of the film's light
// is worked out by tricks (a shadow guessed, a reflection blurred down the frame, the light that bounces between
// buildings a constant), here every light is followed: from each pixel a path into the world, from surface to surface,
// a direction drawn at random at each, picking up the light it finds on the way. One path is noise; the frame is their
// sum, frame after frame while the camera holds, so the noise clears. In the rain at night, in Whitted's plaza:
// - the floodlights are lamps of a size, so their shadows are soft;
// - the light bounces: the checkerboard's red and yellow onto everything round it, the Model's green;
// - the neon, the windows and the smog's glow light the plaza, and the wet floor mirrors them as wet stone does, its
//   reflections blurred as much as its roughness blurs them, no more;
// - the glass is glass: the light through it is traced the other way, from each lamp (photons, Jensen 1996), and
//   lands focused on the floor beyond it, a caustic.
//
// The Model moves too fast for a sum (its light would smear), so its own light on what the camera sees is worked out
// afresh each frame at full resolution, exactly (a point of light and its shadow), as are its images in the spheres;
// the light it sends further, bounced, is in the sum. Every other path is half resolution: one for each two by two
// pixels, its light divided by the surface's own colour there, so the full-resolution pass multiplies the texture back
// at each pixel and the checkerboard, the windows and the neon stay sharp.
//
// Six passes: the photons (photons), the paths (after the primary rays: pathMatte for the light falling on what's seen;
// pathRays, pathGloss and pathRough for its reflections), and the frame (pathFrame, from real.wgsl's main).

@group(0) @binding(13) var<storage, read_write> accum: array<vec4f>;      // each half-resolution sample: its matte
                                                                          // light, its reflection (rgb, and each one's
                                                                          // epoch x 256 + paths summed), and what it
                                                                          // saw when they were summed (kind and face,
                                                                          // distance)
@group(0) @binding(14) var<storage, read_write> causticW: array<atomic<u32>>;
@group(0) @binding(15) var<storage, read> caustic: array<u32>;
@group(0) @binding(16) var<storage, read> accumR: array<vec4f>;
@group(0) @binding(17) var<storage, read_write> rays: array<vec4f>;       // each sample's reflection ray: where from
                                                                          // (and the bounce it starts at, 0: none),
                                                                          // which way (and 1 to see it in full), how
                                                                          // much of its light counts, and the light
                                                                          // found so far

fn pathOn() -> bool { return feat(F_PATH) && R.path.x > 0.5; }
// whether a landing is on a sphere (kinds 10 and 11; the box's panels are 12)
fn isOrb(g: vec4f) -> bool { let k = i32(g.y) & 15; return k == 10 || k == 11; }
// a landing's normal (the box's panels by their own)
fn normalOf(g: vec4f) -> vec3f {
  let code = i32(g.y);
  if ((code & 15) == 12) { return boxQuad(code >> 4).n; }
  return FACES[(code >> 4) & 7];
}

// --- random numbers -------------------------------------------------------------------------------------------
var<private> seed: u32;
fn seedAt(a: u32, b: u32) { seed = pcg(a * 1973u + pcg(b * 9277u + pcg(u32(R.path.w) * 26699u + 1u))); }
fn rnd() -> f32 { seed = pcg(seed); return f32(seed >> 8u) / 16777216.0; }

// two directions square to n (Duff et al., 2017)
fn onb(n: vec3f) -> array<vec3f, 2> {
  let s = select(-1.0, 1.0, n.z >= 0.0);
  let a = -1.0 / (s + n.z);
  let b = n.x * n.y * a;
  return array<vec3f, 2>(vec3f(1.0 + s * n.x * n.x * a, s * b, -s * n.x), vec3f(b, s + n.y * n.y * a, -n.y));
}

// a direction from a surface, drawn as a matte surface scatters light: more of them straight out than at a glance
fn cosineDir(n: vec3f) -> vec3f {
  let u = rnd();
  let ph = 2.0 * PI * rnd();
  let r = sqrt(u);
  let b = onb(n);
  return normalize(b[0] * (r * cos(ph)) + b[1] * (r * sin(ph)) + n * sqrt(max(0.0, 1.0 - u)));
}

// a reflection off a rough surface: a microfacet drawn from GGX's distribution, the ray mirrored in it (a perfect mirror
// when it's smooth)
fn glossDir(rd: vec3f, n: vec3f, a: f32) -> vec3f {
  if (a < 0.01) { return reflect(rd, n); }
  let u = rnd();
  let ph = 2.0 * PI * rnd();
  let ct = sqrt((1.0 - u) / (1.0 + (a * a - 1.0) * u));
  let st = sqrt(max(0.0, 1.0 - ct * ct));
  let b = onb(n);
  let m = b[0] * (st * cos(ph)) + b[1] * (st * sin(ph)) + n * ct;
  let r = reflect(rd, m);
  return select(reflect(rd, n), r, dot(r, n) > 0.0);
}

fn lum(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }

// --- the Cornell box --------------------------------------------------------------------------------------------
// The path tracer's test picture (Goral, Torrance, Greenberg and Battaile, Cornell, 1984): a box open at the front, its
// left wall red, its right wall green, the rest white, lit by a square lamp in the ceiling, so all the light inside
// that isn't straight from the lamp is light that has bounced, and shows it. Here round Whitted's spheres, a mirror
// ball and a glass ball (as in Jensen's photon map, 1996): Whitted's picture of 1980 made real. Four panels (the back,
// the red wall, the green, the ceiling), each a rectangle that rises out of the floor, and falls open outwards, by the
// scene's say (R.box2); the floor inside turns white. Kind 12 (+ 16 x the panel).
fn boxOn() -> bool { return R.box1.w > 0.5; }
fn lampOn() -> f32 { return R.box2.y * select(0.0, 1.0, boxOn()); }
const BOX_WHITE = vec3f(0.73, 0.71, 0.68);
const BOX_RED = vec3f(0.63, 0.065, 0.05);
const BOX_GREEN = vec3f(0.14, 0.45, 0.091);
const LAMP_COL = vec3f(1.0, 0.84, 0.62);

struct Quad { o: vec3f, u: vec3f, v: vec3f, n: vec3f };     // o + a u + b v (a, b in 0..1); n: into the box
fn boxQuad(k: i32) -> Quad {
  let x0 = R.box0.x;
  let z0 = R.box0.z;
  let x1 = R.box1.x;
  let z1 = R.box1.z;
  let H = R.box0.y * R.box2.x;
  let th = R.box2.z * 1.5707963;                             // how far it has fallen open
  let c = cos(th);
  let sn = sin(th);
  var q: Quad;
  if (k == 0) {                                              // the back, falling away from the camera
    q.o = vec3f(x1, 0.0, z0); q.u = vec3f(0.0, 0.0, z1 - z0); q.v = vec3f(sn, c, 0.0) * H; q.n = vec3f(-c, sn, 0.0);
  } else if (k == 1) {                                       // the red wall, on the left
    q.o = vec3f(x0, 0.0, z0); q.u = vec3f(x1 - x0, 0.0, 0.0); q.v = vec3f(0.0, c, -sn) * H; q.n = vec3f(0.0, sn, c);
  } else if (k == 2) {                                       // the green, on the right
    q.o = vec3f(x0, 0.0, z1); q.u = vec3f(x1 - x0, 0.0, 0.0); q.v = vec3f(0.0, c, sn) * H; q.n = vec3f(0.0, sn, -c);
  } else {                                                   // the ceiling, lifting away as the walls fall
    q.o = vec3f(x0, H + R.box2.z * R.box2.z * 60.0, z0); q.u = vec3f(x1 - x0, 0.0, 0.0); q.v = vec3f(0.0, 0.0, z1 - z0);
    q.n = vec3f(0.0, -1.0, 0.0);
  }
  return q;
}

// The nearest panel a ray meets before `far`: (t, which), or t < 0. (The ceiling only once the walls are up.)
fn boxHit(ro: vec3f, rd: vec3f, far: f32) -> vec2f {
  var best = vec2f(-1.0, 0.0);
  if (!feat(F_BOX) || !boxOn() || R.box2.x <= 0.0) { return best; }
  var lim = far;
  for (var k = 0; k < 4; k++) {
    if (k == 3 && R.box2.x < 0.98) { continue; }
    let q = boxQuad(k);
    let dn = dot(rd, q.n);
    if (abs(dn) < 1e-6) { continue; }
    let t = dot(q.o - ro, q.n) / dn;
    if (t <= 1e-3 || t >= lim) { continue; }
    let w = ro + rd * t - q.o;
    let a = dot(w, q.u) / dot(q.u, q.u);
    let b = dot(w, q.v) / max(dot(q.v, q.v), 1e-6);
    if (a < 0.0 || a > 1.0 || b < 0.0 || b > 1.0) { continue; }
    best = vec2f(t, f32(k));
    lim = t;
  }
  return best;
}

// A panel's hit as the city's are kept (n facing the way the ray came from).
fn boxAsHit(b: vec2f, rd: vec3f) -> Hit {
  var h: Hit;
  h.t = b.x;
  h.kind = 12;
  h.c = vec2i(i32(b.y), 0);
  let n = boxQuad(i32(b.y)).n;
  h.n = select(n, -n, dot(n, rd) > 0.0);
  h.h = 0.0;
  h.mat = 0.0;
  return h;
}

// Whether a point is inside the box while it's closed: a ray from there meets only the panels, the floor and the
// spheres (no building stands in the plaza), so it needn't walk the city at all, unless it leaves by the open front.
fn boxInside(p: vec3f) -> bool {
  return boxOn() && R.box2.x >= 0.98 && R.box2.z <= 0.0 && p.x > R.box0.x && p.x < R.box1.x && p.z > R.box0.z
    && p.z < R.box1.z && p.y < R.box0.y;
}
// What a ray from inside the box meets before the panel at `far`: the floor, or nothing (the panel, then).
fn insideHit(ro: vec3f, rd: vec3f, far: f32) -> Hit {
  var h: Hit;
  h.t = far;
  h.kind = 0;
  if (rd.y < 0.0) {
    let tg = -ro.y / rd.y;
    if (tg < far) {
      h.t = tg; h.kind = 1; h.n = vec3f(0.0, 1.0, 0.0); h.c = vec2i(floor((ro.xz + rd.xz * tg) / R.map.x));
    }
  }
  return h;
}

// Whether a point of the ground is the box's floor.
fn boxFloor(xz: vec2f) -> bool {
  return boxOn() && R.box2.x > 0.0 && xz.x > R.box0.x && xz.x < R.box1.x && xz.y > R.box0.z && xz.y < R.box1.z;
}
// Whether a point of the box's floor is still white. As the walls fall open it drains back to the checkerboard a square
// at a time (R.box2.w, 0..1), from the walls in, the squares round the spheres last.
fn boxWhite(xz: vec2f) -> bool {
  if (!boxFloor(xz)) { return false; }
  let sq = floor(xz * 0.5);                                  // the checkerboard's squares, two units
  let mid = vec2f(R.box0.x + R.box1.x, R.box0.z + R.box1.z) * 0.5;
  let half = vec2f(R.box1.x - R.box0.x, R.box1.z - R.box0.z) * 0.5;
  let d = abs(sq * 2.0 + 1.0 - mid) / half;                  // 0 in the middle, 1 at the walls
  let jitter = fract(sin(dot(sq, vec2f(12.9898, 78.233))) * 43758.5453);
  return R.box2.w < (1.0 - max(d.x, d.y)) * 0.8 + jitter * 0.2;
}

// A panel's surface: matte, its colour, and in the ceiling's middle the lamp (its light, apart: a path finds it by
// looking for it, lampNEE, so one that happens on it after a matte bounce mustn't count it again). (The letters, its
// fifth part, 4: white, as the walls.)
fn boxSurf(k: i32, p: vec3f) -> Surf {
  var s: Surf;
  s.emit = vec3f(0.0);
  s.lampE = vec3f(0.0);
  s.spec = vec3f(0.0);
  s.rough = 0.0;
  s.lit = vec3f(0.0);
  s.ns = vec3f(0.0, 1.0, 0.0);
  s.albedo = select(select(BOX_WHITE, BOX_GREEN, k == 2), BOX_RED, k == 1);
  if (k == 3) {
    let c = vec2f((R.box0.x + R.box1.x) * 0.5, (R.box0.z + R.box1.z) * 0.5);
    if (all(abs(p.xz - c) < vec2f(R.box0.w * 0.5))) { s.lampE = LAMP_COL * R.box1.y * lampOn(); s.albedo = vec3f(0.78); }
  }
  // (the letters as neon: dark glass tubes, each word's giving off its light as it's lit)
  if (k == 4 && R.boxNeon.w > 0.0) { s.albedo = vec3f(0.06); s.emit = R.boxNeon.rgb * R.boxLit[wordAt(p.z)]; }
  return s;
}

// Hook 2's words in the box (hook2.js's BOX_LETTERS): "MAKE IT REAL" as solid letters, each stroke of the beam's face a
// white rod (a capsule), hung in a line in front of the back wall over the spheres, a word as it's sung. Traced with the
// rest of the box: seen by the camera (land.wgsl's landLetterFs, and the walk), in the lamp's, the floods' and the
// Model's shadows (blocked), in the mirror and the bounces (radianceFine, radianceLite). Kind 12, the box's, its part 4.
// (Solid, so they read as traced as part of the scene, not as flat text painted on the wall after.)
fn lettersOn() -> bool { return feat(F_BOX) && boxOn() && R.boxInk.x > 0.0; }
// which word a point of the line is in, by where it is along the box
fn wordAt(z: f32) -> i32 { let u = z - R.box0.z; return select(select(2, 1, u < R.boxCut.y), 0, u < R.boxCut.x); }
fn isLetters(g: vec4f) -> bool { return i32(g.y) == 12 + 16 * 4; }
// stroke i's ends, in the world: R.boxSegs keeps them along the wall from z0 and up from the line's foot. They're
// mounted on the back wall (R.boxInk.z, just in front of it), so as it falls open, away from the camera, they go down
// with it (boxQuad's back: turned about its foot by R.box2.z of a right angle); they hung in the air before.
fn onBackWall(h: f32, z: f32) -> vec3f {
  let th = R.box2.z * 1.5707963;
  let d = R.box1.x - R.boxInk.z;
  return vec3f(R.box1.x + h * sin(th) - d * cos(th), h * cos(th) + d * sin(th), z);
}
fn letterStroke(i: i32) -> array<vec3f, 2> {
  let s = R.boxSegs[i];
  return array<vec3f, 2>(onBackWall(R.boxInk.w + s.y, R.box0.z + s.x), onBackWall(R.boxInk.w + s.w, R.box0.z + s.z));
}
// the line's box in the world, its rods' radius r round it (as the wall turns, its corners turned)
fn lettersBox(r: f32) -> array<vec3f, 2> {
  let h0 = R.boxInk.w - r;
  let h1 = R.boxInk.w + R.boxWords.w + r;
  let za = R.box0.z + R.boxCut.z - r;
  let zb = R.box0.z + R.boxCut.w + r;
  let a = onBackWall(h0, za);
  let b = onBackWall(h1, za);
  let lo = min(a, b) - vec3f(r, r, 0.0);
  let hi = max(a, b) + vec3f(r, r, 0.0);
  return array<vec3f, 2>(lo, vec3f(hi.x, hi.y, zb));
}
// where a ray (rd of length 1) meets a rod from pa to pb of radius r, rounded at its ends (Quilez's capsule): t, or -1
fn capsuleHit(ro: vec3f, rd: vec3f, pa: vec3f, pb: vec3f, r: f32) -> f32 {
  let ba = pb - pa;
  let oa = ro - pa;
  let baba = dot(ba, ba);
  let bard = dot(ba, rd);
  let baoa = dot(ba, oa);
  let a = baba - bard * bard;
  let b = baba * dot(rd, oa) - baoa * bard;
  let c = baba * dot(oa, oa) - baoa * baoa - r * r * baba;
  let h = b * b - a * c;
  if (h < 0.0) { return -1.0; }
  // (the body; or, a ray along the rod, the end it comes to first by where it starts)
  var y = baoa;
  if (a > 1e-9) {
    let t = (-b - sqrt(h)) / a;
    y = baoa + t * bard;
    if (y > 0.0 && y < baba) { return t; }
  }
  // (an end)
  let oc = select(ro - pb, oa, y <= 0.0);
  let b2 = dot(rd, oc);
  let h2 = b2 * b2 - dot(oc, oc) + r * r;
  if (h2 < 0.0) { return -1.0; }
  return -b2 - sqrt(h2);
}
// The nearest letter a ray meets before `far` (t, or -1): the line's box first, then only the strokes of the words
// whose stretch of the line the ray crosses inside it
fn lettersHit(ro: vec3f, rd: vec3f, far: f32) -> f32 {
  if (!lettersOn()) { return -1.0; }
  let r = R.boxInk.y;
  let z0 = R.box0.z;
  let bx = lettersBox(r);
  let lo = bx[0];
  let hi = bx[1];
  let inv = recip(rd);
  let ta = (lo - ro) * inv;
  let tb = (hi - ro) * inv;
  let tn = max(max(min(ta.x, tb.x), min(ta.y, tb.y)), max(min(ta.z, tb.z), 1e-3));
  let tf = min(min(max(ta.x, tb.x), max(ta.y, tb.y)), min(max(ta.z, tb.z), far));
  if (tf < tn) { return -1.0; }
  let za = ro.z + rd.z * tn - z0;
  let zb = ro.z + rd.z * tf - z0;
  let zl = min(za, zb) - r;
  let zh = max(za, zb) + r;
  var best = far;
  for (var w = 0; w < min(i32(R.boxInk.x), 3); w++) {
    // (word w's stretch: from the line's start or the gap before it to the gap after it or the line's end)
    let a = select(select(R.boxCut.y, R.boxCut.x, w == 1), R.boxCut.z, w == 0);
    let b = select(select(R.boxCut.w, R.boxCut.y, w == 1), R.boxCut.x, w == 0);
    if (zh < a || zl > b) { continue; }
    for (var i = select(i32(R.boxWords[max(w - 1, 0)]), 0, w == 0); i < i32(R.boxWords[w]); i++) {
      let s = letterStroke(i);
      let t = capsuleHit(ro, rd, s[0], s[1], r);
      if (t > 1e-3 && t < best) { best = t; }
    }
  }
  return select(-1.0, best, best < far);
}
// a point on a letter: its normal (from the nearest rod's axis), facing back along rd
fn letterNormal(p: vec3f, rd: vec3f) -> vec3f {
  var best = 1e9;
  var n = vec3f(0.0, 1.0, 0.0);
  for (var i = 0; i < i32(R.boxWords[max(min(i32(R.boxInk.x), 3) - 1, 0)]); i++) {
    let s = letterStroke(i);
    let ba = s[1] - s[0];
    let q = p - s[0] - ba * clamp(dot(p - s[0], ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0);
    let d = dot(q, q);
    if (d < best) { best = d; n = q; }
  }
  n = normalize(n);
  return select(n, -n, dot(n, rd) > 0.0);
}
fn lettersAsHit(ro: vec3f, rd: vec3f, t: f32) -> Hit {
  var h: Hit;
  h.t = t;
  h.kind = 12;
  h.c = vec2i(4, 0);
  h.h = 0.0;
  h.mat = 0.0;
  h.n = letterNormal(ro + rd * t, rd);
  return h;
}

// The neon's light on a surface (the box's letters as tubes of neon). Each tube a line of light, its light falling on
// the point (p, facing n) summed exactly along it, so it comes without noise (a path that found a thin tube by chance
// would be a speck): the light a length ds of tube gives off, its radiance times its width (2r), falls as cos / d^2, and
// along a straight line from a to b that sums to a closed form. Not shadowed (the tubes hang just off the wall, the
// spheres below them), and only near the line: faded out by `reach` from its box.
fn tubeLight(p: vec3f, n: vec3f, a: vec3f, b: vec3f, r: f32) -> f32 {
  let L = b - a;
  let len = max(length(L), 1e-5);
  let u = L / len;
  let w = a - p;
  let t0 = dot(w, u);
  let h2 = max(dot(w, w) - t0 * t0, r * r);
  let be = dot(n, u);
  let al = dot(n, w) - t0 * be;
  let t1 = t0 + len;
  let r0 = sqrt(t0 * t0 + h2);
  let r1 = sqrt(t1 * t1 + h2);
  return max(al * (t1 / r1 - t0 / r0) / h2 - be * (1.0 / r1 - 1.0 / r0), 0.0);
}
fn neonLight(p: vec3f, n: vec3f) -> vec3f {
  if (!lettersOn() || R.boxNeon.w <= 0.0) { return vec3f(0.0); }
  let r = R.boxInk.y;
  let reach = R.boxLit.w;
  let bx = lettersBox(r);
  let d = length(max(max(bx[0] - p, p - bx[1]), vec3f(0.0)));
  if (d >= reach) { return vec3f(0.0); }
  var e = 0.0;
  let u = p.z - R.box0.z;
  for (var w = 0; w < min(i32(R.boxInk.x), 3); w++) {
    let lit = R.boxLit[w];
    // (a word too far along the wall to light the point is skipped: its stretch, as lettersHit's)
    let a = select(select(R.boxCut.y, R.boxCut.x, w == 1), R.boxCut.z, w == 0);
    let b = select(select(R.boxCut.w, R.boxCut.y, w == 1), R.boxCut.x, w == 0);
    if (lit <= 0.0 || u < a - reach || u > b + reach) { continue; }
    var sum = 0.0;
    for (var i = select(i32(R.boxWords[max(w - 1, 0)]), 0, w == 0); i < i32(R.boxWords[w]); i++) {
      let s = letterStroke(i);
      sum += tubeLight(p, n, s[0], s[1], r);
    }
    e += lit * sum;
  }
  // (more of it than the tubes show: a tube as bright as its light on the wall would be ran to white on film's curve,
  // and the neon washed out)
  return R.boxNeon.rgb * R.boxNeon.w * (2.0 * r * e * (1.0 - smoothstep(reach * 0.5, reach, d)));
}

// The lamp's light at a point: a point on it drawn at random (so its shadows are soft), and whether it gets there.
fn lampNEE(p: vec3f, n: vec3f) -> vec3f {
  let on = lampOn();
  if (on <= 0.0 || R.box2.x < 0.98) { return vec3f(0.0); }
  let c = vec3f((R.box0.x + R.box1.x) * 0.5, R.box0.y * R.box2.x + R.box2.z * R.box2.z * 60.0 - 0.01, (R.box0.z + R.box1.z) * 0.5);
  let A = R.box0.w * R.box0.w;
  let q = c + vec3f(rnd() - 0.5, 0.0, rnd() - 0.5) * R.box0.w;
  let L = q - p;
  let d2 = dot(L, L);
  let l = L * inverseSqrt(d2);
  let cs = dot(n, l);
  // (the words hung in the box throw their shadows from the lamp alone: from the floods and the Model's light, as in the
  // matte bounces, a few thin rods change too little to see, and tested there they cost 2 ms at 4K)
  if (cs <= 0.0 || l.y <= 0.0 || blocked(p, q) || lettersHit(p, l, sqrt(d2) - 0.05) > 0.0) { return vec3f(0.0); }
  return LAMP_COL * R.box1.y * on * A * cs * l.y / d2;
}

// --- the surfaces, as a path tracer needs them ------------------------------------------------------------------
// What real.wgsl's shade works out with the light already in it, here split into what the surface is: how much light
// it scatters (albedo), how much it gives off (emit: windows, neon, the cars' trails), how much it mirrors (spec, with
// its roughness) and the light the street lamps lay on it (lit, the lamps too many and too small to trace: summed, as
// real.wgsl does). fw: the size of what's seen, so far-off detail settles to its average, and a light found by a random
// ray from far off is spread out a little, not a needle the paths seldom find.
struct Surf { albedo: vec3f, emit: vec3f, spec: vec3f, rough: f32, lit: vec3f, ns: vec3f, lampE: vec3f };

fn surf(h: Hit, p: vec3f, rd: vec3f, fw: f32) -> Surf {
  if (h.kind == 12) { return boxSurf(h.c.x, p); }
  var s: Surf;
  s.lampE = vec3f(0.0);
  s.albedo = vec3f(0.0);
  s.emit = vec3f(0.0);
  s.spec = vec3f(0.0);
  s.rough = 0.0;
  s.lit = vec3f(0.0);
  s.ns = h.n;
  let n = h.n;
  let v = -rd;
  let C = R.map.x;
  let lights = R.env.z;

  if (h.kind == 1) {
    if (boxWhite(p.xz)) { s.albedo = BOX_WHITE; return s; }
    // the ground: roads, pavements, squares, the plaza's checkerboard (as real.wgsl's shade)
    let c = vec2i(floor(p.xz / C));
    let f = p.xz - vec2f(c) * C;
    let l = lot(c);
    let inRoad = p.x < l.x || p.z < l.y || p.x > l.z || p.z > l.w;
    let out = max(max(l.x - p.x, p.x - l.z), max(l.y - p.z, p.z - l.w));
    var albedo = vec3f(0.07, 0.07, 0.075);
    let plaza = inPlaza(p.xz);
    var stone = Stone(vec3f(0.0), -1.0);
    if (plaza && paved(p.xz)) {
      stone = flagstone(p.xz, fw);
      albedo = stone.albedo;
    } else if (plaza) {
      let a = pulses(p.x * 0.25, 0.5, fw * 0.25);
      let b = pulses(p.z * 0.25, 0.5, fw * 0.25);
      albedo = mix(vec3f(0.5, 0.05, 0.03), vec3f(0.62, 0.5, 0.08), a * b + (1.0 - a) * (1.0 - b));
    } else if (!inRoad) {
      albedo = vec3f(0.26, 0.25, 0.23) * (0.9 + 0.2 * pulses(f.x, 0.94, fw) * pulses(f.y, 0.94, fw));
    } else if (out < 0.45 && block(c).x > 0.0) {
      albedo = vec3f(0.22, 0.21, 0.2);
    } else {
      let off = min(abs(f.x - C), min(abs(f.x), min(abs(f.y), abs(f.y - C))));
      let w = max(0.06, fw);
      let dash = pulses((select(p.x, p.z, abs(f.x - C * 0.5) > abs(f.y - C * 0.5))) / 1.6, 0.5, fw / 1.6);
      albedo += vec3f(0.35) * (1.0 - smoothstep(0.0, w, off - 0.04)) * dash * min(1.0, 0.06 / w);
    }
    if (lights > 0.0 && !plaza) {
      let along = select(p.x, p.z, abs(f.x - C * 0.5) > abs(f.y - C * 0.5));
      let across = min(min(f.x, C - f.x), min(f.y, C - f.y));
      let alongX = abs(f.x - C * 0.5) > abs(f.y - C * 0.5);
      let sw = road(i32(floor(select(p.z, p.x, alongX) / C + 0.5)));
      let d = vec2f(fract(along / 3.0 + 0.5) * 3.0 - 1.5, across - (sw - 0.25));
      s.lit = vec3f(1.0, 0.55, 0.2) * lights * 3.0 * PI / (dot(d, d) + 2.2);
    }
    // wet: a film of water over it, mirror-smooth in the puddles, rough on the asphalt between them
    let wet = wetAt(p.xz);
    if (wet > 0.0) {
      let nb = rippled(p.xz, fw);
      let F = fresnel(0.04, dot(nb, v)) * wet;
      let pud = select(puddle(p.xz), stone.water, stone.water >= 0.0);
      let sheen = (0.18 + 0.25 * noise(p.xz * 2.7 + 9.0) * (1.0 - min(fw * 2.0, 0.5))) * select(1.0, 1.4, stone.water >= 0.0);
      let k = mix(F, F * 0.7 + 0.1, pud);
      s.spec = vec3f(k * mix(sheen, 1.0, pud));
      s.rough = mix(0.2, 0.012, pud);
      s.ns = nb;
      albedo *= (1.0 - 0.45 * wet) * (1.0 - k);
    }
    s.albedo = albedo;
    if (!plaza) { s.emit = trails(p, fw, lights); }
    return s;
  }

  if (n.y > 0.5) {
    // a roof: gravel, a parapet, and on some solar panels
    let f = p.xz - h.lo.xz;
    let size = h.hi.xz - h.lo.xz;
    let edge = min(min(f.x, f.y), min(size.x - f.x, size.y - f.y));
    var albedo = vec3f(0.23, 0.22, 0.21) * (0.85 + 0.3 * hash1(vec2f(h.c) * 2.7));
    if (edge < 0.22) { albedo = vec3f(0.36, 0.35, 0.33); }
    if (hash1(vec2f(h.c) * 5.9 + 2.0) < 0.3 && edge > 0.7) {
      let g = pulses(f.x / 0.9, 0.86, fw / 0.9) * pulses(f.y / 1.6, 0.9, fw / 1.6);
      albedo = mix(vec3f(0.3), vec3f(0.025, 0.03, 0.05), g);
      s.spec = vec3f(fresnel(0.04, dot(n, v)) * g);
      s.rough = 0.12;
    }
    s.albedo = albedo;
    return s;
  }

  if (h.kind == 3) {
    s.albedo = vec3f(0.42, 0.41, 0.39) * (0.8 + 0.2 * pulses(p.y / 0.22, 0.5, fw / 0.22));
    return s;
  }

  if (h.kind >= 4) {
    // the dystopia's pods and bridges (real.wgsl's shadePart)
    var neon = partNeon(h.c);
    if (h.kind >= 5) { neon = NEONS[i32(hash1(bridgeKey(h.c, h.kind - 4) * 2.3) * 4.99)]; }
    neon *= starting(lightsSince(middle(h.c)) - 0.25, f32(h.c.x) * 3.0 + f32(h.c.y) * 5.0 + f32(h.kind));
    let detail = clamp(1.0 - fw * 1.2, 0.0, 1.0);
    if (n.y < -0.5) {
      let f = p.xz - h.lo.xz;
      let size = h.hi.xz - h.lo.xz;
      let edge = min(min(f.x, f.y), min(size.x - f.x, size.y - f.y));
      let down = pulses(f.x / 1.5, 0.14, fw / 1.5) * pulses(f.y / 1.5, 0.14, fw / 1.5) * lights;
      s.albedo = vec3f(0.12);
      s.emit = vec3f(1.0, 0.85, 0.65) * down * 1.6 + neon * tubeAt(edge - 0.12, fw);
      return s;
    }
    let along = select(p.x, p.z, abs(n.x) > 0.5);
    let a0 = select(h.lo.x, h.lo.z, abs(n.x) > 0.5);
    let a1 = select(h.hi.x, h.hi.z, abs(n.x) > 0.5);
    let y = p.y - h.lo.y;
    let F = fresnel(0.12, dot(n, v));
    if (h.kind == 4) {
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
      s.emit = warm * on * 0.5 * ceil * (1.0 - 0.8 * stuff) * (1.0 - F) * pane;
      s.spec = vec3f(F * pane);
      s.albedo = vec3f(0.04) * (1.0 - pane);
      s.emit += neon * (tubeAt(y - 0.08, fw) + tubeAt(h.hi.y - p.y - 0.08, fw) * 0.6);
    } else {
      let band = pulses((y - 0.9) / 1.3 + 0.5, 0.85, fw / 1.3) * step(0.3, along - a0) * step(0.3, a1 - along);
      let mull = pulses((along - a0) / 0.6, 0.9, fw / 0.6);
      s.emit = vec3f(0.6, 0.75, 0.9) * 0.45 * lights * (1.0 - F) * band * mull + neon * tubeAt(y - 0.06, fw);
      s.spec = vec3f(F * band * mull);
      s.albedo = vec3f(0.06) * (1.0 - band * mull);
    }
    return s;
  }

  // a wall: storeys of windows, each a room (real.wgsl's shade, its light taken out)
  let st = style(h.c, h.mat);
  let along = select(p.x, p.z, abs(n.x) > 0.5);
  let a0 = select(h.lo.x, h.lo.z, abs(n.x) > 0.5);
  let a1 = select(h.hi.x, h.hi.z, abs(n.x) > 0.5);
  let bay = (a1 - a0) / max(1.0, round((a1 - a0) / st.bay));
  let u = (along - a0) / bay;
  var gw = st.glassW;
  var gh = st.glassH;
  if (p.y < 1.3) { gw = 0.92; gh = 0.8; }
  let solid = smoothstep(0.1, 0.2, min(along - a0, a1 - along)) * step(p.y, h.h - 0.45);
  let opening = pulses(u, gw, fw / bay) * pulses(p.y - 0.08, gh, fw) * solid;
  let fr = 0.07;
  let glass = pulses(u, max(gw - fr / bay, 0.0), fw / bay) * pulses(p.y - 0.08, gh - fr, fw) * solid;
  let frame = max(opening - glass, 0.0);
  let win = vec2f(floor(u), floor(p.y)) + vec2f(h.c) * 37.0 + n.xz * 11.0;
  let r1 = hash1(win);
  let r2 = hash1(win + 17.3);
  let detail = clamp(1.0 - fw * 1.2, 0.0, 1.0);
  let blinds = mix(0.18, select(0.0, 0.7, r2 < 0.18), detail);
  let share = select(0.42, 0.34, neonCity()) * lights;
  let lit = mix(share, select(0.0, 1.0, r1 < share), detail);
  var warm = select(vec3f(1.0, 0.86, 0.66), vec3f(1.0, 0.62, 0.32), r2 > 0.4);
  if (neonCity()) {
    let k = hash1(win + 5.1);
    warm = select(select(select(vec3f(0.55, 0.65, 0.85), vec3f(0.3, 0.8, 1.0), k > 0.7), vec3f(1.0, 0.3, 0.75), k > 0.86),
                  vec3f(1.0, 0.6, 0.3), k > 0.94) * 0.7;
  }
  let room = vec3f(0.02) + warm * lit * 0.3 * (0.6 + 0.8 * mix(0.5, r2, detail)) * select(1.0, 1.6, p.y < 1.3);
  let F = fresnel(st.f0, dot(n, v));
  let panel = hash1(vec2f(floor(u), floor(p.y)) + vec2f(h.c) * 13.0 + n.xz * 5.0);
  var wallA = st.wall * mix(1.0, 0.93 + 0.14 * panel, detail) * (0.8 + 0.2 * smoothstep(0.0, 14.0, p.y));
  if (neonCity() && lights > 0.0) {
    let streak = smoothstep(0.35, 0.9, noise(vec2f(u * 2.7 + f32(h.c.x) * 3.1, p.y * 0.18 + f32(h.c.y) * 1.7)));
    wallA *= mix(1.0, 1.0 - 0.55 * streak, detail) * mix(1.0, 0.7, smoothstep(10.0, 0.0, p.y));
  }
  s.albedo = wallA * (1.0 - opening) + vec3f(0.07, 0.075, 0.08) * frame + vec3f(0.3, 0.29, 0.27) * 0.6 * blinds * (1.0 - F) * st.tint * glass;
  s.emit = room * (1.0 - F) * st.tint * glass;
  s.spec = F * st.tint * glass;
  // "alpha": the towers turned to glass (without the rain's beads, a bump map's trick: smaller than a path's sample there,
  // each sample would see a bead of its own, as specks)
  let ga = glassAlpha(h.c, h.h);
  if (ga > 0.0) {
    let Fg = fresnel(0.14, dot(n, v));
    let bayG = (a1 - a0) / max(1.0, round((a1 - a0) / 1.25));
    let paneG = pulses((along - a0) / bayG, 0.94, fw / bayG) * pulses(p.y - 0.04, 0.92, fw) * solid;
    let floorK = hash1(vec2f(floor(p.y), 3.0) + vec2f(h.c) * 19.0);
    let share2 = select(0.3, 0.16, neonCity());
    let floorOn = mix(share2, select(0.0, 1.0, floorK < share2), detail) * lights;
    var office = vec3f(0.7, 0.8, 1.0);
    if (neonCity()) {
      let k = hash1(vec2f(floor(p.y), 7.0) + vec2f(h.c) * 23.0);
      office = select(select(vec3f(0.6, 0.75, 1.0), vec3f(0.2, 0.75, 1.0), k > 0.75), vec3f(1.0, 0.25, 0.7), k > 0.9);
    }
    let behind = office * floorOn * 0.14 * (0.7 + 0.6 * hash1(vec2f(floor((along - a0) / bayG), floor(p.y)) + vec2f(h.c)));
    s.albedo = mix(s.albedo, vec3f(0.03, 0.033, 0.036) * (1.0 - paneG), ga);
    s.emit = mix(s.emit, (vec3f(0.004, 0.005, 0.007) + behind) * (1.0 - Fg) * paneG, ga);
    s.spec = mix(s.spec, vec3f(Fg * paneG), ga);
  }
  if (neonCity()) { s.emit += neonTubes(h.c, h.h, along, a0, a1, p.y, fw); }
  s.lit = vec3f(1.0, 0.55, 0.22) * lights * 0.1 * PI * exp(-p.y * 0.6);
  return s;
}

// What a ray from a matte surface needs to find: the buildings as their boxes only (not the plant rooms on the roofs, the
// pods or the bridges, too small to change the light much), and no further than `far`. A matte surface sends its rays
// every way at once, so the GPU's threads, walking side by side, part company at once: each step has to be cheap.
fn traceLite(ro: vec3f, rd: vec3f, far: f32, steps: i32) -> Hit {
  var hit: Hit;
  hit.t = far;
  hit.kind = 0;
  let C = R.map.x;
  let tp = top();
  let inv = recip(rd);
  var c = vec2i(floor(ro.xz / C));
  let up = rd.xz > vec2f(0.0);
  let st = select(vec2i(-1), vec2i(1), up);
  let dt = abs(vec2f(C) * inv.xz);
  var tm = ((vec2f(c) + select(vec2f(0.0), vec2f(1.0), up)) * C - ro.xz) * inv.xz;
  let tg = select(1e9, -ro.y * inv.y, rd.y < 0.0);
  var t0 = 0.0;
  for (var i = 0; i < steps; i++) {
    let t1 = min(tm.x, tm.y);
    let b = block(c);
    if (b.x > 0.0) {
      let l = lot(c);
      let bx = box(ro, inv, rd, vec3f(l.x, 0.0, l.y), vec3f(l.z, b.x, l.w));
      if (bx.t < tg && bx.t < far) {
        hit.t = bx.t; hit.kind = 2; hit.c = c; hit.h = b.x; hit.mat = b.y; hit.n = bx.n;
        hit.lo = vec3f(l.x, 0.0, l.y); hit.hi = vec3f(l.z, b.x, l.w);
        return hit;
      }
    }
    if (tg >= t0 && tg <= t1 && tg < far) {
      hit.t = tg; hit.kind = 1; hit.n = vec3f(0.0, 1.0, 0.0); hit.c = c;
      return hit;
    }
    if ((rd.y >= 0.0 && ro.y + rd.y * t1 > tp) || t1 > far) { return hit; }
    if (tm.x < tm.y) { c.x += st.x; tm.x += dt.x; } else { c.y += st.y; tm.y += dt.y; }
    t0 = t1;
  }
  return hit;
}

// A surface as a matte surface's ray sees it: its average, the windows and the neon spread over the wall, the floor's
// squares and streets as their colours, no wet sheen (a matte bounce off a mirror-like film is rare and dim).
fn surfLite(h: Hit, p: vec3f) -> Surf {
  if (h.kind == 12) { return boxSurf(h.c.x, p); }
  var s: Surf;
  s.lampE = vec3f(0.0);
  s.emit = vec3f(0.0);
  s.spec = vec3f(0.0);
  s.rough = 0.0;
  s.lit = vec3f(0.0);
  s.ns = h.n;
  let lights = R.env.z;
  if (h.kind == 1) {
    if (boxWhite(p.xz)) { s.albedo = BOX_WHITE; return s; }
    if (inPlaza(p.xz) && paved(p.xz)) {
      s.albedo = flagstone(p.xz, 0.3).albedo;
    } else if (inPlaza(p.xz)) {
      let a = pulses(p.x * 0.25, 0.5, 0.05);
      let b = pulses(p.z * 0.25, 0.5, 0.05);
      s.albedo = mix(vec3f(0.5, 0.05, 0.03), vec3f(0.62, 0.5, 0.08), a * b + (1.0 - a) * (1.0 - b)) * 0.8;
    } else {
      s.albedo = vec3f(0.1);
      s.lit = vec3f(1.0, 0.55, 0.2) * lights * 0.6;
    }
    return s;
  }
  if (h.n.y > 0.5) { s.albedo = vec3f(0.23); return s; }
  let st = style(h.c, h.mat);
  let glass = st.glassW * st.glassH;
  s.albedo = st.wall * (1.0 - glass) + vec3f(0.06) * glass;
  let share = select(0.42, 0.34, neonCity()) * lights;
  let warm = select(vec3f(1.0, 0.8, 0.6), vec3f(0.6, 0.6, 0.75), neonCity());
  s.emit = (vec3f(0.02) + warm * share * 0.3) * 0.9 * st.tint * glass;
  if (neonCity()) {
    let along = select(p.x, p.z, abs(h.n.x) > 0.5);
    s.emit += neonTubes(h.c, h.h, along, select(h.lo.x, h.lo.z, abs(h.n.x) > 0.5), select(h.hi.x, h.hi.z, abs(h.n.x) > 0.5), p.y, 0.6);
  }
  return s;
}

// --- the lights a path looks for --------------------------------------------------------------------------------
// Whether anything stands between two points: a building, or either sphere (the light through the glass comes as
// photons, below, so to a shadow ray the glass is as solid as the mirror).
fn blocked(p: vec3f, q: vec3f) -> bool {
  let L = q - p;
  let d = length(L);
  let l = L / d;
  if (orbsHit(p, l, d).x > 0.0 || boxHit(p, l, d - 0.05).x > 0.0) { return true; }
  // (inside the closed box nothing else stands)
  if (boxInside(p) && boxInside(q - l * 0.05)) { return false; }
  let h = traceLite(p, l, d, 48);
  return h.kind >= 2 && h.t < d - 0.05;
}

// The floodlights: lamps a unit across, a point on one drawn at random, so the shadows they cast are soft where only
// part of a lamp is hidden. One lamp a sample, the other's light counted by doubling this one's: which one, in a
// checker over the samples that turns over each frame, so neighbours and frames even it out (`pick`; -1: at random).
const FLOOD_I = 160.0;
var<private> turn: i32 = -1;                  // the lamp a sample's paths look at this frame (set by each kernel)
fn turnOf(id: vec2u) -> i32 { return i32((id.x + id.y + u32(R.path.w) / u32(max(R.path2.w, 1.0))) & 1u); }
fn floodsOn() -> bool { return R.plaza.x < R.plaza.z && lampOn() <= 0.0; }
fn floodsNEE(p: vec3f, n: vec3f, pick: i32) -> vec3f {
  if (!floodsOn()) { return vec3f(0.0); }
  let i = select(pick, select(0, 1, rnd() < 0.5), pick < 0);
  let q = FLOODS[i] + (vec3f(rnd(), rnd(), rnd()) - 0.5) * 0.9;
  let L = q - p;
  let d2 = dot(L, L);
  let c = dot(n, L) * inverseSqrt(d2);
  // (beyond 60 units a flood lights a surface less than its neon or its windows do: not looked for)
  if (c <= 0.0 || d2 > 3600.0 || blocked(p, q)) { return vec3f(0.0); }
  return FLOOD_COL * FLOOD_I * 2.0 * c / d2;
}

// The Model's light at a point (a point of light, as real.wgsl's modelE), and whether it gets there.
fn modelNEE(p: vec3f, n: vec3f) -> vec3f {
  if (R.model.w <= 0.0) { return vec3f(0.0); }
  let L = R.model.xyz - p;
  let d2 = dot(L, L);
  let c = dot(n, L) * inverseSqrt(d2);
  if (c <= 0.0 || d2 > R.model.w * 40.0 || blocked(p, R.model.xyz)) { return vec3f(0.0); }
  return R.modelCol.rgb * R.model.w * c / (d2 + 0.3);
}

// A lamp's highlight on a shiny surface (the wet floor, the windows): its light through the surface's microfacets.
fn glintOf(p: vec3f, ns: vec3f, v: vec3f, a: f32, q: vec3f, I: vec3f) -> vec3f {
  let L = q - p;
  let d2 = dot(L, L);
  return I / (d2 + 0.3) * ggx(ns, v, L * inverseSqrt(d2), max(a, 0.05));
}

// --- the photons: the light through the glass -------------------------------------------------------------------
// From the Model and each floodlight, photons sent at the glass sphere (spread evenly over the cone it fills seen from
// the lamp, each carrying its share of the lamp's light), bent going in and coming out (Snell; the share each surface
// mirrors, Fresnel, lost), and where they land on the plaza's floor, their light added into a grid over it: the
// caustic, how bright the floor is beyond the glass. The Model's light and the floods' kept apart (their colours).
const CW = 600u;
const CH = 500u;
fn cCell() -> vec2f { return (R.plaza.zw - R.plaza.xy) / vec2f(f32(CW), f32(CH)); }
const CUNIT = 1e-7;                                   // the grid's unit of light

fn deposit(xz: vec2f, power: f32, ch: u32) {
  let g = (xz - R.plaza.xy) / cCell() - 0.5;
  let i0 = vec2i(floor(g));
  let w = g - floor(g);
  for (var k = 0; k < 4; k++) {
    let o = vec2i(k & 1, k >> 1);
    let c = i0 + o;
    if (c.x < 0 || c.y < 0 || c.x >= i32(CW) || c.y >= i32(CH)) { continue; }
    let wk = select(1.0 - w.x, w.x, o.x == 1) * select(1.0 - w.y, w.y, o.y == 1);
    let amt = power * wk / CUNIT;
    atomicAdd(&causticW[(u32(c.y) * CW + u32(c.x)) * 2u + ch], u32(floor(amt + rnd())));
  }
}

@compute @workgroup_size(64) fn photons(@builtin(global_invocation_id) id: vec3u) {
  let N = u32(R.path2.y);
  if (!pathOn() || N == 0u || R.plaza.x >= R.plaza.z || R.orbA.w <= 0.0) { return; }
  let which = id.x / N;
  if (which > 2u) { return; }
  seedAt(id.x, 77u);
  var src = R.model.xyz;
  var I = R.model.w;
  let lamp = which > 0u && lampOn() > 0.0;
  if (which > 0u) {
    if (lamp) {
      // the box's lamp, its two batches together: a point on it drawn at random, its light as it leaves it there
      let c = vec3f((R.box0.x + R.box1.x) * 0.5, R.box0.y * R.box2.x + R.box2.z * R.box2.z * 60.0 - 0.01, (R.box0.z + R.box1.z) * 0.5);
      src = c + vec3f(rnd() - 0.5, 0.0, rnd() - 0.5) * R.box0.w;
      I = R.box1.y * lampOn() * R.box0.w * R.box0.w * 0.5;
    } else {
      if (!floodsOn()) { return; }
      src = FLOODS[which - 1u];
      I = FLOOD_I;
    }
  }
  if (I <= 0.0) { return; }
  let s = R.orbA;
  let D = s.xyz - src;
  let d2 = dot(D, D);
  if (d2 <= s.w * s.w * 1.02) { return; }
  let ax = D * inverseSqrt(d2);
  let cmax = sqrt(1.0 - s.w * s.w / d2);
  let ct = 1.0 - rnd() * (1.0 - cmax);
  let st = sqrt(max(0.0, 1.0 - ct * ct));
  let ph = 2.0 * PI * rnd();
  let b = onb(ax);
  let dir = normalize(b[0] * (st * cos(ph)) + b[1] * (st * sin(ph)) + ax * ct);
  var power = I * 2.0 * PI * (1.0 - cmax) / f32(N);
  // (a lamp's light leaves it as its face is turned: the ceiling's lamp faces down)
  if (lamp) { power *= max(-dir.y, 0.0); }
  let t0 = orbHit(src, dir, s);
  if (t0 <= 0.0) { return; }
  let p = src + dir * t0;
  let n = normalize(p - s.xyz);
  power *= 1.0 - mix(fresnel(0.04, -dot(dir, n)), 0.9, silver(n));
  let r1 = refract(dir, n, 1.0 / 1.5);
  let t2 = -2.0 * dot(r1, p - s.xyz);
  let q = p + r1 * t2;
  let n2 = normalize(q - s.xyz);
  let out = refract(r1, -n2, 1.5);
  if (dot(out, out) < 0.5 || out.y >= 0.0) { return; }
  power *= (1.0 - fresnel(0.04, dot(r1, n2))) * 0.95;
  if (orbHit(q, out, R.orbB) > 0.0) { return; }
  let f = q + out * (-q.y / out.y);
  if (!inPlaza(f.xz)) { return; }
  deposit(f.xz, power, select(1u, 0u, which == 0u));
}

// The caustic's light on the plaza's floor at a point: the grid read between its cells.
fn causticAt(p: vec3f) -> vec3f {
  if (R.path2.y <= 0.0 || p.y > 0.05 || !inPlaza(p.xz)) { return vec3f(0.0); }
  let g = (p.xz - R.plaza.xy) / cCell() - 0.5;
  let i0 = vec2i(floor(g));
  let w = g - floor(g);
  var e = vec2f(0.0);
  for (var k = 0; k < 4; k++) {
    let o = vec2i(k & 1, k >> 1);
    let c = clamp(i0 + o, vec2i(0), vec2i(i32(CW) - 1, i32(CH) - 1));
    let wk = select(1.0 - w.x, w.x, o.x == 1) * select(1.0 - w.y, w.y, o.y == 1);
    let j = (u32(c.y) * CW + u32(c.x)) * 2u;
    e += vec2f(f32(caustic[j]), f32(caustic[j + 1u])) * wk;
  }
  let area = cCell().x * cCell().y;
  return (R.modelCol.rgb * e.x + select(FLOOD_COL, LAMP_COL, lampOn() > 0.0) * e.y) * CUNIT / area;
}

// --- a path -------------------------------------------------------------------------------------------------------
// The light coming back along a ray. Through the spheres it goes on as a mirror or glass sends it (into the glass or off
// it, drawn at random by how much each surface mirrors), and those don't count as bounces; at the first other surface
// (bounce k0, the camera's own surface being the first), the light it gives off; and while the bounces allow, the light
// falling on it there, from the lamps (the Model, the floods: a ray to each to see that nothing's in the way) and from
// everything else, by going on in a direction drawn at random: matte or mirror-like, by how much of each it is. Along
// each stretch the haze and the smog take their share and add their glow.
//
// In two kernels, each small enough for the GPU to run many at once. A ray the camera sees the end of sharply (through
// the spheres, or in a puddle or a window) walks the city in full and sees each surface in full (radianceFine); once it
// leaves a matte surface it's handed on (the ray, and how much of its light still counts) to the light way
// (radianceLite: the buildings' boxes, their surfaces' averages).
struct Leg { L: vec3f, thr: vec3f, ro: vec3f, rd: vec3f, k: i32, on: bool };

fn radianceFine(ro0: vec3f, rd0: vec3f, k0: i32) -> Leg {
  var g: Leg;
  g.ro = ro0;
  g.rd = rd0;
  g.k = k0;
  g.thr = vec3f(1.0);
  g.L = vec3f(0.0);
  g.on = false;
  let B = i32(R.path.y);
  for (var i = 0; i < 12; i++) {
    let ro = g.ro;
    let rd = g.rd;
    // (the box's panels first: what's beyond one needn't be walked to)
    let b0 = boxHit(ro, rd, 1e9);
    var h: Hit;
    if (b0.x > 0.0 && boxInside(ro)) { h = insideHit(ro, rd, b0.x); }
    else { h = trace(ro, rd, select(300.0, b0.x, b0.x > 0.0), 44, false); }
    let o = orbsHit(ro, rd, select(h.t, 1e9, h.kind == 0));
    let bq = boxHit(ro, rd, select(select(h.t, 1e9, h.kind == 0), o.x, o.x > 0.0));
    let lq = lettersHit(ro, rd, select(select(select(h.t, 1e9, h.kind == 0), o.x, o.x > 0.0), bq.x, bq.x > 0.0));
    if (lq > 0.0) { h = lettersAsHit(ro, rd, lq); }
    else if (bq.x > 0.0) { h = boxAsHit(bq, rd); }
    else if (o.x > 0.0) {
      let sp = select(R.orbA, R.orbB, o.y > 0.5);
      let p = ro + rd * o.x;
      let n = normalize(p - sp.xyz);
      let mirror = select(silver(n), 1.0, o.y > 0.5);
      let F = mix(fresnel(0.04, -dot(rd, n)), 0.9, mirror);
      g.thr *= murkT(ro, rd, o.x);
      if (mirror > 0.5 || rnd() < F) {
        // (the mirror, or the glass's own reflection, drawn by how much it mirrors)
        g.thr *= select(vec3f(1.0), vec3f(0.86, 0.87, 0.9) * F / 0.9, mirror > 0.5);
        g.ro = p + n * 1e-3;
        g.rd = reflect(rd, n);
      } else {
        let r1 = refract(rd, n, 1.0 / 1.5);
        let t2 = -2.0 * dot(r1, p - sp.xyz);
        let q = p + r1 * t2;
        let n2 = normalize(q - sp.xyz);
        g.thr *= vec3f(0.93, 0.97, 0.96);
        g.ro = q + n2 * 1e-3;
        g.rd = refract(r1, -n2, 1.5);
        if (dot(g.rd, g.rd) < 0.5) { g.rd = reflect(r1, -n2); g.ro = q - n2 * 1e-3; }
      }
      continue;
    }
    if (h.kind == 0) {
      let sk = select(amb[6].rgb, mix(haze(rd), skyAt(rd), smoothstep(-0.005, 0.03, rd.y)), rd.y > -0.02);
      g.L += g.thr * murked(ro, rd, 4000.0, sk);
      return g;
    }
    let p = ro + rd * h.t;
    let s = surf(h, p, rd, max(0.1, h.t * 0.006));
    let fog = through(ro, rd, h.t);
    // (the haze and the smog between: what's left of the light from beyond, and their own glow)
    g.L += g.thr * murked(ro, rd, h.t, haze(rd) * (1.0 - fog));
    g.thr *= fog * murkT(ro, rd, h.t);
    // (seen sharply, through a sphere or in a mirror-like reflection: the box's lamp too)
    g.L += g.thr * (s.emit + s.lampE);
    if (g.k > B) { return g; }
    let pe = p + h.n * 0.02;
    var E = s.lit + causticAt(p) + lampNEE(pe, h.n);
    if ((u32(R.path2.z) & 2u) == 0u) { E += floodsNEE(pe, h.n, turn) + modelNEE(pe, h.n); }
    if (h.kind != 12 || h.c.x != 4) { E += neonLight(pe, h.n); }
    g.L += g.thr * s.albedo / PI * E;
    if (g.k == B) { return g; }
    // on: mirror-like or matte, by how much of each the surface is
    let ws = lum(s.spec);
    let wd = lum(s.albedo);
    if (ws + wd <= 1e-4) { return g; }
    g.ro = pe;
    g.k++;
    if (rnd() * (ws + wd) < ws) {
      g.thr *= s.spec * (ws + wd) / ws;
      g.rd = glossDir(rd, s.ns, s.rough);
    } else {
      // matte: handed on to the light way
      g.thr *= s.albedo * (ws + wd) / wd;
      g.rd = cosineDir(h.n);
      g.on = true;
      return g;
    }
  }
  return g;
}

// The same, for a ray from a matte surface: the light walk and the light surfaces only (a kernel of its own, small, so
// the GPU runs many of them at once).
//
// `glossy`: the ray left its surface as a reflection does (so the box's lamp, met first, counts: a path from a matte
// surface has looked for it already, lampNEE, and mustn't count it twice).
fn radianceLite(ro0: vec3f, rd0: vec3f, k0: i32, glossy: bool) -> vec3f {
  var ro = ro0;
  var rd = rd0;
  var k = k0;
  var thr = vec3f(1.0);
  var L = vec3f(0.0);
  var lampSeen = select(0.0, 1.0, glossy);
  let B = i32(R.path.y);
  for (var i = 0; i < 8; i++) {
    let b0 = boxHit(ro, rd, 1e9);
    var h: Hit;
    if (b0.x > 0.0 && boxInside(ro)) { h = insideHit(ro, rd, b0.x); }
    else { h = traceLite(ro, rd, select(120.0, b0.x, b0.x > 0.0), 32); }
    let o = orbsHit(ro, rd, select(h.t, 1e9, h.kind == 0));
    let bq = boxHit(ro, rd, select(select(h.t, 1e9, h.kind == 0), o.x, o.x > 0.0));
    if (bq.x > 0.0) { h = boxAsHit(bq, rd); }
    else if (o.x > 0.0) {
      // (a sphere, seen from a matte surface: its mirror or its glass as a mirror, the light way)
      let sp = select(R.orbA, R.orbB, o.y > 0.5);
      let p = ro + rd * o.x;
      let n = normalize(p - sp.xyz);
      thr *= vec3f(0.86, 0.87, 0.9) * select(0.6, 1.0, o.y > 0.5);
      ro = p + n * 1e-3;
      rd = reflect(rd, n);
      // (the lamp mirrored in it, seen from a matte surface, doesn't count: a sphere spreads its image so thin that
      // what it adds to a wall is too little to see, and it came only as the rare path that found it, as specks
      // that stayed in the sum; seen from the camera, or in the wet floor, the lamp in a sphere still shows)
      continue;
    }
    if (h.kind == 0) {
      let sk = select(amb[6].rgb, mix(haze(rd), skyAt(rd), smoothstep(-0.005, 0.03, rd.y)), rd.y > -0.02);
      L += thr * murked(ro, rd, 4000.0, sk);
      break;
    }
    let p = ro + rd * h.t;
    let s = surfLite(h, p);
    let fog = through(ro, rd, h.t);
    L += thr * murked(ro, rd, h.t, haze(rd) * (1.0 - fog));
    thr *= fog * murkT(ro, rd, h.t);
    L += thr * (s.emit + s.lampE * lampSeen);
    lampSeen = 0.0;
    if (k > B) { break; }
    let pe = p + h.n * 0.02;
    var E = s.lit + causticAt(p) + lampNEE(pe, h.n);
    if ((u32(R.path2.z) & 2u) == 0u) { E += floodsNEE(pe, h.n, select(-1, turn, k == k0)); }
    if ((u32(R.path2.z) & 2u) == 0u) { E += modelNEE(pe, h.n); }
    L += thr * s.albedo / PI * E;
    if (k == B) { break; }
    thr *= s.albedo;
    rd = cosineDir(h.n);
    ro = pe;
    k++;
    if (k >= 3) {
      let q = min(1.0, max(thr.x, max(thr.y, thr.z)) * 4.0);
      if (rnd() >= q) { break; }
      thr /= q;
    }
  }
  return L;
}

// how much light the smog lets through along a stretch
fn murkT(ro: vec3f, rd: vec3f, t: f32) -> f32 { return exp(-murkDepth(ro, rd, t)); }

// The half-resolution sample at a pixel (its lower right of each two by two).
fn halfRes() -> vec2u { return vec2u(realRes()) / 2u; }
fn samplePixel(id: vec2u) -> vec2i { return vec2i(id) * 2 + vec2i(1); }

// The sum, a slot each for the matte light and the reflection, each with its epoch and its count (epoch x 256 + count):
// this frame's path weighs 1 / (the paths summed, up to the most it keeps); a slot from another epoch (a new stage, a
// cut, a jump) starts again.
// What a sample saw is kept with its sums: where the surface under it has changed (the glass sphere moving over the
// floor, the floor coming out from behind it) the sums start again, or the floor's light lingers in the glass.
fn epochOf(w: f32) -> f32 { return floor(w / 256.0); }
// (A panel of the box keeps its sums as it rises and falls, and a sphere as it's pulled back: what they show changes
// slowly as they move, and one that started again every frame showed as stripes on a panel, the samples given a path
// that frame lit and the rest dark, and as grain all over the glass.)
fn sameSurface(a: vec4f, b: vec4f) -> bool {
  return i32(a.y) == i32(b.y) && ((i32(b.y) & 15) >= 10 || abs(a.x - b.x) < 0.02 * b.x + 0.05);
}
fn sawOf(i: u32) -> vec4f { return accum[3u * i + 2u]; }
fn addTo(j: u32, v: vec3f, keep: bool) {
  let old = accum[j];
  let n = select(0.0, old.w - epochOf(old.w) * 256.0, epochOf(old.w) == R.path.z && keep);
  let a = 1.0 / min(n + 1.0, R.path2.x);
  accum[j] = vec4f(mix(old.rgb, v, a), R.path.z * 256.0 + min(n + 1.0, 255.0));
}

// Whether a sample gets a path this frame: every frame, or in turn, one in R.path2.w of them, where paths cost more
// than a frame has. In turn by tiles of 8 x 8 samples (a workgroup's), in a pattern that turns over frame by frame: the
// GPU runs its threads in lockstep, so a tile with nothing to do costs nothing, but a tile with half its samples idle
// takes as long as a full one.
fn due(id: vec2u) -> bool {
  let m = u32(R.path2.w);
  if (m <= 1u) { return true; }
  let f = u32(R.path.w);
  let t = id.xy >> vec2u(3u);
  if (m == 2u) { return ((t.x + t.y + f) & 1u) == 0u; }
  return (((t.x & 1u) + 2u * (t.y & 1u) + f) & 3u) == 0u;
}

// Pass 2a (path traced, after the primary rays): the matte light at each sample, a path for each two by two pixels.
// (R.path2.z & 16: a matte path for every sample every frame, the reflections still in turn: as the box goes up, in
// the floods' light alone, where these paths cost little and a wall's new samples given a path every other frame
// showed as a chequer of tiles)
fn matteEvery() -> bool { return (u32(R.path2.z) & 16u) != 0u; }
@compute @workgroup_size(8, 8) fn pathMatte(@builtin(global_invocation_id) id: vec3u) {
  let hr = halfRes();
  if (id.x >= hr.x || id.y >= hr.y) { return; }
  if (!due(id.xy) && !matteEvery()) { return; }
  let i = id.y * hr.x + id.x;
  let px = samplePixel(id.xy);
  seedAt(i, 1u);
  let g = landAt(px);
  var dif = vec3f(0.0);
  if (g.x > 0.0 && isOrb(g)) {
    // the glass's reflection (pathRays)
    let gl = glassFirst(cameraRay(vec2f(px) + 0.5), g.x);
    if (gl.on) { dif = gl.F * radianceLite(gl.p + gl.n * 1e-3, reflect(cameraRay(vec2f(px) + 0.5), gl.n), 2, true); }
  } else if (g.x > 0.0) {
    let rd = cameraRay(vec2f(px) + 0.5);
    var n = normalOf(g);
    if (isLetters(g)) { n = letterNormal(R.cam.xyz + rd * g.x, rd); }
    let pe = R.cam.xyz + rd * g.x + n * 0.02;
    // the light falling on it: the floods (the Model's is the frame pass's), and everything else, by one ray drawn as
    // matte light scatters (so the light along it, times pi, is the light falling)
    // (the frame counted in the sample's own turns, so the lamp it looks at alternates from one of its paths to the next)
    let pick = turnOf(id.xy);
    let dbg = u32(R.path2.z);
    if ((dbg & 8u) == 0u) { dif = floodsNEE(pe, n, pick) + lampNEE(pe, n); }
    if ((dbg & 4u) == 0u) { dif += PI * radianceLite(pe, cosineDir(n), 2, false); }
  }
  // (a lone path that found something far brighter than its neighbours will is clipped, so it's a speck, not a flare)
  addTo(3u * i, min(dif, vec3f(320.0)), sameSurface(sawOf(i), g));
  // (what it saw, where the reflections' last pass won't say so this frame)
  if (!due(id.xy)) { accum[3u * i + 2u] = g; }
}

// Where the camera's ray first meets the glass sphere (at t): the share it mirrors, which way it leaves after passing
// through, and how much of the light comes through; on: false if it's the mirror (or the glass mirrored, in verse 2).
struct GlassIn { on: bool, F: f32, p: vec3f, n: vec3f, ro: vec3f, rd: vec3f, thr: vec3f };
fn glassFirst(rd: vec3f, t: f32) -> GlassIn {
  var r: GlassIn;
  r.on = false;
  let o = orbsHit(R.cam.xyz, rd, 1e9);
  if (o.x < 0.0 || o.y > 0.5) { return r; }
  let s = R.orbA;
  r.p = R.cam.xyz + rd * o.x;
  r.n = normalize(r.p - s.xyz);
  if (silver(r.n) > 0.5) { return r; }
  r.F = fresnel(0.04, -dot(rd, r.n));
  let r1 = refract(rd, r.n, 1.0 / 1.5);
  let t2 = -2.0 * dot(r1, r.p - s.xyz);
  let q = r.p + r1 * t2;
  let n2 = normalize(q - s.xyz);
  r.rd = refract(r1, -n2, 1.5);
  r.ro = q + n2 * 1e-3;
  if (dot(r.rd, r.rd) < 0.5) { r.rd = reflect(r1, -n2); r.ro = q - n2 * 1e-3; }
  r.thr = (1.0 - r.F) * vec3f(0.93, 0.97, 0.96);
  r.on = true;
  return r;
}

// Pass 2b: each sample's reflection ray, picked from its surface (a pass of its own, so the surfaces' long code isn't
// in the same kernel as the paths'): off the wet floor and the windows, a direction drawn from their roughness; for a
// sphere, the camera's own ray.
@compute @workgroup_size(8, 8) fn pathRays(@builtin(global_invocation_id) id: vec3u) {
  let hr = halfRes();
  if (id.x >= hr.x || id.y >= hr.y) { return; }
  if (!due(id.xy)) { return; }
  let i = id.y * hr.x + id.x;
  let px = samplePixel(id.xy);
  seedAt(i, 2u);
  let g = landAt(px);
  let rd = cameraRay(vec2f(px) + 0.5);
  var o = vec4f(0.0);
  var d = vec4f(0.0);
  if (g.x > 0.0) {
    if (isOrb(g)) {
      o = vec4f(R.cam.xyz, 1.0);
      d = vec4f(rd, 1.0);
      // the glass: the light through it here, its reflection in the matte slot (pathMatte), both every frame, since a
      // path that picked one at random would find the neon in the reflection one time in twenty-five, as a speck
      let gl = glassFirst(rd, g.x);
      if (gl.on) {
        o = vec4f(gl.ro, 1.0);
        d = vec4f(gl.rd, 1.0);
        rays[4u * i] = o;
        rays[4u * i + 1u] = d;
        rays[4u * i + 2u] = vec4f(gl.thr, 0.0);
        rays[4u * i + 3u] = vec4f(0.0, 0.0, 0.0, 1.0);
        return;
      }
    } else {
      var h = landed(g);
      let p = R.cam.xyz + rd * h.t;
      if (isLetters(g)) { h.n = letterNormal(p, rd); }
      let fw = h.t * pixelAngle() * 2.0 / max(abs(dot(rd, h.n)), 0.25);
      let s = surf(h, p, rd, fw);
      // (off a rough surface the reflection is blurred anyway: the light way)
      if (lum(s.spec) > 0.0 && (u32(R.path2.z) & 1u) == 0u) {
        o = vec4f(p + h.n * 0.02, 2.0);
        d = vec4f(glossDir(rd, s.ns, s.rough), select(0.0, 1.0, s.rough < 0.05));
      }
    }
  }
  rays[4u * i] = o;
  rays[4u * i + 1u] = d;
  rays[4u * i + 2u] = vec4f(1.0);
  rays[4u * i + 3u] = vec4f(0.0, 0.0, 0.0, select(0.0, 1.0, o.w > 0.0));   // (w: whether it has a reflection at all)
}

// Pass 2c: the reflections seen sharply, and all a sphere shows: followed in full to their first matte bounce, then
// handed on.
@compute @workgroup_size(8, 8) fn pathGloss(@builtin(global_invocation_id) id: vec3u) {
  let hr = halfRes();
  if (id.x >= hr.x || id.y >= hr.y) { return; }
  if (!due(id.xy)) { return; }
  let i = id.y * hr.x + id.x;
  let o = rays[4u * i];
  let d = rays[4u * i + 1u];
  if (o.w <= 0.0 || d.w < 0.5) { return; }
  seedAt(i, 3u);
  turn = turnOf(id.xy);
  let thr0 = rays[4u * i + 2u].rgb;
  let g = radianceFine(o.xyz, d.xyz, i32(o.w));
  rays[4u * i] = vec4f(g.ro, select(0.0, f32(g.k), g.on));
  rays[4u * i + 1u] = vec4f(g.rd, 2.0);                     // (2: handed on from a matte bounce)
  rays[4u * i + 2u] = vec4f(g.thr * thr0, 0.0);
  rays[4u * i + 3u] = vec4f(g.L * thr0, 1.0);
}

// Pass 2d: the rest of each reflection, the light way (the rough floor's, and what the sharp ones handed on), and the
// reflections into the sum.
@compute @workgroup_size(8, 8) fn pathRough(@builtin(global_invocation_id) id: vec3u) {
  let hr = halfRes();
  if (id.x >= hr.x || id.y >= hr.y) { return; }
  if (!due(id.xy)) { return; }
  let i = id.y * hr.x + id.x;
  let o = rays[4u * i];
  var spc = rays[4u * i + 3u].rgb;
  if (o.w > 0.0) {
    seedAt(i, 4u);
    let d = rays[4u * i + 1u];
    spc += rays[4u * i + 2u].rgb * radianceLite(o.xyz, d.xyz, i32(o.w), d.w < 1.5);
  }
  let g = landAt(samplePixel(id.xy));
  // (a sample that mirrors nothing, a window's frame among its panes, says so, so its neighbours that do mirror aren't
  // averaged with nothing)
  if (rays[4u * i + 3u].w > 0.5) { addTo(3u * i + 1u, min(spc, vec3f(40.0)), sameSurface(sawOf(i), g)); }
  else { accum[3u * i + 1u] = vec4f(0.0); }
  // (the last of the passes: what the sample saw, for the next frame's)
  accum[3u * i + 2u] = g;
}

// The sums at a full-resolution pixel: the four samples round it, each by how near it is, and only if it lies on the
// same surface (the same kind and face, at about the same distance: light doesn't leak across an edge) and its sums
// are of this epoch and of the surface it sees now; matte light and reflection apart. (A wider filter, nine samples,
// was smoother but cost a millisecond and more a frame, at full resolution or as a pass at half.) `shift`: samples
// along, for a pixel none of whose own have a path yet.
struct Taps { d: vec3f, s: vec3f, wd: f32, ws: f32 };
fn taps(px: vec2i, g: vec4f, shift: i32) -> Taps {
  let hr = vec2i(halfRes());
  let f = (vec2f(px) - 1.0) * 0.5;
  let i0 = vec2i(floor(f));
  let w = f - floor(f);
  var r: Taps;
  r.d = vec3f(0.0);
  r.s = vec3f(0.0);
  r.wd = 0.0;
  r.ws = 0.0;
  for (var k = 0; k < 4; k++) {
    let o = vec2i(k & 1, k >> 1);
    let c = clamp(i0 + o + vec2i(shift, 0), vec2i(0), hr - 1);
    let gs = landAt(c * 2 + 1);
    // (a panel of the box is flat: on the same panel the light is near enough however far apart they are)
    let near = (i32(g.y) & 15) == 12 || abs(gs.x - g.x) <= 0.04 * g.x + 0.1 + f32(abs(shift)) * 0.1;
    if (i32(gs.y) != i32(g.y) || !near) { continue; }
    let j = u32(c.y * hr.x + c.x);
    if (!sameSurface(accumR[3u * j + 2u], gs)) { continue; }
    let a = accumR[3u * j];
    let e = accumR[3u * j + 1u];
    let wk = select(1.0 - w.x, w.x, o.x == 1) * select(1.0 - w.y, w.y, o.y == 1) + 1e-3;
    if (epochOf(a.w) == R.path.z) { r.d += a.rgb * wk; r.wd += wk; }
    if (epochOf(e.w) == R.path.z) { r.s += e.rgb * wk; r.ws += wk; }
  }
  return r;
}
fn summed(px: vec2i, g: vec4f) -> array<vec3f, 2> {
  var r = taps(px, g, 0);
  // (on a stage's first frame, half the tiles have had a path: a pixel in one that hasn't borrows from the tile beside it)
  if (r.wd <= 0.0) {
    let r2 = taps(px, g, select(8, -8, (u32(px.x / 16) & 1u) == 1u));
    if (r2.wd > 0.0) { r.d = r2.d; r.wd = r2.wd; }
    if (r.ws <= 0.0 && r2.ws > 0.0) { r.s = r2.s; r.ws = r2.ws; }
  }
  return array<vec3f, 2>(r.d / max(r.wd, 1e-6), r.s / max(r.ws, 1e-6));
}

// The Model's and the floodlights' images in the spheres, followed exactly (real.wgsl's orbPath, only its lamps): fresh
// each frame, since the Model moves too fast for the sum.
fn orbLamps(ro0: vec3f, rd0: vec3f) -> vec3f {
  var ro = ro0;
  var rd = rd0;
  var tint = vec3f(1.0);
  var add = vec3f(0.0);
  for (var i = 0; i < 8; i++) {
    let o = orbsHit(ro, rd, 1e9);
    if (o.x < 0.0) { break; }
    if (i > 0) { add += tint * (modelSeen(ro, rd, o.x) + floodsSeen(ro, rd)); }
    let s = select(R.orbA, R.orbB, o.y > 0.5);
    let p = ro + rd * o.x;
    let n = normalize(p - s.xyz);
    let r = reflect(rd, n);
    let mirror = select(silver(n), 1.0, o.y > 0.5);
    let F = mix(fresnel(0.04, -dot(rd, n)), 0.9, mirror);
    if (F > 0.5) {
      tint *= vec3f(0.86, 0.87, 0.9) * F / 0.9;
      ro = p + n * 1e-3;
      rd = r;
      continue;
    }
    add += tint * F * (modelSeen(p, r, 1e4) + floodsSeen(p, r));
    let r1 = refract(rd, n, 1.0 / 1.5);
    let t2 = -2.0 * dot(r1, p - s.xyz);
    let q = p + r1 * t2;
    let n2 = normalize(q - s.xyz);
    add += tint * (1.0 - F) * modelSeen(p, r1, t2);
    tint *= (1.0 - F) * vec3f(0.93, 0.97, 0.96);
    ro = q + n2 * 1e-3;
    rd = refract(r1, -n2, 1.5);
    if (dot(rd, rd) < 0.5) { break; }
  }
  return add + tint * (modelSeen(ro, rd, 1e4) + floodsSeen(ro, rd));
}

// Pass 3, path traced (from real.wgsl's main): each pixel's surface at full resolution, the sum's light multiplied by
// its own colour, and the Model's light worked out afresh.
fn pathFrame(id: vec2i) {
  let g = landAt(id);
  let rd = cameraRay(vec2f(id) + 0.5);
  var col: vec3f;
  var t = 4000.0;
  if (g.x < 0.0) {
    col = mix(haze(rd), sky(rd), smoothstep(-0.005, 0.03, rd.y));
  } else if (isOrb(g)) {
    let sum = summed(id, g);
    col = sum[0] + sum[1] + orbLamps(R.cam.xyz, rd);
    t = g.x;
  } else {
    var h = landed(g);
    let p = R.cam.xyz + rd * h.t;
    if (isLetters(g)) { h.n = letterNormal(p, rd); }
    let fw = h.t * pixelAngle() / max(abs(dot(rd, h.n)), 0.25);
    let s = surf(h, p, rd, fw);
    let pe = p + h.n * 0.02;
    let sum = summed(id, g);
    let v = -rd;
    var E = sum[0] + s.lit + causticAt(p);
    if (!isLetters(g)) { E += neonLight(pe, h.n); }
    var glints = vec3f(0.0);
    if (R.model.w > 0.0) {
      let L = R.model.xyz - pe;
      if (dot(L, L) < R.model.w * 40.0 && dot(L, h.n) > 0.0 && !blocked(pe, R.model.xyz)) {
        E += R.modelCol.rgb * R.model.w * max(dot(h.n, normalize(L)), 0.0) / (dot(L, L) + 0.3);
        glints += glintOf(pe, s.ns, v, s.rough, R.model.xyz, R.modelCol.rgb * R.model.w);
      }
    }
    if (lum(s.spec) > 0.0 && floodsOn()) {
      for (var i = 0; i < 2; i++) { glints += glintOf(pe, s.ns, v, s.rough, FLOODS[i], FLOOD_COL * FLOOD_I) * 0.5; }
    }
    col = s.emit + s.lampE + s.albedo / PI * E + s.spec * (sum[1] + glints);
    let fog = through(R.cam.xyz, rd, h.t);
    col = col * fog + haze(rd) * (1.0 - fog);
    t = h.t;
  }
  col = murked(R.cam.xyz, rd, t, col);
  if (g.x < 0.0) { let md = moonDiscAt(rd); col = col * (1.0 - md.w) + md.rgb; }
  textureStore(outTex, id, vec4f(col * R.env.x, 1.0));
}
