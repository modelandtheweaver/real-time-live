// The picture as light: the real picture (the city ray traced), the phosphor's glow and the raster's pixels.
// A, as it was: a pixel is a flat square of its palette colour.
// B, today's light: each pixel a lit cell with a soft edge, the gaps between cells dark.
// C, phosphor: the raster as a monochrome CRT shows it, each row a sweep of the beam. Along a row neighbouring pixels
//    blend a little (the tube's bandwidth); across rows each is a Gaussian line that fattens as it brightens, so dim
//    rows show dark gaps between them and bright ones nearly close them.

@group(0) @binding(1) var phosphorPrev: texture_2d<f32>;   // the phosphor as the last frame left it
@group(0) @binding(2) var raster: texture_2d<u32>;
@group(0) @binding(3) var realTex: texture_2d<f32>;
@group(0) @binding(4) var beamNow: texture_2d<f32>;         // this frame's beam
@group(0) @binding(5) var code: texture_2d<f32>;            // the text mode's screen of code (gfx.js's fillCode)
@group(0) @binding(6) var dropTex: texture_2d<f32>;         // the water drop traced on its own (real.wgsl's DROP)
@group(0) @binding(7) var dropSamp: sampler;

@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return fullscreen(i); }

fn pixel(x: f32, y: f32) -> vec3f {
  let c = vec2i(clamp(vec2f(x, y), vec2f(0.0), vec2f(F.rasterW - 1.0, F.rasterH - 1.0)));
  return F.palette[textureLoad(raster, c, 0).r].rgb;
}

fn crt(q: vec2f) -> vec3f {
  let row = floor(q.y);
  let x0 = floor(q.x - 0.5);
  let f = smoothstep(0.15, 0.85, q.x - 0.5 - x0);
  var col = vec3f(0.0);
  for (var dy = -1; dy <= 1; dy++) {
    let r = row + f32(dy);
    if (r < 0.0 || r >= F.rasterH) { continue; }
    let line = mix(pixel(x0, r), pixel(x0 + 1.0, r), f);
    let level = clamp(dot(line, vec3f(0.3, 0.6, 0.1)) / 1.6, 0.0, 1.0);
    let sigma = mix(0.2, 0.42, sqrt(level));
    let d = q.y - (r + 0.5);
    col += line * exp(-0.5 * d * d / (sigma * sigma)) * 1.15;
  }
  return col;
}

// The raster in text mode (F.text, verse 1 in the editor): the picture made of the code that draws it. Each cell, a
// raster pixel wide and two tall, holds a character of the live code (the code screen, a pixel to a pixel), lit by the
// cell's light, its strokes bright and a little of the light between them, so the picture still reads; where the
// picture's dark, the code faintly there all the same (the palette's first level, three times over), a screen of code
// the picture lights up. The code scrolling up behind the picture as a terminal prints (F.text.y, frame units), round
// the code screen's whole lines.
fn textCell(q: vec2f, fc: vec2f) -> vec3f {
  let x = floor(q.x);
  let y = floor(q.y * 0.5) * 2.0;
  let light = max((pixel(x, y) + pixel(x, y + 1.0)) * 0.5, F.palette[1].rgb * 3.0);
  let k = F.res.y / 1080.0;
  let tall = floor(F.res.y / (12.0 * k)) * 12.0 * k;
  let sy = fc.y + F.text.y * k;
  let ink = textureLoad(code, vec2i(i32(fc.x), i32(sy - tall * floor(sy / tall))), 0).r;
  return light * (0.15 + 2.6 * ink);
}

// the light behind a panel: dimmed, with a soft edge (the raster's; and the real picture's, when the scene asks for a
// panel over it), so the beam's lines and lettering read
fn panelShade(p: vec2f) -> f32 {
  if (F.panelDim.x <= 0.0) { return 1.0; }
  let d = max(F.panel.xy - p, p - F.panel.zw);
  return 1.0 - F.panelDim.x * (1.0 - smoothstep(-28.0, 0.0, max(d.x, d.y)));
}

// the real picture at a pixel of the frame: as traced, or (traced smaller: the ending's window, or the whole city at a
// share of the frame's size) scaled up, Catmull-Rom's cubic through the sixteen nearest pixels, kept within the four
// nearest's range (so a bright edge, the sun, a neon tube, doesn't ring)
fn realAt(fc: vec2f) -> vec3f {
  let col = realTraced(fc);
  if (F.drop.w > 0.0) { return dropOver(col, fc); }
  return col;
}
// The water drop traced on its own (F.drop, real.wgsl's DROP) laid over the city traced round it: its texture at 4K's
// density, so on a smaller canvas each pixel takes the mean of the rays under it (each of its rays the drop's colour, or
// clear where it missed the drop: the mean the drop's light and how much of the pixel it covers). How much, for the lens
// blur (final.wgsl's focused) to keep the drop sharp by, in the scene's alpha.
var<private> dropCover: f32;
fn dropOver(col: vec3f, fc: vec2f) -> vec3f {
  let q = (units(fc) - F.drop.xy) * F.drop.z;
  if (any(q < vec2f(0.0)) || any(q >= F.drop2.xy)) { return col; }
  let d = textureSampleLevel(dropTex, dropSamp, clamp(q, vec2f(0.5), F.drop2.xy - 0.5) / vec2f(textureDimensions(dropTex)), 0.0);
  dropCover = d.a;
  return col * (1.0 - d.a) + d.rgb;
}
fn realTraced(fc: vec2f) -> vec3f {
  let s = realScale();
  if (s >= 1.0) { return textureLoad(realTex, vec2i(fc), 0).rgb; }
  let f = fc * s - 0.5;
  let i0 = vec2i(floor(f));
  let t = f - floor(f);
  let hi = vec2i(realRes()) - 1;
  // the cubic's weights for the four columns (and rows) round the point
  let wx = catmull(t.x);
  let wy = catmull(t.y);
  var col = vec3f(0.0);
  var lo = vec3f(1e9);
  var up = vec3f(-1e9);
  for (var j = 0; j < 4; j++) {
    var row = vec3f(0.0);
    for (var i = 0; i < 4; i++) {
      let c = textureLoad(realTex, clamp(i0 + vec2i(i - 1, j - 1), vec2i(0), hi), 0).rgb;
      row += c * wx[i];
      if (i >= 1 && i <= 2 && j >= 1 && j <= 2) { lo = min(lo, c); up = max(up, c); }
    }
    col += row * wy[j];
  }
  return clamp(col, lo, up);
}
fn catmull(t: f32) -> vec4f {
  let t2 = t * t;
  let t3 = t2 * t;
  return vec4f(-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1.0, -1.5 * t3 + 2.0 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2);
}

// The phosphor, here too (once its own two passes, 0.4 ms at 4K): what's glowing fades (decay), then this
// frame's beam is laid over it, the brighter of the two kept, so a moving spot leaves a trail that fades behind it, and a
// still one glows steady at its own brightness, whatever the frame rate. Written for the next frame as well (gfx.js
// swaps the two textures).
struct Composed { @location(0) scene: vec4f, @location(1) phosphor: vec4f };
@fragment fn fs(@builtin(position) fc: vec4f) -> Composed {
  let p = units(fc.xy);
  let glow = max(textureLoad(phosphorPrev, vec2i(fc.xy), 0) * F.decay, textureLoad(beamNow, vec2i(fc.xy), 0));
  var col = glow.rgb * F.beamGain;
  // where the beam is strong (the Model's own point, not the faint rain) it's a thing in front of the picture, and hides
  // what's behind it as well as lighting it: green over a bright day sky stays green
  let cover = smoothstep(0.8, 5.0, max(col.r, max(col.g, col.b))) * 0.92;
  if (F.realGain > 0.0) { col += realAt(fc.xy) * F.realGain * panelShade(p) * (1.0 - cover); }
  if (F.rasterGain > 0.0) {
    let q = p / (1080.0 / F.rasterH);
    var ras = crt(q);
    if (F.text.x > 0.0) { ras = mix(ras, textCell(q, fc.xy), F.text.x); }
    col += ras * F.rasterGain * panelShade(p);
  }
  return Composed(vec4f(col, select(1.0, dropCover, F.drop.w > 0.0)), glow);
}
