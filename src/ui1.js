'use strict';
/* ============ UI part 1: shell, router, helpers, home, assignments, keys ============ */
const IC = {
  home: ['M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z', 'M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z'],
  doc: ['M9 3.5h6v3H9zM9 5H6.5A1.5 1.5 0 0 0 5 6.5v13A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 17.5 5H15M8.5 13.5l2.3 2.3 4.7-4.8', 'M5 6.5h14v13H5z'],
  docadd: ['M9 3.5h6v3H9zM9 5H6.5A1.5 1.5 0 0 0 5 6.5v13A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 17.5 5H15M12 10.5v7M8.5 14h7', 'M5 6.5h14v13H5z'],
  board: ['M12 5.5a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM5.8 8a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM18.2 8a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM7.5 20v-1.2a4.5 4.5 0 0 1 9 0V20M2.5 19.5v-.8a3.4 3.4 0 0 1 4.2-3.3M21.5 19.5v-.8a3.4 3.4 0 0 0-4.2-3.3', 'M12 5.5a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM7.5 20v-1.2a4.5 4.5 0 0 1 9 0V20z'],
  person: ['M3.5 5.5h17a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM8.5 8.7a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM5.5 16a3 3 0 0 1 6 0M14.5 10h4M14.5 13.5h3', 'M8.5 8.7a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM5.5 16a3 3 0 0 1 6 0z'],
  people: 'M9 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM2.5 20v-2a6.5 6.5 0 0 1 13 0v2M16 4.2a3 3 0 0 1 0 5.6M18 13.5a6 6 0 0 1 3.5 5V20',
  chart: ['M4 4v16h16M7 15.5l4-4.5 3 3 5.5-6.5M16.5 7.5h3v3', 'M4 20v-4.5l3 0 4-4.5 3 3 5.5-6.5V20z'],
  print: ['M7 9V3.5h10V9M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6.5H7zM17.5 11.5h.01', 'M3 11a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  cam: ['M4 8.5V5a1 1 0 0 1 1-1h3.5M15.5 4H19a1 1 0 0 1 1 1v3.5M20 15.5V19a1 1 0 0 1-1 1h-3.5M8.5 20H5a1 1 0 0 1-1-1v-3.5M2.5 12h19M9 6.8a2.2 2.2 0 1 1 0 4.4M15 12.8a2.2 2.2 0 1 1 0 4.4', 'M9 6.8a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4zM15 12.8a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4z'],
  wand: ['M21 3L10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z', 'M21 3l-6.5 18-4-7.5L3 9.5z'],
  gear: ['M4 7h9.5M18.5 7H20M4 17h3.5M12.5 17H20M16 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM10 14.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z', 'M16 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM10 14.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z'],
  plus: 'M12 5v14M5 12h14', dl: 'M12 4v11M7 10l5 5 5-5M5 20h14', up: 'M12 20V9M7 14l5-5 5 5M5 4h14',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L21 21', x: 'M6 6l12 12M18 6L6 18',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', archive: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4', edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z', pencil: 'M15 4l5 5L9 20H4v-5zM13 6l5 5',
  clip: 'M20 11.5l-8.5 8.5a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L9.2 17.7a1.7 1.7 0 0 1-2.4-2.4L14.5 7.6',
  sliders: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4', play: 'M7 4l13 8-13 8z', pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
  help: ['M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zM9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.5M12 16.8h.01', 'M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19z'], tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
  copy: ['M4.5 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM7.5 7.5h.01M7.5 11.5h.01M7.5 15.5h.01M10.5 7.5h2M10.5 11.5h2M10.5 15.5h2M19.5 7.5l2 2-5.5 5.5H14v-2z', 'M4.5 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z'], shuffle: 'M3 7h4l10 10h4M17 13l4 4-4 4M3 17h4l3-3M14 10l3-3h4M17 3l4 4-4 4', check: 'M4 12l5 5L20 6',
  book: ['M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3M8 7.5h7M8 11h5', 'M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5z'], db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'
};
const ic = (n, s = 20) => { const v = IC[n], d = Array.isArray(v) ? v[0] : v, f = Array.isArray(v) ? v[1] : null;
  return `<svg class="i" style="width:${s}px;height:${s}px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${f ? `<path d="${f}" fill="currentColor" stroke="none" opacity=".22"/>` : ''}<path d="${d}"/></svg>`; };
const LOGO = `<svg viewBox="0 0 40 40" width="30" height="30"><rect x="3" y="3" width="9" height="9" fill="#fff"/><rect x="5.2" y="5.2" width="4.6" height="4.6" fill="#0b2e2d"/><rect x="6.6" y="6.6" width="1.8" height="1.8" fill="#fff"/><circle cx="18" cy="8" r="3.3" fill="#ff7a59"/><circle cx="27" cy="8" r="3.3" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="12" cy="20" r="3.3" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="21" cy="20" r="3.3" fill="#5eead4"/><circle cx="30" cy="20" r="3.3" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="12" cy="31" r="3.3" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="21" cy="31" r="3.3" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="30" cy="31" r="3.3" fill="#ff7a59"/></svg>`;

const UI = { st: { aFilter: 'active', aLabel: '', aSearch: '', sel: new Set(), showStd: false, details: false, rep: 'score', grep: 'aover', expand: -1, keyVer: 'v1', sSearch: '', sClass: '', rFilter: 'in', rClass: '' } };

/* ---------- toast / modal / confirm ---------- */
function toast(msg, ms = 2600) { const d = document.createElement('div'); d.textContent = msg; $('#toast').appendChild(d); setTimeout(() => d.remove(), ms); }
function modal(html, cls = '') {
  $('#modal').innerHTML = `<div class="bk"><div class="dlg ${cls}">${html}</div></div>`;
  const bk = $('#modal .bk'); bk.addEventListener('mousedown', e => { if (e.target === bk) closeModal(); });
  const f = $('#modal input:not([type=checkbox]):not([type=file])'); if (f) setTimeout(() => f.focus(), 30);
}
function closeModal() { $('#modal').innerHTML = ''; if (UI.onClose) { const f = UI.onClose; UI.onClose = null; f(); } }
const dlgHead = t => `<div class="dh"><h2>${t}</h2><button class="x" data-act="close">${ic('x', 16)}</button></div>`;
function confirmBox(msg, onYes, yes = 'Delete', red = true) {
  modal(`${dlgHead('Are you sure?')}<div class="db"><p>${msg}</p></div><div class="df"><button class="btn ghost" data-act="close">Cancel</button><button class="btn ${red ? 'red' : ''}" id="cfy">${yes}</button></div>`);
  $('#cfy').onclick = () => { closeModal(); onYes(); };
}
function menu(btn, items) {
  $$('.menu').forEach(m => m.remove());
  const m = document.createElement('div'); m.className = 'menu';
  m.innerHTML = items.map((it, i) => `<a data-i="${i}">${it[0]}</a>`).join('');
  btn.style.position = 'relative'; btn.appendChild(m);
  m.addEventListener('click', e => { e.stopPropagation(); const a = e.target.closest('a'); if (!a) return; m.remove(); items[+a.dataset.i][1](); });
  setTimeout(() => document.addEventListener('click', () => m.remove(), { once: true }), 0);
}
const normSid = s => String(s ?? '').replace(/\D/g, '').replace(/^0+/, '');
const findStudentBySid = sid => { const n = normSid(sid); return n ? DB.students.find(s => normSid(s.sid) === n) : null; };
const labelChips = a => (a.labelIds || []).map(id => { const l = byId(DB.labels, id); return l ? `<span class="lbl" style="background:${l.color}">${esc(l.name)}</span>` : ''; }).join('');

/* ---------- router ---------- */
function route() {
  const h = location.hash.slice(2) || 'home';
  const [path, qs] = h.split('?'); const parts = path.split('/');
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  return { parts, q };
}
function go(h) { if (location.hash === h) render(); else location.hash = h; }
function render() {
  if (Scanner.active && !location.hash.startsWith('#/scan')) Scanner.stop();
  const { parts, q } = route(); const v = $('#view');
  const sec = parts[0] === 'a' ? 'a/' + parts[1] : parts[0];
  if (UI.lastSec !== sec) { UI.st.sel.clear(); UI.st.sSearch = ''; UI.lastSec = sec; }
  $$('.side a').forEach(a => a.classList.toggle('on', a.dataset.sec === parts[0] || (parts[0] === 'a' && a.dataset.sec === 'assignments') || (parts[0] === 'class' && a.dataset.sec === 'classes')));
  const views = { home: vHome, assignments: vAssignments, a: vAssignment, classes: vClasses, class: vClass, students: vStudents, reports: vReports, scan: vScan, transfer: vTransfer };
  (views[parts[0]] || vHome)(v, parts, q);
}

/* ---------- shell ---------- */
function shell() {
  document.body.insertAdjacentHTML('afterbegin', `
  <div id="app">
    <header class="top">
      <div class="brand" data-go="#/home"><div class="logo">${LOGO}</div><b class="wm">Isko<i>r</i><small>.app</small></b><span>print · scan · grade</span></div>
      <div class="tools">
        <button title="Print Forms" data-act="print">${ic('print', 22)}</button>
        <button title="Scan Forms" data-go="#/scan">${ic('cam', 22)}</button>
        <button title="Transfer Grades" data-go="#/transfer">${ic('wand', 22)}</button>
        <button title="Settings" data-act="settings">${ic('gear', 22)}</button>
        <div class="avatar" data-act="settings" title="Profile">${esc(initials())}</div>
      </div>
    </header>
    <nav class="side">
      <a data-go="#/home" data-sec="home" data-tip="Home">${ic('home', 22)}</a>
      <a data-go="#/assignments" data-sec="assignments" data-tip="Assignments">${ic('doc', 22)}</a>
      <a data-go="#/classes" data-sec="classes" data-tip="Classes">${ic('board', 22)}</a>
      <a data-go="#/students" data-sec="students" data-tip="Students">${ic('person', 22)}</a>
      <a data-go="#/reports" data-sec="reports" data-tip="Reports">${ic('chart', 22)}</a>
      <a data-go="#/scan" data-sec="scan" data-tip="Scan">${ic('cam', 22)}</a>
      <a data-act="quizBuilder" data-tip="Quiz Builder">${ic('copy', 22)}</a>
      <div class="sp"></div>
      <a data-act="help" data-tip="How Iskor works">${ic('help', 22)}</a>
      <div style="height:10px"></div>
    </nav>
    <main id="view"></main>
  </div><div id="modal"></div><div id="toast"></div><div id="printArea"></div><style id="pageStyle"></style>`);
}
function initials() { const t = DB.settings.teacher || 'Teacher'; return t.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase(); }

/* global click delegation */
const ACT = {};
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go); return; }
  const a = e.target.closest('[data-act]'); if (a && ACT[a.dataset.act]) { e.preventDefault(); ACT[a.dataset.act](a, e); }
});
ACT.close = () => closeModal();
ACT.print = () => printDialog({});
ACT.settings = () => settingsDialog('profile');
ACT.help = () => helpDialog();

/* ---------- home ---------- */
function vHome(v) {
  const name = DB.settings.teacher ? ', ' + esc(DB.settings.teacher.split(' ')[0]) : '';
  const tiles = [['Quiz Builder', 'copy', 'act:quizBuilder', 'Paste a test, get a key and a scannable quiz', 1], ['Scan Papers', 'cam', '#/scan', 'Webcam or photos — grades instantly', 1], ['New Assignment', 'docadd', 'act:newA', 'Exam, quiz or score-only task'],
    ['My Assignments', 'doc', '#/assignments', 'Keys, responses and reports'], ['Print Sheets', 'print', 'act:print', 'Bubble answer sheets, 1–4 per page'], ['Insights', 'chart', '#/reports', 'Item analysis, KR-20, standards'],
    ['Classes', 'board', '#/classes', 'Sections and rosters'], ['Students', 'person', '#/students', 'Names and ID numbers'], ['Send Grades', 'wand', '#/transfer', 'Copy to Excel, Sheets or your LMS']];
  const empty = !DB.assignments.length && !DB.students.length;
  v.innerHTML = `<div class="page"><h1>Magandang araw${name}!</h1><p class="muted" style="margin:-10px 0 18px">What are we grading today?</p>
  <div class="tiles">${tiles.map(([t, i, to, d, hero]) => `<div class="tile ${hero ? 'hero' : ''}" ${to.startsWith('act:') ? `data-act="${to.slice(4)}"` : `data-go="${to}"`}><div class="ib c${['c0','c1','c2','c3','c0','c1','c2','c3','c0'][tiles.findIndex(x => x[0] === t)].slice(1)}">${ic(i, 24)}</div><div><div class="tt">${t}</div><div class="td">${d}</div></div></div>`).join('')}</div>
  ${empty ? `<div class="note"><b>New here?</b> Start by adding a class and students, then create an assignment, print its answer sheets, and scan them with your webcam.
     <div style="margin-top:10px;display:flex;gap:8px"><button class="btn" data-act="sample">Load sample data</button><button class="btn ghost" data-act="help">How Iskor works</button></div></div>` : ''}
  <div class="note">${ic('db', 16)} Everything is saved on this computer only (no internet, no account). <a data-act="backup">Back up your data</a> regularly · ${DB.assignments.filter(a => a.status === 'active').length} assignments · ${DB.classes.length} classes · ${DB.students.length} students · ${DB.responses.length} scanned responses</div>
  <div class="small muted" style="margin-top:18px;max-width:1000px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center">Iskor ${KWIZ_VERSION} · Developed by <b>${DEV.short}</b>
    <a data-act="aboutApp" data-s="about">About</a><a data-act="aboutApp" data-s="ack">Acknowledgements</a><a data-act="aboutApp" data-s="refs">References</a><a data-act="aboutApp" data-s="privacy">Privacy Policy</a>
    <span style="margin-left:auto;color:#0f8b82;font-weight:800">Mabuhay ang mga Guro! 🍎</span></div></div>`;
}
ACT.backup = () => { download(`Iskor-backup-${todayISO()}.json`, JSON.stringify(DB), 'application/json'); toast('Backup downloaded'); };

/* ---------- assignments list ---------- */
function vAssignments(v) {
  const st = UI.st;
  const list = DB.assignments.filter(a => a.status === st.aFilter && (!st.aLabel || (a.labelIds || []).includes(st.aLabel)) && (!st.aSearch || a.name.toLowerCase().includes(st.aSearch.toLowerCase())))
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.created - a.created);
  const sel = [...st.sel].filter(id => list.some(a => a.id === id));
  v.innerHTML = `<div class="layout"><div class="lp">
    <div class="hd">Assignments</div>
    ${[['active', 'Current Assignments'], ['archived', 'Archive'], ['trash', 'Trash']].map(([k, t]) => `<a class="it ${st.aFilter === k ? 'on' : ''}" data-act="aFilter" data-k="${k}">${t}</a>`).join('')}
    <div class="hd" style="margin-top:14px">Filters</div>
    <div class="box"><label>Labels</label><select class="sel" style="width:100%" id="aLabel"><option value="">All</option>${DB.labels.map(l => `<option value="${l.id}" ${st.aLabel === l.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></div>
  </div><div class="content">
    <div class="bar"><span class="title">Assignments</span><button class="btn" data-act="newA">${ic('plus', 16)}New</button><span class="grow"></span>
      ${sel.length ? (st.aFilter === 'trash' ? `<button class="tb" data-act="aBulk" data-op="restore">${ic('up')}Restore</button><button class="tb" data-act="aBulk" data-op="purge">${ic('trash')}Delete forever</button>`
      : `<button class="tb" data-act="aBulk" data-op="label">${ic('tag')}Label</button><button class="tb" data-act="aBulk" data-op="${st.aFilter === 'archived' ? 'restore' : 'archive'}">${ic('archive')}${st.aFilter === 'archived' ? 'Unarchive' : 'Archive'}</button><button class="tb" data-act="aBulk" data-op="trash">${ic('trash')}Trash</button>`) : ''}
      <button class="tb" data-act="aDownload">${ic('dl')}Download</button></div>
    <div class="search">${ic('search', 18)}<input id="aSearch" placeholder="Search ${list.length} assignments" value="${esc(st.aSearch)}"></div>
    ${list.length ? `<table class="t"><thead><tr><th style="width:30px"><input type="checkbox" id="aAll" ${sel.length && sel.length === list.length ? 'checked' : ''}></th><th>Name</th><th>Type</th><th>Status</th><th class="num">Items</th><th class="num">Submitted</th><th class="num">Mean</th><th class="num">Date</th></tr></thead><tbody>
    ${list.map(a => {
      const rs = responsesFor(a.id), m = Stats.mean(rs.map(r => scoreResponse(a, r).pct)), ks = keyStatus(a);
      return `<tr class="cl" data-go="#/a/${a.id}/responses"><td data-stop><input type="checkbox" data-sel="${a.id}" ${st.sel.has(a.id) ? 'checked' : ''}></td>
      <td class="lnk">${esc(a.name)}${labelChips(a)}</td><td>${a.type === 'score' ? 'Score' : 'Exam'}</td>
      <td><span class="status ${ks === 'Ready' ? 'st-ready' : 'st-blank'}">${ks}</span></td><td class="num">${a.type === 'score' ? '–' : a.questions.length}</td><td class="num">${rs.length}</td><td class="num">${rs.length ? pctStr(m) : '–'}</td><td class="num">${fmtDate(a.date)}</td></tr>`;
    }).join('')}</tbody></table>` : `<div class="empty">${st.aFilter === 'active' ? 'No assignments yet. Click <b>New</b> to create one.' : 'Nothing here.'}</div>`}
  </div></div>`;
  $('#aLabel').onchange = e => { st.aLabel = e.target.value; render(); };
  const s = $('#aSearch'); s.oninput = () => { st.aSearch = s.value; const p = s.selectionStart; render(); const n = $('#aSearch'); n.focus(); n.setSelectionRange(p, p); };
  $$('[data-stop]').forEach(td => td.addEventListener('click', e => e.stopPropagation()));
  $$('[data-sel]').forEach(c => c.onchange = () => { c.checked ? st.sel.add(c.dataset.sel) : st.sel.delete(c.dataset.sel); render(); });
  const all = $('#aAll'); if (all) all.onchange = () => { list.forEach(a => all.checked ? st.sel.add(a.id) : st.sel.delete(a.id)); render(); };
}
ACT.aFilter = el => { UI.st.aFilter = el.dataset.k; UI.st.sel.clear(); render(); };
ACT.aBulk = el => {
  const ids = [...UI.st.sel], op = el.dataset.op;
  const apply = f => { ids.forEach(id => { const a = A(id); if (a) f(a); }); UI.st.sel.clear(); save(); render(); };
  if (op === 'archive') apply(a => a.status = 'archived');
  else if (op === 'trash') apply(a => a.status = 'trash');
  else if (op === 'restore') apply(a => a.status = 'active');
  else if (op === 'purge') confirmBox(`Permanently delete ${ids.length} assignment(s) and all their scanned responses? This cannot be undone.`, () => {
    DB.assignments = DB.assignments.filter(a => !ids.includes(a.id)); dropResponses(r => ids.includes(r.assignmentId));
    UI.st.sel.clear(); save(); render();
  });
  else if (op === 'label') {
    if (!DB.labels.length) { toast('Create labels first in Settings → Assignment Labels'); return settingsDialog('labels'); }
    menu(el, DB.labels.map(l => [`<span class="lbl" style="background:${l.color};margin:0 6px 0 0">&nbsp;</span>${esc(l.name)}`, () => apply(a => { a.labelIds = a.labelIds || []; if (!a.labelIds.includes(l.id)) a.labelIds.push(l.id); else a.labelIds = a.labelIds.filter(x => x !== l.id); })]));
  }
};
ACT.aDownload = el => menu(el, [['CSV', () => dlAssignments('csv')], ['Excel', () => dlAssignments('xls')]]);
function dlAssignments(fmt) {
  const rows = [['Name', 'Type', 'Status', 'Length', 'Turned In', 'Mean %', 'Date']];
  DB.assignments.filter(a => a.status === UI.st.aFilter).forEach(a => { const rs = responsesFor(a.id); rows.push([a.name, a.type, keyStatus(a), a.questions.length, rs.length, rs.length ? round(Stats.mean(rs.map(r => scoreResponse(a, r).pct))) : '', a.date]); });
  fmt === 'csv' ? download('assignments.csv', toCSV(rows), 'text/csv') : downloadXLS('assignments.xls', rows);
}

/* ---------- create / edit assignment ---------- */
ACT.newA = () => {
  modal(`${dlgHead('Create Assignment')}<div class="db"><p class="muted" style="margin-top:0">Select the type of assignment you would like to create.</p>
    <div class="choice" data-act="newA2" data-t="exam">${ic('print', 22)}<div style="flex:1"><b>Multiple-Question Assignment</b> <span class="pill">Most Popular</span><div class="small muted">Tests, quizzes and worksheets: multiple choice, multi-select, true/false and rubric questions</div></div>›</div>
    <div class="choice" data-act="quizBuilder">${ic('copy', 22)}<div style="flex:1"><b>Quiz Builder</b> <span class="pill">Paste CSV / text</span><div class="small muted">Paste a multiple-choice test; Iskor builds the key and a printable, fully scannable quiz</div></div>›</div>
    <div class="choice" data-act="newA2" data-t="score">${ic('edit', 22)}<div style="flex:1"><b>Credit / Score Assignment</b><div class="small muted">Record one score per student (labs, projects, essays) by bubbling the score on a form</div></div>›</div>
  </div><div class="df"></div>`);
};
ACT.newA2 = el => {
  const t = el.dataset.t;
  modal(`${dlgHead(t === 'exam' ? 'Create Multiple-Question Assignment' : 'Create Credit / Score Assignment')}<div class="db">
   <div class="field"><span>Assignment Name</span><input id="nName" placeholder="e.g. Organic Chemistry Quiz 1"></div>
   <div class="field"><span>Assignment Description (Optional)</span><input id="nDesc"></div>
   ${t === 'exam' ? `<div class="row"><label class="field"><span>Questions (1–100)</span><input id="nQ" type="number" min="1" max="100" value="10"></label>
     <label class="field"><span>Choices (2–10)</span><input id="nC" type="number" min="2" max="10" value="5"></label>
     <label class="field"><span>Points per Question</span><input id="nP" type="number" min="0" step="0.5" value="1"></label></div>`
    : `<label class="field"><span>Possible points</span><input id="nPos" type="number" min="1" max="999" value="100"></label>`}
   <div class="row"><label class="field"><span>Date</span><input id="nDate" type="date" value="${todayISO()}"></label>
   <label class="field"><span>Class (optional)</span><select id="nCls"><option value="">—</option>${DB.classes.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label></div>
  </div><div class="df"><button class="btn ghost" data-act="newA">← Back</button><button class="btn" id="nSave">Save</button></div>`);
  $('#nSave').onclick = () => {
    const name = $('#nName').value.trim(); if (!name) { $('#nName').focus(); return toast('Please enter a name'); }
    const a = newAssignment({ name, desc: $('#nDesc').value.trim(), type: t, date: $('#nDate').value, nQ: Math.min(100, Math.max(1, +($('#nQ')?.value || 10))), choices: Math.min(10, Math.max(2, +($('#nC')?.value || 5))), points: +($('#nP')?.value || 1), possible: Math.max(1, +($('#nPos')?.value || 100)) });
    a.classIds = $('#nCls').value ? [$('#nCls').value] : [];
    DB.assignments.push(a); save(); closeModal(); go(`#/a/${a.id}/keys`); toast('Assignment created — now set the answer key');
  };
};
function editDetails(a) {
  modal(`${dlgHead('Assignment Details')}<div class="db">
    <div class="field"><span>Name</span><input id="eName" value="${esc(a.name)}"></div>
    <div class="field"><span>Description</span><textarea id="eDesc" rows="2">${esc(a.desc)}</textarea></div>
    <div class="row"><label class="field"><span>Date</span><input id="eDate" type="date" value="${esc(a.date)}"></label>
    ${a.type === 'score' ? `<label class="field"><span>Possible points</span><input id="ePos" type="number" value="${a.possible}"></label>` : ''}</div>
    <div class="field"><span>Classes taking this assignment</span><div>${DB.classes.map(c => `<label style="margin-right:14px"><input type="checkbox" class="eCls" value="${c.id}" ${(a.classIds || []).includes(c.id) ? 'checked' : ''}> ${esc(c.name)}</label>`).join('') || '<span class="muted small">No classes yet</span>'}</div></div>
    <div class="field"><span>Labels</span><div>${DB.labels.map(l => `<label style="margin-right:14px"><input type="checkbox" class="eLbl" value="${l.id}" ${(a.labelIds || []).includes(l.id) ? 'checked' : ''}> <span class="lbl" style="background:${l.color};margin:0">${esc(l.name)}</span></label>`).join('') || '<span class="muted small">No labels — add them in Settings</span>'}</div></div>
  </div><div class="df"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="eSave">Save</button></div>`);
  $('#eSave').onclick = () => {
    a.name = $('#eName').value.trim() || a.name; a.desc = $('#eDesc').value; a.date = $('#eDate').value;
    if ($('#ePos')) a.possible = Math.max(1, +$('#ePos').value || a.possible);
    a.classIds = $$('.eCls').filter(c => c.checked).map(c => c.value); a.labelIds = $$('.eLbl').filter(c => c.checked).map(c => c.value);
    save(); closeModal(); render();
  };
}
function duplicateA(a) {
  const b = JSON.parse(JSON.stringify(a)); b.id = uid(); b.name = a.name + ' (copy)'; b.created = Date.now(); b.status = 'active';
  DB.assignments.push(b); save(); go(`#/a/${b.id}/keys`); toast('Assignment duplicated');
}

/* ---------- assignment page ---------- */
function fixVersions(a) {
  const n = a.questions.length;
  a.versions.forEach(v => {
    if (!v.map) return;
    v.map = v.map.filter(i => i < n); const have = new Set(v.map);
    for (let i = 0; i < n; i++) if (!have.has(i)) v.map.push(i);
  });
}
function vAssignment(v, parts, q) {
  const a = A(parts[1]); if (!a) { v.innerHTML = '<div class="empty">Assignment not found.</div>'; return; }
  fixVersions(a);
  const tab = parts[2] || 'responses';
  v.innerHTML = `<div style="display:flex;flex-direction:column;height:100%">
   <div class="hdr"><span class="chip" id="aMenu" style="cursor:pointer">${ic('doc', 16)} ${esc(a.name)} <small>(${round(totalPoints(a), 2)} pts)</small> ▾</span>${labelChips(a)}
    <span class="muted small" style="margin-left:6px">${fmtDate(a.date)}${a.status !== 'active' ? ' · <b>' + a.status + '</b>' : ''}</span><span style="flex:1"></span>
    <button class="btn ghost sm" data-act="printA" data-id="${a.id}">${ic('print', 16)}Print Forms</button>
    ${a.type === 'exam' ? `<button class="btn ghost sm" data-act="quizA" data-id="${a.id}">${ic('book', 16)}Print Quiz (scannable)</button><button class="btn ghost sm" data-act="wsA" data-id="${a.id}">${ic('doc', 16)}Worksheet + sheet</button>` : ''}
    <button class="btn sm" data-go="#/scan?a=${a.id}">${ic('cam', 16)}Scan</button></div>
   <div class="tabs">${a.type === 'exam' ? `<a data-go="#/a/${a.id}/keys" class="${tab === 'keys' ? 'on' : ''}">Answer Key</a>` : `<a data-go="#/a/${a.id}/keys" class="${tab === 'keys' ? 'on' : ''}">Setup</a>`}<a data-go="#/a/${a.id}/responses" class="${tab === 'responses' ? 'on' : ''}">Results</a><a data-go="#/a/${a.id}/reports" class="${tab === 'reports' ? 'on' : ''}">Insights</a></div>
   <div id="tabv" style="flex:1;min-height:0"></div></div>`;
  $('#aMenu').onclick = e => menu($('#aMenu'), [
    ['Edit details', () => editDetails(a)], ['Duplicate', () => duplicateA(a)],
    ['Print forms', () => printDialog({ aid: a.id })], ...(a.type === 'exam' ? [['Print scannable quiz', () => quizPrintDialog(a)], ['Print worksheet + answer sheet', () => worksheetDialog(a)], ['Paste / import questions', () => quizBuilder(a)], ['Scoring options', () => ACT.kScoring()]] : []),
    [a.status === 'archived' ? 'Unarchive' : 'Archive', () => { a.status = a.status === 'archived' ? 'active' : 'archived'; save(); render(); }],
    ['Move to trash', () => { a.status = 'trash'; save(); go('#/assignments'); toast('Moved to trash'); }]
  ]);
  const tv = $('#tabv');
  if (tab === 'keys') (a.type === 'score' ? vScoreSetup : vKeys)(tv, a);
  else if (tab === 'reports') vAReports(tv, a, parts[3] || UI.st.rep);
  else vResponses(tv, a);
}
ACT.printA = el => printDialog({ aid: el.dataset.id });
ACT.wsA = el => worksheetDialog(A(el.dataset.id));
ACT.quizA = el => quizPrintDialog(A(el.dataset.id));
ACT.kScoring = () => {
  const a = curA();
  modal(`${dlgHead('Scoring options')}<div class="db">
    <label class="field"><span>Wrong-answer penalty (guessing correction, Scantron-style)</span><select id="scP">${[[0, 'None'], [0.25, '−¼ of the question\'s points'], [1 / 3, '−⅓ of the question\'s points'], [0.5, '−½ of the question\'s points'], [1, '−1 × points (right minus wrong)']].map(([v, t]) => `<option value="${v}" ${Math.abs((+a.penalty || 0) - v) < 1e-6 ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <p class="small muted">Blank answers are never penalised. Totals never go below zero. Per-question options (bonus, give everyone credit, exclude) are in each question's ✎ editor.</p>
  </div><div class="df"><button class="btn" id="scOk">Save</button></div>`);
  $('#scOk').onclick = () => { a.penalty = +$('#scP').value; save(); closeModal(); render(); };
};

function vScoreSetup(tv, a) {
  tv.innerHTML = `<div class="page"><div class="card" style="max-width:640px"><h2>Credit / Score assignment</h2>
  <p class="muted">Students (or you) bubble a score from 0 to ${a.possible} on the printed form. Each scan records that score for the student identified by the ID bubbles.</p>
  <label class="field" style="max-width:220px"><span>Possible points</span><input id="pos" type="number" min="1" max="999" value="${a.possible}"></label>
  <button class="btn" data-act="printA" data-id="${a.id}">${ic('print', 16)}Print score forms</button></div></div>`;
  $('#pos').onchange = e => { a.possible = Math.max(1, Math.min(999, +e.target.value || 1)); save(); render(); };
}

/* ---------- keys tab ---------- */
function vKeys(tv, a) {
  const st = UI.st; if (!a.versions.some(v => v.id === st.keyVer)) st.keyVer = 'v1';
  const ver = a.versions.find(v => v.id === st.keyVer), isPrim = !ver.map;
  const map = versionMap(a, ver.id);
  const stdName = id => byId(DB.standards, id)?.code || '';
  const rows = map.map((qi, pos) => {
    const q = a.questions[qi], labs = qLabels(q), ex = isPrim && st.expand === qi;
    const bubs = labs.map((l, j) => `<span class="bub ${q.key.includes(j) ? 'on' : ''} ${isPrim && q.type !== 'rubric' ? '' : 'ro'}" ${isPrim && q.type !== 'rubric' ? `data-act="kTog" data-q="${qi}" data-j="${j}"` : ''}>${esc(l)}</span>`).join('');
    return `<tr class="keyrow"><td>${isPrim ? `<input type="checkbox" class="kSel" value="${qi}" ${st.sel.has('q' + qi) ? 'checked' : ''}>` : ''}</td>
      <td style="white-space:nowrap"><b>${pos + 1}.</b>${isPrim ? '' : ` <span class="muted small">(Q${qi + 1})</span>`}${q.mode && q.mode !== 'normal' ? ` <span class="tag">${{ bonus: 'bonus', credit: 'credit all', exclude: 'excluded' }[q.mode]}</span>` : ''}</td>
      <td style="white-space:nowrap">${q.type === 'rubric' ? `<span class="muted small">teacher-scored 0–${q.choices - 1} pts</span>` : bubs}</td>
      <td>${isPrim ? `<select class="sel kType" data-q="${qi}">${[['mc', 'Multiple Choice'], ['ms', 'Multiple Select'], ['tf', 'True / False'], ['rubric', 'Rubric (points)']].map(([k, t]) => `<option value="${k}" ${q.type === k ? 'selected' : ''}>${t}</option>`).join('')}</select>` : esc({ mc: 'Multiple Choice', ms: 'Multiple Select', tf: 'True / False', rubric: 'Rubric' }[q.type])}</td>
      <td>${isPrim && q.type !== 'tf' ? `<input class="inp kCh" data-q="${qi}" type="number" min="2" max="10" value="${q.choices}" style="width:56px" title="${q.type === 'rubric' ? 'Bubbles (0..n-1 points)' : 'Choices'}">` : (q.type === 'tf' ? '2' : q.choices)}</td>
      <td>${isPrim && q.type !== 'rubric' ? `<input class="inp kPts" data-q="${qi}" type="number" min="0" step="0.5" value="${q.points}" style="width:62px">` : qMax(q)}</td>
      ${st.showStd ? `<td>${(q.standardIds || []).map(s => `<span class="tag">${esc(stdName(s))}</span>`).join('')}${isPrim ? ` <a class="small" data-act="kStd" data-q="${qi}">+ edit</a>` : ''}</td>` : ''}
      <td class="right">${isPrim ? `<a data-act="kExp" data-q="${qi}" title="Question text, choices & image">${ic(q.text || q.image ? 'book' : 'pencil', 17)}</a>` : ''}</td></tr>
      ${ex ? `<tr class="qedit"><td></td><td colspan="${st.showStd ? 7 : 6}">
        <div class="field"><span>Question text (printed on worksheets)</span><textarea id="qText" data-q="${qi}">${esc(q.text)}</textarea></div>
        ${q.type !== 'rubric' ? `<div class="row" style="flex-wrap:wrap">${labs.map((l, j) => `<div class="field" style="min-width:200px"><span>Choice ${esc(l)}</span><textarea class="qCh inp" data-j="${j}" rows="2" ${q.type === 'tf' ? 'disabled placeholder="' + (j ? 'False' : 'True') + '"' : ''}>${esc(q.choiceTexts?.[j] || '')}</textarea>
          ${q.type === 'mc' || q.type === 'ms' ? `<div style="display:flex;align-items:center;gap:6px;margin-top:3px"><label class="small" style="cursor:pointer;color:var(--b1)">${ic('up', 13)} picture<input type="file" accept="image/*" class="qChImg" data-j="${j}" hidden></label>${q.choiceImages?.[j] ? `<img src="${q.choiceImages[j]}" style="max-height:44px;max-width:90px;border:1px solid #ddd;border-radius:4px"><a class="small" data-act="qChImgDel" data-q="${qi}" data-j="${j}">remove</a>` : ''}</div>` : ''}</div>`).join('')}</div>` : ''}
        <div class="ctrl"><label class="btn ghost sm">${ic('up', 15)}Add image<input type="file" accept="image/*" id="qImg" hidden></label>${q.image ? `<img src="${q.image}" style="max-height:70px;border:1px solid #ddd"><a data-act="qImgDel" data-q="${qi}" class="small">remove image</a>` : ''}
        ${q.type === 'ms' ? `<label class="small"><input type="checkbox" id="qPart" ${q.partial ? 'checked' : ''}> Partial credit</label>` : ''}
        <label class="small">Scoring: <select class="sel" id="qMode">${[['normal', 'Normal'], ['bonus', 'Bonus (not in total)'], ['credit', 'Give everyone credit'], ['exclude', 'Exclude from score']].map(([k, t]) => `<option value="${k}" ${(q.mode || 'normal') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <span class="grow"></span><button class="btn sm" data-act="kExp" data-q="-1">Done</button></div></td></tr>` : ''}`;
  }).join('');
  tv.innerHTML = `<div class="layout"><div class="lp">
    <div style="padding:0 12px"><div class="scancard" data-go="#/scan?key=${a.id}"><div class="ib">${ic('cam', 22)}</div><div><b>Scan the key</b><small>Bubble a sheet with the right answers</small></div></div></div>
    <div class="hd" style="margin-top:10px">Versions</div>
    ${a.versions.map(v => `<a class="it ${v.id === st.keyVer ? 'on' : ''}" data-act="kVer" data-v="${v.id}">${esc(v.name)}${v.map ? '' : ' <span class="muted small">· Form 1</span>'}</a>`).join('')}
    <a class="it" data-act="kNewVer">+ Create Mapped Variation</a>
    <div class="box small muted" style="margin-top:8px">Mapped variations print the same questions in a different order. Scans are mapped back to the primary key automatically.</div>
  </div><div class="content">
    <div class="bar">${isPrim ? `<button class="tb" data-act="kAdd">${ic('plus')}Add</button><button class="tb" data-act="kBulk">${ic('sliders')}Bulk edit</button><button class="tb" data-act="kDel">${ic('trash')}Remove</button><button class="tb" data-act="quizBuilder" data-id="${a.id}">${ic('copy')}Paste questions</button><button class="tb" data-act="kScoring">${ic('sliders')}Scoring</button>`
      : `<button class="tb" data-act="kShuffle">${ic('shuffle')}Reshuffle</button><button class="tb" data-act="kRen">${ic('edit')}Rename</button><button class="tb" data-act="kDelVer">${ic('trash')}Delete version</button>`}
      <span class="grow"></span><span class="muted small">${a.questions.length} questions · ${round(totalPoints(a), 2)} points · <span class="status ${keyStatus(a) === 'Ready' ? 'st-ready' : 'st-blank'}">${keyStatus(a)}</span></span>
      <button class="tb ${st.showStd ? 'on' : ''}" data-act="kShowStd">${ic('tag')}Show Standards</button><button class="tb" data-act="kDl">${ic('dl')}Download</button></div>
    <table class="t"><thead><tr><th style="width:30px">${isPrim ? '<input type="checkbox" id="kAll">' : ''}</th><th>Q #</th><th>Answer</th><th>Type</th><th>Choices</th><th>Points</th>${st.showStd ? '<th>Standards</th>' : ''}<th></th></tr></thead><tbody>${rows}</tbody></table>
    ${isPrim ? '<div class="small muted" style="padding:10px 16px">Click a bubble to mark the correct answer. For Multiple Choice you may mark more than one bubble to accept several answers. Click ✎ to add question text, choice text and images for printable worksheets.</div>' : ''}
  </div></div>`;
  const upd = (sel, f) => $$(sel).forEach(el => el.onchange = () => { f(a.questions[+el.dataset.q], el); save(); render(); });
  upd('.kType', (q, el) => { q.type = el.value; if (q.type === 'tf') { q.choices = 2; q.key = q.key.filter(k => k < 2); } if (q.type === 'rubric') { q.key = []; if (q.choices < 2) q.choices = 5; } if (q.type === 'mc' && q.key.length > 1) q.key = [q.key[0]]; });
  upd('.kCh', (q, el) => { q.choices = Math.max(2, Math.min(10, +el.value || 2)); q.key = q.key.filter(k => k < q.choices); });
  upd('.kPts', (q, el) => { q.points = Math.max(0, +el.value || 0); });
  $$('.kSel').forEach(c => c.onchange = () => { c.checked ? st.sel.add('q' + c.value) : st.sel.delete('q' + c.value); });
  const ka = $('#kAll'); if (ka) ka.onchange = () => { a.questions.forEach((_, i) => ka.checked ? st.sel.add('q' + i) : st.sel.delete('q' + i)); render(); };
  const qt = $('#qText');
  if (qt) {
    const q = a.questions[+qt.dataset.q];
    qt.oninput = () => { q.text = qt.value; save(); };
    $$('.qCh').forEach(i => i.oninput = () => { q.choiceTexts = q.choiceTexts || []; q.choiceTexts[+i.dataset.j] = i.value; save(); });
    const pp = $('#qPart'); if (pp) pp.onchange = () => { q.partial = pp.checked; save(); };
    $('#qMode').onchange = e => { q.mode = e.target.value; save(); render(); };
    $('#qImg').onchange = async e => { const f = e.target.files[0]; if (!f) return; q.image = await shrinkImage(f, 900); save(); render(); };
    $$('.qChImg').forEach(i => i.onchange = async e => { const f = e.target.files[0]; if (!f) return; q.choiceImages = q.choiceImages || []; q.choiceImages[+i.dataset.j] = await shrinkImage(f, 600); save(); render(); });
  }
}
/* Load a picture, trim empty white borders, shrink to max px, return a JPEG data URL */
async function shrinkImage(file, max) {
  const url = typeof file === 'string' ? file : URL.createObjectURL(file); const img = new Image(); img.src = url; await img.decode();
  const c0 = document.createElement('canvas'); c0.width = img.width; c0.height = img.height;
  const x0 = c0.getContext('2d', { willReadFrequently: true }); x0.fillStyle = '#fff'; x0.fillRect(0, 0, c0.width, c0.height); x0.drawImage(img, 0, 0);
  const d = x0.getImageData(0, 0, c0.width, c0.height).data; let l = c0.width, t = c0.height, r = -1, b = -1;
  for (let y = 0; y < c0.height; y++) for (let x = 0; x < c0.width; x++) { const i = (y * c0.width + x) * 4; if (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; } }
  if (r < 0) { l = 0; t = 0; r = c0.width - 1; b = c0.height - 1; }
  const pad = Math.round(0.04 * Math.max(r - l, b - t)) + 2; l = Math.max(0, l - pad); t = Math.max(0, t - pad); r = Math.min(c0.width - 1, r + pad); b = Math.min(c0.height - 1, b + pad);
  const w = r - l + 1, h = b - t + 1, s = Math.min(1, max / Math.max(w, h)); const c = document.createElement('canvas');
  c.width = Math.round(w * s); c.height = Math.round(h * s); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(c0, l, t, w, h, 0, 0, c.width, c.height);
  if (typeof file !== 'string') URL.revokeObjectURL(url); return c.toDataURL('image/jpeg', 0.88);
}
const curA = () => A(route().parts[1]);
ACT.kTog = el => {
  const a = curA(), q = a.questions[+el.dataset.q], j = +el.dataset.j;
  if (q.type === 'ms' || q.type === 'mc') { q.key = q.key.includes(j) ? q.key.filter(k => k !== j) : [...q.key, j].sort(); }
  else q.key = q.key.includes(j) ? [] : [j];
  save(); render();
};
ACT.kExp = el => { UI.st.expand = UI.st.expand === +el.dataset.q ? -1 : +el.dataset.q; render(); };
ACT.qImgDel = el => { curA().questions[+el.dataset.q].image = null; save(); render(); };
ACT.qChImgDel = el => { const q = curA().questions[+el.dataset.q]; if (q.choiceImages) q.choiceImages[+el.dataset.j] = null; save(); render(); };
ACT.kShowStd = () => { UI.st.showStd = !UI.st.showStd; render(); };
ACT.kVer = el => { UI.st.keyVer = el.dataset.v; render(); };
ACT.kAdd = () => { const a = curA(); const last = a.questions[a.questions.length - 1]; a.questions.push(newQ(last?.choices || 5, last?.points ?? 1)); fixVersions(a); save(); render(); };
ACT.kDel = () => {
  const a = curA(); const ids = [...UI.st.sel].filter(s => s[0] === 'q').map(s => +s.slice(1)).sort((x, y) => y - x);
  if (!ids.length) { if (a.questions.length > 1) { confirmBox('Remove the last question?', () => { a.questions.pop(); remapResponses(a, [a.questions.length]); fixVersions(a); save(); render(); }, 'Remove'); } return; }
  if (ids.length >= a.questions.length) return toast('An assignment needs at least one question');
  confirmBox(`Remove ${ids.length} selected question(s)? Scanned answers for them are removed too.`, () => { ids.forEach(i => a.questions.splice(i, 1)); remapResponses(a, ids); a.versions.forEach(v => v.map && (v.map = v.map.filter(i => !ids.includes(i)).map(i => i - ids.filter(d => d < i).length))); fixVersions(a); UI.st.sel.clear(); save(); render(); }, 'Remove');
};
function remapResponses(a, removed) { responsesFor(a.id).forEach(r => { r.answers = (r.answers || []).filter((_, i) => !removed.includes(i)); }); }
ACT.kBulk = () => {
  const a = curA(); let ids = [...UI.st.sel].filter(s => s[0] === 'q').map(s => +s.slice(1)); if (!ids.length) ids = a.questions.map((_, i) => i);
  modal(`${dlgHead(`Bulk edit ${ids.length} question(s)`)}<div class="db"><p class="muted small">Leave a field blank to keep it unchanged.</p>
    <div class="row"><label class="field"><span>Type</span><select id="bT"><option value="">—</option><option value="mc">Multiple Choice</option><option value="ms">Multiple Select</option><option value="tf">True / False</option><option value="rubric">Rubric</option></select></label>
    <label class="field"><span>Choices</span><input id="bC" type="number" min="2" max="10"></label><label class="field"><span>Points</span><input id="bP" type="number" min="0" step="0.5"></label></div>
    <label class="field"><span>Paste answer key (e.g. <span class="mono">BACDE…</span> or <span class="mono">B,A,C,D</span>; T/F allowed)</span><input id="bK" placeholder="ABCDABCD…"></label>
    <label class="field"><span>Add standard</span><select id="bS"><option value="">—</option>${DB.standards.map(s => `<option value="${s.id}">${esc(s.code)} – ${esc(s.desc)}</option>`).join('')}</select></label>
  </div><div class="df"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" id="bGo">Apply</button></div>`);
  $('#bGo').onclick = () => {
    const T = $('#bT').value, C = +$('#bC').value, P = $('#bP').value, S = $('#bS').value;
    const keys = $('#bK').value.toUpperCase().replace(/[^A-JTF]/g, '').split('');
    ids.forEach((i, n) => {
      const q = a.questions[i];
      if (T) { q.type = T; if (T === 'tf') q.choices = 2; if (T === 'rubric') q.key = []; }
      if (C >= 2 && T !== 'tf') q.choices = Math.min(10, C);
      if (P !== '') q.points = Math.max(0, +P);
      if (S && !q.standardIds.includes(S)) q.standardIds.push(S);
      if (keys[n] && q.type !== 'rubric') { const ch = keys[n]; const j = q.type === 'tf' ? (ch === 'T' || ch === 'A' ? 0 : 1) : LETTERS.indexOf(ch); if (j >= 0 && j < q.choices) q.key = [j]; }
      q.key = q.key.filter(k => k < (q.type === 'tf' ? 2 : q.choices));
    });
    save(); closeModal(); render(); toast('Updated');
  };
};
ACT.kStd = el => {
  const a = curA(), q = a.questions[+el.dataset.q];
  if (!DB.standards.length) { toast('Add standards in Settings → Standards first'); return settingsDialog('standards'); }
  modal(`${dlgHead('Standards for Q' + (+el.dataset.q + 1))}<div class="db">${DB.standards.map(s => `<label style="display:block;padding:4px 0"><input type="checkbox" class="sS" value="${s.id}" ${q.standardIds.includes(s.id) ? 'checked' : ''}> <b>${esc(s.code)}</b> ${esc(s.desc)}</label>`).join('')}</div>
   <div class="df"><button class="btn" id="sOk">Save</button></div>`);
  $('#sOk').onclick = () => { q.standardIds = $$('.sS').filter(c => c.checked).map(c => c.value); save(); closeModal(); render(); };
};
ACT.kNewVer = () => {
  const a = curA(); if (a.versions.length >= 8) return toast('Up to 8 versions');
  const map = a.questions.map((_, i) => i); for (let i = map.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [map[i], map[j]] = [map[j], map[i]]; }
  const v = { id: 'v' + uid(), name: 'Version ' + String.fromCharCode(65 + a.versions.length), map };
  a.versions.push(v); UI.st.keyVer = v.id; save(); render(); toast(v.name + ' created (questions shuffled)');
};
ACT.kShuffle = () => { const a = curA(), v = a.versions.find(x => x.id === UI.st.keyVer); const m = v.map; for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } save(); render(); toast('Reshuffled — reprint this version\'s forms'); };
ACT.kRen = () => { const a = curA(), v = a.versions.find(x => x.id === UI.st.keyVer); const n = prompt('Version name', v.name); if (n) { v.name = n; save(); render(); } };
ACT.kDelVer = () => { const a = curA(); confirmBox('Delete this version? Forms already printed for it will no longer scan.', () => { a.versions = a.versions.filter(x => x.id !== UI.st.keyVer); UI.st.keyVer = 'v1'; save(); render(); }); };
ACT.kDl = el => menu(el, [['Key as CSV', () => {
  const a = curA(); const rows = [['Q', 'Type', 'Answer', 'Points', 'Standards', 'Text']];
  a.questions.forEach((q, i) => rows.push([i + 1, q.type, q.key.map(k => qLabels(q)[k]).join(' '), qMax(q), q.standardIds.map(s => byId(DB.standards, s)?.code).join(' '), q.text]));
  download(a.name + ' key.csv', toCSV(rows), 'text/csv');
}], ['Print key', () => { const a = curA(); printHTML(`<div class="rep-print"><h2>${esc(a.name)} — Answer Key</h2><table class="t">${a.questions.map((q, i) => `<tr><td>${i + 1}.</td><td><b>${q.type === 'rubric' ? 'rubric 0–' + (q.choices - 1) : q.key.map(k => qLabels(q)[k]).join(', ') || '—'}</b></td><td>${qMax(q)} pt</td><td>${esc(q.text)}</td></tr>`).join('')}</table></div>`); }]]);
