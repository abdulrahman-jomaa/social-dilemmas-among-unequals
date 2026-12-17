/* Chapter 5 — Statistics for the experiment (primer) */
SDU.chapter({
  id: 'c05', part: 'I', partTitle: 'Part I — Primers', num: 5, title: 'Statistics for the experiment',
  summary: 'Statistical unit, Mann–Whitney and Wilcoxon tests, confidence intervals, Bonferroni correction, dropouts (Fisher, Firth logit) and missForest imputation.',
  intro: 'The experiment is analysed with simple non-parametric tests on group averages. To reproduce Fig. 4, ED Figs. 7–10 and Supplementary Tables 1–2, you need to understand exactly what is averaged and tested.',
  sections: [
    {
      id: 'unit', title: 'The statistical unit is the group',
      refs: [['main', 6, 'Methods: “pairs of two interacting players as our statistical unit”'], ['si', 28, 'SI §5.1: statistical methods'], ['main', 19, 'Reporting summary: hierarchical data']],
      body: String.raw`
<p>Decisions of the two players in a pair are <b>not independent</b>: they react to each other over 20 rounds. Treating each decision (or each player) as an independent observation would inflate the sample size and produce p-values that are far too small. So the paper:</p>
<ol>
  <li>uses only the <b>first 20 rounds</b> (the number all groups had in common);</li>
  <li>uses only groups that <b>completed</b> the game (robustness: imputation, §5.6);</li>
  <li>averages the quantity of interest <b>per group</b> (e.g. the mean relative contribution of both players over 20 rounds), giving one number per group;</li>
  <li>compares these numbers with <b>two-tailed non-parametric tests</b>: Mann–Whitney between treatments, Wilcoxon signed-rank within a treatment (player 1 vs player 2, first vs last five rounds).</li>
</ol>
<p>Sample sizes: \(n_1=42, n_2=42, n_3=40, n_4=39, n_5=40\) groups.</p>
<div class="callout key"><div class="ct">Which comparisons?</div>
<p>Between treatments, the paper only compares treatments with the <b>same productivities</b>: (1) vs (2), and (3), (4), (5) pairwise. Question asked: “for given productivities, how would a redistribution of endowments affect contributions?” (SI p. 28).</p></div>
<div class="callout warn"><div class="ct">Relative vs absolute</div>
<p>All contributions are reported as <b>relative</b> contributions (fraction of own endowment = \(x\)). A rich player can give relatively less but absolutely more (\(x_1<x_2\) but \(e_1x_1>e_2x_2\)).</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'What is one observation in the Mann–Whitney test comparing treatments (1) and (2)?', o: ['One group\'s average over the first 20 rounds', 'One player\'s decision in one round', 'One player\'s average', 'One round averaged over all groups'], a: 0 },
        { t: 'tf', q: 'The paper compares contributions under full equality (1) with misaligned inequality (5) directly.', a: false, e: 'Between-treatment tests only compare treatments with equal productivities: (1) vs (2); (3) vs (4), (3) vs (5), (4) vs (5).' }
      ]
    },
    {
      id: 'mw', title: 'Mann–Whitney U test (between treatments)',
      refs: [['si', 28, 'Mann–Whitney tests, Z values'], ['main', 3, 'Fig. 4 stars']],
      body: String.raw`
<p>The <span class="g" data-g="mann-whitney">Mann–Whitney U</span> (Wilcoxon rank-sum) test asks whether values in sample A tend to be larger than in sample B, without assuming normality.</p>
<div class="steps" data-title="Procedure (as in Stata's ranksum)">
  <div class="step">Pool both samples (sizes \(n_A, n_B\)) and rank them from 1 to \(N=n_A+n_B\); ties get the average rank.</div>
  <div class="step">Rank sum of sample A: \(R_A\). Under \(H_0\) its mean is \(n_A(N+1)/2\).</div>
  <div class="step">Variance with tie correction: \(\mathrm{Var}=\frac{n_An_B}{12}\Big[(N+1)-\frac{\sum_j(t_j^3-t_j)}{N(N-1)}\Big]\), \(t_j\) = size of tie group \(j\).</div>
  <div class="step">\(Z=(R_A-n_A(N+1)/2)/\sqrt{\mathrm{Var}}\); two-tailed \(p=2(1-\Phi(|Z|))\). Equivalently \(U_A=R_A-n_A(n_A+1)/2\).</div>
</div>
<p>The paper reports \(|Z|\) and p, e.g. contributions (1) 72.2% vs (2) 49.0%: \(Z=2.813\), \(p=0.005\).</p>
<div data-w="mannWhitney"></div>
<div class="callout warn"><div class="ct">Ties matter here</div>
<p>Many groups contribute exactly 100% every round, so there are large tie groups at the top. Without the tie correction your Z values will not match the paper's.</p></div>
`,
      quiz: [
        { t: 'num', q: 'Two-tailed p for |Z| = 2.813 (normal approximation)? Give 3 decimals.', a: 0.0049, tol: 0.0006, show: '≈ 0.005' },
        { t: 'num', q: 'Samples A = {1, 3} and B = {2, 4, 5}. Rank sum of A?', a: 4, tol: 0.01, hint: 'Ranks: 1→1, 2→2, 3→3, 4→4, 5→5.', show: '1 + 3 = 4' }
      ]
    },
    {
      id: 'wilcoxon', title: 'Wilcoxon signed-rank test (within treatments)',
      refs: [['si', 29, 'Player 1 vs player 2 (Wilcoxon)'], ['main', 14, 'ED Fig. 7'], ['main', 17, 'ED Fig. 10']],
      body: String.raw`
<p>The <span class="g" data-g="wilcoxon">Wilcoxon signed-rank test</span> is for <b>paired</b> data: each group gives a pair (player 1's average, player 2's average), or (first five rounds, last five rounds).</p>
<div class="steps" data-title="Procedure">
  <div class="step">Compute differences \(d_g = a_g - b_g\) per group; drop zero differences (or handle them as Stata does, see warning).</div>
  <div class="step">Rank \(|d_g|\) (average ranks for ties); \(W^+\) = sum of ranks of positive differences.</div>
  <div class="step">Under \(H_0\): mean \(n(n+1)/4\), variance \(n(n+1)(2n+1)/24\) minus a tie correction.</div>
  <div class="step">\(Z=(W^+-\text{mean})/\sqrt{\text{var}}\), two-tailed p.</div>
</div>
<div data-w="wilcoxon"></div>
<p>Used for: player 1 vs player 2 contributions, payoffs and reciprocity (ED Figs. 7, 10; Supplementary Tables 1–2) and the time trend (first five vs last five rounds, ED Fig. 8).</p>
<div class="callout warn"><div class="ct">Zero differences</div>
<p>Stata's <code>signrank</code> keeps zero differences in the variance computation (with an adjustment), while many textbook versions drop them. In full equality, many groups have identical averages for both players. For exact reproduction of the paper's Z values, mimic Stata (available in Python via careful implementation; <code>scipy.stats.wilcoxon(..., zero_method="zsplit")</code> is close but not identical).</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Which test compares player 1 and player 2 within the aligned-inequality treatment?', o: ['Wilcoxon signed-rank', 'Mann–Whitney U', 'Fisher exact', 't-test'], a: 0 },
        { t: 'mcq', q: 'Which test detects the downward time trend under endowment inequality (54.0% → 43.9%)?', o: ['Wilcoxon signed-rank on first-five vs last-five averages per group', 'Mann–Whitney on rounds 1–5 vs 16–20 pooled across groups', 'Fisher exact test', 'Regression on round number'], a: 0, e: 'Z = 2.578, p = 0.010 (SI p. 29).' }
      ]
    },
    {
      id: 'ci', title: 'Confidence intervals and reading the figures',
      refs: [['main', 3, 'Fig. 4 caption'], ['main', 6, 'Methods: 95% confidence intervals']],
      body: String.raw`
<p>Fig. 4 and ED Figs. 7, 10 show bars with 95% <b>confidence intervals</b> of the mean across groups, \(\bar x \pm t_{0.975,\,n-1}\,s/\sqrt n\) (or \(\pm1.96\,s/\sqrt n\)). Coloured dots are individual groups. Grey bars are the <b>theoretical predictions</b> from simulations (stochastic memory-1 strategies, \(X=\{0,1\}\), \(s=1000\), \(\varepsilon=0.001\)).</p>
<p>The <b>generated surplus</b> (Fig. 4, bottom) is “by how much the total payoffs of the players exceed their initial endowments”, in percent of the total endowment (100 tokens): surplus \(= \frac{(\pi_1+\pi_2)-100}{100}\). With full cooperation it would be 60% in treatments 1–3, \(\frac{0.75\cdot1.9+0.25\cdot1.3-1}{1}=75\%\) in treatment 4 and 45% in treatment 5.</p>
<div class="callout exam"><div class="ct">Why are maximum surpluses equal in (1)–(3)?</div>
<p>SI p. 27: parameters were chosen so that total endowment is 100 and “the maximum achievable group payoff is the same across conditions” (1)–(3): \(1.6\cdot100 = 1.9\cdot50 + 1.3\cdot50 = 160\).</p></div>
`,
      quiz: [
        { t: 'num', q: 'Maximum possible surplus (%) in the misaligned treatment (e = 25/75, r = 1.9/1.3)?', a: 45, tol: 0.05, show: '0.25·1.9 + 0.75·1.3 − 1 = 0.45 → 45%' },
        { t: 'num', q: 'Observed surplus in aligned inequality was 55.1%. What fraction of the maximum possible surplus (75%) is that?', a: 0.7347, tol: 0.003, show: '55.1/75 ≈ 0.735' }
      ]
    },
    {
      id: 'bonf', title: 'Multiple testing: Bonferroni',
      refs: [['si', 34, 'Robustness with respect to multiple testing']],
      body: String.raw`
<p>Running many tests increases the chance of a false positive. The <span class="g" data-g="bonferroni">Bonferroni correction</span> divides the significance level by the number of tests \(h\). The paper's Fig. 4 involves \(h=8\) tests (contributions and surplus, rows 1–2 of both Supplementary Tables): (1) vs (2), (3) vs (4), (3) vs (5), (4) vs (5), each for 2 quantities.</p>
<p>Corrected thresholds: \(0.05/8=0.00625\) (*), \(0.01/8=0.00125\) (**), \(0.001/8=0.000125\) (***). All main conclusions survive. E.g. (1) vs (2): \(p=0.005<0.00625\): still significant, now one star instead of two. The only non-significant comparison, (3) vs (4) contributions (\(p=0.399\)), was not significant anyway.</p>
<div data-w="bonferroni"></div>
`,
      quiz: [
        { t: 'num', q: 'Bonferroni threshold for “two stars” with 8 tests?', a: 0.00125, tol: 0.000001 },
        { t: 'tf', q: 'After Bonferroni correction, the difference in contributions between full equality and endowment inequality is no longer significant at 5%.', a: false, e: 'p = 0.005 < 0.00625, still significant (one star).' }
      ]
    },
    {
      id: 'dropouts', title: 'Dropouts: Fisher test, Firth logit and missForest',
      refs: [['si', 30, 'Dropout analysis, table'], ['si', 31, 'Fisher p = 0.531; Firth\'s logistic regression'], ['si', 32, 'missForest imputation']],
      body: String.raw`
<p>15 of 218 groups (6.9%) did not finish because a player left. Completed / not completed by treatment: (1) 42/2, (2) 42/1, (3) 40/3, (4) 39/5, (5) 40/4 (totals 44, 43, 43, 44, 44). The authors had expected about 30% dropout and recruited at least 80 participants per condition; recruited 88, 88, 86, 86, 88 (reporting summary).</p>
<ol>
  <li><b>Does dropout depend on treatment?</b> <span class="g" data-g="fisher">Fisher's exact test</span> on the 5×2 table: \(p=0.531\). No.</li>
  <li><b>Does dropout depend on cooperation?</b> Logistic regressions of completion on the group's average sum of contributions (0–100). Because there is only one dropout in treatment (2), ordinary logit suffers from <em>separation</em> (the estimate diverges), so they use <b>Firth's penalised logistic regression</b>, with standard errors clustered by group. Pooled: \(p=0.309\); with condition dummies: \(p=0.409\) (dummies \(p=0.754, 0.655, 0.269, 0.517\)); per treatment: \(p=0.579, 0.313, 0.736, 0.271, 0.319\); interactions: \(p=0.646, 0.815, 0.330, 0.881\). Nothing significant.</li>
  <li><b>Do results change if dropouts are included?</b> Missing contributions are imputed with <span class="g" data-g="missforest">missForest</span> (random forests; predictors: treatment, round, player type, endowment, productivity, non-missing contributions; 100 trees, max 10 iterations, stopped after 4; NRMSE = 0.000016). All results hold, except that the misaligned trend becomes significant (50.3% → 42.8%, \(Z=2.049\), \(p=0.041\)).</li>
</ol>
<div data-w="dropout"></div>
<div class="callout warn"><div class="ct">Reader's note: a typo in the SI</div>
<p>[[si:31|SI p. 31]] says “the fewest groups dropped out in the endowment inequality treatment (1)”. Endowment inequality is treatment <b>(2)</b> (1 dropout); full equality (1) had 2.</p></div>
`,
      quiz: [
        { t: 'num', q: 'What percentage of groups dropped out? (one decimal)', a: 6.9, tol: 0.05, show: '15/218 = 6.9%' },
        { t: 'mcq', q: 'Why Firth\'s logistic regression instead of ordinary logit?', o: ['Separation: with almost no dropouts in one treatment, the ML estimate diverges', 'Because the data are not normal', 'To impute missing values', 'To correct for multiple testing'], a: 0 },
        { t: 'mcq', q: 'Which treatment had the most dropout groups?', o: ['(1) full equality', '(2) endowment inequality', '(3) productivity inequality', '(4) aligned inequality', '(5) misaligned inequality'], a: 3, keep: true, e: '5 of 44 groups.' }
      ]
    }
  ]
});
