const fs=require('fs');
// px -> rem pour les polices (le texte suit la taille réglée)
let c=fs.readFileSync('www/css/mayboule.css','utf8');
c=c.replace(/font:([^;}]*)/g,(m,v)=>'font:'+v.replace(/(\d+(?:\.\d+)?)px/,(x,n)=>(+n/16)+'rem'));
c=c.replace(/font-size:\s*(\d+(?:\.\d+)?)px/g,(m,n)=>'font-size:'+(+n/16)+'rem');
if(!/html\{font-size/.test(c))c='html{font-size:calc(16px*var(--scale,1))}\n'+c;
fs.writeFileSync('www/css/mayboule.css',c);
let g=fs.readFileSync('www/js/game.js','utf8');
g=g.replace(/font-size:(\d+(?:\.\d+)?)px/g,(m,n)=>'font-size:'+(+n/16)+'rem');
fs.writeFileSync('www/js/game.js',g);
// thèmes + incompat
let s=fs.readFileSync('tools/make-shell-css.js','utf8');
if(!/THEMES/.test(s)){
s=s.replace("fs.writeFileSync('www/css/shell.css',head+conv(out.join('\\n'))+'\\n');",
"const THEMES=`\n/* THEMES : facultatifs, depuis Réglages > Apparence */\nhtml[data-theme=clair]{--night:#f3f1ea;--night-2:#e9e5d8;--night-3:#ddd8c6;--glass:rgba(30,40,70,.05);--glass-2:rgba(30,40,70,.09);--line:rgba(30,40,70,.18);--line-2:rgba(30,40,70,.3);--fg:#1a2033;--fg-2:#2b3550;--muted:#4f5a78;--gold:#8a5a00;--gold-hi:#6b4500;--gold-ink:#fff;color-scheme:light}\nhtml[data-theme=clair] #tshell,html[data-theme=clair] #modal-root,html[data-theme=clair] #toast{--bg:#f3f1ea;--bg2:#e9e5d8;--card:#fffdf6;--line:#cfc8b2;--text:#1a2033;--muted:#4f5a78;--primary:#8a5a00;--primary-d:#6b4500;--primary-t:#fff;--soft:#efe6c8;--warn:#8a5a00;--warn-bg:#f8ecd2;--ok:#0c6a45;--ok-bg:#d9f1e5;--bad:#a8261c;--bad-bg:#f8dcd8;color-scheme:light}\nhtml[data-theme=contraste]{--night:#000;--night-2:#000;--night-3:#111;--line:#fff;--line-2:#fff;--fg:#fff;--fg-2:#fff;--muted:#e6e6e6;--gold:#ffe14d;--gold-hi:#fff08a}\nhtml[data-theme=contraste] #tshell,html[data-theme=contraste] #modal-root,html[data-theme=contraste] #toast{--bg:#000;--bg2:#000;--card:#000;--line:#fff;--text:#fff;--muted:#e6e6e6;--primary:#ffe14d;--primary-d:#ffe14d;--primary-t:#000;--soft:#222}\n#incompat{position:fixed;inset:0;z-index:2000;background:#070b16;color:#eef2fb;display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto;font-family:Manrope,system-ui,sans-serif}\n#incompat[hidden]{display:none}\n.incompat-card{max-width:420px;border:1px solid #26335a;border-radius:18px;padding:20px;background:#111a33}\n.incompat-card h1{color:#f6c453;margin:0 0 10px}\n#tshell .link{display:flex;flex-direction:column;gap:2px;padding:12px 4px;min-height:48px;border-bottom:1px solid var(--line);text-decoration:none;color:var(--text)}\n#tshell .todo{border:2px dashed var(--primary);border-radius:12px;padding:10px;margin:6px 0;color:var(--primary)}\n#tshell .legal h2{margin-top:1em}\n`;\nfs.writeFileSync('www/css/shell.css',head+conv(out.join('\\n'))+'\\n'+THEMES);");
fs.writeFileSync('tools/make-shell-css.js',s);}
