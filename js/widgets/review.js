/* review.js — glossary list, flashcards, final exam, reproduction checklist */
(function () {
  'use strict';
  const SDU = window.SDU, ui = SDU.ui, W = SDU.widgets;

  W.glossaryList = function (el) {
    const fr = ui.frame(el, 'Glossary & notation', 'reference');
    const c = ui.ctrls(fr.body);
    const box = document.createElement('div'); box.className = 'ctrl'; box.innerHTML = '<label>Filter</label><input type="text" placeholder="type to filter…">'; c.appendChild(box);
    const out = ui.div(fr.body);
    const keys = Object.keys(SDU.glossary).sort((a, b) => SDU.glossary[a][0].localeCompare(SDU.glossary[b][0]));
    const draw = (q) => {
      q = (q || '').toLowerCase();
      out.innerHTML = '<table><tbody>' + keys.filter(k => !q || (SDU.glossary[k][0] + ' ' + SDU.glossary[k][1]).toLowerCase().includes(q)).map(k => `<tr><td style="width:30%"><b>${SDU.glossary[k][0]}</b></td><td>${SDU.glossary[k][1]}</td></tr>`).join('') + '</tbody></table>';
      SDU.math(out);
    };
    box.querySelector('input').oninput = (e) => draw(e.target.value);
    draw();
  };

  W.flashcards = function (el) {
    const fr = ui.frame(el, 'Flashcards', 'practice', 'Click the card to flip it. "Got it" removes a card from this round; "Again" puts it back at the end.');
    let deck = [], i = 0, known = 0;
    const card = ui.div(fr.body, 'flash-card');
    card.innerHTML = '<div class="flash-inner"><div class="flash-face front"></div><div class="flash-face back"></div></div>';
    const ctr = ui.div(fr.body, ''); ctr.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap';
    const stat = ui.div(fr.body, 'small muted');
    const shuffle = () => { deck = Object.keys(SDU.glossary).sort(() => Math.random() - .5); i = 0; known = 0; show(); };
    const show = () => {
      card.classList.remove('flipped');
      if (!deck.length) { card.querySelector('.front').innerHTML = '<div class="fterm">Deck finished 🎉</div>'; card.querySelector('.back').innerHTML = ''; stat.textContent = `You knew ${known} cards.`; return; }
      const g = SDU.glossary[deck[0]];
      card.querySelector('.front').innerHTML = `<div><div class="small muted">What is…</div><div class="fterm">${g[0]}</div></div>`;
      card.querySelector('.back').innerHTML = `<div>${g[1]}</div>`;
      SDU.math(card);
      stat.textContent = `${deck.length} cards left in this round · ${known} known`;
    };
    card.onclick = () => card.classList.toggle('flipped');
    ui.button(ctr, '✓ Got it', 'primary', () => { if (!deck.length) return; deck.shift(); known++; show(); });
    ui.button(ctr, '↻ Again', '', () => { if (!deck.length) return; deck.push(deck.shift()); show(); });
    ui.button(ctr, 'Shuffle & restart', 'ghost', shuffle);
    shuffle();
  };

  W.finalExam = function (el, o) {
    const fr = ui.frame(el, 'Final exam — random questions from the whole guide', 'practice', 'Draws questions from every chapter (auto-graded types only). Results are stored on the dashboard as part of each section\'s quiz record.');
    const c = ui.ctrls(fr.body);
    let n = o.n || 15, part = 'all';
    ui.slider(c, { label: 'Number of questions', min: 5, max: 40, step: 1, value: n, dec: 0, oninput: v => { n = v; } });
    ui.select(c, { label: 'From', options: [['all', 'Everything'], ['I', 'Part I — primers'], ['II', 'Part II — the paper'], ['III', 'Part III — deep dives']], value: 'all', onchange: v => { part = v; } });
    ui.button(fr.tools, 'New exam', 'primary', () => make());
    const box = ui.div(fr.body);
    const make = () => {
      const pool = [];
      SDU.allSections().forEach(s => { if (part !== 'all' && s.chap.part !== part) return; if (s.chap.id === 'c13') return; (s.quiz || []).forEach((q, k) => { if (q.t !== 'reveal') pool.push({ s, q, k }); }); });
      pool.sort(() => Math.random() - .5);
      const pick = pool.slice(0, n);
      box.innerHTML = '';
      const fake = { key: 'exam', quiz: [] };
      // render each picked question with its original key so progress is shared
      pick.forEach(({ s, q, k }) => {
        const holder = document.createElement('div');
        holder.innerHTML = `<div class="small muted" style="margin-top:10px">From ${s.chap.num}.${s.idx + 1} <a href="#/c/${s.chap.id}/${s.id}">${s.title}</a></div>`;
        box.appendChild(holder);
        const sub = document.createElement('div'); box.appendChild(sub);
        SDU.renderQuiz(sub, s, k);   // same storage key as in the section itself
        const t = sub.querySelector('.qtype'); if (t) t.textContent = t.textContent.replace(/·.*$/, '');
      });
      if (!pick.length) box.innerHTML = '<p class="muted">No questions available for this selection yet.</p>';
    };
    make();
  };

  W.checklist = function (el, o) {
    const items = o.items || [];
    const fr = ui.frame(el, o.title || 'Checklist', 'saved', 'Ticks are saved in your browser with your progress.');
    const box = ui.div(fr.body);
    box.innerHTML = items.map((it, i) => `<label style="display:flex;gap:10px;align-items:flex-start;padding:6px 4px;border-bottom:1px dashed var(--line)"><input type="checkbox" data-i="${i}" style="margin-top:6px;accent-color:var(--coop)"><span>${it}</span></label>`).join('');
    box.querySelectorAll('input').forEach(inp => {
      const key = (o.id || 'chk') + '.' + inp.dataset.i;
      inp.checked = SDU.progress.check(key);
      inp.onchange = () => SDU.progress.setCheck(key, inp.checked);
    });
    SDU.math(box);
  };
})();
