// The build: "Point, line, triangle, blit, / ex-or, mask it, flip the bit, / CPU, GPU, TPU, flops, / mipmaps,
// petabytes, and over-clocks!", then a chopped vocal over four bars of snare roll into the drop. The light does verse 1
// again, real this time, in the neon canyon in the rain; then it takes hold of the world's clock.
//
// - "Point,": the picture comes back on out of the Model's dot, the way the bridge switched it off (a dot, a line, the
//   picture): the canyon at night, in the rain, the Model pale blue in it.
// - "line, triangle,": it draws them in the air, light painted, as a long exposure would hold them, and fills the
//   triangle a scanline at a time, top to bottom, as the beam filled the sphere's faces in verse 1.
// - "blit,": the triangle turning, and a copy of it laid on every sixteenth note, each sent off up the avenue and
//   frozen as it was then (the blitter's bobs, verse 1): a tunnel of triangles twisting away up the canyon.
// - "ex-or, mask it, flip the bit": what verse 1's blitter did to the raster, done to the city's own picture (final.wgsl's
//   bits): the XOR pattern bursting out from the Model; the triangle cutting the frame, outside it dark; bit 7 flipped
//   top to bottom, then on "bit" every bit, the night a negative.
// - "CPU, GPU, TPU, flops, mipmaps, petabytes,": it shoots off up the tunnel, through every triangle, the camera
//   chasing it, and loops up at the canyon's end.
// - "and over-clocks!": the world's clock comes up (a panel the beam draws), and the Model swoops down to it and takes
//   its knob on its beam. A still view up the canyon, so the motion is the city's own: as it drags the knob up the dial
//   (2x, 4x, 8x) the city races, the light trails streaming, the windows going on and off, the signals cycling, the
//   rain drawn out into streaks. Then, faster still, cuts on the half beat and the sixteenth. On the crash before
//   the drop, back at the controls, it slams the clock to zero: the rain's streaks shrink to beads hanging in the air.
//   Only the camera moves now: it dives through the hanging rain to one drop, the city in it upside down, the Model's
//   light flaring beyond it, the lens focused on the drop. The frozen instant the film opens on. The drop lets it go,
//   back to 1x: real time.
//
// One clock drives the world (the rain, the traffic, the neon, the Model's own flight): `clock(t)`, the song's time
// until "over-clocks", then run at `rate(t)`. The camera's shutter is the song's: the rain's streaks and the Model's trail
// are what the world did in a moment of the song's time, so they lengthen as the clock speeds up and hang as dots and a
// held stroke of light when it stops.

import { project, toward } from './hook.js';
import { PALE_BLUE } from './bridge.js';
import { osd, osdCounter } from '../osd.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const outCubic = x => 1 - (1 - clamp01(x)) ** 3;
const outBack = x => { x = clamp01(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const len3 = a => Math.hypot(a[0], a[1], a[2]);
const look = (from, to) => {
  const d = sub(to, from), h = Math.hypot(d[0], d[2]);
  return [Math.atan2(d[0], -d[2]), Math.atan2(d[1], h)];
};

export function createBuild({ sync, hook2, verse3, tokens, letters, opts = {} }) {
  const w = (line, i) => sync.word('Build', line, i);
  const B = {
    point: w(0, 0), line: w(0, 1), triangle: w(0, 2), blit: w(0, 3),
    xor: w(1, 0), mask: w(1, 1), it: w(1, 2), flip: w(1, 3), the: w(1, 4), bit: w(1, 5),
    cpu: w(2, 0), gpu: w(2, 1), tpu: w(2, 2), flops: w(2, 3),
    mipmaps: w(3, 0), peta: w(3, 1), and: w(3, 2), over: w(3, 3),
  };
  const ROLL = sync.bars[Math.round(sync.barAt(B.over.end + 0.2))];          // the roll's first bar
  const BAR = sync.bars[Math.round(sync.barAt(ROLL)) + 1] - ROLL;
  const DROP = sync.bars[Math.round(sync.barAt(ROLL)) + 4];                   // four bars of it: the drop
  const BEAT = BAR / 4, SIXTEENTH = BEAT / 4;
  const STOP = sync.bars[Math.round(sync.barAt(ROLL)) + 3];                   // the roll's last bar: paused
  const start = B.point.start - 0.02, end = DROP + 2.5;

  // --- the world's clock ---------------------------------------------------------------------------------------------
  // 1x until the Model has the knob (just before the roll), then up 1.2 octaves a bar to the crash (about 19x), slammed to
  // 0 there, held, and 1x again from the drop. Its time is summed in a table (a millisecond a step), so a still of any
  // moment is the same as played.
  const OC = B.over.start, GRAB = ROLL - 0.25, UP = 1.2;
  const PEAK = 2 ** (UP * (STOP - GRAB) / BAR);
  function rate(t) {
    if (t < GRAB) return 1;
    if (t < STOP) return 2 ** (UP * (t - GRAB) / BAR);
    if (t < DROP) return PEAK * (1 - outCubic((t - STOP) / 0.12));
    return 1;
  }
  const STEP = 1e-3, N = Math.ceil((end + 1 - OC) / STEP) + 2, TABLE = new Float64Array(N);
  TABLE[0] = OC;
  for (let i = 1; i < N; i++) { const a = OC + (i - 1) * STEP; TABLE[i] = TABLE[i - 1] + STEP * (rate(a) + rate(a + STEP)) / 2; }
  const clock = t => {
    if (t <= OC) return t;
    const f = (t - OC) / STEP, i = Math.min(N - 2, Math.floor(f));
    return TABLE[i] + (TABLE[i + 1] - TABLE[i]) * (f - i);
  };
  // the camera's shutter: what the world does in a 30th of a second of the song's time, as a share of its own 30th
  const shutter = t => (clock(t) - clock(t - 1 / 30)) * 30;

  // --- the light painting ---------------------------------------------------------------------------------------------
  // The canyon (the avenue at x 160), a little above the road, looking up it to the north; the triangle stood across it
  // 12 units ahead, its apex where the Model is on "Point," (just above the middle of the frame).
  const CAM_A = [160, 2.6, -49];
  const PLANE = -61;
  const TA = [160, 3.37, PLANE], TB = [161.68, 0.45, PLANE], TC = [158.32, 0.45, PLANE];
  const G = [160, (TA[1] + TB[1] + TC[1]) / 3, PLANE];                         // its middle, where it turns
  // it turns on its upright axis from "blit", a sixth of a turn a beat (the apex, where the Model is, stays put), so each
  // copy is laid a little further round
  const spinAt = t => (t < B.blit.start ? 0 : (sync.beatAt(t) - sync.beatAt(B.blit.start)) * Math.PI / 3);
  const turned = (p, a, z = PLANE) => {
    const dx = p[0] - G[0];
    return [G[0] + dx * Math.cos(a), p[1], z + dx * Math.sin(a)];
  };
  const corners = (a, z = PLANE) => [TA, TB, TC].map(p => turned(p, a, z));
  // the copies: one on each sixteenth from "blit" until "flip", sent up the avenue to the canyon's end, evenly spaced
  const COPIES = [];
  for (let q = Math.ceil(sync.beatAt(B.blit.start) * 4 - 0.25); ; q++) {
    const at = sync.timeOfBeat(q / 4);
    if (at >= B.flip.start) break;
    if (at >= B.blit.start - 0.03) COPIES.push(at);
  }
  const GAP = (PLANE + 126) / COPIES.length;                                     // to z -126, where the canyon opens
  const FILL = 0.42;                                                              // the scanlines' sweep, seconds

  // --- the Model ------------------------------------------------------------------------------------------------------
  // On the light painting it's the pen: at the apex on "Point,", along the base's right edge on "line,", round the rest
  // on "triangle,", then riding the apex as the triangle turns. From "CPU" it shoots off up the tunnel through every
  // triangle's middle and laps the canyon: up the avenue low, up and over at its end, back high, down again at this end
  // (a stadium in the canyon's own plane, 80 units long), its own clock's 40 units a second.
  const LAP = { south: -46, north: -126, low: G[1], high: G[1] + 2 * 9.4, r: 9.4 };
  const STRAIGHT = LAP.south - LAP.north, PERIM = 2 * STRAIGHT + 2 * Math.PI * LAP.r;
  const SPEED = 40;
  function onLap(s) {
    s = ((s % PERIM) + PERIM) % PERIM;
    const mid = (LAP.low + LAP.high) / 2;
    let p;
    if (s < STRAIGHT) p = [0, LAP.low, LAP.south - s];
    else if (s < STRAIGHT + Math.PI * LAP.r) {
      const a = (s - STRAIGHT) / LAP.r;                           // round the north end, from the bottom up
      p = [0, mid - LAP.r * Math.cos(a), LAP.north - LAP.r * Math.sin(a)];
    } else if (s < 2 * STRAIGHT + Math.PI * LAP.r) p = [0, LAP.high, LAP.north + (s - STRAIGHT - Math.PI * LAP.r)];
    else {
      const a = (s - 2 * STRAIGHT - Math.PI * LAP.r) / LAP.r;     // round the south end, from the top down
      p = [0, mid + LAP.r * Math.cos(a), LAP.south + LAP.r * Math.sin(a)];
    }
    // (weaving a little across the avenue, twice a lap)
    return [160 + 1.2 * Math.sin(2 * Math.PI * s / PERIM * 2), p[1], p[2]];
  }
  // how far round the lap at time W: from the apex's place on the straight at "CPU", eased off the mark
  const LAUNCH = B.cpu.start, EASE = 0.3;
  const S0 = LAP.south - PLANE;
  const lapS = W => S0 + SPEED * (W - LAUNCH - EASE * (1 - Math.exp(-(W - LAUNCH) / EASE)));
  const W_STOP = clock(STOP + 0.2);                                             // (the clock stopped: after the slam)

  // the Model's place at song time t on the light painting (world time = song time there)
  function painting(t) {
    const L0 = B.line.start, L1 = L0 + 0.22, T0 = B.triangle.start, T1 = T0 + 0.2, T2 = T1 + 0.2;
    if (t < L0) return TA;
    if (t < L1) return mixv(TA, TB, smooth((t - L0) / (L1 - L0)));
    if (t < T0) return TB;
    if (t < T1) return mixv(TB, TC, smooth((t - T0) / (T1 - T0)));
    if (t < T2) return mixv(TC, TA, smooth((t - T1) / (T2 - T1)));
    return turned(TA, spinAt(t));
  }
  // the Model on the light painting and its lap, at time W (the song's: the clock runs at 1x till it's at the controls)
  function model(W) {
    if (W < LAUNCH) return painting(W);
    const p = onLap(lapS(W)), from = painting(LAUNCH);
    // (off the apex and down onto the tunnel's axis over its first few tenths)
    return mixv(from, p, 1 - Math.exp(-(W - LAUNCH) / 0.12));
  }
  // At the controls: on "over-clocks" it swoops up out of the canyon to hover a little ahead of the camera high over the
  // city (the overclock seen from above, the roads going from moving cars to a blurred fuzz of lights filling the
  // streets), on the left, where its beam reaches the clock's knob; it
  // stays there, bobbing on the song's time (it works the clock: it isn't in its time), till the stop holds it too.
  const CONTROL = { from: [191.5, 52, -6], to: [192, 50, -10], at: [201.8, 5, -48.4], fov: 1.1 };
  // a point of the frame (x, y frame units) `dist` along a view from `cam` towards `at`, in the world
  const frameAt = (cam, at, fov, x, y, dist) => {
    const [yaw, pitch] = look(cam, at), k = Math.tan(fov / 2);
    const fwd = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], right = [Math.cos(yaw), 0, Math.sin(yaw)];
    const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
    const sx = (x / 1920 * 2 - 1) * k, sy = (1 - y / 1080 * 2) * k * 9 / 16;
    return cam.map((c, i) => c + dist * (fwd[i] + right[i] * sx + up[i] * sy));
  };
  const POST = frameAt(CONTROL.to, CONTROL.at, CONTROL.fov, 640, 560, 7.5);
  // Paused, it alone still moves (it isn't in the world's time): it dives from its post down into the canyon, to hang
  // just beyond one drop of the hanging rain.
  const DIVE0 = STOP + 0.3, ARRIVE = DROP - 0.65, ORBIT0 = DROP - 0.6;
  const AT_DROP = [159.42, 5.3, -38.4];
  const bezier = (P, u) => { const v = 1 - u; return P[0].map((_, i) => v * v * v * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u * u * u * P[3][i]); };
  function modelAt(t) {
    if (t < OC) return model(t);
    const at = add(POST, [0, 0.12 * Math.sin(Math.min(t, STOP) * 2.6), 0]);
    if (t < GRAB) return mixv(model(t), at, smooth((t - OC) / (GRAB - OC)));
    if (t < DIVE0) return at;
    return bezier([at, [176, 48, -20], [160.5, 26, -31], AT_DROP], smooth((t - DIVE0) / (ARRIVE - DIVE0)));
  }

  // --- the cameras --------------------------------------------------------------------------------------------------
  // the light painting: still, drifting in a little; then riding after the Model up the tunnel, stopping short of the
  // canyon's end to watch it go up and over
  const viewA = t => {
    const u = smooth((t - start) / (B.cpu.start - start));
    const cam = [CAM_A[0] + 0.25 * Math.sin(t * 0.7), CAM_A[1] + 0.1 * Math.sin(t * 0.9), CAM_A[2] - 1.6 * u];
    const [yaw, pitch] = look(cam, [160, 2.15, PLANE - 30]);
    return { cam, yaw, pitch, fov: 1.1, shift: 0 };
  };
  // (riding just over the tunnel behind it as it shoots off, the triangles passing under; stopping short of the
  // canyon's end to watch it loop up and come back over)
  const LOOP_UP = (() => { let t = B.cpu.start; while (model(t)[2] > LAP.north && t < OC) t += 0.01; return t; })();
  const viewB = t => {
    const m = model(clock(t)), from = viewA(B.cpu.start);
    // (as it loops up at the far end, the camera rises and falls back with it, so the loop's top stays in view)
    const up = smooth((t - LOOP_UP + 0.25) / 0.7);
    const ride = [160.6, 4.4 + 8 * up, Math.max(-113, m[2] + 8) + 13 * up];
    const k = smooth((t - B.cpu.start) / 0.35);
    const cam = mixv(from.cam, ride, k);
    const [yaw, pitch] = look(cam, m);
    return { cam, yaw: mix(from.yaw, yaw, k), pitch: mix(from.pitch, Math.min(0.55, pitch), k), fov: 1.15, shift: 0 };
  };
  // At the controls: a still view from high over the low blocks east of the towers, looking down over the city's grid
  // of streets, the towers along its left, easing in a little, the Model on the left above the clock's panel.
  const FAST = ROLL + 2 * BAR;                                                  // the cuts from here
  const controlView = t => {
    const cam = mixv(CONTROL.from, CONTROL.to, smooth((t - OC) / (FAST - OC)));
    const [yaw, pitch] = look(cam, CONTROL.at);
    return { cam, yaw, pitch, fov: CONTROL.fov, shift: 0 };
  };
  // the fast cuts' views: each a place, where it looks, and a short drift along its own line
  const RIGS = [
    { cam: [160.9, 1.0, -36], at: [160, 9, -100], fov: 1.15 },                 // 0 low at this end, up the canyon
    { cam: [161.0, 36, -142], at: [160, 7, -82], fov: 1.0 },                   // 1 high over the far end, down it
    { cam: [158.8, 0.8, -88], at: [160, 19, -78], fov: 1.25 },                 // 2 low in the canyon, looking up
    { cam: [161.6, 7, -70], at: [159, 9.5, -96], fov: 1.1 },                   // 3 up among the signs
    { cam: [160, 4.5, -134], at: [160, 9, -62], fov: 1.1 },                    // 4 the far end, back down it
    { cam: [160.2, 1.6, -52], at: [160, 1.5, -126], fov: 0.9 },                // 5 down the tunnel's axis
  ];
  // the cuts: each half beat for the bar before the pause; the views in turn
  const CUTS = [], ORDER = [0, 1, 2, 5, 4, 3, 0, 2];
  for (let k = 0; FAST + k * BEAT / 2 < STOP - 0.02; k++) CUTS.push(FAST + k * BEAT / 2);
  const rigView = (t, k, since) => {
    const r = RIGS[ORDER[k % ORDER.length]], d = sub(r.at, r.cam), n = len3(d);
    const cam = add(r.cam, d.map(x => x / n * since * 3));
    const [yaw, pitch] = look(cam, r.at);
    return { cam, yaw, pitch, fov: r.fov, shift: 0 };
  };
  // The pause: a VCR's, the city paused and the screen looking paused, while the camera still moves within it. On the
  // roll's last bar the Model slams the clock to zero, in the controls' view: the picture paused as a tape's is, the cars'
  // streams shrinking back to the cars. Then the camera follows the Model's dive into the canyon, through the hanging
  // rain, and swings round one drop, closing in on it, the city in it changing as it goes round, a thing a paused tape
  // can't do: the frozen instant the film opens on. The drop is Whitted's glass sphere, moved and made water (traced as
  // the plaza's was: the city refracted through it); a long lens, close, focused on it. Then "play" on the drop.
  const LOOK_ON = (() => { const d = [0, 0.17, -3.3], n = len3(d); return d.map(x => x / n); })();   // up the canyon
  const FROZEN = (() => {
    const cam = add(AT_DROP, [-0.4, -0.3, 3.3]);
    return { cam, drop: [...add(cam, LOOK_ON.map(x => x * 0.16)), 0.016] };
  })();
  // round the drop: from over it, looking down at it and the stopped street under it, a little to the side, 1.1 units
  // off, down and round to the frame the film opens on (level, up the canyon, 0.16 off)
  const EL = Math.asin(LOOK_ON[1]);
  const orbitAt = u => {
    const az = mix(0.3, 0, u), el = mix(-0.95, EL, u), d = 1.1 * Math.pow(0.16 / 1.1, u);
    const f = [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
    return { cam: sub(FROZEN.drop.slice(0, 3), f.map(x => x * d)), f, d };
  };
  const diveView = t => {
    if (t < DIVE0) return controlView(FAST);
    // after it, the camera over the low blocks and down into the canyon, looking at it, and at the drop as it comes
    const u = smooth((t - DIVE0 - 0.05) / (ORBIT0 - DIVE0 - 0.05)), o = orbitAt(0);
    const cam = bezier([CONTROL.to, [183, 50, -14], [161.5, 24, -24], o.cam], u);
    const m = modelAt(t), at = mixv(mixv(CONTROL.at, m, smooth((t - DIVE0) / 0.2)), add(o.cam, o.f), smooth((t - ORBIT0 + 0.3) / 0.3));
    const [yaw, pitch] = look(cam, at);
    return { cam, yaw, pitch, fov: mix(CONTROL.fov, 0.75, u), shift: 0 };
  };
  // (its aim eased over up to 0.3 s, the window narrowing to nothing at either end, so it starts from the controls' view
  // and ends on the drop exactly, its turn begun a little before the Model goes: locked on the Model as it shot off its
  // post, the view snapped 43 degrees in a tenth of a second)
  const AIM_EASE = opts.diveEase ?? 0.25;
  const viewPaused = t => {
    if (t < DIVE0 - AIM_EASE) return controlView(FAST);
    if (t < ORBIT0) {
      const v = diveView(t), w = Math.min(AIM_EASE, t - DIVE0 + AIM_EASE, ORBIT0 - t);
      if (w <= 0) return v;
      let x = 0, y = 0, z = 0;
      for (let i = -8; i <= 8; i++) {
        const k = 0.5 + 0.5 * Math.cos(Math.PI * i / 8), d = diveView(t + w * i / 8);
        x += k * Math.sin(d.yaw) * Math.cos(d.pitch); y += k * Math.sin(d.pitch); z += k * Math.cos(d.yaw) * Math.cos(d.pitch);
      }
      return { ...v, yaw: Math.atan2(x, z), pitch: Math.atan2(y, Math.hypot(x, z)) };
    }
    const o = orbitAt(smooth((t - ORBIT0) / (DROP - 0.05 - ORBIT0)));
    const [yaw, pitch] = look(o.cam, add(o.cam, o.f));
    return { cam: o.cam, yaw, pitch, fov: mix(0.75, 0.55, smooth((t - ORBIT0) / 0.4)), shift: 0, dist: o.d };
  };
  // the drop: hanging, and from the drop falling as a drop does (its own clock's), out of the frame
  const dropAt = W => { const f = Math.max(0, W - W_STOP); return [FROZEN.drop[0], FROZEN.drop[1] - 12 * f, FROZEN.drop[2], FROZEN.drop[3]]; };
  function view(t) {
    if (t < B.cpu.start) return viewA(t);
    if (t < OC) return viewB(t);
    if (t < FAST) return controlView(t);
    if (t < STOP) {
      let k = 0;
      while (k + 1 < CUTS.length && CUTS[k + 1] <= t) k++;
      return rigView(t, k, t - CUTS[k]);
    }
    if (t < DROP) return viewPaused(t);
    return viewPaused(DROP - 0.05);
  }
  // when the view is the controls' (the clock's panel and the Model's hold on it seen)
  const atControls = t => t >= OC && (t < FAST || (t >= STOP && t < DIVE0));
  const screenOf = (v, p) => project(v, sub(p, v.cam));

  // --- drawing --------------------------------------------------------------------------------------------------------
  // a stroke of light in the air, and its reflection in the wet road under it (dimmer, wider, as the ripples smear it)
  function paint(draw, a, b, col, width = -2.2, wet = 0.22) {
    draw.seg3(a, b, col, width, true, 0, 0, true);
    if (wet > 0 && a[1] > 0 && b[1] > 0) draw.seg3([a[0], -a[1], a[2]], [b[0], -b[1], b[2]], col.map(c => c * wet), width * 2.6, false, 0, 0, true);
  }
  const C = (k) => PALE_BLUE.map(c => c * k);

  // the triangle as light: its edges as far as drawn, and from "triangle" its scanlines, filled top to bottom
  function triangle(draw, pts, edges, fill, k) {
    const [a, b, c] = pts;
    const along = (p, q, f) => mixv(p, q, clamp01(f));
    if (edges > 0) paint(draw, a, along(a, b, edges), C(1.5 * k));
    if (edges > 1) paint(draw, b, along(b, c, edges - 1), C(1.5 * k));
    if (edges > 2) paint(draw, c, along(c, a, edges - 2), C(1.5 * k));
    if (fill <= 0) return;
    // rows a fifth of a unit apart across the triangle as it stands (in its own plane), each as bright as the light
    // Gouraud would give it between its corners (the apex brightest)
    const ys = pts.map(p => p[1]), top = Math.max(...ys), bot = Math.min(...ys), sweep = top - (top - bot) * fill;
    for (let y = top - 0.1; y > bot; y -= 0.2) {
      if (y < sweep) break;
      const xs = [];
      for (let i = 0; i < 3; i++) {
        const p = pts[i], q = pts[(i + 1) % 3];
        if ((p[1] <= y && q[1] > y) || (q[1] <= y && p[1] > y)) xs.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      }
      if (xs.length !== 2) continue;
      const lit = 0.25 + 0.4 * (y - bot) / (top - bot);
      paint(draw, [Math.min(...xs), y, a[2]], [Math.max(...xs), y, a[2]], C(lit * k * (y - sweep < 0.3 && fill < 1 ? 2.2 : 1)), -1.5, 0.12);
    }
  }

  // (keep: how much of each triangle is left, by where it stands up the avenue: the drop's, as the Model goes through
  // them; 1, all of it)
  function drawPainting(t, draw, keep = () => 1) {
    if (t < B.line.start) return;
    const L0 = B.line.start, T0 = B.triangle.start;
    const edges = t < T0 ? clamp01((t - L0) / 0.22) : 1 + clamp01((t - T0) / 0.4) * 2;
    const fill = smooth((t - (T0 + 0.4)) / FILL);
    const k0 = keep(PLANE);
    if (k0 > 0) triangle(draw, corners(spinAt(t)), edges, fill, k0);
    // the copies, each sent up the avenue in a tenth of a second and frozen as it was when laid
    COPIES.forEach((at, k) => {
      if (t < at) return;
      const z = PLANE - GAP * (k + 1) * outCubic((t - at) / 0.1), kz = keep(z);
      if (kz > 0) triangle(draw, corners(spinAt(at), z), 3, 1, (0.9 - 0.4 * k / COPIES.length) * kz);
    });
  }

  // the Model: its point, its glow, and its trail, the path it took over the last third of a second while it flies
  function drawModel(t, draw) {
    if (opts.hideModel) return;
    const p = modelAt(t);
    draw.seg3(p, p, C(4.2), -4.2);
    draw.seg3(p, p, C(0.7), -12.5);
    draw.seg3(p, p, C(0.16), -34);
    draw.seg3(p, p, C(0.5), 0.09);
    if (t < LAUNCH || t > GRAB + 0.5) return;
    const span = 0.37, n = 26;
    let prev = p;
    for (let k = 1; k <= n; k++) {
      const q = modelAt(Math.max(LAUNCH, t - span * k / n));
      if (len3(sub(q, prev)) < 1e-3) continue;
      paint(draw, prev, q, C(1.7 * (1 - (k - 0.5) / n) ** 1.5), -2.4, 0.18);
      prev = q;
    }
  }

  // --- the lyric, each word in the style it had the first time ------------------------------------------------------
  // Verse 1's words light painted: written into the air where the camera sees them as they're sung, in the beam's
  // letters, along the foot of the frame, the pen brightest; each line gone as the next begins. Verse 3's words as verse 3
  // set them, Whisper's tokens along the top (tokens.json), hers amber.
  const shout = text => text.toUpperCase().replace(/[^A-Z0-9 ]/g, '');
  const lettered = text => (shout(text) === 'EXOR' ? 'XOR' : shout(text));
  const LINES = sync.section('Build').lines.slice(0, 2).map(l => l.words);
  const CAP = 46, BASE = 1000;
  const placed = LINES.map((ws, li) => {
    const space = letters(' ', CAP).width, laid = ws.map(wd => ({ wd, text: lettered(wd.text), ...letters(lettered(wd.text), CAP) }));
    let x = 960 - (laid.reduce((a, l) => a + l.width, 0) + space * (laid.length - 1)) / 2;
    return laid.map(l => { const at = x; x += l.width + space; return { ...l, x: at, line: li }; });
  });
  // a point of the frame (x, y frame units) as seen at song time `when`, `dist` along the view, in the world
  const into = (when, dist) => {
    const v = view(when), k = Math.tan(v.fov / 2), cy = Math.cos(v.pitch), sp = Math.sin(v.pitch);
    const fwd = [Math.sin(v.yaw) * cy, sp, -Math.cos(v.yaw) * cy], right = [Math.cos(v.yaw), 0, Math.sin(v.yaw)];
    const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
    return (x, y) => {
      const sx = (x / 1920 * 2 - 1) * k, sy = (1 - y / 1080 * 2) * k * 9 / 16;
      return v.cam.map((c, i) => c + dist * (fwd[i] + right[i] * sx + up[i] * sy));
    };
  };
  const WORDS = placed.flat().map(p => {
    const when = p.wd.start + 0.02, at = into(when, 9);
    return { ...p, strokes3: p.strokes.map(s => s.map(([x, y]) => at(p.x + x, BASE + y))) };
  });
  // the tokens, each as its word is sung, a word's spread over it
  const TOKENS = (tokens?.build || []).map((ws, li) => ws.map((tw, k) => {
    const word = sync.section('Build').lines[li + 2].words[k];
    return tw.tokens.map((tk, j) => ({ ...tk, voice: tw.voice === 'both' ? (j % 2 ? 'her' : 'him') : tw.voice,
      at: word.start + j * Math.min(0.06, Math.max(0.12, word.end - word.start) / tw.tokens.length) }));
  }).flat());
  function tokenLyric(t, draw) {
    if (!verse3 || t >= ROLL + 0.3) return;
    const li = TOKENS.findLastIndex(l => l.length && t >= l[0].at - 0.05);
    if (li < 0) return;
    verse3.tokenLine(draw, TOKENS[li], 960, 80, t, 1 - smooth((t - ROLL) / 0.25));
  }
  function lyric(t, draw) {
    for (const p of WORDS) {
      if (t < p.wd.start) continue;
      const next = p.line === 0 ? B.xor.start : B.cpu.start;
      const gone = smooth((t - next + 0.05) / 0.12);
      const k = 1 - gone;
      if (k <= 0) continue;
      const reveal = (t - p.wd.start) / Math.min(0.3, Math.max(0.12, p.wd.end - p.wd.start));
      let total = 0;
      for (const s of p.strokes3) for (let i = 1; i < s.length; i++) total += len3(sub(s[i], s[i - 1]));
      let left = total * clamp01(reveal), pen = null;
      for (const s of p.strokes3) for (let i = 1; i < s.length && left > 0; i++) {
        const a = s[i - 1], b = s[i], L = len3(sub(b, a)), f = Math.min(1, left / Math.max(L, 1e-6));
        const e = mixv(a, b, f);
        paint(draw, a, e, C(1.1 * k), -1.7, 0.15);
        left -= L;
        pen = e;
      }
      if (pen && reveal < 1) draw.seg3(pen, pen, C(2.6 * k), -2.8);
    }
  }

  // --- "over-clocks": the world's clock, a panel the beam draws -----------------------------------------------------
  const PANEL = { x: 96, y: 772, w: 560, h: 220 };
  const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  function drawClock(t, draw, v) {
    // (gone as the camera dives from the controls: the frozen frame is the film's first, as it will be seen then)
    const on = smooth((t - OC) / 0.3) * (1 - smooth((t - DIVE0) / 0.12));
    if (on <= 0) return null;
    const { x, w, h } = PANEL, y = PANEL.y + 40 * (1 - smooth((t - OC) / 0.3));
    const strokes = [];
    const box = (x0, y0, x1, y1) => strokes.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]);
    const text = (str, x0, base, cap, right = false) => {
      const L = letters(str, cap), dx = right ? x0 - L.width : x0;
      for (const st of L.strokes) strokes.push(st.map(([a, b]) => [dx + a, base + b]));
    };
    box(x, y, x + w, y + h);
    text('CLOCK', x + 24, y + 42, 20);
    const r = rate(t);
    text(`X ${r < 10 ? r.toFixed(2) : r.toFixed(1)}`, x + w - 24, y + 42, 26, true);
    // the rate's dial: stopped, then an octave a step, 1, 2, 4, 8, 16, 32
    const dx0 = x + 24, dx1 = x + w - 24, dy = y + 92, step = (dx1 - dx0) / 6;
    strokes.push([[dx0, dy], [dx1, dy]]);
    for (let k = 0; k <= 6; k++) {
      const px = dx0 + step * k;
      strokes.push([[px, dy - 8], [px, dy + 8]]);
      text(k ? `${2 ** (k - 1)}` : '0', px, dy + 30, 12, false);
    }
    const knob = dx0 + step * (r < 1 ? r : 1 + Math.min(5, Math.log2(r)));
    text(`THE WORLD  ${fmt(clock(t))}`, x + 24, y + 160, 17);
    text(`THE SONG   ${fmt(t)}`, x + 24, y + 194, 17);
    let total = 0;
    for (const st of strokes) for (let i = 1; i < st.length; i++) total += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]);
    let left = total * smooth((t - OC) / 0.4);
    const col = C(1.1 * on);
    for (const st of strokes) for (let i = 1; i < st.length && left > 0; i++) {
      const [ax, ay] = st[i - 1], [bx, by] = st[i], L = Math.hypot(bx - ax, by - ay), f = Math.min(1, left / Math.max(L, 1e-6));
      draw.seg(ax, ay, ax + (bx - ax) * f, ay + (by - ay) * f, ...col, 1.3);
      left -= L;
    }
    if (left > -1e-3) {
      draw.seg(knob, dy - 14, knob, dy + 14, ...C(2.2 * on), 2.4);
      draw.seg(knob, dy, knob, dy, ...C(2.4 * on), 4.5);
      // the Model's hold on it, its beam from its point to the knob, while the view is the controls'
      const m = atControls(t) && t >= GRAB - 0.1 ? screenOf(v, modelAt(t)) : null;
      if (m && !opts.hideModel) {
        const k = smooth((t - GRAB + 0.1) / 0.12) * on;
        for (let j = 0; j < 12; j++) {
          const a = mixv(m, [knob, dy], j / 12), b = mixv(m, [knob, dy], (j + 1) / 12);
          draw.seg(...a, ...b, ...C(1.8 * k * (1 - 0.4 * j / 12)), 1.6);
        }
      }
    }
    return { panel: [x - 14, y - 14, x + w + 14, y + h + 14], panelDim: 0.85 * on };
  }

  // --- "ex-or, mask it, flip the bit": the frame's own bits (final.wgsl) ---------------------------------------------
  function bits(t, v) {
    if (t < B.xor.start || t >= B.cpu.start) return {};
    const m = screenOf(v, modelAt(t)) || [960, 540];
    const beat = sync.beatAt(t);
    const out = { xorFx: [1500 * outCubic((t - B.xor.start) / 0.22), m[0], m[1], 30], flipFx: [0, 0, beat * 60, beat * 30] };
    if (t >= B.mask.start) {
      // the triangle as it stands, seen, grown about its middle: three quarters of the way on "mask", home on "it"
      const size = 1.9 * (t < B.it.start ? 0.75 * outCubic((t - B.mask.start) / (B.it.start - B.mask.start))
        : 0.75 + 0.25 * outBack((t - B.it.start) / 0.16));
      const pts = corners(0).map(p => screenOf(v, p) || [960, 540]);
      const g = [0, 1].map(i => (pts[0][i] + pts[1][i] + pts[2][i]) / 3);
      const s = pts.map(p => [g[0] + (p[0] - g[0]) * size, g[1] + (p[1] - g[1]) * size]);
      out.maskA = [...s[0], ...s[1]];
      out.maskB = [...s[2], 1, 0];
    }
    // "flip": the picture inside it a negative, wiped top to bottom; "bit": every bit, the triangle let go, the whole
    // night a negative
    if (t >= B.flip.start) out.flipFx[0] = 1080 * outCubic((t - B.flip.start) / 0.12);
    if (t >= B.bit.start) { out.flipFx[1] = 1; out.maskB = [0, 0, 0, 0]; }
    return out;
  }

  // --- paused, as a VCR paused a tape (final.wgsl's vcr) ---------------------------------------------------------------
  // The heads reading the same stretch of tape again and again, a little off its track: the picture jumping a line or
  // two (a field and the other in turn, and further on the roll's hits), a wide band of static near the top where the
  // heads cross from one track to the next, flickering and jumping field by field as they strobe over the same stretch,
  // the last lines dragged sideways where they switch, the tape's grain over all of it; and the machine's own lettering,
  // large and grainy, in the corner, PAUSE; its counter held at 0:01:59, as the cold open first shows it, so the two
  // match exactly. On "play" (the drop) the static rolls off the bottom and it says PLAY a moment.
  const OSD = { x: 96, y: 172, px: 10 };
  function paused(t, draw, withOsd = true) {
    if (t < STOP + 0.08 || t > DROP + 1.4) return null;
    const on = smooth((t - STOP - 0.08) / 0.04), off = smooth((t - DROP) / 0.25);
    const fieldNo = Math.floor(t * 60);
    const field = fieldNo % 2 ? 1.2 : -1.2;
    const hit = sync.envelope('snare', t, 28) + 0.6 * sync.envelope('tom', t, 28);
    // (the static's pattern a field at a time, counted round two seconds: the shaders' hash loses its precision past
    // a few hundred)
    const vcr = [on * (1 - off), field + 3.2 * hit, fieldNo % 120, 92 + 1100 * off];
    if (withOsd && t < DROP) {
      osd(draw, '‖ PAUSE', OSD.x, OSD.y, OSD.px, on);
      // (the tape's counter, held at the frozen instant, as the cold open first shows it: the frames the same)
      osdCounter(draw, DROP - 0.05, OSD, on);
    }
    else if (withOsd) osd(draw, '▶ PLAY', OSD.x, OSD.y, OSD.px, 1 - smooth((t - DROP - 1.0) / 0.3));
    return vcr[0] > 0 ? vcr : null;
  }

  // --- the frame ----------------------------------------------------------------------------------------------------
  // the picture switched back on out of the Model's dot on "Point,": the dot a line, the line the picture
  const ON = B.point.start;
  function switchOn(t, dot) {
    if (t >= ON + 0.3) return null;
    const sx = mix(0.004, 1, clamp01((t - ON) / 0.08) ** 2);
    const sy = mix(0.004, 1, clamp01((t - ON - 0.1) / 0.18) ** 2);
    return { squeeze: [sx, sy, ...dot], squeezeGain: Math.min(10, Math.sqrt(1 / (sx * sy))) };
  }
  const DOT = screenOf(view(ON), TA);

  return {
    // (the build hands over to the drop on "play": drop.js carries on from its last frame with what's below)
    start, end: DROP, B, clock, rate, model: modelAt, dot: DOT, DROP, STOP, ROLL, OC, W_STOP, AT_DROP,
    // the frozen frame's view, the raindrop as it falls from it, the light painting as it stands then, the VCR's "play"
    held: () => viewPaused(DROP - 0.05), dropAt, painting: (draw, keep) => drawPainting(DROP - 1e-3, draw, keep),
    vcr: (t, draw) => paused(t, draw),
    OSD, FROZEN,
    // (o.view: a camera of its own, the cold open's in the frozen instant, and o.focus how much of the lens's focus on the
    // drop is kept (0: pulled out to the world), and o.share the share of the frame the city's traced at while it's blurred;
    // o.osd false: without the VCR's lettering, the cold open's rewind, which has its own)
    frame(t, dt, draw, L, o = {}) {
      const v = o.view ?? view(t), W = clock(t);
      const viewOf = () => v;
      // the city as hook 2 left it (the neon dystopia in the rain), seen through this scene's camera, its clock ours
      const base = hook2.frame(hook2.end - 1e-3, draw, { view: viewOf, now: W, model: () => modelAt(t), bare: true, lyric: false, floods: false });
      drawModel(t, draw);
      drawPainting(t, draw);
      lyric(t, draw);
      tokenLyric(t, draw);
      const panel = drawClock(t, draw, v);
      // (on "Point," the dot the bridge left: the Model in the flat view, until the picture's back round it)
      const on = switchOn(t, DOT);
      if (on) {
        const k = 1 - smooth((t - ON - 0.12) / 0.15);
        draw.glow(DOT[0], DOT[1], 60, [0.62, 0.82, 1.0], 0.35 * k);
        draw.glow(DOT[0], DOT[1], 16, [0.62, 0.82, 1.0], 0.8 * k);
        draw.glow(DOT[0], DOT[1], 6, [0.92, 0.97, 1.0], k);
      }
      const v2 = base.verse2;
      // (from the stop, the plaza's glass sphere is the raindrop by the lens, water; and the Model's light flares in the
      // lens, which is focused on the drop: the city behind it out of focus, the more so the closer it's come)
      const frozen = t >= STOP;
      const drop = dropAt(W);
      const whitted = frozen ? { ...v2.whitted, glass: drop, orbs: [0, v2.whitted.orbs[1], v2.whitted.orbs[2], opts.dropIor ?? 1.33] } : v2.whitted;
      const m = modelAt(t), ms = frozen ? screenOf(v, m) : null;
      let dof = null;
      if (t >= ORBIT0 - 0.3) {
        const ds = screenOf(v, drop), dist = len3(sub(drop, v.cam));
        const blur = Math.min(26, 3.2 / dist) * smooth((t - ORBIT0 + 0.3) / 0.3) * (1 - smooth((W - W_STOP) / 0.25)) * (o.focus ?? 1);
        if (ds && blur > 0.4) dof = [...ds, drop[3] / dist / Math.tan(v.fov / 2) * 960 * 1.02, blur];
      }
      // (close to the drop, all but the drop out of focus: the city traced at a share of the frame and scaled up to it,
      // where tracing all of it in full only to blur it cost 4 to 5 ms at 4K)
      // (at half the frame while the drop's traced on its own, real.wgsl's DROP; 0.7 without)
      // (o.most: the most of the frame it's traced at, the cold open's under its tape)
      const share = Math.min(dof && !opts.dropFull ? o.share ?? mix(1, opts.dropShare ?? (opts.dropPass === false ? 0.7 : 0.5), smooth((dof[3] - 2) / 4)) : 1, o.most ?? 1);
      const vcr = paused(t, draw, o.osd !== false);
      // (verse 2's night, moonless: hook 2's moon gone down, so no light pass, as in verse 2's streets)
      const night = hook2.sunAt(hook2.start - 1);
      // (from "over-clocks", the time-lapse: the rooms' lights going on and off with the clock, the cars' lights a long
      // exposure of a quarter of a second of the song's time, and the smog over the towers thinned, so the streets show
      // from above)
      const lapse = t >= OC;
      const real = { ...base, ...v, worldTime: W, sun: toward(night.az, night.el), sunPower: 20, moon: 0, moonDisc: [0, 0, 0, 0],
        verse2: { ...v2, model: m, power: opts.hideModel ? 0 : 30, color: PALE_BLUE, rainShutter: shutter(t), whitted,
          windowsFrom: lapse ? OC : 0, glitch: [v2.glitch[0], v2.glitch[1], lapse ? W - clock(t - 0.25) : 0, 0],
          murk: lapse ? v2.murk.map((x, i) => (i === 1 ? x * 0.3 : x)) : v2.murk } };
      return { real, look: { ...bits(t, v), ...(on || {}), ...(panel || { panel: undefined, panelDim: 0 }),
        ...(ms ? { flare: [...ms, 1] } : {}), ...(dof ? { dof } : {}), ...(vcr ? { vcr } : {}),
        ...(share < 0.999 ? { realScale: share } : {}) } };
    },
  };
}
