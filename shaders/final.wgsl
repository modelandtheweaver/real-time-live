// To the screen. As it was: the light as it is, clipped. Today's light: the bloom added, a filmic curve (bright
// colours run to white, as they do on film and in the eye), a soft vignette and a grain fine enough to hide banding.

@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(2) var bloomTex: texture_2d<f32>;
@group(0) @binding(3) var samp: sampler;
@group(0) @binding(4) var learned: texture_2d<f32>;     // verse 3's network's picture (learn.wgsl), in sRGB values
@group(0) @binding(5) var traced: texture_2d<f32>;      // the real world as the ray tracer drew it (for the grab)

@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return fullscreen(i); }

fn aces(x: vec3f) -> vec3f {
  return clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), vec3f(0.0), vec3f(1.0));
}

fn srgb(c: vec3f) -> vec3f {
  return select(1.055 * pow(c, vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c <= vec3f(0.0031308));
}

// The sun's lens flare: the light a camera's lens scatters from a bright source in its view. Ghosts of its aperture
// strung along the line from the sun through the middle of the frame (each lens surface's reflection), a halo round the
// sun, and an anamorphic streak across it, as a widescreen lens draws one. As strong as the sun is bright in the
// picture there: none when a building or the cloud hides it.
fn flare(p: vec2f) -> vec3f {
  let k = F.panelDim.w;
  if (k <= 0.0) { return vec3f(0.0); }
  let s = F.panelDim.yz;
  // how bright the sun is in the picture (a few looks round its place, in the frame's own pixels)
  let px = s * (F.res.y / 1080.0);
  var lum = 0.0;
  for (var i = 0; i < 5; i++) {
    let o = vec2f(f32(i % 3) - 1.0, f32(i / 3) - 0.5) * 6.0;
    let q = vec2i(clamp(px + o, vec2f(0.0), F.res - 1.0));
    let c = textureLoad(scene, q, 0).rgb;
    lum += dot(c, vec3f(0.2126, 0.7152, 0.0722)) / 5.0;
  }
  if (any(px < vec2f(0.0)) || any(px > F.res)) { lum = 0.0; }
  let vis = smoothstep(3.0, 30.0, lum) * k;
  if (vis <= 0.0) { return vec3f(0.0); }
  let c = vec2f(960.0, 540.0);
  let axis = c - s;
  var e = vec3f(0.0);
  // the ghosts: position along the axis (0 the sun, 1 the middle, 2 its mirror), radius, tint
  let at = array<f32, 6>(0.45, 0.8, 1.25, 1.55, 1.9, 2.3);
  let rad = array<f32, 6>(26.0, 70.0, 16.0, 110.0, 44.0, 150.0);
  let tint = array<vec3f, 6>(vec3f(0.5, 0.8, 1.0), vec3f(0.4, 1.0, 0.5), vec3f(1.0, 0.7, 0.3), vec3f(0.6, 0.4, 1.0),
                             vec3f(1.0, 0.5, 0.6), vec3f(0.4, 0.8, 0.9));
  for (var i = 0; i < 6; i++) {
    let g = s + axis * at[i];
    let d = length(p - g) / rad[i];
    let disc = 1.0 - smoothstep(0.85, 1.0, d);
    let rim = exp(-pow((d - 0.95) / 0.06, 2.0));
    e += tint[i] * (disc * 0.035 + rim * 0.05);
  }
  let r = length(p - s);
  e += vec3f(0.6, 0.75, 1.0) * 0.06 * exp(-pow((r - 300.0) / 18.0, 2.0));                 // the halo
  let dy = abs(p.y - s.y);
  e += vec3f(0.55, 0.7, 1.0) * 0.5 * exp(-dy / 2.5) * exp(-abs(p.x - s.x) / 520.0);       // the streak
  e += vec3f(1.0, 0.95, 0.85) * 0.25 * exp(-r / 120.0);                                     // its glare
  return e * vis;
}

// The light to the screen's colours (linear, before the vignette and the sRGB curve).
fn toned(c: vec3f, bloomC: vec3f, fl: vec3f, uv: vec2f) -> vec3f {
  // phosphor: the curve on the brightest channel, the colour kept, so green stays green as it glows; only the hottest
  // light runs a little to white, as a phosphor's core does
  let col = mix(c, bloomC, F.bloom) * F.exposure + fl;
  let m = max(max(col.r, col.g), max(col.b, 1e-5));
  let mt = aces(vec3f(m)).r;
  var phos = col * (mt / m);
  phos = mix(phos, vec3f(mt), 0.35 * smoothstep(0.85, 1.0, mt) * smoothstep(1.5, 6.0, m));
  // the real picture: film's curve, each channel its own, so the brightest light runs to white as on film, graded as a
  // photograph is (the city pass's grade): its contrast round the middle greys, and a little more colour
  var film = aces(col);
  film = 0.18 * pow(max(film, vec3f(1e-5)) / 0.18, vec3f(1.12));
  let l = dot(film, vec3f(0.2126, 0.7152, 0.0722));
  film = clamp(mix(vec3f(l), film, 1.12), vec3f(0.0), vec3f(1.0));
  return mix(phos, film, F.film);
}

fn linear(c: vec3f) -> vec3f {
  return select(pow((c + 0.055) / 1.055, vec3f(2.4)), c / 12.92, c <= vec3f(0.04045));
}

// the frame at a pixel, toned, with the network's picture over it
fn shown(px: vec2f, fl: vec3f) -> vec3f {
  return over(textureLoad(scene, vec2i(clamp(px, vec2f(0.0), F.res - 1.0)), 0).rgb, px, fl);
}
// (the frame's light at a pixel, toned, with the network's picture over it)
fn over(light: vec3f, px: vec2f, fl: vec3f) -> vec3f {
  let uv = px / F.res;
  // (sampled at a set level: the switched-off picture asks from inside its own loops)
  var col = toned(light, textureSampleLevel(bloomTex, samp, uv, 0.0).rgb, fl, uv);
  // the network's picture, under the beam's light (the scene's picture hidden as much as asked)
  if (F.learn.x > 0.0) {
    col = col * (1.0 - F.learn.y) + linear(textureSampleLevel(learned, samp, uv, 0.0).rgb) * F.learn.x;
  }
  return col;
}

// Switched off, as an old television was: the picture squeezed top to bottom into a line, then the line into a dot. All
// its light goes into what's left, so the line and the dot glow; each pixel of them the mean of the picture it gathers.
fn squeezed(fc: vec2f) -> vec3f {
  let s = max(F.squeeze.xy, vec2f(1e-4));
  let c = F.squeeze.zw * (F.res.y / 1080.0);
  let src = c + (fc - c) / s;
  let half = 0.5 / s;                                // the picture under this pixel, each way
  if (any(src + half < vec2f(0.0)) || any(src - half > F.res)) { return vec3f(0.0); }
  let n = vec2i(clamp(ceil(2.0 * half / 6.0), vec2f(1.0), vec2f(10.0)));
  var col = vec3f(0.0);
  for (var j = 0; j < n.y; j++) {
    for (var i = 0; i < n.x; i++) {
      let q = src - half + (vec2f(f32(i), f32(j)) + 0.5) / vec2f(n) * 2.0 * half;
      if (all(q >= vec2f(0.0)) && all(q < F.res)) { col += shown(q, vec3f(0.0)); }
    }
  }
  return col / f32(n.x * n.y) * F.extra.x;
}

// The ending: the picture in a window of the demo's own editor, shrunk into it, each of the window's pixels the mean of
// the frame's pixels under it (as many looks each way as the shrinking needs, up to four).
fn windowed(p: vec2f) -> vec3f {
  let s = (F.win.zw - F.win.xy) / UNITS;
  let src = (p - F.win.xy) / s;                        // where in the frame, in its units
  let k = F.res.y / 1080.0;
  let n = vec2i(clamp(ceil(1.0 / s), vec2f(1.0), vec2f(4.0)));
  let fl = flare(src);
  var col = vec3f(0.0);
  for (var j = 0; j < n.y; j++) {
    for (var i = 0; i < n.x; i++) {
      let o = ((vec2f(f32(i), f32(j)) + 0.5) / vec2f(n) - 0.5) / s;
      if (any(F.view != vec4f(0.0))) { col += viewed(src + o / k, fl); }
      else { col += shown(clamp(src * k + o, vec2f(0.0), F.res - 1.0), fl); }
    }
  }
  return col / f32(n.x * n.y);
}
// The window's picture as verse 1 and hook 1 have it (F.view): lowered in the window, so what the raster draws above
// the lyric's old strip sits in its middle; bent as a wide lens bends it, straight lines bowing out from the middle and
// the corners dark where it reaches past the frame; and a second image of it to the side, as a rangefinder shows until
// it's focused. q: where in the frame (units).
fn viewed(q0: vec2f, fl: vec3f) -> vec3f {
  let k = F.res.y / 1080.0;
  var q = q0 - vec2f(0.0, F.view.x);
  let d = (q - vec2f(960.0, 540.0)) / 960.0;
  q = vec2f(960.0, 540.0) + d * (1.0 + F.view.y * dot(d, d)) * 960.0;
  let inside = all(q >= vec2f(0.0)) && all(q < UNITS);
  var c = select(vec3f(0.0), shown(clamp(q * k, vec2f(0.0), F.res - 1.0), fl), inside);
  if (F.view.w > 0.0) {
    let g = q + vec2f(F.view.z, 0.0);
    let ghost = select(vec3f(0.0), shown(clamp(g * k, vec2f(0.0), F.res - 1.0), fl), all(g >= vec2f(0.0)) && all(g < UNITS));
    c = mix(c, max(c, ghost), F.view.w);
  }
  return c;
}

// The build's "ex-or, mask it, flip the bit" (build.js): what verse 1's blitter did to the raster's pixels, done to the
// frame's own, as the bytes the screen is sent (a byte a colour). Inside a circle bursting out from the Model, each byte
// XORed with the pattern x XOR y (in cells xorFx.w units across, sliding with the beat); outside the triangle, nothing
// (black); then every bit flipped, top down to a row, and on "bit" the whole frame: the night a negative.
fn side(p: vec2f, a: vec2f, b: vec2f) -> f32 { return (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y); }
fn inTriangle(p: vec2f, a: vec2f, b: vec2f, c: vec2f) -> bool {
  let d1 = side(p, a, b);
  let d2 = side(p, b, c);
  let d3 = side(p, c, a);
  return !((d1 < 0.0 || d2 < 0.0 || d3 < 0.0) && (d1 > 0.0 || d2 > 0.0 || d3 > 0.0));
}
fn bits(col: vec3f, p: vec2f) -> vec3f {
  if (F.xorFx.x <= 0.0) { return col; }
  var c = vec3u(clamp(col, vec3f(0.0), vec3f(1.0)) * 255.0 + 0.5);
  if (F.flipFx.y > 0.5 || p.y < F.flipFx.x) {
    // (flipped: every bit, a negative)
    c = c ^ vec3u(255u);
  } else if (length(p - F.xorFx.yz) < F.xorFx.x) {
    // the picture's brightness, a byte, its top three bits flipped by the pattern's three (x XOR y, a cell at a time),
    // so its own detail stays in the low bits under the pattern's blocks; shown on verse 1's green phosphor
    let q = vec2u(max(p + F.flipFx.zw, vec2f(0.0)) / F.xorFx.w);
    let y = u32(dot(vec3f(c), vec3f(0.2126, 0.7152, 0.0722)) + 0.5) ^ (((q.x ^ q.y) & 7u) << 5u);
    c = vec3u(vec3f(f32(y)) * vec3f(0.3, 1.0, 0.42) + 0.5);
  }
  if (F.maskB.z > 0.5 && !inTriangle(p, F.maskA.xy, F.maskA.zw, F.maskB.xy)) { c = vec3u(0u); }
  return vec3f(c) / 255.0;
}

// The lens focused on something small and near (the build's raindrop, F.dof): it sharp, and the rest out of focus, a
// disc of looks round each pixel (a golden-angle spiral) averaged as light before the tone, so a bright light spreads
// into a bokeh's disc; those landing on the drop left out, so it doesn't bleed into what's round it.
fn focused(fc: vec2f, fl: vec3f) -> vec3f {
  let p = units(fc);
  // (how much of the pixel is the drop: as its own pass covers it, compose's alpha; or inside its circle)
  let laid = F.drop.w > 0.0;
  var cov = select(0.0, 1.0, length(p - F.dof.xy) < F.dof.z);
  if (laid) { cov = textureLoad(scene, vec2i(clamp(fc, vec2f(0.0), F.res - 1.0)), 0).a; }
  var sharp = vec3f(0.0);
  if (cov > 0.0) {
    if (F.vcr.x * F.tapeSoft > 0.0) { sharp = over(taped(fc), fc, fl); } else { sharp = shown(fc, fl); }
    if (cov >= 1.0) { return sharp; }
  }
  let k = F.res.y / 1080.0;
  var sum = vec3f(0.0);
  var n = 0.0;
  for (var i = 0; i < 24; i++) {
    let a = f32(i) * 2.39996;
    let q = p + vec2f(cos(a), sin(a)) * sqrt((f32(i) + 0.5) / 24.0) * F.dof.w;
    let c = textureLoad(scene, vec2i(clamp(q * k, vec2f(0.0), F.res - 1.0)), 0);
    if (select(length(q - F.dof.xy) < F.dof.z, c.a > 0.5, laid)) { continue; }
    sum += c.rgb;
    n += 1.0;
  }
  let uv = fc / F.res;
  return mix(toned(sum / max(n, 1.0), textureSampleLevel(bloomTex, samp, uv, 0.0).rgb, fl, uv), sharp, cov);
}

// The tape's picture, soft (while F.vcr.x; F.tapeSoft how soft, 1 as a VHS tape's): a VHS tape carried a picture's
// brightness in about 3 MHz and its colour in less, a little late, so detail spreads along each line, its colour further,
// trailing to the right; and a little from one line to the next. Looks along the line every two pixels, each between two
// so the filter takes both, half a pixel down so it takes the next row's too; mixed as light squeezed (x / (1 + x)), so a
// neon tube softens without its glare spreading. The frame's light, for over() to tone.
fn taped(px: vec2f) -> vec3f {
  let k = F.res.y / 1080.0;
  let w = F.vcr.x * F.tapeSoft;
  let sl = max(w, 0.5 / k);                            // the brightness's spread (frame units)
  let sc = max(1.6 * w, 0.5 / k);                      // the colour's,
  let late = 0.75 * w;                                 // and how late it is
  // (from one and a quarter of the colour's spreads before it to as far after, in pixels: at 4K five looks, nine with
  // two spreads each way cost 1 ms)
  let i0 = i32(floor(((-late - 1.25 * sc) * k - 0.5) / 2.0));
  let i1 = i32(ceil(((1.25 * sc - late) * k - 0.5) / 2.0));
  var lum = 0.0;
  var wl = 0.0;
  var chroma = vec3f(0.0);
  var wc = 0.0;
  for (var i = i0; i <= i1; i++) {
    let o = 2.0 * f32(i) + 0.5;                        // (the two pixels' middle, from this one's)
    let c = textureSampleLevel(scene, samp, clamp(px + vec2f(o, 0.5), vec2f(0.0), F.res - 1.0) / F.res, 0.0).rgb;
    let sq = c / (1.0 + max(c.r, max(c.g, c.b)));
    let y = dot(sq, vec3f(0.299, 0.587, 0.114));
    let d = o / k;
    let a = exp(-d * d / (2.0 * sl * sl));
    let b = exp(-(d + late) * (d + late) / (2.0 * sc * sc));
    lum += y * a;
    wl += a;
    chroma += (sq - y) * b;
    wc += b;
  }
  let sq = max(vec3f(lum / wl) + chroma / wc, vec3f(0.0));
  return sq / max(1.0 - max(sq.r, max(sq.g, sq.b)), 1e-3);
}

// The build's pause (F.vcr), as a VCR showed a paused tape: its heads reading the same stretch again and again, a little
// off the track. Its noise from an integer hash (the float one shows a lattice in a tape's snow): 32 bits for whole
// numbers x, y and the field, F.vcr.z; tape(), 0..1. (Each costs: at 4K sixteen of them a pixel were 0.7 ms, so a hash
// gives several numbers where it can, and what only a band or the switching's strip needs is worked out only there.)
fn tapeBits(x: f32, y: f32, k: f32) -> u32 {
  var h = (u32(i32(x) + 4096) * 0x8da6b343u) ^ (u32(i32(y) + 4096) * 0xd8163841u) ^ (u32(F.vcr.z + k) * 0xcb1ab31fu);
  h = (h ^ (h >> 16u)) * 0x7feb352du;
  h = (h ^ (h >> 15u)) * 0x846ca68bu;
  return h ^ (h >> 16u);
}
fn tape(x: f32, y: f32, k: f32) -> f32 { return f32(tapeBits(x, y, k) >> 8u) / 16777215.0; }
// three numbers 0..1 from one hash (its three low bytes)
fn bytes3(h: u32) -> vec3f { return vec3f(f32(h & 255u), f32((h >> 8u) & 255u), f32((h >> 16u) & 255u)) / 255.0; }
// (the band at this pixel's row, worked out once, where the picture is taken from, and kept for its look)
var<private> vcrHere: f32;
// The band of static where the heads cross from one track to the next, near the top (F.vcr.w its middle row), wide,
// its lines ragged, jumping a few lines and flickering field by field as the heads strobe over the same stretch; 0
// outside it, 1 in its core. In a picture search (F.vcr2.x, the cold open's rewind) two to four, F.vcr2.y apart, each
// crossing the frame and coming round again.
fn vcrBand(p: vec2f) -> f32 {
  let n = i32(max(F.vcr2.x, 1.0));
  let tall = select(F.vcr2.w, 1.0, F.vcr2.w <= 0.0);
  var most = 0.0;
  for (var b = 0; b < n; b++) {
    // (this field's: its middle's jump, its height, how bright it flickers)
    let f = bytes3(tapeBits(f32(b), 1.0, 0.0));
    var mid = F.vcr.w + f32(b) * F.vcr2.y + 9.0 * (f.x - 0.5);
    if (n > 1) { mid = mid - 1260.0 * floor((mid + 90.0) / 1260.0); }
    let half = (46.0 + 16.0 * f.y) * tall;
    // (beyond its edge's reach: none of it; a ragged line only pulls the edge in)
    let far = abs(p.y - mid) - half;
    if (far >= 8.0) { continue; }
    let d = far + 14.0 * tall * tape(-1.0 - f32(b), floor(p.y / 2.0), 0.0);
    most = max(most, (1.0 - smoothstep(-8.0, 8.0, d)) * (0.55 + 0.45 * f.z));
  }
  return most;
}
// The picture rolled down F.vcr2.z, as a set rolls before its tracking's found: the frame and the black of the blanking
// between frames (60 units) coming round; where a row comes from, or -1 in the blanking.
fn vcrRow(y: f32) -> f32 {
  if (F.vcr2.z == 0.0) { return y; }
  let r = y - F.vcr2.z;
  let w = r - 1140.0 * floor(r / 1140.0);
  return select(w, -1.0, w >= 1080.0);
}
// Where in the picture a pixel is taken from: the picture jumped up or down a line or two (F.vcr.y), and rolled; the
// band's lines torn sideways, the band as a whole slipping; the last lines, where the heads switch, dragged sideways, the
// lower the further.
fn vcrPixel(fc: vec2f) -> vec2f {
  let k = F.res.y / 1080.0;
  let p = units(fc);
  let s = F.vcr.x;
  var q = vec2f(fc.x, max(vcrRow(p.y), 0.0) * k) - vec2f(0.0, F.vcr.y * k * s);
  if (p.y > 1036.0) {
    q.x -= smoothstep(1036.0, 1080.0, p.y) * (16.0 + 34.0 * tape(-2.0, floor(p.y / 2.0), 0.0)) * k * s;
  }
  let band = vcrBand(p);
  vcrHere = band;
  if (band > 0.0) {
    q.x += band * ((tape(-3.0, floor(p.y), 0.0) - 0.5) * 70.0 + 40.0 * (tape(0.0, 4.0, 0.0) - 0.5)) * k * s;
  }
  return clamp(q, vec2f(0.0), F.res - 1.0);
}
// and what the tape does to it (as shown, 0..1): its colour soft and washed, a little brighter or darker each field; the
// tape's grain over all of it, drawn out along the lines, and its colour's; the band's static, the picture washed out
// under white streaks along its lines; the switching's noise along the bottom; snow
fn vcrLook(col: vec3f, fc: vec2f) -> vec3f {
  let p = units(fc);
  let s = F.vcr.x;
  let l = dot(col, vec3f(0.299, 0.587, 0.114));
  var c = mix(col, vec3f(l), 0.25 * s) * (1.0 - 0.07 * s + 0.035 * s * (tape(0.0, 5.0, 0.0) - 0.5)) + 0.03 * s;
  let g = bytes3(tapeBits(floor(p.x / 2.5), floor(p.y), 0.0)) - 0.5;
  c += (g.x * 0.11 + vec3f(g.y * 0.05, 0.0, g.z * 0.06)) * s;
  let band = vcrHere;
  if (band > 0.0) {
    let reach = 3.0 + 14.0 * tape(-4.0, floor(p.y), 0.0);
    let n = tape(floor(p.x / reach), floor(p.y), 101.0);
    let streak = smoothstep(1.0 - 0.6 * band, 1.0 - 0.6 * band + 0.08, n);
    c = mix(c, vec3f(0.1 + 0.25 * n), band * 0.6 * s);
    c = mix(c, vec3f(0.92), streak * band * s);
  }
  if (p.y > 1036.0) {
    c = mix(c, vec3f(tape(floor(p.x / 3.0), floor(p.y / 3.0), 211.0)), smoothstep(1036.0, 1080.0, p.y) * 0.55 * s);
  }
  let snow = step(0.9985, tape(fc.x, fc.y, 307.0));
  c += snow * 0.6 * s;
  // (the blanking between frames, black, as the picture rolls)
  return select(c, c * (1.0 - s), vcrRow(p.y) < 0.0);
}

// A shock wave crossing the picture (F.shock: hook 1's sonic boom, the Model going on "time!"): a ring spreading from where
// it broke, the picture bent across its front as a lens would bend it (pulled in behind, pushed out ahead), and the
// front a little brighter and paler, a rim of vapour (shockHere)
var<private> shockHere: f32;
var<private> shockS: f32;                              // (where the pixel is from its front, in its widths: - behind)
fn shockPixel(fc: vec2f) -> vec2f {
  // (a flat ring, F.shockFlat under 1: worked out as a round one with the frame stretched up, and its bending squashed back)
  let d = (units(fc) - F.shock.xy) / vec2f(1.0, F.shockFlat);
  let r = length(d);
  let s = (r - F.shock.z) / (24.0 + 0.06 * F.shock.z);
  let e = exp(-s * s);
  shockHere = F.shock.w * e;
  shockS = s;
  return clamp(fc - d * vec2f(1.0, F.shockFlat) / max(r, 1.0) * F.shock.w * 30.0 * s * e * (F.res.y / 1080.0), vec2f(0.0), F.res - 1.0);
}

@fragment fn fs(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  var uv = fc.xy / F.res;
  var col: vec3f;
  if (F.editor.w > 0.5) {
    // (round the window, the editor's own colour, flat)
    let p = units(fc.xy);
    if (any(p < F.win.xy) || any(p >= F.win.zw)) {
      return vec4f(srgb(F.editor.rgb) + (hash(fc.xy + F.seed) - 0.5) * F.grain * 0.5, 1.0);
    }
    col = windowed(p);
    uv = (p - F.win.xy) / (F.win.zw - F.win.xy);
  }
  else if (F.squeeze.x < 1.0 || F.squeeze.y < 1.0) { col = squeezed(fc.xy); }
  else {
    // (a branch, not a select: a select works out both, and every frame paid for the tape)
    var px = fc.xy;
    if (F.vcr.x > 0.0) { px = vcrPixel(fc.xy); }
    if (F.shock.w > 0.0) { px = shockPixel(px); }
    if (F.dof.w > 0.0) { col = focused(px, flare(units(px))); }
    else if (F.vcr.x * F.tapeSoft > 0.0) { col = over(taped(px), px, flare(units(px))); }
    else { col = shown(px, flare(units(px))); }
    col = col * (1.0 + 0.5 * shockHere) + vec3f(0.9, 0.95, 1.0) * 0.1 * shockHere;
  }
  let v = uv - 0.5;
  col *= 1.0 - 0.35 * dot(v, v);
  col = bits(srgb(col), units(fc.xy));
  // (the shock wave's light, as the screen's colours: its band dark, the light taken out behind its front, the front's
  // edge bright; its band a negative, or the picture behind it, read less well)
  if (F.shock.w > 0.0 && F.shock2.w > 0.0) {
    col = col * (1.0 - F.shock2.w * smoothstep(0.4, -0.6, shockS) * smoothstep(-6.0, -2.0, shockS))
      + vec3f(0.85, 0.92, 1.0) * F.shock2.w * exp(-(shockS - 0.3) * (shockS - 0.3) / 0.08);
  }
  if (F.vcr.x > 0.0) { col = vcrLook(col, fc.xy); }
  col += (hash(fc.xy + F.seed) - 0.5) * F.grain;
  return vec4f(col, 1.0);
}

// The frame for verse 3's network to learn: the real world as the ray tracer drew it, in the frame's colours (its tone,
// not the beam's light over it, nor the vignette and the grain), at the network's own size (F.learn.zw): each of its
// pixels the mean of the frame's pixels under it (up to four by four).
@fragment fn grab(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let uv = fc.xy / F.learn.zw;
  let r = realRes() / F.learn.zw;                   // (the picture as traced: smaller, when it's traced smaller)
  let n = vec2i(clamp(round(r), vec2f(1.0), vec2f(4.0)));
  let at = vec2i(floor(floor(fc.xy) * r));
  var c = vec3f(0.0);
  for (var y = 0; y < n.y; y++) {
    for (var x = 0; x < n.x; x++) {
      c += textureLoad(traced, min(at + vec2i(x, y), vec2i(realRes()) - 1), 0).rgb;
    }
  }
  c /= f32(n.x * n.y);
  let col = toned(c, c, vec3f(0.0), uv);
  return vec4f(srgb(clamp(col, vec3f(0.0), vec3f(1.0))), 1.0);
}

// A frame kept in the album: the finished frame (without the lettering laid over it) drawn into its layer (F.thumb, in
// pixels), each pixel the mean of the frame's under it (four by four looks).
@fragment fn thumb(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let uv = (fc.xy - F.thumb.xy) / F.thumb.zw;
  let span = F.res / F.thumb.zw;
  var col = vec3f(0.0);
  for (var j = 0; j < 4; j++) {
    for (var i = 0; i < 4; i++) {
      col += shown(uv * F.res + (vec2f(f32(i), f32(j)) - 1.5) / 4.0 * span, vec3f(0.0));
    }
  }
  col /= 16.0;
  let v = uv - 0.5;
  col *= 1.0 - 0.35 * dot(v, v);
  return vec4f(srgb(clamp(col, vec3f(0.0), vec3f(1.0))), 1.0);
}
