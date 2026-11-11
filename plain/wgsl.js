// A pipeline's own WGSL: from a module's source, only what its entry points reach, with its overrides' values written in
// as consts and every branch they decide cut out. On a Windows machine Chrome turns WGSL into HLSL (Tint) and compiles
// that (DXC) on the CPU, Tint's time following the whole module (0.9 to 1.4 s for every stage of the city's 7,000
// lines, however small the stage) and DXC's the kernel's HLSL, which was the whole of the shading for every variant
// (314 KB whatever PIXELS chose: the compilers fold an override's dead branches only after reading them). So a kernel
// that can't reach the streets' code shouldn't carry it.
//
// Only what's certain is cut: an `if` whose condition the constants decide (a branch never taken is dropped; one always
// taken stands as a block), and what follows a `return` in the same block. A condition is decided by the consts, the
// overrides, and the functions that only return an expression of them (`feat(F_DIE)`, `wallsOnly()`, `dieOn()`); `&&` and
// `||` as WGSL evaluates them, left to right, a side that can't have been evaluated or has no calls ignored; anything
// else (a uniform, a call to a function with a body, a loop's variable) leaves the condition undecided and the `if` as it
// is. Loops' bodies are cut inside; a switch is left whole.

const PUNCT = ['<<=', '>>=', '&&', '||', '==', '!=', '<=', '>=', '<<', '>>', '->', '++', '--', '+=', '-=', '*=', '/=', '%=',
  '&=', '|=', '^='];
const TOKEN = new RegExp(`\\s+|([A-Za-z_][A-Za-z0-9_]*)|(0[xX][0-9a-fA-F]+[iu]?|(?:\\d+\\.\\d*|\\.\\d+|\\d+)(?:[eE][+-]?\\d+)?[iufh]?)|(${
  PUNCT.map(p => p.replace(/[|*+^$?.()[\]{}\\/]/g, '\\$&')).join('|')}|[^\\s])`, 'y');
const OPEN = { '(': ')', '[': ']', '{': '}' };

function tokenize(src) {
  const out = [];
  TOKEN.lastIndex = 0;
  let m;
  while (TOKEN.lastIndex < src.length && (m = TOKEN.exec(src))) {
    if (m[1]) out.push({ v: m[1], id: true, s: m.index, e: TOKEN.lastIndex });
    else if (m[2]) out.push({ v: m[2], num: true, s: m.index, e: TOKEN.lastIndex });
    else if (m[3]) out.push({ v: m[3], s: m.index, e: TOKEN.lastIndex });
  }
  return out;
}

// (the token closing the bracket opened at i: from the module's table, matched once)
function closer(tk, i) {
  if (tk.match?.[i] >= 0) return tk.match[i];
  const stack = [];
  for (let j = i; j < tk.length; j++) {
    const v = tk[j].v;
    if (OPEN[v]) stack.push(OPEN[v]);
    else if (v === stack[stack.length - 1]) { stack.pop(); if (!stack.length) return j; }
  }
  throw new Error('wgsl.js: unbalanced brackets');
}
// (the first token at bracket depth 0 from i that's one of `stops`)
function upTo(tk, i, stops) {
  for (let j = i; j < tk.length; j++) {
    if (stops.includes(tk[j].v)) return j;
    if (OPEN[tk[j].v]) j = closer(tk, j);
  }
  throw new Error(`wgsl.js: no ${stops.join(' or ')}`);
}

// A module's source read once: its declarations at module scope, each with its name and its tokens.
export function parseModule(src) {
  src = src.replace(/\/\/[^\n]*/g, c => ' '.repeat(c.length));
  const tk = tokenize(src), items = [], open = [];
  tk.match = new Int32Array(tk.length).fill(-1);
  tk.forEach((t, j) => {
    if (OPEN[t.v]) open.push(j);
    else if (t.v === ')' || t.v === ']' || t.v === '}') {
      const o = open.pop();
      if (o === undefined || OPEN[tk[o].v] !== t.v) throw new Error('wgsl.js: unbalanced brackets');
      tk.match[o] = j;
    }
  });
  for (let i = 0; i < tk.length;) {
    if (tk[i].v === ';') { i++; continue; }
    let j = i;
    while (tk[j].v === '@') j = tk[j + 2]?.v === '(' ? closer(tk, j + 2) + 1 : j + 2;
    const kind = tk[j].v;
    let name = null, body = null, end;
    if (kind === 'fn' || kind === 'struct') {
      name = tk[j + 1].v;
      body = upTo(tk, j + 2, ['{']);
      end = closer(tk, body);
    } else {
      let n = j + 1;
      if (tk[n]?.v === '<') while (tk[n].v !== '>') n++;
      if (tk[n]?.v === '>') n++;
      name = kind === 'const_assert' ? null : tk[n].v;
      end = upTo(tk, j + 1, [';']);
    }
    items.push({ kind, name, start: i, end, body, decl: j });
    i = end + 1;
  }
  const byName = new Map(items.filter(it => it.name).map(it => [it.name, it]));
  return { src, tk, items, byName, cache: new Map() };
}

// --- the constants' values, and what a condition comes to: true, false, or U (undecided), and whether it has calls ---
const U = Symbol('undecided');
function literal(v) {
  if (v === 'true') return true;
  if (v === 'false') return false;
  const s = v.replace(/[iufh]$/, m => (/^0[xX]/.test(v) && m !== 'i' && m !== 'u' ? m : ''));
  const n = /^0[xX]/.test(s) ? parseInt(s, 16) : Number(s);
  return Number.isFinite(n) ? n : U;
}
const BIN = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']]
  .map(ops => new Set(ops));
const OPS = new Set(BIN.flatMap(l => [...l])), UNARY = new Set(['!', '-', '~']);
function apply(op, a, b) {
  switch (op) {
    case '|': return (a | b) >>> 0; case '^': return (a ^ b) >>> 0; case '&': return (a & b) >>> 0;
    case '==': return a === b; case '!=': return a !== b; case '<': return a < b; case '>': return a > b;
    case '<=': return a <= b; case '>=': return a >= b; case '<<': return (a << b) >>> 0; case '>>': return a >>> b;
    case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return b ? Math.trunc(a / b) : U;
    case '%': return b ? a % b : U;
  }
  return U;
}

// An expression's tokens [i, end) evaluated in `scope` (names to values); { v, pure } or null where it isn't one this reads.
function evaluate(mod, env, i, end, scope, depth = 0) {
  const tk = mod.tk;
  let p = i;
  const primary = () => {
    const t = tk[p];
    if (!t) return null;
    if (t.v === '!' || t.v === '-' || t.v === '~') {
      p++;
      const a = primary();
      if (!a) return null;
      const v = a.v === U ? U : t.v === '!' ? !a.v : t.v === '-' ? -a.v : (~a.v) >>> 0;
      return { v, pure: a.pure };
    }
    let r;
    if (t.v === '(') {
      const c = closer(tk, p);
      r = binary(p + 1, c);
      if (!r) return null;
      p = c + 1;
    } else if (t.num || t.v === 'true' || t.v === 'false') {
      r = { v: literal(t.v), pure: true };
      p++;
    } else if (t.id) {
      p++;
      if (tk[p]?.v === '(') {
        const c = closer(tk, p), args = [];
        for (let a = p + 1; a < c;) {
          const e = Math.min(upTo(tk, a, [',', ')']), c);
          const v = evaluate(mod, env, a, e, scope, depth + 1);
          if (!v) return null;
          args.push(v);
          a = e + 1;
        }
        p = c + 1;
        r = call(t.v, args);
      } else if (scope.has(t.v)) {
        r = { v: scope.get(t.v), pure: true };
      } else {
        r = { v: constOf(mod, env, t.v, depth), pure: true };
      }
    } else return null;
    // (a member or an element: undecided, but without a call)
    while (tk[p]?.v === '.' || tk[p]?.v === '[') {
      if (tk[p].v === '.') p += 2;
      else {
        const c = closer(tk, p);
        const ix = evaluate(mod, env, p + 1, c, scope, depth + 1);
        if (!ix) return null;
        r = { v: U, pure: r.pure && ix.pure };
        p = c + 1;
        continue;
      }
      r = { v: U, pure: r.pure };
    }
    return r;
  };
  const call = (name, args) => {
    const pure = args.every(a => a.pure);
    const fn = mod.byName.get(name);
    if (!fn) {
      // (a built-in: a conversion worked out, the rest undecided, none with side effects in a condition)
      const a = args[0]?.v;
      if (args.length === 1 && a !== U && a !== undefined) {
        if (name === 'u32') return { v: typeof a === 'boolean' ? +a : Math.trunc(a) >>> 0, pure };
        if (name === 'i32') return { v: typeof a === 'boolean' ? +a : Math.trunc(a) | 0, pure };
        if (name === 'f32') return { v: +a, pure };
        if (name === 'bool') return { v: !!a, pure };
      }
      return { v: U, pure };
    }
    if (fn.kind !== 'fn' || depth > 20) return { v: U, pure: false };
    const ret = predicate(mod, fn);
    if (!ret) return { v: U, pure: false };
    const key = name + args.map(a => (a.v === U ? '?' : String(a.v))).join(',');
    let r = env.calls.get(key);
    if (!r) {
      const inner = new Map(ret.params.map((n, k) => [n, args[k]?.v ?? U]));
      r = evaluate(mod, env, ret.from, ret.to, inner, depth + 1) ?? { v: U, pure: false };
      env.calls.set(key, r);
    }
    return { v: r.v, pure: pure && r.pure };
  };
  const binary = (from, to, level = 0) => {
    if (level === BIN.length) {
      const save = p;
      p = from;
      const r = primary();
      const ok = r && p === to;
      p = save;
      return ok ? r : null;
    }
    // (left to right: split at this level's last operator at depth 0)
    let at = -1;
    for (let j = from; j < to; j++) {
      if (OPEN[tk[j].v]) { j = closer(tk, j); continue; }
      if (j > from && BIN[level].has(tk[j].v) && !OPS.has(tk[j - 1].v) && !UNARY.has(tk[j - 1].v)) at = j;
    }
    if (at < 0) return binary(from, to, level + 1);
    const op = tk[at].v;
    const a = binary(from, at, level);
    if (!a) return null;
    if (op === '&&' && a.v === false) return a;
    if (op === '||' && a.v === true) return a;
    const b = binary(at + 1, to, level + 1);
    if (!b) return null;
    const pure = a.pure && b.pure;
    if (op === '&&' || op === '||') {
      const stop = op === '&&' ? false : true;
      if (a.v !== U) return { v: b.v === U ? U : !!b.v, pure };
      return { v: b.v === stop && a.pure ? stop : U, pure };
    }
    return { v: a.v === U || b.v === U ? U : apply(op, a.v, b.v), pure };
  };
  return binary(i, end);
}

// a function that only returns an expression: its parameters and the expression's tokens
function predicate(mod, fn) {
  if ('ret' in fn) return fn.ret;
  const tk = mod.tk;
  fn.ret = null;
  const b = fn.body;
  if (tk[b + 1]?.v === 'return') {
    const semi = upTo(tk, b + 2, [';']);
    if (semi + 1 === fn.end) {
      const open = upTo(tk, fn.decl + 2, ['(']), params = [];
      for (let j = open + 1; j < closer(tk, open); j++) if (tk[j].id && tk[j + 1]?.v === ':' && tk[j - 1].v !== ':') params.push(tk[j].v);
      fn.ret = { params, from: b + 2, to: semi };
    }
  }
  return fn.ret;
}

// a const's or an override's value (the pipeline's, or its default)
function constOf(mod, env, name, depth) {
  if (env.values.has(name)) return env.values.get(name);
  const it = mod.byName.get(name);
  if (!it || (it.kind !== 'const' && it.kind !== 'override') || depth > 20) return U;
  env.values.set(name, U);
  const tk = mod.tk, eq = upTo(tk, it.decl + 1, ['=', ';']);
  let v = tk[eq].v === '=' ? evaluate(mod, env, eq + 1, it.end, new Map(), depth + 1)?.v ?? U : U;
  if (it.kind === 'override' && env.given.has(name)) {
    v = env.given.get(name);
    if (tk[upTo(tk, it.decl + 1, [':', '=', ';']) + 1]?.v === 'bool') v = !!v;
  }
  env.values.set(name, v);
  return v;
}

// --- a function's body, cut ---------------------------------------------------------------------------------------
function statements(tk, from, to) {
  tk.stmts ??= new Map();
  const key = from * 1e7 + to;
  if (tk.stmts.has(key)) return tk.stmts.get(key);
  const out = [];
  tk.stmts.set(key, out);
  for (let i = from; i < to;) {
    const v = tk[i].v;
    if (v === ';') { i++; continue; }
    if (v === '{') { const c = closer(tk, i); out.push({ kind: 'block', s: i, e: c, body: [i + 1, c] }); i = c + 1; continue; }
    if (v === 'if') {
      const branches = [];
      let j = i, elseBody = null;
      for (;;) {
        const open = upTo(tk, j + 1, ['{']), c = closer(tk, open);
        branches.push({ cond: [j + 1, open], body: [open + 1, c] });
        j = c + 1;
        if (tk[j]?.v !== 'else') break;
        if (tk[j + 1].v === 'if') { j++; continue; }
        const ec = closer(tk, j + 1);
        elseBody = [j + 2, ec];
        j = ec + 1;
        break;
      }
      out.push({ kind: 'if', s: i, e: j - 1, branches, elseBody });
      i = j;
      continue;
    }
    if (v === 'for' || v === 'while' || v === 'loop' || v === 'continuing') {
      const open = upTo(tk, i + 1, ['{']), c = closer(tk, open);
      out.push({ kind: 'loop', s: i, e: c, head: [i, open], body: [open + 1, c] });
      i = c + 1;
      continue;
    }
    if (v === 'switch') {
      const open = upTo(tk, i + 1, ['{']), c = closer(tk, open);
      out.push({ kind: 'plain', s: i, e: c });
      i = c + 1;
      continue;
    }
    const semi = upTo(tk, i, [';']);
    out.push({ kind: v === 'return' ? 'return' : 'plain', s: i, e: semi });
    i = semi + 1;
  }
  return out;
}

// A block's statements as text, cut; and whether it always returns. (kept: the token ranges it keeps, for the names they use)
function cutBlock(mod, env, from, to, kept) {
  const { tk, src } = mod;
  const text = (s, e) => (kept.push(s, e), src.slice(tk[s].s, tk[e].e));
  let out = '', returns = false;
  for (const st of statements(tk, from, to)) {
    if (st.kind === 'plain') { out += text(st.s, st.e) + '\n'; continue; }
    if (st.kind === 'return') { out += text(st.s, st.e) + '\n'; returns = true; break; }
    if (st.kind === 'block') {
      const b = cutBlock(mod, env, ...st.body, kept);
      out += `{\n${b.text}}\n`;
      if (b.returns) { returns = true; break; }
      continue;
    }
    if (st.kind === 'loop') {
      out += `${text(st.head[0], st.head[1] - 1)} {\n${cutBlock(mod, env, ...st.body, kept).text}}\n`;
      continue;
    }
    // an if: the branches the constants rule out dropped; one they make certain the last (its body a plain block when
    // it's the first left)
    const taken = [];
    let last = st.elseBody;
    for (const br of st.branches) {
      const c = env.cut && br.cond[1] > br.cond[0] ? evaluate(mod, env, br.cond[0], br.cond[1], new Map()) : null;
      const v = c ? c.v : U;
      if (v === false) continue;
      if (v === true) { last = br.body; break; }
      taken.push(br);
    }
    if (!taken.length && !last) continue;
    if (!taken.length) {
      const b = cutBlock(mod, env, ...last, kept);
      out += `{\n${b.text}}\n`;
      if (b.returns) { returns = true; break; }
      continue;
    }
    let all = !!last;
    taken.forEach((br, k) => {
      const b = cutBlock(mod, env, ...br.body, kept);
      all &&= b.returns;
      out += `${k ? ' else if' : 'if'} ${text(br.cond[0], br.cond[1] - 1)} {\n${b.text}}`;
    });
    if (last) { const b = cutBlock(mod, env, ...last, kept); all &&= b.returns; out += ` else {\n${b.text}}`; }
    out += '\n';
    if (all) { returns = true; break; }
  }
  return { text: out, returns };
}

// Whether the token at j uses a module name: not a member after a dot, not a name being declared (a struct's field, a
// parameter, a typed let: followed by a colon), not the declaration's own name, not one of a function's locals but where
// it's called. (A local named as a module const or var, in a function that uses that one too, would be missed, and the
// module wouldn't compile: loudly.)
function usesOf(mod, j, self, locals) {
  const tk = mod.tk, t = tk[j];
  return t.id && t.v !== self && tk[j - 1]?.v !== '.' && tk[j + 1]?.v !== ':' &&
    (!locals?.has(t.v) || tk[j + 1]?.v === '(') && mod.byName.has(t.v);
}
// A function read once: every if's condition in its body (for the way they come out), and where it may use a module name.
function fnInfo(mod, it) {
  if (it.info) return it.info;
  const tk = mod.tk, conds = [], locals = new Set(), names = [];
  const walk = (from, to) => {
    for (const st of statements(tk, from, to)) {
      if (st.kind === 'if') {
        for (const br of st.branches) { conds.push(br.cond); walk(...br.body); }
        if (st.elseBody) walk(...st.elseBody);
      } else if (st.kind === 'block' || st.kind === 'loop') walk(...st.body);
    }
  };
  walk(it.body + 1, it.end);
  for (let j = it.body; j < it.end; j++) if (tk[j].id && ['let', 'var', 'const'].includes(tk[j - 1].v)) locals.add(tk[j].v);
  for (let j = it.start; j < it.end; j++) if (usesOf(mod, j, it.name, locals)) names.push(j);
  return (it.info = { conds, names, cuts: new Map() });
}
// the module names a function's cut text uses: those in its header and in the token ranges cutBlock kept
function usesIn(mod, f, it, kept) {
  const ranges = [[it.start, it.body]];
  for (let k = 0; k < kept.length; k += 2) ranges.push([kept[k], kept[k + 1]]);
  return [...new Set(f.names.filter(j => ranges.some(([a, b]) => j >= a && j <= b)).map(j => mod.tk[j].v))];
}

// The module's text for these entry points with these constants: { code, size }. Cached per entry points and constants.
// (cut false: no branch cut, only what the entry points reach, for comparing; open: overrides left as overrides, their
// value the pipeline's, undecided here)
export function specialise(mod, entries, constants = {}, { cut = true, open = [] } = {}) {
  const key = entries.join(',') + JSON.stringify(constants) + (cut ? '' : ' whole') + open.join(',');
  if (mod.cache.has(key)) return mod.cache.get(key);
  const env = { given: new Map(Object.entries(constants).map(([k, v]) => [k, typeof v === 'boolean' ? v : Number(v)])), values: new Map(open.map(n => [n, U])), calls: new Map(), cut };
  const { tk, src } = mod;
  const text = (s, e) => src.slice(tk[s].s, tk[e].e);
  const out = new Map(), queue = [...entries];
  // (the module's names a declaration uses: usesOf's rules)
  const reach = (from, to, self) => {
    for (let j = from; j < to; j++) if (usesOf(mod, j, self, null) && !out.has(tk[j].v)) queue.push(tk[j].v);
  };
  while (queue.length) {
    const name = queue.pop();
    if (out.has(name)) continue;
    const it = mod.byName.get(name);
    if (!it) throw new Error(`wgsl.js: no ${name}`);
    let code;
    if (it.kind === 'fn') {
      // (cut once for each way its conditions come out: most come out the same for every pipeline)
      const f = fnInfo(mod, it);
      const decided = !env.cut ? '-' : f.conds.map(([a, b]) => {
        const v = evaluate(mod, env, a, b, new Map())?.v;
        return v === true ? 'T' : v === false ? 'F' : 'U';
      }).join('');
      let done = f.cuts.get(decided);
      if (!done) {
        const kept = [];
        const body = cutBlock(mod, env, it.body + 1, it.end, kept);
        done = { code: `${text(it.start, it.body - 1)} {\n${body.text}}`, uses: usesIn(mod, f, it, kept) };
        f.cuts.set(decided, done);
      }
      code = done.code;
      for (const u of done.uses) if (!out.has(u)) queue.push(u);
    } else if (it.kind === 'override') {
      const v = constOf(mod, env, name, 0);
      const colon = upTo(tk, it.decl + 1, [':', '=', ';']);
      const type = tk[colon].v === ':' ? text(colon + 1, upTo(tk, colon + 1, ['=', ';']) - 1) : null;
      if (v === U || !type) { code = text(it.start, it.end); reach(it.start, it.end, name); }
      else code = `const ${name}: ${type} = ${type === 'bool' ? !!v : type === 'u32' ? `${v >>> 0}u` : type === 'i32' ? `${v | 0}i` : `${v}`};`;
    } else {
      code = text(it.start, it.end);
      reach(it.start, it.end, name);
    }
    out.set(name, code);
  }
  // (in the module's own order)
  const code = mod.items.filter(it => it.name && out.has(it.name)).map(it => out.get(it.name)).join('\n');
  const r = { code, size: code.length };
  mod.cache.set(key, r);
  return r;
}
