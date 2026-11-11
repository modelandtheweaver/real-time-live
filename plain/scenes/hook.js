// Hook 1: "Make it real ... time!" The green city of verse 1 is made real, as a photograph, and then time starts.
//
// - "real" (first): the real city, but on the old tube: the ray-traced frame digitised onto the raster, green, dithered,
//   in the editor's window (opening.js).
// - "real" (second, on the crash): the snapshot. An instant print peels off the window and develops into the real city
//   (the polaroid, below); the Model traces its edge and writes the third "make it real" on its card.
// - "time!": the Model plunges into its own point in the photograph's sky, and the picture flown into is the world, live.
// - The second line, live: the Model dives out of that point with a sonic boom; each "real" a cut to another view of
//   the same city, the Model in each; the held "ti-i-i-i-ime" a time-lapse, the sun stepping down the sky a syllable at
//   a time, the windows lighting up, into the night, and the Model launching up out of the skyline for verse 2's fall.
//
// The city stands where verse 1's picture was brightest, so its downtown is the triangle "mask it" cut: tallest along
// the street at x = 160.

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

// a direction from its azimuth (0 towards -z, up the picture; turning towards +x) and elevation, radians
export const toward = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];

// Where a direction falls in a camera's frame, in frame units (1920 x 1080), or null behind it: the inverse of
// real.wgsl's cameraRay.
export function project(cam, d) {
  const { yaw, pitch = 0, fov, shift = 0 } = cam;
  const fwd = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  const right = [Math.cos(yaw), 0, Math.sin(yaw)];
  const up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const f = dot(d, fwd);
  if (f <= 0) return null;
  const k = Math.tan(fov / 2), sx = dot(d, right) / f / k, sy = (dot(d, up) / f - shift) / (k * 9 / 16);
  return [(sx + 1) / 2 * 1920, (1 - sy) / 2 * 1080];
}

export function createHook({ sync, world, voxelView, tubeRows, script = null, letters = null, opts = {} }) {
  const w = (line, i) => sync.word('Hook', line, i, 0);
  const H = {
    make1: w(0, 0), real1: w(0, 2), make2: w(0, 3), real2: w(0, 5), make3: w(0, 6), real3: w(0, 8), time1: w(0, 10),
    make4: w(1, 0), real4: w(1, 2), make5: w(1, 3), real5: w(1, 5), make6: w(1, 6), real6: w(1, 8), time2: w(1, 10),
  };
  const end = sync.section('Verse 2').lines[0].words[0].start;
  // the held "time": its syllables, from the vocal part's notes (the sung line, above the chant's low carrier)
  const eyes = sync.d.vocals.filter(n => n[0] >= H.time2.start - 0.05 && n[0] < H.time2.end && n[2] >= 48).map(n => n[0]);

  const base = {
    ...world, sunPower: 20, exposure: 0.55, haze: 0.00045, lights: 0, clock: 0, rise: 1, street: 1.3, wet: 0,
    sunSize: 0.014, reflections: true,
  };
  const SUN = { az: 3.9, el: 0.15 };
  // the Model, now a point of light in the real sky: where the beam's strip drew in to
  const MODEL = toward(-0.3, 0.075);

  // the voxel shot's camera as a real one: a flat lens, shifted so the horizon sits on the same row
  const asLens = v => ({ cam: [v.cam[0], v.cam[2], v.cam[1]], yaw: v.cam[3], pitch: 0, fov: v.fov,
    shift: (2 * v.horizon / 180 - 1) * Math.tan(v.fov / 2) / (16 / 9) });

  // the second line's shots: each a camera that moves from `a` to `b` while it's held
  const SHOTS = [
    // the street: down at the pavement, looking up at the towers as we go
    { from: H.real4.start, until: H.real5.start,
      a: { cam: [161.2, 1.6, 116], yaw: 0.04, pitch: 0.4, fov: 1.15 },
      b: { cam: [161.2, 1.8, 102], yaw: -0.02, pitch: 0.5, fov: 1.15 } },
    // straight down from above, turning
    { from: H.real5.start, until: H.real6.start,
      a: { cam: [160, 230, 64], yaw: 0.3, pitch: -1.5707, fov: 0.95 },
      b: { cam: [160, 205, 64], yaw: 0.75, pitch: -1.5707, fov: 0.95 },
      // (spelling REAL: turning to sit square to the word as it's finished)
      spelt: [-0.4, 0] },
    // the skyline against the sun as it sets: the time-lapse
    { from: H.real6.start, until: end, exposure: 0.75,
      a: { cam: [318, 30, -96], yaw: 4.12, pitch: 0.035, fov: 1.0 },
      b: { cam: [306, 27, -84], yaw: 4.1, pitch: 0.03, fov: 1.0 } },
  ];
  // a shot's camera at t
  function shotView(s, t) {
    const start = s.from, f = clamp01((t - start) / (s.until - start));
    const u = t < start ? 0 : 0.65 * f + 0.35 * smooth(f);
    const [ya, yb] = s.spelt && !opts.captions ? s.spelt : [s.a.yaw, s.b.yaw];
    return { cam: mixv(s.a.cam, s.b.cam, u), yaw: mix(ya, yb, u), pitch: mix(s.a.pitch, s.b.pitch, u),
      fov: mix(s.a.fov, s.b.fov, u), shift: 0, exposure: base.exposure * (s.exposure ?? 1) };
  }

  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const aim = (cam, at) => { const d = sub(at, cam), hz = Math.hypot(d[0], d[2]); return [Math.atan2(d[0], -d[2]), Math.atan2(d[1], hz)]; };

  function view(t) {
    // (the polaroid: the city from above as the snapshot took it, until "time!"; then flown on into)
    if (polaroid(t)) return t < LIVE ? PHOTO : flight(t).view;
    if (t < H.real3.start) return asLens(voxelView(Math.min(t, H.real2.start)));
    return shotView(SHOTS.findLast(s => t >= s.from) || SHOTS[0], t);
  }

  // --- the polaroid -----------------------------------------------------------------------------------------------
  // The green, pixelly city snapped as a photograph, made real, then made real time by flying into it. With verse 1 in
  // the editor, the window stays as it is on "Make it", the green city in it; on the crash's "real" the Model's flash,
  // and the window's picture is a snapshot: an instant print peels off it and floats out over the editor, fluttering
  // there, the editor behind it, and develops, first into the green picture it took, then into the real city, the green
  // going as its pixels halve on each eighth note. The Model traces the picture's edge as it comes (its control over
  // it), then writes the third "make it real" on the card below it by hand as it's sung; on "time!" it plunges into its
  // own point in the photograph's sky, and the camera follows it in until
  // the picture is the frame, and it's the world, its clock running (held from the snapshot): the Model dives out of that
  // point with a sonic boom, down into the canyon, and the camera flies on after it. The print's two pictures are kept in
  // the album (main.js draws them as the tube and the photograph had them, opts.snapshot, before they're wanted: cell 16
  // the tube's, 17 the photograph's).
  const SNAP = H.real2.start, PHOTO = asLens(voxelView(SNAP)), T1 = H.time1.start, LIVE = T1 + 0.45;
  const polaroid = t => !opts.snapshot && t >= SNAP && t < H.real4.start;
  const prints = t => polaroid(t) && t < LIVE;
  const flashOf = t => (t >= SNAP ? Math.exp(-(t - SNAP) / 0.08) : 0);
  const eighthAt = k => sync.timeOfBeat(Math.round(sync.beatAt(SNAP)) + k / 2);
  // how far the print has developed: the first picture up through the murk (0..1), the real one's share (0..1), and its
  // pixels (album pixels: 64 from the second eighth note, halving on each after, to 1 on the eighth, the bar line)
  function developed(t) {
    const steps = [2, 3, 4, 5, 6, 7, 8].filter(k => t >= eighthAt(k)).length;
    return [smooth((t - SNAP - 0.1) / 0.45), smooth((t - eighthAt(2)) / (eighthAt(4) - eighthAt(2))), steps ? 2 ** (7 - steps) : 64];
  }
  const SIDE = 0.045, TOP = 0.05, BOTTOM = 0.16;
  // the card for a picture iw wide: its width, the picture's height, its height
  const shape = iw => { const Wp = iw / (1 - 2 * SIDE), ih = iw * 9 / 16; return { Wp, ih, Hp: (TOP + BOTTOM) * Wp + ih }; };
  // a print's four corners in depth (draw.picture's), from its picture's middle, width and depth and its turns (roll,
  // then about the upright and the level), its white card round it
  function card({ cx, cy, z = 0, iw, rx = 0, ry = 0, rz = 0 }) {
    const { Wp, ih } = shape(iw), y0 = -ih / 2 - TOP * Wp, y1 = ih / 2 + BOTTOM * Wp;
    return [[-Wp / 2, y0], [Wp / 2, y0], [-Wp / 2, y1], [Wp / 2, y1]].map(([x, y]) => {
      const a = x * Math.cos(rz) - y * Math.sin(rz), b = x * Math.sin(rz) + y * Math.cos(rz);
      return [cx + a * Math.cos(ry), cy + b * Math.cos(rx), z + a * Math.sin(ry) + b * Math.sin(rx)];
    });
  }
  // a point on the card (u across it, v down it, 0..1; its corners from card()) on the screen, and its scale there, as
  // draw.picture sees it (album.wgsl's seen: from 1600 in front of the screen, round its middle)
  function onCard([a, b, c, d], u, v) {
    const p = [0, 1, 2].map(i => mix(mix(a[i], b[i], u), mix(c[i], d[i], u), v)), w = (1600 + p[2]) / 1600;
    return [960 + (p[0] - 960) / w, 540 + (p[1] - 540) / w, 1 / w];
  }
  // a point of the picture (frame units, as the photograph has it) as a place on its card (u, v)
  const PIC = (() => { const { Wp, ih, Hp } = shape(1); return { u0: SIDE, u1: 1 - SIDE, v0: TOP * Wp / Hp, v1: (TOP * Wp + ih) / Hp }; })();
  const ofPicture = ([x, y]) => [mix(PIC.u0, PIC.u1, x / 1920), mix(PIC.v0, PIC.v1, y / 1080)];
  const inCubic = x => clamp01(x) ** 3;
  // Where the print is: over the window, its picture the window's, peeling off it towards us and out over the editor to
  // flutter there; on "time!" flown into, gathering pace, until its picture is the frame
  function printPose(t, win, low = 0) {
    const a = t - SNAP, k = smooth(a / 0.6);
    const from = { cx: (win[0] + win[2]) / 2, cy: (win[1] + win[3]) / 2 + low * (win[3] - win[1]) / 1080, z: 0, iw: win[2] - win[0], rz: 0, rx: 0, ry: 0 };
    const rest = { cx: 960 + 24 * Math.sin(a * 1.3), cy: 430 + 10 * Math.sin(a * 2.3), z: 0, iw: 960,
      rz: -0.05 + 0.04 * Math.sin(a * 1.7 + 0.4), rx: 0.14 * Math.sin(a * 2.1), ry: 0.2 * Math.sin(a * 1.45 + 1.0) };
    const fill = { cx: 960, cy: 540, z: 0, iw: 1920, rz: 0, rx: 0, ry: 0 };
    const u = clamp01((t - T1) / (LIVE - T1)), f = mix(inCubic(u), smooth(u), 0.5);
    return Object.fromEntries(Object.keys(fill).map(key => {
      const off = mix(from[key], rest[key], k) + (key === 'z' ? -300 * Math.sin(Math.PI * k) : 0);
      return [key, mix(off, fill[key], f)];
    }));
  }
  // The caption: the third "make it real", in Hershey's script (the bridge's hand), on the card below the picture, each
  // word written as it's sung; its strokes as places on the card (u, v)
  const CAPTION = (() => {
    if (!script) return [];
    const { Wp, Hp } = shape(1), cap = 0.075, k = cap / script.cap, words = [H.make3, sync.word('Hook', 0, 7, 0), H.real3];
    const laid = words.map(w => {
      const strokes = [];
      let x = 0;
      for (const ch of w.text.toLowerCase().replace(/[^a-z]/g, '')) {
        const g = script.glyphs[ch] || script.glyphs['?'];
        for (const st of g.s) { const pts = []; for (let i = 0; i < st.length; i += 2) pts.push([x + st[i] * k, st[i + 1] * k]); strokes.push(pts); }
        x += g.w * k;
      }
      return { w, strokes, width: x };
    });
    const space = 0.03, total = laid.reduce((a, l) => a + l.width, 0) + space * (laid.length - 1);
    const base = (TOP * Wp + Wp * 9 / 16 * (1 - 2 * SIDE) + BOTTOM * Wp * 0.62) / Hp;
    let x = 0.5 - total / 2;
    return laid.map(l => {
      const at = x; x += l.width + space;
      // (a word written in its own time: from its start, over its sung length, a sixth to a third of a second)
      const dur = Math.min(0.32, Math.max(0.16, l.w.end - l.w.start + 0.08));
      return { from: l.w.start, dur, strokes: l.strokes.map(st => st.map(([px, py]) => [at + px, base + py / Hp * Wp * 1])) };
    });
  })();
  // a word's strokes written to `reveal` (0..1) of their length: the pieces written, and where the pen is
  function written(strokes, reveal) {
    let total = 0;
    for (const s of strokes) for (let k = 1; k < s.length; k++) total += Math.hypot(s[k][0] - s[k - 1][0], s[k][1] - s[k - 1][1]);
    let left = total * clamp01(reveal), pen = null;
    const out = [];
    for (const s of strokes) {
      if (left <= 0) break;
      const piece = [s[0]];
      for (let k = 1; k < s.length && left > 0; k++) {
        const len = Math.hypot(s[k][0] - s[k - 1][0], s[k][1] - s[k - 1][1]), f = Math.min(1, left / Math.max(len, 1e-9));
        pen = [mix(s[k - 1][0], s[k][0], f), mix(s[k - 1][1], s[k][1], f)];
        piece.push(pen);
        left -= len;
      }
      out.push(piece);
    }
    return { pieces: out, pen };
  }
  // the point of the photograph's sky the Model will dive from, on the card, where a picture bent by `bend` shows it (the
  // viewfinder's bend undone: album.wgsl's instant, final.wgsl's viewed)
  const MODEL_SEEN = project(PHOTO, MODEL) || [960, 300];
  function bentPoint(bend) {
    const P = [(MODEL_SEEN[0] - 960) / 960, (MODEL_SEEN[1] - 540) / 960];
    let d = P;
    for (let i = 0; i < 6; i++) { const k = 1 + bend * (d[0] * d[0] + d[1] * d[1]); d = [P[0] / k, P[1] / k]; }
    return ofPicture([960 + d[0] * 960, 540 + d[1] * 960]);
  }
  // the picture's edge, a lap of it from its top left corner, s 0..1 (as places on the card)
  function edge(s) {
    const { Wp, ih, Hp } = shape(1), w = 1 - 2 * SIDE, h = ih / Hp * 1, P = 2 * (w * Wp + ih);
    let d = (((s % 1) + 1) % 1) * P;
    const along = [w * Wp, ih, w * Wp, ih];
    const at = [[PIC.u0, PIC.v0], [PIC.u1, PIC.v0], [PIC.u1, PIC.v1], [PIC.u0, PIC.v1]];
    for (let i = 0; i < 4; i++) {
      if (d <= along[i] || i === 3) {
        const f = Math.min(1, d / along[i]), a = at[i], b = at[(i + 1) % 4];
        return [mix(a[0], b[0], f), mix(a[1], b[1], f)];
      }
      d -= along[i];
    }
    return at[0];
  }
  // (the Model, typing the program, leaves it just after the snapshot to go round the picture's edge: a lap from the
  // second eighth note to a quarter of a second before the third "make", taking its time)
  const LEAVES = SNAP + 0.15, LAP = [eighthAt(2), H.make3.start - 0.25];
  const WROTE = CAPTION.length ? CAPTION[CAPTION.length - 1].from + CAPTION[CAPTION.length - 1].dur : H.real3.end;
  // where the Model is on the card at t (u, v), from the picture's corner (it comes from the program, drawPrints): round
  // the picture's edge as it develops; to the card below; the pen; up to the point in the photograph's sky where it will
  // be (as bent as the picture is, `bend`), which it plunges into on "time!"
  function dotOn(t, bend = 0) {
    const go = (a, b, t0, t1) => mixv(a, b, smooth((t - t0) / (t1 - t0)));
    if (t < LAP[0]) return edge(0);
    if (t < LAP[1]) return edge(smooth((t - LAP[0]) / (LAP[1] - LAP[0])));
    const PHOTO_POINT = bentPoint(bend);
    const first = CAPTION[0]?.strokes[0][0] ?? edge(0);
    if (t < CAPTION[0]?.from ?? H.make3.start) return go(edge(0), first, LAP[1], CAPTION[0]?.from ?? H.make3.start);
    if (t < WROTE) {
      const c = CAPTION.findLast(c => t >= c.from) || CAPTION[0], w = written(c.strokes, (t - c.from) / c.dur);
      return w.pen ?? c.strokes[0][0];
    }
    const last = (() => { const c = CAPTION[CAPTION.length - 1]; const s = c.strokes[c.strokes.length - 1]; return s[s.length - 1]; })();
    return t < T1 ? go(last, PHOTO_POINT, WROTE, T1) : PHOTO_POINT;
  }
  const GREEN_SHOWN = [0.35, 1.0, 0.45], INK = [0.05, 0.06, 0.13];
  // The print, over what's laid before it (the editor), and on it the Model, its trail round the picture's edge, and the
  // ink of the caption; and the snapshot's flash over everything. `win`: the editor's window (frame units); `low`, how far
  // its picture is lowered in it (frame units).
  function drawPrints(t, draw, win = [0, 0, 1920, 1080], low = 0, bend0 = 0, caret = null) {
    if (!prints(t)) return;
    draw.over();
    // (the picture as bent as the viewfinder was, flattening as it's flown into)
    const pose = printPose(t, win, low), C = card(pose), bend = bend0 * (1 - smooth((t - T1) / (LIVE - T1)));
    draw.picture(C, 17, 1, [1, 1, 1], [960, 540], 1600, [1 + bend, ...developed(t)]);
    // (the ink: each piece written so far, as dots of a marker's ink a little closer than its width)
    for (const c of CAPTION) {
      if (t < c.from) break;
      for (const piece of written(c.strokes, (t - c.from) / c.dur).pieces) {
        for (let k = 1; k < piece.length; k++) {
          const a = onCard(C, ...piece[k - 1]), b = onCard(C, ...piece[k]), n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6));
          for (let j = 0; j < n; j++) { const q = mixv(a, b, j / n); draw.glow(q[0], q[1], 4.6 * q[2], INK, 0.9); }
        }
      }
    }
    if (!opts.hideModel) {
      // (its trail round the picture's edge: the last half second of its lap, fading)
      if (t >= LAP[0] && t < LAP[1] + 0.5) {
        // (a glow every few units of it: the lap's quick, a couple of thousand units a second)
        for (let k = 0; k < 240; k++) {
          const s = t - k / 240 * 0.5;
          if (s < LAP[0] || s > LAP[1]) continue;
          const q = onCard(C, ...edge(smooth((s - LAP[0]) / (LAP[1] - LAP[0]))));
          draw.glow(q[0], q[1], 8 * q[2], GREEN_SHOWN, 0.7 * (1 - k / 240) * (1 - smooth((t - LAP[1]) / 0.5)));
        }
      }
      // (out of the program, from its caret, to the picture's corner)
      let at = onCard(C, ...dotOn(t, bend));
      if (t < LAP[0]) at = mixv(caret ? [caret[0] + 3, caret[1] - 5, 1] : at, at, smooth((t - LEAVES) / (LAP[0] - LEAVES)));
      const f = 0, sink = 1 - smooth((t - T1) / (LIVE - T1));
      draw.glow(at[0], at[1], (70 + 160 * f) * at[2], GREEN_SHOWN, (0.45 + 0.5 * f) * sink);
      draw.glow(at[0], at[1], 30 * at[2], GREEN_SHOWN, sink);
      draw.glow(at[0], at[1], 11 * at[2], [0.92, 1.0, 0.94], sink);
    }
    // (the snapshot's flash, over everything)
    const f = flashOf(t);
    if (f > 0.01) draw.rect(0, 0, 1920, 1080, [1, 1, 1], 0.7 * f);
  }
  // A Catmull-Rom spline through keys { t, v: [...] }, by time (the ends held).
  const through = keys => t => {
    const n = keys.length - 1;
    if (t <= keys[0].t) return keys[0].v;
    if (t >= keys[n].t) return keys[n].v;
    let i = 0;
    while (keys[i + 1].t < t) i++;
    const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n, i + 2)];
    const s = (t - k1.t) / (k2.t - k1.t), dt = k2.t - k1.t, s2 = s * s, s3 = s2 * s;
    return k1.v.map((p, j) => {
      const m1 = (k2.v[j] - k0.v[j]) / (k2.t - k0.t || 1) * dt, m2 = (k3.v[j] - k1.v[j]) / (k3.t - k1.t || 1) * dt;
      return (2 * s3 - 3 * s2 + 1) * p + (s3 - 2 * s2 + s) * m1 + (-2 * s3 + 3 * s2) * k2.v[j] + (s3 - s2) * m2;
    });
  };
  // The flight on from "time!" to line 2's first "real": the camera on from the photograph's (over the avenue at x 160,
  // looking up it) and down into its canyon, turning to keep the Model in view; the Model ahead of it, from its place in
  // the photograph's sky (as far off as makes it the same point there), diving with the boom into the canyon and racing
  // on up it through the crossing at z -160
  const Z0 = PHOTO.cam[2];
  const FLY = through([
    { t: LIVE, v: [...PHOTO.cam, PHOTO.fov] },
    { t: LIVE + 1.3, v: [160.2, 38, Z0 - 45, 1.25] },
    { t: H.real4.start, v: [160.5, 18, -140, 1.15] },
  ]);
  const MODEL_AT = PHOTO.cam.map((c, i) => c + 600 * MODEL[i]);
  const DIVE = through([
    { t: LIVE, v: MODEL_AT }, { t: LIVE + 0.2, v: MODEL_AT.map((c, i) => c + [6, -6, 10][i]) },
    { t: LIVE + 0.75, v: [140, 48, -175] }, { t: LIVE + 1.1, v: [159, 26, -150] }, { t: LIVE + 1.45, v: [160, 22, -162] },
    { t: H.real4.start, v: [160, 17, -215] },
  ]);
  const BOOMP = { at: LIVE + 0.12, spread: 0.6 };
  const boomFlash = t => (polaroid(t) && t >= BOOMP.at ? Math.exp(-(t - BOOMP.at) / 0.07) : 0);
  // "time!" as the boom breaks: a neon sign on a tower's roof left of the avenue, "TIME" in the beam's own face on a dark
  // steel frame, a sign in the city rather than text over the picture. The size of a real rooftop sign, its legs on one
  // roof: the tower just behind the canyon's first row, its roof at 30 (x 137.4 to 142.6, z -196.9 to -193.4, found with
  // demoLand from above), the frame twice the roof's width on legs at its corners. The dive streaks right over it and it
  // stays in view over the first row as the camera drops into the canyon. It's in the photograph too, dark, so it doesn't
  // appear from nowhere; its letters strike one by one as the boom's shock front reaches each, stutter, and stay lit.
  // (TIME alone: the third "make it real" is already on the print's strip.)
  const SIGN = (() => {
    if (!letters) return null;
    const cap = 3.6, roof = 30.0, R = { x0: 137.36, x1: 142.64, z0: -196.87, z1: -193.36 };
    const foot = roof + 2.3, z = -195.6, word = 'TIME', width = letters(word, cap).width, x0 = (R.x0 + R.x1) / 2 - width / 2;
    // each letter's strokes apart, where the word's layout puts it (a prefix's strokes, less the one before)
    const glyphs = [...word].map((_, k) => {
      const have = k ? letters(word.slice(0, k), cap).strokes.length : 0;
      return letters(word.slice(0, k + 1), cap).strokes.slice(have).map(st => st.map(([x, y]) => [x0 + x, foot - y, z]));
    });
    // the frame: a lattice behind the letters, its posts a unit apart, braced in a zigzag; under it, a leg at each corner
    // of the roof up to the bottom chord (front and back legs meeting in an A), and ties from the roof's corners out to
    // the frame's ends, which overhang the roof each side
    const a = x0 - 0.5, b = x0 + width + 0.5, lo = foot - 0.5, hi = foot + cap + 0.5, zb = z - 0.2, ground = roof + 0.02;
    const steel = [[[a, lo, zb], [b, lo, zb]], [[a, hi, zb], [b, hi, zb]]];
    const posts = Math.round(b - a);
    for (let i = 0; i <= posts; i++) {
      const x = a + (b - a) * i / posts;
      steel.push([[x, lo, zb], [x, hi, zb]]);
      if (i < posts) steel.push([[x, i % 2 ? hi : lo, zb], [a + (b - a) * (i + 1) / posts, i % 2 ? lo : hi, zb]]);
    }
    const lx = [R.x0 + 0.2, R.x1 - 0.2];
    for (const x of lx) {
      steel.push([[x, ground, R.z1 - 0.2], [x, lo, zb]], [[x, ground, R.z0 + 0.2], [x, lo, zb]]);
      steel.push([[x, ground, R.z0 + 0.2], [x, ground, R.z1 - 0.2]]);                          // its foot along the roof
    }
    steel.push([[lx[0], ground, zb], [a, lo, zb]], [[lx[1], ground, zb], [b, lo, zb]]);
    steel.push([[lx[0], lo + 1.4, zb], [a, lo, zb]], [[lx[1], lo + 1.4, zb], [b, lo, zb]]);
    const middles = glyphs.map(g => { const p = g.flat(); return [0, 1, 2].map(i => p.reduce((s, q) => s + q[i], 0) / p.length); });
    return { glyphs, steel, cap, middles };
  })();
  const signHash = k => { const x = Math.sin(k * 127.1) * 43758.5453; return x - Math.floor(x); };
  // when the boom's shock front (frame()'s shock: from where the Model broke the barrier, spreading over the frame)
  // reaches each letter as the camera sees it
  let struck = null;
  const strikes = () => struck ??= SIGN.middles.map(m => {
    for (let t = BOOMP.at; t < BOOMP.at + BOOMP.spread; t += 1 / 240) {
      const v = view(t), at = project(v, sub(DIVE(BOOMP.at), v.cam)), p = project(v, sub(m, v.cam));
      if (!at || !p) continue;
      if (Math.hypot(p[0] - at[0], p[1] - at[1]) <= 1500 * ((t - BOOMP.at) / BOOMP.spread) ** 0.8) return t;
    }
    return BOOMP.at + BOOMP.spread;
  });
  function drawSign(t, draw) {
    // (from the snapshot on: in the photograph, dark, and in the world once it's live)
    if (!SIGN || t >= end || (opts.snapshot ? t < SNAP : t < LIVE)) return;
    for (const [p, q] of SIGN.steel) draw.seg3(p, q, [-0.55, -0.55, -0.55], 0.045, true);
    SIGN.glyphs.forEach((g, k) => {
      // lit by the boom: a stutter as the tubes strike, then on
      const since = opts.snapshot ? -1 : t - strikes()[k];
      const on = since > 0.25 ? 1 : since > 0 && signHash(Math.floor(t * 30) + 7 * k) > 0.45 ? 1 : 0;
      const c = on ? [0.25, 1.0, 0.35] : [0.05, 0.08, 0.06];
      for (const st of g) for (let i = 1; i < st.length; i++) {
        draw.seg3(st[i - 1], st[i], c.map(x => x * 2.6), SIGN.cap * 0.035, true);       // the tube
        if (on) draw.seg3(st[i - 1], st[i], c.map(x => x * 0.08), SIGN.cap * 0.2, true);  // its glow
      }
    });
  }
  function flight(t) {
    const f = FLY(t), cam = f.slice(0, 3), k = smooth((t - LIVE) / 0.7);
    // (from the photograph's own look, turning to the Model, a little ahead of it)
    const [yaw, pitch] = aim(cam, DIVE(t + 0.25));
    return { view: { cam, yaw: mix(PHOTO.yaw, yaw, k), pitch: mix(0, pitch, k), fov: f[3], shift: PHOTO.shift * (1 - k),
      exposure: base.exposure } };
  }
  // the Model in the flight: its point, its glow, and the path it took over the last sixth of a second
  // --- line 2: the Model in each of its shots, never lost from them -----------------------------------------------
  // The street looking up: it streaks overhead and away up the canyon. From above: it races the avenues, turning at
  // each crossing, its trail drawing its way through the grid. The time-lapse: away in the far distance until, as the
  // night comes, it launches up from beyond the skyline, the horizon glowing green, and out of the top of the frame,
  // and verse 2's fall brings it slamming back down.
  const line2 = t => !opts.snapshot && t >= H.real4.start && t < end;
  const OVERHEAD = through([
    { t: H.real4.start, v: [161.5, 36, 196] }, { t: H.real4.start + 0.4, v: [160.8, 31, 118] }, { t: H.real5.start, v: [160, 27, -40] },
  ]);
  // (the avenues every fifth road, 40 units; tight round turns at each crossing; at a steady pace)
  const ROUTE = (() => {
    const P = [[160, 152], [160, 80], [200, 80], [200, 40], [120, 40], [120, 80], [160, 80], [160, -30]], Y = 6, R = 4;
    const pts = [];
    P.forEach((p, i) => {
      if (i === 0 || i === P.length - 1) { pts.push(p); return; }
      const a = P[i - 1], b = P[i + 1], din = [p[0] - a[0], p[1] - a[1]], dout = [b[0] - p[0], b[1] - p[1]];
      const li = Math.hypot(...din), lo = Math.hypot(...dout);
      pts.push([p[0] - din[0] / li * R, p[1] - din[1] / li * R], [p[0] + dout[0] / lo * R, p[1] + dout[1] / lo * R]);
    });
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const T0 = H.real5.start, T = H.real6.start - T0, L = len[len.length - 1];
    return through(pts.map((p, i) => ({ t: T0 + T * len[i] / L, v: [p[0], Y, p[1]] })));
  })();
  // Or the route spelling REAL in the streets, block letters a road at a time (3 blocks wide, 4 tall, a block 8 units),
  // its trail the ink, lifted over the roofs between strokes as a pen is, finished on the third "make"; the camera above
  // turning to sit square to it as it does.
  // (opts.captions, the old lettering: the route as it was)
  const WORD = (() => {
    const G = { R: [[[0, 4], [0, 0], [3, 0], [3, 2], [0, 2]], [[1, 2], [1, 3], [2, 3], [2, 4], [3, 4]]],
      E: [[[3, 0], [0, 0], [0, 4], [3, 4]], [[0, 2], [2, 2]]], A: [[[0, 4], [0, 0], [3, 0], [3, 4]], [[0, 2], [3, 2]]],
      L: [[[0, 0], [0, 4], [3, 4]]] };
    const X0 = 88, Z0 = 48, B = 8, Y = 6, HOP = 30, R = 2.5;
    const strokes = [...'REAL'].flatMap((ch, k) => G[ch].map(st => st.map(([u, v]) => [X0 + B * (u + 5 * k), Z0 + B * v])));
    // each stroke rounded at its corners (as the Model turns at a crossing), then the hops between them
    const round = P => {
      const out = [P[0]];
      for (let i = 1; i < P.length - 1; i++) {
        const a = P[i - 1], p = P[i], b = P[i + 1];
        const din = [p[0] - a[0], p[1] - a[1]], dout = [b[0] - p[0], b[1] - p[1]], li = Math.hypot(...din), lo = Math.hypot(...dout);
        const s = [p[0] - din[0] / li * R, p[1] - din[1] / li * R], e = [p[0] + dout[0] / lo * R, p[1] + dout[1] / lo * R];
        for (let j = 0; j <= 6; j++) {
          const u = j / 6, w = [(1 - u) * (1 - u), 2 * u * (1 - u), u * u];
          out.push([w[0] * s[0] + w[1] * p[0] + w[2] * e[0], w[0] * s[1] + w[1] * p[1] + w[2] * e[1]]);
        }
      }
      out.push(P[P.length - 1]);
      return out.map(([x, z]) => [x, Y, z]);
    };
    const pieces = [];
    strokes.forEach((st, i) => {
      if (i) {
        const a = pieces[pieces.length - 1].pts.at(-1), b = [st[0][0], Y, st[0][1]];
        pieces.push({ ink: false, pts: [...Array(13)].map((_, j) => { const u = j / 12; return [mix(a[0], b[0], u), Y + HOP * 4 * u * (1 - u), mix(a[2], b[2], u)]; }) });
      }
      pieces.push({ ink: true, pts: round(st) });
    });
    // timed: the hops quick, the ink at a steady pace, from just after the shot's cut to the third "make", so the word
    // stands whole while "it real" is sung, before the cut
    const T0 = H.real5.start + 0.05, T1 = H.make6.start - 0.04, HOP_T = 0.12;
    const lenOf = pts => pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0);
    const inked = pieces.filter(p => p.ink).reduce((n, p) => n + lenOf(p.pts), 0), hops = pieces.filter(p => !p.ink).length;
    const pace = inked / (T1 - T0 - hops * HOP_T);
    const samples = [];
    let t = T0;
    for (const pc of pieces) {
      const L = lenOf(pc.pts), dur = pc.ink ? L / pace : HOP_T;
      let d = 0;
      pc.pts.forEach((p, i) => {
        if (i) d += Math.hypot(p[0] - pc.pts[i - 1][0], p[1] - pc.pts[i - 1][1], p[2] - pc.pts[i - 1][2]);
        if (i || !samples.length) samples.push({ t: t + dur * d / L, p, ink: pc.ink && i > 0 });
      });
      t += dur;
    }
    const at = tt => {
      if (tt <= samples[0].t) return samples[0].p;
      const i = samples.findIndex(s => s.t > tt);
      if (i < 0) return samples.at(-1).p;
      const a = samples[i - 1], b = samples[i], u = (tt - a.t) / Math.max(b.t - a.t, 1e-6);
      return mixv(a.p, b.p, u);
    };
    // the ink laid down by tt: each segment drawn so far (the last to where the Model is)
    const ink = tt => {
      const out = [];
      for (let i = 1; i < samples.length && samples[i - 1].t < tt; i++) {
        if (!samples[i].ink) continue;
        out.push([samples[i - 1].p, samples[i].t <= tt ? samples[i].p : at(tt)]);
      }
      return out;
    };
    return { at, ink, T0, T1 };
  })();
  const spelt = () => !opts.captions;
  // And the held "time": TIME in the clouds over the time-lapse, cloud writing for the sunset to light. Formed in the
  // deck (real.wgsl's cloudWord) as the held note begins, right of the setting sun, its letters long and low as clouds
  // seen from here are; lit as the deck is, gold then orange as the sun goes; spreading and drifting with the clouds,
  // into the night.
  const SKYWORD = (() => {
    if (!letters) return null;
    const s = SHOTS[2], at = mixv(s.a.cam, s.b.cam, 0.5), yaw = mix(s.a.yaw, s.b.yaw, 0.5);
    const cap = 0.12, { strokes, width } = letters('TIME', cap), az0 = Math.atan2(Math.sin(yaw), Math.cos(yaw)) + 0.17, el0 = 0.19;
    const segs = [];
    for (const st of strokes) for (let i = 1; i < st.length; i++) for (const [x, y] of [st[i - 1], st[i]]) {
      const el = el0 + (-y - cap / 2);
      segs.push(az0 + (x - width / 2) / Math.cos(el), el);
    }
    return { at, segs: new Float32Array(segs.slice(0, 96)), width: cap * 0.1 };
  })();
  const skyWord = t => {
    if (!SKYWORD || !spelt() || t < H.real6.start || t >= end) return null;
    // (gone by verse 2, which carries on from the hook's last moment)
    const strength = 0.75 * smooth((t - H.time2.start) / 0.9) * (1 - 0.45 * smooth((t - 44.6) / 0.7)) * (1 - smooth((t - end + 0.9) / 0.8));
    return strength > 0 ? { ...SKYWORD, strength, spread: 0.006 * smooth((t - H.time2.start - 0.8) / 2.2), clock: H.time2.start } : null;
  };
  const LAPSE_CAM = SHOTS[2].b.cam, LAPSE_FWD = toward(SHOTS[2].b.yaw, 0);
  const AFAR = [0, 2].map(i => LAPSE_CAM[i] + 1400 * LAPSE_FWD[i]);
  const RISE = [eyes.find(e => e > 44.9) ?? 44.98, 45.5];
  // (thrown up and to the right, over towards where it comes down, so the arc reads as ballistic; the frame's right, from
  // the time-lapse's camera)
  const RIGHT = [Math.cos(SHOTS[2].b.yaw), 0, Math.sin(SHOTS[2].b.yaw)];
  const launch = t => {
    const u = clamp01((t - RISE[0]) / (RISE[1] - RISE[0])), side = 420 * u ** 1.15;
    return [AFAR[0] + RIGHT[0] * side, -10 + 620 * u ** 1.5, AFAR[1] + RIGHT[2] * side];
  };
  // where it is in line 2, or null while it's out of the shot (in the time-lapse till it launches, and once it's gone)
  function modelL2(t) {
    if (t < H.real5.start) return OVERHEAD(t);
    if (t < H.real6.start) return spelt() ? WORD.at(t) : ROUTE(t);
    return t >= RISE[0] && t < RISE[1] + 0.1 ? launch(t) : null;
  }
  // the horizon's green glow as it launches: from the bar before, growing, then going as it leaves
  const horizon = t => smooth((t - RISE[0] + 0.25) / 0.25) * (1 - smooth((t - RISE[0] - 0.1) / 0.5));
  // the Model in the flight and line 2: its point, its glow, and the path it took (a sixth of a second; from above, a
  // second, its way through the grid)
  function drawModelP(t, draw, color) {
    const path = t < H.real4.start ? DIVE : modelL2, p = path(t), f = boomFlash(t);
    const from = t < H.real4.start ? LIVE : t < H.real5.start ? H.real4.start : t < H.real6.start ? H.real5.start : RISE[0];
    if (!p) return;
    draw.seg3(p, p, color.map(c => c * 5 * (1 + 4 * f)), -4.2 * (1 + 2 * f));
    draw.seg3(p, p, color.map(c => c * 0.8), -12);
    draw.seg3(p, p, color.map(c => c * 0.2), -30);
    // (spelling REAL: the ink laid so far, all of it, and a short trail on the hops)
    if (spelt() && t >= H.real5.start && t < H.real6.start) {
      for (const [a, b] of WORD.ink(t)) draw.seg3(a, b, color.map(c => c * 1.8), -2.8, true, 0, 0, true);
    }
    const span = t >= H.real5.start && t < H.real6.start ? (spelt() ? 0.06 : 1.0) : 0.16, n = t >= H.real4.start ? 120 : 40;
    let prev = p;
    for (let k = 1; k <= n; k++) {
      const q = path(Math.max(from, t - span * k / n));
      if (!q || Math.hypot(...sub(q, prev)) < 1e-3) continue;
      draw.seg3(prev, q, color.map(c => c * 1.8 * (1 - (k - 0.5) / n) ** 1.2), -2.6, true, 0, 0, true);
      prev = q;
    }
  }

  // the time-lapse: how far through it we are, a step on each syllable of the held "time", then on into the night
  function lapse(t) {
    if (t < H.time2.start) return 0;
    const n = eyes.length;
    let k = 0;
    for (let i = 0; i < n; i++) k += smooth((t - eyes[i]) / 0.07);
    return clamp01((k + clamp01((t - H.time2.end) / (end - H.time2.end))) / (n + 1));
  }

  // The lyric, a phrase at a time, set in type once the world is live (until then the program in the editor has the
  // words, then the print's caption): each "make it real" replaces the last. The held "time" of the second line grows an
  // I for each syllable sung: "TIIIIME".
  const lines = [0, 1].map(i => sync.section('Hook').lines[i].words);
  const phrases = lines.flatMap(ws => [ws.slice(0, 3), ws.slice(3, 6), ws.slice(6)]);
  const shown = text => text.toUpperCase().replace(/[^A-Z!]/g, '');
  // (Off: not every lyric is shown, and the singing carries the repeats; opts.captions brings it back.)
  function lyric(t, draw) {
    if (!opts.captions || t < LIVE || t >= end || opts.snapshot) return;
    const phrase = phrases.findLast(p => t >= p[0].start);
    if (phrase === phrases[2] && SIGN) return;          // (the print's strip, then "time!" on the roof: SIGN)
    const words = phrase.filter(w => t >= w.start && shown(w.text));
    const stretched = w => {
      if (w !== H.time2) return shown(w.text);
      const n = eyes.filter(e => t >= e).length;
      return 'TI' + 'I'.repeat(Math.max(0, n - 1)) + 'ME!';
    };
    const texts = words.map(stretched);
    const size = 40, track = 0.2, space = draw.typeWidth(' ', size, track) + size * 0.25;
    const widths = texts.map(s => draw.typeWidth(s, size, track));
    let x = 960 - (widths.reduce((a, b) => a + b, 0) + space * (texts.length - 1)) / 2;
    words.forEach((w, i) => {
      const a = w === H.real2 ? 1 : smooth((t - w.start) / 0.09);
      draw.type({ text: texts[i], x, y: 1006, cap: size, tracking: track, color: [1, 0.97, 0.93], alpha: a });
      x += widths[i] + space;
    });
  }

  return {
    H, end, eyes, MODEL, view, lyric, drawSign,
    // (the polaroid: its prints, laid over the frame; the tube's picture dimmed behind them; the snapshots kept for the
    // prints, wanted from a little before the first)
    drawPrints, LIVE,
    // (the polaroid: the Model, the program's caret, leaves it to go round the photograph)
    LEAVES,
    // (the polaroid: the editor up until the world is live, its window the green city, in text mode, the snapshot took;
    // none round the snapshot's own pictures)
    editorTo: () => (opts.snapshot ? null : LIVE),
    tubeDim: t => (prints(t) ? 1 - 0.5 * smooth((t - SNAP) / 0.3) : 1),
    albums: [{ first: 16, times: [SNAP - 0.01, SNAP + 0.02], lead: () => 0, still: true }],
    albumWanted(t) { return t >= SNAP - 0.5 && t < LIVE + 0.05 ? this.albums[0] : null; },
    // (the Model's place in the world, once it has one: the polaroid's flight and line 2), and its point and trail drawn
    // there
    model: t => (polaroid(t) && t >= LIVE ? DIVE(t) : line2(t) ? modelL2(t) : null),
    drawModel: (t, draw, color) => ((polaroid(t) && t >= LIVE) || line2(t) ? drawModelP(t, draw, color) : null),
    // the real world's settings at t, or null before it's made real
    frame(t) {
      if (t < H.real1.start) return null;
      t = Math.min(t, end - 1e-3);                    // (until verse 2 is made, the night holds)
      const L = lapse(t);
      const sun = { az: SUN.az + 0.06 * L, el: mix(SUN.el, -0.2, L) };
      const night = smooth((0.04 - sun.el) / 0.2);
      const v = view(t);
      const r = { ...base, ...v, sun: toward(sun.az, sun.el),
        lights: smooth((0.08 - sun.el) / 0.14),
        exposure: (v.exposure ?? base.exposure) * (1 + 3 * night),
        // (the polaroid: the clock held from the snapshot until "time!")
        clock: polaroid(t) ? (t < LIVE ? SNAP : t - (LIVE - SNAP)) : t < H.time2.start ? t : H.time2.start + (t - H.time2.start) * 20,
        haze: base.haze * (1 + 0.6 * L),
        ...(skyWord(t) ? { skyWord: skyWord(t) } : {}),
        // (the polaroid's: line 2's launch, the horizon lit behind the skyline)
        ...(line2(t) && horizon(t) > 0 ? { horizonGlow: { az: Math.atan2(AFAR[0] - v.cam[0], -(AFAR[1] - v.cam[2])), strength: 0.35 * horizon(t) } } : {}),
        // (the polaroid's: the boom as the Model dives, and its light in the canyon)
        ...(polaroid(t) && t >= BOOMP.at && t < BOOMP.at + BOOMP.spread ? { shock: (() => {
          const r = (t - BOOMP.at) / BOOMP.spread, at = project(v, sub(DIVE(BOOMP.at), v.cam)) || [960, 300];
          return [...at, 1500 * r ** 0.8, (1 - r) ** 1.5];
        })() } : {}),
        ...((polaroid(t) && t >= LIVE) || (line2(t) && t < H.real6.start) ? { verse2: { model: line2(t) ? modelL2(t) : DIVE(t), power: opts.hideModel ? 0 : 14 + 500 * boomFlash(t),
          color: [0.08, 1.0, 0.16], ring: [0, 0, 1, 1], waves: [1e6, 1e6, 1e6, 1e6], fog: [0, 0, 0, 0], fill: [0, 1, 0, 0], checker: 0 } } : {}) };
      if (t < H.real2.start || prints(t)) Object.assign(r, { digitize: true, tubeRows: tubeRows });
      return r;
    },
  };
}
