import os, pathlib
ROOT = str(pathlib.Path(__file__).resolve().parents[1]); os.makedirs(ROOT + '/tests/out', exist_ok=True)
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width':1366,'height':800})
        errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console', lambda m: m.type=='error' and errs.append('CONSOLE '+m.text))
        await pg.goto(f'file://{ROOT}/dist/Iskor.html'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='h0.png')
        await pg.click('text=Load sample data'); await pg.wait_for_timeout(300)
        aid = await pg.evaluate('DB.assignments[0].id')
        steps = ['#/assignments', f'#/a/{aid}/keys', f'#/a/{aid}/responses', f'#/a/{aid}/reports/score', f'#/a/{aid}/reports/items', f'#/a/{aid}/reports/isum', f'#/a/{aid}/reports/stats', f'#/a/{aid}/reports/sover', f'#/a/{aid}/reports/sexam', f'#/a/{aid}/reports/cover', f'#/a/{aid}/reports/std', '#/classes', '#/students', '#/reports/aover', '#/reports/astd', '#/reports/sover', '#/reports/cover', '#/transfer', '#/scan']
        for s in steps:
            await pg.evaluate(f'location.hash="{s}"'); await pg.wait_for_timeout(250)
            n = s.replace('#/','').replace('/','_')
            if any(k in s for k in ['keys','responses','score','items','stats','scan','sover']): await pg.screenshot(path=f'v_{n}.png')
        cid = await pg.evaluate('DB.classes[0].id')
        await pg.evaluate(f'location.hash="#/class/{cid}"'); await pg.wait_for_timeout(200)
        # dialogs
        await pg.evaluate(f'location.hash="#/a/{aid}/responses"'); await pg.wait_for_timeout(200)
        await pg.evaluate('printDialog({aid: DB.assignments[0].id})'); await pg.wait_for_timeout(600); await pg.screenshot(path='d_print.png')
        await pg.evaluate('closeModal(); printDialog({nQ:50})'); await pg.wait_for_timeout(500); await pg.screenshot(path='d_print50.png')
        await pg.evaluate('closeModal(); quizPrintDialog(DB.assignments[0])'); await pg.wait_for_timeout(1200); await pg.screenshot(path='d_quiz.png')
        await pg.evaluate('closeModal(); quizBuilder(null)'); await pg.click('#qbS'); await pg.wait_for_timeout(200); await pg.screenshot(path='d_qb.png')
        await pg.evaluate('closeModal(); responseEditor(DB.assignments[0], DB.responses[0])'); await pg.wait_for_timeout(300); await pg.screenshot(path='d_edit.png')
        await pg.evaluate('closeModal(); settingsDialog("bands")'); await pg.wait_for_timeout(200)
        for sct in ['profile','defaults','labels','scanning','sounds','transfer','standards','data','about']:
            await pg.click(f'.setnav a[data-s="{sct}"]'); await pg.wait_for_timeout(80)
        await pg.evaluate('closeModal(); helpDialog()'); await pg.evaluate('closeModal(); ACT.newA()'); await pg.click('[data-t="exam"]'); await pg.fill('#nName','Test A'); await pg.click('#nSave'); await pg.wait_for_timeout(300)
        await pg.evaluate('ACT.kBulk()'); await pg.fill('#bK','ABCDEABCDE'); await pg.click('#bGo'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='v_newkeys.png')
        await pg.evaluate('ACT.kNewVer()'); await pg.wait_for_timeout(200)
        await pg.evaluate('worksheetDialog(curA())')
        print('\n'.join(errs) or 'NO ERRORS')
        await b.close()
asyncio.run(main())
