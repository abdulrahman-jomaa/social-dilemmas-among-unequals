/* Chapter 11 — Proofs step by step (SI §7.1) */
SDU.chapter({
  id: 'c11', part: 'III', partTitle: 'Part III — Deep dives', num: 11, title: 'Proofs, step by step',
  summary: 'Every proof of SI §7.1 unpacked: Props. 1–3 (Grim, monotonicity, Brouwer, extreme inequality), the Lemma behind Prop. 6, Prop. 8, Props. 9–11 for WSLS.',
  intro: 'Each proof is broken into steps you can reveal one at a time. Try to predict the next step before revealing it. The “why” lines name the property (C, PE, IF, OC) used at each step: that is what examiners look for.',
  sections: [
    {
      id: 'p1', title: 'Proof of Proposition 1',
      refs: [['si', 37, 'Proof of Prop. 1'], ['si', 10, 'Statement']],
      body: String.raw`
<p>Statement: (1) \(e\in E_u(\delta)\) ⇔ (2) \(\delta(u_i(\mathbf1_{-i})-u_i(\mathbf0))\ge u_i(\mathbf1_{-i})-u_i(\mathbf1)\) for all \(i\) with \(e_i>0\) ⇔ (3) Grim is an SPE. Proof by the cycle (1)⇒(2)⇒(3)⇒(1).</p>
<div class="steps" data-title="(1) ⇒ (2)">
  <div class="step">Suppose some SPE sustains full cooperation. Call players following it “residents”. Resident payoff: \(\pi_R=u_i(\mathbf1)\).</div>
  <div class="step">Consider player \(i\) deviating to ALLD. Round 0: others still cooperate → \(u_i(\mathbf1_{-i})\).</div>
  <div class="step">Later rounds: whatever the residents do, \(i\) contributes 0, so \(i\)'s payoff is at least \(u_i(\mathbf0)\). <span class="why">Why: (PE) — others' contributions can only raise \(i\)'s payoff above the all-zero outcome.</span></div>
  <div class="step">So \(\pi_M\ge(1-\delta)u_i(\mathbf1_{-i})+\delta u_i(\mathbf0)\) (SI 31).</div>
  <div class="step">Equilibrium ⇒ \(\pi_M\le\pi_R\): \((1-\delta)u_i(\mathbf1_{-i})+\delta u_i(\mathbf0)\le u_i(\mathbf1)\) (SI 32), which rearranges to (2) (SI 33).</div>
</div>
<div class="steps" data-title="(2) ⇒ (3), via the one-shot deviation principle">
  <div class="step">Case A — on the cooperative path. Residents (Grim) will cooperate. A one-shot deviation = contribute less than everything now, then follow Grim.</div>
  <div class="step">Best such deviation is contributing nothing. <span class="why">Why: (IF) — lower own contribution, higher own payoff today; and any deviation triggers the same punishment.</span></div>
  <div class="step">Deviation payoff: \((1-\delta)u_i(\mathbf1_{-i})+\delta u_i(\mathbf0)\) (SI 34) ≤ \(u_i(\mathbf1)\) by (2). No gain.</div>
  <div class="step">Case B — off the path (someone defected before). All others contribute 0 forever. A one-shot deviation = contribute something now. <span class="why">Why it does not pay: (IF) — it lowers \(i\)'s payoff today and does not change the future.</span></div>
  <div class="step">No profitable one-shot deviation after any history ⇒ Grim is an SPE.</div>
</div>
<div class="steps" data-title="(3) ⇒ (1)">
  <div class="step">If Grim is an SPE, everyone contributes fully every round on the equilibrium path. So full cooperation is feasible. ∎</div>
</div>
<div class="callout note"><div class="ct">Where is \(e_i>0\) used?</div>
<p>A player with \(e_i=0\) has \(u_i(\mathbf1_{-i})=u_i(\mathbf1)\): no temptation, so their condition is trivially satisfied (both sides may even be 0); the statement restricts to \(e_i>0\) for clarity.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'In (1) ⇒ (2), why is the deviator\'s payoff after round 0 at least u_i(0)?', o: ['(PE): others\' contributions cannot lower i\'s payoff', '(IF)', '(OC)', 'Continuity'], a: 0 },
        { t: 'mcq', q: 'Which deviation strategy is used in (1) ⇒ (2)?', o: ['ALLD', 'WSLS', 'Grim', 'TFT'], a: 0 }
      ]
    },
    {
      id: 'p2', title: 'Proof of Proposition 2 (Brouwer)',
      refs: [['si', 38, 'Proof of Prop. 2']],
      body: String.raw`
<div class="steps" data-title="Part 1: monotonicity">
  <div class="step">Let \(e\in E_u(\delta)\) and \(\delta'>\delta\). By Prop. 1, \(\delta(u_i(\mathbf1_{-i})-u_i(\mathbf0))\ge u_i(\mathbf1_{-i})-u_i(\mathbf1)\).</div>
  <div class="step">\(u_i(\mathbf1_{-i})-u_i(\mathbf0)\ge0\) <span class="why">by (PE)</span>, so multiplying by the larger \(\delta'\) keeps the inequality. Hence \(e\in E_u(\delta')\).</div>
</div>
<div class="steps" data-title="Part 2: E_u(δ) is non-empty for δ close to 1">
  <div class="step">Idea: find an endowment where <b>every</b> player strictly prefers full cooperation to full defection: \(u_i(e,\mathbf1)>e_i=u_i(e,\mathbf0)\). Then each critical \(\delta_i<1\).</div>
  <div class="step">Define \(\varphi:\Delta_n\to\Delta_n\), \(\varphi(e)=u(e,\mathbf1)/U(e,\mathbf1)\): each player's share of the cooperative group payoff.</div>
  <div class="step">\(\varphi\) is continuous: \(u\) is continuous <span class="why">(C)</span> and \(U(e,\mathbf1)>U(e,\mathbf0)=1>0\) <span class="why">(OC)</span>. (Its entries are non-negative and sum to 1, so it maps the simplex to itself.)</div>
  <div class="step">The simplex is compact and convex, so by <b>Brouwer's fixed-point theorem</b> there is \(e'\) with \(\varphi(e')=e'\).</div>
  <div class="step">Then \(u_i(e',\mathbf1)=U(e',\mathbf1)\,e'_i>e'_i=u_i(e',\mathbf0)\) for every \(i\) (SI 35), because \(U>1\). (A fixed point cannot have \(e'_i=0\): a player with nothing still gains from others' contributions, so \(\varphi_i>0\).)</div>
  <div class="step">Define \(\bar\delta=\max_i\frac{u_i(e',\mathbf1_{-i})-u_i(e',\mathbf1)}{u_i(e',\mathbf1_{-i})-u_i(e',\mathbf0)}\) (SI 36). Since \(u_i(\mathbf1)>u_i(\mathbf0)\), each ratio is \(<1\), so \(\bar\delta<1\).</div>
  <div class="step">By construction \(e'\in E_u(\bar\delta)\), and by part 1, \(E_u(\delta)\ne\emptyset\) for all \(\delta\ge\bar\delta\). ∎</div>
</div>
<div class="callout intuition"><div class="ct">Interpretation of the fixed point</div>
<p>\(e'\) is a distribution where each player's share of the endowment equals their share of the cooperative pie. Everyone's payoff is multiplied by the same factor \(U(e',\mathbf1)>1\), so everybody gains from cooperation.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Why is φ(e) = u(e,1)/U(e,1) well defined and continuous?', o: ['(C) gives continuity of u and (OC) gives U(e,1) > 1', '(IF) and (PE)', 'Linearity', 'Symmetry'], a: 0 },
        { t: 'num', q: 'Eq. (1) with n = 2, r = (1.9, 1.3). At the fixed point e\', eᵢ\' ∝ uᵢ(e\', 1) where u₁ = u₂ = (1.9e₁+1.3e₂)/2. What is e₁\'?', a: 0.5, tol: 0.001, hint: 'In this game everybody receives the same cooperative payoff.', show: '½', e: 'Both players get the same payoff at full cooperation, so φ(e) = (½, ½) for every e; the fixed point is equal endowments.' }
      ]
    },
    {
      id: 'p3', title: 'Proof of Proposition 3',
      refs: [['si', 38, 'Proof of Prop. 3, eq. (37)'], ['si', 39, 'continuation']],
      body: String.raw`
<div class="steps" data-title="Extreme inequality prevents cooperation">
  <div class="step">Define \(F_i(e)=\delta\big(u_i(e,\mathbf1_{-i})-u_i(e,\mathbf0)\big)-\big(u_i(e,\mathbf1_{-i})-u_i(e,\mathbf1)\big)\) (SI 37). Feasible iff \(F_i(e)\ge0\) for all relevant \(i\).</div>
  <div class="step">At the corner \(e_i=1\), \(e_j=0\) (\(j\ne i\)): others' contributions are zero in absolute terms, so \(u_i(\mathbf1_{-i})=u_i(\mathbf0)\). <span class="why">(PE): strictness only when a co-player with positive endowment contributes.</span></div>
  <div class="step">And \(u_i(\mathbf1_{-i})>u_i(\mathbf1)\) <span class="why">(IF), since \(e_i=1>0\)</span>. So \(F_i(e)=0-\text{positive}<0\).</div>
  <div class="step">\(F_i\) is continuous in \(e\) <span class="why">(C)</span>, so \(F_i<0\) on a neighbourhood: there is \(\varepsilon_i>0\) with \(F_i(e')<0\) whenever \(e'_i>1-\varepsilon_i\). ∎</div>
</div>
`,
      quiz: [
        { t: 'multi', q: 'Which properties are used?', o: ['(C)', '(PE)', '(IF)', '(OC)'], a: [0, 1, 2] }
      ]
    },
    {
      id: 'p457', title: 'Propositions 4, 5, 7: proofs by computation or example',
      refs: [['si', 39, '“The proofs of Propositions 4 and 5 is by example”'], ['si', 12, 'Prop. 4 derivation'], ['si', 13, 'Prop. 5 example'], ['si', 15, 'Prop. 7']],
      body: String.raw`
<p>Prop. 4 follows from the computation in SI §3.2 (Chapter 7): (8) ⇔ (9), monotonicity of \(z/(1-z)\), and \(\max e_i\ge1/n\). Props. 5 and 7 are existence statements, so one example suffices:</p>
<ul>
<li><b>Prop. 5.1</b>: \(r=(2.9,1.5,1.1)\), \(\delta=0.3\): equal infeasible, \((4/5,1/5,0)\) feasible.</li>
<li><b>Prop. 5.2</b>: same \(r\), \(\delta=0.5\): equal feasible with payoff ≈ 0.61 each, but \((4/5,1/5,0)\) gives ≈ 0.87 each.</li>
<li><b>Prop. 7</b>: compare (17) with (18) evaluated at a two-player split \(e=(\tfrac12,\tfrac12,0,\dots)\).</li>
</ul>
<div class="steps" data-title="Exercise: derive the Prop. 7 bound for a two-player split">
  <div class="step">Split \(e_1=e_2=\tfrac12\), others 0. Only players 1 and 2 have conditions; by symmetry check player 1.</div>
  <div class="step">\(u_1(\mathbf1)=c_1\cdot1+c_2\cdot1+0=c_1+c_2\).</div>
  <div class="step">\(u_1(\mathbf1_{-1})\): only player 2 contributes \(\tfrac12\); top-two sum is \(\tfrac12\). So \(u_1=c_1\tfrac12+c_2\tfrac12+\tfrac12\). \(u_1(\mathbf0)=\tfrac12\).</div>
  <div class="step">Prop. 1: \(\delta\tfrac{c_1+c_2}{2}\ge\tfrac{c_1+c_2}2+\tfrac12-(c_1+c_2)=\tfrac12-\tfrac{c_1+c_2}{2}\), i.e. \(\delta\ge\dfrac{1-c_1-c_2}{c_1+c_2}\). ✓</div>
</div>
`,
      quiz: [
        { t: 'tf', q: 'To prove an existence statement like Prop. 5.1, one example is enough.', a: true }
      ]
    },
    {
      id: 'p6', title: 'The Lemma behind Proposition 6',
      refs: [['si', 39, 'Lemma and proof, eqs. (38)–(41)'], ['si', 40, 'conclusion']],
      body: String.raw`
<p><b>Lemma.</b> Productivities \(r_1<\dots<r_n\). If \(e^1\) has an adjacent inversion \(e^1_k>e^1_{k+1}\) and \(e^2\) swaps these two entries, then feasibility of \(e^1\) implies feasibility of \(e^2\). Prop. 6 follows by repeated swaps (bubble sort) until the endowments are ordered like the productivities.</p>
<div class="steps" data-title="Proof">
  <div class="step">Rewrite (11): multiply by \(n\) and add \(\delta r_ie_i\) to both sides: feasible iff \(\big(n-(1-\delta)r_i\big)e_i\le\delta\sum_jr_je_j\) for all \(i\) (SI 38). (Trivial for \(e_i=0\).)</div>
  <div class="step">Let \(G(e)=\max_i\big(n-(1-\delta)r_i\big)e_i\) and \(H(e)=\delta\sum_jr_je_j\). Feasible iff \(G(e)\le H(e)\).</div>
  <div class="step">Write \(a_i=n-(1-\delta)r_i>0\); since \(r_k<r_{k+1}\), \(a_k>a_{k+1}\).</div>
  <div class="step">New term \(k\): \(a_ke^2_k=a_ke^1_{k+1}<a_ke^1_k\). New term \(k+1\): \(a_{k+1}e^2_{k+1}=a_{k+1}e^1_k\le a_ke^1_k\). Other terms unchanged. Both new terms are at most the old term \(k\), so \(G(e^2)\le G(e^1)\) (SI 39).</div>
  <div class="step">\(H(e^2)-H(e^1)=\delta(r_{k+1}-r_k)(e^1_k-e^1_{k+1})\ge0\): putting the larger endowment on the larger productivity raises \(\sum r_je_j\) (rearrangement inequality) (SI 40).</div>
  <div class="step">Chain: \(G(e^2)\le G(e^1)\le H(e^1)\le H(e^2)\) (SI 41). So \(e^2\) is feasible. ∎</div>
</div>
<div class="callout key"><div class="ct">What the two halves mean</div>
<p>\(G\) = the largest temptation: swapping moves endowment away from the low-productivity (most tempted) player. \(H\) = the value of future cooperation: swapping makes cooperation more valuable. Stability and efficiency again.</p></div>
`,
      quiz: [
        { t: 'num', q: 'n = 2, δ = 0.5, r = (1.3, 1.9) (player 1 less productive), e = (0.75, 0.25). Compute G(e) = max_i (n − (1−δ)rᵢ)eᵢ.', a: 1.0125, tol: 0.001, show: 'a = (2−0.65, 2−0.95) = (1.35, 1.05); terms 1.0125, 0.2625 → 1.0125' },
        { t: 'num', q: 'Same, H(e) = δ Σ rⱼeⱼ. Is cooperation feasible? Give H.', a: 0.725, tol: 0.001, show: '0.5·(0.975 + 0.475) = 0.725 < G: infeasible' },
        { t: 'num', q: 'After swapping to e = (0.25, 0.75): G?', a: 0.7875, tol: 0.001, show: 'terms 1.35·0.25 = 0.3375, 1.05·0.75 = 0.7875', e: 'H becomes 0.5·(0.325 + 1.425) = 0.875 ≥ 0.7875: now feasible. Misaligned → aligned turned infeasible into feasible.' }
      ]
    },
    {
      id: 'p8', title: 'Proof of Proposition 8',
      refs: [['si', 40, 'Proof of Prop. 8, eqs. (42)–(43)']],
      body: String.raw`
<p>Shown step by step in Chapter 7 (§7.8). Key points to remember:</p>
<ul>
<li>Prop. 1 for the linear 2-player game: \(\delta c_{12}e_2\ge-c_{11}e_1\) and \(\delta c_{21}e_1\ge-c_{22}e_2\) (SI 42).</li>
<li>Division by \(e_2\) is allowed because \(e_2>0\) (Prop. 3 excludes \(e_2=0\)).</li>
<li>Interval for \(e_1/e_2\): \(\big[\tfrac{-c_{22}}{\delta c_{21}},\tfrac{\delta c_{12}}{-c_{11}}\big]\) (SI 43); non-empty iff \(\delta^2\ge\tfrac{c_{11}c_{22}}{c_{12}c_{21}}\).</li>
<li>At \(\delta^*\) the interval collapses to a point: the unique maximally cooperative ratio.</li>
</ul>
<div class="callout exam"><div class="ct">Exercise</div>
<p>Show that for \(r_1=r_2=r\) the formula gives \(\delta^*=(2-r)/r\) and \(e_1=e_2\), consistent with Prop. 4 for \(n=2\): \(\delta^*=\frac{n-r}{(n-1)r}\).</p></div>
`,
      quiz: [
        { t: 'num', q: 'r₁ = r₂ = 1.6: δ* from Prop. 8?', a: 0.25, tol: 0.001, show: '√(0.2·0.2/(0.8·0.8)) = 0.25' }
      ]
    },
    {
      id: 'p9', title: 'Proofs of Propositions 9, 10, 11 (WSLS)',
      refs: [['si', 40, 'Proof of Prop. 9, eqs. (44)–(45)'], ['si', 41, 'eqs. (46)–(50)'], ['si', 42, 'eqs. (52)–(54), Prop. 11']],
      body: String.raw`
<p><b>Prop. 9</b>: see Chapter 8 (§8.4): on-path deviation gives SI (45) \(\pi_M=(1-\delta)u_i(\mathbf1_{-i})+\delta[(1-\delta)u_i(\mathbf0)+\delta u_i(\mathbf1)]\); off-path: (46) vs (47), requiring only \(u_i(\mathbf1)\ge u_i(\mathbf0)\).</p>
<div class="steps" data-title="Prop. 10, part 2 (linear symmetric) — SI eq. (49)">
  <div class="step">In game (7): \(u_i(\mathbf1)=c_1(1-e_i)-c_2e_i+e_i\), \(u_i(\mathbf0)=e_i\), \(u_i(\mathbf1_{-i})=c_1(1-e_i)+e_i\).</div>
  <div class="step">(28): \(\delta\big(c_1(1-e_i)-c_2e_i\big)\ge c_2e_i\iff\delta c_1(1-e_i)\ge(1+\delta)c_2e_i\).</div>
  <div class="step">\(\iff e_i\le\dfrac{\delta c_1}{\delta c_1+(1+\delta)c_2}\). Only \(\max_ie_i\) matters and \(\max e_i\ge1/n\), so equal endowments are best (SI 49).</div>
</div>
<div class="steps" data-title="Prop. 10, part 3 (asymmetric) — SI eq. (50)">
  <div class="step">For game (10): \(u_i(\mathbf1)-u_i(\mathbf0)=\frac1n\sum_jr_je_j-e_i\) and \(u_i(\mathbf1_{-i})-u_i(\mathbf1)=(1-\frac{r_i}n)e_i\).</div>
  <div class="step">So WSLS needs \(\delta\big(\frac1n\sum_jr_je_j-e_i\big)\ge(1-\frac{r_i}n)e_i\) (SI 50). Example \(r=(1.1,1.5,2.9)\), \(\delta=0.5\): equal fails, \((0,\tfrac15,\tfrac45)\) works.</div>
</div>
<div class="steps" data-title="Prop. 10, part 4 (two players) — SI eqs. (51)–(54)">
  <div class="step">(28) for both players: \(\delta(c_{11}e_1+c_{12}e_2)\ge-c_{11}e_1\) and \(\delta(c_{21}e_1+c_{22}e_2)\ge-c_{22}e_2\) (SI 51).</div>
  <div class="step">Divide by \(e_2\): \(\dfrac{-(1+\delta)c_{22}}{\delta c_{21}}\le\dfrac{e_1}{e_2}\le\dfrac{\delta c_{12}}{-(1+\delta)c_{11}}\) (SI 52).</div>
  <div class="step">Non-empty iff \(\big(\tfrac{\delta}{1+\delta}\big)^2\ge\tfrac{c_{11}c_{22}}{c_{21}c_{12}}\) (SI 53).</div>
  <div class="step">At equality the ratio is \(\sqrt{c_{12}c_{22}/(c_{11}c_{21})}\) (SI 54): the same \(e^*\) as Prop. 8. With part 1, \(e^*\in E^W_u(\delta)\) whenever the set is non-empty. ∎</div>
</div>
<p><b>Prop. 11</b>: same as Prop. 9 but requiring every one-shot deviation to be <b>strictly</b> worse: hence strict (29) and all \(e_i>0\) (a zero-endowment player is always indifferent → neutral deviations). Then Boyd's (1989) result on strong perfect equilibria with errors gives evolutionary stability for small \(\varepsilon\).</p>
`,
      quiz: [
        { t: 'num', q: 'Linear symmetric game with c₁ = 0.8, c₂ = 0.2 (n = 2, r = 1.6), δ = 1. Largest share max eᵢ for WSLS (SI 49)?', a: 0.6667, tol: 0.002, show: '0.8/(0.8 + 2·0.2) = 2/3' },
        { t: 'tf', q: 'Prop. 11 requires all players to have positive endowments.', a: true, e: 'Otherwise a zero-endowment player could deviate neutrally (no payoff change).' }
      ]
    }
  ]
});
