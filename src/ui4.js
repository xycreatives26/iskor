'use strict';
/* ============ UI part 4: scanning (webcam + image files) ============ */
let _ac = null;
function beep(ok = true) {
  if (!DB.settings.sound) return;
  if (ok && DB.settings.customSound) { try { new Audio(DB.settings.customSound).play(); return; } catch (e) { } }
  try {
    _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
    const tones = ok ? [[880, 0], [1320, 0.08]] : [[220, 0], [180, 0.12]];
    tones.forEach(([f, t0]) => {
      const o = _ac.createOscillator(), g = _ac.createGain(); o.frequency.value = f; o.type = ok ? 'sine' : 'square';
      g.gain.setValueAtTime(0.0001, _ac.currentTime + t0); g.gain.exponentialRampToValueAtTime(0.25, _ac.currentTime + t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, _ac.currentTime + t0 + (ok ? 0.12 : 0.2));
      o.connect(g).connect(_ac.destination); o.start(_ac.currentTime + t0); o.stop(_ac.currentTime + t0 + 0.25);
    });
  } catch (e) { }
}
UI.scanLog = [];

/* apply one decoded form to the database */
function applyScan(f, source) {
  const form = DB.forms[f.key], L = f.L;
  const posOf = (qq, i) => qq.pos ?? i;
  if (Scanner.keyAid) {
    const a = A(Scanner.keyAid);
    if (form.assignmentId && form.assignmentId !== a.id) return { ok: false, msg: 'This form belongs to a different assignment' };
    const map = form.assignmentId ? versionMap(a, form.versionId) : a.questions.map((_, i) => i);
    let n = 0;
    L.q.forEach((qq, i) => {
      const qi = map[posOf(qq, i)]; if (qi == null || qi >= a.questions.length) return; const q = a.questions[qi];
      if (q.type === 'rubric') return; const sel = f.answers[i].filter(k => k < qLabels(q).length);
      if (sel.length) { q.key = q.type === 'tf' ? [sel[0]] : sel; if (q.type === 'mc' && sel.length > 1) q.type = 'ms'; n++; }
    });
    save();
    return { ok: true, key: true, a, msg: `Answer key set for ${n} question(s)` };
  }
  let aid = form.assignmentId, vid = form.versionId || 'v1';
  if (!aid) { aid = Scanner.genericAid; vid = 'v1'; if (!aid) return { ok: false, msg: 'Generic form: choose “Generic forms belong to” first' }; }
  const a = A(aid); if (!a) return { ok: false, msg: 'The assignment for this form was deleted' };
  const student = form.studentId ? STU(form.studentId) : (!f.idBad && f.id ? findStudentBySid(f.id) : null);
  const rawId = form.studentId ? (student?.sid || '') : f.id;
  if (!student && !String(rawId).replace(/\?/g, '')) return { ok: false, msg: 'No student ID was bubbled', a };
  const map = form.assignmentId ? versionMap(a, vid) : a.questions.map((_, i) => i);
  let r = DB.responses.find(x => x.assignmentId === aid && (student ? x.studentId === student.id : (!x.studentId && x.rawId === rawId)));
  const isNew = !r;
  if (!r) r = { id: uid(), assignmentId: aid, versionId: vid, studentId: student?.id || null, rawId, answers: a.questions.map(() => []), flags: [], pages: [], imgs: [] };
  else if (!form.quiz) { r.answers = a.questions.map(() => []); r.flags = []; }
  r.versionId = vid; r.scannedAt = Date.now(); r.source = source; r.rawId = rawId || r.rawId;
  const newFlags = [];
  L.q.forEach((qq, i) => {
    const qi = map[posOf(qq, i)]; if (qi == null || qi >= a.questions.length) return;
    const q = a.questions[qi], sel = f.answers[i].filter(k => k < qLabels(q).length);
    r.answers[qi] = sel; r.flags = (r.flags || []).filter(x => x.q !== qi);
    if (!sel.length && q.type !== 'rubric') newFlags.push({ q: qi, t: 'blank' });
    else if (sel.length > 1 && q.type !== 'ms') newFlags.push({ q: qi, t: 'multi' });
  });
  if (a.type === 'score') { const v = f.score.replace(/\?/g, ''); r.score = v === '' ? 0 : +v; if (f.score.includes('?') || r.score > a.possible) newFlags.push({ q: -1, t: 'score' }); }
  r.flags = [...(r.flags || []), ...newFlags];
  if (form.quiz) r.pages = [...new Set([...(r.pages || []), form.page])].sort((x, y) => x - y);
  if (isNew) DB.responses.push(r);
  save();
  return { ok: true, a, r, student, newFlags, isNew, page: form.quiz ? form.page : null, idBad: f.idBad };
}
function logScan(res) {
  const e = { t: Date.now(), ...res };
  if (res.ok && res.r) { const sc = scoreResponse(res.a, res.r); e.score = sc; }
  UI.scanLog.unshift(e); UI.scanLog = UI.scanLog.slice(0, 200);
  drawLog();
}
function drawLog() {
  const box = $('#scanLog'); if (!box) return;
  box.innerHTML = UI.scanLog.length ? UI.scanLog.map((e, i) => {
    if (!e.ok) return `<div class="e err"><div><b>Not saved</b><br><small>${esc(e.msg)}</small></div><small>${fmtDT(e.t)}</small></div>`;
    if (e.key) return `<div class="e"><div><b>${esc(e.a.name)}</b><br><small>${esc(e.msg)}</small></div><small>${fmtDT(e.t)}</small></div>`;
    const who = e.student ? esc(e.student.name) : `<span class="bad">Unknown ID ${esc(e.r.rawId)}</span> <a data-act="scAddStu" data-i="${i}">add student</a>`;
    const warn = e.newFlags?.length ? `<br><small class="bad">${e.newFlags.length} question(s) blank or double-marked</small>` : '';
    return `<div class="e ${e.newFlags?.length || !e.student ? 'warn' : ''}"><div>${who}<br><small>${esc(e.a.name)}${e.page ? ' · page ' + e.page : ''}${e.isNew ? '' : ' · updated'}</small>${warn}<br><a class="small" data-act="scReview" data-i="${i}">review</a></div>
      <div class="right"><div class="s">${e.a.type === 'score' ? e.r.score : pctStr(e.score.pct)}</div><small>${e.score.pts}/${round(e.score.max, 2)}</small></div></div>`;
  }).join('') : '<div class="empty">Scanned papers appear here.<br><br>Hold each sheet flat, fully inside the camera view, with all four corner squares visible.</div>';
}
ACT.scReview = el => { const e = UI.scanLog[+el.dataset.i]; Scanner.pause(); UI.afterEdit = () => Scanner.resume(); UI.onClose = () => Scanner.resume(); responseEditor(e.a, byId(DB.responses, e.r.id)); };
ACT.scAddStu = el => { const e = UI.scanLog[+el.dataset.i]; Scanner.pause(); UI.onClose = () => Scanner.resume(); studentDialog(null, s => { const r = byId(DB.responses, e.r.id); if (r) r.studentId = s.id; e.student = s; save(); drawLog(); Scanner.resume(); }, { sid: e.r.rawId, classIds: e.a.classIds || [] }); };

async function saveScanImage(r, canvas, corners, page) {
  if (!r || !canvas || DB.settings.saveImages === false) return;
  const xs = corners.map(p => p.x), ys = corners.map(p => p.y), pad = 0.06 * (Math.max(...xs) - Math.min(...xs));
  const x0 = Math.max(0, Math.min(...xs) - pad), y0 = Math.max(0, Math.min(...ys) - pad), x1 = Math.min(canvas.width, Math.max(...xs) + pad), y1 = Math.min(canvas.height, Math.max(...ys) + pad);
  const s = Math.min(1, 1000 / Math.max(x1 - x0, y1 - y0)); const c = document.createElement('canvas'); c.width = (x1 - x0) * s; c.height = (y1 - y0) * s;
  c.getContext('2d').drawImage(canvas, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height);
  const k = 'img:' + r.id + (page ? ':p' + page : '');
  await Store.set(k, c.toDataURL('image/jpeg', 0.6));
  r.imgs = [...new Set([...(r.imgs || []), k])]; save();
}

/* ---- live camera scanner ---- */
const Scanner = {
  active: false, paused: false, stream: null, keyAid: null, genericAid: '', prevSig: '', same: 0, recent: new Map(), work: document.createElement('canvas'),
  async start() {
    const v = $('#scVideo'); if (!v) return;
    if (this.stream) this.stop();
    if (!navigator.mediaDevices?.getUserMedia) { this.msg('Camera access is not available here. Open Iskor in Chrome or Edge (double-click the file), or serve it from localhost.'); return; }
    try {
      const id = DB.settings.cameraId;
      const video = id ? { deviceId: { exact: id }, width: { ideal: 1920 }, height: { ideal: 1080 } } : { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } };
      this.stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
    } catch (e) { this.msg(e.name === 'NotAllowedError' ? 'Camera permission was denied. Allow camera access in the browser address bar, then press Start.' : 'Could not open the camera: ' + e.message); return; }
    v.srcObject = this.stream; await v.play().catch(() => { });
    this.active = true; this.paused = false; this.msg('');
    this.fillCams(); this.btn(); this.loop();
  },
  stop() { this.active = false; clearTimeout(this.t); if (this.stream) this.stream.getTracks().forEach(t => t.stop()); this.stream = null; },
  pause() { if (this.active) { this.paused = true; this.btn(); } },
  resume() { if (this.active && this.paused) { this.paused = false; this.btn(); this.loop(); } },
  msg(m) { const e = $('#scMsg'); if (e) { e.innerHTML = m; e.style.display = m ? 'block' : 'none'; } },
  btn() { const b = $('#scBtn'); if (b) b.innerHTML = !this.active ? `${ic('play', 16)}Start camera` : this.paused ? `${ic('play', 16)}Resume` : `${ic('pause', 16)}Pause`; },
  async fillCams() {
    const sel = $('#scCam'); if (!sel) return;
    const devs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
    sel.innerHTML = `<option value="">Any camera</option>` + devs.map((d, i) => `<option value="${d.deviceId}" ${DB.settings.cameraId === d.deviceId ? 'selected' : ''}>${esc(d.label || 'Camera ' + (i + 1))}</option>`).join('');
  },
  loop() {
    if (!this.active || this.paused) return;
    const v = $('#scVideo'), ov = $('#scOver'); if (!v || !ov) { this.stop(); return; }
    if (v.readyState >= 2 && v.videoWidth) {
      const w = v.videoWidth, h = v.videoHeight, c = this.work; if (c.width !== w) { c.width = w; c.height = h; }
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(v, 0, 0, w, h);
      const res = Scan.scanImageData(x.getImageData(0, 0, w, h), layoutForKey);
      if (ov.width !== w) { ov.width = w; ov.height = h; }
      const ox = ov.getContext('2d'); ox.clearRect(0, 0, w, h); Scan.drawOverlay(ox, res);
      const now = Date.now();
      for (const [k, t] of this.recent) if (now - t > 6000) this.recent.delete(k);
      if (res.forms.length) {
        const sig = res.forms.map(f => f.key + '|' + f.id + '|' + f.score + '|' + JSON.stringify(f.answers)).join('#');
        if (sig === this.prevSig) this.same++; else { this.prevSig = sig; this.same = 1; }
        if (this.same === 2 && !this.recent.has(sig)) {
          this.recent.set(sig, now);
          let anyFlag = null;
          res.forms.forEach(f => {
            const r = applyScan(f, 'camera'); beep(r.ok); logScan(r);
            if (r.ok && r.r) saveScanImage(r.r, c, f.corners, r.page);
            if (r.ok && r.newFlags?.length && DB.settings.verify) anyFlag = r;
            if (r.ok && r.key) { this.stop(); toast(r.msg); setTimeout(() => go(`#/a/${r.a.id}/keys`), 600); }
          });
          const fl = $('#scFlash'); if (fl) { fl.style.opacity = 1; setTimeout(() => fl.style.opacity = 0, 250); }
          if (anyFlag) { this.pause(); UI.afterEdit = () => this.resume(); UI.onClose = () => this.resume(); responseEditor(anyFlag.a, anyFlag.r); }
        }
      } else { this.prevSig = ''; this.same = 0; }
      const st = $('#scStat'); if (st) st.textContent = res.forms.length ? `Reading ${res.forms.length} form(s)…` : res.marks.length ? `${res.marks.length}/4 corner markers found — show the whole sheet` : 'Looking for a Iskor sheet…';
    }
    this.t = setTimeout(() => this.loop(), 70);
  }
};

function vScan(v, parts, q) {
  Scanner.keyAid = q.key || null;
  if (q.a) Scanner.genericAid = q.a;
  const ka = Scanner.keyAid ? A(Scanner.keyAid) : null;
  const actives = DB.assignments.filter(a => a.status === 'active');
  const mirror = DB.settings.facingMe ? 'transform:scaleX(-1)' : '';
  v.innerHTML = `<div class="scanwrap"><div>
    <h1 style="margin-bottom:8px">${ka ? 'Scan Answer Key — ' + esc(ka.name) : 'Scan Forms'}</h1>
    ${ka ? '<p class="muted" style="margin-top:0">Fill in one answer sheet (or quiz) with the correct answers and hold it up to the camera. The key is set from the bubbles you marked.</p>' : ''}
    <div class="camera" style="aspect-ratio:16/9"><video id="scVideo" playsinline muted style="${mirror}"></video><canvas id="scOver" style="${mirror}"></canvas>
      <div id="scFlash" style="position:absolute;inset:0;background:rgba(24,201,100,.35);opacity:0;transition:opacity .25s;pointer-events:none"></div>
      <div class="msg" id="scMsg">${ic('cam', 34)}<br>Press <b>Start camera</b>, then hold each sheet in view.<br><span class="small">Iskor reads the four corner squares, decodes the form-identifier bubbles, and grades instantly.</span></div></div>
    <div class="ctrl"><button class="btn" id="scBtn">${ic('play', 16)}Start camera</button>
      <select class="sel" id="scCam" title="Camera"><option value="">Any camera</option></select>
      <label class="small"><input type="checkbox" id="scMir" ${DB.settings.facingMe ? 'checked' : ''}> Camera is facing me (mirror)</label>
      <label class="small"><input type="checkbox" id="scVer" ${DB.settings.verify ? 'checked' : ''}> Stop on blank / double marks</label>
      <span class="grow"></span><span class="small muted" id="scStat"></span></div>
    ${ka ? '' : `<div class="ctrl"><label class="small">Generic forms belong to: <select class="sel" id="scGen"><option value="">— choose assignment —</option>${actives.map(a => `<option value="${a.id}" ${Scanner.genericAid === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
      <label class="btn ghost sm">${ic('up', 15)}Scan image files<input type="file" id="scUp" accept="image/*" multiple hidden></label>
      ${q.a ? `<a class="small" data-go="#/a/${q.a}/responses">← back to ${esc(A(q.a)?.name || 'assignment')}</a>` : ''}</div>`}
  </div><div><h2>Results</h2><div class="log" id="scanLog"></div></div></div>`;
  drawLog();
  $('#scBtn').onclick = () => { if (!Scanner.active) Scanner.start(); else if (Scanner.paused) Scanner.resume(); else Scanner.pause(); };
  $('#scCam').onchange = e => { DB.settings.cameraId = e.target.value; save(); if (Scanner.active) { Scanner.stop(); Scanner.start(); } };
  $('#scMir').onchange = e => { DB.settings.facingMe = e.target.checked; save(); $('#scVideo').style.transform = $('#scOver').style.transform = e.target.checked ? 'scaleX(-1)' : ''; };
  $('#scVer').onchange = e => { DB.settings.verify = e.target.checked; save(); };
  const g = $('#scGen'); if (g) g.onchange = e => Scanner.genericAid = e.target.value;
  const up = $('#scUp'); if (up) up.onchange = e => scanFiles([...e.target.files], {});
  if (Scanner.active && Scanner.stream) {          // screen re-drawn while scanning: re-attach the running camera
    const vv = $('#scVideo'); vv.srcObject = Scanner.stream; vv.play().catch(() => { }); Scanner.msg(''); Scanner.btn(); Scanner.fillCams();
  } else if (!DB.settings.pauseDefault && navigator.mediaDevices?.getUserMedia) Scanner.start();
}

/* ---- scan uploaded photos / scanner images (can hold several forms each) ---- */
async function scanFiles(files, o) {
  if (!files.length) return;
  if (o.aid) Scanner.genericAid = o.aid;
  let ok = 0, bad = 0;
  toast(`Scanning ${files.length} image(s)…`);
  for (const file of files) {
    try {
      const url = URL.createObjectURL(file); const img = new Image(); img.src = url; await img.decode();
      const s = Math.min(1, 2600 / Math.max(img.width, img.height)); const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      const res = Scan.scanImageData(x.getImageData(0, 0, c.width, c.height), layoutForKey);
      if (!res.forms.length) { bad++; logScan({ ok: false, msg: `${file.name}: no Iskor form found (${res.marks.length}/4 corner markers)` }); continue; }
      for (const f of res.forms) { const r = applyScan(f, 'image'); logScan(r); if (r.ok) { ok++; if (r.r) await saveScanImage(r.r, c, f.corners, r.page); } else bad++; }
    } catch (e) { bad++; logScan({ ok: false, msg: file.name + ': ' + e.message }); }
  }
  beep(!bad); toast(`${ok} form(s) saved${bad ? `, ${bad} problem(s) — see Scan results` : ''}`, 4000);
  if (!location.hash.startsWith('#/scan')) render();
}
