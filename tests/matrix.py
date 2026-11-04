# Matrice d'affichage + singe (gestes aléatoires). Usage : python3 tests/matrix.py  (serveur sur :8765)
import random,json,sys
from playwright.sync_api import sync_playwright
V={"360x640":(360,640),"390x800":(390,800),"412x915":(412,915),"tablette 768x1024":(768,1024),"pliant ouvert 884x1104":(884,1104),"pliant fermé 360x800":(360,800),"paysage 800x360":(800,360)}
PAGES=["/reglages","/voix","/appareils","/aide","/aide-installation","/legal/mentions","/legal/cgu","/legal/confidentialite","/licence","/maj","/apropos"]
bad=[];errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for scale in (1,2):
        for name,(w,h) in V.items():
            for theme in ("nuit","clair","contraste"):
                ctx=b.new_context(viewport={"width":w,"height":h},is_mobile=w<800,has_touch=True)
                pg=ctx.new_page();pg.on("pageerror",lambda e:errs.append(str(e)))
                pg.add_init_script("try{localStorage.setItem('mb.v1',JSON.stringify({settings:{theme:'%s',scale:%s,voiceOn:true,voiceId:'',rate:.95,pitch:1},flags:{},ota:{}}))}catch(e){}"%(theme,scale))
                pg.goto("http://localhost:8765/");pg.wait_for_timeout(300)
                ov=pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
                if ov:bad.append((name,scale,theme,"accueil: défilement horizontal"))
                pg.click("#b-menu");pg.wait_for_timeout(100)
                for pa in PAGES:
                    pg.evaluate("h=>{location.hash='#'+h}",pa);pg.wait_for_timeout(60)
                    r=pg.evaluate("()=>{const v=document.getElementById('tview');return [v.scrollWidth>v.clientWidth+1, document.getElementById('t-close').getBoundingClientRect().bottom<=innerHeight, document.getElementById('t-close').getBoundingClientRect().top>=0]}")
                    if r[0]:bad.append((name,scale,theme,pa,"débordement horizontal"))
                    if not(r[1] and r[2]):bad.append((name,scale,theme,pa,"bouton Fermer hors écran"))
                ctx.close()
    # singe
    ctx=b.new_context(viewport={"width":390,"height":800},is_mobile=True,has_touch=True);pg=ctx.new_page();pg.on("pageerror",lambda e:errs.append("SINGE "+str(e)))
    pg.goto("http://localhost:8765/");pg.wait_for_timeout(500);random.seed(7)
    for i in range(int(sys.argv[1]) if len(sys.argv)>1 else 400):
        try:
            els=pg.query_selector_all("button:visible, .chip:visible, [role=button]:visible, input[type=checkbox]:visible")
            if els and random.random()<.8:
                e=random.choice(els);e.click(timeout=300,force=False)
            else:pg.mouse.click(random.randint(5,385),random.randint(60,780))
        except Exception:pass
        if i%50==0:pg.keyboard.press("Escape")
        pg.wait_for_timeout(30)
    pg.screenshot(path="/tmp/monkey.png")
    b.close()
print("problèmes:",len(bad));[print(x) for x in bad[:25]];print("erreurs JS:",errs[:10] or "aucune")
