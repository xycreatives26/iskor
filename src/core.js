'use strict';
/* ============ Iskor core: utils, storage, model, scoring, stats ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const LETTERS = 'ABCDEFGHIJ';
const todayISO = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const fmtDate = iso => { if (!iso) return ''; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); const d = m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(iso); if (isNaN(d)) return iso; return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); };
const fmtDT = t => t ? new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
const round = (x, d = 1) => { const p = 10 ** d; return Math.round(x * p) / p; };
const pctStr = x => (x == null || isNaN(x)) ? '–' : Math.round(x) + '%';

/* ---------- storage (IndexedDB with localStorage fallback) ---------- */
const Store = {
  db: null,
  _open() {
    if (this._p) return this._p;
    this._p = new Promise((res, rej) => {
      try {
        const r = indexedDB.open('kwiz', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
    return this._p;
  },
  async get(k) {
    try {
      const d = await this._open();
      return await new Promise((res, rej) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
    } catch (e) { const v = localStorage.getItem('kwiz:' + k); return v ? JSON.parse(v) : undefined; }
  },
  async del(k) {
    try { const d = await this._open(); await new Promise(res => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = res; t.onerror = res; }); }
    catch (e) { localStorage.removeItem('kwiz:' + k); }
  },
  async set(k, v) {
    try {
      const d = await this._open();
      await new Promise((res, rej) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
    } catch (e) { localStorage.setItem('kwiz:' + k, JSON.stringify(v)); }
  }
};

function defaultDB() {
  return {
    v: 1,
    settings: {
      bands: [
        { name: 'Advanced', abbr: 'A', min: 90, color: '#9ccc65' },
        { name: 'Above Basic', abbr: 'AB', min: 80, color: '#c5e1a5' },
        { name: 'Basic', abbr: 'B', min: 70, color: '#fff59d' },
        { name: 'Below Basic', abbr: 'BB', min: 60, color: '#ffb74d' },
        { name: 'Far Below Basic', abbr: 'FBB', min: 0, color: '#ef9a9a' }
      ],
      bandName: 'Personal',
      sound: true, customSound: null, verify: false,
      cameraId: '', facingMe: false, pauseDefault: false,
      paper: 'A4', idDigits: 7, teacher: '', school: ''
    },
    classes: [], students: [], labels: [], standards: [],
    assignments: [], forms: {}, responses: []
  };
}
let DB = defaultDB();
let _saveT = null;
function save() { clearTimeout(_saveT); _saveT = setTimeout(() => Store.set('db', DB), 250); }
async function loadDB() {
  const d = await Store.get('db');
  if (d && d.v) { DB = Object.assign(defaultDB(), d); DB.settings = Object.assign(defaultDB().settings, d.settings || {}); }
}

/* ---------- lookups ---------- */
const byId = (arr, id) => arr.find(x => x.id === id);
function dropResponses(pred) { DB.responses.filter(pred).forEach(r => (r.imgs || []).forEach(k => Store.del(k))); DB.responses = DB.responses.filter(r => !pred(r)); }
const A = id => byId(DB.assignments, id);
const STU = id => byId(DB.students, id);
const CLS = id => byId(DB.classes, id);
const studentBySid = sid => DB.students.find(s => String(s.sid) === String(sid));
const studentsInClass = cid => DB.students.filter(s => (s.classIds || []).includes(cid)).sort((a, b) => a.name.localeCompare(b.name));
const responsesFor = aid => DB.responses.filter(r => r.assignmentId === aid);
const className = s => (s?.classIds || []).map(c => CLS(c)?.name).filter(Boolean).join(', ');

/* ---------- assignments & questions ---------- */
function newQ(choices = 5, points = 1) {
  return { type: 'mc', choices, key: [], points, partial: false, standardIds: [], text: '', choiceTexts: [], image: null };
}
function newAssignment({ name, desc = '', nQ = 10, points = 1, date = todayISO(), choices = 5, type = 'exam', possible = 100 }) {
  return {
    id: uid(), name, desc, date, type, status: 'active', labelIds: [], created: Date.now(),
    questions: type === 'exam' ? Array.from({ length: nQ }, () => newQ(choices, points)) : [],
    possible, versions: [{ id: 'v1', name: 'Primary Key', map: null }]
  };
}
function qLabels(q) {
  if (q.type === 'tf') return ['T', 'F'];
  if (q.type === 'rubric') return Array.from({ length: q.choices }, (_, i) => String(i));
  return LETTERS.slice(0, q.choices).split('');
}
const qMax = q => q.type === 'rubric' ? q.choices - 1 : q.points;
function keyStatus(a) {
  if (a.type === 'score') return 'Ready';
  const need = a.questions.filter(q => q.type !== 'rubric');
  if (!a.questions.length) return 'Blank Key';
  const have = need.filter(q => q.key.length).length;
  if (need.length && have === 0) return 'Blank Key';
  if (have < need.length) return 'Partial Key';
  return 'Ready';
}
const totalPoints = a => a.type === 'score' ? a.possible : a.questions.reduce((s, q) => s + (q.mode === 'bonus' || q.mode === 'exclude' ? 0 : qMax(q)), 0);
function versionMap(a, vid) {
  const v = a.versions.find(x => x.id === vid) || a.versions[0];
  return v.map || a.questions.map((_, i) => i);
}

/* ---------- scoring ---------- */
function scoreQ(q, sel) {
  sel = sel || [];
  const answered = sel.length > 0;
  if (q.type === 'rubric') {
    const pts = sel.length === 1 ? sel[0] : 0;
    return { pts, max: q.choices - 1, correct: pts === q.choices - 1, answered };
  }
  const max = q.points;
  if (!q.key.length) return { pts: 0, max, correct: false, nokey: true, answered };
  if (q.type === 'ms') {
    const k = new Set(q.key); const right = sel.filter(i => k.has(i)).length, wrong = sel.length - right;
    const exact = right === k.size && wrong === 0;
    const pts = exact ? max : (q.partial ? Math.max(0, max * (right - wrong) / k.size) : 0);
    return { pts, max, correct: exact, answered };
  }
  const ok = sel.length === 1 && q.key.includes(sel[0]);
  return { pts: ok ? max : 0, max, correct: ok, answered, multi: sel.length > 1 };
}
/* question mode: normal | bonus (adds points, not to max) | credit (everyone gets full credit) | exclude (ignored) */
function scoreResponse(a, r) {
  if (a.type === 'score') {
    const pts = Number(r.score) || 0;
    return { pts, max: a.possible, pct: a.possible ? 100 * pts / a.possible : 0, missed: [], per: [] };
  }
  let pts = 0, max = 0; const per = [], missed = [];
  const pen = +a.penalty || 0;
  a.questions.forEach((q, i) => {
    const mode = q.mode || 'normal';
    let s = scoreQ(q, r.answers?.[i]);
    if (mode === 'exclude') s = { ...s, pts: 0, max: 0, excluded: true, correct: true };
    else if (mode === 'credit') s = { ...s, pts: qMax(q), max: qMax(q), correct: true, nokey: false };
    else if (mode === 'bonus') s = { ...s, max: 0 };
    if (!s.excluded && !s.nokey && pen && q.type !== 'rubric' && s.answered && !s.correct && mode === 'normal') s = { ...s, pts: s.pts - pen * q.points, penalized: true };
    per.push(s);
    if (!s.nokey && !s.excluded) { pts += s.pts; max += s.max; }
    if (!s.correct && !s.nokey && !s.excluded && mode !== 'bonus') missed.push(i + 1);
  });
  pts = Math.max(0, pts);
  return { pts: round(pts, 2), max, pct: max ? 100 * pts / max : 0, missed, per };
}
function bands() { return [...DB.settings.bands].sort((a, b) => b.min - a.min); }
function bandFor(pct) { return bands().find(b => pct >= b.min) || bands()[bands().length - 1]; }

/* ---------- statistics ---------- */
const Stats = {
  mean: a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN,
  median(a) { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; },
  sd(a) { if (a.length < 2) return 0; const m = Stats.mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); },
  corr(x, y) {
    const n = x.length; if (n < 3) return NaN; const mx = Stats.mean(x), my = Stats.mean(y); let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
    return (sxx && syy) ? sxy / Math.sqrt(sxx * syy) : NaN;
  }
};

/* Item analysis for an assignment's responses */
function itemAnalysis(a, rs) {
  const scored = rs.map(r => ({ r, s: scoreResponse(a, r) }));
  const totals = scored.map(x => x.s.pts);
  const n = scored.length;
  const sorted = [...scored].sort((x, y) => y.s.pts - x.s.pts);
  const g = Math.max(1, Math.round(n * 0.27));
  const upper = sorted.slice(0, g), lower = sorted.slice(-g);
  const items = a.questions.map((q, i) => {
    const nb = qLabels(q).length;
    const counts = Array(nb).fill(0); let blank = 0, multi = 0, correct = 0;
    const corr01 = [], rest = [];
    scored.forEach(({ r, s }) => {
      const sel = r.answers?.[i] || [];
      if (!sel.length) blank++; else if (sel.length > 1 && q.type !== 'ms') multi++;
      sel.forEach(k => { if (k < nb) counts[k]++; });
      const c = s.per[i]?.correct ? 1 : 0; correct += c;
      corr01.push(c); rest.push(s.pts - (s.per[i]?.pts || 0));
    });
    const pU = upper.filter(x => x.s.per[i]?.correct).length / g;
    const pL = lower.filter(x => x.s.per[i]?.correct).length / g;
    return {
      i, q, counts, blank, multi, correct, n,
      p: n ? correct / n : NaN,
      D: n >= 2 ? pU - pL : NaN,
      rpb: Stats.corr(corr01, rest)
    };
  });
  // KR-20 (dichotomous items with keys)
  const dich = items.filter(it => it.q.type !== 'rubric' && it.q.key.length);
  let kr20 = NaN;
  if (dich.length > 1 && n > 2) {
    const sumpq = dich.reduce((s, it) => s + it.p * (1 - it.p), 0);
    const tot = scored.map(({ s }) => dich.reduce((k, it) => k + (s.per[it.i]?.correct ? 1 : 0), 0));
    const v = Stats.sd(tot) ** 2;
    if (v > 0) kr20 = (dich.length / (dich.length - 1)) * (1 - sumpq / v);
  }
  // distractor analysis: share of upper / lower group choosing each option
  items.forEach(it => {
    const nb = it.counts.length;
    it.up = Array(nb).fill(0); it.lo = Array(nb).fill(0);
    upper.forEach(x => (x.r.answers?.[it.i] || []).forEach(k => k < nb && it.up[k]++));
    lower.forEach(x => (x.r.answers?.[it.i] || []).forEach(k => k < nb && it.lo[k]++));
    it.up = it.up.map(c => c / g); it.lo = it.lo.map(c => c / g);
  });
  const sdPts = Stats.sd(totals);
  return { items, kr20, totals, sem: isNaN(kr20) ? NaN : sdPts * Math.sqrt(Math.max(0, 1 - kr20)), sdPts };
}

/* ---------- CSV ---------- */
function toCSV(rows) {
  return rows.map(r => r.map(v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');
}
function parseCSV(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === '\t') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
function download(name, content, type = 'text/plain') {
  const b = content instanceof Blob ? content : new Blob([content], { type });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function downloadXLS(name, rows) {
  const html = '<html><head><meta charset="utf-8"></head><body><table border="1">' +
    rows.map((r, i) => '<tr>' + r.map(v => (i ? '<td>' : '<th>') + esc(v) + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</table></body></html>';
  download(name, html, 'application/vnd.ms-excel');
}
