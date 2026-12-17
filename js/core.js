/* =====================================================================
   core.js — app shell: registry, router, progress, quizzes,
   step-by-step derivations, glossary tooltips, PDF library & viewer.
   ===================================================================== */
(function () {
  'use strict';
  const SDU = (window.SDU = window.SDU || {});
  SDU.chapters = [];
  SDU.widgets = SDU.widgets || {};
  SDU.glossary = SDU.glossary || {};
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  SDU.$ = $; SDU.$$ = $$;

  /* ---------------- icons ---------------- */
  const I = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
    home: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 15l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
    contrast: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>'
  };
  SDU.icons = I;
  SDU.logo = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <defs><linearGradient id="lg1" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="var(--coop)"/><stop offset="1" stop-color="var(--gold)"/></linearGradient></defs>
    <path d="M10 30h44l-4 20a6 6 0 0 1-6 5H20a6 6 0 0 1-6-5z" fill="url(#lg1)" opacity=".9"/>
    <rect x="7" y="26" width="50" height="6" rx="3" fill="var(--ink)" opacity=".85"/>
    <circle cx="22" cy="16" r="7" fill="var(--gold)" stroke="var(--ink)" stroke-width="1.5"/>
    <circle cx="36" cy="12" r="4.5" fill="var(--gold)" stroke="var(--ink)" stroke-width="1.5"/>
    <circle cx="46" cy="19" r="3" fill="var(--gold)" stroke="var(--ink)" stroke-width="1.5"/>
  </svg>`;

  /* ---------------- registry ---------------- */
  SDU.chapter = function (def) {
    def.sections.forEach((s, i) => { s.idx = i; s.chap = def; s.key = def.id + '.' + s.id; });
    SDU.chapters.push(def);
  };
  SDU.allSections = () => SDU.chapters.flatMap(c => c.sections);
  SDU.findSection = (cid, sid) => {
    const c = SDU.chapters.find(c => c.id === cid);
    return c ? { c, s: sid ? c.sections.find(s => s.id === sid) : null } : null;
  };

  /* ---------------- progress (localStorage) ---------------- */
  const PKEY = 'sdu-progress-v1';
  let P;
  function loadP() {
    try { P = JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) { P = {}; }
    P.done = P.done || {}; P.quiz = P.quiz || {}; P.notes = P.notes || {}; P.flags = P.flags || {};
    P.checks = P.checks || {}; P.visits = P.visits || {};
  }
  function saveP() { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) { toast('Could not save progress (storage blocked?)'); } }
  loadP();
  SDU.progress = {
    get: () => P,
    save: saveP,
    isDone: k => !!P.done[k],
    setDone(k, v) { if (v) P.done[k] = Date.now(); else delete P.done[k]; saveP(); refreshProgressUI(); },
    quiz: (k) => P.quiz[k],
    setQuiz(k, ok) {
      const q = P.quiz[k] || { att: 0, ok: false, first: null };
      q.att++; if (q.first === null) q.first = ok; q.ok = q.ok || ok; P.quiz[k] = q; saveP();
    },
    check: (k) => !!P.checks[k],
    setCheck(k, v) { if (v) P.checks[k] = 1; else delete P.checks[k]; saveP(); }
  };
  function chapterPct(c) {
    const n = c.sections.length; if (!n) return 0;
    return c.sections.filter(s => P.done[s.key]).length / n;
  }
  function totalPct() {
    const all = SDU.allSections();
    return all.length ? all.filter(s => P.done[s.key]).length / all.length : 0;
  }
  function quizStats() {
    let total = 0, ok = 0, first = 0;
    SDU.allSections().forEach(s => (s.quiz || []).forEach((q, i) => {
      if (q.t === 'reveal') return;
      total++;
      const r = P.quiz[s.key + '.' + i];
      if (r && r.ok) ok++;
      if (r && r.first) first++;
    }));
    return { total, ok, first };
  }

  /* ---------------- theme ---------------- */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('sdu-theme', t);
    $('#themeBtn').innerHTML = t === 'dark' ? I.sun : I.moon;
    $('#themeBtn').title = t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    window.dispatchEvent(new CustomEvent('themechange'));
  }
  SDU.css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* ---------------- toast ---------------- */
  let toastT;
  function toast(msg, ms) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 2600);
  }
  SDU.toast = toast;

  /* ---------------- math rendering ---------------- */
  SDU.math = function (el) {
    if (!window.renderMathInElement) return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false, strict: 'ignore',
        ignoredClasses: ['nomath']
      });
    } catch (e) { console.warn(e); }
  };
  SDU.tex = (s, display) => { try { return katex.renderToString(s, { throwOnError: false, displayMode: !!display }); } catch (e) { return s; } };

  /* ---------------- sidebar ---------------- */
  function buildSidebar() {
    const sb = $('#sidebar');
    let html = `<div class="side-search">${I.search}<input id="searchIn" type="search" placeholder="Search the guide…" aria-label="Search the guide"></div>
      <a class="side-home" href="#/">${I.home} Dashboard</a>`;
    let part = null;
    SDU.chapters.forEach((c, ci) => {
      if (c.part !== part) { part = c.part; html += `<div class="part-label">${c.partTitle || ''}</div>`; }
      html += `<div class="chap" data-c="${c.id}">
        <button aria-expanded="false"><span class="num" data-cn="${c.id}">${ringSvg(0)}<span>${c.num}</span></span><span class="ttl">${c.title}</span><span class="chev">${I.chev}</span></button>
        <div class="secs">${c.sections.map((s, i) => `<a href="#/c/${c.id}/${s.id}" data-k="${s.key}"><span class="dot"></span><span>${c.num}.${i + 1} ${s.title}</span></a>`).join('')}</div></div>`;
    });
    sb.innerHTML = html;
    $$('.chap > button', sb).forEach(b => b.addEventListener('click', () => {
      const ch = b.parentElement; const open = !ch.classList.contains('open');
      ch.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
      if (open && !location.hash.includes('/c/' + ch.dataset.c)) location.hash = '#/c/' + ch.dataset.c;
    }));
    $$('.secs a', sb).forEach(a => a.addEventListener('click', () => document.body.classList.remove('nav-open')));
    const si = $('#searchIn');
    si.addEventListener('keydown', e => { if (e.key === 'Enter') location.hash = '#/search/' + encodeURIComponent(si.value.trim()); });
    refreshProgressUI();
  }
  function ringSvg(p) {
    const C = 2 * Math.PI * 10;
    return `<svg viewBox="0 0 24 24"><circle class="trk" cx="12" cy="12" r="10"/><circle class="val" cx="12" cy="12" r="10" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}"/></svg>`;
  }
  function refreshProgressUI() {
    const tp = totalPct();
    const bar = $('#topBar'); if (bar) bar.style.width = (tp * 100).toFixed(1) + '%';
    const pct = $('#topPct'); if (pct) pct.textContent = Math.round(tp * 100) + '%';
    SDU.chapters.forEach(c => {
      const el = $(`.num[data-cn="${c.id}"]`); if (!el) return;
      const p = chapterPct(c);
      el.classList.toggle('full', p >= 1);
      const val = $('.val', el); if (val) { const C = 2 * Math.PI * 10; val.setAttribute('stroke-dashoffset', C * (1 - p)); }
    });
    $$('.secs a').forEach(a => {
      a.classList.toggle('done', !!P.done[a.dataset.k]);
      a.classList.toggle('flag', !!P.flags[a.dataset.k]);
    });
  }
  SDU.refreshProgressUI = refreshProgressUI;
  function setActiveNav(cid, key) {
    $$('.chap').forEach(ch => {
      const on = ch.dataset.c === cid;
      ch.classList.toggle('active', on);
      if (on) { ch.classList.add('open'); $('button', ch).setAttribute('aria-expanded', 'true'); }
    });
    $$('.secs a').forEach(a => a.classList.toggle('active', a.dataset.k === key));
    $$('.side-home').forEach(a => a.classList.toggle('active', !cid));
    const act = $('.secs a.active'); if (act) act.scrollIntoView({ block: 'nearest' });
  }

  /* ---------------- router ---------------- */
  let cleanups = [];
  SDU.onCleanup = (fn) => cleanups.push(fn);
  function route() {
    cleanups.forEach(f => { try { f(); } catch (e) { } }); cleanups = [];
    const h = decodeURI(location.hash || '#/');
    const parts = h.replace(/^#\/?/, '').split('/').filter(Boolean);
    const main = $('#main');
    if (parts[0] === 'c') {
      const f = SDU.findSection(parts[1], parts[2]);
      if (!f) return renderHome(main);
      if (f.s) renderSection(main, f.c, f.s); else renderChapter(main, f.c);
    } else if (parts[0] === 'search') {
      renderSearch(main, decodeURIComponent(parts.slice(1).join('/') || ''));
    } else renderHome(main);
    window.scrollTo(0, 0);
  }

  /* ---------------- home ---------------- */
  function renderHome(main) {
    setActiveNav(null, null);
    const tp = totalPct(), qs = quizStats();
    const C = 2 * Math.PI * 80;
    const doneCount = Object.keys(P.done).filter(k => SDU.allSections().some(s => s.key === k)).length;
    const flagged = SDU.allSections().filter(s => P.flags[s.key]);
    const last = P.last && SDU.findSection(...P.last.split('/'));
    let html = `<div class="page">
      <section class="hero">
        <div>
          <div class="sec-head"><span class="kicker">Interactive study guide</span></div>
          <h1>Social dilemmas among unequals</h1>
          <p class="cite">Hauser, Hilbe, Chatterjee &amp; Nowak, <i>Nature</i> 572, 524–527 (2019) · with the 61-page Supplementary Information</p>
          <p>When does inequality help cooperation, and when does it destroy it? Work through the primers, then the paper, then the proofs and the authors' code. Every section links to the exact page of the PDF.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
            ${last && last.s ? `<a class="btn primary" href="#/c/${last.c.id}/${last.s.id}">Resume: ${last.c.num}.${last.s.idx + 1} ${last.s.title}</a>` : `<a class="btn primary" href="#/c/${SDU.chapters[0].id}/${SDU.chapters[0].sections[0].id}">Start learning</a>`}
            <button class="btn" id="homeLib">${I.doc} Manage PDFs</button>
          </div>
        </div>
        <div class="ring">
          <svg viewBox="0 0 180 180"><defs><linearGradient id="ringGrad"><stop offset="0" stop-color="var(--coop)"/><stop offset="1" stop-color="var(--gold)"/></linearGradient></defs>
          <circle class="trk" cx="90" cy="90" r="80"/><circle class="val" cx="90" cy="90" r="80" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - tp)}"/></svg>
          <div class="lbl"><div><b>${Math.round(tp * 100)}%</b><small>mastered</small></div></div>
        </div>
      </section>
      <div class="stat-row">
        <div class="stat"><b>${doneCount}/${SDU.allSections().length}</b><span>sections mastered</span></div>
        <div class="stat"><b>${qs.ok}/${qs.total}</b><span>questions solved</span></div>
        <div class="stat"><b>${qs.total ? Math.round(100 * qs.first / qs.total) : 0}%</b><span>right on the first try</span></div>
        <div class="stat"><b>${flagged.length}</b><span>flagged for review</span></div>
      </div>
      <h2>Your PDFs</h2>
      <div class="pdf-status" id="pdfStatus"></div>
      <p class="small muted">Upload the two PDFs once. The browser keeps a copy (IndexedDB), and every "page" button opens the right page beside the lesson.</p>`;
    let part = null;
    SDU.chapters.forEach(c => {
      if (c.part !== part) { if (part !== null) html += '</div>'; part = c.part; html += `<h2>${c.partTitle}</h2><div class="cards">`; }
      const p = chapterPct(c);
      html += `<a class="card" href="#/c/${c.id}"><span class="cnum">Chapter ${c.num}</span><h3>${c.title}</h3><p>${c.summary || ''}</p>
        <div class="progress-line"><span style="width:${(p * 100).toFixed(0)}%"></span></div>
        <div class="meta"><span>${c.sections.length} sections</span><span>${Math.round(p * 100)}%</span></div></a>`;
    });
    html += '</div>';
    if (flagged.length) {
      html += `<h2>Flagged for review</h2><ul class="sec-list">${flagged.map(s => `<li><a href="#/c/${s.chap.id}/${s.id}"><span class="sn">${s.chap.num}.${s.idx + 1}</span><span class="st">${s.title}</span></a></li>`).join('')}</ul>`;
    }
    html += `<h2>Back up your progress</h2>
      <p class="small">Progress lives in this browser only (localStorage). It does <b>not</b> move automatically if you open the site from another address (for example once it is hosted on GitHub Pages), so export it and import it there.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn" id="expP">Export progress (.json)</button>
        <label class="btn">Import progress<input type="file" id="impP" accept="application/json" hidden></label>
        <button class="btn ghost" id="resetP">Reset all progress</button>
      </div></div>`;
    main.innerHTML = html;
    $('#homeLib').onclick = openLibrary;
    renderPdfStatus();
    $('#expP').onclick = () => {
      const blob = new Blob([JSON.stringify(P, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'among-unequals-progress.json'; a.click();
    };
    $('#impP').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(t => { try { const d = JSON.parse(t); localStorage.setItem(PKEY, JSON.stringify(d)); loadP(); refreshProgressUI(); route(); toast('Progress imported'); } catch (err) { toast('Not a valid progress file'); } });
    };
    $('#resetP').onclick = () => {
      if (confirm('Reset all progress, quiz results and notes? This cannot be undone.')) { localStorage.removeItem(PKEY); loadP(); refreshProgressUI(); route(); }
    };
  }

  /* ---------------- chapter overview ---------------- */
  function renderChapter(main, c) {
    setActiveNav(c.id, null);
    const p = chapterPct(c);
    main.innerHTML = `<div class="page">
      <div class="crumbs"><a href="#/">Dashboard</a> › <span>${c.partTitle}</span></div>
      <div class="sec-head"><span class="kicker">Chapter ${c.num}</span><h1>${c.title}</h1></div>
      <p class="lead">${c.intro || c.summary || ''}</p>
      <div class="progress-line"><span style="width:${(p * 100).toFixed(0)}%"></span></div>
      <p class="small muted">${Math.round(p * 100)}% mastered</p>
      <ul class="sec-list">${c.sections.map((s, i) => `<li><a href="#/c/${c.id}/${s.id}"><span class="sn">${c.num}.${i + 1}</span><span class="st">${s.title}</span>${P.done[s.key] ? '<span class="sd">✓ mastered</span>' : ''}</a></li>`).join('')}</ul>
    </div>`;
    SDU.math(main);
  }

  /* ---------------- search ---------------- */
  function strip(html) { const d = document.createElement('div'); d.innerHTML = html; return d.textContent || ''; }
  function renderSearch(main, q) {
    setActiveNav(null, null);
    const ql = q.toLowerCase();
    const hits = [];
    if (ql.length > 1) SDU.allSections().forEach(s => {
      const text = strip(s.body || '') + ' ' + (s.quiz || []).map(x => (x.q || '') + ' ' + (x.e || '')).join(' ');
      const tl = (s.title + ' ' + text).toLowerCase();
      const i = tl.indexOf(ql);
      if (i >= 0) {
        const full = s.title + ' ' + text;
        const st = Math.max(0, i - 70);
        hits.push({ s, snip: (st ? '…' : '') + full.slice(st, i + ql.length + 110).replace(/\s+/g, ' ') + '…' });
      }
    });
    main.innerHTML = `<div class="page"><div class="sec-head"><span class="kicker">Search</span><h1>“${q.replace(/</g, '&lt;')}”</h1></div>
      <p class="muted">${hits.length} section${hits.length === 1 ? '' : 's'} found.</p>
      <ul class="sec-list">${hits.map(h => `<li><a href="#/c/${h.s.chap.id}/${h.s.id}"><span class="sn">${h.s.chap.num}.${h.s.idx + 1}</span><span class="st"><b>${h.s.title}</b><br><span class="small muted">${h.snip.replace(/</g, '&lt;')}</span></span></a></li>`).join('')}</ul></div>`;
  }

  /* ---------------- section page ---------------- */
  function refBtn(r, inline) {
    const [doc, page, label] = r;
    const tag = doc === 'main' ? 'Article' : 'SI';
    return `<button class="ref ${doc}${inline ? ' inline' : ''}" data-doc="${doc}" data-page="${page}" title="Open the ${doc === 'main' ? 'main article' : 'Supplementary Information'} at PDF page ${page}"><span class="tag">${tag} p.${page}</span>${label || ''}</button>`;
  }
  SDU.refBtn = refBtn;

  // Escape < and > inside \( \) and \[ \] so the HTML parser does not eat them as tags.
  function mathSafe(html) {
    if (!html) return html;
    return String(html).replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g, m => m.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
  }
  SDU.mathSafe = mathSafe;

  function renderSection(main, c, s) {
    setActiveNav(c.id, s.key);
    P.last = c.id + '/' + s.id; P.visits[s.key] = (P.visits[s.key] || 0) + 1; saveP();
    const all = SDU.allSections(); const gi = all.indexOf(s);
    const prev = all[gi - 1], next = all[gi + 1];
    // inline refs: [[main:3|Fig. 3]] syntax
    let body = mathSafe(s.body || '').replace(/\[\[(main|si):(\d+)\|?([^\]]*)\]\]/g, (_, d, p, l) => refBtn([d, +p, l], true));
    main.innerHTML = `<div class="page" id="secPage">
      <div class="crumbs"><a href="#/">Dashboard</a> › <a href="#/c/${c.id}">Ch. ${c.num} · ${c.title}</a></div>
      <div class="sec-head"><span class="kicker">Section ${c.num}.${s.idx + 1}</span><h1>${s.title}</h1></div>
      ${s.refs && s.refs.length ? `<div class="refs">${s.refs.map(r => refBtn(r)).join('')}</div>` : ''}
      <div class="sec-body">${body}</div>
      ${s.quiz && s.quiz.length ? `<section class="quiz"><h2>Check your understanding <span class="qscore" id="qscore"></span></h2><div id="quizBox"></div></section>` : ''}
      <div class="sec-foot">
        <div class="notes-box"><h3 style="margin-top:0">My notes for this section</h3>
          <textarea id="notes" placeholder="Write what you learned, questions to ask, or things to put in your report… (saved automatically in this browser)"></textarea></div>
        <div class="mark-row">
          <button class="btn ${P.done[s.key] ? '' : 'primary'}" id="markBtn"></button>
          <button class="btn ghost" id="flagBtn">${I.flag} <span></span></button>
          <span class="small muted" id="markHint"></span>
        </div>
        <div class="pager">
          ${prev ? `<a href="#/c/${prev.chap.id}/${prev.id}"><small>← Previous</small>${prev.chap.num}.${prev.idx + 1} ${prev.title}</a>` : '<span></span>'}
          ${next ? `<a class="next" href="#/c/${next.chap.id}/${next.id}"><small>Next →</small>${next.chap.num}.${next.idx + 1} ${next.title}</a>` : '<span></span>'}
        </div>
      </div></div>`;
    const page = $('#secPage');
    // math first (so widgets can add their own math later)
    SDU.math($('.sec-body', page));
    mountSteps(page);
    mountWidgets(page);
    if (s.quiz && s.quiz.length) renderQuiz($('#quizBox'), s);
    // notes
    const nt = $('#notes'); nt.value = P.notes[s.key] || '';
    let ntT; nt.addEventListener('input', () => { clearTimeout(ntT); ntT = setTimeout(() => { P.notes[s.key] = nt.value; saveP(); }, 400); });
    // mark
    const mb = $('#markBtn'), fb = $('#flagBtn');
    function paintMark() {
      const d = !!P.done[s.key];
      mb.innerHTML = d ? I.check + ' Mastered (click to undo)' : I.check + ' Mark this section as mastered';
      mb.classList.toggle('primary', !d);
      $('span', fb).textContent = P.flags[s.key] ? 'Flagged for review' : 'Flag for review';
      fb.style.color = P.flags[s.key] ? 'var(--gold)' : '';
    }
    mb.onclick = () => { SDU.progress.setDone(s.key, !P.done[s.key]); paintMark(); if (P.done[s.key]) toast('Section mastered ✓'); };
    fb.onclick = () => { if (P.flags[s.key]) delete P.flags[s.key]; else P.flags[s.key] = Date.now(); saveP(); refreshProgressUI(); paintMark(); };
    paintMark();
    page.addEventListener('click', onRefClick);
    attachGlossary(page);
  }

  function onRefClick(e) {
    const b = e.target.closest('.ref'); if (!b) return;
    e.preventDefault();
    SDU.openPdf(b.dataset.doc, +b.dataset.page);
  }
  document.addEventListener('click', (e) => { if (!e.target.closest('#secPage')) { const b = e.target.closest('.ref'); if (b) { e.preventDefault(); SDU.openPdf(b.dataset.doc, +b.dataset.page); } } });

  /* ---------------- step-by-step derivations ---------------- */
  // Markup: <div class="steps" data-title="..."><div class="step">..</div>...</div>
  function mountSteps(root) {
    $$('.steps', root).forEach(box => {
      const steps = $$('.step', box);
      steps.forEach((st, i) => st.setAttribute('data-n', i + 1));
      const head = document.createElement('div'); head.className = 'steps-head';
      head.innerHTML = `<span>${box.dataset.title || 'Step-by-step'}</span><span class="small muted cnt"></span>`;
      box.prepend(head);
      const foot = document.createElement('div'); foot.className = 'steps-foot';
      foot.innerHTML = `<button class="btn small primary nx">Next step</button><button class="btn small all">Show all</button><button class="btn small ghost rs">Hide again</button>`;
      box.append(foot);
      let k = 0;
      const paint = () => {
        steps.forEach((st, i) => st.classList.toggle('shown', i < k));
        $('.cnt', head).textContent = `${k}/${steps.length}`;
        $('.nx', foot).disabled = k >= steps.length;
      };
      $('.nx', foot).onclick = () => { k = Math.min(steps.length, k + 1); paint(); };
      $('.all', foot).onclick = () => { k = steps.length; paint(); };
      $('.rs', foot).onclick = () => { k = 0; paint(); };
      paint();
    });
  }

  /* ---------------- widgets ---------------- */
  function mountWidgets(root) {
    $$('[data-w]', root).forEach(el => {
      const name = el.dataset.w; const fn = SDU.widgets[name];
      let opts = {};
      if (el.dataset.o) { try { opts = JSON.parse(el.dataset.o); } catch (e) { console.warn('bad widget opts', name, e); } }
      if (!fn) { el.innerHTML = `<div class="w"><div class="w-body muted">Widget “${name}” is missing.</div></div>`; return; }
      try { fn(el, opts); } catch (e) { console.error(e); el.innerHTML = `<div class="w"><div class="w-body">Widget error: ${e.message}</div></div>`; }
    });
  }
  SDU.mountWidgets = mountWidgets;

  /* ---------------- glossary tooltips ---------------- */
  let tipEl;
  function attachGlossary(root) {
    $$('.g', root).forEach(g => {
      const key = g.dataset.g || g.textContent.toLowerCase();
      const def = SDU.glossary[key];
      if (!def) return;
      g.tabIndex = 0;
      const show = () => {
        tipEl = tipEl || Object.assign(document.createElement('div'), { className: 'tooltip-float' });
        document.body.appendChild(tipEl);
        tipEl.innerHTML = `<b>${mathSafe(def[0])}</b><br>${mathSafe(def[1])}`;
        SDU.math(tipEl);
        const r = g.getBoundingClientRect();
        tipEl.style.left = Math.min(window.innerWidth - 330, Math.max(8, r.left)) + 'px';
        tipEl.style.top = (r.bottom + 8) + 'px';
      };
      const hide = () => tipEl && tipEl.remove();
      g.addEventListener('mouseenter', show); g.addEventListener('focus', show);
      g.addEventListener('mouseleave', hide); g.addEventListener('blur', hide);
    });
  }
  SDU.attachGlossary = attachGlossary;

  /* ---------------- quizzes ---------------- */
  const QLABEL = { mcq: 'Multiple choice', multi: 'Select all that apply', tf: 'True or false', num: 'Numerical exercise', reveal: 'Think, then reveal', order: 'Put in the right order' };
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function renderQuiz(box, s, only) {
    const paintScore = () => {
      if (only !== undefined) return;
      const qs = s.quiz.map((q, i) => ({ q, r: P.quiz[s.key + '.' + i] })).filter(x => x.q.t !== 'reveal');
      const ok = qs.filter(x => x.r && x.r.ok).length;
      const el = $('#qscore'); if (el) el.textContent = qs.length ? `${ok}/${qs.length} solved` : '';
      const hint = $('#markHint');
      if (hint && qs.length && ok === qs.length && !P.done[s.key]) hint.textContent = 'All questions solved — you can mark this section as mastered.';
    };
    s.quiz.forEach((q, i) => {
      if (only !== undefined && i !== only) return;
      const key = s.key + '.' + i;
      const el = document.createElement('div'); el.className = 'q';
      const prevR = P.quiz[key];
      el.innerHTML = `<span class="qtype">${QLABEL[q.t] || 'Question'} · ${i + 1}/${s.quiz.length}</span>
        ${prevR && q.t !== 'reveal' ? `<span class="status-ic ${prevR.ok ? 'ok' : 'no'}">${prevR.ok ? '✓ solved' : '✗ not yet'}</span>` : ''}
        <div class="qtext">${mathSafe(q.q)}</div><div class="qin"></div>
        <div class="qact"></div><div class="fb"></div>`;
      box.appendChild(el);
      const qin = $('.qin', el), act = $('.qact', el), fb = $('.fb', el);
      const showFb = (ok, extra) => {
        fb.className = 'fb show ' + (ok === null ? 'neutral' : ok ? 'ok' : 'no');
        fb.innerHTML = (ok === null ? '' : ok ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + (extra || '') + (q.e ? ' ' + mathSafe(q.e) : '');
        el.classList.toggle('right', ok === true); el.classList.toggle('wrong', ok === false);
        SDU.math(fb); attachGlossary(fb);
      };
      const record = (ok) => { SDU.progress.setQuiz(key, ok); paintScore(); };
      if (q.t === 'mcq' || q.t === 'multi' || q.t === 'tf') {
        const opts = q.t === 'tf' ? ['True', 'False'] : q.o;
        const order = q.t === 'tf' || q.keep ? opts.map((_, k) => k) : shuffle(opts.map((_, k) => k));
        const type = q.t === 'multi' ? 'checkbox' : 'radio';
        qin.innerHTML = `<div class="opts">${order.map(k => `<label class="opt"><input type="${type}" name="${key}" value="${k}"><span>${mathSafe(opts[k])}</span></label>`).join('')}</div>`;
        act.innerHTML = `<button class="btn small primary">Check</button><button class="btn small ghost">Reset</button>`;
        const [chk, rst] = $$('button', act);
        chk.onclick = () => {
          const sel = $$('input:checked', qin).map(x => +x.value);
          if (!sel.length) { toast('Choose an answer first'); return; }
          let correct;
          if (q.t === 'tf') correct = (sel[0] === 0) === !!q.a;
          else if (q.t === 'mcq') correct = sel[0] === q.a;
          else { const a = q.a.slice().sort().join(','); correct = sel.slice().sort().join(',') === a; }
          $$('.opt', qin).forEach(o => {
            const v = +$('input', o).value;
            const isAns = q.t === 'tf' ? (v === 0) === !!q.a : q.t === 'mcq' ? v === q.a : q.a.includes(v);
            o.classList.toggle('correct', isAns);
            o.classList.toggle('incorrect', !isAns && $('input', o).checked);
          });
          record(correct); showFb(correct);
        };
        rst.onclick = () => { $$('input', qin).forEach(x => x.checked = false); $$('.opt', qin).forEach(o => o.classList.remove('correct', 'incorrect')); fb.className = 'fb'; el.classList.remove('right', 'wrong'); };
      } else if (q.t === 'num') {
        qin.innerHTML = `<input class="numin" type="text" inputmode="decimal" placeholder="your answer"> ${q.unit ? `<span class="muted small">${q.unit}</span>` : ''}`;
        act.innerHTML = `<button class="btn small primary">Check</button>${q.hint ? '<button class="btn small ghost">Hint</button>' : ''}<button class="btn small ghost">Show solution</button>`;
        const btns = $$('button', act);
        const inp = $('input', qin);
        const check = () => {
          const raw = inp.value.trim().replace(',', '.');
          let v = parseFloat(raw);
          if (/^-?\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?$/.test(raw)) { const [a, b] = raw.split('/').map(Number); v = a / b; }
          if (isNaN(v)) { toast('Enter a number'); return; }
          const tol = q.tol !== undefined ? q.tol : Math.max(1e-6, Math.abs(q.a) * 0.01);
          const ok = Math.abs(v - q.a) <= tol;
          record(ok); showFb(ok, ok ? '' : 'Try again, or ask for a hint.');
        };
        btns[0].onclick = check;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
        let bi = 1;
        if (q.hint) { const hb = btns[bi++]; hb.onclick = () => { fb.className = 'fb show neutral'; fb.innerHTML = '<b>Hint:</b> ' + mathSafe(q.hint); SDU.math(fb); }; }
        btns[bi].onclick = () => { showFb(null, `<b>Answer: ${q.show || q.a}</b>.`); };
      } else if (q.t === 'reveal') {
        qin.innerHTML = `<textarea placeholder="Write your answer here first (not graded)…">${(P.notes[key] || '')}</textarea>`;
        act.innerHTML = `<button class="btn small primary">Reveal model answer</button>`;
        const ta = $('textarea', qin);
        ta.addEventListener('input', () => { P.notes[key] = ta.value; saveP(); });
        $('button', act).onclick = () => {
          showFb(null, '');
          fb.innerHTML = '<b>Model answer.</b> ' + mathSafe(q.e || '') + `<div style="margin-top:8px;display:flex;gap:6px"><button class="btn small" data-self="1">✓ I had it</button><button class="btn small ghost" data-self="0">I'll review this</button></div>`;
          SDU.math(fb); attachGlossary(fb);
          $$('[data-self]', fb).forEach(b => b.onclick = () => { SDU.progress.setQuiz(key, b.dataset.self === '1'); if (b.dataset.self === '0') { P.flags[s.key] = Date.now(); saveP(); refreshProgressUI(); toast('Section flagged for review'); } else toast('Nice!'); });
        };
      } else if (q.t === 'order') {
        let cur = shuffle(q.items.map((_, k) => k));
        if (cur.every((v, k) => v === k) && cur.length > 1) cur.reverse();
        const ul = document.createElement('ul'); ul.className = 'order-list'; qin.appendChild(ul);
        const paint = () => {
          ul.innerHTML = cur.map((k, pos) => `<li data-k="${k}"><span class="ob"><button data-mv="-1" data-p="${pos}" aria-label="Move up">▲</button><button data-mv="1" data-p="${pos}" aria-label="Move down">▼</button></span><span>${mathSafe(q.items[k])}</span></li>`).join('');
          SDU.math(ul);
        };
        ul.addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b) return;
          const p = +b.dataset.p, np = p + (+b.dataset.mv); if (np < 0 || np >= cur.length) return;
          [cur[p], cur[np]] = [cur[np], cur[p]]; paint();
        });
        paint();
        act.innerHTML = `<button class="btn small primary">Check order</button>`;
        $('button', act).onclick = () => {
          const ok = cur.every((v, k) => v === k);
          $$('li', ul).forEach((li, pos) => { li.classList.toggle('good', cur[pos] === pos); li.classList.toggle('badpos', cur[pos] !== pos); });
          record(ok); showFb(ok, ok ? '' : 'Green items are in the right place.');
        };
      }
      SDU.math(el);
      attachGlossary(el);
    });
    paintScore();
  }
  SDU.renderQuiz = renderQuiz;

  /* =====================================================================
     PDF LIBRARY (IndexedDB) & VIEWER (pdf.js)
     ===================================================================== */
  const DOCS = {
    main: { title: 'Main article', expect: 20, hint: 's41586-019-1488-5.pdf · 20 pages (letter, Methods, Extended Data, reporting summary)' },
    si: { title: 'Supplementary Information', expect: 61, hint: '41586_2019_1488_MOESM1_ESM.pdf · 61 pages' }
  };
  SDU.DOCS = DOCS;
  let dbP = null;
  function db() {
    if (dbP) return dbP;
    dbP = new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error('IndexedDB unavailable'));
      const rq = indexedDB.open('sdu-library', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('pdfs', { keyPath: 'id' });
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error);
    });
    return dbP;
  }
  function idb(mode, fn) {
    return db().then(d => new Promise((res, rej) => {
      const tx = d.transaction('pdfs', mode); const st = tx.objectStore('pdfs');
      const r = fn(st); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error);
    }));
  }
  const store = {
    get: (id) => idb('readonly', st => st.get(id)),
    put: (rec) => idb('readwrite', st => st.put(rec)),
    del: (id) => idb('readwrite', st => st.delete(id)),
    meta: async () => {
      const out = {};
      for (const id of Object.keys(DOCS)) {
        try { const r = await store.get(id); if (r) out[id] = { name: r.name, size: r.size, pages: r.pages, added: r.added }; } catch (e) { }
      }
      return out;
    }
  };
  SDU.pdfStore = store;

  function pdfjsReady() {
    if (!window.pdfjsLib) return false;
    if (!pdfjsReady.done) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';
      pdfjsReady.done = true;
    }
    return true;
  }
  async function countPages(buf) {
    if (!pdfjsReady()) return null;
    const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf.slice(0)), isEvalSupported: false }).promise;
    const n = doc.numPages; doc.destroy(); return n;
  }
  async function addFile(file, forceId) {
    const buf = await file.arrayBuffer();
    let pages = null;
    try { pages = await countPages(buf); } catch (e) { toast('That file does not look like a valid PDF'); return null; }
    let id = forceId;
    if (!id) {
      if (pages === 20 || /s41586/i.test(file.name)) id = 'main';
      else if (pages === 61 || /MOESM|ESM|supp/i.test(file.name)) id = 'si';
      else id = pages && pages > 30 ? 'si' : 'main';
    }
    await store.put({ id, name: file.name, size: file.size, pages, added: Date.now(), data: buf });
    viewer.docs[id] = null; // invalidate cache
    toast(`Saved “${file.name}” as ${DOCS[id].title}`);
    return id;
  }

  async function renderPdfStatus() {
    const el = $('#pdfStatus'); if (!el) return;
    let m = {};
    try { m = await store.meta(); } catch (e) { el.innerHTML = `<span class="pdf-chip">Storage unavailable in this browser: ${e.message}</span>`; return; }
    el.innerHTML = Object.keys(DOCS).map(id => `<span class="pdf-chip ${m[id] ? 'ok' : ''}"><i></i>${DOCS[id].title}: ${m[id] ? `${m[id].name} (${m[id].pages || '?'} p.)` : 'not uploaded'}</span>`).join('') +
      `<button class="btn small" id="statusLib">${I.doc} Upload / manage</button>`;
    $('#statusLib').onclick = openLibrary;
  }

  /* ---------- library modal ---------- */
  function closeModal() { const m = $('.modal-back'); if (m) m.remove(); }
  SDU.closeModal = closeModal;
  SDU.modal = function (title, bodyHtml) {
    closeModal();
    const back = document.createElement('div'); back.className = 'modal-back';
    back.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>${title}</h2><button class="icon-btn" aria-label="Close">${I.x}</button></div><div class="modal-body">${bodyHtml}</div></div>`;
    document.body.appendChild(back);
    back.addEventListener('click', e => { if (e.target === back) closeModal(); });
    $('.modal-head button', back).onclick = closeModal;
    return back;
  };
  async function openLibrary(msg) {
    const back = SDU.modal('Your PDF library', `
      ${typeof msg === 'string' ? `<div class="callout note" style="margin-top:0"><span class="ct">Upload needed</span>${msg}</div>` : ''}
      <p class="small">Upload each PDF once. The browser stores a private copy (IndexedDB) on this computer, so you never need to type a file path. Nothing is sent anywhere.</p>
      <div class="slots">${Object.keys(DOCS).map(id => `<div class="slot" data-id="${id}"><h3>${DOCS[id].title}</h3><div class="small muted">${DOCS[id].hint}</div><div class="fn">…</div><div class="acts"></div></div>`).join('')}</div>
      <div class="dropall" id="dropAll">Or drop both PDFs here at once — they are recognised by their page count.<br><label class="btn small" style="margin-top:8px">Choose files…<input type="file" accept="application/pdf" multiple hidden id="multiIn"></label></div>`);
    const paint = async () => {
      let meta = {};
      try { meta = await store.meta(); } catch (e) { $('.modal-body', back).insertAdjacentHTML('afterbegin', `<div class="callout warn"><span class="ct">Storage blocked</span>This browser refuses local storage for pages opened from a file (${e.message}). Try Chrome/Edge, or serve the folder with a local web server.</div>`); }
      $$('.slot', back).forEach(sl => {
        const id = sl.dataset.id, m = meta[id];
        sl.classList.toggle('has', !!m);
        $('.fn', sl).innerHTML = m ? `✓ <b>${m.name}</b><br>${(m.size / 1048576).toFixed(1)} MB · ${m.pages || '?'} pages${m.pages && m.pages !== DOCS[id].expect ? ` <span class="pill no">expected ${DOCS[id].expect}</span>` : ''}` : 'No file yet — drop it here';
        $('.acts', sl).innerHTML = `<label class="btn small ${m ? '' : 'primary'}">${m ? 'Replace' : 'Upload'}<input type="file" accept="application/pdf" hidden></label>` +
          (m ? `<button class="btn small" data-open="${id}">Open</button><button class="btn small ghost" data-del="${id}">Remove</button>` : '');
        $('input', sl).onchange = async (e) => { const f = e.target.files[0]; if (f) { await addFile(f, id); paint(); renderPdfStatus(); } };
        const ob = $('[data-open]', sl); if (ob) ob.onclick = () => { closeModal(); SDU.openPdf(id, 1); };
        const db_ = $('[data-del]', sl); if (db_) db_.onclick = async () => { if (confirm('Remove the stored copy of this PDF from the browser?')) { await store.del(id); viewer.docs[id] = null; paint(); renderPdfStatus(); } };
        sl.ondragover = e => { e.preventDefault(); sl.classList.add('drag'); };
        sl.ondragleave = () => sl.classList.remove('drag');
        sl.ondrop = async e => { e.preventDefault(); sl.classList.remove('drag'); const f = e.dataTransfer.files[0]; if (f) { await addFile(f, id); paint(); renderPdfStatus(); } };
      });
    };
    const da = $('#dropAll', back);
    da.ondragover = e => { e.preventDefault(); da.classList.add('drag'); };
    da.ondragleave = () => da.classList.remove('drag');
    const many = async (files) => { for (const f of files) await addFile(f); paint(); renderPdfStatus(); };
    da.ondrop = e => { e.preventDefault(); da.classList.remove('drag'); many(Array.from(e.dataTransfer.files)); };
    $('#multiIn', back).onchange = e => many(Array.from(e.target.files));
    paint();
  }
  SDU.openLibrary = openLibrary;

  /* ---------- viewer ---------- */
  const viewer = { docs: {}, cur: null, scale: null, zoom: 1, obs: null, rendering: new Set() };
  async function loadDoc(id) {
    if (viewer.docs[id]) return viewer.docs[id];
    const rec = await store.get(id);
    if (!rec) return null;
    if (!pdfjsReady()) throw new Error('pdf.js failed to load');
    const doc = await pdfjsLib.getDocument({ data: new Uint8Array(rec.data.slice(0)), isEvalSupported: false }).promise;
    viewer.docs[id] = { doc, rec };
    return viewer.docs[id];
  }
  SDU.openPdf = async function (id, page) {
    let d;
    try { d = await loadDoc(id); }
    catch (e) { console.error(e); toast('Could not open the PDF: ' + e.message, 5000); return; }
    if (!d) { openLibrary(`To open <b>${DOCS[id].title}</b> at page ${page}, upload it first.`); return; }
    document.body.classList.add('pdf-open');
    const pane = $('#pdfPane');
    if (viewer.cur !== id) await buildPages(id, d);
    $$('.seg button', pane).forEach(b => b.classList.toggle('on', b.dataset.doc === id));
    goPage(page, true);
  };
  async function buildPages(id, d) {
    viewer.cur = id;
    const sc = $('#pdfScroll');
    sc.innerHTML = '';
    if (viewer.obs) viewer.obs.disconnect();
    const first = await d.doc.getPage(1);
    const vp = first.getViewport({ scale: 1 });
    viewer.vp1 = { width: vp.width, height: vp.height };
    const avail = sc.clientWidth - 40;
    viewer.base = avail / vp.width;
    $('#pdfTotal').textContent = d.doc.numPages;
    viewer.obs = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) renderPage(+en.target.dataset.p); });
      // track current page = most visible
      const vis = $$('.pdf-page', sc).filter(el => { const r = el.getBoundingClientRect(); const sr = sc.getBoundingClientRect(); return r.bottom > sr.top + 60 && r.top < sr.bottom - 60; });
      if (vis.length) $('#pdfPg').value = vis[0].dataset.p;
    }, { root: sc, rootMargin: '400px 0px' });
    for (let p = 1; p <= d.doc.numPages; p++) {
      const div = document.createElement('div'); div.className = 'pdf-page'; div.dataset.p = p;
      div.style.width = (vp.width * viewer.base * viewer.zoom) + 'px';
      div.style.height = (vp.height * viewer.base * viewer.zoom) + 'px';
      div.innerHTML = `<span class="pnum">${p}</span>`;
      sc.appendChild(div); viewer.obs.observe(div);
    }
    sc.onscroll = () => {
      const pages = $$('.pdf-page', sc); const top = sc.scrollTop + 80;
      let cur = 1; for (const el of pages) { if (el.offsetTop <= top) cur = +el.dataset.p; else break; }
      $('#pdfPg').value = cur;
    };
  }
  async function renderPage(p) {
    const d = viewer.docs[viewer.cur]; if (!d) return;
    const div = $(`.pdf-page[data-p="${p}"]`); if (!div) return;
    const want = viewer.base * viewer.zoom;
    if (div.dataset.r === String(want) || viewer.rendering.has(p)) return;
    viewer.rendering.add(p);
    try {
      const page = await d.doc.getPage(p);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vp = page.getViewport({ scale: want * dpr });
      const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
      await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      const old = $('canvas', div); if (old) old.remove();
      div.prepend(cv); div.dataset.r = String(want);
    } catch (e) { console.warn(e); }
    viewer.rendering.delete(p);
  }
  function goPage(p, flash) {
    const sc = $('#pdfScroll'); const div = $(`.pdf-page[data-p="${p}"]`, sc);
    if (!div) return;
    sc.scrollTop = div.offsetTop - 10;
    $('#pdfPg').value = p;
    renderPage(p);
    if (flash) { div.classList.remove('flash'); void div.offsetWidth; div.classList.add('flash'); }
  }
  function setZoom(z) {
    const sc = $('#pdfScroll'); const curP = +$('#pdfPg').value || 1;
    viewer.zoom = Math.max(.4, Math.min(3, z));
    $('#pdfZoom').textContent = Math.round(viewer.zoom * 100) + '%';
    if (!viewer.vp1) return;
    viewer.base = (sc.clientWidth - 40) / viewer.vp1.width;
    const k = viewer.base * viewer.zoom;
    $$('.pdf-page', sc).forEach(div => {
      div.style.width = (viewer.vp1.width * k) + 'px'; div.style.height = (viewer.vp1.height * k) + 'px';
      delete div.dataset.r;
    });
    goPage(curP);
  }
  function buildPdfPane() {
    const pane = $('#pdfPane');
    pane.innerHTML = `<div class="pdf-resize" title="Drag to resize"></div>
      <div class="pdf-bar">
        <div class="seg"><button data-doc="main">Article</button><button data-doc="si">SI</button></div>
        <span class="pg"><button class="icon-btn" id="pdfPrev" title="Previous page">${I.up}</button><input id="pdfPg" value="1" aria-label="Page number"> / <span id="pdfTotal">–</span><button class="icon-btn" id="pdfNext" title="Next page">${I.down}</button></span>
        <span class="sp"></span>
        <button class="icon-btn" id="pdfOut" title="Zoom out">${I.minus}</button><span class="small" id="pdfZoom" style="min-width:42px;text-align:center">100%</span><button class="icon-btn" id="pdfIn" title="Zoom in">${I.plus}</button>
        <button class="icon-btn" id="pdfDim" title="Dim pages in dark mode">${I.contrast}</button>
        <button class="icon-btn" id="pdfExt" title="Open in the browser's own PDF viewer (new tab)">${I.ext}</button>
        <button class="icon-btn" id="pdfLib" title="Manage PDFs">${I.doc}</button>
        <button class="icon-btn" id="pdfClose" title="Close">${I.x}</button>
      </div>
      <div class="pdf-scroll" id="pdfScroll"><div class="pdf-empty">No PDF open.</div></div>`;
    $$('.seg button', pane).forEach(b => b.onclick = () => SDU.openPdf(b.dataset.doc, 1));
    $('#pdfClose').onclick = () => document.body.classList.remove('pdf-open');
    $('#pdfPrev').onclick = () => goPage(Math.max(1, (+$('#pdfPg').value || 1) - 1));
    $('#pdfNext').onclick = () => goPage(Math.min(+$('#pdfTotal').textContent || 1, (+$('#pdfPg').value || 1) + 1));
    $('#pdfPg').addEventListener('keydown', e => { if (e.key === 'Enter') goPage(+e.target.value || 1, true); });
    $('#pdfIn').onclick = () => setZoom(viewer.zoom * 1.2);
    $('#pdfOut').onclick = () => setZoom(viewer.zoom / 1.2);
    $('#pdfLib').onclick = openLibrary;
    $('#pdfDim').onclick = () => { const on = !document.body.classList.contains('pdf-dim'); document.body.classList.toggle('pdf-dim', on); $$('.pdf-page').forEach(p => p.classList.toggle('dim', on)); localStorage.setItem('sdu-pdfdim', on ? '1' : ''); };
    $('#pdfExt').onclick = async () => {
      const d = viewer.docs[viewer.cur]; if (!d) return;
      const url = URL.createObjectURL(new Blob([d.rec.data], { type: 'application/pdf' }));
      window.open(url + '#page=' + ($('#pdfPg').value || 1), '_blank');
    };
    // resize
    const h = $('.pdf-resize', pane);
    h.addEventListener('mousedown', e => {
      e.preventDefault();
      const mv = ev => { const w = Math.max(320, Math.min(window.innerWidth - 360, window.innerWidth - ev.clientX)); document.documentElement.style.setProperty('--pdf-w', w + 'px'); };
      const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); localStorage.setItem('sdu-pdfw', getComputedStyle(document.documentElement).getPropertyValue('--pdf-w')); if (viewer.cur) setZoom(viewer.zoom); };
      window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
    });
    const w = localStorage.getItem('sdu-pdfw'); if (w) document.documentElement.style.setProperty('--pdf-w', w);
    // new pages get dim class
    new MutationObserver(() => { if (document.body.classList.contains('pdf-dim')) $$('.pdf-page:not(.dim)').forEach(p => p.classList.add('dim')); }).observe($('#pdfScroll'), { childList: true });
    if (localStorage.getItem('sdu-pdfdim')) document.body.classList.add('pdf-dim');
  }

  /* ---------------- boot ---------------- */
  SDU.boot = function () {
    document.body.insertAdjacentHTML('afterbegin', `
      <header class="topbar">
        <button id="menuBtn" class="icon-btn" aria-label="Open navigation">${I.menu}</button>
        <a href="#/" class="brand">${SDU.logo}<span><small>Interactive guide</small>Among <em>Unequals</em></span></a>
        <div class="top-progress" title="Sections mastered"><div class="bar"><span id="topBar"></span></div><span id="topPct">0%</span></div>
        <button class="top-btn" id="libBtn" title="Upload and manage the two PDFs">${I.doc}<span class="lbl">PDFs</span></button>
        <button class="icon-btn" id="themeBtn" aria-label="Toggle dark mode"></button>
      </header>`);
    buildSidebar();
    buildPdfPane();
    setTheme(localStorage.getItem('sdu-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    $('#themeBtn').onclick = () => setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    $('#libBtn').onclick = openLibrary;
    $('#menuBtn').onclick = () => document.body.classList.toggle('nav-open');
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); document.body.classList.remove('nav-open'); } });
    window.addEventListener('hashchange', route);
    route();
  };
})();
