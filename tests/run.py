import os, pathlib
ROOT = str(pathlib.Path(__file__).resolve().parents[1]); os.makedirs(ROOT + '/tests/out', exist_ok=True)
import asyncio, base64, json, random, sys
import numpy as np, cv2
from playwright.async_api import async_playwright
random.seed(3)
def warp(png, kind):
    img = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR)
    h, w = img.shape[:2]
    # place on a cluttered gray "desk" background, perspective, blur, lighting, noise
    W, H = 1280, 720
    bg = np.full((H, W, 3), 95, np.uint8); cv2.randn(bg, 95, 18)
    s = min(W*0.75/w, H*0.92/h)
    src = np.float32([[0,0],[w,0],[w,h],[0,h]])
    cx, cy = W/2, H/2; hw, hh = w*s/2, h*s/2
    j = lambda a: random.uniform(-a, a)
    if kind=='flat': d=[(cx-hw,cy-hh),(cx+hw,cy-hh),(cx+hw,cy+hh),(cx-hw,cy+hh)]
    elif kind=='persp': d=[(cx-hw*0.85+j(20),cy-hh+j(20)),(cx+hw*0.85+j(20),cy-hh+j(20)),(cx+hw+j(15),cy+hh+j(10)),(cx-hw+j(15),cy+hh+j(10))]
    elif kind=='rot':
        a=np.deg2rad(random.choice([-1,1])*random.uniform(10,22)); R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])*0.85
        d=[tuple(np.array([cx,cy])+R@np.array(p)) for p in [(-hw,-hh),(hw,-hh),(hw,hh),(-hw,hh)]]
    elif kind=='upside':
        d=[(cx+hw*0.9,cy+hh*0.9),(cx-hw*0.9,cy+hh*0.9),(cx-hw*0.9,cy-hh*0.9),(cx+hw*0.9,cy-hh*0.9)]
    M = cv2.getPerspectiveTransform(src, np.float32(d))
    out = cv2.warpPerspective(img, M, (W, H), dst=bg.copy(), borderMode=cv2.BORDER_TRANSPARENT)
    # lighting gradient
    gx = np.linspace(0.75, 1.05, W)[None,:,None]; out = np.clip(out*gx, 0, 255).astype(np.uint8)
    out = cv2.GaussianBlur(out, (5,5), 1.2)
    noise = np.random.normal(0, 6, out.shape); out = np.clip(out+noise,0,255).astype(np.uint8)
    ok, enc = cv2.imencode('.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 80]); return enc.tobytes()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(); await pg.goto(f'file://{ROOT}/tests/scanner-test.html')
        fails=0; total=0
        for nQ, nc in [(10,5),(25,5),(50,4),(20,10)]:
            params = {'qLabels':[list('ABCDEFGHIJ'[:nc])]*nQ, 'idDigits':7, 'scoreDigits':0}
            fill = [[random.randrange(nc)] if random.random()>0.1 else [] for _ in range(nQ)]
            sid = ''.join(random.choice('0123456789') for _ in range(7))
            r = await pg.evaluate('([p,f,s])=>makeSheet(p,f,s,6)', [params, fill, sid])
            png = base64.b64decode(r['png'].split(',')[1])
            for kind in ['flat','persp','rot','upside']:
                total+=1
                w = warp(png, kind)
                open(f'{ROOT}/tests/out/s_{nQ}_{kind}.jpg','wb').write(w)
                du = 'data:image/jpeg;base64,'+base64.b64encode(w).decode()
                res = await pg.evaluate('d=>scanPNG(d)', du)
                f = res['forms'][0] if res['forms'] else None
                ok = f and f['key']==r['key'] and f['id']==sid and f['answers']==fill
                if not ok: fails+=1
                print(nQ, nc, kind, 'OK' if ok else 'FAIL', round(res['ms']), 'ms marks', res['marks'], '' if ok else json.dumps(f)[:300])
        print('fails', fails, '/', total)
        await b.close()
asyncio.run(main())
