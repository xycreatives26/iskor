import os, pathlib
ROOT = str(pathlib.Path(__file__).resolve().parents[1]); os.makedirs(ROOT + '/tests/out', exist_ok=True)
import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page()
        await pg.goto(f'file://{ROOT}/dist/Iskor.html'); await pg.wait_for_timeout(300)
        r = await pg.evaluate(r"""async () => {
          ACT.sample(); const a=DB.assignments[0]; const studs=studentsInClass(a.classIds[0]);
          const docs=[];
          for (const s of studs.slice(0,3)) for (const pg of await buildQuizPages(a,'v1',{paper:'A4',student:s})) docs.push({svg:pg.svg, key:pg.key});
          for (const pg of await buildQuizPages(a,'v1',{paper:'Letter',idDigits:7})) docs.push({svg:pg.svg, key:pg.key});
          const k1=registerForm(a.id,'v1',layoutParamsFor(a,'v1',{idDigits:7})); docs.push({svg:formSVG(layoutForKey(k1),k1,{title:a.name}), key:k1});
          const k2=registerForm(null,'v1',layoutParamsFor(null,null,{nQ:100,choices:5,idDigits:10})); docs.push({svg:formSVG(layoutForKey(k2),k2,{title:'100-question sheet'}), key:k2});
          const res={};
          for (const pxmm of [2.5,3,4,5,6,8,10]) { let ok=0, n=0;
            for (const d of docs) { const vb=d.svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
              const img=new Image(); img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(d.svg); await img.decode();
              const c=document.createElement('canvas'); c.width=Math.round(vb[2]*pxmm); c.height=Math.round(vb[3]*pxmm); const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height);
              const s=Math.min(1,2600/Math.max(c.width,c.height)); let cc=c; if(s<1){cc=document.createElement('canvas'); cc.width=c.width*s; cc.height=c.height*s; cc.getContext('2d').drawImage(c,0,0,cc.width,cc.height);}
              const r=Scan.scanImageData(cc.getContext('2d').getImageData(0,0,cc.width,cc.height), layoutForKey); n++; if(r.forms.length===1 && r.forms[0].key===d.key) ok++; }
            res[pxmm+' px/mm (~'+Math.round(pxmm*25.4)+' dpi)']=ok+'/'+n; }
          return res; }""")
        print(json.dumps(r, indent=1)); await b.close()
asyncio.run(main())
