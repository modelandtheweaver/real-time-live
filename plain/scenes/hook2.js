// Hook 2: "Make it real, make it real, make it real ... time!" twice, the second "time" a rising "iiiiii". Hook 1 let
// time pass; hook 2 takes hold of it. In Whitted's plaza, where verse 2 ended, in the rain:
//
// - Line 1's "Make it real": path traced, in a Cornell box (below), while the glass sphere glides back from the mirror
//   and is glass again.
// - "time!": the sky's controls come up, a panel the beam draws (the sky's arc with the sun on it, its height and
//   bearing, the hour), and the Model flies up, takes hold of the sun and swings it up over the city: noon in the rain,
//   every tower's shadow wheeling across the wet plaza. Then it lets the sun down in the west and brings the moon up.
// - Line 2: each "real" an hour, set by hand: dawn, noon, dusk, each a view of its own.
// - The rising "ti-i-i-ime": the controls let go, the sky spins back to night, and the camera rises with the pitch up the
//   tallest tower by the plaza, out through the murk and the cloud into the stars, the Model with it.
//
// Every light and shadow is worked out again each frame from where the sun or the moon is (sky.wgsl, real.wgsl).
//
// Line 1 path traced (path.wgsl), in a Cornell box: the plaza path traced as it stands looks much as it does without,
// so the light the old tricks can't fake: on "Make" the Model throws a rectangle round the two spheres and the walls of
// a Cornell box (1984) rise out of it, red, green and white, a lamp in the ceiling; on "real" the lamp comes on, its
// light straight only; on the crash the light bounces, filling the box, and comes through the glass (its caustic); on
// the third "make" the walls fall open onto the street, and on "real" the path traced light gives way to the city's own
// and the camera swings round into the rise's wide shot. A still camera in the box (a sum of paths needs one). A panel
// the beam draws keeps the count.

import { spline } from './verse2.js';
import { project } from './hook.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const mixv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const toward = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
// headings (azimuth: 0 towards -z, the north; turning towards +x, the east)
const EAST = Math.PI / 2, SOUTH = Math.PI, WEST = 3 * Math.PI / 2, TURN = 2 * Math.PI;
const wrap = a => ((a % TURN) + TURN) % TURN;

export function createHook2({ sync, verse2, letters, MODEL_GREEN, opts = {} }) {
  const w = (line, i) => sync.word('Hook', line, i, 1);
  const H = {
    make1: w(0, 0), it1: w(0, 1), real1: w(0, 2), make2: w(0, 3), real2: w(0, 5), make3: w(0, 6), real3: w(0, 8), time1: w(0, 10),
    make4: w(1, 0), real4: w(1, 2), make5: w(1, 3), real5: w(1, 5), make6: w(1, 6), real6: w(1, 8), time2: w(1, 10),
  };
  const start = H.make1.start;
  const end = sync.section('Verse 3').lines[0].words[0].start;
  // the rising "time": its syllables, from the vocal part's notes (the sung line, above the chant's carrier)
  const eyes = sync.d.vocals.filter(n => n[0] >= H.time2.start - 0.05 && n[0] < H.time2.end && n[2] >= 48)
    .map(n => n[0]).filter((t, i, a) => !i || t - a[i - 1] > 0.03);

  // --- the sun in the Model's hands: two still shots -------------------------------------------------------------
  // The hero front and centre, shaping the world, and a still camera while the light changes: two shots, each a camera
  // that barely moves, the Model and the light moving through it:
  // - RISING, from line 1's last "real": wide, over the plaza's north edge, south-east past the glass sphere. On "time!"
  //   the Model flies to the sun under the eastern horizon, throws two loops round it and pulls it up the sky on its
  //   beam; noon briefly, the Model orbiting it, a loop a beat.
  // - SETTING, from line 2's "Make": looking west along the band the plaza sits in, over the spheres. The Model pulls
  //   the sun down into the frame and lays it on the horizon; it sets, slowly; in the afterglow the Model fetches the
  //   moon and races it across the sky; then it comes back to us for the rise.
  // (Headings: 0 towards -z, the north, turning towards +x, the east; heights up from the horizon; radians.)
  const NIGHT = { az: 3.96, el: -0.22 };
  const FAR = 150;                                     // how far off the Model works the sun and the moon (units)
  const LAUNCH = H.time1.start, AT_SUN = LAUNCH + 0.36, LASSO = AT_SUN + 0.5, NOON = H.time1.end + 0.75;
  const SUNSET = H.real5.start + 0.95, MOON_FROM = SUNSET + 0.65, MOON_TO = MOON_FROM + 0.75;
  const key = (t, az, el) => ({ t, v: [az, el] });
  const RISING = { from: H.real3.start, until: H.make4.start, cam: [150, 6, -166], fov: 1.5, yaw: [2.5, 2.6], pitch: [0.04, 0.24],
    sun: spline([key(H.real3.start, EAST + 0.28, -0.1), key(LASSO, EAST + 0.28, -0.06), key(LASSO + 0.45, EAST + 0.55, 0.22),
      key(NOON, SOUTH - 0.2, 0.58), key(H.make4.start, SOUTH - 0.12, 0.6)]) };
  const SETTING = { from: H.make4.start, until: H.time2.start, cam: [178, 2.0, -150], fov: 1.25, yaw: [WEST, WEST + 0.03],
    pitch: [0.15, 0.12],
    sun: spline([key(H.make4.start, SOUTH - 0.12, 0.6), key(H.make4.start + 0.7, WEST - 0.5, 0.4),
      key(H.real5.start, WEST - 0.2, 0.14), key(SUNSET, WEST - 0.1, 0.0), key(SUNSET + 0.7, WEST - 0.07, -0.06),
      key(H.time2.start, WEST - 0.04, -0.1)]) };
  const SHOTS_HELD = [RISING, SETTING];
  // The Cornell box handed back to the plaza smoothly, without a jump. The walls fall open on the third "make", the
  // floor's white draining back to the checkerboard a square at a time; on "real" the path traced light gives way to the
  // city's own, the camera still: the last frame traced is held and the city's own fades in over it (both pictures each
  // frame cost 17 to 18 ms at 4K, the held one next to nothing); then the camera swings round into RISING's wide shot as
  // the Model flies off to the sun, settled as it throws its loops round it.
  const FALL_END = H.real3.start - 0.04, HAND_FROM = H.real3.start, HAND_TO = HAND_FROM + 0.22;
  const SWING_FROM = HAND_TO - 0.04, SWING_TO = AT_SUN + 0.1;
  const handAt = t => 1 - smooth((t - HAND_FROM) / (HAND_TO - HAND_FROM));
  const heldAt = t => SHOTS_HELD.find(p => t >= p.from && t < p.until);
  const inSky = t => !!heldAt(t);
  // the rising "time" lets it go down into the night, and the moon comes up over the city as we rise
  const SPIN = spline([key(H.time2.start, WEST - 0.04, -0.1), key(H.time2.end, WEST + 0.3, -0.3)]);
  const MOON_RISE = spline([key(H.time2.start, 0.5, -0.15), key(H.time2.end, 0.4, 0.8)]);
  // the moon racing across the dusk sky, left to right over the setting sun, and left there, a crescent above where the
  // sun went down
  const MOON_RACE = spline([key(MOON_FROM - 0.3, WEST - 0.95, 0.3), key(MOON_FROM, WEST - 0.62, 0.38),
    key(MOON_FROM + 0.45, WEST - 0.02, 0.45), key(MOON_TO, WEST + 0.18, 0.44), key(MOON_TO + 0.4, WEST + 0.2, 0.44)]);
  const at2 = ([az, el]) => ({ az, el });
  const sunAt = t => {
    if (t < RISING.from) return NIGHT;
    const p = heldAt(t);
    return at2(p ? p.sun(t) : SPIN(t));
  };
  // the moon: in the rise (it lights the night), and racing at dusk (only its disc)
  const moonAt = t => at2(MOON_RISE(t));
  const racing = t => t > MOON_FROM - 0.35;
  // its phase: the angle at the moon between the sun and us (a new moon at pi), as near to the sun as it really is
  // but no thinner than a quarter lit, so it reads as a crescent at its size
  const phaseOf = (m, s) => Math.min(Math.PI - Math.acos(Math.max(-1, Math.min(1, m.reduce((a, v, i) => a + v * s[i], 0)))), 2.1);
  const moonRaceAt = t => at2(MOON_RACE(t));
  const AWAY = (shot, d, dist = FAR) => shot.cam.map((c, i) => c + d[i] * dist);
  const sunPoint = (t, shot = heldAt(t) || RISING) => { const s = sunAt(t); return AWAY(shot, toward(s.az, s.el)); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // a point on a circle round a direction from a shot's camera, square to the view (angle a from its right, radius r);
  // kept above the horizon, so while the sun is still under it the Model's loops are seen round where it will rise
  const round = (shot, dir, a, r) => {
    const el = Math.max(dir.el, 0.12), f = toward(dir.az, el), right = [Math.cos(dir.az), 0, Math.sin(dir.az)], up = cross(right, f);
    return AWAY(shot, f).map((p, i) => p + (right[i] * Math.cos(a) + up[i] * Math.sin(a)) * r);
  };

  // --- the Model ---------------------------------------------------------------------------------------------------
  // Line 1, as it works the sun later (round it first, then pulling it): on the first "make it real" it throws two loops
  // round the glass sphere where it lies against the mirror, a ring square to the two of them, and on "real" pulls it
  // back to its place on its beam; from the crash it orbits it fast, its trail ringing it (one point drawing everything,
  // Wheeler's lone electron). From "time!" it works the sun and the moon (above); when the controls let go it rises with
  // the camera into the stars.
  const AX = (() => { const d = verse2.MIRROR.slice(0, 3).map((m, i) => m - verse2.GLASS[i]), n = Math.hypot(...d); return d.map(x => x / n); })();
  // (in the Cornell box the Model lights the lamp first, then takes hold of the glass)
  const lassoG = () => H.real1.start + 0.25, ORBIT_FROM = H.real2.start;
  const apart = t => smooth((t - lassoG()) / (ORBIT_FROM - 0.1 - lassoG()));
  const glassAt = t => mixv(verse2.GLASS_TO.slice(0, 3), verse2.GLASS.slice(0, 3), apart(t));
  // pulling: on the glass's far side from the mirror, ahead of it
  const pulling = t => glassAt(t).map((v, i) => v - AX[i] * (verse2.GLASS[3] + 0.7));
  const orbiting = t => {
    // round the glass, faster and faster, in a tilted ring that turns
    const u = t - ORBIT_FROM, a = u * (5 + 4 * Math.min(u, 1.5)), tilt = 0.55, turn = u * 0.7, r = verse2.GLASS[3] + 1.1;
    const c = Math.cos(a) * r, s = Math.sin(a) * r, g = verse2.GLASS;
    const p = [c * Math.cos(turn) - s * Math.sin(tilt) * Math.sin(turn), s * Math.cos(tilt), c * Math.sin(turn) + s * Math.sin(tilt) * Math.cos(turn)];
    return mixv(pulling(ORBIT_FROM), [g[0] + p[0], g[1] + p[1], g[2] + p[2]], smooth((t - ORBIT_FROM) / 0.3));
  };
  // what it holds, and how far ahead of it it pulls (seconds of its path); null when it holds nothing
  const RING = 16;
  const holds = t => {
    if (t >= LASSO && t < NOON) return { body: 'sun', lead: 0.3 * (1 - smooth((t - NOON + 0.3) / 0.3)) };
    if (t >= NOON && t < SETTING.from) return { body: 'sun', ring: RING * smooth((t - NOON) / 0.3) };
    if (t >= SETTING.from && t < SUNSET) return { body: 'sun', lead: 0.32 * (1 - smooth((t - SUNSET + 0.5) / 0.5)) };
    if (t >= MOON_FROM && t < MOON_TO) return { body: 'moon', lead: 0.1 };
    return null;
  };
  // in SETTING's camera: where it waits for the moon after the sunset, and where it comes back to for the rise
  const WAIT = AWAY(SETTING, toward(WEST - 0.66, 0.36));
  const HOME = AWAY(SETTING, toward(WEST + 0.12, -0.04), 7);
  const model = t => {
    const bob = 0.15 * Math.sin(sync.beatAt(t) * Math.PI);
    if (t < lassoG()) return boxModel(t);
    if (t < ORBIT_FROM) {
      const p = pulling(t);
      const from = boxModel(lassoG() - 1e-3);
      return mixv(from, [p[0], p[1] + bob, p[2]], smooth((t - lassoG()) / 0.2));
    }
    if (t < LAUNCH) return orbiting(t);
    if (t < AT_SUN) {
      // up and away to the sun under the horizon, faster and faster, on a rising curve
      const u = (t - LAUNCH) / (AT_SUN - LAUNCH), to = round(RISING, sunAt(t), -Math.PI / 2, RING);
      return mixv(orbiting(LAUNCH), to, u * u).map((v, i) => v + (i === 1 ? 14 * Math.sin(u * Math.PI) : 0));
    }
    // two loops round it, a lasso
    if (t < LASSO) return round(RISING, sunAt(t), -Math.PI / 2 + 4 * Math.PI * (t - AT_SUN) / (LASSO - AT_SUN), RING);
    const h = holds(t);
    if (h?.ring) return round(RISING, sunAt(t), -Math.PI / 2 + 2 * Math.PI * (sync.beatAt(t) - sync.beatAt(NOON)), h.ring);
    if (h?.body === 'sun') return sunPoint(t + h.lead, heldAt(t));
    if (h?.body === 'moon') { const m = moonRaceAt(t + h.lead); return AWAY(SETTING, toward(m.az, m.el)); }
    if (t >= SUNSET && t < MOON_FROM) {
      // it lets the sun go on the horizon, and rises to where the moon will come from
      const u = smooth((t - SUNSET) / (MOON_FROM - SUNSET));
      return mixv(sunPoint(SUNSET, SETTING), WAIT, u).map((v, i) => v + (i === 1 ? 10 * Math.sin(u * Math.PI) : 0));
    }
    if (t >= MOON_TO && t < SETTING.until) {
      // and swoops back to us, to wait just in front of the camera for the rise (from where it let the moon go, a
      // moment of the moon's path ahead of it)
      const m = moonRaceAt(MOON_TO + 0.1), from = AWAY(SETTING, toward(m.az, m.el)), u = smooth((t - MOON_TO) / 0.4);
      return mixv(from, HOME, u).map((v, i) => v + (i === 1 ? bob * u : 0));
    }
    // the rise: just ahead of the camera, leading it up
    return riseView(t).cam.map((c, i) => c + [2.5, 3 + 4 * smooth((t - H.time2.start) / 0.8), -6][i]);
  };

  // --- the camera --------------------------------------------------------------------------------------------------
  // Line 1 in the Cornell box; the camera swung round into the two held shots, each a slow drift; then the rise.
  // (the Cornell box: one still shot from the plaza's west edge, looking east into the box, the mirror back left and the
  // glass front right, as Jensen had them; still, so the paths can be summed)
  const BOX_VIEW = { cam: [138, 7, -151.5], yaw: Math.PI / 2, pitch: -0.06, fov: 1.35, shift: 0 };
  // the rise: from the plaza's north side, up the face of the tower at its corner (x 176 to 184, z -184 to -176),
  // faster and faster with the pitch, out through the murk and the cloud deck into the stars
  const RISE_AT = [178.5, 1.5, -170];
  // The tower carried on up as we rush along its side, reflecting in its windows, dissolving into pixels and dust towards
  // the top: its walls on up to SPIRE.top (real.wgsl's spire), coming apart square by square from SPIRE.apart, each
  // square lit as a pixel before it goes, and the pixels drifting off its walls as dust, thinning into the cloud.
  const SPIRE = { cell: [22, -23], top: 640, apart: 220 };
  const SPIRE_MID = [180, -180];
  const fract = x => x - Math.floor(x);
  const DUST = Array.from({ length: 480 }, (_, i) => {
    const r = k => fract(Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453);
    return { face: i % 4, a: r(1), y: r(2), out: r(3), up: r(4), amber: r(5) > 0.7 };
  });
  const FACE_N = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
  function drawDust(t, draw, rush) {
    const s = t - H.time2.start;
    if (s < 0) return;
    for (const d of DUST) {
      const y = SPIRE.apart + (SPIRE.top + 600 - SPIRE.apart) * d.y + s * (8 + 30 * d.up);
      const k = (y - SPIRE.apart) / (SPIRE.top - SPIRE.apart);
      // (none below where it comes apart; most round its top; thinning above it, into the cloud)
      const shown = smooth(k / 0.25) * (1 - smooth((k - 1.2) / 0.8));
      if (shown <= 0.01) continue;
      const n = FACE_N[d.face], tan = [n[2], 0, -n[0]];
      const off = 4 + d.out * 6 + s * (1 + 3 * d.out);
      const p = [SPIRE_MID[0] + n[0] * off + tan[0] * (d.a - 0.5) * 9, y, SPIRE_MID[1] + n[2] * off + tan[2] * (d.a - 0.5) * 9];
      // (a streak as long as the camera climbs in half a frame, as a film's shutter has it)
      const col = (d.amber ? [1.0, 0.62, 0.12] : [0.08, 1.0, 0.16]).map(c => c * 1.4 * shown);
      draw.seg3(p, [p[0], p[1] + rush * 0.5, p[2]], col, -1.5, false);
    }
  }
  function riseView(t) {
    const u = clamp01((t - H.time2.start) / (end - H.time2.start));
    const y = 1.5 + 2400 * Math.pow(u, 3.2) + 60 * u;
    const pitch = mix(0.25, 1.2, smooth((u - 0.3) / 0.7));
    return { cam: [RISE_AT[0] - 4 * u, y, RISE_AT[2] + 9 * u], yaw: 0.15, pitch, fov: mix(1.2, 1.4, u), shift: 0 };
  }
  function view(t) {
    if (t < start) return null;
    if (t >= H.time2.start) return riseView(t);
    if (t < SWING_TO) {
      if (t < SWING_FROM) return BOX_VIEW;
      const k = smooth((t - SWING_FROM) / (SWING_TO - SWING_FROM));
      return { cam: mixv(BOX_VIEW.cam, RISING.cam, k), yaw: mix(BOX_VIEW.yaw, RISING.yaw[0], k),
        pitch: mix(BOX_VIEW.pitch, RISING.pitch[0], k), fov: mix(BOX_VIEW.fov, RISING.fov, k), shift: 0 };
    }
    // (RISING tilts up with the sun as it's pulled up, in one slow move)
    const ph = heldAt(t);
    const f = ph === RISING ? smooth((t - LASSO) / (NOON - LASSO)) : smooth((t - ph.from) / (ph.until - ph.from));
    return { cam: ph.cam, yaw: mix(ph.yaw[0], ph.yaw[1], f), pitch: mix(ph.pitch[0], ph.pitch[1], f), fov: ph.fov, shift: 0 };
  }

  // --- the sky's controls ------------------------------------------------------------------------------------------
  // Pulled up on "time!" where the frame-time panel was, and let go on the rising "time": the sky's arc from the eastern
  // horizon to the western, the sun on it (and the moon, when it's up) where the hand has set it, and the numbers: the
  // sun's height and heading, and the hour they make (six in the east, noon in the south, six in the west).
  const PANEL = { x: 96, y: 742, w: 610, h: 250 }, ON = H.time1.start, OFF = H.time2.start;
  const shownAt = t => smooth((t - ON) / 0.3) * (1 - smooth((t - OFF) / 0.25));
  const deg = r => (r * 180 / Math.PI);
  function drawControls(t, draw) {
    const shown = shownAt(t);
    if (shown <= 0) return null;
    const { x, w, h } = PANEL, y = PANEL.y + 50 * (1 - smooth((t - ON) / 0.3)) + 60 * smooth((t - OFF) / 0.25);
    const strokes = [], dots = [];
    const box = (x0, y0, x1, y1) => strokes.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]);
    const text = (str, x0, base, cap, right = false) => {
      const L = letters(str, cap), dx = right ? x0 - L.width : x0;
      for (const st of L.strokes) strokes.push(st.map(([a, b]) => [dx + a, base + b]));
    };
    box(x, y, x + w, y + h);
    // (headed TIME, the word it comes up on, now the caption's gone: it's the hour of the day that it sets)
    text(opts.captions ? 'SKY' : 'TIME', x + 24, y + 42, 20);
    const sun = sunAt(t), moon = moonAt(t);
    const hour = ((6 + deg(wrap(sun.az) - EAST) / 15) % 24 + 24) % 24;
    text(`${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor(hour % 1 * 60)).padStart(2, '0')}`, x + w - 24, y + 42, 20, true);
    // the arc: east on the left, west on the right, the horizon its chord
    const cx = x + w / 2, cy = y + 196, r = 130;
    const arc = [];
    for (let k = 0; k <= 48; k++) { const a = Math.PI * k / 48; arc.push([cx - Math.cos(a) * r * 1.6, cy - Math.sin(a) * r]); }
    strokes.push(arc);
    strokes.push([[cx - r * 1.75, cy], [cx + r * 1.75, cy]]);
    text('E', cx - r * 1.75 - 16, cy + 6, 13);
    text('W', cx + r * 1.75 + 4, cy + 6, 13);
    const onArc = (az, el) => {
      // the heading round from east (0) to west (pi) along the arc, the height up from the chord
      const a = clamp01((wrap(az) - EAST) / Math.PI) * Math.PI;
      return [cx - Math.cos(a) * r * 1.6 * Math.cos(Math.max(el, -0.3)), cy - Math.sin(Math.max(el, -0.3)) * r * 1.2];
    };
    dots.push({ at: onArc(sun.az, sun.el), size: 4.5, k: 2.2 });
    if (moon.el > -0.1) dots.push({ at: onArc(moon.az, moon.el), size: 3.2, k: 1.2 });
    const up = sun.el < -0.05 && moon.el > -0.05 ? ['MOON', moon] : ['SUN', sun];
    text(`${up[0]}  ALT ${deg(up[1].el).toFixed(1)}  AZ ${deg(wrap(up[1].az)).toFixed(1)}`, x + 24, y + 236, 15);
    // written by the beam
    let total = 0;
    for (const st of strokes) for (let i = 1; i < st.length; i++) total += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]);
    let left = total * smooth((t - ON) / 0.4);
    const col = MODEL_GREEN.map(c => c * 1.1 * shown);
    for (const st of strokes) for (let i = 1; i < st.length && left > 0; i++) {
      const [ax, ay] = st[i - 1], [bx, by] = st[i], len = Math.hypot(bx - ax, by - ay), f = Math.min(1, left / Math.max(len, 1e-6));
      draw.seg(ax, ay, ax + (bx - ax) * f, ay + (by - ay) * f, ...col, 1.3);
      left -= len;
    }
    if (left > 0) for (const d of dots) draw.seg(...d.at, ...d.at, ...MODEL_GREEN.map(c => c * d.k * shown), d.size);
    return { panel: [x - 14, y - 14, x + w + 14, y + h + 14], panelDim: 0.85 * shown };
  }

  // --- "make it real", path traced (the variant) ------------------------------------------------------------------
  // A stage a "make", each with more of the light's ways in it. First, as the box goes up, the light straight from the
  // floods (soft shadows: they are lamps of a size); then the lamp, its light alone, straight; then on the crash a bounce
  // more, and the photons through the glass (its caustic on the floor); then, the walls down, the last frame traced held
  // and handed back.
  // (Each 8 x 8 tile of samples gets a path every other frame, in turn: at 4K on this laptop the paths cost about twice
  // what a frame has. A third bounce in the wide shot costs 3 ms more again.)
  // The noise, which has to clear, or it reads as accidental, a bug. The sum starts again only where the light does,
  // when the lamp comes on: on the crash the bounced light grows into the lamp's sum instead, filling the box, where a
  // sum started again came as a burst of grain that took a second to clear. While the box goes up its light is the
  // floods' alone: a path's look round for the city's glow, finding a neon tube one time in many, came as coloured
  // specks.
  const KEEP = 32;                                   // the most frames the sum keeps
  // each stage's sum (a new epoch starts it again), how often a light may bounce, the photons through the glass, how
  // often each tile of samples gets a path, and the most frames its sum keeps (short while the glass slides back, or
  // its shadow smears; longer once all is still, so the noise clears further; and the bounced light comes in a little
  // quicker at first). At 4K on this laptop a third bounce in the box cost 9 ms more: by then paths leave by its open
  // front, and the few that walk the city keep the rest waiting.
  const STAGES = [
    { at: H.make1.start, epoch: 0, bounces: 1, photons: 0, every: 2, direct: true },       // the box going up, in the floods' light
    { at: H.it1.start, epoch: 0, bounces: 1, photons: 0, every: 2, direct: true, matteEvery: true, keep: 12 }, // (rising)
    { at: H.real1.start, epoch: 1, bounces: 1, photons: 0, every: 2, keep: 16, matteEvery: true }, // the lamp: its light alone, straight
    { at: ORBIT_FROM - 0.1, epoch: 1, bounces: 1, photons: 0, every: 2, keep: 64 },        // (the glass in its place)
    { at: H.real2.start, epoch: 1, bounces: 2, photons: 1 << 18, every: 2, keep: 32 },     // bounced, and through the glass
    { at: H.real2.start + 0.6, epoch: 1, bounces: 2, photons: 1 << 18, every: 2, keep: 64 },
    { at: H.make3.start, epoch: 1, bounces: 2, photons: 1 << 18, every: 4, keep: 64 },     // falling open (the same sum)
    { at: HAND_FROM, epoch: 1, bounces: 2, photons: 1 << 18, every: 4, keep: 64, hold: true }, // handed back: none traced
  ];
  const stageAt = t => (t >= start && t < HAND_TO ? STAGES.findLast(st => t >= st.at) : null);
  // the frames in the sum, counted as the renderer counts them (it starts again on a new epoch, or when the clock jumps)
  let summed = 0, summedEpoch = null, summedT = -1;
  function count(t, st) {
    if (st?.epoch !== summedEpoch || t < summedT || t - summedT > 0.25) summed = 0;
    summedEpoch = st?.epoch; summedT = t;
    return st ? (st.hold ? summed : ++summed) : 0;
  }

  // The box: 22 units across and deep round the spheres, 15 high, open towards the camera (x0), a lamp 5.5 across.
  // The Model throws its rectangle on "Make" (by "it"); the walls rise out of it with the Model up a corner and across
  // the ceiling to the lamp, which comes on on "real"; they fall open on the third "make", its floor's white draining
  // away with them, and it's gone on "real".
  const BOX = { x0: 150, x1: 172, z0: -162.5, z1: -140.5, height: 15, lamp: 5.5, bright: 14 };
  const RECT_END = H.it1.start, RISE_END = H.real1.start - 0.08;
  const DRAIN_FROM = H.make3.start + 0.08, DRAIN_TO = FALL_END + 0.02;
  // The words in the box: "MAKE IT REAL" as solid letters, each stroke of the beam's own face a white rod, hung in a line
  // in front of the back wall over the spheres, a word as it's sung the first time; traced with the rest of the box
  // (path.wgsl's lettersHit), so the lamp throws their shadows, the mirror shows them, the bounced light colours them,
  // and they're left standing in the plaza as the walls fall away: rendered as part of the scene, not flat text laid on
  // it after. The caption keeps only the "time!".
  const BOX_SAID = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => w(0, i));
  const boxLine = () => {
    const WIDE = 14, words = ['MAKE', 'IT', 'REAL'], space = letters(' ', 1).width;
    const width1 = words.reduce((n, x) => n + letters(x, 1).width, 0) + 2 * space, cap = WIDE / width1;
    let x = (BOX.z1 - BOX.z0 - WIDE) / 2 + (opts.boxShift ?? (opts.boxNeon === false ? 0 : 3.5)), lo = Infinity, hi = -Infinity;
    const segs = [], ends = [], spans = [];
    for (const word of words) {
      const { strokes, width } = letters(word, cap);
      let a = Infinity, b = -Infinity;
      for (const st of strokes) for (let i = 1; i < st.length; i++) {
        segs.push([x + st[i - 1][0], st[i - 1][1], x + st[i][0], st[i][1]]);
        lo = Math.min(lo, st[i - 1][1], st[i][1]); hi = Math.max(hi, st[i - 1][1], st[i][1]);
        a = Math.min(a, x + st[i - 1][0], x + st[i][0]); b = Math.max(b, x + st[i - 1][0], x + st[i][0]);
      }
      ends.push(segs.length);
      spans.push([a, b]);
      x += width + space * cap;
    }
    // (the face's y runs down: each line from its foot up, its height the capitals'; a point is tested against the strokes
    // of the word it's over, the gaps between them halved)
    return { segs: new Float32Array(segs.flatMap(([x0, y0, x1, y1]) => [x0, hi - y0, x1, hi - y1])), ends, height: hi - lo,
      cut: [(spans[0][1] + spans[1][0]) / 2, (spans[1][1] + spans[2][0]) / 2, spans[0][0], spans[2][1]],
      radius: cap * (opts.boxR ?? 0.11), x: BOX.x1 - 0.8, foot: opts.boxFoot ?? (opts.boxNeon === false ? 8.2 : 4.5) };
  };
  // (laid out again only when the opts that place it change: they're for trials, set after the scene is made)
  let lineKey = null, BOX_LINE = null;
  const lineNow = () => {
    const key = [opts.boxR, opts.boxFoot, opts.boxShift, opts.boxNeon].join();
    if (key !== lineKey) { lineKey = key; BOX_LINE = boxLine(); }
    return BOX_LINE;
  };
  // As neon tubes, emissive: each word's tubes strike as it's sung, with a stutter, and stay lit; their light on the
  // walls and the floor worked out exactly (path.wgsl's neonLight). Lower than the rods hung, and further right, so
  // "REAL" is half behind the glass ball's top and the ball refracts the line below, upside down, as a lens does; mounted
  // on the back wall, they fall open with it. In the Model's green. (opts.boxNeon false: the white rods, as first built;
  // boxFoot, boxShift, boxR, boxNeonK, boxNeonCol, boxGlow, for trials)
  // (the Model's own green, and dim: a paler green, or brighter, ran to white on film's curve, washed out; its light on
  // the walls twice what the tubes show)
  const neon = () => (opts.boxNeonCol ?? MODEL_GREEN).map(c => c * (opts.boxNeonK ?? 0.6));
  const flick = k => { const x = Math.sin(k * 91.7) * 43758.5453; return x - Math.floor(x); };
  const struck = (t, w, k) => { const u = t - w.start; return u <= 0 ? 0 : u > 0.18 ? 1 : flick(Math.floor(t * 40) + 13 * k) > 0.4 ? 1 : 0.15; };
  const boxAt = t => ({ ...BOX, rise: smooth((t - RECT_END) / (RISE_END - RECT_END)), on: t >= H.real1.start ? 1 : 0,
    open: smooth((t - H.make3.start) / (FALL_END - H.make3.start)), drain: clamp01((t - DRAIN_FROM) / (DRAIN_TO - DRAIN_FROM)),
    words: { ...lineNow(), shown: opts.boxWords === false ? 0 : BOX_SAID.slice(0, 3).filter(x => t >= x.start).length,   // (opts.boxWords false: none, for timing)
      ...(opts.boxNeon === false ? {} : { neon: neon(), glow: opts.boxGlow ?? 2, lit: BOX_SAID.slice(0, 3).map((w, k) => struck(t, w, k)), reach: opts.boxReach ?? 4 }) } });
  // The plaza paved, more like a city's and good in the rain: Whitted's checkerboard gives way to granite flagstones as
  // the box comes down, the box's floor draining to them from its walls in and the stone spreading out from them over
  // the rest of the plaza, a square at a time (real.wgsl's flagstone). How far it has reached from the box's middle, each
  // way (the box is 11 either side; the plaza's corners 25 off).
  const BOX_MID = [(BOX.x0 + BOX.x1) / 2, (BOX.z0 + BOX.z1) / 2];
  const pavingAt = t => (t < DRAIN_FROM || t >= end ? undefined
    : { reach: t >= DRAIN_TO ? 1e4 : 14 + 16 * (t - DRAIN_FROM) / (DRAIN_TO - DRAIN_FROM), from: BOX_MID });
  const inBox = t => t >= start && t < H.real3.start;
  // its floor's corners, the way round the Model throws them: back right (the green side), back left, front left, front
  // right, and back
  const CORNERS = [[BOX.x1, BOX.z1], [BOX.x1, BOX.z0], [BOX.x0, BOX.z0], [BOX.x0, BOX.z1], [BOX.x1, BOX.z1]];
  const rectAt = u => {
    const e = Math.min(3, Math.floor(u * 4)), f = u * 4 - e, a = CORNERS[e], b = CORNERS[e + 1];
    return [a[0] + (b[0] - a[0]) * f, 0.35, a[1] + (b[1] - a[1]) * f];
  };
  const LAMP_AT = [(BOX.x0 + BOX.x1) / 2, BOX.height - 0.7, (BOX.z0 + BOX.z1) / 2];
  const UP_AT = [BOX.x1 - 0.4, 0, BOX.z1 - 0.4];
  function boxModel(t) {
    if (t < RECT_END) {
      const u = clamp01((t - start) / (RECT_END - start));
      return mixv(verse2.model(verse2.end - 1e-3), rectAt(u), smooth((t - start) / 0.06));
    }
    const top = [UP_AT[0], BOX.height - 0.5, UP_AT[2]];
    if (t < RISE_END) return [UP_AT[0], Math.max(0.35, boxAt(t).rise * BOX.height - 0.5), UP_AT[2]];
    if (t < H.real1.start) return mixv(top, LAMP_AT, smooth((t - RISE_END) / (H.real1.start - RISE_END)));
    return mixv(LAMP_AT, pulling(lassoG()), smooth((t - H.real1.start) / (lassoG() - H.real1.start)));
  }
  // its edges as the Model draws them, the beam's lines, gone once the lamp is on
  function drawBoxWire(t, draw) {
    if (!inBox(t) || t >= H.real1.start + 0.3 || opts.hideModel) return;
    const col = MODEL_GREEN.map(c => c * 1.3 * (1 - smooth((t - H.real1.start) / 0.3)));
    const u = clamp01((t - start) / (RECT_END - start)) * 4;
    for (let e = 0; e < 4; e++) {
      const f = clamp01(u - e);
      if (f <= 0) break;
      const a = CORNERS[e], b = CORNERS[e + 1];
      draw.seg3([a[0], 0.05, a[1]], [a[0] + (b[0] - a[0]) * f, 0.05, a[1] + (b[1] - a[1]) * f], col, -1.4, true);
    }
    const r = boxAt(t).rise * BOX.height;
    if (r <= 0.01) return;
    for (let e = 0; e < 4; e++) {
      const a = CORNERS[e], b = CORNERS[e + 1];
      draw.seg3([a[0], 0, a[1]], [a[0], r, a[1]], col, -1.4, true);
      draw.seg3([a[0], r, a[1]], [b[0], r, b[1]], col, -1.4, true);
    }
  }
  // The panel, where the sky's controls come up on "time!": the renderer's own numbers, read each frame.
  function drawPathPanel(t, draw, st, n) {
    if (!st) return null;
    // (on the hand-back the beam takes it down again, the way it wrote it)
    const shown = smooth((t - start) / 0.3) * (st.hold ? handAt(t) : 1);
    const { x, y, w, h } = PANEL;
    const strokes = [];
    const box = (x0, y0, x1, y1) => strokes.push([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]);
    const text = (str, x0, base, cap, right = false) => {
      const L = letters(str, cap), dx = right ? x0 - L.width : x0;
      for (const sk of L.strokes) strokes.push(sk.map(([a, b]) => [dx + a, base + b]));
    };
    const s = draw.stats();
    box(x, y, x + w, y + h);
    text('PATH TRACED', x + 24, y + 42, 20);
    text(`GPU ${(s.gpuMs || 0).toFixed(1)} MS`, x + w - 24, y + 42, 20, true);
    text(`BOUNCES ${st.bounces}`, x + 24, y + 92, 15);
    text(`FRAMES SUMMED ${Math.min(n, st.keep ?? KEEP)}`, x + w - 24, y + 92, 15, true);
    text(`${((s.w >> 1) * (s.h >> 1) / st.every / 1e6).toFixed(2)}M PATHS A FRAME`, x + 24, y + 134, 15);
    if (st.photons) text(`${(3 * st.photons / 1e6).toFixed(2)}M PHOTONS THROUGH THE GLASS`, x + 24, y + 174, 15);
    // the noise: the sum's error, falling as one over the square root of the paths in it
    const noise = 1 / Math.sqrt(Math.max(1, Math.min(n, st.keep ?? KEEP) / st.every));
    text('NOISE', x + 24, y + 228, 15);
    const bx = x + 118, bw = w - 142;
    strokes.push([[bx, y + 221], [bx + bw * noise, y + 221]]);
    let total = 0;
    for (const sk of strokes) for (let i = 1; i < sk.length; i++) total += Math.hypot(sk[i][0] - sk[i - 1][0], sk[i][1] - sk[i - 1][1]);
    let left = total * smooth((t - start) / 0.4) * (st.hold ? handAt(t) : 1);
    const col = MODEL_GREEN.map(c => c * 1.1 * smooth((t - start) / 0.3));
    for (const sk of strokes) for (let i = 1; i < sk.length && left > 0; i++) {
      const [ax, ay] = sk[i - 1], [bx2, by] = sk[i], len = Math.hypot(bx2 - ax, by - ay), f = Math.min(1, left / Math.max(len, 1e-6));
      draw.seg(ax, ay, ax + (bx2 - ax) * f, ay + (by - ay) * f, ...col, 1.3);
      left -= len;
    }
    return { panel: [x - 14, y - 14, x + w + 14, y + h + 14], panelDim: 0.85 * shown };
  }

  // --- the lyric, set in type as hook 1's was, so the hooks rhyme -----------------------------------------------
  // A phrase at a time, each "make it real" replacing the last; the rising "time" grows an I for each syllable sung.
  const lines = [0, 1].map(i => sync.section('Hook', 1).lines[i].words);
  const phrases = lines.flatMap(ws => [ws.slice(0, 3), ws.slice(3, 6), ws.slice(6)]);
  const shown = text => text.toUpperCase().replace(/[^A-Z!]/g, '');
  // (Off, as hook 1's: the singing carries the repeats; opts.captions brings it back.)
  function lyric(t, draw) {
    if (!opts.captions || t < start || t >= end) return;
    const phrase = phrases.findLast(p => t >= p[0].start);
    const words = phrase.filter(w => t >= w.start && shown(w.text) && !BOX_SAID.includes(w));
    const texts = words.map(w => {
      if (w !== H.time2) return shown(w.text);
      const n = eyes.filter(e => t >= e).length;
      return 'TI' + 'I'.repeat(Math.max(0, n - 1)) + 'ME!';
    });
    const size = 40, track = 0.2, space = draw.typeWidth(' ', size, track) + size * 0.25;
    const widths = texts.map(s => draw.typeWidth(s, size, track));
    let x = 960 - (widths.reduce((a, b) => a + b, 0) + space * (texts.length - 1)) / 2;
    words.forEach((w, i) => {
      draw.type({ text: texts[i], x, y: 1006, cap: size, tracking: track, color: [1, 0.97, 0.93], alpha: smooth((t - w.start) / 0.09) });
      x += widths[i] + space;
    });
  }


  return {
    H, start, end, view, model, sunAt,
    // (a still of the box's version draws every frame from where its sum began, as the player has it)
    warmFrom: t => { const st = stageAt(t); return st ? STAGES.find(x => x.epoch === st.epoch).at : null; },
    // (verse 3 carries on from the rise with hook 2's last moment, t just before its end, under a camera and a Model of
    // its own: o.view and o.model, each of the song's time o.now)
    frame(t, draw, o = {}) {
      const viewOf = o.view || view, modelOf = o.model || model, now = o.now ?? t;
      // (a long trail while it orbits the glass, so it rings it)
      // (by day the traced picture is exposed for the sun, so the Model's own point, drawn by the beam, is brightened and
      // enlarged with it, to stay the brightest thing in the frame)
      const dayNow = smooth((sunAt(t).el + 0.05) / 0.25);
      // (its trail reaches back no further than the cut that began this shot)
      const cut = [start, SETTING.from, H.time2.start].filter(c => c <= t).pop();
      const traced = o.model ? modelOf : tt => model(Math.max(tt, cut));
      // (o.bare: the city alone as it stands at t, for the ending's window: no Model, no box, no panels, nothing traced)
      const bare = !!o.bare;
      const base = verse2.frame(verse2.end - 1e-3, draw, { now, view: viewOf, model: traced, panel: false, bare,
        trail: o.trail ?? ((t >= ORBIT_FROM && t < LAUNCH) || t < lassoG() + 0.15 ? 30 : inSky(t) ? { n: 70, dt: 0.015 } : 8),
        emph: o.emph ?? 1 + 1.6 * dayNow, floods: o.floods ?? !(inBox(t) && t >= H.real1.start) });
      if (!bare) drawBoxWire(t, draw);
      // its hold on the glass as it pulls it back
      if (t >= lassoG() && t < ORBIT_FROM && !opts.hideModel && !bare) {
        const m = model(t), g = glassAt(t), k = smooth((t - lassoG()) / 0.15) * (1 - smooth((t - ORBIT_FROM + 0.15) / 0.15));
        draw.seg3(m, g.map((v, i) => v + AX[i] * 0.0), MODEL_GREEN.map(c => c * 1.6 * k), -1.6, false);
      }
      const st = bare ? null : stageAt(t), n = count(t, st);
      const panel = bare ? null : drawPathPanel(t, draw, st, n) || drawControls(t, draw);
      // the Model's hold on what it carries: its beam from its point to the sun or the moon
      const h = holds(t);
      if (h && !opts.hideModel && !bare) {
        const m = model(t), sh = heldAt(t);
        const sp = h.body === 'sun' ? sunPoint(t, sh) : (mm => AWAY(SETTING, toward(mm.az, mm.el)))(moonRaceAt(t));
        const d = sp.map((v, i) => v - m[i]), L = Math.hypot(...d);
        const k = (h.body === 'moon' ? 1 : smooth((t - LASSO + 0.15) / 0.2)) * (1 + 1.4 * dayNow);
        for (let j = 0; j < 12; j++) {
          const a = m.map((v, i) => v + d[i] * j / 12), b = m.map((v, i) => v + d[i] * (j + 1) / 12);
          if (L > 0.5) draw.seg3(a, b, MODEL_GREEN.map(c => c * 2.2 * k * (1 - 0.5 * j / 12)), -1.8, false);
        }
      }
      // the spire and its dust in the rise (not under another scene's camera: verse 3's die)
      const rising = t >= H.time2.start && !o.view;
      const rush = rising ? riseView(t).cam[1] - riseView(t - 1 / 60).cam[1] : 0;
      if (rising) drawDust(t, draw, rush);
      if (o.lyric !== false && !bare) lyric(t, draw);
      const sun = sunAt(t), moon = moonAt(t);
      const day = smooth((sun.el + 0.05) / 0.25);                  // 0 at night, 1 once the sun is well up
      const clear = smooth((t - LASSO + 0.2) / 0.6) * (1 - smooth((t - H.time2.start - 0.3) / 0.8));
      const moonlit = (1 - day) * smooth((moon.el + 0.05) / 0.2);
      const v2 = base.verse2, wh = v2.whitted, k = apart(t);
      const glass = [...glassAt(t), verse2.GLASS[3]];
      const lightDir = moonlit > day ? toward(moon.az, moon.el) : toward(sun.az, sun.el);
      return { ...base,
        sun: lightDir, sunPower: moonlit > day ? 0.4 : 20, moon: moonlit > day ? 1 : 0,
        // exposed for whichever light is up: the night's, the moon's, the day's
        exposure: mix(base.exposure, 0.4, day) * (t > SUNSET && t < H.time2.start ? 1.6 : 1), sunSize: 0.014,
        lights: mix(1, 0.25, day),
        // (in the box the Model's own light is a small one beside the lamp's; the smog stays outside)
        verse2: { ...v2, power: v2.power && (inBox(t) ? 8 : 24), puddles: 0.35,
          whitted: { ...wh, glass: [...glass.slice(0, 3), wh.glass[3]], orbs: [1 - k, wh.orbs[1], wh.orbs[2], 0] },
          // (once the Model has the sun the smog above the towers clears to the sky, and the smog in the streets thins,
          // through dusk until it lets go for the rise)
          murk: v2.murk.map((m, i) => (i === 0 ? m * mix(1, 0.4, clear) : i === 1 ? m * mix(1, 0.02, clear) : m) * (i < 2 && inBox(t) ? 0.1 : 1)) },
        // the racing moon's disc, and the sun's lens flare where it's in the frame (final.wgsl: only if it's seen)
        moonDisc: racing(t) ? [...(m => toward(m.az, m.el))(moonRaceAt(t)), 0.03] : [0, 0, 0, 0],
        moonSun: (() => { const m = (mm => toward(mm.az, mm.el))(moonRaceAt(t)), s = toward(sun.az, sun.el); return [...s, phaseOf(m, s)]; })(),
        flare: (() => { const p = project(viewOf(now), toward(sun.az, sun.el)); return p && sun.el > -0.03 ? [...p, 1] : [0, 0, 0]; })(),
        handBack: st?.hold ? handAt(t) : 0, paving: pavingAt(t),
        spire: rising ? SPIRE : undefined, rush,
        path: st && !st.hold ? { on: true, bounces: st.bounces, epoch: st.epoch, keep: st.keep ?? KEEP, photons: st.photons, every: opts.ptEvery ?? st.every ?? 1,
          debug: (opts.ptDebug ?? 0) | (st.direct ? 4 : 0) | (st.matteEvery ? 16 : 0),
          box: inBox(t) ? boxAt(t) : undefined,
          ...(opts.ptBounces ? { bounces: opts.ptBounces } : {}) } : undefined,
        ...(panel ? { panel } : { panel: undefined }) };
    },
  };
}
