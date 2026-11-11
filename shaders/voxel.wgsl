// Voxel Space, the way NovaLogic's Comanche (1992) drew its hills: for each column of the screen, walk out over a
// height map from the camera; where the ground's height, seen from there, reaches up past a pixel, the pixel is the
// ground's colour. The columns are spread as a flat lens spreads them, with square pixels, and the horizon's row set
// as a shift lens would set it, so the real city (real.wgsl) can be drawn from the very same camera. The height map here is the frame's own picture, read in blocks: each block's brightness becomes its
// height, so the picture rises into towers. Walked per pixel, front to back. Where the walk meets a block's face (it
// steps into a taller block) the colour is darker than on its top; each top is outlined, and the floor between the
// towers has a line along each block's edge. Distance fades it. The lyric's strip is copied as it is.

struct Vox {
  cam: vec4f,     // x, y on the map (raster pixels), height, heading (radians; 0 looks up the picture)
  view: vec4f,    // horizon row, scale (rows per unit of slope, straight ahead), rise (0..1 of the heights), far
  map: vec4f,     // block size, map width, map height, height per brightness level
  misc: vec4f,    // limitY (the strip below is copied), field of view (radians)
};
@group(0) @binding(1) var src: texture_2d<u32>;
@group(0) @binding(2) var dst: texture_storage_2d<r32uint, write>;
@group(0) @binding(3) var<uniform> V: Vox;

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (f32(id.x) >= F.rasterW || f32(id.y) >= F.rasterH) { return; }
  let ip = vec2i(id.xy);
  if (f32(id.y) >= V.misc.x) { textureStore(dst, ip, textureLoad(src, ip, 0)); return; }
  let y = f32(id.y) + 0.5;
  let sx = ((f32(id.x) + 0.5) / F.rasterW * 2.0 - 1.0) * tan(V.misc.y * 0.5);
  let fwd = vec2f(sin(V.cam.w), -cos(V.cam.w));
  let lens = sqrt(1.0 + sx * sx);                                // a column's ray, against straight ahead
  let dir = (fwd + vec2f(-fwd.y, fwd.x) * sx) / lens;
  let cell = V.map.x;
  let size = vec2f(V.map.y, V.map.z);
  var z = 2.0;
  var prev = vec2i(-1, -1);
  var prevH = 0.0;
  var out = 0u;
  for (var i = 0; i < 220; i++) {
    let m = V.cam.xy + dir * z;
    let tile = floor(m / size);                                // the map repeats, every other copy mirrored
    var w = m - tile * size;
    if (fract(tile.x * 0.5) > 0.25) { w.x = size.x - w.x; }
    if (fract(tile.y * 0.5) > 0.25) { w.y = size.y - w.y; }
    let c = min(vec2i(floor(w / cell)), vec2i(size / cell) - 1);
    let idx = textureLoad(src, vec2i((vec2f(c) + 0.5) * cell), 0).r;
    let h = f32(idx & 7u) * V.map.w * V.view.z;
    let top = V.view.x + (V.cam.z - h) * V.view.y * lens / z;
    if (y >= top) {
      var level = i32(idx & 7u);
      let f = abs(fract(w / cell) - 0.5);
      let edge = max(f.x, f.y) > 0.5 - max(0.6, z * V.misc.y / F.rasterW) / cell;
      if (level == 0) {
        level = select(0, 2, edge);                                   // the floor's grid
      } else if ((c.x != prev.x || c.y != prev.y) && h > prevH + 0.01) {
        level = max(level - 3, 1);                                    // a face
      } else if (edge) {
        level = max(level - 2, 1);                                    // a top's outline: each block its own
      }
      let fog = clamp((z - V.view.w * 0.3) / (V.view.w * 0.7), 0.0, 1.0);
      level = i32(round(f32(level) * (1.0 - fog)));
      out = select(0u, u32(level) | (idx & 8u), level > 0);
      break;
    }
    prev = c;
    prevH = h;
    z += 0.5 + z * 0.012;
    if (z > V.view.w) { break; }
  }
  textureStore(dst, ip, vec4u(out, 0u, 0u, 0u));
}
