// Verse 3's "learn the picture": the network that learns a frame of the film live (shaders/learn.wgsl), as the
// renderer drives it. The scene asks each frame for how many steps should have been taken by now (the song's clock
// sets the pace), and the network catches up: so a seek, a still or a rewind lands on the same picture, from the same
// seed. The frame it learns is grabbed from the finished frame (final.wgsl's grab: the picture as it was seen, before
// the vignette and the grain) when the scene says so. Its numbers, for the panels: each step's loss (read back now and
// then), and the GPU's time for its steps (the renderer times them in a pass of their own).

export const LEARN = {
  w: 960, h: 540,               // the frame learned
  batch: 336 * 192,             // pixels a step (learn.wgsl's strata: one a cell)
  lr: 0.01,
  catchUp: 48,                  // the most steps in one frame (a seek's catching up)
  log: 4096,                    // steps kept in the loss log
};
const GRID = 1572768, NMLP = 579, ROW = 580, SLOT = 512, INSETS = 12;
export const WEIGHTS = GRID + NMLP;
// verse 3's "flops": the measuring kernel's work (learn.wgsl's bench), a frame
const BENCH = { groups: 512, iterations: 128 };
export const BENCH_FLOPS = BENCH.groups * 256 * BENCH.iterations * 8 * 4 * 2;
// the floating-point operations a step takes, counted from the shader, per pixel: forward, the grids' reads (7 levels, 4
// cells, 2 numbers, a multiply and an add each) and the small network (14 x 32 and 32 x 3, a multiply and an add each);
// back, through the output (32 x 3) and into the grids (7 x 32 x 2), shared out to their cells (7 x 4 x 2, scaled);
// the weights' sums (579, a multiply and an add); and Adam's dozen for every weight
export const FLOPS_PER_STEP = LEARN.batch * (7 * 4 * 2 * 2 + 2 * (14 * 32 + 32 * 3) + 2 * 32 * 3 + 2 * 7 * 32 * 2 + 2 * 7 * 4 * 2 + 2 * NMLP)
  + 12 * WEIGHTS;

export async function createLearn(device, computeAsync = desc => device.createComputePipelineAsync(desc)) {
  const code = await fetch('shaders/learn.wgsl').then(r => r.text());
  const module = device.createShaderModule({ label: 'learn', code });
  const info = await module.getCompilationInfo();
  for (const msg of info.messages) console[msg.type === 'error' ? 'error' : 'warn'](`learn.wgsl ${msg.lineNum}:${msg.linePos} ${msg.message}`);
  const C = GPUShaderStage.COMPUTE;
  const st = { visibility: C, buffer: { type: 'storage' } };
  const layout = device.createBindGroupLayout({ entries: [
    { binding: 0, visibility: C, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: 448 } },
    { binding: 1, visibility: C, texture: { sampleType: 'unfilterable-float' } },
    ...[2, 3, 4, 5, 6, 7].map(binding => ({ binding, ...st })),
    { binding: 8, visibility: C, storageTexture: { access: 'write-only', format: 'rgba16float' } },
  ] });
  const pl = device.createPipelineLayout({ bindGroupLayouts: [layout] });
  const P = Object.fromEntries(await Promise.all(['init', 'train', 'adam', 'show', 'bench'].map(async e =>
    [e, await computeAsync({ layout: pl, compute: { module, entryPoint: e } })])));

  const S = GPUBufferUsage.STORAGE;
  const buf = (size, usage = S) => device.createBuffer({ size, usage: usage | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC });
  const weights = buf(WEIGHTS * 4), m = buf(WEIGHTS * 4), v = buf(WEIGHTS * 4), grads = buf(GRID * 4);
  const rows = LEARN.batch / 256;
  const part = buf(rows * ROW * 4), lossLog = buf(LEARN.log * 4);
  const lossRead = device.createBuffer({ size: LEARN.log * 4, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
  const slots = LEARN.catchUp + 2;
  const uni = device.createBuffer({ size: slots * SLOT, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const uniF = new Float32Array(slots * SLOT / 4);
  // the frame learned, as the grab draws it (sRGB values, 0..1)
  const target = device.createTexture({ size: [LEARN.w, LEARN.h], format: 'rgba16float',
    usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
  let bg = null, pic = [1, 1], k = 0;

  // msPerStep: the GPU's time for a step, as last timed; timedMs: the steps' so far, each frame's at the time it was
  // taken (and untimed: steps taken before there was a time, counted at the first; gpuMs() is them all); flops: the
  // GPU's speed, as last measured (floating-point operations a second)
  const state = { flops: 0, seed: null, noise: null, done: 0, grabbed: null, loss: new Float32Array(LEARN.log), lossSteps: 0,
    reading: false, msPerStep: 0, timedMs: 0, untimed: 0, gpuMs() { return this.timedMs + this.untimed * this.msPerStep; } };

  function slot(step, insets = [], base = 0) {
    const o = k * SLOT / 4;
    uniF.set([step, LEARN.lr, LEARN.batch, state.seed ?? 0, Math.pow(0.9, step), Math.pow(0.99, step), state.noise ?? 0,
      (Math.max(step, 1) - 1) % LEARN.log, LEARN.w, LEARN.h, pic[0], pic[1], base, Math.min(insets.length, INSETS), 0, 0], o);
    insets.slice(0, INSETS).forEach((s, i) => {
      uniF.set(s.rect, o + 16 + 4 * i);
      uniF.set([s.kind, s.level ?? 0, s.alpha ?? 1, 0], o + 16 + 4 * INSETS + 4 * i);
    });
    return k++ * SLOT;
  }

  return {
    target, state,
    // the picture the network draws into (the renderer's, at half the canvas's size)
    bind(picture, w, h) {
      pic = [w, h];
      bg = device.createBindGroup({ layout, entries: [
        { binding: 0, resource: { buffer: uni, size: 448 } }, { binding: 1, resource: target.createView() },
        ...[weights, m, v, grads, part, lossLog].map((b, i) => ({ binding: i + 2, resource: { buffer: b } })),
        { binding: 8, resource: picture },
      ] });
    },
    // this frame's steps, in the renderer's compute pass: spec { seed, noise, grab, steps (taken by now) }. `pass`
    // gives the pass (pass.cp) and, profiling, starts a new one for each kind of work (pass.stage). Returns the steps
    // taken.
    steps(pass, spec) {
      k = 0;
      let ran = 0, cp = pass.cp;
      const stage = name => { pass.stage(name); cp = pass.cp; };
      if (spec.seed !== state.seed || spec.noise !== state.noise || spec.steps < state.done) {
        state.seed = spec.seed; state.noise = spec.noise; state.done = 0; state.lossSteps = 0; state.timedMs = 0; state.untimed = 0;
        cp.setPipeline(P.init); cp.setBindGroup(0, bg, [slot(0)]); cp.dispatchWorkgroups(Math.ceil(WEIGHTS / 256));
      }
      const n = state.grabbed === spec.grab ? Math.min(spec.steps - state.done, LEARN.catchUp) : 0;
      for (let s = 0; s < n; s++) {
        const off = slot(state.done + 1);
        stage('learn: train');
        cp.setPipeline(P.train); cp.setBindGroup(0, bg, [off]); cp.dispatchWorkgroups(rows);
        stage('learn: adam');
        cp.setPipeline(P.adam); cp.setBindGroup(0, bg, [off]); cp.dispatchWorkgroups(Math.ceil((WEIGHTS + 1) / 256));
        state.done++; ran++;
      }
      if (state.msPerStep) state.timedMs += ran * state.msPerStep; else state.untimed += ran;
      return ran;
    },
    // its picture (or black: base 1), with the panels' insets ({ rect: [x0, y0, x1, y1] (frame units), kind (1 the
    // frame, 2 where it's wrong, 3 what a grid has learned, 4 dimmed, 5 a level of the frame's mipmap, 6 its bytes in hex,
    // 7 a grid's numbers as they are, 8 the small network's weights), level (the grid's, the mipmap's, or the rows the
    // bytes have scrolled), alpha }), after the steps
    show(pass, insets, base = 0) {
      pass.stage('learn: show');
      const cp = pass.cp;
      cp.setPipeline(P.show); cp.setBindGroup(0, bg, [slot(state.done, insets, base)]);
      cp.dispatchWorkgroups(Math.ceil(pic[0] / 8), Math.ceil(pic[1] / 8));
    },
    // the GPU's speed: the measuring kernel, in a pass of its own for the renderer to time
    bench(pass) {
      const cp = pass.cp;
      cp.setPipeline(P.bench); cp.setBindGroup(0, bg, [slot(BENCH.iterations)]); cp.dispatchWorkgroups(BENCH.groups);
    },
    // the frame's settings, sent before its commands
    send() { if (k) device.queue.writeBuffer(uni, 0, uniF, 0, k * SLOT / 4); k = 0; },
    // the loss log, read back now and then for the panel: copied in the frame's commands, mapped once they're sent
    readLoss(enc) {
      if (state.reading || !state.done) return null;
      enc.copyBufferToBuffer(lossLog, 0, lossRead, 0, LEARN.log * 4);
      state.reading = true;
      const upTo = state.done, seed = state.seed;
      return () => lossRead.mapAsync(GPUMapMode.READ).then(() => {
        if (seed === state.seed) {
          state.loss.set(new Float32Array(lossRead.getMappedRange()));
          state.lossSteps = Math.min(upTo, state.done);
        }
        lossRead.unmap();
        state.reading = false;
      });
    },
  };
}
