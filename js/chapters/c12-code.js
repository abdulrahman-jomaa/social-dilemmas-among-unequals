/* Chapter 12 — From the MATLAB code to pseudocode (SI §7.2) */
SDU.chapter({
  id: 'c12', part: 'III', partTitle: 'Part III — Deep dives', num: 12, title: 'From MATLAB to pseudocode',
  summary: 'Every routine of SI §7.2 explained line by line and rewritten as language-neutral pseudocode, with the pitfalls to avoid, a figure-by-figure parameter map and a reproduction checklist.',
  intro: 'You will implement the reproduction in Python later. This chapter prepares it: what each MATLAB function does, its exact conventions (state ordering, perspective, indexing), and where it is fragile.',
  sections: [
    {
      id: 'overview', title: 'Overview of the code',
      refs: [['si', 43, 'SI §7.2 introduction'], ['main', 6, 'Code availability']],
      body: String.raw`
<p>The SI prints two-player MATLAB code (the \(n\)-player versions are “available from the authors upon request”):</p>
<table>
<tr><th>Function</th><th>Purpose</th><th>Used for</th><th>PDF page</th></tr>
<tr><td><code>payoff(P1,P2,e1,r1,r2,m)</code></td><td>payoffs of two memory-1 players with \(m\) levels, δ = 1</td><td>simulations</td><td>[[si:43|43–44]]</td></tr>
<tr><td><code>SimulateIntrospection(e1,r1,r2,epsi,m,s,nGen)</code></td><td>one run of introspection dynamics</td><td>Fig. 3, Fig. 4 theory, ED 1 (top)</td><td>[[si:44|44–45]]</td></tr>
<tr><td><code>getrandomstrategy(m,epsi)</code></td><td>random stochastic (or pure) mutant with errors</td><td>idem</td><td>[[si:45|45]]</td></tr>
<tr><td><code>ExpectedIntrospectionDynamics(e1,r1,r2,epsi,s,nGen)</code></td><td>exact 256-state process, expected trajectories</td><td>ED 1 (bottom), 2–4</td><td>[[si:45|45–47]]</td></tr>
<tr><td><code>CalcPay(p,q,POS1,POS2,epsi)</code></td><td>payoffs of two pure C/D memory-1 strategies</td><td>idem</td><td>[[si:48|48]]</td></tr>
<tr><td><code>EvolProcFSA(rvec,evec,nCL,s,nGen)</code>, <code>getrandomstrategy(S,nCL)</code>, <code>CalcPayoff(S1,S2,rvec,evec,nCL)</code></td><td>evolution among finite-state automata</td><td>ED 6</td><td>[[si:48|48–51]]</td></tr>
</table>
<div class="callout warn"><div class="ct">Not printed</div>
<p>Three-player code (Fig. 2d–f), the δ &lt; 1 / 32-strategy version (ED 4a), the benefits version (ED 5) and the invariant-distribution solver (“solve \((I_{256}-W^\top)y=0\)”, SI p. 20) are not printed; you must write them from the descriptions. The building blocks are all here.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Which printed function produces the expected trajectories of ED Fig. 1 (bottom row)?', o: ['ExpectedIntrospectionDynamics', 'SimulateIntrospection', 'payoff', 'EvolProcFSA'], a: 0 }
      ]
    },
    {
      id: 'payoff', title: 'payoff(): memory-1 payoffs with m levels',
      refs: [['si', 43, 'payoff()'], ['si', 44, 'v = null(M\'−eye)']],
      body: String.raw`
<p><b>Representation.</b> A strategy is an \(m^2\times m\) matrix stacked as \(m\) blocks of \(m\times m\): <code>P(i1 + (j-1)*m, i2)</code> = probability to choose level \(j\) next, given previous levels <code>i1</code> (row) and <code>i2</code> (column). Levels \(\hat x_k=(k-1)/(m-1)\).</p>
<pre>function payoff(P1, P2, e1, r1, r2, m):          # δ = 1 only
    e2 = 1 - e1
    for i1 in 1..m, i2 in 1..m:                  # one-shot outcomes
        j = (i1-1)*m + i2
        x = ((i1-1)/(m-1), (i2-1)/(m-1))
        PayOS[j] = (e1*r1*x1 + e2*r2*x2)/2 + ((1-x1)*e1, (1-x2)*e2)
        COS[j]   = x
    M = zeros(m², m²)
    for previous (i1, i2), next (j1, j2):
        M[(i1,i2) -> (j1,j2)] = P1[i1 + (j1-1)*m, i2] * P2[i1 + (j2-1)*m, i2]
    v = left eigenvector of M for eigenvalue 1, normalised to sum 1
    return pi = PayOS^T v, coop = COS^T v, v, COS, M</pre>
<div class="callout warn"><div class="ct">Pitfall 1: player 2's perspective</div>
<p>Both strategies are indexed by <code>(i1, i2)</code> = (player 1's level, player 2's level). So <code>P2</code> is read in the <b>absolute</b> orientation, not from player 2's own perspective. For random mutants this is just a relabelling and harmless; but if you feed a named strategy (e.g. TFT for player 2) you must transpose its blocks. <code>CalcPay</code> instead uses the own-perspective convention (it reads <code>q(3)</code> in state CD). Pick one convention in your code and test it.</p></div>
<div class="callout warn"><div class="ct">Pitfall 2: δ = 1 and ergodicity</div>
<p><code>null(M'-eye)</code> assumes a unique stationary distribution. With errors (\(\varepsilon>0\)) or fully stochastic strategies this holds; without errors and with pure strategies, the null space can be multi-dimensional and the result arbitrary. Use a robust solver (e.g. replace one equation by the normalisation) and assert uniqueness.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'In payoff(), the entry P1(i1 + (j1−1)·m, i2) is…', o: ['the probability that player 1 chooses level j1 after previous levels (i1, i2)', 'the payoff in state (i1, i2)', 'the probability that player 2 chooses i2', 'the transition matrix entry'], a: 0 },
        { t: 'tf', q: 'payoff() handles discounted games (δ < 1).', a: false, e: 'It returns the stationary distribution, i.e. δ = 1.' }
      ]
    },
    {
      id: 'simulate', title: 'SimulateIntrospection() and getrandomstrategy()',
      refs: [['si', 44, 'SimulateIntrospection'], ['si', 45, 'getrandomstrategy']],
      body: String.raw`
<pre>function SimulateIntrospection(e1, r1, r2, eps, m, s, nGen):
    P1 = P2 = ALLD                     # see pitfall 3
    (pi, coop) = payoff(P1, P2, e1, r1, r2, m)
    AvPi = pi; AvCoop = coop
    for t = 2..nGen:
        i   = random player in {1, 2}
        Mut = getrandomstrategy(m, eps)
        (piM, coopM) = payoff(Mut, P2, ...) if i == 1 else payoff(P1, Mut, ...)
        rho = 1 / (1 + exp(-s * (piM[i] - pi[i])))
        if rand() < rho:
            replace player i's strategy by Mut; pi = piM; coop = coopM
        AvPi   = (t-1)/t * AvPi   + pi/t       # running time averages
        AvCoop = (t-1)/t * AvCoop + coop/t
    return AvCoop, AvPi

function getrandomstrategy(m, eps):
    for each previous outcome (i1, i2):
        stochastic: v = diff(sort([0, U(0,1)^(m-1), 1]))   # uniform on the simplex
        pure:       v = unit vector at a random level
        Mut[(i1, i2), :] = v
    return (1-eps)*Mut + eps/(m-1) * (1 - Mut)             # errors</pre>
<p>Notes: the random number generator is seeded from the clock; the averages include the initial ALLD state (\(t=1\)); one mutant per step for one random player, evaluated against the current co-player.</p>
<div class="callout warn"><div class="ct">Pitfall 3: the initial ALLD</div>
<p>The code initialises <code>P1 = P2 = zeros(m^2, m)</code>: all-zero rows are not probability distributions (ALLD should put probability 1 on level 0, i.e. the first column equal to 1, with errors added). The payoff of this initial state is therefore not well defined. In your reproduction, define ALLD properly; it only affects the first steps of millions.</p></div>
<div class="callout note"><div class="ct">Errors for m levels</div>
<p>The error formula maps a pure row (1 on level \(k\)) to \(1-\varepsilon\) on \(k\) and \(\varepsilon/(m-1)\) elsewhere. For a stochastic row it gives \((1-\varepsilon)p_k+\tfrac{\varepsilon}{m-1}(1-p_k)\), which still sums to 1.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'How does getrandomstrategy draw a stochastic row uniformly from the simplex?', o: ['Sort m−1 uniform numbers with 0 and 1 and take differences', 'Draw m uniforms and normalise', 'Draw from a normal distribution', 'Use a Dirichlet(2,…,2)'], a: 0, e: 'Spacings of sorted uniforms are uniform on the simplex (= Dirichlet(1,…,1)). Normalising independent uniforms is not uniform.' },
        { t: 'num', q: 'm = 2, ε = 0.001. A pure mutant intends to cooperate after CC. Effective probability to cooperate?', a: 0.999, tol: 0.00001 }
      ]
    },
    {
      id: 'expected', title: 'ExpectedIntrospectionDynamics() and CalcPay()',
      refs: [['si', 45, 'ExpectedIntrospectionDynamics'], ['si', 46, 'POS1, POS2, Str, W'], ['si', 47, 'trajectories'], ['si', 48, 'CalcPay']],
      body: String.raw`
<pre>function ExpectedIntrospectionDynamics(e1, r1, r2, eps, s, nGen):
    e2 = 1 - e1
    POS1 = [(r1 e1 + r2 e2)/2,  r1 e1/2,  r2 e2/2 + e1,  e1]      # states CC, CD, DC, DD
    POS2 = [(r1 e1 + r2 e2)/2,  r1 e1/2 + e2,  r2 e2/2,  e2]      # (player 1's action first)
    Str  = the 16 binary vectors (pCC,pCD,pDC,pDD), 0000 ... 1111
    for a, b in 1..16:
        (Pay1[a,b], Pay2[a,b], Coop1[a,b], Coop2[a,b]) = CalcPay(Str[a], Str[b], POS1, POS2, eps)
    W = zeros(256, 256)                  # state index 16*(a-1) + b
    for a, b:
        for a2 != a: W[(a,b),(a2,b)] = rho(Pay1[a2,b] - Pay1[a,b]) / (2*15)
        for b2 != b: W[(a,b),(a,b2)] = rho(Pay2[a,b2] - Pay2[a,b]) / (2*15)
    W[k,k] = 1 - sum of row k
    y = e_1 (ALLD vs ALLD)
    for t = 1..nGen: y = y W; record y·Coop1, y·Coop2 and strategy marginals

function CalcPay(p, q, POS1, POS2, eps):
    p = (1-eps) p + eps (1-p);  q = (1-eps) q + eps (1-q)
    M = 4x4 matrix with rows CC, CD, DC, DD; row CD uses q(3), row DC uses q(2)
    v = stationary distribution of M
    return POS1·v, POS2·v, v(CC)+v(CD), v(CC)+v(DC)</pre>
<p>Strategy numbering: <code>Str</code> lists \(0000,0001,\dots,1111\) in binary order, so ALLD = row 1, TFT \(=1010\) = row 11, WSLS \(=1001\) = row 10, Grim \(=1000\) = row 9, ALLC \(=1111\) = row 16. This is the axis order of ED Fig. 2.</p>
<div class="callout key"><div class="ct">Invariant distribution (ED 2–5)</div>
<p>Not in the printed function: solve \(yW=y\), \(\sum y=1\). Then total contribution \(=\sum_{(a,b)}y_{ab}\,(\text{Coop1}_{ab}+\text{Coop2}_{ab})/2\) (or the sum, depending on the figure), payoff \(=\sum y_{ab}(\text{Pay1}_{ab}+\text{Pay2}_{ab})\), WSLS frequency of player 1 \(=\sum_by_{10,b}\).</p></div>
`,
      quiz: [
        { t: 'num', q: 'In the Str list (rows numbered from 1), which row is WSLS = (1,0,0,1)?', a: 10, tol: 0.1, hint: 'Binary 1001 = 9; rows start at 1.', show: 'row 10' },
        { t: 'num', q: 'Aligned inequality: e1 = 0.75, r = (1.9, 1.3). POS1 for state DC (player 1 defects, player 2 cooperates)?', a: 0.9125, tol: 0.0005, show: 'r2·e2/2 + e1 = 1.3·0.25/2 + 0.75 = 0.9125' },
        { t: 'mcq', q: 'In W, what is the probability of a transition in which player 1 switches to a specific strategy?', o: ['ρ/(2·15)', 'ρ/15', 'ρ/2', 'ρ'], a: 0 }
      ]
    },
    {
      id: 'fsa', title: 'The automata code (EvolProcFSA)',
      refs: [['si', 48, 'EvolProcFSA'], ['si', 49, 'getrandomstrategy for FSA'], ['si', 50, 'add/remove/action/arrow'], ['si', 51, 'CalcPayoff']],
      body: String.raw`
<p><b>Representation.</b> An automaton with \(\ell\) states is an \(\ell\times(\text{nCL}+1)\) matrix: column 1 = the level played in that state (1…nCL), columns 2…nCL+1 = next state for each co-player level. Start state 1. ALLD = <code>ones(1, nCL+1)</code>.</p>
<pre>function EvolProcFSA(r, e, nCL, s, nGen):
    S1 = S2 = ALLD;  (pi, coop) = CalcPayoff(S1, S2, ...)
    for t = 2..nGen:                         # same loop as SimulateIntrospection
        i = random player; Mut = mutate(S_i, nCL)
        evaluate, switch with prob. rho, update running averages

function mutate(S, nCL):                    # one of four mutations
    u = rand()
    if u < 0.30:                                       # add a state
        append row [random action, random targets in 1..l+1]
        redirect one random existing arrow to the new state
    if 0.30 <= u < 0.65 and l > 1:                     # remove a state
        pick state d; arrows into d -> random remaining state; renumber; delete row d
    if 0.65 <= u < 0.825:                              # change an action
        pick a state; assign a different random action
    if u >= 0.825 and l > 1:                           # change an arrow
        pick (state, co-player level); assign a different random target

function CalcPayoff(S1, S2, r, e, nCL):     # deterministic play, no errors
    (c1, c2) = (1, 1); history = []
    repeat:
        a1 = S1[c1].action; a2 = S2[c2].action
        record (c1, c2), contributions, one-round payoffs (eq. 1)
        if (c1, c2) seen before at index k: cycle = rounds after k up to now; stop
        c1 = S1[c1].next[a2]; c2 = S2[c2].next[a1]
    return averages over the cycle</pre>
<div class="callout warn"><div class="ct">Details that matter</div>
<ul>
<li>Probabilities: add 0.3, remove 0.35, action 0.175, arrow 0.175. If a remove or arrow mutation is drawn for a one-state automaton, nothing happens (the “mutant” equals the resident).</li>
<li>Payoff = average over the eventual cycle (the transient is ignored); no discounting, ε = 0.</li>
<li>Transitions depend only on the <b>co-player's</b> action, as in ED Fig. 6.</li>
<li>Cycle detection compares state pairs; at most \(\ell_1\ell_2\) rounds.</li>
</ul></div>
`,
      quiz: [
        { t: 'mcq', q: 'In the automata code, the next state depends on…', o: ['the co-player\'s action', 'the player\'s own action', 'both actions', 'the round number'], a: 0 },
        { t: 'num', q: 'Probability that a mutation adds a state?', a: 0.3, tol: 0.0001 }
      ]
    },
    {
      id: 'params', title: 'Figure-by-figure parameter map',
      refs: [['main', 6, 'Parameters used for figures'], ['si', 20, 'Which method for which ED figure']],
      body: String.raw`
<table>
<tr><th>Figure</th><th>Routine</th><th>Parameters</th></tr>
<tr><td>2a–c</td><td>Prop. 1 conditions on a fine grid</td><td>(a) eq. (1), r = (2,2,2), δ = 0.8; (b) r = (2.9,1.5,1.1), δ = 0.3; (c) eq. (5), δ = 0.35</td></tr>
<tr><td>2d–f</td><td>3-player SimulateIntrospection, stochastic</td><td>same games, δ = 1, s = 1000, ε = 0, \(10^6\) steps, grid 0.05; colour = group payoff</td></tr>
<tr><td>3</td><td>SimulateIntrospection, pure mutants</td><td>e₁ ∈ {0, 0.05, …, 1}; r = 1.6/1.6 or 1.9/1.3; m = 2, 3, 4; ε = 0.001; s = 1000; ≥ \(2\times10^6\) steps</td></tr>
<tr><td>ED 1</td><td>ExpectedIntrospectionDynamics + 5 single runs</td><td>5 treatments; ε = 0.05; s = 1000; 500 time steps shown</td></tr>
<tr><td>ED 2</td><td>invariant distribution of W</td><td>idem; log colour scale \(10^{-5}\)–1</td></tr>
<tr><td>ED 3</td><td>invariant distribution on an (e₁, r₁) grid</td><td>r₂ = r₁ (top) or r₂ = 1.3 (bottom); WSLS (dashed) and Grim (dotted) boundaries at δ → 1</td></tr>
<tr><td>ED 4</td><td>invariant distribution vs 1/(1−δ), s, ε</td><td>32 strategies when δ &lt; 1; defaults δ = 1, s = 1000, ε = 0.05</td></tr>
<tr><td>ED 5</td><td>invariant distribution, benefits game</td><td>r = 1.6, q₁ ∈ [0.25, 0.75], e₁ ∈ [0, 1]; s = 1000; ε = 0.05</td></tr>
<tr><td>ED 6</td><td>EvolProcFSA</td><td>as Fig. 3 but e₁ ∈ {0, 0.1, …, 1}; ε = 0; \(5\times10^6\) steps</td></tr>
<tr><td>4 (grey bars)</td><td>SimulateIntrospection, stochastic, m = 2</td><td>5 treatments; s = 1000; ε = 0.001</td></tr>
</table>
`,
      quiz: [
        { t: 'mcq', q: 'Which figure uses e₁ on a 0.1 grid instead of 0.05?', o: ['ED Fig. 6', 'Fig. 3', 'Fig. 2d–f', 'ED Fig. 3'], a: 0 }
      ]
    },
    {
      id: 'roadmap', title: 'Reproduction roadmap & checklist',
      refs: [['main', 6, 'Parameters'], ['si', 43, 'Code'], ['main', 6, 'Data on OSF']],
      body: String.raw`
<p>Suggested order for your Python project (don't start coding before you are comfortable with Chapters 3, 4, 7 and 8):</p>
<ol>
<li><b>Payoff module</b>: games (1), (5)/(16), (6)/(13); test (PE), (IF), (OC) numerically.</li>
<li><b>Feasibility</b>: Prop. 1 and Prop. 9 conditions; Fig. 2a–c triangles; eq. (3), eq. (4)/Prop. 8. Unit tests: the numbers in Chapter 7's exercises.</li>
<li><b>Memory-1 payoffs</b>: CalcPay (4 states) and the general \(m\)-level version; tests: WSLS–WSLS, TFT–ALLD, symmetric vs asymmetric pairs, compare discounted and δ = 1.</li>
<li><b>Exact process</b>: W (256×256), invariant distribution, expected trajectories → ED 1 (bottom), 2, 3, 4, 5.</li>
<li><b>Simulations</b>: introspection (2 and 3 players) → Fig. 3, Fig. 2d–f, Fig. 4 grey bars. Vectorise and parallelise over grid points; check convergence across seeds.</li>
<li><b>Automata</b> → ED 6.</li>
<li><b>Experiment</b> (OSF data): group averages, Mann–Whitney/Wilcoxon (match Stata tie handling), CIs → Fig. 4, ED 7–10, Supplementary Tables 1–2; Fisher test for dropouts.</li>
</ol>
<div data-w="checklist" data-o='{"id":"repro","title":"Reproduction checklist","items":["Game payoffs eq. (1), (5), (6) implemented and properties tested","Prop. 1 feasibility + Fig. 2a–c triangles match","eq. (3) and Prop. 8 / eq. (4) (with the square root) verified: e1* ≈ 0.686 for r = (1.9, 1.3)","Memory-1 payoff (CalcPay) with correct player-2 perspective","Errors: (1−ε)p + ε/(m−1)(1−p)","ALLD initial strategy defined as a valid distribution","Exact 256-state W and invariant distribution; WSLS dominates in treatments 1, 3, 4","ED Fig. 1 expected trajectories and single runs","ED Fig. 2 heat maps (log scale)","ED Fig. 3 grid with WSLS / Grim boundaries","ED Fig. 4 robustness (32 strategies for δ < 1)","ED Fig. 5 with the consistent benefits formula","Fig. 3 for m = 2, 3, 4; y-axis definition stated","Fig. 2d–f three-player simulations","ED Fig. 6 finite-state automata","Fig. 4 theory bars (stochastic, ε = 0.001)","OSF data: Fig. 4 bars, CIs, Mann–Whitney Z","ED Figs. 7–10 and Supplementary Tables 1–2","Bonferroni and dropout (Fisher p = 0.531) checks","Report: list of discrepancies / typos found"]}'></div>
<div class="callout warn"><div class="ct">All the pitfalls in one place</div>
<ol>
<li>Square root in eqs. (4), (21)–(23).</li>
<li>SI eq. (23) uses \(c_{ij}=q_ir/n\), inconsistent with eq. (13): use \(e_1/e_2=\sqrt{q_1(1-rq_2)/(q_2(1-rq_1))}\).</li>
<li>(OC) only weak for the nonlinear game at \(c_2=1/n\).</li>
<li>Player-2 perspective: <code>payoff()</code> absolute, <code>CalcPay</code> own perspective.</li>
<li>ALLD initialisation as an all-zero matrix.</li>
<li>Fig. 3 y-axis: mean relative contribution \((x_1+x_2)/2\).</li>
<li>Text typos: “endowment inequality treatment (1)” should be (2) (SI p. 31); 44.9% vs 44.8%; Z = 0.784 vs 0.765.</li>
<li>Stata's tie and zero handling in rank tests.</li>
<li>Simulation length: the published curves use \(10^6\)–\(5\times10^6\) steps; shorter runs are noisy, particularly near the edges.</li>
</ol></div>
`,
      quiz: [
        { t: 'reveal', q: 'Write, from memory, the list of functions/modules your Python reproduction will need, with one line each.', e: 'games.py (payoff functions and property checks); equilibrium.py (Prop. 1 & 9 conditions, critical δ, Prop. 8, triangle grids); markov.py (memory-1 transition matrices, stationary & discounted distributions, errors); introspection.py (simulation for n players and m levels; exact W, invariant distribution, expected trajectories); fsa.py (automata, mutations, cycle payoffs); experiment.py (OSF data loading, group averages, Mann–Whitney/Wilcoxon, CIs, Bonferroni, Fisher); figures.py (all plots).' }
      ]
    }
  ]
});
