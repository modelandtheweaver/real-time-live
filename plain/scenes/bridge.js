// The bridge: "We built it to draw triangles, / for the games, for the crack. / Then we fed it all our pictures, / and
// now it, it draws us back." Spoken, over a breakdown, the drums out for its first bar.
//
// - The bar before "We" (88.87): verse 3's picture switched off the way an old television was, squeezed to a line, the
//   line to a dot, and the dot is the Model, alone in the dark.
// - "We built it to draw triangles": the Model draws one triangle, slowly, an edge a phrase, then fills it a scanline at
//   a time, each corner its own brightness and the rows shaded between them (Gouraud's shading, 1971: the work the
//   chips were built for).
// - "for the games": the triangle folds into Tennis for Two's court (Brookhaven's open day, 1958: a ball bounced over a
//   net on an oscilloscope), the Model the ball; on "games" the court turns to Pong's (1972), seen from above, in the
//   raster, the ball square, the scores the year.
// - "for the crack": a cracktro, where the demoscene began (the scrollers and copper bars crackers put in front of the
//   games they cracked), lettered for Model & the Weaver and never a real group: copper bars, the logo, its ampersand
//   written by the Model, a sine scroller, stars.
// - "Then we fed it all our pictures": the frames this run has drawn, kept as it played: a recap of sixteen of its
//   moments in its order, large, one on each eighth note, each held a beat and drawn into the Model (gfx.js's album).
// - "and now it, it draws us back": the reverse shot. The Model, pale blue from here on (the channel's Model), draws a
//   person at the keyboard in one line; on "it, it" it starts, stops and starts again. From a clip of a person dancing
//   at the keyboard (its outline only, never a face), or a stand-in figure without one.
//
// The lyric is written by hand: Hershey's single-stroke script, the beam writing each word as it's sung.

import { MINTERM, MASK, SOURCE } from '../gfx.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const outCubic = x => 1 - (1 - clamp01(x)) ** 3;
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const PALE_BLUE = [0.36, 0.66, 1.0];     // the Model's own colour after the bridge, as the channel draws it

// the frames kept for "fed it all our pictures": sixteen of the film's moments in its order, each a layer of the album
export const RECAP_TIMES = [
  17.3,     // verse 1's "Points": the dot bursting into its lines
  18.5,     // the sphere of points, lines and triangles
  23.5,     // the blitter's triangle, in amber
  30.5,     // the curve and its links over the voxels
  32.5,     // hook 1: the city made real, from above
  38.5,     // its canyon, looking up
  43.5,     // the time-lapse's sunset
  46.9,     // verse 2: "vertex", the meteor's wave across the night city (not the strike itself, at 46.5: so small, its
            // trail doesn't register and it reads as a V)
  52.5,     // the flock that writes, in the green street
  54.0,     // the neon dystopia
  55.0,     // Whitted's plaza
  66.0,     // hook 2: the sun pulled up on the Model's beam
  69.5,     // the plaza at sunset
  72.0,     // the rise up the tower
  77.0,     // verse 3: the die
  87.5,     // the network learning it
];

export function createBridge({ sync, letters, script, verse3, MODEL_GREEN, silhouette = null, next = null, opts = {} }) {
  const w = (line, i) => sync.word('Bridge', line, i);
  const B = { we: w(0, 0), it0: w(0, 2), triangles: w(0, 5), games: w(1, 2), for2: w(1, 3), crack: w(1, 5),
    then: w(2, 0), pictures: w(2, 6), and: w(3, 0), now: w(3, 1), itA: w(3, 2), itB: w(3, 3), back: w(3, 6) };
  const OFF = sync.bars[Math.floor(sync.barAt(B.we.start))];      // the bar before "We": the drums out
  // (to just before the build's "Point,": the drawing fades from there, leaving the Model, the point it begins with)
  const start = OFF, end = sync.section('Build').lines[0].words[0].start - 0.45, BUILD = end;
  const beat = k => sync.timeOfBeat(Math.round(sync.beatAt(OFF)) + k);   // the kth beat from the bar before "We"

  // --- the lyric, by hand ------------------------------------------------------------------------------------------
  const scriptLayout = (str, cap) => {
    const k = cap / script.cap, strokes = [];
    let x = 0;
    for (const ch of str) {
      const g = script.glyphs[ch] || script.glyphs['?'];
      for (const s of g.s) {
        const pts = [];
        for (let i = 0; i < s.length; i += 2) pts.push([x + s[i] * k, s[i + 1] * k]);
        strokes.push(pts);
      }
      x += g.w * k;
    }
    return { strokes, width: x };
  };
  const CAP = 46, BASE = 1012;
  const LINES = sync.section('Bridge').lines.map(line => {
    const space = scriptLayout(' ', CAP).width, laid = line.words.map(wd => ({ wd, ...scriptLayout(wd.text, CAP) }));
    let x = 960 - (laid.reduce((a, l) => a + l.width, 0) + space * (laid.length - 1)) / 2;
    return laid.map(l => { const at = x; x += l.width + space; return { ...l, x: at }; });
  });

  // a pen's line, stroke by stroke to `reveal` of its length (0..1); returns where the pen has got to
  function write(draw, strokes, reveal, col, i, sigma = 1.6, x0 = 0, y0 = 0) {
    let total = 0;
    for (const s of strokes) for (let k = 1; k < s.length; k++) total += dist(s[k], s[k - 1]);
    let left = total * reveal, pen = null;
    for (const s of strokes) for (let k = 1; k < s.length && left > 0; k++) {
      const [ax, ay] = s[k - 1], [bx, by] = s[k], len = dist(s[k], s[k - 1]), f = Math.min(1, left / Math.max(len, 1e-6));
      draw.seg(x0 + ax, y0 + ay, x0 + ax + (bx - ax) * f, y0 + ay + (by - ay) * f, col[0] * i, col[1] * i, col[2] * i, sigma);
      left -= len;
      pen = [x0 + ax + (bx - ax) * f, y0 + ay + (by - ay) * f];
    }
    return pen;
  }
  function lyric(t, draw, col) {
    LINES.forEach((line, l) => {
      if (t < line[0].wd.start - 0.05) return;
      // (each line gone just before the next is begun; the last stays to the build)
      const next = LINES[l + 1]?.[0].wd.start;
      const k = next ? 1 - smooth((t - next + 0.4) / 0.3) : 1 - smooth((t - end) / 0.3);
      if (k <= 0) return;
      for (const p of line) {
        if (t < p.wd.start) break;
        const pen = write(draw, p.strokes, (t - p.wd.start) / Math.min(0.5, Math.max(0.18, p.wd.end - p.wd.start)), col, 1.0 * k, 1.6, p.x, BASE);
        if (pen && t < p.wd.start + 0.5) draw.seg(...pen, ...pen, ...col.map(c => c * 1.6 * k), 2.2);
      }
    });
  }

  // the Model in the flat view: the brightest point there is, a glow round it; swept from where it was a frame ago, so
  // it leaves a line on the phosphor, not a string of beads
  let last = null;
  function model2D(draw, at, col, k, t, dt) {
    // (but not across a jump: the outline it draws can change shape from one frame to the next)
    const from = last && Math.abs(last.t - (t - dt)) < 1e-3 && dt > 0 && dt < 0.1 && at && dist(last.at, at) < 160 ? last.at : at;
    last = { t, at };
    if (!at || k <= 0) return;
    draw.seg(...from, ...at, ...col.map(c => c * 2.6 * k), 3.0);
    draw.seg(...from, ...at, ...col.map(c => c * 0.5 * k), 13);
  }
  const caption = (draw, text, x, y, cap, col, reveal, k) => {
    const L = letters(text, cap);
    write(draw, L.strokes, reveal, col, 0.55 * k, 1.3, x - L.width / 2, y);
  };

  // --- switched off ------------------------------------------------------------------------------------------------
  const SQ = { line: OFF + 0.12, dot0: OFF + 0.19, dot: OFF + 0.33, gone: OFF + 0.7 };
  // (where verse 3's Model is at the switch-off: the end of the tally it wrote, as the run drew it)
  const centre = () => verse3.modelScreen?.(OFF) || [960, 520];
  function squeeze(t) {
    const CENTRE = centre();
    const sy = mix(1, 0.004, clamp01((t - OFF) / (SQ.line - OFF)) ** 2);
    const sx = mix(1, 0.004, clamp01((t - SQ.dot0) / (SQ.dot - SQ.dot0)) ** 2);
    const gain = Math.min(10, Math.sqrt(1 / (sx * sy))) * (1 - smooth((t - SQ.dot) / (SQ.gone - SQ.dot)));
    return { squeeze: [sx, sy, ...CENTRE], squeezeGain: gain };
  }

  // --- the triangle ------------------------------------------------------------------------------------------------
  const A = [600, 760], Bv = [1320, 760], C = [960, 230];
  const IA = 0.35, IB = 0.8, IC = 1.3;                        // each corner's brightness, shaded between them
  const T1 = B.it0.start, T2 = B.triangles.start, T3 = B.triangles.start + 0.4, FILLED = B.triangles.end;
  const FOLD = sync.bars[Math.floor(sync.barAt(FILLED)) + 1];      // the bar after "triangles": the court
  const GROUND = 760, NET = 680, COURT = [300, 1620];
  const ROW = 6;                                              // the scanlines, as the raster's rows to come
  const rows = Math.floor((A[1] - C[1]) / ROW);
  // a row's ends and its brightness at each, on the triangle a, b, c (apex c, base a-b)
  function rowAt(y, a, b, c) {
    const u = (y - c[1]) / (a[1] - c[1]);
    return [[mix(c[0], a[0], u), mix(IC, IA, u)], [mix(c[0], b[0], u), mix(IC, IB, u)]];
  }
  function triangle(t, draw, col) {
    const fold = smooth((t - FILLED) / (FOLD - FILLED));
    const a = mixv(A, [COURT[0], GROUND], fold), b = mixv(Bv, [COURT[1], GROUND], fold), c = mixv(C, [960, NET], fold);
    const edge = (p, q, f, i) => { if (f > 0) draw.seg(p[0], p[1], mix(p[0], q[0], f), mix(p[1], q[1], f), ...col.map(v => v * i), 2.0); };
    let pen = null;
    const e1 = smooth((t - B.we.start) / (T1 - B.we.start)), e2 = smooth((t - T1) / (T2 - T1)), e3 = smooth((t - T2) / (T3 - T2));
    const sides = 1 - fold;
    edge(c, a, e1, 1.0 * sides); edge(a, b, e2, 1.0); edge(b, c, e3, 1.0 * sides);
    if (t < T1) pen = mixv(c, a, e1); else if (t < T2) pen = mixv(a, b, e2); else if (t < T3) pen = mixv(b, c, e3);
    // the fill, a row at a time from the apex down, the pen along the row it's on
    const fu = clamp01((t - T3) / (FILLED - T3)), shown = Math.floor(fu * rows), k = 1 - smooth(fold * 3);
    if (t >= T3 && k > 0) {
      for (let r = 0; r <= Math.min(shown, rows - 1); r++) {
        const y = c[1] + (r + 0.5) * ROW * (a[1] - c[1]) / (A[1] - C[1]);
        const [[x0, i0], [x1, i1]] = rowAt(y, a, b, c);
        const along = r === shown ? fu * rows - shown : 1;
        const n = 8;
        for (let s = 0; s < n && s / n < along; s++) {
          const f0 = s / n, f1 = Math.min((s + 1) / n, along), im = mix(i0, i1, (f0 + f1) / 2) * 0.55 * k;
          draw.seg(mix(x0, x1, f0), y, mix(x0, x1, f1), y, ...col.map(v => v * im), 1.6);
        }
        if (r === shown && fu < 1) pen = [mix(x0, x1, along), y];
      }
    }
    if (fu >= 1 && t < FILLED + 0.02) pen = [b[0], b[1] - ROW];
    // the net, rising as the apex comes down to its top
    if (fold > 0) edge([960, GROUND], [960, NET], smooth((fold - 0.5) * 2), 1.0);
    return pen;
  }

  // --- Tennis for Two: the ball (the Model) over the net, seen side on ---------------------------------------------
  // hit from the right, a bounce on the left, back from the left, a bounce on the right on "games"
  const SERVE = FOLD;
  const BALL = [[SERVE, 1540, 650, 0], [beat(9), 680, GROUND, 180], [beat(10), 380, 660, 110], [B.games.start, 1160, GROUND, 170]];
  function ballAt(t) {
    const k = Math.max(1, BALL.findIndex(r => t < r[0]));
    const [t0, x0, y0] = BALL[Math.min(k, BALL.length - 1) - 1], [t1, x1, y1, h] = BALL[Math.min(k, BALL.length - 1)];
    const u = clamp01((t - t0) / (t1 - t0));
    return [mix(x0, x1, u), mix(y0, y1, u) - h * 4 * u * (1 - u)];
  }
  function tennis(t, draw, col) {
    const k = 1 - smooth((t - B.games.start) / 0.2);
    draw.seg(COURT[0], GROUND, COURT[1], GROUND, ...col.map(v => v * 1.0 * k), 2.0);
    draw.seg(960, GROUND, 960, NET, ...col.map(v => v * 1.0 * k), 2.0);
    // the ball's trail, as the scope's slow phosphor kept it
    for (let i = 1; i <= 10; i++) {
      const a = ballAt(t - (i - 1) * 0.02), b = ballAt(t - i * 0.02);
      if (t - i * 0.02 < SERVE) break;
      draw.seg(...a, ...b, ...col.map(v => v * 0.4 * (1 - i / 11)), -2.4);
    }
    caption(draw, 'TENNIS FOR TWO, 1958', 960, 330, 26, col, smooth((t - SERVE) / 0.35), k);
    return ballAt(t);
  }

  // --- Pong, in the raster ----------------------------------------------------------------------------------------
  // the court turned to be seen from above: the ground the bottom wall (and the top), the net the dashed line down the
  // middle; then the paddles and a square ball, a hit on each beat, the scores the year
  const PONG = B.games.start, TURNED = PONG + 0.22;
  const WALL = [10, 146];                                      // the walls' rows, raster pixels
  const PONG_BALL = [[TURNED, 193, 120], [beat(12), 294, 52], [beat(13), 26, 116], [beat(14), 294, 76], [B.crack.start, 230, 40]];
  const pongBall = t => {
    const k = Math.max(1, PONG_BALL.findIndex(r => t < r[0]));
    const a = PONG_BALL[Math.min(k, PONG_BALL.length - 1) - 1], b = PONG_BALL[Math.min(k, PONG_BALL.length - 1)];
    const u = clamp01((t - a[0]) / (b[0] - a[0]));
    return [mix(a[1], b[1], u), mix(a[2], b[2], u)];
  };
  // block digits, three cells by five
  const DIGITS = { 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 5: ['111', '100', '111', '001', '111'],
    7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
  function digits(draw, str, x, y, cell) {
    [...str].forEach((d, n) => DIGITS[d].forEach((row, j) => [...row].forEach((on, i) => {
      if (on === '1') draw.blit({ kind: SOURCE.flat, minterm: MINTERM.copy, value: 7,
        box: [x + (n * 4 + i) * cell, y + j * cell, x + (n * 4 + i + 1) * cell, y + (j + 1) * cell] });
    })));
  }
  function pong(t, draw, col) {
    // the turn: the side-on court's lines swinging to the walls and the middle line
    const turn = smooth((t - PONG) / (TURNED - PONG));
    if (t < TURNED) {
      const bottom = mix(GROUND, WALL[1] * 6, turn), top = mix(GROUND, WALL[0] * 6, turn);
      draw.seg(COURT[0] * (1 - turn), bottom, mix(COURT[1], 1920, turn), bottom, ...col, 2.0);
      draw.seg(COURT[0] * (1 - turn), top, mix(COURT[1], 1920, turn), top, ...col.map(v => v * turn), 2.0);
      draw.seg(960, mix(GROUND, WALL[1] * 6, turn), 960, mix(NET, WALL[0] * 6, turn), ...col, 2.0);
      return mixv(ballAt(PONG), [193 * 6, 120 * 6], turn);
    }
    const out = t >= B.crack.start ? smooth((t - B.crack.start) / 0.12) : 0;
    if (out >= 1) return null;
    draw.blit({ kind: SOURCE.flat, minterm: MINTERM.copy, value: 7, box: [0, WALL[0], 320, WALL[0] + 2] });
    draw.blit({ kind: SOURCE.flat, minterm: MINTERM.copy, value: 7, box: [0, WALL[1], 320, WALL[1] + 2] });
    for (let y = WALL[0] + 4; y < WALL[1] - 2; y += 8) draw.blit({ kind: SOURCE.flat, minterm: MINTERM.copy, value: 7, box: [159, y, 161, y + 4] });
    digits(draw, '19', 160 - 12 - 28, WALL[0] + 8, 3);
    digits(draw, '72', 160 + 14, WALL[0] + 8, 3);
    const [bx, by] = pongBall(t);
    // each paddle following the ball, a little behind it
    const lag = y => Math.max(WALL[0] + 10, Math.min(WALL[1] - 10, y));
    const left = lag(pongBall(t - 0.1)[1]), right = lag(pongBall(t - 0.08)[1]);
    draw.blit({ kind: SOURCE.flat, minterm: MINTERM.copy, value: 7, box: [20, left - 8, 23, left + 8] });
    draw.blit({ kind: SOURCE.flat, minterm: MINTERM.copy, value: 7, box: [297, right - 8, 300, right + 8] });
    draw.blit({ kind: SOURCE.flat, minterm: MINTERM.copy, value: 7, box: [bx - 2, by - 2, bx + 2, by + 2] });
    return [bx * 6, by * 6];
  }

  // --- the cracktro ------------------------------------------------------------------------------------------------
  const CRACK = B.for2.start, LOGO_IN = B.crack.start;
  const LOGO = 'MODEL & THE WEAVER', LCAP = 15, LBASE = 44;
  const logo = (() => {
    const L = letters(LOGO, LCAP), x0 = 160 - L.width / 2;
    const glyphs = [];
    let x = x0;
    for (const ch of LOGO) {
      const g = letters(ch, LCAP);
      glyphs.push({ ch, x, strokes: g.strokes, width: g.width });
      x += g.width;
    }
    return glyphs;
  })();
  const AMP = logo.find(g => g.ch === '&');
  const AMP_STROKES = AMP.strokes.map(s => s.map(([x, y]) => [(AMP.x + x) * 6, (LBASE + y) * 6]));
  const SCROLL = 'SHARING IS CARING ... CARING IS REPAIRING ...', SCAP = 11, SBASE = 132;
  const scrollGlyphs = (() => {
    let x = 0;
    return [...SCROLL].map(ch => { const g = letters(ch, SCAP); const at = x; x += g.width; return { ch, x: at, ...g }; });
  })();
  // (as fast as it takes for the whole line to come on before the pictures pour in)
  const SCROLL_SPEED = (scrollGlyphs.at(-1).x + 330 - 300) / (B.then.start + 0.1 - LOGO_IN);
  // a raster letter: its strokes, thickened, over a dark shadow
  function rasterLetter(draw, strokes, x, y, value) {
    for (const [dx, dy, v] of [[1, 1, 8], [0, 0, value]]) {
      const first = draw.strokeCount();
      for (const s of strokes) for (let k = 1; k < s.length; k++) {
        for (const o of [0, 0.7]) draw.stroke(x + dx + s[k - 1][0] + o, y + dy + s[k - 1][1], x + dx + s[k][0] + o, y + dy + s[k][1]);
      }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const s of strokes) for (const [px, py] of s) { x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
      draw.blit({ kind: SOURCE.text, minterm: MINTERM.cookie, mask: MASK.sprite, value: v, first, count: draw.strokeCount() - first,
        box: [x + dx + x0 - 2, y + dy + y0 - 2, x + dx + x1 + 3, y + dy + y1 + 2] });
    }
  }
  const STARS = [...Array(90)].map((_, i) => ({ x: (i * 787.3) % 1920, y: 70 + ((i * 431.7) % 820), v: [240, 520, 1100][i % 3] }));
  function cracktro(t, draw, col) {
    const on = smooth((t - CRACK) / 0.15), off = 1 - smooth((t - B.then.start) / 0.25);
    const k = on * off;
    if (k <= 0) return null;
    // stars streaming past, three layers deep
    for (const s of STARS) {
      const x = ((s.x - s.v * (t - CRACK)) % 1920 + 1920) % 1920;
      draw.seg(x, s.y, x + s.v * 0.025, s.y, ...col.map(v => v * (s.v / 1100) * 0.7 * k), 1.4);
    }
    // the copper's bars, rolling down in on "for", swinging on the beat
    const roll = outCubic((t - CRACK) / 0.3), b = sync.beatAt(t);
    for (let i = 0; i < 7; i++) {
      const y = -20 + roll * (100 + 52 * Math.sin(b * Math.PI / 2 + i * 0.55));
      draw.blit({ kind: SOURCE.bar, minterm: MINTERM.copy, value: i % 2 ? 8 : 0, m0: [y, 5, 0, 0], box: [0, y - 5, 320, y + 5] });
    }
    // the logo, a letter at a time out from the middle on "crack", each bouncing; its ampersand the Model's
    logo.forEach((g, i) => {
      if (g === AMP) return;
      const at = LOGO_IN + Math.abs(i - logo.indexOf(AMP)) * 0.018;
      if (t < at) return;
      const bounce = -5 * Math.abs(Math.sin(b * Math.PI / 2 + i * 0.4)) * smooth((t - at) / 0.2);
      rasterLetter(draw, g.strokes, g.x, LBASE + bounce - 6 * (1 - outCubic((t - at) / 0.12)), 15);
    });
    // the scroller, on a sine, from "crack"
    const sx = 330 - SCROLL_SPEED * (t - LOGO_IN);
    if (t >= LOGO_IN) for (const g of scrollGlyphs) {
      const x = sx + g.x;
      if (x < -16 || x > 330 || g.ch === ' ') continue;
      rasterLetter(draw, g.strokes, x, SBASE + 6 * Math.sin(x * 0.045 + t * 5), 7);
    }
    // the ampersand, the Model writing it
    const amp = write(draw, AMP_STROKES, smooth((t - CRACK - 0.05) / (LOGO_IN + 0.08 - CRACK - 0.05)), col, 1.2 * off, 2.2);
    return amp;
  }

  // --- the pictures, fed ---------------------------------------------------------------------------------------------
  const FED = B.then.start, CENTRE2 = [960, 500];
  // The recap: sixteen of the film's moments, in its order, one on each eighth note from "Then" (the hats': the last
  // lands on "and"), left and right of the Model in turn, each a print as large as two fit beside it. The Model's dot is
  // the vanishing point: each print flies in from near the camera and lands on its note, is held while the other side's
  // lands, then goes away into the dot, in depth, getting smaller at a steady rate (the same share each moment, as a
  // zoom does), twisting and tipping back as it goes, so they read as going into the dot. Each swings up
  // out of the row as it goes, over the dot and down into it, the left ones clockwise and the right ones the other way:
  // a print going straight into the dot would stay behind the next to land in its place. The last two go in on "now".
  const EIGHTH0 = sync.beatAt(B.then.start), PRINT = [800, 450], GAP = 120, FOCAL = 1600;
  // (each an instant print, as hook 1's snapshot is: its picture on a white card, narrow at the top and sides, deep
  // below: album.wgsl's instant)
  const CARD = (() => { const w = PRINT[0] / (1 - 2 * 0.045); return { w, top: PRINT[1] / 2 + 0.05 * w, bottom: PRINT[1] / 2 + 0.16 * w }; })();
  const prints = RECAP_TIMES.map((_, k) => {
    const side = k % 2 ? 1 : -1, beatOf = b => sync.timeOfBeat(EIGHTH0 + k / 2 + b);
    // (the last two land late, so they go in quicker, gone as the Model sets off to draw us)
    const gone = Math.min(beatOf(1.75), B.now.end + 0.2), pull = Math.min(beatOf(0.45), gone - 0.4);
    return { k, side, land: beatOf(0), pull, gone,
      // (a print's tilt and height a little different each time, as prints are dealt)
      tilt: (side * 1.8 + 0.9 * Math.sin(k * 2.7)) * Math.PI / 180, dy: 14 * Math.sin(k * 1.9) };
  });
  const RECAP_END = prints.at(-1).gone + 0.1;
  function recap(t, draw, at) {
    let pulse = 0;
    const shown = [];
    for (const p of prints) {
      pulse += t >= p.gone ? 0.35 * Math.exp(-(t - p.gone) * 10) : 0;
      const fly = (t - (p.land - 0.16)) / 0.16;
      if (fly <= 0 || t >= p.gone) continue;
      const f = outCubic(fly), held = smooth((t - p.land) / (p.pull - p.land)), u = clamp01((t - p.pull) / (p.gone - p.pull));
      // its size on the screen as its depth gives it: in from near the camera, slowing to land on its note, drifting a
      // little nearer the Model while it's held, then away (each moment the same share smaller, gently at first)
      const s = mix(1.6, 1, f) * mix(1, 0.97, held) * Math.exp(-5.5 * u ** 1.6), z = FOCAL * (1 / s - 1);
      // where it is, unprojected: its place beside the Model swung up round the dot, ahead of its going away
      const swing = -p.side * 0.8 * Math.PI * smooth(u * 2.2), rx = p.side * (PRINT[0] / 2 + GAP / 2), ry = p.dy;
      const cx = at[0] + rx * Math.cos(swing) - ry * Math.sin(swing), cy = at[1] + rx * Math.sin(swing) + ry * Math.cos(swing);
      // turned: its own tilt, twisting the way it swings, and its top tipping back
      const twist = p.tilt - p.side * 1.1 * Math.PI * smooth(u) ** 1.3, tip = 1.1 * smooth(u * 1.3);
      const ct = Math.cos(twist), st = Math.sin(twist), cp = Math.cos(tip), sp = Math.sin(tip);
      const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => {
        const h = sy < 0 ? -CARD.top : CARD.bottom, x = sx * CARD.w / 2, y = h * cp, dz = -h * sp;
        return [cx + x * ct - y * st, cy + x * st + y * ct, z + dz];
      });
      const alpha = smooth(fly * 2.5) * (1 - smooth((u - 0.9) / 0.1));
      shown.push({ z, args: [corners, p.k, alpha, mixv([1, 1, 1], [0.55, 1.0, 0.6], 0.5 * smooth(u)), at, FOCAL, [1, 1, 1, 1]] });
    }
    // (the furthest first, so a print going away is behind those still held)
    shown.sort((a, b) => b.z - a.z).forEach(p => draw.picture(...p.args));
    return pulse;
  }
  // (the Model, laid over the prints it's drawing in, so they go into its light, not over it)
  const SHOWN = [0.45, 1.0, 0.5];
  function onTop(t, draw, at, k) {
    if (t < FED - 0.2 || t >= RECAP_END + 0.3 || k <= 0) return;
    const fade = 1 - smooth((t - RECAP_END) / 0.3), col = mixv(SHOWN, [0.62, 0.82, 1.0], smooth((t - B.and.start) / (B.now.end - B.and.start)));
    draw.glow(at[0], at[1], 60, col, 0.35 * k * fade);
    draw.glow(at[0], at[1], 18, col, 0.8 * k * fade);
    draw.glow(at[0], at[1], 7, [0.92, 1.0, 0.94], k * fade);
  }

  // --- "draws us back": the person at the keyboard, in one line -----------------------------------------------------
  // A person, filmed dancing at the keyboard by a laptop's camera (silhouette.png, a mask a frame, the outline only).
  // Without the clip, a stand-in: a figure seen from the screen, head, shoulders and arms
  // down to the keys, dancing on the beat (a nod on each, a sway every two, the shoulders and elbows in turn). Its
  // outline is found each frame (marching squares, on the masks or the stand-in's distance field), cut where it leaves
  // the frame, and drawn from the end nearest the bottom left round to the other.
  const smin = (a, b, k) => { const h = clamp01(0.5 + 0.5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); };
  const capsule = (px, py, ax, ay, bx, by, r) => {
    const pax = px - ax, pay = py - ay, bax = bx - ax, bay = by - ay;
    const h = clamp01((pax * bax + pay * bay) / (bax * bax + bay * bay));
    const ex = pax - bax * h, ey = pay - bay * h;
    return Math.sqrt(ex * ex + ey * ey) - r;          // (not Math.hypot: it's slow, and this runs 10,000 times a frame)
  };
  function figure(t) {
    const bt = sync.beatAt(t);
    const nod = 16 * Math.exp(-(bt - Math.floor(bt)) * 5), sway = 30 * Math.sin(bt * Math.PI / 2);
    const sh = 12 * Math.sin(bt * Math.PI), elb = 20 * Math.sin(bt * Math.PI * 2), cx = 960 + sway;
    const hx = cx + sway * 0.35, hy = 318 + nod, tilt = sway * 0.004, ct = Math.cos(tilt), st = Math.sin(tilt);
    return (x, y) => {
      const dx = x - hx, dy = y - hy, rx = dx * ct + dy * st, ry = -dx * st + dy * ct;
      let d = (Math.sqrt((rx / 84) ** 2 + (ry / 106) ** 2) - 1) * 84;                     // the head
      d = smin(d, capsule(x, y, cx, 400 + nod * 0.5, cx, 520, 40), 26);                    // the neck
      d = smin(d, capsule(x, y, cx - 215, 572 - sh, cx + 215, 572 + sh, 70), 34);         // the shoulders
      const qx = Math.abs(x - cx) - 140, qy = Math.abs(y - 900) - 300;
      const mx = Math.max(qx, 0), my = Math.max(qy, 0);
      d = smin(d, Math.sqrt(mx * mx + my * my) + Math.min(Math.max(qx, qy), 0) - 70, 30);   // the body
      for (const side of [-1, 1]) {
        const ex = cx + side * (318 + elb * side), ey = 865, s = side * sh;
        d = smin(d, capsule(x, y, cx + side * 250, 595 + s, ex, ey, 56), 24);              // the upper arm
        d = smin(d, capsule(x, y, ex, ey, cx + side * 150, 1140, 46), 24);                 // the forearm, to the keys
      }
      return d;
    };
  }
  const GRID = { x0: -30, y0: 40, step: 15, nx: 133, ny: 79 };
  // (the masks' grid: a cell a mask pixel, with a border of outside round them, so the outline closes along the frame)
  const SIL = silhouette && { step: 1920 / silhouette.w, nx: silhouette.w + 2, ny: silhouette.h + 2 };
  if (SIL) Object.assign(SIL, { x0: -0.5 * SIL.step, y0: -0.5 * SIL.step });
  const field = new Float32Array(Math.max(GRID.nx * GRID.ny, SIL ? SIL.nx * SIL.ny : 0));
  // the clip's mask at t, blended between its frames, as a field (negative inside); held at its ends
  function fromMasks(t) {
    const { nx, ny } = SIL, { w, h, cols, sheetW, data, fps, start, frames, beatShift = 0 } = silhouette;
    // (a clip danced to another part of the song is moved onto the bridge by whole bars)
    const tt = beatShift ? sync.timeOfBeat(sync.beatAt(t) + beatShift) : t;
    const f = Math.max(0, Math.min(frames - 1.001, (tt - start) * fps)), k = Math.floor(f), u = f - k;
    const at = (n, x, y) => data[(Math.floor(n / cols) * h + y) * sheetW + (n % cols) * w + x];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i - 1, y = j - 1;
      field[j * nx + i] = x < 0 || y < 0 || x >= w || y >= h ? 0.5 : 0.5 - ((1 - u) * at(k, x, y) + u * at(k + 1, x, y)) / 255;
    }
    return SIL;
  }
  function fromFigure(t) {
    const f = figure(t), { x0, y0, step, nx, ny } = GRID;
    // (a coarse look every fourth point first; the points between worked out only where the outline could pass, the
    // rest given the coarse look's sign. Outside along the grid's edges, so the outline closes along its foot)
    const C = 4, edgeOf = (i, j) => i === 0 || j === 0 || i >= nx - 1 || j >= ny - 1;
    for (let j = 0; j < ny; j += C) for (let i = 0; i < nx; i += C) field[j * nx + i] = edgeOf(i, j) ? 1 : f(x0 + i * step, y0 + j * step);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i % C === 0 && j % C === 0) continue;
      if (edgeOf(i, j)) { field[j * nx + i] = 1; continue; }
      const ci = Math.min(Math.round(i / C) * C, Math.floor((nx - 1) / C) * C), cj = Math.min(Math.round(j / C) * C, Math.floor((ny - 1) / C) * C);
      const near = field[cj * nx + ci];
      field[j * nx + i] = Math.abs(near) > C * step * 1.5 ? near : f(x0 + i * step, y0 + j * step);
    }
    return GRID;
  }
  function outline(t) {
    const { x0, y0, step, nx, ny } = SIL ? fromMasks(t) : fromFigure(t);
    // marching squares: each crossed edge a point; each cell joins its edges' points in pairs
    const pt = new Map(), next = new Map();
    const P = (i0, j0, i1, j1) => {
      const key = (j0 * nx + i0) * 2 + (j1 > j0 ? 1 : 0);
      if (!pt.has(key)) {
        const a = field[j0 * nx + i0], b = field[j1 * nx + i1], u = a / (a - b);
        pt.set(key, [x0 + (i0 + (i1 - i0) * u) * step, y0 + (j0 + (j1 - j0) * u) * step]);
      }
      return key;
    };
    const link = (a, b) => { (next.get(a) || next.set(a, []).get(a)).push(b); (next.get(b) || next.set(b, []).get(b)).push(a); };
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const c = (field[j * nx + i] < 0 ? 1 : 0) | (field[j * nx + i + 1] < 0 ? 2 : 0) | (field[(j + 1) * nx + i + 1] < 0 ? 4 : 0) | (field[(j + 1) * nx + i] < 0 ? 8 : 0);
      if (c === 0 || c === 15) continue;
      const top = () => P(i, j, i + 1, j), right = () => P(i + 1, j, i + 1, j + 1), bottom = () => P(i, j + 1, i + 1, j + 1), left = () => P(i, j, i, j + 1);
      const E = { 1: [[left, top]], 2: [[top, right]], 3: [[left, right]], 4: [[right, bottom]], 5: [[left, top], [right, bottom]],
        6: [[top, bottom]], 7: [[left, bottom]], 8: [[bottom, left]], 9: [[bottom, top]], 10: [[top, right], [bottom, left]],
        11: [[bottom, right]], 12: [[right, left]], 13: [[right, top]], 14: [[top, left]] }[c];
      for (const [a, b] of E) link(a(), b());
    }
    // the longest loop
    const seen = new Set();
    let best = [];
    for (const k0 of next.keys()) {
      if (seen.has(k0)) continue;
      const loop = [];
      let prev = null, k = k0;
      while (k !== undefined && !seen.has(k)) {
        seen.add(k); loop.push(pt.get(k));
        const n = next.get(k).find(m => m !== prev && !seen.has(m));
        prev = k; k = n;
      }
      if (loop.length > best.length) best = loop;
    }
    // cut where it runs along the edge of the frame (its foot, or a side the person leaves by): the longest stretch of
    // it inside the frame, from its end on the left
    const off = p => p[0] < 2 || p[0] > 1918 || p[1] < 2 || p[1] > 1078, n = best.length;
    let line = [], run = [];
    for (let i = 0, s0 = Math.max(0, best.findIndex(off)); i <= n; i++) {
      const p = best[(s0 + i) % n];
      if (i === n || off(p)) { if (run.length > line.length) line = run; run = []; } else run.push(p);
    }
    if (!line.length) return best;
    // (from the end nearest the frame's bottom left: the body's foot. From its end on the left, a hand raised out of the
    // frame put the start at the top, where the Model went to begin, and a beat later, the clip moved on, at the foot:
    // the dot went off the top and started drawing at the bottom, which didn't land well)
    const toCorner = p => Math.hypot(p[0], 1080 - p[1]);
    if (line.length > 1 && toCorner(line[0]) > toCorner(line[line.length - 1])) line.reverse();
    // (smoothed: marching squares' corners, and a mask's pixels, three times over)
    for (let pass = 0; pass < (SIL ? 3 : 1); pass++) {
      line = line.map((p, i) => i === 0 || i === line.length - 1 ? p : [(line[i - 1][0] + 2 * p[0] + line[i + 1][0]) / 4, (line[i - 1][1] + 2 * p[1] + line[i + 1][1]) / 4]);
    }
    return line;
  }
  // how much of the outline is drawn: a start on "it," that stops and fades; again on "it", round to the end on "back"
  function reveal(t) {
    if (t < B.itB.start) return [0.08 * outCubic((t - B.itA.start) / 0.22), 1 - smooth((t - B.itA.start - 0.26) / 0.12)];
    return [1 - (1 - clamp01((t - B.itB.start) / (B.back.end - B.itB.start))) ** 1.6, 1 - smooth((t - BUILD) / 0.4)];
  }
  function drawsUs(t, draw) {
    const [r, k] = reveal(t);
    const line = outline(t);
    if (k <= 0) return { pen: line[0], start: line[0] };
    let total = 0;
    for (let i = 1; i < line.length; i++) total += dist(line[i], line[i - 1]);
    let left = total * r, pen = line[0];
    for (let i = 1; i < line.length && left > 0; i++) {
      const len = dist(line[i], line[i - 1]), f = Math.min(1, left / Math.max(len, 1e-6));
      pen = mixv(line[i - 1], line[i], f);
      draw.seg(...line[i - 1], ...pen, ...PALE_BLUE.map(c => c * 1.25 * k), -2.1);
      left -= len;
    }
    // (once it's drawn, the pen goes on round it, as a vector display redraws its picture, a lap about a bar)
    if (t > B.back.end) {
      let at = total * (((t - B.back.end) / 1.8) % 1);
      for (let i = 1; i < line.length; i++) {
        const len = dist(line[i], line[i - 1]);
        if (at <= len) { pen = mixv(line[i - 1], line[i], at / len); break; }
        at -= len;
      }
    }
    return { pen, start: line[0] };
  }

  // --- the Model's way through it all, and the frame -----------------------------------------------------------------
  return {
    start, end, B, OFF,
    // the frames kept for the recap, and whether they're wanted at t: from just before they pour in
    // (each drawn off screen from a little before it, for the afterglow: in verse 1, three times the phosphor's
    // persistence; after it, a few frames, the beam's lines swept from frame to frame)
    albums: [{ times: RECAP_TIMES, lead: t => (t < sync.section('Hook').start + 0.5 ? 0.36 : 0.05) }],
    albumWanted(t) { return t >= FED - 0.5 && t < RECAP_END ? this.albums[0] : null; },
    frame(t, dt, draw, L) {
      const under = t < SQ.gone;
      const blue = smooth((t - B.and.start) / (B.now.end - B.and.start));
      const col = mixv(MODEL_GREEN, PALE_BLUE, blue);
      const beamCol = mixv(L.beam, PALE_BLUE, blue);
      const CENTRE = centre();
      let at = CENTRE, glow = smooth((t - SQ.dot0) / (SQ.gone - SQ.dot0)), raster = 0;
      // the Model drifts from where the picture went out to the triangle's apex
      if (t < B.we.start) at = mixv(CENTRE, C, smooth((t - SQ.gone) / (B.we.start - SQ.gone)));
      else if (t < FOLD) {
        const pen = triangle(t, draw, beamCol);
        at = t < FILLED ? pen || C : mixv([Bv[0], Bv[1] - ROW], [BALL[0][1], BALL[0][2]], smooth((t - FILLED) / (FOLD - FILLED)));
      } else if (t < PONG) at = tennis(t, draw, beamCol);
      else if (t < CRACK) { at = pong(t, draw, beamCol); raster = t >= TURNED ? 1 : 0; }
      else if (t < FED + 0.3) {
        const ball = pong(t, draw, beamCol);
        const amp = cracktro(t, draw, beamCol);
        raster = 1 - smooth((t - FED) / 0.25);
        if (t >= FED - 0.2) glow += recap(t, draw, CENTRE2);
        at = t < CRACK + 0.05 ? mixv(ball || AMP_STROKES[0][0], AMP_STROKES[0][0], smooth((t - CRACK) / 0.05)) : amp || AMP_STROKES[0][0];
        if (t >= FED) at = mixv(at, CENTRE2, smooth((t - FED) / 0.3));
      } else if (t < B.itA.start) {
        at = CENTRE2;
        glow += recap(t, draw, at);
        // fed, it swells; on "and now" it turns pale blue and goes to where it will begin to draw
        glow += 0.6 * smooth((t - B.pictures.end) / 0.5);
        // and on "now" it flares, a glint across it, as it turns to us
        const flare = t > B.now.start ? Math.exp(-(t - B.now.start) * 4) : 0;
        if (flare > 0.01) {
          const len = 420 * Math.sqrt(flare);
          draw.seg(at[0] - len, at[1], at[0] + len, at[1], ...PALE_BLUE.map(c => c * 0.7 * flare), 1.6);
          draw.seg(at[0], at[1] - len * 0.45, at[0], at[1] + len * 0.45, ...PALE_BLUE.map(c => c * 0.5 * flare), 1.6);
          glow += 0.8 * flare;
        }
        const go = smooth((t - B.now.end - 0.2) / (B.itA.start - B.now.end - 0.2));
        if (go > 0) at = mixv(CENTRE2, outline(B.itA.start)[0], go);
      } else {
        const d = drawsUs(t, draw);
        at = t < B.itB.start ? mixv(d.pen, d.start, smooth((t - B.itA.start - 0.26) / 0.12)) : d.pen;
        // (and to where the build begins: its picture comes back on out of the dot)
        if (t >= BUILD) at = mixv(at, next ?? CENTRE2, smooth((t - BUILD) / 0.4));
      }
      model2D(draw, at, col, Math.min(1.8, glow), t, dt);
      onTop(t, draw, at, Math.min(1.8, glow));
      if (!under) lyric(t, draw, beamCol);
      if (under) return { under, ...squeeze(t) };
      // (verse 3's lettering, left on the phosphor under the switched-off picture, gone at once)
      return { look: { rasterGain: raster, realGain: 0, film: 0, ...(t < SQ.gone + 0.05 ? { persistence: 0.004 } : {}) } };
    },
  };
}
