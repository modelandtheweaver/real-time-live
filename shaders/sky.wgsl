// The sky, from the physics: sunlight scattered once by the air (Rayleigh, which makes it blue) and by haze (Mie, the
// glow round the sun), integrated along each view through an atmosphere 60 km deep over a planet the Earth's size,
// with the planet's shadow, so a low sun turns it gold and a set one leaves the twilight. Made fresh each frame into
// a table of 128 x 64 directions; then the light it sheds on the five faces of a box (up, and the four sides), and
// the sunlight that gets through the air to the ground, for the city's shading.

@group(0) @binding(2) var lut: texture_storage_2d<rgba16float, write>;
@group(0) @binding(3) var<storage, read_write> amb: array<vec4f, 8>;

const RE = 6360e3;
const RA = 6420e3;
const BR = vec3f(5.8e-6, 13.5e-6, 33.1e-6);
const BM = 21e-6;
const HR = 7994.0;
const HM = 1200.0;
const EYE = vec3f(0.0, RE + 60.0, 0.0);

fn sphere(o: vec3f, d: vec3f, r: f32) -> vec2f {
  let b = dot(o, d);
  let h = b * b - (dot(o, o) - r * r);
  if (h < 0.0) { return vec2f(-1.0); }
  let s = sqrt(h);
  return vec2f(-b - s, -b + s);
}

// Samples crowd towards the path's start (t grows as the square of the step), where the air is densest.
fn depth(o: vec3f, d: vec3f, len: f32, n: i32) -> vec2f {
  var od = vec2f(0.0);
  for (var i = 0; i < n; i++) {
    let u = (f32(i) + 0.5) / f32(n);
    let h = length(o + d * (len * u * u)) - RE;
    od += exp(-h / vec2f(HR, HM)) * (len * 2.0 * u / f32(n));
  }
  return od;
}

// What the night adds: a deep blue, and the city's own glow low over the horizon once its lights are on.
fn night(d: vec3f) -> vec3f {
  let low = exp(-max(d.y, 0.0) * 16.0);
  return vec3f(0.0004, 0.0008, 0.0022) + vec3f(0.006, 0.0033, 0.0014) * low * R.env.z;
}

fn scatter(d: vec3f, s: vec3f) -> vec3f {
  var tmax = sphere(EYE, d, RA).y;
  let g = sphere(EYE, d, RE);
  if (g.x > 0.0) { tmax = g.x; }
  let n = 24;
  var sumR = vec3f(0.0);
  var sumM = vec3f(0.0);
  var od = vec2f(0.0);
  for (var i = 0; i < n; i++) {
    let u = (f32(i) + 0.5) / f32(n);
    let p = EYE + d * (tmax * u * u);
    let dd = exp(-(length(p) - RE) / vec2f(HR, HM)) * (tmax * 2.0 * u / f32(n));
    od += dd;
    if (sphere(p, s, RE).x > 0.0) { continue; }        // in the planet's shadow
    let odl = depth(p, s, sphere(p, s, RA).y, 8);
    let att = exp(-(BR * (od.x + odl.x) + BM * 1.1 * (od.y + odl.y)));
    sumR += att * dd.x;
    sumM += att * dd.y;
  }
  let mu = dot(d, s);
  let gg = 0.76;
  let pr = 3.0 / (16.0 * PI) * (1.0 + mu * mu);
  let pm = 3.0 / (8.0 * PI) * ((1.0 - gg * gg) * (1.0 + mu * mu)) / ((2.0 + gg * gg) * pow(1.0 + gg * gg - 2.0 * gg * mu, 1.5));
  return (sumR * BR * pr + sumM * BM * pm) * R.sun.w + night(d);
}

@compute @workgroup_size(8, 8) fn table(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= 128u || id.y >= 64u) { return; }
  let d = skyDir((vec2f(id.xy) + 0.5) / vec2f(128.0, 64.0));
  textureStore(lut, vec2i(id.xy), vec4f(scatter(d, R.sun.xyz), 1.0));
}

var<workgroup> part: array<array<vec3f, 6>, 64>;

// The sky's light on each face of a box, from 64 directions spread evenly over the sky (a Fibonacci spiral), and the
// sun's own light after the air.
@compute @workgroup_size(64) fn light(@builtin(local_invocation_index) i: u32) {
  let z = (f32(i) + 0.5) / 64.0;
  let r = sqrt(1.0 - z * z);
  let a = f32(i) * 2.39996;
  let d = vec3f(r * cos(a), z, r * sin(a));
  let L = scatter(d, R.sun.xyz) * (2.0 * PI / 64.0);
  part[i] = array<vec3f, 6>(L * d.y, L * max(d.x, 0.0), L * max(-d.x, 0.0), L * max(d.z, 0.0), L * max(-d.z, 0.0),
                           L * select(0.0, 1.0, d.y < 0.12) / (2.0 * PI / 64.0));
  workgroupBarrier();
  if (i == 0u) {
    var sum = array<vec3f, 6>(vec3f(0.0), vec3f(0.0), vec3f(0.0), vec3f(0.0), vec3f(0.0), vec3f(0.0));
    var low = 0.0;
    for (var k = 0; k < 64; k++) {
      for (var j = 0; j < 6; j++) { sum[j] += part[k][j]; }
      if ((f32(k) + 0.5) / 64.0 < 0.12) { low += 1.0; }
    }
    for (var j = 0; j < 5; j++) { amb[j] = vec4f(sum[j], 1.0); }
    // the sun at the ground: its light after the air between, none once it's below the horizon
    let s = R.sun.xyz;
    var sun = vec3f(0.0);
    if (sphere(EYE, s, RE).x < 0.0) {
      let od = depth(EYE, s, sphere(EYE, s, RA).y, 400);
      sun = exp(-(BR * od.x + BM * 1.1 * od.y)) * R.sun.w;
    }
    amb[5] = vec4f(sun, 1.0);
    // and up at the clouds, four and a half kilometres higher, where it sets later
    let high = vec3f(0.0, RE + 4500.0, 0.0);
    var cloudSun = vec3f(0.0);
    if (sphere(high, s, RE).x < 0.0) {
      let od = depth(high, s, sphere(high, s, RA).y, 400);
      cloudSun = exp(-(BR * od.x + BM * 1.1 * od.y)) * R.sun.w;
    }
    amb[7] = vec4f(cloudSun, 1.0);
    amb[6] = vec4f(sum[5] / max(low, 1.0), 1.0);      // the sky low down, all round: the haze's colour
  }
}
