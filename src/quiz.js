'use strict';
/* ============ Scannable whole-quiz pages + quiz builder parser ============ */
const PAPER = { A4: [210, 297], Letter: [215.9, 279.4], Long: [215.9, 330.2], Legal: [215.9, 355.6] };
const _mc = document.createElement('canvas').getContext('2d');
function textW(s, mm, bold) { _mc.font = `${bold ? 'bold ' : ''}${mm * 10}px Arial, Helvetica, sans-serif`; return _mc.measureText(s).width / 10; }
function wrapText(s, mm, maxW, bold) {
  const out = [];
  for (const para of String(s || '').split('\n')) {
    let line = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const t = line ? line + ' ' + w : w;
      if (!line || textW(t, mm, bold) <= maxW) line = t; else { out.push(line); line = w; }
    }
    if (line) out.push(line);
  }
  return out;
}
const T = (x, y, s, fs, extra = '') => `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${fs}" ${extra}>${esc(s)}</text>`;
const BUB = (x, y, lab, fill) => `<circle cx="${x.toFixed(3)}" cy="${y.toFixed(3)}" r="${K.BD / 2}" fill="${fill ? '#000' : '#fff'}" stroke="#000" stroke-width="0.25"/>` + (fill || lab == null ? '' : `<text x="${x.toFixed(3)}" y="${(y + 0.85).toFixed(3)}" font-size="2.3" fill="#b4b4b4" text-anchor="middle">${esc(lab)}</text>`);

function frameSVG(W, H, key) {
  const mk = K.MK, t = [];
  for (const [cx, cy] of [[0, 0], [W, 0], [W, H], [0, H]]) {
    t.push(`<rect x="${cx - mk / 2}" y="${cy - mk / 2}" width="${mk}" height="${mk}" fill="#000"/><rect x="${cx - K.MKW / 2}" y="${cy - K.MKW / 2}" width="${K.MKW}" height="${K.MKW}" fill="#fff"/><rect x="${cx - K.MKC / 2}" y="${cy - K.MKC / 2}" width="${K.MKC}" height="${K.MKC}" fill="#000"/>`);
  }
  encodeKey(key).forEach((b, i) => { const [u, v] = bitUV(i); t.push(`<circle cx="${(u * W).toFixed(3)}" cy="${(v * H).toFixed(3)}" r="${K.BD / 2}" fill="${b ? '#000' : '#fff'}" stroke="#000" stroke-width="0.3"/>`); });
  return t.join('');
}
async function imgDims(src) { const i = new Image(); i.src = src; try { await i.decode(); return { w: i.naturalWidth, h: i.naturalHeight }; } catch (e) { return null; } }

/* Lays out one question block at y0; returns {h, svg, b (bubble centres), labels} */
function quizBlock(q, pos, y0, W, fs, dims, cdims = [], tight = false) {
  const lh = fs * 1.38, P = K.P, r = K.BD / 2, svg = [], b = [];
  const tx = 10, tw = W - 2 - tx;
  const labs = qLabels(q);
  let y = y0;
  const stem = wrapText(q.text, fs, tw);
  const numY = y + fs * 0.9;
  stem.forEach((l, i) => svg.push(T(tx, y + fs * 0.9 + i * lh, l, fs)));
  if (stem.length) y += stem.length * lh + 0.8;
  if (q.image && dims) {
    const s = Math.min(Math.min(tw, 110) / dims.w, 52 / dims.h); const iw = dims.w * s, ih = dims.h * s;
    svg.push(`<image href="${q.image}" x="${tx}" y="${y.toFixed(2)}" width="${iw.toFixed(2)}" height="${ih.toFixed(2)}"/>`);
    y += ih + 1.5;
  }
  let texts = labs.map((_, j) => (q.choiceTexts?.[j] || '').trim());
  if (q.type === 'tf') texts = ['True', 'False'];
  const cimg = labs.map((_, j) => (q.type === 'mc' || q.type === 'ms') && q.choiceImages?.[j] && cdims[j] ? q.choiceImages[j] : null);
  const hasImg = cimg.some(Boolean);
  const hasText = q.type !== 'rubric' && (texts.some(Boolean) || hasImg);
  let bubbleRowY;
  if (hasText) {
    const maxTW = Math.max(...texts.map(s => textW(s, fs)));
    const ncol = hasImg ? (labs.length >= 4 && maxTW <= tw / 4 - 9 ? 4 : 2) : (maxTW <= tw / 4 - 9 && labs.length >= 4 ? 4 : maxTW <= tw / 2 - 9 ? 2 : 1);
    const cw = tw / ncol;
    for (let j0 = 0; j0 < labs.length; j0 += ncol) {
      let rowH = P;
      for (let k = 0; k < ncol && j0 + k < labs.length; k++) {
        const j = j0 + k, cx = tx + k * cw;
        const lines = wrapText(texts[j], fs, cw - (2 * r + 4));
        const by = y + P / 2;
        b[j] = { x: cx + r + 0.4, y: by };
        svg.push(BUB(cx + r + 0.4, by, labs[j]));
        lines.forEach((l, i) => svg.push(T(cx + 2 * r + 2.6, by + fs * 0.34 + i * lh, l, fs)));
        rowH = Math.max(rowH, P / 2 + fs * 0.34 + (lines.length - 1) * lh + 2);
        if (cimg[j]) {               // picture choice: image under the choice text (or beside the bubble)
          const d = cdims[j], maxW = Math.min(cw - (2 * r + 5), 70), maxH = ncol >= 4 ? 26 : 34;
          const s = Math.min(maxW / d.w, maxH / d.h), iw = d.w * s, ih = d.h * s;
          const iy = lines.length ? by + fs * 0.34 + (lines.length - 1) * lh + 2 : y + 0.6;
          svg.push(`<image href="${cimg[j]}" x="${(cx + 2 * r + 2.6).toFixed(2)}" y="${iy.toFixed(2)}" width="${iw.toFixed(2)}" height="${ih.toFixed(2)}"/>`);
          rowH = Math.max(rowH, iy - y + ih + 2);
        }
      }
      if (bubbleRowY == null) bubbleRowY = y + P / 2;
      y += rowH;
    }
  } else {
    let x = tx;
    if (q.type === 'rubric') { svg.push(T(tx, y + P / 2 + fs * 0.34, 'Teacher points:', fs * 0.85, 'fill="#444"')); x += textW('Teacher points:', fs * 0.85) + 3; }
    labs.forEach((l, j) => { b[j] = { x: x + r + j * P, y: y + P / 2 }; svg.push(BUB(x + r + j * P, y + P / 2, l)); });
    bubbleRowY = y + P / 2; y += P;
  }
  const ny = stem.length ? numY : bubbleRowY + fs * 0.34;
  svg.unshift(T(2, ny, (pos + 1) + '.', fs, 'font-weight="bold"'));
  return { h: y - y0 + (tight ? 0.9 : 2.2), svg, b, labels: labs };
}

/* Build all pages of a scannable quiz for one student (or a generic copy) */
async function buildQuizPages(a, vid, o = {}) {
  // auto-fit: if the last page is mostly empty, try slightly smaller text (not below ~9 pt) to save a sheet of paper
  const base = o.fs || 3.5;
  let best = await layoutQuizPages(a, vid, o);
  if (best.pages.length > 1 && best.lastFill < 0.35 && o.autofit !== false) {
    for (const [f, tight] of [[1, true], [0.94, true], [0.88, true]]) {
      const fs = base * f; if (fs < 3.0) break;
      const t = await layoutQuizPages(a, vid, { ...o, fs, tight });
      if (t.pages.length < best.pages.length) { best = t; break; }
    }
  }
  return best.finish();
}
async function layoutQuizPages(a, vid, o = {}) {
  const [PW, PH] = PAPER[o.paper || 'A4'], mg = 11, W = PW - 2 * mg, H = PH - 2 * mg;
  const fs = o.fs || 3.5, map = versionMap(a, vid), stu = o.student || null;
  const idDigits = stu ? 0 : (o.idDigits ?? 7);
  const dims = {};
  const cdims = {};
  for (const qi of map) {
    const q = a.questions[qi];
    if (q.image) dims[qi] = await imgDims(q.image);
    if (q.choiceImages) cdims[qi] = await Promise.all(q.choiceImages.map(src => src ? imgDims(src) : null));
  }
  const top = K.MK / 2 + 3, bottom = H - K.MK / 2 - 3.5;
  const ver = a.versions.find(v => v.id === vid);
  const pages = [];
  const newPage = () => {
    const pg = { svg: [], q: [], id: [], n: pages.length + 1 }; pages.push(pg);
    let y = top;
    // ID grid (horizontal rows), right side
    let gx = W - 2, gridH = 0;
    if (idDigits) {
      const p = 5.4, gw = 8 + 10 * p; gx = W - 2 - gw;
      pg.svg.push(T(gx, y + 2.6, 'STUDENT ID — one digit per row', 2.4, 'font-weight="bold"'));
      for (let d = 0; d < idDigits; d++) {
        const cy = y + 4.5 + d * p + p / 2;
        pg.svg.push(`<rect x="${gx}" y="${(cy - 2.4).toFixed(2)}" width="5" height="4.8" fill="#fff" stroke="#777" stroke-width="0.25"/>`);
        const row = [];
        for (let k = 0; k < 10; k++) { const bx = gx + 8 + p / 2 + k * p; row.push({ x: bx, y: cy }); pg.svg.push(BUB(bx, cy, k)); }
        pg.id.push(row);
      }
      gridH = 4.5 + idDigits * p + 1;
    }
    const lw = (idDigits ? gx : W - 2) - 4;
    let ly = y;
    if (pg.n === 1) {
      wrapText(a.name, 5, lw, true).forEach(l => { ly += 6; pg.svg.push(T(2, ly - 1, l, 5, 'font-weight="bold"')); });
      if (a.desc) wrapText(a.desc, 3, lw).forEach(l => { ly += 4.2; pg.svg.push(T(2, ly - 0.6, l, 3, 'fill="#333"')); });
    } else { ly += 5; pg.svg.push(T(2, ly - 1, a.name + ' (continued)', 3.6, 'font-weight="bold"')); }
    ly += 2;
    const line = (label, val, x, w) => { pg.svg.push(T(x, ly + 4, label, 3)); const lx = x + textW(label, 3) + 1.5; pg.svg.push(`<line x1="${lx}" y1="${ly + 4.6}" x2="${x + w}" y2="${ly + 4.6}" stroke="#444" stroke-width="0.25"/>`); if (val) pg.svg.push(T(lx + 1, ly + 3.8, val, 3.4, 'font-weight="bold"')); };
    line('Name:', stu ? stu.name : '', 2, lw - 2); ly += 7;
    if (pg.n === 1) { line('Section:', stu ? className(stu) : '', 2, lw * 0.5); line('Date:', '', 2 + lw * 0.55, lw * 0.45 - 2); ly += 7; }
    const meta = [ver && ver.map ? ver.name : '', 'Page ' + pg.n].filter(Boolean).join(' · ');
    pg.metaY = top + 2.6; pg.meta = meta;
    if (pg.n === 1 && !stu && idDigits) { ly += 1; wrapText('Fill the bubble beside your answer completely with a dark pencil. Write and bubble your ID on every page.', 2.6, lw).forEach(l => { ly += 3.4; pg.svg.push(T(2, ly, l, 2.6, 'fill="#555" font-style="italic"')); }); }
    y = Math.max(ly, top + gridH) + 3;
    pg.svg.push(`<line x1="0" y1="${y - 1.5}" x2="${W}" y2="${y - 1.5}" stroke="#999" stroke-width="0.3"/>`);
    pg.y = y;
    return pg;
  };
  let pg = newPage();
  map.forEach((qi, pos) => {
    const q = a.questions[qi];
    let blk = quizBlock(q, pos, pg.y, W, fs, dims[qi], cdims[qi], o.tight);
    if (pg.y + blk.h > bottom && pg.q.length) { pg = newPage(); blk = quizBlock(q, pos, pg.y, W, fs, dims[qi], cdims[qi], o.tight); }
    pg.svg.push(...blk.svg);
    pg.q.push({ n: pos + 1, pos, labels: blk.labels, b: blk.b });
    pg.y += blk.h;
  });
  const total = pages.length;
  const lastFill = (pages[pages.length - 1].y - top) / (bottom - top);
  const finish = () => pages.map(p => {
    const params = { custom: true, W, H, q: p.q, id: p.id, score: [], y0: top };
    const key = registerForm(a.id, vid, params, { page: p.n, studentId: stu ? stu.id : null, quiz: true });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="sheet" width="${PW}mm" height="${PH}mm" viewBox="${-mg} ${-mg} ${PW} ${PH}" font-family="Arial,Helvetica,sans-serif">
      <rect x="${-mg}" y="${-mg}" width="${PW}" height="${PH}" fill="#fff"/>${frameSVG(W, H, key)}
      ${p.svg.join('')}
      <text x="${W / 2}" y="${H + K.MK / 2 + 2.4}" font-size="2" fill="#777" text-anchor="middle">${esc(p.meta)} of ${total}  ·  Don't mark the corner squares or the Iskor code bubbles  ·  #${key}</text></svg>`;
    return { key, svg, PW, PH };
  });
  return { pages, lastFill, finish };
}

/* ============ Quiz builder: parse pasted CSV/TSV or plain-text tests ============ */
function parseAnswer(s, nChoices, isTF) {
  s = String(s || '').trim().toUpperCase(); if (!s) return [];
  if (isTF) { if (/^(T|TRUE|A)$/.test(s)) return [0]; if (/^(F|FALSE|B)$/.test(s)) return [1]; }
  return [...new Set(s.split(/[\s,;&/]+/).map(x => /^\d+$/.test(x) ? +x - 1 : LETTERS.indexOf(x)).filter(i => i >= 0 && i < Math.max(nChoices, 1)))];
}
function parseQuiz(text) {
  text = String(text || '').replace(/\r/g, '').trim(); if (!text) return { qs: [], errors: [] };
  const first = text.split('\n')[0];
  const looksTable = (first.includes('\t') || (first.split(',').length >= 3 && /question|stem|answer|^[^.]*,/i.test(first))) && !/^\s*\d+[.)]\s/.test(first);
  return looksTable ? parseTable(text) : parsePlain(text);
}
function parseTable(text) {
  const rows = parseCSV(text), errors = [], qs = [];
  if (!rows.length) return { qs, errors };
  const h = rows[0].map(x => x.trim().toLowerCase());
  const hasHeader = h.some(x => /question|stem|answer|correct|^key$|choice|option/.test(x));
  const col = re => h.findIndex(x => re.test(x));
  let iq = 0, ians = -1, ipts = -1, istd = -1, itype = -1, ich = [];
  if (hasHeader) {
    iq = Math.max(0, col(/question|stem|^text|item/)); ians = col(/answer|correct|^key/); ipts = col(/point|score|weight/); istd = col(/standard|tag|topic|objective/); itype = col(/^type/);
    h.forEach((x, i) => { if (/^(choice|option)?\s*[a-j]$|^(choice|option)\s*\d+$/.test(x)) ich.push(i); });
  }
  const body = hasHeader ? rows.slice(1) : rows;
  body.forEach((r, n) => {
    r = r.map(x => x.trim());
    let qtext, choices, ans, pts = 1, std = '', type = '';
    if (hasHeader && ich.length) { qtext = r[iq]; choices = ich.map(i => r[i] || '').filter((c, k, arr) => c || arr.slice(k).some(Boolean)); ans = ians >= 0 ? r[ians] : ''; }
    else {
      qtext = r[0]; const rest = r.slice(1).filter(Boolean);
      const last = rest[rest.length - 1] || '';
      if (/^([A-J](\s*[,;]\s*[A-J])*|T|F|TRUE|FALSE|\d)$/i.test(last)) { ans = last; rest.pop(); } else ans = '';
      choices = rest;
      if (hasHeader && ians >= 0) ans = r[ians];
    }
    if (ipts >= 0 && r[ipts] !== '' && !isNaN(+r[ipts])) pts = +r[ipts];
    if (istd >= 0) std = r[istd] || '';
    if (itype >= 0) type = (r[itype] || '').toLowerCase();
    if (!qtext && !choices.length) return;
    qs.push(mkParsedQ(qtext, choices, ans, pts, std, type, n + (hasHeader ? 2 : 1), errors));
  });
  return { qs, errors };
}
function parsePlain(text) {
  const qs = [], errors = []; let cur = null, line = 0;
  const flush = () => { if (cur) { qs.push(mkParsedQ(cur.text.trim(), cur.choices, cur.ans, cur.pts, cur.std, '', cur.line, errors, cur.star)); cur = null; } };
  for (const raw of text.split('\n')) {
    line++; const l = raw.trim();
    if (!l) { if (cur && cur.choices.length) flush(); continue; }
    let m;
    if ((m = l.match(/^(?:answer|ans|key|correct)\s*[:=\-]\s*(.+)$/i))) { if (cur) { cur.ans = m[1]; cur.done = true; } continue; }
    if (cur && (m = l.match(/^(?:points?|pts)\s*[:=]\s*([\d.]+)/i))) { cur.pts = +m[1]; continue; }
    if (cur && (m = l.match(/^(?:standard|tag|topic)\s*[:=]\s*(.+)/i))) { cur.std = m[1].trim(); continue; }
    if (cur && (m = l.match(/^(\*?)\s*\(?([A-Ja-j])[.)]\s*(\*?)\s*(.*)$/)) && LETTERS.indexOf(m[2].toUpperCase()) === cur.choices.length) {
      if (m[1] || m[3] || /\(correct\)\s*$/i.test(m[4])) cur.star.push(cur.choices.length);
      cur.choices.push(m[4].replace(/\s*\(correct\)\s*$/i, '')); continue;
    }
    if (cur && (cur.choices.length || cur.done)) flush();
    if (!cur) { cur = { text: l.replace(/^(?:q(?:uestion)?\s*)?\d+\s*[.):]\s*/i, ''), choices: [], ans: '', pts: 1, std: '', line, star: [] }; }
    else cur.text += '\n' + l;
  }
  flush();
  return { qs, errors };
}
function mkParsedQ(text, choices, ans, pts, std, type, line, errors, star = []) {
  choices = (choices || []).map(c => String(c).trim());
  const isTF = type === 'tf' || type.startsWith('true') || (choices.length === 2 && /^true$/i.test(choices[0]) && /^false$/i.test(choices[1])) || (!choices.length && /^(t|f|true|false)$/i.test(String(ans).trim()));
  const nC = isTF ? 2 : Math.max(2, Math.min(10, choices.length || 4));
  let key = star.length ? star : parseAnswer(ans, nC, isTF);
  const q = { text: text || '', choices: isTF ? ['True', 'False'] : choices.slice(0, 10), key, points: pts || 1, std, type: isTF ? 'tf' : (key.length > 1 && (/multi|select|ms|all/.test(type) || star.length > 1 || /select all|all that apply|choose all|check all|select (two|three|2|3)|choose (two|three|2|3)/i.test(text || '')) ? 'ms' : 'mc'), line, nC };
  if (!key.length) errors.push(`Line ${line}: no answer found for “${(text || '').slice(0, 40)}”`);
  if (choices.length > 10) errors.push(`Line ${line}: only 10 choices supported`);
  return q;
}
function applyParsed(a, qs, mode) {
  const made = qs.map(p => {
    const q = newQ(p.nC, p.points); q.type = p.type; q.text = p.text; q.choiceTexts = p.type === 'tf' ? [] : p.choices.slice(); q.key = p.key.filter(k => k < (p.type === 'tf' ? 2 : p.nC));
    if (p.type === 'tf') q.choices = 2;
    if (p.std) {
      p.std.split(/[;|]/).map(s => s.trim()).filter(Boolean).forEach(code => {
        let s = DB.standards.find(x => x.code.toLowerCase() === code.toLowerCase());
        if (!s) { s = { id: uid(), code, desc: '' }; DB.standards.push(s); }
        q.standardIds.push(s.id);
      });
    }
    return q;
  });
  if (mode === 'replace') { a.questions = made; DB.responses.forEach(r => { if (r.assignmentId === a.id) r.answers = []; }); }
  else a.questions.push(...made);
  fixVersions(a);
}
