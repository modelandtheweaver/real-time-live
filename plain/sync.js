// The sync track (sync.json, from the song's analysis and its words' timing), read the way demo groups read a sync
// tracker: where the beats, the bars, the drum hits, the notes and the sung words are at any moment of the song. Scenes
// ask for a word by its place in the lyric (section, line, word), never by its time, so a re-timed word moves its
// picture with it: sync.json made again after any re-alignment, and the scenes follow.

export function lastAtOrBefore(list, t, key = x => x) {
  let lo = 0, hi = list.length - 1, found = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (key(list[mid]) <= t) { found = mid; lo = mid + 1; } else hi = mid - 1; }
  return found;
}

export class Sync {
  constructor(data) {
    this.d = data;
    this.beats = data.beats;
    this.bars = data.bars;
    this.drums = data.drums;
    const L = data.lyrics;
    // each section's lines, each line's words: [start, end, text]
    this.sections = L.sections.map(([name, start, end]) => ({ name, start, end, lines: [] }));
    const lines = L.lines.map(([start, end, text, sec]) => {
      const line = { start, end, text, words: [] };
      this.sections[sec].lines.push(line);
      return line;
    });
    for (const [start, end, text, li] of L.words) lines[li].words.push({ start, end, text });
  }

  // The nth section called `name` (sections repeat: "Hook" twice).
  section(name, nth = 0) {
    const found = this.sections.filter(s => s.name === name)[nth];
    if (!found) throw new Error(`no section ${name} #${nth}`);
    return found;
  }

  // A sung word by its place: word('Verse 1', 0, 2) is verse 1's first line's third word, "triangles".
  word(section, line, word, nth = 0) {
    const w = this.section(section, nth).lines[line]?.words[word];
    if (!w) throw new Error(`no word ${section} ${line}:${word}`);
    return w;
  }

  beatAt(t) {
    const b = this.beats, i = lastAtOrBefore(b, t);
    if (i < 0) return t / (b[1] - b[0]);
    if (i >= b.length - 1) return i + (t - b[i]) / (b[i] - b[i - 1]);
    return i + (t - b[i]) / (b[i + 1] - b[i]);
  }

  // The time of a beat (fractions of a beat between them), the inverse of beatAt.
  timeOfBeat(beat) {
    const b = this.beats, i = Math.max(0, Math.min(b.length - 2, Math.floor(beat)));
    return b[i] + (beat - i) * (b[i + 1] - b[i]);
  }

  barAt(t) {
    const b = this.bars, i = lastAtOrBefore(b, t);
    if (i < 0) return (t - b[0]) / (b[1] - b[0]);
    const next = i < b.length - 1 ? b[i + 1] : b[i] + (b[i] - b[i - 1]);
    return i + (t - b[i]) / (next - b[i]);
  }

  // A drum's hits as a decaying pulse: 1 on the hit (scaled by its velocity), falling at `decay` per second.
  envelope(drum, t, decay) {
    const hits = this.drums[drum], i = lastAtOrBefore(hits, t, h => h[0]);
    return i < 0 ? 0 : (hits[i][1] / 127) * Math.exp(-(t - hits[i][0]) * decay);
  }

  // The hits of a drum between two times: [[time, velocity], ...].
  hits(drum, from, to) {
    return this.drums[drum].filter(h => h[0] >= from && h[0] < to);
  }

  // The note sounding on a part ('bass', 'synth', 'vocals') at t: [level, pitch]; the pitch stays after it ends.
  noteAt(part, t) {
    const notes = this.d[part], i = lastAtOrBefore(notes, t, n => n[0]);
    if (i < 0) return [0, 0];
    const [s, d, pitch, vel] = notes[i];
    return t < s + d + 0.05 ? [(vel / 127) * Math.exp(-(t - s) * 3), pitch] : [0, pitch];
  }

  // The line being sung (held a moment after it ends), with the words sung so far in capitals, for the readout.
  lyricAt(t) {
    for (const sec of this.sections) {
      for (const line of sec.lines) {
        if (t >= line.start && t <= line.end + 1.0) {
          const sung = line.words.filter(w => w.start <= t).map(w => w.text).join(' ');
          const rest = line.words.filter(w => w.start > t).map(w => w.text).join(' ');
          return `${sec.name}: ${sung.toUpperCase()} ${rest.toLowerCase()}`;
        }
      }
    }
    return '';
  }
}
