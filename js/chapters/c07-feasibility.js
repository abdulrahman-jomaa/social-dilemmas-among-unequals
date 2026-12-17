/* Chapter 7 — Equilibrium analysis: when is cooperation feasible? */
SDU.chapter({
  id: 'c07', part: 'II', partTitle: 'Part II — The paper', num: 7, title: 'When is cooperation feasible? (Props. 1–8)',
  summary: 'The equilibrium analysis of SI §3: Grim characterises feasibility, extreme inequality kills cooperation, equal endowments are optimal only in linear symmetric games, the twofold advantage, and the maximally cooperative endowment distribution.',
  intro: 'This is the theoretical heart of the paper. Everything follows from one inequality per player (Proposition 1). Work through each proposition with the interactive triangle, and do the exercises by hand: they are typical exam questions.',
  sections: [
    {
      id: 'prop1', title: 'Proposition 1: feasibility ⇔ Grim is an equilibrium',
      refs: [['main', 2, 'eq. (2)'], ['main', 5, 'Methods: (i) ⇔ (ii) ⇔ (iii)'], ['si', 10, 'Prop. 1, eq. (6)'], ['si', 37, 'Proof']],
      body: String.raw`
<div class="callout key"><div class="ct">Proposition 1 (SI p. 10)</div>
<p>For a public goods game \(u\), \(\delta<1\) and endowments \(e\), the following are equivalent:</p>
<ol>
<li>\(e\in E_u(\delta)\) (full cooperation is feasible);</li>
<li>for all players \(i\) with \(e_i>0\):
\[\delta\Big(u_i(e,\mathbf 1_{-i})-u_i(e,\mathbf 0)\Big)\;\ge\;u_i(e,\mathbf 1_{-i})-u_i(e,\mathbf 1);\]</li>
<li>all players using Grim is a subgame-perfect equilibrium.</li>
</ol></div>
<p>Read the inequality as <b>future loss ≥ present gain</b>:</p>
<ul>
  <li>right side: the <b>temptation</b> — what \(i\) gains today by free-riding while everyone else still cooperates;</li>
  <li>left side: the <b>punishment</b> — from tomorrow on, \(i\) gets \(u_i(\mathbf 0)\) instead of what they could have had if others kept contributing, weighted by \(\delta\).</li>
</ul>
<p>Rearranged: \(\delta\ge\delta_i:=\dfrac{u_i(\mathbf1_{-i})-u_i(\mathbf1)}{u_i(\mathbf1_{-i})-u_i(\mathbf0)}\) (the player's <span class="g" data-g="critical delta">critical continuation probability</span>); feasibility needs \(\delta\ge\max_{i:e_i>0}\delta_i\).</p>
<h2>Applied to eq. (1)</h2>
<p>For the productivity game: \(u_i(\mathbf1_{-i})-u_i(\mathbf1)=(1-\frac{r_i}n)e_i\) and \(u_i(\mathbf1_{-i})-u_i(\mathbf0)=\frac1n\sum_{j\ne i}r_je_j\). So</p>
<div class="eq">\[\frac{\delta}{n}\sum_{j\ne i}r_je_j\;\ge\;\Big(1-\frac{r_i}{n}\Big)e_i\quad\text{for all }i\text{ with }e_i>0.\]<span class="eqn">main (2) = SI (11)</span></div>
<p>“The expected benefit from the future cooperation of others must exceed the incentive to defect in the present round.” Note how inequality enters: the <b>richer</b> player \(i\) is, the bigger their temptation (right side grows with \(e_i\)) and the smaller the others' leverage (left side shrinks as others get poorer).</p>
<div data-w="feasBars" data-o='{"n":3,"r":[2.9,1.5,1.1],"e":[0.3333,0.3333,0.3334],"delta":0.3}'></div>
<div class="callout intuition"><div class="ct">Why Grim is “enough”</div>
<p>Grim is the harshest credible punishment: after a deviation, the deviator gets \(u_i(\mathbf0)\), which by (PE) is the least they can be forced to (others contributing nothing). If even this threat does not deter, nothing does. So if any SPE sustains full cooperation, Grim does. Proof details in Chapter 11.</p></div>
`,
      quiz: [
        { t: 'num', q: 'Two players, eq. (1), r = (1.6, 1.6), e = (0.75, 0.25). Critical δ of player 1 (the rich one)?', a: 0.75, tol: 0.002, hint: 'δ₁ = (1 − r₁/2)e₁ / (r₂e₂/2).', show: '0.2·0.75/(0.8·0.25) = 0.15/0.2 = 0.75' },
        { t: 'num', q: 'Same game. Critical δ of player 2?', a: 0.0833, tol: 0.001, show: '0.2·0.25/(0.8·0.75) = 0.05/0.6 ≈ 0.083' },
        { t: 'mcq', q: 'Therefore, with r = 1.6 and e = (0.75, 0.25), cooperation is feasible iff…', o: ['δ ≥ 0.75', 'δ ≥ 0.083', 'δ ≥ 0.25', 'never'], a: 0, e: 'The max over players: the rich player has the binding constraint. Compare equal endowments: δ ≥ 0.25.' },
        { t: 'tf', q: 'Players with zero endowment must also satisfy the inequality of Prop. 1.', a: false, e: 'Only players with eᵢ > 0: a player with nothing to contribute has no temptation.' }
      ]
    },
    {
      id: 'prop23', title: 'Props. 2 & 3: more δ helps; extreme inequality kills',
      refs: [['si', 10, 'Prop. 2'], ['si', 11, 'Prop. 3'], ['si', 38, 'Proofs of Props. 2, 3'], ['main', 5, 'Methods: threshold e*']],
      body: String.raw`
<div class="callout key"><div class="ct">Proposition 2 (SI p. 10–11)</div>
<ol><li>Monotonicity: if \(\delta<\delta'\) then \(E_u(\delta)\subset E_u(\delta')\).</li>
<li>There is \(\bar\delta<1\) such that \(E_u(\delta)\ne\emptyset\) for all \(\delta\ge\bar\delta\).</li></ol></div>
<p>Part 1 is immediate: the left side of Prop. 1 grows with \(\delta\) because \(u_i(\mathbf1_{-i})\ge u_i(\mathbf0)\) (PE). Part 2 is subtle: one must show some endowment makes <b>every</b> player gain from full cooperation, \(u_i(e,\mathbf1)>e_i\). The proof uses <b>Brouwer's fixed-point theorem</b> on the map \(\varphi(e)=u(e,\mathbf1)/U(e,\mathbf1)\) (Chapter 11).</p>
<div class="callout key"><div class="ct">Proposition 3 (SI p. 11)</div>
<p>For any \(\delta<1\) and any player \(i\), there is \(\varepsilon_i>0\) such that if \(e_i>1-\varepsilon_i\), full cooperation is infeasible.</p></div>
<p>Idea: if \(e_i=1\), the others own nothing, so \(u_i(\mathbf1_{-i})=u_i(\mathbf0)\) (punishment worth zero) while \(u_i(\mathbf1_{-i})>u_i(\mathbf1)\) (temptation positive, IF). The feasibility function \(F_i(e)=\delta(\dots)-(\dots)\) is negative at the corner and continuous (C), hence negative near the corner. In Fig. 2, every corner of every triangle is surrounded by white.</p>
<p>Main text: “cooperation is never feasible if there is too much inequality, such that most of the endowment is in the hands of one player.” Methods: there is a threshold \(e^*<1\) such that \(e\notin E_u(\delta)\) whenever some \(e_i>e^*\).</p>
`,
      quiz: [
        { t: 'tf', q: 'Prop. 3 says cooperation is infeasible whenever endowments are unequal.', a: false, e: 'Only when one player\'s share is close enough to 1.' },
        { t: 'mcq', q: 'Which properties does the proof of Prop. 3 use?', o: ['(PE), (IF) and (C)', 'Only (OC)', 'Brouwer\'s theorem', 'Linearity'], a: 0 },
        { t: 'num', q: 'Symmetric linear game, r = 2, n = 3, δ = 0.8 (Fig. 2a). Using SI eq. (9), the largest share any player may have for cooperation to be feasible? (3 decimals)', a: 0.615, tol: 0.002, hint: 'δc₁/c₂ ≥ z/(1−z) with c₁ = 2/3, c₂ = 1/3.', show: '1.6 = z/(1−z) → z = 1.6/2.6 ≈ 0.615' }
      ]
    },
    {
      id: 'prop4', title: 'Prop. 4: linear & symmetric → equal endowments are best',
      refs: [['si', 11, 'SI eqs. (7), (8)'], ['si', 12, 'SI eq. (9), Prop. 4'], ['main', 2, 'Fig. 2a']],
      body: String.raw`
<p>For the linear symmetric game SI (7), Prop. 1 becomes</p>
<div class="eq">\[\delta c_1(1-e_i)\ge c_2e_i\quad\text{for all }i\text{ with }e_i>0,\]<span class="eqn">SI (8)</span></div>
<p>equivalently</p>
<div class="eq">\[\delta\,\frac{c_1}{c_2}\;\ge\;\frac{\max_ie_i}{1-\max_ie_i}.\]<span class="eqn">SI (9)</span></div>
<p>Only the <b>richest</b> player matters. Since \(z\mapsto z/(1-z)\) is increasing and \(\max_ie_i\ge1/n\), the right side is smallest when \(\max e_i=1/n\), i.e. for equal endowments.</p>
<div class="callout key"><div class="ct">Proposition 4 (SI p. 12)</div>
<ol><li>If \(E_u(\delta)\ne\emptyset\), then \((1/n,\dots,1/n)\in E_u(\delta)\).</li>
<li>\(E_u(\delta)\ne\emptyset\) iff \(\delta\ge\dfrac{c_2}{c_1}\dfrac{1}{n-1}\).</li></ol></div>
<p>For the textbook PGG: \(\delta^*=\dfrac{1-r/n}{(n-1)r/n}=\dfrac{n-r}{(n-1)r}\). For Fig. 2a (\(r=2\), \(n=3\)): \(\delta^*=0.25\); at \(\delta=0.8\) the feasible set is the hexagon where no one has more than \(0.615\).</p>
<div data-w="triangle" data-o='{"preset":"a"}'></div>
`,
      quiz: [
        { t: 'num', q: 'Textbook PGG, n = 2, r = 1.6. Minimal δ for cooperation (Prop. 4)?', a: 0.25, tol: 0.001, show: '(2−1.6)/(1·1.6) = 0.25' },
        { t: 'num', q: 'Textbook PGG, n = 4, r = 2. Minimal δ?', a: 0.3333, tol: 0.002, show: '(4−2)/(3·2) = 1/3' },
        { t: 'mcq', q: 'In a linear symmetric game, which player has the binding constraint?', o: ['The one with the highest endowment', 'The one with the lowest endowment', 'All equally', 'The one who contributes least'], a: 0 }
      ]
    },
    {
      id: 'prop5', title: 'Prop. 5: asymmetric games need inequality (Fig. 2b)',
      refs: [['main', 2, 'Fig. 2b, eq. (3)'], ['si', 12, 'SI eqs. (11), (12)'], ['si', 13, 'Example & Prop. 5']],
      body: String.raw`
<p>With equal endowments \(e_i=1/n\), eq. (2) gives \(\delta(R-r_i)\ge n-r_i\), and the binding player is the least productive one:</p>
<div class="eq">\[\delta\;\ge\;\frac{n-\min_jr_j}{\sum_jr_j-\min_jr_j}\quad\Big(=\frac{n-r_n}{R-r_n}\text{ if }r_1>\dots>r_n\Big).\]<span class="eqn">main (3) = SI (12)</span></div>
<p>The least productive player has the highest marginal cost \(1-r_n/n\) of contributing. Give them <b>less</b>: they have less to gain by withholding, and the others gain leverage. Both effects stabilise cooperation.</p>
<div class="steps" data-title="Fig. 2b worked example: r = (2.9, 1.5, 1.1), δ = 0.3">
  <div class="step">Equal endowments: eq. (3) requires \(\delta\ge(3-1.1)/(5.5-1.1)=1.9/4.4\approx0.432>0.3\). Infeasible (players 2 and 3 are tempted).</div>
  <div class="step">Try \(e=(4/5,1/5,0)\). Player 1: \(\frac{0.3}{3}(1.5\cdot0.2)=0.030\ \ge\ (1-\frac{2.9}{3})0.8\approx0.027\). ✓</div>
  <div class="step">Player 2: \(\frac{0.3}{3}(2.9\cdot0.8)=0.232\ \ge\ (1-\frac{1.5}{3})0.2=0.1\). ✓</div>
  <div class="step">Player 3 has \(e_3=0\): no condition. So \(e=(4/5,1/5,0)\in E_u(0.3)\): cooperation is feasible only with inequality, and player 3 gets <b>nothing</b>.</div>
  <div class="step">Player 2's small share (1/5) is what keeps player 1 honest: it is player 2's future contributions that player 1 would lose.</div>
</div>
<p>Even if equal endowments work, unequal ones may be better for <b>everyone</b>: at \(\delta=0.5\), equal endowments are feasible with payoff \(R/9\approx0.61\) each, but \(e=(4/5,1/5,0)\) gives each player \((4r_1+r_2)/15\approx0.87\).</p>
<div class="callout key"><div class="ct">Proposition 5 (SI p. 13)</div>
<ol><li>There are asymmetric linear games with \(E_u(\delta)\neq\emptyset\) but \((1/n,\dots,1/n)\notin E_u(\delta)\).</li>
<li>There are asymmetric linear games where, even if equal endowments are feasible, unequal endowments give <b>every</b> player a higher equilibrium payoff.</li></ol>
<p>(The SI's printed statement has lost its “≠” and “∉” signs in text extraction; read it as above.)</p></div>
<div data-w="triangle" data-o='{"preset":"b"}'></div>
`,
      quiz: [
        { t: 'num', q: 'Fig. 2b game, equal endowments. Exact critical δ from eq. (3)? (3 decimals)', a: 0.432, tol: 0.001, show: '1.9/4.4 ≈ 0.432' },
        { t: 'num', q: 'Experiment productivities r = (1.9, 1.3), equal endowments. Critical δ (eq. 3)? (3 decimals)', a: 0.368, tol: 0.001, show: '(2−1.3)/(3.2−1.3) = 0.7/1.9 ≈ 0.368' },
        { t: 'num', q: 'Fig. 2b game at δ = 0.5, e = (4/5, 1/5, 0), full cooperation. Each player\'s payoff? (2 decimals)', a: 0.873, tol: 0.003, show: '(2.9·0.8 + 1.5·0.2)/3 = 2.62/3 ≈ 0.873' }
      ]
    },
    {
      id: 'prop6', title: 'The twofold advantage & Prop. 6',
      refs: [['main', 2, 'stability and efficiency advantages'], ['si', 13, 'Prop. 6'], ['si', 38, 'Lemma (proof)']],
      body: String.raw`
<p>Main text p. 2: when \(r_1>\dots>r_n\) there is a <span class="g" data-g="twofold">twofold advantage</span> to giving more to the more productive:</p>
<ol>
<li><b>Stability advantage</b>: unequal endowments make it easier for full cooperation to be an equilibrium (previous section).</li>
<li><b>Efficiency advantage</b>: at full cooperation the group payoff is \(\sum_jr_je_j\), so welfare is maximised by giving the largest share to the most productive player, <em>subject to the constraint that cooperation stays feasible</em>.</li>
</ol>
<div class="callout key"><div class="ct">Proposition 6 (SI p. 13)</div>
<p>Order players so that \(r_1\le r_2\le\dots\le r_n\). If \(e\in E_u(\delta)\), then the permutation \(\hat e\) of \(e\) whose entries are ordered like the productivities (\(\hat e_1\le\dots\le\hat e_n\)) is also in \(E_u(\delta)\).</p></div>
<p>In words: if cooperation can be sustained with some distribution, it can be sustained after reallocating the same shares so that <b>more productive players get more</b>. The proof swaps one mis-ordered adjacent pair at a time (a bubble sort), showing each swap preserves feasibility (Lemma, Chapter 11).</p>
<div class="callout intuition"><div class="ct">Link to the experiment</div>
<p>Aligned (4) and misaligned (5) inequality are the same endowment shares (75/25) assigned in the two possible ways. Prop. 6 predicts aligned is (weakly) better for feasibility, and the efficiency advantage predicts higher welfare. The experiment confirms: surplus 55.1% vs 23.1%.</p></div>
`,
      quiz: [
        { t: 'tf', q: 'Prop. 6 says the most productive player should get the whole endowment.', a: false, e: 'It only says the ordering of shares should follow productivities. Giving one player everything is infeasible (Prop. 3).' },
        { t: 'reveal', q: 'Explain the two parts of the “twofold advantage” in your own words, for r₁ > r₂.', e: 'Stability: the less productive player 2 has the larger marginal cost of contributing and is most tempted; giving them less reduces what they can gain by defecting and increases player 1\'s leverage (player 1\'s future contributions are what player 2 would lose), so cooperation becomes an equilibrium for lower δ. Efficiency: each token contributed by player 1 creates 1.9 instead of 1.3, so at full cooperation the group earns more when player 1 holds more of the endowment — as long as cooperation stays feasible.' }
      ]
    },
    {
      id: 'benefits', title: 'Unequal benefits (SI eqs. 13–15)',
      refs: [['si', 14, 'SI eqs. (13)–(15) and example'], ['si', 15, 'Two differences with productivities'], ['main', 12, 'ED Fig. 5']],
      body: String.raw`
<p>For \(u_i=q_ir\sum_jx_je_j+(1-x_i)e_i\), Prop. 1 gives</p>
<div class="eq">\[\delta\,q_ir\,(1-e_i)\;\ge\;(1-q_ir)\,e_i\quad\text{for all }i\text{ with }e_i>0,\]<span class="eqn">SI (14)</span></div>
<p>and for equal endowments</p>
<div class="eq">\[\delta\;\ge\;\frac{1-r\min_iq_i}{(n-1)\,r\min_iq_i}.\]<span class="eqn">SI (15)</span></div>
<p>The player with the smallest benefit is the most tempted. Example (SI p. 14): \(n=3\), \(q=(0.1,0.3,0.6)\), \(r=1.5\), \(\delta=0.5\). Equal endowments violate (14) for players 1 and 2; \(e=(0,1/5,4/5)\) satisfies it for all.</p>
<h2>Two important differences from the productivity game</h2>
<ol>
<li>At full cooperation player \(i\) earns \(\pi_i=q_ir\) <b>whatever the endowments</b> (because \(\sum_je_j=1\)). Redistribution changes feasibility but not cooperative payoffs: no efficiency advantage.</li>
<li>Redistribution need not be unanimously supported. In the example, player 1 gets \(1/3\) under equal endowments and full defection, but only \(q_1r=0.15\) under \(e=(0,1/5,4/5)\) with full cooperation.</li>
</ol>
<div data-w="triangle" data-o='{"preset":"q"}'></div>
`,
      quiz: [
        { t: 'num', q: 'Example above (q₁ = 0.1, r = 1.5). Player 1\'s payoff at full cooperation, whatever e?', a: 0.15, tol: 0.0005 },
        { t: 'num', q: 'Same example. Using SI (15), minimal δ for equal endowments? (2 decimals)', a: 2.83, tol: 0.01, show: '(1−0.15)/(2·0.15) ≈ 2.83 > 1: impossible', e: 'Greater than 1: with equal endowments, cooperation is infeasible for every δ < 1.' },
        { t: 'tf', q: 'In the unequal-benefits game, aligning endowments with benefits increases the group payoff at full cooperation.', a: false, e: 'Group payoff at full cooperation is r·Σqᵢ = r, independent of e. Only feasibility changes.' }
      ]
    },
    {
      id: 'prop7', title: 'Prop. 7: nonlinear games (Fig. 2c)',
      refs: [['si', 14, 'SI eqs. (16)–(18)'], ['si', 15, 'Prop. 7'], ['main', 2, 'Fig. 2c']],
      body: String.raw`
<p>For the top-two-bonus game SI (16), equal endowments are feasible iff</p>
<div class="eq">\[\delta\ge\frac{1-c_2}{2c_1+(n-1)c_2}.\]<span class="eqn">SI (17)</span></div>
<p>With \(e_1\ge e_2\ge\dots\ge e_n\), the binding players are the richest (player 1) or the <b>third</b> richest (player 3, the first whose contribution is not boosted by \(c_1\)):</p>
<div class="eq">\[\delta\ge\max\left\{\frac{(1-c_1-c_2)e_1+c_1e_3}{c_1(e_2+e_3)+c_2(1-e_1)},\ \frac{(1-c_2)e_3}{c_1(e_1+e_2)+c_2(1-e_3)}\right\}.\]<span class="eqn">SI (18)</span></div>
<div class="callout key"><div class="ct">Proposition 7 (SI p. 15)</div>
<p>Let \(\bar e\) be equal endowments and \(\hat e\) a split of the whole endowment equally between two players (others get 0). For all
\[\frac{1-c_1-c_2}{c_1+c_2}\le\delta<\frac{1-c_2}{2c_1+(n-1)c_2}\]
we have \(\hat e\in E_u(\delta)\) but \(\bar e\notin E_u(\delta)\).</p></div>
<p>Fig. 2c: \(n=3\), \(c_1=\tfrac12\), \(c_2=\tfrac13\): equal endowments need \(\delta\ge0.4\), a two-way split only \(\delta\ge0.2\). At \(\delta=0.35\) the feasible set consists of three separate regions around the three “two-player split” points (midpoints of the edges); the centre is excluded: “complete endowment equality prevents cooperation”.</p>
<div data-w="triangle" data-o='{"preset":"c"}'></div>
`,
      quiz: [
        { t: 'num', q: 'Nonlinear game, n = 3, c₁ = ½, c₂ = ⅓. Lower bound of Prop. 7 (two-way split feasible)?', a: 0.2, tol: 0.001, show: '(1−5/6)/(5/6) = 0.2' },
        { t: 'num', q: 'Same game. Threshold for equal endowments (SI 17)?', a: 0.4, tol: 0.001, show: '(2/3)/(1 + 2/3) = 0.4' },
        { t: 'mcq', q: 'In Fig. 2c (δ = 0.35), where is cooperation feasible?', o: ['Three regions around the midpoints of the triangle\'s edges', 'Around the centre only', 'Near the corners', 'Nowhere'], a: 0 }
      ]
    },
    {
      id: 'prop8', title: 'Prop. 8: the maximally cooperative distribution (eq. 4)',
      refs: [['main', 2, 'eq. (4)'], ['si', 15, 'Definition, SI eq. (19)'], ['si', 16, 'Prop. 8, eqs. (20)–(23)'], ['si', 40, 'Proof']],
      body: String.raw`
<p>Define the minimal continuation probability \(\delta_u^*=\inf\{\delta: E_u(\delta)\neq\emptyset\}\) (SI 19). By Prop. 2, \(0<\delta^*_u<1\). An endowment \(e^*\) is <b>maximally cooperative</b> if \(e^*\in E_u(\delta_u^*)\): it needs the lowest \(\delta\), and by monotonicity it is feasible whenever any distribution is.</p>
<div class="callout key"><div class="ct">Proposition 8 (SI p. 16)</div>
<p>Two players, linear game \(u_1=c_{11}x_1e_1+c_{12}x_2e_2+e_1\), \(u_2=c_{21}x_1e_1+c_{22}x_2e_2+e_2\) with \(c_{11},c_{22}<0<c_{12},c_{21}\):
\[\delta^*_u=\sqrt{\frac{c_{11}c_{22}}{c_{12}c_{21}}},\qquad\frac{e^*_1}{e^*_2}=\sqrt{\frac{c_{12}c_{22}}{c_{11}c_{21}}}.\]</p></div>
<div class="steps" data-title="Derivation (SI p. 40)">
  <div class="step">Prop. 1 for both players: \(\delta c_{12}e_2\ge-c_{11}e_1\) and \(\delta c_{21}e_1\ge-c_{22}e_2\).</div>
  <div class="step">Divide by \(e_2>0\): \(\dfrac{-c_{22}}{\delta c_{21}}\le\dfrac{e_1}{e_2}\le\dfrac{\delta c_{12}}{-c_{11}}\).</div>
  <div class="step">A ratio exists iff lower bound ≤ upper bound: \(\delta^2\ge\dfrac{c_{11}c_{22}}{c_{12}c_{21}}\), i.e. \(\delta\ge\delta_u^*\).</div>
  <div class="step">At \(\delta=\delta_u^*\) the bounds coincide: \(\dfrac{e_1}{e_2}=\dfrac{\delta^*c_{12}}{-c_{11}}=\sqrt{\dfrac{c_{12}c_{22}}{c_{11}c_{21}}}\).</div>
</div>
<h2>For productivities (main eq. 4 = SI eq. 22)</h2>
<p>\(c_{11}=\tfrac{r_1}2-1\), \(c_{12}=\tfrac{r_2}2\), \(c_{21}=\tfrac{r_1}2\), \(c_{22}=\tfrac{r_2}2-1\), so</p>
<div class="eq">\[\frac{e_1^*}{e_2^*}=\sqrt{\frac{r_2(2-r_2)}{r_1(2-r_1)}}.\]<span class="eqn">main (4)</span></div>
<p>Equal shares iff \(r_1=r_2\); otherwise the more productive player gets more. For the experiment's \(r=(1.9,1.3)\): ratio \(\sqrt{0.91/0.19}\approx2.19\), so \(e_1^*\approx0.686\), with \(\delta^*\approx0.168\) (vs 0.368 for equal endowments). The treatments' 75/25 split is close to this optimum; Fig. 3b's maximum is near \(e_1\approx0.7\).</p>
<div class="callout warn"><div class="ct">The square root</div>
<p>In the PDF, eqs. (4), (21), (22), (23) have a square root over the fraction. Plain-text copies of the paper often drop it. Without it you would predict \(e_1^*\approx0.83\), which contradicts Fig. 3b.</p></div>
<div data-w="deltaCurve" data-o='{"fam":"prod","r1":1.9,"r2":1.3,"delta":0.5}'></div>
<div class="callout warn"><div class="ct">Reader's note: SI eq. (23) for unequal benefits</div>
<p>The SI uses \(c_{ij}=q_ir/n\) and \(c_{ii}=q_ir/n-1\) and prints \(e_1/e_2=\sqrt{q_1(2-rq_2)/(q_2(2-rq_1))}\). But the benefits game SI (13) has no \(1/n\): \(u_i=q_ir\sum_jx_je_j+\dots\), so \(c_{ij}=q_ir\), \(c_{ii}=q_ir-1\). Prop. 8 then gives
\[\frac{e_1^*}{e_2^*}=\sqrt{\frac{q_1(1-rq_2)}{q_2(1-rq_1)}}.\]
Both versions agree qualitatively (the player with the larger benefit gets more) and coincide only if \(q\) is rescaled by \(n\) (i.e. if \(\sum_iq_i=n\), the convention of the textbook PGG with \(q_i=1/n\)). Use the consistent formula when reproducing ED Fig. 5.</p></div>
`,
      quiz: [
        { t: 'num', q: 'r = (1.9, 1.3). Maximally cooperative share e₁* (3 decimals)?', a: 0.686, tol: 0.002, hint: 'ratio = √(1.3·0.7 / (1.9·0.1)); e₁ = ratio/(1+ratio).', show: 'ratio ≈ 2.188 → e₁ ≈ 0.686' },
        { t: 'num', q: 'r = (1.9, 1.3). Minimal δ* (3 decimals)?', a: 0.168, tol: 0.002, hint: 'c₁₁ = −0.05, c₂₂ = −0.35, c₁₂ = 0.65, c₂₁ = 0.95.', show: '√(0.0175/0.6175) ≈ 0.168' },
        { t: 'num', q: 'r₁ = r₂ = 1.6. Maximally cooperative e₁*?', a: 0.5, tol: 0.001 },
        { t: 'tf', q: 'The maximally cooperative distribution also maximises welfare at full cooperation.', a: false, e: 'It minimises the δ needed. For a given δ above δ*, welfare is maximised by giving as much as possible to the productive player while keeping feasibility, which can be more unequal than e*.' }
      ]
    }
  ]
});
