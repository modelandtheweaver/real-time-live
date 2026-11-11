// Bloom, the way the eye and a lens spread bright light: the picture halved six times (each a 13-tap average), then
// built back up, each level a soft tent over the one below, added in. No threshold: all light spreads a little.

@group(0) @binding(1) var src: texture_2d<f32>;
@group(0) @binding(2) var samp: sampler;

@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return fullscreen(i); }

@fragment fn down(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let size = vec2f(textureDimensions(src));
  let uv = fc.xy * 2.0 / size;                 // this level is half the source's size
  let o = 1.0 / size;
  let a = textureSample(src, samp, uv + o * vec2f(-2.0, -2.0)).rgb;
  let b = textureSample(src, samp, uv + o * vec2f(0.0, -2.0)).rgb;
  let c = textureSample(src, samp, uv + o * vec2f(2.0, -2.0)).rgb;
  let d = textureSample(src, samp, uv + o * vec2f(-2.0, 0.0)).rgb;
  let e = textureSample(src, samp, uv).rgb;
  let f = textureSample(src, samp, uv + o * vec2f(2.0, 0.0)).rgb;
  let g = textureSample(src, samp, uv + o * vec2f(-2.0, 2.0)).rgb;
  let h = textureSample(src, samp, uv + o * vec2f(0.0, 2.0)).rgb;
  let i = textureSample(src, samp, uv + o * vec2f(2.0, 2.0)).rgb;
  let j = textureSample(src, samp, uv + o * vec2f(-1.0, -1.0)).rgb;
  let k = textureSample(src, samp, uv + o * vec2f(1.0, -1.0)).rgb;
  let l = textureSample(src, samp, uv + o * vec2f(-1.0, 1.0)).rgb;
  let m = textureSample(src, samp, uv + o * vec2f(1.0, 1.0)).rgb;
  let col = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  return vec4f(col, 1.0);
}

@fragment fn up(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let size = vec2f(textureDimensions(src));
  let uv = fc.xy * 0.5 / size;                 // this level is twice the source's size
  let o = 1.0 / size;
  var col = textureSample(src, samp, uv).rgb * 4.0;
  col += (textureSample(src, samp, uv + vec2f(-o.x, 0.0)).rgb + textureSample(src, samp, uv + vec2f(o.x, 0.0)).rgb +
          textureSample(src, samp, uv + vec2f(0.0, -o.y)).rgb + textureSample(src, samp, uv + vec2f(0.0, o.y)).rgb) * 2.0;
  col += textureSample(src, samp, uv + vec2f(-o.x, -o.y)).rgb + textureSample(src, samp, uv + vec2f(o.x, -o.y)).rgb +
         textureSample(src, samp, uv + vec2f(-o.x, o.y)).rgb + textureSample(src, samp, uv + vec2f(o.x, o.y)).rgb;
  return vec4f(col / 16.0, 1.0);
}
