// The drop: no words, the loudest drums, the bass and the percussion. Seven bars from the crash after the roll
// (1:59.8): four, a second crash (2:07.1), three more with a chopped vocal, then final hook 1.
//
// - "▶ PLAY", on the crash: the frozen instant the film opens on, let go. The raindrop by the lens falls out of the
//   frame and the focus comes back to the canyon; the rain falls again and the cars drive. The Model bolts up the
//   canyon, low, through the light painting's triangles (each flaring as it goes through, then gone), and its trail is a
//   wall of light, as a light cycle's is (Tron, 1982): filled with scanlines as the build's triangle was, and doubled in
//   the wet road.
// - The bars: it races the streets as a light cycle does, turning square at the junctions on the beat, a block an
//   eighth note, boxing in a block of towers in a spiral: east, south, west, north, ever tighter. The city dances: the
//   bass as it's played, sent out from the Model as sound is from a speaker, each block leaping as a note reaches it
//   (real.wgsl's danceLift). A cut a bar: a crane over the junction as it turns, a low chase as it turns again, then
//   straight down from above, the spiral drawn.
// - The second crash: the city of cities. The Model goes up out of the spiral, and the camera falls after it towards the
//   tower the spiral boxed in: on its roof the city again, 7.4 times smaller, and on that one's roof the city again, and
//   so on (real.wgsl's tracePortal): the city goes on for ever, a level deeper with each surge of the bass.
//
// The world's clock carries on from the build's, at 1x: real time.

import { project, toward } from './hook.js';
import { PALE_BLUE } from './bridge.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const len3 = a => Math.hypot(a[0], a[1], a[2]);
const look = (from, to) => {
  const d = sub(to, from), h = Math.hypot(d[0], d[2]);
  return [Math.atan2(d[0], -d[2]), Math.atan2(d[1], h)];
};
const C = k => PALE_BLUE.map(c => c * k);

export function createDrop({ sync, build, hook2, opts = {} }) {
  const DROP = build.DROP;
  const first = Math.round(sync.barAt(DROP));
  const BARS = [...Array(8)].map((_, k) => sync.bars[first + k]);   // the drop's seven, and final hook 1's first
  const CRASH = BARS[4];
  const start = DROP, end = BARS[7];
  const EIGHTH = (BARS[2] - BARS[1]) / 8;

  // the world's clock: the build's, at 1x again from "play"
  const W1 = build.clock(DROP + 1.5);
  const worldAt = t => (t < DROP + 1.5 ? build.clock(t) : W1 + (t - DROP - 1.5));

  // --- the Model's race ------------------------------------------------------------------------------------------
  // From where it hung by the raindrop, down to a light cycle's height and up the canyon, gathering speed through the
  // bar, to the junction with the cross avenue on the next bar line; from there a block an eighth note (the city's
  // blocks are 8 units), round a spiral that boxes in a block of towers, each turn on a beat, the last on the second
  // crash.
  const H = 2.2;
  const AT = build.AT_DROP;
  const SPIRAL = [[160, -80], [208, -80], [208, -32], [176, -32], [176, -64], [192, -64], [192, -48]];
  const LEGS = SPIRAL.slice(1).map((p, i) => Math.hypot(p[0] - SPIRAL[i][0], p[1] - SPIRAL[i][1]));
  const RACE = LEGS.reduce((a, b) => a + b, 0);
  const SPEED = 8 / EIGHTH;
  // bar 1: s = v (u - tau (1 - e^(-u / tau))), reaching the junction on the bar line
  const RUN1 = AT[2] - SPIRAL[0][1], T1 = BARS[1] - DROP;
  const TAU = (() => {
    let lo = 0.01, hi = T1;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (SPEED * (T1 - m * (1 - Math.exp(-T1 / m))) > RUN1) lo = m; else hi = m; }
    return (lo + hi) / 2;
  })();
  // how far round the spiral at t (negative: still coming up the canyon to it)
  function along(t) {
    if (t < BARS[1]) { const u = Math.max(0, t - DROP); return SPEED * (u - TAU * (1 - Math.exp(-u / TAU))) - RUN1; }
    return 16 * (sync.beatAt(t) - sync.beatAt(BARS[1]));
  }
  // the point of the route s along (the canyon below the spiral's start for s < 0)
  function onRoute(s) {
    if (s <= 0) return [SPIRAL[0][0], SPIRAL[0][1] - s];
    for (let i = 0; i < LEGS.length; i++) {
      if (s <= LEGS[i] || i === LEGS.length - 1) {
        const k = Math.min(1, s / LEGS[i]);
        return mixv(SPIRAL[i], SPIRAL[i + 1], k);
      }
      s -= LEGS[i];
    }
  }
  function raceAt(t) {
    const s = along(t), g = onRoute(Math.min(s, RACE));
    // (off the drop: down to its height and onto the avenue's middle over the first half beat)
    const k = smooth((t - DROP) / 0.35);
    return [mix(AT[0], g[0], k), mix(AT[1], H, k), t < BARS[1] ? AT[2] - (s + RUN1) : g[1]];
  }
  const modelAt = t => (t < CRASH ? raceAt(t) : dive(t).model);
  // the way it's heading, along the route
  const heading = s => { const a = onRoute(s - 0.5), b = onRoute(s + 0.5); const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / n, (b[1] - a[1]) / n]; };

  // --- its wall of light ---------------------------------------------------------------------------------------------
  // Where it has been since "play", as a wall from the road to its height: the route's corners kept square, pieces of
  // two units each with its own age, so the oldest fade first (as the scope's afterglow does). Rows of scanlines under a
  // bright top edge, each with its reflection in the wet road.
  const WALL_FADE = 4.5;
  function wallPoints(t) {
    const pts = [];
    // (bar 1, sampled: the run up the canyon, from when it's down at its height)
    const t1 = Math.min(t, BARS[1]);
    for (let u = DROP + 0.3; u < t1; u += 1 / 30) pts.push([...modelAt(u), u]);
    if (t < DROP + 0.3) return pts;
    if (t >= BARS[1]) {
      // the corners passed, each at the time it was reached, and where it is now
      const s = Math.min(along(t), RACE);
      let at = 0;
      pts.push([SPIRAL[0][0], H, SPIRAL[0][1], BARS[1]]);
      for (let i = 0; i < LEGS.length && at + LEGS[i] < s; i++) {
        at += LEGS[i];
        pts.push([SPIRAL[i + 1][0], H, SPIRAL[i + 1][1], sync.timeOfBeat(sync.beatAt(BARS[1]) + at / 16)]);
      }
      const g = onRoute(s);
      pts.push([g[0], H, g[1], Math.min(t, CRASH)]);
    } else pts.push([...modelAt(t), t]);
    return pts;
  }
  function drawWall(t, draw, v) {
    // (gone as the camera falls into the city of cities: they're the outermost city's)
    const gone = 1 - smooth((t - CRASH) / 0.5);
    if (gone <= 0) return;
    const pts = wallPoints(Math.min(t, CRASH + 0.01)), ROWS = 8;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const n = Math.max(1, Math.ceil(L / 2));
      for (let j = 0; j < n; j++) {
        const p = mixv(a, b, j / n), q = mixv(a, b, (j + 1) / n);
        const k = Math.exp(-Math.max(0, t - q[3]) / WALL_FADE) * gone;
        if (k < 0.02) continue;
        const ground = (y, r) => [r[0], y, r[2]];
        // the top edge, bright; the foot; the rows between
        wallLine(draw, ground(p[1], p), ground(q[1], q), C(2.4 * k), -2.8);
        wallLine(draw, ground(0.06, p), ground(0.06, q), C(0.7 * k), -1.8);
        // (the rows as wide in the world as they're apart, so they merge into a sheet; but no wider than 6 of the frame's
        // units close to the camera, where the beam's wide quads, one over another, cost 4 ms at 4K: the scanlines show)
        const dist = Math.max(0.3, len3(sub(mixv(p, q, 0.5).slice(0, 3), v.cam)));
        const px = H / ROWS * 0.6 * 960 / (Math.tan(v.fov / 2) * dist);
        for (let r = 1; r < ROWS; r++) {
          const f = r / ROWS;
          wallLine(draw, ground(p[1] * f, p), ground(q[1] * f, q), C((0.12 + 0.12 * f) * k), -Math.min(6, Math.max(0.6, px)));
        }
      }
    }
  }
  function wallLine(draw, a, b, col, width) {
    draw.seg3(a, b, col, width, true, 0, 0, true);
    draw.seg3([a[0], -a[1], a[2]], [b[0], -b[1], b[2]], col.map(c => c * 0.2), Math.max(width * 2.4, -12), false, 0, 0, true);
  }

  // the Model: its point and its glow, and a short tail of light behind it
  function drawModel(t, draw) {
    if (opts.hideModel) return;
    const p = modelAt(t);
    draw.seg3(p, p, C(4.2), -4.2);
    draw.seg3(p, p, C(0.7), -12.5);
    draw.seg3(p, p, C(0.16), -34);
    let prev = p;
    for (let k = 1; k <= 8; k++) {
      const tk = Math.max(DROP, t - 0.1 * k / 8);
      const q = t >= CRASH && tk >= CRASH ? dive(tk, dive(t).fallen).model : modelAt(tk);
      if (len3(sub(q, prev)) < 1e-3) continue;
      draw.seg3(prev, q, C(2.2 * (1 - k / 9)), -3, true, 0, 0, true);
      prev = q;
    }
  }

  // the light painting's triangles: each flares and is gone as the first note's leap reaches it up the canyon
  function drawPainting(t, draw) {
    build.painting(draw, z => {
      const a = t - DROP - (AT[2] - z) / DANCE.speed;
      return a <= 0 ? 1 : (1 + 2.5 * Math.exp(-a / 0.04)) * (1 - smooth(a / 0.18));
    });
  }

  // --- the dance -------------------------------------------------------------------------------------------------
  // The bass's notes as an envelope (each a quick leap and a fall, the low notes the biggest), sampled back from now and
  // sent out from the Model: real.wgsl's danceLift.
  const BASS = sync.d.bass.filter(n => n[0] >= DROP - 0.03 && n[0] < end + 0.1);
  const noteEnv = (a, n) => (a < 0 ? 0 : (n[3] / 127) * (n[2] < 36 ? 1 : 0.6) * (1 - Math.exp(-a / 0.03)) * Math.exp(-a / 0.2));
  const envAt = t => { let e = 0; for (const n of BASS) e += noteEnv(t - n[0], n); return Math.min(1.3, e); };
  const DANCE = { speed: 250, reach: 140, dt: 0.025 };
  const TALLEST = 35;
  function danceOf(t, m) {
    const env = new Float32Array(64);
    let most = 0;
    for (let k = 0; k < 64; k++) { env[k] = envAt(t - k * DANCE.dt); most = Math.max(most, env[k]); }
    const amount = opts.danceOff ? 0 : 1;          // (danceOff: for timing)
    return { amount, ...DANCE, at: [m[0], m[2]], most: amount * most * (1.5 + 0.22 * TALLEST) + 0.5, env };
  }

  // --- the cameras ---------------------------------------------------------------------------------------------------
  // bar 1: the frozen frame's camera, held a beat as the Model goes; then after it, up the canyon, behind and above its
  // wall
  const HELD = build.held();
  const chaseFrom = (s, back, up, side, ahead) => {
    const g = onRoute(s - back), h = heading(s - back);
    const cam = [g[0] - h[1] * side, H + up, g[1] + h[0] * side];
    // (its aim straight on up the canyon, past the junction: aimed round the corner, it swung 50 degrees in the bar's last
    // fifth of a second, into the cut)
    const a = onRoute(Math.min(0, s + ahead)), on = Math.max(0, s + ahead);
    return { cam, at: [a[0], H * 0.8, a[1] - on] };
  };
  function letGo(t) {
    const k = smooth((t - DROP - 0.35) / 0.9);
    const m = modelAt(t), s = along(t);
    const c = chaseFrom(s, 5, 0.9, -0.7, 8);
    const cam = mixv(HELD.cam, c.cam, k);
    const [yc, pc] = look(cam, c.at);
    const yaw = HELD.yaw + Math.atan2(Math.sin(yc - HELD.yaw), Math.cos(yc - HELD.yaw)) * k, pitch = mix(HELD.pitch, pc, k);
    return { cam, yaw, pitch, fov: mix(HELD.fov, 1.15, smooth((t - DROP - 0.2) / 0.8)), shift: 0, model: m };
  }
  // The corners taken round, by the cameras that follow it: the route's points averaged over w units either side of s, so
  // each square corner is an arc, cut inside the crossing; and their aim the same, further ahead and rounder, so the view
  // swings round after it in a wide curve, as if on a line behind it (aimed at the Model, it took the corners square,
  // sharp and quick)
  const roundRoute = (s, w, route = q => onRoute(Math.min(RACE, q))) => {
    let x = 0, z = 0;
    const N = 24;
    for (let i = 0; i <= N; i++) { const g = route(s - w + 2 * w * i / N); x += g[0]; z += g[1]; }
    return [x / (N + 1), z / (N + 1)];
  };
  // bar 2: a crane up the cross avenue, above its skybridges, rising after it as it turns into the avenue and races off
  // along it, on along the avenue far enough to see it turn the next corner (craning to 162, 36 a tower by that corner
  // hid it for the bar's last fifth of a second)
  function crane(t) {
    const u = (t - BARS[1]) / (BARS[2] - BARS[1]);
    const to = opts.craneTo ?? [178, 40, -82];
    const cam = [mix(148, to[0], smooth(u)), mix(25, to[1], smooth(u)), mix(-80, to[2], smooth(u))];
    const a = roundRoute(along(t) + 4, 12);
    const [yaw, pitch] = look(cam, [a[0], H, a[1]]);
    return { cam, yaw, pitch, fov: 1.2, shift: 0 };
  }
  // bar 3: behind it and above, down the spiral's east side and round the corner, as if on a line behind it: the camera
  // 12 behind on the route rounded over 10 units either side, so it takes the corner as an arc, over the low blocks (2 to
  // 5 units high here), rising steadily through the bar from 4.5 to 9.5 over the road towards the overhead shot; its aim
  // 4 ahead of the Model, rounder still, so the view turns into the new street before the camera gets there. (Low behind
  // it, it rose 7 units and pitched down 50 degrees over each corner in under half a second, then back: disorienting.)
  // The route straight on past the bar's end, so it doesn't turn into the corner the cut comes on.
  const BAR3_END = along(BARS[3]), SWING = opts.dropSwing ?? 8, LEAD = opts.dropLead ?? 4;
  const straightOn = q => {
    if (q <= BAR3_END) return onRoute(q);
    const g = onRoute(BAR3_END), h = heading(BAR3_END - 0.5);
    return [g[0] + h[0] * (q - BAR3_END), g[1] + h[1] * (q - BAR3_END)];
  };
  const turnHeading = (s, w) => {
    const a = roundRoute(s - 0.5, w, straightOn), b = roundRoute(s + 0.5, w, straightOn), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
  };
  function chaseAim(t) {
    const s = along(t), u = clamp01((t - BARS[2]) / (BARS[3] - BARS[2]));
    const g = roundRoute(s - 12, 10, straightOn), a = roundRoute(s + 4, 12, straightOn);
    // (swung wide round the corner, as a car following another does, to see round it, from just before the Model gets
    // there: rounded on the inside, the corner block hid the Model as it turned)
    const h = turnHeading(s - 12, 10), h0 = turnHeading(s - LEAD - 6, 10), h1 = turnHeading(s - LEAD + 6, 10);
    const turn = h0[0] * h1[1] - h0[1] * h1[0];
    const cam = [g[0] + SWING * turn * h[1], H + mix(4.5, 9.5, smooth(u)), g[1] - SWING * turn * h[0]];
    return { cam, at: [a[0], H * 0.5, a[1]] };
  }
  // (and the turn itself eased over a second: aimed straight at the point ahead, it turned at 180 degrees a second at the
  // corner, the speed over the camera's distance to its aim, and looking down that much turning rolls the picture)
  function chase(t) {
    const { cam } = chaseAim(t);
    let x = 0, z = 0, p = 0, n = 0;
    for (let i = -8; i <= 8; i++) {
      const tk = t + 0.5 * i / 8, k = 0.5 + 0.5 * Math.cos(Math.PI * i / 8);
      const c = chaseAim(Math.max(BARS[2], Math.min(BARS[3], tk)));
      const [yk, pk] = look(c.cam, c.at);
      x += k * Math.sin(yk); z += k * Math.cos(yk); p += k * pk; n += k;
    }
    return { cam, yaw: Math.atan2(x, z), pitch: p / n, fov: 1.25, shift: 0 };
  }
  // bar 4: straight down from high over the spiral, turning a little, coming down; the top of the frame west, so the
  // Model goes on up it from the chase, and at the second crash the camera faces the way the fall does, turning as it
  // turns (facing north, the fall's first half second rolled the picture 70 degrees)
  function above(t) {
    const u = clamp01((t - BARS[3]) / (CRASH - BARS[3]));
    const cam = [186, mix(104, 86, smooth(u)), -52];
    const yaw = -Math.PI / 2 - 0.4 * (1 - u), pitch = -1.53;
    return { cam, yaw, pitch, fov: 1.15, shift: 0 };
  }
  function view(t) {
    if (t < BARS[1]) return letGo(t);
    if (t < BARS[2]) return crane(t);
    if (t < BARS[3]) return chase(t);
    if (t < CRASH) return above(t);
    return dive(t).view;
  }

  // --- the city of cities -------------------------------------------------------------------------------------------
  // The tower the spiral boxed in (x 176 to 184, z -56 to -48, narrow streets all round), one box with nothing on its roof
  // from the overhead shot on; from the second crash, on its roof the city again, SCALE times smaller about the fixed
  // point FIX: the 5 x 5 blocks round the tower, cut along the roads' middles, standing in a box from its roof to TOP, as
  // high as the smaller city's tallest, dancing, and what's on its roofs. The camera falls towards FIX, steadily (a fall
  // that surged with the bass read as a stutter), a level a second at first, gathering pace;
  // each time it has fallen into the box it's put back up by SCALE, a level further in (fallen): the same picture. The
  // Model falls ahead of it, half way to FIX, wheeling round.
  const TOWER = [22, -7], STREET = 1.3, HALF = 4 - STREET, SCALE = 20 / HALF, ROOF = 25;
  const FIX = [TOWER[0] * 8 + 4, ROOF * SCALE / (SCALE - 1), TOWER[1] * 8 + 4];
  const TOP = ROOF + 52 / SCALE, RAIN_FALL = 22;
  const C0 = above(CRASH);
  const D0 = len3(sub(C0.cam, FIX)), TILT0 = Math.acos((C0.cam[1] - FIX[1]) / D0), AZ0 = Math.atan2(C0.cam[2] - FIX[2], C0.cam[0] - FIX[0]);
  const FALL = (() => {
    const STEP = 1e-3, N = Math.ceil((end + 0.5 - CRASH) / STEP) + 2, U = new Float64Array(N);
    const rate = t => 0.85 + 0.75 * smooth((t - CRASH) / (end - CRASH));
    for (let i = 1; i < N; i++) { const a = CRASH + (i - 1) * STEP; U[i] = U[i - 1] + STEP * (rate(a) + rate(a + STEP)) / 2; }
    return t => {
      if (t <= CRASH) return 0;
      const f = (t - CRASH) / STEP, i = Math.min(N - 2, Math.floor(f));
      return U[i] + (U[i + 1] - U[i]) * (f - i);
    };
  })();
  const fromFix = (tilt, az, d) => [FIX[0] + d * Math.sin(tilt) * Math.cos(az), FIX[1] + d * Math.cos(tilt), FIX[2] + d * Math.sin(tilt) * Math.sin(az)];
  // (at: the levels fallen to show it in, for a tail drawn in the level the camera's in now)
  function dive(t, at = null) {
    const u = FALL(t), k = smooth((t - CRASH) / 0.6);
    const tilt = mix(TILT0, 0.06, k), az = AZ0 + 0.32 * (t - CRASH) + 0.6 * smooth((t - CRASH) / 2);
    let d = D0 * SCALE ** -u, fallen = 0;
    const reset = (TOP - FIX[1]) / Math.cos(tilt);
    while (d < reset && fallen < 60) { d *= SCALE; fallen++; }
    if (at !== null) { d *= SCALE ** (at - fallen); fallen = at; }
    const cam = fromFix(tilt, az, d);
    const [yf, pf] = look(cam, FIX), lk = smooth((t - CRASH) / 0.5);
    const yaw = C0.yaw + Math.atan2(Math.sin(yf - C0.yaw), Math.cos(yf - C0.yaw)) * lk, pitch = mix(C0.pitch, pf, lk);
    // the Model: up out of the spiral to meet the camera, then falling ahead of it
    // (just off the camera's axis, a little ahead of where the levels shrink to, so it leads the fall in the frame's middle)
    const m = fromFix(0.2, az + 0.8 + 0.5 * Math.sin(sync.beatAt(t) * Math.PI / 2), d * 0.55);
    const model = mixv(raceAt(CRASH), m, smooth((t - CRASH) / 0.45));
    return { view: { cam, yaw, pitch, fov: mix(C0.fov, 1.05, k), shift: 0 }, model, fallen, dist: d };
  }
  const portalAt = t => (t < BARS[3] ? null : { at: FIX, scale: t < CRASH ? 0 : SCALE, cell: TOWER, half: HALF, top: TOP,
    roof: ROOF, fallen: t < CRASH ? 0 : dive(t).fallen });

  // --- the frame -------------------------------------------------------------------------------------------------
  return {
    start, end, model: modelAt, BARS, CRASH, worldAt, view,
    frame(t, dt, draw) {
      const v = view(t), W = worldAt(t), m = modelAt(t);
      // (in the city of cities, none of the outermost city's signs: they'd be there in it alone)
      const levels = t >= CRASH;
      const quiet = levels ? new Proxy(draw, { get: (o, k) => (k === 'seg3' ? () => {} : o[k]) }) : draw;
      const base = hook2.frame(hook2.end - 1e-3, quiet, { view: () => v, now: W, model: () => m, bare: true, lyric: false, floods: false });
      drawModel(t, draw);
      drawWall(t, draw, v);
      drawPainting(t, draw);
      const vcr = build.vcr(t, draw);
      const v2 = base.verse2;
      // (the raindrop, falling out of the frame on "play", and the lens's focus coming back from it to the city)
      const drop = build.dropAt(W), fallen = W - build.W_STOP;
      const whitted = levels ? { ...v2.whitted, glass: [0, 0, 0, 0], mirror: [0, 0, 0, 0] }
        : fallen < 0.5 ? { ...v2.whitted, glass: drop, orbs: [0, v2.whitted.orbs[1], v2.whitted.orbs[2], 1.33] } : v2.whitted;
      let dof = null;
      if (fallen < 0.3) {
        const ds = project(v, sub(drop, v.cam)), dist = len3(sub(drop, v.cam));
        const blur = Math.min(26, 3.2 / dist) * (1 - smooth(fallen / 0.25));
        if (ds && blur > 0.4) dof = [...ds, drop[3] / dist / Math.tan(v.fov / 2) * 960 * 1.02, blur];
      }
      const share = dof && !opts.dropFull ? mix(1, opts.dropShare ?? (opts.dropPass === false ? 0.7 : 0.5), smooth((dof[3] - 2) / 4)) : 1;
      // (its light in the lens as it goes, while the camera's still the frozen frame's)
      const ms = t < BARS[1] ? project(v, sub(m, v.cam)) : null;
      const night = hook2.sunAt(hook2.start - 1);
      const real = { ...base, ...v, worldTime: W, sun: toward(night.az, night.el), sunPower: 20, moon: 0, moonDisc: [0, 0, 0, 0],
        dance: { ...danceOf(t, mixv(m, FIX, smooth((t - CRASH) / 0.4))), ...(levels ? { amount: (opts.danceOff ? 0 : 1) * mix(1, 0.5, smooth((t - CRASH) / 0.5)) } : {}) },
        // (the rain in the city of cities as a camera falling steadily through it sees it, not the camera put back up a
        // level each time, which shook the drops and changed their pace at each)
        ...(levels ? { rainShift: sub(v.cam, add(C0.cam, [0, -RAIN_FALL * (t - CRASH), 0])) } : {}),
        // (the city of cities: its tower from the overhead shot, its levels from the crash; no cars, trees or masts in it,
        // which would be in the outermost city alone)
        portal: portalAt(t), ...(levels ? { cityOff: 1, beamCells: false } : {}),
        // (its light in the city of cities as strong, for the city its size, at every level: falling with the square of the
        // camera's distance to where the levels shrink to, so it lights each level as it lit the one before; and, so dimmed,
        // it showed nowhere, so after the first level not lit at all: its pass, 1 ms at 4K)
        verse2: { ...v2, model: m, power: opts.hideModel ? 0 : levels ? mix(30, 12 * (dive(t).dist / 24) ** 2, smooth((t - CRASH) / 0.3)) * (dive(t).fallen ? 0 : 1) : 30,
          color: PALE_BLUE, rainShutter: 1, whitted,
          windowsFrom: build.OC, glitch: [v2.glitch[0], v2.glitch[1], W - worldAt(t - 0.25), 0],
          // (the smog's layer over the towers thinned, so the streets show from above; and in the city of cities all of
          // it, so the city on each roof shows through it)
          murk: v2.murk.map((x, i) => (i === 1 ? x * 0.25 : x) * (i < 2 ? mix(1, 0.35, smooth((t - CRASH) / 0.5)) : 1)) } };
      return { real, look: { ...(ms ? { flare: [...ms, smooth((BARS[1] - t) / 0.6)] } : {}), ...(dof ? { dof } : {}),
        ...(vcr ? { vcr } : {}), ...(share < 0.999 ? { realScale: share } : {}) } };
    },
  };
}
