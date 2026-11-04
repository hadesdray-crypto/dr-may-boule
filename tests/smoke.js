const { chromium } = require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','www');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(root,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d);}});}).listen(0,async()=>{
  const port=srv.address().port;const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:390,height:800},deviceScaleFactor:1,isMobile:true,hasTouch:true});const pg=await ctx.newPage();
  const errs=[];pg.on('pageerror',e=>errs.push('PAGEERR '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});pg.on('requestfailed',r=>errs.push('REQFAIL '+r.url()));
  await pg.goto('http://localhost:'+port+'/');await pg.waitForTimeout(800);
  const out={};
  out.started=await pg.evaluate(()=>window.__MB_STARTED);
  out.scenes=await pg.evaluate(()=>[...document.querySelectorAll('.scene.on')].map(s=>s.id));
  await pg.screenshot({path:'/tmp/smoke-home.png'});
  await pg.click('#b-menu');await pg.waitForTimeout(400);out.shell=await pg.evaluate(()=>document.getElementById('ttitle').textContent);
  await pg.screenshot({path:'/tmp/smoke-shell.png'});
  for(const h of ['/voix','/appareils','/aide','/aide-installation','/legal/mentions','/legal/cgu','/legal/confidentialite','/licence','/maj','/apropos']){
    await pg.evaluate(h=>{location.hash='#'+h;},h);await pg.waitForTimeout(150);
    out[h]=await pg.evaluate(()=>document.getElementById('tview').innerText.length);
  }
  console.log(JSON.stringify(out,null,1));console.log(errs.join('\n')||'aucune erreur');
  await b.close();srv.close();
});
