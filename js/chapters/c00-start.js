/* Chapter 0 — Start here */
SDU.chapter({
  id: 'c00', part: '0', partTitle: 'Orientation', num: 0, title: 'Start here',
  summary: 'How this guide works, the paper in one page, and a map of the article and its 61-page Supplementary Information.',
  intro: 'Before diving in: how to use the guide (PDF buttons, progress, notes), the paper in one page, and how the article and the Supplementary Information fit together.',
  sections: [
    {
      id: 'how', title: 'How to use this guide',
      refs: [['main', 1, 'Article, first page'], ['si', 2, 'SI table of contents']],
      body: String.raw`
<p>This guide teaches Hauser, Hilbe, Chatterjee &amp; Nowak (2019), <em>Social dilemmas among unequals</em>, <b>Nature 572</b>, 524–527, together with its Supplementary Information (SI). It is meant to take you from zero to being able to <b>reproduce</b> every figure and explain every proof.</p>

<h2>1. Load the two PDFs once</h2>
<p>Click <b>PDF library</b> in the top bar and drop in the two files from your <code>Article</code> folder:</p>
<ul>
  <li><code>s41586-019-1488-5.pdf</code> — the main article (20 PDF pages: 4 pages of text, Methods, Extended Data Figs. 1–10, reporting summary);</li>
  <li><code>41586_2019_1488_MOESM1_ESM.pdf</code> — the Supplementary Information (61 PDF pages).</li>
</ul>
<p>The browser keeps a copy in its own storage (IndexedDB), so you never need to type a path again. The files never leave your computer.</p>

<h2>2. Page buttons</h2>
<p>Every section starts with buttons like [[main:2|eq. (2)]] or [[si:10|Proposition 1]]. Clicking one opens the PDF at that page in a side panel. <b>Page numbers are PDF page numbers</b> (what the viewer shows), not the printed journal page numbers. The main article's printed pages are 524–527; the SI's printed footer is always one less than the PDF page (the SI's own table of contents already uses PDF page numbers).</p>

<h2>3. Progress, notes, flags</h2>
<ul>
  <li>Each section has a <b>quiz</b>. Your answers are recorded; the sidebar rings fill up as you mark sections as mastered.</li>
  <li>Write your own <b>notes</b> under each section (saved automatically). They are a good start for your report.</li>
  <li><b>Flag</b> sections you want to come back to; they appear on the dashboard.</li>
  <li>Progress is stored in <em>this browser</em>. Use <b>Export progress</b> on the dashboard to make a backup or move to another computer (or later to the GitHub-hosted version).</li>
</ul>

<h2>4. Interactive figures</h2>
<p>Figures marked <span class="pill">reproduction</span> recompute the paper's results live in your browser with the same models (exact Markov chains or simulations). Figures marked <span class="pill">data</span> show the numbers reported in the paper. Several boxes contain <b>pseudocode</b> that you can later turn into Python.</p>

<div class="callout note"><div class="ct">Notation used throughout</div>
<p>\(n\) players; endowments \(e=(e_1,\dots,e_n)\) with \(\sum_i e_i=1\); relative contributions \(x_i\in[0,1]\); absolute contribution \(e_i x_i\); per-round payoff \(u_i(e,x)\); continuation probability \(\delta\); error rate \(\varepsilon\); selection strength \(s\). \(\mathbf 1\) = everybody contributes everything, \(\mathbf 0\) = nobody contributes, \(\mathbf 1_{-i}\) = everybody except \(i\) contributes everything and \(i\) contributes nothing.</p></div>

<div class="callout key"><div class="ct">Suggested route</div>
<p>Part I (primers) gives you the tools: social dilemmas, repeated games, Markov chains, evolutionary dynamics and non-parametric statistics. Part II follows the paper: model → equilibrium analysis → evolution → experiment → discussion. Part III goes deeper: every proof, and every MATLAB routine translated into pseudocode, ending with a reproduction checklist. Chapter 13 is for review.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'The SI\'s table of contents says “3.1 Feasibility of cooperation … 10”. Which PDF page do you open?', o: ['PDF page 10', 'PDF page 9', 'PDF page 11', 'PDF page 524'], a: 0, e: 'The SI\'s table of contents numbers coincide with PDF page numbers; the printed footer on that page reads 9.' },
        { t: 'tf', q: 'Your progress is stored on a server, so it follows you automatically to any device.', a: false, e: 'It is stored in your browser\'s localStorage. Use Export/Import on the dashboard to move it.' }
      ]
    },
    {
      id: 'glance', title: 'The paper at a glance',
      refs: [['main', 1, 'Abstract'], ['main', 2, 'Fig. 2 & eqs. (2)–(4)'], ['main', 3, 'Figs. 3–4'], ['main', 4, 'Conclusions']],
      body: String.raw`
<p class="lead">Direct reciprocity (“I help you if you helped me”) is a classic explanation of cooperation. But almost all its models assume that individuals are <b>identical</b>. Real people differ in wealth, skill, and in how much they gain from shared goods. What happens to reciprocity among <b>unequals</b>?</p>

<h2>The question</h2>
<p>Players repeatedly play a <span class="g" data-g="pgg">public goods game</span>. They can differ in three ways (Fig. 1): <b>endowments</b> \(e_i\) (how much they can contribute), <b>productivities</b> \(r_i\) (by how much their contribution is multiplied) and <b>benefits</b> \(q_i\) (how much of the pot they receive), and the payoff function may be <b>nonlinear</b>. Which distribution of endowments makes cooperation possible, likely and efficient?</p>

<h2>Three complementary approaches</h2>
<ol>
  <li><b>Equilibrium analysis</b> (SI §3): when is full cooperation a subgame-perfect equilibrium? Answer: iff the strategy Grim is one, which gives a simple inequality per player [[main:2|eq. (2)]].</li>
  <li><b>Evolutionary analysis</b> (SI §4): players learn by “introspection dynamics”. Does cooperation actually evolve? It does when <span class="g" data-g="wsls">WSLS</span> is an equilibrium.</li>
  <li><b>Behavioural experiment</b> (SI §5): 436 people on Amazon Mechanical Turk, 5 treatments, pairs, ≥ 20 rounds.</li>
</ol>

<h2>The findings</h2>
<div class="callout key"><div class="ct">Main messages</div>
<ol>
  <li><b>Extreme inequality always kills cooperation</b>: if one player owns almost everything, the others lack leverage (Prop. 3).</li>
  <li>For <b>linear and symmetric</b> games, if cooperation is possible at all, it is possible with <b>equal endowments</b> (Prop. 4).</li>
  <li>For <b>asymmetric or nonlinear</b> games, cooperation may be possible <b>only with unequal endowments</b> (Props. 5, 7), sometimes giving a player nothing at all.</li>
  <li>When productivities differ there is a <b>twofold advantage</b> to giving more to the more productive: <em>stability</em> (cooperation is easier to sustain) and <em>efficiency</em> (contributions are multiplied more). In two-player games the best ratio is \(\tfrac{e_1}{e_2}=\sqrt{\tfrac{r_2(2-r_2)}{r_1(2-r_1)}}\) [[main:2|eq. (4)]].</li>
  <li><b>Experiment</b>: “aligned” inequality (the more productive player is richer) gives the highest surplus (55.1%); “misaligned” inequality makes cooperation break down (surplus 23.1%).</li>
</ol></div>

<h2>Why it matters</h2>
<p>The usual intuition says that equality favours cooperation. The paper shows this is only true when people are otherwise identical. When they differ naturally (skills, needs), <b>moderate</b> inequality, aligned with productivity, can be necessary for cooperation, while <b>excessive</b> inequality is always harmful. The authors also list caveats (main text p. 4; SI §6): the right amount of inequality is hard to find when productivities are uncertain, inequality can interfere with institutions (sanctions, corruption), and equality is often a goal in itself.</p>

<div class="callout exam"><div class="ct">Be able to say in one minute</div>
<p>“Using a general model of repeated public goods games with unequal endowments, productivities and benefits, the authors prove that full cooperation is feasible iff Grim is a subgame-perfect equilibrium, that extreme inequality is always harmful, and that equal endowments are optimal only for linear symmetric games. Evolutionary simulations (introspection dynamics, memory-1 strategies, finite-state automata) and an MTurk experiment with five treatments confirm that aligning endowments with productivities maximises welfare, whereas misalignment destroys cooperation.”</p></div>
`,
      quiz: [
        { t: 'multi', q: 'Which sources of inequality does the general framework allow?', o: ['Endowments \\(e_i\\)', 'Productivities \\(r_i\\)', 'Benefits from the public good \\(q_i\\)', 'Different discount factors per player', 'Different strategy sets per player'], a: [0, 1, 2], e: 'The paper varies endowments, productivities, benefits, plus linear vs nonlinear payoffs. δ is common to all players.' },
        { t: 'mcq', q: 'In the experiment, which treatment produced the highest generated surplus?', o: ['Full equality', 'Endowment inequality', 'Productivity inequality', 'Aligned inequality', 'Misaligned inequality'], a: 3, keep: true, e: 'Aligned inequality: 55.1% vs 43.8% (productivity inequality) and 23.1% (misaligned).' },
        { t: 'tf', q: 'According to the paper, equal endowments always maximise the chance of cooperation.', a: false, e: 'Only for linear and symmetric games (Prop. 4). For asymmetric or nonlinear games, unequal endowments may be necessary.' }
      ]
    },
    {
      id: 'map', title: 'Map of the article and the SI',
      refs: [['main', 5, 'Methods'], ['main', 8, 'Extended Data'], ['si', 2, 'SI contents'], ['si', 37, 'Proofs'], ['si', 43, 'MATLAB code']],
      body: String.raw`
<h2>Main article (20 PDF pages)</h2>
<table>
<tr><th>PDF page</th><th>Content</th><th>Chapter here</th></tr>
<tr><td>1</td><td>Abstract, introduction, model, eq. (1), Fig. 1</td><td>1, 6</td></tr>
<tr><td>2</td><td>Fig. 2 (triangles), feasibility eq. (2), eq. (3), twofold advantage, eq. (4)</td><td>7</td></tr>
<tr><td>3</td><td>Evolution, Fig. 3, start of the experiment, Fig. 4</td><td>8, 9</td></tr>
<tr><td>4</td><td>Experimental results, conclusions and caveats, references 1–30</td><td>9, 10</td></tr>
<tr><td>5–6</td><td>Methods: general framework, equilibrium, evolution, experiment, parameters of every figure, eqs. (5)–(6), data/code availability</td><td>6–9, 12</td></tr>
<tr><td>7</td><td>Methods references 31–67, acknowledgements</td><td>10</td></tr>
<tr><td>8–17</td><td>Extended Data Figs. 1–10 (one per page)</td><td>8, 9</td></tr>
<tr><td>18–20</td><td>Nature reporting summary</td><td>10</td></tr>
</table>

<h2>Supplementary Information (61 PDF pages)</h2>
<table>
<tr><th>PDF page</th><th>Section</th><th>Chapter here</th></tr>
<tr><td>3–6</td><td>§1 Model: general framework (C, PE, IF, OC), linearity, symmetry, repeated games</td><td>6</td></tr>
<tr><td>6–9</td><td>§2 Related literature (theory, experiments)</td><td>10</td></tr>
<tr><td>10–17</td><td>§3 Equilibrium analysis: Props. 1–8</td><td>7</td></tr>
<tr><td>17–26</td><td>§4 Evolutionary analysis: memory-1, introspection, exact method, WSLS (Props. 9–11), finite-state automata</td><td>3, 4, 8</td></tr>
<tr><td>26–34</td><td>§5 Experiment: methods, results, robustness (dropouts, imputation, Bonferroni), Supplementary Tables 1–2</td><td>5, 9</td></tr>
<tr><td>35–36</td><td>§6 Discussion: rigidity of endowments, taxation, institutions, corruption</td><td>10</td></tr>
<tr><td>37–42</td><td>§7.1 Proofs</td><td>11</td></tr>
<tr><td>43–51</td><td>§7.2 MATLAB code</td><td>12</td></tr>
<tr><td>52–56</td><td>§7.3 Instructions of the experiment (screenshots)</td><td>9</td></tr>
<tr><td>57–61</td><td>§8 Supplementary references [1]–[89]</td><td>10</td></tr>
</table>

<div class="callout warn"><div class="ct">Two numbering systems for equations</div>
<p>The main text numbers its equations (1)–(6); the SI restarts at (1) and goes to (54). Main eq. (1) = SI eq. (10); main eq. (2) = SI eq. (11); main eq. (3) = SI eq. (12); main eq. (4) = SI eq. (22); main eq. (5) = SI eq. (16) with \(c_1=\tfrac12\), \(c_2=\tfrac13\), \(n=3\); main eq. (6) = SI eq. (13). This guide always says which numbering it uses.</p></div>
`,
      quiz: [
        { t: 'mcq', q: 'Main-text eq. (2), the feasibility condition for the productivity game, corresponds to which SI equation?', o: ['SI eq. (6)', 'SI eq. (11)', 'SI eq. (12)', 'SI eq. (28)'], a: 1, e: 'SI (6) is the general condition of Prop. 1; SI (11) is its application to the game with productivities, which is main eq. (2). SI (12) is main eq. (3).' },
        { t: 'mcq', q: 'Where are the proofs of Propositions 1–11?', o: ['Main article Methods (PDF p. 5)', 'SI §7.1 (PDF pp. 37–42)', 'SI §3 (PDF pp. 10–17)', 'They are not given'], a: 1 }
      ]
    }
  ]
});
