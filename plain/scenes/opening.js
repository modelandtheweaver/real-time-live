// The opening: the intro and verse 1, the history of the picture drawn by one beam of light, then by a raster.
//
// - The intro: an oscilloscope sweeps the bass across the screen as it plays. The dot is the Model before it has a body.
// - "Points": the trace collapses to the dot, and the dot bursts into the 42 points of a sphere.
// - "lines": the beam joins them, edge by edge, round the sphere.
// - "triangles": the beam fills the faces facing us with scanlines, top to bottom, each face as bright as its light.
// - "blits": the picture becomes a raster, 320 x 180 pixels, and the sphere is blitted along a path, a copy on every
//   sixteenth note, each copy frozen as it was when it was laid (the Amiga's blitter objects, "bobs").
// - "ex-or": the XOR pattern bursts out over the screen, and the copies laid after it XOR in.
// - "mask it": a triangle cuts the screen: inside it everything stays, outside goes dark (minterm 0xA0, A and C).
// - "flip the bit": bit 3 of every pixel flips, top to bottom (in look C, green phosphor to amber); on "bit" every
//   bit flips.
// - "sine wave": each row slides on a sine, the hardware scroll changed line by line; the lyric is a sine scroller.
// - "scanline": a line sweeps down, and behind it the copper's bars, showing only where the screen is dark.
// - "cycle sync": the frame tears and the two phosphors interleave, a frame each; on "sync" it locks, still and green.
// - "pixels": the frame steps down to blocks, a sixteenth note at a time.
// - "voxels": the blocks become a height map, and the picture rises into a Voxel Space city we fly over.
// - "curve and link": the beam comes back with a spline over the city, then a second, then links them into a strip
//   of triangles, the mesh that verse 2 will light.
//
// The look: phosphor, the user's pick (green and amber monochrome tubes, the raster as scanlines, glowing). Every moment
// comes from a sung word's time, never a number of seconds.

import { MINTERM, MASK, SOURCE, RASTER } from '../gfx.js';
import { createHook } from './hook.js';
import { createVerse2, MODEL_GREEN } from './verse2.js';
import { createHook2 } from './hook2.js';
import { createVerse3 } from './verse3.js';
import { createBridge } from './bridge.js';
import { createEnding } from './ending.js';
import { createBuild } from './build.js';
import { createDrop } from './drop.js';
import { createDawn } from './dawn.js';
import { createCold } from './cold.js';

// The raster: monochrome phosphor, as on the green and amber screens of the late 70s and 80s. Bit 3 of a pixel
// picks the phosphor (0-7 green, P1; 8-15 amber, P3), the other three its brightness, so flipping bit 3 changes the
// screen from green to amber. Linear light, bright enough to glow.
const P1 = [0.08, 1.0, 0.16], P3 = [1.0, 0.42, 0.02];
function phosphors(gain) {
  const out = new Float32Array(64), level = [0, 0.012, 0.035, 0.08, 0.16, 0.3, 0.55, 1.0];
  for (let i = 0; i < 16; i++) {
    const c = i < 8 ? P1 : P3, l = (i & 7 ? level[i & 7] : (i === 8 ? 0.004 : 0)) * gain;
    out.set([c[0] * l, c[1] * l, c[2] * l, 1], i * 4);
  }
  return out;
}

const L = { persistence: 0.12, beam: [0.08, 1.0, 0.16], sigma: 2.0, fill: 0.45, beamGain: 1.3, bloom: 0.06,
  exposure: 1.0, grain: 0.012, palette: phosphors(1.8) };

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const outCubic = x => 1 - (1 - clamp01(x)) ** 3;
const outBack = x => { x = clamp01(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const mix = (a, b, k) => a + (b - a) * k;

// An icosahedron split once: 42 points, 120 edges, 80 faces, on the unit sphere.
function icosphere() {
  const g = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g],
    [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]];
  const f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6],
    [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const cache = new Map();
  const mid = (a, b) => {
    const k = Math.min(a, b) + ',' + Math.max(a, b);
    if (!cache.has(k)) { v.push(v[a].map((x, i) => (x + v[b][i]) / 2)); cache.set(k, v.length - 1); }
    return cache.get(k);
  };
  const faces = [];
  for (const [a, b, c] of f) {
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
    faces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
  }
  v = v.map(p => { const l = Math.hypot(...p); return p.map(x => x / l); });
  const edges = new Map();
  for (const tri of faces) for (let i = 0; i < 3; i++) {
    const a = tri[i], b = tri[(i + 1) % 3], k = Math.min(a, b) + ',' + Math.max(a, b);
    if (!edges.has(k)) edges.set(k, [a, b]);
  }
  // the beam draws the edges round the sphere, by longitude
  const e = [...edges.values()].sort((p, q) => lon(v, p) - lon(v, q));
  return { v, f: faces, e };
}
function lon(v, [a, b]) { return Math.atan2(v[a][0] + v[b][0], v[a][2] + v[b][2]); }

const SPHERE = icosphere();
const EYE = 3.5;                                   // the camera's distance, in the sphere's radii
const LIGHT = (() => { const l = [-0.45, 0.55, 0.7], n = Math.hypot(...l); return l.map(x => x / n); })();

export function createScene({ sync, font, script, silhouette, tokens, stems, sources = {}, opts = {} }) {
  const W = {
    points: sync.word('Verse 1', 0, 0), lines: sync.word('Verse 1', 0, 1), triangles: sync.word('Verse 1', 0, 2),
    blits: sync.word('Verse 1', 0, 3), xor: sync.word('Verse 1', 1, 0), mask: sync.word('Verse 1', 1, 1),
    it: sync.word('Verse 1', 1, 2), flip: sync.word('Verse 1', 1, 3), the: sync.word('Verse 1', 1, 4),
    bit: sync.word('Verse 1', 1, 5),
    sine: sync.word('Verse 1', 2, 0), wave: sync.word('Verse 1', 2, 1), scanline: sync.word('Verse 1', 2, 2),
    cycle: sync.word('Verse 1', 2, 3), sync: sync.word('Verse 1', 2, 4),
    pixels: sync.word('Verse 1', 3, 0), voxels: sync.word('Verse 1', 3, 1), curve: sync.word('Verse 1', 3, 2),
    and: sync.word('Verse 1', 3, 3), link: sync.word('Verse 1', 3, 4),
  };
  const CENTRE = [960, 470], R = 300;               // the sphere in the beam's units
  const RC = [CENTRE[0] / 6, CENTRE[1] / 6];        // and in the raster's pixels

  // The sphere at a moment: it turns with the beat, so it turns faster when the song does.
  function pose(time) {
    const beat = sync.beatAt(time);
    const ay = beat * Math.PI / 8, ax = 0.45 + 0.12 * Math.sin(beat * Math.PI / 16);
    return [Math.cos(ay), Math.sin(ay), Math.cos(ax), Math.sin(ax)];
  }
  // each point turned and seen: [x, y, depth] on the screen, depth 1 at the front and -1 at the back
  function turned(time) {
    const [cy, sy, cx, sx] = pose(time);
    return SPHERE.v.map(([x, y, z]) => {
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
    });
  }
  function seen(rot, cx, cy, r) {
    return rot.map(([x, y, z]) => { const s = EYE / (EYE - z); return [cx + x * r * s, cy - y * r * s, z]; });
  }
  // the faces facing the camera, each with its light (0..1)
  function facing(rot) {
    const out = [];
    for (const [a, b, c] of SPHERE.f) {
      const m = [0, 1, 2].map(i => (rot[a][i] + rot[b][i] + rot[c][i]) / 3);
      const len = Math.hypot(...m);
      if (m[2] * EYE - len * len <= 0) continue;
      const light = Math.max(0, (m[0] * LIGHT[0] + m[1] * LIGHT[1] + m[2] * LIGHT[2]) / len);
      out.push({ a, b, c, light, depth: m[2] });
    }
    return out;
  }

  // --- lettering ------------------------------------------------------------------------------------------------
  function layout(str, cap) {
    const k = cap / font.cap, strokes = [];
    let x = 0;
    for (const ch of str) {
      const g = font.glyphs[ch] || font.glyphs['?'];
      for (const s of g.s) {
        const pts = [];
        for (let i = 0; i < s.length; i += 2) pts.push([x + s[i] * k, s[i + 1] * k]);
        strokes.push(pts);
      }
      x += g.w * k;
    }
    return { strokes, width: x };
  }
  const shout = text => text.toUpperCase().replace(/[^A-Z0-9 ]/g, "");
  const lettered = text => (shout(text) === 'EXOR' ? 'XOR' : shout(text));

  // The lyric's strip along the foot of the raster, where the verse as first built lettered each line as it was sung
  // (the lyric is the program in the editor now): sized so the longest line would fit, and kept clear. The city's plan
  // is the raster above it.
  const LINES = [0, 1, 2, 3].map(i => sync.section('Verse 1').lines[i].words);
  const BASE = 1012;
  const CAP = Math.min(60, ...LINES.map(ws => 1800 / layout(ws.map(w => lettered(w.text)).join(' '), 1).width));

  const limitY = (BASE - CAP * 1.45) / 6;            // the lyric's strip starts here, in raster rows
  const WORLD = { cell: 8, mapW: 320, mapH: Math.floor(limitY / 8) * 8, perLevel: 5 };
  // The voxel shot's camera at t: flying up the picture, weaving a little. A flat lens with square pixels (the scale
  // follows the field of view), the horizon high in the frame.
  function voxelView(t) {
    const u = t - W.voxels.start, fov = 1.35;
    return { cam: [160 + 20 * Math.sin(u * 0.8), WORLD.mapH + 70 - u * 70, 56, 0.16 * Math.sin(u * 0.9)],
      horizon: 34, scale: RASTER.h / 2 * (16 / 9) / Math.tan(fov / 2), rise: outBack(u / 0.35), far: 420, fov, ...WORLD };
  }
  const hook = createHook({ sync, world: WORLD, voxelView, tubeRows: limitY, script, letters: (text, cap) => layout(text, cap), opts });
  const verse2 = createVerse2({ sync, hook, letters: (text, cap) => layout(text, cap), opts });
  const hook2 = createHook2({ sync, verse2, letters: (text, cap) => layout(text, cap), MODEL_GREEN, opts });
  const verse3 = createVerse3({ sync, hook2, letters: (text, cap) => layout(text, cap), MODEL_GREEN, world: WORLD, tokens, opts });
  const build = createBuild({ sync, hook2, verse3, tokens, letters: (text, cap) => layout(text, cap), opts });
  const drop = createDrop({ sync, build, hook2, opts });
  const bridge = createBridge({ sync, letters: (text, cap) => layout(text, cap), script, verse3, MODEL_GREEN, silhouette, next: build.dot, opts });
  const ending = createEnding({ sync, hook, verse2, hook2, letters: (text, cap) => layout(text, cap), sources, opts });
  const dawn = createDawn({ sync, drop, build, hook2, opts });
  const cold = createCold({ sync, build, letters: (text, cap) => layout(text, cap), end: W.points.start, opts });

  // --- verse 1 in the editor ------------------------------------------------------------------------------------------
  // The ending's editor, at the start: the program typed as it's sung, the Model its cursor, and the window the world the
  // program makes, verse 1's own picture. Its code pane is this file, scrolled to the code that draws each word as it's
  // sung, that line marked as running. The raster in text mode from "blits" (compose.wgsl's textCell): the picture made
  // of the code that draws it, each of its cells a character of this file, lit by the picture. The editor stays up
  // through hook 1's polaroid, until the world the snapshot took is live (hook.editorTo()).
  const SRC = (sources.opening || '').split('\n');
  // (each the first line after filmFrame's own that begins so: not this table's quotes of them)
  const FILM_AT = Math.max(0, SRC.findIndex(l => l.trim().startsWith('function filmFrame(')));
  const lineOf = text => { const i = SRC.findIndex((l, k) => k > FILM_AT && l.trim().startsWith(text)); return i < 0 ? FILM_AT : i; };
  // ("curve" and "link" are the viewfinder's, below)
  const lineWith = text => SRC.findIndex(l => l.includes(text));
  const RUNNING = [
    [W.points, 'if (t >= W.points.start && t < W.blits.start) {'], [W.lines, 'if (t >= W.lines.start) {'],
    [W.triangles, 'if (t >= W.triangles.start) {'], [W.blits, 'if (t >= W.blits.start && t < bridge.start) {'],
    [W.xor, 'if (t >= W.xor.start) {'], [W.mask, 'if (t >= W.mask.start) {'], [W.flip, 'if (t >= W.flip.start &&'],
    [W.bit, 'if (t >= W.bit.start && t < W.sine.start)'], [W.sine, 'if (t >= W.sine.start && t < W.sync.start) {'],
    [W.scanline, 'if (t >= W.scanline.start && t < W.voxels.start) {'], [W.cycle, 'if (t >= W.cycle.start - 0.25 && t < W.sync.start) {'],
    [W.pixels, 'if (t >= W.pixels.start) {'], [W.voxels, 'if (t >= W.voxels.start) voxel ='],
  ].map(([w, text]) => ({ at: w.start, line: lineOf(text) }))
    .concat([{ at: W.curve.start, line: lineWith('const bend = ') }, { at: W.link.start, line: lineWith('const apart = ') }]);
  // the pane: the running line third from its top, scrolling to the next as each word is sung
  function paneAt(t) {
    const k = RUNNING.findLastIndex(r => t >= r.at - 0.12);
    const now = RUNNING[Math.max(0, k)], was = RUNNING[Math.max(0, k - 1)];
    const top = mix(was.line, now.line, smooth((t - now.at + 0.12) / 0.24)) - 2;
    return { tab: 'opening.js', lines: SRC, from: 1, top, hot: k >= 0 ? now.line : -1 };
  }
  // The window's picture lowered, so what the raster draws above the lyric's old strip (it's in the program) sits in its
  // middle
  const LOWER = (1080 - limitY * 6) / 2;
  // "curve and link", with hook 1's polaroid (the user: "a lens effect on screen before taking a photo"): the window a
  // viewfinder. On "curve" its picture bent as a wide lens bends it; on "and" a second image of it to the side, as a
  // rangefinder shows; on "link" the two slid together, in focus, ready for the snapshot.
  function viewfinder(t) {
    if (t < W.curve.start) return [0, 0, 0];
    // (bent on until the photograph, which keeps the bend until it's flown into: the user, "we could zoom into a fisheye
    // version and flatten it after")
    const bend = 0.3 * outBack(clamp01((t - W.curve.start) / 0.35));
    const apart = smooth((t - W.and.start) / 0.2) * (1 - smooth((t - W.link.start) / 0.25));
    return [bend, 120 * apart, t >= W.and.start ? 0.6 * (1 - smooth((t - W.link.start - 0.25) / 0.15)) : 0];
  }
  // and the viewfinder's marks over the window, from "curve" to the snapshot: its corners, and the focus frame in the
  // middle, which locks (bright, drawn in) on "link"
  function finderMarks(t, draw, win) {
    if (t < W.curve.start || t >= hook.H.real2.start) return;
    const a = smooth((t - W.curve.start) / 0.15), col = [0.4, 1.0, 0.5], lock = smooth((t - W.link.start) / 0.12);
    const flash = t >= W.link.start ? Math.exp(-(t - W.link.start) / 0.15) : 0;
    const corners = (x0, y0, x1, y1, arm, w, al) => {
      for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
        draw.rect(Math.min(x, x + sx * arm), Math.min(y, y + sy * w), Math.max(x, x + sx * arm), Math.max(y, y + sy * w), col, al);
        draw.rect(Math.min(x, x + sx * w), Math.min(y, y + sy * arm), Math.max(x, x + sx * w), Math.max(y, y + sy * arm), col, al);
      }
    };
    corners(win[0] + 34, win[1] + 34, win[2] - 34, win[3] - 34, 64, 3, 0.75 * a);
    const cx = (win[0] + win[2]) / 2, cy = (win[1] + win[3]) / 2, hw = mix(130, 92, lock), hh = mix(86, 60, lock);
    corners(cx - hw, cy - hh, cx + hw, cy + hh, mix(18, 26, lock), mix(2, 3, lock), (0.45 + 0.55 * lock + flash) * a);
  }
  // the raster in text mode: from "blits", where the picture becomes a raster, until the crash makes it real (the
  // snapshot's own pictures, drawn as the tube had them: hook.js's albums)
  const textAt = t => (t >= W.blits.start && t < (hook.editorTo() ?? hook.H.real2.start) ? 1 : 0);
  // (its code scrolling up behind the picture as a terminal prints: a line on each sixteenth note from "blits")
  const scrollAt = t => 12 * Math.max(0, Math.floor((sync.beatAt(t) - sync.beatAt(W.blits.start)) * 4));
  function framed(t, dt, draw, o = {}) {
    const lk = filmFrame(t, dt, draw, null, o);
    // (no editor round the snapshot's own pictures: hook.editorTo() null)
    if (t < W.points.start - 0.05 || !hook.editorTo() || t >= hook.editorTo()) return lk;
    const win = ending.WIN, low = LOWER;
    const caret = ending.editor(t, draw, win, 1, paneAt(t));
    finderMarks(t, draw, win);
    // the Model: the cursor, typing, until it leaves the program after the snapshot (the user: "maybe we stay typing the
    // lyrics and only leave them to outline the photo")
    if (caret && !opts.hideModel) {
      const at = [caret[0] + 3, caret[1] - 5];
      const k = (0.85 + 0.3 * (ending.typing(t) ? 1 : 0)) * (t < hook.LEAVES ? 1 : 0);
      draw.rect(caret[0] + 1, caret[1] - ending.CAP - 4, caret[0] + 3, caret[1] + 4, ending.BLUE_SHOWN, 1);
      if (k > 0) {
        draw.glow(at[0], at[1], 70, ending.BLUE_SHOWN, 0.45 * k);
        draw.glow(at[0], at[1], 24, ending.BLUE_SHOWN, 0.9 * k);
        draw.glow(at[0], at[1], 8, [0.92, 0.97, 1.0], k);
      }
    }
    // (hook 1's polaroid: its print over the editor)
    hook.drawPrints(t, draw, win, low, viewfinder(t)[0], caret);
    return { ...lk, window: win, editorBg: ending.C.bg, view: [low, ...viewfinder(t)] };
  }

  // the scope's smoothing: a two-pole low-pass (RBJ) at 900 Hz, and a buffer for the filtered wave
  const LP = (() => {
    const w = 2 * Math.PI * 900 / stems.bass.rate, cs = Math.cos(w), al = Math.sin(w) / (2 * Math.SQRT1_2), a0 = 1 + al;
    return [(1 - cs) / 2 / a0, (1 - cs) / a0, (1 - cs) / 2 / a0, -2 * cs / a0, (1 - al) / a0];
  })();
  const scopeBuf = new Float32Array(Math.round(0.06 * stems.bass.rate) + 4096);
  let scopeLevel = 0, frameNo = 0;

  // The scope sweeps the bass across the screen once a frame, triggered on a rising zero crossing so the wave stands
  // still where it repeats, as on a real scope. Smoothed (two poles at 900 Hz) so it's a line, not fuzz. `open`: how
  // wide it's swept (0: only the dot at its middle). `was`: where the dot was a frame ago, if it's moving: the beam's
  // sweep is laid along its path from there, so its afterglow is a streak, not a bead a frame.
  function drawScope(t, open, at, line, was = null) {
    const { samples, rate } = stems.bass;
    const n1 = Math.floor(t * rate), span = Math.round(0.014 * rate), lead = Math.round(0.02 * rate);
    const from = n1 - span - lead - 2048, wave = scopeBuf.subarray(0, n1 - from);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let n = from; n < n1; n++) {
      const x0 = samples[n] || 0, y0 = LP[0] * x0 + LP[1] * x1 + LP[2] * x2 - LP[3] * y1 - LP[4] * y2;
      x2 = x1; x1 = x0; y2 = y1; y1 = y0; wave[n - from] = y0;
    }
    let s0 = wave.length - span - 1;
    for (let n = s0; n > s0 - lead; n--) if (wave[n - 1] < 0 && wave[n] >= 0) { s0 = n; break; }
    let peak = 0;
    for (let n = wave.length - lead - span; n < wave.length; n++) peak = Math.max(peak, Math.abs(wave[n]));
    scopeLevel = scopeLevel ? scopeLevel * 0.92 + peak * 0.08 : peak;
    const half = 700 * open, k = 150 / (scopeLevel + 0.01) * open;
    const [wx, wy] = was ?? at;
    let px = null, py = null;
    for (let n = 0; n <= span; n++) {
      const f = n / span, x = wx + (at[0] - wx) * f - half + 2 * half * f, y = wy + (at[1] - wy) * f - wave[s0 + n] * k;
      if (px !== null) line(px, py, x, y, 0.45);
      px = x; py = y;
    }
    line(wx, wy, at[0], at[1], 2.5 * (1 - open), was ? -2.6 : 2.6);
  }

  // --- the frame ------------------------------------------------------------------------------------------------
  return {
    // where the Model is in the world at t, once it has a place in it (verse 2's fall on), for tools/model_check.py
    modelAt: t => (t >= ending.start ? ending.model(t) : t >= dawn.start && t < dawn.end ? dawn.model(t) : t >= drop.start && t < drop.end ? drop.model(t) : t >= build.start && t < build.end ? build.model(t) : t >= hook2.start ? hook2.model(t) : t >= hook.end - 0.75 ? verse2.model(t) : hook.model(t)),
    // the moment whose frame verse 3's network is learning at t, so the player can draw it first after a seek
    learnGrab: t => verse3.learnGrab(t),
    // (for checks: hook 1's camera at t)
    hookView: t => hook.view(t),
    // the credits' times and the card's lines (main.js's createCredits)
    credits: ending.CREDITS, cardLines: (w, h) => ending.cardLines(w, h),
    // where a still of t must start drawing from, when its frame depends on all the frames before it
    warmFrom: t => verse3.warmFrom(t) ?? hook2.warmFrom(t),
    // the frames the album keeps (the bridge's recap, hook 1's snapshots): when each is kept as the film plays, and
    // which are wanted at t (the player draws any it hasn't got then, after a seek)
    albums: [...bridge.albums, ...hook.albums],
    albumWanted: t => hook.albumWanted(t) ?? bridge.albumWanted(t),
    // the ending: final hook 2 and the outro, the film's own frame drawn at whatever moment its program has reached
    frame(t, dt, draw) {
      if (t >= ending.start) {
        return ending.frame(t, dt, draw, L, (tw, dtw) => filmFrame(tw, dtw, draw),
          (ts, open, at, ln, was) => drawScope(ts, open, at, ln, was),
          // (the raster the city is planned from, as verse 1 left it)
          tw => filmFrame(Math.max(W.blits.start, Math.min(tw, bridge.start - 0.01)), dt, draw, 'raster'));
      }
      // the cold open: the frozen instant the build pauses on, seen from a camera of its own; then the tape rewound, the
      // film's own frames drawn backwards to "Points" (the build's own VCR lettering left out: the cold open has its own)
      if (t < cold.end + cold.after) {
        const shown = cold.tape(t);
        let lk;
        if (shown === null) {
          const v = cold.view(t);
          filmFrame(bridge.start - 0.01, dt, draw, 'raster');     // (the city's plan: verse 1's raster)
          const b = build.frame(build.DROP - 0.05, dt, draw, L, { view: v, osd: false, focus: cold.focus(v), share: cold.share(v), most: cold.tapeShare() });
          cold.frozen(t, draw, v);
          draw.real(b.real);
          lk = { ...L, rasterGain: 0, realGain: 1, film: 1, bloom: 0.04, grain: 0.006, persistence: 0.004, ...b.look };
        } else lk = framed(shown, dt, draw, { osd: false, hold: t < cold.end });
        // (opts.tapeOff: without the tape's look, for timing)
        return { ...lk, vcr: undefined, vcr2: undefined, ...(opts.tapeOff ? {} : cold.vcr(t, draw, shown)) };
      }
      return framed(t, dt, draw);
    },
  };

  // The film's frame at t. only = 'raster': just the raster (the city's plan comes from it), for the ending. o: for the
  // build (its camera, its lettering) and verse 3 (its network held: the cold open's rewind)
  function filmFrame(t, dt, draw, only = null, o = {}) {
    {
      const line = (x0, y0, x1, y1, i, sigma = L.sigma) =>
        draw.seg(x0, y0, x1, y1, L.beam[0] * i, L.beam[1] * i, L.beam[2] * i, sigma);

      // --- the beam: the scope (the outro's, the film run back to it), then the sphere --------------------------
      if (t < W.points.start) drawScope(t, 1 - smooth((t - (W.points.start - 0.12)) / 0.12), CENTRE, line);
      if (t >= W.points.start && t < W.blits.start) {
        const flash = Math.exp(-(t - W.points.start) * 14);
        line(CENTRE[0], CENTRE[1], CENTRE[0], CENTRE[1], 6 * flash, 5);
        const grow = time => R * outBack((time - W.points.start) / 0.32);
        const rot = turned(t), now = seen(rot, CENTRE[0], CENTRE[1], grow(t));
        const was = seen(turned(t - dt), CENTRE[0], CENTRE[1], grow(t - dt));
        const kick = sync.envelope('kick', t, 10);
        const fill = smooth((t - W.triangles.start) / 0.42);           // the scanlines' progress, top to bottom
        const pointI = z => (1.5 - 0.6 * fill) * (0.3 + 0.7 * (z + 1) / 2) * (1 + 0.5 * kick);
        const edgeI = z => 0.9 * (0.25 + 0.75 * (z + 1) / 2) * (z < 0 ? 1 - fill : 1);
        // the points: each a dot, swept from where it was a frame ago
        now.forEach(([x, y, z], i) => line(was[i][0], was[i][1], x, y, pointI(z), 3.0));
        // the lines, drawn round the sphere
        if (t >= W.lines.start) {
          SPHERE.e.forEach(([a, b], rank) => {
            const g = outCubic((t - W.lines.start - rank / SPHERE.e.length * 0.24) / 0.12);
            if (g <= 0) return;
            const ex = now[a][0] + (now[b][0] - now[a][0]) * g, ey = now[a][1] + (now[b][1] - now[a][1]) * g;
            line(now[a][0], now[a][1], ex, ey, edgeI((now[a][2] + now[b][2]) / 2), 1.8);
          });
        }
        // the triangles: the faces facing us filled with scanlines, 6 units apart, the raster's rows to come
        if (t >= W.triangles.start) {
          const top = CENTRE[1] - R - 12, sweep = top + (2 * R + 24) * fill;
          for (const f of facing(rot)) {
            const P = [now[f.a], now[f.b], now[f.c]];
            const y0 = Math.min(P[0][1], P[1][1], P[2][1]), y1 = Math.min(Math.max(P[0][1], P[1][1], P[2][1]), sweep);
            const i = (0.2 + 1.0 * f.light) * L.fill;
            for (let y = Math.ceil((y0 - 3) / 6) * 6 + 3; y <= y1; y += 6) {
              const xs = [];
              for (let k = 0; k < 3; k++) {
                const [ax, ay] = P[k], [bx, by] = P[(k + 1) % 3];
                if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax));
              }
              if (xs.length === 2) line(Math.min(...xs), y, Math.max(...xs), y, i * (sweep - y < 14 && fill < 1 ? 2.2 : 1), 1.6);
            }
          }
        }
      }
      // --- the raster ---------------------------------------------------------------------------------------
      if (t >= W.blits.start && t < bridge.start) {
        const T0 = W.blits.start;
        const tp = Math.min(t, W.sync.start);              // the picture's own clock: "sync" stops it
        const bob = time => {
          const u = time - T0, out = outCubic(u / 0.5), beat = sync.beatAt(time);
          return { x: RC[0] + out * 118 * Math.sin(beat * Math.PI / 4), y: RC[1] + out * 52 * Math.sin(beat * Math.PI * 3 / 8 + 0.6),
            r: 50 - 30 * outCubic(u / 0.3) };
        };
        const blitSphere = (time, minterm) => {
          const { x, y, r } = bob(time), rot = turned(time), at = seen(rot, x, y, r);
          const first = draw.faceCount();
          for (const f of facing(rot)) {
            draw.face(at[f.a][0], at[f.a][1], at[f.b][0], at[f.b][1], at[f.c][0], at[f.c][1], 1 + Math.min(6, Math.floor(f.light * 7)));
          }
          const s = r * EYE / (EYE - 1) + 2;
          draw.blit({ kind: SOURCE.object, minterm, mask: MASK.sprite, first, count: draw.faceCount() - first,
            box: [x - s, y - s, x + s, y + s] });
        };
        // a copy on every sixteenth note since "blits", each as it was then
        const hats = [];
        for (let q = Math.ceil(sync.beatAt(T0) * 4); ; q++) {
          const at = sync.timeOfBeat(q / 4);
          if (at > tp) break;
          hats.push(at);
        }
        for (const h of hats.filter(h => h < W.xor.start)) blitSphere(h, MINTERM.cookie);
        if (t >= W.xor.start) {
          const beat = sync.beatAt(tp), at = bob(W.xor.start);
          draw.blit({ kind: SOURCE.xor, minterm: MINTERM.xor, mask: MASK.circle, value: 7,
            m0: [at.x, at.y, 420 * outCubic((t - W.xor.start) / 0.22), 0], m1: [beat * 6, beat * 3, 3, 0] });
          for (const h of hats.filter(h => h >= W.xor.start)) blitSphere(h, MINTERM.xor);
        }
        blitSphere(tp, t >= W.xor.start ? MINTERM.xor : MINTERM.cookie);
        // "mask it": a triangle that grows on "mask" and snaps home on "it"
        if (t >= W.mask.start) {
          const size = 92 * (t < W.it.start ? 0.75 * outCubic((t - W.mask.start) / (W.it.start - W.mask.start))
            : 0.75 + 0.25 * outBack((t - W.it.start) / 0.16));
          const c = [RC[0], 84], p = k => [c[0] + size * Math.sin(k * 2.0944), c[1] - size * Math.cos(k * 2.0944)];
          draw.blit({ kind: SOURCE.flat, minterm: MINTERM.keepInside, mask: MASK.triangle, m0: [...p(0), ...p(1)], m1: [...p(2), 0, 0] });
        }
        // "scanline": a line sweeps down the screen, and behind it the copper's bars, showing only where the screen is
        // dark, as the copper's did (it changed the background's colour, line by line)
        if (t >= W.scanline.start && t < W.voxels.start) {      // (gone by "voxels": only the picture rises)
          const sweep = limitY * outCubic((t - W.scanline.start) / 0.32);
          for (let i = 0; i < 5; i++) {
            const y = 74 + 56 * Math.sin(tp * 2.3 + i * 0.62);
            draw.blit({ kind: SOURCE.bar, minterm: MINTERM.cookie, mask: MASK.dark, m0: [y, 8, 0, 0],
              box: [-80, Math.max(0, y - 8.5), RASTER.w + 80, Math.min(sweep, y + 8.5)] });
          }
          if (sweep < limitY - 0.5) draw.blit({ kind: SOURCE.flat, minterm: MINTERM.copy, value: 7, box: [0, sweep - 1, RASTER.w, sweep + 1] });
        }
        // the lyric's old strip, kept clear
        draw.blit({ kind: SOURCE.flat, minterm: MINTERM.copy, value: 0, box: [0, limitY, RASTER.w, RASTER.h] });
        // "flip the bit": bit 3 flips, green to amber; from "cycle" it flips on alternate frames only, the two
        // phosphors interleaved, until "sync" locks the frame back to green
        if (t >= W.flip.start && (t < W.cycle.start || (t < W.sync.start && frameNo % 2 === 0))) {
          draw.blit({ kind: SOURCE.flat, minterm: MINTERM.xor, mask: MASK.above, value: 8,
            m0: [RASTER.h * outCubic((t - W.flip.start) / 0.12), 0, 0, 0] });
        }
        if (t >= W.bit.start && t < W.sine.start) draw.blit({ kind: SOURCE.flat, minterm: MINTERM.invert });

        // the display's tricks: the sine per row on "sine wave", the tear on "cycle", locked on "sync"; the mosaic
        // steps down a sixteenth at a time on "pixels"; then the picture rises into voxels and we fly over it
        let wobble = 0, tear = [0, 0], mosaic = 1, voxel = null;
        if (t >= W.sine.start && t < W.sync.start) {
          wobble = 7 * outCubic((t - W.sine.start) / 0.25) + 11 * outCubic((t - W.wave.start) / 0.2);
        }
        if (t >= W.cycle.start - 0.25 && t < W.sync.start) {
          const u = t - (W.cycle.start - 0.25);
          tear = [(u * 640) % limitY, 18 + 10 * Math.sin(u * 40)];
        }
        if (t >= W.pixels.start) {
          const sixteenth = (sync.timeOfBeat(sync.beatAt(W.pixels.start) + 1) - W.pixels.start) / 4;
          mosaic = [2, 4, 8][Math.min(2, Math.floor((t - W.pixels.start) / sixteenth))];
        }
        if (t >= W.voxels.start) voxel = voxelView(Math.min(t, hook.H.real2.start));
        draw.display({ limitY, wobble: [wobble, 0.075, tp * 7], tear, mosaic, voxel });
      }

      if (only === 'raster') return null;
      frameNo++;

      // --- the hook: the city made real ------------------------------------------------------------------------
      hook.lyric(t, draw);
      // verse 2: the Model comes down into the city and it's rebuilt round it (falling from hook 1's last moments)
      // hook 2: the plaza carried on, the sky in the Model's hands
      // verse 3: the machine
      const verse3Look = v => ({ ...L, rasterGain: 0, realGain: v.real ? 1 : 0, film: 1, bloom: 0.04, grain: 0.006, persistence: 0.004,
        ...(v.real?.panel || {}), ...(v.real?.flare ? { flare: v.real.flare } : {}), ...(v.look || {}) });
      // the build: verse 1 again, light painted in the neon canyon; then the world's clock in the Model's hands
      if (t >= build.start && t < build.end) {
        filmFrame(bridge.start - 0.01, dt, draw, 'raster');     // (the city's plan: verse 1's raster)
        const b = build.frame(t, dt, draw, L, o);
        draw.real(b.real);
        return { ...L, rasterGain: 0, realGain: 1, film: 1, bloom: 0.04, grain: 0.006, persistence: 0.004, ...b.look };
      }
      // final hook 1: the morning, the Model drawn
      if (t >= dawn.start && t < dawn.end) {
        filmFrame(bridge.start - 0.01, dt, draw, 'raster');     // (the city's plan: verse 1's raster)
        const d = dawn.frame(t, dt, draw);
        draw.real(d.real);
        return { ...L, rasterGain: 0, realGain: 1, film: 1, bloom: 0.04, grain: 0.006, persistence: 0.004, ...d.look };
      }
      // the drop: the frozen instant let go, the Model racing the city as it dances
      if (t >= drop.start && t < drop.end) {
        filmFrame(bridge.start - 0.01, dt, draw, 'raster');     // (the city's plan: verse 1's raster)
        const d = drop.frame(t, dt, draw);
        draw.real(d.real);
        return { ...L, rasterGain: 0, realGain: 1, film: 1, bloom: 0.04, grain: 0.006, persistence: 0.004, ...d.look };
      }
      // the bridge: verse 3's picture switched off, then what the chips were built for, in the dark
      if (t >= bridge.start) {
        const b = bridge.frame(t, dt, draw, L);
        if (!b.under) return { ...L, ...b.look };
        const v = verse3.frame(t, draw, o);
        if (v.real) draw.real(v.real);
        return { ...verse3Look(v), squeeze: b.squeeze, squeezeGain: b.squeezeGain };
      }
      if (t >= verse3.start) {
        const v = verse3.frame(t, draw, o);
        if (v.real) draw.real(v.real);
        return verse3Look(v);
      }
      const real = t >= hook2.start ? hook2.frame(t, draw)
        : t >= verse2.start ? verse2.frame(t, draw) : verse2.during(t, hook.frame(t), draw);
      // (hook 1: the Model in the world from "time!", its point and its trail)
      if (t < verse2.start && !opts.hideModel) hook.drawModel(t, draw, MODEL_GREEN);
      if (t < verse2.start) hook.drawSign(t, draw);
      if (real) {
        draw.real(real);
        if (!real.digitize) return { ...L, rasterGain: 0, realGain: 1, film: 1, bloom: 0.04, grain: 0.006,
          // (the beam's afterglow gone once the world the snapshot took is live, where the Model races the city and its
          // trail of a moment before stayed lit in the next shot)
          ...(t >= hook.LIVE ? { persistence: 0.004 } : {}),
          ...(real.panel || {}), ...(real.flare ? { flare: real.flare } : {}), ...(real.shock ? { shock: real.shock } : {}) };
      }
      // (the city, when it's only digitised onto the tube, traced at a third of the frame: still four looks a raster pixel
      // each way at 4K, where tracing all of it cost 5 to 6 ms of frames the polaroid shows only on the tube)
      return { ...L, rasterGain: t >= W.blits.start ? hook.tubeDim(t) : 0, text: textAt(t), textScroll: scrollAt(t),
        ...(real?.digitize ? { realScale: 1 / 3 } : {}) };
    }
  }
}
