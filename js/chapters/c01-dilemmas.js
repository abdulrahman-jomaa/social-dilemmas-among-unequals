/* Chapter 1 — Social dilemmas and the public goods game (primer) */
SDU.chapter({
  id: 'c01', part: 'I', partTitle: 'Part I — Primers', num: 1, title: 'Social dilemmas & the public goods game',
  summary: 'What a social dilemma is, the linear public goods game, why defection is the only one-shot equilibrium, and the three sources of inequality.',
  intro: 'Everything in the paper is built on one game: the public goods game (PGG). This chapter makes sure you can compute its payoffs by hand, explain why rational players contribute nothing when it is played once, and see where inequality enters.',
  sections: [
    {
      id: 'dilemma', title: 'What is a social dilemma?',
      refs: [['main', 1, 'Introduction'], ['si', 4, 'Properties (PE), (IF), (OC)']],
      body: String.raw`
<p>In a <span class="g" data-g="social dilemma">social dilemma</span> “overall welfare is maximized if all individuals cooperate yet each individual prefers to defect” (main text p. 1). Two forces pull in opposite directions:</p>
<ul>
  <li><b>individual incentive</b>: whatever the others do, I am better off keeping my resources;</li>
  <li><b>collective incentive</b>: the group as a whole is better off when everybody contributes.</li>
</ul>
<p>Classic examples: the Prisoner's Dilemma (two players, cooperate or defect), the tragedy of the commons, climate protection, team work, paying taxes. The paper mentions families, companies and nations.</p>

<h2>Defined by properties, not by a formula</h2>
<p>The paper does not fix a single payoff function. Instead it requires three properties that capture the dilemma (plus a technical one, continuity). With \(x\) the vector of relative contributions:</p>
<table>
<tr><th>Property</th><th>Meaning</th><th>In words</th></tr>
<tr><td><b>(PE)</b> positive externalities</td><td>if a co-player \(j\) with \(e_j>0\) contributes more, my payoff strictly increases</td><td>others' cooperation helps me</td></tr>
<tr><td><b>(IF)</b> incentive to free-ride</td><td>if I (with \(e_i>0\)) contribute more, my own payoff strictly decreases</td><td>my cooperation costs me</td></tr>
<tr><td><b>(OC)</b> optimality of cooperation</td><td>if anyone with positive endowment contributes more, the group payoff \(U=\sum_i u_i\) strictly increases</td><td>cooperation is efficient</td></tr>
</table>
<p>(IF) makes defection individually rational; (OC) makes cooperation collectively rational: that is the dilemma. (PE) says contributions are a <em>public</em> good. Chapter 6 treats these properties formally.</p>

<div class="callout intuition"><div class="ct">Intuition</div>
<p>Think of a shared kitchen. Cleaning costs you time (IF). When someone else cleans, you enjoy a clean kitchen (PE). If everybody cleans, everyone is better off than in a dirty kitchen (OC). Still, each person would rather let the others clean.</p></div>

<div class="callout note"><div class="ct">What is excluded</div>
<p>Threshold public goods games (e.g. the collective-risk dilemma, where the good appears only once contributions pass a target) are ruled out, because there players have an incentive not to fall below the threshold and cooperation may arise even in a single round. The paper studies “the most stringent case”, where only repeated interaction can sustain contributions (Methods p. 5; SI p. 4).</p></div>
`,
      quiz: [
        { t: 'order', q: 'Match by putting the properties in the order: “my contribution hurts me”, “your contribution helps me”, “contributions help the group”.', items: ['(IF) incentive to free-ride', '(PE) positive externalities', '(OC) optimality of cooperation'], e: '(IF): own contribution lowers own payoff; (PE): others\' contributions raise my payoff; (OC): total payoff rises with any contribution.' },
        { t: 'tf', q: 'A threshold public goods game, where a bonus is paid only if total contributions reach a target, satisfies the paper\'s four conditions.', a: false, e: 'Payoffs jump at the threshold, which violates continuity (C), and players may want to contribute even in a one-shot game.' },
        { t: 'reveal', q: 'Give an everyday example of a social dilemma and say which part corresponds to (PE), (IF) and (OC).', e: 'Example: vaccination. Getting vaccinated has a small personal cost (IF); others\' vaccination protects you (PE); high vaccination rates are best for society (OC). Any example where private cost, public benefit and collective efficiency are identified is fine.' }
      ]
    },
    {
      id: 'pgg', title: 'The linear public goods game',
      refs: [['main', 1, 'eq. (1)'], ['si', 11, 'SI eq. (7), (10)']],
      body: String.raw`
<p>In the standard <span class="g" data-g="pgg">public goods game</span> each of \(n\) players has an endowment and decides how much to put into a common pot. The pot is multiplied by a factor \(r\) with \(1 < r < n\) and split equally among all \(n\) players, contributors or not.</p>

<h2>Equal players (the textbook case, Fig. 1a)</h2>
<p>If all endowments are \(e_i = 1/n\) and each player contributes a fraction \(x_i\):</p>
<div class="eq">\[u_i = \frac{r}{n}\sum_{j=1}^n \frac{x_j}{n} + \Big(1-x_i\Big)\frac1n.\]</div>
<p>One more unit contributed by me comes back to me as \(r/n\) units: this is the <span class="g" data-g="mpcr">marginal per-capita return</span>. Because \(r < n\), \(r/n < 1\): <b>every unit I give costs me \(1-r/n\)</b>. Because \(r>1\), every unit given increases the <b>group's</b> total by \(r-1\).</p>

<h2>The paper's version: individual productivities (main eq. 1)</h2>
<div class="eq">\[u_i \;=\; \frac1n\sum_{j=1}^n r_j\,e_j\,x_j \;+\; (1-x_i)\,e_i \]<span class="eqn">(1)</span></div>
<ul>
  <li>First term: the player's share of the public good. Player \(j\)'s <b>absolute</b> contribution \(e_jx_j\) is multiplied by \(j\)'s own <span class="g" data-g="productivity">productivity</span> \(r_j\).</li>
  <li>Second term: what the player kept.</li>
  <li>Requirement \(1 < r_j < n\) for all \(j\) makes it a social dilemma.</li>
</ul>

<div data-w="pggOneShot" data-o='{"n":3,"r":1.6}'></div>

<h2>Worked example (experiment, aligned inequality)</h2>
<p>Two players, \(e=(75,25)\) tokens, \(r=(1.9,1.3)\). If both contribute everything: pot \(= 1.9\cdot75 + 1.3\cdot25 = 142.5+32.5 = 175\); each receives \(87.5\). Player 1 earns 87.5 (endowment 75), player 2 earns 87.5 (endowment 25). This is exactly “Example A” of the participants' instructions [[si:54|SI p. 54]]. If player 1 keeps everything and player 2 contributes 25: player 1 gets \(75 + 32.5/2 = 91.25 > 87.5\) — defection pays individually.</p>

<div class="callout key"><div class="ct">Two equivalent ways to write linear games</div>
<p>Every linear game can be written \(u_i = \sum_j c_{ij}\,e_jx_j + e_i\) (SI eq. 1). For eq. (1): \(c_{ij} = r_j/n\) for \(j\neq i\) and \(c_{ii} = r_i/n - 1\). This compact form is used for Propositions 8 and 10.</p></div>
`,
      quiz: [
        { t: 'num', q: 'Three players, equal endowments \\(e_i = 1/3\\), common \\(r=1.6\\). Everyone contributes fully. What is each player\'s payoff?', a: 0.5333, tol: 0.002, hint: 'Total pot = 1.6 × 1, shared by 3.', show: '1.6/3 ≈ 0.533', e: 'Pot = 1.6·(1/3+1/3+1/3) = 1.6; each gets 1.6/3 ≈ 0.533 > 1/3 (the payoff if nobody contributes).' },
        { t: 'num', q: 'Same game. Players 1 and 2 contribute fully, player 3 nothing. What is player 3\'s payoff?', a: 0.6889, tol: 0.002, hint: 'Pot = 1.6·(2/3); player 3 also keeps 1/3.', show: '1.6·(2/3)/3 + 1/3 ≈ 0.689', e: 'The free rider earns 0.689 > 0.533: free-riding pays (IF).' },
        { t: 'mcq', q: 'In eq. (1), what does a player get back from one extra unit they contribute themselves?', o: ['\\(r_i/n\\)', '\\(r_i\\)', '\\(1-r_i/n\\)', '\\(R/n\\) with \\(R=\\sum r_j\\)'], a: 0, e: 'Their unit is multiplied by \\(r_i\\) and split among \\(n\\): they get \\(r_i/n\\) back, a net loss of \\(1-r_i/n\\).' },
        { t: 'num', q: 'Experiment, aligned inequality (e = 75/25, r = 1.9/1.3). Player 1 contributes 50, player 2 contributes 20 (the screenshot on SI p. 55). What is player 1\'s payoff in tokens?', a: 85.5, tol: 0.05, hint: 'Pot = 1.9·50 + 1.3·20; player 1 keeps 25.', show: '(95+26)/2 + 25 = 85.5', e: 'Pot 121 → 60.5 each; player 1 keeps 25 → 85.5 tokens.' }
      ]
    },
    {
      id: 'nash', title: 'Why the one-shot game has only one equilibrium',
      refs: [['main', 1, '“defection is the only equilibrium”'], ['si', 4, 'unique Nash equilibrium x = 0']],
      body: String.raw`
<p>A <span class="g" data-g="nash">Nash equilibrium</span> is a profile of choices from which no player can gain by changing only their own choice.</p>
<div class="steps" data-title="Proof that x = 0 is the unique Nash equilibrium of eq. (1)">
  <div class="step">Fix the others' contributions \(x_{-i}\). Player \(i\)'s payoff as a function of their own \(x_i\) is \(u_i = \text{const} + x_i\,e_i\,(r_i/n - 1)\).</div>
  <div class="step">Since \(r_i < n\), the slope \(e_i(r_i/n-1)\) is negative whenever \(e_i>0\). So \(u_i\) is strictly decreasing in \(x_i\).</div>
  <div class="step">Hence, whatever the others do, the unique best response is \(x_i=0\): contributing nothing is a <b>strictly dominant strategy</b>.</div>
  <div class="step">If everyone plays their dominant strategy, \(x=\mathbf 0\). It is the only Nash equilibrium, and it gives everybody \(u_i = e_i\), less than \(u_i(\mathbf 1) = \tfrac1n\sum_j r_je_j\) at full cooperation (when endowments are not too unequal).</div>
</div>
<p>The general version is property (IF): in any game satisfying it, contributing less is always better for oneself, so the one-shot game has the unique equilibrium \(x=\mathbf 0\) (SI p. 4). (Players with \(e_i=0\) are indifferent, but their choice changes nothing.)</p>
<div class="callout key"><div class="ct">So how can cooperation survive?</div>
<p>Only through <b>repetition</b>: if the game is played again with probability \(\delta\), today's defection can be punished tomorrow. That is <em>direct reciprocity</em>, the topic of Chapter 2.</p></div>
`,
      quiz: [
        { t: 'tf', q: 'In the one-shot linear PGG with \\(1 < r_i < n\\), contributing nothing is a best response only if the others also contribute nothing.', a: false, e: 'It is a best response to anything the others do (dominant strategy).' },
        { t: 'mcq', q: 'Which property guarantees that x = 0 is the unique one-shot Nash equilibrium?', o: ['(C)', '(PE)', '(IF)', '(OC)'], a: 2 }
      ]
    },
    {
      id: 'sources', title: 'Three sources of inequality (Fig. 1)',
      refs: [['main', 1, 'Fig. 1'], ['main', 5, 'linearity & symmetry'], ['si', 4, 'SI §1.1']],
      body: String.raw`
<p>Fig. 1 of the paper classifies public goods games along three axes:</p>
<table>
<tr><th>Panel</th><th>Endowments</th><th>Productivities</th><th>Functional form</th></tr>
<tr><td>(a) standard</td><td>equal</td><td>symmetric \(r_1=r_2=r_3\)</td><td>linear</td></tr>
<tr><td>(b)</td><td><b>unequal</b> \(e_1>e_2>e_3\)</td><td>symmetric</td><td>linear</td></tr>
<tr><td>(c)</td><td>equal</td><td><b>asymmetric</b> \(r_1>r_2>r_3\)</td><td>linear</td></tr>
<tr><td>(d)</td><td>equal</td><td>symmetric</td><td><b>nonlinear</b> (the \(r_i\) depend on contributions)</td></tr>
<tr><td>(e)</td><td colspan="3">general \(n\)-player games (the theory)</td></tr>
<tr><td>(f)</td><td colspan="3">the special two-player case used in the experiment, e.g. \(e_1=25, r_1=1.9\) and \(e_2=75, r_2=1.3\)</td></tr>
</table>
<ul>
  <li><b>Endowment</b> = resources (income, free time). Endowment inequality is the variable the paper mostly “redistributes”.</li>
  <li><b>Productivity</b> = how much a contribution is worth (skill, technology). Kept fixed (SI §6 explains why: endowments are easier to change in the short run, and there is a natural budget constraint \(\sum e_i = 1\)).</li>
  <li><b>Benefit</b> \(q_i\) = how much of the good a player receives (Methods eq. 6; ED Fig. 5).</li>
</ul>
<p>Two formal labels: a game is <b>symmetric</b> if players differ only in endowments and contributions (in eq. 1: iff all \(r_j\) are equal); it is <b>linear</b> if payoffs are linear in \(e\) and \(x\).</p>

<div data-w="pggFlow" data-o='{"preset":"c"}'></div>

<div class="callout exam"><div class="ct">Check yourself</div>
<p>Is eq. (1) with \(r=(1.9,1.3)\) symmetric? <em>No</em>: swapping the two players' endowments and contributions does not swap their payoffs, because the multipliers stay attached to the players.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Which treatment of Fig. 1 corresponds to the experiment\'s “misaligned inequality” example in Fig. 1f?', o: ['Equal e, equal r', 'More productive player has the higher endowment', 'More productive player has the lower endowment', 'Nonlinear payoffs'], a: 2, e: 'Fig. 1f shows e₁ = 25 with r₁ = 1.9 and e₂ = 75 with r₂ = 1.3.' },
        { t: 'multi', q: 'Which games are symmetric in the paper\'s sense?', o: ['Eq. (1) with r = (2, 2, 2) and unequal endowments', 'Eq. (1) with r = (2.9, 1.5, 1.1)', 'The nonlinear game eq. (5)', 'Eq. (6) with q = (0.1, 0.3, 0.6)'], a: [0, 2], e: 'Unequal endowments do not break symmetry; different r or q do. The nonlinear game treats players identically.' }
      ]
    }
  ]
});
