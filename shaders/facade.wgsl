// The city pass: the walls as a photograph has them, in detail and variety, every texture aligned. Still one box a
// building, but every wall now a facade of a kind, laid out from its ground floor up in whole storeys and whole bays, so
// no window is ever cut by a roof or a corner:
// - six kinds, the low blocks mostly brick and render, the towers mostly glass, ribbons, stone and concrete, each with
//   its own materials up close (bricks in their bond, stone in courses, board-marked concrete, render);
// - windows set into the wall: the glass back in a recess, its reveals and sill seen from the side, the sun's shadow
//   inside it, a frame and its bars;
// - behind each pane a room, found where the ray carries on through the glass (interior mapping, van Dongen 2008): its
//   floor, ceiling, side walls and back wall, furniture against the wall and a desk or a sofa across it, blinds part
//   way down; lit by day through the window, and at night by its own lamp when it's on; the offices behind the glass
//   towers one floor deep, their ceilings' grids of lights;
// - shop fronts at street level, a lobby in the towers; cornices and string courses, their shadows cast with the sun;
// - weathering: stains run down from every sill, grime low down, the wall's own blotches.
// Each of these only where a pixel is small enough to show it; further off, the same wall as its average.

// What the frame may need (gfx.js specialises the heavy pipelines for each mix of them, FEAT, so a kernel holds only the
// code its moment can use: a smaller kernel keeps more pixels in flight; the all-features ones, made only when they're
// wanted, draw a mix not made yet). Each feature's own check, below and in real.wgsl and path.wgsl, is false without its
// bit. The default, every feature: what the pipelines that aren't specialised (the per-block passes, the drawing of the
// boxes, the world beam) are made with, and the all-features ones. (Written as the bits' OR, not in hex, so none is
// left out: without F_DANCE the drop's blocks stop dancing.)
override FEAT: u32 = F_NEON | F_V2 | F_DIE | F_ORBS | F_BOX | F_PATH | F_SPIRE | F_GLITCH | F_HIGH | F_WET | F_MURK | F_DEBUG
  | F_ROOMS | F_DANCE | F_PORTAL;
const F_NEON = 4u;          // verse 2's neon city
const F_V2 = 8u;            // verse 2's waves rebuilding the city
const F_DIE = 16u;          // verse 3's die
const F_ORBS = 32u;         // Whitted's spheres
const F_BOX = 64u;          // hook 2's Cornell box
const F_PATH = 128u;        // the frame path traced
const F_SPIRE = 256u;       // hook 2's spire
const F_GLITCH = 512u;      // the frame torn
const F_HIGH = 1024u;       // the camera over the cloud deck
const F_WET = 2048u;        // wet streets
const F_MURK = 4096u;       // the dystopia's smog
const F_DEBUG = 8192u;      // the views for checks (opts.cityOff's light and heat map)
const F_ROOMS = 16384u;     // the rooms behind the windows (for timing: opts.cityOff's 524288 leaves them out)
const F_DANCE = 65536u;      // the drop: the city dancing on the bass
const F_PORTAL = 131072u;    // the drop: the city of cities
fn feat(b: u32) -> bool { return (FEAT & b) != 0u; }

// A block's key in the plan (the plan repeats every two copies of the map each way: city.wgsl): what its building is
// like (its facade, its massing, what's on its roof) is the key's, so it's worked out once a frame for the plan
// (massing, below) and read back wherever the block is met.
fn cellKey(c: vec2i) -> vec2i {
  let n = vec2f(grid() * 2);
  return vec2i(vec2f(c) - n * floor(vec2f(c) / n));
}
fn keyIndex(c: vec2i) -> u32 { let w = cellKey(c); return u32(w.y) * 128u + u32(w.x); }

// What the massing pass works out for each block of the plan: x, how many boxes (1 to 3); y, the lowest's top; z, how
// far below the building's top the middle one's is; w, the facade's kind. The second and third boxes' insets from the
// lot (x0, z0, x1, z1). Each thing on the roof: where its middle is, as a share of the top box's footprint (x, z), and
// its half size (x, z: 0, none); and their heights.
struct CellDetail { mass: vec4f, in1: vec4f, in2: vec4f, item: array<vec4f, 4>, itemH: vec4f };
@group(0) @binding(19) var<storage, read> cells: array<CellDetail>;
@group(0) @binding(20) var<storage, read_write> cellsW: array<CellDetail>;
// What the things pass works out for each block of a window round the camera: its trees and cars, at most 24, each
// (x, z, its code: a tree's size and lean below 10, a car's 10 to 15, a street lamp's 20 to 23, a traffic signal's 30;
// its seed), after a first entry holding how many there are. (Grouped by the block's sides, each group's bounds in a
// header, so a ray read only the groups it passed near: no faster, nor in an earlier walk.)
const THINGS_WIN = 80;
const THINGS_PER = 24u;
const THINGS_HEAD = 1u;
@group(0) @binding(21) var<storage, read> things: array<vec4f>;
@group(0) @binding(22) var<storage, read_write> thingsW: array<vec4f>;
// The things the camera can see, listed by the things pass for their drawing (real.wgsl's thingVs): each one's block of
// the window and place in it (block x 32 + slot), after the draw's own four numbers (the indirect draw's: 36 corners,
// how many). Only these drawn, so the drawing costs what's in view, not the window's 150,000 places (0.5 ms at 4K).
struct ThingDraws { corners: u32, count: atomic<u32>, first: u32, firstInstance: u32, ids: array<u32> };
@group(0) @binding(43) var<storage, read_write> thingDraws: ThingDraws;
@group(0) @binding(44) var<storage, read> thingIds: array<u32>;      // (the same list, read by the drawing: ids from 4)
fn thingsOrigin() -> vec2i { return vec2i(floor(R.cam.xz / R.map.x)) - vec2i(THINGS_WIN / 2); }
// a block's first entry in the window (or -1: outside it)
fn thingsBase(c: vec2i) -> i32 {
  let w = c - thingsOrigin();
  if (any(w < vec2i(0)) || any(w >= vec2i(THINGS_WIN))) { return -1; }
  return (w.y * THINGS_WIN + w.x) * i32(THINGS_PER + THINGS_HEAD);
}
// (for checks: parts of the city pass switched off, bit by bit: R.rush.z, the player's opts.cityOff)
fn off(bit: u32) -> bool { return (u32(R.rush.z) & bit) != 0u; }

const BRICK = 0;
const STONE = 1;
const CURTAIN = 2;
const CONCRETE = 3;
const RIBBON = 4;
const RENDER = 5;

struct Facade {
  kind: i32,
  wall: vec3f,       // the wall's colour (a curtain wall's or a ribbon's: its spandrels')
  trim: vec3f,       // sills, lintels, cornices, string courses
  frame: vec3f,      // the windows' frames and bars
  tint: vec3f,       // the glass's
  f0: f32,
  storey: f32,       // a storey's height (units)
  ground: f32,       // the ground floor's
  bay: f32,          // a bay's width, as near as the wall allows (each wall a whole number of them)
  winW: f32,         // a window's share of its bay
  winH: f32,         // and of its storey
  sill: f32,         // how far up its storey a window starts
  recess: f32,       // how deep the glass is set back
  panes: f32,        // panes across a window
  cornice: f32,      // the cornice's height (0: a plain coping)
  roomBays: f32,     // bays to a room (offices: the whole floor)
  depth: f32,        // a room's depth
};

fn pick3(k: f32, a: vec3f, b: vec3f, c: vec3f) -> vec3f { return select(select(c, b, k < 0.66), a, k < 0.33); }

fn facadeOf(c: vec2i, mat: f32, hgt: f32, force: i32) -> Facade {
  let fc = vec2f(cellKey(c));
  let k0 = hash1(fc * 7.3 + 1.1);
  let k1 = hash1(fc * 3.1 + 5.7);
  let k2 = hash1(fc * 5.3 + 2.9);
  let k3 = hash1(fc * 8.9 + 6.1);
  let tall = smoothstep(7.0, 20.0, hgt);
  // the kind: the amber blocks of verse 1's picture warm masonry; the rest by how tall
  var kind = BRICK;
  if (mat > 0.5) { kind = select(BRICK, STONE, k0 < 0.3 + 0.15 * tall); }
  else {
    let x = k0;
    if (x < mix(0.36, 0.22, tall)) { kind = BRICK; }
    else if (x < mix(0.6, 0.27, tall)) { kind = RENDER; }
    else if (x < mix(0.74, 0.5, tall)) { kind = STONE; }
    else if (x < mix(0.86, 0.64, tall)) { kind = CONCRETE; }
    else if (x < mix(0.94, 0.8, tall)) { kind = RIBBON; }
    else { kind = CURTAIN; }
  }
  if (force >= 0) { kind = force; }
  var f: Facade;
  f.kind = kind;
  f.tint = vec3f(0.92, 0.95, 0.96);
  f.f0 = 0.06;
  f.panes = 1.0;
  f.cornice = 0.0;
  f.roomBays = select(1.0, 2.0, k3 < 0.4);
  f.depth = 1.3 + 0.8 * k3;
  let shade = 0.88 + 0.24 * k2;
  if (kind == BRICK) {
    f.wall = pick3(k1, vec3f(0.34, 0.11, 0.06), vec3f(0.26, 0.13, 0.08), vec3f(0.46, 0.36, 0.24)) * shade;
    if (k3 < 0.15) { f.wall = vec3f(0.2, 0.09, 0.06) * shade; }
    f.trim = vec3f(0.52, 0.49, 0.43);
    f.frame = select(vec3f(0.6, 0.6, 0.57), vec3f(0.035, 0.035, 0.035), k2 < 0.35);
    f.storey = 1.0; f.ground = 1.35; f.bay = select(1.0, 1.2, k3 > 0.7);
    f.winW = select(0.4, 0.5, k3 > 0.7); f.winH = 0.56; f.sill = 0.24; f.recess = 0.07; f.panes = 2.0;
    f.cornice = select(0.0, 0.3, k2 > 0.25);
  } else if (kind == STONE) {
    f.wall = pick3(k1, vec3f(0.56, 0.52, 0.45), vec3f(0.5, 0.39, 0.27), vec3f(0.42, 0.41, 0.4)) * shade;
    f.trim = f.wall * 1.06;
    f.frame = vec3f(0.07, 0.055, 0.04);
    f.storey = 1.1; f.ground = 1.6; f.bay = 1.1;
    f.winW = 0.44; f.winH = 0.6; f.sill = 0.22; f.recess = 0.1; f.panes = 2.0;
    f.cornice = 0.4;
    f.roomBays = 2.0; f.depth = 2.0;
  } else if (kind == CURTAIN) {
    f.tint = select(select(vec3f(0.62, 0.78, 0.84), vec3f(0.66, 0.72, 0.8), k1 < 0.55), vec3f(0.78, 0.68, 0.54), k1 > 0.88);
    f.trim = select(vec3f(0.08, 0.085, 0.09), vec3f(0.42, 0.43, 0.44), k2 < 0.5);
    f.wall = f.trim;                               // (the fins' faces and the parapet: metal)
    f.frame = f.trim;
    f.f0 = 0.14;
    f.storey = 1.15; f.ground = 1.9; f.bay = 0.55;
    f.winW = 0.88; f.winH = 1.0; f.sill = 0.0; f.recess = 0.06;
    f.roomBays = 999.0; f.depth = 3.0 + 1.5 * k3;
  } else if (kind == CONCRETE) {
    f.wall = select(vec3f(0.42, 0.41, 0.38), vec3f(0.5, 0.47, 0.41), k1 < 0.4) * shade;
    f.trim = f.wall;
    f.frame = vec3f(0.05, 0.05, 0.055);
    f.storey = 1.05; f.ground = 1.5; f.bay = 0.9;
    f.winW = 0.62; f.winH = 0.56; f.sill = 0.24; f.recess = 0.16;
    f.depth = 1.8;
  } else if (kind == RIBBON) {
    f.wall = pick3(k1, vec3f(0.64, 0.64, 0.62), vec3f(0.3, 0.31, 0.32), vec3f(0.09, 0.09, 0.1)) * shade;
    f.trim = f.wall;
    f.frame = select(vec3f(0.1, 0.1, 0.11), vec3f(0.5, 0.5, 0.5), k2 < 0.3);
    f.tint = select(vec3f(0.75, 0.82, 0.84), vec3f(0.9, 0.93, 0.94), k3 < 0.5);
    f.f0 = 0.1;
    f.storey = 1.1; f.ground = 1.6; f.bay = 0.75;
    f.winW = 0.95; f.winH = 0.5; f.sill = 0.3; f.recess = 0.04;
    f.roomBays = 999.0; f.depth = 3.0 + k3;
  } else {
    f.wall = pick3(k1, vec3f(0.64, 0.57, 0.44), vec3f(0.6, 0.43, 0.25), vec3f(0.68, 0.67, 0.62));
    if (k3 > 0.8) { f.wall = vec3f(0.6, 0.42, 0.36); }
    f.wall *= shade;
    f.trim = vec3f(0.72, 0.71, 0.67);
    f.frame = select(vec3f(0.66, 0.66, 0.63), vec3f(0.05, 0.05, 0.05), k2 < 0.3);
    f.storey = 1.0; f.ground = 1.3; f.bay = 1.0;
    f.winW = 0.42; f.winH = 0.58; f.sill = 0.24; f.recess = 0.06; f.panes = 2.0;
    f.cornice = 0.14;
  }
  return f;
}

// A wall's own surface up close: bricks in stretcher bond in their mortar, stone in courses of blocks, concrete
// board-marked, render smooth; each brick and block a shade of its own. Settles to the wall's average with distance.
fn wallGrain(f: Facade, u: f32, y: f32, fw: f32, seed: f32) -> vec3f {
  if (f.kind == BRICK) {
    let cH = 0.025;
    let bL = 0.075;
    let d = clamp(1.0 - fw / cH, 0.0, 1.0);
    let row = floor(y / cH);
    let x = u / bL + select(0.0, 0.5, fract(row * 0.5) > 0.25);
    let brick = pulses(y / cH, 0.84, fw / cH) * pulses(x, 0.95, fw / bL);
    var tone = 1.0;
    if (d > 0.0) {
      let k = hash1(vec2f(floor(x), row) + seed);
      tone = mix(1.0, select(0.8 + 0.4 * k, 0.62, k < 0.06), d);
    }
    return mix(vec3f(0.42, 0.4, 0.36), f.wall * tone, brick);
  }
  if (f.kind == STONE) {
    let cH = 0.16;
    let d = clamp(1.0 - fw / 0.05, 0.0, 1.0);
    let row = floor(y / cH);
    let x = u / 0.48 + hash1(vec2f(row, seed)) ;
    let block = pulses(y / cH, 0.96, fw / cH) * pulses(x, 0.985, fw / 0.48);
    var tone = 1.0;
    if (d > 0.0) {
      tone = mix(1.0, 0.92 + 0.16 * hash1(vec2f(floor(x), row) + seed), d);
      tone *= 1.0 + (noise(vec2f(u, y) * 40.0) - 0.5) * 0.12 * d * d;
    }
    return mix(f.wall * 0.7, f.wall * tone, block);
  }
  if (f.kind == CONCRETE) {
    let d = clamp(1.0 - fw / 0.03, 0.0, 1.0);
    let board = 1.0 - 0.05 * (1.0 - pulses(y / 0.06, 0.92, fw / 0.06)) * d;
    let grain = 1.0 + (noise(vec2f(u * 30.0, y * 30.0)) - 0.5) * 0.12 * d;
    return f.wall * board * grain;
  }
  if (f.kind == RENDER) {
    let d = clamp(1.0 - fw / 0.05, 0.0, 1.0);
    return f.wall * (1.0 + (noise(vec2f(u, y) * 14.0 + seed) - 0.5) * 0.08 * d);
  }
  return f.wall;
}

// A run of windows, one in each period of a wall: whether a pixel is in an opening, and what of it the ray sees: the
// glass, set `recess` back, or a reveal (a side, or the head or the sill) where the opening's edge hides it. Each a
// share of the pixel, filtered to its footprint; the parallax only where the windows are big enough on screen to show
// it (near: 1). g: where the ray meets the glass, in the window's own coordinates from its middle (units); k: which
// window (the period's number, each way).
struct Win { open: f32, glass: f32, side: f32, tb: f32, g: vec2f, k: vec2f };
fn windows(u: f32, y: f32, P: vec2f, C: vec2f, S: vec2f, off: vec2f, fw: vec2f, near: f32) -> Win {
  let a = (u - C.x) / P.x + 0.5;
  let b = (y - C.y) / P.y + 0.5;
  let on = S / P;
  let fp = fw / P;
  let ox = pulses(a, on.x, fp.x);
  let oy = pulses(b, on.y, fp.y);
  let a2 = a + off.x / P.x;
  let b2 = b + off.y / P.y;
  let ox2 = mix(1.0, pulses(a2, on.x, fp.x), near);
  let oy2 = mix(1.0, pulses(b2, on.y, fp.y), near);
  var w: Win;
  w.open = ox * oy;
  w.glass = w.open * ox2 * oy2;
  w.side = w.open * (1.0 - ox2);
  w.tb = w.open * ox2 * (1.0 - oy2);
  w.g = (fract(vec2f(a2, b2)) - 0.5) * P;
  w.k = floor(vec2f(a2, b2));
  return w;
}

// What a ray through a window sees of the room behind it (interior mapping): the room a box behind the glass (b: its
// x0, x1, floor and ceiling, in the window's coordinates; depth), the ray from where it met the glass (q) going d
// (along, up, in). Its back wall's colour, a bank of furniture against it, a desk or a sofa across the room, the
// floor, the ceiling; lit by `day` through the window (falling off into the room) and by `lamp` from a light in the
// middle of its ceiling (an office's: rows of panels). Up close only (near: how much of its detail shows).
fn roomSeen(q: vec2f, d: vec3f, b: vec4f, depth: f32, id: vec2f, day: vec3f, lamp: vec3f, office: bool, near: f32, fw: f32,
            shop: bool) -> vec3f {
  let dx = select(d.x, 1e-5, abs(d.x) < 1e-5);
  let dy = select(d.y, 1e-5, abs(d.y) < 1e-5);
  let tx = (select(b.x, b.y, dx > 0.0) - q.x) / dx;
  let ty = (select(b.z, b.w, dy > 0.0) - q.y) / dy;
  let tz = depth / max(d.z, 0.05);
  let t = min(min(tx, ty), tz);
  let h = q + d.xy * t;
  let z = d.z * t;
  let k0 = hash1(id * 1.7 + 3.0);
  let k1 = hash1(id * 2.3 + 7.0);
  let k2 = hash1(id * 3.1 + 1.0);
  let hgt = b.w - b.z;
  // the walls a colour of the room's own; offices grey
  var wallC = pick3(k0, vec3f(0.62, 0.58, 0.5), vec3f(0.5, 0.52, 0.5), vec3f(0.6, 0.5, 0.4));
  if (office) { wallC = vec3f(0.45, 0.46, 0.47); }
  var albedo = wallC;
  var emit = vec3f(0.0);
  var nIn = 0.0;                                   // how far into the room the surface is (for the daylight)
  if (t == tz) {
    // the back wall, a bank of furniture against it (cupboards, a sofa, shelves) and now and then a picture
    nIn = depth;
    let rel = vec2f(h.x - b.x, h.y - b.z);
    let fh = hgt * (0.28 + 0.2 * k1);
    let fx0 = (b.y - b.x) * 0.1 * k2;
    let fx1 = (b.y - b.x) * (0.55 + 0.4 * k1);
    if (rel.y < fh && rel.x > fx0 && rel.x < fx1 && !office) { albedo = select(vec3f(0.08, 0.06, 0.05), vec3f(0.25, 0.2, 0.16), k2 > 0.5); }
    if (!office && k0 > 0.5 && abs(rel.y - hgt * 0.62) < hgt * 0.12 && abs(rel.x - (b.y - b.x) * 0.5) < 0.12) { albedo = vec3f(0.12, 0.1, 0.09) + vec3f(0.3, 0.2, 0.1) * k1; }
  } else if (t == ty) {
    nIn = z;
    if (dy < 0.0) {
      albedo = select(select(vec3f(0.22, 0.14, 0.08), vec3f(0.18, 0.18, 0.2), k1 < 0.5), vec3f(0.12, 0.13, 0.15), office);
    } else {
      albedo = vec3f(0.78);
      // the ceiling's lights: one in the room's middle, or an office's rows of panels
      if (office) {
        let g = pulses(h.x / 0.6, 0.35, fw / 0.6) * pulses(z / 0.9, 0.3, fw / max(0.9 * abs(dy), 0.02));
        emit = lamp * g * 4.0;
      } else {
        let c = vec2f(h.x - (b.x + b.y) * 0.5, z - depth * 0.5);
        emit = lamp * 6.0 * exp(-dot(c, c) / 0.006);
      }
    }
  } else {
    // a side wall: a bank of furniture along its foot, and a doorway or a picture partway in
    nIn = z;
    albedo = wallC * 0.8;
    let rel = h.y - b.z;
    if (rel < hgt * (0.22 + 0.15 * k2) && z > depth * 0.25 * k1 && !office) { albedo = select(vec3f(0.1, 0.07, 0.05), vec3f(0.3, 0.24, 0.18), k0 > 0.6); }
    let door = abs(z - depth * (0.4 + 0.4 * k2)) < 0.17 && rel < hgt * 0.78;
    if (door && k1 > 0.5) { albedo = select(vec3f(0.04), vec3f(0.45, 0.32, 0.2), k0 > 0.4); }
  }
  // a shop's walls: shelves of goods, row over row, each stretch of shelf its own colours
  if (shop && !(t == ty)) {
    let along = select(h.x, z, t != tz);
    let row = floor((h.y - b.z) / 0.22);
    let onShelf = step(0.25, h.y - b.z) * step(h.y - b.z, hgt - 0.2);
    let k = hash1(vec2f(floor(along / 0.12), row) + id);
    let goods = pick3(k, vec3f(0.5, 0.12, 0.08), vec3f(0.12, 0.25, 0.45), vec3f(0.7, 0.62, 0.3)) * (0.4 + 0.8 * hash1(vec2f(row, k)));
    let shelf = 1.0 - pulses((h.y - b.z) / 0.22, 0.25, fw / 0.22);
    albedo = mix(albedo, mix(goods, vec3f(0.6), shelf), onShelf);
  }
  // a desk or a sofa across the room, partway in: dark against what's behind it
  let zp = depth * (0.35 + 0.3 * k2);
  let tp = zp / max(d.z, 0.05);
  let yp = q.y + d.y * tp;
  let xp = q.x + d.x * tp;
  if (tp < t && yp < b.z + hgt * (0.26 + 0.08 * k0) && (office || (xp > b.x + 0.15 && xp < b.y - 0.15 && k1 > 0.3))) {
    albedo = select(vec3f(0.06, 0.05, 0.045), vec3f(0.2, 0.2, 0.21), office);
    nIn = zp;
  }
  // the room's light: what comes in at the window, less the further in; its lamp, from its ceiling
  let fall = 1.0 / (1.0 + nIn * nIn * 0.9);
  // (the floor near the window gets the most; the ceiling what the floor throws up)
  let up = select(select(0.4, 0.65, t == ty && dy > 0.0), 1.0, t == ty && dy < 0.0);
  let e = day * (0.3 + 0.7 * fall) * up + lamp * (0.9 + 0.8 / (1.0 + nIn * nIn));
  let col = albedo / PI * e + emit;
  // further off, the room as its average
  let avg = vec3f(0.35) / PI * (day * 0.5 + lamp * 1.1);
  return mix(avg, col, near);
}

// A building's wall, as it is from the city pass on: kind, layout, windows, rooms, trims, weathering. (shade's wall:
// the old walls' code stays for timing, the facades off: opts.cityOff 128.)
fn facadeCore(p: vec3f, n: vec3f, rd: vec3f, h: Hit, fw: f32, fwy: f32, sun: f32, open: f32, refl: vec3f, lights: f32,
              ns: vec3f, fa: Facade) -> vec3f {
  let v = -rd;
  let alongX = abs(n.x) <= 0.5;
  let tg = select(vec3f(0.0, 0.0, 1.0), vec3f(1.0, 0.0, 0.0), alongX);
  let a0 = select(h.lo.z, h.lo.x, alongX);
  let a1 = select(h.hi.z, h.hi.x, alongX);
  let W = a1 - a0;
  let u = select(p.z, p.x, alongX) - a0;
  let y = p.y;
  let Ht = h.h;
  let seed = f32(h.c.x) * 13.0 + f32(h.c.y) * 7.0 + f32(faceIndex(n)) * 3.0;
  let L = sunDir();
  let Ln = dot(L, n);
  let sunOn = sunLight() * sun;

  // the layout: a ground floor, then whole storeys, then the parapet (no shallower than minPar)
  let minPar = select(0.3, 0.55, fa.cornice > 0.0);
  var g0 = fa.ground;
  var nst = floor((Ht - g0 - minPar) / fa.storey);
  if (nst < 1.0) { nst = 0.0; g0 = max(Ht - minPar, min(Ht * 0.8, 0.9)); }
  let topY = g0 + nst * fa.storey;
  let nb = max(1.0, round(W / fa.bay));
  let bay = W / nb;

  // the ray in the wall's own terms: along it, up, and in
  let ra = dot(rd, tg);
  let rn = max(-dot(rd, n), 0.06);
  let dir = vec3f(ra, rd.y, rn);
  let near = clamp(1.6 - fw / bay * 8.0, 0.0, 1.0);          // the windows' depth and rooms: only where they show
  let nearY = clamp(1.6 - fwy / fa.storey * 8.0, 0.0, 1.0);
  let nr = min(near, nearY);
  let detail = clamp(1.0 - fwy * 1.2, 0.0, 1.0);

  // the night's lights (as the old walls had them: a share of the rooms on, the share rising with `lights`)
  let share = select(0.42, 0.34, neonCity()) * lights * select(1.0, 0.6, fa.kind == CURTAIN);

  // daylight into a room: the sky the window sees and the sun on it
  let dayIn = (skyLight(n) * open + bounce() + sunOn * max(Ln, 0.0) * 0.2) * 0.28;

  var col = vec3f(0.0);
  var albedo = wallGrain(fa, u, y, fw, seed);
  // the wall's blotches, and grime low down (the street's) and under the parapet's edge
  if (detail > 0.0) { albedo *= 1.0 + (noise(vec2f(u * 0.9 + seed, y * 0.6)) - 0.5) * 0.22 * detail; }
  albedo *= mix(0.7, 1.0, smoothstep(0.0, 1.4, y));
  if (neonCity() && lights > 0.0 && detail > 0.0) {
    // the dystopia's grime: the rain's stains down the walls, darker low down
    let streak = smoothstep(0.35, 0.9, noise(vec2f(u * 2.7 + f32(h.c.x) * 3.1, y * 0.18 + f32(h.c.y) * 1.7)));
    albedo *= mix(1.0, 1.0 - 0.55 * streak, detail) * mix(1.0, 0.7, smoothstep(10.0, 0.0, y));
  }
  var sunWall = sun;
  var nWall = ns;

  // which zone: the shops (or a tower's lobby), the storeys, the parapet
  var win: Win;
  var room = vec4f(0.0);
  var roomId = vec2f(0.0);
  var depth = fa.depth;
  let office = fa.roomBays > 100.0;
  var wsz = vec2f(0.0);
  var lit = 0.0;
  var lampC = vec3f(0.0);
  var recess = fa.recess;
  var panes = fa.panes;
  var winH = fa.winH;
  var cy = 0.0;
  var shop = false;
  if (y < g0) {
    // the ground floor: shop fronts two bays wide between pilasters, a fascia over each; a tower's lobby glazed
    // floor to ceiling
    let wide = select(2.0, 1.0, nb < 2.0);
    let P = bay * wide;
    let glassTop = g0 - select(0.38, 0.12, office);
    let S = vec2f(P - select(0.16, 0.06, office), glassTop - 0.1);
    cy = 0.1 + S.y * 0.5;
    recess = select(0.1, 0.05, office);
    win = windows(u, y, vec2f(P, 1000.0), vec2f(P * 0.5, cy), S, vec2f(ra, rd.y) * recess / rn, vec2f(fw, fwy), near);
    shop = true;
    wsz = S;
    panes = select(2.0, P / 0.6, office);
    winH = S.y;
    room = vec4f(-P * 0.5 + 0.03, P * 0.5 - 0.03, -cy + 0.02, glassTop - cy + 0.1);
    roomId = vec2f(win.k.x, 99.0) + seed;
    depth = 2.2;
    // shops are lit, day and night (most of them); a lobby too
    let kS = hash1(roomId);
    lit = select(select(0.0, 1.0, kS < 0.75), 1.0, office) * mix(0.5, 1.0, lights);
    lampC = select(vec3f(1.0, 0.82, 0.6), vec3f(0.95, 0.95, 0.9), office || kS > 0.6);
    // the fascia
    let fasc = step(glassTop + 0.03, y) * step(y, g0 - 0.06);
    let pil = pulses(u / P + 0.5, 0.16 / P, fw / P);
    if (!office) {
      let fcol = pick3(hash1(roomId + 5.0), vec3f(0.06, 0.16, 0.1), vec3f(0.35, 0.05, 0.04), vec3f(0.04, 0.05, 0.12));
      albedo = mix(albedo, mix(fcol, fa.trim, pil), fasc);
    }
  } else if (y < topY) {
    cy = fa.sill + fa.winH * 0.5;
    let P = vec2f(bay, fa.storey);
    wsz = vec2f(bay * fa.winW, fa.storey * fa.winH);
    win = windows(u, y - g0, P, vec2f(bay * 0.5, cy * fa.storey), vec2f(bay * fa.winW, fa.storey * fa.winH),
                  vec2f(ra, rd.y) * recess / rn, vec2f(fw, fwy), nr);
    let rb = min(fa.roomBays, nb);
    let ri = floor(win.k.x / rb);
    // the room, in the window's coordinates: from its bay's start (rooms of rb bays) to its end; from just above
    // the storey's floor to its ceiling
    let x0 = (ri * rb - win.k.x) * bay - bay * 0.5;
    room = vec4f(x0, x0 + rb * bay, -cy * fa.storey + 0.03, max(fa.winH * 0.5 + 0.02, (0.92 - cy)) * fa.storey);
    roomId = vec2f(ri, win.k.y) + seed;
    // (the build's time-lapse: each room's light goes on or off every eight of the world's seconds or so, each at its
    // own moment, from when the clock is let go)
    var turn = 0.0;
    if (R.look2.w > 0.0) { turn = floor(max(0.0, (R.modelCol.w - R.look2.w) / 8.0 + hash1(roomId * 3.7 + 2.0))); }
    let r1 = hash1(roomId * 1.3 + turn * vec2f(17.1, 3.3));
    lit = mix(share, select(0.0, 1.0, r1 < share), detail);
    // offices: lights on by day on many floors too
    if (office) {
      let fk = hash1(vec2f(win.k.y, seed));
      lit = max(lit, select(0.0, 0.2, fk < 0.55) * (1.0 - lights));
    }
    let r2 = hash1(roomId * 2.9 + 1.0);
    var warm = select(vec3f(1.0, 0.86, 0.66), vec3f(1.0, 0.66, 0.38), r2 > 0.45);
    if (office) { warm = vec3f(0.9, 0.95, 1.0); }
    if (neonCity()) {
      let kn = hash1(roomId + 5.1);
      warm = select(select(select(vec3f(0.55, 0.65, 0.85), vec3f(0.3, 0.8, 1.0), kn > 0.7), vec3f(1.0, 0.3, 0.75), kn > 0.86),
                    vec3f(1.0, 0.6, 0.3), kn > 0.94) * 0.7 * mix(1.0, plazaCalm(h.c), 0.7);
    }
    lampC = warm;
    // the stains that run down from each sill, and the lintels and sills of stone over and under the windows
    if (fa.kind != CURTAIN && detail > 0.0) {
      let sy = fract((y - g0) / fa.storey);
      let below = select(1.0 + fa.sill - sy, fa.sill - sy, sy < fa.sill) * fa.storey;      // from the sill above
      let wx = abs(fract(u / bay) - 0.5) * bay;
      let under = 1.0 - smoothstep(fa.winW * bay * 0.5, fa.winW * bay * 0.5 + 0.08, wx);
      let streak = exp(-below / 0.45) * under * (0.55 + 0.45 * noise(vec2f(u * 26.0 + seed, y * 1.5)));
      albedo *= 1.0 - 0.3 * streak * detail;
      if (fa.kind == BRICK || fa.kind == STONE || fa.kind == RENDER) {
        let tw = fa.winW * bay * 0.5 + 0.05;
        let inX = 1.0 - smoothstep(tw, tw + max(fw, 0.005), wx);
        let head = (fa.sill + fa.winH) * fa.storey;
        let yy = sy * fa.storey;
        let lintel = step(head, yy) * step(yy, head + 0.07) * select(1.0, 0.0, fa.kind == RENDER);
        let sl = step(fa.sill * fa.storey - 0.045, yy) * step(yy, fa.sill * fa.storey);
        albedo = mix(albedo, fa.trim * (0.9 + 0.2 * hash1(vec2f(win.k.x, win.k.y) + seed)), max(lintel, sl) * inX * (1.0 - win.open));
        // the sill's shadow just under it
        albedo *= 1.0 - 0.5 * inX * step(fa.sill * fa.storey - 0.07, yy) * step(yy, fa.sill * fa.storey - 0.045) * step(0.0, L.y);
      }
    }
    // concrete: the panels' joints
    if (fa.kind == CONCRETE) {
      let j = (1.0 - pulses(u / bay + 0.5, 1.0 - 0.012 / bay, fw / bay)) + (1.0 - pulses((y - g0) / fa.storey + 0.5, 1.0 - 0.012 / fa.storey, fwy / fa.storey));
      albedo *= 1.0 - 0.45 * min(j, 1.0);
    }
  } else {
    // the parapet: plain wall, the curtain wall's glass carried up as spandrel
    win.open = 0.0; win.glass = 0.0; win.side = 0.0; win.tb = 0.0;
  }

  // the cornice (or a coping), and the string course over the ground floor: their profiles, and the shadow each casts
  // down the wall in the sun
  let lift = L.y / max(Ln, 0.04);                        // how far down the wall a ledge's shadow falls, per unit out
  if (fa.cornice > 0.0) {
    let c0 = Ht - fa.cornice;
    if (y > c0) {
      let t = (y - c0) / fa.cornice;
      albedo = fa.trim * (0.92 + 0.1 * hash1(vec2f(floor(u / 0.3), seed)) * detail);
      win.open = 0.0; win.glass = 0.0; win.side = 0.0; win.tb = 0.0;
      // its profile: a bed moulding facing down, the corona facing out, a cyma up top; dentils under it on stone
      if (t < 0.3) { nWall = normalize(n * 0.5 - vec3f(0.0, 1.0, 0.0)); }
      else if (t > 0.82) { nWall = normalize(n + vec3f(0.0, 0.9, 0.0)); }
      if (fa.kind == STONE && t < 0.3) { albedo *= 1.0 - 0.6 * (1.0 - pulses(u / 0.08, 0.5, fw / 0.08)) * detail; }
    } else if (Ln > 0.0 && L.y > 0.0 && y > c0 - fa.cornice * 0.6 * lift) {
      sunWall = 0.0;
    }
  } else if (y > Ht - 0.07) {
    albedo = select(vec3f(0.5, 0.5, 0.48), vec3f(0.12), fa.kind == CURTAIN);
    win.open = 0.0; win.glass = 0.0; win.side = 0.0; win.tb = 0.0;
  }
  if ((fa.kind == BRICK || fa.kind == STONE) && g0 > 1.0) {
    if (abs(y - g0 - 0.03) < 0.05) { albedo = fa.trim; nWall = select(n, normalize(n + vec3f(0.0, 0.7, 0.0)), y > g0 + 0.03); }
    else if (Ln > 0.0 && L.y > 0.0 && y < g0 - 0.02 && y > g0 - 0.02 - 0.06 * lift) { sunWall = 0.0; }
  }
  // stone: the ground floor's rustication, its joints deep
  if (fa.kind == STONE && y < g0 && detail > 0.0) {
    albedo *= 1.0 - 0.5 * (1.0 - pulses(y / 0.27, 0.9, fwy / 0.27)) * detail;
  }

  // the wall
  let wall = diffuse(nWall, albedo, sunWall, open) + sunOn * ggx(nWall, v, L, 0.55) * 0.025;
  col = wall * (1.0 - win.open);
  if (win.open <= 0.0) { return col; }

  // the reveals: the wall's own surface turned in, the sun on them only from their side
  if (win.side + win.tb > 0.0) {
    let nSide = -tg * sign(ra);
    let nTB = vec3f(0.0, -sign(rd.y), 0.0);
    let rAlb = select(fa.wall, fa.frame * 0.8, fa.kind == CURTAIN || fa.kind == RIBBON);
    col += diffuse(nSide, rAlb, sun * 0.7, open * 0.45) * win.side + diffuse(nTB, rAlb, sun * 0.6, open * 0.4) * win.tb;
  }
  if (win.glass <= 0.0) { return col; }

  // the glass's frame and its bars (a sash's meeting rail; panes across)
  let g = win.g;
  let gw = wsz.x;
  let gh = wsz.y;
  let fr = 0.03;
  let inner = pulses(g.x / gw + 0.5, 1.0 - 2.0 * fr / gw, fw / gw) * pulses(g.y / gh + 0.5, 1.0 - 2.0 * fr / gh, fwy / gh);
  var bars = 1.0 - inner;
  if (panes > 1.5) { bars = max(bars, 1.0 - pulses((g.x / gw + 0.5) * panes + 0.5, 1.0 - fr * panes / gw, fw * panes / gw)); }
  if ((fa.kind == BRICK || fa.kind == RENDER) && !shop) { bars = max(bars, 1.0 - smoothstep(0.014, 0.014 + fwy, abs(g.y - gh * 0.08))); }
  // a curtain wall's spandrel: the band at each floor's slab, opaque glass; a ribbon's transom
  var spandrel = 0.0;
  if (fa.kind == CURTAIN && !shop) {
    let sy = g.y / fa.storey + 0.5;                       // 0..1 up the storey
    spandrel = 1.0 - pulses(sy - 0.55 + 0.5, 0.72, fwy / fa.storey);
  }
  // the sun into the recess: shadowed where the ray back to it leaves through the opening's edge
  var sunIn = sun;
  if (Ln > 0.0 && nr > 0.0) {
    let s = vec2f(dot(L, tg), L.y) * recess / Ln;
    let o = abs(g + s) - wsz * 0.5;
    sunIn *= mix(1.0, 1.0 - step(0.0, max(o.x, o.y)), nr);
  }
  // each pane a little out of true, as glass in a frame is: the sun's glint and the reflection's strength a pane's own,
  // so a wall of glass in the sun breaks into a mosaic rather than one sheet
  let pk = vec2f(hash1(win.k + seed * 0.37), hash1(win.k * 1.7 + seed));
  let paned = clamp(1.5 - fw / bay * 3.0, 0.0, 1.0);          // (only where a pane is a few pixels across)
  let np = normalize(n + (tg * (pk.x - 0.5) + vec3f(0.0, pk.y - 0.5, 0.0)) * 0.05 * paned);
  let F = fresnel(fa.f0, dot(np, v)) * (1.0 + (pk.x - 0.5) * 0.7 * paned);
  // (further off, the panes' tilts average into a broader, fainter glint)
  let glint = sunLight() * sunIn * ggx(np, v, L, mix(0.3, 0.05, paned));
  var behind: vec3f;
  // blinds down part way in some rooms (offices' venetian blinds; homes' curtains), lit from behind at night
  let kb = hash1(roomId * 4.7 + 2.0);
  let blindTo = select(0.0, 0.15 + 0.6 * hash1(roomId * 6.1), kb < select(0.18, 0.35, office) && !shop);   // from the head down
  let gyTop = (g.y / gh + 0.5);                             // 0 at the sill, 1 at the head
  let lampNow = lampC * lit;
  let blind = step(1.0 - blindTo, gyTop) * step(1e-3, blindTo) * (1.0 - spandrel);
  // (the room only where it shows: not behind a frame's bar, a spandrel or a blind that wholly covers it)
  let covered = bars >= 1.0 || spandrel >= 1.0 || blind * mix(0.6, 1.0, nr) >= 1.0;
  if (nr > 0.0 && feat(F_ROOMS) && !covered) {
    behind = roomSeen(g, dir, room, depth, roomId, dayIn, lampNow, office, nr, fw, shop && !office);
    if (shop && !office) { behind *= 1.4; }
  } else {
    behind = vec3f(0.35) / PI * (dayIn * 0.5 + lampNow * 1.1);
  }
  let blindC = select(vec3f(0.62, 0.6, 0.55), vec3f(0.55, 0.42, 0.3), hash1(roomId * 3.3) < 0.3);
  let slats = select(1.0, 0.85 + 0.15 * pulses(g.y / 0.02, 0.6, fwy / 0.02), office);
  behind = mix(behind, blindC * slats / PI * (dayIn * 0.8 + lampNow * 1.6), blind * mix(0.6, 1.0, nr));
  // a curtain wall's spandrels: what's behind is the slab's edge, dark
  behind = mix(behind, vec3f(0.02) * dayIn, spandrel);
  let pane = (behind * (1.0 - F) + (refl + glint) * F) * fa.tint;
  let frameC = diffuse(n, fa.frame, sunIn, open) + sunLight() * sunIn * ggx(n, v, L, 0.3) * 0.15;
  col += (pane * (1.0 - bars) + frameC * bars) * win.glass;
  return col;
}

// --- the massing --------------------------------------------------------------------------------------------------
// From the city pass, a building is up to three boxes, each standing on the ground and each inside the footprint of
// the one before it and taller: the tall towers on a podium of a few storeys, the tower set back above it (some sides
// kept on the street line), and on some of the tallest a second setback for the crown; the middling ones a penthouse
// set back; the low blocks split into two buildings of different heights. The building's top stays the plan's height,
// so the skyline is verse 1's picture still. None on verse 3's die, on hook 2's spire, or while verse 2 has the city in
// the old pipeline's pictures (its vertices, flat faces and test checker): the detail comes with the texture.
fn tiered(c: vec2i) -> bool {
  if (unitAt(c) > 0.0) { return false; }
  if (spireOn() && all(c == vec2i(R.spire.xz))) { return false; }
  if (portalCell(c)) { return false; }                // (the drop's tower with a city on its roof: one box)
  if (verse2() && stageOf(c) >= 1.0 && since(2, middle(c)) < R.look2.x) { return false; }
  return true;
}

struct Mass { n: i32, f0: vec4f, f1: vec4f, f2: vec4f, t0: f32, t1: f32, t2: f32 };

// a footprint (x0, z0, x1, z1) set in from another by d (each side's), or none (x0 > x1) if it would be too narrow
fn insetBy(f: vec4f, d: vec4f) -> vec4f {
  let g = f + vec4f(d.x, d.y, -d.z, -d.w);
  return select(g, vec4f(1.0, 1.0, 0.0, 0.0), g.z - g.x < 2.2 || g.w - g.y < 2.2);
}

// (the massing pass's: block c's boxes, its hashes by its key, whatever's happening to the city now)
fn massCompute(c: vec2i, b: vec2f) -> Mass {
  let l = lot(c);
  let h = b.x;
  var m: Mass;
  m.n = 1; m.f0 = l; m.f1 = l; m.f2 = l; m.t0 = h; m.t1 = h; m.t2 = h;
  if (h < 2.0) { return m; }
  let fc = vec2f(cellKey(c));
  let k0 = hash1(fc * 4.3 + 0.7);
  let k1 = hash1(fc * 6.1 + 2.3);
  let k2 = hash1(fc * 2.7 + 9.1);
  let fa = facadeOf(c, b.y, h, -1);
  let st = fa.storey;
  let side = vec4f(hash1(fc * 1.1 + 1.0), hash1(fc * 1.3 + 2.0), hash1(fc * 1.7 + 3.0), hash1(fc * 1.9 + 4.0));
  if (h >= 14.0) {
    if (k0 < 0.72) {
      // a podium of two to five storeys over the ground floor, the tower set back from it (a side whose hash is low kept
      // on the street line)
      let f1 = insetBy(l, select(vec4f(0.0), vec4f(0.45) + side * 0.75, side > vec4f(0.3)));
      if (f1.x < f1.z) {
        m.n = 2; m.t0 = fa.ground + st * (2.0 + floor(k1 * 4.0)) + 0.3; m.f1 = f1;
        if (h >= 22.0 && k2 < 0.55) {
          let f2 = insetBy(f1, vec4f(0.5 + 0.5 * k0));
          if (f2.x < f2.z) { m.n = 3; m.t1 = h - st * (3.0 + floor(k2 * 7.0)); m.f2 = f2; }
        }
      }
    } else if (h >= 20.0 && k2 < 0.6) {
      // no podium: the crown set back
      let f1 = insetBy(l, vec4f(0.6 + 0.4 * k1));
      if (f1.x < f1.z) { m.n = 2; m.t0 = h - st * (3.0 + floor(k2 * 5.0)); m.f1 = f1; }
    }
  } else if (h >= 6.0) {
    if (k0 < 0.4) {
      // a penthouse of a storey or two, set back
      let f1 = insetBy(l, vec4f(0.7) + side * 0.5);
      if (f1.x < f1.z) { m.n = 2; m.t0 = h - st * (1.0 + floor(k1 * 2.0)); m.f1 = f1; }
    }
  } else if (k0 < 0.6 && h >= 2.6) {
    // two buildings on the block: the lower over all of it, the taller over a part of it, along x or z
    let cut = 0.35 + 0.3 * k1;
    var f1 = l;
    if (k2 < 0.5) { f1.x = mix(l.x, l.z, cut); } else { f1.w = mix(l.y, l.w, cut); }
    m.n = 2; m.t0 = max(h - st * (1.0 + floor(k1 * 2.0)), 1.3); m.f1 = f1;
  }
  m.t1 = select(m.t1, h, m.n == 2);
  return m;
}

// Block c's boxes, as the massing pass worked them out for its key, on its own lot, under its height now (verse 3's
// ripple moves it); one box where it isn't tiered now.
fn massOf(c: vec2i, b: vec2f) -> Mass {
  let l = lot(c);
  var m: Mass;
  m.n = 1; m.f0 = l; m.f1 = l; m.f2 = l; m.t0 = b.x; m.t1 = b.x; m.t2 = b.x;
  if (b.x < 2.0 || !tiered(c)) { return m; }
  // (each field read on its own: a copy of the whole record would load its roof's things too)
  let ki = keyIndex(c);
  let mass = cells[ki].mass;
  let n = i32(mass.x);
  if (n < 2) { return m; }
  let in1 = cells[ki].in1;
  let f1 = l + vec4f(in1.xy, -in1.zw);
  if (f1.z - f1.x < 1.6 || f1.w - f1.y < 1.6) { return m; }
  m.n = 2; m.f1 = f1; m.t0 = min(mass.y, b.x - 0.5);
  if (n == 3) {
    let in2 = cells[ki].in2;
    let f2 = l + vec4f(in2.xy, -in2.zw);
    if (f2.z - f2.x >= 1.6 && f2.w - f2.y >= 1.6) { m.n = 3; m.f2 = f2; m.t1 = b.x - mass.z; }
  }
  return m;
}
fn massTop(m: Mass) -> array<vec3f, 2> {
  let f = select(select(m.f0, m.f1, m.n == 2), m.f2, m.n == 3);
  return array<vec3f, 2>(vec3f(f.x, 0.0, f.y), vec3f(f.z, select(select(m.t0, m.t1, m.n == 2), m.t2, m.n == 3), f.w));
}
fn massBox(m: Mass, k: i32) -> array<vec3f, 2> {
  if (k == 1) { return array<vec3f, 2>(vec3f(m.f1.x, 0.0, m.f1.y), vec3f(m.f1.z, m.t1, m.f1.w)); }
  if (k == 2) { return array<vec3f, 2>(vec3f(m.f2.x, 0.0, m.f2.y), vec3f(m.f2.z, m.t2, m.f2.w)); }
  return array<vec3f, 2>(vec3f(m.f0.x, 0.0, m.f0.y), vec3f(m.f0.z, m.t0, m.f0.w));
}
// the footprint the building has at height y
fn footAt(m: Mass, y: f32) -> vec4f { return select(select(m.f2, m.f1, y < m.t1 || m.n < 3), m.f0, y < m.t0 || m.n < 2); }

// What stands on a roof (lo, hi: the top box), item k as a box (an empty one, lo.x > hi.x, where there's none), each in
// a quarter of the roof of its own: 0, the plant room (the tall ones'); 1, a water tank, a timber drum on a steel
// stand (the masonry ones', as New York's are); 2 and 3, air handlers.
fn roofCompute(c: vec2i, lo: vec3f, hi: vec3f, k: i32, kind: i32) -> array<vec3f, 2> {
  let none = array<vec3f, 2>(vec3f(1.0), vec3f(0.0));
  let fc = vec2f(cellKey(c));
  let r = i32(hash1(fc * 3.9 + 1.3) * 3.99);
  let q = select(select(select(r, r ^ 3, k == 1), r ^ 1, k == 2), r ^ 2, k == 3);
  let size = hi.xz - lo.xz;
  let at = lo.xz + size * vec2f(select(0.28, 0.72, (q & 1) == 1), select(0.28, 0.72, (q & 2) == 2));
  let room = min(size.x, size.y) * 0.22;
  if (k == 0) {
    if (hi.y < 9.0) { return none; }
    let s = vec2f(0.6 + 0.35 * hash1(fc * 9.1 + 4.0), 0.6 + 0.35 * hash1(fc * 2.3 + 8.0)) * room;
    return array<vec3f, 2>(vec3f(at.x - s.x, hi.y, at.y - s.y), vec3f(at.x + s.x, hi.y + 1.0 + hash1(fc * 9.1 + 4.0) * 1.1, at.y + s.y));
  }
  if (k == 1) {
    let masonry = kind == BRICK || kind == STONE || kind == RENDER;
    if (!masonry || hi.y < 3.0 || hi.y > 26.0 || hash1(fc * 5.7 + 2.0) > 0.7) { return none; }
    let rad = min(0.55, room);
    return array<vec3f, 2>(vec3f(at.x - rad, hi.y, at.y - rad), vec3f(at.x + rad, hi.y + 1.95, at.y + rad));
  }
  if (hash1(fc * 7.3 + f32(k)) > 0.7) { return none; }
  let s = vec2f(0.38, 0.26) * select(1.0, 0.7, room < 0.5);
  let w = select(s, s.yx, hash1(fc * 2.9 + f32(k)) < 0.5);
  return array<vec3f, 2>(vec3f(at.x - w.x, hi.y, at.y - w.y), vec3f(at.x + w.x, hi.y + 0.45, at.y + w.y));
}

// A water tank (in its box: a drum on a stand 0.45 high, under a conical lid 0.35 high): where a ray meets it, as a Box
// (t: 1e9 for none). Its drum, a vertical cylinder; its lid, a cone; its stand, a dark box under it (legs and beams, too
// thin to trace one by one).
fn tankHit(ro: vec3f, rd: vec3f, inv: vec3f, lo: vec3f, hi: vec3f) -> Box {
  var b: Box;
  b.t = 1e9;
  let c = (lo.xz + hi.xz) * 0.5;
  let rad = (hi.x - lo.x) * 0.5;
  let y0 = lo.y + 0.45;
  let y1 = hi.y - 0.35;
  // the drum's side
  let o = ro.xz - c;
  let A = dot(rd.xz, rd.xz);
  let B = dot(o, rd.xz);
  let C = dot(o, o) - rad * rad;
  let disc = B * B - A * C;
  if (disc > 0.0 && A > 1e-8) {
    let t = (-B - sqrt(disc)) / A;
    let y = ro.y + rd.y * t;
    if (t > 0.0 && y > y0 && y < y1) { b.t = t; b.n = normalize(vec3f(o.x + rd.x * t, 0.0, o.y + rd.z * t)); }
  }
  // the lid: x² + z² = (k (apex - y))²
  let k2 = (rad / 0.35) * (rad / 0.35);
  let a0 = hi.y - ro.y;
  let Ac = A - k2 * rd.y * rd.y;
  let Bc = B + k2 * a0 * rd.y;
  let Cc = dot(o, o) - k2 * a0 * a0;
  let dc = Bc * Bc - Ac * Cc;
  if (dc > 0.0 && abs(Ac) > 1e-8) {
    let sq = sqrt(dc);
    var t = (-Bc - sq) / Ac;
    var y = ro.y + rd.y * t;
    if (t <= 0.0 || y < y1 || y > hi.y) { t = (-Bc + sq) / Ac; y = ro.y + rd.y * t; }
    if (t > 0.0 && t < b.t && y >= y1 && y <= hi.y) {
      let q = o + rd.xz * t;
      b.t = t; b.n = normalize(vec3f(q.x, k2 * (hi.y - y), q.y));
    }
  }
  // the stand: a smaller box under the drum
  let s = box(ro, inv, rd, vec3f(c.x - rad * 0.8, lo.y, c.y - rad * 0.8), vec3f(c.x + rad * 0.8, y0, c.y + rad * 0.8));
  if (s.t < b.t) { b = s; }
  return b;
}

// The things on the roofs: a plant room of concrete with a band of louvres and a steel door; a water tank's timber drum,
// its staves bound by steel hoops, on its dark steel stand, its lid tarred; an air handler's grey casing, a fan's grille
// on its top.
fn roofThing(p: vec3f, n: vec3f, rd: vec3f, h: Hit, fw: f32, sun: f32, open: f32) -> vec3f {
  let v = -rd;
  let y = p.y - h.lo.y;
  let detail = clamp(1.0 - fw * 4.0, 0.0, 1.0);
  if (h.sub == 1) {
    if (y < 0.45) { return diffuse(n, vec3f(0.04), sun, open * 0.6); }
    if (y > h.hi.y - h.lo.y - 0.36) { return diffuse(normalize(n + vec3f(0.0, 0.6, 0.0)), vec3f(0.07, 0.065, 0.06), sun, open); }
    let c = (h.lo.xz + h.hi.xz) * 0.5;
    let a = atan2(p.z - c.y, p.x - c.x) * (h.hi.x - h.lo.x) * 0.5;          // round the drum (units)
    let stave = mix(0.85, 0.7 + 0.5 * hash1(vec2f(floor(a / 0.09), f32(h.c.x))), detail);
    let hoop = 1.0 - pulses((y - 0.45) / 0.22, 0.85, fw / 0.22);
    let wood = vec3f(0.21, 0.17, 0.13) * stave * (0.7 + 0.3 * smoothstep(1.5, 0.5, y));
    return diffuse(n, mix(wood, vec3f(0.08), hoop * 0.8), sun, open);
  }
  if (h.sub >= 2) {
    var alb = vec3f(0.42, 0.43, 0.44);
    if (n.y > 0.5) {
      let q = p.xz - (h.lo.xz + h.hi.xz) * 0.5;
      let ring = length(q - vec2f(select(0.0, 0.15, h.hi.x - h.lo.x > h.hi.z - h.lo.z), 0.0));
      alb = mix(alb, vec3f(0.05), (1.0 - smoothstep(0.1, 0.1 + max(fw, 0.01), ring)) * 0.9);
    } else {
      alb *= 1.0 - 0.3 * (1.0 - pulses((p.x + p.z) / 0.05, 0.6, fw / 0.05)) * detail * step(0.1, y);
    }
    return diffuse(n, alb, sun, open) + sunLight() * sun * ggx(n, v, sunDir(), 0.35) * 0.06;
  }
  // the plant room
  var alb = vec3f(0.44, 0.43, 0.4) * (0.85 + 0.3 * hash1(vec2f(h.c) * 3.3));
  if (n.y < 0.5) {
    let top = h.hi.y - h.lo.y;
    let louvre = step(top * 0.45, y) * step(y, top - 0.15);
    alb = mix(alb, vec3f(0.3, 0.31, 0.32) * (0.7 + 0.3 * pulses(y / 0.06, 0.5, fw / 0.06)), louvre);
    alb *= 1.0 - 0.25 * smoothstep(0.6, 0.0, y);                  // the roof's grime splashed up it
  }
  return diffuse(n, alb, sun, open);
}

// A roof, from the city pass: its own covering, white membrane laid in seams, grey gravel, black tar or concrete pavers,
// and on the lower boxes' roofs (a setback's terrace, the lower of two buildings) often a garden; patched and stained;
// the parapet's coping round its edge and the shadow inside it; on some, solar panels.
fn roofTop(p: vec3f, n: vec3f, rd: vec3f, h: Hit, fw: f32, sun: f32, open: f32) -> vec3f {
  let v = -rd;
  let f = p.xz - h.lo.xz;
  let size = h.hi.xz - h.lo.xz;
  let edge = min(min(f.x, f.y), min(size.x - f.x, size.y - f.y));
  let fc = vec2f(h.c) + f32(h.sub) * 17.0;
  let k = hash1(fc * 2.7 + 0.3);
  let terrace = h.hi.y < block(h.c).x - 0.01;
  let detail = clamp(1.0 - fw * 5.0, 0.0, 1.0);
  let blot = 1.0 + (noise(p.xz * 1.7 + fc) - 0.5) * 0.3;
  var alb = vec3f(0.3, 0.29, 0.27);
  var spec = 0.0;
  if (terrace && k < 0.45) {
    // a garden: grass and the dark of shrubs
    let g = noise(p.xz * 2.3 + fc * 3.0);
    alb = mix(vec3f(0.07, 0.11, 0.04), vec3f(0.17, 0.22, 0.08), smoothstep(0.35, 0.65, g));
  } else if (k < 0.3) {
    alb = vec3f(0.58, 0.58, 0.56) * mix(1.0, 0.92 + 0.08 * pulses(f.x / 0.9, 0.97, fw / 0.9), detail) * blot;
    spec = 0.05;
  } else if (k < 0.6) {
    alb = vec3f(0.3, 0.29, 0.27) * blot * (1.0 + (noise(p.xz * 40.0) - 0.5) * 0.3 * detail);
  } else if (k < 0.8) {
    alb = vec3f(0.07, 0.07, 0.075) * (0.8 + 0.5 * smoothstep(0.55, 0.75, noise(p.xz * 0.9 + fc)));
    spec = 0.08;
  } else {
    alb = vec3f(0.4, 0.38, 0.35) * (0.94 + 0.06 * pulses(f.x / 0.4, 0.94, fw / 0.4) * pulses(f.y / 0.4, 0.94, fw / 0.4)) * blot;
  }
  // the parapet's coping, and the shadow along the inside of it
  var sh = sun;
  if (edge < 0.12) { alb = vec3f(0.46, 0.45, 0.42); }
  else if (edge < 0.3) { sh *= 0.35; }
  var col = diffuse(n, alb, sh, open * select(1.0, 0.8, edge < 0.3));
  // solar panels on some (never on a garden)
  if (!terrace && hash1(fc * 5.9 + 2.0) < 0.09 && edge > 0.7) {
    let g = pulses(f.x / 0.9, 0.86, fw / 0.9) * pulses(f.y / 1.6, 0.9, fw / 1.6);
    col = mix(col, diffuse(n, vec3f(0.025, 0.03, 0.05), sun, open), g);
    let F = fresnel(0.04, dot(n, v)) * g;
    col += F * skyAt(reflect(rd, n)) + sunLight() * sun * ggx(n, v, sunDir(), 0.18) * F;
  }
  return col + sunLight() * sh * ggx(n, v, sunDir(), 0.4) * spec;
}

// --- the streets ------------------------------------------------------------------------------------------------
// From the city pass, the roads as a photograph from above has them, textured in detail: asphalt of its own greys,
// worn along the lanes, patched where it's been dug up, cracked; the paint, worn too: a double yellow line down each
// avenue's middle and its lanes dashed, a dashed white line down each street, a zebra crossing over every road at every
// junction and a stop line before it on the side the traffic comes from; pavements of concrete slabs, a granite kerb
// along their edge and its shadow on the road.

fn avenue(k: i32) -> bool { return road(k) > R.misc.z * 1.5; }
fn pavementW(k: i32) -> f32 { return select(0.5, 0.95, avenue(k)); }

fn asphalt(p: vec2f, fw: f32) -> vec3f {
  let d1 = clamp(1.0 - fw * 3.0, 0.0, 1.0);
  let d2 = clamp(1.0 - fw * 12.0, 0.0, 1.0);
  var a = 0.115 * (1.0 + (noise(p * 0.3) - 0.5) * 0.4);
  a *= 1.0 + (noise(p * 7.0) - 0.5) * 0.3 * d1;
  a *= 1.0 + (noise(p * 55.0) - 0.5) * 0.35 * d2;
  // patches where it's been dug up: a rectangle in some squares of a grid, newer and darker, or older and paler
  let q = floor(p / 3.0);
  let k = lattice(q + vec2f(900.0, 0.0));
  if (k < 0.22) {
    let c = (q + 0.5 + (vec2f(lattice(q + 3.0), lattice(q + 7.0)) - 0.5) * 0.4) * 3.0;
    let hs = vec2f(0.4, 0.3) + vec2f(lattice(q + 11.0), lattice(q + 13.0)) * 0.9;
    let e = max(abs(p.x - c.x) - hs.x, abs(p.y - c.y) - hs.y);
    a *= mix(1.0, select(0.72, 1.25, k < 0.08), 1.0 - smoothstep(-fw, fw, e));
  }
  // cracks
  if (d1 > 0.0) {
    let cr = abs(noise(p * 1.3 + 5.0) - 0.5);
    a *= 1.0 - 0.45 * (1.0 - smoothstep(0.004, 0.004 + fw * 0.6, cr)) * smoothstep(0.45, 0.6, noise(p * 0.6)) * d1;
  }
  return vec3f(a, a, a * 1.05);
}

// a line across a road, `half` wide each side of 0, filtered to the pixel
fn stripe(x: f32, half: f32, fw: f32) -> f32 { return 1.0 - smoothstep(half - fw * 0.5, half + fw * 0.5, abs(x)); }

// The paint at a point on a road along one axis: o, its signed distance from the road's middle; along, along it;
// past, how far it is from the edge of the road crossing it at the nearest junction (negative: in the junction);
// toward, which way that junction is along the road; k, the road's line. (coverage, 1 for yellow)
fn roadPaint(o: f32, along: f32, past: f32, toward: f32, k: i32, fw: f32) -> vec2f {
  let w = road(k) - pavementW(k);
  if (abs(o) > w || past < 0.0) { return vec2f(0.0); }
  var paint = 0.0;
  var yellow = 0.0;
  // the zebra, its stripes along the road; the stop line before it, on the side whose traffic comes towards it
  if (past > 0.12 && past < 0.85) { paint = pulses(o / 0.32, 0.5, fw / 0.32) * stripe(abs(o), w - 0.12, fw); }
  let comes = sign(o) * toward > 0.0;
  if (comes) { paint = max(paint, stripe(past - 1.0, 0.05, fw) * step(0.04, abs(o))); }
  if (past > 1.1) {
    if (avenue(k)) {
      let dy = stripe(abs(o) - 0.07, 0.025, fw);
      if (dy > 0.0) { yellow = 1.0; }
      paint = max(paint, dy);
      paint = max(paint, stripe(abs(o) - 0.85, 0.025, fw) * pulses(along / 2.4 + 0.5, 0.4, fw / 2.4));
      paint = max(paint, stripe(abs(o) - 1.68, 0.02, fw));
    } else {
      paint = max(paint, stripe(o, 0.03, fw) * pulses(along / 1.6 + 0.5, 0.5, fw / 1.6));
    }
  }
  return vec2f(paint, yellow);
}

// The ground of the streets, its colour: road or pavement, from where the point is between the grid's lines.
fn streetAlbedo(p: vec2f, fw: f32) -> vec3f {
  let C = R.map.x;
  let kx = i32(floor(p.x / C + 0.5));
  let kz = i32(floor(p.y / C + 0.5));
  let ox = p.x - f32(kx) * C;                         // from the middle of the road along z (the line x = kx C)
  let oz = p.y - f32(kz) * C;                         // and of the road along x
  let inZ = abs(ox) < road(kx);
  let inX = abs(oz) < road(kz);
  let wz = road(kx) - pavementW(kx);                  // each road's carriageway, each side of its middle
  let wx = road(kz) - pavementW(kz);
  let onZ = inZ && abs(ox) < wz;
  let onX = inX && abs(oz) < wx;
  let detail = clamp(1.0 - fw * 6.0, 0.0, 1.0);
  if (onZ || onX) {
    var a = asphalt(p, fw);
    var pt = vec2f(0.0);
    if (onZ && !onX) { pt = roadPaint(ox, p.y, abs(oz) - road(kz), sign(-oz), kx, fw); }
    if (onX && !onZ) { pt = roadPaint(-oz, p.x, abs(ox) - road(kx), sign(-ox), kz, fw); }
    // (worn)
    let worn = mix(1.0, 0.55 + 0.45 * noise(p * 5.0), detail);
    let pc = select(vec3f(0.55, 0.55, 0.52), vec3f(0.6, 0.42, 0.08), pt.y > 0.5);
    a = mix(a, pc, pt.x * worn);
    // the kerb's shadow along the road's edge
    let toKerb = min(select(1e3, wz - abs(ox), onZ && !inX), select(1e3, wx - abs(oz), onX && !inZ));
    a *= 1.0 - 0.5 * (1.0 - smoothstep(0.0, 0.04 + fw, toKerb));
    return a;
  }
  // the pavement: slabs, and the kerb along its edge
  let toRoad = min(select(1e3, abs(ox) - wz, inZ), select(1e3, abs(oz) - wx, inX));
  if (toRoad < 0.07) { return vec3f(0.36, 0.355, 0.34) * (0.95 + 0.1 * hash1(floor(p / 0.6))); }
  let slab = floor(p / 0.5);
  let tone = mix(1.0, 0.9 + 0.2 * hash1(slab + 3.0), detail);
  let joint = (1.0 - pulses(p.x / 0.5 + 0.5, 0.94, fw / 0.5) * pulses(p.y / 0.5 + 0.5, 0.94, fw / 0.5)) * detail;
  let stain = 1.0 + (noise(p * 1.1) - 0.5) * 0.25;
  return vec3f(0.3, 0.295, 0.28) * tone * stain * (1.0 - 0.35 * joint);
}

// --- trees and cars ---------------------------------------------------------------------------------------------
// Street trees along the pavements' kerbs (most of the avenues', some of the streets'), and cars in the lanes, parked
// along the avenues' kerbs and driving, each lane's traffic its own way at its own speed (by the world's clock, so the
// ending's rewind drives them backwards; none driving while hook 1's clock races through the time-lapse, where the
// long exposure's light trails are the traffic). Each is found by the city's walk in the block it stands in: a tree
// never reaches over a junction, and a car's lane is the half of the road on its block's side.

const TREE = 14;
const CAR = 15;              // (and the street's other things: its sub says which: 0 a car, 1 a lamp, 2 a signal)
const TREE_GAP = 2.6;

// whether the streets round block c have their trees and cars: the city pass, not verse 3's die, not while verse 2 has
// the city in the old pipeline's pictures, not in the plaza
fn thingsAt(c: vec2i) -> bool {
  if (dieOn() && dieShare(c) > 0.0) { return false; }
  if (inPlaza(middle(c))) { return false; }
  if (verse2() && stageOf(c) >= 1.0 && since(2, middle(c)) < R.look2.x) { return false; }
  return true;
}

// A road's line, from block c's side: 0 west (the road along z at x = c.x C), 1 east, 2 south (along x at z = c.y C), 3
// north. (its line number k, the axis it runs along: 0 z, 1 x, and the side the block is on: +1 or -1)
fn sideOf(c: vec2i, s: i32) -> vec3i {
  if (s == 0) { return vec3i(c.x, 0, 1); }
  if (s == 1) { return vec3i(c.x + 1, 0, -1); }
  if (s == 2) { return vec3i(c.y, 1, 1); }
  return vec3i(c.y + 1, 1, -1);
}

// Tree i along a road's line (k, axis), on side sd: its trunk's foot (y 0), its size, its seed; or none (w < 0). Its
// crown leans out over the road, clear of the facade behind it (the walls would cut the crowns square): the
// avenues' trees full grown, the narrow streets' young ones by the kerb.
fn treeAt(k: i32, axis: i32, sd: i32, i: f32) -> vec4f {
  let C = R.map.x;
  let w = road(k) - pavementW(k);
  let id = vec2f(f32(k) * 2.0 + f32(sd), i + f32(axis) * 5000.0);
  let av = avenue(k);
  let dens = select(0.4, 0.88, av);
  if (lattice(id + vec2f(7000.0, 0.0)) > dens) { return vec4f(-1.0); }
  let along = (i + 0.5) * TREE_GAP + (lattice(id + vec2f(7100.0, 0.0)) - 0.5) * 0.5;
  let across = f32(k) * C + f32(sd) * (w + select(0.15, 0.36, av));
  // (none near a junction: its crown would reach over the road crossing)
  let j = along - floor(along / C + 0.5) * C;
  let kj = i32(floor(along / C + 0.5));
  if (abs(j) < road(kj) + 1.3) { return vec4f(-1.0); }
  let at = select(vec2f(along, across), vec2f(across, along), axis == 0);
  let size = select(0.55 + 0.1, 0.8 + 0.15, av) * (0.86 + 0.14 * lattice(id + vec2f(7200.0, 0.0)));
  // (which way it leans, towards the road's middle: 0 -x, 1 +x, 2 -z, 3 +z; packed with its size)
  let lean = select(select(2.0, 3.0, sd < 0), select(0.0, 1.0, sd < 0), axis == 0);
  return vec4f(at.x, 0.0, at.y, size + 2.0 * lean);
}
// (an entry's code: a tree's below 10, its size and its lean (4, a park's: upright); a car's 10 to 15; a lamp's 20 to 23;
// a signal's 30. A tree is told by a code below 10, not 9: a park's taller trees are 9 to 9.19.)
fn isTree(code: f32) -> bool { return code < 10.0; }
// a tree's entry's size, and its crown's middle (its trunk's foot moved out over the road)
fn treeSize(code: f32) -> f32 { return code - 2.0 * floor(code * 0.5); }
fn treeCrownFoot(x: f32, z: f32, code: f32) -> vec4f {
  let lean = i32(floor(code * 0.5));
  let s = treeSize(code);
  var d = select(select(vec2f(0.0, -1.0), vec2f(0.0, 1.0), lean == 3), select(vec2f(-1.0, 0.0), vec2f(1.0, 0.0), lean == 1), lean < 2);
  if (lean >= 4) { d = vec2f(0.0); }                                  // (a park's: upright)
  return vec4f(x + d.x * 0.45 * s, 0.0, z + d.y * 0.45 * s, s);
}
// its crown, three spheres (centre, radius), and how high its trunk goes
fn crown(t: vec4f, k: i32) -> vec4f {
  let s = t.w;
  let h = lattice(vec2f(t.x, t.z) * 3.1 + f32(k) * 17.0);
  let g = lattice(vec2f(t.z, t.x) * 2.7 + f32(k) * 13.0);
  if (k == 0) { return vec4f(t.x, 1.75 * s, t.z, 0.6 * s); }
  // the others round it, each its own way out and up
  let a = (f32(k) * 1.257 + h * 0.9) * 6.2832 / 4.0 * 4.0;
  let off = vec2f(cos(a), sin(a)) * (0.38 + 0.12 * g) * s;
  let up = (select(-0.2, 0.25, (k & 1) == 0) + 0.15 * h) * s;
  return vec4f(t.x + off.x, 1.75 * s + up, t.z + off.y, (0.36 + 0.14 * g) * s);
}

fn sphereT(ro: vec3f, rd: vec3f, s: vec4f) -> f32 {
  let o = ro - s.xyz;
  let b = dot(o, rd);
  let c = dot(o, o) - s.w * s.w;
  let d = b * b - c;
  if (d < 0.0) { return 1e9; }
  let t = -b - sqrt(d);
  return select(1e9, t, t > 1e-4);
}

// The lanes of a road's line on one side: their offsets from its middle (out to the kerb), whether they're driven or
// parked, and their traffic.
struct Lane { off: f32, speed: f32, gap: f32, dens: f32 };
fn laneOf(k: i32, sd: i32, n: i32, axis: i32) -> Lane {
  var l: Lane;
  l.off = -1.0;
  // (driving on the right: the lane on side +1 runs towards +along; and only the roads along z driven, so no two cars
  // ever meet in a junction: the cross streets' cars are parked)
  let dir = f32(sd) * select(0.0, 1.0, axis == 0);
  if (avenue(k)) {
    if (n == 0) { l.off = 0.45; l.speed = 3.2 * dir; l.gap = 3.0; l.dens = 0.22; }
    if (n == 1) { l.off = 1.25; l.speed = 2.6 * dir; l.gap = 2.8; l.dens = 0.28; }
    if (n == 2) { l.off = 1.95; l.speed = 0.0; l.gap = 1.75; l.dens = 0.55; }
  } else if (n == 0) { l.off = 0.42; l.speed = 2.2 * dir; l.gap = select(1.75, 3.4, axis == 0); l.dens = select(0.4, 0.16, axis == 0); }
  // (the build's time-lapse: the rush hour, more driving)
  if (R.look2.w > 0.0 && l.speed != 0.0) { l.dens = min(0.7, l.dens * 2.2); }
  return l;
}
// the traffic's clock: the world's, unless hook 1's clock is racing (then nothing drives; but in the build's time-lapse,
// R.look2.w, they drive at whatever pace the world's clock is run)
fn trafficT() -> f32 { return R.modelCol.w; }
fn trafficMoves() -> bool { return !(R.env.w > R.modelCol.w + 0.5) || R.look2.w > 0.0; }
// the build's time-lapse: how many times faster than the song the world's clock runs now (the rain's shutter, R.look2.z)
fn worldRate() -> f32 { return 1.0 + R.look2.z; }

// car i of a lane: its middle (along, across: world, the across along the road's normal axis), or none (x < -1e4)
fn carAt(k: i32, axis: i32, sd: i32, ln: Lane, li: i32, i: f32) -> vec2f {
  let id = vec2f(f32(k) * 8.0 + f32(sd) * 3.0 + f32(li), i + f32(axis) * 9000.0);
  if (lattice(id + vec2f(3300.0, 0.0)) > ln.dens) { return vec2f(-1e5); }
  if (ln.speed != 0.0 && !trafficMoves()) { return vec2f(-1e5); }
  // (in the build's time-lapse a driving car is gone into its light as the clock speeds up, as a long exposure loses
  // what moves: each at its own pace, between 2x and 8x; back when the clock stops)
  if (ln.speed != 0.0 && R.look2.w > 0.0 && worldRate() > 2.0 + 6.0 * lattice(id + vec2f(3500.0, 0.0))) { return vec2f(-1e5); }
  let along = (i + 0.5) * ln.gap + ln.speed * trafficT() + (lattice(id + vec2f(3400.0, 0.0)) - 0.5) * 0.3 * select(1.0, 0.0, ln.speed != 0.0);
  // (none parked in the junctions or on the crossings)
  let C = R.map.x;
  let kj = i32(floor(along / C + 0.5));
  if (ln.speed == 0.0 && abs(along - f32(kj) * C) < road(kj) + 1.65) { return vec2f(-1e5); }
  return vec2f(along, f32(k) * C + f32(sd) * ln.off);
}
// The build's time-lapse (R.look2.w > 0): each driving car's lights drawn on the road along its lane, over the world's
// time the shutter has seen (R.glitch.z: a quarter of a second of the song's, however much of the world's that is),
// white the cars coming south, red those going north, as a long exposure draws them. At the song's pace a short glow
// with each car; as the clock runs faster the streaks lengthen into rivers of light; when it stops they shrink back to
// the cars. (Only the roads along z are driven.)
fn carStreaks(p: vec3f, fw: f32, lights: f32) -> vec3f {
  let C = R.map.x;
  let k = i32(floor(p.x / C + 0.5));
  let off = p.x - f32(k) * C;
  let sd = select(-1, 1, off > 0.0);
  let E = max(R.glitch.z, 0.0);
  let T = trafficT();
  var e = vec3f(0.0);
  for (var n = 0; n < 2; n++) {
    let ln = laneOf(k, sd, n, 0);
    if (ln.off < 0.0 || ln.speed == 0.0) { continue; }
    // (a line of light a lane's lamps wide, its light kept as it's seen smaller, so a street far off still shows its river)
    let w = max(0.09, fw);
    let across = exp(-0.5 * pow((abs(off) - ln.off) / w, 2.0)) * 0.09 / w;
    if (across < 0.002) { continue; }
    // car i's middle m at (i + 0.5) gap + v T; its streak from there back the way it came, v E, and its own length either
    // side: [min(m, m - d), max(m, m - d)] widened by 0.55; it reaches this point a when m is within [a + min(0, d) - 0.55,
    // a + max(0, d) + 0.55]
    let d = ln.speed * E;
    let a = p.z;
    let i0 = i32(ceil((a + min(0.0, d) - 0.55 - ln.speed * T) / ln.gap - 0.5));
    let i1 = i32(floor((a + max(0.0, d) + 0.55 - ln.speed * T) / ln.gap - 0.5));
    var lit = 0.0;
    for (var i = i0; i <= min(i1, i0 + 9); i++) {
      let id = vec2f(f32(k) * 8.0 + f32(sd) * 3.0 + f32(n), f32(i));
      if (lattice(id + vec2f(3300.0, 0.0)) > ln.dens) { continue; }
      let m = (f32(i) + 0.5) * ln.gap + ln.speed * T;
      let s0 = min(m, m - d) - 0.55;
      let s1 = max(m, m - d) + 0.55;
      lit = max(lit, smoothstep(s0 - w, s0 + w, a) * (1.0 - smoothstep(s1 - w, s1 + w, a)));
    }
    let col = select(vec3f(1.0, 0.08, 0.03), vec3f(1.0, 0.85, 0.6), sd > 0);
    e += col * across * lit;
  }
  return e * lights * 7.0;
}

// a car's two boxes (body, cabin), from its middle (along, across) along its axis
fn carBox(m: vec2f, axis: i32, part: i32) -> array<vec3f, 2> {
  var lo: vec3f;
  var hi: vec3f;
  if (part == 0) { lo = vec3f(-0.73, 0.06, -0.3); hi = vec3f(0.73, 0.3, 0.3); }
  else { lo = vec3f(-0.42, 0.3, -0.28); hi = vec3f(0.34, 0.49, 0.28); }
  // (along is z for axis 0, x for axis 1)
  if (axis == 0) { return array<vec3f, 2>(vec3f(m.y + lo.z, lo.y, m.x + lo.x), vec3f(m.y + hi.z, hi.y, m.x + hi.x)); }
  return array<vec3f, 2>(vec3f(m.x + lo.x, lo.y, m.y + lo.z), vec3f(m.x + hi.x, hi.y, m.y + hi.z));
}

// A tree: its leaves in clusters (lumpy light and dark, the light let through them when the sun's behind), its trunk.
// A car: its paint under a clear coat that mirrors the sky, its windows, its wheels, its lights at night (white ahead,
// red behind).
fn streetThing(p: vec3f, n0: vec3f, rd: vec3f, h: Hit, fw: f32, sun: f32, open: f32, lights: f32) -> vec3f {
  let v = -rd;
  let L = sunDir();
  let detail = clamp(1.0 - fw * 10.0, 0.0, 1.0);
  if (h.kind == TREE) {
    let tr = treeAtPoint(p, h.c);
    if (dot(tr.xyz, tr.xyz) < 0.5) { return diffuse(n0, vec3f(0.07, 0.055, 0.04), sun, open * 0.5); }
    let k = tr.w;
    // the clusters of leaves: the normal tipped and the light broken up, finer up close
    let q = p * 6.0 + k * 40.0;
    let lump = vec3f(noise(q.xz + q.y), noise(q.zy + 3.0), noise(q.xy + 7.0)) - 0.5;
    let n = normalize(tr.xyz + lump * 0.9);
    let fine = noise(p.xz * 47.0 + p.y * 31.0 + k * 20.0);
    let leafy = (0.75 + 0.5 * noise(p.xz * 16.0 + p.y * 9.0 + k * 10.0) * mix(0.5, 1.0, detail)) * mix(1.0, 0.55 + 0.9 * fine, detail);
    let base = mix(vec3f(0.05, 0.09, 0.025), vec3f(0.13, 0.16, 0.05), k) * leafy;
    let inner = 0.55 + 0.45 * smoothstep(-0.6, 0.6, tr.y);              // darker underneath, inside the crown
    var col = diffuse(n, base * inner, sun, open * inner);
    col += sunLight() * sun * base * 0.5 * max(dot(-tr.xyz, L), 0.0);   // (the sun through the leaves)
    return col;
  }
  if (h.sub == 1 || h.sub == 2) { return furniture(p, n0, rd, h, fw, sun, open, lights); }
  // a car
  let ci = carAtPoint(p, h.c);
  let k = ci.x;
  var paint = vec3f(0.45, 0.45, 0.44);
  if (k < 0.16) { paint = vec3f(0.025); }
  else if (k < 0.3) { paint = vec3f(0.3, 0.31, 0.32); }
  else if (k < 0.42) { paint = vec3f(0.11, 0.115, 0.12); }
  else if (k < 0.52) { paint = vec3f(0.02, 0.035, 0.1); }
  else if (k < 0.6) { paint = vec3f(0.3, 0.02, 0.02); }
  else if (k < 0.66) { paint = vec3f(0.55, 0.36, 0.02); }                  // a taxi
  let y = p.y;
  let a = ci.y;
  // (the slopes' normals, which the land texture's face can't keep: the bonnet and boot, the windscreen and rear window)
  var n = n0;
  let ax = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), ci.w < 0.5);
  if (n0.y > 0.5) {
    if (y > 0.31 && (a > 0.15 || a < -0.23)) { n = normalize(ax * sign(a) * 0.15 + vec3f(0.0, 0.2, 0.0)); }
    else if (y <= 0.31 && abs(a) > 0.47) { n = normalize(ax * sign(a) * 0.09 + vec3f(0.0, 0.25, 0.0)); }
  }
  let side = abs(n.y) < 0.5;
  let alongN = abs(dot(n, ax)) > 0.5;                                   // a face at one end
  // the cabin's windows
  let glass = y > 0.32 && y < 0.47 && n.y < 0.9;
  let wheel = side && !alongN && y < 0.17 && abs(abs(a) - 0.47) < 0.12;
  var alb = paint;
  if (glass) { alb = vec3f(0.015); }
  if (wheel) { alb = vec3f(0.02); }
  if (y < 0.1) { alb *= 0.4; }
  var col = diffuse(n, alb, sun, open);
  let r = reflect(rd, n);
  let F = fresnel(select(0.05, 0.04, glass), dot(n, v)) * select(0.7, 1.0, glass) * select(1.0, 0.2, wheel);
  col += F * select(skyAt(r), amb[6].rgb, r.y < 0.0) + sunLight() * sun * ggx(n, v, L, select(0.15, 0.06, glass)) * F;
  // at night its lights: white ahead, red behind (parked: none)
  if (alongN && ci.z != 0.0 && y > 0.16 && y < 0.24 && lights > 0.0) {
    let ahead = sign(a) == ci.z;
    col += select(vec3f(1.0, 0.05, 0.02) * 2.0, vec3f(1.0, 0.92, 0.75) * 5.0, ahead) * lights;
  }
  return col;
}


// A car's part: its box, its top edges at each end cut off by a sloping plane: the body's bonnet and boot, the cabin's
// windscreen and rear window (a convex solid: where the ray is inside every plane at once).
fn carPart(ro: vec3f, rd: vec3f, inv: vec3f, lo: vec3f, hi: vec3f, axis: i32, part: i32) -> Box {
  var b = box(ro, inv, rd, lo, hi);
  if (b.t >= 1e8) { return b; }
  // the slopes, in the car's own terms: along (u), up (y)
  let ax = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), axis == 0);
  let mid = dot((lo + hi) * 0.5, ax);
  let half = dot(hi - lo, ax) * 0.5;
  let top = hi.y;
  let drop = select(0.09, 0.15, part == 1);                      // how far down each end's slope reaches
  let run = select(0.25, 0.2, part == 1);                        // and how far in along the top
  // each slope a plane through (end - 0, top - drop) and (end - run, top), its normal out and up
  let ns = normalize(vec2f(drop, run));
  var tIn = b.t;
  var nIn = b.n;
  var tOut = 1e9;
  // (the box's far side: where the ray leaves it)
  let ta = (lo - ro) * inv;
  let tc = (hi - ro) * inv;
  tOut = min(min(max(ta.x, tc.x), max(ta.y, tc.y)), max(ta.z, tc.z));
  for (var e = 0; e < 2; e++) {
    let sgn = select(-1.0, 1.0, e == 1);
    let n = normalize(ax * (sgn * ns.x) + vec3f(0.0, ns.y, 0.0));
    let pt = ax * (mid + sgn * (half - run)) + vec3f(0.0, top, 0.0);
    let d = dot(n, rd);
    let dist = dot(n, ro) - dot(n, pt + (lo + hi) * 0.5 * (vec3f(1.0) - ax - vec3f(0.0, 1.0, 0.0)));
    if (abs(d) < 1e-6) { if (dist > 0.0) { b.t = 1e9; return b; } continue; }
    let t = -dist / d;
    if (d < 0.0) { if (t > tIn) { tIn = t; nIn = n; } } else { tOut = min(tOut, t); }
  }
  if (tIn > tOut || tIn <= 0.0) { b.t = 1e9; return b; }
  b.t = tIn;
  b.n = nIn;
  return b;
}

// Thing k on block c's roof (lo, hi: its top box), as the massing pass worked it out
fn roofItem(c: vec2i, lo: vec3f, hi: vec3f, k: i32, kind: i32) -> array<vec3f, 2> {
  if (portalCell(c)) { return array<vec3f, 2>(vec3f(1.0), vec3f(0.0)); }   // (the city of cities' roof: the next city)
  let ki = keyIndex(c);
  let it = cells[ki].item[k];
  if (it.z <= 0.0) { return array<vec3f, 2>(vec3f(1.0), vec3f(0.0)); }
  let m = mix(lo.xz, hi.xz, it.xy);
  let hs = min(it.zw, (hi.xz - lo.xz) * 0.24);
  return array<vec3f, 2>(vec3f(m.x - hs.x, hi.y, m.y - hs.y), vec3f(m.x + hs.x, hi.y + cells[ki].itemH[k], m.y + hs.y));
}

// The massing pass: each block of the plan, worked out as the copy of it nearest the camera stands (its lot, its
// height now).
@compute @workgroup_size(8, 8) fn massing(@builtin(global_invocation_id) id: vec3u) {
  let n = grid() * 2;
  if (i32(id.x) >= n.x || i32(id.y) >= n.y) { return; }
  let w = vec2i(id.xy);
  let cc = vec2i(floor(R.cam.xz / R.map.x));
  let c = w + n * vec2i(round(vec2f(cc - w) / vec2f(n)));
  let b = block(c);
  var d: CellDetail;
  let m = massCompute(c, b);
  let l = m.f0;
  d.mass = vec4f(f32(m.n), m.t0, b.x - m.t1, f32(facadeOf(c, b.y, b.x, -1).kind));
  d.in1 = vec4f(m.f1.xy - l.xy, l.zw - m.f1.zw);
  d.in2 = vec4f(m.f2.xy - l.xy, l.zw - m.f2.zw);
  let tb = massTop(m);
  let kind = i32(d.mass.w);
  for (var k = 0; k < 4; k++) {
    let e = roofCompute(c, tb[0], tb[1], k, kind);
    if (e[0].x < e[1].x) {
      d.item[k] = vec4f((e[0].xz + e[1].xz) * 0.5 - tb[0].xz, (e[1].xz - e[0].xz) * 0.5);
      d.item[k] = vec4f(d.item[k].xy / max(tb[1].xz - tb[0].xz, vec2f(0.01)), d.item[k].zw);
      d.itemH[k] = e[1].y - e[0].y;
    }
  }
  cellsW[id.y * 128u + id.x] = d;
}

// The things pass: each block of the window round the camera, its trees and cars now (a car belongs to every block its
// length reaches into, so one driving through a junction is found from both sides of it).
fn carCode(axis: i32, dir: f32) -> f32 { return 10.0 + f32(axis) + 2.0 * (dir + 1.0); }
@compute @workgroup_size(8, 8) fn thingsPass(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= u32(THINGS_WIN) || id.y >= u32(THINGS_WIN)) { return; }
  let c = thingsOrigin() + vec2i(id.xy);
  let base = (id.y * u32(THINGS_WIN) + id.x) * (THINGS_PER + THINGS_HEAD);
  let at0 = base + THINGS_HEAD;
  var count = 0u;
  if (thingsAt(c)) {
    let C = R.map.x;
    for (var s = 0; s < 4; s++) {
      let L = sideOf(c, s);
      let k = L.x;
      let axis = L.y;
      let sd = L.z;
      // the block's stretch along this road
      let a0 = f32(select(c.x, c.y, axis == 0)) * C;
      let a1 = a0 + C;
      // its trees, and in every fourth tree's place a street lamp
      for (var i = floor(a0 / TREE_GAP); i <= floor(a1 / TREE_GAP); i += 1.0) {
        if (count >= THINGS_PER) { continue; }
        if (lampSlot(i)) {
          let lp = lampAt(k, axis, sd, i);
          let along = select(lp.x, lp.y, axis == 0);
          if (lp.z > 0.0 && along >= a0 && along < a1) { thingsW[at0 + count] = vec4f(lp.x, lp.y, lp.z, 0.0); count++; }
          continue;
        }
        let tr = treeAt(k, axis, sd, i);
        let along = select(tr.x, tr.z, axis == 0);
        if (tr.y < 0.0 || along < a0 || along >= a1) { continue; }
        thingsW[at0 + count] = vec4f(tr.x, tr.z, tr.w, lattice(tr.xz * 1.3));     // (tr.w: size and lean)
        count++;
      }
      // its cars, lane by lane
      for (var li = 0; li < 3; li++) {
        let ln = laneOf(k, sd, li, axis);
        if (ln.off < 0.0) { continue; }
        let sh = ln.speed * trafficT();
        for (var i = floor((a0 - 0.8 - sh) / ln.gap - 0.5); i <= floor((a1 + 0.8 - sh) / ln.gap - 0.5) + 1.0; i += 1.0) {
          let m = carAt(k, axis, sd, ln, li, i);
          if (m.x < -1e4 || m.x + 0.75 < a0 || m.x - 0.75 >= a1 || count >= THINGS_PER) { continue; }
          let at = select(vec2f(m.x, m.y), vec2f(m.y, m.x), axis == 0);
          thingsW[at0 + count] = vec4f(at.x, at.y, carCode(axis, sign(ln.speed)), lattice(vec2f(i, f32(k) * 8.0 + f32(li)) + vec2f(f32(axis) * 77.0, f32(sd) * 31.0)));
          count++;
        }
      }
    }
  }
  // a park (a block of the plan with no building): its trees, a jittered grid of them clear of its paths
  if (thingsAt(c) && block(c).x <= 0.0) {
    let l = lot(c);
    let size = l.zw - l.xy;
    let mid = (l.xy + l.zw) * 0.5;
    for (var g = 0; g < 9; g++) {
      if (count >= THINGS_PER) { continue; }
      let q = vec2f(f32(g % 3), f32(g / 3));
      let k = lattice(vec2f(c) * 3.0 + q + 9100.0);
      if (k > 0.8) { continue; }
      let at = l.xy + (q + 0.5 + (vec2f(lattice(vec2f(c) + q * 7.0 + 9200.0), lattice(vec2f(c) + q * 5.0 + 9300.0)) - 0.5) * 0.4) / 3.0 * size;
      if (abs(at.x - mid.x) < 0.75 || abs(at.y - mid.y) < 0.75) { continue; }
      thingsW[at0 + count] = vec4f(at.x, at.y, 0.95 + 0.3 * k + 8.0, lattice(at * 1.3));
      count++;
    }
  }
  // a traffic signal on each of the block's corners, at the pavement's corner by the junction
  if (thingsAt(c)) {
    let C = R.map.x;
    for (var q = 0; q < 4; q++) {
      if (count >= THINGS_PER) { continue; }
      let ex = select(c.x, c.x + 1, (q & 1) == 1);
      let ez = select(c.y, c.y + 1, (q & 2) == 2);
      let inX = select(1.0, -1.0, (q & 1) == 1);
      let inZ = select(1.0, -1.0, (q & 2) == 2);
      // (none at a junction on the plaza's edge: nothing to hold the eye there but the spheres and the Model)
      var byPlaza = false;
      for (var j = 0; j < 4; j++) { byPlaza = byPlaza || inPlaza(middle(vec2i(ex - 1 + (j & 1), ez - 1 + (j >> 1)))); }
      if (byPlaza) { continue; }
      let at = vec2f(f32(ex) * C + inX * (road(ex) - pavementW(ex) + 0.12), f32(ez) * C + inZ * (road(ez) - pavementW(ez) + 0.12));
      thingsW[at0 + count] = vec4f(at.x, at.y, 30.0, lattice(vec2f(f32(ex), f32(ez)) + 8800.0));
      count++;
    }
  }
  thingsW[base] = vec4f(f32(count), 0.0, 0.0, 0.0);
  // the ones in view, listed for the drawing: counted, their places taken in the list at once, then written
  if (off(1u)) { return; }
  var seen = 0u;
  for (var i = 0u; i < count; i++) { if (thingSeen(thingsW[at0 + i])) { seen++; } }
  if (seen == 0u) { return; }
  var at = atomicAdd(&thingDraws.count, seen);
  let blk = id.y * u32(THINGS_WIN) + id.x;
  for (var i = 0u; i < count; i++) {
    if (thingSeen(thingsW[at0 + i])) { thingDraws.ids[at] = (blk << 5u) | i; at++; }
  }
}
// (the list emptied before the things pass, each frame)
@compute @workgroup_size(1) fn thingsReset() {
  thingDraws.corners = 36u;
  atomicStore(&thingDraws.count, 0u);
  thingDraws.first = 0u;
  thingDraws.firstInstance = 0u;
}
// Whether any of a thing could be in view: its box's bounding sphere against the four sides of the camera's view and
// behind it.
fn thingSeen(e: vec4f) -> bool {
  let b = thingBounds(e);
  let r = length(b[1] - b[0]) * 0.5;
  let B = camBasis();
  let d = (b[0] + b[1]) * 0.5 - R.cam.xyz;
  let f = dot(d, B[0]);
  if (f < -r) { return false; }
  let k = tan(R.view.z * 0.5);
  if (abs(dot(d, B[1])) - k * f > r * sqrt(1.0 + k * k)) { return false; }
  let ky = k * realRes().y / realRes().x;
  let top = R.view.w + ky;
  let bottom = R.view.w - ky;
  let y = dot(d, B[2]);
  return y - top * f <= r * sqrt(1.0 + top * top) && bottom * f - y <= r * sqrt(1.0 + bottom * bottom);
}

// Street lamps: one in every fourth tree's place along the kerbs (about 30 metres apart), a pole with an arm out over
// the road and the lamp at its end. A lamp's (x, z, code: 20 + which way its arm points: 0 -x, 1 +x, 2 -z, 3 +z), or
// none (z 0).
fn lampSlot(i: f32) -> bool { return i - 4.0 * floor(i * 0.25) == 2.0; }
fn lampAt(k: i32, axis: i32, sd: i32, i: f32) -> vec3f {
  let C = R.map.x;
  let along = (i + 0.5) * TREE_GAP;
  let kj = i32(floor(along / C + 0.5));
  if (abs(along - f32(kj) * C) < road(kj) + 1.0) { return vec3f(0.0); }
  let across = f32(k) * C + f32(sd) * (road(k) - pavementW(k) + 0.1);
  let at = select(vec2f(along, across), vec2f(across, along), axis == 0);
  let dir = select(select(2.0, 3.0, sd < 0), select(0.0, 1.0, sd < 0), axis == 0);
  return vec3f(at, 20.0 + dir);
}
fn dirOf(code: f32) -> vec3f {
  let d = i32(code) & 3;
  return select(select(vec3f(0.0, 0.0, -1.0), vec3f(0.0, 0.0, 1.0), d == 3), select(vec3f(-1.0, 0.0, 0.0), vec3f(1.0, 0.0, 0.0), d == 1), d < 2);
}
const ARM = 0.6;
const LAMP_Y = 2.55;
// a lamp's parts: 0 its pole, 1 its arm, 2 its lamp
fn lampPart(e: vec4f, part: i32) -> array<vec3f, 2> {
  let d = dirOf(e.z);
  let base = vec3f(e.x, 0.0, e.y);
  if (part == 0) { return array<vec3f, 2>(base + vec3f(-0.035, 0.0, -0.035), base + vec3f(0.035, LAMP_Y + 0.05, 0.035)); }
  let tip = base + d * ARM;
  if (part == 1) {
    let lo = min(base, tip) - vec3f(0.02);
    let hi = max(base, tip) + vec3f(0.02);
    return array<vec3f, 2>(vec3f(lo.x, LAMP_Y, lo.z), vec3f(hi.x, LAMP_Y + 0.05, hi.z));
  }
  let side = vec3f(1.0) - abs(d) - vec3f(0.0, 1.0, 0.0);
  let h = abs(d) * 0.16 + side * 0.07;
  let m = tip - d * 0.12;
  return array<vec3f, 2>(vec3f(m.x - h.x, LAMP_Y - 0.06, m.z - h.z), vec3f(m.x + h.x, LAMP_Y + 0.02, m.z + h.z));
}
// a traffic signal's parts: 0 its pole, 1 its head (lights on all four sides)
fn signalPart(e: vec4f, part: i32) -> array<vec3f, 2> {
  let b = vec3f(e.x, 0.0, e.y);
  if (part == 0) { return array<vec3f, 2>(b + vec3f(-0.03, 0.0, -0.03), b + vec3f(0.03, 1.62, 0.03)); }
  return array<vec3f, 2>(b + vec3f(-0.07, 1.6, -0.07), b + vec3f(0.07, 2.02, 0.07));
}
// which of a signal's lights is lit, for the traffic along an axis: 0 red, 1 amber, 2 green (each junction its own
// moment in a 20 second cycle; the two roads' traffic in turn)
fn signalState(seed: f32, axis: i32) -> i32 {
  var ph = fract(trafficT() / 20.0 + seed);
  if (axis == 1) { ph = fract(ph + 0.5); }
  if (ph < 0.45) { return 2; }
  if (ph < 0.5) { return 1; }
  return 0;
}

// a car's middle as (along, across), and its axis, from its entry
fn carFrom(e: vec4f) -> vec3f {
  let axis = i32(e.z - 10.0) & 1;
  return vec3f(select(e.x, e.y, axis == 0), select(e.y, e.x, axis == 0), f32(axis));
}

// The box a thing stands in, which a ray must meet to meet it: a tree's crown and trunk, a lamp's or a signal's pole and
// arm, a car's body and cabin. (A crown's top may stand a little above its box: cut off where the box ends, as always.)
fn thingBounds(e: vec4f) -> array<vec3f, 2> {
  if (isTree(e.z)) {
    let tr = treeCrownFoot(e.x, e.y, e.z);
    let s0 = tr.w;
    return array<vec3f, 2>(vec3f(min(e.x, tr.x) - 1.05 * s0, 0.0, min(e.y, tr.z) - 1.05 * s0),
                           vec3f(max(e.x, tr.x) + 1.05 * s0, 2.6 * s0, max(e.y, tr.z) + 1.05 * s0));
  }
  if (e.z >= 20.0) {
    return array<vec3f, 2>(vec3f(e.x - ARM - 0.2, 0.0, e.y - ARM - 0.2), vec3f(e.x + ARM + 0.2, 2.65, e.y + ARM + 0.2));
  }
  let m = carFrom(e);
  let body = carBox(m.xy, i32(m.z), 0);
  return array<vec3f, 2>(body[0], body[1] + vec3f(0.0, 0.2, 0.0));
}

// Where a ray meets one thing, if nearer than best: its parts tested inside its box. (lowY: the lowest the ray is in the
// thing's block, for skipping what stands lower; shadow: for a ray to the sun, the trees only, each as its crown's main
// sphere)
struct Thing { t: f32, kind: i32, n: vec3f, sub: i32 };
fn thingOne(ro: vec3f, rd: vec3f, inv: vec3f, e: vec4f, lowY: f32, shadow: bool, best: ptr<function, Thing>) {
  if (isTree(e.z)) {
    let tr = treeCrownFoot(e.x, e.y, e.z);
    let s0 = tr.w;
    if (lowY > 2.75 * s0) { return; }
    if (shadow) {
      let ts = sphereT(ro, rd, crown(tr, 0) * vec4f(1.0, 1.0, 1.0, 1.3));
      if (ts < (*best).t) { (*best).t = ts; (*best).kind = TREE; }
      return;
    }
    let bnd = thingBounds(e);
    let bb = box(ro, inv, rd, bnd[0], bnd[1]);
    if (bb.t >= (*best).t) { return; }
    let trunk = box(ro, inv, rd, vec3f(e.x - 0.05, 0.0, e.y - 0.05), vec3f(e.x + 0.05, 1.4 * s0, e.y + 0.05));
    if (trunk.t < (*best).t) { (*best).t = trunk.t; (*best).kind = TREE; (*best).n = trunk.n; }
    for (var q = 0; q < 5; q++) {
      let sp = crown(tr, q);
      let ts = sphereT(ro, rd, sp);
      if (ts < (*best).t) { (*best).t = ts; (*best).kind = TREE; (*best).n = normalize(ro + rd * ts - sp.xyz); (*best).sub = 0; }
    }
  } else if (e.z >= 20.0) {
    // (their thin shadows not worth a shadow ray's while)
    if (shadow || lowY > 2.65) { return; }
    let lamp = e.z < 29.0;
    let bnd = thingBounds(e);
    let bb = box(ro, inv, rd, bnd[0], bnd[1]);
    if (bb.t >= (*best).t) { return; }
    for (var part = 0; part < 3; part++) {
      if (!lamp && part == 2) { continue; }
      var bx: array<vec3f, 2>;
      if (lamp) { bx = lampPart(e, part); } else { bx = signalPart(e, part); }
      let bc = box(ro, inv, rd, bx[0], bx[1]);
      if (bc.t < (*best).t) { (*best).t = bc.t; (*best).kind = CAR; (*best).n = bc.n; (*best).sub = select(2, 1, lamp); }
    }
  } else if (!shadow && lowY < 0.5) {
    let m = carFrom(e);
    let axis = i32(m.z);
    let bnd = thingBounds(e);
    let bb = box(ro, inv, rd, bnd[0], bnd[1]);
    if (bb.t >= (*best).t) { return; }
    for (var part = 0; part < 2; part++) {
      let bx = carBox(m.xy, axis, part);
      let bc = carPart(ro, rd, inv, bx[0], bx[1], axis, part);
      if (bc.t < (*best).t) { (*best).t = bc.t; (*best).kind = CAR; (*best).n = bc.n; (*best).sub = 0; }
    }
  }
}

// The nearest tree or car a ray meets in block c between t0 and t1: (t, kind; 1e9 for none) and its normal.
fn thingsHit(ro: vec3f, rd: vec3f, inv: vec3f, c: vec2i, t0: f32, t1: f32, shadow: bool) -> Thing {
  var best: Thing;
  best.t = 1e9;
  let base = thingsBase(c);
  if (base < 0) { return best; }
  let n = u32(things[base].x);
  let lowY = min(ro.y + rd.y * t0, ro.y + rd.y * t1);
  // (seen from above, the ray's line: a thing further from it than anything of the thing reaches from its place, or
  // behind the ray's start, can't be met anywhere along the ray, and is passed over before its own test, so what the ray
  // meets is as before. A tree reaches 1.75 at most, a park's big ones; a lamp's or a signal's arm 1.14; a car 0.8.
  // opts.cityOff 8388608: every thing tested, for timing.)
  let lxz = length(rd.xz);
  let d2 = rd.xz / max(lxz, 1e-6);
  let level = lxz > 1e-4 && !off(8388608u);
  for (var i = 0u; i < n; i++) {
    let e = things[u32(base) + THINGS_HEAD + i];
    if (level) {
      let v = e.xy - ro.xz;
      let r = select(1.15, 1.8, isTree(e.z));
      if (abs(d2.x * v.y - d2.y * v.x) > r || dot(v, d2) < -r) { continue; }
    }
    thingOne(ro, rd, inv, e, lowY, shadow, &best);
  }
  if (best.t < t0 - 1e-3 || best.t > t1 + 1e-3) { best.t = 1e9; }
  return best;
}

// Which tree or car of block c a point on one belongs to, found again from where it is (the land texture keeps only the
// kind): for a tree, x, y, z its crown's normal there (0 on its trunk), w its seed; for a car, x its seed, y where along
// it the point is (-0.73 at one end, 0.73 at the other), z which way it drives (+1, -1; 0 parked), w its axis; or -1.
fn treeAtPoint(p: vec3f, c: vec2i) -> vec4f {
  let base = thingsBase(c);
  if (base < 0) { return vec4f(0.0); }
  var bestD = 1e9;
  var at = vec3f(0.0);
  var res = vec4f(0.0);
  for (var i = 0u; i < u32(things[base].x); i++) {
    let e = things[u32(base) + THINGS_HEAD + i];
    if (!isTree(e.z)) { continue; }
    let tr = treeCrownFoot(e.x, e.y, e.z);
    if (length(p.xz - vec2f(e.x, e.y)) < 0.07 && p.y < 1.4 * tr.w) { return vec4f(0.0, 0.0, 0.0, e.w); }
    for (var q = 0; q < 5; q++) {
      let sp = crown(tr, q);
      let d = abs(length(p - sp.xyz) - sp.w);
      // (the nearest sphere's centre kept, its normal worked out once, after)
      if (d < bestD) { bestD = d; at = sp.xyz; res.w = e.w; }
    }
  }
  if (bestD < 1e9) { res = vec4f(normalize(p - at), res.w); }
  return res;
}
fn carAtPoint(p: vec3f, c: vec2i) -> vec4f {
  let base = thingsBase(c);
  if (base < 0) { return vec4f(-1.0); }
  for (var i = 0u; i < u32(things[base].x); i++) {
    let e = things[u32(base) + THINGS_HEAD + i];
    if (isTree(e.z) || e.z >= 20.0) { continue; }
    let m = carFrom(e);
    let axis = i32(m.z);
    let along = select(p.x, p.z, axis == 0);
    let across = select(p.z, p.x, axis == 0);
    if (abs(along - m.x) < 0.76 && abs(across - m.y) < 0.33) {
      let code = i32(e.z - 10.0);
      return vec4f(e.w, along - m.x, f32(code >> 1) - 1.0, m.z);
    }
  }
  return vec4f(-1.0);
}

// How much a car darkens the road under it (its shadow from the sun is traced: sunlit)
fn carShade(p: vec2f, c: vec2i) -> f32 {
  return select(1.0, 0.45, carAtPoint(vec3f(p.x, 0.2, p.y), c).x >= 0.0);
}

// A street lamp or a traffic signal: dark painted steel; a lamp's lens lit at night; a signal's lights, one of them lit
// day and night.
fn furniture(p: vec3f, n: vec3f, rd: vec3f, h: Hit, fw: f32, sun: f32, open: f32, lights: f32) -> vec3f {
  let v = -rd;
  var col = diffuse(n, vec3f(0.06, 0.065, 0.07), sun, open) + sunLight() * sun * ggx(n, v, sunDir(), 0.3) * 0.04;
  let base = thingsBase(h.c);
  if (base < 0) { return col; }
  // the nearest of the block's lamps or signals
  var best = vec4f(0.0);
  var bd = 1e9;
  for (var i = 0u; i < u32(things[base].x); i++) {
    let e = things[u32(base) + THINGS_HEAD + i];
    if (e.z < 20.0) { continue; }
    let d = length(p.xz - e.xy);
    if (d < bd) { bd = d; best = e; }
  }
  if (h.sub == 1) {
    // the lamp's lens, under its head
    let tip = vec3f(best.x, 0.0, best.y) + dirOf(best.z) * (ARM - 0.12);
    if (n.y < -0.5 && length(p.xz - tip.xz) < 0.2) {
      col = mix(col * 0.5 + vec3f(0.1), vec3f(1.0, 0.72, 0.42) * 7.0, lights);
    }
    return col;
  }
  // a signal's head: its lights on each side, red over amber over green, for the traffic that side faces
  if (p.y > 1.6 && abs(n.z) > 0.5) {
    // (lit only towards the traffic it governs: the roads along z, the only ones driven)
    let axis = 0;
    let state = signalState(best.w, axis);
    let across = select(p.z - best.y, p.x - best.x, abs(n.z) > 0.5);
    for (var k = 0; k < 3; k++) {
      let cy = 1.93 - f32(k) * 0.12;
      let d = length(vec2f(across, p.y - cy));
      let on = (2 - k) == state;
      let lc = select(select(vec3f(1.0, 0.03, 0.01), vec3f(1.0, 0.5, 0.02), k == 1), vec3f(0.1, 1.0, 0.4), k == 2);
      if (d < 0.045) { col = select(lc * 0.03, lc * 6.0, on); }
    }
  }
  return col;
}

// The street lamps' light on the ground at night: each lamp's pool under its head (the lamps of the two roads nearest
// the point, both sides of each, the nearest along).
fn lampPools(p: vec2f) -> vec3f {
  let C = R.map.x;
  var e = vec3f(0.0);
  for (var axis = 0; axis < 2; axis++) {
    let across = select(p.y, p.x, axis == 0);
    let along = select(p.x, p.y, axis == 0);
    let k = i32(floor(across / C + 0.5));
    let m = round((along / TREE_GAP - 2.5) / 4.0);
    let i = 4.0 * m + 2.0;
    for (var s = 0; s < 2; s++) {
      let sd = select(-1, 1, s == 1);
      let lp = lampAt(k, axis, sd, i);
      if (lp.z <= 0.0) { continue; }
      let head = vec3f(lp.x, 0.0, lp.y) + dirOf(lp.z) * (ARM - 0.12);
      let d = p - head.xz;
      e += vec3f(1.0, 0.72, 0.42) * 7.0 / (dot(d, d) + 6.5);
    }
  }
  return e;
}

// A park's ground: grass, a little patchy, and two gravel paths crossing at its middle, a kerb of stone round it.
fn parkAlbedo(p: vec2f, l: vec4f, fw: f32) -> vec3f {
  let mid = (l.xy + l.zw) * 0.5;
  let path = max(stripe(p.x - mid.x, 0.32, fw), stripe(p.y - mid.y, 0.32, fw));
  let edge = min(min(p.x - l.x, l.z - p.x), min(p.y - l.y, l.w - p.y));
  let grass = mix(vec3f(0.06, 0.11, 0.03), vec3f(0.11, 0.16, 0.05), noise(p * 1.7)) * (0.85 + 0.3 * noise(p * 9.0));
  let gravel = vec3f(0.36, 0.33, 0.28) * (0.9 + 0.2 * noise(p * 13.0));
  var a = mix(grass, gravel, path);
  a = mix(a, vec3f(0.34, 0.33, 0.31), 1.0 - smoothstep(0.1, 0.1 + fw, edge));
  return a;
}

// --- what stands out from the walls ---------------------------------------------------------------------------------
// Fire escapes on some of the brick buildings (iron landings at each floor, their railings, the stairs zig-zagging
// between them), balconies on some of the rendered and concrete ones (a slab at each floor, a railing round it). Each
// stands out from its wall: drawn where the ray crossed it on its way to the wall (parallax), and casting its shadow on
// the wall in the sun. Only up close; further off, the wall a little darker where they are.

struct Relief { kind: i32, x0: f32, x1: f32, depth: f32, g0: f32, storey: f32, top: f32, bay: f32 };

// the railing and the stairs in a relief's front plane at (x, y): how much of the pixel they cover (0 outside)
fn reliefFront(r: Relief, x: f32, y: f32, fw: f32) -> f32 {
  if (x < r.x0 || x > r.x1 || y < r.g0 + r.storey - 0.02 || y > r.top + 0.36) { return 0.0; }
  let s = floor((y - r.g0) / r.storey);
  let fy = y - r.g0 - s * r.storey;                       // above this floor's landing (or balcony)
  if (r.kind == 2) {
    // a balcony: its slab's edge, a top rail, bars
    let xl = (fract((x - r.x0) / r.bay) - 0.5) * r.bay;
    if (abs(xl) > r.bay * 0.42) { return 0.0; }
    var m = 1.0 - smoothstep(0.075, 0.075 + fw, fy);
    m = max(m, stripe(fy - 0.31, 0.012, fw));
    m = max(m, pulses(xl / 0.065 + 0.5, 0.22, fw / 0.065) * step(fy, 0.31) * 0.85);
    return m;
  }
  // a fire escape: the landing's edge, the top rail and the balusters, and the stairs (each floor's the other way)
  var m = 1.0 - smoothstep(0.035, 0.035 + fw, fy);
  m = max(m, stripe(fy - 0.33, 0.012, fw));
  m = max(m, pulses(x / 0.07 + 0.5, 0.16, fw / 0.07) * step(fy, 0.33));
  let w = r.x1 - r.x0;
  let t = select((x - r.x0) / w, (r.x1 - x) / w, (i32(s) & 1) == 1);  // along the flight, 0 to 1
  let line = fy - t * r.storey;
  m = max(m, (1.0 - smoothstep(0.035, 0.035 + fw, abs(line))) * step(0.08, t) * step(t, 0.92));
  // its treads
  m = max(m, pulses(t * 14.0 + 0.5, 0.3, fw * 14.0 / w) * step(-0.09, line) * step(line, 0.0) * step(0.08, t) * step(t, 0.92) * 0.8);
  return m;
}
// whether (x) is under a landing or a balcony
fn reliefSlab(r: Relief, x: f32) -> bool {
  if (x < r.x0 || x > r.x1) { return false; }
  if (r.kind == 2) { return abs((fract((x - r.x0) / r.bay) - 0.5) * r.bay) < r.bay * 0.42; }
  return true;
}

fn facadeWall(p: vec3f, n: vec3f, rd: vec3f, h: Hit, fw: f32, fwy: f32, sun: f32, open: f32, refl: vec3f, lights: f32,
              ns: vec3f, force: i32) -> vec3f {
  // (the building's kind from its full height, whichever of its boxes this is; the lower of a low block's two
  // buildings one of its own); and which relief this wall has, if any (its layout as facadeCore lays it out)
  let bh = block(h.c).x;
  let split = h.sub == 0 && bh < 6.0 && massOf(h.c, vec2f(bh, h.mat)).n == 2;
  let fa = facadeOf(select(h.c, cellKey(h.c) + vec2i(57, 31), split), h.mat, bh, force);
  var r: Relief;
  r.kind = 0;
  let key = vec2f(cellKey(h.c)) + f32(faceIndex(n)) * 31.0;
  let alongX = abs(n.x) <= 0.5;
  let a0 = select(h.lo.z, h.lo.x, alongX);
  let a1 = select(h.hi.z, h.hi.x, alongX);
  let W = a1 - a0;
  let minPar = select(0.3, 0.55, fa.cornice > 0.0);
  let nst = floor((h.h - fa.ground - minPar) / fa.storey);
  let nb = max(1.0, round(W / fa.bay));
  let bay = W / nb;
  if (h.sub == 0 && nst >= 3.0 && h.lo.y < 0.5 && force < 0) {
    if (fa.kind == BRICK && hash1(key * 1.7 + 3.0) < 0.45 && nb >= 3.0) {
      r.kind = 1;
      let mid = floor(nb * 0.5);
      r.x0 = a0 + (mid - 1.0) * bay + 0.1; r.x1 = a0 + (mid + 1.0) * bay - 0.1; r.depth = 0.36;
    } else if ((fa.kind == RENDER || fa.kind == CONCRETE) && hash1(key * 2.3 + 1.0) < 0.5) {
      r.kind = 2;
      r.x0 = a0; r.x1 = a1; r.depth = 0.4;
    }
    r.g0 = fa.ground; r.storey = fa.storey; r.top = fa.ground + (nst - 1.0) * fa.storey; r.bay = bay;
  }
  // (the facade itself, from one call: facadeCore is the city's biggest function, and each call of it is a copy of it in
  // the kernel; with the relief, the sun it gets is its shadow's, and far off the wall a little darker where it is)
  let tg = select(vec3f(0.0, 0.0, 1.0), vec3f(1.0, 0.0, 0.0), alongX);
  let u = select(p.z, p.x, alongX);
  let y = p.y;
  let near = select(0.0, clamp(1.6 - fw / bay * 8.0, 0.0, 1.0), r.kind != 0);
  let L = sunDir();
  let Ln = dot(L, n);
  let D = r.depth;
  var sunC = sun;
  var dim = 1.0;
  if (r.kind != 0 && near <= 0.0) {
    let inside = select(0.0, 1.0, u > r.x0 && u < r.x1 && y > r.g0 + r.storey && y < r.top + 0.4);
    dim = 1.0 - 0.3 * inside * select(0.5, 1.0, r.kind == 1);
  }
  // the sun's shadow on the wall: through the front plane's iron, and under each landing or balcony
  if (near > 0.0 && Ln > 0.02 && L.y > 0.0) {
    let us = u + dot(L, tg) * D / Ln;
    let ys = y + L.y * D / Ln;
    var shade = reliefFront(r, us, ys, fw);
    let s = ceil((y - r.g0) / r.storey);
    let ysl = r.g0 + s * r.storey;
    let d = (ysl - y) * Ln / L.y;                                   // how far out its sun ray passes the slab above
    if (s >= 1.0 && ysl <= r.top + 0.01 && d < D && reliefSlab(r, u + dot(L, tg) * d / Ln)) { shade = 1.0; }
    sunC = sun * (1.0 - shade * near);
  }
  var col = facadeCore(p, n, rd, h, fw, fwy, sunC, open, refl, lights, ns, fa) * dim;
  if (near <= 0.0) { return col; }
  // the ray in the wall's terms
  let ra = dot(rd, tg);
  let ry = rd.y;
  let rn = max(-dot(rd, n), 0.06);
  let iron = select(fa.trim * 0.9, vec3f(0.03, 0.03, 0.032), r.kind == 1);
  // a slab it passed on its way to the wall (its top seen from above, its underside from below)
  if (abs(ry) > 1e-3) {
    let s = select(floor((y - r.g0) / r.storey), ceil((y - r.g0) / r.storey), ry < 0.0);
    let ysl = r.g0 + s * r.storey;
    let d = (y - ysl) * rn / ry;
    if (s >= 1.0 && ysl <= r.top + 0.01 && d > 0.0 && d < D && reliefSlab(r, u - ra * d / rn)) {
      let ns2 = vec3f(0.0, select(-1.0, 1.0, ry < 0.0), 0.0);
      let grate = select(1.0, 0.6 + 0.4 * pulses((u - ra * d / rn) / 0.05, 0.5, fw / 0.05), r.kind == 1);
      col = mix(col, diffuse(ns2, iron * grate, sun * select(0.0, 1.0, ry < 0.0), open * 0.6), near);
    }
  }
  // and the railing and stairs in front of it all
  let m = reliefFront(r, u - ra * D / rn, y - ry * D / rn, fw) * near;
  if (m > 0.0) {
    let sunF = sun * select(0.0, 1.0, Ln > 0.0);
    col = mix(col, diffuse(n, iron, sunF, open) + sunLight() * sunF * ggx(n, -rd, L, 0.35) * 0.05, m);
  }
  return col;
}
