const fs=require('fs');let s=fs.readFileSync('www/js/game.js','utf8');
s=s.replace(/function toast\(t\)\{[^\n]*\n/,'function toast(t){T.toast(t);}\n');
s=s.replace('resume(null);',`window.MB_CUR=()=>CUR;window.MB_GO=id=>{if(id==="s-hall")openHall();else if(id==="s-cabinet"){show("s-cabinet");deskMenu();}else show(id);};
window.MB_API={patient:()=>P,persist:()=>persistP(),importText:(t,n)=>importText(t,n),
 add:items=>{P.data=(P.data||[]).concat(items).slice(-3000);persistP();},
 setVit:(k,v)=>{P.vit=P.vit||{};P.vit[k]={v:String(Math.round(v*10)/10),t:Date.now()};persistP();},
 setBody:b=>{if(b.poids)P.poids=Math.round(b.poids);if(b.taille)P.taille=Math.round(b.taille);persistP();},
 clearData:()=>{P.data=(P.data||[]).filter(d=>d.src==="démo"||d.demo);persistP();}};
resume(null);`);
fs.writeFileSync('www/js/game.js',s);
