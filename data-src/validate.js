// Vérifie un fichier de maladies : node data-src/validate.js data-src/maladies/NOM.json data-src/lots/NOM.json
const fs=require('fs'),path=require('path');
const S=require('./symptomes.json'),F=require('./facteurs.json');
const [,, file, lot]=process.argv;
const D=JSON.parse(fs.readFileSync(file,'utf8'));
const ids=lot?JSON.parse(fs.readFileSync(lot,'utf8')).map(x=>x.id):Object.keys(D);
const err=[],warn=[];
for(const id of ids){
  const d=D[id];
  if(!d){err.push(id+': absente');continue;}
  if(!d.s||typeof d.s!=='object'){err.push(id+': s manquant');continue;}
  const keys=Object.keys(d.s);
  if(keys.length<10)warn.push(id+': seulement '+keys.length+' symptômes');
  for(const k of keys){
    if(!S[k])err.push(id+': symptôme inconnu '+k);
    const v=d.s[k];if(typeof v!=='number'||v<0.005||v>0.995)err.push(id+': proba hors limites '+k+'='+v);
    if(S[k]&&S[k].need&&!(S[k].need in d.s)&&d.s[k]>0.3)warn.push(id+': '+k+' dépend de '+S[k].need+' absent');
  }
  for(const k of ['a','m','src'])if(typeof d[k]!=='string'||d[k].length<8)err.push(id+': champ '+k+' manquant');
  if(/\b\d+\s?(mg|ml|g|µg|mcg)\b/i.test((d.a||'')+(d.m||'')))err.push(id+': dosage interdit dans a/m');
  if(/diagnostic/i.test((d.a||'')+(d.m||'')))warn.push(id+': mot « diagnostic » dans a/m');
  if(d.age){if(!Array.isArray(d.age)||d.age.some(x=>!Array.isArray(x)||x.length!==3||x.some(n=>typeof n!=='number')))err.push(id+': age mal formé');}
  if(d.sexe&&Object.keys(d.sexe).some(k=>!['F','M'].includes(k)))err.push(id+': sexe mal formé');
  if(d.saison&&Object.keys(d.saison).some(k=>!['hiver','printemps','ete','automne'].includes(k)))err.push(id+': saison mal formée');
  if(d.risk)for(const k in d.risk)if(!F[k])err.push(id+': facteur inconnu '+k);
  if(d.inc&&(!Array.isArray(d.inc)||d.inc.length!==2))err.push(id+': inc mal formé');
}
if(lot)for(const k of Object.keys(D))if(!ids.includes(k))warn.push('id en trop: '+k);
console.log(err.length?'ERREURS ('+err.length+'):\n'+err.join('\n'):'OK: '+ids.length+' maladies valides');
if(warn.length)console.log('Avertissements ('+warn.length+'):\n'+warn.join('\n'));
process.exit(err.length?1:0);
