/* Chapter 3 — Memory-1 strategies and Markov chains (primer) */
SDU.chapter({
  id: 'c03', part: 'I', partTitle: 'Part I — Primers', num: 3, title: 'Memory-1 strategies & Markov chains',
  summary: 'How a repeated game between memory-1 strategies becomes a Markov chain, how to compute payoffs with SI eqs. (24)–(25), and why errors make the chain ergodic.',
  intro: 'All evolutionary computations in the paper rest on one trick: when players only remember the last round, the repeated game is a Markov chain over round outcomes, and payoffs follow from linear algebra.',
  sections: [
    {
      id: 'mem1', title: 'Memory-1 strategies with m contribution levels',
      refs: [['main', 5, 'Methods: p = (p_{0,k}, p_{x,k})'], ['si', 17, 'SI §4.1'], ['si', 18, 'SI §4.1 continued']],
      body: String.raw`
<p>The evolutionary analysis makes two simplifications (SI §4.1):</p>
<ol>
  <li>Players choose among a finite set of contribution levels \(X = \{\hat x_1,\dots,\hat x_m\}\). In the paper \(X_1=\{0,1\}\), \(X_2=\{0,\tfrac12,1\}\), \(X_3=\{0,\tfrac13,\tfrac23,1\}\), i.e. \(m=2,3,4\) equally spaced levels \(\hat x_k = \tfrac{k-1}{m-1}\).</li>
  <li>Players use <span class="g" data-g="memory-1">memory-1</span> strategies: the next contribution depends only on the last round's contribution vector \(x\in X^n\).</li>
</ol>
<p>A memory-1 strategy is a vector \(p=(p_{0,k},\,p_{x,k})\):</p>
<ul>
  <li>\(p_{0,k}\) = probability to choose \(\hat x_k\) in the first round, with \(\sum_k p_{0,k}=1\);</li>
  <li>\(p_{x,k}\) = probability to choose \(\hat x_k\) after the previous round's outcome \(x\), with \(\sum_k p_{x,k}=1\) for each of the \(m^n\) outcomes \(x\).</li>
</ul>
<p><b>Pure</b> (deterministic) strategies have all entries 0 or 1; <b>stochastic</b> strategies have arbitrary entries.</p>
<h2>Two players, two levels: the classic form</h2>
<p>With \(X=\{0,1\}\) (D, C) we drop \(k\) and write \(p_x\) = probability to cooperate: \(p=(p_0;\,p_{CC},p_{CD},p_{DC},p_{DD})\). Ignoring \(p_0\) (irrelevant when \(\delta=1\) with errors) there are \(2^4=16\) pure strategies; with \(p_0\) there are \(2^5=32\).</p>
<div class="callout key"><div class="ct">Counting strategies</div>
<p>Number of pure memory-1 strategies for \(n\) players and \(m\) levels: \(m^{m^n}\) (one choice among \(m\) for each of the \(m^n\) outcomes), times \(m\) for the first move if it matters. For \(n=2\): \(m=2\) → 16; \(m=3\) → \(3^9=19\,683\); \(m=4\) → \(4^{16}\approx 4.3\times10^9\). That is why Fig. 3 for \(m=3,4\) uses <b>simulations</b>, while \(m=2\) can be solved exactly.</p></div>
`,
      quiz: [
        { t: 'num', q: 'How many pure memory-1 strategies (ignoring the first move) exist for 2 players and m = 3 contribution levels?', a: 19683, tol: 0.5, hint: 'There are 3² = 9 possible previous outcomes; for each, choose one of 3 levels.', show: '3⁹ = 19 683' },
        { t: 'mcq', q: 'Why can the paper ignore \\(p_0\\) in Figs. 3 and ED 1–5?', o: ['Because δ = 1 and errors make payoffs independent of the first round', 'Because everyone cooperates in round 1', 'Because the first round is not paid', 'Because p₀ = p_CC always'], a: 0 }
      ]
    },
    {
      id: 'matrix', title: 'The transition matrix M',
      refs: [['si', 18, 'SI: m_{x,x\'} = p¹_{x,k₁}·…·pⁿ_{x,kₙ}'], ['si', 48, 'CalcPay: the 4×4 matrix']],
      body: String.raw`
<p>The <b>state</b> of the <span class="g" data-g="markov chain">Markov chain</span> is the outcome of the last round, \(x\in X^n\) (\(m^n\) states). Players choose independently, so the probability to move from \(x\) to \(x'=(\hat x_{k_1},\dots,\hat x_{k_n})\) is the product</p>
<div class="eq">\[m_{x,x'} = p^1_{x,k_1}\cdot p^2_{x,k_2}\cdots p^n_{x,k_n}.\]</div>
<h2>Two players, C/D</h2>
<p>Order the states CC, CD, DC, DD from player 1's view. Player 2 sees state CD as DC, so player 2's strategy \(q\) is read “swapped”:</p>
<div class="eq">\[M=\begin{pmatrix}
p_{CC}q_{CC} & p_{CC}(1-q_{CC}) & (1-p_{CC})q_{CC} & (1-p_{CC})(1-q_{CC})\\
p_{CD}q_{DC} & p_{CD}(1-q_{DC}) & (1-p_{CD})q_{DC} & (1-p_{CD})(1-q_{DC})\\
p_{DC}q_{CD} & p_{DC}(1-q_{CD}) & (1-p_{DC})q_{CD} & (1-p_{DC})(1-q_{CD})\\
p_{DD}q_{DD} & p_{DD}(1-q_{DD}) & (1-p_{DD})q_{DD} & (1-p_{DD})(1-q_{DD})
\end{pmatrix}\]</div>
<p>This is exactly the matrix in the MATLAB routine <code>CalcPay</code> [[si:48|SI p. 48]], where rows 2 and 3 use <code>q(3)</code> and <code>q(2)</code>.</p>
<div data-w="markovChain" data-o='{"p":[1,0,0,1],"q":[1,0,1,0],"eps":0.02}'></div>
<div class="callout warn"><div class="ct">Classic reproduction bug</div>
<p>Forgetting to swap \(q_{CD}\) and \(q_{DC}\) for player 2 gives wrong payoffs for all asymmetric strategy pairs, while symmetric pairs (e.g. WSLS vs WSLS) still look right. Test your code on TFT vs ALLD and WSLS vs TFT.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'In state CD (player 1 cooperated, player 2 defected), which entry of player 2\'s strategy q gives player 2\'s probability to cooperate?', o: ['q_CD', 'q_DC', 'q_CC', 'q_DD'], a: 1, e: 'From player 2\'s own perspective, the outcome was “I defected, you cooperated” = DC.' },
        { t: 'num', q: 'WSLS (player 1) vs TFT (player 2), no errors. From state DD, what is the probability to move to CC?', a: 0, tol: 0.001, hint: 'WSLS after DD cooperates; TFT after DD (co-player defected) defects.', show: '1·0 = 0 (the next state is CD)', e: 'WSLS: p_DD = 1. TFT from its own view DD: q_DD = 0. So next state is CD with probability 1.' }
      ]
    },
    {
      id: 'stationary', title: 'Payoffs: SI eqs. (24)–(25)',
      refs: [['si', 18, 'SI eqs. (24), (25)'], ['si', 44, 'payoff(): null(M\'−I)']],
      body: String.raw`
<p>Let \(v^0\) be the distribution of the first-round outcome, \(v^0_x = p^1_{0,k_1}\cdots p^n_{0,k_n}\). The probability to be in each state at round \(t\) is \(v^0M^t\). The discounted frequency of each outcome is</p>
<div class="eq">\[v = (1-\delta)\sum_{t\ge0}\delta^t v^0 M^t = (1-\delta)\,v^0\,(I-\delta M)^{-1}.\]<span class="eqn">SI (24)</span></div>
<p>(The geometric series of matrices sums to \((I-\delta M)^{-1}\) because \(\delta<1\).) The payoffs are then simply averages over outcomes:</p>
<div class="eq">\[\pi = \sum_{x\in X^n} v_x\,u(e,x).\]<span class="eqn">SI (25)</span></div>
<p>The cooperation rate of player \(i\) is \(\sum_x v_x x_i\).</p>
<h2>The limit δ → 1</h2>
<p>As \(\delta\to1\), \(v\) tends to a <b>left eigenvector</b> of \(M\) for eigenvalue 1: the <span class="g" data-g="stationary">stationary distribution</span>, \(vM=v\), \(\sum_x v_x=1\). The MATLAB code computes it with <code>v = null(M' - eye(m^2)); v = v/sum(v)</code>.</p>
<div class="callout note"><div class="ct">Pseudocode</div>
<pre>function payoffs(p, q, e, r, eps, delta):
    p_eff = (1-eps)*p + eps*(1-p)         # errors, two levels
    q_eff = (1-eps)*q + eps*(1-q)
    M = 4x4 matrix as above (q read in swapped order)
    if delta == 1:
        solve v (I - M) = 0 with sum(v) = 1   # left eigenvector
    else:
        v0 = first-round distribution from p0, q0
        v  = (1-delta) * v0 * inverse(I - delta*M)
    u1 = [u1(CC), u1(CD), u1(DC), u1(DD)]  # one-shot payoffs, eq. (1)
    u2 = [u2(CC), u2(CD), u2(DC), u2(DD)]
    return v·u1, v·u2, v[CC]+v[CD], v[CC]+v[DC]   # payoffs, coop rates</pre></div>
<div class="steps" data-title="Example: WSLS vs WSLS with errors ε">
  <div class="step">Effective strategy \((1-\varepsilon,\varepsilon,\varepsilon,1-\varepsilon)\) for both players.</div>
  <div class="step">From CC the chain stays in CC with probability \((1-\varepsilon)^2\); from DD it returns to CC with probability \((1-\varepsilon)^2\).</div>
  <div class="step">The pair leaves CC at rate \(\approx2\varepsilon\) (one of two players errs) and then spends two rounds outside (CD or DC, then DD) before returning. Solving \(vM=v\) gives \(v_{CC}\approx 1-4\varepsilon\) for small \(\varepsilon\) (e.g. 0.961 for \(\varepsilon=0.01\)): WSLS pairs cooperate almost all the time.</div>
  <div class="step">Compare Grim (1,0,0,0) vs Grim with errors: \(v_{DD}\to\) large: after a single error the pair is stuck in DD until a lucky double error restores CC.</div>
</div>
`,
      quiz: [
        { t: 'mcq', q: 'What does the vector v in SI eq. (24) contain?', o: ['The (discounted) frequency of each round outcome', 'The strategies of the players', 'The payoff of each player', 'The probability to switch strategies'], a: 0 },
        { t: 'tf', q: 'For δ → 1, v is a right eigenvector of M with eigenvalue 1.', a: false, e: 'It is a left eigenvector (row vector): vM = v. MATLAB gets it as null(M\' − I).' },
        { t: 'num', q: 'Two players, X = {0,1}, aligned inequality e = (0.75, 0.25), r = (1.9, 1.3). The stationary distribution is v = (0.9, 0.05, 0.05, 0) over (CC, CD, DC, DD). Player 1\'s cooperation rate?', a: 0.95, tol: 0.001, show: 'v_CC + v_CD = 0.95' }
      ]
    },
    {
      id: 'errors', title: 'Errors and ergodicity',
      refs: [['si', 18, 'Effective strategy (1−ε)p + ε/(m−1)(1−p)'], ['main', 5, 'Methods: errors make the dynamics ergodic'], ['si', 19, 'Results largely independent of ε']],
      body: String.raw`
<p>With probability \(\varepsilon\) a player implements a different level than intended; each of the \(m-1\) other levels is equally likely. The <b>effective</b> strategy is</p>
<div class="eq">\[\tilde p = (1-\varepsilon)\,p + \frac{\varepsilon}{m-1}\,(1-p).\]</div>
<p>For a pure strategy: the intended level gets \(1-\varepsilon\), every other level \(\varepsilon/(m-1)\). Consequences:</p>
<ul>
  <li>every entry of \(M\) is positive → the chain is <span class="g" data-g="ergodic">ergodic</span> → a <b>unique</b> stationary distribution exists;</li>
  <li>for \(\delta=1\), payoffs no longer depend on the first round, so \(p_0\) can be dropped;</li>
  <li>errors penalise unforgiving strategies (Grim) and favour error-correcting ones (WSLS).</li>
</ul>
<div class="callout warn"><div class="ct">Which parameters where?</div>
<ul>
<li>Fig. 2d–f: stochastic strategies <b>without</b> errors (stochastic entries already make the chain mixing).</li>
<li>Fig. 3: pure strategies, \(\varepsilon=0.001\).</li>
<li>ED Figs. 1–5: pure strategies, \(\varepsilon=0.05\).</li>
<li>ED Fig. 6 (automata): \(\varepsilon=0\), to allow neutral invasions.</li>
<li>Fig. 4 theory: stochastic strategies, \(\varepsilon=0.001\).</li>
</ul></div>
`,
      quiz: [
        { t: 'num', q: 'm = 4 levels, ε = 0.03. A pure strategy intends level 1. Probability of choosing level 3?', a: 0.01, tol: 0.0001, show: 'ε/(m−1) = 0.03/3 = 0.01' },
        { t: 'tf', q: 'In the finite-state-automata simulations (ED Fig. 6), the error rate is set to ε = 0.', a: true, e: 'Methods p. 6: “the error rate has been set to ε = 0 to allow for neutral invasions”.' },
        { t: 'mcq', q: 'Main reason why errors are useful mathematically for δ = 1?', o: ['They make the Markov chain ergodic, so the stationary distribution is unique', 'They make strategies pure', 'They make payoffs linear', 'They speed up the simulation'], a: 0 }
      ]
    }
  ]
});
