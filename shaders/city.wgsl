// The city's plan, made once a frame for the ray tracer (real.wgsl) to read: each block's building height and its
// phosphor bit, for two copies of the map each way (every other copy mirrored, so they join without a seam; voxel.wgsl
// reads the raster the same way), after which the plan repeats. Where the picture was dark the block isn't left
// empty, as a city wouldn't be: low buildings of a few storeys, and now and then a square.
//
// And beside it, verse 3's die (world.wgsl's dieBlockAt): each block's height now, and which block of the die it is
// (1 + its row x 128 + its column; 0: none), for real.wgsl to raise where the Model's change has reached (R.die).

@group(0) @binding(2) var raster: texture_2d<u32>;
@group(0) @binding(3) var plan: texture_storage_2d<rgba32float, write>;

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = vec2i(i32(R.map.y / R.map.x + 0.5), i32(R.map.z / R.map.x + 0.5));
  let c = vec2i(id.xy);
  if (c.x >= 2 * n.x || c.y >= 2 * n.y) { return; }
  var w = c % n;
  if (c.x >= n.x) { w.x = n.x - 1 - w.x; }
  if (c.y >= n.y) { w.y = n.y - 1 - w.y; }
  let idx = textureLoad(raster, vec2i((vec2f(w) + 0.5) * R.map.x), 0).r;
  var h = f32(idx & 7u) * R.map.w;
  if (h == 0.0) {
    let k = hash(vec2f(c) * 0.0613 + vec2f(0.37, 0.71));
    h = select(1.3 + floor(k * 3.4) * 0.9, 0.0, k > 0.86);
  }
  var die = vec2f(0.0);
  if (R.die.x > 0.0) {
    let d = dieBlockAt(c);
    if (d.inside) { die = vec2f(d.h, f32(1 + c.y * 128 + c.x)); }
  }
  textureStore(plan, c, vec4f(h * R.misc.x, f32((idx >> 3u) & 1u), die.x * R.misc.x, die.y));
}
