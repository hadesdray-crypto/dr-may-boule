// node data-src/validate-vignettes.js data-src/vignettes/v-1.json data-src/vignettes/lot-v-1.json
const fs=require('fs');const S=require('./symptomes.json'),F=require('./facteurs.json');
const V=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const want=JSON.parse(fs.readFileSync(process.argv[3],'utf8')).map(x=>x.id);
const err=[];const count={};
V.forEach((v,i)=>{const t='#'+i+' '+v.dx;
 if(!want.includes(v.dx))err.push(t+': dx hors lot');count[v.dx]=(count[v.dx]||0)+1;
 if(typeof v.age!=='number'||v.age<0||v.age>110)err.push(t+': age');
 if(!['F','M'].includes(v.sexe))err.push(t+': sexe');
 if(!(v.mois>=1&&v.mois<=12))err.push(t+': mois');
 (v.fact||[]).forEach(f=>{if(!F[f])err.push(t+': facteur inconnu '+f)});
 (v.oui||[]).forEach(s=>{if(!S[s])err.push(t+': symptôme inconnu '+s);else if(S[s].need&&!v.oui.includes(S[s].need))err.push(t+': '+s+' sans '+S[s].need)});
 if((v.oui||[]).length<2)err.push(t+': trop peu de oui');
});
want.forEach(d=>{if((count[d]||0)<6)err.push(d+': seulement '+(count[d]||0)+' vignettes')});
console.log(err.length?'ERREURS ('+err.length+'):\n'+err.slice(0,60).join('\n'):'OK '+V.length+' vignettes');process.exit(err.length?1:0);
