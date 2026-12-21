import os, pathlib
ROOT = str(pathlib.Path(__file__).resolve().parents[1]); os.makedirs(ROOT + '/tests/out', exist_ok=True)
import asyncio, base64, json, random
import numpy as np, cv2
from playwright.async_api import async_playwright
random.seed(7); np.random.seed(7)
JS_HELPERS = r"""
window.T = {};
T.render = async (svg, fills, pxmm, idFills) => {
  const vb = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
  const c = document.createElement('canvas'); c.width = Math.round(vb[2]*pxmm); c.height = Math.round(vb[3]*pxmm);
  const x = c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height);
  x.fillStyle = '#4d4d4d';
  for (const b of fills) { x.beginPath(); x.ellipse((b.x-vb[0])*pxmm + (Math.random()-.5)*.6*pxmm, (b.y-vb[1])*pxmm, 1.95*pxmm, 1.75*pxmm, Math.random(), 0, 7); x.fill(); }
  return c.toDataURL('image/png');
};
T.scan = async (dataUrl) => {
  const img = new Image(); img.src = dataUrl; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img,0,0);
  const res = Scan.scanImageData(x.getImageData(0,0,c.width,c.height), layoutForKey);
  return res.forms.map(f => { const r = applyScan(f, 'test'); return {ok: r.ok, msg: r.msg, rid: r.r && r.r.id, page: r.page, sid: r.student && r.student.sid, raw: f.id}; });
};
"""
def warp(png, kind):
    img = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR); h, w = img.shape[:2]
    W, H = 1920, 1080
    bg = np.full((H, W, 3), (60, 70, 85), np.uint8)
    s = min(W*0.62/w, H*0.95/h); cx, cy = W/2, H/2; hw, hh = w*s/2, h*s/2
    j = lambda a: random.uniform(-a, a)
    if kind=='persp': d=[(cx-hw*0.88+j(25),cy-hh+j(15)),(cx+hw*0.88+j(25),cy-hh+j(15)),(cx+hw+j(15),cy+hh+j(8)),(cx-hw+j(15),cy+hh+j(8))]
    else:
        a=np.deg2rad(j(14)); R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])*0.9
        d=[tuple(np.array([cx,cy])+R@np.array(p)) for p in [(-hw,-hh),(hw,-hh),(hw,hh),(-hw,hh)]]
    M = cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]), np.float32(d))
    out = cv2.warpPerspective(img, M, (W, H), dst=bg.copy(), borderMode=cv2.BORDER_TRANSPARENT)
    g = np.linspace(0.72, 1.0, H)[:,None,None]; out = np.clip(out*g,0,255).astype(np.uint8)
    out = cv2.GaussianBlur(out,(5,5),1.1); out = np.clip(out+np.random.normal(0,5,out.shape),0,255).astype(np.uint8)
    return cv2.imencode('.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 82])[1].tobytes()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page()
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'file://{ROOT}/dist/Iskor.html'); await pg.wait_for_timeout(300)
        await pg.add_script_tag(content=JS_HELPERS)
        await pg.evaluate('ACT.sample()')
        # 26-question quiz -> multi page
        await pg.evaluate(r"""() => { const t=[]; for(let i=1;i<=26;i++){ t.push(`${i}. Question number ${i}: which structure or name is correct for this organic compound described in a fairly long sentence that wraps?\nA. First option ${i}\nB. Second option which is a bit longer ${i}\nC. Third ${i}\nD. Fourth option ${i}\nANSWER: ${'ABCD'[i%4]}`);} 
           const a=newAssignment({name:'Long Quiz',nQ:0}); a.questions=[]; a.classIds=[DB.classes[0].id]; DB.assignments.push(a); applyParsed(a, parseQuiz(t.join('\n\n')).qs,'append'); a.questions[5].type='ms'; a.questions[5].key=[0,2]; window.LQ=a; }""")
        total=0; fails=0
        async def run_case(label, pages_js, answers_for, studentSid=None):
            nonlocal total, fails
            pages = await pg.evaluate(pages_js)
            for pi, pgd in enumerate(pages):
                fills = await pg.evaluate("""([key, ans, sid]) => { const L = layoutForKey(key); const f=[];
                    L.q.forEach(q => (ans[q.pos ?? (q.n-1)]||[]).forEach(j => f.push(q.b[j])));
                    if (sid && L.id.length) sid.padStart(L.id.length,'0').split('').forEach((d,i)=>f.push(L.id[i][+d]));
                    return f; }""", [pgd['key'], answers_for, studentSid])
                png = await pg.evaluate('([s,f])=>T.render(s,f,6)', [pgd['svg'], fills])
                for kind in ['persp','rot']:
                    jp = warp(base64.b64decode(png.split(',')[1]), kind)
                    open(f'{ROOT}/tests/out/e2e_{label}_p{pi+1}_{kind}.jpg','wb').write(jp)
                    res = await pg.evaluate('d=>T.scan(d)', 'data:image/jpeg;base64,'+base64.b64encode(jp).decode())
                    total+=1
                    if not res or not res[0]['ok']: fails+=1; print(label, pi+1, kind, 'FAIL', res)
        # A) roster-personalised quiz, student 3
        ans = [[random.randrange(4)] for _ in range(26)]; ans[5]=[0,2]; ans[9]=[]
        stu = await pg.evaluate('studentsInClass(DB.classes[0].id)[3].id')
        await run_case('roster', f"async()=>(await buildQuizPages(LQ,'v1',{{paper:'A4',student:STU('{stu}')}})).map(p=>({{key:p.key,svg:p.svg}}))", ans)
        r = await pg.evaluate(f"(()=>{{const r=DB.responses.find(x=>x.assignmentId===LQ.id && x.studentId==='{stu}'); return r && {{answers:r.answers, pages:r.pages}};}})()")
        ok = r and r['answers']==ans
        print('roster quiz merged answers match:', ok, 'pages', r and r['pages']); fails += 0 if ok else 1
        # B) generic quiz with ID grid on every page, version B shuffled
        await pg.evaluate("ACT.kNewVer.call(null)") if False else None
        vid = await pg.evaluate("(()=>{const m=LQ.questions.map((_,i)=>i).reverse(); const v={id:'vB',name:'Version B',map:m}; LQ.versions.push(v); return v.id})()")
        sid = await pg.evaluate('studentsInClass(DB.classes[0].id)[5].sid')
        ans2_primary = [[random.randrange(4)] for _ in range(26)]; ans2_primary[5]=[1,3]
        # positions on version B: pos p shows primary q = 25-p
        ans2_pos = [ans2_primary[25-p] for p in range(26)]
        await run_case('generic', "async()=>(await buildQuizPages(LQ,'vB',{paper:'Letter',idDigits:7})).map(p=>({key:p.key,svg:p.svg}))", ans2_pos, sid)
        r = await pg.evaluate(f"(()=>{{const s=findStudentBySid('{sid}'); const r=DB.responses.find(x=>x.assignmentId===LQ.id && x.studentId===s.id); return r && r.answers;}})()")
        ok = r==ans2_primary; print('generic version-B quiz mapped back to primary:', ok); fails += 0 if ok else 1
        # C) 4 answer sheets on one A4 page (different students), 1 photo
        res = await pg.evaluate(r"""async () => {
          const a = DB.assignments[0]; const studs = studentsInClass(DB.classes[0].id).slice(8,12);
          const key = registerForm(a.id,'v1',layoutParamsFor(a,'v1',{idDigits:7})); const L = layoutForKey(key);
          const svg = formSVG(L,key,{title:a.name}); const vb = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
          const pxmm=5, c=document.createElement('canvas'); c.width=210*pxmm; c.height=297*pxmm; const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
          const img=new Image(); img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg); await img.decode();
          const exp=[]; const sc=0.85, sw=vb[2]*sc, sh=vb[3]*sc;
          studs.forEach((s,k)=>{ const ox=8+(k%2)*(sw+6), oy=10+Math.floor(k/2)*(sh+8); x.drawImage(img,ox*pxmm,oy*pxmm,sw*pxmm,sh*pxmm);
            const ans=a.questions.map(q=>[Math.floor(Math.random()*qLabels(q).length)]); exp.push({sid:s.sid, ans});
            x.fillStyle='#444'; const dot=(b)=>{x.beginPath(); x.arc((ox+(b.x-vb[0])*sc)*pxmm,(oy+(b.y-vb[1])*sc)*pxmm,1.8*sc*pxmm,0,7); x.fill();};
            L.q.forEach((q,i)=>ans[i].forEach(j=>dot(q.b[j]))); s.sid.padStart(7,'0').split('').forEach((d,i)=>dot(L.id[i][+d])); });
          return {png:c.toDataURL('image/png'), exp}; }""")
        jp = warp(base64.b64decode(res['png'].split(',')[1]), 'persp'); open(ROOT+'/tests/out/e2e_4up.jpg','wb').write(jp)
        out = await pg.evaluate('d=>T.scan(d)', 'data:image/jpeg;base64,'+base64.b64encode(jp).decode())
        good = 0
        for e in res['exp']:
            r = await pg.evaluate(f"(()=>{{const s=findStudentBySid('{e['sid']}'); const r=DB.responses.find(x=>x.assignmentId===DB.assignments[0].id && x.studentId===s.id); return r && r.answers;}})()")
            good += (r==e['ans'])
            if r!=e['ans']: print('   sid',e['sid'],'exp',e['ans'],'got',r)
        ov = await pg.evaluate('''async d=>{const img=new Image(); img.src=d; await img.decode(); const c=document.createElement('canvas'); c.width=img.width;c.height=img.height; const x=c.getContext('2d'); x.drawImage(img,0,0);
          const res=Scan.scanImageData(x.getImageData(0,0,c.width,c.height), layoutForKey); Scan.drawOverlay(x,res); return c.toDataURL('image/jpeg',0.85);}''', 'data:image/jpeg;base64,'+base64.b64encode(jp).decode())
        open(ROOT+'/tests/out/ov.jpg','wb').write(base64.b64decode(ov.split(',')[1]))
        src = open(f'{ROOT}/src/scan.js').read().replace("return { toGray,", "return { readBits, geomOK, tryDecode, toGray,").replace('const Scan = ','window.S2 = ')
        await pg.add_script_tag(content=src)
        info = await pg.evaluate('''async d=>{const img=new Image(); img.src=d; await img.decode(); const c=document.createElement('canvas'); c.width=img.width;c.height=img.height; const x=c.getContext('2d'); x.drawImage(img,0,0);
          const G=S2.toGray(x.getImageData(0,0,c.width,c.height)); const m=S2.detectMarkers(G).filter(p=>p.x<960 && p.y>350 && p.y<800);
          if(m.length!==4) return 'markers '+m.length; const cx=m.reduce((s,p)=>s+p.x,0)/4, cy=m.reduce((s,p)=>s+p.y,0)/4; m.sort((a,b)=>Math.atan2(a.y-cy,a.x-cx)-Math.atan2(b.y-cy,b.x-cx));
          const out=[]; for(let r=0;r<4;r++){const cc=[0,1,2,3].map(k=>m[(r+k)%4]); const rb=S2.readBits(G,cc); out.push(rb? {bits:rb.bits.join(''), key:decodeKey(rb.bits), w:Math.round(rb.white), b:Math.round(rb.black), sizes:cc.map(p=>Math.round(p.size))}:null);}
          const expected = encodeKey(+Object.keys(DB.forms).find(k=>DB.forms[k].assignmentId===DB.assignments[0].id && !DB.forms[k].quiz)).join('');
          return {out, expected};}''', 'data:image/jpeg;base64,'+base64.b64encode(jp).decode())
        print(json.dumps(info, indent=0)[:1500])
        print('4-up page: forms found', len(out), 'correct', good, '/ 4'); fails += 0 if good==4 else 1
        print('photo scans:', total, 'failures:', fails, '| page errors:', errs or 'none')
        await b.close()
asyncio.run(main())
