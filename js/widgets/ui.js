/* ui.js — small helpers shared by all widgets: frames, controls, SVG charts, heatmaps */
(function () {
  'use strict';
  const SDU = window.SDU;
  const ui = (SDU.ui = {});
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  ui.esc = esc;
  ui.fmt = (v, d) => (v === undefined || v === null || isNaN(v)) ? '–' : (+v).toFixed(d === undefined ? 2 : d);

  ui.frame = function (el, title, badge, foot) {
    el.innerHTML = `<div class="w"><div class="w-head"><span class="w-title">${title}</span>${badge ? `<span class="w-badge">${badge}</span>` : ''}<span class="w-sp"></span><span class="w-tools"></span></div><div class="w-body"></div>${foot ? `<div class="w-foot">${foot}</div>` : ''}</div>`;
    const f = { root: el.firstChild, body: el.querySelector('.w-body'), tools: el.querySelector('.w-tools'), foot: el.querySelector('.w-foot') };
    return f;
  };
  ui.ctrls = function (parent) { const d = document.createElement('div'); d.className = 'ctrls'; parent.appendChild(d); return d; };
  ui.slider = function (parent, o) {
    const d = document.createElement('div'); d.className = 'ctrl';
    const fmt = o.fmt || (v => (+v).toFixed(o.dec === undefined ? 2 : o.dec));
    d.innerHTML = `<label><span>${o.label}</span><b></b></label><input type="range" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.value}">`;
    parent.appendChild(d);
    const inp = d.querySelector('input'), b = d.querySelector('b');
    const paint = () => { b.innerHTML = fmt(+inp.value); };
    inp.addEventListener('input', () => { paint(); o.oninput && o.oninput(+inp.value); });
    inp.addEventListener('change', () => { o.onchange && o.onchange(+inp.value); });
    paint();
    return { el: d, input: inp, get: () => +inp.value, set(v, fire) { inp.value = v; paint(); if (fire && o.oninput) o.oninput(+inp.value); } };
  };
  ui.select = function (parent, o) {
    const d = document.createElement('div'); d.className = 'ctrl';
    d.innerHTML = `<label><span>${o.label}</span></label><select>${o.options.map(([v, l]) => `<option value="${esc(v)}">${l}</option>`).join('')}</select>`;
    parent.appendChild(d);
    const s = d.querySelector('select'); if (o.value !== undefined) s.value = o.value;
    s.addEventListener('change', () => o.onchange && o.onchange(s.value));
    return { el: d, get: () => s.value, set(v) { s.value = v; } };
  };
  ui.seg = function (parent, options, value, onchange) {
    const d = document.createElement('div'); d.className = 'seg';
    d.innerHTML = options.map(([v, l]) => `<button type="button" data-v="${esc(v)}">${l}</button>`).join('');
    parent.appendChild(d);
    const set = (v) => { value = v; d.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === String(v))); };
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(b.dataset.v); onchange && onchange(b.dataset.v); });
    set(value);
    return { el: d, get: () => value, set };
  };
  ui.button = function (parent, label, cls, onclick) {
    const b = document.createElement('button'); b.className = 'btn small ' + (cls || ''); b.innerHTML = label; b.type = 'button';
    b.onclick = onclick; parent.appendChild(b); return b;
  };
  ui.div = function (parent, cls, html) { const d = document.createElement('div'); if (cls) d.className = cls; if (html) d.innerHTML = html; parent.appendChild(d); return d; };

  /* run a long computation in chunks so the page stays responsive */
  ui.chunked = function (total, work, onProgress, onDone, chunkMs) {
    let i = 0, cancelled = false;
    const tick = () => {
      if (cancelled) return;
      const t0 = performance.now();
      while (i < total && performance.now() - t0 < (chunkMs || 30)) { work(i); i++; }
      onProgress && onProgress(i / total);
      if (i < total) setTimeout(tick, 0); else onDone && onDone();
    };
    setTimeout(tick, 0);
    const handle = { cancel() { cancelled = true; } };
    SDU.onCleanup(() => handle.cancel());
    return handle;
  };

  /* ---------------- colours ---------------- */
  const hex2rgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  ui.mix = function (c1, c2, t) {
    const a = hex2rgb(c1), b = hex2rgb(c2);
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
  };
  ui.mixArr = function (c1, c2, t) { const a = hex2rgb(c1), b = hex2rgb(c2); return a.map((v, i) => Math.round(v + (b[i] - v) * t)); };
  ui.col = (n) => SDU.css(n);

  /* ---------------- SVG line / scatter chart ----------------
     cfg: {w,h, xlim:[a,b], ylim:[a,b], xlabel, ylabel, xticks, yticks, series:[{pts:[[x,y]..], color, dash, width, label, dots}],
           vlines:[{x,color,dash,label}], hlines, bands:[{x0,x1,color,op}], areas, legend:true, pad}  */
  ui.lineChart = function (container, cfg) {
    const W = cfg.w || 560, H = cfg.h || 300;
    const pad = Object.assign({ l: 50, r: 16, t: 14, b: 42 }, cfg.pad || {});
    const [x0, x1] = cfg.xlim, [y0, y1] = cfg.ylim;
    const X = (x) => pad.l + (cfg.xlog ? (Math.log10(x) - Math.log10(x0)) / (Math.log10(x1) - Math.log10(x0)) : (x - x0) / (x1 - x0)) * (W - pad.l - pad.r);
    const Y = (y) => H - pad.b - (y - y0) / (y1 - y0) * (H - pad.t - pad.b);
    const ticks = (a, b, n) => { const out = []; const step = (b - a) / n; for (let k = 0; k <= n; k++) out.push(a + k * step); return out; };
    const xt = cfg.xticks || (cfg.xlog ? [] : ticks(x0, x1, 5));
    const yt = cfg.yticks || ticks(y0, y1, 4);
    const fx = cfg.xfmt || (v => +v.toFixed(2));
    const fy = cfg.yfmt || (v => +v.toFixed(2));
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">`;
    s += `<g class="grid">${yt.map(v => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v)}" y2="${Y(v)}"/>`).join('')}</g>`;
    (cfg.bands || []).forEach(b => { s += `<rect x="${X(b.x0)}" y="${pad.t}" width="${Math.max(0, X(b.x1) - X(b.x0))}" height="${H - pad.t - pad.b}" style="fill:${b.color};opacity:${b.op || .15}"/>`; });
    (cfg.areas || []).forEach(a => {
      const p = a.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
      s += `<polygon points="${p}" style="fill:${a.color};opacity:${a.op || .2}"/>`;
    });
    s += `<g class="axis"><line x1="${pad.l}" x2="${W - pad.r}" y1="${H - pad.b}" y2="${H - pad.b}"/><line x1="${pad.l}" x2="${pad.l}" y1="${pad.t}" y2="${H - pad.b}"/></g>`;
    s += xt.map(v => `<text x="${X(v)}" y="${H - pad.b + 16}" text-anchor="middle">${fx(v)}</text>`).join('');
    s += yt.map(v => `<text x="${pad.l - 6}" y="${Y(v) + 4}" text-anchor="end">${fy(v)}</text>`).join('');
    if (cfg.xlabel) s += `<text x="${(pad.l + W - pad.r) / 2}" y="${H - 6}" text-anchor="middle" style="font-size:12px;fill:var(--ink)">${cfg.xlabel}</text>`;
    if (cfg.ylabel) s += `<text transform="translate(13,${(pad.t + H - pad.b) / 2}) rotate(-90)" text-anchor="middle" style="font-size:12px;fill:var(--ink)">${cfg.ylabel}</text>`;
    (cfg.hlines || []).forEach(l => { s += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(l.y)}" y2="${Y(l.y)}" style="stroke:${l.color};stroke-dasharray:${l.dash || '4 4'};stroke-width:1.5"/>${l.label ? `<text x="${W - pad.r - 4}" y="${Y(l.y) - 5}" text-anchor="end" style="fill:${l.color}">${l.label}</text>` : ''}`; });
    (cfg.vlines || []).forEach(l => { s += `<line x1="${X(l.x)}" x2="${X(l.x)}" y1="${pad.t}" y2="${H - pad.b}" style="stroke:${l.color};stroke-dasharray:${l.dash || '5 4'};stroke-width:1.6"/>${l.label ? `<text x="${X(l.x) + 4}" y="${pad.t + 11}" style="fill:${l.color};font-weight:600">${l.label}</text>` : ''}`; });
    (cfg.series || []).forEach(se => {
      const pts = se.pts.filter(p => p && isFinite(p[1]));
      if (se.step) {
        let d = ''; pts.forEach(([x, y], i) => { d += (i ? `H${X(x)}V${Y(y)}` : `M${X(x)},${Y(y)}`); });
        s += `<path d="${d}" style="fill:none;stroke:${se.color};stroke-width:${se.width || 2};stroke-dasharray:${se.dash || 'none'}"/>`;
      } else if (!se.only) {
        const d = pts.map(([x, y], i) => (i ? 'L' : 'M') + X(x).toFixed(1) + ',' + Y(y).toFixed(1)).join('');
        s += `<path d="${d}" style="fill:none;stroke:${se.color};stroke-width:${se.width || 2};stroke-dasharray:${se.dash || 'none'};stroke-linejoin:round"/>`;
      }
      if (se.dots) s += pts.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${se.r || 3}" style="fill:${se.color}"/>`).join('');
    });
    (cfg.marks || []).forEach(m => { s += `<circle cx="${X(m.x)}" cy="${Y(m.y)}" r="${m.r || 5}" style="fill:${m.color};stroke:var(--surface);stroke-width:2"/>${m.label ? `<text x="${X(m.x) + 8}" y="${Y(m.y) - 8}" style="fill:${m.color};font-weight:600">${m.label}</text>` : ''}`; });
    s += '</svg>';
    let leg = '';
    if (cfg.legend !== false) {
      const items = (cfg.series || []).filter(x => x.label);
      if (items.length) leg = `<div class="legend">${items.map(x => `<span><i style="background:${x.color}"></i>${x.label}</span>`).join('')}</div>`;
    }
    container.innerHTML = s + leg;
    return { X, Y };
  };

  /* ---------------- bar chart ----------------
     cfg: {groups:[{label, bars:[{v, color, label, err:[lo,hi], hatch}]}], ylim, ylabel, w,h, yfmt} */
  ui.barChart = function (container, cfg) {
    const W = cfg.w || 560, H = cfg.h || 280, pad = Object.assign({ l: 48, r: 10, t: 16, b: 46 }, cfg.pad || {});
    const [y0, y1] = cfg.ylim;
    const Y = (y) => H - pad.b - (y - y0) / (y1 - y0) * (H - pad.t - pad.b);
    const G = cfg.groups.length, gw = (W - pad.l - pad.r) / G;
    const yt = cfg.yticks || [0, .25, .5, .75, 1].map(t => y0 + t * (y1 - y0));
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}">`;
    s += `<g class="grid">${yt.map(v => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v)}" y2="${Y(v)}"/>`).join('')}</g>`;
    s += yt.map(v => `<text x="${pad.l - 6}" y="${Y(v) + 4}" text-anchor="end">${(cfg.yfmt || (x => +x.toFixed(2)))(v)}</text>`).join('');
    cfg.groups.forEach((g, gi) => {
      const nb = g.bars.length, bw = Math.min(46, (gw - 16) / nb);
      const gx = pad.l + gi * gw + (gw - bw * nb) / 2;
      g.bars.forEach((b, bi) => {
        const x = gx + bi * bw, y = Y(Math.max(y0, b.v)), h = Y(y0) - y;
        s += `<rect x="${x + 2}" y="${y}" width="${bw - 4}" height="${Math.max(0, h)}" rx="3" style="fill:${b.color};opacity:${b.op || 1}${b.hatch ? ';fill-opacity:.35;stroke:' + b.color + ';stroke-width:1.5' : ''}"><title>${b.label || ''}: ${(+b.v).toFixed(3)}</title></rect>`;
        if (b.err) s += `<line x1="${x + bw / 2}" x2="${x + bw / 2}" y1="${Y(b.err[0])}" y2="${Y(b.err[1])}" style="stroke:var(--ink);stroke-width:1.3"/>`;
        if (b.txt) s += `<text x="${x + bw / 2}" y="${y - 4}" text-anchor="middle" style="font-size:10px">${b.txt}</text>`;
      });
      s += `<text x="${pad.l + gi * gw + gw / 2}" y="${H - pad.b + 16}" text-anchor="middle" style="font-size:11px">${g.label}</text>`;
      if (g.sub) s += `<text x="${pad.l + gi * gw + gw / 2}" y="${H - pad.b + 30}" text-anchor="middle" style="font-size:10px;fill:var(--ink-3)">${g.sub}</text>`;
    });
    s += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(y0)}" y2="${Y(y0)}" style="stroke:var(--line-2)"/>`;
    if (cfg.ylabel) s += `<text transform="translate(13,${(pad.t + H - pad.b) / 2}) rotate(-90)" text-anchor="middle" style="font-size:12px;fill:var(--ink)">${cfg.ylabel}</text>`;
    (cfg.hlines || []).forEach(l => { s += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(l.y)}" y2="${Y(l.y)}" style="stroke:${l.color};stroke-dasharray:4 4"/>`; });
    s += '</svg>';
    container.innerHTML = s + (cfg.legendHtml || '');
  };

  /* ---------------- heatmap on canvas ----------------
     grid[row][col] values in [0,1] (row 0 = top). colorFn(v) -> [r,g,b] */
  ui.heat = function (canvas, grid, colorFn) {
    const R = grid.length, C = grid[0].length;
    canvas.width = C; canvas.height = R;
    const ctx = canvas.getContext('2d'); const img = ctx.createImageData(C, R);
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const v = grid[r][c]; const k = (r * C + c) * 4;
      if (v === null || v === undefined || isNaN(v)) { img.data[k + 3] = 0; continue; }
      const col = colorFn(v); img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  };
  ui.scale = function (v, c0, c1) { return ui.mixArr(c0, c1, Math.max(0, Math.min(1, v))); };

  /* small inline table helper */
  ui.table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  // redraw on theme change helper
  ui.onTheme = function (fn) {
    window.addEventListener('themechange', fn);
    SDU.onCleanup(() => window.removeEventListener('themechange', fn));
  };
})();
