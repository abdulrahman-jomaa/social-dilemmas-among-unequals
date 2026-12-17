/* Chapter 10 — Discussion and literature */
SDU.chapter({
  id: 'c10', part: 'II', partTitle: 'Part II — The paper', num: 10, title: 'Discussion, caveats & literature',
  summary: 'The authors\' conclusions and caveats, how the paper relates to previous theory and experiments, the SI discussion (rigidity, taxation, institutions, corruption), and data/code availability.',
  intro: 'For your report you must place the paper in context and discuss its limits. This chapter collects everything the authors say about that.',
  sections: [
    {
      id: 'conclusions', title: 'Conclusions and caveats',
      refs: [['main', 4, 'Conclusions & caveats']],
      body: String.raw`
<p>Three complementary approaches (equilibrium, evolution, experiment) suggest “an unexpected benefit of inequality”: when people differ in other dimensions (productivity, benefits), equal endowments can be detrimental, and some inequality can raise both the <b>stability</b> of cooperation and the <b>efficiency</b> of contributions.</p>
<h2>Caveats (main text p. 4)</h2>
<ol>
<li><b>Delicate balance</b>: maximising cooperation requires balancing several dimensions of heterogeneity; finding the right amount is hard when productivities are known only imperfectly — aggravated by the fact that <b>excess</b> inequality is always harmful.</li>
<li><b>Institutions</b>: endowment inequality may interfere with institutional solutions. With sanctions, heterogeneous groups may disagree on which norm to enforce (Reuben &amp; Riedl 2013); sanctioning institutions can be corrupted, especially when the better-endowed can “play the system”.</li>
<li><b>Equality as a goal</b>: humans dislike inequality and may sacrifice wealth for egalitarian outcomes; inequality can make coordination harder as actors disagree on which cooperative equilibrium is fair (Tavoni et al. 2011).</li>
</ol>
<p>Final message: “When individuals are naturally heterogeneous, moderate inequality can be necessary for cooperation to prevail.”</p>
`,
      quiz: [
        { t: 'multi', q: 'Which caveats do the authors list?', o: ['Productivities may be known only imperfectly', 'Inequality may interfere with sanctioning institutions and corruption', 'People value equality in itself', 'The experiment used too few participants', 'Memory-1 strategies are unrealistic'], a: [0, 1, 2] },
        { t: 'reveal', q: 'Formulate one limitation of the paper that the authors do NOT discuss, for your report.', e: 'Examples: only pairs in the experiment (n-player predictions untested); MTurk population and short sessions; endowments fixed rather than accumulated; participants know everyone\'s productivity exactly; theory uses δ → 1 while the experiment has ~21 rounds; evolutionary predictions depend on the strategy space (memory-1 / automata) and on the introspection process; Fig. 4 theory gives only qualitative predictions. Any well-argued point is fine.' }
      ]
    },
    {
      id: 'theory', title: 'Related theory (SI §2.1)',
      refs: [['si', 6, 'SI §2.1'], ['si', 7, 'Contributions (i)–(v)']],
      body: String.raw`
<ul>
<li><b>Bergstrom, Blume &amp; Varian (1986)</b>: one-shot private provision; contributions always positive; small redistributions neutral; equalising wealth can lower contributions if it takes from contributors.</li>
<li><b>Volunteer's dilemma</b> (Diekmann 1985; Weesie 1993): asymmetric costs can help coordination; the lowest-cost player volunteers.</li>
<li><b>Collective-risk dilemma</b> (Milinski et al. 2008; Vasconcelos et al. 2014; Abou Chakra et al.): rich/poor players; heterogeneity helps only if poor imitate rich (and vice versa); those with more to lose contribute more.</li>
<li><b>Akin (2015)</b>: memory-1 strategies in the asymmetric repeated PD without discounting, using zero-determinant theory (Press &amp; Dyson 2012).</li>
</ul>
<p>The paper's contributions (SI p. 7): (i) a general framework for any number of players and continuous contributions; (ii) several simultaneous dimensions of heterogeneity and their interaction; (iii) direct reciprocity in strict dilemmas rather than one-shot or finite-horizon games; (iv) the threat of retaliation is key, and yet equal endowments need not be best; (v) three complementary methods agreeing qualitatively.</p>
`,
      quiz: [
        { t: 'tf', q: 'Most previous evolutionary work on asymmetric social dilemmas studied one-shot or finite-horizon games.', a: true }
      ]
    },
    {
      id: 'experiments', title: 'Related experiments (SI §2.2)',
      refs: [['si', 7, 'One-dimensional inequality'], ['si', 8, 'Endogenous inequality, institutions'], ['si', 9, 'Interacting inequalities: Chan et al.; van Gerwen et al.']],
      body: String.raw`
<h2>One-dimensional inequality</h2>
<ul>
<li>Buckley &amp; Croson (2006): 25 vs 50 tokens; similar <b>absolute</b> contributions (rich give relatively less).</li>
<li>Hargreaves Heap et al. (2016): 20/50/80 tokens, groups of 3; 80-token players give less in mixed groups.</li>
<li>Cherry et al. (2005): origin of endowment (earned vs assigned) has no effect; heterogeneity reduces contributions. Kesternich et al. (2018) similar.</li>
<li>Gächter et al. (2017): accumulated wealth → growing inequality (Gini) over time. Cadigan et al. (2011): carry-over.</li>
<li>Nishi et al. (2015): inequality per se has little effect, <b>visible</b> wealth inequality hurts.</li>
<li>Mechanisms: communication, voting, sharing rules, minimum contributions, sanctions (Reuben &amp; Riedl: 2×4 treatments; with punishment, contributions high but different norms enforced).</li>
</ul>
<p>Overall: unequal endowments tend to lower contributions; unequal productivities have ambiguous effects. Most of these studies fix the number of rounds, where backward induction predicts zero; complete unravelling is rarely observed, so the indefinite-horizon theory may still predict qualitative behaviour.</p>
<h2>Interacting inequalities</h2>
<ul>
<li><b>Chan et al. (1999)</b>: endowment and benefit heterogeneity (aligned only), nonlinear payoffs where mutual defection is not an equilibrium (not a strict dilemma); still, aligned inequality helps without communication.</li>
<li><b>van Gerwen et al. (2018)</b>: skills (≈ endowment) and training (≈ productivity), groups of 3; no difference between aligned and misaligned. The SI gives two explanations: (1) only <b>6 rounds</b> with a known end → strong end-game effect; (2) strongly <b>contextualised framing</b> (training as a gift from the employer).</li>
</ul>
<p>Novelty claimed (SI p. 9): (i) a general theoretical framework; (ii) confirmation of isolated effects; (iii) first to show that in repeated games endowment and productivity inequality interact: aligned helps, misaligned hurts.</p>
`,
      quiz: [
        { t: 'multi', q: 'Why might van Gerwen et al. have found no aligned/misaligned difference?', o: ['Only six rounds with a known end', 'Contextualised framing of the instructions', 'They used MTurk', 'They used a nonlinear game'], a: [0, 1] }
      ]
    },
    {
      id: 'sidisc', title: 'SI §6: rigidity, taxation, institutions, corruption',
      refs: [['si', 35, 'Rigidity; taxation'], ['si', 36, 'Taxation as mechanism design; institutions; corruption']],
      body: String.raw`
<h2>Why vary endowments but keep productivities fixed?</h2>
<ol>
<li>Endowments ≈ money, productivities ≈ skills: money is easier to redistribute in the short run.</li>
<li>Commensurability: endowments have a natural budget constraint (\(\sum e_i\) fixed); for productivities it is unclear (fixed sum? increasingly costly to raise high productivities?). The theory applies once such a constraint is specified.</li>
</ol>
<h2>Taxation</h2>
<p>A social planner (player 0, no endowment) could set a tax rate \(T\) on total or withheld endowment, multiply the collected tax by \(r_0\) and share it among players 1…n. Optimal \(T\) is a mechanism-design problem, interesting when \(r_0<\max_ir_i\). Not modelled: individuals choose among different public goods; perceptions of fair taxation matter.</p>
<h2>Institutions and corruption</h2>
<p>Here cooperation relies on the “shadow of the future”. Punishment institutions in asymmetric groups lack a full theory. If the rich can bribe sanctioning institutions, efficiency gains from unequal endowments may vanish or reverse.</p>
`,
      quiz: [
        { t: 'mcq', q: 'Which reason do the authors give for treating productivities as fixed?', o: ['Endowments have a natural budget constraint and are easier to change in the short run', 'Productivities cannot be measured', 'The experiment could not vary productivities', 'Productivities do not matter'], a: 0 }
      ]
    },
    {
      id: 'availability', title: 'Data, code and reporting summary',
      refs: [['main', 6, 'Data & code availability'], ['main', 18, 'Reporting summary'], ['main', 19, 'Study design'], ['si', 43, 'MATLAB code']],
      body: String.raw`
<ul>
<li><b>Data</b>: experimental data and Stata/R analysis files on OSF: <code>https://osf.io/92jyw/</code>.</li>
<li><b>Code</b>: all evolutionary simulations and numerical calculations in MATLAB R2014A; scripts printed in SI §7.2 (two-player versions; n-player code available on request).</li>
<li><b>Analysis software</b>: Stata SE 15.1, R, Excel (reporting summary).</li>
<li><b>Study design</b>: hierarchical data (rounds within players within pairs); analysis averages per round, then per group; experiment run once; randomisation at session level; no blinding needed; first 20 rounds; dropout groups excluded (robustness with imputation).</li>
</ul>
<div class="callout exam"><div class="ct">For your reproduction</div>
<p>Download the OSF data to reproduce Fig. 4, ED Figs. 7–10 and Supplementary Tables 1–2. Re-implement the MATLAB code in Python (Chapter 12) for Figs. 2–3 and ED Figs. 1–6.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Where are the experimental data available?', o: ['OSF (osf.io/92jyw)', 'GitHub', 'Dryad', 'Only on request'], a: 0 },
        { t: 'mcq', q: 'Which software produced the evolutionary results?', o: ['MATLAB R2014A', 'Python', 'R', 'Stata'], a: 0 }
      ]
    }
  ]
});
