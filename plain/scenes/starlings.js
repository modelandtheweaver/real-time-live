// Starlings at sunrise: a murmuration over the city. Reynolds' boids (1987) with the starlings' own rule: each bird keeps
// to its seven nearest, however far off they are, not to all those within a distance (Ballerini and others, filming
// murmurations over Rome, 2008), which is what lets a flock of thousands turn as one and ripple. Kept round a roost that
// moves over the city, and scattering from a predator, as a murmuration does from a falcon: here, the Model.
//
// Worked out once, at load (a step at a time, murmurationSteps: the start-up does it in slices, jobs.js), a step every 30th
// of a second, and kept, so any moment can be drawn (seeking costs nothing,
// and every run is the same); each bird drawn dark against the sky (gfx.js's dark specks), its wings beating. Each of the
// birds worked out is drawn as a few, close round it, so the flock is thick enough to darken the sky where it folds.
//
// The alarm: a bird the predator comes near panics, and the panic passes from bird to bird, each catching it from its
// seven nearest a step later, so it runs through the flock as a wave; a panicked bird banks hard and beats its wings, so
// the wave shows as a dark band running through it (Procaccini and others, "Propagating waves in starling murmurations",
// 2011: what makes a murmuration ripple when a falcon strikes).

import { finish } from '../jobs.js';

const mix = (a, b, k) => a + (b - a) * k;
const mulberry = seed => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// { n, from, to, rate, seed,
//   roost(t) -> [x, y, z]     the place the flock keeps round, and how far out it may go before it's drawn back (spread),
//   predator(t) -> [x, y, z] | null   what it scatters from, and how near it must come (flee, units),
//   floor: the lowest it flies; spread and floor may be functions of t,
//   swirl(t) -> { at: [x, y, z], r, angle, span, speed, tilt, phase, k } | null   a ribbon to wheel round in instead of
//     the roost (k: how much), as starlings swirl down into a roost: round a ring of radius r about `at`, its middle at
//     `angle` (radians from +x towards +z), `span` of the way round; each bird has its own place in it, and is sprung
//     towards it and carried round at the ribbon's pace (speed, units a second); the ring tilted (by tilt, its high
//     side at phase) so they swoop up and down as they go round }
export function* murmurationSteps({ n, from, to, rate = 30, seed = 11, roost, spread = 9, predator = () => null,
  flee = 6, floor = 9, speed = [4.5, 8.5], swirl = () => null }) {
  const rnd = mulberry(seed);
  const steps = Math.ceil((to - from) * rate) + 1, dt = 1 / rate;
  const P = new Float32Array(steps * n * 3);
  const A = new Uint8Array(steps * n);                    // each bird's alarm at each step (0 to 255)
  let alarm = new Float32Array(n), alarmWas = new Float32Array(n);
  const decay = Math.exp(-dt / 0.35), catching = 0.93;
  const at = f => (typeof f === 'function' ? f : () => f);
  const spreadAt = at(spread), floorAt = at(floor);
  const pos = new Float32Array(n * 3), vel = new Float32Array(n * 3), acc = new Float32Array(n * 3);
  // (born spread through a flattened ball round the roost, flying the same way, more or less)
  const r0 = roost(from), h0 = rnd() * 2 * Math.PI;
  for (let i = 0; i < n; i++) {
    const a = rnd() * 2 * Math.PI, u = rnd() * 2 - 1, r = spreadAt(from) * Math.cbrt(rnd());
    const s = Math.sqrt(1 - u * u);
    pos[i * 3] = r0[0] + r * s * Math.cos(a); pos[i * 3 + 1] = r0[1] + r * u * 0.35; pos[i * 3 + 2] = r0[2] + r * s * Math.sin(a);
    const hd = h0 + (rnd() - 0.5) * 0.8;
    vel[i * 3] = Math.cos(hd) * 6; vel[i * 3 + 1] = (rnd() - 0.5) * 0.5; vel[i * 3 + 2] = Math.sin(hd) * 6;
  }
  // neighbours by a grid: each bird's cell (hashed into a table, so the grid can be anywhere), the birds sorted by cell
  const CELL = 0.95, TABLE = 16384;
  const cellOf = (x, y, z) => ((Math.imul(Math.floor(x / CELL), 73856093) ^ Math.imul(Math.floor(y / CELL), 19349663) ^
    Math.imul(Math.floor(z / CELL), 83492791)) >>> 0) & (TABLE - 1);
  const cells = new Int32Array(n), order = new Int32Array(n), first = new Int32Array(TABLE + 1);
  // (each bird's own place in a swirl's ribbon: along it, and out from the ring and up)
  const slot = new Float32Array(n).map(() => rnd() - 0.5), out = new Float32Array(n).map(() => 0.8 + 0.4 * rnd());
  const lift = new Float32Array(n).map(() => rnd() - 0.5);
  const K = 7, nd = new Float32Array(K), ni = new Int32Array(K);
  const SEP = 0.45, W = { sep: 14, align: 2.6, coh: 1.1, home: 2.2, carry: 1.3, flee: 60, level: 1.4, ring: 7 };
  for (let s = 0; s < steps; s++) {
    yield;
    const t = from + s * dt;
    // the grid
    first.fill(0);
    for (let i = 0; i < n; i++) { cells[i] = cellOf(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); first[cells[i] + 1]++; }
    for (let c = 0; c < TABLE; c++) first[c + 1] += first[c];
    const fill = first.slice(0, TABLE);
    for (let i = 0; i < n; i++) order[fill[cells[i]]++] = i;
    const R = roost(t), R1 = roost(t + dt), F = predator(t), spreadNow = spreadAt(t), floorNow = floorAt(t), S = swirl(t);
    [alarm, alarmWas] = [alarmWas, alarm];
    // (the roost's own way and speed: the flock as a whole goes with it, and wheels within it)
    const rv = [(R1[0] - R[0]) / dt, (R1[1] - R[1]) / dt, (R1[2] - R[2]) / dt];
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      // the seven nearest in the cells round it
      let found = 0;
      for (let k = 0; k < K; k++) nd[k] = Infinity;
      let sx = 0, sy = 0, sz = 0;
      // (its own cell and the seven beside it on the sides it's nearest: the two by two by two round it)
      const fx = x / CELL, fy = y / CELL, fz = z / CELL, cx = Math.floor(fx), cy = Math.floor(fy), cz = Math.floor(fz);
      const sx0 = fx - cx < 0.5 ? -1 : 0, sy0 = fy - cy < 0.5 ? -1 : 0, sz0 = fz - cz < 0.5 ? -1 : 0;
      for (let ox = sx0; ox <= sx0 + 1; ox++) for (let oy = sy0; oy <= sy0 + 1; oy++) for (let oz = sz0; oz <= sz0 + 1; oz++) {
        const c = ((Math.imul(cx + ox, 73856093) ^ Math.imul(cy + oy, 19349663) ^ Math.imul(cz + oz, 83492791)) >>> 0) & (TABLE - 1);
        for (let q = first[c]; q < first[c + 1]; q++) {
          const j = order[q];
          if (j === i) continue;
          const dx = pos[j * 3] - x, dy = pos[j * 3 + 1] - y, dz = pos[j * 3 + 2] - z, d2 = dx * dx + dy * dy + dz * dz;
          // (keeping its distance from any too near)
          if (d2 < SEP * SEP && d2 > 1e-8) { const d = Math.sqrt(d2), f = (SEP - d) / (SEP * d); sx -= dx * f; sy -= dy * f; sz -= dz * f; }
          if (d2 < nd[K - 1]) {
            let k = K - 1;
            while (k > 0 && nd[k - 1] > d2) { nd[k] = nd[k - 1]; ni[k] = ni[k - 1]; k--; }
            nd[k] = d2; ni[k] = j; found = Math.min(K, found + 1);
          }
        }
      }
      let ax = sx * W.sep, ay = sy * W.sep, az = sz * W.sep;
      // (the alarm: its own, fading, or caught from the seven)
      let fear = alarmWas[i] * decay;
      for (let k = 0; k < found; k++) fear = Math.max(fear, alarmWas[ni[k]] * catching);
      const swirling = S ? S.k : 0;
      if (found) {
        // matching the seven's heading, and closing on their middle
        let vx = 0, vy = 0, vz = 0, mx = 0, my = 0, mz = 0;
        for (let k = 0; k < found; k++) {
          const j = ni[k];
          vx += vel[j * 3]; vy += vel[j * 3 + 1]; vz += vel[j * 3 + 2];
          mx += pos[j * 3]; my += pos[j * 3 + 1]; mz += pos[j * 3 + 2];
        }
        const align = W.align * (1 - 0.6 * swirling);
        ax += (vx / found - vel[i * 3]) * align; ay += (vy / found - vel[i * 3 + 1]) * align; az += (vz / found - vel[i * 3 + 2]) * align;
        const coh = W.coh * (1 - 0.7 * swirling);
        ax += (mx / found - x) * coh; ay += (my / found - y) * coh; az += (mz / found - z) * coh;
      }
      // carried with the roost, and drawn back to it from beyond its spread; or wheeling round the swirl's ring, carried
      // round it, drawn back to its nearest point
      let cv = rv;
      if (swirling > 0) {
        // (sprung towards its place in the ribbon, firmly enough to turn at its pace, and carried round with it)
        const a = S.angle + S.span * slot[i], ux = Math.cos(a), uz = Math.sin(a), r = S.r * out[i];
        const ry = S.at[1] + S.tilt * Math.sin(a - S.phase) + 1.2 * lift[i];
        const k = W.ring * swirling;
        ax += (S.at[0] + ux * r - x) * k; ay += (ry - y) * k; az += (S.at[2] + uz * r - z) * k;
        const v = S.speed * out[i];
        cv = [mix(rv[0], rv[0] - uz * v, swirling), rv[1], mix(rv[2], rv[2] + ux * v, swirling)];
      }
      const carry = W.carry * 0.3 * (1 + 2 * swirling);
      ax += (cv[0] - vel[i * 3]) * carry; ay += (cv[1] - vel[i * 3 + 1]) * carry; az += (cv[2] - vel[i * 3 + 2]) * carry;
      // (the spread an ellipsoid, wider than it's deep: seen edge on, a sheet would read as a band of smoke)
      const hx = R[0] - x, hy = R[1] - y, hz = R[2] - z, hd = Math.hypot(hx, hy * 1.7, hz);
      if (hd > spreadNow * 0.5 && swirling < 1) {
        const f = W.home * (1 - swirling) * (hd - spreadNow * 0.5) / hd; ax += hx * f; ay += hy * f * 1.7; az += hz * f;
      }
      // fleeing the predator, sideways and up as much as away; and the fright of it, near
      if (F) {
        const fx = x - F[0], fy = y - F[1], fz = z - F[2], fd2 = fx * fx + fy * fy + fz * fz;
        if (fd2 < flee * flee) {
          const fd = Math.sqrt(fd2) + 0.3, f = W.flee * (flee - fd) / (flee * fd);
          ax += fx * f; ay += fy * f * 0.6 + f * 0.8; az += fz * f;
          fear = Math.max(fear, Math.min(1, 1.6 * (1 - fd / flee)));
        }
      }
      alarm[i] = fear;
      // level flight mostly, and never down among the roofs
      ay -= vel[i * 3 + 1] * W.level;
      if (y < floorNow) ay += (floorNow - y) * 6;
      acc[i * 3] = ax; acc[i * 3 + 1] = ay; acc[i * 3 + 2] = az;
    }
    for (let i = 0; i < n; i++) {
      let vx = vel[i * 3] + acc[i * 3] * dt, vy = vel[i * 3 + 1] + acc[i * 3 + 1] * dt, vz = vel[i * 3 + 2] + acc[i * 3 + 2] * dt;
      // (a frightened bird flies faster)
      const sp = Math.hypot(vx, vy, vz), cl = Math.max(speed[0], Math.min(speed[1] * (1 + 0.8 * alarm[i]), sp)) / (sp || 1);
      vx *= cl; vy *= cl; vz *= cl;
      vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
      pos[i * 3] += vx * dt; pos[i * 3 + 1] += vy * dt; pos[i * 3 + 2] += vz * dt;
    }
    P.set(pos, s * n * 3);
    for (let i = 0; i < n; i++) A[s * n + i] = Math.round(alarm[i] * 255);
  }
  return { n, from, to, rate, steps, P, A };
}
export const simulateMurmuration = o => finish(murmurationSteps(o));

// The murmuration drawn at t: each bird worked out and the few drawn round it, a dark speck the width of its wings,
// beating; or, seen near (vee), its two wings, a shallow V flapping (a single dash read as a black brick up close).
// `list` is filled with gfx.js's seg3 numbers (12 a line); returns how many lines.
// (hide: each hidden by what stands in front of it, a ray traced to it, as the beam's lines are; off where nothing can,
// round the figure in the open avenue and over the plaza: down among the roofs those rays cost a millisecond at 4K)
export function murmurationAt(M, t, list, { each = 4, span = 0.11, dark = 0.9, fade = 1, vee = false, hide = true } = {}) {
  const { n, from, rate, steps, P, A } = M;
  if (t < from || fade <= 0) return 0;
  const f = Math.min(steps - 1.001, (t - from) * rate), s = Math.floor(f), u = f - s;
  const a = s * n * 3, b = (s + 1) * n * 3;
  let out = 0;
  for (let i = 0; i < n; i++) {
    const x = P[a + i * 3] + (P[b + i * 3] - P[a + i * 3]) * u;
    const y = P[a + i * 3 + 1] + (P[b + i * 3 + 1] - P[a + i * 3 + 1]) * u;
    const z = P[a + i * 3 + 2] + (P[b + i * 3 + 2] - P[a + i * 3 + 2]) * u;
    // its heading, from the step it's in
    let hx = P[b + i * 3] - P[a + i * 3], hz = P[b + i * 3 + 2] - P[a + i * 3 + 2];
    const hl = Math.hypot(hx, hz) || 1; hx /= hl; hz /= hl;
    // (alarmed, it banks and beats hard: wider and darker, the wave's dark band)
    const fear = (A[s * n + i] + (A[(s + 1) * n + i] - A[s * n + i]) * u) / 255;
    const wide = 1 + 0.6 * fear, deep = dark * fade * (1 + 0.7 * fear);
    for (let k = 0; k < each; k++) {
      // (the few round it: each at its own place beside, above and behind it, drifting a little, its wings at its own beat)
      const g = i * 7 + k * 13;
      const h1 = Math.sin(g * 12.9898) * 43758.5453, h2 = Math.sin(g * 78.233) * 43758.5453, h3 = Math.sin(g * 39.425) * 43758.5453;
      const r1 = h1 - Math.floor(h1) - 0.5, r2 = h2 - Math.floor(h2) - 0.5, r3 = h3 - Math.floor(h3) - 0.5;
      const along = k ? r1 * 0.9 : 0, side = k ? r2 * 0.9 : 0, up = k ? r3 * 0.5 + 0.08 * Math.sin(t * 1.3 + g) : 0;
      const bx = x + hx * along - hz * side, by = y + up, bz = z + hz * along + hx * side;
      if (vee) {
        // (the wings from the body out to their tips, up and down as they beat)
        const ph = t * (13 + 9 * fear) + g * 0.37, w = span * wide, flap = w * 0.75 * Math.sin(ph);
        const body = [bx + hx * w * 0.12, by, bz + hz * w * 0.12];
        for (const side of [-1, 1]) {
          const o = out * 12;
          list[o] = body[0]; list[o + 1] = body[1]; list[o + 2] = body[2]; list[o + 3] = 0.02;
          list[o + 4] = bx + side * hz * w; list[o + 5] = by + flap; list[o + 6] = bz - side * hx * w; list[o + 7] = 0;
          list[o + 8] = -deep; list[o + 9] = -deep; list[o + 10] = -deep; list[o + 11] = hide ? 1 : 0;
          out++;
        }
        continue;
      }
      const beat = Math.abs(Math.sin(t * (13 + 9 * fear) + g * 0.37)), w = span * wide * (0.35 + 0.65 * beat), lift = span * 0.35 * (beat - 0.5);
      const o = out * 12;
      list[o] = bx - hz * w; list[o + 1] = by + lift; list[o + 2] = bz + hx * w; list[o + 3] = 0.022;
      list[o + 4] = bx + hz * w; list[o + 5] = by + lift; list[o + 6] = bz - hx * w; list[o + 7] = 0;
      list[o + 8] = -deep; list[o + 9] = -deep; list[o + 10] = -deep; list[o + 11] = hide ? 1 : 0;
      out++;
    }
  }
  return out;
}
