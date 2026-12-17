/* Chapter 9 — The behavioural experiment */
SDU.chapter({
  id: 'c09', part: 'II', partTitle: 'Part II — The paper', num: 9, title: 'The behavioural experiment (Fig. 4; ED 7–10)',
  summary: 'Design, treatments, procedures and instructions; theoretical predictions; results on contributions, surplus, player differences, dynamics, joint decisions and reciprocity; robustness.',
  intro: 'The experiment tests the theory with 436 people. Know the design by heart (it is easy to be asked about), know which numbers support which claim, and play the game yourself.',
  sections: [
    {
      id: 'design', title: 'Design and procedures',
      refs: [['main', 6, 'Experimental methods'], ['si', 26, 'SI §5.1 recruitment'], ['si', 27, 'Pairing, parameters'], ['main', 19, 'Reporting summary']],
      body: String.raw`
<table>
<tr><th>Item</th><th>Value</th></tr>
<tr><td>Participants</td><td>\(N=436\) on Amazon Mechanical Turk (recruited 88, 88, 86, 86, 88 per condition; completed 84, 84, 80, 78, 80)</td></tr>
<tr><td>Platform</td><td>SoPHIE (real-time interaction), 10 sessions in October 2015</td></tr>
<tr><td>Ethics</td><td>Harvard University IRB, protocol 14306</td></tr>
<tr><td>Payment</td><td>$1.00 base + bonus; 800 tokens = $1.00; average bonus $1.70 (instructions: bonus between $0.00 and $2.59)</td></tr>
<tr><td>Matching</td><td>pairs, randomly assigned to one of 5 treatments; roles “Player 1” / “Player 2” (A/B) at random; anonymous; partner fixed for the whole game</td></tr>
<tr><td>Comprehension</td><td>questions after each instruction page; repeated until correct</td></tr>
<tr><td>Waiting room</td><td>if no partner within 10 minutes: base pay only</td></tr>
<tr><td>Rounds</td><td>at least 20; after round 20, another round with probability 50%; mean 21.0 (range 20–29); actually played 20.3 on average (range 1–29) because of dropouts</td></tr>
<tr><td>Decision</td><td>simultaneous; any integer from 0 to \(e_i\) tokens</td></tr>
<tr><td>Feedback</td><td>after each round: both contributions, productivity factors, multiplied contributions, returns per player</td></tr>
<tr><td>Information</td><td>both players know both endowments and both productivities</td></tr>
<tr><td>Payoff rule</td><td>eq. (1) with \(n=2\): \(u_i=\tfrac12(r_1y_1+r_2y_2)+e_i-y_i\), \(y_i\) = tokens contributed</td></tr>
</table>
<p>Sample size was set in advance based on past similar research (no formal power analysis); at least 80 participants per condition because ~30% dropout was expected. Actual dropout: ~7%.</p>
<h2>What the participants saw</h2>
<p>The instructions (screenshots for aligned inequality, player 1, [[si:52|SI pp. 52–56]]) explain: 100 units of income per round (75 for Player 1, 25 for Player 2); at least 20 rounds then 50% chance each time; contributions multiplied by 1.9 (Player 1) or 1.3 (Player 2) and split evenly; “you personally lose units on contributing, but contributing benefits the group as a whole”. Comprehension questions ask: incomes; chance of another round after round 20 and after round 21 (50% both); multipliers; which contribution earns most for the group (all) and for yourself (none). Example A: both give everything → 87.5 each. Example B: Player 1 gives 65, Player 2 nothing → 71.8 and 86.8.</p>
`,
      quiz: [
        { t: 'num', q: 'How many participants took part?', a: 436, tol: 0.5 },
        { t: 'num', q: 'Conversion rate: how many tokens make $1.00?', a: 800, tol: 0.5 },
        { t: 'num', q: 'Example B: Player 1 (75 units, ×1.9) gives 65, Player 2 gives 0. Player 2\'s earnings (1 decimal)?', a: 86.8, tol: 0.06, show: '1.9·65/2 + 25 = 61.75 + 25 = 86.75 ≈ 86.8' },
        { t: 'mcq', q: 'Why continue with probability 50% after round 20 instead of a fixed number of rounds?', o: ['To avoid end-game effects (backward induction)', 'To save money', 'To increase dropouts', 'Because MTurk requires it'], a: 0 }
      ]
    },
    {
      id: 'treatments', title: 'The five treatments',
      refs: [['main', 3, 'Fig. 4a'], ['si', 27, 'Parameter table and rationale']],
      body: String.raw`
<table>
<tr><th>Treatment</th><th>\(e_1\)</th><th>\(e_2\)</th><th>\(r_1\)</th><th>\(r_2\)</th><th>Max surplus</th></tr>
<tr><td>(1) Full equality</td><td>50</td><td>50</td><td>1.6</td><td>1.6</td><td>60%</td></tr>
<tr><td>(2) Endowment inequality</td><td>75</td><td>25</td><td>1.6</td><td>1.6</td><td>60%</td></tr>
<tr><td>(3) Productivity inequality</td><td>50</td><td>50</td><td>1.9</td><td>1.3</td><td>60%</td></tr>
<tr><td>(4) Aligned inequality</td><td>75</td><td>25</td><td>1.9</td><td>1.3</td><td>75%</td></tr>
<tr><td>(5) Misaligned inequality</td><td>25</td><td>75</td><td>1.9</td><td>1.3</td><td>45%</td></tr>
</table>
<p>Design logic (SI p. 27): (i) total endowment constant (100); (ii) maximum group payoff equal across (1)–(3) (\(160\)); (4) and (5) then combine the two inequalities in the two possible ways. Player 1 is always the more productive player when productivities differ. All parameters satisfy (C)–(OC).</p>
<p>Prior literature: endowment inequality alone reduces cooperation (Cherry et al. 2005; Hargreaves Heap et al. 2016); productivity inequality alone has little effect (Fisher et al. 1995); their interaction in repeated games had shown no effect (van Gerwen et al. 2018; but see Chapter 10).</p>
`,
      quiz: [
        { t: 'mcq', q: 'In which treatment is the more productive player poorer?', o: ['(5) misaligned', '(4) aligned', '(3) productivity inequality', '(2) endowment inequality'], a: 0 },
        { t: 'num', q: 'Group payoff at full cooperation in (3), in tokens?', a: 160, tol: 0.1, show: '1.9·50 + 1.3·50 = 160' }
      ]
    },
    {
      id: 'play', title: 'Play the game yourself',
      refs: [['si', 55, 'Decision screen'], ['si', 56, 'Round feedback']],
      body: String.raw`
<p>Play as player 1 or 2 against a bot. The bots implement strategies discussed in the paper: relative matching (the norm observed in aligned inequality), all-or-nothing WSLS, absolute matching (the behaviour behind the misaligned breakdown), a generous reciprocator, a free rider, random play. Try the misaligned treatment as the rich player 2 against an absolute matcher: you will see why relative contributions diverge.</p>
<div data-w="playGame" data-o='{"t":4}'></div>
`,
      quiz: [
        { t: 'reveal', q: 'After playing aligned (4) and misaligned (5) as player 2 against the relative reciprocator, compare your earnings. What explains the difference?', e: 'In (4), mutual full contribution gives player 2 87.5 tokens vs 25 endowment: cooperation is very profitable for both. In (5), full contribution gives player 2 only 72.5 < 75: the rich, low-productivity player loses from mutual cooperation, so they are tempted to give less (often only matching the poor player\'s 25 tokens), which breaks down reciprocity.' }
      ]
    },
    {
      id: 'predictions', title: 'Theoretical predictions',
      refs: [['main', 3, '“we expect aligned inequality to increase and misaligned inequality to reduce welfare”'], ['main', 10, 'ED Fig. 3'], ['main', 6, 'Fig. 4 theory parameters']],
      body: String.raw`
<p>From the evolutionary analysis (Fig. 3, ED Fig. 3), compared with productivity inequality alone (3):</p>
<ul>
<li><b>aligned</b> inequality (4) should <b>increase</b> welfare (both stability and efficiency advantage, close to \(e_1^*\approx0.69\));</li>
<li><b>misaligned</b> inequality (5) should <b>reduce</b> welfare (outside the WSLS region; even Grim fails);</li>
<li>with equal productivities, endowment inequality (2) should reduce cooperation compared with (1).</li>
</ul>
<p>The grey bars of Fig. 4 are simulations with stochastic memory-1 strategies, \(X=\{0,1\}\), \(s=1000\), \(\varepsilon=0.001\). The paper stresses the predictions are qualitative and do not depend on these evolutionary parameters (Fig. 3, ED Fig. 4).</p>
`,
      quiz: [
        { t: 'multi', q: 'Which predictions does the theory make?', o: ['(4) has higher surplus than (3)', '(5) has lower surplus than (3)', '(2) has lower contributions than (1)', '(3) has lower contributions than (1)'], a: [0, 1, 2], e: 'Productivity inequality alone with equal endowments is predicted to cooperate about as much as full equality.' }
      ]
    },
    {
      id: 'fig4', title: 'Fig. 4: contributions and surplus',
      refs: [['main', 3, 'Fig. 4b–e'], ['main', 4, 'Results'], ['si', 28, 'SI §5.2 numbers']],
      body: String.raw`
<table>
<tr><th>Treatment</th><th>Contributions</th><th>Surplus</th></tr>
<tr><td>(1) Full equality</td><td>72.2%</td><td>43.3%</td></tr>
<tr><td>(2) Endowment inequality</td><td>49.0%</td><td>29.4%</td></tr>
<tr><td>(3) Productivity inequality</td><td>72.8%</td><td>43.8%</td></tr>
<tr><td>(4) Aligned inequality</td><td>73.5%</td><td>55.1%</td></tr>
<tr><td>(5) Misaligned inequality</td><td>45.5%</td><td>23.1%</td></tr>
</table>
<p>Mann–Whitney tests: (1) vs (2): contributions and surplus both \(Z=2.813\), \(p=0.005\). (3) vs (4) contributions: \(Z=0.844\), \(p=0.399\) (n.s.); (3) vs (5): \(Z=3.818\); (4) vs (5): \(Z=3.825\) (both \(p<0.001\)). Surplus: (3) vs (4) \(Z=3.357\); (3) vs (5) \(Z=4.592\); (4) vs (5) \(Z=4.802\) (all \(p<0.001\)).</p>
<div data-w="fig4"></div>
<div class="callout key"><div class="ct">The headline</div>
<p>Aligned inequality: contributions as high as (3), but the <b>highest surplus</b> of all treatments, because more tokens are multiplied by 1.9. Misaligned: cooperation “quickly breaks down”. Same productivities, same 75/25 shares — only the assignment differs.</p></div>
`,
      quiz: [
        { t: 'num', q: 'Surplus under aligned inequality (%)?', a: 55.1, tol: 0.05 },
        { t: 'tf', q: 'Contributions under aligned inequality are significantly higher than under productivity inequality.', a: false, e: '73.5% vs 72.8%, Z = 0.844, p = 0.399. The surplus is significantly higher (55.1% vs 43.8%).' },
        { t: 'mcq', q: 'Mann–Whitney Z for surplus, aligned (4) vs misaligned (5)?', o: ['4.802', '3.825', '2.813', '3.357'], a: 0 }
      ]
    },
    {
      id: 'ed7', title: 'ED Fig. 7: player 1 vs player 2',
      refs: [['main', 14, 'ED Fig. 7'], ['si', 29, 'Comparing the two players']],
      body: String.raw`
<ul>
<li>(1): 72.3% vs 72.2%; payoffs 71.63 vs 71.69 tokens (Wilcoxon \(Z=0.784\), \(p=0.433\)).</li>
<li>(2): the <b>rich</b> player contributes relatively less, 47.2% vs 54.4% (\(Z=2.194\), \(p=0.028\)), and earns much more, 78.8 vs 50.6 (\(Z=5.098\), \(p<0.001\)).</li>
<li>(3): 73.4% vs 72.2% (\(Z=0.380\), \(p=0.704\)); payoffs 71.6 vs 72.2 (\(Z=0.366\), \(p=0.714\)).</li>
<li>(4): 73.4% vs 73.8% (\(Z=0.705\), \(p=0.481\)); payoffs 84.2 vs 70.8 (\(Z=3.239\), \(p=0.001\)). The poorer player in (4) still earns about as much as either player in (3).</li>
<li>(5): 62.9% vs 39.7% (\(Z=4.234\)); payoffs 43.5 vs 79.5 (\(Z=5.464\)); both \(p<0.001\). The rich, less productive player 2 gives relatively much less.</li>
</ul>
<div data-w="playerBars" data-o='{"what":"contrib"}'></div>
<div data-w="playerBars" data-o='{"what":"pay"}'></div>
<div class="callout warn"><div class="ct">Reader's note: which Z for full equality?</div>
<p>The SI text gives one test for (1), \(Z=0.784\), right after the payoffs. Supplementary Table 1 lists \(Z=0.765\) for contributions and \(Z=0.784\) for payoffs. So the contribution test in the text is missing; use the table.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Under endowment inequality (2), who contributes the larger share of their endowment?', o: ['The poor player 2 (54.4%)', 'The rich player 1 (47.2%)', 'Both equally'], a: 0 },
        { t: 'num', q: 'Misaligned (5): payoff of player 2 (the rich, less productive player), in tokens?', a: 79.5, tol: 0.05 }
      ]
    },
    {
      id: 'ed8', title: 'ED Fig. 8: dynamics over rounds',
      refs: [['main', 15, 'ED Fig. 8'], ['si', 29, 'First vs last five rounds']],
      body: String.raw`
<p>Average contributions per round for each player and treatment. Test: per group, compare the total contribution in the <b>first five</b> rounds with the <b>last five</b> (Wilcoxon). Four treatments: no significant trend (\(p>0.1\)). Endowment inequality (2): decline from 54.0% to 43.9% (\(Z=2.578\), \(p=0.010\)).</p>
<table>
<tr><th>Treatment</th><th>First 5</th><th>Last 5</th><th>Z</th></tr>
<tr><td>(1)</td><td>71.1%</td><td>72.8%</td><td>0.350</td></tr>
<tr><td>(2)</td><td>54.0%</td><td>43.9%</td><td>2.578**</td></tr>
<tr><td>(3)</td><td>73.3%</td><td>70.8%</td><td>1.085</td></tr>
<tr><td>(4)</td><td>73.2%</td><td>74.6%</td><td>0.079</td></tr>
<tr><td>(5)</td><td>50.1%</td><td>44.1%</td><td>1.472</td></tr>
</table>
<p>With imputed dropout data, (5) also becomes significant (50.3% → 42.8%, \(Z=2.049\), \(p=0.041\)).</p>
`,
      quiz: [
        { t: 'mcq', q: 'In the main sample, which treatment shows a significant decline over time?', o: ['(2) endowment inequality', '(5) misaligned', '(1) full equality', 'None'], a: 0 }
      ]
    },
    {
      id: 'ed9', title: 'ED Fig. 9: joint decisions — relative vs absolute matching',
      refs: [['main', 16, 'ED Fig. 9'], ['main', 4, '“most high-endowment players match the relative contribution”'], ['si', 30, 'SI p. 30']],
      body: String.raw`
<p>2-D histograms of how often player 1 gave \(y_1\) tokens while player 2 gave \(y_2\). In (1), (3), (4) most decisions are mutually cooperative (56.7%, 51.3%, 57.6% at the full-contribution corner). In (2) and (5) decisions scatter.</p>
<div data-w="ed9"></div>
<div class="callout key"><div class="ct">Two competing norms</div>
<p><b>Relative matching</b>: give the same share of your endowment (the WSLS logic, “all players made the same relative contribution”). Under aligned inequality the rich player gives everything when the poor one does, even though that is three times more tokens.<br>
<b>Absolute matching</b>: give the same number of tokens. Under misaligned inequality, in 12.4% of rounds both give exactly 25 tokens: everything for the poor (productive) player, a third for the rich one.</p></div>
`,
      quiz: [
        { t: 'num', q: 'Misaligned treatment: if both give 25 tokens, what fraction of their endowment does the rich player give?', a: 0.3333, tol: 0.002 },
        { t: 'tf', q: 'Under aligned inequality, high-endowment players typically match the absolute contribution of the low-endowment player.', a: false, e: 'They match the relative contribution.' }
      ]
    },
    {
      id: 'ed10', title: 'ED Fig. 10: reciprocity',
      refs: [['main', 17, 'ED Fig. 10'], ['si', 29, 'Definition'], ['si', 30, '85.9% vs 44.9%']],
      body: String.raw`
<p>A decision is <span class="g" data-g="reciprocity">reciprocal</span> if the player's relative contribution in round \(t+1\) <b>matches or exceeds</b> the co-player's relative contribution in round \(t\). Mutual defection also counts as reciprocal, so reciprocity does not imply cooperation.</p>
<p>Most decisions are reciprocal (70–90%). Exception: misaligned (5), where the poor productive player 1 reciprocates in 85.9% of rounds but the rich unproductive player 2 only in 44.9% (\(Z=4.252\), \(p<0.001\)).</p>
<div data-w="playerBars" data-o='{"what":"recip"}'></div>
<div class="callout warn"><div class="ct">Reader's note</div>
<p>The SI text says 44.9%, Supplementary Table 2 says 44.8%. A rounding inconsistency; quote one and mention the other if you reproduce it.</p></div>
<div class="callout note"><div class="ct">Pseudocode for the reciprocity measure</div>
<pre>for each completed group g, rounds t = 1..20:
    for player i, co-player j:
        if t >= 2: recip[i] += (x_i[t] >= x_j[t-1])    # relative contributions
    recip_rate[g, i] = recip[i] / 19
compare recip_rate[:, 1] vs recip_rate[:, 2] with Wilcoxon signed-rank</pre>
<p>(Whether a small tolerance is used for “matches” with integer tokens is not stated; with relative contributions \(y/e\) exact comparison works. Check against the reported numbers.)</p></div>
`,
      quiz: [
        { t: 'num', q: 'Reciprocity of the rich, less productive player in misaligned inequality (SI text, %)?', a: 44.9, tol: 0.15 },
        { t: 'tf', q: 'Two players who always defect are classified as fully reciprocal by this measure.', a: true, e: 'Giving 0% matches the co-player\'s 0%.' }
      ]
    },
    {
      id: 'robust', title: 'Robustness: imputation and Bonferroni',
      refs: [['si', 30, 'SI §5.3'], ['si', 33, 'Supplementary Tables 1–2'], ['si', 34, 'Only one difference; Bonferroni']],
      body: String.raw`
<p>Supplementary Tables 1–2 repeat every test with the imputed sample (all 218 groups: \(N_1=44\), \(N_2=43\), \(N_3=43\), \(N_4=44\), \(N_5=44\)). Results are qualitatively and quantitatively similar; the only change is the misaligned time trend, which becomes significant. With Bonferroni (\(h=8\)), all main conclusions remain.</p>
<div data-w="suppTables"></div>
`,
      quiz: [
        { t: 'mcq', q: 'Which conclusion changes with the imputed sample?', o: ['The decline over time in misaligned inequality becomes significant', 'Aligned no longer has the highest surplus', 'Endowment inequality no longer reduces contributions', 'Nothing at all changes'], a: 0 }
      ]
    }
  ]
});
