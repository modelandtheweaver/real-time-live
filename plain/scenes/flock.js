// A flock (Reynolds' boids, 1987): each bird steers by what its neighbours do, keeping its distance (separation),
// matching their heading (alignment) and closing on their middle (cohesion), and the flock as a whole follows a
// leader. Here a flock can also write: a moment before a word, the birds nearest each place in it start to steer for
// it, curving in through the flock, and arrive as it's sung; they hold it, lit, while it's sung, then let go and are
// taken back into the flow. Two words can be gathering and held at once.
//
// The flight is worked out once, at load, a step every 120th of a second from its first moment, and kept, so the
// scene can draw any moment of it (seeking and the scrubber cost nothing, and every run is the same). Worked a step at a
// time (flockSteps, a generator: jobs.js), so the start-up can do it in slices.

import { finish } from '../jobs.js';

const mulberry = seed => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// { n, from, to, rate, seed,
//   leader(t) -> [x, y, z]       the point the flock keeps round (and is born from),
//   home: [dx, dy, dz]           where the flock's middle sits from the leader,
//   bounds: { lo: [x, y, z], hi: [x, y, z] }   walls it keeps inside,
//   words: [{ gather, on, off, release, slots(t) -> [[x, y, z], ...] }]   the places each word's birds steer for from
//                                    `gather`, hold from `on` to `off`, and let go of over `release` seconds,
//   scatter: when the flock breaks up, every bird flying out from the leader, sideways and up }
export function* flockSteps({ n, from, to, rate = 120, seed = 7, leader, home = [0, 0, 0], bounds, words = [],
  spread = 2.2, birth = 0.6, fastest = 14, scatter = Infinity }) {
  const rnd = mulberry(seed);
  const steps = Math.ceil((to - from) * rate) + 1, dt = 1 / rate;
  const P = new Float32Array(steps * n * 3);
  const pos = new Float32Array(n * 3), vel = new Float32Array(n * 3);
  const word = new Int32Array(n).fill(-1);          // the word each bird is writing, or -1
  const slot = new Int32Array(n).fill(-1);          // and its place in it
  const W = new Int8Array(steps * n), S = new Int16Array(steps * n), G = new Uint8Array(steps * n);  // at every step:
                                                    // the word, the place, how lit it is (for drawing)
  const born = new Float32Array(n);                 // when each bird leaves the leader
  const burst = new Float32Array(n * 3);            // and how it bursts out
  const l0 = leader(from);
  for (let i = 0; i < n; i++) {
    born[i] = from + birth * rnd();
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = l0[k]; burst[i * 3 + k] = (rnd() - 0.5) * 12; }
  }
  // neighbours by a grid: each bird's cell, the birds sorted by cell, and where each cell's run starts (a hash of
  // the cell into a table, so the grid can be anywhere)
  const CELL = 0.45, TABLE = 8192;
  const cellOf = (x, y, z) => {
    const h = Math.imul(Math.floor(x / CELL), 73856093) ^ Math.imul(Math.floor(y / CELL), 19349663) ^ Math.imul(Math.floor(z / CELL), 83492791);
    return (h >>> 0) & (TABLE - 1);
  };
  const cells = new Int32Array(n), order = new Int32Array(n), first = new Int32Array(TABLE + 1);
  const started = new Uint8Array(words.length);
  // how hard a word's birds steer for their places at t: rising from `gather` to `on`, held, falling over `release`
  const pull = (w, t) => t < w.on ? smooth((t - w.gather) / (w.on - w.gather))
    : t < w.off ? 1 : 1 - smooth((t - w.off) / (w.release ?? 0.25));
  const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const acc = new Float32Array(3);
  for (let s = 0; s < steps; s++) {
    yield;
    const t = from + s * dt;
    const L = leader(t), Ln = leader(t + dt), Lv = [0, 1, 2].map(k => (Ln[k] - L[k]) / dt);
    // on a word's cue each of its places takes the nearest bird not writing another; a word let go frees its birds
    words.forEach((w, wi) => {
      if (!started[wi] && t >= w.gather) {
        started[wi] = 1;
        const places = w.slots(t);
        for (let p = 0; p < places.length; p++) {
          let best = -1, bd = Infinity;
          for (let i = 0; i < n; i++) {
            if (word[i] >= 0 || t < born[i]) continue;
            const d = (pos[i * 3] - places[p][0]) ** 2 + (pos[i * 3 + 1] - places[p][1]) ** 2 + (pos[i * 3 + 2] - places[p][2]) ** 2;
            if (d < bd) { bd = d; best = i; }
          }
          if (best >= 0) { word[best] = wi; slot[best] = p; }
        }
      }
      if (started[wi] === 1 && t >= w.off + (w.release ?? 0.25)) {
        started[wi] = 2;
        for (let i = 0; i < n; i++) if (word[i] === wi) { word[i] = -1; slot[i] = -1; }
      }
    });
    const places = words.map(w => (t >= w.gather && t < w.off + (w.release ?? 0.25) ? [w.slots(t), w.slots(t + dt)] : null));
    const pulls = words.map(w => pull(w, t));
    first.fill(0);
    for (let i = 0; i < n; i++) { cells[i] = cellOf(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); first[cells[i] + 1]++; }
    for (let c = 0; c < TABLE; c++) first[c + 1] += first[c];
    { const fill = first.slice(0, TABLE); for (let i = 0; i < n; i++) order[fill[cells[i]]++] = i; }
    for (let i = 0; i < n; i++) {
      const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2];
      if (t < born[i]) {                            // not out yet: rides with the leader
        for (let k = 0; k < 3; k++) { pos[o + k] = L[k]; vel[o + k] = Lv[k] + burst[o + k]; }
        continue;
      }
      acc.fill(0);
      const toPlace = word[i] >= 0 ? pulls[word[i]] : 0;
      if (toPlace < 1) {
        // the flock's three rules, among the birds within reach
        let ns = 0, sx = 0, sy = 0, sz = 0, ax = 0, ay = 0, az = 0, qx = 0, qy = 0, qz = 0;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
          const cell = cellOf(x + a * CELL, y + b * CELL, z + c * CELL);
          for (let r = first[cell]; r < first[cell + 1]; r++) {
            const j = order[r];
            if (j === i || slot[j] >= 0 || t < born[j]) continue;
            const dx = x - pos[j * 3], dy = y - pos[j * 3 + 1], dz = z - pos[j * 3 + 2], d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > CELL * CELL) continue;
            // a bird heeds only its few nearest (starlings track about seven: Ballerini et al., 2008)
            if (++ns > 10) break;
            if (d2 < 0.09) { const w = 1 / Math.max(d2, 0.004); sx += dx * w; sy += dy * w; sz += dz * w; }
            ax += vel[j * 3]; ay += vel[j * 3 + 1]; az += vel[j * 3 + 2];
            qx += pos[j * 3]; qy += pos[j * 3 + 1]; qz += pos[j * 3 + 2];
          }
        }
        ns = Math.min(ns, 10);
        acc[0] = sx * 0.35; acc[1] = sy * 0.35; acc[2] = sz * 0.35;
        if (ns) {
          acc[0] += (ax / ns - vel[o]) * 2.2 + (qx / ns - pos[o]) * 3.0;
          acc[1] += (ay / ns - vel[o + 1]) * 2.2 + (qy / ns - pos[o + 1]) * 3.0;
          acc[2] += (az / ns - vel[o + 2]) * 2.2 + (qz / ns - pos[o + 2]) * 3.0;
        }
        // keep with the leader: its speed, and round a home a little way from it (once the flock scatters, only its
        // speed, and away from it)
        const free = t >= scatter;
        for (let k = 0; k < 3; k++) acc[k] += (Lv[k] - vel[o + k]) * 1.4 + (free ? 0 : (L[k] + home[k] - pos[o + k]) * 2.4);
        if (free) {
          const ox = pos[o] - L[0], oy = pos[o + 1] - L[1] - home[1] + 0.5, on = Math.max(Math.hypot(ox, oy), 0.05);
          acc[0] += ox / on * 40; acc[1] += oy / on * 40;
        }
        // a slow swirl round the home, so the flock wheels rather than settles
        const hx = pos[o] - L[0] - home[0], hy = pos[o + 1] - L[1] - home[1];
        if (!free) { acc[0] += -hy * 3.2; acc[1] += hx * 3.2; }
        // a bird far from home is pulled in harder, so the flock keeps its size
        const fx = pos[o] - L[0] - home[0], fy = pos[o + 1] - L[1] - home[1], fz = pos[o + 2] - L[2] - home[2];
        const far = Math.sqrt(fx * fx + fy * fy + fz * fz);
        if (far > spread && !free) for (let k = 0; k < 3; k++) acc[k] += (L[k] + home[k] - pos[o + k]) * (far - spread) * 6;
      }
      if (toPlace > 0) {
        // steering for its place in the word: the flock's pull fading as this one grows, to a stiff spring, damped
        // just enough not to overshoot, by the time the word is sung
        const [p, q] = [places[word[i]][0][slot[i]], places[word[i]][1][slot[i]]];
        for (let k = 0; k < 3; k++) {
          const pv = (q[k] - p[k]) / dt;
          acc[k] = acc[k] * (1 - toPlace) + ((p[k] - pos[o + k]) * 900 + (pv - vel[o + k]) * 60) * toPlace;
        }
      }
      // the walls (until it scatters into the city)
      if (t < scatter) for (let k = 0; k < 3; k++) {
        if (pos[o + k] < bounds.lo[k]) acc[k] += (bounds.lo[k] - pos[o + k]) * 400;
        if (pos[o + k] > bounds.hi[k]) acc[k] += (bounds.hi[k] - pos[o + k]) * 400;
      }
      for (let k = 0; k < 3; k++) vel[o + k] += acc[k] * dt;
      // no faster than `fastest` against the leader, unless holding a place
      if (toPlace < 0.5 && t < scatter) {
        const rx = vel[o] - Lv[0], ry = vel[o + 1] - Lv[1], rz = vel[o + 2] - Lv[2], sp = Math.sqrt(rx * rx + ry * ry + rz * rz);
        if (sp > fastest) { const k = fastest / sp; vel[o] = Lv[0] + rx * k; vel[o + 1] = Lv[1] + ry * k; vel[o + 2] = Lv[2] + rz * k; }
      }
    }
    for (let i = 0; i < n * 3; i++) pos[i] += vel[i] * dt;
    P.set(pos, s * n * 3);
    for (let i = 0; i < n; i++) {
      W[s * n + i] = word[i];
      S[s * n + i] = slot[i];
      // lit while the word is sung: from its cue, fading as it's let go
      G[s * n + i] = word[i] >= 0 && t >= words[word[i]].on ? Math.round(pulls[word[i]] * 255) : 0;
    }
  }
  return {
    n, from, to,
    // bird i at t (between the steps worked out), or null before the flight
    at(t, i, out = [0, 0, 0]) {
      if (t < from) return null;
      const f = Math.min((t - from) * rate, steps - 1.001), s = Math.floor(f), u = f - s;
      const a = (s * n + i) * 3, b = ((s + 1) * n + i) * 3;
      for (let k = 0; k < 3; k++) out[k] = P[a + k] + (P[b + k] - P[a + k]) * u;
      return out;
    },
    born: i => born[i],
    // what bird i is writing at t: { word, place, lit (0..1) }, word -1 when it's only flying
    writing(t, i) {
      if (t < from) return { word: -1, place: -1, lit: 0 };
      const k = Math.min(Math.round((t - from) * rate), steps - 1) * n + i;
      return { word: W[k], place: S[k], lit: G[k] / 255 };
    },
  };
}
export const simulateFlock = o => finish(flockSteps(o));
