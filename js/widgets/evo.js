/* evo.js — widgets for the evolutionary analysis (Fig. 3, Extended Data Figs. 1–6) */
(function () {
  'use strict';
  const SDU = window.SDU, ui = SDU.ui, M = window.SDUModel, W = SDU.widgets;
  const f2 = (v) => ui.fmt(v, 2), f3 = (v) => ui.fmt(v, 3);
  const TREAT = () => SDU.TREAT;

  /* ---------- Fig. 3 ---------- */
  W.fig3 = function (el, o) {
    const fr = ui.frame(el, 'Fig. 3 — cooperation as player 1\'s share of the endowment varies', 'reproduction',
      'Two players, pure memory-1 strategies, ε = 0.001, s = 1000, δ = 1. y-axis: mean relative contribution (x₁+x₂)/2 over evolutionary time. For X = {0,1} the curve is computed exactly (invariant distribution of the 256-state process); for 3 and 4 contribution levels it is simulated here with fewer steps than the paper (≥ 2×10⁶).');
    let r1 = o.r1 || 1.6, r2 = o.r2 || 1.6, steps = 20000;
    const c = ui.ctrls(fr.body);
    ui.seg(c, [['eq', 'Equal r₁ = r₂ = 1.6 (Fig. 3a)'], ['uneq', 'r₁ = 1.9, r₂ = 1.3 (Fig. 3b)']], r1 === r2 ? 'eq' : 'uneq', v => { if (v === 'eq') { r1 = 1.6; r2 = 1.6; } else { r1 = 1.9; r2 = 1.3; } sims = {}; draw(); exact(); });
    ui.slider(c, { label: 'Simulation steps per point (m = 3, 4)', min: 5000, max: 100000, step: 5000, value: steps, dec: 0, oninput: v => { steps = v; } });
    const btn3 = ui.button(fr.tools, 'Simulate X = {0,½,1}', '', () => sim(3));
    const btn4 = ui.button(fr.tools, 'Simulate X = {0,⅓,⅔,1}', '', () => sim(4));
    const prog = ui.div(fr.body, 'progress-line', '<span></span>');
    const chart = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    let ex = null, sims = {}, job = null;
    const grid = Array.from({ length: 21 }, (_, k) => k / 20);
    const exact = () => {
      ex = grid.map(e1 => { const X = M.exact2({ game: M.gameProd([r1, r2]), e: [e1, 1 - e1], eps: 0.001, s: 1000 }); const inv = M.exact2Invariant(X); return [e1, (inv.coop1 + inv.coop2) / 2, inv]; });
      draw();
    };
    const sim = (m) => {
      if (job) job.cancel();
      const res = [];
      job = ui.chunked(grid.length, (k) => {
        M.seed(42 + k * 7 + m);
        const s = M.Introspection({ game: M.gameProd([r1, r2]), e: [grid[k], 1 - grid[k]], m, eps: 0.001, s: 1000, kind: 'pure' });
        s.step(steps);
        res.push([grid[k], (s.avCoop[0] + s.avCoop[1]) / 2]);
        sims[m] = res.slice(); draw();
      }, p => { prog.firstChild.style.width = (p * 100) + '%'; }, () => { job = null; });
    };
    const draw = () => {
      const g = M.gameProd([r1, r2]), mc = M.maxCoop2(g);
      const series = [];
      if (ex) series.push({ pts: ex.map(p => [p[0], p[1]]), color: 'var(--gold)', width: 2.5, dots: true, dash: '4 3', label: 'x ∈ {0,1} (exact)' });
      if (sims[3]) series.push({ pts: sims[3], color: 'var(--coop)', width: 2, dots: true, dash: '4 3', label: 'x ∈ {0,½,1} (simulated)' });
      if (sims[4]) series.push({ pts: sims[4], color: 'var(--p1)', width: 2, dots: true, dash: '4 3', label: 'x ∈ {0,⅓,⅔,1} (simulated)' });
      ui.lineChart(chart, { w: 640, h: 290, xlim: [0, 1], ylim: [0, 1], xticks: [0, .25, .5, .75, 1], xlabel: 'player 1\'s share of endowment', ylabel: 'total contributions', series, vlines: [{ x: mc.e1, color: 'var(--defect)', label: 'maximally cooperative (eq. 4)' }] });
      if (ex) {
        const best = ex.reduce((a, b) => b[1] > a[1] ? b : a);
        read.innerHTML = `Exact X={0,1} curve peaks at e₁ = ${best[0].toFixed(2)} (contribution ${f3(best[1])}). Eq. (4) predicts e₁* = ${f3(mc.e1)}. At the corners only one player has an endowment: the other's strategy choice is neutral (ρ = ½), so his contribution drifts around ½ while the endowed player defects — hence values ≈ 0.3 rather than 0.`;
      }
    };
    SDU.onCleanup(() => job && job.cancel());
    exact();
  };

  /* ---------- Extended Data Fig. 1: trajectories ---------- */
  W.ed1 = function (el) {
    const fr = ui.frame(el, 'Extended Data Fig. 1 — dynamics of cooperation in the five treatments', 'reproduction',
      'Top: single runs of introspection dynamics (16 pure memory-1 strategies, ε = 0.05, s = 1000, δ = 1). Bottom: the exact expected trajectory y(t) = y(0)Wᵗ starting from (ALLD, ALLD).');
    let ti = 0;
    const c = ui.ctrls(fr.body);
    ui.seg(c, TREAT().map((t, i) => [i, `(${t.id}) ${t.name.split(' ')[0]}`]), 0, v => { ti = +v; draw(); });
    ui.button(fr.tools, '↻ New single runs', '', () => draw());
    const a = ui.div(fr.body), b = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    const draw = () => {
      const T = TREAT()[ti];
      const ex = M.exact2({ game: M.gameProd([T.r1, T.r2]), e: [T.e1, 1 - T.e1], eps: 0.05, s: 1000 });
      const run = M.exact2Run(ex, 500);
      const traj = M.exact2Trajectory(ex, 500);
      ui.lineChart(a, { w: 640, h: 200, xlim: [0, 500], ylim: [0, 1], xlabel: 'time', ylabel: 'cooperation (single run)', xfmt: v => Math.round(v), series: [{ pts: run.map((p, t) => [t, p[0]]), color: 'var(--p1)', width: 1.4, label: 'player 1' }, { pts: run.map((p, t) => [t, p[1]]), color: 'var(--p2)', width: 1.4, dash: '4 2', label: 'player 2' }] });
      ui.lineChart(b, { w: 640, h: 200, xlim: [0, 500], ylim: [0, 1], xlabel: 'time', ylabel: 'expected cooperation', xfmt: v => Math.round(v), series: [{ pts: traj.map((p, t) => [t, p[0]]), color: 'var(--p1)', width: 2.5, label: 'player 1 (expected)' }, { pts: traj.map((p, t) => [t, p[1]]), color: 'var(--p2)', width: 2.5, dash: '6 3', label: 'player 2 (expected)' }] });
      const inv = M.exact2Invariant(ex);
      read.innerHTML = `(${T.id}) ${T.name}: e₁ = ${T.e1}, r₁ = ${T.r1}, r₂ = ${T.r2}. Long-run (invariant distribution) cooperation: P1 ${f3(inv.coop1)}, P2 ${f3(inv.coop2)}; after 500 steps the expected trajectory is at ${f3(traj[499][0])} / ${f3(traj[499][1])}.`;
    };
    draw();
  };

  /* ---------- Extended Data Fig. 2: strategy-pair abundance heat map ---------- */
  W.ed2 = function (el) {
    const fr = ui.frame(el, 'Extended Data Fig. 2 — which strategy pairs are played in the long run?', 'reproduction',
      'Invariant distribution of the introspection dynamics over all 16 × 16 pairs of pure memory-1 strategies (pCC pCD pDC pDD), log colour scale from 10⁻⁵ to 1. Hover a cell for details.');
    let ti = 0;
    const c = ui.ctrls(fr.body);
    ui.seg(c, TREAT().map((t, i) => [i, `(${t.id}) ${t.name.split(' ')[0]}`]), 0, v => { ti = +v; draw(); });
    const row = ui.div(fr.body, 'w-row');
    const left = ui.div(row, 'w-col'), right = ui.div(row, 'w-col');
    const cv = document.createElement('canvas'); cv.className = 'heat'; cv.style.maxWidth = '420px'; left.appendChild(cv);
    const cap = ui.div(left, 'small muted', 'rows: player 1 strategy (0000 at top) · columns: player 2 strategy (0000 at left)');
    let tip = null, cur = null;
    cv.addEventListener('mousemove', (e) => {
      if (!cur) return;
      const r = cv.getBoundingClientRect(); const i = Math.floor((e.clientY - r.top) / r.height * 16), j = Math.floor((e.clientX - r.left) / r.width * 16);
      if (i < 0 || j < 0 || i > 15 || j > 15) return;
      tip = tip || Object.assign(document.createElement('div'), { className: 'tooltip-float' }); document.body.appendChild(tip);
      const p = M.STR16[i], q = M.STR16[j];
      tip.innerHTML = `P1 ${p.join('')} (${M.strName(p)}) vs P2 ${q.join('')} (${M.strName(q)})<br>abundance ${cur.y[i * 16 + j].toExponential(2)}<br>cooperation ${f2(cur.ex.C1[i][j])} / ${f2(cur.ex.C2[i][j])}`;
      tip.style.left = (e.clientX + 12) + 'px'; tip.style.top = (e.clientY + 12) + 'px';
    });
    cv.addEventListener('mouseleave', () => tip && tip.remove());
    SDU.onCleanup(() => tip && tip.remove());
    const draw = () => {
      const T = TREAT()[ti];
      const ex = M.exact2({ game: M.gameProd([T.r1, T.r2]), e: [T.e1, 1 - T.e1], eps: 0.05, s: 1000 });
      const inv = M.exact2Invariant(ex); cur = { ex, y: inv.y };
      const grid = []; for (let i = 0; i < 16; i++) { grid.push([]); for (let j = 0; j < 16; j++) { const v = inv.y[i * 16 + j]; grid[i].push(Math.max(0, (Math.log10(Math.max(v, 1e-5)) + 5) / 5)); } }
      const c0 = SDU.css('--surface-2'), c1 = SDU.css('--coop');
      ui.heat(cv, grid, v => ui.scale(v, c0, c1));
      const top = [];
      for (let i = 0; i < 256; i++) top.push([inv.y[i], i]);
      top.sort((a, b) => b[0] - a[0]);
      right.innerHTML = `<b>Most abundant strategy pairs</b>` + ui.table(['P1', 'P2', 'share'], top.slice(0, 8).map(([v, k]) => { const p = M.STR16[Math.floor(k / 16)], q = M.STR16[k % 16]; return [`${p.join('')} <span class="muted">${M.strName(p)}</span>`, `${q.join('')} <span class="muted">${M.strName(q)}</span>`, (v * 100).toFixed(2) + '%']; })) +
        `<div class="readout">WSLS share: P1 ${(inv.marg1[9] * 100).toFixed(1)}%, P2 ${(inv.marg2[9] * 100).toFixed(1)}%. ${inv.marg1[9] > .5 ? 'Players coordinate on the WSLS equilibrium (bright cell at 1001/1001).' : 'Players fail to coordinate; defecting strategies dominate and the low-endowment player\'s marginal is more uniform (weaker effective selection).'}</div>`;
    };
    ui.onTheme(draw);
    draw();
  };

  /* ---------- Extended Data Fig. 3: grids over (e1, r1) ---------- */
  W.ed3 = function (el) {
    const fr = ui.frame(el, 'Extended Data Fig. 3 — equilibrium regions explain where cooperation evolves', 'reproduction',
      'Exact invariant distributions (16 strategies, ε = 0.05, s = 1000, δ = 1) on a grid of player 1\'s endowment (x) and productivity (y). Lines: boundaries of the region where WSLS is an equilibrium (dashed) and where Grim is (dotted), for δ → 1. Numbered dots: the experimental treatments.');
    let mode = 'eq', show = 'tot', N = 17;
    const c = ui.ctrls(fr.body);
    ui.seg(c, [['eq', 'Equal productivities r₁ = r₂ (a–c)'], ['uneq', 'r₂ = 1.3 fixed, vary r₁ (d–f)']], mode, v => { mode = v; data = null; compute(); });
    ui.seg(c, [['tot', 'Total contributions'], ['w1', 'WSLS freq. player 1'], ['w2', 'WSLS freq. player 2']], show, v => { show = v; paint(); });
    ui.select(c, { label: 'Grid resolution', options: [['11', '11 × 11 (fast)'], ['17', '17 × 17'], ['26', '26 × 26 (slow)']], value: '17', onchange: v => { N = +v; data = null; compute(); } });
    const prog = ui.div(fr.body, 'progress-line', '<span></span>');
    const box = ui.div(fr.body); box.style.position = 'relative'; box.style.maxWidth = '560px';
    const cv = document.createElement('canvas'); cv.className = 'heat'; box.appendChild(cv);
    const over = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); over.setAttribute('viewBox', '0 0 100 100'); over.setAttribute('preserveAspectRatio', 'none');
    over.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; box.appendChild(over);
    const axes = ui.div(fr.body, 'small muted', '');
    const read = ui.div(fr.body, 'readout');
    let data = null, job = null;
    const rRange = [1.02, 1.98];
    const compute = () => {
      if (job) job.cancel();
      const cells = [];
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cells.push([i, j]);
      data = Array.from({ length: N }, () => Array(N).fill(null));
      job = ui.chunked(cells.length, (k) => {
        const [i, j] = cells[k];
        const r1 = rRange[1] - i / (N - 1) * (rRange[1] - rRange[0]); // row 0 = top = high r
        const e1 = 0.02 + j / (N - 1) * 0.96;
        const r2 = mode === 'eq' ? r1 : 1.3;
        const ex = M.exact2({ game: M.gameProd([r1, r2]), e: [e1, 1 - e1], eps: 0.05, s: 1000 });
        const inv = M.exact2Invariant(ex);
        data[i][j] = { tot: (inv.coop1 + inv.coop2) / 2, w1: inv.marg1[9], w2: inv.marg2[9] };
        if (k % N === 0) paint();
      }, p => { prog.firstChild.style.width = (p * 100) + '%'; }, () => { job = null; paint(); }, 40);
    };
    const boundary = (kind) => { // for each r1 (fine), find e1-interval where condition holds at delta→1
      const L = [], R = [];
      for (let k = 0; k <= 60; k++) {
        const r1 = rRange[0] + k / 60 * (rRange[1] - rRange[0]); const r2 = mode === 'eq' ? r1 : 1.3;
        const g = M.gameProd([r1, r2]); let lo = null, hi = null;
        for (let q = 1; q < 400; q++) { const e1 = q / 400; if (M.feasible(g, [e1, 1 - e1], 0.999999, kind)) { if (lo === null) lo = e1; hi = e1; } }
        const y = 100 * (rRange[1] - r1) / (rRange[1] - rRange[0]);
        if (lo !== null) { L.push([lo, y]); R.push([hi, y]); }
      }
      const X = (e) => 100 * (e - 0.02) / 0.96;
      const path = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(2) + ',' + p[1].toFixed(2)).join('');
      return path(L) + ' ' + path(R);
    };
    const paint = () => {
      if (!data) return;
      const grid = data.map(row => row.map(v => v ? v[show] : null));
      ui.heat(cv, grid, v => ui.scale(v, SDU.css('--surface-2'), show === 'tot' ? SDU.css('--coop') : SDU.css('--p3')));
      const X = (e) => 100 * (e - 0.02) / 0.96, Y = (r) => 100 * (rRange[1] - r) / (rRange[1] - rRange[0]);
      const tre = TREAT().filter(t => mode === 'eq' ? t.r1 === t.r2 : t.r1 !== t.r2);
      over.innerHTML = `<path d="${boundary('wsls')}" style="fill:none;stroke:var(--ink);stroke-width:.6;stroke-dasharray:2 1.5" vector-effect="non-scaling-stroke"/>
        <path d="${boundary('grim')}" style="fill:none;stroke:var(--ink);stroke-width:.6;stroke-dasharray:.6 1.2" vector-effect="non-scaling-stroke"/>` +
        tre.map(t => `<circle cx="${X(t.e1)}" cy="${Y(t.r1)}" r="2.2" style="fill:${t.col};stroke:var(--surface);stroke-width:.6"/>`).join('');
      axes.innerHTML = `x: endowment of player 1 from 0.02 to 0.98 · y: ${mode === 'eq' ? 'productivity r₁ = r₂' : 'productivity of player 1, r₁ (r₂ = 1.3)'} from ${rRange[1]} (top) to ${rRange[0]} (bottom) · dashed = WSLS equilibrium boundary, dotted = Grim boundary.`;
      read.innerHTML = mode === 'eq' ? 'Treatment (1) full equality lies inside the WSLS region; treatment (2) endowment inequality (e₁ = 0.75, r = 1.6) lies outside → cooperation does not evolve there.' :
        'Treatments (3) e₁ = 0.5 and (4) e₁ = 0.75 at r₁ = 1.9 lie inside the WSLS region; (5) misaligned, e₁ = 0.25, lies outside. The WSLS region tilts to the right: the more productive player 1 should hold more of the endowment.';
    };
    ui.onTheme(paint);
    SDU.onCleanup(() => job && job.cancel());
    compute();
  };

  /* ---------- Extended Data Fig. 4: robustness ---------- */
  W.ed4 = function (el) {
    const fr = ui.frame(el, 'Extended Data Fig. 4 — robustness to rounds, selection strength and errors', 'reproduction',
      'Total payoff π₁+π₂ in the invariant distribution, for the five treatments. Default parameters: δ = 1, s = 1000, ε = 0.05. Expected rounds use 32 strategies (the first-round move matters when δ < 1) and are slower to compute.');
    let panel = 's';
    const c = ui.ctrls(fr.body);
    ui.seg(c, [['rounds', '(a) expected number of rounds'], ['s', '(b) selection strength s'], ['eps', '(c) error rate ε']], panel, v => { panel = v; run(); });
    const prog = ui.div(fr.body, 'progress-line', '<span></span>');
    const chart = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    let job = null;
    const run = () => {
      if (job) job.cancel();
      const xs = panel === 'rounds' ? [1, 2, 5, 10, 30, 100, 1000] : panel === 's' ? [1, 3, 10, 30, 100, 300, 1000, 3000, 10000] : [0.0005, 0.001, 0.005, 0.01, 0.05, 0.1, 0.5];
      const res = TREAT().map(() => []);
      const tasks = []; TREAT().forEach((t, ti) => xs.forEach(x => tasks.push([ti, x])));
      job = ui.chunked(tasks.length, (k) => {
        const [ti, x] = tasks[k]; const T = TREAT()[ti];
        const opts = { game: M.gameProd([T.r1, T.r2]), e: [T.e1, 1 - T.e1], eps: 0.05, s: 1000 };
        if (panel === 'rounds') { if (x > 1) opts.delta = 1 - 1 / x; else opts.delta = 0; }
        if (panel === 's') opts.s = x;
        if (panel === 'eps') opts.eps = x;
        const inv = M.exact2Invariant(M.exact2(opts));
        res[ti].push([x, inv.pi1 + inv.pi2]);
        draw(res, xs);
      }, p => { prog.firstChild.style.width = (p * 100) + '%'; }, () => { job = null; }, 60);
    };
    const draw = (res, xs) => {
      ui.lineChart(chart, {
        w: 640, h: 270, xlog: true, xlim: [xs[0], xs[xs.length - 1]], ylim: [0.95, 1.7], xticks: xs, xfmt: v => v,
        xlabel: panel === 'rounds' ? 'expected number of rounds 1/(1−δ)' : panel === 's' ? 'selection strength s' : 'error rate ε', ylabel: 'total payoff',
        series: TREAT().map((t, i) => ({ pts: res[i], color: t.col, width: 2, dots: true, label: `(${t.id}) ${t.name}` }))
      });
      read.innerHTML = 'The ordering is stable: aligned (4) ≥ full equality (1) ≈ productivity inequality (3) > endowment inequality (2) ≈ misaligned (5), except where cooperation is impossible for everyone (very short games, weak selection, very frequent errors).';
    };
    SDU.onCleanup(() => job && job.cancel());
    run();
  };

  /* ---------- Extended Data Fig. 5: unequal benefits ---------- */
  W.ed5 = function (el) {
    const fr = ui.frame(el, 'Extended Data Fig. 5 — players who benefit unequally from the public good', 'reproduction',
      'uᵢ = qᵢ r (x₁e₁ + x₂e₂) + (1 − xᵢ)eᵢ with r = 1.6, q₂ = 1 − q₁. Exact invariant distribution (16 strategies, ε = 0.05, s = 1000). Hatched: no social dilemma (qᵢ ≥ 1/r).');
    let who = 0, N = 15;
    const c = ui.ctrls(fr.body);
    ui.seg(c, [['0', 'Contributions of player 1'], ['1', 'Contributions of player 2']], '0', v => { who = +v; paint(); });
    const prog = ui.div(fr.body, 'progress-line', '<span></span>');
    const box = ui.div(fr.body); box.style.position = 'relative'; box.style.maxWidth = '520px';
    const cv = document.createElement('canvas'); cv.className = 'heat'; box.appendChild(cv);
    const over = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); over.setAttribute('viewBox', '0 0 100 100'); over.setAttribute('preserveAspectRatio', 'none'); over.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; box.appendChild(over);
    ui.div(fr.body, 'small muted', 'x: endowment of player 1 (0.02 → 0.98) · y: player 1\'s share of the public good q₁ (0.75 top → 0.25 bottom) · dashed: WSLS-equilibrium boundary (δ → 1).');
    let data = null;
    const qR = [0.75, 0.25];
    const compute = () => {
      data = Array.from({ length: N }, () => Array(N).fill(null));
      const cells = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cells.push([i, j]);
      ui.chunked(cells.length, (k) => {
        const [i, j] = cells[k];
        const q1 = qR[0] - i / (N - 1) * (qR[0] - qR[1]), e1 = 0.02 + j / (N - 1) * 0.96;
        const inv = M.exact2Invariant(M.exact2({ game: M.gameBenefit([q1, 1 - q1], 1.6), e: [e1, 1 - e1], eps: 0.05, s: 1000 }));
        data[i][j] = [inv.coop1, inv.coop2, q1];
        if (k % N === 0) paint();
      }, p => { prog.firstChild.style.width = (p * 100) + '%'; }, paint, 40);
    };
    const paint = () => {
      if (!data) return;
      ui.heat(cv, data.map(r => r.map(v => v ? v[who] : null)), v => ui.scale(v, SDU.css('--surface-2'), SDU.css('--coop')));
      const Y = (q) => 100 * (qR[0] - q) / (qR[0] - qR[1]);
      const hi = 1 / 1.6, lo = 1 - 1 / 1.6;
      let path = ''; const L = [], R = [];
      for (let k = 0; k <= 80; k++) {
        const q1 = qR[1] + k / 80 * (qR[0] - qR[1]); if (q1 >= hi || q1 <= lo) continue;
        const g = M.gameBenefit([q1, 1 - q1], 1.6); let a = null, b = null;
        for (let t = 1; t < 300; t++) { const e1 = t / 300; if (M.feasible(g, [e1, 1 - e1], 0.999999, 'wsls')) { if (a === null) a = e1; b = e1; } }
        if (a !== null) { L.push([a, Y(q1)]); R.push([b, Y(q1)]); }
      }
      const X = (e) => 100 * (e - 0.02) / 0.96;
      const pth = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(2) + ',' + p[1].toFixed(2)).join('');
      over.innerHTML = `<defs><pattern id="hatch5" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" style="stroke:var(--ink-3);stroke-width:.8"/></pattern></defs>
        <rect x="0" y="0" width="100" height="${Y(hi)}" style="fill:url(#hatch5);opacity:.6"/><rect x="0" y="${Y(lo)}" width="100" height="${100 - Y(lo)}" style="fill:url(#hatch5);opacity:.6"/>
        <text x="50" y="${Y(hi) / 2 + 2}" text-anchor="middle" style="font-size:4px;fill:var(--ink)">No dilemma</text><text x="50" y="${(Y(lo) + 100) / 2 + 2}" text-anchor="middle" style="font-size:4px;fill:var(--ink)">No dilemma</text>
        <path d="${pth(L)} ${pth(R)}" style="fill:none;stroke:var(--ink);stroke-width:.7;stroke-dasharray:2 1.5" vector-effect="non-scaling-stroke"/>`;
    };
    ui.onTheme(paint);
    compute();
  };

  /* ---------- Extended Data Fig. 6: finite-state automata ---------- */
  const FSA_EX = {
    ALLD: [{ a: 0, t: [0, 0] }],
    TFT: [{ a: 1, t: [1, 0] }, { a: 0, t: [1, 0] }],
    WSLS: [{ a: 1, t: [1, 0] }, { a: 0, t: [0, 1] }],
    TF2T: [{ a: 1, t: [1, 0] }, { a: 1, t: [2, 0] }, { a: 0, t: [2, 0] }]
  };
  // NB: in our representation t[k] = next state if the co-player played level k (0 = D, 1 = C);
  // state indices: 0-based; state 0 is initial.
  // TFT: state0 = C. If other plays D -> state1 (D), if C -> state0.
  FSA_EX.TFT = [{ a: 1, t: [1, 0] }, { a: 0, t: [1, 0] }];
  FSA_EX.WSLS = [{ a: 1, t: [1, 0] }, { a: 0, t: [0, 1] }];
  FSA_EX.TF2T = [{ a: 1, t: [1, 0] }, { a: 1, t: [2, 0] }, { a: 0, t: [2, 0] }];
  function drawFSA(A, m) {
    const k = A.length, Wd = 260, Hd = 170, R = 20;
    const pos = A.map((_, i) => k === 1 ? [130, 85] : [130 + 80 * Math.cos(Math.PI + 2 * Math.PI * i / k), 85 + 55 * Math.sin(Math.PI + 2 * Math.PI * i / k)]);
    const lv = M.levels(m);
    const lbl = (a) => m === 2 ? (a ? 'C' : 'D') : lv[a].toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    let s = `<svg class="chart" viewBox="0 0 ${Wd} ${Hd}"><defs><marker id="fah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L10,5L0,10z" style="fill:var(--ink-2)"/></marker></defs>`;
    A.forEach((st, i) => {
      const grouped = {};
      st.t.forEach((to, inp) => { (grouped[to] = grouped[to] || []).push(lbl(inp)); });
      Object.keys(grouped).forEach(to => {
        const [x1, y1] = pos[i], [x2, y2] = pos[+to]; const lab = grouped[to].join(',');
        if (+to === i) {
          s += `<path d="M${x1 - 8},${y1 - R + 2} C${x1 - 30},${y1 - 60} ${x1 + 30},${y1 - 60} ${x1 + 8},${y1 - R + 2}" style="fill:none;stroke:var(--ink-2);stroke-width:1.4" marker-end="url(#fah)"/><text x="${x1}" y="${y1 - 48}" text-anchor="middle" style="font-size:10px">${lab}</text>`;
        } else {
          const mx = (x1 + x2) / 2 + (y2 - y1) * .25, my = (y1 + y2) / 2 - (x2 - x1) * .25;
          const ang = Math.atan2(y2 - my, x2 - mx);
          s += `<path d="M${x1},${y1} Q${mx},${my} ${x2 - R * Math.cos(ang)},${y2 - R * Math.sin(ang)}" style="fill:none;stroke:var(--ink-2);stroke-width:1.4" marker-end="url(#fah)"/><text x="${mx}" y="${my}" text-anchor="middle" style="font-size:10px;font-weight:600">${lab}</text>`;
        }
      });
    });
    A.forEach((st, i) => {
      const [x, y] = pos[i];
      const coopish = lv[st.a] > 0.5, col = st.a === 0 ? 'var(--defect)' : coopish ? 'var(--coop)' : 'var(--gold)';
      s += `<circle cx="${x}" cy="${y}" r="${R}" style="fill:${col};opacity:.9;stroke:var(--ink);stroke-width:${i === 0 ? 2.5 : 1}"/><text x="${x}" y="${y + 4}" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:12px">${lbl(st.a)}</text>`;
    });
    if (k > 0) s += `<text x="${pos[0][0]}" y="${pos[0][1] + R + 13}" text-anchor="middle" style="font-size:9px;fill:var(--ink-3)">start</text>`;
    return s + '</svg>';
  }
  SDU.drawFSA = drawFSA;
  W.fsa = function (el) {
    const fr = ui.frame(el, 'Finite-state automata: strategies with longer memory', 'interactive',
      'A state shows the action it plays (C = full contribution, D = nothing; thick border = start state). Arrows are labelled with the co-player\'s action that triggers them.');
    const gal = ui.div(fr.body, 'w-row');
    Object.keys(FSA_EX).forEach(k => { const d = ui.div(gal, 'w-col'); d.style.flex = '1 1 180px'; d.innerHTML = `<b>${k === 'TF2T' ? 'Tit for two Tats (not memory-1)' : k}</b>${drawFSA(FSA_EX[k], 2)}`; });
    ui.div(fr.body, '', '<h3 style="margin:.6em 0 .2em">Mutation lab</h3><p class="small muted">Start from Tit-for-Tat and apply random mutations with the paper\'s probabilities: add a state 30%, remove a state 35%, change an action 17.5%, change an arrow 17.5%.</p>');
    const lab = ui.div(fr.body, 'w-row');
    const before = ui.div(lab, 'w-col'), after = ui.div(lab, 'w-col');
    let A = M.fsaClone(FSA_EX.TFT);
    const paint = (type) => { after.innerHTML = `<b>Current automaton (${A.length} state${A.length > 1 ? 's' : ''})</b>${type ? ` <span class="pill ok">last mutation: ${type}</span>` : ''}${drawFSA(A, 2)}`; };
    before.innerHTML = `<b>Original: Tit-for-Tat</b>${drawFSA(FSA_EX.TFT, 2)}`;
    ui.button(lab, 'Mutate', 'primary', () => { const r = M.fsaMutate(A, 2); A = r.A; paint(r.type); });
    ui.button(lab, 'Reset to TFT', 'ghost', () => { A = M.fsaClone(FSA_EX.TFT); paint(); });
    paint();
    // play two automata
    ui.div(fr.body, '', '<h3 style="margin:.8em 0 .2em">Payoff of two automata</h3><p class="small muted">Play is deterministic: after at most k₁·k₂ rounds the pair of states repeats and the play cycles forever. Payoff = average over the cycle (no discounting).</p>');
    const pc = ui.ctrls(fr.body);
    let a1 = 'WSLS', a2 = 'TFT';
    ui.select(pc, { label: 'Player 1', options: Object.keys(FSA_EX).map(k => [k, k]), value: a1, onchange: v => { a1 = v; play(); } });
    ui.select(pc, { label: 'Player 2', options: Object.keys(FSA_EX).map(k => [k, k]).concat([['MUT', 'the mutated automaton above']]), value: a2, onchange: v => { a2 = v; play(); } });
    const out = ui.div(fr.body, 'readout');
    const play = () => {
      const B = a2 === 'MUT' ? A : FSA_EX[a2];
      const r = M.fsaPayoff(FSA_EX[a1], B, M.gameProd([1.6, 1.6]), [.5, .5], 2);
      const fmtH = (h) => `${h.a[0] ? 'C' : 'D'}${h.a[1] ? 'C' : 'D'}`;
      out.innerHTML = `transient: ${r.prefix.map(fmtH).join(' ') || '—'} | cycle: <b>${r.loop.map(fmtH).join(' ')}</b> (repeats)<br>average payoffs over the cycle: P1 ${f3(r.pi[0])}, P2 ${f3(r.pi[1])} · cooperation ${f2(r.coop[0])} / ${f2(r.coop[1])}`;
    };
    play();
    // evolution
    ui.div(fr.body, '', '<h3 style="margin:.8em 0 .2em">Evolution among automata (Extended Data Fig. 6c)</h3>');
    const ec = ui.ctrls(fr.body);
    let prod = 'eq', mLev = 2, steps = 20000;
    ui.seg(ec, [['eq', 'r₁ = r₂ = 1.6'], ['uneq', 'r₁ = 1.9, r₂ = 1.3']], prod, v => { prod = v; });
    ui.select(ec, { label: 'Contribution levels', options: [['2', 'x ∈ {0,1}'], ['3', 'x ∈ {0,½,1}'], ['4', 'x ∈ {0,⅓,⅔,1}']], value: '2', onchange: v => { mLev = +v; } });
    ui.slider(ec, { label: 'Steps per point', min: 5000, max: 200000, step: 5000, value: steps, dec: 0, oninput: v => { steps = v; } });
    const eb = ui.button(fr.body, 'Run over e₁ = 0, 0.1, …, 1', 'gold', () => run());
    const prog = ui.div(fr.body, 'progress-line', '<span></span>');
    const chart = ui.div(fr.body);
    const res = {}; let job = null;
    const run = () => {
      if (job) job.cancel();
      const key = prod + mLev; res[key] = [];
      const r = prod === 'eq' ? [1.6, 1.6] : [1.9, 1.3];
      job = ui.chunked(11, (k) => {
        M.seed(99 + k);
        const e1 = k / 10; const sim = M.FSAEvolution({ game: M.gameProd(r), e: [e1, 1 - e1], m: mLev, s: 1000 });
        sim.step(steps); res[key].push([e1, (sim.avCoop[0] + sim.avCoop[1]) / 2]); draw();
      }, p => { prog.firstChild.style.width = (p * 100) + '%'; }, () => { job = null; });
    };
    const cols = { 2: 'var(--gold)', 3: 'var(--coop)', 4: 'var(--p1)' };
    const draw = () => {
      const series = Object.keys(res).map(k => ({ pts: res[k], color: cols[k.slice(-1)], dash: k.startsWith('eq') ? 'none' : '5 3', dots: true, width: 2, label: `${k.startsWith('eq') ? 'equal' : 'unequal'} r, ${k.slice(-1)} levels` }));
      const mc = M.maxCoop2(M.gameProd([1.9, 1.3]));
      ui.lineChart(chart, { w: 640, h: 250, xlim: [0, 1], ylim: [0, 1], xticks: [0, .25, .5, .75, 1], xlabel: 'player 1\'s share of endowment', ylabel: 'total contributions', series, vlines: [{ x: .5, color: 'var(--ink-3)', dash: '2 4' }, { x: mc.e1, color: 'var(--defect)', label: 'e* for r = (1.9, 1.3)' }] });
    };
    SDU.onCleanup(() => job && job.cancel());
  };
})();
