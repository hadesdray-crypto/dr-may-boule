const fs=require('fs');let s=fs.readFileSync('www/js/game.js','utf8');
s=s.replace('P.vit[k]={v:String(Math.round(v*10)/10),t:Date.now()};','P.vit[k]={v:Math.round(v*10)/10,src:"appareil",dev:"watch"};');
s=s.replace('P.data=(P.data||[]).filter(d=>d.src==="démo"||d.demo);','P.data=(P.data||[]).filter(d=>d.demo);');
fs.writeFileSync('www/js/game.js',s);
// index.html
let body=fs.readFileSync('data-src/body.html','utf8').replace(/\{\{IMG_(\w+)\}\}/g,'img/$1.webp').replace('<div class="toast" id="toast" role="status"></div>','');
body=body.replace('<button class="who" id="who"','<button class="who" id="b-menu" type="button" aria-label="Réglages et aide" style="margin-right:6px">Réglages</button><button class="who" id="who"');
const vend=['core','app','synapse','filesystem','preferences','network','splash','statusbar','tts','ble','health'].map(n=>`<script src="vendor/cap-${n}.js"></script>`).join('\n');
const js=['config','legal-config','legal-text','core','native','voice','voicewheel','engine'].map(n=>`<script src="${n==='legal-text'||n==='legal-config'||true?'js/'+n+'.js':''}"></script>`).join('\n');
const html=`<!doctype html>
<html lang="fr" data-theme="nuit">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#070b16">
<meta name="format-detection" content="telephone=no">
<meta http-equiv="Content-Security-Policy" content="default-src 'self' https: data: blob: 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' https: data: blob:; connect-src 'self' https: http://localhost data: blob:; font-src 'self' data:">
<title>Dr May-Boule</title>
<link rel="icon" href="data:,">
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/mayboule.css">
<link rel="stylesheet" href="css/shell.css">
<script>
/* Vérification de compatibilité (ancien JavaScript, pour tourner partout). */
(function(){var ok=true;try{ok=!!(window.Promise&&window.fetch&&Array.prototype.includes&&Object.assign&&window.CSS&&CSS.supports&&CSS.supports('color','var(--a)')&&window.localStorage!==undefined&&String.prototype.normalize&&window.Symbol&&Array.from&&window.Map&&window.Float64Array);}catch(e){ok=false;}window.__MB_INCOMPAT=!ok;})();
</script>
</head>
<body>
<div id="incompat" hidden><div class="incompat-card"><h1>Appareil non compatible</h1><p>Cet appareil est trop ancien pour faire tourner Dr May-Boule correctement.</p><p>Mets à jour « Android System WebView » et « Google Chrome » depuis le Play Store, puis rouvre l'application.</p><p>Si le message revient, l'application demande un téléphone plus récent (Android 8 ou plus).</p></div></div>
${body}
<div id="tshell" role="dialog" aria-modal="true" aria-label="Réglages et informations">
  <div id="tbar"><button id="t-back" type="button" aria-label="Retour">Retour</button><h1 id="ttitle">Réglages</h1><button id="t-close" type="button" aria-label="Fermer">Fermer</button></div>
  <main id="tview" tabindex="-1" aria-live="polite"></main>
</div>
<div id="modal-root"></div>
<div id="toast" role="status" aria-live="polite"></div>
${vend}
${js}
<script src="data/base.js"></script>
<script src="js/licence.js"></script>
<script src="js/updater.js"></script>
<script src="js/devices.js"></script>
<script src="js/shell.js"></script>
<script src="js/game.js"></script>
</body>
</html>
`;
fs.writeFileSync('www/index.html',html);
