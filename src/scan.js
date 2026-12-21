'use strict';
/* ============ Iskor scanner engine ============
   1. grayscale + adaptive threshold
   2. connected components -> square "bullseye" corner markers (probe test)
   3. for each 4-marker combination: homography unit-square -> image
   4. read the 28 identifier bits on the top/bottom marker lines, check CRC,
      look the key up in the form registry (tries all 4 rotations + mirror)
   5. read answer / ID / score bubbles from the registered layout            */
const Scan = (() => {
  function toGray(img) {
    const { data, width: w, height: h } = img; const g = new Uint8Array(w * h);
    for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (data[j] * 77 + data[j + 1] * 150 + data[j + 2] * 29) >> 8;
    return { g, w, h };
  }
  function downscale(G, f) {
    if (f <= 1) return G;
    const w = Math.floor(G.w / f), h = Math.floor(G.h / f), o = new Uint8Array(w * h), ff = f * f;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0; for (let dy = 0; dy < f; dy++) { const row = (y * f + dy) * G.w + x * f; for (let dx = 0; dx < f; dx++) s += G.g[row + dx]; }
      o[y * w + x] = s / ff;
    }
    return { g: o, w, h };
  }
  function threshold(S) {
    const { g, w, h } = S, W1 = w + 1, I = new Float64Array(W1 * (h + 1));
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += g[y * w + x]; I[(y + 1) * W1 + x + 1] = I[y * W1 + x + 1] + row; } }
    const r = Math.max(7, Math.round(w / 28)), B = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
        const sum = I[y1 * W1 + x1] - I[y0 * W1 + x1] - I[y1 * W1 + x0] + I[y0 * W1 + x0];
        const mean = sum / ((x1 - x0) * (y1 - y0));
        B[y * w + x] = g[y * w + x] < mean * 0.82 ? 1 : 0;
      }
    }
    return B;
  }
  function components(B, w, h) {
    const lab = new Int32Array(w * h), st = new Int32Array(w * h), out = [];
    let id = 0;
    for (let p = 0; p < w * h; p++) {
      if (!B[p] || lab[p]) continue;
      id++; let sp = 0; st[sp++] = p; lab[p] = id;
      let n = 0, sx = 0, sy = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
      while (sp) {
        const q = st[--sp], x = q % w, y = (q - x) / w;
        n++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && B[q - 1] && !lab[q - 1]) { lab[q - 1] = id; st[sp++] = q - 1; }
        if (x < w - 1 && B[q + 1] && !lab[q + 1]) { lab[q + 1] = id; st[sp++] = q + 1; }
        if (y > 0 && B[q - w] && !lab[q - w]) { lab[q - w] = id; st[sp++] = q - w; }
        if (y < h - 1 && B[q + w] && !lab[q + w]) { lab[q + w] = id; st[sp++] = q + w; }
      }
      if (n >= 30) out.push({ n, sx, sy, x0, x1, y0, y1 });
    }
    return out;
  }
  function detectMarkers(G) {
    const f0 = Math.max(1, Math.round(G.w / 1000));
    let m = detectAt(G, f0);
    if (m.length < 4 && f0 > 1) { const m1 = detectAt(G, 1); if (m1.length > m.length) m = m1; }
    return m;
  }
  function detectAt(G, f) {
    const S = downscale(G, f), B = threshold(S), { w, h } = S;
    const at = (x, y) => { x = Math.round(x); y = Math.round(y); return (x < 0 || y < 0 || x >= w || y >= h) ? 0 : B[y * w + x]; };
    const res = [];
    for (const c of components(B, w, h)) {
      const bw = c.x1 - c.x0 + 1, bh = c.y1 - c.y0 + 1, fill = c.n / (bw * bh);
      if (bw < 9 || bh < 9 || bw / bh > 2.5 || bh / bw > 2.5 || fill < 0.25 || fill > 0.92) continue;
      const s = Math.min(Math.sqrt(c.n / 0.64), (bw + bh) / 2);   // ring area = 0.64 * side^2 (bbox guards against a merged centre dot)
      if (s < 9) continue;
      const cx = c.sx / c.n, cy = c.sy / c.n;
      if (!at(cx, cy)) continue;                     // centre dot must be dark
      let dark = 0, white = 0;
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, ca = Math.cos(a), sa = Math.sin(a);
        if (at(cx + ca * 0.46 * s, cy + sa * 0.46 * s)) dark++;
        if (!at(cx + ca * 0.235 * s, cy + sa * 0.235 * s)) white++;
      }
      if (dark >= 13 && white >= 10) res.push({ x: (cx + 0.5) * f, y: (cy + 0.5) * f, size: s * f });
    }
    // merge duplicates
    const m = [];
    for (const r of res) if (!m.some(o => Math.hypot(o.x - r.x, o.y - r.y) < o.size * 0.5)) m.push(r);
    return m;
  }

  function solve(A, b) {
    const n = b.length; const M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-12) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  }
  function homog(c) {
    const src = [[0, 0], [1, 0], [1, 1], [0, 1]], A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = src[i], X = c[i].x, Y = c[i].y;
      A.push([x, y, 1, 0, 0, 0, -x * X, -y * X]); b.push(X);
      A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]); b.push(Y);
    }
    const h = solve(A, b); return h ? [...h, 1] : null;
  }
  const proj = (H, u, v) => { const w = H[6] * u + H[7] * v + 1; return [(H[0] * u + H[1] * v + H[2]) / w, (H[3] * u + H[4] * v + H[5]) / w]; };
  function pxPerMM(c, u, v) {
    const s = c[0].size * (1 - u) * (1 - v) + c[1].size * u * (1 - v) + c[2].size * u * v + c[3].size * (1 - u) * v;
    return s / K.MK;
  }
  function mean(G, x, y, r) {
    const { g, w, h } = G; r = Math.max(1, r);
    const x0 = Math.max(0, Math.floor(x - r)), x1 = Math.min(w - 1, Math.ceil(x + r));
    const y0 = Math.max(0, Math.floor(y - r)), y1 = Math.min(h - 1, Math.ceil(y + r));
    let s = 0, n = 0; const r2 = r * r;
    for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { if ((xx - x) ** 2 + (yy - y) ** 2 <= r2) { s += g[yy * w + xx]; n++; } }
    return n ? s / n : 255;
  }
  function sampleUV(G, H, c, u, v, rmm) { const [x, y] = proj(H, u, v); return mean(G, x, y, rmm * pxPerMM(c, u, v)); }

  function readBits(G, c) {
    const H = homog(c); if (!H) return null;
    const m = []; for (let i = 0; i < 28; i++) { const [u, v] = bitUV(i); m.push(sampleUV(G, H, c, u, v, 1.1)); }
    const gaps = []; for (let i = 0; i < 26; i++) { const [u, v] = gapUV(i); gaps.push(sampleUV(G, H, c, u, v, 0.45)); }
    gaps.sort((a, b) => a - b);
    const white = gaps[gaps.length >> 1];
    const black = c.reduce((s, p) => s + mean(G, p.x, p.y, Math.max(1, p.size * 0.08)), 0) / 4;
    if (white - black < 35) return null;
    const thr = (white + black) / 2;
    return { H, bits: m.map(x => x < thr ? 1 : 0), white, black };
  }
  /* the 4 corners must form a near-rectangle whose size, measured in marker widths, matches the decoded layout */
  function geomOK(c, L) {
    const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), ms = (c[0].size + c[1].size + c[2].size + c[3].size) / 4;
    const rw = (d(c[0], c[1]) + d(c[3], c[2])) / 2 / ms / (L.W / K.MK), rh = (d(c[0], c[3]) + d(c[1], c[2])) / 2 / ms / (L.H / K.MK);
    if (rw < 0.7 || rw > 1.45 || rh < 0.7 || rh > 1.45 || rw / rh < 0.75 || rw / rh > 1.33) return false;
    const cos = (o, a, b) => { const ux = a.x - o.x, uy = a.y - o.y, vx = b.x - o.x, vy = b.y - o.y; return Math.abs(ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy)); };
    return cos(c[0], c[1], c[3]) < 0.4 && cos(c[2], c[1], c[3]) < 0.4;
  }
  function tryDecode(G, pts, lookup) {
    const variants = [];
    for (const mirror of [false, true]) {
      const base = mirror ? [pts[0], pts[3], pts[2], pts[1]] : pts;
      for (let r = 0; r < 4; r++) variants.push([0, 1, 2, 3].map(k => base[(r + k) % 4]));
    }
    for (const c of variants) {
      const rb = readBits(G, c); if (!rb) continue;
      const key = decodeKey(rb.bits); if (key < 0) continue;
      const L = lookup(key); if (!L || !geomOK(c, L)) continue;
      return { key, L, H: rb.H, corners: c, white: rb.white, black: rb.black };
    }
    return null;
  }
  function readSheet(G, f) {
    const { L, H, corners: c, black } = f;
    const samp = b => sampleUV(G, H, c, b.x / L.W, b.y / L.H, K.BD / 2 * 0.55);
    const qm = L.q.map(q => q.b.map(samp));
    const idm = L.id.map(col => col.map(samp));
    const scm = L.score.map(col => col.map(samp));
    const all = [...qm.flat(), ...idm.flat(), ...scm.flat()].sort((a, b) => a - b);
    const gw = all.length ? all[Math.floor(all.length * 0.9)] : f.white;
    const dark = (row) => {
      const w = Math.max(Math.max(...row), gw * 0.85);
      return row.map(x => Math.max(0, Math.min(1, (w - x) / Math.max(20, w - black))));
    };
    const pick = d => {
      const mx = Math.max(...d);
      if (mx < 0.35) return [];
      return d.map((x, i) => [x, i]).filter(([x]) => x >= 0.35 && x >= mx * 0.72).map(([, i]) => i);
    };
    const qd = qm.map(dark), answers = qd.map(pick);
    const digit = col => { const d = dark(col), s = pick(d); return s.length === 1 ? String(s[0]) : s.length ? '?' : ''; };
    const id = idm.map(digit), score = scm.map(digit);
    const flags = [];
    answers.forEach((a, i) => { if (!a.length) flags.push({ q: i, t: 'blank' }); else if (a.length > 1) flags.push({ q: i, t: 'multi' }); });
    return { answers, qd, id: id.join(''), idBad: id.some(x => x === '?') || (L.id.length && id.every(x => x === '')), score: score.join(''), flags };
  }
  function findForms(G, marks, lookup, maxForms = 6) {
    let pool = marks.slice().sort((a, b) => b.size - a.size).slice(0, 16);
    const inside = (q, p) => { let sg = 0; for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4]; const c = Math.sign((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)); if (!c) return false; if (!sg) sg = c; else if (c !== sg) return false; } return true; };
    const out = [];
    while (pool.length >= 4 && out.length < maxForms) {
      const combos = []; const n = pool.length;
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) {
        const idx = [a, b, c, d], pts = idx.map(i => pool[i]);
        const sz = pts.map(p => p.size); if (Math.max(...sz) / Math.min(...sz) > 1.9) continue;
        const cx = pts.reduce((s, p) => s + p.x, 0) / 4, cy = pts.reduce((s, p) => s + p.y, 0) / 4;
        const ord = idx.map(i => ({ i, p: pool[i], a: Math.atan2(pool[i].y - cy, pool[i].x - cx) })).sort((x, y) => x.a - y.a);
        let area = 0, convex = true, sign = 0;
        for (let k = 0; k < 4; k++) {
          const p = ord[k].p, q = ord[(k + 1) % 4].p, r = ord[(k + 2) % 4].p;
          area += p.x * q.y - q.x * p.y;
          const cr = (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
          if (sign === 0) sign = Math.sign(cr); else if (Math.sign(cr) !== sign) convex = false;
        }
        area = Math.abs(area) / 2;
        const ms = Stats.mean(sz);
        if (!convex || area < ms * ms * 20) continue;
        const qp = ord.map(o => o.p);
        // a same-sized marker inside the quad usually means corners from two different sheets: try those sets last
        const nIn = pool.filter((m, i) => !idx.includes(i) && m.size > ms * 0.6 && inside(qp, m)).length;
        combos.push({ idx: ord.map(o => o.i), pts: qp, area, nIn });
      }
      combos.sort((x, y) => (x.nIn - y.nIn) || (y.area - x.area));
      let found = null;
      for (const cb of combos.slice(0, 300)) { const r = tryDecode(G, cb.pts, lookup); if (r) { found = r; found.used = cb.idx; break; } }
      if (!found) break;
      Object.assign(found, readSheet(G, found));
      out.push(found);
      pool = pool.filter((_, i) => !found.used.includes(i));
    }
    return out;
  }
  function scanImageData(img, lookup) {
    const G = toGray(img);
    const f0 = Math.max(1, Math.round(G.w / 1000));
    let marks = detectAt(G, f0), forms = findForms(G, marks, lookup);
    // small or blurred markers can vanish at reduced resolution: retry at full resolution
    if (f0 > 1 && (forms.length === 0 || marks.length > forms.length * 4)) {
      const m1 = detectAt(G, 1);
      if (m1.length > marks.length || (!forms.length && m1.length >= 4)) {
        const f1 = findForms(G, m1, lookup);
        if (f1.length >= forms.length) { marks = m1; forms = f1; }
      }
    }
    return { marks, forms };
  }
  /* overlay drawing helper */
  function drawOverlay(ctx, res, scale = 1, mirror = false) {
    const W = ctx.canvas.width;
    const X = x => (mirror ? W - x * scale : x * scale);
    ctx.lineWidth = 2;
    for (const m of res.marks) { ctx.strokeStyle = 'rgba(255,170,0,.9)'; ctx.strokeRect(X(m.x) - m.size * scale / 2, m.y * scale - m.size * scale / 2, m.size * scale, m.size * scale); }
    for (const f of res.forms) {
      const { L, H, corners: c } = f;
      ctx.strokeStyle = '#18c964'; ctx.lineWidth = 3; ctx.beginPath();
      c.forEach((p, i) => i ? ctx.lineTo(X(p.x), p.y * scale) : ctx.moveTo(X(p.x), p.y * scale)); ctx.closePath(); ctx.stroke();
      const dot = (b, on, col) => {
        const [x, y] = proj(H, b.x / L.W, b.y / L.H), r = K.BD / 2 * pxPerMM(c, b.x / L.W, b.y / L.H) * scale;
        ctx.beginPath(); ctx.arc(X(x), y * scale, r, 0, 7);
        if (on) { ctx.fillStyle = col; ctx.fill(); } else { ctx.strokeStyle = 'rgba(80,140,255,.55)'; ctx.lineWidth = 1; ctx.stroke(); }
      };
      L.q.forEach((q, i) => q.b.forEach((b, j) => dot(b, f.answers[i].includes(j), f.answers[i].length > 1 ? 'rgba(255,60,60,.6)' : 'rgba(24,201,100,.6)')));
      L.id.forEach((col, d) => col.forEach((b, k) => dot(b, f.id[d] === String(k), 'rgba(24,120,255,.6)')));
      L.score.forEach((col, d) => col.forEach((b, k) => dot(b, f.score[d] === String(k), 'rgba(24,120,255,.6)')));
    }
  }
  return { toGray, detectMarkers, detectAt, findForms, scanImageData, drawOverlay, homog, proj };
})();
