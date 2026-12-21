import os, pathlib
ROOT = str(pathlib.Path(__file__).resolve().parents[1]); os.makedirs(ROOT + '/tests/out', exist_ok=True)
import asyncio, json, random
from playwright.async_api import async_playwright
URL=f'file://{ROOT}/dist/Iskor.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
        ctx = await b.new_context(viewport={'width':1366,'height':860}, timezone_id='America/Los_Angeles', permissions=['camera'])
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)[:200]))
        pg.on('console', lambda m: m.type=='error' and errs.append('CONSOLE '+m.text[:200]))
        await pg.add_init_script("""window.__gum=0; const _g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia=c=>{window.__gum++; return _g(c)}; window.print=()=>{}; window.prompt=()=>'Renamed';""")
        await pg.goto(URL); await pg.wait_for_timeout(400)
        await pg.evaluate('ACT.sample()'); aid = await pg.evaluate('DB.assignments[0].id')
        R={}
        # 1 date in negative timezone
        R['date_shown'] = await pg.evaluate("fmtDate('2026-12-14')")
        # 2 selection leak
        await pg.evaluate('location.hash="#/assignments"'); await pg.wait_for_timeout(200)
        await pg.click(f'[data-sel="{aid}"]'); await pg.wait_for_timeout(100)
        await pg.evaluate(f'location.hash="#/a/{aid}/responses"'); await pg.wait_for_timeout(200)
        R['stray_delete_btn_on_results'] = await pg.evaluate("!!document.querySelector('[data-act=rDelSel]')")
        # 3 camera: start, rerender, count getUserMedia + live tracks
        await pg.evaluate('location.hash="#/scan"'); await pg.wait_for_timeout(1500)
        R['scanner_active'] = await pg.evaluate('Scanner.active')
        await pg.evaluate('render()'); await pg.wait_for_timeout(1200); await pg.evaluate('render()'); await pg.wait_for_timeout(1200)
        R['getUserMedia_calls_after_2_rerenders'] = await pg.evaluate('__gum')
        R['live_tracks_held'] = await pg.evaluate("(Scanner.stream?Scanner.stream.getTracks().filter(t=>t.readyState==='live').length:0)")
        await pg.evaluate('location.hash="#/home"'); await pg.wait_for_timeout(300)
        R['scanner_stopped_after_leave'] = not await pg.evaluate('Scanner.active')
        # 4 new manual response -> add as new student
        await pg.evaluate(f"""(()=>{{ const a=A('{aid}'); responseEditor(a,null); }})()""") ; await pg.wait_for_timeout(300)
        n0 = await pg.evaluate('DB.responses.length')
        await pg.evaluate("""(()=>{ const r={id:uid(),assignmentId:DB.assignments[0].id,versionId:'v1',studentId:null,rawId:'7777777',answers:DB.assignments[0].questions.map(()=>[0]),flags:[],scannedAt:Date.now()}; closeModal(); responseEditor(DB.assignments[0], null); })()""")
        await pg.wait_for_timeout(200)
        # simulate the editor of a NEW response whose rawId is unknown: set rawId through the draft path
        await pg.evaluate("closeModal()")
        await pg.evaluate("""(async()=>{ const a=DB.assignments[0]; await responseEditor(a,null); })()"""); await pg.wait_for_timeout(200)
        has_add = await pg.evaluate("!!document.getElementById('reAddStu')")
        R['new_response_add_student_button'] = has_add
        await pg.evaluate("closeModal()")
        # 5 unknown ID response, then add student who ALREADY has a response -> duplicates?
        s0 = await pg.evaluate("studentsInClass(DB.classes[0].id)[0].sid")
        await pg.evaluate(f"""DB.responses.push({{id:uid(),assignmentId:DB.assignments[0].id,versionId:'v1',studentId:null,rawId:'{s0}',answers:[],flags:[],scannedAt:Date.now()}})""")
        await pg.evaluate("studentDialog(STU(studentsInClass(DB.classes[0].id)[0].id), ()=>{})"); await pg.wait_for_timeout(150); await pg.click('#stOk'); await pg.wait_for_timeout(150)
        R['duplicate_responses_same_student'] = await pg.evaluate("(()=>{const s=studentsInClass(DB.classes[0].id)[0].id; return DB.responses.filter(r=>r.assignmentId===DB.assignments[0].id&&r.studentId===s).length})()")
        # 6 sample twice
        await pg.evaluate('ACT.sample()')
        R['dup_student_ids_after_sample_twice'] = await pg.evaluate("(()=>{const m={}; DB.students.forEach(s=>m[s.sid]=(m[s.sid]||0)+1); return Object.values(m).filter(v=>v>1).length})()")
        # 7 delete selected questions keeps answers aligned
        R['delete_q_alignment'] = await pg.evaluate("""(()=>{ const a=newAssignment({name:'del',nQ:5,choices:4}); a.questions.forEach((q,i)=>q.key=[i%4]); DB.assignments.push(a);
            DB.responses.push({id:'rr',assignmentId:a.id,versionId:'v1',studentId:null,rawId:'1',answers:[[0],[1],[2],[3],[0]],flags:[]});
            location.hash='#/a/'+a.id+'/keys'; return a.id })()""")
        await pg.wait_for_timeout(300)
        await pg.evaluate("UI.st.sel.clear(); UI.st.sel.add('q1'); UI.st.sel.add('q3'); ACT.kDel()"); await pg.wait_for_timeout(150); await pg.click('#cfy'); await pg.wait_for_timeout(150)
        R['delete_q_alignment'] = await pg.evaluate("(()=>{const a=DB.assignments.find(x=>x.name==='del'); const r=byId(DB.responses,'rr'); return {n:a.questions.length, ans:r.answers, pct:scoreResponse(a,r).pct}})()")
        # 8 score assignment with generic score form + scoring > possible
        R['score_over_possible'] = await pg.evaluate("""(()=>{ const a=newAssignment({name:'Lab',type:'score',possible:50}); DB.assignments.push(a); return scoreResponse(a,{score:85}).pct })()""")
        # 9 rubric + penalty
        R['rubric_penalty'] = await pg.evaluate("""(()=>{ const a=newAssignment({name:'mix',nQ:3,choices:4}); a.questions[0].key=[1]; a.questions[1].key=[2]; a.questions[2].type='rubric'; a.questions[2].choices=4; a.penalty=0.25;
            return scoreResponse(a,{answers:[[1],[0],[3]]}) })()""")
        # 10 monkey: click every action on every view (skip destructive confirm buttons by cancelling)
        views = ['#/home','#/assignments',f'#/a/{aid}/keys',f'#/a/{aid}/responses',f'#/a/{aid}/reports/score',f'#/a/{aid}/reports/items',f'#/a/{aid}/reports/stats','#/classes','#/students','#/reports/aover','#/reports/sover','#/transfer']
        clicks=0
        for v in views:
            await pg.evaluate(f'location.hash="{v}"'); await pg.wait_for_timeout(200)
            n = await pg.evaluate("document.querySelectorAll('#view [data-act]').length")
            for i in range(min(n,40)):
                await pg.evaluate(f'location.hash="{v}"'); await pg.wait_for_timeout(60)
                await pg.evaluate("closeModal(); document.querySelectorAll('.menu').forEach(m=>m.remove())")
                act = await pg.evaluate(f"(()=>{{const e=document.querySelectorAll('#view [data-act]')[{i}]; if(!e) return null; const a=e.dataset.act; if(['clDel','dWipe','aBulk','rDelSel','sDelSel','kDelVer','clRemove'].includes(a)) return 'skip:'+a; e.click(); return a}})()")
                clicks+=1; await pg.wait_for_timeout(80)
                # click any menu items that opened
                mi = await pg.evaluate("document.querySelectorAll('.menu a').length")
                if mi: await pg.evaluate("document.querySelector('.menu a').click()"); await pg.wait_for_timeout(80)
        R['monkey_clicks']=clicks
        R['errors']=errs
        print(json.dumps(R, indent=1))
        await b.close()
asyncio.run(main())
