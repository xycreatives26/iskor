'use strict';
/* ============ UI part 5: reports ============ */
const f2 = x => (x == null || isNaN(x)) ? '–' : (Math.round(x * 100) / 100).toFixed(2);
function bandStrip() { return bands().slice().reverse().map(b => `<span class="band" style="background:${b.color}">${esc(b.abbr)} <small>${b.min}%</small></span>`).join(''); }
function quality(D) { if (isNaN(D)) return ''; return D >= 0.3 ? '<span class="ok">good</span>' : D >= 0.2 ? '<span style="color:#b7791f">fair</span>' : '<span class="bad">review</span>'; }

const AREP = {
  score(a, rs) {
    const sc = rs.map(r => scoreResponse(a, r)), pcts = sc.map(s => s.pct), pts = sc.map(s => s.pts);
    const bs = bands().slice().reverse(); const counts = bs.map(b => pcts.filter(p => bandFor(p) === b).length);
    const max = Math.max(1, ...counts), W = 640, H = 260, bw = W / bs.length;
    const svg = `<svg viewBox="0 0 ${W} ${H + 30}" style="width:100%;max-width:760px">${[0, .25, .5, .75, 1].map(t => `<line x1="0" x2="${W}" y1="${H - t * (H - 20)}" y2="${H - t * (H - 20)}" stroke="#e5e9ee" stroke-dasharray="4 4"/><text x="2" y="${H - t * (H - 20) - 3}" font-size="10" fill="#999">${Math.round(t * max)}</text>`).join('')}
      ${bs.map((b, i) => { const h = counts[i] / max * (H - 20); return `<rect x="${i * bw + 14}" y="${H - h}" width="${bw - 28}" height="${h}" fill="${b.color}" rx="3"/><text x="${i * bw + bw / 2}" y="${H - h - 6}" text-anchor="middle" font-size="13" font-weight="bold">${counts[i]}</text><text x="${i * bw + bw / 2}" y="${H + 18}" text-anchor="middle" font-size="12" fill="#444">${esc(b.abbr)}</text>`; }).join('')}</svg>`;
    const stats = [['Average', pctStr(Stats.mean(pcts))], ['Possible Score', round(totalPoints(a), 2)], ['Score Range', pts.length ? round(Math.max(...pts) - Math.min(...pts), 2) : '–'], ['Responses', rs.length], ['Maximum Score', pts.length ? Math.max(...pts) : '–'], ['Median Score', f2(Stats.median(pts))], ['Std. Dev.', pctStr(Stats.sd(pcts))], ['Minimum Score', pts.length ? Math.min(...pts) : '–'], ['Mean Score', f2(Stats.mean(pts))]];
    return { title: 'Score Distribution', html: `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px"><div><div class="small">Grade bands: ${esc(DB.settings.bandName)}</div><div style="margin-top:4px">${bandStrip()}</div></div><div class="statgrid">${stats.map(([k, v]) => `<span>${k}: <b>${v}</b></span>`).join('')}</div></div>${svg}`, rows: [['Band', 'Min %', 'Students'], ...bs.map((b, i) => [b.name, b.min, counts[i]])] };
  },
  items(a, rs) {
    const ia = itemAnalysis(a, rs);
    const sortBy = UI.st.iaSort || 'n';
    const items = ia.items.slice().sort((x, y) => sortBy === 'p' ? (x.p - y.p) : sortBy === 'D' ? (x.D - y.D) : x.i - y.i);
    const html = `<div class="ctrl"><span class="small">Sort:</span>${[['n', 'Question #'], ['p', 'Hardest first'], ['D', 'Lowest discrimination']].map(([k, t]) => `<button class="btn ${sortBy === k ? '' : 'ghost'} sm" data-act="iaSort" data-k="${k}">${t}</button>`).join('')}
      <span class="small muted" style="margin-left:auto">p = proportion correct · D = upper 27% − lower 27% · r<sub>pb</sub> = corrected point-biserial</span></div>
      <div class="ia">${items.map(it => {
        const labs = qLabels(it.q), n = Math.max(1, it.n);
        return `<div class="card"><div style="display:flex;justify-content:space-between"><span class="q">${it.i + 1}.</span><span class="small">${it.q.type === 'rubric' ? 'rubric' : quality(it.D)}</span></div>
        <div class="bars">${labs.map((l, j) => `<div class="${it.q.key.includes(j) ? 'ok' : ''}"><span>${Math.round(100 * it.counts[j] / n)}%</span><i style="height:${Math.max(2, 60 * it.counts[j] / n)}px"></i><b>${esc(l)}</b><span class="muted">${it.counts[j]}</span></div>`).join('')}
        <div><span>${Math.round(100 * it.blank / n)}%</span><i style="height:${Math.max(2, 60 * it.blank / n)}px;background:#eee"></i><b>–</b><span class="muted">${it.blank}</span></div></div>
        <div class="small muted">p ${f2(it.p)} · D ${f2(it.D)} · r<sub>pb</sub> ${f2(it.rpb)}${it.multi ? ` · ${it.multi} multi-marked` : ''}</div>
        ${it.q.standardIds?.length ? `<div>${it.q.standardIds.map(s => `<span class="tag">${esc(byId(DB.standards, s)?.code || '')}</span>`).join('')}</div>` : ''}</div>`;
      }).join('')}</div>`;
    const rows = [['Q', 'Key', 'p (difficulty)', 'D (discrimination)', 'r_pb', 'Blank', 'Multi', ...LETTERS.split('').map(l => l + ' count')]];
    ia.items.forEach(it => rows.push([it.i + 1, it.q.key.map(k => qLabels(it.q)[k]).join(''), f2(it.p), f2(it.D), f2(it.rpb), it.blank, it.multi, ...it.counts]));
    return { title: 'Item Analysis', html, rows };
  },
  isum(a, rs) {
    const ia = itemAnalysis(a, rs), n = Math.max(1, rs.length);
    const html = `<table class="t" style="max-width:900px"><thead><tr><th></th><th class="num">✔</th><th class="num">✘</th><th class="num">% wrong</th><th style="width:60%"><div style="display:flex;justify-content:space-between"><span>100% wrong</span><span>0%</span><span>100% correct</span></div></th><th class="num">% right</th></tr></thead><tbody>
      ${ia.items.map(it => { const w = it.n - it.correct, pw = 100 * w / n, pc = 100 * it.correct / n; return `<tr><td><b>${it.i + 1}.</b></td><td class="num ok"><b>${it.correct}</b></td><td class="num bad"><b>${w}</b></td><td class="num">${Math.round(pw)}%</td>
        <td><div style="display:flex;height:16px"><div style="width:50%;display:flex;justify-content:flex-end"><div style="width:${pw}%;background:#f4a3b4;border-radius:3px 0 0 3px"></div></div><div style="width:1px;background:#999"></div><div style="width:50%"><div style="width:${pc}%;height:100%;background:#8fc56a;border-radius:0 3px 3px 0"></div></div></div></td><td class="num">${Math.round(pc)}%</td></tr>`; }).join('')}</tbody></table>`;
    return { title: 'Right vs Wrong', html, rows: [['Q', 'Correct', 'Incorrect', '% correct'], ...ia.items.map(it => [it.i + 1, it.correct, it.n - it.correct, round(100 * it.correct / n)])] };
  },
  stats(a, rs) {
    const ia = itemAnalysis(a, rs), pts = ia.totals, poss = totalPoints(a);
    const dItems = ia.items.filter(it => it.q.type !== 'rubric' && it.q.key.length);
    const T = [['Students tested', rs.length], ['Items', a.questions.length], ['Possible points', round(poss, 2)], ['Mean', f2(Stats.mean(pts)) + ` (${pctStr(100 * Stats.mean(pts) / poss)})`], ['Median', f2(Stats.median(pts))], ['Standard deviation', f2(Stats.sd(pts))],
      ['Highest / lowest', pts.length ? `${Math.max(...pts)} / ${Math.min(...pts)}` : '–'], ['Reliability (KR-20)', f2(ia.kr20)], ['Std. error of measurement', f2(ia.sem)], ['Mean item difficulty (p)', f2(Stats.mean(dItems.map(i => i.p)))], ['Mean discrimination (D)', f2(Stats.mean(dItems.map(i => i.D).filter(x => !isNaN(x))))], ['Wrong-answer penalty', a.penalty ? '−' + round(a.penalty, 2) + ' × pts' : 'none']];
    const freq = {}; pts.forEach(p => freq[p] = (freq[p] || 0) + 1);
    const ks = Object.keys(freq).map(Number).sort((x, y) => y - x); let cum = pts.length;
    const fr = ks.map(k => { const row = [k, freq[k], pctStr(100 * k / poss), round(100 * (cum - freq[k] / 2) / pts.length)]; cum -= freq[k]; return row; });
    const dist = dItems.map(it => {
      const labs = qLabels(it.q);
      return `<tr><td><b>${it.i + 1}</b></td><td class="ok"><b>${it.q.key.map(k => labs[k]).join('')}</b></td>${labs.map((l, j) => {
        const bad = !it.q.key.includes(j) && it.up[j] > it.lo[j];
        return `<td class="center small ${it.q.key.includes(j) ? 'ok' : bad ? 'bad' : ''}" title="upper ${Math.round(100 * it.up[j])}% / lower ${Math.round(100 * it.lo[j])}%"><b>${esc(l)}</b> ${Math.round(100 * it.counts[j] / Math.max(1, it.n))}%<br><span class="muted">${Math.round(100 * it.up[j])} / ${Math.round(100 * it.lo[j])}</span></td>`;
      }).join('')}<td colspan="${10 - labs.length}"></td></tr>`;
    }).join('');
    const html = `<div style="display:grid;grid-template-columns:minmax(280px,380px) 1fr;gap:20px;align-items:start">
      <table class="t card" style="padding:0">${T.map(([k, v]) => `<tr><td>${k}</td><td class="num"><b>${v}</b></td></tr>`).join('')}</table>
      <div><h3 style="margin-top:0">Score distribution</h3><table class="t"><thead><tr><th class="num">Raw score</th><th class="num">Frequency</th><th class="num">Percent</th><th class="num">Percentile rank</th></tr></thead><tbody>${fr.map(r => `<tr>${r.map(x => `<td class="num">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
      <h3>Distractor analysis</h3><p class="small muted">Each cell: share of all students choosing the option, then <b>upper 27% / lower 27%</b>. Red = a wrong option chosen more by stronger students than weaker ones — check the key or the wording.</p>
      <div style="overflow:auto"><table class="t"><thead><tr><th>Q</th><th>Key</th><th colspan="10">Options</th></tr></thead><tbody>${dist}</tbody></table></div>
      <p class="small muted">KR-20 ≥ 0.70 is usually considered acceptable for classroom tests; it needs at least 2 items with keys and 3 students.</p>`;
    return { title: 'Test Statistics', html, rows: [['Statistic', 'Value'], ...T, [], ['Raw score', 'Frequency', 'Percent', 'Percentile rank'], ...fr] };
  },
  sover(a, rs) {
    const list = rs.map(r => ({ r, s: scoreResponse(a, r) })).sort((x, y) => y.s.pts - x.s.pts);
    const html = `<table class="t"><thead><tr><th class="num">#</th><th>Student</th><th>ID</th><th>Class</th><th class="num">Points</th><th class="num">Score</th><th>Band</th>${a.type === 'exam' ? '<th>Missed</th>' : ''}</tr></thead><tbody>${list.map((x, i) => { const st = STU(x.r.studentId), b = bandFor(x.s.pct); return `<tr><td class="num">${i + 1}</td><td>${esc(respName(x.r))}</td><td class="mono">${esc(st?.sid || x.r.rawId)}</td><td>${esc(className(st))}</td><td class="num">${x.s.pts}/${round(x.s.max, 2)}</td><td class="num">${pctStr(x.s.pct)}</td><td><span class="band" style="background:${b.color}">${esc(b.abbr)}</span></td>${a.type === 'exam' ? `<td class="small">${x.s.missed.join(', ')}</td>` : ''}</tr>`; }).join('')}</tbody></table>`;
    return { title: 'Students Overview', html, rows: [['Rank', 'Student', 'ID', 'Class', 'Points', 'Possible', 'Percent', 'Band', 'Missed'], ...list.map((x, i) => [i + 1, respName(x.r), STU(x.r.studentId)?.sid || x.r.rawId, className(STU(x.r.studentId)), x.s.pts, x.s.max, round(x.s.pct, 1), bandFor(x.s.pct).abbr, x.s.missed.join(' ')])] };
  },
  sexam(a, rs) {
    if (!rs.length) return { title: 'Exam Report', html: '<p class="muted">No responses.</p>', rows: [] };
    const cur = rs.find(r => r.id === UI.st.examR) || rs[0];
    const one = r => {
      const sc = scoreResponse(a, r), b = bandFor(sc.pct);
      return `<div class="card" style="margin-bottom:14px;break-inside:avoid"><div style="display:flex;justify-content:space-between;align-items:center"><div><h2 style="margin:0">${esc(respName(r))}</h2><div class="small muted">${esc(a.name)} · ${fmtDate(a.date)} · ID ${esc(STU(r.studentId)?.sid || r.rawId)}</div></div>
        <div class="right"><div style="font-size:26px;font-weight:700">${pctStr(sc.pct)}</div><span class="band" style="background:${b.color}">${esc(b.name)}</span> <b>${sc.pts}/${round(sc.max, 2)}</b></div></div>
        ${a.type === 'exam' ? `<table class="t" style="margin-top:8px"><thead><tr><th>Q</th><th>Answer</th><th>Correct</th><th class="num">Points</th><th></th><th>Standards</th></tr></thead><tbody>${a.questions.map((q, i) => { const p = sc.per[i], labs = qLabels(q); return `<tr><td>${i + 1}</td><td><b>${(r.answers?.[i] || []).map(k => labs[k]).join(', ') || '—'}</b></td><td>${q.type === 'rubric' ? 'rubric' : q.key.map(k => labs[k]).join(', ')}</td><td class="num">${round(p.pts, 2)}/${p.max}</td><td>${p.excluded ? 'excluded' : p.nokey ? '' : p.correct ? '<span class="ok">✔</span>' : '<span class="bad">✘</span>'}</td><td>${(q.standardIds || []).map(s => `<span class="tag">${esc(byId(DB.standards, s)?.code || '')}</span>`).join('')}</td></tr>`; }).join('')}</tbody></table>` : ''}</div>`;
    };
    UI.examAll = () => rs.map(one).join('');
    const html = `<div class="ctrl"><select class="sel" id="exS">${rs.map(r => `<option value="${r.id}" ${r.id === cur.id ? 'selected' : ''}>${esc(respName(r))}</option>`).join('')}</select><button class="btn ghost sm" data-act="exAll">${ic('print', 15)}Print all students (1 per page)</button></div>${one(cur)}`;
    return { title: 'Exam Report', html, rows: [], after: () => { const s = $('#exS'); if (s) s.onchange = () => { UI.st.examR = s.value; render(); }; } };
  },
  cover(a, rs) {
    const groups = {}; rs.forEach(r => { const s = STU(r.studentId); const cs = s?.classIds?.length ? s.classIds : ['?']; cs.forEach(c => (groups[c] = groups[c] || []).push(scoreResponse(a, r).pct)); });
    const bs = bands().slice().reverse();
    const rows = Object.entries(groups).map(([c, p]) => [CLS(c)?.name || 'No class', p.length, round(Stats.mean(p)), round(Stats.median(p)), round(Stats.sd(p)), bs.map(b => p.filter(x => bandFor(x) === b).length)]);
    const html = `<table class="t"><thead><tr><th>Class</th><th class="num">Responses</th><th class="num">Mean %</th><th class="num">Median %</th><th class="num">SD</th><th style="width:40%">Band distribution</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td><td class="num">${r[1]}</td><td class="num">${r[2]}%</td><td class="num">${r[3]}%</td><td class="num">${r[4]}</td><td><div style="display:flex;height:16px;border-radius:4px;overflow:hidden">${bs.map((b, i) => r[5][i] ? `<div title="${esc(b.name)}: ${r[5][i]}" style="flex:${r[5][i]};background:${b.color}"></div>` : '').join('')}</div></td></tr>`).join('')}</tbody></table>`;
    return { title: 'Classes Overview', html, rows: [['Class', 'Responses', 'Mean %', 'Median %', 'SD'], ...rows.map(r => r.slice(0, 5))] };
  },
  std(a, rs) {
    const by = {}; a.questions.forEach((q, i) => (q.standardIds || []).forEach(s => (by[s] = by[s] || []).push(i)));
    const rows = Object.entries(by).map(([s, qs]) => { let got = 0, max = 0; rs.forEach(r => { const sc = scoreResponse(a, r); qs.forEach(i => { got += sc.per[i].pts; max += sc.per[i].max; }); }); return [byId(DB.standards, s)?.code || '?', byId(DB.standards, s)?.desc || '', qs.map(i => i + 1).join(', '), max ? 100 * got / max : NaN]; });
    const html = rows.length ? `<table class="t"><thead><tr><th>Standard</th><th>Description</th><th>Questions</th><th class="num">% earned</th><th style="width:30%"></th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td class="small">${r[2]}</td><td class="num">${pctStr(r[3])}</td><td><div style="height:14px;background:#eef1f4;border-radius:4px"><div style="height:100%;width:${r[3] || 0}%;background:${bandFor(r[3] || 0).color};border-radius:4px"></div></div></td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No standards attached to this assignment\'s questions. Add standards in Settings → Standards, then tag questions in the Keys tab (Show Standards).</p>';
    return { title: 'Standards Overview', html, rows: [['Standard', 'Description', 'Questions', '% earned'], ...rows.map(r => [r[0], r[1], r[2], round(r[3])])] };
  }
};
ACT.iaSort = el => { UI.st.iaSort = el.dataset.k; render(); };
ACT.exAll = () => printHTML(`<div class="rep-print">${UI.examAll().replace(/class="card"/g, 'class="card" style="page-break-after:always"')}</div>`);

function vAReports(tv, a, rep) {
  UI.st.rep = rep;
  const rs = responsesFor(a.id);
  const nav = [['This Quiz', [['score', 'Score Distribution'], ...(a.type === 'exam' ? [['items', 'Item Analysis'], ['isum', 'Right vs Wrong'], ['stats', 'Test Statistics']] : [])]], ['Students', [['sover', 'Overview'], ['sexam', 'Exam Report']]], ['Classes', [['cover', 'Overview']]], ...(a.type === 'exam' ? [['Standards', [['std', 'Standards Overview']]]] : [])];
  if (!AREP[rep] || (a.type === 'score' && ['items', 'isum', 'stats', 'std'].includes(rep))) rep = 'score';
  const R = rs.length ? AREP[rep](a, rs) : { title: 'Reports', html: '<div class="empty">No responses yet — reports appear after you scan.</div>', rows: [] };
  UI.curRep = { ...R, name: a.name };
  tv.innerHTML = `<div class="layout"><div class="lp"><div class="hd">Reports</div>${nav.map(([g, its]) => `<div class="grp">▾ ${g}</div>${its.map(([k, t]) => `<a class="it ${rep === k ? 'on' : ''}" data-go="#/a/${a.id}/reports/${k}">${t}</a>`).join('')}`).join('')}</div>
   <div class="content"><div class="bar"><span class="grow"></span><button class="tb" data-act="repDl">${ic('dl')}Download</button></div>
   <div class="rep"><h2>${esc(R.title)}</h2><div class="sub">${esc(a.name)} · ${rs.length} response(s)</div>${R.html}</div></div></div>`;
  R.after && R.after();
}
ACT.repDl = el => {
  const R = UI.curRep; const nm = (R.name + ' ' + R.title).replace(/[^\w\- ]+/g, '');
  menu(el, [...(R.rows?.length ? [['CSV', () => download(nm + '.csv', toCSV(R.rows), 'text/csv')], ['Excel', () => downloadXLS(nm + '.xls', R.rows)]] : []), ['Print', () => printHTML(`<div class="rep-print"><h2>${esc(R.name)} — ${esc(R.title)}</h2>${R.html}</div>`)]]);
};

/* ---------- global reports ---------- */
function filteredAssignments() {
  const st = UI.st;
  return DB.assignments.filter(a => a.status === (st.gStatus || 'active') && (!st.gLabel || (a.labelIds || []).includes(st.gLabel)) && (!st.gClass || !(a.classIds || []).length || a.classIds.includes(st.gClass))).sort((x, y) => (x.date || '').localeCompare(y.date || ''));
}
const GREP = {
  aover() {
    const as = filteredAssignments().slice().reverse();
    const rows = as.map(a => { const rs = responsesFor(a.id).filter(r => !UI.st.gClass || STU(r.studentId)?.classIds?.includes(UI.st.gClass)); const p = rs.map(r => scoreResponse(a, r).pct); return { a, n: rs.length, mean: Stats.mean(p), med: Stats.median(p) }; });
    return { title: 'Assignment Overview', html: `<table class="t"><thead><tr><th>Name</th><th>Type</th><th class="num">Items</th><th class="num">Submitted</th><th class="num">Mean</th><th class="num">Median</th><th class="num">Date</th></tr></thead><tbody>${rows.map(x => `<tr class="cl" data-go="#/a/${x.a.id}/reports"><td class="lnk">${esc(x.a.name)}${labelChips(x.a)}</td><td>${x.a.type === 'score' ? 'Score' : 'Exam'}</td><td class="num">${x.a.questions.length || '–'}</td><td class="num">${x.n}</td><td class="num">${x.n ? pctStr(x.mean) : '–'}</td><td class="num">${x.n ? pctStr(x.med) : '–'}</td><td class="num">${fmtDate(x.a.date)}</td></tr>`).join('')}</tbody></table>`,
      rows: [['Name', 'Type', 'Length', 'Turned In', 'Mean %', 'Median %', 'Date'], ...rows.map(x => [x.a.name, x.a.type, x.a.questions.length, x.n, round(x.mean), round(x.med), x.a.date])] };
  },
  astd() {
    const by = {};
    filteredAssignments().forEach(a => { const rs = responsesFor(a.id).filter(r => !UI.st.gClass || STU(r.studentId)?.classIds?.includes(UI.st.gClass)); a.questions.forEach((q, i) => (q.standardIds || []).forEach(s => { const o = by[s] = by[s] || { got: 0, max: 0, q: 0, as: new Set() }; o.q++; o.as.add(a.name); rs.forEach(r => { const p = scoreResponse(a, r).per[i]; o.got += p.pts; o.max += p.max; }); })); });
    const rows = Object.entries(by).map(([s, o]) => [byId(DB.standards, s)?.code, byId(DB.standards, s)?.desc, o.q, o.as.size, o.max ? 100 * o.got / o.max : NaN]);
    return { title: 'By Standard', html: rows.length ? `<table class="t"><thead><tr><th>Standard</th><th>Description</th><th class="num">Questions</th><th class="num">Assignments</th><th class="num">% earned</th><th style="width:28%"></th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td class="num">${r[2]}</td><td class="num">${r[3]}</td><td class="num">${pctStr(r[4])}</td><td><div style="height:14px;background:#eef1f4;border-radius:4px"><div style="height:100%;width:${r[4] || 0}%;background:${bandFor(r[4] || 0).color};border-radius:4px"></div></div></td></tr>`).join('')}</tbody></table>` : '<p class="muted">No questions are tagged with standards yet.</p>',
      rows: [['Standard', 'Description', 'Questions', 'Assignments', '% earned'], ...rows.map(r => [r[0], r[1], r[2], r[3], round(r[4])])] };
  },
  sover() {
    const as = filteredAssignments();
    let studs = UI.st.gClass ? studentsInClass(UI.st.gClass) : DB.students.slice().sort((x, y) => x.name.localeCompare(y.name));
    const cell = (a, s) => { const r = DB.responses.find(x => x.assignmentId === a.id && x.studentId === s.id); return r ? scoreResponse(a, r).pct : null; };
    const grid = studs.map(s => { const v = as.map(a => cell(a, s)); const got = v.filter(x => x != null); return { s, v, avg: got.length ? Stats.mean(got) : null }; });
    return { title: 'Students Overview (gradebook)', html: `<div style="overflow:auto"><table class="t gb"><thead><tr><th>Student</th><th>ID</th>${as.map(a => `<th class="num" title="${esc(a.name)}">${esc(a.name.length > 14 ? a.name.slice(0, 13) + '…' : a.name)}</th>`).join('')}<th class="num">Average</th></tr></thead><tbody>${grid.map(g => `<tr><td>${esc(g.s.name)}</td><td class="mono">${esc(g.s.sid)}</td>${g.v.map(x => `<td class="num" style="${x != null ? 'background:' + bandFor(x).color + '55' : ''}">${x == null ? '–' : Math.round(x) + '%'}</td>`).join('')}<td class="num"><b>${g.avg == null ? '–' : pctStr(g.avg)}</b></td></tr>`).join('')}</tbody></table></div>`,
      rows: [['Student', 'ID', ...as.map(a => a.name), 'Average'], ...grid.map(g => [g.s.name, g.s.sid, ...g.v.map(x => x == null ? '' : round(x, 1)), g.avg == null ? '' : round(g.avg, 1)])] };
  },
  cover() {
    const as = filteredAssignments();
    const rows = DB.classes.map(c => [c.name, ...as.map(a => { const p = responsesFor(a.id).filter(r => STU(r.studentId)?.classIds?.includes(c.id)).map(r => scoreResponse(a, r).pct); return p.length ? Stats.mean(p) : null; })]);
    return { title: 'Classes Overview', html: `<div style="overflow:auto"><table class="t"><thead><tr><th>Class</th>${as.map(a => `<th class="num">${esc(a.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td>${r.slice(1).map(x => `<td class="num">${x == null ? '–' : pctStr(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      rows: [['Class', ...as.map(a => a.name)], ...rows.map(r => [r[0], ...r.slice(1).map(x => x == null ? '' : round(x))])] };
  }
};
function vReports(v, parts) {
  const k = GREP[parts[1]] ? parts[1] : 'aover', st = UI.st;
  const R = GREP[k](); UI.curRep = { ...R, name: 'Iskor' };
  const nav = [['Assignments', [['aover', 'Overview'], ['astd', 'By Standard']]], ['Students', [['sover', 'Overview']]], ['Classes', [['cover', 'Overview']]], ['Standards', [['astd', 'Standards Overview']]]];
  v.innerHTML = `<div class="layout"><div class="lp"><div class="hd">Reports</div>${nav.map(([g, its]) => `<div class="grp">▾ ${g}</div>${its.map(([kk, t]) => `<a class="it ${k === kk && !(g === 'Standards' && k === 'astd' && false) ? 'on' : ''}" data-go="#/reports/${kk}">${t}</a>`).join('')}`).join('')}
    <div class="hd" style="margin-top:12px">Filters</div>
    <div class="box"><label>Assignments</label><select class="sel" style="width:100%" id="gS">${[['active', 'Current Assignments'], ['archived', 'Archived']].map(([x, t]) => `<option value="${x}" ${(st.gStatus || 'active') === x ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="box"><label>Labels</label><select class="sel" style="width:100%" id="gL"><option value="">All</option>${DB.labels.map(l => `<option value="${l.id}" ${st.gLabel === l.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></div>
    <div class="box"><label>Class</label><select class="sel" style="width:100%" id="gC"><option value="">All</option>${DB.classes.map(c => `<option value="${c.id}" ${st.gClass === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div></div>
    <div class="content"><div class="bar"><span class="title">Reports</span><span class="grow"></span><button class="tb" data-act="repDl">${ic('dl')}Download</button></div><div class="rep"><h2>${esc(R.title)}</h2><div class="sub">Filtered by: ${(st.gStatus || 'active') === 'active' ? 'Current' : 'Archived'} assignments${st.gClass ? ' · ' + esc(CLS(st.gClass)?.name) : ''}</div>${R.html}</div></div></div>`;
  $('#gS').onchange = e => { st.gStatus = e.target.value; render(); }; $('#gL').onchange = e => { st.gLabel = e.target.value; render(); }; $('#gC').onchange = e => { st.gClass = e.target.value; render(); };
}
