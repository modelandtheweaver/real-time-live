// What the sky and the real city share: the world's uniform, and how the sky's table is laid out.
//
// The world: x across the raster's picture, z down it, y up; one unit is one raster pixel of the map (about three
// metres, a storey). Each block of the map is a building as tall as the block's brightness, as in the voxel shot.

struct Real {
  cam: vec4f,     // position (x, y, z), pad
  view: vec4f,    // yaw (0 looks towards -z, up the picture), pitch, horizontal field of view (radians), and the lens's
                  // vertical shift (a shift lens: the horizon above or below the middle with the verticals kept straight)
  map: vec4f,     // block size, map width, map height, height per brightness level
  sun: vec4f,     // the direction to the sun, and its strength
  env: vec4f,     // exposure, haze (per unit), the city's lights (0..1, as night falls), the clock (seconds, for the traffic)
  misc: vec4f,    // rise (0..1 of the heights), pad, street half-width, reflections traced (0 or 1)
  lens: vec4f,    // the ground's wetness (0..1), sun disc size, focus distance, and 1 when the light is the moon (the
                  // same sky, faint, its disc grey, the stars out)
  tube: vec4f,    // the raster rows the picture digitised for the tube may cover (the lyric's strip below stays dark);
                  // y, z: how far ahead of the camera the window of blocks worked out once a frame stands (shadow.wgsl)
  // verse 2: the Model come down into the city, and the city rebuilt round it a technique at a time (real.wgsl)
  model: vec4f,   // the Model: where it is, and its light's power (0: not in the world)
  modelCol: vec4f,// its colour, and the time (the song's)
  ring: vec4f,    // where it landed (x, z), how fast each wave spreads from there (units a second), the wave front's width
  waves: vec4f,   // when each wave sets off: vertex, normal, texture, fog (song seconds; a wave not yet sent is far off)
  fog: vec4f,     // the fog: its density (per unit), the height of its top, its own colour's level, and how much of
                  // the Model's light it scatters
  fill: vec4f,    // the old pipeline's lamp: the direction towards it, and its strength
  look2: vec4f,   // x: how long the test checker shows before the windows come (seconds); y: how much of the wet road
                  // is puddle, a mirror (0..1; the rest is wet asphalt, its reflections blurred and drawn out); z: the
                  // rain's streaks against their length at the song's own pace, less 1 (the build's clock: -1 hangs
                  // them as beads); w: the world's time from which the rooms' lights go on and off with its clock (the
                  // build's time-lapse; 0: they stay as they are)
  win: vec4f,     // the beam's window of the map (worldBeam): its middle (x, z, in blocks), 1 to draw what the waves
                  // leave of the buildings there (0: only the scene's own), and how many lines the scene sent
  // verse 2's second line
  line2: vec4f,   // the depth buffer shown (0..1, "buffer"), the rain (0..1), when the road starts to go wet ("gloss"),
                  // when the towers start to turn to glass ("alpha"; song seconds)
  from2: vec4f,   // where the Model was then: the wet's wave (x, z), the glass's (x, z)
  // verse 2's third line
  line3: vec4f,   // when the lights come back on ("shader"; song seconds), from where (x, z), and 1 for the neon city
  murk: vec4f,    // the dystopia's smog: its density low down and in the layer above, how bright the city lights it, and
                  // where the layer starts (units up)
  // verse 2's third and fourth lines: Whitted's picture (1980) in the plaza where the canyon opens
  orbA: vec4f,    // the glass sphere: its centre, and its radius (0: none)
  orbB: vec4f,    // the mirror sphere
  plaza: vec4f,   // the plaza, no buildings in it and a checkerboard for its floor: x0, z0, x1, z1 (x0 >= x1: none)
  rays: vec4f,    // "raytrace": when the Model's burst of rays sets off (song seconds), and from where
  orbs: vec4f,    // x: how much the glass sphere is a mirror too (0..1, for "it doesn't end"); y: the rays' speed (units a
                  // second); z: the plaza's neon, calmed; w: the glass sphere's refractive index (0: glass's, 1.5; the
                  // build's raindrop, water's)
  glitch: vec4f,  // behind the curtain: how torn the frame is (0..1; 1: every band), the tear's pattern (a new one each hit);
                  // z: the build's time-lapse, the world's seconds a long exposure of the cars' lights has seen; w: pad
  moonDisc: vec4f,// a moon in the sky beside the sun (hook 2's dusk): its direction, and its radius (radians; 0: none)
  // hook 2's "make it real": the frame path traced (path.wgsl)
  path: vec4f,    // x: 1 when the frame is path traced; y: how many times the light may bounce (1: direct light only);
                  // z: the sum's epoch (a new one at each cut and each "make": the sum starts again); w: the frame's
                  // number (the random numbers' seed)
  path2: vec4f,   // x: the most frames the sum keeps (older ones fade, so what moves isn't smeared for long); y: photons
                  // from each light through the glass a frame (0: no caustics); z: switches (4: the light straight
                  // from the lamps alone; 16: a matte path for every sample every frame; 1, 2, 8: for debugging); w:
                  // one sample in how many gets a path each frame (1, 2 or 4: in turn, where paths cost more than a
                  // frame has)
  // hook 2's Cornell box (path.wgsl), round Whitted's spheres: open at x0 (the camera's side)
  box0: vec4f,    // x0, the walls' height, z0, the lamp's size (a square in the ceiling's middle)
  box1: vec4f,    // x1, how bright the lamp is (radiance), z1, 1 while the box stands (0: none)
  box2: vec4f,    // how far the walls have risen (0..1), the lamp on (0..1), how far they've fallen open (0..1), how far
                  // the floor's white has drained back to the checkerboard (0..1)
  // verse 3's die (city.wgsl, real.wgsl): the city's grid made a chip's, a die each time the map repeats
  die: vec4f,     // x: how far the die has spread from where the Model landed (units; 0: none), y, z: from where, w: 1
                  // to skip the light's shadows and the sky's occlusion (from high above, too small to see)
  dieLit: vec4f,  // the seconds since: x the first CPU's transistors began to rise, y the towers began to stack ("GPU"),
                  // z the weave began ("TPU"); negative: not yet. w: the clock
  // hook 2's hand-back from the path traced picture to the city's own light
  hand: vec4f,    // x: how much of the frame is the last path traced frame, held (1: all of it; 0: none), as the city's
                  // own light takes over from it; y: how far the flagstones have spread over the plaza (units each
                  // way; 0: the checkerboard), from (z, w)
  moonSun: vec4f, // the moon's phase (hook 2's dusk on): towards the sun, as it lights the moon's disc, and the angle at
                  // the moon between the sun and us (radians; pi: a new moon)
  // hook 2's rise: the tower at the plaza's corner carried on up, coming apart towards its top
  spire: vec4f,   // x, z: the tower's cell; y: the spire's top (units up; 0: none); w: how high it starts to come apart
  rush: vec4f,    // x: how far the camera climbs in a frame (units), so the walls it rushes past blur up and down as a
                  // film's would; z: the city pass's parts switched off, for timing (facade.wgsl's off()); y, w: free
  maps: vec4f,    // the heights' and the shadow's maps (shadow.wgsl): their size in texels (x, z); z: the camera's rays
                  // drawn, not walked (land.wgsl); w: from above the roofs (land.wgsl's landFill)
  // the drop: the city dancing on the bass (real.wgsl's danceLift)
  dance: vec4f,   // x: how much (0: still), y: how fast the bass spreads out from the Model (units a second), z: how far
                  // it carries (units), w: the envelope's sample spacing (seconds)
  danceAt: vec4f, // where it spreads from (x, z), pad, and the most it lifts anything this frame (units, for top())
  danceEnv: array<vec4f, 16>, // the bass's envelope, a sample every dance.w seconds back from now, the newest first
  // the drop's city of cities (real.wgsl's tracePortal): on one tower's roof the city again, smaller, and on its roof...
  portal: vec4f,  // the fixed point the levels shrink towards (x, y, z), and how much smaller each level is (0: none)
  portal2: vec4f, // the tower's block (x, z), half its lot's width, and the top of the box over its roof the next level
                  // stands in
  portal3: vec4f, // x: how many levels the camera has fallen through (the bigger cities round its own); y: the tower's roof
                  // (the fixed point is as high over it as makes the smaller city's ground the roof); z: its levels
                  // drawn, not walked (land.wgsl's landPortalVs); w: pad
  rainShift: vec4f, // the rain moved along with the camera (x, y, z): in the city of cities, where the camera is put back
                    // up a level, the rain as a camera falling steadily through it would see it
  glow: vec4f,      // hook 1's launch: the horizon lit behind the skyline in the Model's green (real.wgsl's horizonGlow):
                    // x, which way (an azimuth: 0 towards -z, turning towards +x); y, how bright (0: none); z, w: pad
  // the water drop by the lens traced on its own (real.wgsl's DROP: the build's pause, the cold open), over a box round it
  drop: vec4f,      // the box's corner (frame units), how many rays a frame unit (0: no drop pass), pad
  drop2: vec4f,     // the box in rays across and down; pad
  sweep: vec4f,     // the sun's shadow map: how far each line's shadow eases to this frame's (1: all the way, no history:
                    // shadow.wgsl's sunSweep); pad
  boxInk: vec4f,    // hook 2's words in the Cornell box, solid letters (path.wgsl's lettersHit): x how many words are
                    // up (0: none), y the rods' radius, z where they hang (x), w the line's foot (y)
  boxWords: vec4f,  // where each word's strokes end in boxSegs (x, y, z), and the line's height
  boxCut: vec4f,    // between the words (x: the first and second, y: the second and third), and where the line begins
                    // and ends (z, w): along the box from its z0 side
  boxSegs: array<vec4f, 64>, // the line's strokes, each a rod's axis, from (x, y) to (z, w): along the box from its z0
                    // side, and up from the line's foot
  boxNeon: vec4f,   // the words as neon tubes (path.wgsl's neonLight): rgb the light a lit tube gives off; w how much more of
                    // it reaches the walls than the tubes show (0: white rods)
  boxLit: vec4f,    // how far each word's tubes are lit (x, y, z: 0 dark glass, 1 on), as they strike; w the glow's reach
  // hook 1's time-lapse: TIME in the cloud deck (real.wgsl's cloudWord), its strokes as directions from where it's seen
  skyWord: vec4f,   // x how much of a cloud it is (0: none), y the strokes' half width (radians), z how many strokes, w how
                    // far it has spread (radians more)
  skyWordAt: vec4f, // where it's seen from (x, y, z), and the clock when it formed (w): it drifts with the clouds from there
  skyWordSegs: array<vec4f, 24>, // each stroke from (azimuth, elevation) to (azimuth, elevation), radians
};
@group(0) @binding(1) var<uniform> R: Real;

const PI = 3.14159265;

// The sky's table: azimuth across (0 towards -z, turning towards +x), elevation up the rows, which crowd round the
// horizon where the colour changes fastest; the lowest rows reach 8 degrees below it.
fn skyUV(d: vec3f) -> vec2f {
  let az = atan2(d.x, -d.z);
  let el = asin(clamp(d.y, -1.0, 1.0));
  let s = sign(el) * sqrt(abs(el) / (PI * 0.5));
  return vec2f(fract(az / (2.0 * PI)), clamp((s + 0.3) / 1.3, 0.0, 1.0));
}

fn skyDir(uv: vec2f) -> vec3f {
  let az = uv.x * 2.0 * PI;
  let s = uv.y * 1.3 - 0.3;
  let el = sign(s) * s * s * PI * 0.5;
  return vec3f(sin(az) * cos(el), sin(el), -cos(az) * cos(el));
}

// --- verse 3's die (city.wgsl plans it, real.wgsl shades it) --------------------------------------------------------
// One CPU's block of buildings, 8 x 7, copied 8 x 4 times over the die (a street of two blocks between copies), one die
// each time the plan repeats. Each block rises from a flat etched pad, the transistors becoming buildings, its copy's
// turn ring by ring outward from the first; then from "GPU" it stacks up, a floor at a time, into a tower. Its row and
// column on the die, for the weave ("TPU").
struct DieBlock { inside: bool, h: f32, base: f32, risen: f32, floors: f32, rc: vec2f };
const DIE_FIRST = vec2i(3, 1);                       // the first copy, of the 8 x 4
const DIE_FLOOR = 2.0;                               // a floor's height
fn dieBlockAt(w: vec2i) -> DieBlock {
  var d: DieBlock;
  let k = vec2i((w.x - 1) / 10, (w.y - 1) / 9);
  let at = vec2i(w.x - 1 - k.x * 10, w.y - 1 - k.y * 9);
  d.inside = w.x >= 1 && w.y >= 1 && at.x <= 7 && at.y <= 6 && k.y <= 3;
  if (!d.inside) { return d; }
  d.base = 1.6 + floor(hash(vec2f(at) * 0.37 + vec2f(1.3, 4.1)) * 3.0) * 0.6;   // the same in every copy
  let ring = f32(abs(k.x - DIE_FIRST.x) + abs(k.y - DIE_FIRST.y));
  let delay = hash(vec2f(w) * 0.71 + vec2f(2.0, 0.3)) * 0.12;
  d.risen = select(0.0, smoothstep(0.0, 0.12, R.dieLit.x - ring * 0.075 - delay), R.dieLit.x >= 0.0);
  let most = 4.0 + floor(hash(vec2f(w) * 1.37 + vec2f(5.0, 1.1)) * 9.0);
  d.floors = select(0.0, clamp(floor((R.dieLit.y - delay * 1.5) * 22.0), 0.0, most), R.dieLit.y >= 0.0);
  d.h = mix(0.12, d.base, d.risen) + d.floors * DIE_FLOOR;
  d.rc = vec2f(f32(w.y), f32(w.x));
  return d;
}
