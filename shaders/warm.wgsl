// Work for nothing, to keep the GPU's clock up (gfx.js's keepWarm). In the frames with no city in them (the opening, verse
// 1, the bridge: 1 to 5 ms of work at 4K) the GPU slows its clock, and when the city came in (its first frame, the ending's
// first) the first few frames ran at a fraction of its speed, 50 to 75 ms each: a stutter. So in those frames it's given
// this, a loop of arithmetic sized to keep it about half busy; nothing it works out is used.
struct Warm { iters: u32, a: u32, b: u32, c: u32 };
@group(0) @binding(1) var<uniform> W: Warm;
@group(0) @binding(2) var<storage, read_write> sink: array<f32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) {
  var x = f32(id.x) * 1e-3;
  for (var i = 0u; i < W.iters; i++) { x = fract(x * 1.0001 + 0.37); }
  if (x > 2.0) { sink[id.x & 63u] = x; }                      // (never so: but the loop has to be done to know)
}
