// Verse 3: "CPU, GPU, TPU, flops, / m-mipmaps, gigabytes, crystal clocks, / ten-ten-ten-ten-tensor, token, weight, and
// loss, / la-learn the picture, count the cost."
//
// Built so far: the line "CPU, GPU, TPU, flops" (below); "m-mipmaps" and "gigabytes", the frame the network will learn,
// halved and halved again, then as its own bytes; and "la-learn the picture", the network that learns the film live
// (learn.js, learn.wgsl). From "learn" it trains on the frames as they're drawn, the die under a moving camera, a step
// at a time on the song's clock: its picture fills the screen, from noise, chasing the frame while the camera moves and
// catching it when it settles. Its dashboard, all its own numbers, to make it clear what's happening: the frame it's
// copying and where it's still wrong, its loss falling, its count of steps, pixels, weights, milliseconds and
// operations, and its seven grids as they learn. On "count the cost", the tally. Still to come: "crystal clocks",
// "ten-ten-ten-ten-tensor", "token, weight, and loss".
//
// Its grids start as noise (started quiet, the picture comes up as a ghost, which is less interesting to watch).

import { WEIGHTS, FLOPS_PER_STEP, LEARN } from '../learn.js';
import { project, toward } from './hook.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const commas = n => Math.round(n).toLocaleString('en-GB');

export function createVerse3({ sync, hook2, letters, MODEL_GREEN, world, tokens, opts = {} }) {
  const w = (line, i) => sync.word('Verse 3', line, i);
  const V = { cpu: w(0, 0), gpu: w(0, 1), tpu: w(0, 2), flops: w(0, 3), mipmaps: w(1, 0), gigabytes: w(1, 1), crystal: w(1, 2),
    clocks: w(1, 3), ten: w(2, 0), token: w(2, 1), weight: w(2, 2), loss: w(2, 4),
    learn: w(3, 0), the1: w(3, 1), picture: w(3, 2), count: w(3, 3), the: w(3, 4), cost: w(3, 5) };
  // the stutters' syllables. "ten-ten-ten-ten-tensor, token": nine syllables evenly spaced by ear, and the vocal stem's
  // onsets agree: the eighth notes from 81.99, the stutter over the first seven (the words pinned there in the lyric's
  // timing); the others as the vocal part has them, one note held over each, the later syllables guessed
  const EIGHTH = 0.2293;
  const TEN = [...Array(7)].map((_, k) => V.ten.start + k * EIGHTH);
  const SYLLABLES = { 'm-mipmaps,': [V.mipmaps.start, V.mipmaps.start + 0.115], 'ten-ten-ten-ten-tensor,': TEN,
    'la-learn': [V.learn.start, V.learn.start + 0.23] };
  const start = V.cpu.start, end = sync.section('Bridge').lines[0].words[0].start;
  const OFF_AT = sync.bars[Math.floor(sync.barAt(end))];          // (where the bridge switches the picture off: bridge.js's OFF)
  const LEARN_AT = V.learn.start;
  // the frame halved on "m-mipmaps": the last drawn before it, grabbed; and from just before "learn", every frame as it's
  // drawn, learned
  const MIP = V.mipmaps.start, LIVE_FROM = V.loss.start;
  // steps a frame on the song's clock, eased in from none over the first second or so, so the noise holds through
  // "la-" and the city comes out of it on "picture"
  const RATE = () => opts.learnRate ?? 1.5;
  const EASE = () => 0.6;
  const steps = t => {
    const u = Math.max(0, t - LEARN_AT), T = EASE();
    return Math.floor(60 * RATE() * (u - T * (1 - Math.exp(-u / T))));
  };
  // a new network each run (the URL's seed= keeps one)
  const seed = () => opts.learnSeed ?? 1;
  const xMax = () => Math.ceil(steps(end) / 50) * 50;

  // --- "CPU, GPU, TPU, flops": the dive from the stars into the chip, and computing growing ------------------------
  // From where hook 2's rise left it (above the cloud deck, looking up at the stars, the Model beside it), the camera
  // tilts down after the Model as it dives for the city, through the deck, the smog thinned away. The Model lands, and
  // from it the city's grid becomes a chip's: a die each time the map repeats, in rows as on a wafer (city.wgsl,
  // world.wgsl's dieBlockAt). Then, the camera at three quarters so the heights read, pulling back as it grows:
  // - "CPU": round the Model one CPU's transistors rise into buildings, and the CPU is copied, ring by ring outward,
  //   8 x 4 over the die;
  // - "GPU": every building stacks up a floor at a time into a tower, the Model rising with them;
  // - "TPU": a loom. A TPU is a systolic array: numbers flow in along its rows from one side and down its columns from
  //   the other, and every crossing is a multiply and an add. So threads of light over the towers, warp (green) and weft
  //   (amber), each tower flashing as its two threads cross over it, corner to corner; the Model the shuttle;
  // - "flops": up to the wafer, every die alike.
  const N = [2 * world.mapW / world.cell, 2 * world.mapH / world.cell];   // the die, in blocks (one repeat of the plan)
  const at = (wx, wy) => [wx * world.cell, (wy - N[1]) * world.cell];     // a corner of a block of the die, in the world
  const FROM = { cam: [174.5, 2461.5, -161], yaw: 0.15, pitch: 1.2, fov: 1.4 };
  const FIRST = at(35, 13.5);                          // the middle of the first CPU (world.wgsl's DIE_FIRST)
  const MIDDLE = at(N[0] / 2, N[1] / 2);
  const LANDED = V.cpu.end - 0.15;
  const toward = (yaw, pitch) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  // the camera's keys: what it looks at, from which way, how far
  const KEYS = [
    [V.cpu.end, [FIRST[0], 3, FIRST[1]], 0.5, -0.62, 115],
    [V.gpu.start, [300, 4, -178], 0.55, -0.55, 340],
    [V.tpu.start, [MIDDLE[0], 10, MIDDLE[1] - 8], 0.62, -0.42, 430],
    [V.flops.start, [MIDDLE[0], 10, MIDDLE[1]], 0.8, -0.75, 560],
    [V.mipmaps.start, [MIDDLE[0], 0, MIDDLE[1]], 0.82, -1.05, 1150],
  ];
  function keyed(t) {
    const k = KEYS.findIndex(r => t < r[0]);
    const lerp = (a, b, u) => ({ at: mixv(a[1], b[1], u), yaw: mix(a[2], b[2], u), pitch: mix(a[3], b[3], u), dist: a[4] * Math.pow(b[4] / a[4], u) });
    if (k === 0) return lerp(KEYS[0], KEYS[0], 0);
    if (k < 0) return lerp(KEYS[KEYS.length - 1], KEYS[KEYS.length - 1], 0);
    return lerp(KEYS[k - 1], KEYS[k], smooth((t - KEYS[k - 1][0]) / (KEYS[k][0] - KEYS[k - 1][0])));
  }
  // (the learning: the camera moving in over the die while it learns, so its picture chases the frame, settling just
  // after "picture" so it catches it)
  const LEARN_KEYS = [
    [LIVE_FROM, [MIDDLE[0], 0, MIDDLE[1]], 0.82, -1.05, 1150],
    [V.picture.end + 0.2, [FIRST[0] + 30, 6, FIRST[1] + 10], 1.25, -0.7, 330],
  ];
  function learnKeyed(t) {
    const [a, b] = LEARN_KEYS, u = smooth((t - a[0]) / (b[0] - a[0]));
    return { at: mixv(a[1], b[1], u), yaw: mix(a[2], b[2], u), pitch: mix(a[3], b[3], u), dist: a[4] * Math.pow(b[4] / a[4], u) };
  }
  function dieView(t) {
    const g = t >= LIVE_FROM ? learnKeyed(t) : keyed(t), d = toward(g.yaw, g.pitch);
    const cam = g.at.map((v, i) => v - d[i] * g.dist);
    const u = clamp01((t - start) / (V.cpu.end - start));
    const tilt = smooth(u * 1.4), drop = smooth(u);
    return { cam: mixv(FROM.cam, cam, drop), yaw: mix(FROM.yaw, g.yaw, tilt), pitch: mix(FROM.pitch, g.pitch, tilt),
      fov: mix(FROM.fov, 1.0, tilt), shift: 0 };
  }
  // The Model, doing what each word says: down ahead of the camera onto the first CPU, its transistors rising round it;
  // up with the towers as they stack; then the loom's shuttle, along a row with its weft thread; up, on "flops".
  const M0 = [177, 2424, -167];
  const WEAVE = 0.012;                                  // real.wgsl's: seconds a row or a column later each thread starts
  const THREADS = 31;                                   // the loom's height, over the tallest towers
  const SHUTTLE = 13;                                   // the Model's row
  const weftX = (r, tw) => (tw / WEAVE - r) * world.cell;  // where row r's numbers have reached, tw into the weave
  const weftZ = r => (r + 0.5 - N[1]) * world.cell;
  function dieModel(t) {
    const over = [FIRST[0], 9, FIRST[1]];
    if (t < LANDED) {
      const u = smooth(clamp01((t - start) / (LANDED - start)));
      return [mix(M0[0], over[0], u), mix(M0[1], over[1], Math.pow(u, 0.7)), mix(M0[2], over[2], u)];
    }
    const up = [FIRST[0], 34, FIRST[1]];
    if (t < V.gpu.start) return over;
    const STACKED = V.gpu.start + 0.55;
    if (t < STACKED) return mixv(over, up, smooth((t - V.gpu.start) / 0.55));
    const edge = [0, THREADS, weftZ(SHUTTLE)];
    if (t < V.tpu.start) return mixv(up, edge, smooth((t - STACKED) / (V.tpu.start - STACKED)));
    const tw = t - V.tpu.start;
    const x = Math.min(Math.max(0, weftX(SHUTTLE, tw)), N[0] * world.cell);
    const across = [x, THREADS, weftZ(SHUTTLE)];
    if (t < V.flops.start) return across;
    if (t < LIVE_FROM) { const cam = dieView(t).cam; return mixv(across, mixv(across, cam, 0.5), smooth((t - V.flops.start) / 0.5)); }
    // (the learning: over the first CPU, where the camera comes to rest; but on "la-learn the picture" scanning the
    // frame, and on "count the cost" the pen that writes the tally, at its hover's depth)
    const hover = [FIRST[0] + 30, 30 + 3 * Math.sin((t - LIVE_FROM) * 3), FIRST[1] + 10];
    const at = onScreen(t);
    if (!at) return hover;
    const v = dieView(t), d = toward(v.yaw, v.pitch), depth = hover.reduce((s, x, i) => s + (x - v.cam[i]) * d[i], 0);
    return mixv(hover, unproject(v, at.xy[0], at.xy[1], depth), at.k);
  }
  // a point of the frame (frame units) in the world through the camera v, `depth` along its view, kept over the die's
  // towers (among them, they hid it)
  function unproject(v, x, y, depth, floor = 34) {
    const f = toward(v.yaw, v.pitch), r = [Math.cos(v.yaw), 0, Math.sin(v.yaw)];
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const k = Math.tan(v.fov / 2), sx = (x / 1920 * 2 - 1) * k, sy = (1 - y / 1080 * 2) * k * 9 / 16 + (v.shift ?? 0);
    const dir = f.map((c, i) => c + r[i] * sx + u[i] * sy);
    const s = dir[1] < 0 && v.cam[1] + dir[1] * depth < floor ? (v.cam[1] - floor) / -dir[1] : depth;
    return v.cam.map((c, i) => c + dir[i] * s);
  }
  // Where the Model is in the frame while it scans and writes, and how much (0: at its hover), so it does something
  // rather than float in the middle over the text. On "la-learn the picture" it scans the frame as the beam scans a
  // screen, a row on each syllable, back and forth (the network, learning the frame as it's drawn, chases its light, and
  // learns its trail a moment behind it); on "count the cost" it's the pen that writes the tally, a line a word, and
  // stays at its end, where the bridge switches the picture off round it, on the bar line just after.
  const SCAN = [...SYLLABLES['la-learn'], V.the1.start, V.picture.end];      // each row's start, and the last's end
  const ROWS = [300, 520, 740], SCAN_X = [260, 1660];
  const rowEnd = k => [SCAN_X[(k + 1) % 2], ROWS[k]];
  // (the tally's pen this frame, where it starts, and where it left off before the switch-off: frame())
  let penTip = null, penFrom = null, penLast = null;
  function onScreen(t) {
    const into = SCAN[0] - 0.26, out = V.cost.end;
    if (t < into || t >= OFF_AT + 1) return null;
    if (t < SCAN[0]) return { xy: [SCAN_X[0], ROWS[0]], k: smooth((t - into) / 0.26) };
    const k = SCAN.findLastIndex(x => x <= t);
    if (k < ROWS.length) {
      const u = (t - SCAN[k]) / (SCAN[k + 1] - SCAN[k]), from = k ? rowEnd(k - 1) : [SCAN_X[0], ROWS[0]];
      const x = mix(from[0], SCAN_X[(k + 1) % 2], smooth((u - 0.1) / 0.9)), y = mix(from[1], ROWS[k], smooth(u / 0.12));
      return { xy: [x, y], k: 1 };
    }
    const last = rowEnd(ROWS.length - 1);
    if (t < V.count.start) return { xy: mixv(last, penFrom ?? [860, 470], smooth((t - V.picture.end) / (V.count.start - V.picture.end))), k: 1 };
    if (t < out) return { xy: penTip ?? penFrom ?? [860, 470], k: 1 };
    return { xy: penLast ?? penTip ?? tallyEnd(), k: 1 };
  }
  // where the tally's pen leaves off, as the numbers will stand then (for a seek past it, before the pen has been there)
  const tallyEnd = () => tallyRows(V.cost.end, { done: steps(V.cost.end), gpuMs: () => 0 }).tip;
  // the die: spreading from where the Model lands; the seconds into each stage of its growing
  function dieAt(t) {
    return { front: Math.max(0, (t - LANDED + 0.05) * 1400), at: FIRST,
      cpu: t - LANDED, gpu: t - V.gpu.start, tpu: t - V.tpu.start };
  }
  // the loom's threads, drawn by the beam over the towers: faint, each with its numbers as a bright pulse along it
  const AMBER = [1.0, 0.6, 0.18];
  function loom(t, draw) {
    const tw = t - V.tpu.start;
    if (tw < 0) return;
    const k = smooth(tw / 0.15) * (1 - smooth((t - V.flops.start - 0.2) / 0.3));
    if (k <= 0) return;
    const W = N[0] * world.cell, z0 = weftZ(1) - 4, z1 = weftZ(35) + 4;
    const rows = [], cols = [];
    for (let k4 = 0; k4 < 4; k4++) for (let j = 0; j < 7; j++) rows.push(1 + 9 * k4 + j);
    for (let k8 = 0; k8 < 8; k8++) for (let j = 0; j < 8; j++) cols.push(1 + 10 * k8 + j);
    for (const r of rows) {
      const z = weftZ(r), x = weftX(r, tw);
      draw.seg3([0, THREADS, z], [W, THREADS, z], AMBER.map(c => c * 0.12 * k), -1.1, true);
      if (x > 0 && x < W + 40) draw.seg3([Math.max(0, x - 40), THREADS, z], [Math.min(W, x), THREADS, z], AMBER.map(c => c * 1.4 * k), -2.4, true);
    }
    for (const c of cols) {
      const x = (c + 0.5) * world.cell, zr = (tw / WEAVE - c);                // the row its numbers have reached
      draw.seg3([x, THREADS, z0], [x, THREADS, z1], MODEL_GREEN.map(v => v * 0.12 * k), -1.1, true);
      if (zr > 0 && zr < 40) {
        const zb = weftZ(Math.min(zr, 35.5)), za = weftZ(Math.max(1, zr - 5));
        draw.seg3([x, THREADS, za], [x, THREADS, zb], MODEL_GREEN.map(v => v * 1.4 * k), -2.4, true);
      }
    }
  }

  // --- the beam's lettering and lines, drawn in stroke by stroke ---------------------------------------------------
  // (returns the pen's tip: where the line being drawn has got to)
  function beam(draw, strokes, reveal, k = 1, col0 = MODEL_GREEN) {
    let total = 0;
    for (const sk of strokes) for (let i = 1; i < sk.length; i++) total += Math.hypot(sk[i][0] - sk[i - 1][0], sk[i][1] - sk[i - 1][1]);
    let left = total * reveal, tip = null;
    const col = col0.map(c => c * 1.1 * k);
    for (const sk of strokes) for (let i = 1; i < sk.length && left > 0; i++) {
      const [ax, ay] = sk[i - 1], [bx, by] = sk[i], len = Math.hypot(bx - ax, by - ay), f = Math.min(1, left / Math.max(len, 1e-6));
      draw.seg(ax, ay, ax + (bx - ax) * f, ay + (by - ay) * f, ...col, 1.3);
      tip = [ax + (bx - ax) * f, ay + (by - ay) * f];
      left -= len;
    }
    return tip;
  }
  // the Model, in the machine's flat view: the beam's own point, the pen everything is drawn with
  function model2D(draw, at, k = 1) {
    if (!at || k <= 0) return;
    draw.seg(at[0], at[1], at[0], at[1], ...MODEL_GREEN.map(c => c * 2.4 * k), 3.0);
    draw.seg(at[0], at[1], at[0], at[1], ...MODEL_GREEN.map(c => c * 0.5 * k), 12);
  }
  // (the panels' lettering, laid out once a string: most of it is the same every frame)
  const laid = new Map();
  const lay = (str, cap) => {
    const key = cap + ' ' + str;
    let L = laid.get(key);
    if (!L) { if (laid.size > 400) laid.clear(); L = letters(str, cap); laid.set(key, L); }
    return L;
  };
  function pen() {
    const strokes = [];
    return {
      strokes,
      box(x0, y0, x1, y1) { strokes.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]); },
      line(pts) { if (pts.length > 1) strokes.push(pts); },
      text(str, x0, base, cap, align = 'left') {
        const L = lay(str, cap), dx = align === 'right' ? x0 - L.width : align === 'center' ? x0 - L.width / 2 : x0;
        for (const sk of L.strokes) strokes.push(sk.map(([a, b]) => [dx + a, base + b]));
      },
      // monospace: each character centred in a cell of the same width
      mono(str, x0, base, cap) {
        const pitch = cap * 0.72;
        [...str].forEach((ch, i) => {
          if (ch === ' ') return;
          const L = lay(ch, cap), dx = x0 + i * pitch + (pitch - L.width) / 2;
          for (const sk of L.strokes) strokes.push(sk.map(([a, b]) => [dx + a, base + b]));
        });
        return str.length * pitch;
      },
    };
  }

  // --- the dashboard -----------------------------------------------------------------------------------------------
  const BAND = [24, 806, 1896, 1056];
  const FRAME_AT = [48, 852, 368, 1032], WRONG_AT = [392, 852, 712, 1032], LOSS_AT = [744, 852, 1264, 1032];
  const GRIDS = [...Array(7)].map((_, l) => [1744, 64 + l * 98, 1744 + 136, 64 + l * 98 + 76.5]);
  const COLUMN = [1620, 24, 1896, 776];
  const DECADES = 4;                                  // the loss's axis: 1 down to 0.0001
  function dashboard(t, draw, st) {
    const on = smooth((t - LIVE_FROM) / 0.25);
    const reveal = smooth((t - LIVE_FROM) / 0.6);
    const p = pen();
    p.text('THE FRAME', FRAME_AT[0], FRAME_AT[1] - 12, 13);
    p.box(...FRAME_AT);
    p.text("WHERE IT'S WRONG", WRONG_AT[0], WRONG_AT[1] - 12, 13);
    p.box(...WRONG_AT);
    // the loss, each step's, on a log scale
    const [lx0, ly0, lx1, ly1] = LOSS_AT, X = xMax();
    p.text('LOSS', lx0, ly0 - 12, 13);
    p.box(lx0, ly0, lx1, ly1);
    const yOf = loss => ly0 + (ly1 - ly0) * clamp01(-Math.log10(Math.max(loss, 1e-9)) / DECADES);
    for (let d = 1; d < DECADES; d++) { const y = ly0 + (ly1 - ly0) * d / DECADES; p.line([[lx0, y], [lx0 + 8, y]]); }
    p.text('1', lx0 + 14, ly0 + 16, 10);
    p.text('0.0001', lx0 + 14, ly1 - 6, 10);
    p.text(`STEPS 0 TO ${X}`, lx1 - 10, ly1 - 8, 10, 'right');
    const n = st.lossSteps;
    if (n > 0) {
      const pts = [], every = Math.max(1, Math.ceil(n / 160));
      for (let i = 0; i < n; i += every) pts.push([lx0 + (lx1 - lx0) * i / X, yOf(st.loss[i])]);
      pts.push([lx0 + (lx1 - lx0) * (n - 1) / X, yOf(st.loss[n - 1])]);
      p.line(pts);
      const psnr = -10 * Math.log10(Math.max(st.loss[n - 1], 1e-9));
      p.text(`${st.loss[n - 1].toFixed(4)}   ${psnr.toFixed(1)} DB`, lx1, ly0 - 12, 13, 'right');
    }
    // its numbers
    const nx = 1296, gflop = st.done * FLOPS_PER_STEP / 1e9;
    p.text(`STEP ${st.done}`, nx, 880, 17);
    p.text(`${commas(LEARN.batch)} PIXELS A STEP`, nx, 918, 15);
    p.text(`${commas(WEIGHTS)} WEIGHTS`, nx, 952, 15);
    p.text(`${st.msPerStep ? st.msPerStep.toFixed(2) : '-'} MS A STEP ON THE GPU`, nx, 986, 15);
    p.text(`${gflop.toFixed(1)} GFLOP SO FAR`, nx, 1020, 15);
    // its grids, coarse to fine
    p.text('WHAT ITS GRIDS HAVE LEARNED', COLUMN[2] - 16, 48, 12, 'right');
    GRIDS.forEach((r, l) => {
      p.box(...r);
      p.text(`${16 << l} X ${9 << l}`, r[0] - 12, r[1] + 44, 10, 'right');
    });
    beam(draw, p.strokes, reveal, on);
    return [
      { rect: BAND, kind: 4, alpha: 0.72 * on }, { rect: COLUMN, kind: 4, alpha: 0.72 * on },
      { rect: FRAME_AT, kind: 1, alpha: on }, { rect: WRONG_AT, kind: 2, alpha: on },
      ...GRIDS.map((rect, l) => ({ rect, kind: 3, level: l, alpha: on })),
    ];
  }

  // --- the fastest computer of each year, racing: from "CPU" to "flops" ------------------------------------------
  // On a log scale, the record (TOP500's number one by LINPACK from 1993; the Crays' peaks before it),
  // its years racing from 1976 as the chip grows, the axis sliding up a decade at a time to keep the head in view; the
  // milestones marked. On "flops", this machine's own speed, measured now (learn.wgsl's bench, timed each frame: on the
  // recording machine, that machine's), as a point on the chart, with the year the record was as fast.
  const RECORD = [[1976, 160e6, 'CRAY-1'], [1985, 1.9e9, 'CRAY-2'], [1993.5, 59.7e9], [1997.5, 1.068e12, 'ASCI RED: THE FIRST TERAFLOP'],
    [2000.9, 4.9e12], [2002.5, 35.86e12], [2008.5, 1.026e15, 'ROADRUNNER: THE FIRST PETAFLOP'], [2011.9, 10.51e15], [2013.5, 33.86e15],
    [2016.5, 93.01e15], [2018.5, 122.3e15], [2020.5, 415.5e15], [2022.5, 1.102e18, 'FRONTIER: THE FIRST EXAFLOP'], [2024.9, 1.742e18],
    [2025.9, 1.809e18]];
  const recordAt = y => {
    const k = RECORD.findIndex(r => r[0] > y);
    if (k <= 0) return k === 0 ? RECORD[0][1] : RECORD[RECORD.length - 1][1];
    const [y0, f0] = RECORD[k - 1], [y1, f1] = RECORD[k];
    return f0 * Math.pow(f1 / f0, (y - y0) / (y1 - y0));
  };
  // the year the record first reached f
  const yearOf = f => {
    const k = RECORD.findIndex(r => r[1] >= f);
    if (k <= 0) return RECORD[Math.max(0, k)][0];
    const [y0, f0] = RECORD[k - 1], [y1, f1] = RECORD[k];
    return y0 + (y1 - y0) * Math.log(f / f0) / Math.log(f1 / f0);
  };
  const UNITS = [[1e18, 'EXA'], [1e15, 'PETA'], [1e12, 'TERA'], [1e9, 'GIGA'], [1e6, 'MEGA']];
  const named = f => { const [u, n] = UNITS.find(([u]) => f >= u) || UNITS[4]; const v = f / u; return `${v < 10 ? v.toFixed(1) : Math.round(v)} ${n}FLOPS`; };
  const CHART = [70, 770, 1010, 1030];                   // the plot's box, frame units
  const RACE_FROM = V.cpu.end - 0.1, RACE_TO = V.flops.start;
  function chart(t, draw, st) {
    if (t < RACE_FROM) return null;
    const on = smooth((t - RACE_FROM) / 0.15) * (1 - smooth((t - V.mipmaps.start + 0.02) / 0.05));
    if (on <= 0) return null;
    const head = 1976 + 49.9 * smooth((t - RACE_FROM) / (RACE_TO - RACE_FROM));
    const mine = st.flops && t >= V.flops.start ? st.flops : 0;
    const mineK = mine ? smooth((t - V.flops.start) / 0.15) : 0;
    const [x0, y0, x1, y1] = CHART;
    // the axes: years from 1976 to just past the head (to now, once this machine is on it); six decades of speed, the
    // head near the top (and room for this machine below, once it's on)
    const yEnd = Math.max(head + 2, 1990) + mineK * Math.max(0, 2027 - Math.max(head + 2, 1990));
    const top = Math.log10(recordAt(head)) + 0.7;
    const bottom = Math.min(top - 6, mine ? mix(top - 6, Math.log10(mine) - 0.6, mineK) : top - 6);
    const X = y => x0 + (x1 - x0) * (y - 1976) / (yEnd - 1976);
    const Y = f => y1 - (y1 - y0) * (Math.log10(f) - bottom) / (top - bottom);
    const p = pen();
    p.text("THE WORLD'S FASTEST COMPUTER, YEAR BY YEAR", x0, y0 - 16, 15);
    p.line([[x0, y0], [x0, y1], [x1, y1]]);
    // the decades it shows, the thousands named
    for (let d = Math.ceil(bottom); d <= top; d++) {
      const y = Y(10 ** d);
      p.line([[x0, y], [x0 + (d % 3 === 0 ? 14 : 6), y]]);
      if (d % 3 === 0 && d >= 6 && d <= 18) p.text(named(10 ** d), x0 + 20, y + 6, 12);
    }
    for (let yr = 1980; yr <= yEnd; yr += 10) { const x = X(yr); p.line([[x, y1], [x, y1 - 6]]); p.text(`${yr}`, x, y1 + 20, 12, 'center'); }
    // the curve, to the head, clipped to the plot
    const pts = [];
    const ys = [...RECORD.map(r => r[0]).filter(y => y < head), head];
    for (const y of ys) { const f = recordAt(y), py = Y(f); if (py <= y1) pts.push([X(y), Math.max(y0, py)]); }
    p.line(pts);
    // the milestones passed
    for (const [y, f, name] of RECORD) {
      if (!name || y > head) continue;
      const px = X(y), py = Y(f);
      if (py > y1 || py < y0) continue;
      p.line([[px - 4, py - 4], [px + 4, py + 4]]); p.line([[px - 4, py + 4], [px + 4, py - 4]]);
      p.text(`${name}, ${Math.floor(y)}`, px + 10, py + 18, 12);
    }
    // the head, and its year
    if (pts.length) { const [hx, hy] = pts[pts.length - 1]; p.text(`${Math.floor(head)}`, hx + 8, hy - 10, 18); }
    // this machine
    if (mine && mineK > 0) {
      const mx = X(2026), my = Y(mine), when = yearOf(mine), wx = X(when);
      for (let x = mx; x > wx + 6; x -= 14) p.line([[x, my], [Math.max(wx, x - 7), my]]);
      p.box(mx - 5, my - 5, mx + 5, my + 5);
      p.text(`THIS MACHINE, NOW: ${named(mine)}, MEASURED`, mx - 12, my + 24, 14, 'right');
      p.text(`${Math.floor(when)}`, wx, my - 12, 14, 'center');
    }
    beam(draw, p.strokes, smooth((t - RACE_FROM) / 0.25), on);
    return { panel: [x0 - 24, y0 - 44, x1 + 24, y1 + 38], panelDim: 0.92 * on };
  }

  // --- "m-mipmaps": the frame halved, and halved again ----------------------------------------------------------------
  // The last frame drawn before the word, grabbed (it's the one the network will learn from): on "m-mipmaps" it shrinks
  // to its place in a mipmap's layout (Lance Williams, "Pyramidal parametrics", 1983), and its levels come down its
  // side, half the size each, one for each stuttered "m" and then the rest to a single pixel: each the mean of the frame's
  // pixels under it (learn.wgsl's seenLevel).
  const LEVEL0 = [0, 180, 1280, 900];
  const levelAt = l => l === 0 ? LEVEL0 : [1280, 180 + 720 * (1 - Math.pow(2, 1 - l)), 1280 + 1280 / 2 ** l, 180 + 720 * (1 - Math.pow(2, -l))];
  const LEVEL_TIMES = [0, 0, 0.115, 0.23, 0.3, 0.34, 0.38, 0.42, 0.46, 0.5].map(d => MIP + d);
  function mipmaps(t, draw) {
    const shrink = smooth((t - MIP) / 0.12);
    const insets = [{ rect: mixv([0, 0, 1920, 1080], LEVEL0, shrink), kind: 5, level: 0 }];
    const p = pen();
    for (let l = 1; l < 10; l++) {
      if (t < LEVEL_TIMES[l]) break;
      const r = levelAt(l);
      insets.push({ rect: r, kind: 5, level: l, alpha: smooth((t - LEVEL_TIMES[l]) / 0.04) });
      if (l <= 4) {
        p.box(...r);
        p.text(`${Math.max(1, LEARN.w >> l)} X ${Math.max(1, LEARN.h >> l)}`, r[2] + 14, r[1] + Math.min(28, (r[3] - r[1]) / 2 + 6), 13);
      }
    }
    if (shrink > 0.5) {
      p.box(...LEVEL0);
      p.text(`${LEARN.w} X ${LEARN.h}`, LEVEL0[0] + 14, LEVEL0[3] + 30, 13);
      p.text('MIPMAPS: THE FRAME, HALVED, AND HALVED AGAIN', LEVEL0[0] + 14, LEVEL0[1] - 22, 15);
    }
    beam(draw, p.strokes, 1, 1);
    return insets;
  }

  // --- "gigabytes": the frame as its own bytes ------------------------------------------------------------------------
  // Its red, green and blue, a byte each, in hex, every pixel's digits in its own colour so the picture shows through
  // them, the rows scrolling up as memory read out does (learn.wgsl's hexAt). And how many bytes a frame is, and a
  // second of them, at the size the film is drawing (4 bytes a pixel, as the canvas holds it).
  function bytes(t, draw) {
    const s = draw.stats(), per = s.w * s.h * 4;
    const p = pen();
    p.text(`THIS FRAME: ${commas(s.w)} X ${commas(s.h)} PIXELS, ${commas(per)} BYTES`, 960, 1036, 18, 'center');
    p.text(`60 A SECOND: ${(per * 60 / 1e9).toFixed(2)} GIGABYTES A SECOND`, 960, 1066, 14, 'center');
    beam(draw, p.strokes, smooth((t - V.gigabytes.start) / 0.2), 1);
    return [{ rect: [0, 0, 1920, 1008], kind: 6, level: (t - V.gigabytes.start) * 70 }];
  }

  // --- the lyric, as tokens -------------------------------------------------------------------------------------------
  // Each word as Whisper's tokenizer cut it when it heard the song (tokens.json), a box to each token and its
  // number under it, monospace; a space a token starts with marked; his green, hers amber, theirs together in turn. A
  // token at a time as the word's sung, a stutter's at its syllables: its repeated tokens, a model stuck in a loop.
  const TOKEN_CAP = 24;
  const lineTokens = tokens.lines.map((ws, li) => ws.map((tw, k) => {
    const word = sync.section('Verse 3').lines[li].words[k];
    const syl = SYLLABLES[tw.text];
    // a stutter's tokens a syllable each (a hyphen with the syllable before it; past the last syllable known, on its
    // heels), others across the word
    let n = -1;
    return tw.tokens.map((tk, j) => {
      let at;
      if (syl) {
        if (tk.text !== '-') n++;
        const kk = Math.max(0, n);
        at = (kk < syl.length ? syl[kk] : syl[syl.length - 1] + 0.035 * (kk - syl.length + 1)) + (tk.text === '-' ? 0.035 : 0);
      } else at = word.start + j * Math.min(0.06, Math.max(0.12, word.end - word.start) / tw.tokens.length);
      return { ...tk, at, voice: tw.voice === 'both' ? (j % 2 ? 'her' : 'him') : tw.voice };
    });
  }).flat());
  const VOICE = { him: MODEL_GREEN, her: [1.0, 0.6, 0.18] };
  // a line of tokens, laid out (x of each box and its width), centred on x
  function layTokens(toks, cap) {
    const pitch = cap * 0.72, pad = cap * 0.35, gap = cap * 0.22;
    let x = 0;
    const boxes = toks.map(tk => { const n = tk.text.replace(/^ /, '').length, w = Math.max(1, n) * pitch + 2 * pad + (tk.text.startsWith(' ') ? pitch * 0.6 : 0); const b = { x, w }; x += w + gap; return b; });
    return { boxes, width: x - gap, pitch, pad };
  }
  function drawTokens(draw, toks, cx, base, cap, t, k = 1) {
    const L = layTokens(toks, cap), x0 = cx - L.width / 2;
    let tip = null;
    toks.forEach((tk, i) => {
      if (t < tk.at) return;
      const on = smooth((t - tk.at) / 0.05), b = L.boxes[i], x = x0 + b.x;
      const p = pen();
      p.box(x, base - cap - L.pad, x + b.w, base + L.pad);
      let tx = x + L.pad;
      if (tk.text.startsWith(' ')) {
        // the space it starts with: a little open box low in the cell
        p.line([[tx, base - cap * 0.25], [tx, base], [tx + L.pitch * 0.45, base], [tx + L.pitch * 0.45, base - cap * 0.25]]);
        tx += L.pitch * 0.6;
      }
      p.mono(tk.text.replace(/^ /, ''), tx, base, cap);
      p.text(`${tk.id}`, x + b.w / 2, base + L.pad + cap * 0.62, cap * 0.42, 'center');
      tip = beam(draw, p.strokes, on, k, VOICE[tk.voice]) || tip;
    });
    return tip;
  }
  // the line being sung, along the top
  function lyric(t, draw) {
    const li = lineTokens.findLastIndex(l => l.length && t >= l[0].at - 0.05);
    if (li < 0) return;
    drawTokens(draw, lineTokens[li], 960, 80, TOKEN_CAP, t);
  }

  // --- "crystal clocks": the quartz in the machine, and its clock, now -------------------------------------------
  // A watch crystal: quartz cut as a tuning fork, that rings 32,768 times a second (2^15: halved fifteen times, a tick a
  // second), shown slowed, the Model riding the tip of a tine. Then the clock it keeps: this machine's, now, to the
  // millisecond (real time, literally), the Model its point.
  const FORK = { x: 560, base: 760, top: 400, tine: 30, gap: 30 };
  // the fork's outline: up the outside of the left tine, round its tip, down its inside to the crotch, round it, up the
  // right tine and down its outside, each tine bent out and in (in turn, as a fork rings) the more the higher up it is
  function forkOutline(t) {
    const swing = 18 * Math.sin(2 * Math.PI * 8 * (t - V.crystal.start));    // 32,768 Hz shown 4,096 times slower
    const neck = FORK.base - 110, h = neck - FORK.top, w = FORK.tine, g = FORK.gap / 2;
    const bend = (y, side) => side * swing * ((neck - y) / h) ** 2;
    const edge = (x, side, down) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) { const u = down ? 1 - i / 10 : i / 10, y = neck - h * u; pts.push([x + bend(y, side), y]); }
      return pts;
    };
    const arc = (cx, cy, r, a0, a1) => [...Array(9)].map((_, i) => { const a = a0 + (a1 - a0) * i / 8; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    const lx = FORK.x - g - w, rx = FORK.x + g + w;
    forkOutline.tip = [FORK.x + g + w / 2 + bend(FORK.top, 1), FORK.top - w / 2];
    return [
      ...edge(lx, -1, false), ...arc(FORK.x - g - w / 2 + bend(FORK.top, -1), FORK.top, w / 2, Math.PI, 2 * Math.PI).slice(1),
      ...edge(FORK.x - g, -1, true).slice(1), ...arc(FORK.x, neck, g, Math.PI, 0).slice(1),
      ...edge(FORK.x + g, 1, false).slice(1), ...arc(FORK.x + g + w / 2 + bend(FORK.top, 1), FORK.top, w / 2, Math.PI, 2 * Math.PI).slice(1),
      ...edge(rx, 1, true).slice(1), [rx, FORK.base], [lx, FORK.base], [lx, neck],
    ];
  }
  function crystal(t, draw) {
    const p = pen();
    p.line(forkOutline(t));
    // its can, and the two leads out of it
    const c0 = FORK.x - 110, c1 = FORK.x + 110, cy0 = FORK.top - 40, cy1 = FORK.base + 20, r = 50;
    const round = (cx, cy, a0) => [...Array(7)].map((_, i) => { const a = a0 + Math.PI / 2 * i / 6; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    p.line([...round(c1 - r, cy0 + r, -Math.PI / 2), ...round(c1 - r, cy1 - r, 0), ...round(c0 + r, cy1 - r, Math.PI / 2),
      ...round(c0 + r, cy0 + r, Math.PI), [c1 - r, cy0]]);
    p.line([[FORK.x - 30, cy1], [FORK.x - 30, cy1 + 110]]);
    p.line([[FORK.x + 30, cy1], [FORK.x + 30, cy1 + 110]]);
    p.text('QUARTZ, CUT AS A TUNING FORK', FORK.x, FORK.top - 100, 18, 'center');
    p.text('32,768 VIBRATIONS A SECOND: 2 TO THE 15TH', FORK.x, FORK.top - 70, 14, 'center');
    p.text('(SHOWN 4,096 TIMES SLOWER)', FORK.x, cy1 + 150, 12, 'center');
    const tip = beam(draw, p.strokes, smooth((t - V.crystal.start + 0.05) / 0.35), 1);
    // (the Model, once the fork's drawn, rides the tip of its right tine)
    return smooth((t - V.crystal.start - 0.3) / 0.1) > 0 ? forkOutline.tip : tip;
  }
  const pad2 = n => String(n).padStart(2, '0');
  function clock(t, draw) {
    const now = new Date(), ms = String(now.getMilliseconds()).padStart(3, '0');
    const hms = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
    const p = pen();
    // HH:MM:SS, the point (the Model), mmm: twelve cells, centred
    const cx = 1330, base = 600, cap = 80, pitch = cap * 0.72, x0 = cx - 6 * pitch;
    p.text("THIS MACHINE'S CLOCK, NOW", cx, base - cap - 50, 18, 'center');
    p.mono(hms, x0, base, cap);
    p.mono(ms, x0 + 9 * pitch, base, cap);
    const xPoint = x0 + 8.5 * pitch;
    const months = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
    p.text(`${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`, cx, base + 70, 22, 'center');
    beam(draw, p.strokes, smooth((t - V.clocks.start) / 0.25), 1);
    return [xPoint, base - 4];
  }

  // --- "ten-ten-ten-ten-tensor": the network's grids, stacked a layer a "ten" -------------------------------------
  // The network that will learn the picture, made now (from this run's seed: its numbers noise): its seven grids, coarse
  // to fine, each a layer landing on the stack on its syllable, the Model drawing it round; the tensor named on "tensor".
  const LAYERS = [[0], [1], [2], [3], [4], [5], [6]];               // a grid a syllable
  const card = l => [380 + 92 * l, 560 - 64 * l, 380 + 92 * l + 640, 560 - 64 * l + 360];
  const landed = l => TEN[LAYERS.findIndex(g => g.includes(l))] + 0.06 * LAYERS.find(g => g.includes(l)).indexOf(l);
  function tensor(t, draw, spread = 0) {
    const insets = [], p = pen();
    let tip = null;
    for (let l = 0; l < 7; l++) {
      const at = landed(l);
      if (t < at) break;
      const drop = 1 - smooth((t - at) / 0.08);
      let r = card(l).map((v, i) => v - (i % 2 ? 60 * drop : 0));
      if (spread > 0) r = mixv(r, mosaic(l), smooth(spread));
      insets.push({ rect: r, kind: 7, level: l, alpha: 1 - drop });
      const q = pen();
      q.box(...r);
      q.text(`${16 << l} X ${9 << l}`, r[2] + 10, r[1] + 22, 13);
      tip = beam(draw, q.strokes, smooth((t - at) / 0.12), 1) || tip;
    }
    if (t >= TEN[6] && spread <= 0) {
      p.text('THE TENSOR: 7 GRIDS, 1,572,768 NUMBERS', 960, 1010, 20, 'center');
      beam(draw, p.strokes, smooth((t - TEN[6]) / 0.2), 1);
    }
    return { insets, tip };
  }
  // ... and on "weight", spread into a field: the seven grids and the small network's 579
  const mosaic = l => { const c = l % 4, r = Math.floor(l / 4); return [40 + c * 470, 150 + r * 440, 40 + c * 470 + 440, 150 + r * 440 + 248]; };
  function weights(t, draw) {
    const s = clamp01((t - V.weight.start) / 0.2);
    const { insets } = tensor(t, draw, s);
    const r = mosaic(7);
    insets.push({ rect: r, kind: 8, alpha: smooth((t - V.weight.start - 0.1) / 0.1) });
    const p = pen();
    p.box(...r);
    p.text('ITS SMALL NETWORK: 579', r[0] + 10, r[3] + 26, 13);
    p.text(`WEIGHTS: ${commas(WEIGHTS)}, AT RANDOM, TO BE LEARNED`, 960, 1010, 20, 'center');
    const tip = beam(draw, p.strokes, smooth((t - V.weight.start) / 0.35), 1);
    return { insets, tip };
  }

  // --- "count the cost": the tally, a line a word ----------------------------------------------------------------
  // (written by the Model, the pen: each line over most of its word, then the pen across to the next line's start)
  function tallyRows(t, st) {
    const rows = [[V.count, `${commas(st.done)} STEPS`], [V.the, `${commas(st.gpuMs())} MS ON THE GPU`],
      [V.cost, `${(st.done * FLOPS_PER_STEP / 1e9).toFixed(1)} BILLION FLOATING-POINT OPERATIONS`]];
    let tip = null;
    const out = rows.map(([wd, str], i) => {
      const p = pen();
      p.text(str, 960, 470 + i * 70, 34, 'center');
      const next = rows[i + 1]?.[0].start ?? V.cost.end, done = wd.start + 0.85 * (next - wd.start);
      const reveal = clamp01((t - wd.start) / (done - wd.start));
      const first = p.strokes[0][0], lastSk = p.strokes[p.strokes.length - 1], last = lastSk[lastSk.length - 1];
      return { strokes: p.strokes, reveal, first, last, from: wd.start, done, next };
    });
    out.forEach((r, i) => {
      if (t >= r.from && t < r.done) tip = strokeTip(r.strokes, r.reveal);
      else if (t >= r.done && t < r.next) tip = out[i + 1] ? mixv(r.last, out[i + 1].first, smooth((t - r.done) / (r.next - r.done))) : r.last;
    });
    if (t >= V.cost.end) tip = out[2].last;
    return { rows: out, tip, first: out[0].first };
  }
  // where a stroke drawn so far has got to (beam's tip, without drawing)
  function strokeTip(strokes, reveal) {
    let total = 0;
    for (const sk of strokes) for (let i = 1; i < sk.length; i++) total += Math.hypot(sk[i][0] - sk[i - 1][0], sk[i][1] - sk[i - 1][1]);
    let left = total * reveal, tip = strokes[0][0];
    for (const sk of strokes) for (let i = 1; i < sk.length && left > 0; i++) {
      const [ax, ay] = sk[i - 1], [bx, by] = sk[i], len = Math.hypot(bx - ax, by - ay), f = Math.min(1, left / Math.max(len, 1e-6));
      tip = [ax + (bx - ax) * f, ay + (by - ay) * f];
      left -= len;
    }
    return tip;
  }
  function tally(t, draw, st, T) {
    if (t < V.count.start) return [];
    const on = smooth((t - V.count.start) / 0.15);
    for (const r of T.rows) if (r.reveal > 0) beam(draw, r.strokes, r.reveal, on);
    return [{ rect: [300, 400, 1620, 640], kind: 4, alpha: 0.6 * on }];
  }

  // The die, drawn: hook 2's last moment of the night over verse 3's camera and Model, the city become a chip
  function dieFrame(t, draw) {
    // (its trail short while it writes, or it would draw over the tally's words)
    const writing = t >= V.count.start - 0.1 && t < V.cost.end + 0.2;
    const r = hook2.frame(hook2.end - 1e-3, draw, { now: t, view: dieView, model: dieModel, lyric: false, floods: false,
      trail: { n: writing ? 6 : 40, dt: 0.012 }, emph: 2.2 });
    // (below the cloud the smog thins away, so the die shows clear)
    const clear = smooth((t - start - 0.2) / 0.5);
    // (and the plaza and its spheres are hook 2's: gone)
    const wh = r.verse2.whitted;
    // (from so high the wet road, the moon's shadows and the sky's occlusion are too small to see: skipped, 12 ms at
    // 4K; the die is dry)
    return { ...r, haze: r.haze * mix(1, 0.15, clear), die: { ...dieAt(t), unshadowed: true },
      verse2: { ...r.verse2, murk: r.verse2.murk.map((m, i) => (i < 2 ? m * (1 - clear) : m)),
        line2: { ...r.verse2.line2, rain: r.verse2.line2.rain * (1 - clear), wetAt: 1e6 },
        whitted: { ...wh, glass: [0, 0, 0, 0], mirror: [0, 0, 0, 0], plaza: [1, 1, 0, 0] } } };
  }

  return {
    start, end, V,
    // a line of tokens as this verse letters them, for the build's reprise of its words: [{ text, id, at, voice }]
    tokenLine: (draw, toks, cx, base, t, k = 1) => drawTokens(draw, toks, cx, base, TOKEN_CAP, t, k),
    // the moment whose frame is held to be shown or learned at t, so the player draws it first after a seek (null: none
    // held; the learning grabs its own, every frame)
    learnGrab: t => (t >= MIP && t < LIVE_FROM ? MIP : null),
    // where the Model is on the screen (frame units), for the bridge to switch the picture off round it: from "cost" on,
    // the end of the tally it has written
    modelScreen: t => {
      if (t >= V.cost.end) return penLast ?? tallyEnd();
      const v = dieView(t), m = dieModel(t);
      return project(v, m.map((x, i) => x - v.cam[i]));
    },
    // (the learning depends on every frame since it began)
    warmFrom: t => (t >= LIVE_FROM && t < end ? LIVE_FROM - 0.05 : null),
    // { real } for a frame of the world, { look } over the frame's look (o.hold: the network held as it is, no steps
    // taken and none undone, for the cold open's rewind, where the film's clock runs backwards)
    frame(t, draw, o = {}) {
      const st = draw.learnState();
      if (t < MIP) {
        const real = dieFrame(t, draw);
        loom(t, draw);
        lyric(t, draw);
        // (the GPU's speed measured from just before "flops", for the chart; the last frame before "m-mipmaps" grabbed)
        if (t >= V.flops.start - 0.5) draw.learn({ bench: true, grab: MIP, grabNow: t >= MIP - 0.1 });
        const panel = chart(t, draw, st);
        return { real: panel ? { ...real, panel } : real };
      }
      if (t < LIVE_FROM) {
        if (t < V.token.start || t >= V.weight.start) lyric(t, draw);
        const net = { seed: seed(), noise: opts.learnNoise ?? 1, steps: 0 };
        if (t < V.gigabytes.start) { draw.learn({ insets: mipmaps(t, draw), base: 1, gain: 1 }); return { look: { realGain: 0 } }; }
        if (t < V.crystal.start) { draw.learn({ insets: bytes(t, draw), base: 1, gain: 1 }); return { look: { realGain: 0 } }; }
        if (t < TEN[0]) {
          const tip = crystal(t, draw);
          model2D(draw, t >= V.clocks.start ? mixv(tip, clock(t, draw), smooth((t - V.clocks.start - 0.15) / 0.25)) : tip);
          return { look: { realGain: 0 } };
        }
        // (the network made here, from this run's seed, is the one that learns: the same numbers)
        if (t < V.token.start) {
          const { insets, tip } = tensor(t, draw);
          model2D(draw, tip);
          draw.learn({ ...net, insets, base: 1, gain: 1 });
          return { look: { realGain: 0 } };
        }
        if (t < V.weight.start) {
          const ls = lineTokens.slice(0, 3);
          let tip = null;
          ls.forEach((l, i) => { tip = drawTokens(draw, l, 960, 430 + i * 130, 26, t) || tip; });
          draw.type({ text: 'THE LYRIC, AS WHISPER READ IT', x: 960, y: 250, cap: 22, color: [0.75, 0.8, 0.75], tracking: 0.2, align: 'center',
            alpha: smooth((t - V.token.start) / 0.08) });
          model2D(draw, tip);
          draw.learn({ ...net, insets: [], base: 1, gain: 1 });
          return { look: { realGain: 0 } };
        }
        const { insets, tip } = weights(t, draw);
        model2D(draw, tip);
        draw.learn({ ...net, insets, base: 1, gain: 1 });
        return { look: { realGain: 0 } };
      }
      // the learning: the die drawn but not shown, each frame grabbed for the network to learn from (the tally's pen
      // worked out first: the Model is it)
      const T = tallyRows(t, st);
      penTip = T.tip; penFrom = T.first;
      if (t >= V.cost.end && t < OFF_AT) penLast = T.tip;
      const real = dieFrame(t, draw);
      lyric(t, draw);
      const insets = [...dashboard(t, draw, st), ...tally(t, draw, st, T)];
      // (learnBench: that many steps every frame, for timing one)
      const n = o.hold ? st.done : opts.learnBench ? st.done + opts.learnBench : steps(t);
      draw.learn({ seed: seed(), noise: opts.learnNoise ?? 1, grab: LIVE_FROM, grabNow: true, steps: n,
        gain: 1, cover: 0, insets });
      return { real, look: { realGain: 0 } };
    },
  };
}
