// The bridge's recap (gfx.js's album): a few of the film's frames, kept large as it plays, each in a layer of its own
// with its mipmaps, and drawn back as prints in depth, seen in perspective round a vanishing point (draw.picture).

@group(0) @binding(1) var level: texture_2d<f32>;           // (down: the level above the one being made)
@group(0) @binding(2) var samp: sampler;
@group(0) @binding(3) var album: texture_2d_array<f32>;      // (picture: the kept frames)

@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return fullscreen(i); }

// A mipmap level from the one above it: each pixel the mean of the four under it (bilinear, at their shared corner).
@fragment fn down(@builtin(position) fc: vec4f) -> @location(0) vec4f {
  let size = vec2f(max(textureDimensions(level) / 2u, vec2u(1u)));
  return textureSampleLevel(level, samp, fc.xy / size, 0.0);
}

struct Pic {
  @builtin(position) pos: vec4f,
  @location(0) local: vec2f,                     // where in the print, 0..1 each way (a little beyond, at its edges)
  @location(1) @interpolate(flat) layer: u32,
  @location(2) color: vec4f,                     // its tint, and how strong
  @location(3) px: vec2f,                        // the print's own size, its width and height (for its border's)
  // its kind (0 the recap's; 1 and up an instant print, instant(), its picture bent by as much over 1 as a wide lens
  // bends it), and an instant print's development: the first picture up through the murk (the layer before its own),
  // the real one's share, the real one's pixels (album pixels)
  @location(4) @interpolate(flat) print: vec4f,
};

// A print's corners in depth (frame units, x and y as on the screen at depth 0, z away from it) seen from `focal` in
// front of the screen, everything converging on the vanishing point `vp`: a point's place on the screen, and its w.
fn seen(p: vec3f, vp: vec2f, focal: f32) -> vec3f {
  let w = (focal + p.z) / focal;
  return vec3f(vp + (p.xy - vp) / w, w);
}

// Each print a grid of 8 x 8 cells between its four corners (top left, top right, bottom left, bottom right), each
// point of it seen in perspective (w kept, so the picture across each cell is in perspective too); its edges a few
// pixels out, faded in the fragment, so a tilted print's edges are smooth.
@vertex fn pictureVs(@builtin(vertex_index) i: u32, @location(0) c0: vec4f, @location(1) c1: vec4f, @location(2) c2: vec4f,
                     @location(3) c3: vec4f, @location(4) info: vec4f, @location(5) tint: vec4f) -> Pic {
  let cell = i / 6u;
  let corner = array<vec2f, 6>(vec2f(0.0, 0.0), vec2f(1.0, 0.0), vec2f(0.0, 1.0), vec2f(1.0, 0.0), vec2f(1.0, 1.0), vec2f(0.0, 1.0))[i % 6u];
  let k = (vec2f(f32(cell % 8u), f32(cell / 8u)) + corner) / 8.0;
  let s = F.res.y / 1080.0;
  let vp = info.zw;
  let focal = tint.w;
  // (its size on the screen in pixels, along its top and its left side, for the edges; and as a print, for its border)
  let a = seen(c0.xyz, vp, focal);
  let size = vec2f(length(seen(c1.xyz, vp, focal).xy - a.xy), length(seen(c2.xyz, vp, focal).xy - a.xy)) * s;
  let edge = 3.0 / max(size, vec2f(1.0));
  let l = mix(-edge, 1.0 + edge, k);
  let q = seen(mix(mix(c0.xyz, c1.xyz, l.x), mix(c2.xyz, c3.xyz, l.x), l.y), vp, focal);
  let p = q.xy * s;
  var o: Pic;
  o.pos = vec4f(vec2f(p.x / F.res.x * 2.0 - 1.0, 1.0 - p.y / F.res.y * 2.0) * q.z, 0.0, q.z);
  o.local = l;
  o.layer = u32(info.x);
  o.color = vec4f(tint.rgb, info.y);
  o.px = vec2f(length(c1.xyz - c0.xyz), length(c2.xyz - c0.xyz));
  o.print = vec4f(c0.w, c1.w, c2.w, c3.w);
  return o;
}

// An instant print (hook 1's snapshot, a polaroid): the picture on a white card, its border narrow at the top
// and sides and deep below (as wide as the card is, by the card's own shape), developing as instant film does, out of a
// dark, cool murk: first the picture the snapshot took (the tube's, the layer before its own), then the real one coming
// through it in blocks of in.print.w album pixels, which halve as it comes (each block its pixels' mean: the mipmap level
// its size). (Shown values.)
fn instant(in: Pic) -> vec3f {
  let side = 0.045;
  let top = 0.05 * in.px.x / max(in.px.y, 1.0);                  // (as shares of the card's height)
  let tall = (1.0 - 2.0 * side) * 9.0 / 16.0 * in.px.x / max(in.px.y, 1.0);
  let uv = vec2f((in.local.x - side) / (1.0 - 2.0 * side), (in.local.y - top) / tall);
  // (the picture bent as the viewfinder bent it, final.wgsl's viewed: from its middle, in the frame's units; dark where it
  // reaches past the picture)
  let d = (uv - 0.5) * vec2f(2.0, 1.125);
  let bent = 0.5 + d * (1.0 + (in.print.x - 1.0) * dot(d, d)) / vec2f(2.0, 1.125);
  let lit = select(0.0, 1.0, all(bent >= vec2f(0.0)) && all(bent <= vec2f(1.0)));
  let size = vec2f(textureDimensions(album).xy);
  // (the screen's own level, worked out where every pixel of the group takes part: the derivatives want it)
  let px = fwidth(bent * size);
  let screen = log2(max(max(px.x, px.y), 1.0));
  // (the card: off-white, the faintest sheen down it)
  let card = vec3f(0.9, 0.89, 0.85) * (0.97 + 0.04 * in.local.y);
  // (the picture's edge, sharp, a pixel's softness)
  let e = min(min(uv.x, 1.0 - uv.x) / max(fwidth(uv.x), 1e-6), min(uv.y, 1.0 - uv.y) / max(fwidth(uv.y), 1e-6));
  let inPic = clamp(e + 0.5, 0.0, 1.0);
  let at = clamp(bent, vec2f(0.0), vec2f(1.0));
  let first = textureSampleLevel(album, samp, at, max(in.layer, 1u) - 1u, screen).rgb;
  let b = max(in.print.w, 1.0);
  let q = select(at, (floor(at * size / b) + 0.5) * b / size, b > 1.5);
  let real = textureSampleLevel(album, samp, q, in.layer, max(log2(b), screen)).rgb;
  let murk = vec3f(0.13, 0.15, 0.17);
  let pic = mix(mix(murk, first, in.print.y), real, in.print.z) * mix(1.0, lit, in.print.y);
  return mix(card, pic, inPic);
}

// Laid over what's under it, a print's pale border round the frame, as the gallery's cards have.
@fragment fn picture(in: Pic) -> @location(0) vec4f {
  let c = textureSample(album, samp, clamp(in.local, vec2f(0.0), vec2f(1.0)), in.layer).rgb;
  let shown = select(c, instant(in), in.print.x > 0.5);
  // (the border's width a share of the print's height each way, so it's even all round)
  let w = 0.016 * vec2f(in.px.y / max(in.px.x, 1.0), 1.0);
  let inside = min(min(in.local.x, 1.0 - in.local.x) / w.x, min(in.local.y, 1.0 - in.local.y) / w.y);
  let border = 1.0 - smoothstep(0.85, 1.0, inside);
  // (the edge's softness: a pixel's width, from how fast `local` changes across the screen)
  let d = min(min(in.local.x, 1.0 - in.local.x) / max(fwidth(in.local.x), 1e-6), min(in.local.y, 1.0 - in.local.y) / max(fwidth(in.local.y), 1e-6));
  let a = clamp(d + 0.5, 0.0, 1.0) * in.color.a;
  let col = select(mix(c, vec3f(0.85, 0.88, 0.82), border), shown, in.print.x > 0.5) * in.color.rgb;
  return vec4f(col * a, a);
}
