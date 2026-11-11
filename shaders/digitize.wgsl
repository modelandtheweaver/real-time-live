// The real picture back on the old tube: each of the raster's pixels the light of its patch of the real frame, as
// one of the phosphor's eight levels, ordered-dithered (a 4 x 4 Bayer matrix), the way a photograph was first shown
// on a screen with a few shades. The levels are spaced in light by about half each, so they're dithered in log light.

@group(0) @binding(2) var realTex: texture_2d<f32>;
@group(0) @binding(3) var outRaster: texture_storage_2d<r32uint, write>;

@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (f32(id.x) >= F.rasterW || f32(id.y) >= F.rasterH) { return; }
  if (f32(id.y) >= R.tube.x) { textureStore(outRaster, vec2i(id.xy), vec4u(0u)); return; }
  let per = realRes() / vec2f(F.rasterW, F.rasterH);
  var sum = vec3f(0.0);
  for (var j = 0; j < 4; j++) {
    for (var i = 0; i < 4; i++) {
      sum += textureLoad(realTex, vec2i((vec2f(id.xy) + (vec2f(f32(i), f32(j)) + 0.5) / 4.0) * per), 0).rgb;
    }
  }
  let lum = dot(sum / 16.0, vec3f(0.2126, 0.7152, 0.0722));
  let x0 = lum * F.exposure;
  let v = clamp(x0 * (2.51 * x0 + 0.03) / (x0 * (2.43 * x0 + 0.59) + 0.14), 0.0, 1.0);   // film's curve, as the eye would see it
  var bayer = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  let b = (bayer[(id.y % 4u) * 4u + id.x % 4u] + 0.5) / 16.0;
  let x = 7.0 + log2(max(v, 1e-4)) / log2(1.9);
  let level = u32(clamp(floor(x + b), 0.0, 7.0));
  textureStore(outRaster, vec2i(id.xy), vec4u(level, 0u, 0u, 0u));
}
