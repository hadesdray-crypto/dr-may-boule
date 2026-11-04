const { chromium } = require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','www');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(root,p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d);}});}).listen(0,async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:800},isMobile:true,hasTouch:true});const pg=await ctx.newPage();
  const errs=[];pg.on('pageerror',e=>errs.push('PAGEERR '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
  await pg.goto('http://localhost:'+srv.address().port+'/');await pg.waitForTimeout(500);
  const log=async(t)=>console.log(t,await pg.evaluate(()=>[...document.querySelectorAll('.scene.on')].map(s=>s.id).join()),await pg.evaluate(()=>{const c=document.getElementById('consent');return c&&!c.hidden?'consent':''}));
  await pg.click('#b-start');await pg.waitForTimeout(600);await log('after start');
  if(await pg.evaluate(()=>!document.getElementById('consent').hidden)){await pg.check('#cons-ok');await pg.click('#cons-go');await pg.waitForTimeout(600);await log('after consent');}
  console.log(await pg.evaluate(()=>[...document.querySelectorAll('.scene.on button, .scene.on [id]')].slice(0,15).map(e=>e.id||e.textContent.slice(0,20)).join('|')));
  await pg.screenshot({path:'/tmp/flow1.png'});
  console.log(errs.join('\n')||'aucune erreur');
  await b.close();srv.close();
});
