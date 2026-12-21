'use strict';
/* ============ In-app samples: test copies, Iskor-code diagram, sample files, app icon ============ */
/* SAMPLE_FILES and ICON_SVG are injected by build.py */

async function svgToCanvas(svg, pxmm = 5) {
  const vb = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
  const c = document.createElement('canvas'); c.width = Math.round(vb[2] * pxmm); c.height = Math.round(vb[3] * pxmm);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  return { c, x, vb, pxmm };
}
function pencilDot(R, b) {   // a slightly irregular graphite-grey mark
  const { x, vb, pxmm } = R; const cx = (b.x - vb[0]) * pxmm + (Math.random() - .5) * .5 * pxmm, cy = (b.y - vb[1]) * pxmm + (Math.random() - .5) * .4 * pxmm;
  x.fillStyle = `rgb(${55 + Math.random() * 25 | 0},${55 + Math.random() * 25 | 0},${60 + Math.random() * 25 | 0})`;
  x.beginPath(); x.ellipse(cx, cy, 1.9 * pxmm, 1.72 * pxmm, Math.random() * 3, 0, 7); x.fill();
}
/* Choose answers like a real student: about 75 % right */
function fakeAnswers(a, form, L) {
  const map = a && a.type === 'exam' && form.assignmentId ? versionMap(a, form.versionId) : null;
  return L.q.map((qq, i) => {
    const pos = qq.pos ?? i, nb = qq.b.length;
    const q = map && a.questions[map[pos]];
    if (q && q.type === 'rubric') return [Math.floor(Math.random() * nb)];
    if (q && q.key.length && Math.random() < 0.75) return q.type === 'ms' ? q.key.filter(k => k < nb) : [q.key[0]];
    if (Math.random() < 0.05) return [];
    return [Math.floor(Math.random() * nb)];
  });
}
/* Render a page as a "photo": slightly rotated on a grey desk, as a camera would see it */
function asPhoto(R) {
  const { c } = R, pad = Math.round(c.width * 0.06), out = document.createElement('canvas');
  out.width = c.width + 2 * pad; out.height = c.height + 2 * pad;
  const x = out.getContext('2d'); x.fillStyle = '#6b6f73'; x.fillRect(0, 0, out.width, out.height);
  x.translate(out.width / 2, out.height / 2); x.rotate((Math.random() * 4 - 2) * Math.PI / 180);
  x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 18; x.drawImage(c, -c.width / 2, -c.height / 2);
  return out;
}
async function makeTestCopies(items, fileBase) {
  // items: [{svg, key, sid?, label}]
  let n = 0;
  for (const it of items) {
    const L = layoutForKey(it.key), form = DB.forms[it.key], a = form.assignmentId ? A(form.assignmentId) : null;
    const R = await svgToCanvas(it.svg, 5);
    const ans = fakeAnswers(a, form, L);
    L.q.forEach((q, i) => ans[i].forEach(j => q.b[j] && pencilDot(R, q.b[j])));
    if (L.id.length && it.sid && !it.prefilled) String(it.sid).replace(/\D/g, '').padStart(L.id.length, '0').slice(-L.id.length).split('').forEach((d, i) => pencilDot(R, L.id[i][+d]));
    if (L.score.length) { const poss = a ? a.possible : 100; String(Math.round(poss * (0.6 + Math.random() * 0.4))).padStart(L.score.length, '0').split('').forEach((d, i) => pencilDot(R, L.score[i][+d])); }
    const photo = asPhoto(R);
    const blob = await new Promise(r => photo.toBlob(r, 'image/jpeg', 0.9));
    download(`${fileBase}${items.length > 1 ? ' - ' + it.label : ''}.jpg`.replace(/[^\w\- .()]+/g, ''), blob);
    n++; await new Promise(r => setTimeout(r, 250));
  }
  toast(`${n} test cop${n > 1 ? 'ies' : 'y'} downloaded. Scan them with Scan → Scan image files.`, 5000);
}
/* Test copy from the Print Answer Sheets dialog */
async function testCopyFromSheets(o) {
  const sheets = buildSheets({ ...o, copies: 1 }); if (!sheets.length) return toast('Nothing to make: that class has no students');
  const s = sheets[0], a = o.aid ? A(o.aid) : null;
  const roster = a && (a.classIds || []).length ? studentsInClass(a.classIds[0]) : DB.students;
  const pick = roster[Math.floor(Math.random() * roster.length)];
  const sid = s.opt.sid || (pick && pick.sid) || '1234567';
  const svg = formSVG(s.L, s.key, { ...s.opt, scale: 1 });
  await makeTestCopies([{ svg, key: s.key, sid, prefilled: !!s.opt.sid, label: s.opt.name || 'sheet' }], `Iskor test copy - ${a ? a.name : 'generic sheet'}`);
}
/* Test copy from the Print Quiz (scannable) dialog */
async function testCopyFromQuiz(a, o) {
  const roster = o.cid ? studentsInClass(o.cid) : ((a.classIds || []).length ? studentsInClass(a.classIds[0]) : DB.students);
  const stu = o.cid ? roster[0] : null;
  const pick = roster[Math.floor(Math.random() * roster.length)];
  const sid = stu ? stu.sid : (pick ? pick.sid : '1234567');
  const pages = await buildQuizPages(a, o.ver === 'all' ? 'v1' : o.ver, { paper: o.paper, fs: o.fs, idDigits: o.idDigits, student: stu });
  save();
  await makeTestCopies(pages.map((p, i) => ({ svg: p.svg, key: p.key, sid, prefilled: !!stu, label: 'page ' + (i + 1) })), `Iskor test copy - ${a.name}${stu ? ' - ' + stu.name : ''}`);
}

/* ---------- labelled diagram of how a sheet is identified (Help) ---------- */
function iskorCodeDiagram() {
  const L = makeLayout({ qLabels: Array.from({ length: 6 }, () => ['A', 'B', 'C', 'D']), idDigits: 7, scoreDigits: 0 });
  let svg = formSVG(L, 418389, { title: 'Sample quiz' });
  const m = K.MK / 2 + 1.2, add = [];
  const box = (x0, y0, x1, y1, c) => add.push(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="1.6" fill="none" stroke="${c}" stroke-width="0.9"/>`);
  const tag = (cx, cy, n, c) => add.push(`<circle cx="${cx}" cy="${cy}" r="3.3" fill="${c}"/><text x="${cx}" y="${cy + 1.25}" font-size="3.6" font-weight="bold" fill="#fff" text-anchor="middle">${n}</text>`);
  [[0, 0], [L.W, 0], [L.W, L.H], [0, L.H]].forEach(([x, y]) => box(x - m, y - m, x + m, y + m, '#ff7a59'));
  tag(-3.9, K.MK / 2 + 5, 1, '#ff7a59');
  box(K.MK / 2 + 1.2, -3.2, L.W - K.MK / 2 - 1.2, 3.2, '#0f8b82'); tag(L.W / 2 + 6, 6.4, 2, '#0f8b82');
  box(K.MK / 2 + 1.2, L.H - 3.2, L.W - K.MK / 2 - 1.2, L.H + 3.2, '#0f8b82'); tag(L.q[0].x + 14, L.H - 7.2, 3, '#0f8b82');
  const id = L.id; box(id[0][0].x - 3.6, L.y0 + 0.8, id[id.length - 1][0].x + 3.6, id[0][9].y + 3.4, '#c98a00'); tag(id[id.length - 1][0].x + 6.2, L.y0 + 2, 4, '#c98a00');
  box(L.q[0].x + 3, L.q[0].y - 3.4, L.q[0].b[3].x + 3.4, L.q[L.q.length - 1].y + 3.4, '#5b55c9'); tag(L.q[0].x - 0.5, L.q[2].y, 5, '#5b55c9');
  svg = svg.replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="100%"').replace('</svg>', add.join('') + '</svg>');
  return svg;
}

/* ---------- sample files & icon downloads ---------- */
function downloadSample(name) { const f = SAMPLE_FILES[name]; if (f != null) download(name, f, name.endsWith('.csv') ? 'text/csv' : 'text/plain'); }
async function downloadIcon(size) {
  if (size === 'svg') return download('iskor-icon.svg', ICON_SVG, 'image/svg+xml');
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ICON_SVG); await img.decode();
  const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(img, 0, 0, size, size);
  download(`iskor-icon-${size}.png`, await new Promise(r => c.toBlob(r, 'image/png')));
}
ACT.sampleFile = el => downloadSample(el.dataset.f);
ACT.iconDl = el => downloadIcon(el.dataset.s === 'svg' ? 'svg' : +el.dataset.s);
