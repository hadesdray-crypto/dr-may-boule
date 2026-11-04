const fs=require('fs');let L=fs.readFileSync('www/js/game.js','utf8').split('\n');
const a=L.findIndex(l=>l.startsWith('/* ---------- BASE MÉDICALE v1'));
const b=L.findIndex(l=>l.startsWith('const TR={'));
// garder commentaire éventuel juste avant TR
let bEnd=b; while(L[bEnd-1].startsWith('/*')) bEnd--;
const nb=fs.readFileSync('tools/newboard.txt','utf8').split('\n');
L.splice(a,bEnd-a,...nb);
let s=L.join('\n');
s=s.replace(/const IMG=\{[^\n]*\};/,'const IMG={face:"img/face.webp",impatient:"img/impatient.webp",tape:"img/tape.webp",marche:"img/marche.webp",coton:"img/coton.webp"};');
s=s.replace('const r0=priors();post=r0.pr;mods=r0.mod;asked=new Set();answers=[];','newSess();');
s=s.replace('const put=(s,v)=>{if(asked.has(s)||!S[s])return;asked.add(s);post=update(post,s,v);answers.push({s,v});n++;};','const put=(s,v)=>{if(E.put(SESS,s,v,"fiche"))n++;};');
s=s.replace(/  const t=P\.vit&&P\.vit\.temp;\n[^\n]*\n/,'  n+=E.applyMeasures(SESS,measures());\n');
s=s.replace('const cert=(typeof post==="object"&&post&&answers&&answers.length)?Math.max(0,1-H(post)):null;','const cert=(SESS&&SESS.ans.length)?Math.max(0,1-E.H(SESS.post)):null;');
s=s.replace('P=defaultP();post=null;answers=[];asked=new Set();mods=[];selZ=null;','P=defaultP();SESS=null;selZ=null;try{localStorage.removeItem("mb.v1.devices");}catch(e){}selZ=null;');
s=s.replace(/window\.claude\?\.hot\?\.snapshot[^\n]*\nwindow\.claude[^\n]*/,'resume(null);');
fs.writeFileSync('www/js/game.js',s);
