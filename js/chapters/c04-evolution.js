/* Chapter 4 — Evolutionary dynamics (primer) */
SDU.chapter({
  id: 'c04', part: 'I', partTitle: 'Part I — Primers', num: 4, title: 'Evolutionary dynamics & introspection',
  summary: 'From equilibria to learning: the Fermi rule, introspection dynamics, the exact 256-state process and its invariant distribution, and evolutionary stability.',
  intro: 'Equilibrium analysis says what can be sustained; evolutionary analysis asks what players actually learn to do when they start as defectors. The paper introduces a new learning process for unequal players: introspection dynamics.',
  sections: [
    {
      id: 'why', title: 'Why an evolutionary analysis?',
      refs: [['main', 2, '“we study when it is that cooperation can evolve”'], ['si', 16, 'SI §4 intro'], ['main', 5, 'Methods: evolutionary analysis']],
      body: String.raw`
<p>Repeated games have <b>many</b> equilibria (folk theorem): full cooperation, full defection and everything in between. Knowing that cooperation is <em>feasible</em> does not tell us whether players will <em>reach</em> it. The evolutionary analysis therefore assumes players “have not yet settled on a particular equilibrium”: they start with ALLD and gradually adopt more profitable strategies.</p>
<ul>
  <li><b>Static</b> question (Chapter 7): for which endowments is cooperation an equilibrium?</li>
  <li><b>Dynamic</b> question (Chapter 8): starting from defection, how much cooperation emerges on average over a long learning process?</li>
</ul>
<p>The paper finds the two answers agree qualitatively, with one twist: under noise the relevant equilibrium is <b>WSLS</b>, not Grim.</p>
`,
      quiz: [
        { t: 'mcq', q: 'In the evolutionary simulations, what strategy do the players start with?', o: ['ALLD', 'WSLS', 'A random strategy', 'TFT'], a: 0, e: 'SI p. 19: “we have assumed that initially all players use ALLD”.' }
      ]
    },
    {
      id: 'fermi', title: 'Introspection dynamics and the Fermi rule',
      refs: [['si', 19, 'SI §4.2, eq. (26)'], ['main', 5, 'Methods: ρ = (1 + e^{−s(π̃−π)})^{−1}']],
      body: String.raw`
<p>Standard evolutionary processes (imitate the successful, or reproduce in proportion to payoff) assume players are interchangeable. Among <b>unequals</b> this is odd: a strategy that is good for a rich player may be bad for a poor one. Multi-population models are unrealistic for small groups. So the paper introduces <span class="g" data-g="introspection">introspection dynamics</span>:</p>
<div class="steps" data-title="One elementary time step">
  <div class="step">Choose one of the \(n\) players at random (probability \(1/n\)).</div>
  <div class="step">That player picks a random alternative strategy \(\tilde p\) (co-players' strategies stay fixed).</div>
  <div class="step">They compare their current payoff \(\pi_i\) with the payoff \(\tilde\pi_i\) they would have obtained with \(\tilde p\) “all along”.</div>
  <div class="step">They switch with probability \(\rho_s(\pi_i,\tilde\pi_i) = \dfrac{1}{1+\exp\big(-s(\tilde\pi_i-\pi_i)\big)}\) (SI eq. 26).</div>
</div>
<p>The <span class="g" data-g="fermi">Fermi function</span> has one parameter, the <span class="g" data-g="selection strength">selection strength</span> \(s\ge0\):</p>
<ul>
  <li>\(s=0\): \(\rho=\tfrac12\) always — random drift;</li>
  <li>\(s\to\infty\): switch only if \(\tilde\pi_i\ge\pi_i\) (ties: probability ½);</li>
  <li>the paper uses \(s=1000\): strong selection, but payoffs are \(O(1)\) so a difference of 0.005 still gives \(\rho\approx0.007\) vs 0.993.</li>
</ul>
<div data-w="fermi" data-o='{"s":1000}'></div>
<div class="callout key"><div class="ct">No absorbing states</div>
<p>For finite \(s\), every switch has positive probability, so the process is <b>ergodic</b>: even an equilibrium is eventually left “owing to chance” (Methods p. 5). The quantity of interest is therefore the <b>long-run average</b> cooperation, not a final state.</p></div>
`,
      quiz: [
        { t: 'num', q: 's = 1000. A player\'s alternative strategy would earn 0.003 more. Switching probability ρ?', a: 0.9526, tol: 0.001, show: '1/(1+e^{−3}) ≈ 0.953' },
        { t: 'num', q: 's = 0. Switching probability for any payoff difference?', a: 0.5, tol: 0.0001 },
        { t: 'tf', q: 'In introspection dynamics, players copy the strategy of a more successful co-player.', a: false, e: 'They compare with a randomly drawn alternative strategy, evaluated against the co-players\' current strategies — no copying. That is what makes it suitable for unequal players.' }
      ]
    },
    {
      id: 'exact', title: 'The exact method: a Markov chain over strategy profiles',
      refs: [['si', 20, 'SI §4.3, eq. (27)'], ['si', 45, 'ExpectedIntrospectionDynamics']],
      body: String.raw`
<p>If each player chooses among \(k\) pure strategies, the learning process itself is a Markov chain on the \(k^n\) <b>strategy profiles</b> \(P=(p_1,\dots,p_n)\). Transition probabilities (SI eq. 27):</p>
<div class="eq">\[w_{P,\tilde P}=\begin{cases}
\dfrac{1}{n(k-1)}\,\rho_s(\pi_i,\tilde\pi_i) & \text{if } \tilde P \text{ differs from } P \text{ only in player } i\text{'s strategy},\\[2mm]
1-\sum_{\tilde P\neq P} w_{P,\tilde P} & \text{if } \tilde P=P,\\[1mm]
0 & \text{otherwise.}\end{cases}\]<span class="eqn">SI (27)</span></div>
<ul>
  <li>Expected state distribution after \(t\) steps: \(y(t) = y(0)W^t\). Starting from ALLD vs ALLD gives the <b>expected trajectories</b> of ED Fig. 1 (bottom row).</li>
  <li>Long run: the unique <span class="g" data-g="invariant">invariant distribution</span> \(y=yW\), found by solving \((I_{256}-W^{\top})y^\top=0\).</li>
</ul>
<p>For \(n=2\) and \(X=\{0,1\}\): \(k=16\) strategies when \(\delta=1\) → \(16^2=256\) states; \(k=32\) when \(\delta<1\) (first move matters) → 1024 states.</p>
<div class="callout note"><div class="ct">Pseudocode</div>
<pre>strategies = all 16 vectors (pCC,pCD,pDC,pDD) in {0,1}^4
for each pair (a, b): Pay1[a,b], Pay2[a,b], Coop1[a,b], Coop2[a,b] = CalcPay(a, b)
W = zeros(256, 256)                      # state index = 16*a + b
for a, b:
    for a2 != a: W[(a,b),(a2,b)] = 1/(2*15) * fermi(s, Pay1[a2,b] - Pay1[a,b])
    for b2 != b: W[(a,b),(a,b2)] = 1/(2*15) * fermi(s, Pay2[a,b2] - Pay2[a,b])
    W[(a,b),(a,b)] = 1 - sum of the row
y = left eigenvector of W for eigenvalue 1, normalised   # invariant distribution
average cooperation = sum over states of y * (Coop1 + Coop2)/2</pre></div>
<div data-w="introRun" data-o='{"t":4}'></div>
`,
      quiz: [
        { t: 'num', q: 'Two players, 16 strategies each. Probability that, in one step, player 1 is chosen and tries one specific alternative strategy?', a: 0.03333, tol: 0.0002, hint: '1/n · 1/(k−1)', show: '1/2 · 1/15 = 1/30' },
        { t: 'mcq', q: 'How many states does the exact process have when δ < 1 (two players, X = {0,1})?', o: ['256', '1024', '32', '16'], a: 1, e: 'k = 32 pure strategies including the first move, so 32² = 1024 profiles.' },
        { t: 'tf', q: 'The invariant distribution depends on the initial state (ALLD vs ALLD).', a: false, e: 'The process is ergodic for finite s, so the invariant distribution is unique. The initial state only matters for the transient trajectory (ED Fig. 1).' }
      ]
    },
    {
      id: 'stability', title: 'Evolutionary stability and neutral drift',
      refs: [['si', 21, 'Evolutionary stability of WSLS'], ['si', 22, 'Prop. 11'], ['si', 23, 'Ergodicity & oscillations']],
      body: String.raw`
<p>Being a subgame-perfect equilibrium means nobody can <em>gain</em> by deviating. It does not prevent <b>neutral</b> deviations, with exactly the same payoff, which can drift in and open the door to others. The SI summarises a long debate:</p>
<ul>
  <li>Without errors, TFT can be neutrally invaded by ALLC (Selten &amp; Hammerstein); no pure strategy is <span class="g" data-g="ess">evolutionarily stable</span> in the repeated PD (Boyd &amp; Lorberbaum, 1987); similar results for mixtures and stochastic strategies.</li>
  <li>García &amp; van Veelen: there are always neutral “stepping-stone” mutants; cooperation comes and goes in cycles.</li>
  <li><b>With errors</b>, every history occurs with positive probability, so there are no “off-path” neutral mutants. Boyd (1989): a strategy that is a <em>strict</em> best response to itself after every history (strong perfect equilibrium) is evolutionarily stable.</li>
</ul>
<p>Proposition 11 applies this to WSLS: if the WSLS condition holds <b>strictly</b> and all endowments are positive, then for small enough error rates WSLS is evolutionarily stable, even against strategies with arbitrarily long memory.</p>
<div class="callout key"><div class="ct">Stable ≠ permanent</div>
<p>Introspection dynamics is ergodic, so even an evolutionarily stable WSLS group is eventually left by chance; trajectories oscillate (ED Fig. 1, top row). Stability matters because it makes such exits <b>rare</b>, so WSLS dominates the long-run average.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'According to Boyd (1989), what makes evolutionary stability possible in repeated games?', o: ['Errors, which make every history reachable', 'Longer memory', 'Larger populations', 'Discounting alone'], a: 0 },
        { t: 'multi', q: 'Which conditions appear in Proposition 11 (evolutionary stability of WSLS)?', o: ['The WSLS inequality (28) holds strictly', 'All endowments are positive', 'The error rate is small enough', 'Players use memory-1 strategies only'], a: [0, 1, 2], e: 'No restriction on mutant strategies: they may have arbitrarily long memory.' }
      ]
    }
  ]
});
