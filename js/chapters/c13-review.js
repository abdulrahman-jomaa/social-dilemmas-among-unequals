/* Chapter 13 — Review */
SDU.chapter({
  id: 'c13', part: 'IV', partTitle: 'Review', num: 13, title: 'Review & self-test',
  summary: 'Glossary, every key number on one page, flashcards and a randomised final exam drawn from all chapters.',
  intro: 'Use this chapter before your exam or before writing the report: one page of key numbers, flashcards for definitions, and a final exam that draws questions from every chapter.',
  sections: [
    {
      id: 'glossary', title: 'Glossary',
      refs: [['main', 5, 'Methods (definitions)'], ['si', 3, 'SI §1']],
      body: String.raw`
<p>All terms used in the guide. Hover a dotted term anywhere in the guide to see its definition.</p>
<div data-w="glossaryList"></div>
`
    },
    {
      id: 'numbers', title: 'Key numbers on one page',
      refs: [['main', 6, 'Parameters'], ['si', 27, 'Treatments'], ['si', 28, 'Results']],
      body: String.raw`
<h2>Theory</h2>
<table>
<tr><th>Quantity</th><th>Value</th></tr>
<tr><td>Fig. 2a</td><td>r = (2, 2, 2), δ = 0.8; feasible iff max eᵢ ≤ 0.615; δ* = 0.25</td></tr>
<tr><td>Fig. 2b</td><td>r = (2.9, 1.5, 1.1), δ = 0.3; equal needs δ ≥ 0.432; (4/5, 1/5, 0) feasible</td></tr>
<tr><td>Fig. 2c</td><td>c₁ = ½, c₂ = ⅓, δ = 0.35; equal needs δ ≥ 0.4; two-way split δ ≥ 0.2</td></tr>
<tr><td>Benefits example</td><td>q = (0.1, 0.3, 0.6), r = 1.5, δ = 0.5; (0, 1/5, 4/5) feasible; player 1 earns 0.15</td></tr>
<tr><td>Experiment r = (1.9, 1.3)</td><td>equal endowments δ ≥ 0.368; e₁* = 0.686 (ratio 2.19); δ* = 0.168; WSLS δ* = 0.202</td></tr>
<tr><td>r = 1.6 symmetric pair</td><td>Grim δ* = 0.25; WSLS δ* = 1/3</td></tr>
<tr><td>Evolution</td><td>s = 1000; ε = 0.001 (Fig. 3, Fig. 4 theory), 0.05 (ED 1–5), 0 (Fig. 2d–f, ED 6); 16/32 strategies; 256 states</td></tr>
<tr><td>Automata mutations</td><td>add 0.30, remove 0.35, action 0.175, arrow 0.175</td></tr>
</table>
<h2>Experiment</h2>
<table>
<tr><th>Quantity</th><th>Value</th></tr>
<tr><td>Participants</td><td>436 (MTurk, SoPHIE, Oct 2015); $1 + bonus (avg $1.70), 800 tokens = $1</td></tr>
<tr><td>Groups completed</td><td>42, 42, 40, 39, 40 (of 44, 43, 43, 44, 44); 15/218 dropped (6.9%); Fisher p = 0.531</td></tr>
<tr><td>Rounds</td><td>≥ 20, then 50%; mean 21.0 (20–29); first 20 analysed</td></tr>
<tr><td>Contributions</td><td>72.2, 49.0, 72.8, 73.5, 45.5 %</td></tr>
<tr><td>Surplus</td><td>43.3, 29.4, 43.8, 55.1, 23.1 %</td></tr>
<tr><td>Player 1 / 2 contributions</td><td>(1) 72.3/72.2; (2) 47.2/54.4; (3) 73.4/72.2; (4) 73.4/73.8; (5) 62.9/39.7 %</td></tr>
<tr><td>Player 1 / 2 payoffs</td><td>(1) 71.6/71.7; (2) 78.8/50.6; (3) 71.6/72.2; (4) 84.2/70.8; (5) 43.5/79.5 tokens</td></tr>
<tr><td>Reciprocity</td><td>(1) 90.0/88.5; (2) 71.6/80.1; (3) 83.6/84.3; (4) 85.2/88.1; (5) 85.9/44.9 (44.8) %</td></tr>
<tr><td>Trend (first/last 5)</td><td>(2) 54.0 → 43.9 %, Z = 2.578, p = 0.010</td></tr>
<tr><td>Key Z (Mann–Whitney)</td><td>(1)v(2) 2.813; contributions (3)v(4) 0.844, (3)v(5) 3.818, (4)v(5) 3.825; surplus 3.357, 4.592, 4.802</td></tr>
<tr><td>Bonferroni</td><td>h = 8: 0.00625 / 0.00125 / 0.000125</td></tr>
</table>
`,
      quiz: [
        { t: 'num', q: 'Quick recall: surplus under misaligned inequality (%)?', a: 23.1, tol: 0.05 },
        { t: 'num', q: 'Quick recall: maximally cooperative e₁* for r = (1.9, 1.3)?', a: 0.686, tol: 0.003 },
        { t: 'num', q: 'Quick recall: number of groups that completed the aligned treatment?', a: 39, tol: 0.1 }
      ]
    },
    {
      id: 'cards', title: 'Flashcards',
      refs: [],
      body: String.raw`
<p>Click a card to flip it. Go through the deck until you can state every definition without flipping.</p>
<div data-w="flashcards"></div>
`
    },
    {
      id: 'exam', title: 'Final exam',
      refs: [],
      body: String.raw`
<p>A random selection of questions from all chapters. Your answers count towards each chapter's quiz statistics. Draw a new exam as often as you like.</p>
<div data-w="finalExam" data-o='{"n":15}'></div>
<div class="callout exam"><div class="ct">Oral-exam style questions to prepare</div>
<ol>
<li>State Proposition 1 and prove one direction.</li>
<li>Why is Grim enough to characterise feasibility, and why is WSLS the relevant strategy in the simulations?</li>
<li>Explain the twofold advantage with eq. (2) and eq. (4).</li>
<li>Why can equal endowments be infeasible in Fig. 2b and 2c but not in 2a?</li>
<li>Describe introspection dynamics and why it is suited to unequal players.</li>
<li>Describe the experiment and its five treatments; which results support the theory?</li>
<li>Why did cooperation break down under misaligned inequality? Use ED Figs. 7, 9, 10.</li>
<li>What are the limitations of the study and the authors' caveats?</li>
</ol></div>
`
    }
  ]
});
