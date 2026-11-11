// A VCR's on-screen display: its lettering in the machine's own blocky font, five by seven dots made bold, each dot a square of
// `px` frame units, white over a dark edge, as the machine laid it over the tape's picture (the build's PAUSE and PLAY).
// While the pause is on (F.vcr), type.wgsl makes its white grainy.

const GLYPHS = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  3: ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  9: ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ':': ['.....', '..#..', '..#..', '.....', '..#..', '..#..', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  '-': ['.....', '.....', '.....', '#####', '.....', '.....', '.....'],
  // the machine's symbols, drawn at the bold letters' width (six dots), not thickened
  '‖': ['##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##'],
  '▶': ['##....', '###...', '#####.', '######', '#####.', '###...', '##....'],
  '◀': ['....##', '...###', '.#####', '######', '.#####', '...###', '....##'],
};

// each glyph as its runs of dots along each row, [row, from, to]: the letters made bold as a dot-matrix machine made
// them, each dot run on one to its right (six dots wide)
const SYMBOLS = '‖▶◀';
const RUNS = Object.fromEntries(Object.entries(GLYPHS).map(([ch, rows]) => [ch, rows.flatMap((row, y) => {
  const on = x => row[x] === '#' || (!SYMBOLS.includes(ch) && x > 0 && row[x - 1] === '#');
  const runs = [];
  for (let x = 0; x < 6; x++) {
    if (!on(x)) continue;
    let e = x;
    while (e + 1 < 6 && on(e + 1)) e++;
    runs.push([y, x, e + 1]);
    x = e;
  }
  return runs;
})]));

// a glyph's advance, in dots
const ADVANCE = 7;
export const osdWidth = (text, px) => (text.length * ADVANCE - 1) * px;

// `text` with its top left at x, y (frame units), dots `px` units square; `alpha` its strength
export function osd(draw, text, x, y, px, alpha = 1, color = [0.97, 0.97, 0.97]) {
  if (alpha <= 0) return;
  const edge = Math.max(2, px * 0.3);
  const each = (fn) => [...text].forEach((ch, i) => {
    for (const [row, a, b] of RUNS[ch] || []) fn(x + (i * ADVANCE + a) * px, y + row * px, x + (i * ADVANCE + b) * px, y + (row + 1) * px);
  });
  // the dark edge first, all round each run, then the white
  each((x0, y0, x1, y1) => draw.rect(x0 - edge, y0 - edge, x1 + edge, y1 + edge, [0, 0, 0], 0.6 * alpha));
  each((x0, y0, x1, y1) => draw.rect(x0, y0, x1, y1, color, alpha));
}

// The tape's counter, H:MM:SS, the film's time at `seconds`: in the top right, its figures a little smaller than the
// lettering at `at` ({ x, y, px }: its margin, its top, its dots), their foot level with the lettering's
export const tapeTime = seconds => {
  const s = Math.max(0, Math.floor(seconds));
  return `0:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
export function osdCounter(draw, seconds, at, alpha = 1) {
  const text = tapeTime(seconds), px = at.px * 0.8;
  osd(draw, text, 1920 - at.x - osdWidth(text, px), at.y + 7 * (at.px - px), px, alpha);
}
