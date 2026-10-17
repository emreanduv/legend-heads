# Legend Heads: ikon, açılış ekranı, öne çıkan görsel ve mağaza ekran görüntülerini üretir.
import asyncio,os,json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(R,'..'); OUT=ROOT
# www/index.html'den araçlara açık bir kopya (araclar/gen.html) üretir
_s=open(os.path.join(ROOT,'www','index.html'),encoding='utf-8').read()
_s=_s.replace("updPlayer(P.kel,frozen?{}:demo?aiInput(P.kel):humanInput());","updPlayer(P.kel,frozen?{}:(demo||window.__autoKel)?aiInput(P.kel):humanInput());")
_s=_s.replace("start();\n})();",open(os.path.join(R,'gen-inject.js'),encoding='utf-8').read()+"\nwindow.__ctl={startLevel,goMap,goTitle,P,ball,score,get st(){return state}};\nstart();\n})();")
open(os.path.join(R,'gen.html'),'w',encoding='utf-8').write(_s); GEN='file://'+os.path.join(R,'gen.html')
SAVE=json.dumps({'stars':[3,3,2,3,2, 3,2,2,3,1, 2,1,0,0,0]+[0]*25,'muted':True})
async def canvas_png(b,size,js,path,omit=False):
    p=await b.new_page(viewport={'width':size[0],'height':size[1]})
    await p.goto(GEN); await p.evaluate('document.fonts.ready')
    await p.evaluate(f"""()=>{{document.body.innerHTML='';const c=document.createElement('canvas');c.width={size[0]};c.height={size[1]};c.style.cssText='position:fixed;left:0;top:0';document.body.append(c);document.body.style.background='transparent';{js}}}""")
    await p.wait_for_timeout(200); await (await p.query_selector('canvas')).screenshot(path=path,omit_background=omit); await p.close()
async def scene(b,w,h,dsf,act,path):
    p=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=dsf,has_touch=True)
    await p.goto(GEN); await p.evaluate(f"localStorage.setItem('legendheads-v1',{json.dumps(SAVE)})"); await p.reload()
    await p.evaluate("document.body.classList.add('touch')"); await p.wait_for_timeout(500)
    await act(p); await p.screenshot(path=path); await p.close()
def match(i,wait):
    async def a(p):
        await p.evaluate(f"window.__autoKel=true;__ctl.startLevel({i})"); await p.wait_for_timeout(wait)
        await p.evaluate("__ctl.P.kel.meter=100;__ctl.P.opp.meter=72")
        await p.wait_for_timeout(60)
    return a
async def mapv(p):
    await p.click('#playBtn'); await p.wait_for_timeout(400)
    cards=await p.query_selector_all('.foe'); await cards[2].click(); await p.wait_for_timeout(500)
SC=[('01-olimpos',match(0,5200)),('02-atlantis',match(10,5600)),('03-harita',mapv),('04-valhalla',match(25,5400)),('05-magara',match(35,5000))]
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch()
        await canvas_png(b,(1024,1024),"__gen.icon(c,false)",f'{OUT}/assets/icon-only.png')
        await canvas_png(b,(1024,1024),"__gen.icon(c,true)",f'{OUT}/assets/icon-foreground.png',omit=True)
        await canvas_png(b,(2732,2732),"__gen.splash(c)",f'{OUT}/assets/splash.png')
        await canvas_png(b,(2732,2732),"__gen.splash(c)",f'{OUT}/assets/splash-dark.png')
        await canvas_png(b,(512,512),"const t=document.createElement('canvas');t.width=t.height=1024;__gen.icon(t,false);c.getContext('2d').drawImage(t,0,0,512,512)",f'{OUT}/store/play-icon-512.png')
        await canvas_png(b,(1024,500),"""const g=c.getContext('2d');__gen.bgRays(g,1024,500,780,250);
          drawHead(g,'kel',700,270,120,1,0.6,0.1,3,false);drawHead(g,'zeus',905,250,82,-1,-0.6,0.1,0,false);__gen.ballAt(g,808,420,34);
          g.textAlign='left';g.textBaseline='middle';g.font='86px Bungee';g.fillStyle='#120826';g.fillText('LEGEND',52,186);g.fillText('HEADS',52,280);
          g.fillStyle='#ffc93c';g.fillText('LEGEND',44,178);g.fillText('HEADS',44,272);
          g.font='800 30px "Baloo 2"';g.fillStyle='#fff3dc';g.fillText('Keloğlan, efsanelere karşı',48,350);""",f'{OUT}/assets/feature-graphic.png')
        for name,act in SC:
            await scene(b,960,540,2,act,f'{OUT}/store/screenshots/android-{name}.png')
            await scene(b,932,430,3,act,f'{OUT}/store/screenshots-ios/iphone-{name}.png')
            await scene(b,874,402,3,act,f'{OUT}/store/screenshots-ios/iphone63-{name}.png')
            await scene(b,1366,1024,2,act,f'{OUT}/store/screenshots-ios/ipad-{name}.png')
        await b.close()
asyncio.run(main())
