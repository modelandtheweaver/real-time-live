// The morning after the storm, shared by final hook 1 (dawn.js) and final hook 2 (ending.js): the song's own sun from
// first light, the world lit by a sky, and the air as it clears.

import { toward, project } from './hook.js';
import { spline } from './verse2.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;

// The song's sun, from final hook 1's first bar: its rim at the end of the avenue (due east, as at an equinox) on the
// first "Make it real", clear of the city as the first line ends, then climbing slowly through the morning; turning
// south as it climbs, as it does at about 50 degrees north. Final hook 2 takes it on from there.
export function songSun(sync) {
  const fh1 = sync.section('Final Hook', 0), fh2 = sync.section('Final Hook', 1);
  const line1 = fh1.lines[0].words;
  const B0 = sync.bars.findLast(b => b <= line1[0].start + 1e-3);              // final hook 1's first bar line
  const START = sync.bars[sync.bars.findLastIndex(b => b <= fh2.lines[0].words[0].start + 1e-3) - 1];   // final hook 2's
  const EL = spline([{ t: B0 - 0.01, v: [-0.07] }, { t: line1[0].start, v: [-0.016] }, { t: line1[5].end, v: [0.018] },
    { t: B0 + 2 * (sync.bars[1] - sync.bars[0]), v: [0.026] }, { t: START, v: [0.11] }]);
  return t => {
    const el = t < START ? EL(t)[0] : 0.11 + 0.003 * (t - START);
    return { az: Math.PI / 2 + 1.2 * el, el };
  };
}

// A sky laid over the world: the light from whichever is up, exposed for it; the moon's disc, lit from the sun's side.
export function lit(r, sky, v) {
  const s = toward(sky.sun.az, sky.sun.el), m = sky.moon ? toward(sky.moon.az, sky.moon.el) : null;
  const day = smooth((sky.sun.el + 0.05) / 0.25);
  const moonUp = m ? smooth((sky.moon.el + 0.03) / 0.08) : 0;
  // (the sun lights the world while it's up and through the twilight after it; the moon only once the sky's night has
  // begun, the sun 0.08 under the horizon, as real.wgsl's stars and its light pass have it. A moon up beat a low sun by
  // its share of the light: with the sun 4 degrees up, the real sky showed night)
  const lightMoon = moonUp > 0 && sky.sun.el < -0.08;
  const flareAt = project(v, s);
  return { ...r, sun: lightMoon ? m : s, sunPower: lightMoon ? 0.4 * (0.25 + 0.75 * (sky.lit ?? 1)) : 20, moon: lightMoon ? 1 : 0,
    exposure: mix(r.exposure, 0.4, day), sunSize: 0.014, lights: mix(1, 0.25, day),
    moonDisc: m && moonUp > 0 ? [...m, 0.03] : [0, 0, 0, 0], moonSun: [...s, sky.phase ?? 0],
    flare: flareAt && sky.sun.el > -0.03 ? [...flareAt, 1] : [0, 0, 0] };
}

// The morning after the storm: the rain stopped (k, from 0 to 1), the streets still wet, and the smog clearing as the
// sun's up (light, from 0 to 1).
export function clearing(r, k, light) {
  const v2 = r.verse2;
  return { ...r, haze: r.haze * mix(1, 0.5, light), verse2: { ...v2, line2: { ...v2.line2, rain: v2.line2.rain * (1 - k) },
    murk: v2.murk.map((x, i) => (i < 2 ? x * mix(1, 0.25, k) * mix(1, 0.15, light) : x)) } };
}
