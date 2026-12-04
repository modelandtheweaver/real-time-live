// The loading screen: a terminal running Claude Code, as the film was made, while the start-up runs behind it. The
// prompt typed into it (a pause before "Make no mistakes."), then code scrolling by, faster and faster in a blur until
// the song kicks in.
//
// The session types itself, at a typist's pace, a moment after the screen's up: the two commands, sent, and the prompt,
// which waits there for the viewer to send it, the line under it saying how from the start (someone arriving cold sees
// it begin, and knows what to do), and once it's typed and waiting, an invitation in the middle of the screen, pulsing,
// so nobody sits watching a finished prompt. Enter or a click sends it (the viewer's gesture: browsers play sound and
// go full screen only after one), typing what's left first; from then on the viewer just watches. Where the gesture
// came before the screen was up (a phone's choice to run it live), the prompt sends itself. A key takes the typing over (the right key types its letter, any other the next few); with
// `typist` off, the screen waits for the keys from the start, and says how only once they've been idle. The reply is
// the start-up as it happened,
// in Claude Code's idiom: the song and its sync track read, each shader file as Chrome compiled it, each mix of the
// city's features as its kernels were made, the film drawn once off screen, the bridge's prints developed. It runs a
// little behind the work, faster and faster, and once everything's ready it runs on into a blur and the song kicks in.
// Drawn on a 2D canvas over the film's (the GPU's own pipelines are what's being made). The symbols Fira Code hasn't
// got (the spinner's stars, the result's corner) are drawn, so they're the same on every machine, and so are the boxes'
// borders (the font's own don't meet from row to row at this line height).
//
// And the credits (createCredits below): the same terminal, back at the end of the outro.
//
// While the film's recorded, both are laid out at the recording's size (`size`), whatever the window's, drawn in memory
// and each frame handed over (`onDrawn`) to be laid over the film, then shown (`paper`).

const PROMPT = 'Make a cool demo video with amazing visuals, music that slaps, and have it running in real time on my ' +
  'ancient laptop. Make no mistakes.';
const PAUSE = PROMPT.indexOf(' Make no mistakes');   // where the typing done for you stops a moment
// and before it, the session set up, the band's name in two commands (set up front rather than as the credits after
// the film)
// (Claude Code's look as v2.1.309 drew it, read off its own screen: the mascot and three lines for the
// welcome, the prompt between two rules at the screen's foot, the spinner over it, a command's menu over it as it's typed)
const CC_VERSION = '2.1.309';
const COMMANDS = [
  { text: '/model Opus 5.5', menu: ['/model', 'Set the AI model for Claude Code (currently Opus 5.5)'], said: 'Set model to Opus 5.5' },
  { text: '/output-style weaver', menu: ['/output-style', 'List output styles or switch to one'], said: 'Output style set to weaver' },
];
const SCRIPT = [...COMMANDS, { text: PROMPT }];

// Claude Code's colours on a dark terminal
const C = { bg: '#0e0e0e', fg: '#e6e6e6', dim: '#999999', faint: '#575757', claude: '#d77757', glint: '#eb9f7f',
  ok: '#4eba65', white: '#ffffff', rule: '#888888', sentBg: '#373737', menu: '#b1b9f9',
  addBg: '#1b3622', add: '#c4ead0', delBg: '#43202a', del: '#f0c2c9', err: '#ff6b6b' };

const ROWS = 40;          // the terminal's rows, on any screen
const V0 = 12;            // the reply's lines a second when it starts,
const TA = 4;             // growing e-fold every TA seconds,
const VCAP = 300;         // to at most this while the work goes on,
const LAG = 3000;         // keeping this many lines in hand (or half of what's come), for the run into the blur
const SHOW = 6;           // seconds from sending to the song, at the least
const TYPIST = [0.8, 0.025, 0.03, 0.35];   // the session typing itself: its start (s), a letter's time and its spread, a command's wait to be sent
const BLUR = 2.5;         // and of the run into the blur

const fmt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
// the line under the prompt while the session types itself: how to send it, and what follows (shorter on a narrow screen)
const howTo = cols => cols >= 76
  ? [sp('  press ', C.dim), sp('enter', C.fg, { b: true }), sp(' or ', C.dim), sp('click', C.fg, { b: true }),
     sp(' to send it: the film plays, with sound, full screen', C.dim)]
  : [sp('  ', C.dim), sp('tap', C.fg, { b: true }), sp(' or ', C.dim), sp('enter', C.fg, { b: true }), sp(': the film, with sound', C.dim)];
const secsText = s => (s < 60 ? `${Math.floor(s)}s` : `${Math.floor(s / 60)}m ${Math.floor(s % 60)}s`);
// where the glint passing along the spinner's word is (a letter's index), a letter a step of the spinner's star (8 a
// second, so the terminal isn't drawn again more often for it: while recording a redraw costs the page 5 to 12 ms)
const glintAt = (t, word) => Math.floor(t * 8) % (word.length + 6);
function wrap(text, width) {
  const out = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && line.length + 1 + w.length > width) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w;
  }
  return [...out, line];
}
// a WGSL function's source, from its first line (the attributes) to its closing brace
function fnSource(code, name) {
  const at = code.search(new RegExp(`\\bfn ${name}\\(`));
  if (at < 0) return '';
  const from = code.lastIndexOf('\n', at) + 1;
  let depth = 0, i = code.indexOf('{', at);
  for (; i < code.length; i++) {
    if (code[i] === '{') depth++;
    else if (code[i] === '}' && --depth === 0) break;
  }
  return code.slice(from, i + 1);
}

// a line's spans: text in a colour (b: bold), or a drawn symbol (g: 'star' (f its frame), 'corner', 'chevron', a rule
// ('h', n cells long), or 'quad', a block character's quarters (q: a bit each, 1 top left, 2 top right, 4 bottom left,
// 8 bottom right)); a line's bg fills behind it (full: the whole row, else from its eleventh cell, a diff's)
const sp = (t, c = C.fg, o = {}) => ({ t, c, ...o });
// Claude Code's mascot, Clawd, as it stands on the welcome (its block characters, drawn as their quarters)
const QUADS = { ' ': 0, '▘': 1, '▝': 2, '▀': 3, '▖': 4, '▌': 5, '▞': 6, '▛': 7, '▗': 8, '▚': 9, '▐': 10, '▜': 11, '▄': 12, '▙': 13, '▟': 14, '█': 15 };
const CLAWD = [' ▐▛███▛█', '▝▜██████▀', ' ▝▝   ▝▝ '];
const blocks = (text, c) => [...text].map(ch => sp('', c, { g: 'quad', q: QUADS[ch] ?? 0 }));
const welcome = () => [
  ...[[sp('Claude Code', C.fg, { b: true }), sp(` v${CC_VERSION}`, C.dim)], [sp('Opus 5.5 · Claude Max', C.dim)],
    [sp('~/real_time', C.dim)]].map((words, i) => ({ s: [...blocks(CLAWD[i].padEnd(11), C.claude), ...words] })),
  { s: [] },
];
// what was said, as lines: the prompt as sent (on a grey row, as Claude Code shows what you sent), and a reply's paragraph
const asSent = (text, width) => wrap(text, width - 4).map((l, i) =>
  ({ s: [i ? sp('  ') : sp('', C.dim, { g: 'chevron' }), ...(i ? [] : [sp(' ')]), sp(l, C.white)], bg: C.sentBg, full: true }));
const reply = (text, width, c = C.fg) => wrap(text, width - 4).map((l, i) => ({ s: [sp(i ? '  ' : '● ', c), sp(l, c)] }));
const ON_IT = "On it. I'll build it here, on this machine's GPU, as it plays.";
const resultLine = text => ({ s: [sp('  '), sp(' ', C.dim, { g: 'corner' }), sp('  ' + text, C.dim)] });
const commandSaid = (c, width) => [{ s: [] }, ...asSent(c.text, width), resultLine(c.said)];
const promptSaid = width => [{ s: [] }, ...asSent(PROMPT, width), { s: [] }, ...reply(ON_IT, width), { s: [] }];
let fontLoad = null;
const loadFont = () => (fontLoad ??= new FontFace('Fira Code', 'url(fonts/FiraCode-Regular.ttf)').load()
  .then(f => document.fonts.add(f)).catch(() => {}));

// While the film's recorded the terminal's drawn in memory, on a canvas of the CPU's (copied to the GPU in 3 ms a
// frame at 1440p, where the one on the screen took 18 to 31), and each frame handed to the recording (`onDrawn`) and
// then shown on the screen's canvas
function paper(cv, onDrawn) {
  if (!onDrawn) return { canvas: cv, show: () => {} };
  const off = new OffscreenCanvas(1, 1), shown = cv.getContext('bitmaprenderer');
  return { canvas: off, show: (...a) => { const bmp = off.transferToImageBitmap(); onDrawn(bmp, ...a); shown.transferFromImageBitmap(bmp); } };
}

// The terminal: its rows the canvas's height over ROWS, Fira Code, Claude Code's look; lines drawn from their spans, and
// the prompt (a spinner or a command's menu over it, a hint under it, the cursor after the text)
function terminal(cv) {
  const g = cv.getContext('2d', cv instanceof OffscreenCanvas ? { willReadFrequently: true } : undefined);
  const T = { g, lh: 20, fs: 14, cw: 8, cols: 120, rows: ROWS };
  T.layout = (W, H) => {
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    T.lh = Math.floor(H / ROWS);
    T.fs = Math.round(T.lh * 0.7);
    g.font = `${T.fs}px "Fira Code", ui-monospace, monospace`;
    T.cw = g.measureText('M').width;
    T.cols = Math.max(40, Math.floor(W / T.cw) - 2);
    T.rows = Math.floor(H / T.lh);
  };
  T.clear = () => {
    g.fillStyle = C.bg;
    g.fillRect(0, 0, cv.width, cv.height);
    g.textBaseline = 'middle';
    g.font = `${T.fs}px "Fira Code", ui-monospace, monospace`;
  };
  // Claude Code's spinner, · ✢ ✳ ✶ ✻ ✽, as petals round a point
  function star(x, y, f, c) {
    const { cw, lh, fs } = T, cx = x + cw / 2, cy = y + lh / 2, r = fs * 0.5;
    const n = [1, 4, 8, 6, 8, 8][f], len = [0.2, 0.75, 0.85, 0.9, 0.95, 1][f] * r, w = [0, 0.16, 0.08, 0.14, 0.18, 0.26][f] * r;
    g.fillStyle = c;
    if (n === 1) { g.beginPath(); g.arc(cx, cy, len, 0, Math.PI * 2); g.fill(); return; }
    for (let k = 0; k < n; k++) {
      const a = k * Math.PI * 2 / n + (n === 4 ? Math.PI / 4 : 0);
      g.beginPath();
      g.ellipse(cx + Math.cos(a) * len / 2, cy + Math.sin(a) * len / 2, len / 2, w, a, 0, Math.PI * 2);
      g.fill();
    }
  }
  function corner(x, y, c) {
    const { cw, lh, fs } = T;
    g.strokeStyle = c;
    g.lineWidth = Math.max(1, fs * 0.07);
    g.beginPath();
    g.moveTo(x + cw * 0.35, y + lh * 0.1);
    g.lineTo(x + cw * 0.35, y + lh * 0.5);
    g.lineTo(x + cw * 1.1, y + lh * 0.5);
    g.stroke();
  }
  // the prompt's ❯, a heavy chevron
  function chevron(x, y, c) {
    const { cw, lh, fs } = T;
    g.strokeStyle = c;
    g.lineWidth = Math.max(1.5, fs * 0.16);
    g.lineJoin = 'miter';
    g.beginPath();
    g.moveTo(x + cw * 0.22, y + lh * 0.27);
    g.lineTo(x + cw * 0.78, y + lh * 0.5);
    g.lineTo(x + cw * 0.22, y + lh * 0.73);
    g.stroke();
  }
  // a block character's quarters, each a cell's quarter, on whole pixels so neighbours meet without a seam
  function quad(x, y, q, c) {
    const { cw, lh } = T, xs = [x, x + cw / 2, x + cw].map(Math.round), ys = [y, y + lh / 2, y + lh].map(Math.round);
    g.fillStyle = c;
    for (let k = 0; k < 4; k++) {
      const i = k & 1, j = k >> 1;
      if (q & (1 << k)) g.fillRect(xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j]);
    }
  }
  // a rule: through the middle of each cell, from edge to edge of the row
  function rule(x, y, n, c) {
    const { cw, lh, fs } = T, my = y + lh / 2;
    g.strokeStyle = c;
    g.lineWidth = Math.max(1, fs * 0.07);
    g.beginPath();
    g.moveTo(x, my);
    g.lineTo(x + n * cw, my);
    g.stroke();
  }
  T.x0 = () => T.cw;   // the left margin
  T.line = (ln, y, f = 4, glint = null) => {
    const { cw, lh, fs, cols } = T;
    if (ln.bg) {
      g.fillStyle = ln.bg;
      if (ln.full) g.fillRect(T.x0(), y, cw * cols, lh); else g.fillRect(T.x0() + cw * 10, y, cw * (cols - 10), lh);
    }
    let x = T.x0();
    for (const s of ln.s) {
      if (s.g === 'star') star(x, y, s.f ?? f, s.c);
      else if (s.g === 'corner') corner(x, y, s.c);
      else if (s.g === 'chevron') chevron(x, y, s.c);
      else if (s.g === 'quad') quad(x, y, s.q, s.c);
      else if (s.g) rule(x, y, s.n || 1, s.c);
      else if (s.glint && glint !== null) {
        // the spinner's word, a glint passing along it (three letters lighter)
        [...s.t].forEach((ch, i) => { g.fillStyle = Math.abs(i - glint) <= 1 ? C.glint : s.c; g.fillText(ch, x + i * cw, y + lh / 2); });
      }
      else if (s.t) {
        g.fillStyle = s.c;
        if (s.b) g.font = `600 ${fs}px "Fira Code", ui-monospace, monospace`;
        g.fillText(s.t.length > cols ? s.t.slice(0, cols) : s.t, x, y + lh / 2);
        if (s.b) g.font = `${fs}px "Fira Code", ui-monospace, monospace`;
      }
      x += (s.g ? s.n || 1 : s.t.length) * cw;
    }
  };
  // the prompt from row y (pixels): the spinner two rows over its rule ({ word, secs, f, glint }), or the line of the
  // menu Claude Code shows as a command's typed (menu: [name, what it does]) just over it; the text between two rules,
  // the cursor (its colour, and a glow) after it; under it the hint. Returns the row after it and where the cursor's
  // middle is. (The rows it takes: promptRows.)
  T.prompt = (y, { spinner = null, menu = null, text = [''], under = [sp('  ? for shortcuts', C.dim)], cursor = C.fg, glow = null }) => {
    const { cw, lh } = T;
    if (spinner) {
      T.line({ s: [sp(' ', C.claude, { g: 'star' }), sp(` ${spinner.word}…`, C.claude, { glint: true }), sp(` (${spinner.secs})`, C.dim)] },
        y, spinner.f, spinner.glint == null ? null : spinner.glint + 1);
      y += 2 * lh;
    }
    if (menu) T.line({ s: [sp('', C.menu, { g: 'chevron' }), sp(' ' + menu[0].padEnd(28), C.menu), sp(menu[1], C.menu)] }, y - lh);
    T.line({ s: [sp('', C.rule, { g: 'h', n: T.cols })] }, y);
    y += lh;
    let at = null;
    text.forEach((l, i) => {
      T.line({ s: [i ? sp('  ') : sp('', l ? C.fg : C.dim, { g: 'chevron' }), ...(i ? [] : [sp(' ')]), sp(l, C.fg)] }, y);
      if (i === text.length - 1 && cursor) {
        const x = T.x0() + cw * (2 + l.length);
        at = [x + cw / 2, y + lh / 2];
        g.save();
        if (glow) { g.shadowColor = glow; g.shadowBlur = lh * 0.9; }
        g.fillStyle = cursor;
        g.fillRect(x, y + lh * 0.12, cw, lh * 0.76);
        g.restore();
      }
      y += lh;
    });
    T.line({ s: [sp('', C.rule, { g: 'h', n: T.cols })] }, y);
    y += lh;
    T.line({ s: under }, y);
    return { y: y + lh, at };
  };
  // the prompt stands at the screen's foot, as Claude Code's does: its rows, the spinner's included, and the row its
  // first rule is on (the same whether the spinner's there or not)
  T.promptRows = (lines, spinning) => (spinning ? 2 : 0) + lines + 3;
  T.promptTop = (lines, spinning) => T.rows - T.promptRows(lines, spinning);
  return T;
}

export function createLoading({ onSend = () => {}, size = null, onDrawn = null, typist = true, begun = false } = {}) {
  const cv = document.createElement('canvas');
  cv.style.cssText = `position:fixed;inset:0;width:100%;height:100%;z-index:10;cursor:${typist ? 'pointer' : 'text'};background:` + C.bg;
  document.body.append(cv);
  loadFont();
  const pp = paper(cv, onDrawn), T = terminal(pp.canvas), g = T.g;
  let up = true, summary = null;

  // --- what's said: the head (the welcome, the prompt as sent) and the reply, a line at a time ----------------------
  const head = welcome(), lines = [];
  let verb = 'Reading';
  const push = (s, o = {}) => lines.push({ s, verb, ...o });
  const say = text => reply(text, T.cols).forEach(l => lines.push({ ...l, verb }));
  const tool = (name, arg) => push([sp('● ', C.ok), sp(name, C.fg, { b: true }), sp(`(${arg})`)]);
  const result = (text, c = C.dim) => push([sp('  '), sp(' ', c, { g: 'corner' }), sp('  ' + text, c)]);
  const more = (text, c = C.dim) => push([sp('     ' + text, c)]);
  const code = (text, from = 1) => text.split('\n').forEach((l, i) =>
    push([sp(String(from + i).padStart(10) + '  ', C.faint), sp(l, C.dim)]));
  const blank = () => push([]);

  // --- the start-up's events, as they happen (main.js, gfx.js) ----------------------------------------------------
  const seen = new Set(), files = {};
  let feats = null, featDefault = '', mixes = 0, frames = 0, prints = 0, section = null;
  // where a line of text or a function is in the city's files: [path, line, its source]
  const lineIn = (path, at) => files[path].slice(0, at).split('\n').length;
  function findFn(name) {
    for (const path of ['shaders/real.wgsl', 'shaders/land.wgsl', 'shaders/shadow.wgsl', 'shaders/facade.wgsl', 'shaders/path.wgsl']) {
      const src = files[path] ? fnSource(files[path], name) : '';
      if (src) return [path, lineIn(path, files[path].indexOf(src)), src];
    }
    return null;
  }
  const t0 = performance.now();
  const api = {
    read(path, detail) { verb = 'Reading'; tool('Read', path); result(detail); blank(); },
    // a shader module compiled: its files, those not shown yet
    module(name, list) {
      log.push([Math.round(performance.now()), 'module', name]);
      verb = 'Compiling';
      for (const [path, text] of list) {
        if (seen.has(path)) continue;
        seen.add(path);
        files[path] = text;
        tool('Write', path);
        result(`Wrote ${text.split('\n').length} lines to ${path}`);
        code(text);
        blank();
        if (path.endsWith('facade.wgsl')) {
          feats = [...text.matchAll(/const (F_\w+) = (\d+)u;/g)].map(m => [m[1], +m[2]]);
          featDefault = text.split('\n').find(l => l.startsWith('override FEAT')) || '';
        }
      }
    },
    // the plan for the city's pipelines, said when it's the lean one (main.js's prepare: a slow compiler)
    plan(lean, why, shadersMs) {
      if (!lean) return;
      const because = { asked: 'As the address asks,', remembered: 'As last time on this machine,',
        windows: 'Chrome on Windows compiles shaders slowly, so', capped: 'At this size it costs the frames little, so', slow: `The shaders took ${(shadersMs / 1000).toFixed(0)} s to compile here, so` };
      say(`${because[why] ?? 'So'} I'll make one mix of every feature instead of one for each scene: a much shorter wait, ` +
        `the frames a little slower.`);
      blank();
    },
    // a mix of the city's features: its kernels made, specialised for it
    mix(mask, kernels) {
      verb = 'Specialising';
      mixes++;
      const names = (feats || []).filter(([, b]) => mask & b).map(([n]) => n);
      const line = String(featDefault ? lineIn('shaders/facade.wgsl', files['shaders/facade.wgsl'].indexOf(featDefault)) : 1).padStart(10);
      tool('Update', 'shaders/facade.wgsl');
      result('Updated shaders/facade.wgsl with 1 addition and 1 removal');
      push([sp(line + ' - ', C.del), sp(featDefault, C.del)], { bg: C.delBg });
      push([sp(line + ' + ', C.add), sp(`override FEAT: u32 = ${names.join(' | ') || '0u'};`, C.add)], { bg: C.addBg });
      blank();
      const entries = [...new Set(kernels.map(k => k.entry))];
      say(`Compiled ${kernels.length} kernels for that mix (${entries.join(', ')}):`);
      for (const e of entries) {
        const got = findFn(e);
        if (got) { result(`${got[0]}:${got[1]}`, C.faint); code(got[2], got[1]); }
      }
      blank();
    },
    // the film drawn once, off screen: a moment
    frame(t, sec, lyric) {
      log.push([Math.round(performance.now()), 'frame', t]);
      verb = 'Rendering';
      frames++;
      if (sec !== section) {
        if (section !== null) blank();
        section = sec;
        say(`Drawing ${sec} once, off screen, so nothing's done for the first time on the clock:`);
        result(`${fmt(t)}  ✓  ${lyric}`);
      } else more(`${fmt(t)}  ✓  ${lyric}`);
    },
    print(k, n, t) {
      verb = 'Developing';
      prints++;
      if (k === 0) { blank(); say(`Developing the bridge's ${n} prints from this run's own frames:`); result(`print ${k + 1} of ${n}  ✓  ${fmt(t)}`); }
      else more(`print ${k + 1} of ${n}  ✓  ${fmt(t)}`);
    },
    ready() {
      blank();
      summary = `Ready in ${((performance.now() - t0) / 1000).toFixed(1)} s: ${seen.size} shader files compiled, ${mixes} ` +
        `mixes of the city's kernels, ${frames} moments drawn, ${prints} prints developed. Here it is, in real time.`;
      say(summary);
      readyAt = now();
    },
    // (the last reply, and when the prompt was sent, for the credits: the same session)
    summary: () => summary,
    sentAt: () => sentWall,
    fail(msg) {
      failed = true;
      head.push({ s: [] }, ...reply(`Error: ${msg}`, T.cols, C.err));
    },
    get up() { return up; },
    cut: null,
    remove() { up = false; cv.remove(); removeEventListener('keydown', key, true); },
    canvas: cv,
    // (for checks: the screen's frame times, ms, by what the start-up was doing)
    stats: () => gaps,
    log: () => log,
    // (and its words, line by line)
    text: () => lines.map(l => (l.s || []).map(x => x.t ?? '').join('')),
  };
  let cutDone;
  api.cut = new Promise(r => { cutDone = r; });

  // --- the commands and the prompt: typed by the session itself (selfTyping) or the viewer's keys, each command sent as
  // it's typed (or on Enter), the prompt on Enter; an Enter before one's typed (or a click) has the rest typed and sent
  // for them, the commands and the prompt
  let item = 0, typed = 0, auto = false, due = 0, sentAt = null, sentWall = null, readyAt = null, failed = false, lastKey = now();
  let selfTyping = typist, selfDue = now() + TYPIST[0];
  function now() { return performance.now() / 1000; }
  function key(e) {
    if (!up || e.key === 'Escape') return;   // (Esc still closes the player)
    e.stopImmediatePropagation();   // (the player's other keys wait for the film)
    if (sentAt !== null || auto || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (failed) return;
      onSend();
      if (typed >= SCRIPT[item].text.length) enter(); else { auto = true; due = now(); }
      return;
    }
    if (e.key === 'Backspace') { selfTyping = false; typed = Math.max(0, typed - 1); e.preventDefault(); return; }
    if (e.key.length !== 1) return;
    e.preventDefault();
    selfTyping = false;
    lastKey = now();
    const text = SCRIPT[item].text, next = text[typed];
    typed = Math.min(text.length, typed + (next && e.key.toLowerCase() === next.toLowerCase() ? 1 : 3));
  }
  function click() {
    if (sentAt !== null || auto || failed) return;
    onSend();
    auto = true;
    due = now();
  }
  addEventListener('keydown', key, true);
  cv.addEventListener('pointerdown', click);
  // the item typed sent: a command said and set, or the prompt, and the reply begins
  function enter() {
    if (item < COMMANDS.length) { head.push(...commandSaid(COMMANDS[item], T.cols)); item++; typed = 0; return; }
    sentAt = now();
    sentWall = performance.now();
    head.push(...promptSaid(T.cols));
  }

  // --- the reply's run: how far into it the screen has got (P, lines), and how fast --------------------------------
  let P = 0, v = V0, run = null;
  function advance(dt, t) {
    if (sentAt === null) return;
    const tau = t - sentAt;
    if (readyAt === null || failed) {
      v = Math.min(V0 * Math.exp(tau / TA), VCAP);
      const limit = lines.length - Math.min(LAG, lines.length / 2);
      P = Math.max(P, Math.min(P + v * dt, limit));
      return;
    }
    if (!run) {
      // the run into the blur: from this speed, e-fold every T seconds, to the last line in D seconds
      const R = lines.length - P, D = Math.max(BLUR, SHOW - tau), vr = Math.max(v, V0);
      let T = Infinity;
      if (R > vr * D) {
        let lo = Math.log(1e-3), hi = Math.log(1e3);
        for (let i = 0; i < 60; i++) {
          const m = (lo + hi) / 2, Tm = Math.exp(m);
          if (vr * Tm * Math.expm1(D / Tm) > R) lo = m; else hi = m;
        }
        T = Math.exp((lo + hi) / 2);
      }
      run = { at: t, from: P, vr, T, R, D };
    }
    const u = t - run.at;
    const got = run.T === Infinity ? run.R * u / run.D : run.vr * run.T * Math.expm1(u / run.T);
    v = run.T === Infinity ? run.R / run.D : run.vr * Math.exp(u / run.T);
    P = Math.min(lines.length, run.from + got);
    if (P >= lines.length) cutDone();
  }

  // --- drawing ----------------------------------------------------------------------------------------------------
  const layout = () => {
    if (size) return T.layout(...size());
    const dpr = devicePixelRatio || 1;
    T.layout(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr));
  };

  const gaps = [], log = [];
  let last = null, stage = 'start', shownLook = null;
  api.stage = s => { stage = s; };
  function draw(ms) {
    if (!up) return;
    requestAnimationFrame(draw);
    const t = ms / 1000, dt = last === null ? 1 / 60 : Math.min(0.1, t - last);
    if (last !== null) gaps.push([Math.round(ms), Math.round((t - last) * 10000) / 10, stage]);
    last = t;
    layout();
    // typed for you, after an early Enter: a letter every 30 ms or so, each command sent a moment after it's typed, the
    // pause before "Make no mistakes."
    if (auto && sentAt === null) {
      const text = SCRIPT[item].text, isPrompt = item === COMMANDS.length;
      while (typed < text.length && t >= due) {
        due = Math.max(due, t) + (isPrompt && typed === PAUSE ? 0.7 : 0.022 + 0.02 * Math.random());
        typed++;
      }
      if (typed >= text.length && t >= due + (isPrompt ? 0.15 : 0.3)) { enter(); due = t + 0.35; }
    }
    // typing itself, at a typist's pace (the pause before "Make no mistakes." too): each command sent, the prompt left
    // for the viewer to send (or sent too, a moment after it's typed, where they've already chosen to run it)
    if (selfTyping && !auto && sentAt === null && !failed) {
      const text = SCRIPT[item].text, isPrompt = item === COMMANDS.length;
      while (typed < text.length && t >= selfDue) {
        selfDue = Math.max(selfDue, t) + (isPrompt && typed === PAUSE ? 0.8 : TYPIST[1] + TYPIST[2] * Math.random());
        typed++;
      }
      if ((!isPrompt || begun) && typed >= text.length && t >= selfDue + (isPrompt ? 0.9 : TYPIST[3])) { enter(); selfDue = t + TYPIST[3]; }
    }
    advance(dt, t);

    const { lh, cols, rows } = T;
    const spin = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1][Math.floor(t * 8) % 10];

    // what's at the bottom: the spinner (once sent), the prompt between its rules, its hint
    const promptLines = sentAt === null ? wrap(SCRIPT[item].text.slice(0, typed), cols - 6) : [''];
    const area = rows - 2 - T.promptRows(promptLines.length, sentAt !== null);
    const S = head.length + P;

    // the conversation, scrolled, smeared over the frame's travel once it's too fast to read (copies added, each a
    // share, a little more than an even one, so the smear brightens as it speeds up)
    const travel = v * dt, n = travel < 0.6 ? 1 : Math.min(14, 1 + Math.round((travel - 0.6) * lh / (2.5 * (devicePixelRatio || 1))));
    const word = run ? 'Making it real' : (lines[Math.min(lines.length - 1, Math.floor(P))]?.verb ?? 'Thinking');
    const idle = sentAt === null && !auto && t - lastKey > 6, menu = sentAt === null && typed > 0 ? SCRIPT[item].menu : null;
    const secs = sentAt === null ? null : secsText(t - sentAt), glint = secs === null ? null : glintAt(t, word);
    // (drawn again only when something on it has changed: while recording, a frame of it costs the page 5 to 12 ms)
    // the invitation, once the prompt's typed and waiting for the viewer: its pulse, 20 steps a second
    const inviting = typist && !begun && sentAt === null && !auto && !failed && item === COMMANDS.length && typed >= PROMPT.length;
    const pulse = inviting ? Math.round(10 + 10 * Math.sin(t * Math.PI * 1.6)) : -1;
    const look = JSON.stringify([pulse, S, n > 1 ? travel : 0, secs === null ? 0 : spin, glint, promptLines, word, secs, idle, menu, head.length, area, cols, lh, failed,
      g.canvas.width, g.canvas.height]);
    if (look === shownLook) return;
    shownLook = look;
    T.clear();
    g.save();
    g.beginPath();
    g.rect(0, lh, g.canvas.width, area * lh);
    g.clip();
    g.globalCompositeOperation = n > 1 ? 'lighter' : 'source-over';
    g.globalAlpha = Math.min(1, 1.8 / n);
    for (let k = 0; k < n; k++) {
      const Sk = Math.max(head.length, S - travel * k / n), first = Math.max(0, Sk - area);
      for (let i = Math.floor(first); i < Math.ceil(Sk); i++) {
        const ln = i < head.length ? head[i] : lines[i - head.length];
        if (ln) T.line(ln, (1 + i - first) * lh, spin);
      }
    }
    g.restore();

    T.prompt(T.promptTop(promptLines.length, sentAt !== null) * lh, {
      spinner: sentAt === null ? null : { word, secs, f: spin, glint }, menu, text: promptLines,
      under: sentAt === null && typist ? howTo(cols) : [sp(idle ? '  type your prompt, then enter to send' : '  ? for shortcuts', C.dim)] });
    if (inviting) invite(pulse / 20, cols);
    pp.show(ms);
  }
  // in the middle of the conversation, large, in the welcome's green: what to press, and what follows
  function invite(k, cols) {
    const W = g.canvas.width, H = g.canvas.height, fs = Math.round(T.fs * (cols >= 76 ? 2.2 : 1.6));
    const text = cols >= 76 ? 'press enter or click to play' : 'tap to play', sub = 'the film, with sound';
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `600 ${fs}px "Fira Code", ui-monospace, monospace`;
    const w = g.measureText(text).width + fs * 2.2, h = fs * 3.4, x = (W - w) / 2, y = H * 0.42 - h / 2;
    g.fillStyle = C.bg;
    g.fillRect(x, y, w, h);
    g.globalAlpha = 0.45 + 0.55 * k;
    g.strokeStyle = C.ok;
    g.lineWidth = Math.max(1, fs / 12);
    g.strokeRect(x, y, w, h);
    g.fillStyle = C.ok;
    g.shadowColor = C.ok;
    g.shadowBlur = fs * 0.6 * k;
    g.fillText(text, W / 2, y + h * 0.42);
    g.shadowBlur = 0;
    g.globalAlpha = 1;
    g.font = `${Math.round(fs * 0.5)}px "Fira Code", ui-monospace, monospace`;
    g.fillStyle = C.dim;
    g.fillText(sub, W / 2, y + h * 0.76);
    g.restore();
  }
  requestAnimationFrame(draw);
  return api;
}

// The credits: the same terminal back at the end of the outro, the same session, over the film. Once
// "POINT." has folded into the dot, the dot flies to the cursor (ending.js) and the terminal comes up round it: the
// session as it stood, the model and the output style set (the band's name), the prompt the film began with and its
// replies, and the film itself the reply still being made, Claude Code's spinner "Making it real…" with the time since
// the prompt was sent; on the last bar's downbeat it lands, the card. Drawn from the song's clock, so a seek finds it
// as it would be; the cursor the Model's pale blue, a plain one after the hard stop.
// Then the viewer closes it, as they opened it, by typing: after the hard stop the keys type "Nice" (any key the next
// letter), Enter sends it, and the terminal goes dark.
const MODEL_BLUE = '#8cc4ff', MODEL_GLOW = '#4f9dff';
const NICE = 'Nice';
export function createCredits({ film, times, card, summary = () => null, sentAt = () => null, size = null, onDrawn = null }) {
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;z-index:9;pointer-events:none;display:none;background:' + C.bg;
  document.body.append(cv);
  loadFont();
  const pp = paper(cv, onDrawn), T = terminal(pp.canvas);
  let shown = false, last = -Infinity, alpha = 0, shownLook = null;
  // "Nice", typed after the hard stop: how much of it, and when it was sent (wall clock: the song's over by then)
  let nice = 0, niceSent = null;
  addEventListener('keydown', e => {
    if (!shown || last < times.stop || niceSent !== null || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') nice = NICE.length;
    else if (e.key === 'Backspace') nice = Math.max(0, nice - 1);
    else if (e.key.length === 1) nice = Math.min(NICE.length, nice + 1);
    else return;           // (the arrows, Esc and the rest still the player's)
    if (e.key === 'Enter') niceSent = performance.now();
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  // over the film's picture: the 16:9 its canvas shows, letterboxed in its box
  function place() {
    const r = film.getBoundingClientRect(), k = Math.min(r.width / 16, r.height / 9), w = 16 * k, h = 9 * k;
    Object.assign(cv.style, { left: `${r.left + (r.width - w) / 2}px`, top: `${r.top + (r.height - h) / 2}px`, width: `${w}px`, height: `${h}px` });
    if (size) return T.layout(...size());
    const dpr = devicePixelRatio || 1;
    T.layout(Math.round(w * dpr), Math.round(h * dpr));
  }
  // the turn's end, as Claude Code marks it once a reply's done (✻ Cooked for 3m 34s · done 21:14): how long since the
  // prompt was sent, and the clock, both when the card landed (wall clock; the song's time when the loading screen was
  // skipped)
  let landed = null;
  const landedAt = () => {
    landed ??= { secs: sentAt() !== null ? (performance.now() - sentAt()) / 1000 : times.card, clock: new Date() };
    const hm = [landed.clock.getHours(), landed.clock.getMinutes()].map(x => String(x).padStart(2, '0')).join(':');
    return `Cooked for ${secsText(landed.secs)} · done ${hm}`;
  };
  // what's been said by t, and what's being typed
  function said(t) {
    const out = [...welcome(), ...COMMANDS.flatMap(c => commandSaid(c, T.cols)), ...promptSaid(T.cols)];
    const last = summary();
    if (last) out.push(...reply(last, T.cols), { s: [] });
    let typing = '';
    // the card, as the reply landing, a line every 90 ms as a reply streams in, then the turn's end
    if (t >= times.card) {
      const lines = card(), shown = Math.floor((t - times.card) / 0.09) + 1, end = landedAt();
      lines.slice(0, shown).forEach((l, i) => out.push({ s: [sp(i ? '  ' : '● '), sp(l)] }));
      if (shown > lines.length + 3) out.push({ s: [] }, { s: [sp(' ', C.dim, { g: 'star', f: 4 }), sp(' ' + end, C.dim)] });
    } else landed = null;
    // and "Nice"
    if (t >= times.stop) {
      if (niceSent !== null) out.push({ s: [] }, ...asSent(NICE, T.cols));
      else typing = NICE.slice(0, nice);
    }
    // (no blank line last: the prompt's box keeps its own from what's over it)
    while (out.length && !out[out.length - 1].s.length) out.pop();
    return { out, typing };
  }
  // the spinner while the film's the reply being made: the time since the prompt was sent (or, when the loading screen
  // was skipped, the song's)
  const spinning = t => (t < times.card ? { word: 'Making it real', glint: glintAt(t, 'Making it real'),
    secs: secsText(sentAt() !== null ? (performance.now() - sentAt()) / 1000 : t), f: [0, 1, 2, 3, 4, 5, 4, 3, 2, 1][Math.floor(t * 8) % 10] } : null);
  // the rows over the prompt (with the spinner's, and a row between)
  const room = () => T.rows - 2 - T.promptRows(1, true);
  return {
    draw(t) {
      // (back before the hard stop, a seek: "Nice" not typed yet)
      if (t < times.stop) { nice = 0; niceSent = null; }
      last = t;
      const on = t >= times.from - 0.02;
      if (on !== shown) { cv.style.display = on ? 'block' : 'none'; shown = on; shownLook = null; }
      if (!on) return;
      place();
      const u = Math.min(1, Math.max(0, (t - times.from) / 0.3));
      alpha = u * u * (3 - 2 * u);
      cv.style.opacity = String(alpha);
      const { out, typing } = said(t);
      const after = t >= times.stop, spin = spinning(t);
      // "Nice" sent: a moment to read it, then the terminal goes dark, and that's the end
      const dark = niceSent === null ? 0 : (u => u * u * (3 - 2 * u))(Math.min(1, Math.max(0, (performance.now() - niceSent) / 1000 - 1.2) / 1.5));
      // (drawn again only when something on it has changed: while recording, a frame of it costs the page 5 to 12 ms)
      const look = JSON.stringify([out.length, out[out.length - 1], typing, spin, after, dark, T.cols, T.lh, T.g.canvas.width, T.g.canvas.height]);
      if (look !== shownLook) {
        shownLook = look;
        T.clear();
        const first = Math.max(0, out.length - room());
        out.slice(first).forEach((ln, i) => T.line(ln, (1 + i) * T.lh));
        T.prompt(T.promptTop(1, !!spin) * T.lh, { spinner: spin, text: [typing], under: [sp('  ? for shortcuts', C.dim)],
          cursor: after ? C.fg : MODEL_BLUE, glow: after ? null : MODEL_GLOW });
        if (dark) {
          T.g.fillStyle = `rgba(0, 0, 0, ${dark})`;
          T.g.fillRect(0, 0, T.g.canvas.width, T.g.canvas.height);
        }
        pp.show(alpha);
      }
    },
    // (for a recording: how much of the terminal's over the film, and whether "Nice" is sent and gone dark)
    overlayAlpha: () => (shown ? alpha : 0),
    finished: () => niceSent !== null && performance.now() - niceSent > 3200,
    // where the cursor's middle is as the terminal comes up, in the film's frame units (1920 x 1080): for the dot
    cursorFrame() {
      place();
      return [(T.x0() + T.cw * 2.5) * 1920 / T.g.canvas.width, (T.promptTop(1, false) + 1.5) * T.lh * 1080 / T.g.canvas.height];
    },
  };
}
