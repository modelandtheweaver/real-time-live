// Verse 3's "learn the picture": a network trained live on the GPU, on the frame the demo has just drawn (learn.js).
//
// The network is Instant NGP's for a picture (Müller and others, NVIDIA, 2022), with its grids dense, not hashed: seven
// grids of learned numbers, coarse to fine (16 x 9 cells up to 1024 x 576, two numbers a cell), read where a pixel
// falls in each and passed through a small network (14 in, 32 hidden, 3 out: the pixel's colour). 1,573,347 weights
// in all, learned by Adam. Each step takes 65,536 pixels of the frame at random, runs them forward, works out how
// wrong each is and passes that back through the network (backpropagation), then nudges every weight. The pixels are
// stratified: one at random in each cell of a 336 x 192 grid over the frame, so a step covers it evenly; and each
// workgroup takes a block of 16 x 16 cells, so its samples lie near each other and share what they read and write
// (scattered at random, the step waited on memory: 1.4 ms of it at 4K).
//
// The grids' gradients are summed with integer atomics (WGSL has none for floats): each level in fixed point at its
// own scale, so its sums fit in 32 bits. Integer sums don't depend on their order, so a run is the same every time
// from the same seed. The small network's gradient is summed a workgroup at a time in shared memory, a row each.

const LEVELS = 7u;
const HID = 32u;
const NF = 14u;                 // the network's inputs: two numbers from each level
const NMLP = 579u;              // W1 (32 x 14), b1 (32), W2 (3 x 32), b2 (3)
const ROW = 580u;               // a workgroup's row of the small network's gradient, and its loss
const GRID = 1572768u;          // the grids' numbers: 2 x 48 x (4^7 - 1)
const WG = 64u;
const PER = 4u;                 // the samples each thread takes in turn in a step
const STRATA = vec2u(336u, 192u); // the grid a step's samples are spread over, one a cell (64,512 a step)
const BLOCKS = 21u;             // workgroups across it (16 cells each way a workgroup)
const OW1 = 0u;                 // where each of the small network's weights sits after the grids'
const OB1 = 448u;
const OW2 = 480u;
const OB2 = 576u;

struct Learn {
  step: vec4f,    // x: the step's number (from 1), y: the learning rate, z: the batch (pixels a step), w: the seed
  adam: vec4f,    // beta1^step, beta2^step, how noisy the grids start, the slot's step in the log
  size: vec4f,    // the frame learned (width, height), the picture drawn (width, height)
  show: vec4f,    // x: under the insets, 0 the network's picture, 1 black; y: how many insets; z, w: pad
  // the insets over the network's picture, for its panels: where (frame units: x0, y0, x1, y1), and what (x: 1 the
  // frame it learns, 2 where it's still wrong, 3 a grid's numbers as colour, 4 the picture dimmed, 5 a level of the
  // frame's mipmap, 6 the frame's bytes in hex, 7 a grid's numbers as they are, 8 the small network's weights; y: the
  // grid, the level, or how far the bytes have scrolled (rows); z: how much: its opacity, or how dim)
  insets: array<vec4f, 12>,
  kinds: array<vec4f, 12>,
};
@group(0) @binding(0) var<uniform> U: Learn;
@group(0) @binding(1) var frameTex: texture_2d<f32>;
@group(0) @binding(2) var<storage, read_write> P: array<f32>;            // the weights: the grids', then the network's
@group(0) @binding(3) var<storage, read_write> M: array<f32>;            // Adam's moments
@group(0) @binding(4) var<storage, read_write> V: array<f32>;
@group(0) @binding(5) var<storage, read_write> G: array<atomic<i32>>;    // the grids' gradients, fixed point
@group(0) @binding(6) var<storage, read_write> part: array<f32>;         // the network's gradient, a row a workgroup
@group(0) @binding(7) var<storage, read_write> lossLog: array<f32>;      // each step's loss (mean squared error)
@group(0) @binding(8) var drawn: texture_storage_2d<rgba16float, write>;   // the network's picture

fn pcg(v: u32) -> u32 {
  let s = v * 747796405u + 2891336453u;
  let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}
fn unit(h: u32) -> f32 { return f32(h >> 8u) / 16777216.0; }

// level l: (16 << l) x (9 << l) cells, from cell 48 (4^l - 1) on
fn levelW(l: u32) -> u32 { return 16u << l; }
fn levelH(l: u32) -> u32 { return 9u << l; }
fn levelAt(l: u32) -> u32 { return 48u * ((1u << (2u * l)) - 1u); }
fn levelOf(cell: u32) -> u32 {
  var l = 0u;
  for (var k = 1u; k < LEVELS; k++) { if (cell >= levelAt(k)) { l = k; } }
  return l;
}
// each level's fixed point: fine enough for one pixel's share, coarse enough for the 450 a coarse cell gets a step
fn fixedScale(l: u32) -> f32 { return exp2(20.0 + f32(l)); }

// where a point (0..1 across the frame) falls in level l: its four cells and their bilinear weights
struct Taps { c: vec4u, w: vec4f };
fn taps(u: vec2f, l: u32) -> Taps {
  let n = vec2u(levelW(l), levelH(l));
  let g = u * vec2f(n - 1u);
  let c0 = min(vec2u(floor(g)), n - 2u);
  let f = g - vec2f(c0);
  let at = levelAt(l) + c0.y * n.x + c0.x;
  return Taps(vec4u(at, at + 1u, at + n.x, at + n.x + 1u),
              vec4f((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y));
}
fn gridAt(cell: u32) -> vec2f { return vec2f(P[2u * cell], P[2u * cell + 1u]); }

// --- a fresh network: the grids noise (as noisy as asked), the small network as torch starts one ------------------
@compute @workgroup_size(256) fn init(@builtin(global_invocation_id) id: vec3u) {
  let p = id.x;
  if (p >= GRID + NMLP) { return; }
  let r = unit(pcg(p ^ pcg(u32(U.step.w)))) * 2.0 - 1.0;
  if (p < GRID) {
    P[p] = r * U.adam.z;
    atomicStore(&G[p], 0);
  } else {
    let k = p - GRID;
    P[p] = r / sqrt(select(f32(HID), f32(NF), k < OW2));     // U(-1/sqrt(fan in), 1/sqrt(fan in))
  }
  M[p] = 0.0;
  V[p] = 0.0;
}

// --- the network forward: a point's colour -----------------------------------------------------------------------
var<workgroup> net: array<f32, NMLP>;

fn loadNet(li: u32) {
  for (var k = li; k < NMLP; k += WG) { net[k] = P[GRID + k]; }
  workgroupBarrier();
}

fn features(u: vec2f) -> array<f32, NF> {
  var f: array<f32, NF>;
  for (var l = 0u; l < LEVELS; l++) {
    let t = taps(u, l);
    let v = gridAt(t.c.x) * t.w.x + gridAt(t.c.y) * t.w.y + gridAt(t.c.z) * t.w.z + gridAt(t.c.w) * t.w.w;
    f[2u * l] = v.x;
    f[2u * l + 1u] = v.y;
  }
  return f;
}

fn hidden(f: array<f32, NF>) -> array<f32, HID> {
  var z: array<f32, HID>;
  for (var j = 0u; j < HID; j++) {
    var s = net[OB1 + j];
    for (var i = 0u; i < NF; i++) { s += net[OW1 + j * NF + i] * f[i]; }
    z[j] = s;
  }
  return z;
}

fn colour(z: array<f32, HID>) -> vec3f {
  var o = vec3f(net[OB2], net[OB2 + 1u], net[OB2 + 2u]) + 0.5;
  for (var j = 0u; j < HID; j++) {
    let h = max(z[j], 0.0);
    o += vec3f(net[OW2 + j], net[OW2 + HID + j], net[OW2 + 2u * HID + j]) * h;
  }
  return o;
}

// --- a step: a batch forward and back -----------------------------------------------------------------------------
var<workgroup> share: array<f32, 2944>;     // 64 samples x (32 + 14): what each sample gives the weights' sums
var<workgroup> lossShare: array<f32, WG>;

@compute @workgroup_size(64) fn train(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3u) {
  loadNet(li);
  let size = vec2u(U.size.xy);
  let seed = pcg(u32(U.step.w) ^ pcg(u32(U.step.x)));
  var a1: array<f32, 7>;            // this thread's share of W1's gradient (weights li, li + 64, ...)
  var a2: array<f32, 2>;            // of W2's
  var ab1 = 0.0;
  var ab2 = 0.0;
  var lossSum = 0.0;
  for (var r = 0u; r < PER; r++) {
    // the sample: a pixel at random in this thread's cell of the strata
    let n = r * WG + li;
    let cell = vec2u((wg.x % BLOCKS) * 16u + (n & 15u), (wg.x / BLOCKS) * 16u + (n >> 4u));
    let h1 = pcg((cell.y * STRATA.x + cell.x) ^ seed);
    let jit = vec2f(unit(h1), unit(pcg(h1)));
    let px = min(vec2u((vec2f(cell) + jit) * vec2f(size) / vec2f(STRATA)), size - 1u);
    let want = textureLoad(frameTex, vec2i(px), 0).rgb;
    let u = (vec2f(px) + 0.5) / vec2f(size);
    // forward
    let f = features(u);
    let z = hidden(f);
    let o = colour(z);
    let err = o - want;
    lossSum += dot(err, err);
    let dO = err * (2.0 / 3.0);
    // back through the small network
    var dz: array<f32, HID>;
    for (var j = 0u; j < HID; j++) {
      let dh = net[OW2 + j] * dO.x + net[OW2 + HID + j] * dO.y + net[OW2 + 2u * HID + j] * dO.z;
      dz[j] = select(0.0, dh, z[j] > 0.0);
    }
    // and into the grids: each level's two numbers, shared out to its four cells
    for (var l = 0u; l < LEVELS; l++) {
      var d = vec2f(0.0);
      for (var j = 0u; j < HID; j++) {
        d += vec2f(net[OW1 + j * NF + 2u * l], net[OW1 + j * NF + 2u * l + 1u]) * dz[j];
      }
      let t = taps(u, l);
      let s = fixedScale(l);
      for (var q = 0u; q < 4u; q++) {
        let g = d * t.w[q] * s;
        if (any(g != vec2f(0.0))) {
          atomicAdd(&G[2u * t.c[q]], i32(round(clamp(g.x, -2e9, 2e9))));
          atomicAdd(&G[2u * t.c[q] + 1u], i32(round(clamp(g.y, -2e9, 2e9))));
        }
      }
    }
    // the small network's weights: summed over the workgroup's samples, W1 and b1 from dz and the inputs ...
    workgroupBarrier();
    for (var j = 0u; j < HID; j++) { share[li * 46u + j] = dz[j]; }
    for (var i = 0u; i < NF; i++) { share[li * 46u + HID + i] = f[i]; }
    workgroupBarrier();
    for (var q = 0u; q < 7u; q++) {
      let k = li + q * WG;
      let j = k / NF;
      let i = k - j * NF;
      var s = 0.0;
      for (var n = 0u; n < WG; n++) { s += share[n * 46u + j] * share[n * 46u + HID + i]; }
      a1[q] += s;
    }
    if (li < HID) { var s = 0.0; for (var n = 0u; n < WG; n++) { s += share[n * 46u + li]; } ab1 += s; }
    workgroupBarrier();
    // ... and W2 and b2 from the hidden layer and the output's error
    for (var j = 0u; j < HID; j++) { share[li * 46u + j] = max(z[j], 0.0); }
    share[li * 46u + HID] = dO.x;
    share[li * 46u + HID + 1u] = dO.y;
    share[li * 46u + HID + 2u] = dO.z;
    workgroupBarrier();
    for (var q = 0u; q < 2u; q++) {
      let k = li + q * WG;
      if (k < 96u) {
        let c = k / HID;
        let j = k - c * HID;
        var s = 0.0;
        for (var n = 0u; n < WG; n++) { s += share[n * 46u + HID + c] * share[n * 46u + j]; }
        a2[q] += s;
      }
    }
    if (li < 3u) { var s = 0.0; for (var n = 0u; n < WG; n++) { s += share[n * 46u + HID + li]; } ab2 += s; }
  }
  // this workgroup's row
  let row = wg.x * ROW;
  for (var q = 0u; q < 7u; q++) { part[row + OW1 + li + q * WG] = a1[q]; }
  if (li < HID) { part[row + OB1 + li] = ab1; }
  for (var q = 0u; q < 2u; q++) { let k = li + q * WG; if (k < 96u) { part[row + OW2 + k] = a2[q]; } }
  if (li < 3u) { part[row + OB2 + li] = ab2; }
  lossShare[li] = lossSum;
  workgroupBarrier();
  if (li == 0u) {
    var s = 0.0;
    for (var n = 0u; n < WG; n++) { s += lossShare[n]; }
    part[row + NMLP] = s;
  }
}

// --- Adam: every weight nudged by its gradient's running mean over its running size -----------------------------
@compute @workgroup_size(256) fn adam(@builtin(global_invocation_id) id: vec3u) {
  let p = id.x;
  if (p > GRID + NMLP) { return; }
  let rows = u32(U.step.z) / (WG * PER);
  if (p == GRID + NMLP) {
    // the step's loss, for the panel
    var s = 0.0;
    for (var r = 0u; r < rows; r++) { s += part[r * ROW + NMLP]; }
    lossLog[u32(U.adam.w)] = s / (3.0 * U.step.z);
    return;
  }
  var g = 0.0;
  if (p < GRID) {
    g = f32(atomicExchange(&G[p], 0)) / fixedScale(levelOf(p / 2u));
  } else {
    let k = p - GRID;
    for (var r = 0u; r < rows; r++) { g += part[r * ROW + k]; }
  }
  let m = 0.9 * M[p] + 0.1 * g;
  let v = 0.99 * V[p] + 0.01 * g * g;
  M[p] = m;
  V[p] = v;
  let mh = m / (1.0 - U.adam.x);
  let vh = v / (1.0 - U.adam.y);
  P[p] -= U.step.y * mh / (sqrt(vh) + 1e-15);
}

// --- the picture as the network has it now, and its panels' insets ---------------------------------------------------
fn picture(u: vec2f) -> vec3f { return clamp(colour(hidden(features(u))), vec3f(0.0), vec3f(1.0)); }
fn seen(u: vec2f) -> vec3f {
  let n = vec2u(U.size.xy);
  return textureLoad(frameTex, vec2i(min(vec2u(u * vec2f(n)), n - 1u)), 0).rgb;
}
// an error as heat: black, red, orange, yellow, white
fn heat(e: f32) -> vec3f {
  let x = clamp(e, 0.0, 1.0);
  return clamp(vec3f(3.0 * x, 3.0 * x - 1.0, 3.0 * x - 2.0), vec3f(0.0), vec3f(1.0));
}
// what a grid has learned: each cell's two numbers less the noise they started as (init's, made again from the seed),
// nearest, as colour
fn startedAs(p: u32) -> f32 { return (unit(pcg(p ^ pcg(u32(U.step.w)))) * 2.0 - 1.0) * U.adam.z; }
fn gridColour(l: u32, u: vec2f) -> vec3f {
  let n = vec2u(levelW(l), levelH(l));
  let c = min(vec2u(u * vec2f(n)), n - 1u);
  let cell = levelAt(l) + c.y * n.x + c.x;
  let g = tanh(2.0 * (gridAt(cell) - vec2f(startedAs(2u * cell), startedAs(2u * cell + 1u))));
  return vec3f(0.5 + 0.45 * g.x, 0.5 + 0.22 * (g.x + g.y), 0.5 + 0.45 * g.y);
}

// "m-mipmaps": a level of the frame's mipmap (Williams, 1983), each of its pixels the mean of the 2^l x 2^l of the
// frame's under it (looked at no more than 16 x 16 times: the small levels are a few pixels)
fn seenLevel(u: vec2f, l: u32) -> vec3f {
  let n = vec2u(U.size.xy);
  let cell = 1u << l;
  let ln = max(n / cell, vec2u(1u));
  let q = min(vec2u(u * vec2f(ln)), ln - 1u) * cell;
  let stride = max(1u, cell / 16u);
  var c = vec3f(0.0);
  var k = 0.0;
  for (var y = 0u; y < cell; y += stride) {
    for (var x = 0u; x < cell; x += stride) {
      c += textureLoad(frameTex, vec2i(min(q + vec2u(x, y), n - 1u)), 0).rgb;
      k += 1.0;
    }
  }
  return c / k;
}

// "gigabytes": the frame as bytes in hex, a byte to each pair of digits (its red, green and blue in turn, a pixel to
// each three), in a font of 3 x 5 dots; each pixel's digits in its own colour, so from afar the picture shows through its
// numbers. The rows scroll up, as memory read out does.
const HEX = array<u32, 16>(0x7B6Fu, 0x2C97u, 0x73E7u, 0x73CFu, 0x5BC9u, 0x79CFu, 0x79EFu, 0x7249u, 0x7BEFu, 0x7BCFu, 0x7BEDu,
                           0x6BAEu, 0x7927u, 0x6B6Eu, 0x79E7u, 0x79E4u);
const CELL = vec2f(8.0, 12.0);                       // a digit's cell, frame units
fn hexAt(p: vec2f, r: vec4f, scroll: f32) -> vec3f {
  let cols = floor((r.z - r.x) / CELL.x);
  let q = p - r.xy;
  let cc = floor(q.x / CELL.x);
  let row = floor(q.y / CELL.y) + floor(scroll);
  if (cc >= cols) { return vec3f(0.0); }
  let bi = floor(cc / 3.0);
  let digit = cc - bi * 3.0;                        // 0 the high half, 1 the low, 2 a space
  if (digit > 1.5) { return vec3f(0.0); }
  // the pixel these bytes are: across the frame with the row's bytes, down it with the rows (wrapping as they scroll)
  let perRow = floor(cols / 3.0);
  let pix = floor(bi / 3.0);
  let chan = bi - pix * 3.0;
  let rows = floor((r.w - r.y) / CELL.y);
  let n = vec2f(U.size.xy);
  let fp = vec2f((pix + 0.5) / floor(perRow / 3.0), fract((row + 0.5) / rows));
  let px = textureLoad(frameTex, vec2i(min(fp * n, n - 1.0)), 0).rgb;
  let v = u32(clamp(round(px[u32(chan)] * 255.0), 0.0, 255.0));
  let nib = select(v & 15u, v >> 4u, digit < 0.5);
  // the dot of the digit's 3 x 5 this point is in (a dot's width of space after each digit, a row's above and below)
  let d = floor((q - vec2f(cc, floor(q.y / CELL.y)) * CELL) / 2.0);
  if (d.x > 2.0 || d.y > 4.0) { return vec3f(0.0); }
  let bit = (HEX[nib] >> u32(14.0 - (d.y * 3.0 + d.x))) & 1u;
  return select(vec3f(0.0), max(px, vec3f(0.06)) * 1.15, bit == 1u);
}

// "weight": a grid's numbers as they are (at the start, the noise it begins as), nearest; and the small network's 579,
// a row for each of its 32 hidden units (its 14 inputs' weights, its bias, then its weights to the 3 colours), the colour
// out of zero each way
fn gridRaw(l: u32, u: vec2f) -> vec3f {
  let n = vec2u(levelW(l), levelH(l));
  let c = min(vec2u(u * vec2f(n)), n - 1u);
  let g = tanh(1.5 * gridAt(levelAt(l) + c.y * n.x + c.x));
  return vec3f(0.5 + 0.45 * g.x, 0.5 + 0.22 * (g.x + g.y), 0.5 + 0.45 * g.y);
}
fn smallNet(u: vec2f) -> vec3f {
  let j = min(u32(u.y * f32(HID)), HID - 1u);
  let i = min(u32(u.x * 18.0), 17u);
  var w = 0.0;
  if (i < NF) { w = net[OW1 + j * NF + i]; }
  else if (i == NF) { w = net[OB1 + j]; }
  else { w = net[OW2 + (i - NF - 1u) * HID + j]; }
  let g = tanh(3.0 * w);
  return select(vec3f(0.06), vec3f(0.06) + vec3f(1.0, 0.55, 0.15) * g, g > 0.0) - select(vec3f(0.0), vec3f(0.15, 0.45, 1.0) * g, g < 0.0);
}

@compute @workgroup_size(8, 8) fn show(@builtin(global_invocation_id) id: vec3u, @builtin(local_invocation_index) li: u32) {
  loadNet(li);
  let size = vec2u(U.size.zw);
  if (any(id.xy >= size)) { return; }
  let u = (vec2f(id.xy) + 0.5) / vec2f(size);
  let at = u * vec2f(1920.0, 1080.0);
  var c = vec3f(0.0);
  if (U.show.x < 0.5) { c = picture(u); }
  for (var i = 0u; i < u32(U.show.y); i++) {
    let r = U.insets[i];
    if (any(at < r.xy) || any(at >= r.zw)) { continue; }
    let k = U.kinds[i];
    let v = (at - r.xy) / (r.zw - r.xy);
    let kind = u32(k.x);
    if (kind == 1u) { c = mix(c, seen(v), k.z); }
    else if (kind == 2u) { c = mix(c, heat(4.0 * length(picture(v) - seen(v))), k.z); }
    else if (kind == 3u) { c = mix(c, gridColour(u32(k.y), v), k.z); }
    else if (kind == 4u) { c *= 1.0 - k.z; }
    else if (kind == 5u) { c = mix(c, seenLevel(v, u32(k.y)), k.z); }
    else if (kind == 6u) { c = mix(c, hexAt(at, r, k.y), k.z); }
    else if (kind == 7u) { c = mix(c, gridRaw(u32(k.y), v), k.z); }
    else if (kind == 8u) { c = mix(c, smallNet(v), k.z); }
  }
  textureStore(drawn, vec2i(id.xy), vec4f(c, 1.0));
}

// --- verse 3's "flops": the GPU's own speed, measured -------------------------------------------------------------
// Nothing but multiply-adds, eight independent chains of four a thread (so they overlap in the GPU's pipes), as many
// times as U.step.x says; timed by the renderer. The result is written where nothing reads it, so the compiler can't
// leave the work out.
@compute @workgroup_size(256) fn bench(@builtin(global_invocation_id) id: vec3u) {
  let m = vec4f(0.99991, 0.99993, 0.99995, 0.99997);
  let c = vec4f(1e-4);
  var a0 = vec4f(f32(id.x) * 1e-9);
  var a1 = a0 + 0.1; var a2 = a0 + 0.2; var a3 = a0 + 0.3; var a4 = a0 + 0.4; var a5 = a0 + 0.5; var a6 = a0 + 0.6;
  var a7 = a0 + 0.7;
  for (var i = 0u; i < u32(U.step.x); i++) {
    a0 = fma(a0, m, c); a1 = fma(a1, m, c); a2 = fma(a2, m, c); a3 = fma(a3, m, c);
    a4 = fma(a4, m, c); a5 = fma(a5, m, c); a6 = fma(a6, m, c); a7 = fma(a7, m, c);
  }
  let s = a0 + a1 + a2 + a3 + a4 + a5 + a6 + a7;
  if (s.x == 12345.678) { part[id.x & 1023u] = s.y + s.z + s.w; }
}
