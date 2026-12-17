/* primers.js — widgets for the background chapters */
(function () {
  'use strict';
  const SDU = window.SDU, ui = SDU.ui, M = window.SDUModel, W = SDU.widgets;
  const f2 = (v) => ui.fmt(v, 2), f3 = (v) => ui.fmt(v, 3);

  /* ---------- 1. one-shot public goods game ---------- */
  W.pggOneShot = function (el, o) {
    const fr = ui.frame(el, 'One-shot public goods game', 'interactive',
      'Equal endowments of 1 token each. Each contributed token is multiplied by r and the pot is split equally among all n players.');
    const c = ui.ctrls(fr.body);
    let n = o.n || 4, r = o.r || 1.6;
    const xs = [1, 1, 0.5, 0];
    const box = ui.div(fr.body, 'w-row');
    const left = ui.div(box, 'w-col'), right = ui.div(box, 'w-col');
    const xCtrls = ui.div(left, 'ctrls');
    const chart = ui.div(right), read = ui.div(fr.body, 'readout');
    let xsl = [];
    const build = () => {
      xCtrls.innerHTML = ''; xsl = [];
      for (let i = 0; i < n; i++) {
        if (xs[i] === undefined) xs[i] = 1;
        xsl.push(ui.slider(xCtrls, { label: `Player ${i + 1} contributes x<sub>${i + 1}</sub>`, min: 0, max: 1, step: .05, value: xs[i], oninput: v => { xs[i] = v; draw(); } }));
      }
    };
    ui.slider(c, { label: 'Group size n', min: 2, max: 6, step: 1, value: n, dec: 0, oninput: v => { n = v; build(); draw(); } });
    ui.slider(c, { label: 'Multiplication factor r', min: 0.5, max: 7, step: .05, value: r, oninput: v => { r = v; draw(); } });
    const draw = () => {
      const e = Array(n).fill(1);
      const x = xs.slice(0, n);
      const pool = x.reduce((s, v) => s + v, 0) * r;
      const pay = x.map(xi => pool / n + (1 - xi));
      const cols = ['var(--p1)', 'var(--p2)', 'var(--p3)', 'var(--coop)', 'var(--gold)', 'var(--defect)'];
      ui.barChart(chart, { w: 360, h: 220, ylim: [0, Math.max(2, Math.ceil(Math.max(...pay)))], ylabel: 'payoff this round', groups: pay.map((p, i) => ({ label: 'P' + (i + 1), bars: [{ v: p, color: cols[i], txt: p.toFixed(2) }] })) });
      const mpcr = r / n;
      let regime;
      if (r <= 1) regime = '<span class="no">r ≤ 1:</span> contributing destroys value; nobody should contribute — not a dilemma.';
      else if (r < n) regime = '<span class="ok">1 &lt; r &lt; n:</span> a <b>social dilemma</b>. The group gains from each token (r &gt; 1) but the contributor only gets back r/n &lt; 1 of it.';
      else regime = '<span class="no">r ≥ n:</span> contributing pays even privately (r/n ≥ 1) — no dilemma.';
      const allC = r, allD = 1;
      read.innerHTML = `Marginal per-capita return r/n = ${f3(mpcr)} → each token I give changes <b>my</b> payoff by r/n − 1 = <b>${f3(mpcr - 1)}</b>, and the <b>group's</b> payoff by r − 1 = <b>${f3(r - 1)}</b>.<br>
        ${regime}<br>Everyone contributes: payoff ${f2(allC)} each · nobody contributes: ${f2(allD)} each · group total now: ${f2(pay.reduce((a, b) => a + b, 0))}`;
    };
    build(); draw();
  };

  /* ---------- 2. continuation probability & number of rounds ---------- */
  W.deltaRounds = function (el, o) {
    const fr = ui.frame(el, 'How many rounds does a game last?', 'simulation',
      'After every round a biased coin decides: another round with probability δ. The number of rounds is geometric with mean 1/(1−δ).');
    const c = ui.ctrls(fr.body);
    let d = o.delta || 0.8, mode = 'pure';
    const seg = ui.seg(c, [['pure', 'Theory: δ every round'], ['exp', 'Experiment: ≥20 rounds, then 50%']], mode, v => { mode = v; run(); });
    const sl = ui.slider(c, { label: 'Continuation probability δ', min: 0, max: 0.98, step: .01, value: d, oninput: v => { d = v; run(); } });
    const chart = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    const strip = ui.div(fr.body); strip.style.marginTop = '10px';
    const bt = ui.button(fr.tools, '▶ Play one game', 'primary', () => playOne());
    const run = () => {
      sl.el.style.display = mode === 'pure' ? '' : 'none';
      const N = 4000, counts = {}; let sum = 0, mx = 0;
      for (let k = 0; k < N; k++) {
        let t = mode === 'pure' ? 1 : 20;
        const q = mode === 'pure' ? d : 0.5;
        while (Math.random() < q && t < 400) t++;
        counts[t] = (counts[t] || 0) + 1; sum += t; mx = Math.max(mx, t);
      }
      const lo = mode === 'pure' ? 1 : 20, hi = Math.min(mx, lo + 60);
      const pts = []; for (let t = lo; t <= hi; t++) pts.push([t, (counts[t] || 0) / N]);
      const mean = mode === 'pure' ? 1 / (1 - d) : 21;
      ui.lineChart(chart, { w: 600, h: 220, xlim: [lo - 0.5, hi + 0.5], ylim: [0, Math.max(...pts.map(p => p[1])) * 1.1 || 1], xlabel: 'number of rounds played', ylabel: 'share of games', yfmt: v => (v * 100).toFixed(0) + '%', series: [{ pts, color: 'var(--coop)', dots: true, step: false, only: false }], vlines: [{ x: Math.min(hi, mean), color: 'var(--gold)', label: 'theoretical mean ' + mean.toFixed(1) }] });
      read.innerHTML = mode === 'pure'
        ? `δ = ${f2(d)} → expected number of rounds 1/(1−δ) = <b>${(1 / (1 - d)).toFixed(2)}</b> · simulated mean over ${N} games: <b>${(sum / N).toFixed(2)}</b>. P(at least one more round after any given round) is always δ — the game has no foreseeable last round.`
        : `Experiment (SI p.27): 20 rounds for sure, then another round with probability ½ after each round. Expected length 20 + 1 = <b>21</b> (simulated ${(sum / N).toFixed(2)}). In the actual sessions the average was 21.0 rounds (range 20–29); because of dropouts the average actually played was 20.3. Only the first 20 rounds are analysed.`;
    };
    const playOne = () => {
      strip.innerHTML = ''; let t = 0; const q = mode === 'pure' ? d : 0.5;
      const step = () => {
        t++;
        const sq = document.createElement('span');
        sq.className = 'pop';
        sq.style.cssText = 'display:inline-block;width:18px;height:18px;margin:2px;border-radius:4px;background:var(--coop);font-size:10px;color:#fff;text-align:center;line-height:18px';
        sq.textContent = t; strip.appendChild(sq);
        const cont = mode === 'exp' && t < 20 ? true : Math.random() < q;
        if (cont && t < 300) setTimeout(step, mode === 'exp' && t < 20 ? 40 : 160);
        else { const end = document.createElement('span'); end.className = 'small muted'; end.textContent = `  game over after ${t} rounds`; strip.appendChild(end); }
      };
      step();
    };
    run();
  };

  /* ---------- 3. discounted payoffs: cooperate vs deviate against Grim ---------- */
  W.discountStream = function (el, o) {
    const fr = ui.frame(el, 'Present gains vs future losses', 'interactive',
      'Two players, equal endowments ½, r = 1.6 (the "full equality" game). Grim cooperates until someone defects, then defects forever.');
    const c = ui.ctrls(fr.body);
    let d = o.delta || 0.5;
    ui.slider(c, { label: 'Continuation probability δ', min: 0, max: 0.95, step: .01, value: d, oninput: v => { d = v; draw(); } });
    const chart = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    const draw = () => {
      const g = M.gameProd([1.6, 1.6]), e = [.5, .5];
      const uCC = g.u(e, [1, 1])[0], uDC = g.u(e, [0, 1])[0], uDD = g.u(e, [0, 0])[0];
      const T = 12, coop = [], dev = [];
      for (let t = 0; t < T; t++) { const w = (1 - d) * Math.pow(d, t); coop.push([t, w * uCC]); dev.push([t, w * (t === 0 ? uDC : uDD)]); }
      const ymax = Math.max(uDC * (1 - d), 0.1) * 1.15;
      ui.barChart(chart, {
        w: 620, h: 230, ylim: [0, ymax], ylabel: 'weighted payoff (1−δ)δᵗu', yfmt: v => v.toFixed(2),
        groups: coop.map((p, t) => ({ label: 't=' + t, bars: [{ v: p[1], color: 'var(--coop)', label: 'stay cooperative' }, { v: dev[t][1], color: 'var(--defect)', label: 'defect once (then punished)' }] })),
        legendHtml: '<div class="legend"><span><i style="background:var(--coop)"></i>keep cooperating with Grim</span><span><i style="background:var(--defect)"></i>defect in round 0 (Grim then defects forever)</span></div>'
      });
      const piR = uCC, piM = (1 - d) * uDC + d * uDD;
      const dcrit = (uDC - uCC) / (uDC - uDD);
      read.innerHTML = `One-round payoffs (player 1): mutual cooperation u(1) = ${f2(uCC)}, defecting on a cooperator u(1<sub>−1</sub>) = ${f2(uDC)}, mutual defection u(0) = ${f2(uDD)}.<br>
        π<sub>R</sub> = ${f3(piR)} &nbsp; vs &nbsp; π<sub>M</sub> = (1−δ)·${f2(uDC)} + δ·${f2(uDD)} = ${f3(piM)} → ${piR >= piM - 1e-12 ? '<span class="ok">deviation does not pay</span>' : '<span class="no">deviation pays</span>'}.<br>
        Threshold: δ ≥ (u(1<sub>−1</sub>) − u(1)) / (u(1<sub>−1</sub>) − u(0)) = ${f2(uDC - uCC)}/${f2(uDC - uDD)} = <b>${f3(dcrit)}</b>.`;
    };
    draw();
  };

  /* ---------- 4. strategy duel with errors (Grim vs WSLS etc.) ---------- */
  const NAMED = {
    ALLC: [1, 1, 1, 1, 1], ALLD: [0, 0, 0, 0, 0], Grim: [1, 1, 0, 0, 0], TFT: [1, 1, 0, 1, 0], WSLS: [1, 1, 0, 0, 1], Random: [.5, .5, .5, .5, .5],
    'Generous TFT': [1, 1, 1 / 3, 1, 1 / 3]
  };
  W.strategyDuel = function (el, o) {
    const fr = ui.frame(el, 'Repeated game between two strategies', 'animation',
      'Memory-1 strategies p = (p₀; p<sub>CC</sub>, p<sub>CD</sub>, p<sub>DC</sub>, p<sub>DD</sub>), each from the player\'s own perspective. "Grim" here is the memory-1 approximation (1;1,0,0,0): without errors it is identical to Grim, but a lucky double error that produces CC would restart cooperation, which true Grim never does.');
    const c = ui.ctrls(fr.body);
    let s1 = o.s1 || 'WSLS', s2 = o.s2 || 'WSLS', eps = o.eps !== undefined ? o.eps : 0.05, rounds = 40;
    const names = Object.keys(NAMED).map(k => [k, k]);
    ui.select(c, { label: 'Player 1 strategy', options: names, value: s1, onchange: v => { s1 = v; reset(); } });
    ui.select(c, { label: 'Player 2 strategy', options: names, value: s2, onchange: v => { s2 = v; reset(); } });
    ui.slider(c, { label: 'Error rate ε', min: 0, max: 0.2, step: .01, value: eps, oninput: v => { eps = v; } });
    const tl = ui.div(fr.body); tl.style.cssText = 'display:grid;grid-template-columns:70px 1fr;gap:4px 8px;align-items:center;font-size:.8rem';
    const read = ui.div(fr.body, 'readout'); read.style.marginTop = '10px';
    let hist = [], timer = null, forceErr = false;
    const tools = fr.tools;
    const bPlay = ui.button(tools, '▶ Play', 'primary', () => { if (timer) stop(); else start(); });
    ui.button(tools, '⚡ Force an error next round', '', () => { forceErr = true; });
    ui.button(tools, '↺ Reset', 'ghost', () => reset());
    const act = (p, prevOwn, prevOther, t) => {
      let q;
      if (t === 0) q = p[0];
      else q = prevOwn ? (prevOther ? p[1] : p[2]) : (prevOther ? p[3] : p[4]);
      return Math.random() < q;
    };
    const g = M.gameProd([1.6, 1.6]), e = [.5, .5];
    const step = () => {
      const t = hist.length;
      const p1 = NAMED[s1], p2 = NAMED[s2];
      const prev = hist[t - 1];
      let a1 = act(p1, prev && prev.a1, prev && prev.a2, t), a2 = act(p2, prev && prev.a2, prev && prev.a1, t);
      let err1 = Math.random() < eps, err2 = Math.random() < eps;
      if (forceErr) { err1 = true; forceErr = false; }
      if (err1) a1 = !a1; if (err2) a2 = !a2;
      const u = g.u(e, [+a1, +a2]);
      hist.push({ a1, a2, err1, err2, u });
      paint();
      if (hist.length >= rounds) stop();
    };
    const sq = (a, err) => `<span title="${a ? 'C' : 'D'}${err ? ' (error)' : ''}" style="display:inline-block;width:13px;height:13px;margin:1px;border-radius:3px;background:${a ? 'var(--coop)' : 'var(--defect)'};${err ? 'outline:2px solid var(--gold);outline-offset:-1px' : ''}"></span>`;
    const paint = () => {
      tl.innerHTML = `<span class="c-p1">P1 · ${s1}</span><div>${hist.map(h => sq(h.a1, h.err1)).join('')}</div><span class="c-p2">P2 · ${s2}</span><div>${hist.map(h => sq(h.a2, h.err2)).join('')}</div>`;
      if (!hist.length) { read.innerHTML = 'Press play. Green = contribute (C), red = withhold (D), gold outline = implementation error.'; return; }
      const cc = hist.filter(h => h.a1 && h.a2).length / hist.length;
      const p1 = hist.reduce((s, h) => s + h.u[0], 0) / hist.length, p2 = hist.reduce((s, h) => s + h.u[1], 0) / hist.length;
      read.innerHTML = `Round ${hist.length}: mutual cooperation in ${(cc * 100).toFixed(0)}% of rounds · average payoffs P1 ${f3(p1)}, P2 ${f3(p2)} (max possible 0.8 each).`;
    };
    const start = () => { if (hist.length >= rounds) hist = []; bPlay.innerHTML = '❚❚ Pause'; timer = setInterval(step, 140); };
    const stop = () => { clearInterval(timer); timer = null; bPlay.innerHTML = '▶ Play'; };
    const reset = () => { stop(); hist = []; paint(); };
    SDU.onCleanup(stop);
    paint();
  };

  /* ---------- 5. memory-1 Markov chain explorer ---------- */
  W.markovChain = function (el, o) {
    const fr = ui.frame(el, 'Memory-1 strategies → a Markov chain over outcomes', 'interactive',
      'States are last round\'s outcome from player 1\'s view: CC, CD (P1 cooperated, P2 defected), DC, DD. Player 2 sees CD as DC, so q<sub>CD</sub> is used in state DC.');
    const presets = { WSLS: [1, 0, 0, 1], TFT: [1, 0, 1, 0], Grim: [1, 0, 0, 0], ALLD: [0, 0, 0, 0], ALLC: [1, 1, 1, 1], GTFT: [1, 1 / 3, 1, 1 / 3] };
    let p = (o.p || presets.WSLS).slice(), q = (o.q || presets.TFT).slice(), eps = o.eps !== undefined ? o.eps : 0.02;
    const top = ui.div(fr.body, 'w-row');
    const cp = ui.div(top, 'w-col'), cq = ui.div(top, 'w-col');
    cp.innerHTML = '<b class="c-p1">Player 1: p</b>'; cq.innerHTML = '<b class="c-p2">Player 2: q</b>';
    const mk = (col, arr, lab) => {
      const pr = ui.div(col, ''); pr.style.margin = '4px 0';
      const sels = [];
      Object.keys(presets).forEach(k => ui.button(pr, k, 'ghost', () => { presets[k].forEach((v, i) => { arr[i] = v; sels[i].set(v); }); draw(); }));
      const cc = ui.ctrls(col);
      ['CC', 'CD', 'DC', 'DD'].forEach((s, i) => sels.push(ui.slider(cc, { label: `${lab}<sub>${s}</sub>`, min: 0, max: 1, step: .01, value: arr[i], oninput: v => { arr[i] = v; draw(); } })));
      return sels;
    };
    mk(cp, p, 'p'); mk(cq, q, 'q');
    const c2 = ui.ctrls(fr.body);
    ui.slider(c2, { label: 'Error rate ε', min: 0, max: 0.2, step: .005, value: eps, dec: 3, oninput: v => { eps = v; draw(); } });
    const row = ui.div(fr.body, 'w-row');
    const diag = ui.div(row, 'w-col'), mat = ui.div(row, 'w-col');
    const read = ui.div(fr.body, 'readout');
    const walk = ui.div(fr.body); walk.style.marginTop = '8px';
    const bt = ui.button(fr.tools, '▶ Walk the chain', 'primary', () => toggleWalk());
    let timer = null, cur = 0, visits = [0, 0, 0, 0], steps = 0;
    const toggleWalk = () => {
      if (timer) { clearInterval(timer); timer = null; bt.innerHTML = '▶ Walk the chain'; return; }
      bt.innerHTML = '❚❚ Pause';
      timer = setInterval(() => {
        const P = lastP; let u = Math.random(), nx = 3;
        for (let k = 0; k < 4; k++) { if (u < P[cur][k]) { nx = k; break; } u -= P[cur][k]; }
        cur = nx; visits[cur]++; steps++; draw(true);
      }, 120);
    };
    SDU.onCleanup(() => clearInterval(timer));
    let lastP;
    const draw = (fromWalk) => {
      const g = M.gameProd([1.6, 1.6]), e = [.5, .5];
      const { POS1, POS2 } = M.pos2(g, e);
      const r = M.calcPay2(p, q, POS1, POS2, eps);
      lastP = r.P;
      if (!fromWalk) { visits = [0, 0, 0, 0]; steps = 0; }
      // diagram
      const pos = [[70, 60], [250, 60], [70, 200], [250, 200]], lab = ['CC', 'CD', 'DC', 'DD'];
      const col = ['var(--coop)', 'var(--p1)', 'var(--p2)', 'var(--defect)'];
      let s = `<svg class="chart" viewBox="0 0 320 260"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" style="fill:var(--ink-3)"/></marker></defs>`;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const w = r.P[i][j]; if (w < 0.01) continue;
        const [x1, y1] = pos[i], [x2, y2] = pos[j];
        if (i === j) {
          const dx = x1 < 160 ? -1 : 1, dy = y1 < 130 ? -1 : 1;
          s += `<path d="M${x1 + dx * 22},${y1} C${x1 + dx * 70},${y1 + dy * 10} ${x1 + dx * 30},${y1 + dy * 60} ${x1},${y1 + dy * 26}" style="fill:none;stroke:var(--ink-3);stroke-width:${0.6 + 5 * w};opacity:${0.25 + 0.75 * w}" marker-end="url(#ah)"/>`;
        } else {
          const mx = (x1 + x2) / 2 + (y2 - y1) * 0.15, my = (y1 + y2) / 2 - (x2 - x1) * 0.15;
          const ang = Math.atan2(y2 - my, x2 - mx);
          const ex = x2 - 28 * Math.cos(ang), ey = y2 - 28 * Math.sin(ang);
          s += `<path d="M${x1},${y1} Q${mx},${my} ${ex},${ey}" style="fill:none;stroke:var(--ink-3);stroke-width:${0.6 + 5 * w};opacity:${0.25 + 0.75 * w}" marker-end="url(#ah)"/>`;
        }
      }
      for (let i = 0; i < 4; i++) {
        const [x, y] = pos[i]; const rr = 18 + 22 * Math.sqrt(r.v[i]);
        s += `<circle cx="${x}" cy="${y}" r="${rr}" style="fill:${col[i]};opacity:.18"/><circle cx="${x}" cy="${y}" r="22" style="fill:var(--surface);stroke:${col[i]};stroke-width:${cur === i && timer ? 4 : 2}"/><text x="${x}" y="${y + 4}" text-anchor="middle" style="font-weight:700;font-size:13px;fill:var(--ink)">${lab[i]}</text>`;
      }
      s += '</svg>';
      diag.innerHTML = s;
      const M4 = r.P.map(row => row.map(v => v.toFixed(2)).join(' & ')).join(' \\\\ ');
      mat.innerHTML = `<div class="small muted">Transition matrix M (rows = today, columns = tomorrow; with errors)</div>` + SDU.tex(`M=\\begin{pmatrix}${M4}\\end{pmatrix}`, true) +
        `<div class="small muted">Stationary distribution v (solves v M = v)</div>` + SDU.tex(`v = (${Array.from(r.v).map(x => x.toFixed(3)).join(',\\;')})`, true);
      read.innerHTML = `Player 1 cooperates ${(r.coop1 * 100).toFixed(1)}% · player 2 cooperates ${(r.coop2 * 100).toFixed(1)}% · long-run payoffs π₁ = ${f3(r.pi1)}, π₂ = ${f3(r.pi2)} (game: r = 1.6, e = ½, ½).` +
        (steps ? `<br>Random walk: ${steps} rounds, empirical frequencies (${visits.map(v => (v / steps).toFixed(2)).join(', ')}) → approach v.` : '');
    };
    draw();
  };

  /* ---------- 6. Fermi / pairwise comparison function ---------- */
  W.fermi = function (el, o) {
    const fr = ui.frame(el, 'Switching probability ρ = 1 / (1 + e^{−s(π̃ − π)})', 'interactive');
    const c = ui.ctrls(fr.body);
    let s = o.s || 10;
    ui.slider(c, { label: 'Selection strength s', min: 0, max: 3, step: .01, value: Math.log10(s + 1), fmt: v => (Math.pow(10, v) - 1).toFixed(1), oninput: v => { s = Math.pow(10, v) - 1; draw(); } });
    const chart = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    const draw = () => {
      const pts = []; for (let k = -100; k <= 100; k++) { const d = k / 200; pts.push([d, M.fermi(s, d)]); }
      const ref = []; for (let k = -100; k <= 100; k++) { const d = k / 200; ref.push([d, M.fermi(1000, d)]); }
      ui.lineChart(chart, { w: 600, h: 240, xlim: [-.5, .5], ylim: [0, 1], xlabel: 'payoff advantage of the alternative, π̃ − π', ylabel: 'prob. of switching', series: [{ pts: ref, color: 'var(--ink-3)', dash: '4 4', width: 1.5, label: 's = 1000 (paper)' }, { pts, color: 'var(--coop)', width: 3, label: 's = ' + s.toFixed(1) }], hlines: [{ y: .5, color: 'var(--gold)' }] });
      read.innerHTML = `s = ${s.toFixed(1)}: an alternative that is better by 0.01 is adopted with prob. ${f3(M.fermi(s, .01))}; worse by 0.01: ${f3(M.fermi(s, -.01))}; equal payoff: always 0.5 (neutral drift).<br>
        s → 0: random switching (ρ = ½). s → ∞: switch only if π̃ ≥ π. The paper uses s = 1000 (strong selection).`;
    };
    draw();
  };

  /* ---------- 7. single run of introspection dynamics (16 pure memory-1 strategies) ---------- */
  const TREAT = [
    { id: 1, name: 'Full equality', e1: .5, r1: 1.6, r2: 1.6, col: 'var(--t1)' },
    { id: 2, name: 'Endowment inequality', e1: .75, r1: 1.6, r2: 1.6, col: 'var(--t2)' },
    { id: 3, name: 'Productivity inequality', e1: .5, r1: 1.9, r2: 1.3, col: 'var(--t3)' },
    { id: 4, name: 'Aligned inequality', e1: .75, r1: 1.9, r2: 1.3, col: 'var(--t4)' },
    { id: 5, name: 'Misaligned inequality', e1: .25, r1: 1.9, r2: 1.3, col: 'var(--t5)' }
  ];
  SDU.TREAT = TREAT;
  W.introRun = function (el, o) {
    const fr = ui.frame(el, 'Introspection dynamics, live', 'simulation',
      'Each step: a random player tries a random alternative among the 16 pure memory-1 strategies and switches with probability ρ (Fermi rule). Error rate ε, selection s, δ → 1.');
    const c = ui.ctrls(fr.body);
    let ti = (o.t || 1) - 1, s = 1000, eps = 0.05, speed = 20;
    ui.select(c, { label: 'Treatment', options: TREAT.map((t, i) => [i, `(${t.id}) ${t.name}`]), value: ti, onchange: v => { ti = +v; reset(); } });
    ui.slider(c, { label: 'Selection strength s', min: 0, max: 4, step: .1, value: 3, fmt: v => Math.round(Math.pow(10, v)), oninput: v => { s = Math.pow(10, v); reset(); } });
    ui.slider(c, { label: 'Error rate ε', min: .005, max: .2, step: .005, value: eps, dec: 3, oninput: v => { eps = v; reset(); } });
    ui.slider(c, { label: 'Speed (steps per frame)', min: 1, max: 100, step: 1, value: speed, dec: 0, oninput: v => { speed = v; } });
    const now = ui.div(fr.body, 'readout'), chart = ui.div(fr.body);
    let ex, a = 0, b = 0, t = 0, traj = [], timer = null;
    const bPlay = ui.button(fr.tools, '▶ Run', 'primary', () => { if (timer) stop(); else start(); });
    const reset = () => {
      stop(); const T = TREAT[ti];
      ex = M.exact2({ game: M.gameProd([T.r1, T.r2]), e: [T.e1, 1 - T.e1], eps, s });
      a = 0; b = 0; t = 0; traj = [[0, ex.C1[0][0], ex.C2[0][0]]]; paint();
    };
    const step = () => {
      for (let k = 0; k < speed; k++) {
        t++;
        if (M.rand() < .5) { let a2 = M.randi(15); if (a2 >= a) a2++; if (M.rand() < M.fermi(s, ex.Pay1[a2][b] - ex.Pay1[a][b])) a = a2; }
        else { let b2 = M.randi(15); if (b2 >= b) b2++; if (M.rand() < M.fermi(s, ex.Pay2[a][b2] - ex.Pay2[a][b])) b = b2; }
        traj.push([t, ex.C1[a][b], ex.C2[a][b]]);
      }
      if (traj.length > 3000) traj = traj.filter((_, i) => i % 2 === 0);
      paint();
    };
    const paint = () => {
      const sa = M.STR16[a], sb = M.STR16[b];
      now.innerHTML = `t = ${t} · <span class="c-p1">P1 uses ${sa.join('')} (${M.strName(sa)})</span> · <span class="c-p2">P2 uses ${sb.join('')} (${M.strName(sb)})</span> · cooperation ${f2(ex.C1[a][b])} / ${f2(ex.C2[a][b])}`;
      const T0 = Math.max(10, t);
      ui.lineChart(chart, { w: 640, h: 220, xlim: [0, T0], ylim: [0, 1], xlabel: 'evolutionary time (updating events)', ylabel: 'cooperation rate', xfmt: v => Math.round(v), series: [{ pts: traj.map(p => [p[0], p[1]]), color: 'var(--p1)', width: 1.5, label: 'player 1' }, { pts: traj.map(p => [p[0], p[2]]), color: 'var(--p2)', width: 1.5, dash: '5 3', label: 'player 2' }] });
    };
    const start = () => { bPlay.innerHTML = '❚❚ Pause'; timer = setInterval(step, 60); };
    const stop = () => { clearInterval(timer); timer = null; bPlay.innerHTML = '▶ Run'; };
    SDU.onCleanup(stop);
    reset();
  };

  /* ---------- 8. Mann–Whitney U calculator ---------- */
  const parseNums = (s) => s.split(/[\s,;]+/).map(Number).filter(v => !isNaN(v) && v !== '');
  W.mannWhitney = function (el, o) {
    const fr = ui.frame(el, 'Mann–Whitney U test (rank-sum), step by step', 'calculator',
      'Normal approximation with tie correction (as used by Stata\'s ranksum, which reports z). Two-tailed p-value.');
    const c = ui.div(fr.body, 'w-row');
    const ca = ui.div(c, 'w-col'), cb = ui.div(c, 'w-col');
    ca.innerHTML = `<div class="ctrl"><label>Sample A (e.g. group averages, treatment 1)</label><input type="text" value="${o.a || '0.9, 0.85, 1, 0.7, 0.95, 0.6, 1, 0.8'}"></div>`;
    cb.innerHTML = `<div class="ctrl"><label>Sample B (treatment 2)</label><input type="text" value="${o.b || '0.4, 0.55, 0.3, 0.8, 0.5, 0.2, 0.65'}"></div>`;
    const out = ui.div(fr.body);
    const run = () => {
      const a = parseNums(ca.querySelector('input').value), b = parseNums(cb.querySelector('input').value);
      if (a.length < 2 || b.length < 2) { out.innerHTML = '<p class="muted">Enter at least two numbers in each sample.</p>'; return; }
      const r = M.mannWhitney(a, b);
      const rowsA = a.map((v, i) => [`A`, v, r.ranks[i]]), rowsB = b.map((v, i) => [`B`, v, r.ranks[a.length + i]]);
      const all = rowsA.concat(rowsB).sort((x, y) => x[1] - y[1]);
      out.innerHTML = `<div class="w-row"><div class="w-col">${ui.table(['sample', 'value', 'rank'], all.map(([s, v, rk]) => [`<span class="${s === 'A' ? 'c-p1' : 'c-p2'}">${s}</span>`, v, rk]))}</div>
        <div class="w-col"><div class="readout">
        1. Pool both samples and rank them (ties get the average rank).<br>
        2. Rank sum of A: R<sub>A</sub> = ${r.R1.toFixed(1)}<br>
        3. U<sub>A</sub> = R<sub>A</sub> − n<sub>A</sub>(n<sub>A</sub>+1)/2 = ${r.U1.toFixed(1)} (U<sub>B</sub> = ${r.U2.toFixed(1)}; U<sub>A</sub>+U<sub>B</sub> = n<sub>A</sub>n<sub>B</sub>)<br>
        4. Under H₀ (same distribution): E[R<sub>A</sub>] = n<sub>A</sub>(N+1)/2 = ${r.mu.toFixed(1)}, Var = ${r.varR.toFixed(2)}<br>
        5. z = (R<sub>A</sub> − E) / √Var = <b>${r.z.toFixed(3)}</b><br>
        6. two-tailed p = 2(1 − Φ(|z|)) = <b>${r.p.toFixed(4)}</b> ${r.p < 0.05 ? '<span class="ok">significant at 5%</span>' : '<span class="no">not significant at 5%</span>'}
        </div></div></div>`;
    };
    fr.body.addEventListener('input', run);
    run();
  };

  /* ---------- 9. Wilcoxon signed-rank calculator ---------- */
  W.wilcoxon = function (el, o) {
    const fr = ui.frame(el, 'Wilcoxon signed-rank test (paired), step by step', 'calculator',
      'Used in the paper for within-treatment comparisons (player 1 vs player 2 of the same group; first vs last five rounds). Normal approximation, two-tailed.');
    const c = ui.div(fr.body, 'w-row');
    const ca = ui.div(c, 'w-col'), cb = ui.div(c, 'w-col');
    ca.innerHTML = `<div class="ctrl"><label>Player 1 (one value per group)</label><input type="text" value="${o.a || '0.6, 0.7, 0.4, 0.9, 0.3, 0.5, 0.8, 0.55'}"></div>`;
    cb.innerHTML = `<div class="ctrl"><label>Player 2 (same groups, same order)</label><input type="text" value="${o.b || '0.8, 0.75, 0.6, 0.9, 0.6, 0.7, 0.85, 0.5'}"></div>`;
    const out = ui.div(fr.body);
    const run = () => {
      const a = parseNums(ca.querySelector('input').value), b = parseNums(cb.querySelector('input').value);
      if (a.length !== b.length || a.length < 3) { out.innerHTML = '<p class="muted">Both lists need the same length (≥ 3).</p>'; return; }
      const r = M.wilcoxon(a, b);
      out.innerHTML = `<div class="w-row"><div class="w-col">${ui.table(['pair', 'P1', 'P2', 'd = P1 − P2', 'rank of |d|', 'signed'], a.map((v, i) => [i + 1, v, b[i], +r.d[i].toFixed(4), r.ranks[i], r.d[i] > 0 ? '+' + r.ranks[i] : r.d[i] < 0 ? '−' + r.ranks[i] : '0']))}</div>
      <div class="w-col"><div class="readout">
        1. Differences d<sub>k</sub> within each pair.<br>
        2. Rank |d<sub>k</sub>| (average ranks for ties).<br>
        3. T⁺ = sum of ranks with d &gt; 0 = <b>${r.Tplus.toFixed(1)}</b><br>
        4. Under H₀ (symmetric around 0): E[T⁺] = ${r.mu.toFixed(2)}, Var = ${r.varT.toFixed(2)}<br>
        5. z = <b>${r.z.toFixed(3)}</b>, two-tailed p = <b>${r.p.toFixed(4)}</b></div>
        <p class="small muted">Pairs matter: each group contributes one difference, so the test uses the dependence between the two players of a group.</p></div></div>`;
    };
    fr.body.addEventListener('input', run);
    run();
  };

  /* ---------- 10. Bonferroni ---------- */
  W.bonferroni = function (el) {
    const fr = ui.frame(el, 'Bonferroni correction on the paper\'s eight between-treatment tests', 'interactive',
      'Z values from Supplementary Tables 1–2 (main sample). p computed from z (two-tailed, normal).');
    const c = ui.ctrls(fr.body);
    let h = 8, on = true;
    ui.slider(c, { label: 'Number of tests h', min: 1, max: 20, step: 1, value: h, dec: 0, oninput: v => { h = v; draw(); } });
    ui.seg(c, [['1', 'Bonferroni on'], ['0', 'off']], '1', v => { on = v === '1'; draw(); });
    const out = ui.div(fr.body);
    const tests = [['Contributions (1) vs (2)', 2.813], ['Surplus (1) vs (2)', 2.813], ['Contributions (3) vs (4)', 0.844], ['Contributions (3) vs (5)', 3.818], ['Contributions (4) vs (5)', 3.825], ['Surplus (3) vs (4)', 3.357], ['Surplus (3) vs (5)', 4.592], ['Surplus (4) vs (5)', 4.802]];
    const draw = () => {
      const k = on ? h : 1;
      const stars = (p) => p < .001 / k ? '***' : p < .01 / k ? '**' : p < .05 / k ? '*' : 'n.s.';
      out.innerHTML = `<p class="small">Thresholds: * p &lt; ${(0.05 / k).toPrecision(3)}, ** p &lt; ${(0.01 / k).toPrecision(3)}, *** p &lt; ${(0.001 / k).toPrecision(3)}</p>` +
        ui.table(['test', 'z', 'p (two-tailed)', 'stars (uncorrected)', on ? `stars (α/${h})` : 'stars'], tests.map(([n, z]) => {
          const p = M.pTwo(z);
          const raw = p < .001 ? '***' : p < .01 ? '**' : p < .05 ? '*' : 'n.s.';
          return [n, z, p < 1e-4 ? p.toExponential(2) : p.toFixed(4), raw, stars(p)];
        }));
    };
    draw();
  };
})();
