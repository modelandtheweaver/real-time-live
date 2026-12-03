// Real Time: the demo's player. WebGPU draws each frame from the song's clock (Web Audio), and the sync track
// (sync.json, made from the song's MIDI and its lyrics aligned to the singing) says where the beats, the drum hits and
// the words are. Nothing here needs more than a browser with WebGPU.
//
// URL options: t=SECONDS to start there; res=WxH to draw at a fixed size (scaled to the window), or res=full at the
// window's whole size (by default at most 1920 x 1080, and smaller where the frames can't keep up: fit, below);
// loop=FROM-TO to play a stretch over and over; still=SECONDS to draw that moment and stop, and capture for checks
// (window.demoCapture draws a moment and reads it back; window.demoReady turns true); audio=PATH for the song; seed=N to
// keep verse 3's network the same from run to run; now=ISO time for the real sky at another moment, zone=IANA zone for
// another place's; cam=X,Y,Z,YAW,PITCH,FOV to look from a camera of one's own (checks); machine=NAME to name the machine
// on the closing card (the browser gives only the GPU's maker and architecture); lean (or lean=0) to have the lean plan
// for the city's pipelines or not, from now on at this address (prepare); later=0 to have every kernel of the lean plan
// made before the film plays; own=0 to make the city's pipelines from its whole module (gfx.js's ownModules), cut=0
// from their own but with no branch cut, both for comparing; hud to show the readout from the start. From the film's
// start (no t= or loop=), the loading screen (loading.js): it types the session's prompt itself (or with type, waits
// for the keys to type it), Enter or a click sends it, the page goes full screen, and the song starts once everything's
// ready. Keys: space pauses, arrows seek 5 s (with shift, a frame), PgUp and PgDn a section, h shows or hides the
// readout, f full screen, r the size (fit, below); the mouse shows the scrubber (review.js), rec leaves it out.

import { Sync } from './sync.js';
import { createGfx, APART } from './gfx.js';
import { createType, breathe } from './type.js';
import { createScene } from './scenes/opening.js';
import { createReview } from './review.js';
import { createLoading, createCredits } from './loading.js';
import { work } from './jobs.js';

const params = new URLSearchParams(location.search);
const LEAN_AFTER = 20000;   // ms of the shaders' own stage past which the lean plan is chosen (prepare)
const PLAN_KEY = 'realTime.plan';   // (the plan last used at this address, kept in the browser: prepare)
const LATER = params.get('later') !== '0';   // (the lean plan's start: its shading's whole kernels first, the rest later: prepare)
// (how long each part of the start-up took, ms from the page's start: window.demoStartup)
const startup = {};
const mark = k => { startup[k] = Math.round(performance.now()); loader?.stage(k); };
const canvas = document.getElementById('c');
const hud = document.getElementById('hud');
const start = document.getElementById('start');
const MIX = params.get('audio') || 'audio/' + encodeURIComponent('Real_Time (Remastered).mp3');
const still = params.has('still') ? Number(params.get('still')) : null;
const loop = params.get('loop')?.split('-').map(Number);
// (the song's clock: Web Audio, which plays once the page has had a key or a click)
const actx = new AudioContext({ latencyHint: 'playback' });
let gone = false;   // (the film given up for the recording: elsewhere, below)
// Full screen as the film's sent on its way (browsers allow it only from a key or a click), unless the window fills the
// screen already
function fill() {
  if (document.fullscreenElement || (innerWidth >= screen.width && innerHeight >= screen.height)) return;
  document.documentElement.requestFullscreen?.().catch(() => {});
}
// On a phone the choice comes first, before anything is compiled: the film takes minutes to start there and plays
// slowly, so the recording is offered beside it (live=1 in the address goes straight to the film). Choosing to run it
// live is the viewer's gesture too, so the loading screen begins at once.
const phone = navigator.userAgentData?.mobile ??
  (/Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)));
const fromStart = navigator.gpu && !params.has('capture') && still === null && !params.has('t') && !loop;
const choice = fromStart && phone && !params.has('live') ? await new Promise(resolve => {
  const el = document.getElementById('choice');
  start.hidden = true;
  el.hidden = false;
  el.querySelector('.live').addEventListener('click', () => { actx.resume(); fill(); el.remove(); start.hidden = false; resolve('live'); });
  el.querySelector('.film').addEventListener('click', () => { el.remove(); resolve('recording'); });
}) : null;
// the loading screen, when the film plays from its start (a moment, t= or loop=, goes straight to it)
const loader = !fromStart || choice === 'recording' ? null : createLoading({
  onSend: () => { actx.resume(); fill(); },
  begun: choice === 'live',
  typist: !params.has('type'),
});
if (choice === 'recording') { elsewhere(null, true); await new Promise(() => {}); }   // (and nothing more is made)
if (loader) start.remove();

// Where the film can't be drawn here (no WebGPU, no graphics card for it, the GPU lost), the page says so plainly, with the
// film as it was recorded (index.html's #elsewhere; the video is asked for only then). Or where the viewer chose the
// recording (chosen: on a phone, or when the frames couldn't keep up), with the way back to running it live. Either
// way the song stops with the film, so it doesn't play on under the recording.
function elsewhere(why, chosen = false) {
  const el = document.getElementById('elsewhere');
  if (!el || !el.hidden) return;
  gone = true;
  actx.close().catch(() => {});
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (chosen) el.classList.add('chosen');
  else el.querySelector('.why').textContent = why;
  const film = el.querySelector('iframe');
  film.src = film.dataset.src;
  loader?.remove();
  start.remove();
  document.getElementById('slow')?.remove();
  el.hidden = false;
}
function fail(msg, why = msg) { if (loader) loader.fail(msg); else start.textContent = msg; elsewhere(why); throw new Error(msg); }
if (!navigator.gpu) fail('This needs WebGPU (Chrome or Edge 113+, Safari 26, Firefox 141+ on Windows).', 'this browser doesn\'t offer WebGPU.');
const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
if (!adapter) fail('No WebGPU adapter.', 'this browser has WebGPU, but found no graphics card it can use.');
const timed = adapter.features.has('timestamp-query');
const device = await adapter.requestDevice({ requiredFeatures: timed ? ['timestamp-query'] : [] });
device.lost.then(info => fail(`The GPU device was lost: ${info.message}`,
  `the graphics card stopped (${info.message || info.reason || 'lost'}). A reload may get further: what was compiled is kept.`));
device.addEventListener('uncapturederror', e => console.error('webgpu', e.error.message));
// the machine, as far as the browser will say (the ending's card): the GPU's maker and architecture (not its model,
// which browsers keep back), the CPU's threads, the memory, the system and the browser
const machine = await (async () => {
  const i = adapter.info || {}, ua = navigator.userAgentData;
  const hi = ua ? await ua.getHighEntropyValues(['fullVersionList']).catch(() => ({})) : {};
  const chrome = (hi.fullVersionList || ua?.brands || []).find(b => /Chrome|Edge|Opera/.test(b.brand));
  return { vendor: i.vendor || '', architecture: i.architecture || '', threads: navigator.hardwareConcurrency || 0,
    memory: navigator.deviceMemory || 0, system: ua?.platform || navigator.platform || '',
    browser: chrome ? `${chrome.brand.replace('Google ', '')} ${chrome.version.split('.')[0]}` : '' };
})();
const ctx = canvas.getContext('webgpu');
const format = navigator.gpu.getPreferredCanvasFormat();
ctx.configure({ device, format, alphaMode: 'opaque', usage: GPUTextureUsage.RENDER_ATTACHMENT });

// (the city's mixes of features, for the plan below: each mix the film's frames want, and the pipelines each binds)
const featMasksWanted = fetch('feat_masks.json').then(r => r.json()).catch(e => { console.warn('feat_masks.json', e); return null; });
const [syncData, song, bass, font, script, sectionsData, tokens, endingSource, openingSource] = await Promise.all([
  fetch('sync.json').then(r => r.json()),
  fetch(MIX).then(r => r.arrayBuffer()).then(b => actx.decodeAudioData(b)),
  fetch('audio/bass.opus').then(r => r.arrayBuffer()).then(b => actx.decodeAudioData(b)),
  fetch('fonts/hershey_futural.json').then(r => r.json()),
  fetch('fonts/hershey_scripts.json').then(r => r.json()),  // the bridge's handwriting
  fetch('sections.json').then(r => r.json()).catch(() => []),
  fetch('tokens.json').then(r => r.json()),                // verse 3's lyric in Whisper's tokens
  // (their line ends LF whatever the clone's: .gitattributes asks for it, a clone made before can still have CRLF)
  fetch('scenes/ending.js').then(r => r.text()).then(s => s.replace(/\r/g, '')),   // the ending shows its own code as it runs
  fetch('scenes/opening.js').then(r => r.text()).then(s => s.replace(/\r/g, '')),  // and verse 1 in the editor its own, and draws its picture with it
]);
mark('fetched');
// The plan for the city's pipelines (prepare): each mix's own, only those its frames bind (feat_masks.json's pipelines);
// or, on a slow compiler, the lean plan: every mix merged into one (its lean: all the film's features in each kernel), in
// place of 132, its frames up to 2.4 ms slower at 4K on the laptop it was made on. The plan is the one this address used
// last time (PLAN_KEY), as its pipelines are what Chrome has kept: chosen by the shaders' own stage, a repeat on a Windows
// machine found them cached (0.9 to 13 s, from 33 to 42), chose the mixes and spent 6 to 8 minutes making them. Chosen
// afresh only the first time: lean on Windows (Chrome compiles there through Direct3D: 2 to 2.5 minutes lean on a GTX
// 1060, the mixes over ten) or where the shaders' own stage takes over LEAN_AFTER; lean or lean=0 in the URL to choose,
// and remembered. Lean too where the film is drawn at most at 1080p (fit's cap, the live page's own): there its frames
// are a fraction of a millisecond slower, and a first visit's wait is a third (30 s against 84 on the laptop it was made
// on, nothing cached: neither Chrome's pipelines nor the driver's shaders).
const capped = params.get('res') !== 'full' && !(Number(params.get('res')?.match(/^\d+x(\d+)$/)?.[1] ?? 0) > 1080);
const featMasks = await featMasksWanted;
const remembered = (() => { try { return localStorage.getItem(PLAN_KEY); } catch { return null; } })();
const windows = /Windows/.test(navigator.userAgentData?.platform || navigator.userAgent);
function choosePlan(slow) {
  const why = params.has('lean') ? 'asked' : params.has('capture') ? null : remembered ? 'remembered' : windows ? 'windows' : capped ? 'capped' : slow ? 'slow' : null;
  return { why, lean: !!featMasks?.lean && (why === 'asked' ? params.get('lean') !== '0' : why === 'remembered' ? remembered === 'lean' : !!why) };
}
// (the lean plan's start: its kernels with the shading's whole ones for the ground's and the glass's own, which the frames
// use until those are made, after (gfx.splitLater): four 9 to 12 s compiles fewer on a Windows machine before the film
// can play, for the same picture)
const leanFirst = () => [...new Set(featMasks.lean.pipelines.map(k => APART[k] ?? k))];
// (known before the shaders are compiled, but where it's chosen by how long they took: then the lean plan's kernels are
// asked for first, createGfx's first, the slowest compiles begun before the many small ones)
const early = !params.has('lean') && !params.has('capture') && !remembered && !windows && !capped ? null : choosePlan(false);
const sync = new Sync(syncData);
if (loader) {
  const d = song.duration, count = o => Object.values(o).reduce((n, l) => n + l.length, 0);
  loader.read(decodeURIComponent(MIX.split('/').pop()), `${Math.floor(d / 60)}:${(d % 60).toFixed(1).padStart(4, '0')} of the ` +
    `song, ${song.numberOfChannels} channels at ${song.sampleRate} Hz`);
  loader.read('sync.json', `${syncData.beats.length} beats, ${syncData.bars.length} bars, ${count(syncData.drums)} drum hits, ` +
    `${syncData.bass.length + syncData.synth.length + syncData.vocals.length} notes, ${syncData.lyrics.words.length} sung words`);
}
// the bridge's silhouette, a dancer's outline traced from a recording: its masks, a byte a pixel
async function loadSilhouette() {
  try {
    const r = await fetch('silhouette.json');
    if (!r.ok) return null;
    const meta = await r.json();
    const img = await createImageBitmap(await fetch('silhouette.png').then(r => r.blob()));
    const g = new OffscreenCanvas(img.width, img.height).getContext('2d');
    g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, img.width, img.height).data, data = new Uint8Array(img.width * img.height);
    // (in slices, so the loading screen keeps moving)
    for (let i = 0; i < data.length; i++) {
      data[i] = px[i * 4];
      if ((i & 0xfffff) === 0xfffff) await breathe();
    }
    return { ...meta, data, sheetW: img.width };
  } catch { return null; }
}
const silhouette = await loadSilhouette();
// (the lettering's atlas drawn while Chrome compiles the shaders)
const gfx = await createGfx(device, canvas, format, timed, { type: createType(device), onModule: loader?.module,
  first: early?.lean && LATER ? { mask: featMasks.lean.mask, names: leanFirst() } : null, ownModules: params.get('own') !== '0',
  cut: params.get('cut') !== '0' });
mark('shaders');
// the scenes' options (and, for checks and timings, the tools' --opts): a camera of one's own, the real sky's moment and
// place, the machine's name, verse 3's network's seed
const opts = { cam: params.get('cam')?.split(',').map(Number) ?? null, now: params.get('now'), zone: params.get('zone'),
  machine, machineName: params.get('machine'),
  // (the cold open's city under its tape traced at most at this share of the frame, for comparing: tape=1, its full size)
  ...(params.has('tape') ? { tapeShare: Number(params.get('tape')) } : {}),
  // (and final hook 1's city from 2:20.5 to 2:31 at another share of the frame than its 0.9, for comparing: dawn=1)
  ...(params.has('dawn') ? { dawnShare: Number(params.get('dawn')) } : {}),
  // verse 3's network: a new one each run, unless the URL keeps one (seed=N); the same one for stills and timings
  learnSeed: params.has('seed') ? Number(params.get('seed')) : params.has('capture') ? 1 : Math.floor(Math.random() * (1 << 24)) };
// An earlier lettering, for a side-by-side (old=lettering in the URL): plain captions over the hooks, the box's white rods
// hung high, the signs behind verse 2's glass sphere drawn flat over it.
function oldLettering(on) {
  Object.assign(opts, on ? { captions: true, boxNeon: false, lensLines: false } : { captions: false, boxNeon: undefined, lensLines: undefined });
}
oldLettering(params.get('old') === 'lettering');
const scene = createScene({ sync, font, script, silhouette, tokens, stems: { bass: { samples: bass.getChannelData(0), rate: bass.sampleRate } },
  sources: { ending: endingSource, opening: openingSource }, opts });
// (the text mode's code: verse 1 in the editor draws its raster with this file's own characters)
gfx.codeScreen(openingSource);
// the credits over the outro's last bars (loading.js): the loading screen's terminal back, the same session; the dot
// flies to its cursor (ending.js)
const credits = params.has('capture') || still !== null ? null : createCredits({ film: canvas, times: scene.credits,
  card: () => scene.cardLines(canvas.width, canvas.height), summary: () => loader?.summary() ?? null,
  sentAt: () => loader?.sentAt() ?? null,
});
if (credits) opts.creditsCursor = () => credits.cursorFrame();
mark('scenes');

// --- the song's clock -------------------------------------------------------------------------------------------
let source = null, t0 = 0, playing = false, playedFrom = 0, pausedAt = still ?? Number(params.get('t') || loop?.[0] || 0);

function play(from) {
  source = actx.createBufferSource();
  source.buffer = song;
  source.connect(actx.destination);
  const when = actx.currentTime + 0.05;
  source.start(when, from);
  t0 = when - from;
  playedFrom = from;
  playing = true;
  sizing.from = from + 2;
}
function stop() { pausedAt = songTime(); source?.stop(); source = null; playing = false; }
function seek(to) { const was = playing; if (playing) stop(); pausedAt = Math.max(0, Math.min(song.duration, to)); if (was) play(pausedAt); }
function songTime() {
  if (!playing) return pausedAt;
  // the context time of the sample leaving the speakers now, so the picture shows what's heard; until the output has said
  // when that is (just after it starts, its timestamp is all 0, and the sum came to the page's age: the first frames of
  // the film drew a moment 17 to 25 s on), the context's own time less its latency
  const ts = actx.getOutputTimestamp();
  const heard = ts.performanceTime > 0 ? ts.contextTime + (performance.now() - ts.performanceTime) / 1000
    : actx.currentTime - (actx.outputLatency || actx.baseLatency || 0);
  return Math.max(0, heard - t0);
}

// --- drawing ----------------------------------------------------------------------------------------------------
// The film is 16:9: the canvas is the largest 16:9 that fits the window, letterboxed (object-fit: contain), at most
// 1920 x 1080 (CAP), unless the address asks for the window's whole size (res=full) or a size of its own (res=WxH), or
// r is pressed (full size, and back); and smaller where the frames can't keep up (sizing, below).
const fixed = params.get('res')?.match(/^(\d+)x(\d+)$/);
const CAP = 1080;
let full = params.get('res') === 'full', scale = 1;
function fit() {
  let w, h;
  if (fixed) [w, h] = [+fixed[1], +fixed[2]];
  else {
    const ww = canvas.clientWidth * devicePixelRatio, wh = canvas.clientHeight * devicePixelRatio;
    h = Math.min(wh, ww * 9 / 16);
    h = Math.round(full ? h : Math.min(h, CAP) * scale);
    w = Math.round(h * 16 / 9);
  }
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}
// The size steps down where the frames can't keep up: a second of the film playing in which more than a quarter of its
// frames came late (over a 48th of a second from the one before: a 60 Hz screen's frame missed) marks it, and the step
// is taken at the film's next cut (cuts.json, found in a recording of the film: where the picture changes anyway, so
// the change isn't seen), to 5/6 of the size (1600 x 900 from 1080p), then 2/3 (1280 x 720), and never back up within
// the film. Not judged while paused, in full size or a size the address set, nor in the two seconds after the film
// starts, a seek or a step (pipelines still being made, the textures that follow the canvas made again), nor in a second
// with a hang in it (a frame over a quarter of a second: a seek, a hidden tab).
// And where even the smallest size can't keep up (SLOW_FOR seconds in a row under SLOW frames a second), the recording is
// offered once, quietly, at the top of the screen, the film playing on.
const STEPS = [1, 5 / 6, 2 / 3], LATE = 1000 / 48, SLOW = 24, SLOW_FOR = 4;
const slowness = { seconds: 0, offered: false };
function offerRecording(rate) {
  const el = document.getElementById('slow');
  if (!el || slowness.offered) return;
  slowness.offered = true;
  el.querySelector('.what').textContent = `This device is drawing it at about ${Math.round(rate)} frames a second.`;
  el.querySelector('.go').addEventListener('click', () => elsewhere(null, true));
  el.querySelector('.no').addEventListener('click', () => el.remove());
  el.hidden = false;
  setTimeout(() => el.remove(), 20000);
}
const sizing = { step: 0, due: false, from: 0, frames: 0, late: 0, since: null, hung: false, cuts: [] };
fetch('cuts.json').then(r => r.json()).then(c => { sizing.cuts = c; }).catch(() => {});
function judge(now, interval, t, was) {
  const s = sizing;
  const smallest = s.step === STEPS.length - 1;
  if (!playing || full || fixed || (smallest && slowness.offered) || t < s.from) { s.since = null; return; }
  // (the step, at the first cut the film has passed since the last frame)
  if (s.due && was !== null && s.cuts.some(c => c > was && c <= t)) {
    s.step++;
    scale = STEPS[s.step];
    s.due = false;
    s.from = t + 2;
    s.since = null;
    console.log(`the frames ran late: drawing at ${STEPS[s.step] === 1 ? '' : Math.round(STEPS[s.step] * 100) + '% of '}the size from ${t.toFixed(2)} s`);
    return;
  }
  if (s.since === null) Object.assign(s, { since: now, frames: 0, late: 0, hung: false });
  s.frames++;
  if (interval > LATE) s.late++;
  if (interval > 250) s.hung = true;
  if (now - s.since >= 1000) {
    const rate = s.frames * 1000 / (now - s.since);
    if (!smallest) { if (!s.hung && s.late > s.frames / 4) s.due = true; }
    else if (!s.hung && rate < SLOW) { if (++slowness.seconds >= SLOW_FOR) offerRecording(rate); }
    else slowness.seconds = 0;
    s.since = null;
  }
}

let lastT = null, scratch = null;
function drawFrame(t, dt, target) {
  gfx.begin();
  gfx.cityOff = opts.cityOff ?? 0;
  gfx.split = opts.split;
  gfx.special = opts.special;
  gfx.camOverride = opts.cam;
  gfx.landRaster = opts.landRaster;
  gfx.keepWarm = opts.keepWarm;
  gfx.warmIters = opts.warmIters;
  gfx.glassApart = opts.glassApart;
  gfx.groundApart = opts.groundApart;
  gfx.dropLines = opts.dropLines;
  gfx.tapeSoft = opts.tapeSoft;
  gfx.dropPass = opts.dropPass;
  gfx.shadowEase = opts.shadowEase;
  gfx.featOr = opts.featOr;
  const lookNow = scene.frame(t, dt, gfx.draw);
  lookNow.decay = Math.exp(-dt / lookNow.persistence);
  lookNow.paused = dt === 0;
  gfx.render(t, lookNow, target || ctx.getCurrentTexture().createView());
}
function offScreen() {
  if (scratch?.width !== canvas.width || scratch?.height !== canvas.height) {
    scratch?.destroy();
    scratch = device.createTexture({ size: [canvas.width, canvas.height], format, usage: GPUTextureUsage.RENDER_ATTACHMENT });
  }
  return scratch.createView();
}
function drawAt(t, dt, target = null) {
  // verse 3's network learns a frame drawn just before it starts: after a seek into the learning, that frame is drawn
  // first, off screen (a quarter of a second of it, for the afterglow)
  const want = scene.learnGrab(t);
  if (want !== null && gfx.learnGrabbed() !== want) {
    for (let i = 15; i >= 1; i--) drawFrame(want - i / 60, 1 / 60, offScreen());
  }
  // the bridge pours the frames the film has drawn into the Model: kept as it plays (frame(), below), the recap's made
  // before it plays too (prepare); and after a seek, any it hasn't got drawn now, off screen, each on its own
  const album = scene.albumWanted(t);
  if (album) {
    const missing = album.times.map((g, k) => k).filter(k => !gfx.kept((album.first ?? 0) + k));
    for (const k of missing) keepOffScreen(album, k);
    if (missing.length) gfx.clearPhosphor();
  }
  drawFrame(t, dt, target);
}
// One of the album's frames drawn off screen and kept: the bridge's recap's, as the film would have drawn it, from a
// little before (album.lead: the afterglow), or from where its state begins (verse 3's learning: scene.warmFrom). A
// still's (album.still: hook 1's snapshots, the frames its prints show) drawn as the snapshot, not as the film shows it
// then (opts.snapshot), and only ever kept this way. Its cells from album.first.
// (a step at a time, so the loading screen can move between them: keeping())
function* keeping(album, k) {
  const t = album.times[k], was = opts.snapshot, draw = album.still ? drawFrame : drawAt;
  gfx.clearPhosphor();
  if (album.still) opts.snapshot = true;
  for (let s = Math.min(t - album.lead(t), scene.warmFrom?.(t) ?? t); s < t - 1e-6; s += 1 / 60) { draw(s, 1 / 60, offScreen()); yield; }
  draw(t, 1 / 60, offScreen());
  gfx.keep((album.first ?? 0) + k);
  opts.snapshot = was;
}
function keepOffScreen(album, k) { for (const _ of keeping(album, k)); }
// (the frames the bridge will pour into the Model that the film passed since `since`, kept again as they're drawn, so
// a run pours in its own frames)
function keepPassed(since, t) {
  for (const a of scene.albums) {
    if (!a.still) a.times.forEach((g, k) => { if (g > since && g <= t) gfx.keep(k); });
  }
}
const notKept = () => scene.albums.reduce((n, a) => n + a.times.filter((g, k) => !gfx.kept((a.first ?? 0) + k)).length, 0);


let frames = 0, fps = 0, fpsSince = performance.now(), lastHud = 0, lastNow = null;
let hudShown = params.has('hud');
// the performance's own frame rate, for the ending's card: the frames drawn while the song plays, over the time it
// played (pauses and the start-up left out; the ending timed its own, from the first ending frame the start-up drew)
const played = { frames: 0, ms: 0, last: null };
opts.playedFps = () => (played.ms > 1000 ? played.frames * 1000 / played.ms : null);

function frame(now) {
  if (gone) return;
  let t = songTime();
  if (loop && playing && t > loop[1]) { seek(loop[0]); t = loop[0]; }
  judge(now, lastNow === null ? 0 : now - lastNow, t, lastT);
  lastNow = now;
  fit();
  let dt = lastT === null ? 1 / 60 : t - lastT;
  // (a frame that hung, up to two seconds of the song gone by, isn't a seek: what it stepped over is still kept for the
  // bridge, below, or the bridge has to draw it off screen when it wants it, a pause of its own)
  const since = lastT !== null && dt > 0 && dt <= 2 ? lastT : t - 1 / 60;
  if (dt < 0 || dt > 0.25) { gfx.clearPhosphor(); dt = 1 / 60; }
  lastT = t;
  drawAt(t, dt);
  credits?.draw(t);
  if (playing) keepPassed(since, t);
  review?.update(false);

  frames++;
  if (playing && played.last !== null) { played.frames++; played.ms += now - played.last; }
  played.last = playing ? now : null;
  if (now - fpsSince >= 1000) { fps = frames * 1000 / (now - fpsSince); frames = 0; fpsSince = now; }
  if (hudShown && now - lastHud > 50) {
    lastHud = now;
    const bar = sync.barAt(t), inBar = Math.floor((bar - Math.floor(bar)) * 4) + 1;
    const s = gfx.stats;
    hud.textContent = `${t.toFixed(2).padStart(6)} s   bar ${Math.floor(bar) + 1}.${inBar}\n` +
      `${fps.toFixed(0)} fps   gpu ${timed ? s.gpuMs.toFixed(2) + ' ms' : 'n/a'}   ${canvas.width}x${canvas.height}   ` +
      `${s.segs} segs ${s.ops} blits ${s.faces} faces${opts.captions ? '   (old lettering)' : ''}\n` + sync.lyricAt(t);
  }
  requestAnimationFrame(frame);
}

// A still: the moment drawn after half a second of frames before it, so the phosphor has its afterglow (or, where a
// scene's frame depends on every frame before it, as verse 3's network learning the film as it's drawn does, from
// where that began).
async function drawStill(t, target = null) {
  fit();
  // (the pipelines this moment wants, specialised for it, made first: gfx.js's pipesFor)
  drawAt(t, 1 / 60, target);
  await gfx.settled();
  gfx.clearPhosphor();
  const from = Math.min(t - 0.5, scene.warmFrom?.(t) ?? t);
  for (let s = from; s < t; s += 1 / 60) drawAt(s, 1 / 60, target);
  // (verse 3's panels show numbers read back from the GPU a frame or two behind, the network's loss and the GPU's speed:
  // let them catch up)
  for (let i = 0; i < 6 && gfx.behind(); i++) {
    await device.queue.onSubmittedWorkDone();
    await new Promise(r => setTimeout(r, 20));
    drawAt(t, 1 / 60, target);
  }
  drawAt(t, 1 / 60, target);
  await device.queue.onSubmittedWorkDone();
  if (hudShown) hud.textContent = `${t.toFixed(2)} s\n${sync.lyricAt(t)}`;
  window.demoReady = true;
}

// A still read back from the GPU as an image (a data URL): drawn into a texture of its own, so it works where the
// canvas can't show WebGPU (headless Chrome, on some machines). A PNG at the canvas's size for checks (window.demoCapture);
// a JPEG `width` wide for a review note.
async function capture(t, { type = 'image/png', width = null } = {}) {
  fit();
  const [w, h] = [canvas.width, canvas.height];
  const tex = device.createTexture({ size: [w, h], format, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC });
  const row = Math.ceil(w * 4 / 256) * 256;
  const buf = device.createBuffer({ size: row * h, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
  await drawStill(t, tex.createView());
  const enc = device.createCommandEncoder();
  enc.copyTextureToBuffer({ texture: tex }, { buffer: buf, bytesPerRow: row }, [w, h]);
  device.queue.submit([enc.finish()]);
  await buf.mapAsync(GPUMapMode.READ);
  const src = new Uint8Array(buf.getMappedRange()), img = new ImageData(w, h), bgra = format === 'bgra8unorm';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = y * row + x * 4, d = (y * w + x) * 4;
    img.data[d] = src[s + (bgra ? 2 : 0)]; img.data[d + 1] = src[s + 1]; img.data[d + 2] = src[s + (bgra ? 0 : 2)]; img.data[d + 3] = 255;
  }
  buf.unmap(); buf.destroy(); tex.destroy();
  let c2 = new OffscreenCanvas(w, h);
  c2.getContext('2d').putImageData(img, 0, 0);
  if (width && width < w) {
    const small = new OffscreenCanvas(width, Math.round(h * width / w));
    small.getContext('2d').drawImage(c2, 0, 0, small.width, small.height);
    c2 = small;
  }
  const blob = await c2.convertToBlob({ type, quality: 0.9 });
  return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
}
window.demoCapture = async (t, o) => {
  if (o) Object.assign(opts, o);
  return capture(t);
};

// Before the film plays: every mix of features it wants (feat_masks.json), its pipelines made; then a frame
// drawn off screen at the moment each is first wanted, and every half second through the city's part of the film, so the
// GPU has done each first thing it does once (the city's maps made, a pipeline's first use in a frame, whatever else it
// does the first time) before it's on the clock. Done as the film played, each held the frames up: at the city's first
// frame 0.4 s at 4K, at "shader" 0.2 s, and before "fed it all our pictures" the bridge then had frames to draw that the
// hangs had stepped over. (Not the bridge's own stretch: its pictures are this run's frames, kept as the film plays; and
// the frame verse 3's network learns is grabbed again as the film plays.)
async function prepare(progress = () => {}) {
  // (at the size the film will be drawn: the textures that follow the canvas are made at its size, and these frames
  // are to touch those)
  fit();
  const list = featMasks;
  if (!list) throw new Error('no feat_masks.json');
  // (the plan, above: the lean plan's every kernel made, so no frame can find one missing and stop to make the lot; at
  // its start the shading's whole kernels standing in for the ground's and the glass's own, those made while the frames
  // below are drawn and the film's first seconds play, in gfx.js's later lane)
  const { why, lean } = choosePlan(startup.shaders - startup.fetched > LEAN_AFTER);
  if (!params.has('capture')) try { localStorage.setItem(PLAN_KEY, lean ? 'lean' : 'mixes'); } catch {}
  if (lean) opts.featOr = list.lean.mask;
  gfx.splitLater = lean && LATER;
  const masks = lean ? [list.lean.mask] : list.masks;
  const lists = lean ? { [list.lean.mask]: LATER ? leanFirst() : 'all' } : list.pipelines;
  const times = [...list.first];
  for (let t = 28; t < song.duration; t += 0.5) if (!scene.albumWanted(t)) times.push(t);
  const kept = scene.albums.flatMap(a => a.times.map((g, k) => [a, k]));
  const n = masks.length + times.length + kept.length;
  mark('prepare');
  loader?.plan(lean, why, startup.shaders - startup.fetched);
  // (meanwhile, the scenes' heavy sums, a slice at a time: jobs.js)
  (async () => { while (!work(6)) await new Promise(r => setTimeout(r, 4)); mark('jobs'); })();
  await gfx.prepare(masks, (k, of, mask) => progress(k, n, { mix: mask, kernels: gfx.kernelsOf(lists?.[mask]) }), lists);
  mark('pipelines');
  // (with the loading screen up, the main thread let go more often, so it keeps moving)
  const every = loader ? 2 : 4, breathe = () => new Promise(r => setTimeout(r));
  for (let i = 0; i < times.length; i++) {
    drawAt(times[i], 1 / 60, offScreen());
    if (i % every === every - 1) await device.queue.onSubmittedWorkDone();
    progress(masks.length + i + 1, n, { frame: times[i] });
  }
  mark('warm');
  // (the bridge's recap, so it never stops to draw its frames, even after a seek)
  for (let i = 0; i < kept.length; i++) {
    let step = 0;
    for (const _ of keeping(...kept[i])) if (loader && ++step % 3 === 0) await breathe();
    await device.queue.onSubmittedWorkDone();
    const [a, k] = kept[i];
    progress(masks.length + times.length + i + 1, n, { print: i, of: kept.length, t: a.times[k] });
  }
  mark('recap');
  await device.queue.onSubmittedWorkDone();
  await gfx.settled(!gfx.splitLater);
  gfx.clearPhosphor();
  gfx.forgetLearned();
  lastT = null;
  mark('ready');
}

// the scrubber and the player's keys (review.js), but not in the recorded take
const review = params.has('rec') || params.has('capture') || still !== null ? null : createReview({
  sync, sections: Array.isArray(sectionsData) ? sectionsData : sectionsData.sections || [], duration: song.duration, songTime, seek, isPlaying: () => playing,
  play: () => play(pausedAt), stop, fullscreen,
});

// Full screen, or back
async function fullscreen() {
  if (document.fullscreenElement) return document.exitFullscreen();
  await document.documentElement.requestFullscreen?.().catch(() => {});
}

addEventListener('keydown', e => {
  if (review?.key(e)) return;
  if (e.key === ' ') { playing ? stop() : play(pausedAt); e.preventDefault(); }
  else if (e.key === 'ArrowRight') seek(songTime() + (e.shiftKey ? 1 / 60 : 5));
  else if (e.key === 'ArrowLeft') seek(songTime() - (e.shiftKey ? 1 / 60 : 5));
  else if (e.key === 'h') { hudShown = !hudShown; hud.textContent = ''; }
  else if (e.key === 'f') fullscreen();
  else if (e.key === 'r' && !fixed) { full = !full; sizing.since = null; console.log(full ? 'full size' : 'at most 1080p'); }
});

if (params.has('capture')) {
  // (the grain the same in every still, so a check of two builds' frames compares the picture alone)
  gfx.grainSeed = 0;
  start.remove();
  window.demoReady = true;     // (checks ask for each still with window.demoCapture)
} else if (still !== null) {
  start.remove();
  await drawStill(still);
} else if (loader) {
  // the start-up told on the loading screen as it goes; the song once the screen has run into its blur
  const where = t => (Array.isArray(sectionsData) ? sectionsData : sectionsData.sections || []).find(s => t >= s.start && t < s.end)?.name ?? '';
  const sung = t => sync.sections.flatMap(s => s.lines).find(l => t >= l.start && t <= l.end + 0.5)?.text ?? '';
  try {
    await prepare((k, n, e) => {
      if (e.mix !== undefined) loader.mix(e.mix, e.kernels);
      else if (e.frame !== undefined) loader.frame(e.frame, where(e.frame), sung(e.frame));
      else if (e.print !== undefined) loader.print(e.print, e.of, e.t);
    });
  } catch (e) { console.warn('feat_masks.json', e); }
  loader.ready();
  await loader.cut;
  await Promise.race([actx.resume(), new Promise(r => setTimeout(r, 500))]);
  play(pausedAt);
  requestAnimationFrame(frame);
  // (the terminal goes once the film's first frame is up under it)
  requestAnimationFrame(() => requestAnimationFrame(() => loader.remove()));
} else {
  // (every mix of features the film wants made ready before it plays: prepare, above)
  try { await prepare((k, n) => { start.textContent = `getting the city ready: ${k} of ${n}`; }); }
  catch (e) { console.warn('feat_masks.json', e); }
  start.textContent = 'click to start';
  start.addEventListener('click', async () => {
    start.remove();
    fill();
    await actx.resume();
    play(pausedAt);
  }, { once: true });
  requestAnimationFrame(frame);
}
