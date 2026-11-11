// Shared by every stage (gfx.js puts it in front of each). The frame is 16:9 and scenes work in units of a 1080p
// frame: x 0..1920, y 0..1080 down, whatever the canvas size. The raster is 320 x 180 of its own pixels, 6 units each.

struct Frame {
  res: vec2f,          // the canvas, in pixels
  t: f32,              // the song's time
  tapeSoft: f32,       // how soft the tape's picture is while it's shown (final.wgsl's taped): 1 as a VHS tape's, 0 sharp
  decay: f32,          // phosphor: what's left of the last frame's light, exp(-dt / persistence)
  beamGain: f32,
  rasterGain: f32,
  bloom: f32,
  exposure: f32,
  grain: f32,
  seed: f32,
  rasterW: f32,
  rasterH: f32,
  shockFlat: f32,      // the shock wave's ring, its height over its width (1: round; final hook 2's draw-in, flat: a ring
                       // spreading level round the point)
  film: f32,           // the tone curve: 0, the phosphor's (the colour kept); 1, film's (the brightest runs to white)
  realGain: f32,       // the real picture's share of the light
  palette: array<vec4f, 16>,  // each raster index as linear light
  panel: vec4f,        // a panel behind lettering (x0, y0, x1, y1, in units): the raster dimmed there, so the words read
  panelDim: vec4f,     // x: how much (0, no panel); y, z, w: the sun's lens flare, where the sun is (frame units) and
                       // how strong (0: none; final.wgsl draws it only as bright as the sun is there in the picture)
  learn: vec4f,        // verse 3's network's picture (final.wgsl): how bright, how much of the scene it hides, and the
                       // size of the frame it learns
  squeeze: vec4f,      // the picture switched off, as an old television was (final.wgsl): how wide and how tall it's
                       // left (1, 1: as it is), and the point it shrinks to (frame units)
  thumb: vec4f,        // a frame kept in the album (final.wgsl's thumb): where it's drawn, in pixels
  extra: vec4f,        // x: the switched-off picture's brightness; y: the real picture's scale (0 or 1: the frame's size; less
                       // when it's only seen smaller, in the ending's window: traced at that size, in the textures' corner)
  win: vec4f,          // the picture shown in a window of the demo's editor (the ending): x0, y0, x1, y1 (frame units)
  editor: vec4f,       // the editor round it: its colour (linear), and 1 while it's up (0: the picture fills the frame)
  // the build's "ex-or, mask it, flip the bit", done to the frame's own bits (final.wgsl's bits)
  xorFx: vec4f,        // the XOR pattern: how far it has burst out (frame units; 0: none), from where (x, y), its cell's size
  maskA: vec4f,        // the triangle that keeps what's inside it: two corners (x, y, x, y)
  maskB: vec4f,        // and the third, and 1 while it cuts (0: none)
  flipFx: vec4f,       // every bit flipped above this row (frame units; 0: none), and over the whole frame (1), the
                       // pattern's offset (x, y)
  dof: vec4f,          // the lens focused on something small and near (the build's raindrop, final.wgsl's focused): where
                       // it is and its radius (frame units), and how far the rest is blurred (frame units; 0: no blur)
  vcr: vec4f,          // the build's pause, as a VCR showed a paused tape (final.wgsl's vcrPixel, vcrLook): how much (0:
                       // none), the picture's jump (frame units), the static's pattern, and the static band's row
  vcr2: vec4f,         // and the cold open's tape: how many bands of static (0 or 1: one; a picture search's two to four),
                       // the rows between them, the picture rolled down (frame units: its tracking found on the stutter),
                       // and the bands' height (0 or 1: as paused)
  text: vec4f,         // x: how much of the raster is shown in text mode (compose.wgsl's textCell: each cell a character of
                       // the live code), 0 none; y: how far its code has scrolled up (frame units)
  shock: vec4f,        // a shock wave crossing the picture (final.wgsl's shockPixel: hook 1's sonic boom): where it broke
                       // (frame units), how far it has spread (frame units), and how strong (0: none)
  view: vec4f,         // the picture in the editor's window (final.wgsl's windowed, verse 1 and hook 1): lowered (frame
                       // units), bent as a wide lens bends it (0: flat), and a second image of it to the side (frame units)
                       // and how much of it (a rangefinder's)
  drop: vec4f,         // the water drop traced on its own (real.wgsl's DROP), for compose to lay over the city: its box's
                       // corner (frame units), how many rays a frame unit (0: none), and 1 while it's laid
  drop2: vec4f,        // the box in rays across and down; pad
  shock2: vec4f,       // the shock wave's light (final hook 2's burst): x, y, z, pad; w, its band dark (light taken out),
                       // its front's edge bright
};
@group(0) @binding(0) var<uniform> F: Frame;

const UNITS = vec2f(1920.0, 1080.0);

fn units(fc: vec2f) -> vec2f { return fc.xy * (1080.0 / F.res.y); }

// the real picture's size, in pixels (F.extra.y)
fn realScale() -> f32 { return select(F.extra.y, 1.0, F.extra.y <= 0.0 || F.extra.y >= 1.0); }
fn realRes() -> vec2f { return floor(F.res * realScale()); }

// A triangle that covers the screen.
fn fullscreen(i: u32) -> vec4f {
  var p = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  return vec4f(p[i], 0.0, 1.0);
}

fn hash(p: vec2f) -> f32 {
  var q = fract(p * vec2f(443.897, 441.423));
  q += dot(q, q.yx + 19.19);
  return fract((q.x + q.y) * q.x);
}
