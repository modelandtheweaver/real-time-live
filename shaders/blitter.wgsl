// The raster: 320 x 180 pixels of 4-bit colour indices, made fresh every frame by a list of blits, the way the
// Amiga's blitter made a screen. Each blit combines three channels bit by bit with a minterm: A, a mask; B, a source
// (a rasterised object, lettering, the XOR pattern, a flat colour); C, what's on the screen already. The minterm's
// eight bits say which of the eight combinations of A, B and C light the result, as on the real chip: 0xCC copies B,
// 0xCA cuts B in through the mask A (a cookie cut), 0x66 is B XOR C, 0x55 inverts C.
//
// Every pixel runs the whole list in order, so the blits need no memory between frames and the song can be scrubbed.
//
// Before the list, the display's own tricks move where a pixel reads from, above the lyric's strip: a sine slides each
// row sideways (the hardware scroll changed every line, the copper's wobble), a torn frame shifts the rows above the
// tear, and a mosaic reads each block from its centre.

struct Op {
  kind: u32,      // 0: an object (faces first..first+count); 1: lettering (segments); 2: the XOR pattern; 3: flat;
                  // 4: a copper bar (m0: its centre row and half height; value: the phosphor bit)
  minterm: u32,
  mask: u32,      // 0: everywhere; 1: where B is lit (a sprite); 2: inside a triangle; 3: inside a circle; 4: above a line;
                  // 5: where the screen is dark (C's brightness bits all 0), where the copper's colour shows
  first: u32,
  count: u32,
  value: u32,     // flat: the colour; lettering: its colour; the pattern: which bits it keeps
  pad0: u32,
  pad1: u32,
  box: vec4f,     // where it can touch, in raster pixels: x0, y0, x1, y1
  m0: vec4f,      // the mask's shape: a triangle's first two corners; a circle's centre and radius; a line's y
  m1: vec4f,      // a triangle's third corner; the pattern's scroll (x, y) and shift
};

struct Face { a: vec2f, b: vec2f, c: vec2f, color: u32, pad: u32 };
struct Seg { a: vec2f, b: vec2f };

@group(0) @binding(1) var<storage, read> ops: array<Op>;
@group(0) @binding(2) var<storage, read> faces: array<Face>;
@group(0) @binding(3) var<storage, read> segs: array<Seg>;
@group(0) @binding(4) var raster: texture_storage_2d<r32uint, write>;
struct Display {
  nOps: u32,
  mosaic: f32,     // the block size, in pixels (1: none)
  limitY: f32,     // the rows above this move; the lyric's strip below doesn't
  pad: f32,
  wobble: vec4f,   // the sine: amplitude (pixels), radians per row, phase
  tear: vec4f,     // the rows above tear.x shift by tear.y
};
@group(0) @binding(5) var<uniform> D: Display;

fn edge(a: vec2f, b: vec2f, p: vec2f) -> f32 { return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x); }

fn inside(a: vec2f, b: vec2f, c: vec2f, p: vec2f) -> bool {
  let e0 = edge(a, b, p);
  let e1 = edge(b, c, p);
  let e2 = edge(c, a, p);
  return (e0 >= 0.0 && e1 >= 0.0 && e2 >= 0.0) || (e0 <= 0.0 && e1 <= 0.0 && e2 <= 0.0);
}

fn source(op: Op, p: vec2f, ip: vec2i) -> u32 {
  switch op.kind {
    case 0u: {
      // the object's faces arrive culled to the ones facing us, so on a convex object no two cover one pixel
      for (var i = op.first; i < op.first + op.count; i++) {
        let f = faces[i];
        if (inside(f.a, f.b, f.c, p)) { return f.color; }
      }
      return 0u;
    }
    case 1u: {
      for (var i = op.first; i < op.first + op.count; i++) {
        let s = segs[i];
        let ab = s.b - s.a;
        let h = clamp(dot(p - s.a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
        if (length(p - s.a - ab * h) < 0.62) { return op.value; }
      }
      return 0u;
    }
    case 2u: {
      let q = vec2i(floor(vec2f(ip) + op.m1.xy));
      return (u32((q.x ^ q.y) & 0xffff) >> u32(op.m1.z)) & op.value;
    }
    case 4u: {
      let k = clamp(1.0 - abs(p.y - op.m0.x) / op.m0.y, 0.0, 1.0);
      let level = u32(round((1.0 - (1.0 - k) * (1.0 - k)) * 7.0));   // a wide bright core, dark only at the edge
      return select(0u, level | op.value, level > 0u);
    }
    default: { return op.value; }
  }
}

fn maskAt(op: Op, p: vec2f, b: u32, c: u32) -> u32 {
  var on = true;
  switch op.mask {
    case 1u: { on = b != 0u; }
    case 2u: { on = inside(op.m0.xy, op.m0.zw, op.m1.xy, p); }
    case 3u: { on = length(p - op.m0.xy) < op.m0.z; }
    case 4u: { on = p.y < op.m0.x; }
    case 5u: { on = (c & 7u) == 0u; }
    default: {}
  }
  return select(0u, 15u, on);
}

fn minterm(m: u32, a: u32, b: u32, c: u32) -> u32 {
  let na = ~a;
  let nb = ~b;
  let nc = ~c;
  var d = 0u;
  if ((m & 0x80u) != 0u) { d |= a & b & c; }
  if ((m & 0x40u) != 0u) { d |= a & b & nc; }
  if ((m & 0x20u) != 0u) { d |= a & nb & c; }
  if ((m & 0x10u) != 0u) { d |= a & nb & nc; }
  if ((m & 0x08u) != 0u) { d |= na & b & c; }
  if ((m & 0x04u) != 0u) { d |= na & b & nc; }
  if ((m & 0x02u) != 0u) { d |= na & nb & c; }
  if ((m & 0x01u) != 0u) { d |= na & nb & nc; }
  return d & 15u;
}

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (f32(id.x) >= F.rasterW || f32(id.y) >= F.rasterH) { return; }
  var p = vec2f(id.xy) + 0.5;
  if (p.y < D.limitY) {
    p.x += D.wobble.x * sin(p.y * D.wobble.y + D.wobble.z);
    if (p.y < D.tear.x) { p.x += D.tear.y; }
    if (D.mosaic > 1.0) { p = (floor(p / D.mosaic) + 0.5) * D.mosaic; }
  }
  let ip = vec2i(floor(p));
  var c = 0u;
  for (var i = 0u; i < D.nOps; i++) {
    let op = ops[i];
    if (p.x < op.box.x || p.y < op.box.y || p.x >= op.box.z || p.y >= op.box.w) { continue; }
    let b = source(op, p, ip);
    let a = maskAt(op, p, b, c);
    c = minterm(op.minterm, a, b, c);
  }
  textureStore(raster, vec2i(id.xy), vec4u(c, 0u, 0u, 0u));
}
