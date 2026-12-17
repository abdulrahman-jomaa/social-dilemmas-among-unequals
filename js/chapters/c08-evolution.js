/* Chapter 8 — Evolutionary analysis */
SDU.chapter({
  id: 'c08', part: 'II', partTitle: 'Part II — The paper', num: 8, title: 'Does cooperation evolve? (Figs. 2d–f, 3; ED 1–6)',
  summary: 'Introspection dynamics among memory-1 players and finite-state automata: Fig. 2d–f, Fig. 3, why WSLS (not Grim) matters (Props. 9–11), and Extended Data Figs. 1–6, all recomputed live.',
  intro: 'The equilibrium results say what is possible. Here players start as defectors and learn. You will recompute the paper\'s evolutionary figures and understand why the WSLS condition, rather than the Grim condition, predicts where cooperation evolves.',
  sections: [
    {
      id: 'setup', title: 'Setup of the simulations',
      refs: [['main', 3, '“players who respond only to the outcome of the last round”'], ['main', 5, 'Methods: evolutionary analysis'], ['main', 6, 'Parameters used for figures'], ['si', 19, 'SI §4.2']],
      body: String.raw`
<p>Main text p. 3 summarises: players respond only to the last round; they choose among finitely many contribution levels (e.g. all or nothing = C or D); they make errors with probability \(\varepsilon\); they adopt new strategies by comparing their payoff to that of a random alternative (introspection); the process is iterated for many steps and <b>average cooperation over time</b> is recorded.</p>
<table>
<tr><th>Figure</th><th>Game</th><th>Strategies</th><th>ε</th><th>s</th><th>δ</th><th>Method / length</th></tr>
<tr><td>2d–f</td><td>3 players, same games as 2a–c; grid \(e_i\in\{0,0.05,\dots,1\}\)</td><td>stochastic memory-1, \(X=\{0,1\}\)</td><td>0</td><td>1000</td><td>1</td><td>simulation, \(10^6\) steps</td></tr>
<tr><td>3</td><td>2 players, r = 1.6/1.6 or 1.9/1.3; \(e_1\in\{0,0.05,\dots,1\}\)</td><td>pure memory-1, \(m=2,3,4\)</td><td>0.001</td><td>1000</td><td>1</td><td>simulation, ≥ \(2\times10^6\) steps</td></tr>
<tr><td>ED 1–4</td><td>2 players, the 5 treatments</td><td>16 pure memory-1</td><td>0.05</td><td>1000</td><td>1</td><td>exact (256 states) + single runs</td></tr>
<tr><td>ED 5</td><td>2 players, unequal benefits, r = 1.6</td><td>16 pure memory-1</td><td>0.05</td><td>1000</td><td>1</td><td>exact</td></tr>
<tr><td>ED 6</td><td>as Fig. 3</td><td>finite-state automata</td><td>0</td><td>1000</td><td>1</td><td>simulation, \(5\times10^6\) steps</td></tr>
<tr><td>4 (theory)</td><td>2 players, the 5 treatments</td><td>stochastic memory-1, \(X=\{0,1\}\)</td><td>0.001</td><td>1000</td><td>1</td><td>simulation</td></tr>
</table>
<div class="callout note"><div class="ct">The browser versions</div>
<p>The interactive figures below use the same models. Exact computations (16 strategies) are identical to the paper's method. Simulations use fewer steps than the paper so they run in seconds, so expect more noise; your Python reproduction should use the paper's step counts.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Which error rate is used for Extended Data Figs. 1–5?', o: ['0.05', '0.001', '0', '0.01'], a: 0 },
        { t: 'mcq', q: 'Which figure uses stochastic memory-1 strategies without errors?', o: ['Fig. 2d–f', 'Fig. 3', 'ED Fig. 2', 'ED Fig. 6'], a: 0 }
      ]
    },
    {
      id: 'fig2', title: 'Fig. 2d–f: evolution in the triangle',
      refs: [['main', 2, 'Fig. 2d–f'], ['main', 3, '“Our numerical findings parallel the previous equilibrium results”'], ['main', 6, 'Parameters']],
      body: String.raw`
<p>For every endowment distribution on a 0.05 grid (231 points), the paper runs introspection dynamics for \(10^6\) steps and colours the point by the <b>group payoff</b> averaged over the run. Findings (main p. 3):</p>
<ul>
<li>cooperation cannot evolve if one player receives almost all the endowment (all corners);</li>
<li>(d) linear symmetric: cooperation is most likely with equal endowments;</li>
<li>(e) asymmetric and (f) nonlinear: <b>unequal</b> endowments give more cooperation and higher payoffs.</li>
</ul>
<p>Switch the triangle below to “Evolution (Fig. 2d–f)” and run a reduced grid. Then compare with the feasible region (blue) and the WSLS overlay.</p>
<div data-w="triangle" data-o='{"preset":"b"}'></div>
<div class="callout warn"><div class="ct">Reproduction details</div>
<ul>
<li>Three players, \(X=\{0,1\}\): states are the \(2^3=8\) outcomes; a stochastic memory-1 strategy has 8 cooperation probabilities (plus \(p_0\), irrelevant at δ = 1). Mutants are drawn uniformly from \([0,1]^8\) (for \(m\) levels: uniform on the simplex, as in <code>getrandomstrategy</code>).</li>
<li>With no errors, the Markov chain may not be ergodic for some pairs (e.g. pure-like strategies); stochastic random strategies make this a measure-zero problem, but guard your eigenvector solver.</li>
<li>Colour = group payoff \(\sum_i\pi_i\) averaged over time (range 1 to 1.6/2.4 in the legends).</li>
</ul></div>
`,
      quiz: [
        { t: 'mcq', q: 'In Fig. 2d–f, what does the colour of each point represent?', o: ['Group payoff averaged over 10⁶ time steps', 'Whether WSLS is an equilibrium', 'The critical δ', 'Frequency of Grim'], a: 0 },
        { t: 'num', q: 'How many endowment distributions (e₁, e₂, e₃) lie on the grid eᵢ ∈ {0, 0.05, …, 1} with Σ eᵢ = 1?', a: 231, tol: 0.5, hint: 'Number of ways to write 20 as an ordered sum of 3 non-negative integers.', show: 'C(22, 2) = 231' }
      ]
    },
    {
      id: 'fig3', title: 'Fig. 3: equal endowments do not maximise contributions',
      refs: [['main', 3, 'Fig. 3'], ['main', 6, 'Fig. 3 parameters']],
      body: String.raw`
<p>Two players, player 1's share \(e_1\) varies on a 0.05 grid. Productivities as in the experiment: (a) \(r_1=r_2=1.6\); (b) \(r_1=1.9\), \(r_2=1.3\). Contribution levels \(X_1=\{0,1\}\), \(X_2=\{0,\tfrac12,1\}\), \(X_3=\{0,\tfrac13,\tfrac23,1\}\).</p>
<ul>
<li>(a) equal productivities: cooperation peaks at \(e_1=\tfrac12\) and collapses toward the edges;</li>
<li>(b) unequal productivities: the peak moves right, close to the maximally cooperative \(e_1^*\approx0.686\) of eq. (4) (vertical line).</li>
</ul>
<div data-w="fig3"></div>
<div class="callout warn"><div class="ct">Reader's note: what is “Total contributions”?</div>
<p>The y-axis label says “Total contributions”, but the curves start and end near 0.3 and peak around 0.9, values between 0 and 1. The consistent interpretation is the <b>mean relative contribution</b> \((x_1+x_2)/2\) over evolutionary time (an absolute total \(e_1x_1+e_2x_2\) gives a different shape at the edges). The exact \(m=2\) curve computed here with that definition matches the published endpoints. State your interpretation explicitly in your report.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Where is the maximum of Fig. 3b (unequal productivities)?', o: ['Around e₁ ≈ 0.7', 'At e₁ = 0.5', 'At e₁ = 1', 'Around e₁ ≈ 0.3'], a: 0 },
        { t: 'tf', q: 'For equal productivities, Fig. 3a shows the most cooperation at equal endowments, for all three sets of contribution levels.', a: true }
      ]
    },
    {
      id: 'wsls', title: 'Why WSLS, not Grim: Proposition 9',
      refs: [['main', 3, '“cooperation evolves if the strategy WSLS is an equilibrium”'], ['si', 21, 'SI §4.4, Prop. 9, eq. (28)'], ['si', 40, 'Proof of Prop. 9']],
      body: String.raw`
<p>With errors, a group of Grim players loses cooperation forever after one mistake, so Grim cannot sustain cooperation “in the presence of noise”. Simulations show cooperation emerges when <b>WSLS</b> becomes predominant. The paper's general WSLS: contribute fully in the first round, or if all players with positive endowment made the <b>same relative contribution</b> last round; otherwise contribute nothing. After an error: one round of mutual defection, then back to cooperation.</p>
<div class="callout key"><div class="ct">Proposition 9 (SI p. 21)</div>
<p>All players using WSLS is a subgame-perfect equilibrium iff, for all \(i\) with \(e_i>0\),
\[\delta\Big(u_i(e,\mathbf1)-u_i(e,\mathbf0)\Big)\;\ge\;u_i(e,\mathbf1_{-i})-u_i(e,\mathbf1).\]</p>
<p>No restriction on deviations: holds against longer memories and continuous contributions too.</p></div>
<p>Compare with Grim (Prop. 1): the left side has \(u_i(\mathbf1)\) instead of \(u_i(\mathbf1_{-i})\). Since \(u_i(\mathbf1)<u_i(\mathbf1_{-i})\) (IF), the WSLS condition is <b>strictly harder</b>: \(E^W_u(\delta)\subsetneq E_u(\delta)\). Why? WSLS punishes for only one round, after which the deviator returns to \(u_i(\mathbf1)\): the punishment is the loss \(u_i(\mathbf1)-u_i(\mathbf0)\) for one round.</p>
<div class="steps" data-title="Derivation of eq. (28)">
  <div class="step">Resident payoff on the cooperative path: \(\pi_R=u_i(\mathbf1)\).</div>
  <div class="step">Best one-shot deviation: contribute nothing today → \(u_i(\mathbf1_{-i})\); tomorrow everyone defects (outcomes differed) → \(u_i(\mathbf0)\); then everyone returns to cooperation → \(u_i(\mathbf1)\) forever.</div>
  <div class="step">\(\pi_M=(1-\delta)u_i(\mathbf1_{-i})+\delta\big[(1-\delta)u_i(\mathbf0)+\delta u_i(\mathbf1)\big]\).</div>
  <div class="step">\(\pi_R\ge\pi_M\iff(1-\delta^2)u_i(\mathbf1)\ge(1-\delta)u_i(\mathbf1_{-i})+\delta(1-\delta)u_i(\mathbf0)\); divide by \((1-\delta)\): \((1+\delta)u_i(\mathbf1)\ge u_i(\mathbf1_{-i})+\delta u_i(\mathbf0)\), which is eq. (28).</div>
  <div class="step">Off-path histories (punishment round): complying gives \((1-\delta)u_i(\mathbf0)+\delta u_i(\mathbf1)\); contributing instead delays the return by a round: at most \((1-\delta^2)u_i(\mathbf0)+\delta^2u_i(\mathbf1)\). Complying is better iff \(u_i(\mathbf1)\ge u_i(\mathbf0)\), weaker than (28).</div>
</div>
<h2>The experiment's treatments at δ = 1</h2>
<table>
<tr><th>Treatment</th><th>Grim feasible?</th><th>WSLS equilibrium?</th><th>Cooperation evolves?</th></tr>
<tr><td>(1) 50/50, r 1.6/1.6</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>(2) 75/25, r 1.6/1.6</td><td>yes</td><td><b>no</b>: player 1: \(u(\mathbf1)-u(\mathbf0)=0.05<0.15=u(\mathbf1_{-1})-u(\mathbf1)\)</td><td>no</td></tr>
<tr><td>(3) 50/50, r 1.9/1.3</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>(4) 75/25, r 1.9/1.3</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>(5) 25/75, r 1.9/1.3</td><td><b>no</b>: player 2 has \(u(\mathbf1)=0.725<0.75=u(\mathbf0)\)</td><td>no</td><td>no</td></tr>
</table>
<p>This table <b>is</b> the theoretical prediction tested by the experiment (see ED Fig. 3).</p>
`,
      quiz: [
        { t: 'num', q: 'Treatment 1 (e = ½, r = 1.6). Minimal δ for WSLS to be an equilibrium?', a: 0.3333, tol: 0.002, hint: 'u(1) = 0.8, u(0) = 0.5, u(1₋ᵢ) = 0.9.', show: '(0.9−0.8)/(0.8−0.5) = 1/3', e: 'Compare Grim: 0.25. WSLS needs more patience.' },
        { t: 'mcq', q: 'Why is the WSLS condition stricter than the Grim condition?', o: ['WSLS punishes a deviation for only one round', 'WSLS never punishes', 'WSLS uses more memory', 'WSLS cooperates after DD'], a: 0 },
        { t: 'tf', q: 'In treatment (2), full cooperation is feasible (Grim) at δ = 1, yet cooperation does not evolve.', a: true, e: 'Grim is an equilibrium but WSLS is not; with errors, Grim cannot sustain cooperation, so the relevant condition fails.' }
      ]
    },
    {
      id: 'prop1011', title: 'Props. 10 & 11: properties of the WSLS region',
      refs: [['si', 22, 'Prop. 10'], ['si', 23, 'Prop. 11'], ['si', 41, 'Proofs of Props. 10, 11']],
      body: String.raw`
<div class="callout key"><div class="ct">Proposition 10 (SI p. 22)</div>
<ol>
<li>Monotonic: \(\delta<\delta'\Rightarrow E^W_u(\delta)\subset E^W_u(\delta')\).</li>
<li>Linear symmetric games: if \(E^W_u(\delta)\ne\emptyset\) then equal endowments \(\in E^W_u(\delta)\).</li>
<li>Asymmetric games: there are cases with \(E^W_u(\delta)\ne\emptyset\) but equal endowments \(\notin E^W_u(\delta)\) (example: \(r=(1.1,1.5,2.9)\), \(\delta=0.5\): equal fails, \(e=(0,\tfrac15,\tfrac45)\) works).</li>
<li>Two-player linear games: if \(E^W_u(\delta)\ne\emptyset\), then the maximally cooperative \(e^*\) of Prop. 8 is in it.</li>
</ol></div>
<p>So every qualitative statement about Grim carries over to WSLS. Part 4 is remarkable: the <b>same</b> ratio \(e_1/e_2=\sqrt{c_{12}c_{22}/(c_{11}c_{21})}\) is optimal for WSLS (with minimal \(\delta\) solving \(\frac{\delta}{1+\delta}=\sqrt{\frac{c_{11}c_{22}}{c_{12}c_{21}}}\)), which explains why Fig. 3's peak sits at eq. (4).</p>
<div class="callout key"><div class="ct">Proposition 11 (SI p. 23)</div>
<p>If (28) holds <b>strictly</b> and all \(e_i>0\), there is \(\varepsilon_0>0\) such that WSLS is evolutionarily stable for all \(0<\varepsilon<\varepsilon_0\).</p></div>
`,
      quiz: [
        { t: 'num', q: 'r = (1.9, 1.3). Minimal δ for WSLS (Prop. 10.4): δ/(1+δ) = 0.168. Solve for δ (3 decimals).', a: 0.2022, tol: 0.002, show: 'δ = 0.168/(1−0.168) ≈ 0.202' },
        { t: 'tf', q: 'The endowment ratio that minimises the δ needed for WSLS differs from eq. (4).', a: false, e: 'Prop. 10.4: it is the same ratio.' }
      ]
    },
    {
      id: 'ed12', title: 'ED Figs. 1 & 2: trajectories and invariant distributions',
      refs: [['main', 8, 'ED Fig. 1'], ['main', 9, 'ED Fig. 2'], ['si', 20, 'SI §4.3']],
      body: String.raw`
<p><b>ED Fig. 1</b>: for the five treatments, five single runs of introspection dynamics (top) and the <b>expected</b> trajectory \(y(t)=y(0)W^t\) from ALLD–ALLD (bottom), 500 time steps. Substantial cooperation in (1), (3), (4) only. Single runs oscillate: cooperation is reached, lost by chance, regained.</p>
<div data-w="ed1"></div>
<p><b>ED Fig. 2</b>: the invariant distribution over all \(16\times16\) strategy pairs (log colour scale). In (1), (3), (4) the mass concentrates on WSLS–WSLS (the square at the crossing of the dotted lines, strategy 1001). In (2), (5) there is no unique equilibrium and most strategies defect.</p>
<div data-w="ed2"></div>
<div class="callout note"><div class="ct">Selection strength is relative</div>
<p>The ED Fig. 2 caption notes that the <b>low-endowment</b> player's marginal distribution is more uniform. Their payoffs scale with their endowment (0.25 instead of 0.5), so payoff differences are smaller and, at fixed \(s\), selection on them is effectively weaker.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'In ED Fig. 2, which strategy pair dominates under full equality?', o: ['WSLS vs WSLS (1001, 1001)', 'TFT vs TFT', 'ALLD vs ALLD', 'Grim vs Grim'], a: 0 },
        { t: 'mcq', q: 'Why is the low-endowment player\'s strategy distribution more uniform in ED Fig. 2b,e?', o: ['Their payoff differences are smaller, so selection is effectively weaker', 'They have a higher error rate', 'They update less often', 'They use stochastic strategies'], a: 0 }
      ]
    },
    {
      id: 'ed3', title: 'ED Fig. 3: an equilibrium analysis explains the treatments',
      refs: [['main', 10, 'ED Fig. 3']],
      body: String.raw`
<p>Vary player 1's endowment (x-axis) and player 1's productivity \(r_1\) (y-axis, with \(r_2=r_1\) in the top row and \(r_2=1.3\) in the bottom row). Shade by total contributions and by each player's WSLS frequency in the invariant distribution. Overlay: the region where <b>WSLS</b> is an equilibrium (dashed) and where <b>Grim</b> is (dotted). Coloured symbols: treatments 1–5.</p>
<ul>
<li>High cooperation evolves exactly inside the WSLS region (not the larger Grim region).</li>
<li>(a–c) equal productivities: (1) inside, (2) outside.</li>
<li>(d–f) unequal productivities: only (5) outside.</li>
</ul>
<div data-w="ed3"></div>
`,
      quiz: [
        { t: 'mcq', q: 'Which treatments lie inside the WSLS region in ED Fig. 3?', o: ['1, 3, 4', '1, 2, 3', '3, 4, 5', 'All five'], a: 0 }
      ]
    },
    {
      id: 'ed4', title: 'ED Fig. 4: robustness to δ, s and ε',
      refs: [['main', 11, 'ED Fig. 4'], ['si', 20, '32 strategies when δ < 1']],
      body: String.raw`
<p>Total payoff \(\pi_1+\pi_2\) in the invariant distribution as a function of (a) the expected number of rounds \(1/(1-\delta)\) (1 to 1000; uses 32 strategies since the first move matters), (b) the selection strength \(s\) (1 to 10 000), (c) the error rate \(\varepsilon\) (0.0005 to 0.5). Other parameters as in ED 1–2 (\(\delta=1\), \(s=1000\), \(\varepsilon=0.05\)).</p>
<p>Quantitative values change, but the <b>ordering</b> of the five treatments is the same everywhere: aligned (4) highest, then (1) and (3), with (2) and (5) lowest. With very few rounds or very weak selection all treatments converge.</p>
<div data-w="ed4"></div>
`,
      quiz: [
        { t: 'tf', q: 'ED Fig. 4 shows that the ranking of treatments depends strongly on the error rate.', a: false, e: 'The qualitative ordering is the same across all scenarios.' },
        { t: 'num', q: 'Expected number of rounds 10 corresponds to which δ?', a: 0.9, tol: 0.0001 }
      ]
    },
    {
      id: 'ed5', title: 'ED Fig. 5: unequal benefits',
      refs: [['main', 12, 'ED Fig. 5'], ['main', 6, 'eq. (6), r = 1.6']],
      body: String.raw`
<p>Two players, common \(r=1.6\), player 1 gets share \(q_1\) of the public good, player 2 gets \(1-q_1\). Axes: \(e_1\) and \(q_1\in[0.25,0.75]\). The game is a social dilemma only if \(q_ir<1\) for both, i.e. \(q_1\in(0.375,0.625)\); outside, one player always wants to contribute (“No dilemma”). Inside, full cooperation evolves where WSLS is an equilibrium, and the best endowment shifts towards the player who benefits more.</p>
<div data-w="ed5"></div>
`,
      quiz: [
        { t: 'num', q: 'r = 1.6. Above which q₁ is there “no dilemma” for player 1?', a: 0.625, tol: 0.0005, show: '1/1.6 = 0.625' }
      ]
    },
    {
      id: 'fsa', title: 'ED Fig. 6: finite-state automata',
      refs: [['main', 6, 'Methods: finite-state automata'], ['main', 13, 'ED Fig. 6'], ['si', 23, 'SI §4.5'], ['si', 24, 'Mutations'], ['si', 25, 'Simulation results']],
      body: String.raw`
<p>Do the results depend on memory-1? The paper repeats Fig. 3 with strategies represented by <span class="g" data-g="fsa">finite-state automata</span> \(A=(\Omega,\lambda,\mu)\): states \(\Omega=\{\omega_1,\dots,\omega_k\}\), an action per state \(\lambda:\Omega\to X\), transitions \(\mu:\Omega\times X\to\Omega\) driven by the <b>co-player's</b> action; start in \(\omega_1\).</p>
<ul>
<li>Every pure memory-1 strategy (with \(p_0=1\)) is a 2-state automaton (SI eq. 30); ALLD, TFT, WSLS in ED Fig. 6a. Tit-for-two-Tats needs 3 states and is not memory-1.</li>
<li>Payoffs: deterministic play enters a cycle within \(k_1k_2\) rounds; payoff = average over the cycle (no discounting, no errors).</li>
<li>Mutations (van Veelen &amp; García): change an arrow (17.5%), change an action (17.5%), remove a state (35%), add a state (30%). Removing is more likely than adding to keep automata small.</li>
<li>Start: both ALLD; introspection with the Fermi rule; \(\varepsilon=0\) so that neutral mutants can drift; \(5\times10^6\) steps; \(e_1\in\{0,0.1,\dots,1\}\).</li>
</ul>
<div data-w="fsa"></div>
<p><b>Results</b>: cooperation is somewhat lower than with memory-1 (from ALLD, reaching TFT needs several consecutive mutations, easily undone by a state removal), but all qualitative results hold: peak at equal endowments for equal productivities, peak shifted towards the more productive player otherwise, close to eq. (4).</p>
`,
      quiz: [
        { t: 'mcq', q: 'Which mutation type is the most likely in the automata simulations?', o: ['Remove a state (35%)', 'Add a state (30%)', 'Change an arrow (17.5%)', 'Change an action (17.5%)'], a: 0, e: 'MATLAB: qRemove = 0.35, qAdd = 0.3, qAction = qArrow = 0.175 (SI p. 48).' },
        { t: 'mcq', q: 'Why is cooperation lower with automata than with memory-1 strategies?', o: ['ALLD can only reach TFT through several elementary mutations, which removal mutations easily interrupt', 'Automata have errors', 'Selection is weaker', 'The game is different'], a: 0 },
        { t: 'num', q: 'Two automata with 3 and 4 states. At most how many rounds before play enters a cycle?', a: 12, tol: 0.1, show: 'k₁·k₂ = 12' }
      ]
    }
  ]
});
