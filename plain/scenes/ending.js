// The ending: final hook 2 ("Make it real ... time! / (point) make it, real / Make it real ... time!") and the outro
// ("Point."). The storyboard's reveal: it was being made, here and now, the whole time.
//
// - The morning city, from final hook 2's first bar: the plaza in the low sun, the Model's figure walking on into it from
//   final hook 1, towards the sun, the murmuration round it; on "Make" it draws in to a point between the spheres, which
//   zips into the balls and races a figure of eight round them.
// - "(point)": it turns to us and comes at the lens. The drums drop out.
// - "make it, real": we pull back out of the picture, and the picture is a window in the demo's own editor. Beside it,
//   the program: the song's words as sung so far, a line per sung line, typed as they're sung; under the window, the
//   code that turns the program into the world (this file's own `world`, shown as it runs); the frame time, the clock
//   and the sky. The Model flies out of the picture to the end of the program, and is its cursor.
// - "Make it real ... time!": it types the line as it's sung, and on "time!" types time(now): the world's clock is set
//   to now, and the sky swings to where the sun and the moon really are, from the clock and the time zone alone.
// - The held "ti-i-i-ime": the real time, running.
// - The outro: the cursor deletes the program from the bottom, and the world un-makes itself as it goes, since the
//   world is what the program has made so far: the hooks and the verses after verse 2 as one block, then verse 2 a word
//   at a time (its lights, its glass and rain, its textures and faces going back the way they came), hook 1 (the night
//   back to day, the photograph back to the tube), verse 1 (the raster back to the beam), until one word is left,
//   "points", and the picture is one point.
// - "Point.": the picture fills the screen again, square on to the tube, as at the start. The word in the beam's
//   letters, folding into its full stop, which is the dot. The last bar: the dot sweeps the bass, the scope the film
//   began with. The hard stop: it goes out. One card: when and how it was played.
//
// One clock drives it: `made`, the song's time the program has reached. Until the outro it's the song's own time (the
// program typed as it's sung); in the outro it runs back as the words are deleted. The editor shows the words sung by
// `made`; the window shows the world as it stood at `made`, through this scene's own camera.

import { toward, project } from './hook.js';
import { PALE_BLUE } from './bridge.js';
import { skyAt, place } from '../sky_now.js';
import { songSun, lit, clearing } from './morning.js';
import { murmurationSteps, murmurationAt } from './starlings.js';
import { job } from '../jobs.js';
import { pose, placed, outline, hair, behindHead, projector, unprojector, lightLine } from './figure.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const RAD = Math.PI / 180;

// the editor's colours (as shown, 0..1); the space round the window, in linear light for final.wgsl
const C = {
  bg: [0.0040, 0.0052, 0.0080], pane: [0.067, 0.082, 0.106], bar: [0.043, 0.054, 0.071], edge: [0.13, 0.15, 0.19],
  text: [0.79, 0.82, 0.85], dim: [0.42, 0.46, 0.51], gutter: [0.27, 0.31, 0.37], comment: [0.45, 0.54, 0.47],
  tech: [0.55, 0.78, 1.0], hook: [1.0, 0.67, 0.29], lit: [0.5, 0.91, 0.53], key: [0.8, 0.6, 1.0],
  select: [0.12, 0.23, 0.37], line: [0.09, 0.11, 0.14],
};
const BLUE_SHOWN = [0.62, 0.82, 1.0];                // the Model's pale blue, as shown on the editor
const TECH = new Set(('points lines triangles blits ex-or xor mask flip bit sine wave scanline cycle sync pixels voxels curve ' +
  'link vertex normal texture fog buffer alpha bump gloss shader raytrace light bends sixty frames cpu gpu tpu flops ' +
  'm-mipmaps mipmaps gigabytes crystal clocks ten-ten-ten-ten-tensor tensor token weight loss la-learn learn picture ' +
  'cost point line triangle blit petabytes over-clocks').split(' '));
const HOOKS = new Set(['make', 'real', 'time']);

// The editor's layout (frame units): the window, the program to its right, the code and the panels under it.
const WIN = [28, 48, 1308, 768];
const PROG_AT = { x: 1336, y: 48, w: 556, h: 1004 };
const CODE_AT = { x: 28, y: 800, w: 900, h: 252 };
const PANELS_AT = { x: 952, y: 800, w: 356, h: 252 };
const CAP = 11, LEAD = 21;                           // the code's capitals and its line spacing

export function createEnding({ sync, hook, verse2, hook2, letters, sources = {}, opts = {} }) {
  const sec = sync.section('Final Hook', 1);
  const [L0, L1, L2] = sec.lines.map(l => l.words);
  const E = { make1: L0[0], time1: L0[4], point: L1[0], make2: L1[1], real2: L1[3], make3: L2[0], real3: L2[2], dots3: L2[3], time3: L2[4] };
  const barAt = (t, k = 0) => sync.bars[Math.max(0, sync.bars.findLastIndex(b => b <= t + 1e-3) + k)];
  const start = barAt(E.make1.start, -1);            // final hook 2's first bar
  const OUTRO = barAt(E.time3.end, 1);               // the outro's first bar, as the held "time" lets go
  const POINT = sync.section('Outro').lines[0].words[0];
  const STOP = 179.8;                                // the hard stop (the mix goes silent here)
  const beat = k => sync.timeOfBeat(sync.beatAt(OUTRO) + k);
  const DAWN = sync.section('Final Hook', 0).start - 0.6;    // final hook 1: the sun rises, on its own

  // --- the program -------------------------------------------------------------------------------------------------
  // The song's words as sung, a line per sung line, each section's name a comment above it; the spoken bridge a comment
  // itself. Each word is typed as it's sung (its letters in its first quarter second or so), and goes, a letter at a
  // time from its end, as `made` runs back past it.
  // (as code: lower case, and "ex-or" as the operator it is, xor: Suno's spelling of it, sung)
  const code = text => text.toLowerCase().replace(/’/g, "'").replace(/\bex-or\b/g, 'xor');
  const rows = [{ kind: 'comment', text: '// Real Time, by Model & the Weaver', at: -1 }, { kind: 'blank', at: -1 }];
  sync.sections.forEach((s, si) => {
    if (s.name === 'Outro') return;
    const at = s.lines[0].words[0].start - 0.02;
    if (si) rows.push({ kind: 'blank', at });
    rows.push({ kind: 'comment', text: `// ${code(s.name)}`, at });
    const spoken = s.name === 'Bridge';
    for (const line of s.lines) {
      rows.push({ kind: spoken ? 'comment' : 'code', at: line.words[0].start, prefix: spoken ? '// ' : '',
        words: line.words.map(w => ({ ...w, text: code(w.text), w })) });
    }
  });
  // the edit: final hook 2's last "time!" typed as time(now)!, so the world's clock is the real time
  const EDITED = rows.findLast(r => r.words?.some(x => x.w === E.time3));
  // (typed as the held "time" rises, its second and third notes; in force, the sky swinging to now, on its top note)
  const HELD = sync.d.vocals.filter(n => n[0] >= E.time3.start - 0.05 && n[0] < E.time3.end && n[2] >= 48).map(n => n[0]);
  const NOW_FROM = HELD[1] ?? E.time3.start + 0.2, NOW_AT = HELD[2] ?? E.time3.start + 0.6, SWING = 0.9;
  const typeDur = w => Math.min(0.24, Math.max(0.08, w.end - w.start));
  // a word as it stands when the program has reached `made` (and the real time is t, for the edit): its text so far
  function wordText(x, made, t) {
    if (made < x.start) return '';
    let text = x.text;
    if (x.w === E.time3 && t >= NOW_FROM) text = 'time' + '(now)'.slice(0, Math.ceil(5 * clamp01((t - NOW_FROM) / (NOW_AT - NOW_FROM)))) + '!';
    const n = Math.ceil(text.length * clamp01((made - x.start) / typeDur(x) + 0.001));
    return text.slice(0, n);
  }
  // The program as it stands: each row's pieces (text, colour), and where the caret is (row, column).
  function programAt(made, t) {
    const out = [];
    for (const r of rows) {
      if (made < r.at) break;
      if (r.kind !== 'code' && r.kind !== 'comment' || !r.words) {
        out.push({ row: r, pieces: r.text ? [[r.text, C.comment]] : [], len: r.text?.length ?? 0 });
        continue;
      }
      const pieces = [];
      let len = 0;
      if (r.prefix) { pieces.push([r.prefix, C.comment]); len += r.prefix.length; }
      r.words.forEach((x, i) => {
        const s = wordText(x, made, t);
        if (!s) return;
        if (i && len > (r.prefix?.length ?? 0)) { pieces.push([' ', C.text]); len++; }
        if (r.kind === 'comment') { pieces.push([s, C.comment]); len += s.length; return; }
        // the word's own colour: what the engine knows by name bright, the song's other words plain, punctuation dim
        const m = s.match(/^(\(?)([a-z0-9'\-]*)(\(?n?o?w?\)?)([.,!…]*)$/) || [s, '', s, '', ''];
        const core = m[2], kind = TECH.has(core) || core === 'point' ? C.tech : HOOKS.has(core) ? C.hook : C.text;
        if (m[1]) pieces.push([m[1], C.dim]);
        if (core) pieces.push([core, kind]);
        if (m[3]) pieces.push([m[3], m[3].includes('now') ? C.lit : C.dim]);
        if (m[4]) pieces.push([m[4], C.dim]);
        if (!core && !m[1] && !m[3] && !m[4]) pieces.push([s, C.dim]);
        len += s.length;
      });
      out.push({ row: r, pieces, len });
    }
    return out;
  }
  // what the program says (the engine reads its own text): time(now), once it's typed in full
  const says = (made, t, what) => what === 'time(now)' && made >= E.time3.start && t >= NOW_AT;

  // --- the world -----------------------------------------------------------------------------------------------------
  // The Model's figure walks on from final hook 1 into the morning plaza, towards the sun at the end of it, to the gap
  // between Whitted's two spheres; on the first "Make" it draws in to a point there, and the point zips into the balls
  // and races a figure of eight round them, one a bar, about as fast as it flew up verse 2's canyon, its trail drawing
  // the eight in the air (it doesn't end). (The user, of the figure walking on to "(point)": "Maybe return to being a dot
  // somewhere in this scene and zip into the balls, use the time for a bit of a figure of eight?"; of the eight before
  // it, a slow drift, "quite low energy for this point in the song".) The camera circles low round the plaza as it
  // does, and on "time!" cuts to the still shot the editor's window will hold. On "(point)" it breaks off and comes at
  // the lens.
  const MID = verse2.GLASS.slice(0, 3).map((g, i) => (g + verse2.MIRROR[i]) / 2);
  const AXIS = (() => { const d = [verse2.MIRROR[0] - verse2.GLASS[0], verse2.MIRROR[2] - verse2.GLASS[2]], n = Math.hypot(...d); return [d[0] / n, d[1] / n]; })();
  const EIGHT = { long: 10.5, wide: 9, rise: 1.1 };
  const eight = t => {
    const th = sync.beatAt(t) * Math.PI / 2 + 0.4, a = EIGHT.long * Math.sin(th), b = EIGHT.wide * Math.sin(th) * Math.cos(th);
    return [MID[0] + AXIS[0] * a - AXIS[1] * b, MID[1] + EIGHT.rise * Math.sin(2 * th), MID[2] + AXIS[1] * a + AXIS[0] * b];
  };
  // the figure: walking east between the spheres, a step every two beats, as it walked in
  const HEADING = Math.PI / 2, SCALE = 4, FIG0 = [155, 0, MID[2]];
  const DRAW_IN = E.make1.start, DRAWN_IN = 0.3, ZIP = 0.45;
  // (the moment it's all in the point: a burst, level, across the plaza (the user: "Transition to dot needs something; a
  // horizontal explosion shockwave, or a flare perhaps"): a flat shock wave across the picture, a streak through the
  // point as a lens flares, and a ring of light racing out over the wet flagstones)
  const BURST = DRAW_IN + DRAWN_IN, SPREAD = 0.7;
  const STEP0 = sync.beatAt(start);
  const steps = t => (sync.beatAt(Math.min(t, DRAW_IN)) - STEP0) / 2;
  const figAt = t => placed(pose({ s: steps(t), walking: 1 }), FIG0, HEADING, SCALE);
  const chestOf = W => W.chestL.map((c, i) => (c + W.chestR[i]) / 2);
  const DOT3 = chestOf(figAt(DRAW_IN));
  // (headings from a camera to a point: 0 towards -z, turning towards +x)
  const lookAt = (from, to) => {
    const d = to.map((v, i) => v - from[i]), h = Math.hypot(d[0], d[2]);
    return [Math.atan2(d[0], -d[2]), Math.atan2(d[1], h)];
  };
  // the circling shot: a little above the plaza, so the eight reads, swinging round from its north-west towards the
  // window's shot; looking between the figure and the spheres while it walks
  const ROUND = { from: -0.6, to: 0.08, r: 18, y: [7.5, 5.2] };
  const CAM_B = { cam: [141.5, 4.6, -149.6], yaw: 1.6, pitch: -0.07, fov: 1.25, shift: 0 };
  const CUT = E.time1.start;
  // (the burst's ring over the flagstones, how far out it's spread: and the camera jolted as it passes under it, a shake
  // dying away in a third of a second, the push away from the burst first)
  const ringR = age => 0.4 + 26 * (1 - Math.exp(-age / 0.3));
  const jolted = (t, c) => {
    const d = Math.hypot(c.cam[0] - DOT3[0], c.cam[2] - DOT3[2]);
    if (d >= 26.2 || t < BURST) return c;
    const tau = t - BURST + 0.3 * Math.log(1 - (d - 0.4) / 26);
    if (tau < 0 || tau > 0.5) return c;
    const k = Math.exp(-tau / 0.09), w = 2 * Math.PI * tau;
    const away = [(c.cam[0] - DOT3[0]) / d, (c.cam[2] - DOT3[2]) / d], push = 0.35 * Math.sin(Math.min(tau / 0.06, 1) * Math.PI / 2) * k;
    return { ...c, cam: [c.cam[0] + away[0] * push + 0.12 * k * Math.sin(w * 23), c.cam[1] + 0.1 * k * Math.sin(w * 31 + 1),
      c.cam[2] + away[1] * push + 0.12 * k * Math.sin(w * 19 + 2)], yaw: c.yaw + 0.014 * k * Math.sin(w * 27 + 0.5),
      pitch: c.pitch + 0.012 * k * Math.sin(w * 29 + 2.2) };
  };
  // (and a smaller shake on each of the kicks that follow it, to the end: the user's note at 2:36.35, "there are some
  // extra kick drums really clearly at this point and an extra shake to match those after the current shock might work
  // quite nicely", and of the first three, "the kick drum should keep producing that effect ... It should only shock the
  // world view, not the editor panels": the world's camera shakes, in the editor's window too, the panels don't; then
  // "It did get too much after the first few": the first three at full, the rest at a third. Not while the sky swings to
  // the real one: a light change gets a still camera, the hero rule)
  const KICKS = sync.hits('kick', BURST + 0.25, Infinity).map(h => h[0]).filter(at => at + 0.35 < NOW_AT || at > NOW_AT + SWING);
  const kicked = (t, c) => {
    let x = 0, y = 0, z = 0, yaw = 0, pitch = 0;
    for (const [i, at] of KICKS.entries()) {
      const tau = t - at;
      if (tau < 0 || tau > 0.35) continue;
      const k = (i < 3 ? 0.5 : 0.17) * Math.exp(-tau / 0.08), w = 2 * Math.PI * tau;
      x += 0.12 * k * Math.sin(w * 21 + 1); y += 0.1 * k * Math.sin(w * 33 + 2); z += 0.12 * k * Math.sin(w * 17);
      yaw += 0.014 * k * Math.sin(w * 25 + 1.5); pitch += 0.012 * k * Math.sin(w * 31 + 0.3);
    }
    return yaw === 0 ? c : { ...c, cam: [c.cam[0] + x, c.cam[1] + y, c.cam[2] + z], yaw: c.yaw + yaw, pitch: c.pitch + pitch };
  };
  const view = t => {
    if (opts.endCam) return { shift: 0, ...opts.endCam };
    if (t >= CUT) return kicked(t, CAM_B);
    return kicked(t, jolted(t, steady(t)));
  };
  const steady = t => {
    const u = clamp01((t - start) / (CUT - start)), ph = mix(ROUND.from, ROUND.to, u);
    const cam = [MID[0] - ROUND.r * Math.cos(ph), mix(ROUND.y[0], ROUND.y[1], u), MID[2] + ROUND.r * Math.sin(ph)];
    const at = mixv(mixv([MID[0], MID[1] - 0.4, MID[2]], chestOf(figAt(t)), 0.45), [MID[0], MID[1] - 0.4, MID[2]], smooth((t - DRAW_IN) / 0.8));
    const [yaw, pitch] = lookAt(cam, at);
    return { cam, yaw, pitch, fov: 1.3, shift: 0 };
  };
  // the Model: the figure (its light from its chest), the point it draws in to, zipping into the eight; from "(point)"
  // coming at the lens
  const modelAt = t => {
    if (opts.endModel) return opts.endModel;
    const tt = Math.min(t, E.point.start);
    const p = tt < DRAW_IN ? chestOf(figAt(tt)) : mixv(DOT3, eight(tt), smooth((tt - DRAW_IN - DRAWN_IN * 0.5) / ZIP));
    const c = view(t), f = toward(c.yaw, c.pitch), lens = c.cam.map((v, i) => v + f[i] * 0.9);
    return mixv(p, lens, smooth((t - E.point.start) / (E.make2.start - E.point.start)) ** 1.5);
  };
  // The figure in one line of pale blue light, its outline through the camera v (each point at the depth of the part
  // it's the edge of), its hair's loop, a ring of light where each foot comes down; on the first "Make" drawn in to the point
  function drawFigure(t, v, draw, e) {
    const inTo = smooth((t - DRAW_IN) / DRAWN_IN);
    if (inTo >= 1) return;
    const W = figAt(t), pr = projector(v), un = unprojector(v), o = outline(W, pr);
    const col = PALE_BLUE.map(c => c * 1.25 * e * (1 + 1.5 * inTo));
    const toDot = p => (inTo > 0 ? mixv(p, DOT3, inTo) : p);
    if (o && o.line.length > 8) {
      const pts = o.line.map(q => toDot(un(q[0], q[1], q[2])));
      for (let i = 0; i < pts.length; i++) lightLine(draw, pts[i], pts[(i + 1) % pts.length], col);
    }
    const H = hair(W, HEADING, Math.sin(Math.PI * steps(t))), hidden = behindHead(W, pr);
    for (let i = 1; i < H.length; i++) if (!hidden(H[i]) && !hidden(H[i - 1])) lightLine(draw, toDot(H[i - 1]), toDot(H[i]), col);
    // (a ring of light spreading over the wet flagstones from each footfall)
    for (let k = Math.max(1, Math.floor(steps(t)) - 2); k <= Math.floor(steps(t)); k++) {
      const at = sync.timeOfBeat(STEP0 + 2 * k), age = t - at;
      if (age < 0 || age > 1.6) continue;
      // (the foot that struck: the left on odd steps)
      const F = placed(pose({ s: k, walking: 1 }), FIG0, HEADING, SCALE), c = mixv(k % 2 ? F.toeL : F.toeR, k % 2 ? F.heelL : F.heelR, 0.5);
      const r = 0.2 + 4.2 * (1 - Math.exp(-age / 0.4)), ring = PALE_BLUE.map(cc => cc * 1.4 * e * Math.exp(-age / 0.5) * (1 - inTo));
      for (let i = 0; i < 64; i++) {
        const a0 = i / 64 * 2 * Math.PI, a1 = (i + 1) / 64 * 2 * Math.PI;
        draw.seg3([c[0] + r * Math.cos(a0), 0.012, c[2] + r * Math.sin(a0)], [c[0] + r * Math.cos(a1), 0.012, c[2] + r * Math.sin(a1)], ring, -1.6, true, 0, 0, true);
      }
    }
  }

  // --- the starlings ---------------------------------------------------------------------------------------------------
  // The murmuration round the figure as it walks into the plaza, as in final hook 1 (the user, of a first pass without
  // it: "Feels like the murmuration should be here"): wheeling in a ribbon round it at its shoulders, kept over the
  // spheres' tops (starlings.js); then, once it's drawn in to its point, round the plaza, the point racing its eight
  // under its edge, the birds it comes near bursting from it; in the world the editor's window shows, until the outro
  // takes the block that made it.
  const FLOCK_TO = OUTRO + 0.5;
  const plazaSwirl = t => {
    const k = smooth((t - DRAW_IN) / 1.5), c = mixv(t < DRAW_IN ? chestOf(figAt(t)) : DOT3, MID, k), u = t - start;
    return { at: [c[0] + 0.8 * (1 - k), mix(6.9, 7.6, k), c[2]], r: mix(6.5, 12, k), angle: 2.5 + mix(1.3, 0.85, k) * u,
      span: mix(3.6, 4.4, k), speed: mix(8.5, 9, k), tilt: mix(1.2, 1.3, k), phase: mix(0.7, 0.6, k) * u, k: 1 };
  };
  let flock = null;
  const flockList = new Float32Array(1200 * 6 * 12);
  // (worked out in slices while the start-up waits, or at once the first time it's drawn: jobs.js)
  const flockJob = job(() => murmurationSteps({ n: 1200, from: start - 0.1, to: FLOCK_TO, rate: 24, seed: 23,
    roost: () => MID, spread: 5, floor: 6.1, speed: [5, 10], swirl: plazaSwirl,
    predator: tt => (tt > DRAW_IN + DRAWN_IN && tt < E.point.start ? modelAt(tt) : null), flee: 6 }));
  const murmuration = () => flock ??= flockJob.get();
  function drawStarlings(made, draw) {
    if (made < start || made >= FLOCK_TO) return;
    draw.segs3(flockList, murmurationAt(murmuration(), made, flockList, { each: 3, dark: 0.8, span: 0.1, vee: true, hide: false }));
  }

  // the song's own sky, for the morning: the sun risen at the end of the avenue in final hook 1, on its own (morning.js)
  const SUN = songSun(sync);
  const songMorning = made => ({ sun: SUN(made), moon: null, phase: 0 });
  // the real sky now (the time zone's place; for stills and checks, opts.now sets the moment, and it runs on from there)
  const where = place(opts.zone || undefined);
  const t0 = performance.now();
  const nowMs = () => (opts.now ? Date.parse(opts.now) : Date.now() - (performance.now() - t0)) + (performance.now() - t0);
  // The world the program has made so far, under the sky at the world's
  // clock: the moment its last word was sung, or the real time, now, if
  // the program says so.
  function world(program, song) {
    const made = program.reached();
    const sky = program.says('time(now)')
      ? skyAt(nowMs(), where)
      : song.sky(made);
    return { made, sky };
  }

  // The world as it stood at `made`, through this scene's camera (or, before hook 1's photograph, null: the film's own
  // frame then, the tube, its raster and its beam). The Model's light in it while it's there.
  function worldAt(made, sky, t, draw, pen = null) {
    const v = view(t), viewFn = () => v;
    const f = toward(v.yaw, 0), beamWindow = [Math.floor((v.cam[0] + f[0] * 90) / 8), Math.floor((v.cam[2] + f[2] * 90) / 8)];
    let r;
    if (made >= hook2.start) {
      // (the plaza's floodlights off once it's light)
      const light = sky ? smooth((sky.sun.el + 0.02) / 0.12) : 0;
      r = hook2.frame(Math.min(made, hook2.end - 1e-3), draw, { view: viewFn, now: made, bare: true, floods: light < 0.5 });
      // (the morning after the storm: morning.js)
      if (made >= DAWN) r = clearing(r, smooth((made - DAWN) / 3), light);
    } else if (made >= verse2.start) {
      r = verse2.frame(made, draw, { view: viewFn, now: made, bare: true, panel: false });
    } else if (made >= hook.H.real2.start) {
      r = { ...hook.frame(made), ...v };
    } else return null;
    r = { ...r, ...v, beamWindow, worldTime: made };
    if (sky) r = lit(r, sky, v);
    const inPicture = t < E.make2.start + 0.05 || !!pen;
    return { ...r, verse2: r.verse2 ? { ...r.verse2, model: pen ?? modelAt(t), power: inPicture ? 30 : 0, color: PALE_BLUE } : undefined };
  }

  // --- the outro's deletion: how far back the program has been taken at each moment ----------------------------------
  // The block (final hook 2 back to the end of verse 2) is selected from the bottom up and goes on the second beat; then
  // the words go one by one, verse 2 over two and a half beats, hook 1 over two, verse 1 over two and a half (it had one
  // and a half, verse 2 three and a half: verse 1 went in under a second), until "points" is the last, as the last beat
  // before "Point." comes.
  const V2_END = verse2.end - 0.02, H1_END = verse2.start - 0.02, V1_END = hook.H.make1.start - 0.02;
  const POINTS = sync.section('Verse 1').lines[0].words[0], LAST = POINTS.start + 1e-3;
  const KEYS = [[beat(1), V2_END], [beat(3.5), H1_END], [beat(5.5), V1_END], [beat(8), LAST]];
  const BLOCK_FROM = beat(0.15), BLOCK_TO = beat(0.9);
  function madeAt(t) {
    if (t < beat(1)) return t;
    for (let i = 1; i < KEYS.length; i++) {
      const [ta, ma] = KEYS[i - 1], [tb, mb] = KEYS[i];
      // (slowing into the last word, so the sphere is seen going back into its point)
      const u = (t - ta) / (tb - ta);
      if (t < tb) return mix(ma, mb, i === KEYS.length - 1 ? 1 - (1 - u) ** 2.5 : u);
    }
    return LAST;
  }
  // the rows selected for the block delete: from the program's end up to verse 2's last row, a row at a time
  const V2_LAST = rows.findLastIndex(r => r.at <= V2_END);

  // --- the editor --------------------------------------------------------------------------------------------------
  // `world`'s own source, as it runs (this file, fetched; its line numbers the file's)
  const SRC = (() => {
    const text = world.toString().split('\n');
    const file = sources.ending?.split('\n') || [];
    const first = file.findIndex(l => l.includes('function world(program, song)'));
    const lines = first >= 0 ? file.slice(first - 3, first + text.length) : ['  ' + text[0], ...text.slice(1)];
    return { lines: lines.map(l => l.replace(/^ {2}/, '')), from: first >= 0 ? first - 2 : 1 };
  })();
  const JS_KEYS = /\b(function|const|return|let|if|else|new)\b/g;
  function jsPieces(line) {
    if (/^\s*\/\//.test(line)) return [[line, C.comment]];
    const out = [];
    let last = 0;
    const re = /(\b(?:function|const|return|let|if|else|new)\b)|('[^']*')|(\b\d+(?:\.\d+)?\b)/g;
    let m;
    while ((m = re.exec(line))) {
      if (m.index > last) out.push([line.slice(last, m.index), C.text]);
      out.push([m[0], m[1] ? C.key : m[2] ? C.lit : C.hook]);
      last = m.index + m[0].length;
    }
    if (last < line.length) out.push([line.slice(last), C.text]);
    return out;
  }
  // the frame time, as the GPU measured it, a frame at a time
  const HISTORY = 120, gpuMs = new Float32Array(HISTORY);
  let head = 0, lastNow = null, fps = 60, framesSince = 0, fpsSince = null, fpsMean = 60;
  function record(draw) {
    gpuMs[head] = draw.stats().gpuMs || 0;
    head = (head + 1) % HISTORY;
    const now = performance.now();
    if (lastNow !== null) { const ms = now - lastNow; if (ms > 0 && ms < 250) fps += (1000 / ms - fps) * 0.05; }
    lastNow = now;
    if (fpsSince === null) fpsSince = now;
    framesSince++;
    if (now - fpsSince > 1000) { fpsMean = framesSince * 1000 / (now - fpsSince); }
  }
  const pad2 = n => String(n).padStart(2, '0');
  const songClock = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  function wallClock(ms) {
    const d = new Date(ms);
    const zone = new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short', timeZone: where.zone }).formatToParts(d)
      .find(p => p.type === 'timeZoneName')?.value ?? '';
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false, timeZone: where.zone }).formatToParts(d).map(p => [p.type, p.value]));
    return `${parts.hour}:${parts.minute}:${parts.second}.${String(d.getMilliseconds()).padStart(3, '0')} ${zone}`;
  }

  // Lettering helpers: a run of coloured pieces in the code face, from x on a baseline; returns where it ends.
  function pieces(draw, list, x, y, alpha = 1, cap = CAP) {
    const adv = draw.monoAdvance(cap);
    for (const [text, color] of list) {
      if (text.trim()) draw.type({ text, x, y, cap, color, alpha, face: 'mono' });
      x += adv * text.length;
    }
    return x;
  }

  // (pane: what the code pane shows, { tab, lines, from (the first's line number), top (the line at its top, fractions
  // scrolling), hot (the line running, marked; -1 none) }; this file's `world` unless given: verse 1 gives its own)
  function drawEditor(t, made, program, up, draw, sky, win, pane = null) {
    const a = up;                                       // the editor's share: it comes up round the window
    // (the panes slide out from behind the window as it shrinks, pushed by its edges)
    const dx = Math.max(0, win[2] + 28 - PROG_AT.x), dy = Math.max(0, win[3] + 32 - CODE_AT.y);
    const PROG = { ...PROG_AT, x: PROG_AT.x + dx }, CODE = { ...CODE_AT, y: CODE_AT.y + dy }, PANELS = { ...PANELS_AT, y: PANELS_AT.y + dy };
    const adv = draw.monoAdvance(CAP);
    // the panes
    draw.rect(0, 0, 1920, 40, C.bar, a);
    for (const P of [PROG, CODE, PANELS]) draw.rect(P.x, P.y, P.x + P.w, P.y + P.h, C.pane, a);
    // tabs: each pane's name, the window's with the size it's drawn at
    const s = draw.stats();
    const tab = (text, x, y = 28, on = true) => draw.type({ text, x, y, cap: 10, color: on ? C.text : C.dim, alpha: a, face: 'mono' });
    tab(`preview   ${s.w} × ${s.h}   ${Math.round(fps)} fps`, win[0] + 4, win[1] - 20);
    tab('real_time.song', PROG.x + 4);
    draw.rect(PROG.x, 38, PROG.x + draw.monoAdvance(10) * 14 + 8, 40, BLUE_SHOWN, a);

    // the program: its last rows, the caret's in view
    const shown = Math.floor((PROG.h - 24) / LEAD);
    const caretRow = program.length - 1;
    const top = Math.max(0, caretRow - shown + 2);
    const gx = PROG.x + 12, tx = gx + adv * 5;
    // the block selected for deletion
    const block = t >= BLOCK_FROM && t < beat(1);
    const selFrom = block ? Math.round(mix(program.length - 1, V2_LAST + 1, smooth((t - BLOCK_FROM) / (BLOCK_TO - BLOCK_FROM)))) : Infinity;
    let caret = null;
    program.forEach((p, i) => {
      if (i < top || i >= top + shown) return;
      const y = PROG.y + 24 + (i - top + 1) * LEAD - 5;
      if (i === caretRow && !block) draw.rect(PROG.x, y - LEAD + 6, PROG.x + PROG.w, y + 6, C.line, a);
      if (i >= selFrom) draw.rect(tx - 2, y - LEAD + 6, tx + Math.max(1, p.len) * adv + 2, y + 6, C.select, a);
      draw.type({ text: String(i + 1).padStart(3, ' '), x: gx, y, cap: CAP, color: i === caretRow ? C.dim : C.gutter, alpha: a, face: 'mono' });
      const end = pieces(draw, p.pieces, tx, y, a);
      if (i === caretRow) caret = [end, y];
    });
    // the code that turns the program into the world: this file's `world`, as it runs
    const P = pane ?? { tab: 'ending.js', lines: SRC.lines, from: SRC.from, top: 0, hot: -1 };
    tab(P.tab, CODE.x + 4, CODE.y - 10);
    const first = Math.floor(P.top), frac = P.top - first;
    for (let i = 0; first + i < P.lines.length; i++) {
      const li = first + i, y = CODE.y + 24 + (i + 1 - frac) * LEAD - 5;
      if (y > CODE.y + CODE.h - 6) break;
      if (li < 0 || y < CODE.y + 18) continue;
      if (li === P.hot) draw.rect(CODE.x, y - LEAD + 6, CODE.x + CODE.w, y + 6, C.line, a);
      draw.type({ text: String(P.from + li).padStart(3, ' '), x: CODE.x + 12, y, cap: CAP, color: li === P.hot ? C.dim : C.gutter, alpha: a, face: 'mono' });
      // (cut at the pane's edge)
      pieces(draw, jsPieces(P.lines[li].slice(0, Math.floor((CODE.w - 24) / adv) - 5)), CODE.x + 12 + adv * 5, y, a);
    }
    // what it says now: the program reached, and the sky's clock
    const real = program.saysNow;
    const status = `made ${songClock(made)}   ${program.words} words   clock: ${real ? 'now' : 'the song'}`;
    draw.type({ text: status, x: CODE.x + CODE.w - draw.monoAdvance(10) * status.length - 4, y: CODE.y - 10, cap: 10, color: C.dim,
      alpha: a, face: 'mono' });

    // the panels: the frame time, the clock, the sky
    tab('machine', PANELS.x + 4, PANELS.y - 10);
    const gx0 = PANELS.x + 16, gx1 = PANELS.x + PANELS.w - 16, gy0 = PANELS.y + 18, gy1 = PANELS.y + 96, top_ = 20;
    const gy = ms => gy1 - Math.min(ms, top_) / top_ * (gy1 - gy0);
    draw.rect(gx0, gy1, gx1, gy1 + 1, C.edge, a);
    for (let k = 0; k < 30; k += 2) draw.rect(gx0 + (gx1 - gx0) * k / 30, gy(1000 / 60), gx0 + (gx1 - gx0) * (k + 1) / 30, gy(1000 / 60) + 1, C.dim, a * 0.7);
    for (let k = 0; k < HISTORY; k++) {
      const ms = gpuMs[(head + k) % HISTORY], x = gx0 + (gx1 - gx0) * k / HISTORY;
      draw.rect(x, gy(ms), x + (gx1 - gx0) / HISTORY - 0.6, gy1, ms > 1000 / 60 ? C.hook : BLUE_SHOWN, a * 0.85);
    }
    pieces(draw, [[`gpu ${(s.gpuMs || 0).toFixed(1).padStart(4)} ms`, C.text], ['   budget 16.7 ms', C.dim]], gx0, gy1 + 22, a, 10);
    const clockText = real ? wallClock(nowMs()) : songClock(made);
    pieces(draw, [['time ', C.dim], [clockText, real ? C.lit : C.hook]], gx0, gy1 + 64, a, 17);
    if (sky) {
      const deg = r => `${Math.round(r / RAD)}°`;
      const sun = `sun  ${deg(sky.sun.az).padStart(4)} ${(sky.sun.el < 0 ? '−' : ' ') + deg(Math.abs(sky.sun.el))}`;
      const moon = sky.moon ? `moon ${deg(sky.moon.az).padStart(4)} ${(sky.moon.el < 0 ? '−' : ' ') + deg(Math.abs(sky.moon.el))}  ${Math.round((sky.lit ?? 0) * 100)}% lit` : '';
      pieces(draw, [[sun, C.text]], gx0, gy1 + 96, a, 10);
      if (moon) pieces(draw, [[moon, C.text]], gx0, gy1 + 118, a, 10);
      if (real) pieces(draw, [[`${where.zone}`, C.dim]], gx0, gy1 + 140, a, 10);
    }
    return caret;
  }

  // The beam's lettering (Hershey), written stroke by stroke: the word's strokes, placed; and how much of it is shown.
  function beamWord(draw, L, text, x0, base, cap, reveal, k, toward = null, fold = 0) {
    const { strokes } = letters(text, cap);
    let total = 0;
    for (const s of strokes) for (let i = 1; i < s.length; i++) total += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
    let left = total * reveal;
    const P = ([x, y]) => { const p = [x0 + x, base + y]; return toward ? mixv(p, toward, fold) : p; };
    for (const s of strokes) for (let i = 1; i < s.length && left > 0; i++) {
      const a = P(s[i - 1]), b = P(s[i]), len = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]), f = Math.min(1, left / Math.max(len, 1e-6));
      draw.seg(a[0], a[1], a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, ...L.map(c => c * k), 1.7);
      left -= len;
    }
  }

  // --- the held "time": the real time, written in light ------------------------------------------------------------
  // The user's note at 2:48.82, the held "time": "This scene goes quite a long time without changing much". So, once the
  // sky has swung, the Model leaves the caret, flies into the plaza and writes the time, now, in the air above the
  // spheres in its own beam's letters: hours, minutes, seconds, each digit written again as the real second turns over,
  // to a clock of its own and not the song's beat; faintly doubled in the wet floor. It flies back to the program as
  // the held note lets go, and the clock fades without its writer.
  const CLOCK = { out: NOW_AT + SWING - 0.15, at: NOW_AT + SWING + 0.35, write: 1.3, back: OUTRO - 0.65, home: OUTRO - 0.15,
    centre: [960, 290], fill: 0.52, dist: 20, digit: 0.32 };
  const UNIT = [36000, 3600, 0, 600, 60, 0, 10, 1];        // how often each place of HH:MM:SS changes (seconds; 0: a colon)
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const CLOCK_AT = (() => {
    const c = view(E.point.start), k = Math.tan(c.fov / 2), cy = Math.cos(c.pitch);
    const fwd = [Math.sin(c.yaw) * cy, Math.sin(c.pitch), -Math.cos(c.yaw) * cy], right = [Math.cos(c.yaw), 0, Math.sin(c.yaw)];
    const up = cross(right, fwd);
    const sx = (CLOCK.centre[0] / 960 - 1) * k, sy = (1 - CLOCK.centre[1] / 540) * k * 9 / 16;
    const d = fwd.map((f, i) => f + right[i] * sx + up[i] * sy), n = Math.hypot(...d);
    const mid = c.cam.map((v, i) => v + d[i] / n * CLOCK.dist);
    const places = [...'00:00:00'].map(ch => letters(ch, 1).width);
    const width = places.reduce((a, b) => a + b, 0), size = CLOCK.fill * 2 * k * CLOCK.dist / width;
    const xs = places.map((_, i) => places.slice(0, i).reduce((a, b) => a + b, 0));
    // a point of the clock's lettering (cap 1, its own x from its left, y down from the baseline) in the world
    const P = ([x, y]) => [mid[0] + right[0] * (x - width / 2) * size, mid[1] - (y + 0.5) * size, mid[2] + right[2] * (x - width / 2) * size];
    return { P, xs, width };
  })();
  // the seconds of the day, now, in the zone's own time
  function dayClock(ms) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false, timeZone: where.zone }).formatToParts(new Date(ms)).map(p => [p.type, p.value]));
    const h = +parts.hour % 24, m = +parts.minute, sec = +parts.second;
    return { text: `${pad2(h)}:${pad2(m)}:${pad2(sec)}`, sod: h * 3600 + m * 60 + sec + (ms % 1000) / 1000 };
  }
  // The clock at t: drawn, and where the Model's pen is (null when it's not out writing).
  function drawClock(t, draw, day) {
    if (t < CLOCK.out || t >= CLOCK.home) return null;
    const { text, sod } = dayClock(nowMs());
    const shown = 1 - smooth((t - CLOCK.back) / 0.45);
    const gain = (1.6 + 3.5 * day) * shown;
    let pen = null, penI = -1;
    // when each place last changed (seconds of the day); the places that changed together are written again in turn,
    // left to right, one pen
    const changed = UNIT.map(u => (u ? Math.floor(sod / u) * u : -1));
    [...text].forEach((ch, i) => {
      const step = CLOCK.write / 8, first = clamp01((t - CLOCK.at - i * step) / step);
      const turn = changed.slice(0, i).filter((c, j) => UNIT[j] && c === changed[i]).length;
      const again = UNIT[i] ? clamp01((sod - changed[i] - turn * CLOCK.digit) / CLOCK.digit) : 1;
      const reveal = Math.min(first, again);
      if (reveal <= 0) return;
      const { strokes } = letters(ch, 1);
      let total = 0;
      for (const st of strokes) for (let j = 1; j < st.length; j++) total += Math.hypot(st[j][0] - st[j - 1][0], st[j][1] - st[j - 1][1]);
      let left = total * reveal;
      const x0 = CLOCK_AT.xs[i];
      for (const st of strokes) for (let j = 1; j < st.length && left > 0; j++) {
        const [ax, ay] = st[j - 1], [bx, by] = st[j], len = Math.hypot(bx - ax, by - ay), f = Math.min(1, left / Math.max(len, 1e-6));
        const a = CLOCK_AT.P([x0 + ax, ay]), b = CLOCK_AT.P([x0 + ax + (bx - ax) * f, ay + (by - ay) * f]);
        draw.seg3(a, b, PALE_BLUE.map(c => c * gain), -2.6, false);
        // (doubled in the wet floor, faint and soft)
        draw.seg3([a[0], -a[1], a[2]], [b[0], -b[1], b[2]], PALE_BLUE.map(c => c * gain * 0.16), -5, false);
        left -= len;
        if (reveal < 1 && i > penI) { pen = b; }
      }
      if (reveal < 1 && i > penI) penI = i;
    });
    // between digits it rests just after the seconds, rising and falling with the beat
    const rest = CLOCK_AT.P([CLOCK_AT.width + 0.45, -0.5 + 0.12 * Math.sin(sync.beatAt(t) * Math.PI)]);
    return { pen: pen ?? rest, writing: !!pen };
  }

  // the machine, for the closing card
  function machineLines() {
    const m = opts.machine || {};
    const MAKERS = { nvidia: 'NVIDIA', amd: 'AMD', intel: 'Intel', apple: 'Apple', qualcomm: 'Qualcomm', arm: 'Arm' };
    const word = w => (w.length <= 4 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1));
    const gpu = opts.machineName || [m.vendor && (MAKERS[m.vendor.toLowerCase()] ?? word(m.vendor)),
      m.architecture && m.architecture.split('-').map(word).join(' '), 'GPU'].filter(Boolean).join(' ');
    const has = [m.threads && `${m.threads} CPU threads`, m.memory && `${m.memory} GB of memory`].filter(Boolean).join(' and ');
    const where_ = [m.browser, m.system].filter(Boolean).join(' on ');
    return [`on ${opts.machineName ? gpu : `an ${gpu}`}${has && !opts.machineName ? ` with ${has}` : ''}${where_ ? ',' : '.'}`,
      ...(where_ ? [`in ${where_}.`] : [])];
  }

  const DOT = [960, 470];                             // the tube's middle, where the scope began
  // The credits (loading.js's createCredits, over the film): once "POINT." has folded into the dot, the dot flies to the
  // terminal's cursor and the terminal is back, the reply still being made; it lands on the last bar's downbeat
  const CREDITS = { fly: POINT.end + 0.42, from: POINT.end + 0.72, card: barAt(POINT.start, 2), stop: STOP };
  // the card: when it was played, the size and the frame rate measured, and the machine as far as the browser will say
  // (or as the URL names it: machine=)
  function cardLines(w, h) {
    const d = new Date(nowMs());
    const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: where.zone }).format(d);
    const hm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: where.zone }).format(d);
    return [`Played live on ${day} at ${hm},`, `${w} × ${h} at ${Math.round(opts.playedFps?.() ?? fpsMean)} frames a second,`, ...machineLines(),
      'Nothing pre-rendered.'];
  }
  const REVEAL_FROM = E.make2.start, REVEAL_TO = E.real2.start + 0.2;     // the pull back into the editor
  const FULL_FROM = beat(8) - 0.05, FULL_TO = POINT.start + 0.2;          // and out again, square on to the tube

  return {
    start, OUTRO, POINT, STOP, madeAt, CREDITS, cardLines,
    // the Model, where it is in the world (for tools/model_check.py), while it's in the picture
    model: t => (t < E.make2.start ? modelAt(t) : null),
    // film(t, dt): the film's own frame at a moment (the opening's); scope(t, open, at, line): the intro's scope
    // raster(t): the raster as it stood then, which the city is planned from
    // (for checks: the murmuration as worked out)
    murmuration,
    // Verse 1 in the editor (the opening's): the editor round the window `win`, `up` its share, the program
    // as it stands at t (typed as it's sung), its code pane the opening's own (pane, as drawEditor takes it). Returns
    // where the caret is.
    editor(t, draw, win, up, pane) {
      record(draw);
      const program = programAt(t, t);
      program.words = rows.reduce((n, r) => n + (r.words?.filter(x => t >= x.start).length ?? 0), 0);
      program.saysNow = false;
      return drawEditor(t, t, program, up, draw, null, win, pane);
    },
    // (its layout and colours, for the opening's cursor)
    WIN, CAP, C, BLUE_SHOWN, typing: t => rows.some(r => r.words?.some(x => t >= x.start && t < x.start + typeDur(x))),
    frame(t, dt, draw, L, film, scope, raster) {
      record(draw);
      // after the hard stop: black, then the card
      if (t >= STOP) return this.card(t, draw, L);
      const made = madeAt(t);
      // (the program keeps its first word whole to the end: the picture goes to the dot it began from, as "Points" is
      // left)
      const program = programAt(Math.max(made, Math.min(t, POINTS.start + typeDur(POINTS) + 0.01)), t);
      program.words = rows.reduce((n, r) => n + (r.words?.filter(x => made >= x.start).length ?? 0), 0);
      program.saysNow = says(made, t, 'time(now)');
      const song = { sky: m => (m >= DAWN ? songMorning(m) : null) };
      const w = world({ reached: () => made, says: what => says(made, t, what) }, song);
      // on the edit, the sky swings from the song's morning to the real one: the sun along the shorter way round, up or
      // down to its height, the moon coming out as it does
      if (w.sky && t < NOW_AT + SWING && says(made, t, 'time(now)')) {
        const k = smooth((t - NOW_AT) / SWING), from = songMorning(NOW_AT), to = w.sky;
        let daz = to.sun.az - from.sun.az;
        daz -= 2 * Math.PI * Math.round(daz / (2 * Math.PI));
        w.sky = { ...to, sun: { az: from.sun.az + daz * k, el: mix(from.sun.el, to.sun.el, k) },
          moon: to.moon && k > 0.5 ? to.moon : null };
      }
      // how far the editor is up: pulled back into it on "make it, real", and out of it again for "Point."
      const up = smooth((t - REVEAL_FROM) / (REVEAL_TO - REVEAL_FROM)) * (1 - smooth((t - FULL_FROM) / (FULL_TO - FULL_FROM)));
      const win = [0, 0, 1920, 1080].map((v, i) => mix(v, WIN[i], up));
      // the held "time": the Model out of the editor, writing the real time in the plaza's air
      const dayNow = w.sky ? smooth((w.sky.sun.el + 0.05) / 0.25) : 0;
      const clock = program.saysNow ? drawClock(t, draw, dayNow) : null;
      const out = clock ? smooth((t - CLOCK.out) / (CLOCK.at - CLOCK.out)) * (1 - smooth((t - CLOCK.back) / (CLOCK.home - CLOCK.back))) : 0;
      if (clock && out > 0.5 && !opts.hideModel) {
        const e = (1 + 2.2 * dayNow) * (clock.writing ? 1.3 : 1);
        draw.seg3(clock.pen, clock.pen, PALE_BLUE.map(c => c * 5 * e), -3.6, false);
        draw.seg3(clock.pen, clock.pen, PALE_BLUE.map(c => c * 0.7 * e), -12, false);
      }
      // the picture: the world as made, or (before hook 1 made it real) the film's own frame as it was then
      let look;
      if (t < FULL_FROM || made > LAST + 0.01) {
        if (!opts.noStarlings) drawStarlings(made, draw);
        const r = worldAt(made, w.sky, t, draw, out > 0.5 ? clock.pen : null);
        if (r) {
          raster(made);
          draw.real(r);
          look = { ...L, rasterGain: 0, realGain: 1, film: 1, bloom: 0.04, grain: 0.006, persistence: 0.004, ...(r.flare ? { flare: r.flare } : {}) };
          if (t >= BURST && t < BURST + SPREAD) {
            const u = (t - BURST) / SPREAD, v = view(t), at = project(v, DOT3.map((x, i) => x - v.cam[i])) || [960, 540];
            // (the picture bent across its front, strongly: bent as hook 1's boom is, it was lost in all else going on; and
            // its band dark, the light taken out behind the front)
            Object.assign(look, { shock: [...at, 1700 * u ** 0.8, 2.4 * (1 - u) ** 1.5], shockFlat: 0.22, shock2: [0, 0, 0, 0.9 * (1 - u) ** 1.2] });
          }
        } else look = film(made, dt);
      }
      // the Model in the picture, before it leaves for the editor: its figure, walking, then the point it draws in to
      // (by day the picture is exposed for the sun, so it's brightened and enlarged to stay the brightest thing, as in hook 2)
      if (t < E.make2.start + 0.05 && !opts.hideModel) {
        const day = w.sky ? smooth((w.sky.sun.el + 0.05) / 0.25) : 0, e = 1 + 2.2 * day, g = 1 + 0.6 * day;
        drawFigure(t, view(t), draw, 1 + 1.6 * day);
        const p = modelAt(t), point = smooth((t - DRAW_IN) / (DRAWN_IN * 0.8));
        if (t < DRAW_IN + DRAWN_IN) {
          // (the point held small at its raised fingertip as it walks)
          const tip = figAt(t).tipR, k = 1 - point;
          draw.seg3(tip, tip, PALE_BLUE.map(c => c * 3 * e * k), -2.6);
          draw.seg3(tip, tip, PALE_BLUE.map(c => c * 0.5 * e * k), -8);
        }
        // the burst: the streak, and the ring over the flagstones
        const age = t - BURST;
        if (age >= 0 && age < 1.2) {
          const v = view(t), at = project(v, DOT3.map((x, i) => x - v.cam[i]));
          const k = Math.exp(-age / 0.08);
          if (at && k > 0.01) {
            draw.seg(at[0] - 900, at[1], at[0] + 900, at[1], ...PALE_BLUE.map(c => c * 0.9 * e * k), 2.2);
            draw.seg(at[0] - 300, at[1], at[0] + 300, at[1], ...PALE_BLUE.map(c => c * 2.5 * e * k), 1.2);
          }
          const r = ringR(age), ring = PALE_BLUE.map(c => c * 2.2 * e * Math.exp(-age / 0.35));
          for (let i = 0; i < 96; i++) {
            const a0 = i / 96 * 2 * Math.PI, a1 = (i + 1) / 96 * 2 * Math.PI;
            draw.seg3([DOT3[0] + r * Math.cos(a0), 0.012, DOT3[2] + r * Math.sin(a0)], [DOT3[0] + r * Math.cos(a1), 0.012, DOT3[2] + r * Math.sin(a1)],
              ring, -2.0, true, 0, 0, true);
          }
        }
        if (point > 0) {
          draw.seg3(p, p, PALE_BLUE.map(c => c * 5 * e * point), -4.0 * g);
          draw.seg3(p, p, PALE_BLUE.map(c => c * 0.8 * e * point), -12 * g);
          draw.seg3(p, p, PALE_BLUE.map(c => c * 0.18 * e * point), -32 * g);
          draw.seg3(p, p, PALE_BLUE.map(c => c * 0.5 * e * point), 0.09 * g);
          // its trail: the eight it's drawing, the last half of it (none further back than its zip into it, nor once it's
          // broken off)
          const N = 150, DT = 0.012;
          let prev = p;
          for (let k = 1; k <= N; k++) {
            const tk = t - k * DT;
            if (tk < DRAW_IN + DRAWN_IN * 0.5) break;
            const q = modelAt(tk), fade = (1 - k / (N + 1)) ** 2;
            draw.seg3(prev, q, PALE_BLUE.map(c => c * 1.8 * e * fade * point), -2.4 * g, true, 0, 0, true);
            prev = q;
          }
        }
      }
      // "Point.": the picture square on to the tube again, the dot in its middle; the word written up to it, its full
      // stop the dot, then its letters fold into it
      if (t >= FULL_FROM && made <= LAST + 0.01) {
        look = { ...L, rasterGain: 0, realGain: 0, film: 0 };
        // the dot; once the word has folded into it, it flies to the cursor of the terminal the credits are typed in
        // (main.js's, loading.js's createCredits; the scope it opened into on the last bar went with the scope intro)
        // (opts.creditsAt: a cursor of one's own, for checks without the credits' terminal)
        const to = opts.creditsCursor?.() ?? opts.creditsAt, flyAt = u => (to ? smooth((u - CREDITS.fly) / (CREDITS.from - CREDITS.fly)) : 0);
        // (as it flies, swept from where it was a frame ago, so its afterglow is a streak: a bead a frame looked like
        // several dots on a line, the user)
        const was = to && t > CREDITS.fly && t < CREDITS.from + 0.1 ? mixv(DOT, to, flyAt(t - Math.min(dt, 1 / 30))) : null;
        scope(t, 0, mixv(DOT, to ?? DOT, flyAt(t)), (x0, y0, x1, y1, i, s = L.sigma) => draw.seg(x0, y0, x1, y1, ...PALE_BLUE.map(c => c * i), s), was);
        if (t >= POINT.start) {
          const { width } = letters('POINT', 64), stop = letters('.', 64);
          const x0 = DOT[0] - width - stop.width * 0.5, reveal = clamp01((t - POINT.start) / 0.42);
          const fold = smooth((t - POINT.end + 0.05) / 0.45);
          if (fold < 1) beamWord(draw, PALE_BLUE, 'POINT', x0, DOT[1] + 22, 64, reveal, 1.1 * (1 - 0.6 * fold), DOT, fold);
        }
      }
      // the editor round it
      if (up > 0.001) {
        const caret = drawEditor(t, made, program, up, draw, w.sky, win);
        // the Model: out of the picture to the program's end, its cursor from then on (and back to the tube's middle as
        // the editor goes)
        if (caret && !opts.hideModel) {
          const inWin = ([x, y]) => [win[0] + x / 1920 * (win[2] - win[0]), win[1] + y / 1080 * (win[3] - win[1])];
          const p = modelAt(Math.min(t, E.make2.start)), seen = project(view(t), p.map((v, i) => v - view(t).cam[i])) || [960, 540];
          const fly = smooth((t - E.real2.start + 0.05) / 0.5);
          let at = mixv(inWin(seen), [caret[0] + 3, caret[1] - 5], fly);
          // (out to write the clock in the picture, and back; on a curve, up and over)
          if (out > 0) {
            const pen = project(view(t), clock.pen.map((v, i) => v - view(t).cam[i])) || [960, 300];
            const to = inWin(pen), arc = Math.sin(Math.PI * out) * 120 * (out < 1 ? 1 : 0);
            at = mixv(at, to, out).map((v, i) => v - (i === 1 ? arc : 0));
          }
          const home = smooth((t - FULL_FROM) / (FULL_TO - FULL_FROM));
          at = mixv(at, DOT, home);
          const typing = rows.some(r => r.words?.some(x => t >= x.start && t < x.start + typeDur(x))) || clock?.writing;
          const k = (0.85 + 0.3 * (typing ? 1 : 0)) * (t >= E.make2.start ? 1 : 0);
          if (fly >= 1 && home <= 0) draw.rect(caret[0] + 1, caret[1] - CAP - 4, caret[0] + 3, caret[1] + 4, BLUE_SHOWN, up * (1 - 0.6 * out));
          if (k > 0) {
            draw.glow(at[0], at[1], 70, BLUE_SHOWN, 0.45 * k);
            draw.glow(at[0], at[1], 24, BLUE_SHOWN, 0.9 * k);
            draw.glow(at[0], at[1], 8, [0.92, 0.97, 1.0], k);
          }
        }
        // (the city traced at the window's own size: only that much of it is seen)
        return { ...look, window: win, editorBg: C.bg.map(c => c * up), realScale: (win[2] - win[0]) / 1920 };
      }
      return look;
    },
    // After the hard stop: black, then the card, as long as the player is left running (cardLines; in the player it's
    // the credits' terminal's last reply, over this: loading.js's createCredits).
    card(t, draw, L) {
      const k = smooth((t - STOP - 0.8) / 0.6);
      if (k > 0) {
        const s = draw.stats();
        cardLines(s.w, s.h).forEach((text, i) => draw.type({ text, x: 960, y: 500 + i * 48, cap: 22, color: [0.85, 0.87, 0.9], alpha: k, align: 'center' }));
      }
      return { ...L, rasterGain: 0, realGain: 0, beamGain: 0 };
    },
  };
}
