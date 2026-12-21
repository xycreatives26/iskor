'use strict';
/* ============ UI part 2: responses, editor, classes, students, quiz builder, sample data ============ */
function assignmentStudents(a) {
  const cids = a.classIds && a.classIds.length ? a.classIds : [...new Set(responsesFor(a.id).map(r => STU(r.studentId)).filter(Boolean).flatMap(s => s.classIds || []))];
  return DB.students.filter(s => (s.classIds || []).some(c => cids.includes(c)));
}
function respName(r) { const s = STU(r.studentId); return s ? s.name : `Unknown ID ${r.rawId || '—'}`; }

function vResponses(tv, a) {
  const st = UI.st;
  let rs = responsesFor(a.id);
  const roster = assignmentStudents(a);
  const rows = rs.map(r => ({ r, s: STU(r.studentId), sc: scoreResponse(a, r) }));
  const missing = roster.filter(s => !rs.some(r => r.studentId === s.id)).map(s => ({ r: null, s, sc: null }));
  let list = st.rFilter === 'in' ? rows : st.rFilter === 'out' ? missing : [...rows, ...missing];
  if (st.rClass) list = list.filter(x => x.s && (x.s.classIds || []).includes(st.rClass));
  if (st.sSearch) list = list.filter(x => (x.s ? x.s.name + ' ' + x.s.sid : 'unknown ' + (x.r?.rawId || '')).toLowerCase().includes(st.sSearch.toLowerCase()));
  list.sort((x, y) => (x.s?.name || 'zzz' + (x.r?.rawId || '')).localeCompare(y.s?.name || 'zzz' + (y.r?.rawId || '')));
  const nq = a.questions.length;
  tv.innerHTML = `<div class="layout"><div class="lp">
    <div style="padding:0 12px"><div class="scancard" data-go="#/scan?a=${a.id}"><div class="ib">${ic('cam', 22)}</div><div><b>Scan papers</b><small>Live webcam grading</small></div></div>
    <label class="btn ghost sm" style="margin-top:8px;width:100%;justify-content:center">${ic('up', 15)}Upload scanned images<input type="file" id="rUp" accept="image/*" multiple hidden></label></div>
    <div class="hd" style="margin-top:12px">Filters</div>
    <div class="box"><label>Show</label><select class="sel" style="width:100%" id="rF"><option value="in" ${st.rFilter === 'in' ? 'selected' : ''}>Submitted</option><option value="out" ${st.rFilter === 'out' ? 'selected' : ''}>Missing</option><option value="all" ${st.rFilter === 'all' ? 'selected' : ''}>Everyone</option></select></div>
    <div class="box"><label>Class</label><select class="sel" style="width:100%" id="rC"><option value="">All</option>${DB.classes.map(c => `<option value="${c.id}" ${st.rClass === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
    ${a.type === 'exam' ? `<div class="box small muted" style="margin-top:8px">Scored with ${a.penalty ? `a −${a.penalty} × points penalty per wrong answer` : 'no wrong-answer penalty'}. <a data-act="kScoring">Change</a></div>` : ''}
  </div><div class="content">
    <div class="bar"><button class="btn" data-act="rNew">${ic('plus', 16)}New</button><span class="grow"></span>
      ${st.sel.size ? `<button class="tb" data-act="rDelSel">${ic('trash')}Delete</button>` : ''}
      ${a.type === 'exam' ? `<button class="tb ${st.details ? 'on' : ''}" data-act="rDetails">${ic('eye')}Item grid</button><button class="tb" data-act="rByQ">${ic('pencil')}Per question</button>` : ''}
      <button class="tb" data-act="rDl">${ic('dl')}Download</button></div>
    <div class="search">${ic('search', 18)}<input id="rS" placeholder="Search ${list.length} students" value="${esc(st.sSearch)}"></div>
    ${list.length ? `<div style="overflow:auto"><table class="t"><thead><tr><th style="width:30px"></th><th>Student</th><th>ID#</th><th>Class</th>${a.type === 'exam' ? '<th>Wrong items</th>' : ''}<th class="num">Points</th><th class="num">Score</th><th>Band</th><th class="num">Scanned</th>
      ${st.details && a.type === 'exam' ? a.questions.map((_, i) => `<th class="center">${i + 1}</th>`).join('') : ''}</tr></thead><tbody>
    ${list.map(({ r, s, sc }) => {
      if (!r) return `<tr class="cl" data-act="rNewFor" data-s="${s.id}"><td></td><td class="lnk">${esc(s.name)}</td><td class="mono">${esc(s.sid)}</td><td>${esc(className(s))}</td>${a.type === 'exam' ? '<td class="muted">missing</td>' : ''}<td></td><td></td><td></td><td></td>${st.details && a.type === 'exam' ? '<td colspan="' + nq + '"></td>' : ''}</tr>`;
      const b = bandFor(sc.pct), flags = (r.flags || []).length;
      return `<tr class="cl" data-act="rEdit" data-r="${r.id}"><td data-stop><input type="checkbox" data-rsel="${r.id}" ${st.sel.has(r.id) ? 'checked' : ''}></td>
        <td class="lnk">${s ? esc(s.name) : `<span class="bad">Unknown ID ${esc(r.rawId || '—')}</span>`}${flags ? ` <span class="tag" title="Blank or multiple marks">${flags}⚑</span>` : ''}${r.pages && a.pagesTotal ? '' : ''}</td>
        <td class="mono">${esc(s?.sid || r.rawId || '')}</td><td>${esc(className(s))}</td>
        ${a.type === 'exam' ? `<td class="small">${esc(sc.missed.join(', ').slice(0, 60))}${sc.missed.join(', ').length > 60 ? '…' : ''}</td>` : ''}
        <td class="num">${sc.pts}/${round(sc.max, 2)}</td><td class="num">${pctStr(sc.pct)}</td><td><span class="band" style="background:${b.color}">${esc(b.abbr)}</span></td><td class="num small">${fmtDT(r.scannedAt)}</td>
        ${st.details && a.type === 'exam' ? a.questions.map((q, i) => { const sel = r.answers?.[i] || [], p = sc.per[i]; return `<td class="center small ${p?.nokey ? '' : p?.correct ? 'ok' : 'bad'}">${sel.map(k => qLabels(q)[k]).join('') || '·'}</td>`; }).join('') : ''}</tr>`;
    }).join('')}</tbody></table></div>` : `<div class="empty">${st.rFilter === 'in' ? 'No responses yet. Print forms, then scan them with your camera or upload photos.' : 'No students to show. Link classes in the assignment details (click the name ▾).'}</div>`}
  </div></div>`;
  $('#rF').onchange = e => { st.rFilter = e.target.value; render(); };
  $('#rC').onchange = e => { st.rClass = e.target.value; render(); };
  const s = $('#rS'); s.oninput = () => { st.sSearch = s.value; const p = s.selectionStart; render(); const n = $('#rS'); n.focus(); n.setSelectionRange(p, p); };
  $$('[data-stop]').forEach(td => td.addEventListener('click', e => e.stopPropagation()));
  $$('[data-rsel]').forEach(c => c.onchange = () => { c.checked ? st.sel.add(c.dataset.rsel) : st.sel.delete(c.dataset.rsel); render(); });
  $('#rUp').onchange = e => scanFiles([...e.target.files], { aid: a.id });
}
ACT.rDetails = () => { UI.st.details = !UI.st.details; render(); };
ACT.rEdit = el => responseEditor(curA(), byId(DB.responses, el.dataset.r));
ACT.rNew = () => responseEditor(curA(), null);
ACT.rNewFor = el => responseEditor(curA(), null, el.dataset.s);
ACT.rDelSel = () => { const ids = [...UI.st.sel]; confirmBox(`Delete ${ids.length} response(s)?`, () => { dropResponses(r => ids.includes(r.id)); UI.st.sel.clear(); save(); render(); }); };
ACT.rDl = el => menu(el, [['Excel', () => dlResponses(curA(), 'xls')], ['CSV', () => dlResponses(curA(), 'csv')], ['Item responses (student × item)', () => dlResponses(curA(), 'items')], ['Print', () => printHTML(`<div class="rep-print">${$('#tabv table')?.outerHTML || ''}</div>`)]]);
function dlResponses(a, fmt) {
  const rs = responsesFor(a.id);
  const head = ['Student', 'ID', 'Class', 'Points', 'Possible', 'Percent', 'Band', 'Missed', 'Turned In'];
  const rows = [fmt === 'items' ? ['Student', 'ID', 'Version', 'Points', ...a.questions.map((_, i) => 'Q' + (i + 1))] : head];
  rs.forEach(r => {
    const s = STU(r.studentId), sc = scoreResponse(a, r);
    if (fmt === 'items') rows.push([respName(r), s?.sid || r.rawId, a.versions.find(v => v.id === r.versionId)?.name || '', sc.pts, ...a.questions.map((q, i) => (r.answers?.[i] || []).map(k => qLabels(q)[k]).join(''))]);
    else rows.push([respName(r), s?.sid || r.rawId, className(s), sc.pts, sc.max, round(sc.pct, 1), bandFor(sc.pct).abbr, sc.missed.join(' '), new Date(r.scannedAt).toLocaleString()]);
  });
  if (fmt === 'items') rows.splice(1, 0, ['KEY', '', '', '', ...a.questions.map(q => q.type === 'rubric' ? 'R' : q.key.map(k => qLabels(q)[k]).join(''))]);
  const nm = a.name.replace(/[^\w\- ]+/g, '');
  fmt === 'xls' ? downloadXLS(nm + ' responses.xls', rows) : download(nm + (fmt === 'items' ? ' item responses.csv' : ' responses.csv'), toCSV(rows), 'text/csv');
}

/* ---------- response editor (manual entry, review, link unknown) ---------- */
async function responseEditor(a, r, presetStudent) {
  const isNew = !r;
  const draft = r ? JSON.parse(JSON.stringify(r)) : { id: uid(), assignmentId: a.id, versionId: 'v1', studentId: presetStudent || '', rawId: '', answers: a.questions.map(() => []), score: 0, scannedAt: Date.now(), source: 'manual', flags: [] };
  const imgs = r ? (await Promise.all((r.imgs || []).map(k => Store.get(k)))).filter(Boolean) : [];
  const opts = `<option value="">— Unknown student —</option>` + DB.students.slice().sort((x, y) => x.name.localeCompare(y.name)).map(s => `<option value="${s.id}" ${draft.studentId === s.id ? 'selected' : ''}>${esc(s.name)} (${esc(s.sid)})</option>`).join('');
  const body = () => {
    const sc = scoreResponse(a, draft);
    const flagQs = new Set((draft.flags || []).map(f => f.q));
    return a.type === 'score' ? `<label class="field"><span>Score (out of ${a.possible})</span><input id="reScore" type="number" value="${draft.score ?? 0}"></label>`
      : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:4px 16px">${a.questions.map((q, i) => {
        const sel = draft.answers[i] || [], p = sc.per[i];
        return `<div style="display:flex;align-items:center;gap:6px;padding:3px 4px;border-radius:6px;${flagQs.has(i) ? 'background:#fff4dc' : ''}"><b style="width:26px;text-align:right">${i + 1}.</b>${qLabels(q).map((l, j) => `<span class="bub ${sel.includes(j) ? 'on ' + (p.nokey ? '' : p.correct ? 'good' : 'bad') : ''} ${q.key.includes(j) ? 'key' : ''}" data-act="reTog" data-q="${i}" data-j="${j}">${esc(l)}</span>`).join('')}<span class="small muted">${p.nokey ? '' : round(p.pts, 2) + '/' + p.max}</span></div>`;
      }).join('')}</div><p class="small muted">Green ring = correct answer. Click bubbles to change the student's marks. Highlighted rows were blank or had several marks when scanned.</p>`;
  };
  const sc0 = scoreResponse(a, draft);
  modal(`${dlgHead(isNew ? 'New response' : 'Review response')}<div class="db">
    <div class="row"><label class="field" style="flex:2"><span>Student ${draft.rawId ? `(scanned ID: <b class="mono">${esc(draft.rawId)}</b>)` : ''}</span><select id="reStu">${opts}</select></label>
    ${!draft.studentId && draft.rawId ? `<div class="field" style="justify-content:flex-end"><button class="btn ghost sm" id="reAddStu">${ic('plus', 14)}Add as new student</button></div>` : ''}
    <div class="field"><span>Score</span><div id="reSc" style="font-size:20px;font-weight:700">${sc0.pts}/${round(sc0.max, 2)} · ${pctStr(sc0.pct)}</div></div></div>
    ${imgs.length ? `<details style="margin-bottom:10px"><summary class="small" style="cursor:pointer">${ic('cam', 14)} Show scanned image${imgs.length > 1 ? 's (' + imgs.length + ' pages)' : ''}</summary>${imgs.map(src => `<img src="${src}" style="max-width:100%;border:1px solid #ddd;margin-top:6px;border-radius:6px">`).join('')}</details>` : ''}
    ${r && r.pages && r.pages.length ? `<p class="small muted">Quiz pages scanned: ${r.pages.join(', ')}</p>` : ''}
    <div id="reBody">${body()}</div></div>
    <div class="df">${isNew ? '' : '<button class="btn red" id="reDel" style="margin-right:auto">Delete</button>'}<button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="reSave">Save</button></div>`, 'mid');
  const refresh = () => { $('#reBody').innerHTML = body(); const s = scoreResponse(a, draft); $('#reSc').textContent = `${s.pts}/${round(s.max, 2)} · ${pctStr(s.pct)}`; bindScore(); };
  const bindScore = () => { const x = $('#reScore'); if (x) x.oninput = () => { draft.score = Math.max(0, +x.value || 0); const s = scoreResponse(a, draft); $('#reSc').textContent = `${s.pts}/${round(s.max, 2)} · ${pctStr(s.pct)}`; }; };
  bindScore();
  UI.reTog = (i, j) => {
    const q = a.questions[i]; let sel = draft.answers[i] || [];
    sel = sel.includes(j) ? sel.filter(k => k !== j) : (q.type === 'ms' ? [...sel, j].sort() : [j]);
    draft.answers[i] = sel; draft.flags = (draft.flags || []).filter(f => f.q !== i); refresh();
  };
  $('#reStu').onchange = e => draft.studentId = e.target.value;
  const add = $('#reAddStu');
  if (add) add.onclick = () => studentDialog(null, s => { draft.studentId = s.id; if (r) { Object.assign(r, draft); responseEditor(a, r); } else { DB.responses.push(draft); save(); responseEditor(a, draft); } }, { sid: draft.rawId, classIds: a.classIds || [] });
  if ($('#reDel')) $('#reDel').onclick = () => confirmBox('Delete this response?', () => { dropResponses(x => x.id === r.id); save(); render(); });
  $('#reSave').onclick = () => {
    if (draft.studentId) {
      const dup = DB.responses.find(x => x.assignmentId === a.id && x.studentId === draft.studentId && x.id !== draft.id);
      if (dup) { dropResponses(x => x === dup); toast('Replaced an older response for this student'); }
    }
    if (isNew) DB.responses.push(draft); else Object.assign(r, draft);
    save(); closeModal(); render();
    if (UI.afterEdit) { const f = UI.afterEdit; UI.afterEdit = null; f(); }
  };
}
ACT.reTog = el => UI.reTog(+el.dataset.q, +el.dataset.j);

/* ---------- By-question review ---------- */
ACT.rByQ = () => {
  const a = curA(), rs = responsesFor(a.id); let qi = 0;
  const draw = () => {
    const q = a.questions[qi], labs = qLabels(q);
    const groups = {}; rs.forEach(r => { const k = (r.answers?.[qi] || []).map(j => labs[j]).join('') || 'Blank'; (groups[k] = groups[k] || []).push(r); });
    $('#bqBody').innerHTML = `<div style="display:grid;grid-template-columns:220px 1fr;gap:14px">
      <div style="max-height:60vh;overflow:auto;border-right:1px solid var(--line)">${a.questions.map((qq, i) => `<a class="it" style="display:block;padding:5px 8px;${i === qi ? 'background:#e6edfb;font-weight:700' : ''}" data-bq="${i}">${i + 1}. ${qq.type === 'rubric' ? 'rubric' : qq.key.map(k => qLabels(qq)[k]).join(',') || '—'} <span class="muted small">${rs.length ? Math.round(100 * rs.filter(r => scoreQ(qq, r.answers?.[i]).correct).length / rs.length) + '% correct' : ''}</span></a>`).join('')}</div>
      <div><h3 style="margin-top:0">Question ${qi + 1} ${q.text ? '— ' + esc(q.text.slice(0, 120)) : ''}</h3>
      ${Object.entries(groups).sort((x, y) => y[1].length - x[1].length).map(([k, list]) => {
        const ok = k !== 'Blank' && scoreQ(q, k.split('').map(c => labs.indexOf(c))).correct;
        return `<div class="card" style="margin-bottom:8px;border-left:4px solid ${ok ? 'var(--ok)' : 'var(--bad)'}"><b>${esc(k)}</b> <span class="muted small">${list.length} student(s)</span><div class="small" style="margin-top:4px">${list.map(r => esc(respName(r))).join(' · ')}</div></div>`;
      }).join('') || '<p class="muted">No responses yet.</p>'}</div></div>`;
    $$('[data-bq]').forEach(x => x.onclick = () => { qi = +x.dataset.bq; draw(); });
  };
  modal(`${dlgHead('Answers per question')}<div class="db" id="bqBody"></div>`, 'wide'); draw();
};

/* ---------- classes ---------- */
function vClasses(v) {
  const list = DB.classes.slice().sort((a, b) => a.name.localeCompare(b.name));
  v.innerHTML = `<div class="layout"><div class="lp"><div class="hd">Classes</div><a class="it on">Class List</a></div><div class="content">
   <div class="bar"><span class="title">Classes</span><button class="btn" data-act="cNew">${ic('plus', 16)}New</button><span class="grow"></span><button class="tb" data-act="sImport">${ic('up')}Import roster</button><button class="tb" data-act="cDl">${ic('dl')}Download</button></div>
   ${list.length ? `<table class="t"><thead><tr><th>Name</th><th class="num">Students</th><th class="num">Assignments</th></tr></thead><tbody>${list.map(c => `<tr class="cl" data-go="#/class/${c.id}"><td class="lnk">${esc(c.name)}</td><td class="num">${studentsInClass(c.id).length}</td><td class="num">${DB.assignments.filter(a => (a.classIds || []).includes(c.id) && a.status !== 'trash').length}</td></tr>`).join('')}</tbody></table>`
    : '<div class="empty">No classes yet. Create one, or import a roster CSV (Name, ID, Class).</div>'}</div></div>`;
}
ACT.cNew = () => {
  modal(`${dlgHead('New class')}<div class="db"><label class="field"><span>Class name</span><input id="cName" placeholder="e.g. DORGCHEC Section A"></label></div><div class="df"><button class="btn" id="cOk">Create</button></div>`);
  $('#cOk').onclick = () => { const n = $('#cName').value.trim(); if (!n) return; const c = { id: uid(), name: n }; DB.classes.push(c); save(); closeModal(); go('#/class/' + c.id); };
};
ACT.cDl = () => { const rows = [['Class', 'Student', 'ID']]; DB.classes.forEach(c => studentsInClass(c.id).forEach(s => rows.push([c.name, s.name, s.sid]))); download('rosters.csv', toCSV(rows), 'text/csv'); };
function vClass(v, parts) {
  const c = CLS(parts[1]); if (!c) { v.innerHTML = '<div class="empty">Class not found</div>'; return; }
  const ss = studentsInClass(c.id);
  const as = DB.assignments.filter(a => (a.classIds || []).includes(c.id) && a.status !== 'trash');
  v.innerHTML = `<div class="layout"><div class="lp"><div class="hd">Classes</div><a class="it" data-go="#/classes">← Class List</a>
    <div class="hd" style="margin-top:12px">Assignments</div>${as.map(a => `<a class="it" data-go="#/a/${a.id}/responses">${esc(a.name)}</a>`).join('') || '<div class="box small muted">None linked yet</div>'}</div><div class="content">
   <div class="bar"><span class="title">${esc(c.name)}</span><button class="btn" data-act="clAdd">${ic('plus', 16)}Add student</button><button class="tb" data-act="clRen">${ic('edit')}Rename</button>
    <button class="tb" data-act="clImp">${ic('up')}Import</button><button class="tb" data-act="clPrint">${ic('print')}Print pre-filled forms</button><span class="grow"></span><button class="tb" data-act="clDel">${ic('trash')}Delete class</button></div>
   ${ss.length ? `<table class="t"><thead><tr><th>Name</th><th>ID</th><th class="num">Avg score</th><th></th></tr></thead><tbody>${ss.map(s => {
     const sc = DB.responses.filter(r => r.studentId === s.id).map(r => { const a = A(r.assignmentId); return a && a.status !== 'trash' ? scoreResponse(a, r).pct : null; }).filter(x => x != null);
     return `<tr class="cl" data-act="sEdit" data-s="${s.id}"><td class="lnk">${esc(s.name)}</td><td class="mono">${esc(s.sid)}</td><td class="num">${sc.length ? pctStr(Stats.mean(sc)) : '–'}</td><td class="right"><a data-act="clRemove" data-s="${s.id}" class="small">remove</a></td></tr>`;
   }).join('')}</tbody></table>` : '<div class="empty">No students in this class yet.</div>'}</div></div>`;
}
const curC = () => CLS(route().parts[1]);
ACT.clAdd = () => {
  const c = curC(); const others = DB.students.filter(s => !(s.classIds || []).includes(c.id));
  if (!others.length) return studentDialog(null, () => render(), { classIds: [c.id] });
  modal(`${dlgHead('Add student to ' + esc(c.name))}<div class="db"><button class="btn" id="clNewS">${ic('plus', 15)}Create a new student</button><h3>…or add existing students</h3>
    <div style="max-height:50vh;overflow:auto">${others.map(s => `<label style="display:block;padding:3px 0"><input type="checkbox" class="clS" value="${s.id}"> ${esc(s.name)} <span class="muted mono small">${esc(s.sid)}</span></label>`).join('')}</div></div>
    <div class="df"><button class="btn" id="clOk">Add selected</button></div>`);
  $('#clNewS').onclick = () => studentDialog(null, () => render(), { classIds: [c.id] });
  $('#clOk').onclick = () => { $$('.clS').filter(x => x.checked).forEach(x => { const s = STU(x.value); s.classIds = [...new Set([...(s.classIds || []), c.id])]; }); save(); closeModal(); render(); };
};
ACT.clRemove = (el, e) => { e.stopPropagation(); const s = STU(el.dataset.s), c = curC(); s.classIds = s.classIds.filter(x => x !== c.id); save(); render(); };
ACT.clRen = () => { const c = curC(); const n = prompt('Class name', c.name); if (n) { c.name = n.trim(); save(); render(); } };
ACT.clDel = () => { const c = curC(); confirmBox(`Delete class “${esc(c.name)}”? Students stay in your student list.`, () => { DB.classes = DB.classes.filter(x => x.id !== c.id); DB.students.forEach(s => s.classIds = (s.classIds || []).filter(x => x !== c.id)); save(); go('#/classes'); }); };
ACT.clImp = () => importDialog(curC().id);
ACT.clPrint = () => printDialog({ cid: curC().id });

/* ---------- students ---------- */
function vStudents(v) {
  const st = UI.st;
  let list = DB.students.slice().sort((a, b) => a.name.localeCompare(b.name));
  if (st.sClass) list = list.filter(s => (s.classIds || []).includes(st.sClass));
  if (st.sSearch) list = list.filter(s => (s.name + ' ' + s.sid).toLowerCase().includes(st.sSearch.toLowerCase()));
  v.innerHTML = `<div class="layout"><div class="lp"><div class="hd">Filters</div><div class="box"><label>Class Enrollment</label><select class="sel" style="width:100%" id="sC"><option value="">All students</option>${DB.classes.map(c => `<option value="${c.id}" ${st.sClass === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div></div><div class="content">
   <div class="bar"><span class="title">Students</span><button class="btn" data-act="sNew">${ic('plus', 16)}New</button><span class="grow"></span>${st.sel.size ? `<button class="tb" data-act="sDelSel">${ic('trash')}Delete</button>` : ''}<button class="tb" data-act="sImport">${ic('up')}Import</button><button class="tb" data-act="sDl">${ic('dl')}Download</button></div>
   <div class="search">${ic('search', 18)}<input id="sS" placeholder="Search ${list.length} students" value="${esc(st.sSearch)}"></div>
   ${list.length ? `<table class="t"><thead><tr><th style="width:30px"></th><th>Name</th><th>ID</th><th>Classes</th><th class="num">Responses</th></tr></thead><tbody>${list.map(s => `<tr class="cl" data-act="sEdit" data-s="${s.id}"><td data-stop><input type="checkbox" data-ssel="${s.id}" ${st.sel.has(s.id) ? 'checked' : ''}></td><td class="lnk">${esc(s.name)}</td><td class="mono">${esc(s.sid)}</td><td>${esc(className(s))}</td><td class="num">${DB.responses.filter(r => r.studentId === s.id).length}</td></tr>`).join('')}</tbody></table>`
    : '<div class="empty">No students. Add them one by one or import a CSV.</div>'}</div></div>`;
  $('#sC').onchange = e => { st.sClass = e.target.value; render(); };
  const s = $('#sS'); s.oninput = () => { st.sSearch = s.value; const p = s.selectionStart; render(); const n = $('#sS'); n.focus(); n.setSelectionRange(p, p); };
  $$('[data-stop]').forEach(td => td.addEventListener('click', e => e.stopPropagation()));
  $$('[data-ssel]').forEach(c => c.onchange = () => { c.checked ? st.sel.add(c.dataset.ssel) : st.sel.delete(c.dataset.ssel); render(); });
}
ACT.sNew = () => studentDialog(null, () => render());
ACT.sEdit = el => studentDialog(STU(el.dataset.s), () => render());
ACT.sImport = () => importDialog(null);
ACT.sDelSel = () => { const ids = [...UI.st.sel]; confirmBox(`Delete ${ids.length} student(s)? Their scanned responses become “Unknown ID”.`, () => { DB.students = DB.students.filter(s => !ids.includes(s.id)); DB.responses.forEach(r => { if (ids.includes(r.studentId)) r.studentId = null; }); UI.st.sel.clear(); save(); render(); }); };
ACT.sDl = () => { const rows = [['Name', 'ID', 'Classes']]; DB.students.forEach(s => rows.push([s.name, s.sid, className(s)])); download('students.csv', toCSV(rows), 'text/csv'); };
function studentDialog(s, done, preset = {}) {
  const isNew = !s; s = s || { id: uid(), name: '', sid: preset.sid || '', classIds: preset.classIds || [] };
  const hist = isNew ? [] : DB.responses.filter(r => r.studentId === s.id).map(r => ({ r, a: A(r.assignmentId) })).filter(x => x.a);
  modal(`${dlgHead(isNew ? 'New student' : 'Student')}<div class="db">
    <div class="row"><label class="field" style="flex:2"><span>Name (Last, First)</span><input id="stN" value="${esc(s.name)}"></label><label class="field"><span>Student ID (digits)</span><input id="stI" class="mono" value="${esc(s.sid)}"></label></div>
    <div class="field"><span>Classes</span><div>${DB.classes.map(c => `<label style="margin-right:14px"><input type="checkbox" class="stC" value="${c.id}" ${(s.classIds || []).includes(c.id) ? 'checked' : ''}> ${esc(c.name)}</label>`).join('') || '<span class="muted small">No classes yet</span>'}</div></div>
    ${hist.length ? `<h3>Scores</h3><table class="t">${hist.map(({ r, a }) => { const sc = scoreResponse(a, r); return `<tr><td>${esc(a.name)}</td><td class="num">${sc.pts}/${round(sc.max, 2)}</td><td class="num">${pctStr(sc.pct)}</td></tr>`; }).join('')}</table>` : ''}
  </div><div class="df">${isNew ? '' : '<button class="btn red" id="stDel" style="margin-right:auto">Delete</button>'}<button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="stOk">Save</button></div>`);
  $('#stOk').onclick = () => {
    const name = $('#stN').value.trim(), sid = $('#stI').value.replace(/\D/g, '');
    if (!name) return toast('Enter a name');
    if (!sid) return toast('Enter a numeric student ID (it is bubbled on the forms)');
    const clash = DB.students.find(x => x.id !== s.id && normSid(x.sid) === normSid(sid));
    if (clash) return toast(`ID ${sid} already belongs to ${clash.name}`);
    if (sid.length > 10) return toast('IDs can have at most 10 digits');
    s.name = name; s.sid = sid; s.classIds = $$('.stC').filter(c => c.checked).map(c => c.value);
    if (isNew) DB.students.push(s);
    // link earlier scans that had this unknown ID; if the student already has a result for that assignment keep the newest one
    DB.responses.filter(r => !r.studentId && normSid(r.rawId) === normSid(sid)).forEach(r => {
      const other = DB.responses.find(x => x !== r && x.assignmentId === r.assignmentId && x.studentId === s.id);
      if (other && (other.scannedAt || 0) >= (r.scannedAt || 0)) { dropResponses(x => x === r); return; }
      if (other) dropResponses(x => x === other);
      r.studentId = s.id;
    });
    save(); closeModal(); done && done(s);
  };
  if ($('#stDel')) $('#stDel').onclick = () => confirmBox(`Delete ${esc(s.name)}?`, () => { DB.students = DB.students.filter(x => x.id !== s.id); DB.responses.forEach(r => { if (r.studentId === s.id) r.studentId = null; }); save(); render(); });
}
function importDialog(cid) {
  modal(`${dlgHead('Import students')}<div class="db"><p class="small muted" style="margin-top:0">Paste rows or choose a CSV file. Columns: <b>Name</b>, <b>ID</b>, and optionally <b>Class</b>. A header row is optional. Existing IDs are updated, not duplicated.</p>
    <textarea id="imT" class="inp" style="width:100%;height:180px;font-family:ui-monospace,monospace" placeholder="Dela Cruz, Juan,1053338,GEBIOSTA OD241&#10;Santos, Maria,1054730,GEBIOSTA OD241"></textarea>
    <div class="ctrl"><label class="btn ghost sm">${ic('up', 15)}Choose CSV file<input type="file" id="imF" accept=".csv,.txt,.tsv" hidden></label>
    ${cid ? `<span class="small muted">Students will be added to <b>${esc(CLS(cid).name)}</b></span>` : ''}</div><div id="imP" class="small"></div></div>
    <div class="df"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="imOk">Import</button></div>`, 'mid');
  const parse = () => {
    const rows = parseCSV($('#imT').value); const out = [];
    for (const r of rows) {
      const cells = r.map(x => x.trim()); if (!cells.length) continue;
      if (/name/i.test(cells[0]) && /id|number/i.test(cells.join(' '))) continue;
      // Name may be "Last, First" spread over 2 cells: find the numeric ID cell
      const idIdx = cells.findIndex(c => /^\d{1,10}$/.test(c)); if (idIdx < 1) continue;
      out.push({ name: cells.slice(0, idIdx).join(', ').replace(/\s+,/g, ','), sid: cells[idIdx], cls: cells.slice(idIdx + 1).join(', ').trim() });
    }
    return out;
  };
  const prev = () => { const p = parse(); $('#imP').innerHTML = p.length ? `<b>${p.length}</b> student(s) found: ` + p.slice(0, 5).map(x => esc(x.name) + ' (' + esc(x.sid) + ')').join(', ') + (p.length > 5 ? '…' : '') : ''; };
  $('#imT').oninput = prev;
  $('#imF').onchange = async e => { const f = e.target.files[0]; if (f) { $('#imT').value = await f.text(); prev(); } };
  $('#imOk').onclick = () => {
    const p = parse(); if (!p.length) return toast('No rows with a name and numeric ID found');
    let added = 0, upd = 0;
    p.forEach(x => {
      let c = cid;
      if (!c && x.cls) { let k = DB.classes.find(y => y.name.toLowerCase() === x.cls.toLowerCase()); if (!k) { k = { id: uid(), name: x.cls }; DB.classes.push(k); } c = k.id; }
      let s = findStudentBySid(x.sid);
      if (s) { s.name = x.name; upd++; } else { s = { id: uid(), name: x.name, sid: x.sid, classIds: [] }; DB.students.push(s); added++; }
      if (c && !s.classIds.includes(c)) s.classIds.push(c);
    });
    save(); closeModal(); render(); toast(`Imported: ${added} new, ${upd} updated`);
  };
}

/* ---------- Quiz builder (paste CSV / text) ---------- */
ACT.quizBuilder = el => quizBuilder(el?.dataset?.id ? A(el.dataset.id) : null);
function quizBuilder(target) {
  const sample = `1. Which functional group is present in ethanol?
A. Carbonyl
B. Hydroxyl
C. Carboxyl
D. Amino
ANSWER: B

2. What is the IUPAC name of CH3CH2CH2CH3?
A. Propane
B. Butane
C. Pentane
D. Isobutane
ANSWER: B

3. Benzene is an aromatic compound.
A. True
B. False
ANSWER: A`;
  modal(`${dlgHead(target ? 'Add questions to ' + esc(target.name) : 'Quiz Builder')}<div class="db">
    <p class="small muted" style="margin-top:0">Paste a multiple-choice test. Two formats work:<br>
    <b>Plain text</b>: <span class="mono">1. Question</span> / <span class="mono">A. choice</span> … / <span class="mono">ANSWER: B</span> (or put <span class="mono">*</span> before the correct choice). Optional lines <span class="mono">POINTS: 2</span>, <span class="mono">STANDARD: OC-1</span>.<br>
    <b>CSV / TSV</b> (e.g. copied from Excel or Google Sheets): <span class="mono">Question, A, B, C, D, E, Answer, Points, Standard</span>.</p>
    <div class="row"><textarea id="qbT" class="inp" style="height:260px;font-family:ui-monospace,monospace;font-size:12.5px" placeholder="${esc(sample)}"></textarea>
    <div id="qbP" style="max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:8px;font-size:12.5px"></div></div>
    <div class="ctrl"><label class="btn ghost sm">${ic('up', 15)}Open CSV / TXT file<input type="file" id="qbF" accept=".csv,.tsv,.txt" hidden></label><button class="btn ghost sm" id="qbS">Insert example</button>
    <button class="btn ghost sm" id="qbTpl">${ic('dl', 15)}CSV template</button></div>
    ${target ? `<label class="small"><input type="radio" name="qbM" value="append" checked> Append to existing ${target.questions.length} questions</label> &nbsp; <label class="small"><input type="radio" name="qbM" value="replace"> Replace all questions</label>`
      : `<div class="row"><label class="field"><span>Assignment name</span><input id="qbN" placeholder="e.g. Org Chem Quiz 3"></label><label class="field"><span>Date</span><input id="qbD" type="date" value="${todayISO()}"></label>
      <label class="field"><span>Class</span><select id="qbC"><option value="">—</option>${DB.classes.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label></div>`}
  </div><div class="df"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="qbOk">Create quiz</button></div>`, 'wide');
  const prev = () => {
    const { qs, errors } = parseQuiz($('#qbT').value);
    $('#qbP').innerHTML = qs.length ? `<b>${qs.length} question(s)</b>${errors.length ? `<div class="bad" style="margin:4px 0">${errors.map(esc).join('<br>')}</div>` : ''}` + qs.map((q, i) => `<div style="margin:8px 0;border-top:1px solid #eef1f4;padding-top:6px"><b>${i + 1}.</b> ${esc(q.text).replace(/\n/g, '<br>')} <span class="tag">${q.type === 'tf' ? 'T/F' : q.type === 'ms' ? 'multiple select (all required)' : q.key.length > 1 ? 'MC, any of these accepted' : 'MC'}</span>${q.points !== 1 ? ` <span class="tag">${q.points} pts</span>` : ''}${q.std ? ` <span class="tag">${esc(q.std)}</span>` : ''}
      <div style="margin-left:18px">${q.choices.map((c, j) => `<div class="${q.key.includes(j) ? 'ok' : ''}">${q.key.includes(j) ? '✔' : '○'} ${LETTERS[j]}. ${esc(c)}</div>`).join('') || `<span class="muted">${q.nC} bubbles, answer ${q.key.map(k => LETTERS[k]).join(',') || '?'}</span>`}</div></div>`).join('') : '<span class="muted">Preview appears here.</span>';
  };
  $('#qbT').oninput = prev; prev();
  $('#qbS').onclick = () => { $('#qbT').value = sample; prev(); };
  $('#qbTpl').onclick = () => download('iskor-quiz-template.csv', toCSV([['Question', 'A', 'B', 'C', 'D', 'E', 'Answer', 'Points', 'Standard'], ['Which functional group is present in ethanol?', 'Carbonyl', 'Hydroxyl', 'Carboxyl', 'Amino', '', 'B', '1', 'OC-FG'], ['Benzene is aromatic.', 'True', 'False', '', '', '', 'A', '1', '']]), 'text/csv');
  $('#qbF').onchange = async e => { const f = e.target.files[0]; if (f) { $('#qbT').value = await f.text(); prev(); } };
  $('#qbOk').onclick = () => {
    const { qs } = parseQuiz($('#qbT').value); if (!qs.length) return toast('Nothing to import — check the format');
    let a = target;
    if (!a) {
      const name = $('#qbN').value.trim() || 'New quiz';
      a = newAssignment({ name, nQ: 0, date: $('#qbD').value }); a.questions = []; a.classIds = $('#qbC').value ? [$('#qbC').value] : [];
      DB.assignments.push(a); applyParsed(a, qs, 'append');
    } else applyParsed(a, qs, $$('[name=qbM]').find(x => x.checked).value);
    save(); closeModal(); go(`#/a/${a.id}/keys`); toast(`${qs.length} questions added. Print it from “Print Quiz”.`);
  };
}

/* ---------- sample data ---------- */
ACT.sample = () => {
  if (DB.assignments.some(a => a.name === 'Org Chem Quiz 1 (sample)')) { toast('Sample data is already loaded'); return; }
  const names = ['Abejo, Margareth', 'Adang-as, Karl', 'Agacer, Dinnese', 'Bautista, Paolo', 'Cruz, Andrea', 'Dela Peña, Crystal', 'Garcia, Miguel', 'Lim, Jasmine', 'Mendoza, Rafael', 'Ramos, Julianna', 'Reyes, Carlo', 'Santos, Bea', 'Tan, Kevin', 'Villanueva, Ella'];
  const c = { id: uid(), name: 'DORGCHEC Section A' }; DB.classes.push(c);
  names.forEach((n, i) => DB.students.push({ id: uid(), name: n, sid: String(1052000 + i * 37), classIds: [c.id] }));
  ['OC-NOM', 'OC-FG', 'OC-CHG'].forEach((code, i) => { if (!DB.standards.some(x => x.code === code)) DB.standards.push({ id: uid(), code, desc: ['IUPAC nomenclature of alkanes', 'Functional groups', 'Formal charge'][i] }); });
  DB.labels.push({ id: uid(), name: 'Org Chem', color: '#0f8b82' });
  const qtxt = `1. What is the IUPAC name of CH3CH2CH2CH3?\nA. Propane\nB. Butane\nC. Isobutane\nD. Pentane\nANSWER: B\nSTANDARD: OC-NOM\n\n2. Which functional group is present in ethanol?\nA. Carbonyl\nB. Hydroxyl\nC. Carboxyl\nD. Amino\nANSWER: B\nSTANDARD: OC-FG\n\n3. What is the formal charge on nitrogen in NH4+?\nA. -1\nB. 0\nC. +1\nD. +2\nANSWER: C\nSTANDARD: OC-CHG\n\n4. How many carbons are in the parent chain of 2-methylpentane?\nA. 4\nB. 5\nC. 6\nD. 7\nANSWER: B\nSTANDARD: OC-NOM\n\n5. A ketone contains which group?\nA. C=O bonded to two carbons\nB. -COOH\nC. -OH\nD. -NH2\nANSWER: A\nSTANDARD: OC-FG\n\n6. Oxygen with three bonds and one lone pair has a formal charge of:\nA. -1\nB. 0\nC. +1\nD. +2\nANSWER: C\nSTANDARD: OC-CHG\n\n7. Alkanes contain only single C–C bonds.\nA. True\nB. False\nANSWER: A\n\n8. Which is the correct name of (CH3)3CCH2CH3?\nA. 2,2-dimethylbutane\nB. 3,3-dimethylbutane\nC. Hexane\nD. 2-ethylpropane\nANSWER: A\nSTANDARD: OC-NOM\n\n9. Esters are formed from a carboxylic acid and:\nA. An amine\nB. An alcohol\nC. An aldehyde\nD. An alkane\nANSWER: B\nSTANDARD: OC-FG\n\n10. The carbon in CH3+ carries a formal charge of:\nA. -1\nB. 0\nC. +1\nD. +2\nANSWER: C\nSTANDARD: OC-CHG`;
  const a = newAssignment({ name: 'Org Chem Quiz 1 (sample)', nQ: 0 }); a.questions = []; a.classIds = [c.id]; a.labelIds = [DB.labels[0].id];
  DB.assignments.push(a); applyParsed(a, parseQuiz(qtxt).qs, 'append');
  const ss = studentsInClass(c.id);
  ss.forEach((s, i) => {
    const ability = 0.35 + (i / ss.length) * 0.6;
    const answers = a.questions.map((q, qi) => { const nb = qLabels(q).length; const hard = [0.1, 0, 0.25, 0.2, 0.05, 0.3, 0, 0.15, 0.1, 0.2][qi]; return Math.random() < ability - hard + 0.2 ? [q.key[0]] : [Math.floor(Math.random() * nb)]; });
    DB.responses.push({ id: uid(), assignmentId: a.id, versionId: 'v1', studentId: s.id, rawId: s.sid, answers, scannedAt: Date.now() - (ss.length - i) * 60000, source: 'sample', flags: [] });
  });
  save(); render(); toast('Sample class, quiz and responses added');
};
