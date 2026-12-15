
// Ported toy core for ddpg-training.html (from the reference below, verbatim except
// for the optional onStep recording hook, which only observes and changes no math).
// Reference JavaScript implementation of the redesigned ddpg-training toy.
// Same model as lq_vec.py (numpy). Seeded (mulberry32), no libraries, runs in node or a browser.
// node ddpgt_toy.js [firstSeed] [nSeeds] [jsonOverrides]  -> per-seed table + JSON (ddpgt_js_results.json)
//
// Task: an arm angle x chases a goal g that wanders; state e = x - g; move a (turning speed).
// x' = clip(x + B a), g' = clip(g + small random step); reward r = -(e'^2 + LAM a^2).
// Critic Q(e,a) = w0 + w1 e^2 + w2 e a + w3 a^2 (starts at zero). Actor a = k e (starts at zero).
// Tricks: replay (random batch from memory), slow copies (soft blend TAU) in the critic target,
// exploration noise (OU). Modes switch one off: nothing | slow | noise | replay | hard.
"use strict";

const DEF = {B: 0.5, LAM: 0.1, GSTEP: 0.05, GAMMA: 0.97, EP_LEN: 50, EPISODES: 60, BATCH: 32,
  W: 32, BUF: 10000, TAU: 0.01, HARD_EVERY: 100, KAPPA: 0.15, SIG: 0.6, LR_C: 1.0, LR_A: 0.3,
  XLIM: 2.0, CLIPK: 50, AFLOOR: 0.1, BLOW: 1e6, EVAL_LEN: 400, N_EVAL: 8};

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function makeRng(seed) {
  const u = mulberry32(seed * 2654435761 + 12345);
  let spare = null;
  return {
    uni: u,
    normal() {
      if (spare !== null) { const s = spare; spare = null; return s; }
      let a = 0, b = 0;
      while (a === 0) a = u();
      b = u();
      const r = Math.sqrt(-2 * Math.log(a));
      spare = r * Math.sin(2 * Math.PI * b);
      return r * Math.cos(2 * Math.PI * b);
    },
    int(n) { return Math.floor(u() * n); },
  };
}
const clip = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

function evalTrack(c) {
  const r = makeRng(999);
  const g0 = [], d = [];
  for (let i = 0; i < c.N_EVAL; i++) g0.push(r.uni() * 2 - 1);
  for (let i = 0; i < c.N_EVAL; i++) { const row = []; for (let t = 0; t < c.EVAL_LEN; t++) row.push(c.GSTEP * r.normal()); d.push(row); }
  return {g0, d};
}
function evalCost(k, c, tr) {
  let tot = 0;
  for (let i = 0; i < tr.g0.length; i++) {
    let x = 0, g = tr.g0[i];
    for (let t = 0; t < c.EVAL_LEN; t++) {
      const a = k * (x - g);
      x = clip(x + c.B * a, -c.XLIM, c.XLIM);
      g = clip(g + tr.d[i][t], -1, 1);
      const e2 = x - g; tot += e2 * e2 + c.LAM * a * a;
    }
  }
  return tot / (tr.g0.length * c.EVAL_LEN);
}
function calibrate(c) {
  const tr = evalTrack(c);
  let best = Infinity, kstar = 0;
  for (let i = 0; i <= 450; i++) { const k = -4 + i * 0.01; const v = evalCost(k, c, tr); if (v < best) { best = v; kstar = k; } }
  return {tr, kstar, bestCost: best, zeroCost: evalCost(0, c, tr)};
}

// One full training run. onEpisode(info) is called after every episode (for drawing).
function run(mode, seed, c, cal, onEpisode, onStep) {
  const R = makeRng(seed);
  let w = [0, 0, 0, 0], k = 0;
  if (c.INIT === "random") { w = [0, 1, 2, 3].map(() => 0.1 * R.normal()); k = 0.1 * R.normal(); }
  let wt = w.slice(), kt = k;
  const S = new Float64Array(c.BUF), A = new Float64Array(c.BUF), RR = new Float64Array(c.BUF), S2 = new Float64Array(c.BUF);
  let n = 0, ptr = 0, upd = 0, blown = false, blowUpd = -1, blowEp = -1;
  const out = {score: [], ret: [], qStart: [], k: []};
  const feats = (e, a) => [1, e * e, e * a, a * a];
  for (let ep = 0; ep < c.EPISODES && !blown; ep++) {
    let x = 0, g = R.uni() * 2 - 1, xn = 0, ret = 0;
    const e0 = x - g, f0 = feats(e0, k * e0);
    const q0 = w[0] * f0[0] + w[1] * f0[1] + w[2] * f0[2] + w[3] * f0[3];
    for (let t = 0; t < c.EP_LEN; t++) {
      const e = x - g;
      let a = k * e;
      if (mode !== "noise") { xn = xn - c.KAPPA * xn + c.SIG * R.normal(); a += xn; }
      x = clip(x + c.B * a, -c.XLIM, c.XLIM);
      g = clip(g + c.GSTEP * R.normal(), -1, 1);
      const e2 = x - g, r = -(e2 * e2 + c.LAM * a * a);
      ret += Math.pow(c.GAMMA, t) * r;
      S[ptr] = e; A[ptr] = a; RR[ptr] = r; S2[ptr] = e2; ptr = (ptr + 1) % c.BUF; n = Math.min(n + 1, c.BUF);
      if (onStep) onStep({x: x, g: g, k: k, ep: ep, t: t});
      if (n < c.BATCH) continue;
      const m = mode === "replay" ? Math.min(c.W, n) : c.BATCH;
      const useW = mode === "slow" ? w : wt, useK = mode === "slow" ? k : kt;
      const grad = [0, 0, 0, 0]; let fnorm = 0, ss = 0;
      const idx = new Array(m);
      for (let j = 0; j < m; j++) idx[j] = mode === "replay" ? (((ptr - 1 - j) % c.BUF) + c.BUF) % c.BUF : R.int(n);
      for (let j = 0; j < m; j++) {
        const i = idx[j], s = S[i], s2 = S2[i];
        const fq = feats(s2, useK * s2);
        const y = RR[i] + c.GAMMA * (useW[0] * fq[0] + useW[1] * fq[1] + useW[2] * fq[2] + useW[3] * fq[3]);
        const F = feats(s, A[i]);
        const err = w[0] * F[0] + w[1] * F[1] + w[2] * F[2] + w[3] * F[3] - y;
        for (let q = 0; q < 4; q++) { grad[q] += F[q] * err; fnorm += F[q] * F[q]; }
      }
      const nrm = 1 + fnorm / m;
      for (let q = 0; q < 4; q++) w[q] -= c.LR_C * grad[q] / m / nrm;
      let ga = 0;
      for (let j = 0; j < m; j++) { const s = S[idx[j]]; ga += (w[2] * s + 2 * w[3] * k * s) * s; ss += s * s; }
      const nra = 1e-3 + (ss / m) * (Math.abs(w[3]) + c.AFLOOR);
      k = clip(k + c.LR_A * (ga / m) / nra, -c.CLIPK, c.CLIPK);
      upd++;
      if (c.EVAL_EVERY_UPD && upd % c.EVAL_EVERY_UPD === 0) {
        const cc = evalCost(k, c, cal.tr);
        (out.updScore = out.updScore || []).push(clip((cal.zeroCost - cc) / (cal.zeroCost - cal.bestCost), -1, 1.2));
      }
      if (mode === "hard") { if (upd % c.HARD_EVERY === 0) { wt = w.slice(); kt = k; } }
      else if (mode !== "slow") { for (let q = 0; q < 4; q++) wt[q] = c.TAU * w[q] + (1 - c.TAU) * wt[q]; kt = c.TAU * k + (1 - c.TAU) * kt; }
      if (!w.every(Number.isFinite) || Math.max(...w.map(Math.abs)) > c.BLOW) { blown = true; blowUpd = upd; blowEp = ep; break; }
    }
    const cost = blown ? Infinity : evalCost(k, c, cal.tr);
    const sc = blown ? -1 : clip((cal.zeroCost - cost) / (cal.zeroCost - cal.bestCost), -1, 1.2);
    out.score.push(sc); out.ret.push(blown ? null : ret); out.qStart.push(blown ? null : q0); out.k.push(k);
    if (onEpisode) onEpisode({ep, score: sc, ret, q0, k, w: w.slice(), blown});
  }
  out.blown = blown; out.blowUpd = blowUpd; out.blowEp = blowEp; out.finalK = k;
  const last = out.score.slice(-5);
  out.final = blown ? -1 : last.reduce((p, v) => p + v, 0) / last.length;
  return out;
}

if (typeof module !== "undefined") module.exports = {DEF, run, calibrate, makeRng};

if (typeof require !== "undefined" && require.main === module) {
  const s0 = +(process.argv[2] || 0), ns = +(process.argv[3] || 48);
  const c = Object.assign({}, DEF, JSON.parse(process.argv[4] || "{}"));
  const modes = (process.argv[5] || "nothing,slow,noise,replay,hard").split(",");
  const cal = calibrate(c);
  const res = {cfg: c, kstar: cal.kstar, seeds: {}};
  console.log(`cfg ${JSON.stringify(c)}\nk* ${cal.kstar.toFixed(2)}`);
  for (const m of modes) {
    const fins = [], blows = [], learned = [], stuck = [];
    for (let s = s0; s < s0 + ns; s++) {
      const o = run(m, s, c, cal);
      (res.seeds[s] = res.seeds[s] || {})[m] = {final: o.final, blown: o.blown, blowEp: o.blowEp, finalK: o.finalK, score: o.score};
      fins.push(o.final); if (o.blown) blows.push(o.blowEp); if (o.final >= 0.9) learned.push(s); if (!o.blown && Math.abs(o.final) < 0.05) stuck.push(s);
    }
    const mean = fins.reduce((p, v) => p + v, 0) / ns, sd = Math.sqrt(fins.reduce((p, v) => p + (v - mean) ** 2, 0) / ns);
    console.log(`${m.padEnd(8)} learned ${learned.length}/${ns} blown ${blows.length}/${ns} stuck ${stuck.length}/${ns} mean ${mean.toFixed(3)} sd ${sd.toFixed(3)} min ${Math.min(...fins).toFixed(3)}` +
      (blows.length ? ` blow episode min/max ${Math.min(...blows)}/${Math.max(...blows)}` : ""));
  }
  require("fs").writeFileSync("ddpgt_js_results.json", JSON.stringify(res));
}
  