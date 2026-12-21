'use strict';
/* ============ UI part 3: printing (answer sheets, scannable quizzes, worksheets) ============ */
function setPage(size, margin = 0) { $('#pageStyle').textContent = `@page{size:${size};margin:${margin}}`; }
async function doPrint(html, size, margin) {
  setPage(size, margin);
  $('#printArea').innerHTML = html;
  await Promise.all($$('#printArea img').map(i => i.decode().catch(() => { })));
  await new Promise(r => setTimeout(r, 350));
  window.print();
}
function printHTML(html) { const [w, h] = PAPER[DB.settings.paper] || PAPER.A4; doPrint(html, `${w}mm ${h}mm`, '12mm'); }

/* ---- build answer-sheet jobs ---- */
function buildSheets(o) {
  const a = o.aid ? A(o.aid) : null;
  const sheets = [];
  const versions = a && a.type === 'exam' ? (o.ver === 'all' ? a.versions : [a.versions.find(v => v.id === o.ver) || a.versions[0]]) : [{ id: 'v1', name: '' }];
  const params = v => a ? layoutParamsFor(a, v.id, { idDigits: o.idDigits })
    : o.ftype === 'score' ? { qLabels: [], idDigits: o.idDigits, scoreDigits: 3 }
      : layoutParamsFor(null, null, { nQ: o.nQ, choices: o.choices, idDigits: o.idDigits });
  const mk = v => { const p = params(v); const key = registerForm(a ? a.id : null, v.id, p); const L = layoutForKey(key); return { key, L, v }; };
  const forms = versions.map(mk);
  const title = a ? a.name : (o.ftype === 'score' ? 'Score Form' : 'Answer Sheet');
  const studs = o.cid ? studentsInClass(o.cid) : null;
  let n = 0;
  const push = (f, s) => sheets.push({ ...f, opt: { title, version: f.v.map ? f.v.name : '', alt: o.alt, name: s?.name, sid: s?.sid, sub: s ? (CLS(o.cid)?.name || '') : '' } });
  if (studs && studs.length) studs.forEach(s => { for (let c = 0; c < o.copies; c++) push(forms[n++ % forms.length], s); });
  else for (let c = 0; c < o.copies; c++) push(forms[n++ % forms.length], null);
  return sheets;
}
function packSheets(sheets, o) {
  const [pw, ph] = PAPER[o.paper] || PAPER.A4; const m = 8;
  let sc = o.size / 100;
  const sw0 = Math.max(...sheets.map(s => s.L.W + K.MK + 6)), sh0 = Math.max(...sheets.map(s => s.L.H + K.MK + 9));
  sc = Math.min(sc, (pw - 2 * m) / sw0, (ph - 2 * m) / sh0);
  const sw = sw0 * sc, sh = sh0 * sc;
  const cols = Math.max(1, Math.floor((pw - 2 * m + 4) / (sw + 4))), rows = Math.max(1, Math.floor((ph - 2 * m + 4) / (sh + 4)));
  let per = cols * rows; if (o.fit !== 'auto') per = Math.min(per, +o.fit);
  const useC = Math.min(cols, per), useR = Math.ceil(per / useC);
  const gx = useC > 1 ? (pw - 2 * m - useC * sw) / (useC - 1) : 0, gy = useR > 1 ? Math.min(12, (ph - 2 * m - useR * sh) / (useR - 1)) : 0;
  const x0 = useC > 1 ? m : (pw - sw) / 2;
  const pages = [];
  for (let i = 0; i < sheets.length; i += per) {
    const chunk = sheets.slice(i, i + per);
    pages.push(`<div class="pg" style="width:${pw}mm;height:${ph}mm">` + chunk.map((s, k) => {
      const cx = k % useC, cy = Math.floor(k / useC);
      return `<div style="position:absolute;left:${(x0 + cx * (sw + gx)).toFixed(2)}mm;top:${(m + cy * (sh + gy)).toFixed(2)}mm">${formSVG(s.L, s.key, { ...s.opt, scale: sc })}</div>`;
    }).join('') + '</div>');
  }
  return { pages, pw, ph, per, sc };
}

/* ---- Print Forms dialog (GradeCam-style) ---- */
function printDialog(init = {}) {
  const o = Object.assign({ aid: '', cid: '', ftype: 'exam', ver: 'v1', nQ: 20, choices: 5, idDigits: DB.settings.idDigits, alt: false, size: 100, copies: 1, fit: 'auto', paper: DB.settings.paper }, init);
  const actives = DB.assignments.filter(a => a.status === 'active');
  const view = () => {
    const a = o.aid ? A(o.aid) : null;
    if (a) o.ftype = a.type;
    return `<div class="prgrid"><div style="padding:0 20px 10px;overflow:auto;max-height:72vh">
      <label class="field"><span>Assignment</span><select id="pA"><option value="">(none — generic form)</option>${actives.map(x => `<option value="${x.id}" ${o.aid === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      ${a && a.type === 'exam' && a.versions.length > 1 ? `<label class="field"><span>Version</span><select id="pV">${a.versions.map(v => `<option value="${v.id}" ${o.ver === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}<option value="all" ${o.ver === 'all' ? 'selected' : ''}>All versions (alternate)</option></select></label>` : ''}
      <label class="field"><span>Class (optional — prints one pre-filled sheet per student)</span><select id="pC"><option value="">—</option>${DB.classes.map(c => `<option value="${c.id}" ${o.cid === c.id ? 'selected' : ''}>${esc(c.name)} (${studentsInClass(c.id).length})</option>`).join('')}</select></label>
      <div class="row"><label class="field"><span>Form type</span><select id="pT" ${a ? 'disabled' : ''}><option value="exam" ${o.ftype === 'exam' ? 'selected' : ''}>Exam</option><option value="score" ${o.ftype === 'score' ? 'selected' : ''}>Credit / Score</option></select></label>
      <label class="field"><span>Student ID digits</span><select id="pD">${[0, 4, 5, 6, 7, 8, 9, 10].map(n => `<option ${o.idDigits === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      ${!a && o.ftype === 'exam' ? `<div class="row"><label class="field"><span># Questions</span><input id="pN" type="number" min="1" max="100" value="${o.nQ}"></label><label class="field"><span>Choices (up to 10)</span><input id="pK" type="number" min="2" max="10" value="${o.choices}"></label></div>
        <div class="ctrl" style="margin-top:-6px"><span class="small muted">Presets:</span>${[20, 50, 100].map(n => `<button class="btn ghost sm" data-preset="${n}">${n}-question</button>`).join('')}</div>` : ''}
      <div class="row"><label class="field"><span>Paper</span><select id="pP">${Object.keys(PAPER).map(k => `<option value="${k}" ${o.paper === k ? 'selected' : ''}>${k === 'Long' ? 'Long (8.5×13)' : k}</option>`).join('')}</select></label>
      <label class="field"><span>Fit</span><select id="pF">${[['auto', 'As many as fit'], ['1', '1 form per page'], ['2', '2 forms per page'], ['4', '4 forms per page']].map(([v, t]) => `<option value="${v}" ${o.fit === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <div class="row"><label class="field"><span>Size</span><select id="pS">${[70, 80, 90, 100, 110, 120].map(n => `<option value="${n}" ${o.size === n ? 'selected' : ''}>${n}%</option>`).join('')}</select></label>
      <label class="field"><span># Copies${o.cid ? ' (per student)' : ''}</span><input id="pX" type="number" min="1" max="500" value="${o.copies}"></label></div>
      <label class="switch"><span>Use alternating rows</span><input type="checkbox" id="pR" ${o.alt ? 'checked' : ''}></label>
      ${a && keyStatus(a) !== 'Ready' && a.type === 'exam' ? '<p class="small bad">This assignment has no complete answer key yet — you can still print and scan; scores appear once the key is set.</p>' : ''}
      ${!a ? '<p class="small muted">Generic forms aren\'t tied to an assignment. When you scan them, choose which assignment they belong to.</p>' : ''}
    </div><div class="prev" id="pPrev"></div></div>`;
  };
  const read = () => {
    const g = id => $(id);
    o.aid = g('#pA').value; o.cid = g('#pC').value; if (g('#pT')) o.ftype = g('#pT').value; o.idDigits = +g('#pD').value;
    if (g('#pV')) o.ver = g('#pV').value;
    if (g('#pN')) o.nQ = Math.max(1, Math.min(100, +g('#pN').value || 1)); if (g('#pK')) o.choices = Math.max(2, Math.min(10, +g('#pK').value || 2));
    o.paper = g('#pP').value; o.fit = g('#pF').value; o.size = +g('#pS').value; o.copies = Math.max(1, Math.min(500, +g('#pX').value || 1)); o.alt = g('#pR').checked;
  };
  const preview = () => {
    const sheets = buildSheets(o); if (!sheets.length) { $('#pPrev').innerHTML = '<div class="empty">That class has no students.</div>'; return; }
    const P = packSheets(sheets, o);
    const box = $('#pPrev'); const scale = Math.min(1, (box.clientWidth - 30) / (P.pw * 3.78));
    box.innerHTML = `<div><div class="small muted center" style="margin-bottom:6px">Previewing page 1 of ${P.pages.length} · ${sheets.length} form(s), ${P.per} per page</div><div class="pp" style="transform:scale(${scale});margin-bottom:${-(1 - scale) * P.ph * 3.78}px">${P.pages[0]}</div></div>`;
  };
  const draw = () => {
    $('#prBody').innerHTML = view();
    $$('#prBody select, #prBody input').forEach(el => el.onchange = () => { const before = o.aid; read(); if (before !== o.aid) { o.ver = 'v1'; draw(); } else if (['pC', 'pT'].includes(el.id)) draw(); else preview(); });
    $$('[data-preset]').forEach(b => b.onclick = () => { o.nQ = +b.dataset.preset; o.choices = 5; draw(); });
    setTimeout(preview, 0);
  };
  modal(`${dlgHead('Print Answer Sheets')}<div id="prBody"></div><div class="df"><span class="small muted" style="margin-right:auto;align-self:center">Tip: make a test copy, then scan it with “Scan image files” to check the key before printing.</span><button class="btn ghost" id="prTest">${ic('cam', 16)}Make test copy</button><button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="prGo">${ic('print', 16)}Print / Save PDF</button></div>`, 'wide');
  draw();
  $('#prTest').onclick = async () => { read(); const b = $('#prTest'); b.disabled = true; await testCopyFromSheets(o); b.disabled = false; };
  $('#prGo').onclick = () => {
    read(); const sheets = buildSheets(o); if (!sheets.length) return toast('Nothing to print');
    const P = packSheets(sheets, o); DB.settings.paper = o.paper; save();
    doPrint(P.pages.join(''), `${P.pw}mm ${P.ph}mm`, '0');
  };
}

/* ---- Scannable whole-quiz printing ---- */
function quizPrintDialog(a) {
  if (!a.questions.length) return toast('Add questions first');
  const o = { paper: DB.settings.paper, ver: 'v1', cid: (a.classIds || [])[0] || '', copies: 1, fs: 3.5, idDigits: DB.settings.idDigits, key: false };
  const noText = a.questions.every(q => !q.text && !(q.choiceTexts || []).some(Boolean));
  modal(`${dlgHead('Print Scannable Quiz')}<div class="prgrid"><div style="padding:0 20px 10px">
    <p class="small muted" style="margin-top:0">Every page gets corner markers and its own form-identifier code, and a bubble beside each choice. Students answer directly on the quiz — no separate answer sheet. Scan each page; pages from the same student are merged.</p>
    ${noText ? '<p class="small bad">These questions have no text yet — add text with ✎ in Keys, or use Paste questions. Bubbles will print without question text.</p>' : ''}
    <label class="field"><span>Class roster (personalised: each student's name and identity is printed into the code — no ID bubbling needed)</span><select id="qpC"><option value="">— generic copies (students bubble their ID on each page) —</option>${DB.classes.map(c => `<option value="${c.id}" ${o.cid === c.id ? 'selected' : ''}>${esc(c.name)} (${studentsInClass(c.id).length})</option>`).join('')}</select></label>
    <div class="row"><label class="field"><span>Version</span><select id="qpV">${a.versions.map(v => `<option value="${v.id}">${esc(v.name)}</option>`).join('')}${a.versions.length > 1 ? '<option value="all">All versions (alternate)</option>' : ''}</select></label>
    <label class="field"><span>Copies${''}</span><input id="qpX" type="number" min="1" max="300" value="1"></label></div>
    <div class="row"><label class="field"><span>Paper</span><select id="qpP">${Object.keys(PAPER).map(k => `<option value="${k}" ${o.paper === k ? 'selected' : ''}>${k === 'Long' ? 'Long (8.5×13)' : k}</option>`).join('')}</select></label>
    <label class="field"><span>Text size</span><select id="qpF"><option value="3.2">Small</option><option value="3.5" selected>Normal</option><option value="4">Large</option></select></label>
    <label class="field"><span>ID digits</span><select id="qpD">${[4, 5, 6, 7, 8, 9, 10].map(n => `<option ${o.idDigits === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    <label class="switch"><span>Also print a teacher answer-key page</span><input type="checkbox" id="qpK"></label>
    <div id="qpInfo" class="small muted" style="margin-top:8px"></div>
  </div><div class="prev" id="qpPrev"></div></div><div class="df"><span class="small muted" style="margin-right:auto;align-self:center">Tip: make a test copy (filled in like a student would), then scan it with “Scan image files”.</span><button class="btn ghost" id="qpTest">${ic('cam', 16)}Make test copy</button><button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="qpGo">${ic('print', 16)}Print / Save PDF</button></div>`, 'wide');
  const read = () => { o.cid = $('#qpC').value; o.ver = $('#qpV').value; o.copies = Math.max(1, +$('#qpX').value || 1); o.paper = $('#qpP').value; o.fs = +$('#qpF').value; o.idDigits = +$('#qpD').value; o.key = $('#qpK').checked; };
  const preview = async () => {
    read();
    const stu = o.cid ? studentsInClass(o.cid)[0] : null;
    const pages = await buildQuizPages(a, o.ver === 'all' ? 'v1' : o.ver, { paper: o.paper, fs: o.fs, idDigits: o.idDigits, student: stu });
    const [pw, ph] = PAPER[o.paper]; const box = $('#qpPrev'); const scale = Math.min(1, (box.clientWidth - 30) / (pw * 3.78));
    const n = o.cid ? studentsInClass(o.cid).length * o.copies : o.copies;
    $('#qpInfo').innerHTML = `${pages.length} page(s) per quiz × ${n} quiz(zes) = <b>${pages.length * n}</b> pages${o.cid && !n ? ' — this class has no students' : ''}`;
    box.innerHTML = `<div>${pages.map((p, i) => `<div class="small muted center">Page ${i + 1}${stu ? ' — ' + esc(stu.name) : ''}</div><div class="pp" style="transform:scale(${scale});margin-bottom:${-(1 - scale) * ph * 3.78 + 10}px"><div class="pg" style="width:${pw}mm;height:${ph}mm">${p.svg}</div></div>`).join('')}</div>`;
  };
  $$('#modal select, #modal input').forEach(el => el.onchange = preview);
  setTimeout(preview, 0);
  $('#qpTest').onclick = async () => { read(); const b = $('#qpTest'); b.disabled = true; b.textContent = 'Making…'; await testCopyFromQuiz(a, o); b.disabled = false; b.innerHTML = `${ic('cam', 16)}Make test copy`; };
  $('#qpGo').onclick = async () => {
    read(); const btn = $('#qpGo'); btn.disabled = true; btn.textContent = 'Building…';
    const studs = o.cid ? studentsInClass(o.cid) : [null];
    const vers = o.ver === 'all' ? a.versions.map(v => v.id) : [o.ver];
    const html = []; let n = 0;
    for (const s of studs) for (let c = 0; c < o.copies; c++) {
      const pages = await buildQuizPages(a, vers[n++ % vers.length], { paper: o.paper, fs: o.fs, idDigits: o.idDigits, student: s });
      pages.forEach(p => html.push(`<div class="pg" style="width:${p.PW}mm;height:${p.PH}mm">${p.svg}</div>`));
    }
    if (o.key) html.push(`<div class="pg" style="width:${PAPER[o.paper][0]}mm;height:${PAPER[o.paper][1]}mm;padding:14mm;box-sizing:border-box"><div class="rep-print"><h2>${esc(a.name)} — Answer Key</h2>${a.versions.map(v => `<h3>${esc(v.name)}</h3><div style="columns:4;font:11pt Arial">${versionMap(a, v.id).map((qi, p) => { const q = a.questions[qi]; return `<div>${p + 1}. <b>${q.type === 'rubric' ? 'rubric' : q.key.map(k => qLabels(q)[k]).join(', ') || '—'}</b></div>`; }).join('')}</div>`).join('')}</div></div>`);
    save(); closeModal();
    const [pw, ph] = PAPER[o.paper]; DB.settings.paper = o.paper;
    doPrint(html.join(''), `${pw}mm ${ph}mm`, '0');
  };
}

/* ---- Worksheet (questions) + separate scannable answer sheet ---- */
function worksheetDialog(a) {
  modal(`${dlgHead('Print Worksheet + Answer Sheet')}<div class="db">
    <p class="small muted" style="margin-top:0">Prints the questions as a normal worksheet (re-usable, photocopy-friendly) followed by a scannable answer sheet. Use <b>Print Quiz (scannable)</b> instead if you want students to answer directly on the question pages.</p>
    <div class="row"><label class="field"><span>Version</span><select id="wsV">${a.versions.map(v => `<option value="${v.id}">${esc(v.name)}</option>`).join('')}</select></label>
    <label class="field"><span>Paper</span><select id="wsP">${Object.keys(PAPER).map(k => `<option value="${k}" ${DB.settings.paper === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    <label class="field"><span>Copies</span><input id="wsX" type="number" min="1" value="1"></label></div>
    <label class="switch"><span>Include the answer sheet after the questions</span><input type="checkbox" id="wsS" checked></label>
  </div><div class="df"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="wsGo">${ic('print', 16)}Print</button></div>`);
  $('#wsGo').onclick = () => {
    const vid = $('#wsV').value, paper = $('#wsP').value, copies = Math.max(1, +$('#wsX').value || 1), withSheet = $('#wsS').checked;
    const ver = a.versions.find(v => v.id === vid), map = versionMap(a, vid);
    const key = registerForm(a.id, vid, layoutParamsFor(a, vid, { idDigits: DB.settings.idDigits })), L = layoutForKey(key);
    const one = `<div class="ws"><h1>${esc(a.name)}${ver.map ? ' — ' + esc(ver.name) : ''}</h1>${a.desc ? `<div>${esc(a.desc)}</div>` : ''}
      <div class="meta"><span>Name:</span><span>Section:</span><span style="flex:.6">Date:</span></div>
      ${map.map((qi, p) => { const q = a.questions[qi], labs = qLabels(q); const tx = q.type === 'tf' ? ['True', 'False'] : (q.choiceTexts || []);
        return `<div class="qq"><b>${p + 1}.</b> ${esc(q.text || '').replace(/\n/g, '<br>')}${q.image ? `<img src="${q.image}">` : ''}${q.type !== 'rubric' && (tx.some(Boolean) || (q.choiceImages || []).some(Boolean)) ? `<div class="ch">${labs.map((l, j) => `<div>${esc(l)}. ${esc(tx[j] || '')}${q.choiceImages?.[j] ? `<img src="${q.choiceImages[j]}" style="max-height:32mm;max-width:80%;display:block;margin:2px 0 4px 16px">` : ''}</div>`).join('')}</div>` : ''}</div>`; }).join('')}
      ${withSheet ? `<div class="ans">${formSVG(L, key, { title: a.name, version: ver.map ? ver.name : '' })}</div>` : ''}</div>`;
    save(); closeModal();
    const [w, h] = PAPER[paper];
    doPrint(Array(copies).fill(`<div class="pg" style="width:auto;height:auto">${one}</div>`).join(''), `${w}mm ${h}mm`, '12mm');
  };
}
