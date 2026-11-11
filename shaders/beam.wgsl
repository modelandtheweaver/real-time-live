// The beam: each segment of its path this frame, drawn as a Gaussian spot swept from a to b and added up, as light on
// a phosphor adds up. Where the beam lingers (short segments, many of them) the trace is brighter, as on a real scope.

struct VOut {
  @builtin(position) pos: vec4f,
  @location(0) p: vec2f,
  @location(1) @interpolate(flat) a: vec2f,
  @location(2) @interpolate(flat) b: vec2f,
  @location(3) @interpolate(flat) color: vec3f,
  @location(4) @interpolate(flat) sigma: f32,
  @location(5) @interpolate(flat) open: f32,
};

// A segment's quad, in a target `scale` of the frame's size (the traced picture's, when it's traced smaller); or nothing
// (a quad of no size) when it isn't the kind this pass draws: light, or a dark speck (a colour below zero)
fn quad(vi: u32, ab: vec4f, cs: vec4f, scale: f32, dark: bool) -> VOut {
  var o: VOut;
  if ((cs.x < 0.0 || cs.y < 0.0 || cs.z < 0.0) != dark) { o.pos = vec4f(-2.0, -2.0, 0.0, 1.0); return o; }
  let a = ab.xy;
  let b = ab.zw;
  let px = 1080.0 / (F.res.y * scale);             // one of the target's pixels, in units
  // (a width sent negative: a piece of a chain, square at both ends, so the joins don't add up to beads; a chain bent
  // no more than a few degrees at each join shows no gap)
  let sigma = max(abs(cs.w), 0.6 * px);
  let len = length(b - a);
  let d = select(vec2f(1.0, 0.0), (b - a) / len, len > 1e-4);
  let n = vec2f(-d.y, d.x);
  let e = 3.2 * sigma + px;
  var corners = array<vec2f, 4>(vec2f(-1.0, -1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0));
  let corner = corners[vi];
  let p = select(a, b, corner.x > 0.0) + d * e * corner.x + n * e * corner.y;
  o.pos = vec4f(p.x / UNITS.x * scale * 2.0 - 1.0, 1.0 - p.y / UNITS.y * scale * 2.0, 0.0, 1.0);
  o.p = p;
  o.a = a;
  o.b = b;
  o.color = abs(cs.xyz) * (abs(cs.w) / sigma);    // a beam widened to a pixel keeps its energy
  o.sigma = sigma;
  o.open = select(0.0, 1.0, cs.w < 0.0);
  return o;
}

@vertex fn vs(@builtin(vertex_index) vi: u32, @location(0) ab: vec4f, @location(1) cs: vec4f) -> VOut {
  return quad(vi, ab, cs, 1.0, false);
}
// (light drawn into the traced picture, as the city's own lights are under the dark specks: in its scale of the frame,
// as they are; at the frame's, in the ending's window, its towers' red lights stood off them)
@vertex fn vsReal(@builtin(vertex_index) vi: u32, @location(0) ab: vec4f, @location(1) cs: vec4f) -> VOut {
  return quad(vi, ab, cs, realScale(), false);
}

// The dark specks (the starlings against the dawn): the same segments, a colour below zero, drawn into the traced
// picture before the beam's light goes over it, each darkening what's behind it by how much of the pixel it covers,
// a pixel's coverage held to at most one
@vertex fn vsDark(@builtin(vertex_index) vi: u32, @location(0) ab: vec4f, @location(1) cs: vec4f) -> VOut {
  return quad(vi, ab, cs, realScale(), true);
}
@fragment fn fsDark(i: VOut) -> @location(0) vec4f {
  let ab = i.b - i.a;
  let along = dot(i.p - i.a, ab) / max(dot(ab, ab), 1e-8);
  let h = clamp(along, 0.0, 1.0);
  let d = length(i.p - i.a - ab * h);
  let k = exp(-0.5 * d * d / (i.sigma * i.sigma));
  return vec4f(0.0, 0.0, 0.0, clamp(i.color.r * k, 0.0, 1.0));
}

@fragment fn fs(i: VOut) -> @location(0) vec4f {
  let ab = i.b - i.a;
  let along = dot(i.p - i.a, ab) / max(dot(ab, ab), 1e-8);
  if (i.open > 0.5 && (along < 0.0 || along > 1.0)) { return vec4f(0.0, 0.0, 0.0, 1.0); }
  let h = clamp(along, 0.0, 1.0);
  let d = length(i.p - i.a - ab * h);
  let k = exp(-0.5 * d * d / (i.sigma * i.sigma));
  return vec4f(i.color * k, 1.0);
}
