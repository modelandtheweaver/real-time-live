// Work a scene would otherwise do all at once, the first time it's drawn (a flock's whole flight worked out, a second or
// two of the main thread), done instead a slice at a time while the start-up waits on Chrome's compiling, so the
// loading screen keeps moving. A job is a generator that yields every step; get() finishes it then and there if it
// isn't done (a seek, a still, a start-up that skipped it), so it comes out the same however it was worked.

const jobs = [];
export function job(make) {
  let gen = null, value, done = false;
  const step = () => {
    gen ??= make();
    const r = gen.next();
    if (r.done) { done = true; value = r.value; gen = null; }
    return done;
  };
  const j = { get() { while (!done) step(); return value; }, step, get done() { return done; } };
  jobs.push(j);
  return j;
}
// a generator run to its end (for a simulation wanted at once)
export function finish(gen) {
  for (;;) { const r = gen.next(); if (r.done) return r.value; }
}
// the jobs not done yet, worked on for up to `ms`; true once all are done (main.js, during the start-up)
export function work(ms) {
  const end = performance.now() + ms;
  for (const j of jobs) while (!j.done && performance.now() < end) j.step();
  return jobs.every(j => j.done);
}
