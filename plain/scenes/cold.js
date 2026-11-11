// The cold open: the film's first seventeen seconds, before "Points". The tape is paused where the build pauses it, two
// minutes on: the frozen instant, one raindrop by the lens with the city in it, the Model's light beyond.
//
// - The vocal stutter at the very top: the picture rolls and tears, the set finding the tape's tracking, and locks
//   paused, as the build left it: PAUSE, the band of static, the grain, the tape's counter at 1:59.
// - From the synth (the beat before bar 2): one continuous move inside the frozen instant, which a paused tape can't do,
//   the hero always in it: out of the drop, back through the hanging rain, rising, out to the avenue in the rain.
// - The title (bar 5): from one place, and only from there, drops hanging in the canyon catch the neon and line up into
//   REAL/TIME (forced perspective: each drop of the letters set somewhere along its line of sight from that place, as
//   final hook 1's figure is drawn). It's held a beat, then the camera moves on and they slide apart into rain again.
// - The crash (the percussion): REW. The camera goes back the way it came, into the drop, and the tape rewinds, the
//   film's own frames drawn live backwards, faster and faster with the riser: the pause, the light painting, the
//   bridge, the chip, the plaza, the city coming down, the sunset rising, the voxels, the blitter, the sphere drawn
//   back into the dot, slowing; the picture searched as a VCR searches it (bands of static, the counter running back).
//   It lands on the dot that sings "Points": PLAY.

import { osd, osdCounter } from '../osd.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const scale = (a, k) => a.map(v => v * k);
const len3 = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => scale(a, 1 / len3(a));
const look = (from, to) => {
  const d = sub(to, from), h = Math.hypot(d[0], d[2]);
  return [Math.atan2(d[0], -d[2]), Math.atan2(d[1], h)];
};
const basis = (yaw, pitch) => {
  const fwd = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], right = [Math.cos(yaw), 0, Math.sin(yaw)];
  const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
  return { fwd, right, up };
};
// a small, fixed random sequence (the title's drops are the same every run)
const random = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

export function createCold({ sync, build, letters, end, opts = {} }) {
  // --- when ---------------------------------------------------------------------------------------------------------
  const bar = k => sync.bars[k];                                       // the intro's bars: 0.46, 2.31, ... 17.14
  const BEAT = (bar(1) - bar(0)) / 4;
  const STUTTER = sync.hits('snare', 0, bar(1)).map(h => h[0]);       // the vocal stutter at the top
  const LOCK = STUTTER.length ? STUTTER[STUTTER.length - 1] : bar(0);
  const MOVE = bar(1) - BEAT;                                          // the synth: the camera moves
  const TITLE = bar(4);                                                // the title lines up
  const HELD = TITLE + 2 * BEAT;                                       // and is held till here
  const REW = sync.hits('crash', 0, end)[0]?.[0] ?? bar(5) - BEAT;     // the percussion: rewind
  const BACK = 0.45;                                                   // the camera's way back into the drop
  const FROM = build.DROP - 0.05;                                      // the tape: the frozen instant, where the build left it
  const AFTER = 1.4;                                                   // PLAY, and the static rolling off

  // --- the camera in the frozen instant -----------------------------------------------------------------------------
  // From the build's last view (0.16 from the drop, the Model 3.3 beyond it), back through the rain and up, to V, where
  // the title lines up, looking up the canyon at the Model; then on, a little to the side and up.
  const held = build.held();
  const DROP = build.FROZEN.drop.slice(0, 3), MODEL = build.AT_DROP;
  const V = [160.4, 7.2, -12.5];
  const AIM = add(MODEL, [0, -1.6, 0]);                                // (the Model above the title)
  const FOV_V = 0.95;
  const ON = add(V, [2.6, 1.6, 4.5]);                                  // where it's moving on to at the rewind
  const D0 = len3(sub(held.cam, DROP)), D1 = len3(sub(V, DROP));
  const out0 = norm(sub(held.cam, DROP)), out1 = norm(sub(V, DROP));
  // its place along the move, 0 at the drop and 1 at V: out of the drop at a steady rate of scale (each doubling of its
  // distance taking as long as the last), easing in from still and to rest at V
  function pullAt(u) {
    const e = smooth(u);
    const d = D0 * (D1 / D0) ** e;
    const dir = norm(mixv(out0, out1, smooth((e - 0.15) / 0.75)));
    const cam = add(DROP, scale(dir, d));
    const aim = mixv(add(held.cam, scale(norm(sub(DROP, held.cam)), 5)), AIM, smooth((e - 0.1) / 0.8));
    const [yaw, pitch] = look(cam, aim);
    return { cam, yaw, pitch, fov: mix(held.fov, FOV_V, smooth((e - 0.2) / 0.7)), shift: 0 };
  }
  const pullU = t => clamp01((t - MOVE) / (TITLE - MOVE));
  // after the title: held, drifting a little, then moving on, gathering pace (the drops sliding apart)
  function viewAt(t) {
    if (t < MOVE) return held;
    if (t < TITLE) return pullAt(pullU(t));
    const on = 0.04 * smooth((t - TITLE) / (HELD - TITLE)) + 0.96 * clamp01((t - HELD) / (REW - HELD)) ** 2;
    const cam = mixv(V, ON, on), [yaw, pitch] = look(cam, AIM);
    return { ...pullAt(1), cam, yaw, pitch };
  }
  // the way back: to V from wherever it had moved on to, then the move run backwards, fast, into the drop
  const backView = t => {
    const s = smooth((t - REW) / BACK);
    if (s < 0.25) {
      const cam = mixv(viewAt(REW).cam, V, s / 0.25), [yaw, pitch] = look(cam, AIM);
      return { ...pullAt(1), cam, yaw, pitch };
    }
    return pullAt(1 - (s - 0.25) / 0.75);
  };

  // The lens: focused on the drop, the city behind it soft and traced at 0.7 of the frame (scaled up, under the blur), until
  // the camera's left it; then the focus pulled out to the canyon, 0.9 to 1.6 units off, the city traced in full as it
  // sharpens (the build's rule, full size wherever the blur's under 2 units, cost 3 to 4 ms at 4K here, the camera a long
  // time near the drop on its way out)
  const focus = v => 1 - smooth((len3(sub(v.cam, DROP)) - 0.9) / 0.7);
  // (the city round the drop at half the frame while the drop's traced on its own, real.wgsl's DROP; 0.7 without)
  const share = v => mix(1, opts.dropShare ?? (opts.dropPass === false ? 0.7 : 0.5), focus(v));
  // (and the most of it the city's traced at in the frozen instant: 0.8, under the tape's softness; traced in full, the
  // pull-back took 15.6 to 17.7 ms at 4K, at 0.8 12.3 to 12.9. opts.tapeShare, tape= in the URL, another, for comparing)
  const tapeShare = () => opts.tapeShare ?? 0.8;

  // --- the tape -------------------------------------------------------------------------------------------------------
  // the film's time shown at t: null in the frozen instant (the cold open's own camera), then the rewind, from the
  // frozen instant to "Points", faster and faster and slowing to land: its speed rises as u² (1 - u), so the build's
  // pause and the verse's last strokes go by slowly, the film between at up to 23 times
  const R1 = REW + BACK;
  const tape = t => {
    if (t < R1) return null;
    if (t >= end) return t;
    const u = clamp01((t - R1) / (end - R1)), F = 4 * u ** 3 - 3 * u ** 4;
    return FROM + (end - FROM) * F;
  };
  // the view in the frozen instant (before the rewind's tape takes over)
  const view = t => (t < REW ? viewAt(t) : backView(t));

  // --- the title: REAL/TIME in the hanging rain -----------------------------------------------------------------------
  // Each point of the letters (the beam's font, sampled along its strokes) is a drop set somewhere along its line of
  // sight from V, 4 to 17 units off, its size such that from V they're all one size. From V they catch the neon on the
  // canyon's walls, each its wall's colour (a glint seen from one place only: brightest at V, fading as the camera's
  // further off); from anywhere else they're rain.
  const CAP = 150, SPACE = 7.5, BASELINE = 640;
  const vb = (() => { const v = pullAt(1); return { ...basis(v.yaw, v.pitch), k: Math.tan(v.fov / 2) }; })();
  const NEON = [[1.0, 0.62, 0.12], [1.0, 0.22, 0.72], [0.25, 0.85, 1.0], [0.95, 0.95, 1.0]];
  const TITLE_DROPS = (() => {
    const text = 'REAL/TIME', { strokes, width } = letters(text, CAP), x0 = 960 - width / 2, rnd = random(20261018);
    const out = [];
    for (const s of strokes) {
      let carry = 0;
      for (let i = 1; i < s.length; i++) {
        const [ax, ay] = s[i - 1], [bx, by] = s[i], L = Math.hypot(bx - ax, by - ay);
        for (let d = carry; d < L; d += SPACE) {
          const fx = x0 + ax + (bx - ax) * d / L, fy = BASELINE + ay + (by - ay) * d / L;
          const sx = (fx / 1920 * 2 - 1) * vb.k, sy = (1 - fy / 1080 * 2) * vb.k * 9 / 16;
          const dir = [0, 1, 2].map(j => vb.fwd[j] + vb.right[j] * sx + vb.up[j] * sy);
          const depth = 4 + 13 * rnd();
          const p = add(V, scale(dir, depth));
          // (the neon it catches: the left wall's amber, the right's magenta, cyan from the signs, a few white)
          const r = rnd(), col = r < 0.12 ? NEON[3] : r < 0.3 ? NEON[2] : fx < 960 ? NEON[0] : NEON[1];
          out.push({ p, size: 4.2 * depth * vb.k / 960 * len3(dir), col, twinkle: rnd() });
        }
        carry = (carry - L) % SPACE;
        if (carry < 0) carry += SPACE;
      }
    }
    return out;
  })();
  // (laid out once as the beam takes them, twelve numbers a drop, only their colours changed each frame: 800 drops' new
  // arrays every frame held the main thread up 20 ms where they were collected)
  const DROPS = new Float32Array(TITLE_DROPS.length * 12);
  TITLE_DROPS.forEach((d, i) => DROPS.set([...d.p, d.size, ...d.p, 0, 0, 0, 0, 1], i * 12));
  function title(t, draw, v) {
    if (t < MOVE + 1 || t > REW + BACK) return;
    const off = len3(sub(v.cam, V));
    const glint = Math.exp(-((off / 1.4) ** 2));
    TITLE_DROPS.forEach((d, i) => {
      // (as a hanging drop is, a bead of the rain's own light; and the glint, the neon caught, from near V)
      const k = 0.3 + 2.6 * glint * (0.8 + 0.4 * d.twinkle);
      DROPS[i * 12 + 8] = d.col[0] * k; DROPS[i * 12 + 9] = d.col[1] * k; DROPS[i * 12 + 10] = d.col[2] * k;
    });
    draw.segs3(DROPS, TITLE_DROPS.length);
  }

  // --- the VCR --------------------------------------------------------------------------------------------------------
  // Its lettering in the corner (PAUSE, then REW, then PLAY), and the tape's counter in the other, its time the film's
  // shown; the picture: rolling and tearing before the tracking's found on the stutter, paused (as the build's), then
  // searched backwards (bands of static crossing it, more as it speeds up), then playing, the static rolling off.
  const OSD = build.OSD;
  function vcr(t, draw, shown) {
    if (t >= end + AFTER) return {};
    const fieldNo = Math.floor(t * 60), field = fieldNo % 2 ? 1.2 : -1.2;
    const at = shown ?? FROM;
    if (t >= end) {
      // PLAY: the static rolling off the bottom, the lettering a moment longer
      const off = smooth((t - end) / 0.25);
      osd(draw, '▶ PLAY', OSD.x, OSD.y, OSD.px, 1 - smooth((t - end - 1.0) / 0.3));
      return off < 1 ? { vcr: [1 - off, field, fieldNo % 120, 92 + 1100 * off] } : {};
    }
    if (t < REW) {
      // the tracking found on the stutter: the picture rolling, kicked down on each hit, settling to the lock
      let roll = 0;
      if (t < LOCK) {
        const hit = STUTTER.filter(h => h <= t).length;
        roll = (1 - smooth(t / LOCK)) * 1140 * (0.35 + 0.65 * ((hit * 0.618) % 1)) + 40 * Math.sin(t * 40);
      }
      const lettering = smooth((t - LOCK) / 0.05);
      osd(draw, '‖ PAUSE', OSD.x, OSD.y, OSD.px, lettering);
      osdCounter(draw, at, OSD, lettering);
      const jump = field + (t < LOCK ? 6 * Math.sin(t * 90) : 0);
      return { vcr: [1, jump, fieldNo % 120, 92], vcr2: [1, 0, roll, t < LOCK ? 1.6 : 1] };
    }
    // the search: two bands, three, four as it speeds up, crossing the frame from the foot (a tape going backwards)
    const speed = shown === null ? 0 : (tape(t) - tape(t + 1 / 60)) * 60;
    const n = speed < 4 ? 2 : speed < 12 ? 3 : 4;
    osd(draw, '◀◀ REW', OSD.x, OSD.y, OSD.px, 1);
    // (the counter runs back from the pause's time to 0:00:00, a tape rewound to its start, landing as the picture lands
    // on "Points": the film's time shown, scaled)
    osdCounter(draw, FROM * (at - end) / (FROM - end), OSD, 1);
    const drift = 1180 - ((t - REW) * (260 + 18 * speed)) % 1260;
    return { vcr: [1, field * 1.5, fieldNo % 120, drift], vcr2: [n, 1260 / n, 0, 0.62] };
  }

  return {
    end, after: AFTER, REW, tape, view, focus, share, tapeShare,
    // the frozen instant's extras: the title's drops
    frozen(t, draw, v) { title(t, draw, v); },
    vcr,
    // (for checks: where the title lines up, and when)
    V, TITLE,
  };
}
