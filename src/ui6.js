'use strict';
/* ============ UI part 6: settings, transfer, help, boot ============ */
const KWIZ_VERSION = '1.0.0';
function settingsDialog(sec) {
  const S = DB.settings;
  const secs = [['profile', 'Your Profile'], ['defaults', 'Printing Defaults'], ['labels', 'Assignment Labels'], ['bands', 'Grade Bands'], ['scanning', 'Scanning'], ['sounds', 'Sounds'], ['transfer', 'Grade Transfer'], ['standards', 'Standards'], ['data', 'Backup & Data'], ['about', 'About Iskor'], ['ack', 'Acknowledgements'], ['refs', 'References'], ['privacy', 'Privacy Policy']];
  const body = {
    profile: () => `<h2>Account Profile</h2><label class="field"><span>Your name (shown on Home)</span><input id="sT" value="${esc(S.teacher)}"></label><label class="field"><span>School</span><input id="sSc" value="${esc(S.school)}"></label><p class="small muted">Iskor has no online account: everything stays on this computer.</p>`,
    defaults: () => `<h2>Printing Defaults</h2><div class="row"><label class="field"><span>Paper</span><select id="sP">${Object.keys(PAPER).map(k => `<option value="${k}" ${S.paper === k ? 'selected' : ''}>${k === 'Long' ? 'Long (8.5×13)' : k}</option>`).join('')}</select></label><label class="field"><span>Student ID digits</span><select id="sD">${[4, 5, 6, 7, 8, 9, 10].map(n => `<option ${S.idDigits === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <p class="small muted">Student IDs are matched ignoring leading zeros, so a 6-digit ID bubbled on a 7-digit grid as 0350144 still matches 350144.</p>`,
    labels: () => `<h2>Assignment Labels</h2><div class="ctrl"><input class="inp" id="lN" placeholder="New label"><input type="color" id="lC" value="#0f8b82"><button class="btn sm" id="lAdd">Add</button></div>
      ${DB.labels.map(l => `<div class="switch"><span><span class="lbl" style="background:${l.color};margin:0">${esc(l.name)}</span></span><a class="small" data-lbdel="${l.id}">delete</a></div>`).join('') || '<p class="muted small">No labels yet.</p>'}`,
    bands: () => `<h2>Grade Bands</h2><label class="field"><span>Band set name</span><input id="bN" value="${esc(S.bandName)}"></label>
      <table class="t"><thead><tr><th>Name</th><th>Abbr.</th><th>Min %</th><th>Color</th><th></th></tr></thead><tbody>${bands().map((b, i) => `<tr><td><input class="inp bName" data-i="${i}" value="${esc(b.name)}"></td><td><input class="inp bAbbr" data-i="${i}" value="${esc(b.abbr)}" style="width:60px"></td><td><input class="inp bMin" data-i="${i}" type="number" value="${b.min}" style="width:70px"></td><td><input type="color" class="bCol" data-i="${i}" value="${b.color}"></td><td><a class="small" data-bdel="${i}">remove</a></td></tr>`).join('')}</tbody></table>
      <div class="ctrl"><button class="btn ghost sm" id="bAdd">+ Add band</button><button class="btn ghost sm" id="bPH">Use PH grading (DepEd-style)</button></div>`,
    scanning: () => `<h2>Scanning</h2><label class="field"><span>Select camera</span><select id="sCam"><option value="">Any camera</option></select></label>
      <label class="switch"><span>Camera is facing me (mirror preview)</span><input type="checkbox" id="sFM" ${S.facingMe ? 'checked' : ''}></label>
      <label class="switch"><span>Pause camera by default (press Start to scan)</span><input type="checkbox" id="sPD" ${S.pauseDefault ? 'checked' : ''}></label>
      <label class="switch"><span>Verify questions that are blank or have extra answers bubbled</span><input type="checkbox" id="sV" ${S.verify ? 'checked' : ''}></label>
      <label class="switch"><span>Save an image of each scanned paper (for review)</span><input type="checkbox" id="sSI" ${S.saveImages !== false ? 'checked' : ''}></label>
      <p class="small muted">Tips: good light, no strong shadows, hold the paper flat with all four corner squares visible. A phone or document camera works too — upload the photos under Scan → Scan image files.</p>`,
    sounds: () => `<h2>Sounds</h2><label class="switch"><span>Enable sound while scanning</span><input type="checkbox" id="sSo" ${S.sound ? 'checked' : ''}></label>
      <label class="switch"><span>Use custom sound ${S.customSound ? '(loaded)' : ''}</span><input type="checkbox" id="sCu" ${S.customSound ? 'checked' : ''}></label>
      <div class="ctrl"><label class="btn ghost sm">Upload new sound<input type="file" id="sUp" accept=".wav,.mp3,.m4a,.aac,audio/*" hidden></label><button class="btn ghost sm" id="sPrev">▶ Preview sound</button></div><p class="small muted">Max file size 100 KB. Allowed: wav, mp3, m4a, aac.</p>`,
    transfer: () => `<h2>Grade Transfer</h2><p>Iskor works offline, so grades are transferred by copy-paste or file: open <b>Transfer Grades</b> to copy a class's scores into Excel / Google Sheets / your LMS gradebook, or download CSV.</p><button class="btn" data-go="#/transfer" data-act="close">Open Transfer Grades</button>`,
    standards: () => `<h2>Standards</h2><p class="small muted">Your own standards or learning objectives. Tag questions with them (Keys → Show Standards) to get standards reports.</p>
      <div class="ctrl"><input class="inp" id="stC" placeholder="Code (e.g. OC-NOM)" style="width:150px"><input class="inp" id="stD" placeholder="Description" style="flex:1"><button class="btn sm" id="stAdd">+ Add standard</button></div>
      <div class="ctrl"><label class="btn ghost sm">${ic('up', 15)}Import CSV (Code, Description)<input type="file" id="stImp" accept=".csv,.tsv,.txt" hidden></label></div>
      ${DB.standards.map(s => `<div class="switch"><span><b>${esc(s.code)}</b> ${esc(s.desc)}</span><a class="small" data-stdel="${s.id}">delete</a></div>`).join('') || '<p class="muted small">No personal standards yet.</p>'}`,
    data: () => `<h2>Backup & Data</h2><p class="small muted">All data lives in this browser's storage for this file. Back up before clearing browser data or moving computers.</p>
      <div class="ctrl"><button class="btn" data-act="backup">${ic('dl', 16)}Download backup (.json)</button><label class="btn ghost">${ic('up', 16)}Restore from backup<input type="file" id="dR" accept=".json" hidden></label></div>
      <div class="ctrl"><button class="btn ghost" data-act="sample">Load sample data</button><button class="btn red" id="dWipe">Erase all data</button></div>
      <p class="small muted">${DB.assignments.length} assignments · ${DB.students.length} students · ${DB.responses.length} responses · ${Object.keys(DB.forms).length} registered form codes</p>`,
    about: aboutHTML, ack: ackHTML, refs: refsHTML, privacy: privacyHTML
  };
  const draw = () => {
    $('#setB').innerHTML = body[sec]();
    $$('.setnav a').forEach(a => a.classList.toggle('on', a.dataset.s === sec));
    $$('[data-set]').forEach(b => b.onclick = () => { sec = b.dataset.set; draw(); $('#setB').scrollTop = 0; });
    const on = (id, ev, f) => { const e = $('#' + id); if (e) e[ev] = f; };
    on('sT', 'onchange', e => { S.teacher = e.target.value; save(); $('.avatar').textContent = initials(); });
    on('sSc', 'onchange', e => { S.school = e.target.value; save(); });
    on('sP', 'onchange', e => { S.paper = e.target.value; save(); }); on('sD', 'onchange', e => { S.idDigits = +e.target.value; save(); });
    on('lAdd', 'onclick', () => { const n = $('#lN').value.trim(); if (n) { DB.labels.push({ id: uid(), name: n, color: $('#lC').value }); save(); draw(); } });
    $$('[data-lbdel]').forEach(a => a.onclick = () => { const id = a.dataset.lbdel; DB.labels = DB.labels.filter(l => l.id !== id); DB.assignments.forEach(x => x.labelIds = (x.labelIds || []).filter(l => l !== id)); save(); draw(); });
    on('bN', 'onchange', e => { S.bandName = e.target.value; save(); });
    const bs = bands(); const setB = () => { S.bands = bs; save(); };
    $$('.bName').forEach(i => i.onchange = () => { bs[+i.dataset.i].name = i.value; setB(); });
    $$('.bAbbr').forEach(i => i.onchange = () => { bs[+i.dataset.i].abbr = i.value; setB(); });
    $$('.bMin').forEach(i => i.onchange = () => { bs[+i.dataset.i].min = +i.value; setB(); draw(); });
    $$('.bCol').forEach(i => i.onchange = () => { bs[+i.dataset.i].color = i.value; setB(); });
    $$('[data-bdel]').forEach(a => a.onclick = () => { if (bs.length > 1) { bs.splice(+a.dataset.bdel, 1); if (!bs.some(b => b.min <= 0)) bs[bs.length - 1].min = 0; setB(); draw(); } });
    on('bAdd', 'onclick', () => { bs.push({ name: 'New band', abbr: 'N', min: 50, color: '#90caf9' }); setB(); draw(); });
    on('bPH', 'onclick', () => { S.bands = [{ name: 'Outstanding', abbr: 'O', min: 90, color: '#9ccc65' }, { name: 'Very Satisfactory', abbr: 'VS', min: 85, color: '#c5e1a5' }, { name: 'Satisfactory', abbr: 'S', min: 80, color: '#fff59d' }, { name: 'Fairly Satisfactory', abbr: 'FS', min: 75, color: '#ffcc80' }, { name: 'Did Not Meet Expectations', abbr: 'DNME', min: 0, color: '#ef9a9a' }]; S.bandName = 'DepEd descriptors'; save(); draw(); });
    if (sec === 'scanning' && navigator.mediaDevices?.enumerateDevices) navigator.mediaDevices.enumerateDevices().then(ds => { const s = $('#sCam'); if (!s) return; ds.filter(d => d.kind === 'videoinput').forEach((d, i) => s.insertAdjacentHTML('beforeend', `<option value="${d.deviceId}" ${S.cameraId === d.deviceId ? 'selected' : ''}>${esc(d.label || 'Camera ' + (i + 1))}</option>`)); });
    on('sCam', 'onchange', e => { S.cameraId = e.target.value; save(); });
    on('sFM', 'onchange', e => { S.facingMe = e.target.checked; save(); }); on('sPD', 'onchange', e => { S.pauseDefault = e.target.checked; save(); });
    on('sV', 'onchange', e => { S.verify = e.target.checked; save(); }); on('sSI', 'onchange', e => { S.saveImages = e.target.checked; save(); });
    on('sSo', 'onchange', e => { S.sound = e.target.checked; save(); });
    on('sCu', 'onchange', e => { if (!e.target.checked) { S.customSound = null; save(); draw(); } else if (!S.customSound) { toast('Upload a sound file first'); e.target.checked = false; } });
    on('sUp', 'onchange', async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 102400) return toast('Sound file must be 100 KB or smaller'); const rd = new FileReader(); rd.onload = () => { S.customSound = rd.result; save(); draw(); toast('Custom sound saved'); }; rd.readAsDataURL(f); });
    on('sPrev', 'onclick', () => { const was = S.sound; S.sound = true; beep(true); S.sound = was; });
    on('stAdd', 'onclick', () => { const c = $('#stC').value.trim(); if (c) { DB.standards.push({ id: uid(), code: c, desc: $('#stD').value.trim() }); save(); draw(); } });
    on('stImp', 'onchange', async e => {
      const f = e.target.files[0]; if (!f) return; let n = 0, u = 0;
      parseCSV(await f.text()).forEach(r => {
        const code = (r[0] || '').trim(), desc = (r[1] || '').trim(); if (!code || /^code$/i.test(code)) return;
        const ex = DB.standards.find(x => x.code.toLowerCase() === code.toLowerCase());
        if (ex) { if (desc) ex.desc = desc; u++; } else { DB.standards.push({ id: uid(), code, desc }); n++; }
      });
      save(); draw(); toast(`Standards: ${n} added, ${u} updated`);
    });
    $$('[data-stdel]').forEach(a => a.onclick = () => { const id = a.dataset.stdel; DB.standards = DB.standards.filter(s => s.id !== id); DB.assignments.forEach(x => x.questions.forEach(q => q.standardIds = (q.standardIds || []).filter(s => s !== id))); save(); draw(); });
    on('dR', 'onchange', async e => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (!d.v || !Array.isArray(d.assignments)) throw new Error('not a Iskor backup'); confirmBox('Replace ALL current data with this backup?', () => { DB = Object.assign(defaultDB(), d); DB.settings = Object.assign(defaultDB().settings, d.settings || {}); for (const k in _layoutCache) delete _layoutCache[k]; save(); render(); toast('Backup restored'); }, 'Restore', false); } catch (er) { toast('Could not read backup: ' + er.message); } });
    on('dWipe', 'onclick', () => confirmBox('Erase every class, student, assignment, response and printed-form code? Printed forms will stop scanning. This cannot be undone.', () => { DB = defaultDB(); for (const k in _layoutCache) delete _layoutCache[k]; save(); go('#/home'); toast('All data erased'); }, 'Erase everything'));
  };
  modal(`${dlgHead('Settings')}<div class="setgrid"><div class="setnav">${secs.map(([k, t]) => `<a data-s="${k}">${t}</a>`).join('')}</div><div class="setbody" id="setB"></div></div><div class="df"><button class="btn" data-act="close">Done</button></div>`, 'mid');
  $$('.setnav a').forEach(a => a.onclick = () => { sec = a.dataset.s; draw(); });
  draw();
  UI.onClose = () => render();
}

/* ---------- Transfer grades ---------- */
function vTransfer(v) {
  const st = UI.st; st.tClass = st.tClass ?? (DB.classes[0]?.id || '');
  st.tSel = st.tSel || new Set(); st.tVal = st.tVal || 'pct';
  const as = DB.assignments.filter(a => a.status === 'active' && (!st.tClass || !(a.classIds || []).length || a.classIds.includes(st.tClass)));
  const chosen = as.filter(a => st.tSel.has(a.id)); const use = chosen.length ? chosen : as;
  const studs = st.tClass ? studentsInClass(st.tClass) : DB.students.slice().sort((x, y) => x.name.localeCompare(y.name));
  const val = (a, s) => { const r = DB.responses.find(x => x.assignmentId === a.id && x.studentId === s.id); if (!r) return ''; const sc = scoreResponse(a, r); return st.tVal === 'pct' ? round(sc.pct, 1) : st.tVal === 'pts' ? sc.pts : bandFor(sc.pct).abbr; };
  const rows = [['Student', 'ID', ...use.map(a => a.name)], ...studs.map(s => [s.name, s.sid, ...use.map(a => val(a, s))])];
  UI.tRows = rows;
  v.innerHTML = `<div class="page"><h1>${ic('wand', 26)} Transfer Grades</h1><p class="muted" style="margin-top:-8px">Copy scores into Excel, Google Sheets, or your school's online gradebook. Rows follow the class roster order.</p>
   <div class="card"><div class="row"><label class="field"><span>Class</span><select id="tC"><option value="">All students</option>${DB.classes.map(c => `<option value="${c.id}" ${st.tClass === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
   <label class="field"><span>Value</span><select id="tV"><option value="pct" ${st.tVal === 'pct' ? 'selected' : ''}>Percent</option><option value="pts" ${st.tVal === 'pts' ? 'selected' : ''}>Points</option><option value="band" ${st.tVal === 'band' ? 'selected' : ''}>Performance band</option></select></label></div>
   <div class="field"><span>Assignments (none ticked = all)</span><div>${as.map(a => `<label style="margin-right:14px;display:inline-block"><input type="checkbox" class="tA" value="${a.id}" ${st.tSel.has(a.id) ? 'checked' : ''}> ${esc(a.name)}</label>`).join('') || '<span class="muted small">No assignments</span>'}</div></div>
   <div class="ctrl"><button class="btn" data-act="tCopy">${ic('copy', 16)}Copy scores only (paste into a gradebook column)</button><button class="btn ghost" data-act="tCopyAll">Copy table with names</button><button class="btn ghost" data-act="tCSV">${ic('dl', 16)}CSV</button><button class="btn ghost" data-act="tXLS">${ic('dl', 16)}Excel</button></div></div>
   <div class="card" style="margin-top:14px;overflow:auto"><table class="t">${rows.map((r, i) => `<tr>${r.map(c => i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`).join('')}</tr>`).join('')}</table></div></div>`;
  $('#tC').onchange = e => { st.tClass = e.target.value; render(); }; $('#tV').onchange = e => { st.tVal = e.target.value; render(); };
  $$('.tA').forEach(c => c.onchange = () => { c.checked ? st.tSel.add(c.value) : st.tSel.delete(c.value); render(); });
}
const copyText = async t => { try { await navigator.clipboard.writeText(t); toast('Copied — paste into your gradebook'); } catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('Copied'); } };
ACT.tCopy = () => copyText(UI.tRows.slice(1).map(r => r.slice(2).join('\t')).join('\n'));
ACT.tCopyAll = () => copyText(UI.tRows.map(r => r.join('\t')).join('\n'));
ACT.tCSV = () => download('grades.csv', toCSV(UI.tRows), 'text/csv');
ACT.tXLS = () => downloadXLS('grades.xls', UI.tRows);

/* ---------- Help ---------- */
ACT.aboutApp = el => { closeModal(); settingsDialog(el.dataset.s || 'about'); };
function helpDialog() {
  modal(`${dlgHead('How Iskor works')}<div class="db" style="line-height:1.6">
    <ol>
      <li><b>Add students</b>: Classes → New, then add or import students (Name, numeric ID).</li>
      <li><b>Create an assignment</b>: New → Multiple-Question, or <b>Quiz Builder</b> to paste a whole test (CSV or text) with the answers.</li>
      <li><b>Set the key</b> in the Keys tab: click bubbles, paste a key string (Bulk edit), or <i>Scan Key with Camera</i>.</li>
      <li><b>Print</b>:
        <ul><li><b>Print Forms</b>: compact bubble answer sheets (1–4 per page, generic 20/50/100 or tied to an assignment; pre-filled per student if you pick a class).</li>
        <li><b>Print Quiz (scannable)</b>: the whole quiz with a bubble beside every choice. No separate answer sheet; every page is scannable.</li>
        <li><b>Worksheet + answer sheet</b>: reusable question booklet followed by an answer sheet.</li></ul></li>
      <li><b>Scan</b> with the webcam (camera icon) or upload photos/scans. Each sheet is identified by the code in its top and bottom bubble rows, so any mix of assignments, versions and pages can be scanned in one go.</li>
      <li><b>Review</b> responses, fix marks, and read the reports: score graph, item analysis, distractor analysis, KR-20 reliability, standards.</li>
      <li><b>Transfer grades</b> by copy-paste or CSV/Excel.</li>
    </ol>
    <h3>How a sheet is identified</h3>
    <div style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px;align-items:start">
      <div style="background:#fff;border:1px solid var(--line);border-radius:10px;padding:6px">${iskorCodeDiagram()}</div>
      <ol class="small" style="margin:0;padding-left:18px;line-height:1.55">
        <li><b style="color:#ff7a59">Corner bullseyes</b>: Iskor finds the four squares first and straightens the page, even when it's tilted.</li>
        <li><b style="color:#0f8b82">Iskor code, top row</b>: 14 pre-filled bubbles on the line between the top corners. Filled = 1, empty = 0.</li>
        <li><b style="color:#0f8b82">Iskor code, bottom row</b>: 14 more. Together: which assignment, version and page (and for roster quizzes, which student), plus a check value so a smudge can't be mistaken for another sheet.</li>
        <li><b style="color:#c98a00">Student ID</b>: one digit per column (rows on quiz pages). Pre-filled when printed for a class.</li>
        <li><b style="color:#5b55c9">Answers</b>: read only after the code says which layout this is.</li>
      </ol></div>
    <h3>Sample files to try</h3><p class="small" style="margin-top:0">Example files in the formats Iskor imports:</p>
    <div class="ctrl">${Object.keys(SAMPLE_FILES).map(f => `<button class="btn ghost sm" data-act="sampleFile" data-f="${esc(f)}">${ic('dl', 14)}${esc(f.replace(/^\d+ - /, ''))}</button>`).join('')}</div>
    <p class="small muted">Students → Import for the rosters · Quiz Builder → Open CSV / TXT file for the quizzes · Settings → Standards → Import CSV for the standards list.</p>
    <h3>The Iskor code</h3><p class="small">The four bullseye squares let Iskor find and straighten the page. The 28 bubbles on the top and bottom lines between the squares are pre-filled in a binary pattern: a 20-bit form code plus an 8-bit checksum. The code tells Iskor the assignment, version, page (and, for roster-printed quizzes, the student), and where every bubble is. Don't write on the corner squares or the code bubbles.</p>
    <h3>Pencil tips</h3><p class="small">Fill bubbles completely and darkly. Erase cleanly; a light leftover mark next to a dark one is ignored, but two dark marks count as a double answer.</p>
    <p class="small center muted" style="margin-top:18px">Iskor ${KWIZ_VERSION} · Developed by ${DEV.short} · <a data-act="aboutApp" data-s="about">About</a> · <a data-act="aboutApp" data-s="ack">Acknowledgements</a> · <a data-act="aboutApp" data-s="refs">References</a> · <a data-act="aboutApp" data-s="privacy">Privacy Policy</a><br><b style="color:#0f8b82">Mabuhay ang mga Guro!</b></p>
  </div><div class="df"><button class="btn" data-act="close">Got it</button></div>`, 'wide');
}

/* ---------- boot ---------- */
(async function boot() {
  await loadDB();
  shell();
  window.addEventListener('hashchange', render);
  window.addEventListener('afterprint', () => { $('#printArea').innerHTML = ''; });
  render();
  window.addEventListener('beforeunload', () => { clearTimeout(_saveT); Store.set('db', DB); });
})();
