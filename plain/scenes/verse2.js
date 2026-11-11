// Verse 2: "Vertex, normal, texture, fog, / buffer, alpha, bump, and gloss, / shader, raytrace, light that bends, /
// sixty frames, and it doesn't end." The light comes down into the world it made and lights it.
//
// - As hook 1's held "time" ends, the Model falls out of the night sky into the city, a green point with a trail, and
//   comes down at the crossing in the downtown's waist (x 160, z 0), where the two triangles of towers meet.
// - "Vertex": from there a wave spreads through the city, and behind it each building is only its eight vertices, a
//   field of points like stars on the ground. "normal": a second wave, and the faces come back, flat, lit by the Model
//   and an old pipeline's lamp, each with its normals, brighter the more they face the Model. "texture": a third, and
//   they're textured, a test checker first, then the windows (dark: the lights come on with "shader"). "fog": a low
//   fog rolls out after them, a flat colour as the 90s drew it, lit from inside by the Model.
// - Meanwhile the camera dives after it, from hook 1's skyline to the street, and turns to follow it up the canyon.
//
// The waves, the fog and the Model's light are the tracer's (real.wgsl); the vertices and normals the beam's, drawn
// over the traced picture where the camera sees them (worldBeam).

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

// A Catmull-Rom spline through keys { t, v: [...] }, by time (the first and last keys held beyond the ends).
export function spline(keys) {
  return t => {
    if (t <= keys[0].t) return keys[0].v;
    const n = keys.length - 1;
    if (t >= keys[n].t) return keys[n].v;
    let i = 0;
    while (keys[i + 1].t < t) i++;
    const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n, i + 2)];
    const s = (t - k1.t) / (k2.t - k1.t), dt = k2.t - k1.t;
    // tangents scaled for uneven spacing in time
    const m1 = k1.v.map((_, j) => (k2.v[j] - k0.v[j]) / (k2.t - k0.t || 1) * dt);
    const m2 = k1.v.map((_, j) => (k3.v[j] - k1.v[j]) / (k3.t - k1.t || 1) * dt);
    const s2 = s * s, s3 = s2 * s;
    return k1.v.map((p, j) => (2 * s3 - 3 * s2 + 1) * p + (s3 - 2 * s2 + s) * m1[j] + (-2 * s3 + 3 * s2) * k2.v[j] +
      (s3 - s2) * m2[j]);
  };
}

import { flockSteps } from './flock.js';
import { job } from '../jobs.js';

export const MODEL_GREEN = [0.08, 1.0, 0.16];        // the phosphor's green (P1): the Model's own colour until the bridge

export function createVerse2({ sync, hook, letters, opts = {} }) {
  const w = (line, i) => sync.word('Verse 2', line, i);
  const V = {
    vertex: w(0, 0), normal: w(0, 1), texture: w(0, 2), fog: w(0, 3),
    buffer: w(1, 0), alpha: w(1, 1), bump: w(1, 2), and: w(1, 3), gloss: w(1, 4),
    shader: w(2, 0), raytrace: w(2, 1), light: w(2, 2), that: w(2, 3), bends: w(2, 4),
    sixty: w(3, 0), frames: w(3, 1), and4: w(3, 2), it: w(3, 3), doesnt: w(3, 4), endW: w(3, 5),
  };
  const start = V.vertex.start;
  const end = sync.section('Hook', 1).lines[0].words[0].start;

  // --- the Model ------------------------------------------------------------------------------------------------
  // It falls from high over the downtown, faster and faster, and stops just over the crossing on "Vertex"; it hovers
  // there, rising and falling a little with the beat, and when the camera has caught up it sets off north up the
  // canyon (the avenue at x 160, between towers of 25 to 35 storeys), weaving a little, about 30 units a second.
  const LAND = [160, 2.2, 0];
  const FALL = { from: 45.72, at: [176, 135, -46] };
  const GO = V.fog.end + 0.95;                      // when the camera has reached the crossing
  const FLIGHT = spline([
    { t: GO, v: [0, 0, 0] }, { t: GO + 0.49, v: [0, 0, -6.3] }, { t: GO + 0.82, v: [0, 0.1, -14.3] },
    { t: V.alpha.start + 0.26, v: [0.9, 0.5, -38] }, { t: V.gloss.end, v: [-0.7, 0.9, -70] },
    // it slows as the lights come on, and fires its rays from the canyon's end; out into the plaza, through the glass
    // sphere (slower in the glass, as light is), and round to rest between the two spheres
    { t: V.shader.start, v: [0.4, 1.0, -108] }, { t: V.raytrace.start, v: [0.0, 1.0, -116] },
    { t: V.light.start, v: [0.0, 1.1, -137] }, { t: V.light.start + 0.2, v: [0.0, 1.2, -143.4] },
    { t: V.bends.start - 0.05, v: [0.3, 1.25, -148.6] }, { t: V.bends.end - 0.1, v: [2.4, 1.4, -152.6] },
    { t: V.bends.end + 0.25, v: [3.9, 0.9, -152.9] }, { t: V.bends.end + 0.8, v: [4.87, 0.6, -154.25] },
  ]);
  const modelPath = t => {
    if (t < start) {
      const s = clamp01((t - FALL.from) / (start - FALL.from));
      return mixv(FALL.at, LAND, s * s);
    }
    const bob = 0.18 * Math.sin(sync.beatAt(t) * Math.PI);
    if (t < GO) return [LAND[0], LAND[1] + bob * smooth((t - start) / 0.3), LAND[2]];
    const f = FLIGHT(t), at = [LAND[0] + f[0], LAND[1] + bob + f[1], LAND[2] + f[2]];
    return t >= EIGHT[0] && t < EIGHT[1] ? eight(t, at) : at;
  };
  const model = modelPath;
  // "and it doesn't end": a quick figure of eight round the two spheres as it pulls the glass one in: a loop round the
  // mirror, then one the other way round the glass, each as wide as half the way between their middles, so the two cross
  // between them, tightening as the glass comes in; from its rest in the gap and back to it
  const EIGHT = [V.frames.end, V.doesnt.start];
  function eight(t, rest) {
    const s = smooth((t - EIGHT[0]) / (EIGHT[1] - EIGHT[0])), g = glassAt(t), m = MIRROR;
    const dx = m[0] - g[0], dz = m[2] - g[2], d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d, R = d / 2;
    const [c, a0, dir, k] = s < 0.5 ? [m, Math.atan2(-uz, -ux), 1, s * 2] : [g, Math.atan2(uz, ux), -1, s * 2 - 1];
    const a = a0 + dir * 2 * Math.PI * k;
    const p = [c[0] + R * Math.cos(a), 2.9 + 0.25 * Math.sin(4 * Math.PI * s), c[2] + R * Math.sin(a)];
    return mixv(rest, p, smooth((t - EIGHT[0]) / 0.1) * (1 - smooth((t - EIGHT[1] + 0.1) / 0.1)));
  }

  // --- the camera -----------------------------------------------------------------------------------------------
  // From hook 1's last shot (the skyline, now night) it dives east of the downtown, over the low-rise blocks, down to
  // the avenue at z 0, low over the road, the Model ahead at the crossing; then turns right to follow it north.
  const key = (t, v) => ({ t, v: [...v.cam, v.yaw, v.pitch, v.fov] });
  const CAM = spline([
    key(start - 0.5, hook.view(start - 0.5)),
    key(start, hook.view(start - 1e-3)),
    { t: V.normal.start, v: [288, 21, -64, 4.18, 0.0, 1.0] },
    { t: V.texture.start, v: [262, 12, -34, 4.36, -0.03, 1.02] },
    { t: V.fog.start, v: [228, 4.5, -4, 4.6, 0.0, 1.06] },
    { t: V.fog.end + 0.2, v: [204, 1.9, 0.4, 4.7, 0.05, 1.1] },
    { t: GO - 0.25, v: [180, 1.75, 0.2, 4.72, 0.06, 1.1] },
    { t: GO + 0.15, v: [166, 1.75, 0, 4.75, 0.07, 1.1] },
    { t: GO + 0.5, v: [161, 1.8, -2.5, 6.0, 0.08, 1.1] },
    { t: V.buffer.start, v: [160.6, 1.85, -6, 6.25, 0.08, 1.1] },
    // then behind it up the canyon, low over the road, dropping back a little as it speeds up
    ...[0.5, 1.0, 1.5, 2.0, 2.6, 3.2, 3.8, 4.4, 5.0, 5.6, 6.2, 6.8].map((dt, i) => {
      const t = V.buffer.start + dt, m = model(t);
      const dx = [0.9, 0.4, -0.6, -0.9, 0.2, 0.8, 0.3, -0.5, -0.8, 0.1, 0.7, 0.2][i];
      return { t, v: [m[0] + dx, 1.9 + 0.15 * Math.min(i, 5), m[2] + 9 + 0.8 * Math.min(dt, 3.2), 6.28, 0.1, 1.1] };
    }),
  ]);
  // --- line 3's "light that bends": Whitted's plaza ----------------------------------------------------------------
  // Where the canyon opens, at the crossing at z -160, a plaza (the low blocks there cleared) with Whitted's picture in
  // it: a glass sphere floating over a checkerboard, a mirror sphere resting on it. They swell into being as the lights
  // reach them on "shader".
  const PLAZA = [136, -168, 184, -128];
  const GLASS = [160, 3.4, -146, 2.4], MIRROR = [166.5, 2.6, -157, 2.6];
  // the axis from the glass sphere to the mirror, and across it (level); where the gap between them will be, and the
  // glass sphere's place once it has glided up to the mirror for "it doesn't end" (a hand's width between them)
  const AXIS = (() => { const d = MIRROR.slice(0, 3).map((m, i) => m - GLASS[i]), n = Math.hypot(...d); return d.map(x => x / n); })();
  const ACROSS = (() => { const n = Math.hypot(AXIS[0], AXIS[2]); return [-AXIS[2] / n, 0, AXIS[0] / n]; })();
  const GAP = 1.2;
  const GAP_AT = MIRROR.slice(0, 3).map((m, i) => m - AXIS[i] * (MIRROR[3] + GAP / 2));
  const GLASS_TO = [...MIRROR.slice(0, 3).map((m, i) => m - AXIS[i] * (MIRROR[3] + GLASS[3] + GAP)), GLASS[3]];
  const swell = (o, t) => {
    const since = t - LIGHTS_AT - Math.hypot(o[0] - LIGHTS_FROM[0], o[2] - LIGHTS_FROM[1]) / 160;
    return [o[0], o[1], o[2], o[3] * smooth(since / 0.35)];
  };
  // On "light", a cut to the reverse: low in the plaza, the glass sphere ahead and the canyon's mouth behind it, the
  // Model coming out of the canyon at us through the glass; then the camera turns with it as it comes round to rest
  // between the spheres, bringing the mirror into view.
  const CUT = V.light.start;
  const look = (from, to) => {
    const d = to.map((v, i) => v - from[i]), h = Math.hypot(d[0], d[2]);
    return [Math.atan2(d[0], -d[2]), Math.atan2(d[1], h)];
  };
  // Then, as the drums stop for "sixty frames", it settles back to a still, wide view of the two spheres and the Model
  // between them; and on "and it doesn't end" it moves in between them to look into the mirror, where they reflect each
  // other for ever.
  const BREAK = V.sixty.start - 0.15, BACK = V.and4.start - 0.25;
  const glide = t => smooth((t - V.and4.start) / (V.doesnt.start + 0.35 - V.and4.start));
  const glassAt = t => mixv(GLASS, GLASS_TO, glide(t));
  const side = k => GAP_AT.map((g, i) => g - ACROSS[i] * k + (i === 1 ? 0.25 * k / 9 : 0));
  const PLAZA_CAM = spline([
    { t: CUT, v: [159.0, 1.35, -156.5, 1.05] }, { t: V.bends.start, v: [158.6, 1.45, -157.2, 1.05] },
    { t: V.bends.end + 0.3, v: [155.0, 2.0, -159.8, 1.1] }, { t: BREAK, v: [150.8, 2.3, -160.6, 1.15] },
    { t: BACK, v: [151.0, 2.35, -160.3, 1.15] },
    { t: V.doesnt.start, v: [...side(10), 1.0] }, { t: V.endW.start, v: [...side(6.2), 0.9] },
    { t: V.endW.end, v: [...side(5.2), 0.85] },
  ]);
  const PLAZA_AT = spline([
    { t: CUT, v: [160, 3.6, -128] }, { t: V.light.start + 0.3, v: [160, 3.4, -138] },
    { t: V.bends.start, v: [160.6, 3.4, -146] }, { t: V.bends.end + 0.3, v: [163.6, 3.1, -152.2] },
    { t: BREAK, v: [163.4, 2.9, -151.8] }, { t: BACK, v: [163.4, 2.9, -151.8] },
    { t: V.doesnt.start, v: GAP_AT }, { t: V.endW.end, v: GAP_AT },
  ]);
  // The plaza's neon, calmed round it, flicks up to full on each kick and snare and drops back: the city reacting to the
  // music, pulsing with the drums, still where they stop ("sixty frames"); held calm through hook 2.
  const neonCalm = now => {
    // (the hits' velocities are 66 to 86: brought up so a kick flicks it full, a snare nearly)
    const flash = 1.6 * Math.max(sync.envelope('kick', now, 9), sync.envelope('snare', now, 9));
    return 1 - Math.min(1, flash) * (1 - smooth((now - end) / 0.4));
  };
  // "it doesn't end": the glass sphere glides up to the mirror and turns to a mirror too, and the two reflect each other,
  // and the Model in the gap between them, back and forth
  const mirrored = t => smooth((t - V.it.start) / (V.doesnt.start + 0.3 - V.it.start));
  // --- behind the curtain: the glitch, after "bends" ------------------------------------------------------------
  // On the kick after "light that bends" the frame tears into bands showing the picture as the machine has it
  // (real.wgsl's tearAt): a new tear on each hit until the drums stop for "sixty frames"; the kick and the snare tear
  // the most, the hats keep it going.
  const TEARS = (() => {
    const hits = ['kick', 'snare', 'hat'].flatMap(d => sync.hits(d, V.bends.end, V.sixty.start).map(h => ({ t: h[0], d })));
    hits.sort((a, b) => a.t - b.t);
    return hits.filter((h, i) => !i || h.t - hits[i - 1].t > 0.02 || h.d !== 'hat');
  })();
  const TEAR_END = TEARS.length ? TEARS[TEARS.length - 1].t + 0.08 : 0;
  const glitch = t => {
    let i = -1;
    while (i + 1 < TEARS.length && TEARS[i + 1].t <= t) i++;
    if (i < 0 || t > TEAR_END + 0.05) return [0, 0, 0, 0];
    const hit = TEARS.filter(h => h.d !== 'hat' && h.t <= t).pop();
    const big = hit ? Math.exp(-(t - hit.t) / 0.12) : 0;
    return [(0.35 + 0.65 * big) * (1 - smooth((t - TEAR_END) / 0.05)), i + 1, 0, 0];
  };

  // the plaza's two floodlights (real.wgsl's FLOODS), on their masts: lit with the city
  const FLOODS = [[147, 13, -141], [175, 13, -159]];
  function drawFloods(t, draw) {
    const on = smooth((t - LIGHTS_AT - 0.3) / 0.2);
    if (on <= 0) return;
    for (const f of FLOODS) {
      draw.seg3(f, f, [0.85, 0.9, 1.0].map(c => c * 5 * on), -3.2);
      draw.seg3(f, f, [0.85, 0.9, 1.0].map(c => c * 0.4 * on), -14);
      draw.seg3([f[0], 0, f[2]], [f[0], f[1] - 0.3, f[2]], [0.3, 0.3, 0.35].map(c => c * 0.06), 0.15);
    }
  }
  // The plaza framed as Whitted framed his, from a little above. On "light that bends" the glass sphere whole in the
  // middle of the frame, the Model coming through it; then a still, wide view from higher, both spheres whole and the
  // Model between them over the checkerboard, which fills the lower half, the towers' neon only the upper; it comes down
  // to the low moves (PLAZA_CAM's, as first built) for "it doesn't end".
  const PLAZA_CAM_HIGH = spline([
    { t: CUT, v: [160.0, 4.4, -158.0, 0.92] }, { t: V.bends.start, v: [159.2, 4.6, -158.8, 0.92] },
    { t: V.bends.end + 0.3, v: [150.8, 6.9, -162.4, 1.08] }, { t: BREAK, v: [148.6, 7.6, -162.4, 1.1] },
    { t: BACK, v: [148.8, 7.6, -162.1, 1.1] },
  ]);
  const PLAZA_AT_HIGH = spline([
    { t: CUT, v: [160, 3.2, -146] }, { t: V.bends.start, v: [160.4, 3.1, -146.5] },
    { t: V.bends.end + 0.3, v: [163.0, 2.0, -151.6] }, { t: BREAK, v: [163.2, 1.7, -151.8] }, { t: BACK, v: [163.2, 1.7, -151.8] },
  ]);
  const plazaView = t => {
    let c = PLAZA_CAM(t), at = PLAZA_AT(t);
    if (t < V.doesnt.start) {
      const k = 1 - smooth((t - BACK) / (V.doesnt.start - BACK));
      c = mixv(c, PLAZA_CAM_HIGH(Math.min(t, BACK)), k);
      at = mixv(at, PLAZA_AT_HIGH(Math.min(t, BACK)), k);
    }
    const cam = c.slice(0, 3), [yaw, pitch] = look(cam, at);
    return { cam, yaw, pitch, fov: c[3], shift: 0 };
  };

  // once the Model sets off, the camera turns to keep it in view (the spline's own heading eased into a look at it)
  const view = t => {
    if (t >= CUT) return plazaView(t);
    let [x, y, z, yaw, pitch, fov] = CAM(t);
    const follow = smooth((t - GO) / 0.6);
    if (follow > 0) {
      const m = model(t);
      let at = Math.atan2(m[0] - x, -(m[2] - z));
      while (at < yaw - Math.PI) at += 2 * Math.PI;
      while (at > yaw + Math.PI) at -= 2 * Math.PI;
      yaw = mix(yaw, at, follow);
    }
    return { cam: [x, y, z], yaw, pitch, fov, shift: 0 };
  };

  const waves = [V.vertex.start, V.normal.start, V.texture.start, V.fog.start];

  // the Model in the world: its point in a halo, and a trail behind it while it moves fast (on its own path, or the one
  // a later scene gives it)
  function drawModel(t, draw, model = modelPath, trail = null, emph = 1) {
    if (opts.hideModel) return;                       // (for checks: the frame without it, to find it by)
    const p = model(t);
    // (the hero: brighter and a little larger than any other light it's among)
    const glow = (3.8 + 3 * Math.exp(-Math.max(0, t - start) * 5)) * emph, grow = 1 + 0.35 * (emph - 1);
    // (drawn where it is, through the glass sphere too, unbent: the Model coming out of the canyon at us through the
    // glass; opts.lensModel: bent by it, as the signs are. In verse 2's own time only: through the build's raindrop it's
    // bent with everything else)
    const ub = !opts.lensModel && t < end;
    draw.seg3(p, p, MODEL_GREEN.map(c => c * glow), -4.0 * grow, true, 0, 0, false, ub);
    draw.seg3(p, p, MODEL_GREEN.map(c => c * 0.6 * emph), -12 * grow, true, 0, 0, false, ub);
    draw.seg3(p, p, MODEL_GREEN.map(c => c * 0.14 * emph), -32 * grow, true, 0, 0, false, ub);
    // and a glow the size of a thing in the world, so near the camera it's near, a presence, not a distant star
    draw.seg3(p, p, MODEL_GREEN.map(c => c * 0.5 * emph), 0.09, true, 0, 0, false, ub);
    let prev = p;
    // a long trail while it falls, a short one in flight; or what a later scene asks for ({ n, dt }: how many samples
    // of its path, how far apart in time)
    // (where the path bends hard, its loop round the sun, a step is split, as finely as the bend needs)
    const tr = typeof trail === 'number' ? { n: trail, dt: 0.012 } : trail ?? { n: t < start ? 24 : 8, dt: 0.012 };
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    for (let k = 1; k <= tr.n; k++) {
      const q = model(t - k * tr.dt), len = dist(prev, q);
      if (len <= 0.05) { prev = q; continue; }
      const mid = model(t - (k - 0.5) * tr.dt), off = dist(mid, prev.map((v, i) => (v + q[i]) / 2)) / len;
      const pieces = off < 0.01 ? 1 : off < 0.04 ? 2 : off < 0.1 ? 4 : 8;
      let a = prev;
      for (let j = 1; j <= pieces; j++) {
        const u = k - 1 + j / pieces, b = j === pieces ? q : j * 2 === pieces ? mid : model(t - u * tr.dt);
        draw.seg3(a, b, MODEL_GREEN.map(c => c * (1 - u / (tr.n + 1)) ** 2 * 1.6 * emph), -2.2 * grow, true, 0, 0, true, ub);
        a = b;
      }
      prev = q;
    }
  }

  // --- the lyric -----------------------------------------------------------------------------------------------
  // Each word stands in the air ahead of the camera as it's sung, big, and made of its own technique: VERTEX in points,
  // NORMAL in lines with their normals, TEXTURE in a test checker, FOG fading into the fog. It stays where it stands
  // and the camera flies on under it as the next word comes; FOG waits in the street.
  const shout = text => text.toUpperCase().replace(/[^A-Z]/g, '');
  const unit = v => { const n = Math.hypot(...v); return v.map(x => x / n); };
  const along = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  // A word stood in the world where the camera sees it as it's sung: its middle on the ray through `at` (frame units)
  // `dist` away, `fill` of the frame wide, upright and square to that view. It stays there, and goes at `until`.
  function stand(word, kind, { until, at = [960, 330], fill = 0.55, dist = 60, when = word.start + 0.08 }) {
    const text = shout(word.text), shape = letters(text, 1), c = view(when);
    const k = Math.tan(c.fov / 2), cy = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    const fwd = [Math.sin(c.yaw) * cy, sp, -Math.cos(c.yaw) * cy], right = [Math.cos(c.yaw), 0, Math.sin(c.yaw)];
    const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
    const sx = (at[0] / 960 - 1) * k, sy = (1 - at[1] / 540) * k * 9 / 16;
    const dir = unit(fwd.map((f, i) => f + right[i] * sx + up[i] * sy));
    const mid = c.cam.map((v, i) => v + dir[i] * dist);
    const size = fill * 2 * k * dist / shape.width, width = shape.width * size;
    const P = ([x, y]) => [mid[0] + right[0] * (x * size - width / 2), mid[1] - (y + 0.5) * size, mid[2] + right[2] * (x * size - width / 2)];
    return { word, kind, until, size, strokes: shape.strokes.map(s => s.map(P)), right, away: dir };
  }
  const WORDS = [
    stand(V.vertex, 'points', { until: V.normal.start + 0.05, at: [960, 420], when: V.vertex.start + 0.3, dist: 45, fill: 0.6 }),
    stand(V.normal, 'normals', { until: V.texture.start + 0.05, at: [960, 440], when: V.normal.start + 0.25, dist: 40, fill: 0.6 }),
    stand(V.texture, 'checker', { until: V.fog.start + 0.05, at: [960, 460], when: V.texture.start + 0.25, dist: 36, fill: 0.62 }),
    stand(V.fog, 'fog', { until: GO - 0.3, at: [960, 470], when: V.fog.start + 0.1, dist: 22, fill: 0.4 }),
  ];
  const WARM = [1.0, 0.93, 0.8];                      // the lyric's light: warmer than the city's vertices
  function drawWord(t, W, draw) {
    if (t < W.word.start) return;
    const age = t - W.word.start, gone = 1 - smooth((t - W.until) / 0.12);
    if (gone <= 0) return;
    const reveal = clamp01(age / 0.16);
    const n = W.strokes.reduce((a, s) => a + s.length - 1, 0);
    const cut = reveal * n;
    let k = 0;
    // FOG walks off into the fog as it's sung, and the fog swallows it
    const off = W.kind === 'fog' ? W.away.map(v => v * (30 * age + 40 * age * age)) : [0, 0, 0];
    const fade = W.kind === 'fog' ? Math.exp(-age * 1.6) : 1;
    const moved = p => p.map((v, q) => v + off[q]);
    const lit = (c, x) => c.map(v => v * x * gone * fade);
    for (const s of W.strokes) for (let i = 1; i < s.length; i++, k++) {
      if (k >= cut) return;
      const a = moved(s[i - 1]), b = moved(s[i]), len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len, (b[2] - a[2]) / len];
      // the stroke's normal in the word's plane
      const dr = d[0] * W.right[0] + d[2] * W.right[2];
      const nrm = unit([-d[1] * W.right[0], dr, -d[1] * W.right[2]]);
      if (W.kind === 'points') {
        // the stroke's vertices, and points between them so the straight strokes read
        const m = Math.max(1, Math.round(len / (W.size * 0.16)));
        const flash = 1 + 2 * Math.exp(-age * 7);
        for (let j = i === 1 ? 0 : 1; j <= m; j++) { const p = along(a, b, j / m); draw.seg3(p, p, lit(WARM, 2.2 * flash), -2.6, false); }
      } else if (W.kind === 'normals') {
        draw.seg3(a, b, lit(WARM, 1.1), -1.4, false);
        // its normals, out of both sides: brighter the more they face the Model, as a sunflower turns to the sun
        const m = Math.max(1, Math.round(len / (W.size * 0.3)));
        const to = model(t);
        for (let j = 0; j < m; j++) {
          const at = along(a, b, (j + 0.5) / m), L = W.size * 0.2 * smooth((age - 0.04) / 0.12);
          for (const sgn of [1, -1]) {
            const nn = nrm.map(x => x * sgn), toward = unit(to.map((v, q) => v - at[q]));
            const face = Math.max(0, nn[0] * toward[0] + nn[1] * toward[1] + nn[2] * toward[2]);
            const col = mixv([0.3, 0.45, 1.0].map(c => c * 0.7), MODEL_GREEN.map(c => c * 1.8), face * face);
            draw.seg3(at, at.map((v, q) => v + nn[q] * L), lit(col, 1), -1.1, false);
          }
        }
      } else if (W.kind === 'checker') {
        // a strip of the test checker along the stroke, two squares wide, each square filled with scanlines
        const sq = W.size * 0.11, m = Math.max(1, Math.round(len / sq)), step = len / m;
        for (let j = 0; j < m; j++) for (const row of [-0.5, 0.5]) {
          const on = (j + (row > 0 ? 1 : 0) + k) % 2 === 0;
          const c = along(a, b, (j + 0.5) / m).map((v, q) => v + nrm[q] * row * sq);
          for (const off of [-1 / 3, 0, 1 / 3]) {
            const o = c.map((v, q) => v + nrm[q] * off * sq);
            draw.seg3(o.map((v, q) => v - d[q] * step * 0.45), o.map((v, q) => v + d[q] * step * 0.45),
              lit(on ? WARM : [0.5, 0.55, 0.65], on ? 1.3 : 0.16), sq * 0.11, false);
          }
        }
      } else {
        // FOG: lines of light, which the fog swallows as it rolls over them (the beam's lines are fogged too)
        draw.seg3(a, b, lit(WARM, 2.0), -2.4, false);
      }
    }
  }

  // --- line 3: "shader", the lights come back on --------------------------------------------------------------
  // In a wave from where the Model is when it's sung: the windows one by one (real.wgsl), and in the neon city the
  // towers' tubes and these signs, each blinking into life as the wave reaches it. The signs are blades out from the
  // canyon's walls, square to the street, lettered down their length in the beam's one-line letters as neon is bent,
  // each a word from the song, and doubled in the wet road.
  const LIGHTS_AT = V.shader.start - 0.02, LIGHTS_FROM = (() => { const m = model(V.shader.start); return [m[0], m[2]]; })();
  // "raytrace": the Model's burst of rays (real.wgsl's worldBeam traces them)
  const RAYS_AT = V.raytrace.start - 0.03, RAYS_FROM = model(RAYS_AT);
  const SIGN_WORDS = ['REAL', 'TIME', 'PIXELS', 'VOXELS', 'BLIT', 'SYNC', 'VERTEX', 'GLOSS', 'TOKEN', 'TENSOR', 'LOSS',
    'GAMES', 'POINT', 'LINES', 'FOG', 'ALPHA', 'CYCLE', 'BUFFER'];
  const NEON = [[1.0, 0.08, 0.55], [0.05, 0.8, 1.0], [0.55, 0.15, 1.0], [1.0, 0.45, 0.05], [1.0, 0.06, 0.12]];   // never the Model's green
  const rnd = (k => () => { k = (k * 16807) % 2147483647; return k / 2147483647; })(91);
  // (a sign goes up only where its wall's building is tall enough to hold it: worldBeam checks against the city's plan)
  const SIGNS = [...Array(36)].map((_, k) => {
    const word = SIGN_WORDS[k % SIGN_WORDS.length];
    const west = (k * 7) % 3 !== 0, wall = west ? 156.88 : 163.12, side = west ? 1 : -1;
    const z = -98 - k * 6 - rnd() * 3, cap = 0.62, pitch = 0.92, bw = 0.95, y0 = 2.6 + rnd() * 6;
    const strokes = [];
    [...word].forEach((ch, j) => {
      const g = letters(ch, cap), v = y0 + (word.length - 1 - j) * pitch;       // the first letter at the top
      // (read left to right from down the street, on either wall)
      for (const st of g.strokes) strokes.push(st.map(([x, y]) => [wall + side * (0.2 + bw / 2) + x - g.width / 2, v - y, z]));
    });
    const top = y0 + word.length * pitch, a = wall + side * 0.12, b = wall + side * (0.28 + bw);
    strokes.push([[a, y0 - 0.25, z], [b, y0 - 0.25, z], [b, top, z], [a, top, z], [a, y0 - 0.25, z]]);   // its frame
    return { strokes, color: NEON[(k * 3 + 1) % NEON.length], delay: rnd() * 0.25, at: [wall, z], side, top };
  });
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  function drawSigns(t, draw) {
    for (const [k, S] of SIGNS.entries()) {
      const since = (t - LIGHTS_AT) - Math.hypot(S.at[0] - LIGHTS_FROM[0], S.at[1] - LIGHTS_FROM[1]) / 160 - S.delay;
      if (since <= 0) continue;
      const on = since > 0.22 ? 1 : (hash(Math.floor(t * 40), k) > 0.45 ? 1 : 0);
      if (!on) continue;
      const c = S.color;
      for (const st of S.strokes) for (let i = 1; i < st.length; i++) {
        const a = st[i - 1], b = st[i];
        draw.seg3(a, b, c.map(x => x * 2.6), 0.05, true, S.side, S.top);                // the tube
        draw.seg3(a, b, c.map(x => x * 0.1), 0.3, true, S.side, S.top);                 // its glow in the wet air
        // and in the wet road, smeared by the rain's ripples (hidden behind buildings too: from above the roofs, as final hook
        // 1 sees the canyon, its doubles under the street would show through the blocks in front)
        draw.seg3([a[0], -a[1], a[2]], [b[0], -b[1], b[2]], c.map(x => x * 0.5), 0.14, true, S.side, S.top);
      }
    }
  }

  // --- line 3's words on a display board --------------------------------------------------------------------------
  // An LED board on a steel gantry across the canyon's mouth, bolted to the walls either side, high over the road: the
  // camera flies at it and under it up the canyon on "shader" and "raytrace", and the reverse in the plaza on "light that
  // bends" sees it from the other side over the glass sphere. Double-sided, so it reads from where the camera is. It
  // lights with the city's neon, and each word as it's sung wipes across it, the dots switching column by column; dark
  // again as the drums stop for "sixty frames". Its dots in amber (the city's neon is pink, blue, violet; the Model's is
  // green), doubled in the wet road.
  const FONT = {   // 5 x 7, a row a string, top first
    A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
    C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'], D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
    E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
    H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'], I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
    L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'], N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
    R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'], S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
    T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'], Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  };
  const BOARD = { x0: 157.2, x1: 162.8, z: -126.4, y0: 7.6, cols: 47, rows: 9 };
  BOARD.pitch = (BOARD.x1 - BOARD.x0) / (BOARD.cols - 1);
  BOARD.y1 = BOARD.y0 + BOARD.pitch * (BOARD.rows - 1);
  const BOARD_WORDS = [V.shader, V.raytrace, V.light, V.that, V.bends].map(w => ({ w, text: shout(w.text) }));
  const BOARD_OFF = V.sixty.start - 0.15;
  // the board's dots lit for a word: [column, row], the word centred, rows from the top (a row of margin each side)
  const boardDots = text => {
    const n = text.length * 6 - 1, c0 = Math.floor((BOARD.cols - n) / 2), dots = [];
    [...text].forEach((ch, i) => (FONT[ch] || []).forEach((row, r) => [...row].forEach((b, c) => {
      if (b === '1') dots.push([c0 + i * 6 + c, r + 1]);
    })));
    return dots;
  };
  BOARD_WORDS.forEach(b => { b.dots = boardDots(b.text); });
  const BOARD_AMBER = [1.0, 0.5, 0.08];
  function drawBoard(t, now, v, draw) {
    if (now >= end) return;
    const since = (t - LIGHTS_AT) - Math.hypot(160 - LIGHTS_FROM[0], BOARD.z - LIGHTS_FROM[1]) / 160 - 0.05;
    if (since <= 0 || t >= BOARD_OFF + 0.3) return;
    const power = since > 0.2 ? 1 : (hash(Math.floor(t * 40), 99) > 0.45 ? 1 : 0.2);
    const dying = t >= BOARD_OFF ? (hash(Math.floor(t * 40), 98) > 0.6 ? 0.3 : 0) : 1;
    // which way it reads: from the side the camera is on
    const flip = v.cam[2] < BOARD.z, X = c => (flip ? BOARD.x1 - c * BOARD.pitch : BOARD.x0 + c * BOARD.pitch);
    const Y = r => BOARD.y1 - r * BOARD.pitch, z = BOARD.z;
    // the gantry: a truss across from wall to wall over the board, and the board itself, dark
    const steel = [-0.5, -0.5, -0.5], top = BOARD.y1 + 0.5;
    draw.seg3([156.88, top, z], [163.12, top, z], steel, 0.12);
    draw.seg3([156.88, top + 0.45, z], [163.12, top + 0.45, z], steel, 0.08);
    for (let i = 0; i <= 8; i++) {
      const x = 156.88 + 6.24 * i / 8;
      draw.seg3([x, top, z], [x, top + 0.45, z], steel, 0.05);
      if (i < 8) draw.seg3([x, top, z], [156.88 + 6.24 * (i + 1) / 8, top + 0.45, z], steel, 0.04);
    }
    for (let r = 0; r <= 6; r++) {
      const y = BOARD.y0 - 0.12 + (BOARD.y1 - BOARD.y0 + 0.24) * r / 6;
      draw.seg3([BOARD.x0 - 0.15, y, z + 0.03], [BOARD.x1 + 0.15, y, z + 0.03], [-0.85, -0.85, -0.85], 0.2);
    }
    draw.seg3([BOARD.x0 - 0.1, top, z], [BOARD.x0 - 0.1, BOARD.y1, z], steel, 0.05);
    draw.seg3([BOARD.x1 + 0.1, top, z], [BOARD.x1 + 0.1, BOARD.y1, z], steel, 0.05);
    // the words: the one sung last, wiping in across the board over the one before (a column every 2.5 ms)
    const k = BOARD_WORDS.findLastIndex(b => t >= b.w.start);
    const now0 = k >= 0 ? BOARD_WORDS[k] : null, before = k > 0 ? BOARD_WORDS[k - 1] : null;
    const wipe = now0 ? (t - now0.w.start) / 0.0025 : 0;
    const lit = new Set();
    if (now0) for (const [c, r] of now0.dots) if (c <= wipe) lit.add(c * 16 + r);
    if (before) for (const [c, r] of before.dots) if (c > wipe) lit.add(c * 16 + r);
    const on = power * dying;
    for (let c = 0; c < BOARD.cols; c++) for (let r = 0; r < BOARD.rows; r++) {
      const p = [X(c), Y(r), z + (flip ? -0.06 : 0.06)];
      if (lit.has(c * 16 + r) && on > 0) {
        draw.seg3(p, p, BOARD_AMBER.map(x => x * 1.5 * on), 0.07);
        draw.seg3([p[0], -p[1], p[2]], [p[0], -p[1], p[2]], BOARD_AMBER.map(x => x * 0.35 * on), 0.12);   // in the wet road
      } else {
        draw.seg3(p, p, BOARD_AMBER.map(x => x * 0.05), 0.06);                                    // a dot unlit
      }
    }
  }

  // --- line 2: the depth buffer for a beat on "buffer" (and the fog goes with it), the towers to glass on "alpha", the
  // rain from "bump", and the road wet from "gloss", each wave from where the Model is when it's sung
  const at2 = w => { const m = model(w.start); return [m[0], m[2]]; };
  // the Model's light: strong over the open crossing, gentler in the narrow canyon, where the walls are close
  // (and once the city's own lights are back, gentler still)
  const power = t => mix(mix(mix(260, 110, smooth((t - GO) / 0.8)), 10, smooth((t - V.shader.start - 0.2) / 0.8)), 28,
    smooth((t - V.raytrace.end) / 0.5));
  const line2 = t => ({
    depth: smooth((t - V.buffer.start + 0.02) / 0.04) * (1 - smooth((t - V.buffer.start - 0.42) / 0.14)),
    rain: smooth((t - V.bump.start + 0.05) / 0.9),
    wetAt: V.gloss.start - 0.05, wetFrom: at2(V.gloss),
    glassAt: V.alpha.start, glassFrom: at2(V.alpha),
  });
  const line3 = () => ({ lightsAt: LIGHTS_AT, from: LIGHTS_FROM });
  // how much of the wet road is a mirror: all of it on "gloss"; once the city's lights are back, puddles, and wet asphalt
  // between them that draws each light out into a streak (the street has enough going on without its double)
  const puddles = t => mix(1, 0.3, smooth((t - V.shader.start - 0.3) / 1.0));
  // the dystopia's murk (the neon city), thickening as the lights come on: smog along the street, a layer above where
  // the towers' tops are lost, lit from below by the city
  const murk = t => {
    const k = smooth((t - V.shader.start) / 1.2);
    return [0.009 * k, 0.035 * k, 0.6 * k, 24];
  };

  // --- line 2's words: a flock that writes ----------------------------------------------------------------------
  // As the Model sets off up the canyon, a flock of points pours out of it and wheels round it as it flies (boids).
  // On each word the birds nearest each place in it fly there and hold it while it's sung, the word riding a little
  // above and behind the Model, square to the camera; then they go back to the flock. Each word in its technique:
  // BUFFER white (near is white in the depth buffer), ALPHA fading out across itself, BUMP pushed out by a bump that
  // runs through it, GLOSS doubled in the wet road.
  const LINE2 = [V.buffer, V.alpha, V.bump, V.and, V.gloss, V.shader];
  const SCATTER = V.shader.start + 0.5;             // the flock flies off into the city, and the lights come on behind it
  const placesOf = w => {
    const text = shout(w.text), shape = letters(text, 1), cap = Math.min(1.0, 5.2 / shape.width), pts = [];
    for (const st of shape.strokes) for (let i = 1; i < st.length; i++) {
      const [ax, ay] = st[i - 1], [bx, by] = st[i], m = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 0.15));
      for (let j = i === 1 ? 0 : 1; j <= m; j++) pts.push([(ax + (bx - ax) * j / m - shape.width / 2) * cap, -(ay + (by - ay) * j / m + 0.5) * cap]);
    }
    return { pts, width: shape.width * cap };
  };
  const PLACES = LINE2.map(placesOf);
  // where a word stands at t: just behind the Model, a little above the camera's eye, square to its view
  const wordFrame = t => {
    const m = model(t), c = view(t), back = unit([c.cam[0] - m[0], 0, c.cam[2] - m[2]]);
    return { base: [m[0] + back[0] * 2, c.cam[1] + 1.1, m[2] + back[2] * 2], right: [Math.cos(c.yaw), 0, Math.sin(c.yaw)], back };
  };
  // the words alternate between two rows, so each one gathers in clear air while the last lets go
  const ROW = [0.85, -0.8, 0.85, -0.8, 0.85, -0.2];
  const placeAt = (wi, t, [x, y0], f = wordFrame(t)) => {
    const y = y0 + ROW[wi];
    let out = 0;
    if (LINE2[wi] === V.bump) out = 0.5 * Math.exp(-(((x / PLACES[wi].width + 0.5) - (t - V.bump.start + 0.1) * 3) ** 2) / 0.02);
    return [f.base[0] + f.right[0] * x + f.back[0] * out, f.base[1] + y, f.base[2] + f.right[2] * x + f.back[2] * out];
  };
  // (worked out in slices while the start-up waits, or at once the first time it's drawn: jobs.js)
  const FLOCK_FROM = GO + 0.05, FLOCK_TO = SCATTER + 0.8;
  let FLOCK = null;
  const flockJob = job(() => flockSteps({
    n: 700, from: FLOCK_FROM, to: FLOCK_TO, leader: model, home: [0, 2.6, 1.5], spread: 2.6, fastest: 9, scatter: SCATTER,
    bounds: { lo: [157.5, 0.4, -1e4], hi: [162.5, 22, 1e4] },
    // each word's birds start for it a third of a second before it's sung (not before the last word was), and let go
    // as the next is sung
    words: LINE2.map((w, i) => ({
      gather: Math.max(i ? LINE2[i - 1].start + 0.05 : 0, w.start - 0.34), on: w.start - 0.03,
      off: w === V.shader ? SCATTER : i < LINE2.length - 1 ? LINE2[i + 1].start - 0.03 : w.end + 0.3, release: 0.18,
      slots: t => { const f = wordFrame(t); return PLACES[i].pts.map(p => placeAt(i, t, p, f)); } })),
  }));
  const bird = [0, 0, 0], was = [0, 0, 0];
  function drawFlock(t, draw) {
    if (t < FLOCK_FROM || t > FLOCK_TO) return;
    FLOCK ??= flockJob.get();
    // each bird's streak is its motion in the last 60th of a second as the camera saw it: the camera's own move taken
    // out, so a letter riding along with the camera stays a point
    const c1 = view(t), c0 = view(t - 1 / 60).cam, move = c1.cam.map((v, k) => v - c0[k]);
    const right = [Math.cos(c1.yaw), 0, Math.sin(c1.yaw)];
    for (let i = 0; i < FLOCK.n; i++) {
      if (t < FLOCK.born(i) || !FLOCK.at(t, i, bird)) continue;
      FLOCK.at(t - 1 / 60, i, was);
      for (let k = 0; k < 3; k++) was[k] = (was[k] + move[k] + bird[k]) / 2;    // half a frame's streak: a bird, not a dash
      // every bird alike; a word's birds light up as it's sung, and fade as they let go
      const { word, place, lit } = FLOCK.writing(t, i);
      const away = 1 - smooth((t - SCATTER - 0.1) / 0.45);                   // gone into the city
      if (away <= 0) continue;
      let k = (0.4 + 2.0 * lit) * away;
      if (lit > 0 && LINE2[word] === V.alpha) k = 0.4 + 2.0 * lit * (1 - 0.85 * (PLACES[word].pts[place][0] / PLACES[word].width + 0.5));
      // a bird holding its place is a still point (its streak would only be the camera turning)
      draw.seg3(lit > 0.5 ? [...bird] : [...was], [...bird], WARM.map(c => c * k), -1.3, lit === 0);
      // GLOSS shines: each point a glint, a little star that catches and lets go, a point at a time
      if (lit > 0 && LINE2[word] === V.gloss) {
        const g = Math.max(0, Math.sin(t * 9 + place * 2.4)) ** 6 * lit;
        if (g > 0.02) {
          const L = 0.16 * g;
          draw.seg3(bird.map((v, q) => v - right[q] * L), bird.map((v, q) => v + right[q] * L), WARM.map(c => c * 1.4 * g), -1.0, false);
          draw.seg3([bird[0], bird[1] - L, bird[2]], [bird[0], bird[1] + L, bird[2]], WARM.map(c => c * 1.4 * g), -1.0, false);
        }
      }
    }
  }

  // --- line 4's "sixty frames": the panel --------------------------------------------------------------------------
  // The film's first panel, pulled up on "sixty" as the drums stop: the machine's own numbers, read from it as it plays.
  // Each frame's GPU time (from the timestamps the GPU writes at the frame's start and end) in a graph running under the
  // line a frame has at sixty a second, 16.7 ms; how many frames a second it's drawing, measured; the frame of the film
  // it's on (sixty a second, by the song's clock); and the size it draws at. Drawn by the beam in the Model's green, over
  // a dimmed patch of the picture. It stays while "it doesn't end", and goes as the hook comes in.
  const HISTORY = 150, gpuMs = new Float32Array(HISTORY);
  let head = 0, lastNow = null, fps = 60;
  function record(draw) {
    gpuMs[head] = draw.stats().gpuMs || 0;
    head = (head + 1) % HISTORY;
    const now = performance.now();
    if (lastNow !== null) { const ms = now - lastNow; if (ms > 0 && ms < 250) fps += (1000 / ms - fps) * 0.05; }
    lastNow = now;
  }
  const PANEL = { x: 96, y: 742, w: 610, h: 250 }, PANEL_ON = V.sixty.start - 0.02, PANEL_OFF = end - 0.1;
  const panelShown = t => smooth((t - PANEL_ON) / 0.3) * (1 - smooth((t - PANEL_OFF) / 0.15));
  function drawPanel(t, draw) {
    const shown = panelShown(t);
    if (shown <= 0) return null;
    const s = draw.stats(), drop = 50 * (1 - smooth((t - PANEL_ON) / 0.3));        // pulled up into place
    const { x, w, h } = PANEL, y = PANEL.y + drop;
    // everything as strokes of the beam, written in as it comes up
    const strokes = [];
    const box = (x0, y0, x1, y1) => strokes.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]);
    const text = (str, x0, base, cap, right = false) => {
      const L = letters(str, cap), dx = right ? x0 - L.width : x0;
      for (const st of L.strokes) strokes.push(st.map(([a, b]) => [dx + a, base + b]));
    };
    box(x, y, x + w, y + h);
    text('FRAME TIME', x + 24, y + 42, 20);
    text(`${Math.round(fps)} FPS`, x + w - 24, y + 42, 20, true);
    const gx0 = x + 24, gx1 = x + w - 24, gy0 = y + 62, gy1 = y + 192, top = 20;
    const gy = ms => gy1 - Math.min(ms, top) / top * (gy1 - gy0);
    strokes.push([[gx0, gy1], [gx1, gy1]]);
    for (let k = 0; k < 24; k++) {                                   // the budget, dashed: 16.7 ms
      const a = gx0 + (gx1 - gx0) * k / 24, b = a + (gx1 - gx0) / 48;
      strokes.push([[a, gy(1000 / 60)], [b, gy(1000 / 60)]]);
    }
    text('16.7 MS', gx1, gy(1000 / 60) - 8, 13, true);
    const graph = [];
    for (let k = 0; k < HISTORY; k++) graph.push([gx0 + (gx1 - gx0) * k / (HISTORY - 1), gy(gpuMs[(head + k) % HISTORY])]);
    strokes.push(graph);
    text(`GPU ${(s.gpuMs || 0).toFixed(1)} MS    FRAME ${Math.floor(t * 60)}    ${s.w} X ${s.h}`, x + 24, y + 228, 15);
    // written by the beam, a stroke at a time
    let total = 0;
    for (const st of strokes) for (let i = 1; i < st.length; i++) total += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]);
    let left = total * smooth((t - PANEL_ON) / 0.4);
    const k = 1.1 * shown, col = MODEL_GREEN.map(c => c * k);
    for (const st of strokes) for (let i = 1; i < st.length && left > 0; i++) {
      const [ax, ay] = st[i - 1], [bx, by] = st[i], len = Math.hypot(bx - ax, by - ay), f = Math.min(1, left / Math.max(len, 1e-6));
      draw.seg(ax, ay, ax + (bx - ax) * f, ay + (by - ay) * f, ...col, 1.3);
      left -= len;
    }
    return { panel: [x - 14, y - 14, x + w + 14, y + h + 14], panelDim: 0.88 * shown };
  }

  return {
    V, start, end, model, GLASS, MIRROR, GLASS_TO, PLAZA, record, gpuMs: () => ({ gpuMs, head, fps }),
    // the Model falling in hook 1's last moments: its light added to the hook's world
    during(t, real, draw) {
      if (t < FALL.from || t >= start || !real) return real;
      drawModel(t, draw);
      return { ...real, verse2: { model: model(t), power: opts.hideModel ? 0 : 260, color: MODEL_GREEN, ring: [0, 0, 1, 1],
        waves: [1e6, 1e6, 1e6, 1e6], fog: [0, 0, 0, 0], fill: [0, 1, 0, 0], checker: 0 } };
    },
    // The world at t. A later scene that carries it on (hook 2) passes `now`, the song's time (t stays at verse 2's last
    // moment, so the world holds as it was), its own camera (`view`, a function of time) and its own path for the Model.
    // `bare`: the city alone, as it stands at t, without the Model, the words or the flock (the ending's window).
    frame(t, draw, { now = t, view: viewAt = view, model: modelAt = modelPath, panel: panelOn = true, trail = null, emph = 1,
      floods = true, bare = false } = {}) {
      const night = hook.frame(Math.min(t, hook.end - 1e-3));
      const v = viewAt(now);
      if (!bare) {
        drawModel(now, draw, modelAt, trail, emph);
        for (const W of WORDS) drawWord(t, W, draw);
        drawFlock(t, draw);
      }
      drawSigns(t, draw);
      drawBoard(t, now, v, draw);
      if (floods) drawFloods(t, draw);
      record(draw);
      const panel = panelOn ? drawPanel(t, draw) : null;
      const fill = [0.45, 0.75, 0.48], n = Math.hypot(...fill);
      return { ...night, ...v, exposure: night.exposure,
        clock: night.clock + Math.max(0, now - hook.end),
        // (the old pipeline's lamp, lit while the city's being rebuilt, goes out as the city's own lights come back)
        verse2: { model: modelAt(now), power: opts.hideModel ? 0 : power(t), color: MODEL_GREEN, ring: [LAND[0], LAND[2], 240, 1.6], waves,
          fog: [0.03 * (1 - smooth((t - V.buffer.start) / 0.5)), 7, 0.14, 0.0012],
          fill: [...fill.map(x => x / n), 0.5 * (1 - smooth((t - V.shader.start) / 0.6))],
          checker: 0.22, puddles: puddles(t), line2: line2(t), line3: line3(), murk: murk(t),
          whitted: { glass: swell(glassAt(t), t), mirror: swell(MIRROR, t), plaza: PLAZA, rays: [RAYS_AT, ...RAYS_FROM],
            // (the glass's index given, so the beam's lines behind it, the signs and the board, are bent through it as the
            // build's drop bends them, not drawn over it: the lens alone, no pass of its own; in verse 2's own time only)
            orbs: [mirrored(t), 140, neonCalm(now), now < end && opts.lensLines !== false ? 1.5 : 0], ...(now < end ? { lens: true } : {}) },
          glitch: glitch(t) },
        beamWindow: [Math.floor(v.cam[0] / 8), Math.floor(v.cam[2] / 8) - 12], ...(panel ? { panel } : {}) };
    },
  };
}
