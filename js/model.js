/* =====================================================================
   model.js — the computational core of the guide.
   Everything the interactive figures compute lives here:
   public-goods payoff functions, feasibility conditions (Grim / WSLS),
   memory-1 Markov chains, introspection dynamics (simulated and exact),
   finite-state automata and the non-parametric tests of the experiment.
   Plain script (no modules) so the site works from file://.
   ===================================================================== */
(function (global) {
  'use strict';
  const M = {};

  /* ---------------- random numbers (seedable) ---------------- */
  let _seed = 123456789;
  function mulberry32() {
    _seed |= 0; _seed = (_seed + 0x6D2B79F5) | 0;
    let t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  M.seed = function (s) { _seed = (s >>> 0) || 1; };
  M.rand = mulberry32;
  M.randi = (k) => Math.floor(mulberry32() * k); // 0..k-1

  /* ---------------- payoff functions u(e,x) ---------------- */
  // Every game is an object {n, name, u(e,x) -> Float64Array of payoffs}.

  // Eq. (1) main text / Eq. (10) SI: productivities r_j
  M.gameProd = function (r) {
    const n = r.length;
    return {
      n, kind: 'prod', r: r.slice(), name: 'Linear PGG with productivities',
      u(e, x) {
        let pool = 0;
        for (let j = 0; j < n; j++) pool += r[j] * e[j] * x[j];
        const out = new Float64Array(n);
        for (let i = 0; i < n; i++) out[i] = pool / n + (1 - x[i]) * e[i];
        return out;
      }
    };
  };

  // Eq. (6) main / Eq. (13) SI: unequal benefits q_i (sum q = 1), common r
  M.gameBenefit = function (q, r) {
    const n = q.length;
    return {
      n, kind: 'benefit', q: q.slice(), rr: r, name: 'PGG with unequal benefits',
      u(e, x) {
        let tot = 0;
        for (let j = 0; j < n; j++) tot += e[j] * x[j];
        const out = new Float64Array(n);
        for (let i = 0; i < n; i++) out[i] = q[i] * r * tot + (1 - x[i]) * e[i];
        return out;
      }
    };
  };

  // Eq. (5) main / Eq. (16) SI: nonlinear, two highest absolute contributions count extra
  M.gameNonlin = function (n, c1, c2) {
    return {
      n, kind: 'nonlin', c1, c2, name: 'Nonlinear symmetric PGG',
      u(e, x) {
        const a = new Float64Array(n);
        let tot = 0;
        for (let j = 0; j < n; j++) { a[j] = e[j] * x[j]; tot += a[j]; }
        let b1 = -1, b2 = -1; // two largest values
        for (let j = 0; j < n; j++) {
          if (a[j] > b1) { b2 = b1; b1 = a[j]; } else if (a[j] > b2) b2 = a[j];
        }
        const top2 = b1 + (n > 1 ? b2 : 0);
        const out = new Float64Array(n);
        for (let i = 0; i < n; i++) out[i] = c1 * top2 + c2 * tot + (1 - x[i]) * e[i];
        return out;
      }
    };
  };

  // Eq. (7) SI: general linear symmetric game
  M.gameSym = function (n, c1, c2) {
    return {
      n, kind: 'sym', c1, c2, name: 'Linear symmetric PGG',
      u(e, x) {
        let tot = 0;
        for (let j = 0; j < n; j++) tot += e[j] * x[j];
        const out = new Float64Array(n);
        for (let i = 0; i < n; i++) out[i] = c1 * (tot - e[i] * x[i]) - c2 * x[i] * e[i] + e[i];
        return out;
      }
    };
  };

  const ones = (n) => new Float64Array(n).fill(1);
  const zeros = (n) => new Float64Array(n);
  const oneMinus = (n, i) => { const x = ones(n); x[i] = 0; return x; };

  /* ---------------- feasibility (Prop. 1) and WSLS (Prop. 9) ---------------- */
  // Returns per-player data: lhs, rhs, ok, and the critical delta for that player.
  M.conditions = function (game, e, delta, kind) {
    const n = game.n;
    const u1 = game.u(e, ones(n)), u0 = game.u(e, zeros(n));
    const res = [];
    for (let i = 0; i < n; i++) {
      const um = game.u(e, oneMinus(n, i));
      const temptation = um[i] - u1[i];                       // gain from defecting today
      const future = kind === 'wsls' ? (u1[i] - u0[i]) : (um[i] - u0[i]); // future loss per unit delta
      const active = e[i] > 1e-12;
      const lhs = delta * future, rhs = temptation;
      const crit = future > 0 ? temptation / future : Infinity;
      res.push({ i, active, lhs, rhs, temptation, future, crit, ok: !active || lhs >= rhs - 1e-12 });
    }
    return res;
  };
  M.feasible = function (game, e, delta, kind) {
    return M.conditions(game, e, delta, kind).every(c => c.ok);
  };
  // smallest delta for which full cooperation (Grim) / WSLS works at e
  M.criticalDelta = function (game, e, kind) {
    let d = 0;
    for (const c of M.conditions(game, e, 0, kind)) if (c.active) d = Math.max(d, c.crit);
    return d;
  };

  // Prop. 8 (two players, linear): coefficients c_ij of u_i = sum_j c_ij x_j e_j + e_i
  M.linearCoeffs2 = function (game) {
    // read off c_ij numerically from the payoff function
    const c = [[0, 0], [0, 0]];
    const e = [0.5, 0.5];
    const base = game.u(e, [0, 0]);
    for (let j = 0; j < 2; j++) {
      const x = [0, 0]; x[j] = 1;
      const u = game.u(e, x);
      for (let i = 0; i < 2; i++) c[i][j] = (u[i] - base[i]) / e[j];
    }
    return c;
  };
  M.maxCoop2 = function (game) {
    const c = M.linearCoeffs2(game);
    const dStar = Math.sqrt((c[0][0] * c[1][1]) / (c[0][1] * c[1][0]));
    const ratio = Math.sqrt((c[0][1] * c[1][1]) / (c[0][0] * c[1][0]));
    // WSLS (Prop 10.4): delta/(1+delta) = dStar  -> delta = dStar/(1-dStar)
    const dW = dStar / (1 - dStar);
    return { c, dStar, ratio, e1: ratio / (1 + ratio), dStarWSLS: dW };
  };

  /* ---------------- social-dilemma property checker ---------------- */
  // Numerically probe (PE), (IF), (OC) at random points. Returns violations found.
  M.checkProperties = function (game, trials) {
    trials = trials || 400;
    const n = game.n;
    const out = { PE: 0, IF: 0, OC: 0, ex: {} };
    for (let t = 0; t < trials; t++) {
      // random endowment on simplex, all positive
      let e = Array.from({ length: n }, () => -Math.log(mulberry32() + 1e-12));
      const s = e.reduce((a, b) => a + b, 0); e = e.map(v => v / s);
      const x = Array.from({ length: n }, () => mulberry32());
      const i = M.randi(n);
      // PE: raise a co-player's contribution
      const j = (i + 1 + M.randi(n - 1)) % n;
      const xj = x.slice(); xj[j] = Math.min(1, x[j] + 0.1 + 0.5 * mulberry32());
      if (xj[j] > x[j] && !(game.u(e, xj)[i] > game.u(e, x)[i] + 1e-12)) { out.PE++; out.ex.PE = out.ex.PE || { e, x, i, j }; }
      // IF: raise own contribution -> own payoff must fall
      const xi = x.slice(); xi[i] = Math.min(1, x[i] + 0.1 + 0.5 * mulberry32());
      if (xi[i] > x[i] && !(game.u(e, xi)[i] < game.u(e, x)[i] - 1e-12)) { out.IF++; out.ex.IF = out.ex.IF || { e, x, i }; }
      // OC: raise own contribution -> group payoff must rise
      const U = (v) => v.reduce((a, b) => a + b, 0);
      if (xi[i] > x[i] && !(U(game.u(e, xi)) > U(game.u(e, x)) + 1e-12)) { out.OC++; out.ex.OC = out.ex.OC || { e, x, i }; }
    }
    return out;
  };

  /* ---------------- linear algebra helpers ---------------- */
  // Solve A x = b (A dense n×n as array of Float64Array rows). Partial pivoting. Returns null if singular.
  function solve(A, b) {
    const n = b.length;
    const a = A.map(r => Float64Array.from(r));
    const y = Float64Array.from(b);
    for (let k = 0; k < n; k++) {
      let p = k, max = Math.abs(a[k][k]);
      for (let i = k + 1; i < n; i++) { const v = Math.abs(a[i][k]); if (v > max) { max = v; p = i; } }
      if (max < 1e-300) return null;
      if (p !== k) { const t = a[p]; a[p] = a[k]; a[k] = t; const tb = y[p]; y[p] = y[k]; y[k] = tb; }
      const akk = a[k][k], rk = a[k];
      for (let i = k + 1; i < n; i++) {
        const ri = a[i];
        const f = ri[k] / akk;
        if (f === 0) continue;
        for (let j = k; j < n; j++) ri[j] -= f * rk[j];
        y[i] -= f * y[k];
      }
    }
    const x = new Float64Array(n);
    for (let i = n - 1; i >= 0; i--) {
      let s = y[i];
      const ri = a[i];
      for (let j = i + 1; j < n; j++) s -= ri[j] * x[j];
      x[i] = s / ri[i];
    }
    return x;
  }
  M.solve = solve;

  // Stationary (left-eigen) distribution of a row-stochastic matrix P (rows sum to 1).
  M.stationary = function (P) {
    const n = P.length;
    const A = [];
    for (let i = 0; i < n; i++) {
      const row = new Float64Array(n);
      for (let j = 0; j < n; j++) row[j] = P[j][i] - (i === j ? 1 : 0); // (P^T - I)
      A.push(row);
    }
    A[n - 1] = ones(n);
    const b = zeros(n); b[n - 1] = 1;
    let v = solve(A, b);
    let bad = !v;
    if (v) for (let i = 0; i < n; i++) if (!(v[i] > -1e-9) || !isFinite(v[i])) { bad = true; break; }
    if (bad) { // fall back to power iteration
      v = new Float64Array(n).fill(1 / n);
      for (let it = 0; it < 20000; it++) {
        const w = zeros(n);
        for (let i = 0; i < n; i++) { const vi = v[i]; if (vi === 0) continue; const Pi = P[i]; for (let j = 0; j < n; j++) w[j] += vi * Pi[j]; }
        let diff = 0; for (let j = 0; j < n; j++) diff += Math.abs(w[j] - v[j]);
        v = w; if (diff < 1e-13) break;
      }
    }
    let s = 0; for (let i = 0; i < n; i++) { if (v[i] < 0) v[i] = 0; s += v[i]; }
    for (let i = 0; i < n; i++) v[i] /= s;
    return v;
  };

  // Discounted occupation measure v = (1-δ) v0 (I - δ P)^{-1}
  M.discounted = function (P, v0, delta) {
    const n = P.length;
    const A = [];
    for (let i = 0; i < n; i++) {
      const row = new Float64Array(n);
      for (let j = 0; j < n; j++) row[j] = (i === j ? 1 : 0) - delta * P[j][i]; // (I - δP)^T
      A.push(row);
    }
    const b = Float64Array.from(v0, v => (1 - delta) * v);
    return solve(A, b);
  };

  /* ---------------- memory-1 strategies, general n and m ---------------- */
  // Contribution levels X = {0, 1/(m-1), ..., 1}.
  M.levels = (m) => Array.from({ length: m }, (_, k) => k / (m - 1));

  // A strategy is a Float64Array of length S*m (S = m^n states, own perspective):
  // strat[s*m + k] = prob. of choosing level k after own-perspective state s.
  // Own-perspective state: digits (own action, then co-players in increasing index), base m, own = most significant.
  function stateTables(n, m) {
    const key = n + ',' + m;
    if (stateTables.cache[key]) return stateTables.cache[key];
    const S = Math.pow(m, n);
    const digits = [];           // digits[s] = [a_1..a_n] (absolute)
    for (let s = 0; s < S; s++) {
      const d = new Array(n); let t = s;
      for (let i = n - 1; i >= 0; i--) { d[i] = t % m; t = Math.floor(t / m); }
      digits.push(d);
    }
    const own = [];              // own[i][s] = own-perspective index for player i
    for (let i = 0; i < n; i++) {
      const arr = new Int32Array(S);
      for (let s = 0; s < S; s++) {
        const d = digits[s];
        let idx = d[i];
        for (let j = 0; j < n; j++) if (j !== i) idx = idx * m + d[j];
        arr[s] = idx;
      }
      own.push(arr);
    }
    const res = { S, digits, own };
    stateTables.cache[key] = res;
    return res;
  }
  stateTables.cache = {};
  M.stateTables = stateTables;

  M.withErrors = function (strat, m, eps) {
    if (!eps) return strat;
    const out = new Float64Array(strat.length);
    for (let i = 0; i < strat.length; i++) out[i] = (1 - eps) * strat[i] + eps / (m - 1) * (1 - strat[i]);
    return out;
  };
  M.randomStochastic = function (n, m) {
    const S = Math.pow(m, n), st = new Float64Array(S * m);
    for (let s = 0; s < S; s++) {
      const u = [0, 1]; for (let k = 0; k < m - 1; k++) u.push(mulberry32());
      u.sort((a, b) => a - b);
      for (let k = 0; k < m; k++) st[s * m + k] = u[k + 1] - u[k];
    }
    return st;
  };
  M.randomPure = function (n, m) {
    const S = Math.pow(m, n), st = new Float64Array(S * m);
    for (let s = 0; s < S; s++) st[s * m + M.randi(m)] = 1;
    return st;
  };
  M.allD = function (n, m) {
    const S = Math.pow(m, n), st = new Float64Array(S * m);
    for (let s = 0; s < S; s++) st[s * m] = 1;
    return st;
  };

  // Transition matrix of the repeated game; strats already include errors.
  M.m1Transition = function (strats, n, m) {
    const T = stateTables(n, m), S = T.S;
    const P = [];
    for (let s = 0; s < S; s++) {
      const row = new Float64Array(S);
      for (let t = 0; t < S; t++) {
        const d = T.digits[t];
        let pr = 1;
        for (let i = 0; i < n && pr > 0; i++) pr *= strats[i][T.own[i][s] * m + d[i]];
        row[t] = pr;
      }
      P.push(row);
    }
    return P;
  };

  // Payoff table of one-shot outcomes for a game
  M.outcomeTable = function (game, e, m) {
    const n = game.n, T = stateTables(n, m), lv = M.levels(m);
    const pay = [], con = [];
    for (let s = 0; s < T.S; s++) {
      const x = T.digits[s].map(k => lv[k]);
      pay.push(game.u(e, x)); con.push(x);
    }
    return { pay, con };
  };

  // Average payoffs & contribution rates for given memory-1 strategies (δ = 1)
  M.m1Payoffs = function (strats, game, e, m, table) {
    const n = game.n;
    table = table || M.outcomeTable(game, e, m);
    const P = M.m1Transition(strats, n, m);
    const v = M.stationary(P);
    const pi = zeros(n), coop = zeros(n);
    for (let s = 0; s < v.length; s++) {
      if (v[s] === 0) continue;
      for (let i = 0; i < n; i++) { pi[i] += v[s] * table.pay[s][i]; coop[i] += v[s] * table.con[s][i]; }
    }
    return { pi, coop, v };
  };

  const fermi = (s, d) => { const z = -s * d; return z > 700 ? 0 : 1 / (1 + Math.exp(z)); };
  M.fermi = fermi;

  /* Introspection dynamics, simulated (SI §4.2; MATLAB SimulateIntrospection).
     opts: {game, e, m, eps, s, steps, kind:'stochastic'|'pure', recordEvery}
     Returns running averages and a thinned trajectory. Can be run in chunks via step(). */
  M.Introspection = function (opts) {
    const game = opts.game, n = game.n, m = opts.m || 2, eps = opts.eps || 0, s = opts.s;
    const table = M.outcomeTable(game, opts.e, m);
    const strats = [], effs = [];
    for (let i = 0; i < n; i++) { strats.push(M.allD(n, m)); effs.push(M.withErrors(strats[i], m, eps)); }
    let cur = M.m1Payoffs(effs, game, opts.e, m, table);
    const self = {
      t: 1, avPi: Float64Array.from(cur.pi), avCoop: Float64Array.from(cur.coop),
      cur, strats, traj: [], recordEvery: opts.recordEvery || 50,
      step(k) {
        for (let q = 0; q < k; q++) {
          const i = M.randi(n);
          const mut = opts.kind === 'pure' ? M.randomPure(n, m) : M.randomStochastic(n, m);
          const effMut = M.withErrors(mut, m, eps);
          const trial = effs.slice(); trial[i] = effMut;
          const res = M.m1Payoffs(trial, game, opts.e, m, table);
          if (mulberry32() < fermi(s, res.pi[i] - cur.pi[i])) {
            strats[i] = mut; effs[i] = effMut; cur = res; self.cur = res;
          }
          self.t++;
          const t = self.t;
          for (let j = 0; j < n; j++) {
            self.avPi[j] = (t - 1) / t * self.avPi[j] + cur.pi[j] / t;
            self.avCoop[j] = (t - 1) / t * self.avCoop[j] + cur.coop[j] / t;
          }
          if (t % self.recordEvery === 0) self.traj.push({ t, coop: Array.from(cur.coop), pi: Array.from(cur.pi) });
        }
        return self;
      }
    };
    return self;
  };

  /* ---------------- exact dynamics for 2 players, X={0,1}, pure memory-1 ----------------
     (SI §4.3; MATLAB ExpectedIntrospectionDynamics + CalcPay)
     Strategy p = (pCC, pCD, pDC, pDD) in own perspective; 16 strategies, index = binary. */
  M.STR16 = Array.from({ length: 16 }, (_, k) => [(k >> 3) & 1, (k >> 2) & 1, (k >> 1) & 1, k & 1]);
  M.strName = function (p) {
    const k = p.join('');
    const names = { '0000': 'ALLD', '1111': 'ALLC', '1001': 'WSLS', '1010': 'TFT', '1000': 'Grim*', '0101': 'Anti-TFT', '1100': 'Repeat', '0110': 'Alternator?' };
    return names[k] || k;
  };
  // Payoffs with δ=1 (no p0) — CalcPay
  M.calcPay2 = function (p, q, POS1, POS2, eps) {
    p = p.map(v => v * (1 - eps) + (1 - v) * eps);
    q = q.map(v => v * (1 - eps) + (1 - v) * eps);
    const P = [
      [p[0] * q[0], p[0] * (1 - q[0]), (1 - p[0]) * q[0], (1 - p[0]) * (1 - q[0])],
      [p[1] * q[2], p[1] * (1 - q[2]), (1 - p[1]) * q[2], (1 - p[1]) * (1 - q[2])],
      [p[2] * q[1], p[2] * (1 - q[1]), (1 - p[2]) * q[1], (1 - p[2]) * (1 - q[1])],
      [p[3] * q[3], p[3] * (1 - q[3]), (1 - p[3]) * q[3], (1 - p[3]) * (1 - q[3])]
    ];
    const v = M.stationary(P);
    let pi1 = 0, pi2 = 0;
    for (let k = 0; k < 4; k++) { pi1 += POS1[k] * v[k]; pi2 += POS2[k] * v[k]; }
    return { pi1, pi2, coop1: v[0] + v[1], coop2: v[0] + v[2], v, P };
  };
  // With discounting: strategies of length 5 (p0, pCC, pCD, pDC, pDD)
  M.calcPay2Disc = function (p, q, POS1, POS2, eps, delta) {
    const fe = v => v * (1 - eps) + (1 - v) * eps;
    const p0 = fe(p[0]), q0 = fe(q[0]);
    const r = M.calcPay2(p.slice(1), q.slice(1), POS1, POS2, eps);
    const v0 = [p0 * q0, p0 * (1 - q0), (1 - p0) * q0, (1 - p0) * (1 - q0)];
    const v = M.discounted(r.P, v0, delta);
    let pi1 = 0, pi2 = 0;
    for (let k = 0; k < 4; k++) { pi1 += POS1[k] * v[k]; pi2 += POS2[k] * v[k]; }
    return { pi1, pi2, coop1: v[0] + v[1], coop2: v[0] + v[2], v };
  };
  // one-shot payoffs in states CC, CD, DC, DD (from player 1's view of the absolute state)
  M.pos2 = function (game, e) {
    const st = [[1, 1], [1, 0], [0, 1], [0, 0]];
    const POS1 = [], POS2 = [];
    for (const x of st) { const u = game.u(e, x); POS1.push(u[0]); POS2.push(u[1]); }
    return { POS1, POS2 };
  };

  // Build everything for the exact process. opts {game(2p), e, eps, s, delta(optional <1)}
  M.exact2 = function (opts) {
    const { game, e, eps, s } = opts;
    const disc = opts.delta !== undefined && opts.delta < 1;
    const strs = disc
      ? Array.from({ length: 32 }, (_, k) => [(k >> 4) & 1, (k >> 3) & 1, (k >> 2) & 1, (k >> 1) & 1, k & 1])
      : M.STR16;
    const ns = strs.length;
    const { POS1, POS2 } = M.pos2(game, e);
    const Pay1 = [], Pay2 = [], C1 = [], C2 = [];
    for (let a = 0; a < ns; a++) {
      Pay1.push(zeros(ns)); Pay2.push(zeros(ns)); C1.push(zeros(ns)); C2.push(zeros(ns));
      for (let b = 0; b < ns; b++) {
        const r = disc ? M.calcPay2Disc(strs[a], strs[b], POS1, POS2, eps, opts.delta)
          : M.calcPay2(strs[a], strs[b], POS1, POS2, eps);
        Pay1[a][b] = r.pi1; Pay2[a][b] = r.pi2; C1[a][b] = r.coop1; C2[a][b] = r.coop2;
      }
    }
    // transition matrix W over ns^2 states, state index = a*ns + b
    const N = ns * ns, W = [];
    for (let a = 0; a < ns; a++) for (let b = 0; b < ns; b++) {
      const row = zeros(N), k = a * ns + b;
      let sum = 0;
      for (let a2 = 0; a2 < ns; a2++) if (a2 !== a) {
        const w = fermi(s, Pay1[a2][b] - Pay1[a][b]) / (2 * (ns - 1));
        row[a2 * ns + b] = w; sum += w;
      }
      for (let b2 = 0; b2 < ns; b2++) if (b2 !== b) {
        const w = fermi(s, Pay2[a][b2] - Pay2[a][b]) / (2 * (ns - 1));
        row[a * ns + b2] = w; sum += w;
      }
      row[k] = 1 - sum;
      W.push(row);
    }
    return { strs, ns, Pay1, Pay2, C1, C2, W, N, sSel: s };
  };
  M.exact2Invariant = function (ex) {
    const y = M.stationary(ex.W);
    let c1 = 0, c2 = 0, p1 = 0, p2 = 0;
    const marg1 = zeros(ex.ns), marg2 = zeros(ex.ns);
    for (let a = 0; a < ex.ns; a++) for (let b = 0; b < ex.ns; b++) {
      const w = y[a * ex.ns + b];
      c1 += w * ex.C1[a][b]; c2 += w * ex.C2[a][b]; p1 += w * ex.Pay1[a][b]; p2 += w * ex.Pay2[a][b];
      marg1[a] += w; marg2[b] += w;
    }
    return { y, coop1: c1, coop2: c2, pi1: p1, pi2: p2, marg1, marg2 };
  };
  M.exact2Trajectory = function (ex, T) {
    let v = zeros(ex.N); v[0] = 1; // both ALLD
    const out = [];
    const W = ex.W, N = ex.N;
    for (let t = 1; t <= T; t++) {
      const w = zeros(N);
      for (let i = 0; i < N; i++) { const vi = v[i]; if (vi < 1e-300) continue; const Wi = W[i]; for (let j = 0; j < N; j++) if (Wi[j]) w[j] += vi * Wi[j]; }
      v = w;
      let c1 = 0, c2 = 0;
      for (let a = 0; a < ex.ns; a++) for (let b = 0; b < ex.ns; b++) { const p = v[a * ex.ns + b]; c1 += p * ex.C1[a][b]; c2 += p * ex.C2[a][b]; }
      out.push([c1, c2]);
    }
    return out;
  };
  // single run of the pure-strategy process (Extended Data Fig. 1, top)
  M.exact2Run = function (ex, T) {
    let a = 0, b = 0; const out = [];
    for (let t = 1; t <= T; t++) {
      if (mulberry32() < 0.5) {
        let a2 = M.randi(ex.ns - 1); if (a2 >= a) a2++;
        if (mulberry32() < fermi(ex.sSel, ex.Pay1[a2][b] - ex.Pay1[a][b])) a = a2;
      } else {
        let b2 = M.randi(ex.ns - 1); if (b2 >= b) b2++;
        if (mulberry32() < fermi(ex.sSel, ex.Pay2[a][b2] - ex.Pay2[a][b])) b = b2;
      }
      out.push([ex.C1[a][b], ex.C2[a][b]]);
    }
    return out;
  };

  /* ---------------- finite-state automata (SI §4.5; MATLAB EvolProcFSA) ----------------
     Automaton: array of states, each {a: action index 0..m-1, t: [next state for each co-player action]} */
  M.fsaAllD = (m) => [{ a: 0, t: new Array(m).fill(0) }];
  M.fsaClone = (A) => A.map(s => ({ a: s.a, t: s.t.slice() }));
  M.fsaMutate = function (S, m, probs) {
    probs = probs || { add: 0.3, remove: 0.35, action: 0.175, arrow: 0.175 };
    const A = M.fsaClone(S), L = A.length, q = mulberry32();
    let type;
    if (q < probs.add) {
      type = 'add';
      A.push({ a: M.randi(m), t: Array.from({ length: m }, () => M.randi(L + 1)) });
      A[M.randi(L)].t[M.randi(m)] = L;
    } else if (q < probs.add + probs.remove) {
      type = 'remove';
      if (L > 1) {
        const d = M.randi(L);
        A.splice(d, 1);
        for (const st of A) st.t = st.t.map(x => x === d ? -1 : (x > d ? x - 1 : x));
        for (const st of A) st.t = st.t.map(x => x === -1 ? M.randi(L - 1) : x);
      }
    } else if (q < probs.add + probs.remove + probs.action) {
      type = 'action';
      const k = M.randi(L); let a = A[k].a;
      while (a === A[k].a) a = M.randi(m);
      A[k].a = a;
    } else {
      type = 'arrow';
      if (L > 1) {
        const k = M.randi(L), j = M.randi(m), old = A[k].t[j];
        while (A[k].t[j] === old) A[k].t[j] = M.randi(L);
      }
    }
    return { A, type };
  };
  // payoffs: deterministic play until a state pair repeats, average over the loop
  M.fsaPayoff = function (A1, A2, game, e, m) {
    const lv = M.levels(m);
    const seen = new Map(); const hist = [];
    let s1 = 0, s2 = 0;
    for (let j = 0; ; j++) {
      const key = s1 * 100000 + s2;
      if (seen.has(key)) {
        const start = seen.get(key);
        const loop = hist.slice(start);
        const pi = [0, 0], coop = [0, 0];
        for (const h of loop) { pi[0] += h.u[0]; pi[1] += h.u[1]; coop[0] += h.x[0]; coop[1] += h.x[1]; }
        const L = loop.length;
        return { pi: [pi[0] / L, pi[1] / L], coop: [coop[0] / L, coop[1] / L], loop, prefix: hist.slice(0, start) };
      }
      seen.set(key, j);
      const a1 = A1[s1].a, a2 = A2[s2].a;
      const x = [lv[a1], lv[a2]];
      hist.push({ s: [s1, s2], a: [a1, a2], x, u: game.u(e, x) });
      const n1 = A1[s1].t[a2], n2 = A2[s2].t[a1];
      s1 = n1; s2 = n2;
    }
  };
  M.FSAEvolution = function (opts) {
    const { game, e, m, s } = opts;
    let A = [M.fsaAllD(m), M.fsaAllD(m)];
    let cur = M.fsaPayoff(A[0], A[1], game, e, m);
    const self = {
      t: 1, A, cur, avPi: cur.pi.slice(), avCoop: cur.coop.slice(), traj: [], recordEvery: opts.recordEvery || 100,
      step(k) {
        for (let q = 0; q < k; q++) {
          const i = M.randi(2);
          const mut = M.fsaMutate(A[i], m).A;
          const res = i === 0 ? M.fsaPayoff(mut, A[1], game, e, m) : M.fsaPayoff(A[0], mut, game, e, m);
          if (mulberry32() < fermi(s, res.pi[i] - cur.pi[i])) { A[i] = mut; cur = res; self.cur = res; }
          self.t++;
          const t = self.t;
          for (let j = 0; j < 2; j++) {
            self.avPi[j] = (t - 1) / t * self.avPi[j] + cur.pi[j] / t;
            self.avCoop[j] = (t - 1) / t * self.avCoop[j] + cur.coop[j] / t;
          }
          if (t % self.recordEvery === 0) self.traj.push({ t, coop: cur.coop.slice(), size: [A[0].length, A[1].length] });
        }
        return self;
      }
    };
    return self;
  };

  /* ---------------- statistics ---------------- */
  function normCdf(z) { // Abramowitz-Stegun via erf
    const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
    return z >= 0 ? (1 + y) / 2 : (1 - y) / 2;
  }
  M.normCdf = normCdf;
  M.pTwo = (z) => 2 * (1 - normCdf(Math.abs(z)));
  function rank(values) { // average ranks for ties, returns ranks & tie groups
    const idx = values.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
    const r = new Array(values.length); const ties = [];
    for (let i = 0; i < idx.length;) {
      let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      const avg = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) r[idx[k][1]] = avg;
      if (j > i) ties.push(j - i + 1);
      i = j + 1;
    }
    return { r, ties };
  }
  M.rank = rank;
  // Mann–Whitney / Wilcoxon rank-sum (normal approximation with tie correction, as in Stata's ranksum)
  M.mannWhitney = function (a, b) {
    const n1 = a.length, n2 = b.length, N = n1 + n2;
    const { r, ties } = rank(a.concat(b));
    const R1 = r.slice(0, n1).reduce((s, v) => s + v, 0);
    const U1 = R1 - n1 * (n1 + 1) / 2;
    const mu = n1 * (N + 1) / 2;
    const tieTerm = ties.reduce((s, t) => s + (t * t * t - t), 0);
    const varR = n1 * n2 / 12 * ((N + 1) - tieTerm / (N * (N - 1)));
    const z = (R1 - mu) / Math.sqrt(varR);
    return { ranks: r, R1, U1, U2: n1 * n2 - U1, mu, varR, z, p: M.pTwo(z) };
  };
  // Wilcoxon signed-rank for paired data (Stata signrank: zero differences kept with rank, contribute 0)
  M.wilcoxon = function (a, b) {
    const d = a.map((v, i) => v - b[i]);
    const abs = d.map(Math.abs);
    const { r, ties } = rank(abs);
    const n = d.length;
    let Tplus = 0, nz = 0;
    for (let i = 0; i < n; i++) { if (d[i] > 0) Tplus += r[i]; if (d[i] === 0) nz++; }
    // signed rank sum convention of Stata: sum of positive ranks; expected under H0 = (n(n+1)/2 - zero ranks)/2
    let zeroRankSum = 0; for (let i = 0; i < n; i++) if (d[i] === 0) zeroRankSum += r[i];
    const mu = (n * (n + 1) / 2 - zeroRankSum) / 2;
    let varT = n * (n + 1) * (2 * n + 1) / 24;
    varT -= nz * (nz + 1) * (2 * nz + 1) / 24;
    varT -= ties.reduce((s, t) => s + (t * t * t - t), 0) / 48;
    const z = (Tplus - mu) / Math.sqrt(varT);
    return { d, ranks: r, Tplus, mu, varT, z, p: M.pTwo(z) };
  };
  // Fisher exact test for an r×2 table (rows = [a_i, b_i]); enumerates all tables with same margins.
  M.fisherRx2 = function (rows) {
    const R = rows.map(r => r[0] + r[1]);
    const colA = rows.reduce((s, r) => s + r[0], 0);
    const lf = (k) => { let s = 0; for (let i = 2; i <= k; i++) s += Math.log(i); return s; };
    const LF = []; const Ntot = R.reduce((a, b) => a + b, 0);
    for (let i = 0; i <= Ntot; i++) LF.push(i === 0 ? 0 : LF[i - 1] + Math.log(i));
    const colB = Ntot - colA;
    const base = LF[colA] + LF[colB] - LF[Ntot] + R.reduce((s, v) => s + LF[v], 0);
    const logp = (cells) => base - cells.reduce((s, a, i) => s + LF[a] + LF[R[i] - a], 0);
    const obs = logp(rows.map(r => r[0]));
    let p = 0;
    const cells = new Array(rows.length).fill(0);
    (function rec(i, left) {
      if (i === rows.length - 1) {
        if (left <= R[i]) { cells[i] = left; const lp = logp(cells); if (lp <= obs + 1e-7) p += Math.exp(lp); }
        return;
      }
      for (let a = 0; a <= Math.min(R[i], left); a++) { cells[i] = a; rec(i + 1, left - a); }
    })(0, colA);
    return { p, pObs: Math.exp(obs) };
  };

  /* ---------------- geometry helpers for the triangle (simplex) ---------------- */
  // grid of endowment vectors with step h (Fig. 2 uses h = 0.05)
  M.simplexGrid = function (h) {
    const K = Math.round(1 / h), pts = [];
    for (let a = 0; a <= K; a++) for (let b = 0; b <= K - a; b++) {
      const c = K - a - b; pts.push([a / K, b / K, c / K]);
    }
    return pts;
  };

  global.SDUModel = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
