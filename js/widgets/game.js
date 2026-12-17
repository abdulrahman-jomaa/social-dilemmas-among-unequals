/* game.js — widgets for the model and the equilibrium analysis */
(function () {
  'use strict';
  const SDU = window.SDU, ui = SDU.ui, M = window.SDUModel, W = SDU.widgets;
  const f2 = (v) => ui.fmt(v, 2), f3 = (v) => ui.fmt(v, 3);
  const PCOL = ['var(--p1)', 'var(--p2)', 'var(--p3)', 'var(--coop)', 'var(--defect)'];

  /* ---------- Fig. 1: animated public goods round ---------- */
  const FLOW_PRESETS = {
    a: { n: 3, e: [1, 1, 1], r: [1.6, 1.6, 1.6], x: [1, 1, 1], label: 'Fig. 1a — equal, symmetric, linear' },
    b: { n: 3, e: [3, 2, 1], r: [1.6, 1.6, 1.6], x: [1, 1, 1], label: 'Fig. 1b — unequal endowments e₁ > e₂ > e₃' },
    c: { n: 3, e: [1, 1, 1], r: [2.4, 1.8, 1.2], x: [1, 1, 1], label: 'Fig. 1c — asymmetric productivities r₁ > r₂ > r₃' },
    f: { n: 2, e: [25, 75], r: [1.9, 1.3], x: [1, 1], label: 'Fig. 1f — e₁ = 25, r₁ = 1.9 vs e₂ = 75, r₂ = 1.3' },
    t4: { n: 2, e: [75, 25], r: [1.9, 1.3], x: [1, 1], label: 'Experiment (4) aligned inequality' },
    t5: { n: 2, e: [25, 75], r: [1.9, 1.3], x: [1, 1], label: 'Experiment (5) misaligned inequality' },
    free: { n: 3, e: [1, 1, 1], r: [1.6, 1.6, 1.6], x: [1, 1, 0], label: 'A free rider (player 3 contributes nothing)' }
  };
  W.pggFlow = function (el, o) {
    const fr = ui.frame(el, 'One round of a public goods game among unequals', 'animation',
      'Endowments are rescaled to sum to 1 (as in the model); the experiment used 100 tokens per pair. Press ▶ to watch contributions flow into the pot, get multiplied by each contributor\'s own r, and come back in equal shares.');
    let st = JSON.parse(JSON.stringify(FLOW_PRESETS[o.preset || 'a']));
    const c = ui.ctrls(fr.body);
    ui.select(c, { label: 'Preset', options: Object.keys(FLOW_PRESETS).map(k => [k, FLOW_PRESETS[k].label]), value: o.preset || 'a', onchange: v => { st = JSON.parse(JSON.stringify(FLOW_PRESETS[v])); buildCtrls(); draw(); } });
    const pc = ui.div(fr.body, 'ctrls');
    const row = ui.div(fr.body, 'w-row');
    const svgBox = ui.div(row, 'w-col'); svgBox.style.flex = '1 1 380px';
    const read = ui.div(row, 'w-col');
    ui.button(fr.tools, '▶ Play a round', 'primary', () => animate());
    const norm = () => { const s = st.e.reduce((a, b) => a + b, 0); return st.e.map(v => v / s); };
    const buildCtrls = () => {
      pc.innerHTML = '';
      for (let i = 0; i < st.n; i++) {
        ui.slider(pc, { label: `<span style="color:${PCOL[i]}">e${i + 1} (weight)</span>`, min: 0, max: Math.max(100, st.e[i]), step: 1, value: st.e[i], dec: 0, oninput: v => { st.e[i] = v; draw(); } });
        ui.slider(pc, { label: `<span style="color:${PCOL[i]}">r${i + 1}</span>`, min: 1, max: st.n, step: .05, value: st.r[i], oninput: v => { st.r[i] = v; draw(); } });
        ui.slider(pc, { label: `<span style="color:${PCOL[i]}">x${i + 1} (share given)</span>`, min: 0, max: 1, step: .05, value: st.x[i], oninput: v => { st.x[i] = v; draw(); } });
      }
    };
    const geo = () => {
      const W0 = 460, H0 = 330, cx = 230, cy = 170, R = 125, pos = [];
      for (let i = 0; i < st.n; i++) { const a = -Math.PI / 2 + 2 * Math.PI * i / st.n; pos.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
      return { W0, H0, cx, cy, pos };
    };
    let anim = null;
    const draw = (phase) => {
      const e = norm(), g = M.gameProd(st.r.slice(0, st.n)), u = g.u(e, st.x);
      const { W0, H0, cx, cy, pos } = geo();
      const pool = st.x.reduce((s, xi, i) => s + st.r[i] * e[i] * xi, 0);
      let s = `<svg class="chart" viewBox="0 0 ${W0} ${H0}" id="flowSvg">`;
      s += `<circle cx="${cx}" cy="${cy}" r="${34 + 30 * Math.sqrt(pool / 2)}" style="fill:var(--gold-soft);stroke:var(--gold);stroke-width:2"/>
            <text x="${cx}" y="${cy - 4}" text-anchor="middle" style="font-weight:700;fill:var(--ink)">public good</text>
            <text x="${cx}" y="${cy + 13}" text-anchor="middle" style="fill:var(--ink-2)">Σ rⱼeⱼxⱼ = ${pool.toFixed(3)}</text>`;
      pos.forEach(([x, y], i) => {
        s += `<line x1="${x}" y1="${y}" x2="${cx}" y2="${cy}" style="stroke:var(--line-2);stroke-dasharray:3 4"/>`;
      });
      pos.forEach(([x, y], i) => {
        const rad = 16 + 26 * Math.sqrt(e[i]);
        s += `<circle cx="${x}" cy="${y}" r="${rad}" style="fill:var(--surface);stroke:${PCOL[i]};stroke-width:3"/>
          <text x="${x}" y="${y - 2}" text-anchor="middle" style="font-weight:700;fill:${PCOL[i]}">P${i + 1}</text>
          <text x="${x}" y="${y + 12}" text-anchor="middle" style="font-size:10px">×${st.r[i].toFixed(2)}</text>
          <text x="${x}" y="${y + rad + 14}" text-anchor="middle" style="font-size:10.5px">e=${e[i].toFixed(2)} → u=${u[i].toFixed(3)}</text>`;
      });
      s += `<g id="tokens"></g></svg>`;
      svgBox.innerHTML = s;
      const U = u.reduce((a, b) => a + b, 0);
      read.innerHTML = `<div class="readout">${SDU.tex('u_i=\\tfrac{1}{n}\\sum_j r_j e_j x_j + (1-x_i)e_i')}<br>${e.map((ei, i) => `<span style="color:${PCOL[i]}">P${i + 1}</span>: keeps ${((1 - st.x[i]) * ei).toFixed(3)}, receives ${(pool / st.n).toFixed(3)} → <b>${u[i].toFixed(3)}</b>`).join('<br>')}<br>Group payoff U = ${U.toFixed(3)} (without contributions: 1.000).<br>Generated surplus: <b>${((U - 1) * 100).toFixed(1)}%</b></div>
        <p class="small muted">Who gains most from a token given by Pj? Everybody receives rⱼ/n of it; the giver loses 1. A token from a more productive player creates more value — that is why the paper asks who should hold the endowment.</p>`;
    };
    const animate = () => {
      if (anim) cancelAnimationFrame(anim);
      draw();
      const e = norm(); const { cx, cy, pos } = geo();
      const g = document.querySelector('#flowSvg #tokens', svgBox) || svgBox.querySelector('#tokens');
      const toks = [];
      const tot = st.x.reduce((s, xi, i) => s + st.r[i] * e[i] * xi, 0);
      pos.forEach(([x, y], i) => {
        const k = Math.round(e[i] * st.x[i] * 24);
        for (let j = 0; j < k; j++) toks.push({ i, x0: x + (Math.random() - .5) * 20, y0: y + (Math.random() - .5) * 20, j });
      });
      const ns = 'http://www.w3.org/2000/svg';
      toks.forEach(t => { const c = document.createElementNS(ns, 'circle'); c.setAttribute('r', 4); c.setAttribute('style', `fill:var(--gold);stroke:${PCOL[t.i]};stroke-width:1.5`); g.appendChild(c); t.el = c; });
      // return tokens: tot*24 split evenly
      const back = []; const per = Math.round(tot * 24 / st.n);
      pos.forEach(([x, y], i) => { for (let j = 0; j < per; j++) back.push({ i, x1: x + (Math.random() - .5) * 22, y1: y + (Math.random() - .5) * 22 }); });
      back.forEach(t => { const c = document.createElementNS(ns, 'circle'); c.setAttribute('r', 4); c.setAttribute('style', 'fill:var(--coop);opacity:0'); g.appendChild(c); t.el = c; });
      const t0 = performance.now();
      const ease = (k) => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const frame = (now) => {
        const T = (now - t0) / 1000;
        toks.forEach(t => {
          const k = ease(Math.min(1, Math.max(0, (T - t.j * 0.015) / 0.8)));
          t.el.setAttribute('cx', t.x0 + (cx - t.x0) * k + (Math.random() - .5) * (k > .95 ? 14 : 0));
          t.el.setAttribute('cy', t.y0 + (cy - t.y0) * k);
          t.el.setAttribute('opacity', T > 1.6 ? Math.max(0, 1 - (T - 1.6) * 3) : 1);
        });
        back.forEach((t, j) => {
          const k = ease(Math.min(1, Math.max(0, (T - 1.7 - j * 0.006) / 0.8)));
          t.el.setAttribute('cx', cx + (t.x1 - cx) * k); t.el.setAttribute('cy', cy + (t.y1 - cy) * k);
          t.el.style.opacity = T > 1.7 ? 1 : 0;
        });
        if (T < 3.2) anim = requestAnimationFrame(frame);
      };
      anim = requestAnimationFrame(frame);
    };
    SDU.onCleanup(() => anim && cancelAnimationFrame(anim));
    buildCtrls(); draw();
  };

  /* ---------- properties (C), (PE), (IF), (OC) checker ---------- */
  W.propChecker = function (el, o) {
    const fr = ui.frame(el, 'Is it a social dilemma? Test (PE), (IF), (OC)', 'interactive',
      'Each test draws 400 random endowment vectors and contribution profiles and perturbs one contribution, exactly as in the definitions.');
    const c = ui.ctrls(fr.body);
    let fam = o.fam || 'prod', p = { r1: 1.9, r2: 1.3, r3: 1.6, q1: .3, q2: .3, rr: 1.6, c1: .5, c2: 1 / 3 };
    ui.select(c, { label: 'Game', options: [['prod', 'Eq. (1): productivities rⱼ (n = 3)'], ['benefit', 'Eq. (6): benefits qᵢ, common r (n = 3)'], ['nonlin', 'Eq. (5)/(16): nonlinear, top-two bonus (n = 3)']], value: fam, onchange: v => { fam = v; build(); run(); } });
    const pc = ui.div(fr.body, 'ctrls'), out = ui.div(fr.body);
    const build = () => {
      pc.innerHTML = '';
      const sl = (k, label, min, max, step) => ui.slider(pc, { label, min, max, step, value: p[k], oninput: v => { p[k] = v; run(); } });
      if (fam === 'prod') { sl('r1', 'r₁', 0.5, 4, .05); sl('r2', 'r₂', 0.5, 4, .05); sl('r3', 'r₃', 0.5, 4, .05); }
      if (fam === 'benefit') { sl('q1', 'q₁', 0, 1, .01); sl('q2', 'q₂ (q₃ = 1 − q₁ − q₂)', 0, 1, .01); sl('rr', 'r', 0.5, 4, .05); }
      if (fam === 'nonlin') { sl('c1', 'c₁', 0, 1, .01); sl('c2', 'c₂', 0, 1, .01); }
    };
    const run = () => {
      let g, analytic;
      if (fam === 'prod') { const r = [p.r1, p.r2, p.r3]; g = M.gameProd(r); analytic = `Analytic condition (SI p.11): 1 &lt; rⱼ &lt; n for all j → ${r.every(v => v > 1 && v < 3) ? '<span class="ok">satisfied</span>' : '<span class="no">violated</span>'}`; }
      if (fam === 'benefit') {
        const q3 = 1 - p.q1 - p.q2; if (q3 < 0) { out.innerHTML = '<p class="muted">q₁ + q₂ must be ≤ 1.</p>'; return; }
        const q = [p.q1, p.q2, q3]; g = M.gameBenefit(q, p.rr);
        analytic = `Analytic conditions (SI p.14): (PE) needs qᵢ &gt; 0, (IF) needs qᵢ &lt; 1/r = ${(1 / p.rr).toFixed(3)} → q = (${q.map(v => v.toFixed(2)).join(', ')}): ${q.every(v => v > 0 && v < 1 / p.rr) ? '<span class="ok">satisfied</span>' : '<span class="no">violated</span>'}. (OC) needs r &gt; 1.`;
      }
      if (fam === 'nonlin') { g = M.gameNonlin(3, p.c1, p.c2); analytic = `Analytic conditions (SI p.15): (IF) if c₁ + c₂ &lt; 1 (${(p.c1 + p.c2).toFixed(3)}) · (OC) if c₂ &gt; 1/n = 0.333 (c₂ = ${p.c2.toFixed(3)}). Note: at the paper's c₂ = 1/3 the (OC) inequality is only weak for players outside the top two — see the reader's note in the text.`; }
      M.seed(7);
      const res = M.checkProperties(g, 400);
      const line = (k, name, desc) => `<tr><td><b>${k}</b></td><td>${name}<br><span class="small muted">${desc}</span></td><td>${res[k] === 0 ? '<span class="pill ok">holds in all 400 tests</span>' : `<span class="pill no">violated in ${res[k]} tests</span>`}</td></tr>`;
      out.innerHTML = `<table><tbody>
        ${line('PE', 'Positive externalities', 'raise a co-player\'s contribution → my payoff rises')}
        ${line('IF', 'Incentive to free-ride', 'raise my own contribution → my payoff falls')}
        ${line('OC', 'Optimality of cooperation', 'raise my own contribution → the group payoff rises')}
        </tbody></table><div class="readout">${analytic}</div>`;
    };
    build(); run();
  };

  /* ---------- feasibility bars: inequality (2) / (6) per player ---------- */
  W.feasBars = function (el, o) {
    const fr = ui.frame(el, 'Future losses vs present gains, player by player', 'interactive',
      'Cooperation is feasible iff for every player with eᵢ > 0: δ·[uᵢ(e,1₋ᵢ) − uᵢ(e,0)] ≥ uᵢ(e,1₋ᵢ) − uᵢ(e,1). For WSLS the left side becomes δ·[uᵢ(e,1) − uᵢ(e,0)].');
    let n = o.n || 2, kind = 'grim', delta = o.delta || 0.3;
    let r = (o.r || (n === 2 ? [1.9, 1.3] : [2.9, 1.5, 1.1])).slice();
    let e = (o.e || (n === 2 ? [.5, .5] : [1 / 3, 1 / 3, 1 / 3])).slice();
    const c = ui.ctrls(fr.body);
    ui.seg(c, [['grim', 'Grim (feasibility)'], ['wsls', 'WSLS equilibrium']], kind, v => { kind = v; draw(); });
    ui.slider(c, { label: 'δ', min: 0, max: 1, step: .005, value: delta, dec: 3, oninput: v => { delta = v; draw(); } });
    const pc = ui.div(fr.body, 'ctrls');
    const eS = [];
    if (n === 2) {
      eS.push(ui.slider(pc, { label: 'e₁ (e₂ = 1 − e₁)', min: 0, max: 1, step: .01, value: e[0], oninput: v => { e = [v, 1 - v]; draw(); } }));
    } else {
      eS.push(ui.slider(pc, { label: 'e₁', min: 0, max: 1, step: .01, value: e[0], oninput: v => { e[0] = v; if (e[0] + e[1] > 1) e[1] = 1 - e[0]; e[2] = 1 - e[0] - e[1]; draw(); } }));
      eS.push(ui.slider(pc, { label: 'e₂ (e₃ = 1 − e₁ − e₂)', min: 0, max: 1, step: .01, value: e[1], oninput: v => { e[1] = Math.min(v, 1 - e[0]); e[2] = 1 - e[0] - e[1]; draw(); } }));
    }
    r.forEach((rv, i) => ui.slider(pc, { label: `r${i + 1}`, min: 1.01, max: n - 0.01, step: .01, value: rv, oninput: v => { r[i] = v; draw(); } }));
    const chart = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    const draw = () => {
      const g = M.gameProd(r);
      const cs = M.conditions(g, e, delta, kind);
      const ymax = Math.max(0.05, ...cs.map(x => Math.max(x.lhs, x.rhs))) * 1.2;
      ui.barChart(chart, {
        w: 600, h: 230, ylim: [0, ymax], ylabel: 'payoff units', yfmt: v => v.toFixed(3),
        groups: cs.map(x => ({ label: `Player ${x.i + 1}`, sub: x.active ? (x.ok ? '✓ no incentive to deviate' : '✗ wants to deviate') : 'eᵢ = 0: no condition', bars: [{ v: x.lhs, color: 'var(--coop)', label: 'future loss' }, { v: x.rhs, color: 'var(--defect)', label: 'present gain' }] })),
        legendHtml: '<div class="legend"><span><i style="background:var(--coop)"></i>future loss from punishment (left side)</span><span><i style="background:var(--defect)"></i>present gain from withholding (right side)</span></div>'
      });
      const all = cs.every(x => x.ok);
      const dmin = M.criticalDelta(g, e, kind);
      read.innerHTML = cs.map(x => `P${x.i + 1}: e=${e[x.i].toFixed(3)}, r=${r[x.i].toFixed(2)} · ${x.active ? `${f3(delta)}×${f3(x.future)} = ${f3(x.lhs)} ${x.ok ? '≥' : '<'} ${f3(x.rhs)} · needs δ ≥ ${f3(x.crit)}` : 'no endowment, no constraint'}`).join('<br>') +
        `<br><b>${kind === 'grim' ? 'Full cooperation is' : 'WSLS is'} ${all ? '<span class="ok">an equilibrium (feasible)</span>' : '<span class="no">not an equilibrium</span>'}</b> at δ = ${f3(delta)}; this endowment needs δ ≥ <b>${f3(dmin)}</b>.` +
        (kind === 'grim' && n === 2 ? '' : '');
    };
    draw();
  };

  /* ---------- Fig. 2a–c (and d–f): triangle explorer ---------- */
  const TRI_PRESETS = {
    a: { fam: 'prod', r: [2, 2, 2], delta: 0.8, label: 'Fig. 2a — symmetric linear, r = 2, δ = 0.8' },
    b: { fam: 'prod', r: [2.9, 1.5, 1.1], delta: 0.3, label: 'Fig. 2b — asymmetric linear, r = (2.9, 1.5, 1.1), δ = 0.3' },
    c: { fam: 'nonlin', c1: 0.5, c2: 1 / 3, delta: 0.35, label: 'Fig. 2c — nonlinear, c₁ = ½, c₂ = ⅓, δ = 0.35' },
    q: { fam: 'benefit', q: [0.1, 0.3, 0.6], rr: 1.5, delta: 0.5, label: 'SI §3.3 — unequal benefits q = (0.1, 0.3, 0.6), r = 1.5, δ = 0.5' }
  };
  W.triangle = function (el, o) {
    const fr = ui.frame(el, 'The endowment triangle (Fig. 2)', 'interactive',
      'Every point is an endowment distribution (e₁, e₂, e₃) with e₁+e₂+e₃ = 1. Top corner: player 1 owns everything; bottom right: player 2; bottom left: player 3. Centre ×: equal endowments. Click a point to inspect it.');
    let st = Object.assign({}, TRI_PRESETS[o.preset || 'b']);
    let wsls = false, shade = 'feas', evo = null, sel = [1 / 3, 1 / 3, 1 / 3];
    const c = ui.ctrls(fr.body);
    ui.select(c, { label: 'Preset', options: Object.keys(TRI_PRESETS).map(k => [k, TRI_PRESETS[k].label]), value: o.preset || 'b', onchange: v => { st = Object.assign({}, TRI_PRESETS[v]); evo = null; build(); draw(); } });
    const dS = ui.slider(c, { label: 'Continuation probability δ', min: 0, max: 1, step: .005, value: st.delta, dec: 3, oninput: v => { st.delta = v; draw(); } });
    ui.seg(c, [['feas', 'Feasible region'], ['pay', 'Shade by group payoff'], ['evo', 'Evolution (Fig. 2d–f)']], shade, v => { shade = v; evoBox.style.display = v === 'evo' ? '' : 'none'; draw(); });
    const wl = document.createElement('label'); wl.className = 'ctrl'; wl.innerHTML = '<span style="display:flex;gap:6px;align-items:center;margin-top:18px"><input type="checkbox"> overlay WSLS-equilibrium region</span>'; c.appendChild(wl);
    wl.querySelector('input').onchange = (e) => { wsls = e.target.checked; draw(); };
    const pc = ui.div(fr.body, 'ctrls');
    const evoBox = ui.div(fr.body, ''); evoBox.style.display = 'none';
    evoBox.innerHTML = `<div class="callout note" style="margin-top:0"><span class="ct">In-browser approximation</span>The paper ran 10⁶ steps on a 0.05-grid (231 points), with stochastic memory-1 strategies, no errors, X = {0,1}, δ = 1, s = 1000. Here you can run a coarser version; colours show the group payoff Σπᵢ averaged over the run (darker = higher). Expect noise.</div>`;
    const ec = ui.ctrls(evoBox);
    let evoStep = 0.1, evoN = 5000;
    ui.select(ec, { label: 'Grid', options: [['0.1', '0.1 (66 points)'], ['0.05', '0.05 (231 points, slow)']], value: '0.1', onchange: v => { evoStep = +v; } });
    ui.slider(ec, { label: 'Steps per point', min: 1000, max: 40000, step: 1000, value: evoN, dec: 0, oninput: v => { evoN = v; } });
    const evoBtn = ui.button(evoBox, 'Run evolutionary simulation', 'gold', () => runEvo());
    const prog = ui.div(evoBox, 'progress-line', '<span></span>');
    const row = ui.div(fr.body, 'w-row');
    const cvBox = ui.div(row, 'w-col'); cvBox.style.flex = '1 1 360px';
    const read = ui.div(row, 'w-col');
    const cv = document.createElement('canvas'); cv.style.width = '100%'; cv.style.maxWidth = '460px'; cv.style.cursor = 'crosshair'; cvBox.appendChild(cv);
    const legend = ui.div(cvBox, 'legend');
    const Wd = 460, Hd = 410, V = [[230, 30], [430, 376], [30, 376]];
    cv.width = Wd * 2; cv.height = Hd * 2;
    const build = () => {
      pc.innerHTML = '';
      dS.set(st.delta);
      if (st.fam === 'prod') st.r.forEach((v, i) => ui.slider(pc, { label: `r${i + 1}`, min: 1.01, max: 2.99, step: .01, value: v, oninput: x => { st.r[i] = x; evo = null; draw(); } }));
      if (st.fam === 'nonlin') { ui.slider(pc, { label: 'c₁ (top-two bonus)', min: 0, max: 1, step: .01, value: st.c1, oninput: x => { st.c1 = x; evo = null; draw(); } }); ui.slider(pc, { label: 'c₂ (linear part)', min: 0, max: 1, step: .01, value: st.c2, oninput: x => { st.c2 = x; evo = null; draw(); } }); }
      if (st.fam === 'benefit') { [0, 1].forEach(i => ui.slider(pc, { label: `q${i + 1}${i === 1 ? ' (q₃ = 1 − q₁ − q₂)' : ''}`, min: 0.01, max: .98, step: .01, value: st.q[i], oninput: x => { st.q[i] = x; st.q[2] = Math.max(0, 1 - st.q[0] - st.q[1]); evo = null; draw(); } })); ui.slider(pc, { label: 'r', min: 1.01, max: 2.99, step: .01, value: st.rr, oninput: x => { st.rr = x; evo = null; draw(); } }); }
    };
    const game = () => st.fam === 'prod' ? M.gameProd(st.r) : st.fam === 'nonlin' ? M.gameNonlin(3, st.c1, st.c2) : M.gameBenefit(st.q, st.rr);
    const toXY = (e) => [e[0] * V[0][0] + e[1] * V[1][0] + e[2] * V[2][0], e[0] * V[0][1] + e[1] * V[1][1] + e[2] * V[2][1]];
    const toE = (x, y) => {
      const [x1, y1] = V[0], [x2, y2] = V[1], [x3, y3] = V[2];
      const det = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3);
      const a = ((y2 - y3) * (x - x3) + (x3 - x2) * (y - y3)) / det;
      const b = ((y3 - y1) * (x - x3) + (x1 - x3) * (y - y3)) / det;
      return [a, b, 1 - a - b];
    };
    const draw = () => {
      const g = game();
      const ctx = cv.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, Wd, Hd);
      const cs = (n) => SDU.css(n);
      const colF = ui.mixArr(cs('--surface'), cs('--coop'), .75), colW = ui.mixArr(cs('--surface'), cs('--coop'), 1), colN = ui.mixArr(cs('--surface'), cs('--line'), .6);
      const surf = cs('--surface'), coop = cs('--coop');
      // pixel loop at step 3
      const step = 3;
      let Umin = Infinity, Umax = -Infinity; const cache = [];
      if (shade !== 'evo') {
        for (let y = V[0][1]; y <= V[1][1]; y += step) for (let x = V[2][0]; x <= V[1][0]; x += step) {
          const e = toE(x + step / 2, y + step / 2);
          if (e[0] < -1e-9 || e[1] < -1e-9 || e[2] < -1e-9) continue;
          const ee = e.map(v => Math.max(0, v));
          const f = M.feasible(g, ee, st.delta, 'grim');
          const w = wsls && f ? M.feasible(g, ee, st.delta, 'wsls') : false;
          const U = g.u(ee, [1, 1, 1]).reduce((a, b) => a + b, 0);
          if (f) { Umin = Math.min(Umin, U); Umax = Math.max(Umax, U); }
          cache.push([x, y, f, w, U]);
        }
        cache.forEach(([x, y, f, w, U]) => {
          let col = colN;
          if (f) {
            if (shade === 'pay') { const t = Umax > Umin ? (U - Umin) / (Umax - Umin) : 1; col = ui.mixArr(surf, coop, .25 + .75 * t); }
            else col = w ? colW : colF;
          }
          ctx.fillStyle = `rgb(${col.join(',')})`; ctx.fillRect(x, y, step + .5, step + .5);
          if (f && w && shade === 'pay') { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x + 1, y + 1, 1, 1); }
        });
      } else if (evo) {
        const vals = evo.res.map(r => r.U); const lo = Math.min(...vals), hi = Math.max(...vals);
        const R = 230 * evo.h * 1.05;
        evo.res.forEach(r => {
          const [x, y] = toXY(r.e); const t = hi > lo ? (r.U - lo) / (hi - lo) : 1;
          const col = ui.mixArr(surf, coop, .1 + .9 * t);
          ctx.fillStyle = `rgb(${col.join(',')})`; ctx.beginPath(); ctx.arc(x, y, R * .55, 0, 7); ctx.fill();
        });
        legend.innerHTML = `<span>group payoff ${lo.toFixed(2)}</span><span style="flex:1;max-width:160px;height:10px;border-radius:5px;background:linear-gradient(90deg,rgb(${ui.mixArr(surf, coop, .1).join(',')}),${coop})"></span><span>${hi.toFixed(2)}</span>`;
      } else {
        legend.innerHTML = '<span>Press “Run evolutionary simulation” below the controls.</span>';
      }
      // outline
      ctx.strokeStyle = cs('--ink-3'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...V[0]); ctx.lineTo(...V[1]); ctx.lineTo(...V[2]); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = cs('--ink'); ctx.font = '12px ' + cs('--sans');
      ctx.textAlign = 'center'; ctx.fillText('Full endowment to player 1', V[0][0], V[0][1] - 12);
      ctx.fillText('to player 2', V[1][0] - 10, V[1][1] + 20); ctx.fillText('to player 3', V[2][0] + 10, V[2][1] + 20);
      const [cx, cy] = toXY([1 / 3, 1 / 3, 1 / 3]);
      ctx.strokeStyle = cs('--ink'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 6, cy - 6); ctx.lineTo(cx + 6, cy + 6); ctx.moveTo(cx + 6, cy - 6); ctx.lineTo(cx - 6, cy + 6); ctx.stroke();
      const [sx, sy] = toXY(sel);
      ctx.fillStyle = cs('--gold'); ctx.strokeStyle = cs('--ink'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, 7); ctx.fill(); ctx.stroke();
      if (shade !== 'evo') legend.innerHTML = `<span><i style="background:rgb(${colF.join(',')});height:10px"></i>full cooperation feasible (Grim is an SPE)</span>${wsls ? `<span><i style="background:rgb(${colW.join(',')});height:10px"></i>…and WSLS is an SPE</span>` : ''}<span><i style="background:rgb(${colN.join(',')});height:10px"></i>infeasible</span>`;
      // readout for selected point
      const csel = M.conditions(g, sel, st.delta, 'grim'), cw = M.conditions(g, sel, st.delta, 'wsls');
      const Ue = g.u(sel, [1, 1, 1]);
      const eqC = M.feasible(g, [1 / 3, 1 / 3, 1 / 3], st.delta);
      read.innerHTML = `<div class="readout"><b>Selected e = (${sel.map(v => v.toFixed(2)).join(', ')})</b><br>` +
        csel.map((x, i) => `P${i + 1}: ${x.active ? `${f3(x.lhs)} ${x.ok ? '≥' : '<'} ${f3(x.rhs)} ${x.ok ? '<span class="ok">✓</span>' : '<span class="no">✗ deviates</span>'} (needs δ ≥ ${f3(x.crit)})` : 'eᵢ = 0 (no condition)'}`).join('<br>') +
        `<br>Full cooperation: ${csel.every(x => x.ok) ? '<span class="ok">feasible</span>' : '<span class="no">infeasible</span>'} · WSLS: ${cw.every(x => x.ok) ? '<span class="ok">equilibrium</span>' : '<span class="no">not an equilibrium</span>'}<br>
        Payoffs under full cooperation: (${Array.from(Ue).map(v => v.toFixed(3)).join(', ')}), group ${Ue.reduce((a, b) => a + b, 0).toFixed(3)}<br>
        Equal endowments at this δ: ${eqC ? '<span class="ok">feasible</span>' : '<span class="no">infeasible</span>'} (need δ ≥ ${f3(M.criticalDelta(g, [1 / 3, 1 / 3, 1 / 3]))})</div>`;
    };
    cv.addEventListener('click', (ev) => {
      const r = cv.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width * Wd, y = (ev.clientY - r.top) / r.height * Hd;
      const e = toE(x, y); if (e.some(v => v < -0.02)) return;
      sel = e.map(v => Math.max(0, v)); const s = sel.reduce((a, b) => a + b, 0); sel = sel.map(v => v / s);
      draw();
    });
    let job = null;
    const runEvo = () => {
      if (job) { job.cancel(); job = null; evoBtn.textContent = 'Run evolutionary simulation'; return; }
      const g = game(); const pts = M.simplexGrid(evoStep); const res = [];
      evoBtn.textContent = 'Stop';
      job = ui.chunked(pts.length, (k) => {
        M.seed(1000 + k);
        const sim = M.Introspection({ game: g, e: pts[k], m: 2, eps: 0, s: 1000, kind: 'stochastic' });
        sim.step(evoN);
        res.push({ e: pts[k], U: Array.from(sim.avPi).reduce((a, b) => a + b, 0), coop: Array.from(sim.avCoop) });
        if (k % 5 === 0) { evo = { res: res.slice(), h: evoStep }; draw(); }
      }, p => { prog.firstChild.style.width = (p * 100) + '%'; }, () => { evo = { res, h: evoStep }; job = null; evoBtn.textContent = 'Run evolutionary simulation'; draw(); });
    };
    ui.onTheme(draw);
    build(); draw();
  };

  /* ---------- critical δ along e₁ (two players): Prop. 8 / Eq. (4) ---------- */
  W.deltaCurve = function (el, o) {
    const fr = ui.frame(el, 'Which split of the endowment needs the least patience?', 'interactive',
      'Two players. For each e₁ we compute the smallest δ for which full cooperation is feasible (Grim, solid) and for which WSLS is an equilibrium (dashed). The minimum of the solid curve is the maximally cooperative distribution e*.');
    let fam = o.fam || 'prod', r1 = o.r1 || 1.9, r2 = o.r2 || 1.3, q1 = 0.55, rr = 1.6, delta = o.delta || 0.3;
    const c = ui.ctrls(fr.body);
    ui.seg(c, [['prod', 'Different productivities'], ['benefit', 'Different benefits qᵢ']], fam, v => { fam = v; build(); draw(); });
    ui.slider(c, { label: 'Your δ (horizontal line)', min: 0, max: 1, step: .005, value: delta, dec: 3, oninput: v => { delta = v; draw(); } });
    const pc = ui.div(fr.body, 'ctrls');
    const build = () => {
      pc.innerHTML = '';
      if (fam === 'prod') {
        ui.slider(pc, { label: 'r₁', min: 1.01, max: 1.99, step: .01, value: r1, oninput: v => { r1 = v; draw(); } });
        ui.slider(pc, { label: 'r₂', min: 1.01, max: 1.99, step: .01, value: r2, oninput: v => { r2 = v; draw(); } });
      } else {
        ui.slider(pc, { label: 'q₁ (q₂ = 1 − q₁)', min: 0.01, max: .99, step: .01, value: q1, oninput: v => { q1 = v; draw(); } });
        ui.slider(pc, { label: 'r', min: 1.01, max: 1.99, step: .01, value: rr, oninput: v => { rr = v; draw(); } });
      }
    };
    const ch1 = ui.div(fr.body), ch2 = ui.div(fr.body), read = ui.div(fr.body, 'readout');
    const draw = () => {
      const g = fam === 'prod' ? M.gameProd([r1, r2]) : M.gameBenefit([q1, 1 - q1], rr);
      if (fam === 'benefit' && !(q1 < 1 / rr && 1 - q1 < 1 / rr)) {
        ch1.innerHTML = ''; ch2.innerHTML = '';
        read.innerHTML = `<span class="no">Not a social dilemma:</span> (IF) needs qᵢ &lt; 1/r = ${(1 / rr).toFixed(3)} for both players. With q₁ = ${q1.toFixed(2)}, player ${q1 >= 1 / rr ? 1 : 2} gains from contributing whatever the other does. Move the sliders.`;
        return;
      }
      const G = [], Wl = [], feasPts = [];
      for (let k = 1; k < 200; k++) {
        const e1 = k / 200, e = [e1, 1 - e1];
        const dg = M.criticalDelta(g, e, 'grim'), dw = M.criticalDelta(g, e, 'wsls');
        G.push([e1, Math.min(1.2, dg)]); Wl.push([e1, Math.min(1.2, dw)]);
      }
      const mc = M.maxCoop2(g);
      // feasible band at current delta
      const feas = G.filter(p => p[1] <= delta);
      const band = feas.length ? [{ x0: feas[0][0], x1: feas[feas.length - 1][0], color: 'var(--coop)', op: .14 }] : [];
      ui.lineChart(ch1, {
        w: 640, h: 260, xlim: [0, 1], ylim: [0, 1], xlabel: 'player 1\'s share of the endowment, e₁', ylabel: 'minimal δ needed', bands: band,
        series: [{ pts: G, color: 'var(--coop)', width: 3, label: 'full cooperation (Grim), Prop. 1' }, { pts: Wl, color: 'var(--p3)', width: 2, dash: '6 4', label: 'WSLS equilibrium, Prop. 9' }],
        hlines: [{ y: delta, color: 'var(--gold)', label: 'δ = ' + delta.toFixed(3) }],
        vlines: [{ x: 0.5, color: 'var(--ink-3)', dash: '2 4', label: 'equal' }],
        marks: [{ x: mc.e1, y: mc.dStar, color: 'var(--defect)', label: 'e*' }]
      });
      // efficiency chart: group payoff at full cooperation vs e1
      const Upts = []; for (let k = 0; k <= 100; k++) { const e1 = k / 100; Upts.push([e1, g.u([e1, 1 - e1], [1, 1]).reduce((a, b) => a + b, 0)]); }
      const Uy = Upts.map(p => p[1]);
      let best = null; feas.forEach(p => { const U = g.u([p[0], 1 - p[0]], [1, 1]).reduce((a, b) => a + b, 0); if (!best || U > best.U) best = { e1: p[0], U }; });
      ui.lineChart(ch2, {
        w: 640, h: 200, xlim: [0, 1], ylim: [Math.min(...Uy) * 0.95, Math.max(...Uy) * 1.03], xlabel: 'e₁', ylabel: 'group payoff if all cooperate', bands: band,
        series: [{ pts: Upts, color: 'var(--gold)', width: 3, label: 'U(e,1) = Σ uᵢ(e,1)' }],
        marks: best ? [{ x: best.e1, y: best.U, color: 'var(--coop)', label: 'best feasible' }] : []
      });
      const c_ = mc.c;
      const formula = fam === 'prod' ? `√[r₂(2−r₂) / r₁(2−r₁)] = √[${(r2 * (2 - r2)).toFixed(3)} / ${(r1 * (2 - r1)).toFixed(3)}]` : `√[c₁₂c₂₂ / c₁₁c₂₁]`;
      read.innerHTML = `Linear coefficients (u₁ = c₁₁x₁e₁ + c₁₂x₂e₂ + e₁, …): c₁₁ = ${f3(c_[0][0])}, c₁₂ = ${f3(c_[0][1])}, c₂₁ = ${f3(c_[1][0])}, c₂₂ = ${f3(c_[1][1])}<br>
        Prop. 8: δ*<sub>u</sub> = √(c₁₁c₂₂ / c₁₂c₂₁) = <b>${f3(mc.dStar)}</b> · e₁*/e₂* = ${formula} = <b>${f3(mc.ratio)}</b> → e₁* = <b>${f3(mc.e1)}</b><br>
        Equal split needs δ ≥ ${f3(M.criticalDelta(g, [.5, .5]))}; extremes (e₁ → 0 or 1) need δ → ${f3(Math.min(G[0][1], 1))}+ / ${f3(Math.min(G[G.length - 1][1], 1))}+ (never feasible at the corners, Prop. 3).<br>
        WSLS needs δ/(1+δ) ≥ δ*<sub>u</sub>, i.e. δ ≥ ${f3(mc.dStarWSLS)} at the same e* (Prop. 10.4).<br>
        ${feas.length ? `At δ = ${f3(delta)} cooperation is feasible for e₁ ∈ [${feas[0][0].toFixed(3)}, ${feas[feas.length - 1][0].toFixed(3)}]; the welfare-maximising feasible split is e₁ = ${best.e1.toFixed(3)} (group payoff ${best.U.toFixed(3)}).` : `At δ = ${f3(delta)} no split makes cooperation feasible.`}`;
    };
    build(); draw();
  };
})();
