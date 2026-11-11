// Lettering on the finished frame, after the tone curve, so it stays crisp and its colour is exactly what's asked:
// each glyph a quad over its atlas cell (type.js), the crisp glyph over its soft dark shadow.

@group(0) @binding(1) var atlas: texture_2d<f32>;
@group(0) @binding(2) var samp: sampler;

struct Out {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec4f,
  @location(2) local: vec2f,     // where in the quad, 0..1 each way
};

@vertex fn vs(@builtin(vertex_index) i: u32, @location(0) rect: vec4f, @location(1) uv: vec4f,
              @location(2) color: vec4f) -> Out {
  let k = vec2f(f32(i & 1u), f32(i >> 1u));
  let px = mix(rect.xy, rect.zw, k) * (F.res.y / 1080.0);
  var o: Out;
  o.pos = vec4f(px.x / F.res.x * 2.0 - 1.0, 1.0 - px.y / F.res.y * 2.0, 0.0, 1.0);
  o.uv = mix(uv.xy, uv.zw, k);
  o.color = color;
  o.local = k;
  return o;
}

@fragment fn fs(in: Out) -> @location(0) vec4f {
  let a = textureSample(atlas, samp, in.uv);
  let crisp = a.r;
  let shadow = a.g * 0.55;
  let alpha = (crisp + (1.0 - crisp) * shadow) * in.color.a;
  // (while the build's pause is on, the VCR's lettering grainy as the tape's picture is: a grain drawn out along the
  // lines, changing each field)
  var c = in.color.rgb;
  if (F.vcr.x > 0.0) {
    let p = in.pos.xy * (1080.0 / F.res.y);
    let g = hash(vec2f(floor(p.x / 2.5), floor(p.y)) + F.vcr.z * 3.1);
    c *= 1.0 - F.vcr.x * 0.45 * g;
  }
  return vec4f(c * crisp * in.color.a, alpha);
}

// The bridge's pictures (gfx.js's gallery: frames of the film, kept as it played), each a quad over its cell, laid on
// the finished frame as a screen lays light: never darker than what's under it, so the Model shines through.
// Each with a thin pale border, as a print has, so a dark frame still reads as a picture.
@fragment fn card(in: Out) -> @location(0) vec4f {
  let e = min(min(in.local.x, 1.0 - in.local.x) * 16.0, min(in.local.y, 1.0 - in.local.y) * 9.0);
  let border = 1.0 - smoothstep(0.22, 0.3, e);
  let c = mix(textureSample(atlas, samp, in.uv).rgb, vec3f(0.85, 0.88, 0.82), border) * in.color.rgb * in.color.a;
  return vec4f(c, in.color.a);
}
