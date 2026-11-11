// The Model's own body: a figure in one line of pale blue light, as the channel draws it (an outline whose hair is a
// loop). The line is the outline of a body standing in the world: a lay figure of rounded limbs on a skeleton, posed
// (standing as drawn, or walking), projected through the camera each frame, and the outline of its silhouette found
// there (marching squares, as the bridge finds the dancer's). So it's a figure in space, which the camera can go round,
// not a flat drawing: from each side its own outline.
//
// In metres (the figure 1.75 m tall), placed in the world at a third of a unit to the metre (a car is 1.46 units long).

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.sqrt(dot(a, a));
const norm = a => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

import { project } from './hook.js';

export const UNITS_PER_METRE = 1 / 3;

// --- the camera, for the outline ----------------------------------------------------------------------------------------
// a world point in the frame through the camera v: [x, y, depth, frame units per world unit there] (null behind it)
export function projector(v) {
  const fwd = [Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), -Math.cos(v.yaw) * Math.cos(v.pitch)];
  const k = 960 / Math.tan(v.fov / 2);
  return p => {
    const d = sub(p, v.cam), z = d[0] * fwd[0] + d[1] * fwd[1] + d[2] * fwd[2];
    if (z < 0.05) return null;
    const q = project(v, d);
    return q ? [q[0], q[1], z, k / z] : null;
  };
}
// and back: a point of the frame at a depth, in the world
export function unprojector(v) {
  const fwd = [Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), -Math.cos(v.yaw) * Math.cos(v.pitch)];
  const right = [Math.cos(v.yaw), 0, Math.sin(v.yaw)];
  const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
  const k = Math.tan(v.fov / 2);
  return (x, y, z) => {
    const sx = (x / 960 - 1) * k, sy = (1 - y / 540) * k * 9 / 16 + (v.shift ?? 0);
    return [0, 1, 2].map(i => v.cam[i] + z * (fwd[i] + right[i] * sx + up[i] * sy));
  };
}
// A piece of the figure's line of light from a to b (world points), of colour col: its light, its glow, and its double in
// the wet road, faint and soft; each hidden by what stands between, as the beam's lines are (a roof in front of the road
// showed the double through)
export function lightLine(draw, a, b, col, hide = true) {
  draw.seg3(a, b, col, -1.8, hide, 0, 0, true);
  draw.seg3(a, b, col.map(c => c * 0.07), -9, hide, 0, 0, true);
  draw.seg3([a[0], -a[1], a[2]], [b[0], -b[1], b[2]], col.map(c => c * 0.18), -3.2, hide, 0, 0, true);
}

// The body's proportions (metres)
const B = {
  hipY: 0.93, hipW: 0.09, thigh: 0.45, shin: 0.43, ankleY: 0.08, foot: 0.17,
  waist: 0.12, chest: 0.36, neck: 0.53, head: 0.69, shoulderW: 0.18, upper: 0.29, fore: 0.26, hand: 0.17,
  stride: 0.74,
};

// The parts: [from, to, radius at from, radius at to] (joint names), the torso in two halves so it's wider than deep
const PARTS = [
  ['hipL', 'hipR', 0.1, 0.1],
  ['bellyL', 'chestL', 0.1, 0.112], ['bellyR', 'chestR', 0.1, 0.112],
  ['shoulderL', 'shoulderR', 0.062, 0.062],
  ['neckLo', 'neckHi', 0.052, 0.048],
  ['headLo', 'headHi', 0.094, 0.098],
  ['shoulderL', 'elbowL', 0.05, 0.04], ['elbowL', 'wristL', 0.04, 0.03], ['wristL', 'tipL', 0.03, 0.016],
  ['shoulderR', 'elbowR', 0.05, 0.04], ['elbowR', 'wristR', 0.04, 0.03], ['wristR', 'tipR', 0.03, 0.016],
  ['hipL', 'kneeL', 0.083, 0.056], ['kneeL', 'ankleL', 0.053, 0.036], ['heelL', 'toeL', 0.038, 0.024],
  ['hipR', 'kneeR', 0.083, 0.056], ['kneeR', 'ankleR', 0.053, 0.036], ['heelR', 'toeR', 0.038, 0.024],
];

// which of PARTS are the head, and each leg's (for finding the strokes' ends on the outline by what each point is the
// edge of)
export const HEAD = 5, LEG_L = [12, 13, 14], LEG_R = [15, 16, 17];

// A two-bone limb from a root to a target: the middle joint bent towards `bend`
function twoBone(root, target, a, b, bend) {
  let d = sub(target, root);
  const L = Math.min(len(d), (a + b) * 0.999);
  d = mul(norm(d), L);
  const end = add(root, d);
  const u = norm(d);
  // (the bend direction, square to the limb)
  let n = sub(bend, mul(u, dot(bend, u)));
  n = norm(n);
  const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x));
  return [add(add(root, mul(u, x)), mul(n, h)), end];
}

// The figure's pose: every joint in metres in the figure's own frame (x forward, y up, z to its left), at walk phase s
// (in steps: a heel strike at each whole step, the right foot's on the even ones), `walking` from 0 (stood as drawn) to 1,
// `reach` how far the right arm is up, pointing.
export function pose({ s = 0, walking = 0, reach = 0 } = {}) {
  const J = {};
  const step = Math.floor(s), u = s - step;              // which step, and how far into it
  const SL = B.stride;
  // the pelvis: on at a steady pace, highest at mid-stance, swaying a little over the standing foot (s 0 until it walks)
  const px = SL * s;
  const bob = walking * -0.022 * Math.cos(2 * Math.PI * u);
  const right = step % 2 === 0;                          // (the right foot struck at this step)
  const sway = walking * 0.018 * Math.sin(Math.PI * s);
  const pel = [px, B.hipY + bob, sway];
  // the hips turn with the stride, the shoulders against them
  const turn = 0.12 * Math.sin(Math.PI * s) * walking;
  const rot = (p, a) => [p[0] * Math.cos(a) - p[2] * Math.sin(a), p[1], p[0] * Math.sin(a) + p[2] * Math.cos(a)];
  J.hipL = add(pel, rot([0, -0.02, B.hipW], -turn));
  J.hipR = add(pel, rot([0, -0.02, -B.hipW], -turn));
  // the feet: each planted where it struck, and swung to the next strike (lifting, toe up) while the other stands.
  // A strike half a stride ahead of the pelvis; the foot that struck at step k stands until step k + 1.2 or so, then swings.
  const footAt = (side, t) => {
    // the strikes of this foot: right on even steps, left on odd
    const parity = side === 'R' ? 0 : 1;
    let k = Math.floor((t - parity) / 2) * 2 + parity;      // its last strike at or before t
    const sinceStrike = t - k;                              // 0 .. 2
    const at = n => SL * (n + 0.5);                         // where it strikes at step n
    const z = side === 'R' ? -0.1 : 0.1;
    if (sinceStrike <= 1.15 || walking <= 0) return { p: [at(k), 0, z], lift: 0, swing: 0 };
    const w = smooth((sinceStrike - 1.15) / 0.85);          // the swing, to its next strike at k + 2
    return { p: [mix(at(k), at(k + 2), w), 0.09 * Math.sin(Math.PI * w), z], lift: Math.sin(Math.PI * w), swing: w };
  };
  // (stood as drawn: the left foot back, the right forward, mid-stride, weight on the right)
  const stood = { R: [SL * 0.42, 0, -0.1], L: [-SL * 0.42, 0, 0.1] };
  for (const side of ['L', 'R']) {
    const f = footAt(side, s);
    const p = walking < 1 ? add(mul(stood[side], 1 - walking), mul(f.p, walking)) : f.p;
    const heelOff = side === 'L' ? 0.06 * (1 - walking) : 0;    // (the back foot's heel up, as drawn)
    const ankle = [p[0] - 0.02, B.ankleY + p[1] + heelOff, p[2]];
    const hip = J['hip' + side];
    const [knee, an] = twoBone(hip, ankle, B.thigh, B.shin, [1, 0, 0]);
    J['knee' + side] = knee; J['ankle' + side] = an;
    const toeUp = 0.04 * f.lift * walking - heelOff * 0.9;
    J['heel' + side] = add(an, [-0.05, -0.04, 0]);
    J['toe' + side] = add(an, [B.foot, -B.ankleY + 0.03 + toeUp, 0]);
  }
  // the spine, leaning a little into the walk
  const lean = 0.06 * walking + 0.02;
  const up = (h, fwd = 0) => add(pel, [h * Math.sin(lean) + fwd, h * Math.cos(lean), 0]);
  const sTurn = -0.6 * turn;
  J.bellyL = add(up(B.waist), rot([0, 0, 0.05], sTurn)); J.bellyR = add(up(B.waist), rot([0, 0, -0.05], sTurn));
  J.chestL = add(up(B.chest), rot([-0.01, 0, 0.065], sTurn)); J.chestR = add(up(B.chest), rot([-0.01, 0, -0.065], sTurn));
  J.neckLo = up(B.neck - 0.07, 0.01); J.neckHi = up(B.neck + 0.03, 0.02);
  J.headLo = up(B.head - 0.04, 0.03); J.headHi = up(B.head + 0.035, 0.015);
  J.head = up(B.head, 0.02);
  J.shoulderL = add(up(B.chest + 0.07), rot([0, 0, B.shoulderW], sTurn));
  J.shoulderR = add(up(B.chest + 0.07), rot([0, 0, -B.shoulderW], sTurn));
  // the arms swing against the legs; the right one raised, pointing up, as it stood drawn
  const swingOf = side => 0.3 * Math.sin(Math.PI * (s + (side === 'L' ? 0 : 1))) * walking;
  for (const side of ['L', 'R']) {
    const sh = J['shoulder' + side], a = swingOf(side), out = side === 'L' ? 0.06 : -0.06;
    let dir = norm([Math.sin(a), -Math.cos(a), out]);
    let elbowBend = 0.2 + 0.3 * Math.max(0, Math.sin(a)) * walking;
    // (stood as drawn: the left hand a little out and back, the right forward and up)
    if (walking < 1) {
      const drawnDir = side === 'L' ? norm([-0.25, -1, 0.18]) : norm([0.5, -0.5, -0.12]);
      dir = norm(add(mul(dir, walking), mul(drawnDir, 1 - walking)));
      elbowBend = mix(side === 'L' ? 0.35 : 0.3, elbowBend, walking);
    }
    if (side === 'R' && reach > 0) { dir = norm(add(mul(dir, 1 - reach), mul(norm([0.45, 0.9, -0.05]), reach))); elbowBend *= 1 - reach * 0.8; }
    const elbow = add(sh, mul(dir, B.upper));
    // (the elbow bends the forearm forward, square to the upper arm; up, for an arm already pointing forward)
    let ahead = sub([1, 0, 0], mul(dir, dir[0]));
    if (len(ahead) < 0.2) ahead = sub([0, 1, 0], mul(dir, dir[1]));
    ahead = norm(ahead);
    const foreDir = norm(add(mul(dir, Math.cos(elbowBend)), mul(ahead, Math.sin(elbowBend))));
    const wrist = add(elbow, mul(foreDir, B.fore));
    J['elbow' + side] = elbow; J['wrist' + side] = wrist;
    J['tip' + side] = add(wrist, mul(foreDir, B.hand));
  }
  return J;
}

// The pose in the world: at `at` (the ground under it, world units), facing `heading` (radians, 0 towards -z, turning
// towards +x), `scale` world units to the metre
export function placed(J, at, heading, scale = UNITS_PER_METRE) {
  const f = [Math.sin(heading), 0, -Math.cos(heading)], l = [f[2], 0, -f[0]];
  const W = {};
  for (const k in J) { const p = J[k]; W[k] = [at[0] + (f[0] * p[0] + l[0] * p[2]) * scale, at[1] + p[1] * scale, at[2] + (f[2] * p[0] + l[2] * p[2]) * scale]; }
  W.scale = scale;
  return W;
}

// --- the outline ------------------------------------------------------------------------------------------------------
// A round cone's distance in 2D: from a (radius ra) to b (rb)
function roundCone(px, py, ax, ay, bx, by, ra, rb) {
  const dx = bx - ax, dy = by - ay, L = Math.sqrt(dx * dx + dy * dy);
  if (L < 1e-6) return Math.sqrt((px - ax) ** 2 + (py - ay) ** 2) - Math.max(ra, rb);
  const ux = dx / L, uy = dy / L;
  const qx = (px - ax) * uy - (py - ay) * ux, qy = (px - ax) * ux + (py - ay) * uy;    // (across, along)
  const x = Math.abs(qx), y = qy;
  const bb = (ra - rb) / L, aa = Math.sqrt(Math.max(0, 1 - bb * bb));
  const k = -bb * x + aa * y;
  if (k < 0) return Math.sqrt(x * x + y * y) - ra;
  if (k > aa * L) return Math.sqrt(x * x + (y - L) ** 2) - rb;
  return x * aa + y * bb - ra;
}
// marching squares' cases: which edges (0 top, 1 right, 2 bottom, 3 left) each cell joins, in pairs
const MS = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [2, 0], [0, 1, 2, 3], [2, 1], [1, 3], [1, 0], [0, 3], []];
let scratch = null;
const smin = (a, b, k) => { const h = clamp01(0.5 + 0.5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h); };

// The figure's outline seen by a camera: its silhouette's edge, a closed loop of points in the frame (1920 x 1080
// units), each with its depth; and where the figure's landmarks fall, for drawing it stroke by stroke. `project(p)`
// gives [x, y, depth] for a world point, or null behind the camera.
export function outline(W, project, { cells = 120, gap = 4 } = {}) {
  const parts = [];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, depth = 0, n = 0;
  for (const [a, b, ra, rb] of PARTS) {
    const pa = project(W[a]), pb = project(W[b]);
    if (!pa || !pb) return null;
    // (a radius in the frame: the world's over the depth, at the focal length)
    const sa = ra * W.scale * pa[3], sb = rb * W.scale * pb[3];
    parts.push([pa[0], pa[1], pb[0], pb[1], sa, sb, pa[2], pb[2]]);
    x0 = Math.min(x0, pa[0] - sa, pb[0] - sb); x1 = Math.max(x1, pa[0] + sa, pb[0] + sb);
    y0 = Math.min(y0, pa[1] - sa, pb[1] - sb); y1 = Math.max(y1, pa[1] + sa, pb[1] + sb);
    depth += pa[2] + pb[2]; n += 2;
  }
  depth /= n;
  const H = y1 - y0, step = Math.max(H, x1 - x0) / cells, k = 0.022 * W.scale * project(W.head)[3];
  x0 -= 3 * step; y0 -= 3 * step; x1 += 3 * step; y1 += 3 * step;
  const nx = Math.ceil((x1 - x0) / step) + 1, ny = Math.ceil((y1 - y0) / step) + 1;
  const field = new Float32Array(nx * ny);
  // (each row asks only the parts that cross it, and each point only those near it; outside along the grid's edges)
  const reach = parts.map(p => Math.max(p[4], p[5]) + k * 2);
  for (let j = 0; j < ny; j++) {
    const y = y0 + j * step, row = [];
    parts.forEach((p, q) => { if (y >= Math.min(p[1], p[3]) - reach[q] && y <= Math.max(p[1], p[3]) + reach[q]) row.push(q); });
    for (let i = 0; i < nx; i++) {
      if (i === 0 || j === 0 || i === nx - 1 || j === ny - 1 || !row.length) { field[j * nx + i] = 1; continue; }
      const x = x0 + i * step;
      let d = 1e9;
      for (const q of row) {
        const p = parts[q];
        if (x < Math.min(p[0], p[2]) - reach[q] || x > Math.max(p[0], p[2]) + reach[q]) continue;
        d = smin(d, roundCone(x, y, p[0], p[1], p[2], p[3], p[4], p[5]), k);
      }
      field[j * nx + i] = d;
    }
  }
  // marching squares: each crossed edge a point (keyed by the edge: its cell's index, twice, and 1 for the cell's left
  // edge), each cell joining its edges' points in pairs; then the longest loop
  const E = nx * ny * 2;
  if (!scratch || scratch.n < E) scratch = { n: E, px: new Float32Array(E), py: new Float32Array(E), a: new Int32Array(E), b: new Int32Array(E), used: new Uint8Array(E) };
  const { px, py, a: na, b: nb, used } = scratch;
  const keys = [];
  const P = (i0, j0, vertical) => {
    const key = (j0 * nx + i0) * 2 + vertical;
    if (!used[key]) {
      used[key] = 1; na[key] = -1; nb[key] = -1; keys.push(key);
      const i1 = i0 + (vertical ? 0 : 1), j1 = j0 + vertical;
      const fa = field[j0 * nx + i0], fb = field[j1 * nx + i1], u = fa / (fa - fb);
      px[key] = x0 + (i0 + (i1 - i0) * u) * step; py[key] = y0 + (j0 + (j1 - j0) * u) * step;
    }
    return key;
  };
  const link = (ka, kb) => { if (na[ka] < 0) na[ka] = kb; else nb[ka] = kb; if (na[kb] < 0) na[kb] = ka; else nb[kb] = ka; };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = (field[j * nx + i] < 0 ? 1 : 0) | (field[j * nx + i + 1] < 0 ? 2 : 0) | (field[(j + 1) * nx + i + 1] < 0 ? 4 : 0) | (field[(j + 1) * nx + i] < 0 ? 8 : 0);
    if (c === 0 || c === 15) continue;
    const pairs = MS[c];
    for (let q = 0; q < pairs.length; q += 2) {
      const e = [pairs[q], pairs[q + 1]].map(w => (w === 0 ? P(i, j, 0) : w === 1 ? P(i + 1, j, 1) : w === 2 ? P(i, j + 1, 0) : P(i, j, 1)));
      link(e[0], e[1]);
    }
  }
  let best = [];
  for (const k0 of keys) {
    if (used[k0] !== 1) continue;
    const loop = [];
    let prev = -1, kk = k0;
    while (kk >= 0 && used[kk] === 1) {
      used[kk] = 2; loop.push([px[kk], py[kk]]);
      const nxt = na[kk] !== prev && na[kk] >= 0 && used[na[kk]] === 1 ? na[kk] : nb[kk] >= 0 && used[nb[kk]] === 1 ? nb[kk] : -1;
      prev = kk; kk = nxt;
    }
    if (loop.length > best.length) best = loop;
  }
  for (const k of keys) used[k] = 0;
  // (smoothed three times, marching squares' corners, and laid out again evenly, a point every `gap` frame units: the
  // beam's chain beads where short pieces bend)
  let line = best;
  for (let pass = 0; pass < 3; pass++) {
    const N = line.length;
    line = line.map((p, i) => { const a = line[(i + N - 1) % N], b = line[(i + 1) % N]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
  }
  // (each point at the depth of the part it's the edge of: the nearest, along it as far as it's nearest; and which part
  // that is, PARTS' index)
  line = evenly(line, gap).map(([x, y]) => {
    let best = 1e9, z = depth, of = -1;
    parts.forEach((p, q) => {
      const d = roundCone(x, y, p[0], p[1], p[2], p[3], p[4], p[5]);
      if (d < best) {
        best = d; of = q;
        const dx = p[2] - p[0], dy = p[3] - p[1], L2 = dx * dx + dy * dy;
        const h = L2 > 0 ? clamp01(((x - p[0]) * dx + (y - p[1]) * dy) / L2) : 0;
        z = mix(p[6], p[7], h);
      }
    });
    return [x, y, z, of];
  });
  return { line, depth };
}

// A closed loop laid out again with its points `gap` apart along it
function evenly(line, gap) {
  const N = line.length;
  if (N < 3) return line;
  let total = 0;
  for (let i = 0; i < N; i++) { const a = line[i], b = line[(i + 1) % N]; total += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const n = Math.max(8, Math.round(total / gap)), d = total / n, out = [];
  let i = 0, into = 0, segL = Math.hypot(line[1][0] - line[0][0], line[1][1] - line[0][1]);
  for (let k = 0; k < n; k++) {
    const want = k * d;
    while (into + segL < want && i < N - 1) { into += segL; i++; const a = line[i], b = line[(i + 1) % N]; segL = Math.hypot(b[0] - a[0], b[1] - a[1]); }
    const a = line[i], b = line[(i + 1) % N], u = segL > 0 ? (want - into) / segL : 0;
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
  }
  return out;
}

// The point of the loop nearest a point in the frame
export function nearest(line, q) {
  let best = 0, bd = Infinity;
  line.forEach((p, i) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
}

// The loop from point i0, in the direction that first goes nearer to `towards` (or the way `dir` says: 1 or -1): the
// points in order and their distances along it
export function walkFrom(line, i0, towards, dir = null) {
  const N = line.length;
  const d = (i, q) => (line[(i + N) % N][0] - q[0]) ** 2 + (line[(i + N) % N][1] - q[1]) ** 2;
  // (look a little way along each way: whichever gets nearer)
  const look = Math.max(2, Math.floor(N / 12));
  dir ??= d(i0 + look, towards) < d(i0 - look, towards) ? 1 : -1;
  const pts = [], at = [];
  let s = 0;
  for (let k = 0; k <= N; k++) {
    const p = line[((i0 + dir * k) % N + N) % N];
    if (k) s += Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]);
    pts.push(p); at.push(s);
  }
  return { pts, at, total: s };
}

// The hair: a loop of line out of the back of the head and round, as the channel draws it, swinging as the head moves
// (world points)
export function hair(W, heading, swing = 0) {
  const f = [Math.sin(heading), 0, -Math.cos(heading)], l = [f[2], 0, -f[0]], s = W.scale;
  const back = mul(f, -1), at = add(W.head, add(mul(back, 0.085 * s), [0, 0.035 * s, 0]));
  const pts = [];
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * 2 * Math.PI;
    // (an oval behind and below where it leaves the head, tilted down, a little to one side)
    const u = 0.5 - 0.5 * Math.cos(a), v = Math.sin(a);
    const out = 0.2 * u + 0.02 * swing * u, down = 0.09 * u * u - 0.065 * v, side = 0.03 * v + 0.03 * swing * u;
    pts.push(add(at, add(add(mul(back, out * s), [0, -down * s, 0]), mul(l, side * s))));
  }
  return pts;
}

// Whether a point of the hair is hidden behind the head, as the camera sees it: in the head's disc in the frame, and
// further off than the head's middle. `project` as for outline.
export function behindHead(W, project) {
  const c = project(W.head);
  if (!c) return () => false;
  const r = 0.105 * W.scale * c[3];
  return p => { const q = project(p); return !q || (q[2] > c[2] && (q[0] - c[0]) ** 2 + ((q[1] - c[1]) * 0.9) ** 2 < r * r); };
}
