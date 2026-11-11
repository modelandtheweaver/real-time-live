// The player's scrubber: a bar along the foot of the screen with the song's sections and every sung word (drag it and
// the picture follows), a button to pause and one for full screen, the keys listed, and PgUp and PgDn to jump to the
// section before or after. It shows while the mouse moves or the song is paused, and hides itself after a moment, so a
// take recorded without touching the mouse never shows it (and `rec` in the URL leaves it out altogether).

const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;   // 115.4 -> "1:55.40"
// (the buttons' pictures, their paths in a 16 x 16 box: play, pause, full screen; index.html's #scrub styles them)
const ICON = { play: 'M4 2.5v11l9-5.5z', pause: 'M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z', full: 'M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4' };
const icon = name => `<svg viewBox="0 0 16 16" class="${name}"><path d="${ICON[name]}"/></svg>`;

export function createReview({
  sync, sections, duration, songTime, seek, isPlaying, play, stop, fullscreen,
}) {

  // --- what's being sung where -------------------------------------------------------------------------------
  const lines = sync.sections.flatMap(s => s.lines);
  const sectionAt = t => sections.findLast(s => t >= s.start)?.name || '';
  // the line being sung at t, or else the last one sung before it (and that it's over)
  function lineAt(t) {
    const l = lines.findLast(l => l.start <= t);
    return l ? { line: l, over: t > l.end } : null;
  }
  const context = t => {
    const l = lineAt(t);
    return sectionAt(t) + (l ? (l.over ? `, after "${l.line.text}"` : `, "${l.line.text}"`) : '');
  };

  // --- the scrubber ------------------------------------------------------------------------------------------
  const bar = document.createElement('div');
  bar.id = 'scrub';
  const x = t => `${(t / duration) * 100}%`;
  for (const s of sections) {
    const d = document.createElement('div');
    d.className = 'sec';
    d.style.left = x(s.start);
    d.style.width = `${((s.end - s.start) / duration) * 100}%`;
    d.textContent = s.name;
    bar.append(d);
  }
  for (const l of lines) for (const w of l.words) {
    const d = document.createElement('div');
    d.className = 'word';
    d.style.left = x(w.start);
    bar.append(d);
  }
  const head = document.createElement('div'), time = document.createElement('div'), tip = document.createElement('div');
  head.className = 'head'; time.className = 'time'; tip.className = 'tip';
  const keys = document.createElement('div');
  keys.className = 'keys';
  keys.textContent = 'space pause · ← → 5 s · PgUp PgDn a section · f full screen';
  // the buttons, which take their own clicks (the bar's seek)
  const button = (cls, title, act) => {
    const b = document.createElement('button');
    b.className = cls;
    b.title = title;
    b.addEventListener('pointerdown', e => e.stopPropagation());
    b.addEventListener('pointermove', e => { e.stopPropagation(); tip.style.display = 'none'; });
    b.addEventListener('click', e => { e.stopPropagation(); act(); b.blur(); });
    return b;
  };
  const playButton = button('play', 'play or pause (space)', () => (isPlaying() ? stop() : play()));
  const fullButton = button('full', 'full screen (f)', () => fullscreen?.());
  fullButton.innerHTML = icon('full');
  bar.append(head, time, keys, playButton, fullButton, tip);
  document.body.append(bar);

  const at = e => Math.max(0, Math.min(duration, (e.clientX / innerWidth) * duration));
  let dragging = false, wasPlaying = false, lastMove = performance.now(), shownIcon = null;
  bar.addEventListener('pointerdown', e => {
    dragging = true;
    wasPlaying = isPlaying();
    if (wasPlaying) stop();
    bar.setPointerCapture(e.pointerId);
    seek(at(e));
  });
  bar.addEventListener('pointermove', e => {
    tip.style.display = 'block';
    tip.style.left = `${e.clientX}px`;
    tip.textContent = `${clock(at(e))}  ${context(at(e))}`;
    if (dragging) seek(at(e));
  });
  bar.addEventListener('pointerleave', () => { tip.style.display = 'none'; });
  bar.addEventListener('pointerup', e => {
    if (!dragging) return;
    dragging = false;
    bar.releasePointerCapture(e.pointerId);
    if (wasPlaying) play();
  });
  addEventListener('mousemove', () => { lastMove = performance.now(); });
  // (held up while something's open over it: a note, in the working copy)
  let held = () => false;


  return {
    // the main key handler asks first; true when the scrubber took the key
    key(e) {
      if (e.key === 'PageDown' || e.key === 'PageUp') {
        // to the next section's start, or back to this one's (or the one before, if just past its start)
        const t = songTime(), starts = sections.map(s => s.start);
        const to = e.key === 'PageDown' ? starts.find(s => s > t + 0.05) : starts.findLast(s => s < t - 0.5);
        if (to !== undefined) seek(to);
        e.preventDefault();
        return true;
      }
      return false;
    },
    // each frame: the playhead, the play button's picture, and whether the scrubber shows
    update(hidden) {
      const t = songTime(), now = performance.now(), shown = isPlaying() ? 'pause' : 'play';
      head.style.left = x(t);
      time.textContent = `${clock(t)}  ${context(t)}`;
      if (shown !== shownIcon) { playButton.innerHTML = icon(shown); shownIcon = shown; }
      const show = !hidden && (dragging || held() || !isPlaying() || now - lastMove < 2500);
      bar.classList.toggle('hidden', !show);
    },
  };
}
