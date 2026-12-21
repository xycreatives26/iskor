'use strict';
/* ============ Answer-sheet geometry, form-ID code, SVG rendering ============
   All sizes are millimetres. Origin = centre of the top-left marker.
   Markers sit at the four corners (0,0) (W,0) (W,H) (0,H).
   The 28-bit form identifier is printed as two rows of 14 bubbles lying ON the
   top and bottom marker-to-marker lines, so the scanner can read it from the
   markers alone, before it knows the sheet's layout. */
const K = { MK: 9, MKW: 5.4, MKC: 2.7, BD: 4.4, P: 5.8, NB: 14, MINW: 96 };

function crc8(bytes) {
  let c = 0xA5;
  for (const b of bytes) { c ^= b; for (let i = 0; i < 8; i++) c = (c & 0x80) ? ((c << 1) ^ 0x07) & 0xff : (c << 1) & 0xff; }
  return c;
}
function encodeKey(key) {
  const c = crc8([(key >> 16) & 0x0f, (key >> 8) & 0xff, key & 0xff]);
  const bits = [];
  for (let i = 19; i >= 0; i--) bits.push((key >> i) & 1);
  for (let i = 7; i >= 0; i--) bits.push((c >> i) & 1);
  return bits;
}
function decodeKey(bits) {
  let key = 0, c = 0;
  for (let i = 0; i < 20; i++) key = key * 2 + bits[i];
  for (let i = 20; i < 28; i++) c = c * 2 + bits[i];
  if (key <= 0 || key >= 0xFFFFF) return -1;
  return crc8([(key >> 16) & 0x0f, (key >> 8) & 0xff, key & 0xff]) === c ? key : -1;
}
/* bit i -> normalised (u,v); i<14 top row, else bottom row */
function bitUV(i) { const j = i % K.NB; return [(j + 1.5) / (K.NB + 2), i < K.NB ? 0 : 1]; }
function gapUV(i) { const j = i % (K.NB - 1); return [(j + 2) / (K.NB + 2), i < K.NB - 1 ? 0 : 1]; }

/* params: { qLabels:[[..],..], idDigits, scoreDigits, alt, title } */
function makeLayout(p) {
  const P = K.P, mk = K.MK;
  const nQ = p.qLabels.length;
  const maxC = nQ ? Math.max(2, ...p.qLabels.map(l => l.length)) : 0;
  const colW = 9 + maxC * P + 3;
  const idW = p.idDigits ? p.idDigits * P + 4 : 0;
  const scW = p.scoreDigits ? p.scoreDigits * P + 4 : 0;
  const side = (idW ? idW + 3 : 0) + (scW ? scW + 3 : 0);
  const maxCols = Math.max(1, Math.floor((178 - side) / colW));
  const cols = nQ ? Math.min(maxCols, Math.max(1, Math.ceil(nQ / 25))) : 0;
  const rows = nQ ? Math.ceil(nQ / cols) : 0;
  const y0 = mk / 2 + 12.5;            // top of answer area
  const L = { p, cols, rows, q: [], id: [], score: [], r: K.BD / 2, y0 };
  for (let i = 0; i < nQ; i++) {
    const c = Math.floor(i / rows), rr = i % rows;
    const x = 2 + c * colW, y = y0 + P / 2 + rr * P;
    L.q.push({ n: i + 1, x, y, labels: p.qLabels[i], b: p.qLabels[i].map((_, j) => ({ x: x + 9 + P / 2 + j * P, y })) });
  }
  let x = 2 + cols * colW + (cols ? 2 : 0);
  const gridTop = y0 + 7.5;
  if (p.idDigits) {
    L.idX = x;
    for (let d = 0; d < p.idDigits; d++) L.id.push(Array.from({ length: 10 }, (_, k) => ({ x: x + 2 + P / 2 + d * P, y: gridTop + P / 2 + k * P })));
    x += idW + 3;
  }
  if (p.scoreDigits) {
    L.scX = x;
    for (let d = 0; d < p.scoreDigits; d++) L.score.push(Array.from({ length: 10 }, (_, k) => ({ x: x + 2 + P / 2 + d * P, y: gridTop + P / 2 + k * P })));
    x += scW + 3;
  }
  const contentW = x;
  const gridBottom = (p.idDigits || p.scoreDigits) ? gridTop + 10 * P : y0;
  const qBottom = y0 + rows * P;
  L.W = Math.max(K.MINW, contentW + 4);
  L.H = Math.max(qBottom, gridBottom) + 7;
  L.gridTop = gridTop;
  return L;
}

/* ---------- form registry: key -> layout params (stored in DB.forms) ---------- */
function layoutParamsFor(a, vid, opt = {}) {
  if (!a) return { qLabels: Array.from({ length: opt.nQ || 10 }, () => LETTERS.slice(0, opt.choices || 5).split('')), idDigits: opt.idDigits ?? 7, scoreDigits: 0 };
  if (a.type === 'score') return { qLabels: [], idDigits: opt.idDigits ?? 7, scoreDigits: String(Math.max(1, Math.floor(a.possible))).length };
  const map = versionMap(a, vid);
  return { qLabels: map.map(i => qLabels(a.questions[i])), idDigits: opt.idDigits ?? 7, scoreDigits: 0 };
}
function registerForm(aid, vid, params, extra = {}) {
  const sig = JSON.stringify([aid, vid, params.custom ? params.q.map(q => [q.pos, q.b.map(b => [round(b.x, 2), round(b.y, 2)])]) : params.qLabels, params.idDigits, params.scoreDigits, extra.page, extra.studentId, params.W, params.H]);
  for (const k in DB.forms) if (DB.forms[k].sig === sig) return +k;
  let key;
  do { key = 1 + Math.floor(Math.random() * 0xFFFFD); } while (DB.forms[key]);
  DB.forms[key] = { key, sig, assignmentId: aid, versionId: vid, params, created: Date.now(), ...extra };
  save();
  return key;
}
const _layoutCache = {};
function layoutForKey(key) {
  const f = DB.forms[key]; if (!f) return null;
  if (!_layoutCache[key]) { _layoutCache[key] = f.params.custom ? { ...f.params } : makeLayout(f.params); _layoutCache[key].key = key; _layoutCache[key].form = f; }
  return _layoutCache[key];
}

/* ---------- SVG rendering of one answer sheet ---------- */
function formSVG(L, key, o = {}) {
  const { W, H } = L, mk = K.MK, P = K.P, r = K.BD / 2;
  const ox = -(mk / 2 + 3), oy = -(mk / 2 + 3), sw = W + mk + 6, sh = H + mk + 9;
  const sc = o.scale || 1;
  const t = [];
  t.push(`<svg xmlns="http://www.w3.org/2000/svg" class="sheet" width="${(sw * sc).toFixed(2)}mm" height="${(sh * sc).toFixed(2)}mm" viewBox="${ox} ${oy} ${sw} ${sh}" font-family="Arial,Helvetica,sans-serif">`);
  t.push(`<rect x="${ox}" y="${oy}" width="${sw}" height="${sh}" fill="#fff"/>`);
  t.push(`<rect x="${-mk / 2 - 1.6}" y="${-mk / 2 - 1.6}" width="${W + mk + 3.2}" height="${H + mk + 3.2}" rx="2" fill="none" stroke="#b9c0c8" stroke-width="0.3"/>`);
  for (const [cx, cy] of [[0, 0], [W, 0], [W, H], [0, H]]) {
    t.push(`<rect x="${cx - mk / 2}" y="${cy - mk / 2}" width="${mk}" height="${mk}" fill="#000"/>`);
    t.push(`<rect x="${cx - K.MKW / 2}" y="${cy - K.MKW / 2}" width="${K.MKW}" height="${K.MKW}" fill="#fff"/>`);
    t.push(`<rect x="${cx - K.MKC / 2}" y="${cy - K.MKC / 2}" width="${K.MKC}" height="${K.MKC}" fill="#000"/>`);
  }
  // form identifier bits
  const bits = encodeKey(key);
  bits.forEach((b, i) => {
    const [u, v] = bitUV(i);
    t.push(`<circle cx="${(u * W).toFixed(3)}" cy="${(v * H).toFixed(3)}" r="${r}" fill="${b ? '#000' : '#fff'}" stroke="#000" stroke-width="0.3"/>`);
  });
  t.push(`<text x="${W / 2}" y="${H + mk / 2 + 2.6}" font-size="2.1" fill="#777" text-anchor="middle">ISKOR CODE · DO NOT MARK  ·  #${key}</text>`);
  // header
  const title = o.title || 'Answer Sheet';
  t.push(`<text x="2" y="${mk / 2 + 4.3}" font-size="3.4" font-weight="bold" fill="#111">${esc(title.length > 48 ? title.slice(0, 47) + '…' : title)}</text>`);
  if (o.version) t.push(`<text x="${W - 2}" y="${mk / 2 + 4.3}" font-size="3" font-weight="bold" fill="#111" text-anchor="end">${esc(o.version)}</text>`);
  const nameY = mk / 2 + 10;
  if (o.name) t.push(`<text x="2" y="${nameY}" font-size="3" fill="#111">Name: <tspan font-weight="bold">${esc(o.name)}</tspan></text>`);
  else { t.push(`<text x="2" y="${nameY}" font-size="2.8" fill="#333">Name:</text><line x1="12" y1="${nameY + 0.6}" x2="${Math.min(W - 30, 80)}" y2="${nameY + 0.6}" stroke="#555" stroke-width="0.25"/>`); }
  t.push(`<text x="${W - 2}" y="${nameY}" font-size="2.6" fill="#333" text-anchor="end">${o.sub ? esc(o.sub) : 'Date: ________'}</text>`);
  // questions
  L.q.forEach((q, i) => {
    if (o.alt && (i % L.rows) % 2 === 1) t.push(`<rect x="${q.x}" y="${q.y - P / 2}" width="${9 + q.b.length * P + 1}" height="${P}" fill="#eef1f4"/>`);
    t.push(`<text x="${q.x + 7}" y="${q.y + 1.05}" font-size="2.9" font-weight="bold" fill="#111" text-anchor="end">${q.n}</text>`);
    q.b.forEach((b, j) => {
      const fill = o.fill && o.fill[i] && o.fill[i].includes(j);
      t.push(`<circle cx="${b.x.toFixed(3)}" cy="${b.y}" r="${r}" fill="${fill ? (o.fillColor || '#333') : '#fff'}" stroke="#000" stroke-width="0.25"/>`);
      if (!fill) t.push(`<text x="${b.x.toFixed(3)}" y="${b.y + 0.85}" font-size="2.3" fill="#b4b4b4" text-anchor="middle">${esc(q.labels[j])}</text>`);
    });
  });
  // id grid
  const grid = (cells, x0, label, pre) => {
    const n = cells.length;
    t.push(`<text x="${x0 + 2}" y="${L.y0 + 0.2}" font-size="2.3" font-weight="bold" fill="#111">${label}</text>`);
    for (let d = 0; d < n; d++) {
      const cx = cells[d][0].x;
      t.push(`<rect x="${cx - P / 2 + 0.3}" y="${L.y0 + 1.2}" width="${P - 0.6}" height="5" fill="#fff" stroke="#777" stroke-width="0.25"/>`);
      if (pre) t.push(`<text x="${cx}" y="${L.y0 + 5}" font-size="3.4" font-weight="bold" text-anchor="middle">${pre[d] ?? ''}</text>`);
      cells[d].forEach((b, k) => {
        const fill = pre && pre[d] === String(k);
        t.push(`<circle cx="${b.x.toFixed(3)}" cy="${b.y.toFixed(3)}" r="${r}" fill="${fill ? '#000' : '#fff'}" stroke="#000" stroke-width="0.25"/>`);
        if (!fill) t.push(`<text x="${b.x.toFixed(3)}" y="${(b.y + 0.85).toFixed(3)}" font-size="2.3" fill="#b4b4b4" text-anchor="middle">${k}</text>`);
      });
    }
  };
  if (L.id.length) {
    let pre = null;
    if (o.sid) { const s = String(o.sid).replace(/\D/g, ''); if (s.length <= L.id.length) pre = s.padStart(L.id.length, '0').split(''); }
    grid(L.id, L.idX, 'STUDENT ID', pre);
  }
  if (L.score.length) grid(L.score, L.scX, 'SCORE', o.scoreFill ? String(o.scoreFill).padStart(L.score.length, '0').split('') : null);
  t.push('</svg>');
  return t.join('');
}
