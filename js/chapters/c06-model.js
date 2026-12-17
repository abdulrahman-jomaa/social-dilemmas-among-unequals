/* Chapter 6 — The general model */
SDU.chapter({
  id: 'c06', part: 'II', partTitle: 'Part II — The paper', num: 6, title: 'The model: public goods games among unequals',
  summary: 'The general framework (SI §1): endowment and contribution vectors, the four properties C, PE, IF, OC, linearity and symmetry, the three example games and the repeated game.',
  intro: 'The paper\'s results hold for any public goods game satisfying four natural properties. This chapter sets up the framework exactly as in SI §1 and Methods, and introduces the three concrete games used for the figures.',
  sections: [
    {
      id: 'framework', title: 'Endowments, contributions, payoffs',
      refs: [['main', 5, 'Methods: general modelling framework'], ['si', 3, 'SI §1.1']],
      body: String.raw`
<ul>
  <li>Group of \(n\ge2\) players. Endowment vector \(e=(e_1,\dots,e_n)\), \(e_i\ge0\), normalised \(\sum_ie_i=1\) (“without loss of generality”). Equal endowments: \(e=(1/n,\dots,1/n)\). Endowments can be read as regular income or free time.</li>
  <li>Contribution vector \(x=(x_1,\dots,x_n)\), \(x_i\in[0,1]\): the <span class="g" data-g="relative contribution">relative contribution</span>. Absolute contribution: \(e_ix_i\).</li>
  <li>Shorthands: \(x=\mathbf 1\) (all contribute fully), \(x=\mathbf 0\) (nobody contributes), \(\mathbf 1_{-i}\) (all but \(i\) contribute fully, \(i\) contributes 0). Order: \(x\ge x'\) iff \(x_i\ge x'_i\) for all \(i\).</li>
  <li>Payoff function \(u(e,x)\in\mathbb R^n\); it may also depend on players' characteristics (productivity, benefit). Normalisation: \(u_i(e,\mathbf 0)=e_i\) (no contributions → keep your endowment).</li>
  <li>Group payoff \(U(e,x)=\sum_iu_i(e,x)\); in particular \(U(e,\mathbf0)=1\).</li>
</ul>
<div class="callout key"><div class="ct">Why normalise \(\sum e_i=1\)?</div>
<p>It makes endowment distributions comparable: redistributing endowments keeps the total fixed, and the set of all distributions is the simplex (the triangle of Fig. 2 for \(n=3\), the interval \(e_1\in[0,1]\) for \(n=2\)). The experiment used 100 tokens, i.e. the same thing in different units.</p></div>
`,
      quiz: [
        { t: 'num', q: 'What is the group payoff U(e, 0) when nobody contributes?', a: 1, tol: 0.0001, show: 'Σ eᵢ = 1' },
        { t: 'mcq', q: 'Endowment e = (0.6, 0.4), contributions x = (0.5, 1). Absolute contribution of player 1?', o: ['0.3', '0.5', '0.6', '0.2'], a: 0 }
      ]
    },
    {
      id: 'props', title: 'The four properties (C), (PE), (IF), (OC)',
      refs: [['si', 4, 'Formal definitions'], ['main', 5, 'Methods: four conditions']],
      body: String.raw`
<p>Formal definitions (SI p. 4). Let \(x,x'\) be contribution vectors.</p>
<dl>
<dt><b>(C) Continuity</b></dt><dd>\(u(e,x)\) is continuous in \(e\) and \(x\). Technical; needed for Prop. 3 (extreme inequality) and Prop. 2 (Brouwer).</dd>
<dt><b>(PE) Positive externalities</b></dt><dd>If \(x_i=x'_i\) and \(x_j\ge x'_j\) for all \(j\ne i\), then \(u_i(e,x)\ge u_i(e,x')\), with <b>strict</b> inequality iff some co-player \(j\) has \(e_j>0\) and \(x_j>x'_j\).</dd>
<dt><b>(IF) Incentive to free-ride</b></dt><dd>If \(x_i< x'_i\) and \(x_j=x'_j\) for all \(j\neq i\), then \(u_i(e,x)\ge u_i(e,x')\), strict iff \(e_i>0\).</dd>
<dt><b>(OC) Optimality of cooperation</b></dt><dd>If \(x\ge x'\) then \(U(e,x)\ge U(e,x')\), strict iff some \(i\) with \(e_i>0\) has \(x_i>x'_i\).</dd>
</dl>
<p>(PE), (IF) and (OC) generalise the classic definition of cooperation in symmetric one-shot dilemmas (Kerr et al. 2004) to asymmetric games with continuous contributions. Under (IF), the one-shot game's unique Nash equilibrium is \(x=\mathbf 0\).</p>
<div data-w="propChecker" data-o='{"fam":"prod"}'></div>
<div class="callout note"><div class="ct">The “strict iff” clauses matter</div>
<p>A player with zero endowment cannot change anything by changing \(x_i\); the strictness clauses take care of this. This is why many results say “for all players \(i\) with \(e_i>0\)”.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Which property is used to show that the best one-shot deviation from full cooperation is to contribute nothing?', o: ['(IF)', '(PE)', '(OC)', '(C)'], a: 0 },
        { t: 'mcq', q: 'Which property guarantees U(e, 1) > U(e, 0)?', o: ['(OC)', '(PE)', '(IF)', '(C)'], a: 0 },
        { t: 'tf', q: '(PE) says my payoff strictly increases if a co-player with zero endowment contributes more.', a: false, e: 'Strict only if the co-player has positive endowment; with e_j = 0 nothing changes.' }
      ]
    },
    {
      id: 'linsym', title: 'Linearity and symmetry',
      refs: [['si', 4, 'SI eq. (1): linear games'], ['si', 5, 'SI eq. (2): symmetry'], ['si', 11, 'SI eq. (7): linear & symmetric'], ['main', 5, 'Methods: classification']],
      body: String.raw`
<h2>Linear games</h2>
<div class="eq">\[u_i(e,x) = \sum_{j=1}^n c_{ij}\,x_je_j + e_i.\]<span class="eqn">SI (1)</span></div>
<p>\(c_{ij}\): effect of \(j\)'s absolute contribution on \(i\)'s payoff. The properties translate into sign conditions: (PE) \(\Leftrightarrow c_{ij}>0\) for \(j\neq i\); (IF) \(\Leftrightarrow c_{ii}<0\); (OC) \(\Leftrightarrow \sum_i c_{ij}>0\) for each \(j\) (column sums positive); (C) automatic.</p>
<h2>Symmetric games</h2>
<p>For a permutation \(\sigma\), \(e_\sigma=(e_{\sigma(1)},\dots,e_{\sigma(n)})\) and similarly \(x_\sigma\). The game is symmetric if</p>
<div class="eq">\[u_i(e,x)=u_{\sigma(i)}(e_\sigma,x_\sigma)\quad\text{for all }e,x,\sigma.\]<span class="eqn">SI (2)</span></div>
<p>Players differ only by endowment and contribution; swapping roles swaps payoffs. Then \(U(e,x)=U(e_\sigma,x_\sigma)\).</p>
<h2>Linear and symmetric</h2>
<p>A linear game is symmetric iff</p>
<div class="eq">\[u_i(e,x) = c_1\sum_{j\ne i}x_je_j - c_2x_ie_i + e_i,\]<span class="eqn">SI (7)</span></div>
<p>with (PE) \(c_1>0\), (IF) \(c_2>0\), (OC) \((n-1)c_1-c_2>0\). The textbook PGG is \(c_1=r/n\), \(c_2=1-r/n\).</p>
<div class="callout exam"><div class="ct">Check the (OC) condition for the textbook PGG</div>
<p>\((n-1)\tfrac rn-(1-\tfrac rn) = r-1>0\iff r>1\). And (IF): \(c_2>0\iff r<n\). Together: \(1<r<n\).</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'For eq. (1) with productivities, what is \\(c_{ii}\\)?', o: ['\\(r_i/n - 1\\)', '\\(r_i/n\\)', '\\(1 - r_i/n\\)', '\\(-r_i\\)'], a: 0 },
        { t: 'num', q: 'Symmetric linear game with n = 3, c₁ = 0.5. What is the largest c₂ for which (OC) holds?', a: 1, tol: 0.0001, show: '(n−1)c₁ − c₂ > 0 → c₂ < 1' },
        { t: 'tf', q: 'The column-sum condition Σᵢ c_ij > 0 is the linear form of (OC).', a: true }
      ]
    },
    {
      id: 'games', title: 'The three example games (eqs. 1, 5, 6)',
      refs: [['main', 1, 'eq. (1)'], ['main', 6, 'eqs. (5), (6)'], ['si', 11, 'SI eq. (10)'], ['si', 14, 'SI eq. (13): benefits'], ['si', 15, 'SI eq. (16): nonlinear']],
      body: String.raw`
<h2>(i) Unequal productivities — asymmetric, linear</h2>
<div class="eq">\[u_i(e,x)=\frac1n\sum_jr_jx_je_j+(1-x_i)e_i,\qquad 1<r_j<n.\]<span class="eqn">main (1) = SI (10)</span></div>
<p>(IF) and (OC) hold iff \(1<r_j<n\); then (PE) holds automatically. Symmetric iff all \(r_j\) equal.</p>
<h2>(ii) Unequal benefits — asymmetric, linear</h2>
<div class="eq">\[u_i(e,x)=q_i\,r\sum_jx_je_j+(1-x_i)e_i,\qquad \textstyle\sum_iq_i=1.\]<span class="eqn">main (6) = SI (13)</span></div>
<p>Common productivity \(r\) (\(1<r<n\)); \(q_i\) = player \(i\)'s share of the public good. (PE) needs \(q_i>0\); (IF) needs \(q_i<1/r\). If \(q_ir>1\), player \(i\) gains from contributing even alone: no dilemma (the hatched areas “No dilemma” in ED Fig. 5).</p>
<h2>(iii) Top-two bonus — symmetric, nonlinear</h2>
<div class="eq">\[u_i(e,x)=c_1\max_{j\ne k}\big(e_jx_j+e_kx_k\big)+c_2\sum_{j=1}^ne_jx_j+(1-x_i)e_i.\]<span class="eqn">SI (16)</span></div>
<p>The two largest absolute contributions get extra weight \(c_1\). Fig. 2c uses \(n=3\), \(c_1=\tfrac12\), \(c_2=\tfrac13\) (main eq. 5). (IF) requires \(c_1+c_2<1\); (OC) requires \(c_2>1/n\). Piecewise linear, nonlinear for \(n\ge3\).</p>
<div data-w="propChecker" data-o='{"fam":"nonlin"}'></div>
<div class="callout warn"><div class="ct">Reader's note: (OC) is only weak at c₂ = 1/3, n = 3</div>
<p>With \(c_2=\tfrac13=\tfrac1n\), a contribution by a player who is <em>not</em> among the top two raises the group payoff by \(nc_2-1=0\): the group payoff does not strictly increase. So (OC) as defined (strict) holds only weakly for Fig. 2c's parameters. The feasibility analysis is unaffected (the conditions are the same), but if your code checks (OC) strictly it will report a violation. The checker above shows this.</p></div>
`,
      quiz: [
        { t: 'num', q: 'Unequal-benefits game with r = 1.5. Largest qᵢ for which player i still faces a dilemma (IF)?', a: 0.6667, tol: 0.002, show: '1/r = 2/3' },
        { t: 'num', q: 'Nonlinear game n = 3, c₁ = ½, c₂ = ⅓, e = (⅓, ⅓, ⅓), all contribute fully. Payoff of each player?', a: 0.6667, tol: 0.002, hint: 'Top two absolute contributions sum to 2/3; total is 1.', show: '½·⅔ + ⅓·1 = ⅔' },
        { t: 'mcq', q: 'In ED Fig. 5 some regions are labelled “No dilemma”. Why?', o: ['A player\'s share q is so large that contributing pays even alone', 'Endowments are equal', 'δ is too small', 'WSLS is not an equilibrium'], a: 0 }
      ]
    },
    {
      id: 'flow', title: 'Watch the game: contributions, multipliers, shares',
      refs: [['main', 1, 'Fig. 1'], ['si', 54, 'Instructions, Example A']],
      body: String.raw`
<p>Use the animation to build intuition for eq. (1). Try the presets:</p>
<ul>
  <li><b>Fig. 1b</b>: richer players put more absolute tokens in, but everybody receives the same share back. The rich face a larger absolute temptation to withhold.</li>
  <li><b>Fig. 1c</b>: same endowments, different multipliers. The least productive player gets the least back from their own contribution (\(r_3/n\)), so they have the largest temptation.</li>
  <li><b>Aligned (4) vs misaligned (5)</b>: same productivities, endowments swapped. Group payoff at full cooperation: \((1.9\cdot75+1.3\cdot25)/100 = 1.75\) vs \((1.9\cdot25+1.3\cdot75)/100=1.45\) per token of endowment.</li>
</ul>
<div data-w="pggFlow" data-o='{"preset":"t4"}'></div>
`,
      quiz: [
        { t: 'num', q: 'Misaligned inequality (e = 25/75, r = 1.9/1.3), both contribute fully. Each player\'s payoff in tokens?', a: 72.5, tol: 0.01, show: '(47.5 + 97.5)/2 = 72.5' },
        { t: 'reveal', q: 'In misaligned inequality with full cooperation, who earns less than their endowment, and why is this a problem for reciprocity?', e: 'Player 2 (endowment 75) earns 72.5 < 75: they would be better off if nobody contributed at all. Full cooperation is not even Pareto-better than full defection for them, so the threat of returning to mutual defection cannot discipline them. Cooperation cannot be an equilibrium.' }
      ]
    },
    {
      id: 'repeated', title: 'The repeated game',
      refs: [['si', 5, 'SI §1.2'], ['main', 5, 'Methods: strategies and payoffs']],
      body: String.raw`
<ul>
  <li>After each round another round occurs with probability \(\delta\in(0,1)\); expected number of rounds \(1/(1-\delta)\).</li>
  <li>Endowments \(e_i\) are the same every round (a regular income, not accumulated wealth); contributions may change.</li>
  <li>A <b>strategy</b> maps the endowments and all past contribution vectors to the next contribution.</li>
  <li>Payoff \(\pi_i=(1-\delta)\sum_t\delta^tu_i(e,x(t))\) (SI eq. 3), or the limit average (SI eq. 4) for \(\delta\to1\).</li>
</ul>
<div class="callout note"><div class="ct">Endowments are not accumulated</div>
<p>In the model and the experiment, income does not carry over between rounds. Gächter et al. (2017), cited in the intro, show that if it did, inequality would grow over time and could disfavour cooperators.</p></div>
<h2>Full cooperation is “feasible”</h2>
<p>Definition: for a given \(u\), \(\delta\) and \(e\), <span class="g" data-g="feasible">full cooperation is feasible</span> if there is a subgame-perfect equilibrium in which all players contribute their full endowment in every round. The set of such endowments is</p>
<div class="eq">\[E_u(\delta)=\{e : \text{full cooperation is feasible for } e\}.\]<span class="eqn">SI (5)</span></div>
<p>The blue areas of Fig. 2a–c are exactly \(E_u(\delta)\). The next chapter characterises this set.</p>
`,
      quiz: [
        { t: 'tf', q: 'In the model, a player\'s payoff in round t becomes their endowment in round t+1.', a: false },
        { t: 'mcq', q: 'In Fig. 2a–c, the blue regions show…', o: ['The set E_u(δ) of endowment distributions where full cooperation is feasible', 'Where WSLS evolves', 'Group payoffs in simulations', 'Where the game is a social dilemma'], a: 0 }
      ]
    }
  ]
});
