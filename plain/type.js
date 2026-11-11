// Lettering for the real world: typefaces drawn once by the browser's own text engine into one atlas, a cell per
// glyph. Lato (the hooks' lyric) and Fira Code (the editor's code), both under the SIL Open Font License
// (fonts/Lato-OFL.txt, fonts/FiraCode-OFL.txt). Each cell keeps the glyph crisp in its red channel and a soft blur of
// it in green, the shadow that lets a word read over a bright sky. Scenes then lay words out a glyph at a time
// (draw.type in gfx.js), so the tracking and the letters themselves can move. Two cells more: a solid one, for the
// editor's panels, selections and caret (draw.rect), and a soft round glow (draw.glow).

const SANS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?\'’-:;&/()…× ';
const MONO = [...Array(95)].map((_, i) => String.fromCharCode(32 + i)).join('') + '…×·→°−’↑↓';
const FACES = [
  { name: 'sans', family: 'Lato', url: 'fonts/Lato-Regular.ttf', chars: SANS, em: 128, pad: 26, blur: 9 },
  { name: 'mono', family: 'Fira Code', url: 'fonts/FiraCode-Regular.ttf', chars: MONO, em: 96, pad: 18, blur: 6 },
];

// (a moment for the page to draw: a message to itself, which, unlike a timer, isn't held back to 4 ms when it repeats)
export function breathe() {
  const ch = new MessageChannel();
  return new Promise(r => { ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });
}

export async function createType(device) {
  await Promise.all(FACES.map(async f => {
    const face = new FontFace(f.family, `url(${f.url})`, { weight: '400' });
    await face.load();
    document.fonts.add(face);
  }));

  const W = 2048, probe = new OffscreenCanvas(8, 8).getContext('2d');
  // each face's cells, row by row, the faces one after the other
  let x = 0, y = 0, rowH = 0;
  const place = (w, h) => {
    if (x + w > W) { x = 0; y += rowH; rowH = 0; }
    const at = { x, y };
    x += w; rowH = Math.max(rowH, h);
    return at;
  };
  for (const f of FACES) {
    f.font = `400 ${f.em}px "${f.family}"`;
    probe.font = f.font;
    f.cap = probe.measureText('H').actualBoundingBoxAscent;
    f.ascent = Math.ceil(f.em * 1.0); f.descent = Math.ceil(f.em * 0.3);
    f.cellH = f.ascent + f.descent + 2 * f.pad;
    f.glyphs = {};
    for (const ch of f.chars) {
      const adv = probe.measureText(ch).width, w = Math.ceil(adv) + 2 * f.pad;
      f.glyphs[ch] = { ...place(w, f.cellH), w, adv };
    }
    x = W;                                          // (the next face starts on a row of its own)
  }
  const solid = place(16, 16), glow = place(128, 128);
  const H = y + rowH;
  const canvas = new OffscreenCanvas(W, H);
  const g = canvas.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  g.textBaseline = 'alphabetic';
  g.globalCompositeOperation = 'lighter';
  // (a glyph's blur is the slow part, about 8 ms each, and the canvas keeps what it's asked to draw until it's used:
  // drawn a few glyphs at a time, a pixel read back to make it draw them, and the main thread let go, so the loading
  // screen keeps moving while the atlas is made)
  let k = 0;
  for (const f of FACES) {
    g.font = f.font;
    for (const [ch, c] of Object.entries(f.glyphs)) {
      if (++k % 2 === 0) { g.getImageData(0, 0, 1, 1); await breathe(); }
      const bx = c.x + f.pad, by = c.y + f.pad + f.ascent;
      g.filter = `blur(${f.blur}px)`;
      g.fillStyle = '#00ff00';
      g.fillText(ch, bx, by + 3);
      g.filter = 'none';
      g.fillStyle = '#ff0000';
      g.fillText(ch, bx, by);
    }
  }
  g.filter = 'none';
  g.fillStyle = '#ff0000';
  g.fillRect(solid.x, solid.y, 16, 16);
  const rad = g.createRadialGradient(glow.x + 64, glow.y + 64, 0, glow.x + 64, glow.y + 64, 63);
  [[0, 1], [0.08, 0.75], [0.2, 0.32], [0.45, 0.09], [0.75, 0.02], [1, 0]].forEach(([s, a]) => rad.addColorStop(s, `rgba(255,0,0,${a})`));
  g.fillStyle = rad;
  g.fillRect(glow.x, glow.y, 128, 128);

  const texture = device.createTexture({ size: [W, H], format: 'rgba8unorm',
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT });
  device.queue.copyExternalImageToTexture({ source: canvas }, { texture }, [W, H]);
  const byName = Object.fromEntries(FACES.map(f => [f.name, f]));

  // A line of text as glyph quads: { rect: [x0, y0, x1, y1] (frame units), uv: [u0, v0, u1, v1] }, its baseline at
  // (x, y), its capitals `capH` units tall, `tracking` extra space after each glyph (in ems), and its width.
  function layout(text, capH, tracking = 0, faceName = 'sans') {
    const f = byName[faceName], k = capH / f.cap, quads = [];
    let pen = 0;
    for (const ch of text) {
      const c = f.glyphs[ch] || f.glyphs['?'];
      quads.push({ ch, x0: pen - f.pad * k, top: -(f.pad + f.ascent) * k, w: c.w * k, h: f.cellH * k,
        uv: [c.x / W, c.y / H, (c.x + c.w) / W, (c.y + f.cellH) / H] });
      pen += (c.adv + tracking * f.em) * k;
    }
    const width = pen - tracking * f.em * k;
    return { quads, width };
  }
  // the special cells' uv: the solid one inset, so filtering never reaches its edge
  const cell = { solid: [(solid.x + 4) / W, (solid.y + 4) / H, (solid.x + 12) / W, (solid.y + 12) / H],
    glow: [glow.x / W, glow.y / H, (glow.x + 128) / W, (glow.y + 128) / H] };
  // a monospace face's advance, per unit of capital height
  const advance = faceName => { const f = byName[faceName]; return f.glyphs['M'].adv / f.cap; };
  return { texture, layout, cell, advance };
}
