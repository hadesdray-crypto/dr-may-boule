const fs=require('fs');
const src=fs.readFileSync('/home/claude/hadesdray-crypto/tifa-nature/www/css/style.css','utf8').replace(/\/\*[\s\S]*?\*\//g,'');
// tokeniser simple : blocs de premier niveau
let out=[],i=0;
function readBlock(s,i){let d=0,j=i;for(;j<s.length;j++){if(s[j]==='{')d++;else if(s[j]==='}'){d--;if(d===0)return j+1;}}return j;}
const SKIPSEL=/^(\*|html|body|html, body|:root|\[data-theme|#app|#topbar|#view|#tabs|\.top-btn|h1, h2, h3|h1|a|p|ul, ol)/;
function pre(sel){return sel.split(',').map(x=>x.trim()).filter(Boolean).map(x=>{
  if(/^(\.overlay|\.modal)/.test(x))return '#modal-root '+x;
  if(/^#toast/.test(x))return x;
  if(/^\[data-theme/.test(x))return null;
  return '#tshell '+x;}).filter(Boolean).join(', ');}
function conv(css){return css.replace(/(-?\d*\.?\d+)rem/g,(m,n)=>'calc('+n+' * var(--r))');}
while(i<src.length){
  const m=/[^{}]*\{/y; m.lastIndex=i; let ws=src.slice(i).match(/^\s*/)[0].length; i+=ws; if(i>=src.length)break;
  const open=src.indexOf('{',i); const sel=src.slice(i,open).trim(); const end=readBlock(src,open);
  const body=src.slice(open,end);
  if(sel.startsWith('@media')){
    if(/print/.test(sel)){i=end;continue;}
    // traiter l'intérieur
    const inner=body.slice(1,-1); let r=[],k=0;
    while(k<inner.length){const o=inner.indexOf('{',k);if(o<0)break;const s2=inner.slice(k,o).trim();const e2=readBlock(inner,o);if(s2==='*'||SKIPSEL.test(s2)&&!/^#tshell/.test(s2)&&/^(\*|html|body)/.test(s2)){k=e2;continue;}const p=pre(s2);if(p)r.push(p+' '+inner.slice(o,e2));k=e2;}
    if(r.length)out.push(sel+' {'+r.join('\n')+'}');
  } else if(SKIPSEL.test(sel)&&!/^(a)$/.test(sel)||sel==='a'){ /* règles globales ignorées */ }
  else { const p=pre(sel); if(p)out.push(p+' '+body); }
  i=end;
}
const head=`/* Dr May-Boule - habillage des écrans de réglages, aide, appareils, voix, licence (nuit + or), limité à #tshell, #modal-root et #toast. */
#tshell,#modal-root,#toast{--bg:#070b16;--bg2:#0d1428;--card:#111a33;--line:#26335a;--text:#eef2fb;--muted:#9aa7c7;--primary:#f6c453;--primary-d:#f6c453;--primary-t:#1a1405;--soft:#1b2748;--accent:#34d399;--warn:#f6c453;--warn-bg:#3a2f10;--ok:#34d399;--ok-bg:#0f3327;--bad:#ff8f86;--bad-bg:#3d1c1c;--shadow:0 1px 2px rgba(0,0,0,.5);--radius:1.1rem;--tap:48px;--r:calc(17px * var(--scale,1));--sat:max(env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px));--sab:max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px));--sans:Manrope,system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;--serif:'Big Shoulders Display',Manrope,system-ui,sans-serif;color-scheme:dark}
#tshell{position:fixed;inset:0;z-index:900;display:none;flex-direction:column;background:var(--bg);color:var(--text);font-family:var(--sans);font-size:var(--r);line-height:1.5}
#tshell.on{display:flex}
#tshell,#tshell *,#modal-root *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
#tshell h1,#tshell h2,#tshell h3,#modal-root h2{font-family:var(--serif);font-weight:700;line-height:1.2;margin:0 0 .5em;color:var(--primary);letter-spacing:.01em}
#tshell h1{font-size:1.35em}#tshell h2{font-size:1.2em;margin-top:1em}#tshell h3{font-size:1.05em}
#tshell p{margin:0 0 .7em}#tshell ul,#tshell ol{margin:0 0 .7em;padding-left:1.3em}#tshell li{margin-bottom:.3em}#tshell a{color:var(--primary)}
#tbar{display:flex;align-items:center;gap:.5em;padding:calc(.5em + var(--sat)) .8em .5em;background:linear-gradient(180deg,var(--bg2),var(--bg));border-bottom:1px solid var(--line);flex:0 0 auto}
#tbar h1{margin:0;flex:1 1 auto;font-size:1.15em}
#tbar button{min-height:44px;min-width:44px;padding:0 .9em;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--text);font:inherit}
#tview{flex:1 1 auto;overflow-y:auto;overflow-x:hidden;padding:.9em .9em calc(1.6em + var(--sab));max-width:46em;width:100%;margin:0 auto;-webkit-overflow-scrolling:touch;outline:none}
#modal-root{position:fixed;inset:0;z-index:1000;pointer-events:none;color:var(--text);font-family:var(--sans);font-size:var(--r)}
#modal-root>.overlay{pointer-events:auto;position:fixed}
#toast{z-index:1100}
`;
const THEMES=`
/* THEMES : facultatifs, depuis Réglages > Apparence */
html[data-theme=clair]{--night:#f3f1ea;--night-2:#e9e5d8;--night-3:#ddd8c6;--glass:rgba(30,40,70,.05);--glass-2:rgba(30,40,70,.09);--line:rgba(30,40,70,.18);--line-2:rgba(30,40,70,.3);--fg:#1a2033;--fg-2:#2b3550;--muted:#4f5a78;--gold:#8a5a00;--gold-hi:#6b4500;--gold-ink:#fff;color-scheme:light}
html[data-theme=clair] #tshell,html[data-theme=clair] #modal-root,html[data-theme=clair] #toast{--bg:#f3f1ea;--bg2:#e9e5d8;--card:#fffdf6;--line:#cfc8b2;--text:#1a2033;--muted:#4f5a78;--primary:#8a5a00;--primary-d:#6b4500;--primary-t:#fff;--soft:#efe6c8;--warn:#8a5a00;--warn-bg:#f8ecd2;--ok:#0c6a45;--ok-bg:#d9f1e5;--bad:#a8261c;--bad-bg:#f8dcd8;color-scheme:light}
html[data-theme=contraste]{--night:#000;--night-2:#000;--night-3:#111;--line:#fff;--line-2:#fff;--fg:#fff;--fg-2:#fff;--muted:#e6e6e6;--gold:#ffe14d;--gold-hi:#fff08a}
html[data-theme=contraste] #tshell,html[data-theme=contraste] #modal-root,html[data-theme=contraste] #toast{--bg:#000;--bg2:#000;--card:#000;--line:#fff;--text:#fff;--muted:#e6e6e6;--primary:#ffe14d;--primary-d:#ffe14d;--primary-t:#000;--soft:#222}
#incompat{position:fixed;inset:0;z-index:2000;background:#070b16;color:#eef2fb;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto;font-family:Manrope,system-ui,sans-serif}
#incompat[hidden]{display:none}
.incompat-card{max-width:420px;border:1px solid #26335a;border-radius:18px;padding:20px;background:#111a33}
.incompat-card h1{color:#f6c453;margin:0 0 10px}
#tshell .link{display:flex;flex-direction:column;gap:2px;padding:12px 4px;min-height:48px;border-bottom:1px solid var(--line);text-decoration:none;color:var(--text)}
#tshell .todo{border:2px dashed var(--primary);border-radius:12px;padding:10px;margin:6px 0;color:var(--primary)}
#tshell .legal h2{margin-top:1em}
`;
fs.writeFileSync('www/css/shell.css',head+conv(out.join('\n'))+'\n'+THEMES);
