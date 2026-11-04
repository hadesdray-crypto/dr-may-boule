const fs=require('fs');let s=fs.readFileSync('www/js/game.js','utf8');
s=s.replace('IMAGE À VENIR','${l}');
s=s.replace('function pose(k){doc.src=IMG[k]||PH(k);doc.classList.toggle("ph",!IMG[k]);}','const FALL={leve:"impatient",carteadn:"coton",claque:"tape",pied:"impatient",balai:"impatient",alerte:"impatient",tableau:"face"};\nfunction pose(k){const u=IMG[k]||IMG[FALL[k]]||IMG.face;doc.src=u;doc.classList.remove("ph");}');
fs.writeFileSync('www/js/game.js',s);
