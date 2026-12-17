/* experiment.js — widgets for the behavioural experiment */
(function () {
  'use strict';
  const SDU = window.SDU, ui = SDU.ui, M = window.SDUModel, W = SDU.widgets;
  const f1 = (v) => ui.fmt(v, 1), f2 = (v) => ui.fmt(v, 2), f3 = (v) => ui.fmt(v, 3);
  const T = () => SDU.TREAT;

  /* Reported experimental results (SI §5.2 and Supplementary Tables 1–2, main sample). */
  const EXP = SDU.EXP = {
    n: [42, 42, 40, 39, 40],
    contrib: [72.2, 49.0, 72.8, 73.5, 45.5],          // % of endowment, both players
    surplus: [43.3, 29.4, 43.8, 55.1, 23.1],          // %
    p1c: [72.3, 47.2, 73.4, 73.4, 62.9], p2c: [72.2, 54.4, 72.2, 73.8, 39.7],
    p1pay: [71.6, 78.8, 71.6, 84.2, 43.5], p2pay: [71.7, 50.6, 72.2, 70.8, 79.5],
    recip1: [90.0, 71.6, 83.6, 85.2, 85.9], recip2: [88.5, 80.1, 84.3, 88.1, 44.8],
    first5: [71.1, 54.0, 73.3, 73.2, 50.1], last5: [72.8, 43.9, 70.8, 74.6, 44.1]
  };

  /* ---------- play the experiment ---------- */
  const BOTS = {
    rel: ['Relative reciprocator (matches your last share)', (h, me, you) => h.length ? h[h.length - 1].x[you] : 1],
    wsls: ['Win-stay lose-shift (all-or-nothing)', (h, me, you) => { if (!h.length) return 1; const l = h[h.length - 1]; return Math.abs(l.x[0] - l.x[1]) < 0.05 ? 1 : 0; }],
    abs: ['Absolute matcher (gives the same number of tokens as you)', (h, me, you, E) => h.length ? Math.min(1, h[h.length - 1].y[you] / E[me]) : 0.5],
    gen: ['Generous reciprocator (matches your share, forgives 1/3 of the time)', (h, me, you) => { if (!h.length) return 1; const v = h[h.length - 1].x[you]; return v < 1 && Math.random() < 1 / 3 ? 1 : v; }],
    alld: ['Free rider (never contributes)', () => 0],
    rand: ['Random', () => Math.random()]
  };
  W.playGame = function (el, o) {
    const fr = ui.frame(el, 'Play the experiment', 'game',
      'Same rules as the participants: 100 tokens split between two players, contributions multiplied by your factor, pot split evenly. At least 20 rounds, then another round with probability 50%. 800 tokens = $1.00.');
    let ti = (o.t || 4) - 1, role = 0, bot = 'rel';
    const setup = ui.div(fr.body, '');
    const c = ui.ctrls(setup);
    ui.select(c, { label: 'Treatment', options: T().map((t, i) => [i, `(${t.id}) ${t.name}`]), value: ti, onchange: v => { ti = +v; reset(); } });
    ui.select(c, { label: 'Your role', options: [['0', 'Player 1'], ['1', 'Player 2']], value: '0', onchange: v => { role = +v; reset(); } });
    ui.select(c, { label: 'Co-player (bot)', options: Object.keys(BOTS).map(k => [k, BOTS[k][0]]), value: bot, onchange: v => { bot = v; reset(); } });
    const board = ui.div(fr.body, '');
    let hist = [], over = false, maxR = 0;
    const E = () => { const t = T()[ti]; return [Math.round(t.e1 * 100), Math.round((1 - t.e1) * 100)]; };
    const Rr = () => { const t = T()[ti]; return [t.r1, t.r2]; };
    const reset = () => { hist = []; over = false; maxR = 20; while (Math.random() < .5) maxR++; render(); };
    const render = () => {
      const e = E(), r = Rr(), me = role, you = 1 - role;
      const totals = [0, 0]; hist.forEach(h => { totals[0] += h.u[0]; totals[1] += h.u[1]; });
      let html = `<table><thead><tr><th>Player</th><th class="num">Income</th><th class="num">Multiplier</th></tr></thead><tbody>
        ${[0, 1].map(i => `<tr><td>${i === me ? '<b>YOU »</b> ' : ''}Player ${i + 1}</td><td class="num">${e[i]} units</td><td class="num">${r[i]}×</td></tr>`).join('')}</tbody></table>`;
      if (!over) {
        html += `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0"><b>Round ${hist.length + 1}.</b> How many of your ${e[me]} units do you contribute?
          <input type="range" min="0" max="${e[me]}" step="1" value="${hist.length ? hist[hist.length - 1].y[me] : e[me]}" id="pgIn" style="width:220px;accent-color:var(--coop)"><b id="pgV"></b>
          <button class="btn small primary" id="pgGo">Submit</button></div>`;
      } else {
        const rel = [0, 1].map(i => hist.reduce((s, h) => s + h.x[i], 0) / hist.length);
        const surplus = (totals[0] + totals[1]) / (100 * hist.length) - 1;
        html += `<div class="callout key"><span class="ct">Game over after ${hist.length} rounds</span>You earned <b>${totals[me].toFixed(1)} units</b> = <b>$${(totals[me] / 800).toFixed(2)}</b> bonus. Average relative contributions: you ${(rel[me] * 100).toFixed(1)}%, co-player ${(rel[you] * 100).toFixed(1)}%. Generated surplus: <b>${(surplus * 100).toFixed(1)}%</b> (experiment average in this treatment: ${EXP.surplus[ti]}%). <button class="btn small" id="pgAgain">Play again</button></div>`;
      }
      if (hist.length) {
        const h = hist[hist.length - 1];
        html += `<div class="readout" style="margin:8px 0">Last round — contributions: P1 ${h.y[0]} (×${r[0]} = ${(h.y[0] * r[0]).toFixed(1)}), P2 ${h.y[1]} (×${r[1]} = ${(h.y[1] * r[1]).toFixed(1)}). Total ${(h.y[0] * r[0] + h.y[1] * r[1]).toFixed(1)}, share per person ${((h.y[0] * r[0] + h.y[1] * r[1]) / 2).toFixed(2)}.<br>
        Your payoff: kept ${e[me] - h.y[me]} + share ${((h.y[0] * r[0] + h.y[1] * r[1]) / 2).toFixed(2)} = <b>${h.u[me].toFixed(2)} units</b>. Running total: you ${totals[me].toFixed(1)}, co-player ${totals[you].toFixed(1)}.</div>`;
        html += `<div id="pgChart"></div>`;
      }
      board.innerHTML = html;
      if (!over) {
        const inp = board.querySelector('#pgIn'), v = board.querySelector('#pgV');
        const paintV = () => v.textContent = `${inp.value} (${Math.round(inp.value / e[me] * 100)}%)`; paintV();
        inp.oninput = paintV;
        board.querySelector('#pgGo').onclick = () => {
          const yMe = +inp.value;
          const xBot = Math.max(0, Math.min(1, BOTS[bot][1](hist, you, me, e)));
          const yBot = Math.round(xBot * e[you]);
          const y = [0, 0]; y[me] = yMe; y[you] = yBot;
          const x = [y[0] / e[0], y[1] / e[1]];
          const pool = (y[0] * r[0] + y[1] * r[1]) / 2;
          const u = [e[0] - y[0] + pool, e[1] - y[1] + pool];
          hist.push({ y, x, u });
          if (hist.length >= maxR) over = true;
          render();
        };
      } else board.querySelector('#pgAgain').onclick = reset;
      const ch = board.querySelector('#pgChart');
      if (ch) ui.lineChart(ch, { w: 620, h: 180, xlim: [1, Math.max(20, hist.length)], ylim: [0, 1], xlabel: 'round', ylabel: 'share contributed', xfmt: v => Math.round(v), series: [{ pts: hist.map((h, k) => [k + 1, h.x[0]]), color: 'var(--p1)', dots: true, label: 'Player 1' + (me === 0 ? ' (you)' : '') }, { pts: hist.map((h, k) => [k + 1, h.x[1]]), color: 'var(--p2)', dots: true, dash: '5 3', label: 'Player 2' + (me === 1 ? ' (you)' : '') }] });
    };
    reset();
  };

  /* ---------- Fig. 4: theory vs experiment ---------- */
  W.fig4 = function (el) {
    const fr = ui.frame(el, 'Fig. 4b–e — predictions vs experimental results', 'reproduction',
      'Coloured bars: reported experimental means (SI §5.2). Grey bars: theory, simulated here (stochastic memory-1 strategies, X = {0,1}, ε = 0.001, s = 1000, δ = 1). The 95% confidence intervals and individual group dots of the published figure require the raw data (OSF).');
    const c = ui.ctrls(fr.body);
    let steps = 100000;
    ui.slider(c, { label: 'Simulation steps per treatment', min: 20000, max: 400000, step: 20000, value: steps, dec: 0, oninput: v => { steps = v; } });
    ui.button(fr.tools, '↻ Re-run theory', '', () => run());
    const prog = ui.div(fr.body, 'progress-line', '<span></span>');
    const a = ui.div(fr.body), b = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    let th = null;
    const run = () => {
      const res = [];
      ui.chunked(5, (k) => {
        M.seed(2019 + k);
        const t = T()[k];
        const sim = M.Introspection({ game: M.gameProd([t.r1, t.r2]), e: [t.e1, 1 - t.e1], m: 2, eps: 0.001, s: 1000, kind: 'stochastic' });
        sim.step(steps);
        res.push({ c: (sim.avCoop[0] + sim.avCoop[1]) / 2 * 100, s: (sim.avPi[0] + sim.avPi[1] - 1) * 100, p1: sim.avCoop[0] * 100, p2: sim.avCoop[1] * 100 });
        th = res.slice(); draw();
      }, p => prog.firstChild.style.width = (p * 100) + '%', null, 50);
    };
    const draw = () => {
      const grp = (k, key, expv) => ({ label: `(${k + 1})`, sub: T()[k].name.replace(' inequality', '').replace('Full equality', 'Full eq.'), bars: [{ v: th && th[k] ? th[k][key] : 0, color: 'var(--ink-3)', op: .55, label: 'theory' }, { v: expv[k], color: T()[k].col, label: 'experiment', txt: expv[k].toFixed(1) }] });
      ui.barChart(a, { w: 640, h: 230, ylim: [0, 100], yticks: [0, 25, 50, 75, 100], ylabel: 'relative contributions (%)', groups: [0, 1, 2, 3, 4].map(k => grp(k, 'c', EXP.contrib)) });
      ui.barChart(b, { w: 640, h: 230, ylim: [0, 70], yticks: [0, 15, 30, 45, 60], ylabel: 'generated surplus (%)', groups: [0, 1, 2, 3, 4].map(k => grp(k, 's', EXP.surplus)),
        legendHtml: '<div class="legend"><span><i style="background:var(--ink-3)"></i>theoretical prediction (simulated here)</span><span><i style="background:var(--t4)"></i>experiment (reported means)</span></div>' });
      read.innerHTML = `Experiment: contributions ${EXP.contrib.map((v, i) => `(${i + 1}) ${v}%`).join(', ')}; surplus ${EXP.surplus.map((v, i) => `(${i + 1}) ${v}%`).join(', ')}.<br>
        Tests (Mann–Whitney, groups as units): (1) vs (2) contributions & surplus Z = 2.813, p = 0.005 (**); (3) vs (4) contributions n.s. (Z = 0.844, p = 0.399) but surplus Z = 3.357 (***); (3) and (4) vs (5): all p &lt; 0.001.` +
        (th && th.length === 5 ? `<br>Theory (this run): contributions ${th.map((v, i) => `(${i + 1}) ${v.c.toFixed(0)}%`).join(', ')}.` : '');
    };
    draw(); run();
  };

  /* ---------- Extended Data Fig. 7 & 10 (player-level bars) ---------- */
  W.playerBars = function (el, o) {
    const what = o.what || 'contrib';
    const titles = { contrib: 'Extended Data Fig. 7a,c — relative contributions of the two players (%)', pay: 'Extended Data Fig. 7b,d — payoffs per round (tokens)', recip: 'Extended Data Fig. 10 — frequency of reciprocal behaviour (%)' };
    const fr = ui.frame(el, titles[what], 'data', 'Values reported in SI §5.2 / Supplementary Tables 1–2 (main sample). Stars: two-tailed Wilcoxon signed-rank tests, player 1 vs player 2 within each treatment.');
    const chart = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    const d = what === 'contrib' ? [EXP.p1c, EXP.p2c] : what === 'pay' ? [EXP.p1pay, EXP.p2pay] : [EXP.recip1, EXP.recip2];
    const stars = what === 'contrib' ? ['', '*', '', '', '***'] : what === 'pay' ? ['', '***', '', '**', '***'] : ['', '', '', '', '***'];
    const ylim = what === 'pay' ? [0, 100] : [0, 100];
    ui.barChart(chart, {
      w: 640, h: 250, ylim, yticks: [0, 25, 50, 75, 100], ylabel: what === 'pay' ? 'tokens per round' : '%',
      groups: [0, 1, 2, 3, 4].map(k => ({ label: `(${k + 1}) ${stars[k]}`, sub: `e₁=${Math.round(T()[k].e1 * 100)}, r₁=${T()[k].r1}`, bars: [{ v: d[0][k], color: 'var(--p1)', label: 'player 1', txt: d[0][k].toFixed(1) }, { v: d[1][k], color: 'var(--p2)', label: 'player 2', txt: d[1][k].toFixed(1) }] })),
      legendHtml: '<div class="legend"><span><i style="background:var(--p1)"></i>player 1 (always the more productive one when r differs)</span><span><i style="background:var(--p2)"></i>player 2</span></div>'
    });
    const notes = {
      contrib: 'Endowment inequality: the rich player 1 gives a smaller share (47.2% vs 54.4%, Z = 2.194, p = 0.028). Misaligned: the rich-but-unproductive player 2 gives far less (39.7% vs 62.9%, Z = 4.234, p < 0.001). Elsewhere no difference.',
      pay: 'Aligned inequality creates unequal payoffs (84.2 vs 70.8), but the poorer player 2 still earns about what players earn under productivity inequality (≈ 72). Under misaligned inequality the productive player 1 is exploited (43.5 vs 79.5).',
      recip: 'A decision is "reciprocal" if a player contributes at least the share the co-player gave in the previous round. Reciprocity is common (70–90%) except for the high-endowment, low-productivity player 2 under misaligned inequality (44.8%; text says 44.9%).'
    };
    read.innerHTML = notes[what];
  };

  /* ---------- Extended Data Fig. 9 (joint decisions) ---------- */
  W.ed9 = function (el) {
    const fr = ui.frame(el, 'Extended Data Fig. 9 — joint contribution decisions (values printed in the figure)', 'data',
      'Each panel is a 2-D histogram of (player 1 tokens, player 2 tokens) per round; here only the percentages printed in the published figure are shown at their positions. Axes in tokens.');
    const row = ui.div(fr.body, 'w-row');
    const panels = [
      { t: '(1) Full equality', ax: [50, 50], cells: [[50, 50, 56.7, 'both give everything'], [0, 0, 15.2, 'both give nothing']], xl: 'player 1', yl: 'player 2' },
      { t: '(3) Productivity inequality', ax: [50, 50], cells: [[50, 50, 51.3, 'both give everything'], [0, 0, 10.3, 'both give nothing']], xl: 'player 1', yl: 'player 2' },
      { t: '(2) Endowment inequality', ax: [25, 75], cells: [[25, 75, 28.6, 'both give everything'], [0, 0, 22.4, 'both give nothing'], [25, 25, 6.2, 'same absolute amount (25)'], [25, 0, 6.4, 'only the poor player gives'], [0, 75, 5.5, 'only the rich player gives']], xl: 'low-endowment player', yl: 'high-endowment player' },
      { t: '(4) Aligned inequality', ax: [25, 75], cells: [[25, 75, 57.6, 'both give everything'], [0, 0, 13.3, 'both give nothing']], xl: 'low-endowment player', yl: 'high-endowment player' },
      { t: '(5) Misaligned inequality', ax: [25, 75], cells: [[25, 75, 15.9, 'both give everything'], [25, 25, 12.4, 'same absolute amount (25 each)'], [0, 0, 13.8, 'both give nothing']], xl: 'low-endowment player', yl: 'high-endowment player' }
    ];
    panels.forEach(p => {
      const d = ui.div(row, 'w-col'); d.style.flex = '1 1 190px';
      const Wd = 190, Hd = 190, pad = 30, X = (v) => pad + v / p.ax[0] * (Wd - pad - 10), Y = (v) => Hd - pad - v / p.ax[1] * (Hd - pad - 10);
      let s = `<svg class="chart" viewBox="0 0 ${Wd} ${Hd}"><rect x="${pad}" y="10" width="${Wd - pad - 10}" height="${Hd - pad - 10}" style="fill:var(--surface-2);stroke:var(--line-2)"/>`;
      s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(p.ax[0])}" y2="${Y(p.ax[1])}" style="stroke:var(--coop);stroke-dasharray:3 3"/>`;
      if (p.ax[0] !== p.ax[1]) s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(p.ax[0])}" y2="${Y(p.ax[0])}" style="stroke:var(--defect);stroke-dasharray:3 3"/>`;
      p.cells.forEach(([x, y, v, tip]) => { s += `<circle cx="${X(x)}" cy="${Y(y)}" r="${5 + Math.sqrt(v) * 2.2}" style="fill:var(--coop);opacity:.35"><title>${tip}</title></circle><text x="${X(x)}" y="${Y(y) + 4}" text-anchor="middle" style="font-weight:700;font-size:11px;fill:var(--ink)">${v}</text>`; });
      s += `<text x="${pad}" y="${Hd - 12}" style="font-size:9px">0</text><text x="${Wd - 12}" y="${Hd - 12}" text-anchor="end" style="font-size:9px">${p.ax[0]}</text><text x="${pad - 4}" y="16" text-anchor="end" style="font-size:9px">${p.ax[1]}</text>`;
      s += `<text x="${(Wd + pad) / 2}" y="${Hd - 2}" text-anchor="middle" style="font-size:9.5px">${p.xl}</text></svg>`;
      d.innerHTML = `<b class="small">${p.t}</b>${s}<div class="small muted">y: ${p.yl}</div>`;
    });
    ui.div(fr.body, 'readout', 'Green dashed diagonal: equal <b>relative</b> contributions (the WSLS / "aligned" norm). Red dashed line: equal <b>absolute</b> contributions. Under misaligned inequality 12.4% of rounds sit on the absolute-matching point (25, 25): the poor-but-productive player gives everything, the rich player only a third of their endowment.');
  };

  /* ---------- Supplementary Tables 1 & 2 ---------- */
  W.suppTables = function (el) {
    const fr = ui.frame(el, 'Supplementary Tables 1–2 — main vs imputed sample', 'data', 'Toggle the sample and the Bonferroni correction (h = 8 tests for the Fig. 4 comparisons). p-values are recomputed from Z (two-tailed normal).');
    const c = ui.ctrls(fr.body);
    let samp = 'main', bonf = false;
    ui.seg(c, [['main', 'Main sample (completed groups)'], ['imp', 'Imputed sample (missForest)']], samp, v => { samp = v; draw(); });
    ui.seg(c, [['0', 'Uncorrected'], ['1', 'Bonferroni (÷8)']], '0', v => { bonf = v === '1'; draw(); });
    const out = ui.div(fr.body);
    const R = [
      ['Contributions', '(1) vs (2)', '72.2% vs 49.0%', 2.813, '73.4% vs 50.2%', 2.847, true],
      ['Surplus', '(1) vs (2)', '43.3 vs 29.4', 2.813, '44.0 vs 30.1', 2.847, true],
      ['Contributions', '(3) vs (4)', '72.8% vs 73.5%', 0.844, '73.5% vs 72.4%', 0.420, true],
      ['Contributions', '(3) vs (5)', '72.8% vs 45.5%', 3.818, '73.5% vs 44.5%', 4.226, true],
      ['Contributions', '(4) vs (5)', '73.5% vs 45.5%', 3.825, '72.4% vs 44.5%', 4.114, true],
      ['Surplus', '(3) vs (4)', '43.8 vs 55.1', 3.357, '44.2 vs 54.1', 3.014, true],
      ['Surplus', '(3) vs (5)', '43.8 vs 23.1', 4.592, '44.2 vs 22.5', 4.986, true],
      ['Surplus', '(4) vs (5)', '55.1 vs 23.1', 4.802, '54.1 vs 22.5', 5.262, true],
      ['P1 vs P2 contributions', '(1)', '72.3% vs 72.2%', 0.765, '73.5% vs 73.3%', 0.524],
      ['P1 vs P2 contributions', '(2)', '47.2% vs 54.4%', 2.194, '48.5% vs 55.4%', 2.234],
      ['P1 vs P2 contributions', '(3)', '73.4% vs 72.2%', 0.380, '73.8% vs 73.1%', 0.414],
      ['P1 vs P2 contributions', '(4)', '73.4% vs 73.8%', 0.705, '71.9% vs 74.0%', 1.181],
      ['P1 vs P2 contributions', '(5)', '62.9% vs 39.7%', 4.234, '61.2% vs 39.0%', 4.575],
      ['P1 vs P2 payoffs', '(1)', '71.6 vs 71.7', 0.784, '72.0 vs 72.1', 0.548],
      ['P1 vs P2 payoffs', '(2)', '78.8 vs 50.6', 5.098, '78.8 vs 51.3', 5.159],
      ['P1 vs P2 payoffs', '(3)', '71.6 vs 72.2', 0.366, '71.9 vs 72.3', 0.401],
      ['P1 vs P2 payoffs', '(4)', '84.2 vs 70.8', 3.239, '84.3 vs 69.8', 3.899],
      ['P1 vs P2 payoffs', '(5)', '43.5 vs 79.5', 5.464, '43.2 vs 79.3', 5.736],
      ['First vs last 5 rounds', '(1)', '71.1% vs 72.8%', 0.350, '72.3% vs 73.9%', 0.367],
      ['First vs last 5 rounds', '(2)', '54.0% vs 43.9%', 2.578, '55.0% vs 45.1%', 2.653],
      ['First vs last 5 rounds', '(3)', '73.3% vs 70.8%', 1.085, '73.7% vs 72.5%', 1.034],
      ['First vs last 5 rounds', '(4)', '73.2% vs 74.6%', 0.079, '70.9% vs 73.8%', 0.602],
      ['First vs last 5 rounds', '(5)', '50.1% vs 44.1%', 1.472, '50.3% vs 42.8%', 2.049],
      ['P1 vs P2 reciprocity', '(1)', '90.0% vs 88.5%', 0.804, '90.3% vs 88.5%', 0.552],
      ['P1 vs P2 reciprocity', '(2)', '71.6% vs 80.1%', 1.449, '72.1% vs 80.5%', 1.533],
      ['P1 vs P2 reciprocity', '(3)', '83.6% vs 84.3%', 0.492, '83.6% vs 84.2%', 0.454],
      ['P1 vs P2 reciprocity', '(4)', '85.2% vs 88.1%', 0.280, '77.6% vs 87.4%', 1.036],
      ['P1 vs P2 reciprocity', '(5)', '85.9% vs 44.8%', 4.252, '86.8% vs 43.1%', 4.648]
    ];
    const draw = () => {
      const k = bonf ? 8 : 1;
      const st = (p, fig4) => { const kk = fig4 ? k : 1; return p < .001 / kk ? '***' : p < .01 / kk ? '**' : p < .05 / kk ? '*' : ''; };
      out.innerHTML = ui.table(['quantity', 'treatment(s)', 'values', 'Z', 'p', ''], R.map(r => {
        const [q, tr, v1, z1, v2, z2, fig4] = r; const v = samp === 'main' ? v1 : v2, z = samp === 'main' ? z1 : z2; const p = M.pTwo(z);
        const changed = samp === 'main' && tr === '(5)' && q.startsWith('First') ? '' : '';
        return [q + (fig4 ? ' <span class="pill ok" title="one of the 8 tests behind Fig. 4">Fig. 4</span>' : ''), tr, v, z.toFixed(3), p < 1e-4 ? p.toExponential(1) : p.toFixed(4), `<b>${st(p, fig4)}</b>`];
      })) + `<p class="small muted">Test: Mann–Whitney for "vs" between treatments, Wilcoxon signed-rank within a treatment. Bonferroni is applied only to the 8 Fig. 4 tests, as in SI §5.3. The only qualitative change with imputation: the decline from first to last five rounds under misaligned inequality becomes significant (Z = 2.049, p = 0.041).</p>`;
    };
    draw();
  };

  /* ---------- dropout table + Fisher exact test ---------- */
  W.dropout = function (el) {
    const fr = ui.frame(el, 'Did dropouts depend on the treatment? (SI p.30)', 'calculator', 'Fisher\'s exact test on the 5 × 2 table of groups, computed here by enumerating all tables with the same margins.');
    const rows = [[2, 42], [1, 42], [3, 40], [5, 39], [4, 40]];
    const tb = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    const draw = () => {
      tb.innerHTML = `<table><thead><tr><th>Treatment</th><th class="num">dropped out</th><th class="num">completed</th><th class="num">total</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>(${i + 1}) ${T()[i].name}</td><td class="num"><input type="number" min="0" value="${r[0]}" data-i="${i}" style="width:60px"></td><td class="num">${r[1]}</td><td class="num">${r[0] + r[1]}</td></tr>`).join('')}
        <tr><td><b>Total</b></td><td class="num"><b>${rows.reduce((s, r) => s + r[0], 0)}</b></td><td class="num"><b>${rows.reduce((s, r) => s + r[1], 0)}</b></td><td class="num"><b>${rows.reduce((s, r) => s + r[0] + r[1], 0)}</b></td></tr></tbody></table>`;
      tb.querySelectorAll('input').forEach(inp => inp.onchange = () => { rows[+inp.dataset.i][0] = Math.max(0, +inp.value || 0); draw(); });
      const f = M.fisherRx2(rows);
      read.innerHTML = `Fisher's exact test: p = <b>${f.p.toFixed(3)}</b> (paper: p = 0.531) → no evidence that dropout depends on the treatment. 15 of 218 groups (6.9%) dropped out. <span class="muted">Note: SI p.30 says the fewest dropouts were in "the endowment inequality treatment (1)"; endowment inequality is treatment (2) — a small typo.</span>`;
    };
    draw();
  };
})();
