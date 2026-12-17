/* Chapter 2 — Repeated games and direct reciprocity (primer) */
SDU.chapter({
  id: 'c02', part: 'I', partTitle: 'Part I — Primers', num: 2, title: 'Repeated games & direct reciprocity',
  summary: 'Continuation probability δ, discounted payoffs, the strategies ALLD, Grim, TFT and WSLS, subgame perfection and the one-shot deviation principle.',
  intro: 'Repetition is what makes cooperation possible in the paper. Here you learn the machinery: how an indefinitely repeated game is modelled, how payoffs are averaged, which strategies matter and what “subgame-perfect equilibrium” means.',
  sections: [
    {
      id: 'reciprocity', title: 'Direct reciprocity',
      refs: [['main', 1, 'Introduction: “direct reciprocity”'], ['main', 1, 'tit-for-tat, WSLS']],
      body: String.raw`
<p><b>Direct reciprocity</b> is cooperation sustained because the same individuals meet again: “I cooperate with you because you cooperated with me”, and “if you defect today, I will defect tomorrow”. It is one of the five classic mechanisms for the evolution of cooperation (Nowak 2006, main ref. 4), going back to Trivers (1971) and Axelrod (1984).</p>
<p>The paper's opening point: reciprocity “requires that interacting individuals are sufficiently equal, such that everyone faces similar consequences when they cooperate or defect”. Each player must have enough <b>leverage</b> over the others. Tit-for-tat only works if the threat of retaliation actually deters. If one player holds almost all resources, the others' retaliation is worthless to them — this intuition becomes Proposition 3.</p>
<div class="callout intuition"><div class="ct">Leverage</div>
<p>A poor player who stops contributing barely hurts a rich partner; a rich player who stops contributing hurts the poor one a lot. Reciprocity among unequals is therefore lopsided — unless productivities compensate.</p></div>
`,
      quiz: [
        { t: 'reveal', q: 'In your own words: why might direct reciprocity fail when one player owns almost all the endowment?', e: 'Cooperation is enforced by the threat of withholding future contributions. If the others own almost nothing, their future contributions are worth almost nothing to the rich player, so the threat is too weak to outweigh the rich player\'s large immediate gain from keeping their big endowment.' }
      ]
    },
    {
      id: 'delta', title: 'The continuation probability δ',
      refs: [['main', 1, '“another round with probability δ”'], ['si', 5, 'SI §1.2: geometric number of rounds']],
      body: String.raw`
<p>After each round, another round follows with probability \(\delta\) (\(0<\delta<1\)). The game therefore has no known last round, which avoids the <b>backward-induction</b> unravelling of finitely repeated games.</p>
<ul>
  <li>Probability that round \(t\) (counting from 0) is played: \(\delta^t\).</li>
  <li>Number of rounds \(T\) is geometric: \(P(T=k) = (1-\delta)\delta^{k-1}\), with mean \(\mathbb E[T] = \frac{1}{1-\delta}\).</li>
  <li>\(\delta\) can also be read as a <span class="g" data-g="discounting">discount factor</span>: the future counts less than the present.</li>
</ul>
<div data-w="deltaRounds" data-o='{"delta":0.8}'></div>
<p>In the <b>experiment</b>, the rule was: exactly 20 rounds for sure, then continuation with probability 50% after every round. The expected length is \(20 + \frac{0.5}{1-0.5} = 21\) rounds; the realised mean was 21.0 (range 20–29) [[si:27|SI p. 27]]. The theory, in contrast, mostly uses \(\delta \to 1\) (no discounting, infinitely many rounds).</p>
`,
      quiz: [
        { t: 'num', q: 'With δ = 0.8, what is the expected number of rounds?', a: 5, tol: 0.01, show: '1/(1−0.8) = 5' },
        { t: 'num', q: 'Experiment rule: 20 sure rounds, then continue with probability 0.5 after each round. Expected total number of rounds?', a: 21, tol: 0.01, hint: 'After round 20, the number of extra rounds is geometric starting at 0: mean p/(1−p).', show: '20 + 0.5/0.5 = 21' },
        { t: 'tf', q: 'With a continuation probability, the players know which round is the last one.', a: false, e: 'There is never a known last round; that is precisely why backward induction does not apply.' }
      ]
    },
    {
      id: 'discounted', title: 'Payoffs of the repeated game (SI eqs. 3–4)',
      refs: [['si', 5, 'SI eq. (3)'], ['si', 6, 'SI eq. (4), δ → 1'], ['main', 5, 'Methods: weighted average payoff']],
      body: String.raw`
<p>If the contribution vector in round \(t\) is \(x(t)\), player \(i\)'s payoff for the whole repeated game is the weighted average</p>
<div class="eq">\[\pi_i = (1-\delta)\sum_{t=0}^{\infty}\delta^t\,u_i\big(e,x(t)\big).\]<span class="eqn">SI (3)</span></div>
<p>The weights \((1-\delta)\delta^t\) sum to 1, so \(\pi_i\) is on the same scale as a one-round payoff: if every round gives \(u\), then \(\pi_i=u\). It is also proportional to the <b>expected total payoff</b>, \(\mathbb E[\sum_{t<T}u(t)] = \sum_t \delta^t u(t)\).</p>
<p>When \(\delta\to1\), the weighted average becomes the long-run average payoff per round</p>
<div class="eq">\[\pi_i = \lim_{T\to\infty}\frac1T\sum_{t=0}^{T-1}u_i\big(e,x(t)\big),\]<span class="eqn">SI (4)</span></div>
<p>which exists for bounded-memory strategies. The evolutionary analysis (Figs. 2d–f, 3, ED 1–6) uses this \(\delta=1\) case.</p>

<div data-w="discountStream"></div>

<h2>The key computation behind everything</h2>
<p>A player who gets \(a\) in the first round and \(b\) in all later rounds earns</p>
<div class="eq">\[\pi = (1-\delta)a + (1-\delta)\sum_{t\ge1}\delta^t b = (1-\delta)\,a + \delta\, b.\]</div>
<p>Memorise this: “today's payoff weighted by \(1-\delta\), the future weighted by \(\delta\)”. Proposition 1's deviation payoff is exactly of this form.</p>
`,
      quiz: [
        { t: 'num', q: 'δ = 0.75. A player gets 1.0 in round 0 and 0.4 in every later round. What is π?', a: 0.55, tol: 0.001, show: '0.25·1.0 + 0.75·0.4 = 0.55' },
        { t: 'mcq', q: 'Why multiply by \\((1-\\delta)\\) in SI eq. (3)?', o: ['To make π comparable to a one-round payoff (weights sum to 1)', 'Because the first round is not counted', 'To convert tokens into dollars', 'To account for errors'], a: 0 },
        { t: 'num', q: 'δ = 0.5. Payoffs alternate 1, 0, 1, 0, … starting with 1 in round 0. What is π?', a: 0.6667, tol: 0.002, hint: 'Sum over even t of δ^t = 1/(1−δ²).', show: '(1−δ)/(1−δ²) = 1/(1+δ) = 2/3', e: 'Only even rounds pay 1: π = (1−δ)·Σ δ^{2k} = (1−δ)/(1−δ²) = 1/(1+δ).' }
      ]
    },
    {
      id: 'strategies', title: 'Strategies: ALLD, Grim, TFT, WSLS',
      refs: [['si', 5, 'ALLD and Grim (SI §1.2)'], ['si', 21, 'WSLS (SI §4.4)'], ['main', 3, 'WSLS definition']],
      body: String.raw`
<p>A <b>strategy</b> tells a player what to contribute in each round as a function of the endowments and the whole history. Four strategies matter in the paper:</p>
<table>
<tr><th>Strategy</th><th>Rule</th><th>Memory-1 vector \((p_0;p_{CC},p_{CD},p_{DC},p_{DD})\)</th></tr>
<tr><td><span class="g" data-g="alld">ALLD</span></td><td>never contribute</td><td>(0; 0, 0, 0, 0)</td></tr>
<tr><td><span class="g" data-g="grim">Grim</span></td><td>contribute fully until someone has ever contributed less than everything; then contribute nothing forever</td><td>approximately (1; 1, 0, 0, 0)</td></tr>
<tr><td><span class="g" data-g="tft">TFT</span></td><td>start cooperating, then copy the co-player's last move</td><td>(1; 1, 0, 1, 0)</td></tr>
<tr><td><span class="g" data-g="wsls">WSLS</span></td><td>contribute fully in round 1, and whenever <b>all players made the same relative contribution</b> in the last round; otherwise contribute nothing</td><td>(1; 1, 0, 0, 1)</td></tr>
</table>
<p>Subscripts are from the player's own perspective: \(p_{CD}\) = probability to cooperate after “I cooperated, you defected”.</p>
<div class="callout key"><div class="ct">Why WSLS is called Win-Stay Lose-Shift</div>
<p>From one's own perspective, CC (reward) and DC (temptation) are “wins”: stay with the same action (C after CC, D after DC). CD (sucker) and DD (punishment) are “losses”: switch (D after CD, C after DD). The paper's \(n\)-player continuous generalisation: cooperate iff everybody chose the same relative contribution last round.</p></div>
<div data-w="strategyDuel" data-o='{"s1":"WSLS","s2":"WSLS","eps":0.05}'></div>
<p>Try: <b>Grim vs Grim with errors</b>: one mistake and cooperation is lost for good. <b>TFT vs TFT</b>: a mistake triggers long echoes of alternating defection. <b>WSLS vs WSLS</b>: after a mistake, one round of mutual defection, then back to cooperation. This error-correction is why WSLS, not Grim, evolves in the paper's simulations (main text p. 3).</p>
`,
      quiz: [
        { t: 'mcq', q: 'Which memory-1 vector \\((p_{CC},p_{CD},p_{DC},p_{DD})\\) is WSLS?', o: ['(1, 0, 0, 1)', '(1, 0, 1, 0)', '(1, 0, 0, 0)', '(1, 1, 0, 0)'], a: 0, e: '(1,0,1,0) is TFT, (1,0,0,0) is the Grim approximation, (1,1,0,0) is “repeat my own last move”.' },
        { t: 'mcq', q: 'Two WSLS players; in round t player 1 defects by mistake. What happens in rounds t+1 and t+2 (no more errors)?', o: ['DD then CC', 'DC then CD', 'DD forever', 'CC immediately'], a: 0, e: 'After DC (from P1\'s view) P1 stays with D (win), P2 (who got CD, a loss) shifts to D → DD. After DD both shift to C → CC.' },
        { t: 'mcq', q: 'Two TFT players; player 1 defects once by mistake. What follows (no more errors)?', o: ['Alternating CD, DC, CD, … forever', 'DD forever', 'Back to CC after one round', 'CC immediately'], a: 0, e: 'TFT copies: the defection bounces back and forth forever, until another error.' }
      ]
    },
    {
      id: 'spe', title: 'Subgame perfection & the one-shot deviation principle',
      refs: [['si', 10, 'SI §3: subgame perfect equilibrium'], ['si', 37, 'Proof of Prop. 1 uses the one-shot deviation principle'], ['main', 5, 'Methods: equilibrium analysis']],
      body: String.raw`
<p>A strategy profile is a <span class="g" data-g="spe">subgame-perfect equilibrium</span> (SPE) if, <b>after every possible history</b>, no player can gain by deviating. It refines Nash equilibrium: every SPE is a Nash equilibrium, but not conversely. The point is <b>credibility</b>: a threat to punish must also be optimal to carry out once a deviation has happened.</p>
<div class="callout intuition"><div class="ct">Example of a non-credible threat</div>
<p>“If you ever defect, I will contribute everything forever while you keep defecting” is not a threat. “If you ever defect, nobody contributes ever again” (Grim) is credible: once everyone defects, no single player wants to start contributing alone, because of (IF).</p></div>

<h2>The one-shot deviation principle</h2>
<p>Checking all possible deviations (infinitely many strategies) is hopeless. In discounted games, the <span class="g" data-g="one-shot deviation">one-shot deviation principle</span> says a profile is subgame perfect <b>iff</b> no player can gain by deviating in <b>one single round</b> and then following the strategy again. The paper uses it to prove Props. 1 and 9 [[si:37|SI p. 37]], [[si:40|SI p. 40]].</p>

<h2>Recipe: is Grim an SPE?</h2>
<div class="steps" data-title="One-shot deviations from Grim">
  <div class="step"><b>On the cooperative path</b> (nobody defected yet): staying gives \(u_i(\mathbf1)\) forever, i.e. \(\pi = u_i(\mathbf1)\).</div>
  <div class="step">Best one-shot deviation: contribute nothing today (by IF, any partial contribution is worse). Today: \(u_i(\mathbf 1_{-i})\). Afterwards all Grim players punish: \(u_i(\mathbf 0)\) forever. Deviation value: \((1-\delta)u_i(\mathbf1_{-i}) + \delta u_i(\mathbf0)\).</div>
  <div class="step">No gain iff \(u_i(\mathbf1) \ge (1-\delta)u_i(\mathbf1_{-i}) + \delta u_i(\mathbf0)\), i.e. \(\delta\big(u_i(\mathbf1_{-i})-u_i(\mathbf0)\big)\ge u_i(\mathbf1_{-i})-u_i(\mathbf1)\).</div>
  <div class="step"><b>Off the path</b> (someone defected): everybody else contributes 0 forever. Contributing something today lowers my payoff (IF) and changes nothing later. So no profitable deviation.</div>
  <div class="step">Hence Grim is an SPE iff the inequality of step 3 holds for every player with \(e_i>0\). That is Proposition 1 (Chapter 7).</div>
</div>
`,
      quiz: [
        { t: 'tf', q: 'Every Nash equilibrium of the repeated game is subgame perfect.', a: false, e: 'The converse holds: every SPE is a Nash equilibrium.' },
        { t: 'mcq', q: 'The one-shot deviation principle lets us check subgame perfection by considering…', o: ['only deviations in a single round followed by a return to the strategy', 'only the first round', 'only deviations to ALLD', 'all finite-state automata'], a: 0 },
        { t: 'num', q: 'Symmetric 2-player PGG, r = 1.6, e = (½, ½). u(1) = 0.8, u(1₋ᵢ) = 0.9, u(0) = 0.5. Smallest δ for which Grim is an SPE?', a: 0.25, tol: 0.001, hint: 'δ ≥ (u(1₋ᵢ) − u(1)) / (u(1₋ᵢ) − u(0)).', show: '(0.9−0.8)/(0.9−0.5) = 0.25', e: 'Check: u(1)=1.6·1/2=0.8; deviating gives 0.5 + 1.6·0.5/2 = 0.9; u(0)=0.5. δ* = 0.1/0.4 = 0.25.' }
      ]
    }
  ]
});
