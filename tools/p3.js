const fs=require('fs');let s=fs.readFileSync('www/js/game.js','utf8').split('\n');
const i=s.findIndex(l=>l.startsWith('function speak(txt)'));
s.splice(i,2,'function speak(txt){if(!IM.voice)return;imh.classList.add("talk");Promise.resolve(T.voice.speak(txt,{rate:IM.speed})).then(()=>imh.classList.remove("talk"),()=>imh.classList.remove("talk"));}');
let t=s.join('\n');
t=t.replace('function stopSpeak(){try{speechSynthesis.cancel();}catch(e){}','function stopSpeak(){try{T.voice.stop();}catch(e){}');
t=t.replace(/let voices=\[\];function loadVoices\(\)[^\n]*\ntry\{loadVoices\(\);[^\n]*\n/,'');
fs.writeFileSync('www/js/game.js',t);
