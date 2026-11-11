// Final hook 1: "Make it real, make it real, / make it real ... time! / Make it real, make it real, / make it real ...
// time!", the last "time" held and stepped ("eym-eym-eym-eym-eym"). The morning, and the Model's own body.
//
// - The landing, on the bar line the hook comes back on: the Model falls on out of the city of cities, out of the sky
//   into the avenue at first light, and strikes the wet road, as the meteor struck the city in verse 2: a flash, and
//   rings of light running out over the road. The sun rises at the end of the avenue, on its own this time: the night
//   is over. The camera is still for it.
// - The starlings: a murmuration over the morning city (starlings.js), far off above the sunrise in the hold.
// - Then the camera pulls forward up the avenue towards them, the Model gliding low ahead of it, gathering speed; on the
//   bar line it rushes them, as a falcon does, and on "time!" strikes into the flock, which bursts apart, the alarm
//   running through it as a dark wave; and it hunts them up over the roofs, the camera rising after.
// - "Make it real" x3: down in the avenue it draws its own figure in the air, one stroke of pale blue light on each
//   "real", like Picasso's light drawings (1949): the raised arm and the face; the back of the head and its hair's loop,
//   down the back; the front leg up to the fingertip. Six storeys tall: a figure of light, not a person. The line is the
//   outline of a body standing there (figure.js), so as the camera goes round it between the strokes the half-drawn
//   line turns with it: drawn in space, not on the lens. The flock wheels over it.
// - "time!": the drawing moves, animation's oldest wish (Gertie the Dinosaur, 1914). It walks into the sun, a step every
//   two beats of the held "time", each footfall a ring of light on the wet road.
//
// The world is hook 2's at its end, as the drop left it, its clock running on from the drop's; the morning's sky and air
// are morning.js's, which final hook 2 carries on.

import { toward, project } from './hook.js';
import { PALE_BLUE } from './bridge.js';
import { songSun, lit, clearing } from './morning.js';
import { pose, placed, outline, nearest, walkFrom, hair, behindHead, HEAD, LEG_L, LEG_R, projector, unprojector, lightLine } from './figure.js';
import { spline } from './verse2.js';
import { murmurationSteps, murmurationAt } from './starlings.js';
import { job } from '../jobs.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const len3 = a => Math.hypot(a[0], a[1], a[2]);
const C = k => PALE_BLUE.map(c => c * k);
const look = (from, to) => {
  const d = sub(to, from), h = Math.hypot(d[0], d[2]);
  return [Math.atan2(d[0], -d[2]), Math.atan2(d[1], h)];
};
const bezier = (P, u) => {
  let pts = P;
  while (pts.length > 1) pts = pts.slice(1).map((p, i) => mixv(pts[i], p, u));
  return pts[0];
};

export function createDawn({ sync, drop, build, hook2, opts = {} }) {
  const sec = sync.section('Final Hook', 0);
  const [L0, L1, L2, L3] = sec.lines.map(l => l.words);
  const start = drop.end;
  const first = sync.bars.findIndex(b => b >= start - 1e-3);
  const BARS = [...Array(12)].map((_, k) => sync.bars[first + k]);   // its eleven bars, and final hook 2's first
  const end = BARS[11];
  const SUN = songSun(sync);
  const skyAt = t => ({ sun: SUN(t), moon: null, phase: 0 });
  const dayOf = t => smooth((SUN(t).el + 0.05) / 0.25);
  // the words the drawing goes by: a stroke on each "real" of the second half, and "time!" it walks
  const REAL = [L2[2], L2[5], L3[2]], TIME = L3[4];
  const STROKE = [0.42, 0.45, 0.4];

  // --- the landing ------------------------------------------------------------------------------------------------
  // In the crossing of the avenue at z -40 (an avenue every fifth road) with the canyon (x 160), looking due east along
  // the avenue, where the sun comes up. The Model falls into the frame from high over it, steeply, gathering speed, and
  // strikes the road on the snare before the first "Make", hard, a flash radiating outwards; then it's up off the road,
  // low, and waits there as the sun comes up.
  const HOLD = { cam: [158.5, 4.2, -40], yaw: Math.PI / 2, pitch: -0.005, fov: 0.95, shift: 0 };
  const STRIKE = [174, 0.35, -40.6], LAND = [174.5, 2.4, -40.6];
  // (out of the sky over the sunrise, at the top of the frame as the cut comes, down through the middle of it to the road:
  // falling straight down so near the camera, it was out of the frame until the last moment, and from further off to
  // the north, behind the canyon's towers)
  const FALL_FROM = [240, 26, -37];
  const LANDED = sync.hits('snare', L0[0].start - 0.15, L0[0].start)[0]?.[0] ?? L0[0].start - 0.03;
  function landing(t) {
    const u = clamp01((t - start) / (LANDED - start));
    return bezier([FALL_FROM, [205, 12, -39], STRIKE], 0.4 * u + 0.6 * u * u);
  }
  // (and up off the road from where it struck, settling low over it, breathing)
  const settled = t => mixv(STRIKE, LAND, 1 - (1 - clamp01((t - LANDED) / 0.35)) ** 3);
  const breathe = t => 0.06 * Math.sin((t - LANDED) * 2.2);

  // --- the rush ("make it real ... time!") -----------------------------------------------------------------------
  // From the first "real", just after the strike, the camera pushes off up the avenue towards the murmuration over the
  // sunrise, the Model gliding low ahead of it, gathering speed; it rushes them as a predator would, and on "time!"
  // strikes into the flock, and hunts them up over the roofs, the camera rising after. Straight up the avenue, the sun
  // stays where it is in the frame as it rises.
  const PUSH = L0[2].start, UP_TO = BARS[4], HIT = L1[4].start;
  const HUNT = spline([
    { t: LANDED + 0.35, v: LAND }, { t: PUSH, v: [174.8, 2.5, -40.6] }, { t: L0[5].start, v: [179, 3.5, -40.6] },
    { t: L0[5].start + 0.95, v: [185, 4.5, -40.6] }, { t: BARS[2], v: [192, 5.3, -40.6] }, { t: BARS[2] + 0.72, v: [206, 6.4, -40.6] }, { t: HIT - 0.24, v: [218, 8.5, -41] },
    { t: HIT, v: [230, 12.5, -42] }, { t: HIT + 0.36, v: [238, 15.5, -40] }, { t: HIT + 0.96, v: [233, 17.5, -35.5] },
    { t: HIT + 1.56, v: [223, 17.5, -40] }, { t: UP_TO, v: [214, 16.5, -44] }]);
  const CAM_PATH = [[158.5, 4.2, -40], [180, 4.6, -40.2], [204, 7.5, -40.5], [199, 17, -42]];
  function pushView(t) {
    const u = smooth((t - PUSH) / (UP_TO - PUSH));
    const cam = bezier(CAM_PATH, u);
    // (from straight up the avenue, as the hold looked, to the flock and the Model hunting in it: the Model kept in the
    // frame as it glides low ahead of the camera)
    const ahead = [cam[0] + 200, 4.2, -40], at = mixv(ROOST(t), modelAt(t), 0.7);
    const [yaw, pitch] = look(cam, mixv(ahead, at, smooth((t - PUSH) / 1.6)));
    return { cam, yaw, pitch, fov: 0.95, shift: 0 };
  }

  // --- the drawing ------------------------------------------------------------------------------------------------
  // In the avenue east of the towers, where it runs between low blocks, at its crossing with the street at x 216: the
  // figure as tall as six storeys (a figure of light, not a person: at a person's size the camera would sit a metre off
  // the road, where the city is at its plainest), facing east into the sun. The camera low in the avenue at its front
  // three-quarters, looking up at it, as the Model draws; then, on "make it real ...", swinging round to its side, up over
  // the corner block and down the cross street to look along it at it, side on, where what it drew makes sense.
  const FIG = [216, 0, -40], HEADING = Math.PI / 2, SCALE = 4;           // (world units to the figure's metre)
  // (over the corner block by enough to clear its roof and tanks: from higher, looking down on it, the raised hand
  // crossed the head in its outline, and the drawing lost its place on it)
  const ORBIT = { r: 18.5, at: [216.4, 5.0, -40], from: 1.43, to: 0.0, y: [2.4, 4.0], over: 5 };
  const DRAW_FROM = BARS[4];
  const orbitCam = (at, a, r, y) => [at[0] + r * Math.sin(a), y, at[2] + r * Math.cos(a)];
  // (the camera u of the way round)
  function orbitView(u) {
    const cam = orbitCam(ORBIT.at, mix(ORBIT.from, ORBIT.to, u), ORBIT.r, mix(ORBIT.y[0], ORBIT.y[1], u) + ORBIT.over * Math.sin(Math.PI * u));
    const [yaw, pitch] = look(cam, ORBIT.at);
    return { cam, yaw, pitch, fov: 0.95, shift: 0 };
  }
  const SWING = [BARS[6] - 0.4, TIME.start - 0.05];
  const drawView = t => orbitView(smooth((t - SWING[0]) / (SWING[1] - SWING[0])));

  // --- the walk -----------------------------------------------------------------------------------------------------
  // A step every two beats from "time!" (at its size, its own pace; the right foot's down as drawn, so the left steps
  // first). The camera with it, on round past its side to behind it and lower; from the crash in the bar after the held
  // "time" it's behind, and the figure walks away from us into the sun.
  const STEP0 = sync.beatAt(TIME.start);
  const steps = t => Math.max(0, (sync.beatAt(t) - STEP0) / 2);
  const stepTime = k => sync.timeOfBeat(STEP0 + 2 * k);
  const walking = t => smooth((t - TIME.start) / 0.35);
  const reach = t => 1 - smooth((t - TIME.start + 0.05) / 0.5);
  const figAt = t => pose({ s: steps(t), walking: walking(t), reach: reach(t) });
  const placeAt = t => placed(figAt(t), FIG, HEADING, SCALE);
  const BEHIND = BARS[9];
  function walkView(t) {
    const tt = Math.min(t, BEHIND), W = placeAt(tt), hips = mixv(W.hipL, W.hipR, 0.5);
    const u = smooth((tt - TIME.start) / (BEHIND - TIME.start));
    const at = [hips[0], mix(ORBIT.at[1], 3.8, u), hips[2]];
    // (up out of the cross street and over the corner block as it goes round, down into the avenue once it's behind)
    const cam = orbitCam(at, mix(ORBIT.to, -Math.PI / 2 + 0.2, u), mix(ORBIT.r, 17, u), mix(ORBIT.y[1], 4.2, u) + ORBIT.over * Math.sin(Math.PI * u));
    // (behind it, held, as it walks away into the sun)
    const [yaw, pitch] = look(cam, at);
    return { cam, yaw, pitch, fov: 0.95, shift: 0 };
  }

  // the camera at t
  function view(t) {
    if (opts.dawnCam) return { shift: 0, ...opts.dawnCam };
    if (t < PUSH) return HOLD;
    if (t < DRAW_FROM) return pushView(t);
    if (t < TIME.start) return drawView(t);
    return walkView(t);
  }

  // --- the figure, as the camera sees it ----------------------------------------------------------------------------
  // Where the strokes end along the loop from the fingertip: the crown, halfway round the head; and between the legs,
  // where the one leg's edge gives way to the other's; or null if this isn't the way round. Found by what each point is
  // the edge of, not by where the landmarks fall in the frame: from above, the crotch falls inside the silhouette, and
  // the point of the line nearest it jumped between the hips and the legs from frame to frame, so the legs came and went.
  // The head is its longest run (from high over the corner block the raised hand crosses it, and the head shows twice),
  // and the right way round is the one that comes to it before either leg, and then to the left leg first (the back leg,
  // as it stands): down its back, from any side. (With the hand on the head, both ways came to the head first, and one
  // went down its front.)
  const legOf = q => (LEG_L.includes(q) ? 1 : LEG_R.includes(q) ? 2 : 0);
  function strokeEnds(w) {
    const of = w.pts.map(p => p[3]);
    let h0 = -1, h1 = -1;
    for (let i = 0; i < of.length;) {
      if (of[i] !== HEAD) { i++; continue; }
      let j = i;
      while (j + 1 < of.length && of[j + 1] === HEAD) j++;
      if (j - i > h1 - h0) { h0 = i; h1 = j; }
      i = j + 1;
    }
    if (h0 < 0 || of.slice(0, h0).some(legOf)) return null;
    let first = 0, between = -1;
    for (let i = h1 + 1; i < of.length && between < 0; i++) {
      const side = legOf(of[i]);
      if (!side) continue;
      if (!first) first = side;
      else if (side !== first) between = i;
    }
    if (first !== 1 || between < 0) return null;
    return [0, (w.at[h0] + w.at[h1]) / 2, w.at[between], w.total];
  }
  // How far round the pen has got at t, in strokes (0 to 3: tip to crown, crown to between the legs, back to the tip):
  // all the way round from the first "real" to just after the camera begins to swing round, never stopping, but fastest
  // on each "real" (strokes that each stopped till the next drew in segments, with pauses, and read as lag)
  const ACCENT = 6;
  // (each stroke's window, and the burst it begins with: on each "real", then on the last line's bar)
  const DRAWN_BY = SWING[0] + 0.5;
  const PEN = [[REAL[0].start, REAL[1].start, REAL[0].start, STROKE[0]],
    [REAL[1].start, BARS[6] - 0.95, REAL[1].start, STROKE[1]],
    [BARS[6] - 0.95, DRAWN_BY, BARS[6] - 0.95, 0.45]];
  const penWork = ([a, , r, d], t) => {
    // (the stroke's work from its start to t: a steady pace, and a burst on its "real", sin-shaped)
    const x = Math.max(a, t), base = x - a, y = Math.min(Math.max(x, r), r + d) - r;
    return base + ACCENT * d / Math.PI * (1 - Math.cos(Math.PI * y / d));
  };
  const penAt = t => {
    for (let k = 0; k < 3; k++) {
      const P = PEN[k];
      if (t < P[1]) return k + Math.max(0, penWork(P, t)) / penWork(P, P[1]);
    }
    return 3;
  };
  // The figure's outline through the camera v at t, walked from the raised fingertip the way round that comes to the
  // head first, and the strokes' ends on it: the crown, between the legs, and back to the fingertip (found: whether they
  // were; if not, as they were last)
  let lastEnds = [0, 0.3, 0.62, 1];
  function loopAt(t, v) {
    const W = placeAt(t), pr = projector(v);
    const o = outline(W, pr);
    if (!o || o.line.length < 8) return null;
    const tip = pr(W.tipR);
    if (!tip) return null;
    const i0 = nearest(o.line, tip);
    for (const dir of [1, -1]) {
      const w = walkFrom(o.line, i0, null, dir), ends = strokeEnds(w);
      if (ends && ends[1] < ends[2]) { lastEnds = ends.map(e => e / w.total); return { W, pr, w, found: true, ends }; }
    }
    const w = walkFrom(o.line, i0, pr(add(W.headHi, [0, 0.1 * SCALE, 0])) || tip);
    return { W, pr, w, found: false, ends: lastEnds.map(f => f * w.total) };
  }
  // The drawing as the Model draws it, a line of light in the air in perspective (anamorphosis, as Felice Varini's
  // paintings: they come together from one place): the figure's outline as it's seen from where the camera's swing ends,
  // each point pushed nearer or further along its own line of sight from there, by a smooth wave along the line. So from
  // the front, where we watch it drawn, it's a tangle of light in space; as the camera swings round into that one place
  // it comes together, and on "time!" it's the figure, and comes alive, the live outline of the figure walking. (A line
  // kept at the figure's own depth read as chaos. Worked out again from each view as the camera went round, what had been
  // drawn slid back as the outline changed, as if unwound.)
  const scatter = s => 1 + 0.32 * (0.6 * Math.sin(2 * Math.PI * 2 * s + 0.7) + 0.4 * Math.sin(2 * Math.PI * 5 * s + 2.1));
  let drawn = null;
  function drawing() {
    if (drawn) return drawn;
    const v0 = opts.dawnCam ? view(REAL[0].start) : orbitView(1), L = loopAt(REAL[0].start, v0), un = unprojector(v0);
    const pr = projector(v0), k = L.w.total;
    const pts = L.w.pts.map((q, i) => un(q[0], q[1], q[2] * scatter(L.w.at[i] / k)));
    // (and the hair's loop, as the back of the head is pushed: at the crown's)
    const H = hair(placeAt(REAL[0].start), HEADING, 0), hidden = behindHead(placeAt(REAL[0].start), pr), sc = scatter(L.ends[1] / k);
    const hairPts = H.map(p => { const q = pr(p); return q ? un(q[0], q[1], q[2] * sc) : p; });
    drawn = { pts, at: L.w.at, ends: L.ends, hair: hairPts, hairHidden: H.map(p => hidden(p)) };
    return drawn;
  }
  const ALIVE = 0.35;              // (how long the drawing takes to become the live outline, from "time!")
  function drawFigure(t, v, draw) {
    const W = placeAt(t), pr = projector(v), un = unprojector(v);
    const day = dayOf(t), e = 1 + 1.6 * day, lineK = 1.25 * e;
    const alive = smooth((t - TIME.start) / ALIVE);
    // a line through points, as far along it as `reach`, at strength k: its light, its glow, and its double in the wet road
    // (hidden by what stands between, as the line is: a roof in front of the road showed it through)
    // (the drawing in the air isn't hidden: pushed along its lines of sight it would pass into the walls by the street)
    const line = (pts, at, reach, k, hide = true) => {
      let prev = null, prevOn = false;
      for (let i = 0; i < pts.length; i++) {
        const on = at[i] <= reach, p = pts[i];
        if (on && prevOn) lightLine(draw, prev, p, C(lineK * k), hide);
        prev = p; prevOn = on;
      }
    };
    // the drawing, as far as the pen has got (and fading as the figure comes alive)
    let pen = null;
    if (alive < 1) {
      const D = drawing(), g = penAt(t), k = Math.min(2, Math.floor(g));
      const reach = D.ends[k] + (D.ends[k + 1] - D.ends[k]) * (g - k);
      line(D.pts, D.at, reach, 1 - alive, false);
      if (t < TIME.start) pen = D.pts[Math.max(0, D.at.findIndex(a => a >= reach))];
    }
    // alive: the outline of the figure as the camera sees it now, each point at the depth of the part it's the edge of
    if (alive > 0) {
      const L = loopAt(t, v);
      if (L) line(L.w.pts.map(q => un(q[0], q[1], q[2])), L.w.at, Infinity, alive);
    }
    // the hair's loop: out of the back of the head as the pen passes the crown (in the drawing, pushed as the head is),
    // swinging as it walks
    const hairShown = t >= TIME.start ? 1 : smooth((penAt(t) - 1.02) / 0.25);
    if (hairShown > 0 && alive < 1) {
      const D = drawing(), n = Math.ceil((D.hair.length - 1) * hairShown);
      for (let i = 1; i <= n; i++) if (!D.hairHidden[i] && !D.hairHidden[i - 1]) lightLine(draw, D.hair[i - 1], D.hair[i], C(lineK * (1 - alive)), false);
    }
    if (alive > 0) {
      const H = hair(W, HEADING, Math.sin(Math.PI * steps(t)) * walking(t)), hidden = behindHead(W, pr);
      for (let i = 1; i < H.length; i++) if (!hidden(H[i]) && !hidden(H[i - 1])) lightLine(draw, H[i - 1], H[i], C(lineK * alive));
    }
    return { pen, tip: W.tipR, W };
  }

  // Each footfall of light: where the striking foot came down, a flash and a ring spreading over the wet road
  function drawFootfalls(t, draw) {
    if (t < TIME.start) return;
    const day = dayOf(t), e = 1 + 1.6 * day;
    for (let k = 1; k <= Math.floor(steps(t)); k++) {
      const at = stepTime(k), age = t - at;
      if (age > 1.6) continue;
      // (the foot that struck: the left on odd steps; half a stride ahead of the pelvis then)
      const W = placed(pose({ s: k, walking: 1 }), FIG, HEADING, SCALE), foot = k % 2 ? W.toeL : W.toeR;
      const heel = k % 2 ? W.heelL : W.heelR, c = mixv(foot, heel, 0.5);
      const kick = sync.hits('kick', at - 0.06, at + 0.06).length ? 1 : 0.7;
      const r = 0.2 + 4.2 * (1 - Math.exp(-age / 0.4)), k2 = Math.exp(-age / 0.5) * kick;
      const N = 64;
      for (let i = 0; i < N; i++) {
        const a0 = i / N * 2 * Math.PI, a1 = (i + 1) / N * 2 * Math.PI;
        draw.seg3([c[0] + r * Math.cos(a0), 0.012, c[2] + r * Math.sin(a0)], [c[0] + r * Math.cos(a1), 0.012, c[2] + r * Math.sin(a1)],
          C(1.4 * e * k2), -1.6, true, 0, 0, true);
      }
      if (age < 0.3) draw.seg3([c[0], 0.05, c[2]], [c[0], 0.05, c[2]], C(4 * e * Math.exp(-age / 0.1) * kick), -16, true);
    }
  }

  // --- the starlings -------------------------------------------------------------------------------------------------
  // A murmuration over the morning city: far off over the avenue's end in the hold, above the sun; coming to meet the
  // Model as it rises, and scattering from it as it flies through, as a murmuration does from a falcon, on "time!";
  // wheeling behind its head as it's drawn; ahead of it in the sun as it walks. (Worked out the first time it's wanted,
  // about a second: starlings.js)
  // (as the Model rises it hunts them: the flock just ahead of it, fleeing it as it closes, in the rising camera's view;
  // once the figure's being drawn, the flock wheels just behind it and over it, and as it walks, over it and ahead)
  const ROOST_SKY = spline([
    { t: start, v: [238, 13, -43] }, { t: BARS[1], v: [235, 13.5, -42] }, { t: HIT - 0.3, v: [232, 13, -42] },
    { t: HIT + 0.9, v: [234, 17, -38] }, { t: UP_TO - 0.9, v: [225, 18.5, -41] }, { t: UP_TO - 0.2, v: [219, 18, -43] }]);
  const OVER = spline([{ t: DRAW_FROM + 0.4, v: [-6, 15, -6] }, { t: REAL[2].end, v: [-5, 15, -6] },
    { t: TIME.start + 2.5, v: [5, 15, -3] }, { t: end, v: [9, 14, -2] }]);
  // (and as it walks, round it: the flock wheeling round a ring about the figure at its shoulders, as starlings swirl down
  // into a roost, tighter and let down to them, the ring tilting as it turns so they swoop up and down as they go, so
  // it follows the Model rather than keeping above and ahead. Drawn to one point round it, it balled up, solid black.)
  const roundFigure = t => smooth((t - TIME.start + 1) / 2);
  const swirl = t => {
    const k = roundFigure(t);
    if (k <= 0) return null;
    const W = placeAt(t), h = mixv(W.hipL, W.hipR, 0.5);
    // (its middle where the flock comes down to it, behind it and to its left, then on round it)
    const u = t - TIME.start;
    return { at: [h[0] + 0.8, 6.6, h[2]], r: 6.5, angle: 2.5 + 1.3 * u, span: mix(1.2, 3.6, smooth(u / 3)), speed: 8.5,
      tilt: 1.8, phase: 0.7 * u, k };
  };
  const ROOST = t => {
    if (t < DRAW_FROM) return ROOST_SKY(t);
    const W = placeAt(t), h = mixv(W.hipL, W.hipR, 0.5), o = OVER(t), over = [h[0] + o[0], o[1], h[2] + o[2]];
    return mixv(ROOST_SKY(t), over, smooth((t - DRAW_FROM) / 1.6));
  };
  let flock = null;
  const flockList = new Float32Array(1200 * 6 * 12);        // (five a bird, or three seen near, each two wings)
  // (worked out in slices while the start-up waits, or at once the first time it's drawn: jobs.js)
  const flockJob = job(() => murmurationSteps({ n: 1200, from: start - 0.1, to: end + 0.2, rate: 24, roost: ROOST,
      spread: tt => mix(15, 5, roundFigure(tt)), floor: tt => mix(8.5, 4.2, roundFigure(tt)), speed: [5, 10], swirl,
      predator: tt => (tt < DRAW_FROM ? modelAt(tt) : null), flee: 9 }));
  const murmuration = () => flock ??= flockJob.get();
  function drawStarlings(t, draw) {
    murmuration();
    // (fewer drawn round each bird once it's close round the figure)
    const near = roundFigure(t);
    const n = murmurationAt(flock, t, flockList, near > 0.5 ? { each: 3, dark: 0.8, span: 0.1, vee: true, hide: false }
      : { each: 5, dark: mix(0.5, 0.8, near * 2), span: 0.075 });
    draw.segs3(flockList, n);
  }

  // --- the Model ----------------------------------------------------------------------------------------------------
  // its point, until it's drawn itself: falling in, hovering, up into the morning, down to where it draws, the pen
  const DIVE = [[214, 16.5, -44], [215.5, 14, -43], [218, 11, -41]];
  function modelAt(t, penAt = null) {
    if (t < LANDED) return landing(t);
    if (t < LANDED + 0.35) return settled(t);
    if (t < PUSH) return add(LAND, [0, breathe(t), 0]);
    if (t < DRAW_FROM) return HUNT(t);
    // (the drawing begins at the fingertip as it's drawn in the air, pushed along its line of sight: from the figure's
    // own fingertip, the dot jumped as the pen took over)
    const tip = drawing().pts[0];
    if (t < REAL[0].start) {
      // down out of the sky to the fingertip it will begin at
      const u = smooth((t - DRAW_FROM) / (REAL[0].start - DRAW_FROM - 0.05));
      return bezier([...DIVE, tip], u);
    }
    return penAt ?? (t < TIME.start ? tip : placeAt(t).tipR);
  }
  // The strike's flash: how bright, from the moment it strikes the road
  const flash = t => (t < LANDED ? 0 : Math.exp(-(t - LANDED) / 0.09));
  // and its rings of light running out over the wet road from where it struck, the second just behind the first
  function drawStrike(t, draw) {
    const age = t - LANDED;
    if (age < 0 || age > 1.6) return;
    const e = 1 + 1.6 * dayOf(t), N = 160;
    for (const [lag, reach, k] of [[0, 46, 4.5], [0.09, 26, 2.6]]) {
      const a = age - lag;
      if (a <= 0) continue;
      const r = 0.3 + reach * (1 - Math.exp(-a / 0.42)), k2 = k * e * Math.exp(-a / 0.45);
      for (let i = 0; i < N; i++) {
        const a0 = i / N * 2 * Math.PI, a1 = (i + 1) / N * 2 * Math.PI;
        draw.seg3([STRIKE[0] + r * Math.cos(a0), 0.012, STRIKE[2] + r * Math.sin(a0)],
          [STRIKE[0] + r * Math.cos(a1), 0.012, STRIKE[2] + r * Math.sin(a1)], C(k2), -3.2, true, 0, 0, true);
      }
    }
  }
  function drawModel(t, draw, p) {
    if (opts.hideModel) return;
    const day = dayOf(t), e = 1 + 2.2 * day, g = (1 + 0.6 * day) * (t >= DRAW_FROM ? 0.55 : 1);
    draw.seg3(p, p, C(5 * e), -4.0 * g);
    draw.seg3(p, p, C(0.8 * e), -12 * g);
    draw.seg3(p, p, C(0.18 * e), -32 * g);
    const f = flash(t);
    if (f > 0.01) { draw.seg3(p, p, C(12 * e * f), -26); draw.seg3(p, p, C(1.2 * e * f), -110); }
    // its trail, back no further than the cut that began the shot, nor while it's the pen
    const cut = [start, DRAW_FROM].filter(c => c <= t).pop();
    if (t >= REAL[0].start) return;
    let prev = p;
    for (let k = 1; k <= 40; k++) {
      const tk = t - k * 0.008;
      if (tk < cut) break;
      const q = modelAt(tk), fade = (1 - k / 41) ** 2;
      if (len3(sub(q, prev)) < 1e-4) continue;
      draw.seg3(prev, q, C(1.8 * e * fade), -2.4 * g, true, 0, 0, true);
      prev = q;
    }
  }

  // --- the frame ----------------------------------------------------------------------------------------------------
  return {
    start, end, BARS, view, model: t => modelAt(t),
    // (for checks: the murmuration as worked out, and the figure where it stands at t)
    murmuration, figure: t => placeAt(t), loop: (t, u = null) => loopAt(t, u === null ? view(t) : orbitView(u)),
    frame(t, dt, draw) {
      const v = view(t), W = drop.worldAt(t), sky = skyAt(t);
      const light = smooth((sky.sun.el + 0.02) / 0.12);
      // the figure and the pen first, so the Model's light is where the pen is
      const fig = t >= REAL[0].start ? drawFigure(t, v, draw) : null;
      const m = modelAt(t, fig?.pen);
      drawFootfalls(t, draw);
      drawStrike(t, draw);
      if (!opts.noStarlings) drawStarlings(t, draw);
      let r = hook2.frame(hook2.end - 1e-3, draw, { view: () => v, now: W, model: () => m, bare: true, lyric: false,
        floods: false });
      // (the rain stopped by the morning: the streets wet, the smog clearing)
      r = clearing(r, 1, light);
      const f = toward(v.yaw, 0);
      r = { ...r, ...v, worldTime: W, beamWindow: [Math.floor((v.cam[0] + f[0] * 90) / 8), Math.floor((v.cam[2] + f[2] * 90) / 8)] };
      r = lit(r, sky, v);
      const v2 = r.verse2;
      // (its light on the street from its point while it's a point; once it's drawn, from the drawing's middle, fainter)
      const lightAt = fig && t >= TIME.start ? mixv(fig.W.chestL, fig.W.chestR, 0.5) : m;
      // (the street's cars as the drop left them, driving, their lights a short exposure, not the night's long one; the
      // floors and rooms going on and off with the world's clock, as in the drop)
      r.verse2 = { ...v2, model: lightAt, power: opts.hideModel ? 0 : opts.dawnPower ?? (t >= REAL[0].start ? 18 : 30 + 320 * flash(t)), color: PALE_BLUE, rainShutter: 1,
        windowsFrom: build.OC, glitch: [v2.glitch[0], v2.glitch[1], 0.03, 0] };
      if (t < TIME.start) drawModel(t, draw, m);
      else if (fig && !opts.hideModel) {
        // the Model's point held at the fingertip as it walks, small
        const day = dayOf(t), e = 1 + 2.2 * day;
        draw.seg3(fig.tip, fig.tip, C(3 * e), -2.6);
        draw.seg3(fig.tip, fig.tip, C(0.5 * e), -8);
      }
      // (from 2:20.5 to 2:31 the city traced at 0.9 of the frame, scaled up, the beam's lines at full size: 15 to 17.6 ms at
      // 4K in full, 1.5 to 2 less so. opts.dawnShare, dawn= in the URL, another, for comparing)
      const share = t >= 140.5 && t < 151 ? opts.dawnShare ?? 0.9 : 1;
      return { real: r, look: { ...(r.flare ? { flare: r.flare } : {}), ...(share < 0.999 ? { realScale: share } : {}) } };
    },
  };
}
