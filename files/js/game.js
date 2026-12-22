"use strict";
const IMG={face:"img/face.webp",impatient:"img/impatient.webp",tape:"img/tape.webp",marche:"img/marche.webp",coton:"img/coton.webp"};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let CUR="s-menu";const NAVOF={"s-entree":"hall","s-hall":"hall","s-choix":"perso","s-menu":"home","s-perso":"perso","s-porte":"hall","s-cabinet":"hall","s-tableau":"hall","s-ordi":"hall"};
function show(id){CUR=id;$$(".scene").forEach(s=>s.classList.toggle("on",s.id===id));$$(".nav").forEach(n=>n.toggleAttribute("aria-current",n.dataset.n===NAVOF[id]));if(n=document.querySelector(".nav[aria-current]"))n.setAttribute("aria-current","page");try{sessionStorage.setItem("mayboule.scene",id);}catch(e){}if(typeof syncWho==="function")syncWho();if(typeof imOnScene==="function")imOnScene(id);}
var n;

/* ---------- SONS (générés, aucun fichier) ---------- */
let AC=null;
function ac(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();}catch(e){}return AC;}
function tone(type,f1,f2,dur,vol){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(f2,1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(a.destination);o.start();o.stop(t+dur);}
function noise(dur,vol,freq){const a=ac();if(!a)return;const n=a.sampleRate*dur,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type="lowpass";f.frequency.value=freq;g.gain.value=vol;s.buffer=b;s.connect(f);f.connect(g);g.connect(a.destination);s.start();}
const SND={knock:()=>{tone("triangle",140,40,.14,.9);noise(.08,.5,900)},bam:()=>{tone("square",90,30,.3,.8);noise(.25,.9,1500)},plaf:()=>{noise(.18,1,3000);tone("square",300,60,.15,.4)},boum:()=>{tone("sine",120,30,.6,1)},soupir:()=>noise(1.1,.25,600),pas:()=>tone("triangle",70,40,.07,.25),bip:()=>tone("sine",880,880,.08,.15),clonk:()=>{tone("square",200,80,.2,.6);noise(.15,.6,2000)}};

/* ---------- PROFIL ---------- */
const COLS=["#2c7fb8","#d4553f","#3f9e62","#8e5bc2","#e3a72f"];
function defaultP(){return {id:0,nom:"",sexe:"M",age:10,taille:140,poids:33,col:COLS[0],asthme:false,allergie:false,varicelle:false,vaccgrippe:false,tabacmaison:false,sport:false,fruits:false,cig:0,ans:0,zones:{},zdef:{},vit:{},data:[],fam:{}};}
let P=defaultP(),PATS=[];
try{PATS=JSON.parse(localStorage.getItem("mayboule.patients")||"[]")||[];if(!PATS.length){const s=JSON.parse(localStorage.getItem("mayboule.profil")||"null");if(s&&s.nom){s.id=1;PATS.push(s);}}}catch(e){PATS=[];}
function savePats(){try{localStorage.setItem("mayboule.patients",JSON.stringify(PATS));}catch(e){}}
const imc=()=>P.poids/((P.taille/100)**2);
const pa=()=>Math.round(P.cig/20*P.ans*10)/10; // paquets-années
function fillForm(){
  $("#p-nom").value=P.nom;$("#p-age").value=P.age;$("#p-taille").value=P.taille;$("#p-poids").value=P.poids;$("#p-cig").value=P.cig;$("#p-ans").value=P.ans;
  $$("#p-sexe .chip").forEach(c=>c.setAttribute("aria-pressed",c.dataset.v===P.sexe));
  $$("#p-sante .chip").forEach(c=>c.setAttribute("aria-pressed",!!P[c.dataset.k]));
  refreshForm();
}
function refreshForm(){
  P.nom=$("#p-nom").value.trim();P.age=+$("#p-age").value;P.taille=+$("#p-taille").value;P.poids=+$("#p-poids").value;P.cig=+$("#p-cig").value;P.ans=+$("#p-ans").value;
  $("#v-age").textContent=P.age;$("#v-taille").textContent=P.taille;$("#v-poids").textContent=P.poids;$("#v-cig").textContent=P.cig;$("#v-ans").textContent=P.ans;
  const b=imc();let st;
  if(P.age<18){st="chez l'enfant, l'IMC se lit sur les courbes de croissance du carnet de santé";}
  else st=b<18.5?"maigreur":b<25?"corpulence normale":b<30?"surpoids":"obésité";
  $("#v-imc").textContent=`IMC : ${b.toFixed(1)} (${st}). Repère OMS adulte : normal entre 18,5 et 25.`;
  $("#tabacbox").hidden=P.age<12;
  $("#v-pa").textContent=P.cig&&P.ans?`= ${pa()} paquets-années (1 paquet par jour pendant 1 an = 1 paquet-année)`:"";
  $("#avname").textContent=P.nom||"Ton personnage";
  $("#avinfo").textContent=`${P.sexe==="F"?"Fille":"Garçon"}, ${P.age} ans, ${P.taille} cm`;
  $("#avshirt").setAttribute("fill",P.col);
}
COLS.forEach(c=>{const b=document.createElement("button");b.type="button";b.className="sw";b.style.background=c;b.setAttribute("aria-label","Couleur");b.setAttribute("aria-pressed",c===P.col);b.onclick=()=>{P.col=c;$$("#p-col .sw").forEach(x=>x.setAttribute("aria-pressed",x===b));refreshForm();};$("#p-col").appendChild(b);});
$$("#p-sexe .chip").forEach(c=>c.onclick=()=>{P.sexe=c.dataset.v;$$("#p-sexe .chip").forEach(x=>x.setAttribute("aria-pressed",x===c));refreshForm();});
$$("#p-sante .chip").forEach(c=>c.onclick=()=>{P[c.dataset.k]=!P[c.dataset.k];c.setAttribute("aria-pressed",P[c.dataset.k]);});
["#p-age","#p-taille","#p-poids","#p-cig","#p-ans"].forEach(s=>$(s).addEventListener("input",refreshForm));
$("#p-nom").addEventListener("input",()=>{$("#e-nom").hidden=true;refreshForm();});
$("#b-start").onclick=()=>goEntree();
$("#who").onclick=()=>openChoix("manage");
$("#f-perso").addEventListener("submit",e=>{e.preventDefault();refreshForm();if(!P.nom){$("#e-nom").hidden=false;$("#p-nom").focus();return;}
  if(!P.id)P.id=Date.now();const i=PATS.findIndex(x=>x.id===P.id);if(i>=0)PATS[i]={...P};else PATS.push({...P});savePats();if(choixMode==="manage"){openChoix("manage");toast(`${P.nom} est enregistré.`);}else goDoor();});

/* ---------- PORTE ---------- */
let knocks=0;
function goDoor(){knocks=0;$("#door").classList.remove("open");$("#toc").textContent="";show("s-porte");}
function knock(){if(knocks>=3)return;ac();knocks++;SND.knock();const d=$("#door");d.classList.remove("knock");void d.offsetWidth;d.classList.add("knock");
  $("#toc").textContent=["TOC !","TOC TOC !","TOC TOC TOC !"][knocks-1];
  if(knocks===3)setTimeout(()=>{$("#toc").textContent="… « Entrez. »";d.classList.add("open");setTimeout(enterCabinet,1300);},700);}
$("#door").onclick=knock;$("#door").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();knock();}};

/* ---------- CABINET : mise en scène ---------- */
const doc=$("#doc");
function say(h){$("#say").innerHTML=h;}
function acts(list){const a=$("#acts");a.innerHTML="";list.forEach(([t,fn,cls])=>{const b=document.createElement("button");b.textContent=t;if(cls)b.className=cls;b.onclick=fn;a.appendChild(b);});}
function fx(t){const f=$("#fx");f.textContent=t;f.classList.remove("go");void f.offsetWidth;f.classList.add("go");}
function shake(){const s=$("#stage");s.classList.remove("shakeit");void s.offsetWidth;s.classList.add("shakeit");}
const POSE_LBL={impatient:"Impatient",tape:"Main à plat",face:"Le regard",leve:"Il se lève",marche:"Il marche",coton:"Le coton-tige",carteadn:"La carte ADN",claque:"La claque",pied:"Coup de pied",balai:"Coup de balai",alerte:"Alerte !",tableau:"Au tableau",guide:"Le guide du musée",imhotep:"Imhotep",secretaire:"La secrétaire"};
function PH(k){const l=POSE_LBL[k]||k,isDoc=!["guide","secretaire","imhotep"].includes(k),nose=!isDoc?(k==="imhotep"?"<path d='M142 138 L150 158 L158 138' fill='#f6c453'/>":""):"<path d='M150 104 L150 146' stroke='#ff9fb0' stroke-width='10' stroke-linecap='round'/>";
  const s=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 380'><rect x='5' y='5' width='290' height='370' rx='26' fill='rgba(10,14,28,.55)' stroke='#f6c453' stroke-width='3' stroke-dasharray='12 9'/><text x='150' y='40' text-anchor='middle' font-family='Arial Narrow,Arial,sans-serif' font-weight='700' font-size='16' letter-spacing='3' fill='#8f9bb6'>${l}</text><circle cx='150' cy='100' r='40' fill='none' stroke='#eef2fb' stroke-width='6'/>${isDoc?"<circle cx='134' cy='98' r='14' fill='none' stroke='#f6c453' stroke-width='5'/><circle cx='166' cy='98' r='14' fill='none' stroke='#f6c453' stroke-width='5'/>":"<circle cx='136' cy='96' r='5' fill='#eef2fb'/><circle cx='164' cy='96' r='5' fill='#eef2fb'/>"}${nose}<path d='M108 160 L192 160 L208 278 L92 278 Z' fill='rgba(255,255,255,.12)' stroke='#eef2fb' stroke-width='5' stroke-linejoin='round'/><path d='M108 168 L78 236 M192 168 L222 236 M128 278 L120 336 M172 278 L180 336' stroke='#eef2fb' stroke-width='6' stroke-linecap='round'/><text x='150' y='362' text-anchor='middle' font-family='Arial Narrow,Arial,sans-serif' font-weight='800' font-size='24' fill='#ffe49a'>${l}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);}
const FALL={leve:"impatient",carteadn:"coton",claque:"tape",pied:"impatient",balai:"impatient",alerte:"impatient",tableau:"face"};
function pose(k){const u=IMG[k]||IMG[FALL[k]]||IMG.face;doc.src=u;doc.classList.remove("ph");}
let docT={x:0,s:1,flip:1}; // position du docteur (en % de la scène), échelle
function placeDoc(){doc.style.transform=`translateX(calc(-50% + ${docT.x}vw)) scale(${docT.s*docT.flip},${docT.s})`;}
/* Parallaxe : 3 couches, au doigt ou à la souris */
let tx=0,ty=0,cx=0,cy=0,touched=0;
$("#stage").addEventListener("pointermove",e=>{const r=e.currentTarget.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1;touched=performance.now();});
(function loop(t){if(t-touched>2500){tx=Math.sin(t/2200)*.35;ty=Math.sin(t/3100)*.15;}cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;
  $("#wallL").style.transform=`translate(${-cx*6}px,${-cy*4}px)`;
  $("#docwrap").style.transform=`translate(${-cx*14}px,${-cy*7}px)`;
  $("#deskL").style.transform=`translate(${-cx*26}px,${-cy*10}px)`;
  requestAnimationFrame(loop);})(0);

async function enterCabinet(){
  show("s-cabinet");pose("impatient");docT={x:0,s:1,flip:1};placeDoc();$("#mq").className="mq";$("#mq").style.left="4%";
  say(`Le Dr May-Boule ne lève même pas les yeux. Il tapote des doigts sur son bureau en céramique.`);
  acts([["S'asseoir sur la chaise",sit]]);
}
async function sit(){
  acts([]);say(`Tu t'assieds, ${esc(P.nom)}. Silence. Long silence. Très long silence…`);
  await sleep(2200);pose("tape");SND.bam();shake();fx("BAM !");
  say(`<b>BAM !</b> Sa main s'écrase à plat sur le bureau. Il ne dit rien. Il attend ta carte vitale.`);
  cardStep();
}
/* La carte de santé : on la pousse du doigt, elle résiste, puis glisse sur le bureau */
const CARD_MODE="poser"; // plus tard : "prendre" (le docteur la prend des mains, avec ses images)
function cardStep(){
  const vc=$("#vc");$("#vcname").textContent=P.nom||"Patient";$("#vcnum").textContent="MB-"+String(P.id||1).slice(-4).padStart(4,"0");
  vc.hidden=false;vc.className="vc back";vc.style.transform="";
  say(`Ta carte de santé est en bas de l'écran. <b>Pousse-la avec ton doigt</b> vers le bureau. Elle colle un peu : il faut forcer !`);
  let y0=null,d=0,done=false;const st=$("#stage");
  const draw=()=>{const shown=d<90?d*.4:36+(d-90)*1.05,s=1-Math.min(shown/700,.42),rx=Math.min(shown/5,48);vc.style.transform=`translate(-50%,64%) translateY(${-shown}px) scale(${s}) rotateX(${rx}deg) rotate(-4deg)`;};
  vc.onpointerdown=e=>{if(done)return;ac();y0=e.clientY;d=0;vc.className="vc";vc.setPointerCapture(e.pointerId);};
  vc.onpointermove=e=>{if(y0===null||done)return;d=Math.max(0,y0-e.clientY);draw();if(d>88&&d<96)SND.pas();};
  vc.onpointerup=vc.onpointercancel=async e=>{if(y0===null||done)return;y0=null;
    if(d>150){done=true;vc.className="vc place";const h=st.clientHeight;vc.style.transform=`translate(-50%,64%) translateY(${-h*.42}px) scale(.42) rotateX(58deg) rotate(9deg)`;
      await sleep(560);SND.bam();say(`Tac ! La carte est posée sur le bureau.`);await sleep(900);
      pose("face");vc.className="vc slot";vc.style.transform=`translate(-120%,64%) translateY(${-h*.6}px) scale(.2) rotateX(58deg) rotate(30deg)`;SND.bip();
      say(`Il glisse la carte dans son ordinateur. Bip. Ses yeux brillent derrière ses lunettes : « <b>Trente euros.</b> Parfait. »`);
      await sleep(1900);vc.hidden=true;deskMenu();}
    else{vc.className="vc back";vc.style.transform="";if(d<10){vc.classList.add("nudge");say(`Pas juste toucher : <b>pousse</b> la carte vers le haut, et force un peu !`);}}};
}
function deskMenu(){
  pose("face");docT={x:0,s:1,flip:1};placeDoc();$("#dark").style.opacity=0;
  say(`Il tourne l'écran vers toi, l'air de dire « dépêche-toi ». Qu'est-ce que tu veux ?`);
  acts([["Diagnostic",startDiag],["Fiche & corps",()=>openFiche("desk"),"ghost"],["Retour au hall",openHall,"ghost"]]);
}
$("#b-ordiback").onclick=()=>openHall();

/* La marche interminable autour du bureau : 3 heures (accélérables) */
let speed=1;
async function startDiag(){
  acts([]);pose("leve");say(`« Bon. » Il se lève. Il doit faire le tour de son bureau pour venir jusqu'à toi. Temps estimé : <b>3 heures</b>.`);
  await sleep(1400);pose("marche");doc.classList.add("bob");speed=1;$("#clock").hidden=false;
  acts([["×1",()=>setSpeed(1),"ghost"],["×60",()=>setSpeed(60),"ghost"],["×1000",()=>setSpeed(1000)]]);
  const TOTAL=3*3600;let wf=0,g=0,last=performance.now(),said=-1,stepT=0;
  const quips=["Il s'arrête pour regarder sa montre.","Il ramasse un trombone. Il l'examine. Il le repose.","« Mes genoux… »","Il contourne une pile de dossiers de 1987.","Il s'arrête pour dire bonjour au squelette (il n'y a pas de squelette).","Il y est presque. Enfin… presque."];
  await new Promise(res=>{function f(t){const dt=Math.min(.1,(t-last)/1000);last=t;g+=dt*speed;stepT+=dt*Math.min(speed,8);if(stepT>.45){stepT=0;SND.pas();}{const fr=["marche","marche2"].filter(k=>IMG[k]);if(fr.length>1){wf+=dt*Math.min(speed,8);doc.src=IMG[fr[Math.floor(wf/.35)%fr.length]];}}
      const p=Math.min(1,g/TOTAL);
      if(p<.55){const q=p/.55;docT={x:q*30,s:1,flip:1};$("#docwrap").style.zIndex=2;}
      else{const q=(p-.55)/.45;docT={x:30-q*30,s:1+q*.35,flip:-1};$("#docwrap").style.zIndex=4;}
      placeDoc();
      const left=TOTAL-g,h=Math.floor(left/3600),m=Math.floor(left%3600/60),s=Math.floor(left%60);
      $("#clock").textContent=`Encore ${h} h ${String(m).padStart(2,"0")} min ${String(s).padStart(2,"0")} s · ×${speed}`;
      const qi=Math.floor(p*quips.length);if(qi!==said&&qi<quips.length){said=qi;say(quips[qi]);}
      if(p>=1)res();else requestAnimationFrame(f);}requestAnimationFrame(f);});
  doc.classList.remove("bob");$("#clock").hidden=true;docT={x:0,s:1,flip:1};placeDoc();$("#docwrap").style.zIndex=4;
  /* Trop près : prélèvement d'ADN */
  pose("coton");docT={x:0,s:1.45,flip:1};placeDoc();$("#dark").style.opacity=.45;$("#wallL").style.scale=".92";
  say(`Il est <b>beaucoup</b> trop près. Tu vois chaque poil de son nez. « Ouvre la bouche. » Il veut un peu de ton ADN, avec un coton-tige dans la joue.`);
  acts([["Ouvrir la bouche (aaaah)",dna]]);
}
function setSpeed(v){speed=v;}
async function dna(){
  acts([]);pose("carteadn");say(`Frotti, frotta. « Hmm. Intéressant. » Il glisse le coton-tige dans une petite carte.`);
  await sleep(1600);$("#dark").style.opacity=0;$("#wallL").style.scale="1";pose("impatient");docT={x:-14,s:1.1,flip:1};placeDoc();
  const m=$("#mq");m.style.left="38%";say(`Le mannequin matelassé arrive sur son rail…`);await sleep(1700);
  pose("claque");SND.plaf();fx("PLAF !");m.classList.add("plaf");say(`<b>PLAF !</b> Il lui colle la carte sur le front.`);await sleep(1300);
  if(Math.random()<.6){{const kp=Math.random()<.5;pose(kp?"pied":"balai");say(kp?`Le rail se coince. « Saleté de machine. » <b>BONK !</b> Un grand coup de pied dans le rail.`:`Le rail se coince. « Saleté de machine. » <b>CLONK !</b> Un grand coup de balai.`);}m.classList.add("shake");SND.clonk();shake();await sleep(1400);m.classList.remove("shake");}
  await scanSeq();
}

/* ---------- MOTEUR MÉDICAL (voir engine.js, données dans base.js) ---------- */
const E=window.MBE;E.setData(window.MB_DATA);
const D=window.MB_DATA.D,S=window.MB_DATA.S,SRC_GEN=window.MB_DATA.SRC_GEN||"";
let SESS=null;
const PE=()=>Object.assign({},P,{varicelle_deja:!!P.varicelle,fam:P.fam||{}});
const FLAGS=[
 "Tu as énormément de mal à respirer, ou tes lèvres deviennent bleues.",
 "Tu as de la fièvre et le cou tout raide : tu n'arrives pas à poser le menton sur ta poitrine.",
 "Tu as des taches rouges ou violettes sur la peau qui ne s'effacent pas quand on appuie dessus avec un verre.",
 "Tu as un mal de ventre terrible et le ventre est dur comme du bois.",
 "Tu es très endormi, tu as du mal à rester réveillé ou tu dis des choses bizarres.",
 "Tu t'es cogné la tête très fort, ou tu as vomi après un coup sur la tête.",
 "Tu vomis tout ce que tu bois depuis des heures et tu ne fais presque plus pipi.",
 "Tu as une douleur forte dans la poitrine, ou une faiblesse soudaine d'un côté du visage ou du corps."
];
function newSess(){SESS=E.session(PE());return SESS;}
function measures(){
  const m={},v=P.vit||{};
  ["temp","fc","fr","spo2","sys","dia"].forEach(k=>{const t=v[k];if(t&&t.v!==""&&t.v!=null&&!t.demo&&!isNaN(+t.v))m[k]=+t.v;});
  const last=t=>{const a=dataOf(t).filter(d=>!d.demo);return a.length?a[a.length-1].v:null;};
  if(m.fc==null&&last("fc")!=null)m.fc=+last("fc");
  if(m.spo2==null&&last("spo2")!=null)m.spo2=+last("spo2");
  if(m.temp==null&&last("temp")!=null)m.temp=+last("temp");
  if(last("pas")!=null)m.pas=+last("pas");
  if(last("som")!=null)m.sommeil=+last("som");
  if(P.poids&&P.taille)m.imc=E.imc(P);
  return m;
}
function startBoard(){
  show("s-tableau");newSess();
  $("#bt").textContent="D'abord, l'essentiel";$("#ent").textContent=Math.round(E.H(SESS.post)*100)+" %";
  $("#bb").innerHTML=`<p class="qq" style="font-size:1.5rem">« Avant tout : est-ce qu'un de ces signes est vrai ? »</p>
   <div class="flags">${FLAGS.map((f,i)=>`<label><input type="checkbox" id="fl${i}"><span>${f}</span></label>`).join("")}</div>
   <div class="row"><button id="b-flags">Rien de tout ça, on continue</button></div>
   <p class="disc">Ces signes d'alerte passent avant tout calcul de probabilité.</p>`;
  $("#b-flags").onclick=()=>{if($$(".flags input").some(c=>c.checked))return redFlag();choosePath();};
  $$(".flags input").forEach(c=>c.onchange=()=>{$("#b-flags").textContent=$$(".flags input").some(c=>c.checked)?"Montrer au docteur":"Rien de tout ça, on continue";});
}
function redFlag(){
  $("#bt").textContent="ALERTE";$("#ent").textContent="—";SND.clonk();
  $("#bb").innerHTML=`<div class="alert">
    <div class="row" style="align-items:center;flex-wrap:nowrap"><img class="minidoc" src="${IMG.alerte||IMG.face}" alt=""><h3>« Ça, ce n'est pas pour moi ! »</h3></div>
    <p style="margin:0;line-height:1.5">Le docteur lâche son balai. Ce signe peut être grave. <b>Appelle le 15 (ou le 112) tout de suite</b>, ou va voir un adulte et montre-lui cet écran.</p>
    <div><div class="small" style="color:#f7cfc9">Urgence médicale</div><div class="num">15</div><div class="small" style="color:#f7cfc9">SAMU, en France. Numéro d'urgence européen : <b>112</b>. Détresse morale : <b>3114</b>.</div></div>
  </div><div class="row"><button class="ghost" id="b-again">Retour</button></div>`;
  $("#b-again").onclick=()=>{show("s-cabinet");deskMenu();};
}
function choosePath(){
  $("#bt").textContent="Qu'est-ce qui t'arrive ?";
  $("#bb").innerHTML=`<p class="qq">« Alors ? Tu es malade, ou tu t'es fait mal ? »</p>
   <div class="ans"><button id="c-mal">Je suis malade</button><button class="no" id="c-bob">Je me suis fait mal</button></div>
   <p class="why">Un mal de tête après un choc n'a rien à voir avec un mal de tête de maladie : le docteur ne raisonne pas pareil.</p>`;
  $("#c-mal").onclick=()=>{SND.bip();motifScreen();};$("#c-bob").onclick=()=>{SND.bip();trauma();};
}
function motifScreen(){
  $("#bt").textContent="Qu'est-ce qui te gêne ?";
  $("#bb").innerHTML=`<p class="qq">« Qu'est-ce qui te gêne le plus ? Touche tout ce qui est vrai. »</p>
   <div class="chips" id="motifs">${E.MOTIFS.map(m=>`<button type="button" class="chip" data-m="${m.id}" aria-pressed="false">${m.t}</button>`).join("")}</div>
   <div class="row"><button id="b-motif">Je ne sais pas trop, on commence</button></div>
   <p class="why">Ça évite de te poser des questions qui n'ont rien à voir.</p>`;
  const upd=()=>{$("#b-motif").textContent=$$("#motifs .chip").some(c=>c.getAttribute("aria-pressed")==="true")?"C'est parti":"Je ne sais pas trop, on commence";};
  $$("#motifs .chip").forEach(c=>c.onclick=()=>{c.setAttribute("aria-pressed",c.getAttribute("aria-pressed")!=="true");upd();});
  $("#b-motif").onclick=()=>{const ids=$$("#motifs .chip").filter(c=>c.getAttribute("aria-pressed")==="true").map(c=>c.dataset.m);E.motif(SESS,ids);applyZones();nextQ();};
}
function drawBars(){$("#bars").innerHTML=E.rank(SESS,5).map(k=>`<div class="bar"><span class="t">${D[k].n}</span><span class="p">${(SESS.post[k]*100).toFixed(1)} %</span><span class="tr"><i style="width:${(SESS.post[k]*100).toFixed(1)}%"></i></span></div>`).join("");}
function nextQ(){
  const b=E.best(SESS),nq=SESS.ans.filter(a=>!a.auto).length;
  $("#ent").textContent=Math.round(E.H(SESS.post)*100)+" %";
  if(E.done(SESS,b))return verdict();
  $("#bt").textContent=`Question ${nq+1}`;
  const why=`<p class="why">Pourquoi cette question ? C'est celle qui réduit le plus l'incertitude maintenant.</p>`;
  const prof=nq===0&&SESS.mods.length?`<div class="disc"><b>Ton profil a déjà déplacé les probabilités :</b><br>${SESS.mods.map(esc).join("<br>")}</div>`:"";
  if(b.s==="incub"){
    $("#bb").innerHTML=`<p class="qq">La personne malade autour de toi, c'était il y a combien de temps ?</p>${why}
     <div class="ans">${E.BUKL.map((l,i)=>`<button data-b="${i}"${i%2?' class="no"':''}>${l}</button>`).join("")}<button class="idk" id="a-i">Je ne sais pas</button></div><div class="bars" id="bars"></div>`;
    drawBars();
    $$("#bb .ans button[data-b]").forEach(x=>x.onclick=()=>{E.answerIncub(SESS,+x.dataset.b);SND.bip();nextQ();});
    $("#a-i").onclick=()=>{SESS.asked.incub=true;nextQ();};return;
  }
  $("#bb").innerHTML=`<p class="qq">${esc(S[b.s].q)}</p>${why}
   <div class="ans"><button id="a-y">Oui</button><button class="no" id="a-n">Non</button><button class="idk" id="a-i">Je ne sais pas</button></div>
   <div class="bars" id="bars"></div>${prof}`;
  drawBars();
  const go=v=>{E.answer(SESS,b.s,v);SND.bip();nextQ();};
  $("#a-y").onclick=()=>go(true);$("#a-n").onclick=()=>go(false);$("#a-i").onclick=()=>go(null);
}
function evText(a){return a.s==="incub"?`Délai depuis le contact : <b>${E.BUKL[a.b].toLowerCase()}</b>`:`${esc(S[a.s].q.replace(/^Tu /,"").replace(/ \?$/,""))} : <b>${a.v?"oui":"non"}</b>`;}
function verdict(){
  const r=E.result(SESS),w=r.main,pw=r.p,rest=r.ids.slice(1,4);SND.plaf();
  $("#bt").textContent="Pistes";$("#ent").textContent=Math.round(E.H(SESS.post)*100)+" %";
  const sure=pw>=.8?"Je suis assez sûr de moi.":pw>=.5?"C'est le plus probable, mais je n'en suis pas certain.":"Franchement, j'hésite. Il faudrait un examen.";
  const ev=E.evidence(SESS,w).map(e=>`<li>${evText(e.a)} (×${e.lr.toFixed(1)})</li>`).join("");
  const urgCls=r.urgence==="15"?"alert":"";
  const gr=r.alerts.map(k=>`${D[k].n} (${(SESS.post[k]*100).toFixed(0)} %) : ${D[k].m}`);
  const autre=r.pAutre>=.15?`<p class="disc">Il y a environ <b>${Math.round(r.pAutre*100)} %</b> de chances qu'aucune de ces pistes ne convienne. Dans le doute, vois un médecin.</p>`:"";
  $("#bb").innerHTML=`${stampHTML(w,pw)}<div class="row" style="align-items:center;flex-wrap:nowrap"><img class="minidoc" src="${IMG.face}" alt=""><p class="qq" style="font-size:1.375rem;margin:0">« ${sure} Et vous me devez trente euros. »</p></div>
   <div class="${urgCls||"verdict"}" style="padding:12px"><b>Quand consulter :</b> ${E.URG_TXT[r.urgence]}</div>
   ${gr.length?`<div class="alert" style="padding:12px"><b style="color:#fff">À ne pas rater</b><p style="margin:0;line-height:1.45">${gr.join("<br>")}</p></div>`:""}
   <div class="verdict"><span class="small" style="color:var(--chalkdim)">Piste principale · code CIM-11 ${D[w].c}</span><h3>${D[w].n} · ${(pw*100).toFixed(0)} %</h3>
    <p style="margin:0;line-height:1.5">${D[w].a}</p><p style="margin:0;line-height:1.5"><b>Que faire :</b> ${D[w].m}</p>
    ${ev?`<div><b>Indices qui ont compté</b><ul>${ev}</ul></div>`:""}</div>
   <div><b>Autres pistes</b><div class="bars" style="margin-top:8px">${rest.map(k=>`<div class="bar"><span class="t">${D[k].n}</span><span class="p">${(SESS.post[k]*100).toFixed(1)} %</span><span class="tr"><i style="width:${(SESS.post[k]*100).toFixed(1)}%"></i></span></div>`).join("")}</div></div>${autre}
   <p class="disc"><b>Le pourcentage</b> est la confiance calculée à partir de tes réponses : ce n'est pas une garantie et ce n'est pas un diagnostic. <b>Sources :</b> ${esc(D[w].src||"")} ${esc(SRC_GEN)} Les probabilités sont des estimations cliniques, non validées par une étude sur de vrais patients.</p>
   ${AVIS_HTML}
   <div class="row"><button id="b-new">Nouvelle consultation</button><button class="ghost" id="b-ency2">Voir la fiche de cette maladie</button></div>${endButtons()}`;
  $("#b-new").onclick=()=>{show("s-cabinet");deskMenu();};
  $("#b-ency2").onclick=()=>{show("s-ordi");setTab("maladies");$("#q").value=D[w].n;renderEncy();};bindEnd();
}

/* ---------- TRAUMATOLOGIE : règles cliniques validées ---------- */
const TR={
 tete:()=>P.age<2?{t:"Choc à la tête (moins de 2 ans)",src:"Règle PECARN (Kuppermann et al., The Lancet, 2009), validée sur plus de 42 000 enfants.",
   haut:["Il est confus, très endormi ou ne réagit pas comme d'habitude.","On sent un creux ou une zone molle sur le crâne."],
   moyen:["Grosse bosse sur le côté ou l'arrière de la tête (pas sur le front).","Il s'est évanoui 5 secondes ou plus.","Chute de plus de 90 cm, ou choc violent.","Les parents trouvent qu'il ne se comporte pas normalement."],
   risk:{haut:"environ 4,4 % de lésion cérébrale importante",moyen:"environ 0,9 %",bas:"moins de 0,02 %"}}
  :P.age<18?{t:"Choc à la tête (enfant)",src:"Règle PECARN (Kuppermann et al., The Lancet, 2009), validée sur plus de 42 000 enfants.",
   haut:["Le blessé est confus, très endormi, agité, ou répète les mêmes questions.","Bleus derrière l'oreille ou autour des deux yeux, ou liquide clair ou sang qui coule du nez ou de l'oreille."],
   moyen:["Il a vomi depuis le choc.","Il s'est évanoui, même quelques secondes (ou on ne sait pas).","Il a un mal de tête très fort.","Le choc était violent : chute de plus de 1,5 m, accident de voiture, piéton ou vélo heurté par un véhicule sans casque, coup par un objet lancé fort."],
   risk:{haut:"environ 4,3 % de lésion cérébrale importante",moyen:"environ 0,9 %",bas:"moins de 0,05 %"}}
  :{t:"Choc à la tête (adulte)",src:"Règle canadienne du scanner crânien (Stiell et al., The Lancet, 2001) ; NICE pour les anticoagulants.",
   haut:["Toujours confus 2 heures après le choc.","Suspicion de fracture du crâne (creux, plaie profonde).","Bleus derrière l'oreille ou autour des yeux, ou liquide qui coule du nez ou de l'oreille.","A vomi 2 fois ou plus.","65 ans ou plus, avec perte de connaissance ou trou de mémoire."],
   moyen:["Ne se souvient pas des 30 minutes avant le choc.","Choc violent : piéton renversé, éjecté d'un véhicule, chute de plus de 1 m ou de 5 marches.","Prend un traitement qui fluidifie le sang (anticoagulant)."],
   risk:null},
 cou:()=>({t:"Cou ou dos",src:"Principes des règles canadienne (C-Spine) et NEXUS ; consignes de secourisme.",
   haut:["Le choc était violent : accident, chute de haut, plongeon.","Fourmis, faiblesse ou engourdissement dans les bras ou les jambes."],
   moyen:["Douleur forte quand on appuie au milieu de la colonne."],risk:null,
   bas:"Douleur musculaire probable (torticolis, contracture). Chaleur douce et mouvements lents."}),
 cheville:()=>({t:"Cheville ou pied",src:"Règles d'Ottawa cheville et pied (Stiell et al., 1992) ; méta-analyse Bachmann et al., BMJ 2003 : elles repèrent presque toutes les fractures.",
   haut:["Le pied ou la cheville est déformé, ou un os dépasse.","Le pied est froid, pâle, ou tu ne le sens plus."],
   moyen:["Ça fait mal à l'os quand on appuie tout au bout ou derrière la bosse de la cheville (côté intérieur ou extérieur).","Ça fait mal à l'os quand on appuie au milieu du bord extérieur du pied, ou sur la bosse à l'intérieur du milieu du pied.","Impossible de faire 4 pas, juste après le choc et encore maintenant (même en boitant)."],
   risk:null,moyen_txt:"Une radio est recommandée pour vérifier s'il y a une fracture.",
   bas:"Aucun signe des règles d'Ottawa : une fracture est très peu probable. Entorse probable : glace 20 minutes plusieurs fois par jour, repos, jambe surélevée. Médecin si ça ne va pas mieux en quelques jours."}),
 genou:()=>({t:"Genou",src:"Règle d'Ottawa du genou (Stiell et al., JAMA, 1996).",
   haut:["Le genou est déformé, ou la rotule est sortie de sa place."],
   moyen:["55 ans ou plus.","Douleur seulement sur la rotule quand on appuie.","Douleur sur la petite bosse en haut à l'extérieur, juste sous le genou.","Impossible de plier le genou à angle droit.","Impossible de faire 4 pas, juste après et encore maintenant."],
   risk:null,moyen_txt:"Une radio est recommandée.",auto:P.age>=55?["55 ans ou plus."]:[],
   bas:"Aucun signe de la règle d'Ottawa : fracture peu probable. Glace, repos. Médecin si le genou se bloque, lâche ou gonfle beaucoup."}),
 hanche:()=>({t:"Hanche",src:"Repères : Haute Autorité de santé, Assurance Maladie (fracture du col du fémur).",
   haut:["Après la chute, impossible de se relever ou de marcher.","La jambe paraît plus courte, ou le pied est tourné vers l'extérieur."],
   moyen:["Douleur dans l'aine ou la hanche quand on bouge la jambe."],risk:null,
   note:P.age>=65?"Après 65 ans, une chute avec douleur de hanche doit faire penser à une fracture du col du fémur, surtout en cas d'ostéoporose.":"",
   bas:"Contusion probable : glace, repos. Médecin si la douleur persiste."}),
 bras:()=>({t:"Poignet, bras ou main",src:"Conseils généraux de traumatologie : il n'existe pas de règle validée unique pour cette zone.",
   haut:["Le membre est déformé, ou un os dépasse.","Une plaie saigne beaucoup et ne s'arrête pas quand on appuie.","Les doigts sont froids, pâles, ou tu ne les sens plus."],
   moyen:["Impossible de bouger normalement.","Gros gonflement ou gros bleu.","Douleur forte quand on appuie sur l'os."],risk:null,
   note:P.age<15?"Chez l'enfant, les os sont souples : une fracture « en bois vert » est possible même sans déformation.":"",
   bas:"Contusion probable : glace 20 minutes, repos. Médecin si la douleur ne diminue pas en 48 heures."}),
 autre:()=>({t:"Autre endroit",src:"Conseils généraux de traumatologie.",
   haut:["Une plaie saigne beaucoup et ne s'arrête pas quand on appuie.","Grosse douleur au ventre ou à la poitrine après le choc, ou du mal à respirer."],
   moyen:["Impossible de bouger normalement la zone touchée.","Gros gonflement ou plaie profonde."],risk:null,
   bas:"Contusion probable : glace, repos, surveillance."})
};
const ZONES=[["tete","La tête"],["cou","Le cou ou le dos"],["cheville","La cheville ou le pied"],["genou","Le genou"],["hanche","La hanche"],["bras","Le poignet, le bras ou la main"],["autre","Ailleurs"]];
function trauma(){
  $("#bt").textContent="Où as-tu mal ?";$("#ent").textContent="—";
  $("#bb").innerHTML=`<p class="qq">« Montre-moi où ça fait mal. »</p><div class="ans">${ZONES.map(([k,l],i)=>`<button data-z="${k}"${i%2?' class="no"':''}>${l}</button>`).join("")}</div>`;
  $$("#bb [data-z]").forEach(b=>b.onclick=()=>{SND.bip();zone(b.dataset.z);});
}
function zone(z){
  const r=TR[z](),auto=r.auto||[];
  $("#bt").textContent=r.t;
  const li=(arr,lv)=>arr.map((x,i)=>`<label><input type="checkbox" data-l="${lv}"${auto.includes(x)?" checked":""}><span>${x}</span></label>`).join("");
  $("#bb").innerHTML=`<p class="qq" style="font-size:1.5rem">« Coche tout ce qui est vrai. »</p><div class="flags">${li(r.haut,"haut")}${li(r.moyen,"moyen")}</div>
   <div class="row"><button id="z-ok">Montrer au docteur</button><button class="ghost" id="z-back">Autre endroit</button></div><p class="disc">Source : ${r.src}</p>`;
  $("#z-back").onclick=trauma;
  $("#z-ok").onclick=()=>{const ch=$$("#bb input:checked").map(c=>c.dataset.l);const lv=ch.includes("haut")?"haut":ch.includes("moyen")?"moyen":"bas";trVerdict(r,lv);};
}
function trVerdict(r,lv){
  const L3={haut:["Urgences maintenant","#e3584c","« Ça, ce n'est pas pour moi ! » Il lâche son balai.","Va voir un adulte tout de suite. Appelle le 15 (ou le 112)."],
   moyen:["Médecin aujourd'hui","#e3a72f","« Hmm. Il faut un examen. Et ce n'est pas compris dans mes trente euros. »",r.moyen_txt||"À montrer à un médecin aujourd'hui : examen, parfois une radio ou quelques heures de surveillance."],
   bas:["Surveillance à la maison","#86d0a3","« Rien de grave, a priori. Glace, repos. Suivant ! »",r.bas||"Surveillance par un adulte pendant 24 à 48 heures. Consulter si apparaissent : vomissements, mal de tête qui augmente, somnolence, comportement bizarre."]}[lv];
  if(lv==="haut")SND.clonk();else SND.plaf();
  $("#bt").textContent="Verdict";
  $("#bb").innerHTML=`<div class="row" style="align-items:center;flex-wrap:nowrap"><img class="minidoc" src="${IMG.face}" alt=""><p class="qq" style="font-size:1.375rem;margin:0">${L3[2]}</p></div>
   <div class="verdict" style="border:3px solid ${L3[1]}"><span class="small" style="color:var(--chalkdim)">${r.t}</span><h3 style="color:${L3[1]}">${L3[0]}</h3>
   <p style="margin:0;line-height:1.5">${L3[3]}</p>${r.risk?`<p style="margin:0;line-height:1.5"><b>Ce que disent les études :</b> dans ce groupe, ${r.risk[lv]}.</p>`:""}${r.note?`<p style="margin:0;line-height:1.5">${r.note}</p>`:""}</div>
   <p class="disc"><b>Source :</b> ${r.src}</p>
   ${AVIS_HTML}
   <div class="row"><button id="b-new">Nouvelle consultation</button><button class="ghost" id="b-sick">J'ai aussi des symptômes de maladie</button></div>${endButtons()}`;
  $("#b-new").onclick=()=>{show("s-cabinet");deskMenu();};$("#b-sick").onclick=()=>{applyZones();nextQ();};bindEnd();
}

/* ---------- ENCYCLOPÉDIE ---------- */
const HIST=[
 ["Il y a ~7 000 ans","La trépanation","Au Néolithique, on perce des trous dans le crâne de patients vivants. Sur le crâne d'Ensisheim (Alsace), l'os a repoussé : le patient a survécu.","« Moi, je préfère le coton-tige. »","Archéologie : crâne d'Ensisheim, musée d'Unterlinden."],
 ["~1750 av. J.-C.","Le code d'Hammurabi","À Babylone, une loi fixe déjà combien on paie le médecin… et ce qui lui arrive s'il rate son opération.","« Trente euros, c'est donné. »","Code d'Hammurabi, musée du Louvre."],
 ["~1600 av. J.-C.","Le papyrus Edwin Smith","Un manuel égyptien de chirurgie : 48 cas de blessures, avec examen, diagnostic et traitement. Une méthode déjà très logique.","","Papyrus Edwin Smith, New York Academy of Medicine."],
 ["~IIe s. av. J.-C.","Le Huangdi Neijing","Grand classique de la médecine chinoise : le pouls, l'équilibre du corps, l'acupuncture.","",""],
 ["~400 av. J.-C.","Hippocrate","Le médecin grec observe les malades au lieu d'accuser les dieux. Son serment inspire encore celui des médecins d'aujourd'hui.","« Il n'avait pas de carte vitale, lui. »",""],
 ["Tradition antique","Sushruta (Inde)","Le Sushruta Samhita décrit plus de 300 opérations, dont la reconstruction du nez.","« Un spécialiste du nez. Respect. »",""],
 ["IIe siècle","Galien","Médecin romain, il dissèque des animaux pour comprendre le corps. On le croira sur parole pendant 1 300 ans, même quand il se trompe.","",""],
 ["~900","Al-Razi","À Bagdad, il est le premier à bien distinguer la variole de la rougeole. Un champion du diagnostic différentiel.","« Mon idole. »",""],
 ["1025","Avicenne","Son Canon de la médecine sert de manuel dans les universités d'Europe et d'Orient pendant des siècles.","",""],
 ["1543","Vésale","Il dissèque des corps humains et corrige les erreurs de Galien dans un atlas d'anatomie magnifique.","",""],
 ["Années 1550","Ambroise Paré","Chirurgien français des champs de bataille : il ligature les artères au lieu de brûler les plaies à l'huile bouillante.","« Je le soigne, Dieu le guérit », disait-il.",""],
 ["1628","William Harvey","Il prouve que le sang circule en boucle, poussé par le cœur.","",""],
 ["1676","Van Leeuwenhoek","Avec ses microscopes faits maison, il voit pour la première fois des microbes.","« Ils sont partout. Même sur mon bureau. »",""],
 ["1796","Edward Jenner","Premier vaccin : contre la variole, grâce à la vaccine des vaches (d'où le mot « vaccin », de vacca, la vache).","",""],
 ["1816","René Laennec","Ce médecin français invente le stéthoscope avec un cahier roulé en tube, pour écouter le cœur sans coller son oreille sur la poitrine.","« Le même que sur mon mur ! »","Musée d'histoire de la médecine, Paris."],
 ["1846","L'anesthésie","À Boston, une opération est faite sous éther : le patient ne sent rien. La chirurgie change pour toujours.","",""],
 ["1847","Semmelweis","Il montre que se laver les mains sauve les mères à la maternité. Ses collègues se moquent de lui.","« Lave-toi les mains. Je te regarde. »",""],
 ["1882","Robert Koch","Il découvre le bacille de la tuberculose.","",""],
 ["1885","Louis Pasteur","Il sauve le jeune Joseph Meister, mordu par un chien enragé, avec son vaccin contre la rage.","",""],
 ["1895","Wilhelm Röntgen","Il découvre les rayons X : on voit les os sans ouvrir le corps. La première radio montre la main de sa femme.","",""],
 ["1928","Alexander Fleming","Une moisissure tue ses bactéries : c'est la pénicilline, le premier antibiotique.","« Lui, il n'a jamais rangé son bureau non plus. »",""],
 ["1953","La double hélice de l'ADN","Watson et Crick, à partir des images de Rosalind Franklin, décrivent la forme de l'ADN.","« C'est pour ça que je t'ai pris un coton-tige. »",""],
 ["1954","Première greffe de rein réussie","Entre deux jumeaux identiques, à Boston.","",""],
 ["1977","L'IRM","Première image IRM d'un corps humain : on voit l'intérieur avec des aimants, sans rayons.","",""],
 ["1980","Fin de la variole","L'OMS déclare la variole éradiquée grâce à la vaccination. C'est la seule maladie humaine vaincue complètement.","",""],
 ["2003","Le génome humain","Le séquençage de l'ADN humain est terminé : environ 20 000 gènes.","",""],
 ["2020","Les vaccins à ARN messager","Contre le Covid-19, des vaccins d'un nouveau type sont mis au point en moins d'un an.","",""],
 ["Aujourd'hui","Les probabilités et l'IA","Les médecins utilisent des scores (comme le score de McIsaac pour les angines) et des programmes qui calculent des probabilités. C'est exactement ce que je fais.","« Je suis à la pointe. Malgré mon balai. »",""]
];
const METH=[
 ["Le théorème de Bayes","Le docteur part de probabilités de départ (quelles maladies sont fréquentes pour ton âge, ta saison, ton profil). À chaque réponse, il multiplie chaque probabilité par la chance d'avoir ce symptôme avec cette maladie, puis il remet le total à 100 %. Thomas Bayes a trouvé cette règle vers 1760."],
 ["Choisir la meilleure question","Il calcule, pour chaque question possible, combien elle ferait baisser l'incertitude (l'entropie de Shannon, 1948). Il pose toujours la plus utile. C'est pour ça que les questions changent selon tes réponses."],
 ["La jauge d'incertitude","100 % : il n'a aucune idée. 0 % : il est sûr. Il s'arrête quand une maladie dépasse 85 %, ou quand plus aucune question n'aide."],
 ["Les signes d'alerte","Certains signes (cou raide avec fièvre, taches qui ne s'effacent pas, grosse difficulté à respirer) passent avant tout calcul : on appelle un adulte et le 15."],
 ["Le temps d'incubation","Chaque microbe met un certain temps avant de rendre malade : grippe 1 à 4 jours, gastro à norovirus 12 à 48 heures, angine à streptocoque 2 à 5 jours, varicelle 10 à 21 jours. Si tu sais quand tu as vu la personne malade, le docteur s'en sert."],
 ["Les traumatismes","Après un choc, le docteur n'utilise pas les probabilités des maladies mais des règles validées sur de vrais patients : PECARN (choc à la tête chez l'enfant, plus de 42 000 enfants étudiés), règle canadienne du scanner crânien, règles d'Ottawa (cheville, pied, genou)."],
 ["Ses limites","Sans t'examiner, sans prise de sang ni radio, aucun programme ne peut être sûr à 100 %. Les chiffres de cette version 1 sont des estimations qu'il faudra recalibrer sur de grandes bases de données ouvertes."]
];
let tab="histoire";
function setTab(t){tab=t;$$("#tabs .seg").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));}
$$("#tabs .seg").forEach(b=>b.onclick=()=>{setTab(b.dataset.t);$("#q").value="";renderEncy();});
$("#q").addEventListener("input",renderEncy);
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
/* ===== MUSÉE : contenus vérifiables (sources indiquées par fiche) ===== */
const SRC_BIO="Repères : manuels de biologie humaine, Inserm, encyclopédies médicales.";
const CORPS=[
 ["Combien ?","Les cellules","Ton corps est fait de cellules, trop petites pour être vues à l'œil nu. Un adulte en a environ 30 000 milliards. Chacune a un rôle : peau, muscle, neurone, globule…","« 30 000 milliards. Et pas une seule ne range mon bureau. »",SRC_BIO],
 ["46 chromosomes","L'ADN","Dans presque chaque cellule, il y a environ 2 mètres d'ADN replié. Il est rangé en 46 chromosomes (23 paires) : une moitié vient de ta mère, l'autre de ton père. Il contient environ 20 000 gènes, la recette de ton corps.","« Voilà pourquoi je t'ai pris un coton-tige. »",SRC_BIO],
 ["100 000 battements par jour","Le cœur","C'est un muscle creux à 4 cavités. Au repos, il bat 60 à 100 fois par minute chez l'adulte, plus vite chez l'enfant, et pompe environ 5 litres de sang par minute. Il ne s'arrête jamais, même quand tu dors.","",SRC_BIO],
 ["Environ 20 000 respirations par jour","Les poumons","L'air descend par la trachée puis les bronches jusqu'à des centaines de millions de petits sacs, les alvéoles. Là, l'oxygène passe dans le sang et le gaz carbonique en sort. Déplié, leur intérieur ferait environ 70 m².","",SRC_BIO],
 ["86 milliards de neurones","Le cerveau","Il pèse environ 1,3 kg chez l'adulte et utilise à lui seul environ 20 % de l'énergie du corps. Les neurones communiquent par de minuscules signaux électriques et chimiques.","« Le mien a 86 milliards de neurones. Et une très bonne mémoire des trente euros. »",SRC_BIO],
 ["206 os","Le squelette","Un adulte a 206 os. Un bébé en a environ 300, qui se soudent en grandissant. Le plus long est le fémur (la cuisse), le plus petit l'étrier, dans l'oreille, à peine 3 mm.","",SRC_BIO],
 ["Plus de 600","Les muscles","Ils te font bouger en se contractant. Il y en a trois sortes : ceux que tu commandes (bras, jambes), ceux des organes (intestin) et le muscle du cœur.","",SRC_BIO],
 ["Environ 2 m²","La peau","C'est le plus grand organe du corps. Elle protège des microbes, garde l'eau, règle la température par la sueur et sent le chaud, le froid et le toucher. Sa couche de surface se renouvelle environ tous les mois.","",SRC_BIO],
 ["Plusieurs mètres","La digestion","La nourriture passe par l'estomac (où un acide très fort la découpe) puis par l'intestin grêle, long d'environ 6 mètres, qui fait passer les nutriments dans le sang. Ton intestin abrite autant de bactéries que ton corps a de cellules : c'est le microbiote.","",SRC_BIO],
 ["Le filtre","Les reins","Tes deux reins filtrent le sang en permanence : environ 180 litres de liquide filtré par jour, dont presque tout est récupéré. Le reste, 1 à 2 litres, devient l'urine.","",SRC_BIO],
 ["L'usine","Le foie","C'est le plus gros organe à l'intérieur du corps. Il stocke l'énergie, nettoie le sang de certaines substances, fabrique la bile pour digérer. Il peut même repousser en partie.","",SRC_BIO],
 ["L'armée","Le système immunitaire","Les globules blancs repèrent et détruisent les microbes. Certains fabriquent des anticorps et gardent la mémoire d'un microbe : c'est pour ça qu'un vaccin protège. La fièvre aide aussi à combattre.","",SRC_BIO],
 ["20 puis 32","Les dents","Un enfant a 20 dents de lait, remplacées par 32 dents définitives (avec les dents de sagesse). L'émail des dents est la matière la plus dure du corps.","« Brosse-les deux fois par jour. Le dentiste coûte plus cher que moi. »",SRC_BIO],
 ["Messagers","Les hormones","Ce sont des messagers chimiques transportés par le sang. L'insuline règle le sucre, l'hormone de croissance agit surtout pendant le sommeil, l'adrénaline prépare le corps au danger.","« Dors. Tu grandiras. »",SRC_BIO],
 ["Plus que 5","Les sens","La vue, l'ouïe, l'odorat, le goût et le toucher. Mais aussi l'équilibre, grâce à l'oreille interne, et la position de ton corps sans le regarder.","",SRC_BIO]
];
const SRC_SANG="Repères : Établissement français du sang (EFS), Fédération hospitalière de France (hopital.fr).";
const SANG=[
 ["Le transporteur","À quoi sert le sang ?","Le sang transporte l'oxygène et la nourriture vers chaque cellule, et emporte les déchets. Il contient le plasma (un liquide surtout fait d'eau), les globules rouges, les globules blancs et les plaquettes. Un adulte en a environ 5 litres, un enfant de 10 ans 2 à 3 litres.","",SRC_SANG],
 ["Environ 120 jours de vie","Les globules rouges","Ils sont rouges grâce à l'hémoglobine, qui contient du fer et attrape l'oxygène. Ils sont fabriqués dans la moelle des os et vivent environ 4 mois.","",SRC_SANG],
 ["Les réparateurs","Les plaquettes et la coagulation","Quand tu te coupes, les plaquettes bouchent le trou et un filet de protéines forme un caillot, puis une croûte. Dans l'hémophilie, une maladie héréditaire, le sang coagule mal.","",SRC_SANG],
 ["1901","Les groupes A, B, AB et O","Karl Landsteiner découvre qu'il existe plusieurs sortes de sang (prix Nobel en 1930). Tout dépend de petites marques à la surface des globules rouges : A, B, les deux (AB) ou aucune (O). Mélanger des sangs incompatibles est très dangereux.","« Avant 1901, les transfusions, c'était un peu la loterie. »",SRC_SANG],
 ["1940","Le Rhésus + ou −","Une autre marque, le facteur Rhésus, a été découverte en 1940 par Landsteiner et Wiener. Son nom vient du singe macaque rhésus, utilisé dans leurs expériences. Tu es Rhésus + si tu as cette marque, − sinon.","",SRC_SANG],
 ["Donneur universel","Qui peut donner à qui ?","Pour les globules rouges, le groupe O− peut donner à tout le monde, et AB+ peut recevoir de tout le monde. Pour le plasma, c'est l'inverse : AB est donneur universel.","",SRC_SANG],
 ["En France","Les groupes les plus fréquents","Les groupes A et O sont les plus fréquents. Le groupe AB ne concerne qu'environ 4 % des Français. La plupart des gens sont Rhésus +. Il existe aussi des centaines de sangs rares.","",SRC_SANG],
 ["Dès 18 ans","Le don de sang","En France, on peut donner son sang de 18 à 70 ans. Un don, c'est environ un demi-litre, et le corps le reconstitue. Ça prend moins d'une heure, collation comprise. Un don peut aider plusieurs malades.","« Toi tu es trop jeune. Mais tu peux y emmener tes parents. »",SRC_SANG],
 ["Trois produits","Ce que devient une poche de sang","Le sang donné est séparé : les globules rouges (conservés environ 42 jours au frais), le plasma (congelé, jusqu'à 1 an) et les plaquettes (seulement 7 jours, il en faut toujours).","",SRC_SANG],
 ["1667 et 1818","Les premières transfusions","En 1667, en France, Jean-Baptiste Denis transfuse du sang d'agneau à un homme : c'est très dangereux. En 1818, l'Anglais James Blundell réalise des transfusions de sang humain à humain.","",SRC_SANG]
];
const SRC_MAT="Repères : Assurance Maladie, HAS, fiches hospitalières, histoire des techniques médicales.";
const MAT=[
 ["1816","Stéthoscope","Pour écouter le cœur, les poumons et le ventre. Inventé par le Français René Laennec avec un cahier roulé en tube.","",SRC_MAT],
 ["Fièvre : 38 °C et plus","Thermomètre","Mesure la température du corps. Le thermomètre médical court et rapide date de 1867 (Allbutt). Aujourd'hui, ils sont électroniques ou infrarouges.","",SRC_MAT],
 ["1896","Tensiomètre","Un brassard gonflable mesure la pression du sang dans les artères. Inventé par Riva-Rocci. On note deux chiffres, par exemple 12/8.","",SRC_MAT],
 ["Lumière + cône","Otoscope","Pour regarder le tympan au fond de l'oreille. Indispensable pour voir une otite.","",SRC_MAT],
 ["1972","Oxymètre de pouls","Une pince sur le doigt mesure l'oxygène dans le sang avec de la lumière. Inventé au Japon par Takuo Aoyagi. Normal : 95 % ou plus.","",SRC_MAT],
 ["1872","Échelle de Monoyer","Le tableau de lettres pour tester la vue, en dixièmes. Inventé par le Français Ferdinand Monoyer : son nom est caché dans les lettres !","« Lis les lettres de bas en haut sur le côté. »",SRC_MAT],
 ["1888","Marteau à réflexes","Un petit coup sous le genou et la jambe se lève toute seule : ça teste les nerfs.","",SRC_MAT],
 ["Aaaah","Abaisse-langue","Une spatule en bois pour voir le fond de la gorge.","",SRC_MAT],
 ["Taille et poids","Toise et balance","Pour suivre la croissance. Chez l'enfant, on les note sur les courbes du carnet de santé.","",SRC_MAT],
 ["1853","Seringue","Un tube gradué, un piston et une aiguille, pour injecter un produit ou prélever du sang. La seringue à aiguille creuse est mise au point en 1853 (le Français Pravaz, l'Écossais Wood). Aujourd'hui elles sont jetables, pour ne jamais transmettre de microbes.","",SRC_MAT],
 ["Prise de sang","Garrot","Une bande serrée sur le bras fait gonfler les veines pour piquer plus facilement. On le desserre dès que le sang coule.","",SRC_MAT],
 ["Stérile","Compresses","Des carrés de gaze stériles, c'est-à-dire sans aucun microbe, pour nettoyer une plaie ou absorber le sang. Elles sont emballées une par une.","",SRC_MAT],
 ["1920","Pansement","Il protège la plaie des microbes. Le pansement adhésif tout prêt a été inventé en 1920 aux États-Unis par Earle Dickson, pour sa femme qui se coupait souvent en cuisinant.","",SRC_MAT],
 ["Refermer une plaie","Fils de suture et agrafes","Pour refermer une plaie profonde : du fil avec une aiguille courbe, des agrafes ou une colle chirurgicale. Certains fils fondent tout seuls dans le corps.","",SRC_MAT],
 ["Goutte à goutte","La perfusion","Une poche suspendue, un tuyau et un petit tube souple (cathéter) glissé dans une veine. Le liquide coule goutte à goutte, à une vitesse réglée par l'infirmier ou par une pompe.","",SRC_MAT],
 ["Que met-on dedans ?","Le contenu d'une perfusion","Le plus courant : le sérum physiologique, de l'eau avec 0,9 % de sel, comme dans le sang. Il y a aussi le glucosé à 5 % (de l'eau sucrée), le Ringer lactate (plusieurs sels, en cas de déshydratation ou de perte de sang) et des médicaments dilués dedans.","",SRC_MAT],
 ["Rouge ou jaune","Les poches de sang et de plasma","Les globules rouges sont dans des poches rouge foncé, le plasma dans des poches jaunes. Avant chaque transfusion, on vérifie le groupe sanguin du malade, même au lit du patient.","",SRC_MAT],
 ["Il monte, il descend","Le lit médicalisé","Une télécommande le fait monter, descendre et plier. Il a des barrières pour ne pas tomber et des roulettes. Être assis aide à respirer, et un matelas spécial évite les escarres.","",SRC_MAT],
 ["Bip… bip…","Le moniteur (le « scope »)","L'écran à côté du lit affiche le rythme du cœur, la tension, l'oxygène et la respiration. Il sonne si un chiffre devient dangereux.","",SRC_MAT],
 ["Prix Nobel 1924","L'électrocardiogramme (ECG)","Des électrodes collées sur la peau enregistrent l'électricité du cœur sous forme de courbe. Mis au point par Willem Einthoven.","",SRC_MAT],
 ["Sauver une vie","Le défibrillateur","Il envoie un choc électrique pour remettre le cœur en rythme lors d'un arrêt cardiaque. Les défibrillateurs automatiques des lieux publics parlent et guident : en France, tout le monde a le droit de s'en servir.","« Appelle le 15, masse, et suis la voix de l'appareil. »",SRC_MAT],
 ["Os cassé","Plâtre et attelle","Ils immobilisent un os cassé pendant plusieurs semaines, le temps qu'il se répare. Aujourd'hui, il existe aussi des résines plus légères.","",SRC_MAT],
 ["Pour marcher","Béquilles et fauteuil roulant","Ils permettent de se déplacer sans appuyer sur une jambe blessée, ou quand on ne peut pas marcher.","",SRC_MAT],
 ["Voir dedans","Radio, échographie, scanner, IRM","La radio utilise les rayons X (les os). L'échographie, des ultrasons sans danger (le bébé dans le ventre). Le scanner fait des rayons X en tranches (premier scanner en 1971, Hounsfield). L'IRM utilise des aimants, sans rayons.","",SRC_MAT],
 ["Au labo","Le microscope","Il grossit des centaines de fois pour voir les cellules du sang, les bactéries, les parasites. Les analyses de sang se font au laboratoire.","",SRC_MAT],
 ["1890","Gants et masque chirurgicaux","Les gants en caoutchouc sont introduits par le chirurgien américain William Halsted vers 1890, d'abord pour protéger les mains d'une infirmière. Aujourd'hui, gants, masque et blouse stériles protègent surtout le patient.","",SRC_MAT],
 ["Tranchant","Le bistouri","Une petite lame très fine et stérile pour les opérations. On dit aussi scalpel.","",SRC_MAT],
 ["1880","La couveuse","Une petite boîte chauffée pour les bébés nés trop tôt. L'obstétricien français Stéphane Tarnier en fait installer une à Paris en 1880.","",SRC_MAT],
 ["Une goutte","Le lecteur de glycémie","Une goutte de sang au bout du doigt suffit pour mesurer le sucre dans le sang. Indispensable pour les personnes diabétiques. Certains capteurs se collent sur le bras.","",SRC_MAT],
 ["Asthme","Inhalateur et chambre d'inhalation","Le médicament de l'asthme se respire. La chambre d'inhalation, un tube avec un masque, aide les enfants à bien l'inspirer.","",SRC_MAT],
 ["Pin-pon","Brancard et ambulance","Le brancard (ou civière) transporte un blessé couché. Sous Napoléon, le chirurgien Dominique Larrey invente des « ambulances volantes » pour secourir les blessés sur le champ de bataille.","",SRC_MAT]
];
const HIST2=[
 ["~651","L'Hôtel-Dieu de Paris","Fondé selon la tradition vers 651, c'est le plus ancien hôpital de Paris. Il soigne toujours des malades aujourd'hui.","",""],
 ["1850s","Florence Nightingale","Infirmière anglaise pendant la guerre de Crimée, elle prouve avec des statistiques que l'hygiène sauve des vies. Elle fonde la profession d'infirmière moderne.","",""],
 ["1867","Joseph Lister","Le chirurgien anglais désinfecte les plaies et les instruments : c'est l'antisepsie. Les infections après opération chutent.","",""],
 ["1914-1918","Marie Curie et les « petites Curies »","Pendant la Première Guerre mondiale, Marie Curie équipe des voitures de radiologie pour trouver les éclats d'obus dans le corps des soldats. Elle a deux prix Nobel.","« Une femme, deux Nobel. Respect absolu. »",""],
 ["1967","Première greffe de cœur","En Afrique du Sud, Christiaan Barnard réalise la première greffe de cœur d'un humain à un autre.","",""],
 ["1968","Les premiers SAMU","En France, les premiers SAMU naissent, dont celui de Toulouse : on amène le médecin jusqu'au malade. Leur numéro est le 15.","",""],
 ["1978","Le premier bébé éprouvette","Louise Brown naît en Angleterre grâce à la fécondation in vitro. En France, Amandine naît en 1982.","",""]
];

const MED=[
 ["Depuis l'Antiquité → 1897","L'aspirine","Depuis l'Antiquité, on utilise l'écorce de saule contre la douleur et la fièvre. En 1897, chez Bayer, Felix Hoffmann fabrique une forme mieux tolérée : l'acide acétylsalicylique, vendu sous le nom d'Aspirine à partir de 1899.","« Pas d'aspirine pour les enfants qui ont un virus comme la grippe ou la varicelle : risque d'une maladie grave du foie et du cerveau, le syndrome de Reye. »"],
 ["Vers 1804","La morphine","Le pharmacien allemand Friedrich Sertürner isole la morphine de l'opium. C'est un anti-douleur très puissant, utilisé surtout à l'hôpital, car il peut rendre dépendant.",""],
 ["1820","La quinine","Les pharmaciens français Pelletier et Caventou isolent la quinine de l'écorce de quinquina. Elle a soigné le paludisme pendant plus d'un siècle.","« Deux Français. Je le note. »"],
 ["1747","Le citron contre le scorbut","Sur un bateau, le médecin écossais James Lind compare plusieurs traitements chez des marins malades : ceux qui mangent des agrumes guérissent. C'est l'un des premiers essais cliniques comparatifs. On saura plus tard que c'est grâce à la vitamine C.","« Comparer des groupes de malades : c'est la base de la médecine scientifique. »"],
 ["1921-1922","L'insuline","À Toronto, Banting et Best découvrent l'insuline. En 1922, Leonard Thompson, 14 ans, est le premier patient diabétique traité. Avant, le diabète de type 1 était mortel.",""],
 ["1928 → années 1940","La pénicilline","Fleming découvre qu'une moisissure tue les bactéries. Florey et Chain la purifient et elle est produite en grande quantité pendant la Seconde Guerre mondiale. Prix Nobel en 1945 pour les trois.","« Une moisissure sur un bureau mal rangé. Je dis ça, je dis rien. »"],
 ["1877 → années 1950","Le paracétamol","Fabriqué pour la première fois en 1877, il devient très utilisé à partir des années 1950 contre la fièvre et la douleur.","« Courant ne veut pas dire sans danger : trop de paracétamol abîme le foie. Toujours avec un adulte. »"],
 ["Aujourd'hui","La résistance aux antibiotiques","Les antibiotiques ne marchent pas contre les virus (rhume, grippe). Mal utilisés, ils rendent des bactéries résistantes. En France, la campagne de 2002 disait : « Les antibiotiques, c'est pas automatique ».",""]
];
function parseYear(y){if(/IIe s\. av/.test(y))return -150;if(/IIe siècle/.test(y))return 150;if(/7 000/.test(y))return -5000;if(/Aujourd/.test(y))return 3000;if(/Tradition/.test(y))return -500;const m=y.match(/(\d[\d ]*)/);if(!m)return 0;let n=+m[1].replace(/ /g,"");if(/av\./.test(y))n=-n;else if(/s\./.test(y)&&n<30)n=n*100;return n;}
function vlinks(q){const e=encodeURIComponent(q);return `<div class="vids"><span class="lbl">Vidéos</span><a href="https://www.lumni.fr/recherche?query=${e}" target="_blank" rel="noopener">Lumni</a><a href="https://www.dailymotion.com/search/${e}/videos" target="_blank" rel="noopener">Dailymotion</a><a href="https://www.youtube.com/results?search_query=${e}" target="_blank" rel="noopener">YouTube / NewPipe</a><a href="https://sepiasearch.org/search?search=${e}" target="_blank" rel="noopener">PeerTube</a><a class="wk" href="https://fr.wikipedia.org/w/index.php?search=${e}" target="_blank" rel="noopener">Lire sur Wikipédia</a></div>`;}
function renderEncy(){
  const q=$("#q").value.trim().toLowerCase();let items=[];
  if(tab==="histoire")items=[...HIST,...HIST2].map(([y,t,x,mb,src])=>({y,t,x,mb,src,v:t+" histoire de la médecine",k:parseYear(y)})).sort((a,b)=>a.k-b.k);
  else if(tab==="instruments")items=MAT.map(([y,t,x,mb,src])=>({y,t,x,mb,src,v:t+" médecine"}));
  else if(tab==="corps")items=CORPS.map(([y,t,x,mb,src])=>({y,t,x,mb,src,v:t+" corps humain"}));
  else if(tab==="sang")items=SANG.map(([y,t,x,mb,src])=>({y,t,x,mb,src,v:t+" sang"}));
  else if(tab==="medicaments")items=MED.map(([y,t,x,mb])=>({y,t,x,mb,v:t+" histoire médicament"}));
  else if(tab==="methode")items=METH.map(([t,x])=>({t,x}));
  else items=Object.keys(D).filter(k=>k!=="autre").map(k=>{const d=D[k];const sy=Object.keys(d.s).filter(s=>d.s[s]>=.6&&s!=="contact").map(s=>S[s].q.replace(/^Tu /,"").replace(/ \?$/,""));
     return {y:"CIM-11 "+d.c,t:d.n,x:`${d.a} ${d.m}${sy.length?` Signes fréquents : ${sy.join(" ; ")}.`:""}`,src:d.src||SRC_GEN,v:d.n+" explication enfant"};});
  if(q)items=items.filter(i=>(i.t+" "+i.x+" "+(i.y||"")).toLowerCase().includes(q));
  const warn=tab==="medicaments"?`<div class="medwarn"><b>Règle d'or :</b> un médicament se prend toujours avec un adulte, jamais tout seul. Ces fiches racontent l'histoire, elles ne disent pas comment se soigner.</div>`:"";
  $("#ency").innerHTML=warn+(items.map(i=>`<details><summary>${i.y?`<span class="yr">${esc(i.y)}</span>`:""}<span class="tt">${esc(i.t)}</span></summary><p>${esc(i.x)}</p>${i.mb?`<p class="mb">${esc(i.mb)}</p>`:""}${i.src?`<p class="src">Source : ${esc(i.src)}</p>`:""}<button class="ghost lis" type="button">Écouter</button>${i.v?vlinks(i.v):""}</details>`).join("")||`<p>Rien trouvé. Le docteur soupire.</p>`);
  $("#encycount").textContent=`${items.length} fiche${items.length>1?"s":""} · les liens vidéo ouvrent une recherche : choisis une source sérieuse (Lumni, C'est pas sorcier, musées…)`;
}


/* ---------- NAVIGATION (barre d'onglets, accueil) ---------- */
function toast(t){T.toast(t);}
function syncWho(){$("#whoname").textContent=P.nom||"Patient";const av=$("#whoav");av.textContent=(P.nom||"?").charAt(0).toUpperCase();av.style.background=P.nom?P.col:"var(--night-3)";}
function encyDirect(t){setTab(t);$("#q").value="";show("s-ordi");renderEncy();}
const SOON="Bientôt : le jeu de cartes médicales. L'emplacement est réservé.";let visited=false;
$$(".nav").forEach(b=>b.onclick=()=>{const k=b.dataset.n;if(k==="home")show("s-menu");else if(k==="perso")openChoix("manage");else{if(visited)openHall();else goEntree();}});
$("#brand").onclick=()=>show("s-menu");$("#brand").onkeydown=e=>{if(e.key==="Enter")show("s-menu");};
syncWho();

/* ---------- ENTRÉE ET HALL EN CROIX ---------- */
let choixMode="door",hallRaf=0;
function goEntree(){ac();$("#fdoor").classList.remove("open");$("#fhint").textContent="Touche la porte pour entrer";show("s-entree");}
function openFront(){const d=$("#fdoor");if(d.classList.contains("open"))return;ac();SND.knock();d.classList.add("open");$("#fhint").textContent="Bienvenue !";setTimeout(openHall,1000);}
$("#fdoor").onclick=openFront;$("#fdoor").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openFront();}};
function openHall(){visited=true;yaw=yawT=zoom=zoomT=0;show("s-hall");$("#hallsay").textContent="Tu es dans le hall. Glisse le doigt pour regarder autour de toi, puis choisis où aller.";if(!hallRaf)hallRaf=requestAnimationFrame(hallLoop);}
const hs=$("#hallstage");
let yaw=0,yawT=0,zoom=0,zoomT=0,hx=null,hy0=0;
hs.addEventListener("pointerdown",e=>{hx=e.clientX;hy0=yawT;hs.setPointerCapture(e.pointerId);});
hs.addEventListener("pointermove",e=>{if(hx===null)return;yawT=Math.max(-38,Math.min(38,hy0-(e.clientX-hx)*.25));});
hs.addEventListener("pointerup",()=>{hx=null;});hs.addEventListener("pointercancel",()=>{hx=null;});
function hallLoop(t){if(CUR!=="s-hall"){hallRaf=0;return;}const s=Math.max(.5,Math.min(hs.clientWidth/440,hs.clientHeight/430));
  yaw+=(yawT-yaw)*.08;zoom+=(zoomT-zoom)*.07;const breathe=Math.sin(t/1800)*1.2;
  $("#room").style.transform=`scale(${s}) translateZ(${zoom}px) rotateY(${yaw+breathe}deg)`;hallRaf=requestAnimationFrame(hallLoop);}
let hallBusy=false;
async function hallGo(h){if(hallBusy)return;SND.bip();
  if(h==="his"||h==="doc"){hallBusy=true;yawT=h==="doc"?34:0;zoomT=h==="doc"?90:170;SND.pas();await sleep(250);SND.pas();await sleep(250);SND.pas();await sleep(350);hallBusy=false;}
  if(h==="sec"){yawT=-30;$("#hallsay").innerHTML="La secrétaire n'est pas encore arrivée. <b>Elle arrive bientôt</b> (et peut-être ses collègues).";toast("Secrétariat : bientôt !");}
  else if(h==="his"){encyDirect("histoire");}
  else if(h==="cartes"){toast(SOON);}
  else{openChoix("door");}}
$$("[data-h]").forEach(el=>el.addEventListener("click",()=>hallGo(el.dataset.h)));
$("#secimg").src=IMG.secretaire||PH("secretaire");

/* ---------- SALLE D'ATTENTE : choisir ou créer un patient à chaque fois ---------- */
function openChoix(mode){choixMode=mode;renderChoix();show("s-choix");}
function renderChoix(){
  const L=$("#plist");
  L.innerHTML=PATS.length?PATS.map(p=>`<div class="pitem"><span class="av" style="background:${p.col}">${esc((p.nom||"?").charAt(0).toUpperCase())}</span><span class="nm"><b>${esc(p.nom)}</b><span>${p.sexe==="F"?"Fille":"Garçon"} · ${p.age} ans · ${p.taille} cm</span></span><button class="ghost" data-ed="${p.id}">Modifier</button>${choixMode==="manage"?`<button class="ghost" data-fi="${p.id}">Fiche</button>`:""}<button data-pk="${p.id}">${choixMode==="door"?"C'est moi":"Choisir"}</button></div>`).join("")
   :`<p class="note">Aucun patient pour l'instant. Crée le premier !</p>`;
  $$("#plist [data-pk]").forEach(b=>b.onclick=()=>{P=Object.assign(defaultP(),PATS.find(x=>String(x.id)===b.dataset.pk));syncWho();
    if(choixMode==="door")goDoor();else{toast(`Patient choisi : ${P.nom}`);show("s-menu");}});
  $$("#plist [data-ed]").forEach(b=>b.onclick=()=>{P=Object.assign(defaultP(),PATS.find(x=>String(x.id)===b.dataset.ed));fillForm();show("s-perso");});
}
$("#b-newp").onclick=()=>{P=defaultP();fillForm();show("s-perso");};

/* ---------- IMHOTEP : guide déplaçable qui explique chaque écran, à voix haute hors ligne ---------- */
const EXPL={
 "s-menu":"Bonjour ! Je suis Imhotep, le premier médecin connu par son nom, en Égypte il y a environ 4 600 ans. J'ai même construit la première pyramide ! Touche « Entrer dans le cabinet » pour visiter. Et tu peux me déplacer avec ton doigt, ou me lancer.",
 "s-entree":"Touche la porte vitrée pour entrer dans le cabinet. Ici, pas besoin de frapper.",
 "s-hall":"Voici le hall. À gauche, le secrétariat. Tout droit, le musée de l'histoire de la médecine : c'est chez moi ! À droite, le bureau du docteur May-Boule. Glisse le doigt pour regarder autour de toi.",
 "s-choix":"Choisis qui est malade aujourd'hui, ou crée un nouveau patient. Le docteur se sert de ces informations pour calculer ses probabilités.",
 "s-perso":"Remplis la fiche : prénom, âge, taille, poids, et touche ce qui est vrai pour ta santé. L'âge et la saison changent déjà les probabilités de départ.",
 "s-porte":"Chez le docteur May-Boule, il faut frapper trois fois. Il est grognon, mais il connaît son métier.",
 "s-cabinet":"Suis les instructions en bas de l'écran. Pour la carte de santé, pousse-la vers le haut avec ton doigt, en forçant un peu.",
 "s-tableau":"Réponds franchement. Les barres vertes montrent les probabilités : chaque réponse les fait bouger. Si tu as un signe grave, préviens tout de suite un adulte. Et souviens-toi : c'est un jeu, pas un vrai diagnostic.",
 "s-ordi":"Bienvenue dans mon musée ! Choisis un onglet, ouvre une fiche, et touche « Écouter » pour que je te la lise."
};
const IM={x:null,y:null,speed:1,voice:true};
try{Object.assign(IM,JSON.parse(localStorage.getItem("mayboule.imhotep")||"{}"));}catch(e){}
const imh=$("#imho"),ibub=$("#ibub"),MAIN=$("main");$("#imhoimg").src=IMG.imhotep||PH("imhotep");
function imSave(){try{localStorage.setItem("mayboule.imhotep",JSON.stringify(IM));}catch(e){}}
function imClamp(){const W=MAIN.clientWidth,H=MAIN.clientHeight;IM.x=Math.max(0,Math.min(W-74,IM.x??W-86));IM.y=Math.max(0,Math.min(H-90,IM.y??12));imh.style.left=IM.x+"px";imh.style.top=IM.y+"px";}
function placeBub(){const W=MAIN.clientWidth,bw=ibub.offsetWidth,bh=ibub.offsetHeight;let x=IM.x+37-bw/2,y=IM.y-bh-8;x=Math.max(16,Math.min(W-bw-16,x));if(y<8)y=IM.y+96;ibub.style.left=x+"px";ibub.style.top=y+"px";}
function speak(txt){if(!IM.voice)return;imh.classList.add("talk");Promise.resolve(T.voice.speak(txt,{rate:IM.speed})).then(()=>imh.classList.remove("talk"),()=>imh.classList.remove("talk"));}
function stopSpeak(){try{T.voice.stop();}catch(e){}imh.classList.remove("talk");}
let imTxt="";
function imSay(txt,talk){seen.add(CUR);imTxt=txt;$("#ibtext").textContent=txt;ibub.hidden=false;placeBub();$("#imhodot").hidden=true;if(talk)speak(txt);}
$("#ib-say").onclick=()=>speak(imTxt);
$("#ib-x").onclick=()=>{ibub.hidden=true;stopSpeak();};
const SPEEDS=[.8,1,1.25,1.5];
function imCtl(){$("#ib-speed").textContent="Vitesse ×"+String(IM.speed).replace(".",",");$("#ib-voice").textContent="Voix : "+(IM.voice?"oui":"non");}
$("#ib-speed").onclick=()=>{IM.speed=SPEEDS[(SPEEDS.indexOf(IM.speed)+1)%SPEEDS.length];imCtl();imSave();speak(imTxt);};
$("#ib-voice").onclick=()=>{IM.voice=!IM.voice;imCtl();imSave();if(!IM.voice)stopSpeak();};
imCtl();
/* déplacer au doigt, ou lancer : il rebondit sur les bords */
let drag=null,vx=0,vy=0,fling=0;
imh.addEventListener("pointerdown",e=>{ac();cancelAnimationFrame(fling);drag={sx:e.clientX,sy:e.clientY,x0:IM.x,y0:IM.y,lx:e.clientX,ly:e.clientY,lt:performance.now(),moved:false};imh.setPointerCapture(e.pointerId);});
imh.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>6)drag.moved=true;
  const now=performance.now(),dt=Math.max(1,now-drag.lt);vx=(e.clientX-drag.lx)/dt*16;vy=(e.clientY-drag.ly)/dt*16;drag.lx=e.clientX;drag.ly=e.clientY;drag.lt=now;
  IM.x=drag.x0+dx;IM.y=drag.y0+dy;imClamp();if(!ibub.hidden)placeBub();});
imh.addEventListener("pointerup",()=>{if(!drag)return;const d=drag;drag=null;
  if(!d.moved){if(ibub.hidden)imSay(EXPL[CUR]||"Je suis là si tu as besoin.",true);else{ibub.hidden=true;stopSpeak();}return;}
  if(Math.hypot(vx,vy)>4){const W=MAIN.clientWidth,H=MAIN.clientHeight;(function f(){vx*=.95;vy*=.95;IM.x+=vx;IM.y+=vy;
    if(IM.x<0||IM.x>W-74){vx=-vx*.7;SND.pas();}if(IM.y<0||IM.y>H-90){vy=-vy*.7;SND.pas();}imClamp();if(!ibub.hidden)placeBub();
    if(Math.hypot(vx,vy)>.5)fling=requestAnimationFrame(f);else imSave();})();}else imSave();});
imh.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();imSay(EXPL[CUR]||"",true);}};
window.addEventListener("resize",()=>{imClamp();if(!ibub.hidden)placeBub();});
/* à chaque nouvel écran : un point doré signale qu'il a quelque chose à expliquer */
const seen=new Set();
var IMREADY;function imOnScene(id){if(!IMREADY)return;ibub.hidden=true;stopSpeak();$("#imhodot").hidden=seen.has(id)||!EXPL[id];
}
document.addEventListener("pointerdown",e=>{if(!ibub.hidden&&!e.target.closest("#ibub,#imho,.lis")){ibub.hidden=true;stopSpeak();}},true);
IMREADY=1;requestAnimationFrame(()=>{imClamp();imOnScene(CUR);});
/* lire une fiche du musée */
document.addEventListener("click",e=>{const b=e.target.closest(".lis");if(!b)return;const d=b.closest("details");const tt=d.querySelector(".tt").textContent,ps=[...d.querySelectorAll("p:not(.src)")].map(p=>p.textContent).join(" ");imSay(tt+(/[?!.]$/.test(tt)?" ":". ")+ps,true);});
/* ======================= V9 : consentement, fiche clinique, corps, constantes, données, moniteur, destruction ======================= */
EXPL["s-fiche"]="Voici la fiche clinique du patient. Dans l'onglet Corps, touche une zone pour dire où ça fait mal. Tu peux voir la peau, le squelette ou les organes. Dans Constantes, tu écris ce que tu as vraiment mesuré. Rien n'est inventé. Et rappelle-toi : ce n'est qu'un avis, pas un vrai médecin.";
NAVOF["s-fiche"]="hall";
const SEVTXT=["dans les repères","un peu en dehors","en dehors des repères","très en dehors"];

/* ---------- consentement ---------- */
let consentMem=false;
function hasConsent(){try{return localStorage.getItem("mayboule.ok")==="1";}catch(e){return false;}}
function askConsent(next){
  if(consentMem||hasConsent()){next();return;}
  const c=$("#consent");c.hidden=false;$("#cons-ok").checked=false;$("#cons-go").disabled=true;
  $("#cons-go").onclick=()=>{consentMem=true;try{localStorage.setItem("mayboule.ok","1");}catch(e){}c.hidden=true;next();};
}
$("#cons-ok").onchange=e=>{$("#cons-go").disabled=!e.target.checked;};
$("#b-start").onclick=()=>askConsent(goEntree);

/* ---------- données du corps ---------- */
/* [id, libellé, x, y, rayon, clé de traumatologie TR, symptôme du moteur de probabilités] — la droite du patient est à gauche de l'image */
const ZN=[
 ["tete","La tête",100,34,23,"tete","tete"],
 ["gorge","La gorge et le cou",100,66,10,"cou","gorge"],
 ["thorax","La poitrine",100,104,23,"autre","poitrine"],
 ["epD","L'épaule droite",66,86,11,"bras",null],
 ["epG","L'épaule gauche",134,86,11,"bras",null],
 ["ventre","Le ventre (en haut)",100,150,22,"autre","ventre"],
 ["fid","Le bas du ventre, côté droit",82,194,13,"autre","fid"],
 ["ventreG","Le bas du ventre, côté gauche",118,194,13,"autre","ventre"],
 ["coudeD","Le coude droit",47,151,10,"bras",null],
 ["coudeG","Le coude gauche",153,151,10,"bras",null],
 ["mainD","La main ou le poignet droit",38,206,12,"bras",null],
 ["mainG","La main ou le poignet gauche",162,206,12,"bras",null],
 ["hancheD","La hanche droite",80,230,12,"hanche",null],
 ["hancheG","La hanche gauche",120,230,12,"hanche",null],
 ["genouD","Le genou droit",82,304,13,"genou",null],
 ["genouG","Le genou gauche",118,304,13,"genou",null],
 ["chevD","La cheville ou le pied droit",80,386,12,"cheville",null],
 ["chevG","La cheville ou le pied gauche",120,386,12,"cheville",null]
];
const ZX=[["dos","Le dos ou la colonne",null,null,0,"cou",null],["oreille","L'oreille",null,null,0,"autre","oreille"],["yeux","Les yeux",null,null,0,"autre","yeuxgratte"]];
const ZALL=()=>ZN.concat(ZX);
const STNAME=["Rien","Douleur","Choc (traumatisme)","Gonflement (inflammation)"];
const DEFOK=["genou","cheville","bras","hanche"];
let bodyLayer="skin",selZ=null,ficheTab="corps",ficheFrom="desk";
function persistP(){if(!P.id)return;const i=PATS.findIndex(x=>x.id===P.id);if(i>=0){PATS[i]={...P};savePats();}}
function ensureP(){P.zones=P.zones||{};P.zdef=P.zdef||{};P.vit=P.vit||{};P.data=P.data||[];P.fam=P.fam||{};}

function bodySVG(){
  const Z=ZN.map(z=>`<circle class="zone${selZ===z[0]?" sel":""}" data-z="${z[0]}" data-s="${P.zones[z[0]]||0}" cx="${z[2]}" cy="${z[3]}" r="${z[4]}"><title>${z[1]}</title></circle>`).join("");
  let vert="";for(let i=0;i<18;i++)vert+=`<rect class="bn" x="96" y="${70+i*8.4}" width="8" height="6" rx="2"/>`;
  let ribs="";for(let i=0;i<6;i++){const y=88+i*9;ribs+=`<path class="bl" stroke-width="2.4" d="M99 ${y} Q${72-i} ${y-3} ${67+i*1.5} ${y+14}"/><path class="bl" stroke-width="2.4" d="M101 ${y} Q${128+i} ${y-3} ${133-i*1.5} ${y+14}"/>`;}
  return `<svg class="body" id="bsvg" data-layer="${bodyLayer}" viewBox="0 0 200 410" role="img" aria-label="Corps humain vu de face. Touche une zone.">
  <defs><linearGradient id="skinG" x1="0" x2="1"><stop offset="0" stop-color="#dcc9b2"/><stop offset=".5" stop-color="#f3e6d3"/><stop offset="1" stop-color="#d6c2a8"/></linearGradient></defs>
  <text x="6" y="12">D</text><text x="188" y="12">G</text>
  <g class="sk">
   <path class="ss" stroke-width="17" d="M64 90 L47 150"/><path class="ss" stroke-width="14" d="M47 152 L38 204"/>
   <path class="ss" stroke-width="17" d="M136 90 L153 150"/><path class="ss" stroke-width="14" d="M153 152 L162 204"/>
   <path class="ss" stroke-width="28" d="M88 214 L83 298"/><path class="ss" stroke-width="20" d="M83 306 L80 384"/>
   <path class="ss" stroke-width="28" d="M112 214 L117 298"/><path class="ss" stroke-width="20" d="M117 306 L120 384"/>
   <ellipse class="sf" cx="38" cy="213" rx="6.5" ry="9.5"/><ellipse class="sf" cx="162" cy="213" rx="6.5" ry="9.5"/>
   <ellipse class="sf" cx="74" cy="397" rx="13" ry="7"/><ellipse class="sf" cx="126" cy="397" rx="13" ry="7"/>
   <rect class="sf" x="92" y="54" width="16" height="22" rx="6"/>
   <path class="sf" d="M70 76 Q100 66 130 76 Q142 84 140 110 Q136 150 130 178 Q132 202 128 222 L72 222 Q68 202 70 178 Q64 150 60 110 Q58 84 70 76Z"/>
   <ellipse class="sf" cx="100" cy="34" rx="19" ry="24"/>
  </g>
  <g class="lay L-bone">
   <ellipse class="bn" cx="100" cy="31" rx="15" ry="17"/><circle cx="94.5" cy="31" r="3.6" fill="#1a2238"/><circle cx="105.5" cy="31" r="3.6" fill="#1a2238"/><path d="M98 38 L100 35 L102 38Z" fill="#1a2238"/>
   <path class="bl" stroke-width="3" d="M89 44 Q100 60 111 44"/>
   ${vert}<path class="bn" d="M92 222 L108 222 L100 236Z"/>
   <path class="bl" stroke-width="3.4" d="M100 78 Q82 73 66 82"/><path class="bl" stroke-width="3.4" d="M100 78 Q118 73 134 82"/>
   <rect class="bn" x="97" y="82" width="6" height="40" rx="3"/>${ribs}
   <path class="bn" fill="none" stroke="#efe9d6" stroke-width="3" d="M72 214 Q68 238 90 244 L100 234 L110 244 Q132 238 128 214 Q112 206 100 222 Q88 206 72 214Z"/>
   <path class="bl" stroke-width="6" d="M64 90 L47 150"/><path class="bl" stroke-width="4" d="M47 153 L38 204"/><path class="bl" stroke-width="6" d="M136 90 L153 150"/><path class="bl" stroke-width="4" d="M153 153 L162 204"/>
   <path class="bl" stroke-width="8" d="M88 234 L83 298"/><path class="bl" stroke-width="6" d="M83 310 L80 384"/><path class="bl" stroke-width="8" d="M112 234 L117 298"/><path class="bl" stroke-width="6" d="M117 310 L120 384"/>
   <circle class="bn" cx="83" cy="304" r="6.5"/><circle class="bn" cx="117" cy="304" r="6.5"/>
   <circle class="bn" cx="64" cy="88" r="5"/><circle class="bn" cx="136" cy="88" r="5"/><circle class="bn" cx="47" cy="151" r="4.5"/><circle class="bn" cx="153" cy="151" r="4.5"/><circle class="bn" cx="88" cy="234" r="6"/><circle class="bn" cx="112" cy="234" r="6"/>
   <ellipse class="bn" cx="74" cy="396" rx="11" ry="5.5"/><ellipse class="bn" cx="126" cy="396" rx="11" ry="5.5"/>
  </g>
  <g class="lay L-org">
   <path d="M86 30 Q86 15 100 14 Q114 15 114 30 Q114 42 100 40 Q86 42 86 30Z" fill="#f4a6b8" stroke="#c9758c"/><path d="M100 16 L100 38" stroke="#c9758c" fill="none"/>
   <path d="M98 56 L98 86 M102 56 L102 86" stroke="#8ec9f0" stroke-width="2" fill="none"/>
   <path d="M95 88 Q70 84 68 116 Q68 140 88 140 Q95 138 95 120Z" fill="#7fc8f8" fill-opacity=".8" stroke="#4a9ccb"/>
   <path d="M105 88 Q132 84 132 114 Q132 138 114 138 Q105 134 105 120Z" fill="#7fc8f8" fill-opacity=".8" stroke="#4a9ccb"/>
   <path d="M104 130 Q88 116 93 105 Q100 97 104 108 Q108 97 115 105 Q120 117 104 130Z" fill="#ff5d78" stroke="#b8243f"/>
   <path d="M72 144 Q92 140 114 148 Q110 166 86 166 Q70 160 72 144Z" fill="#b45a31" stroke="#7d3513"/>
   <path d="M112 150 Q134 148 130 170 Q122 182 109 174 Q104 160 112 150Z" fill="#e69a8d" stroke="#b86d62"/>
   <path d="M80 178 Q100 173 120 178 Q127 188 118 192 Q100 187 82 192 Q73 198 82 204 Q100 199 118 206" stroke="#e8b27a" stroke-width="7" fill="none" stroke-linecap="round"/>
  </g>
  ${Z}</svg>`;
}
const defTxt="La zone est déformée, ou l'articulation est sortie de sa place (luxation).";
function zpanel(){
  const z=selZ&&ZALL().find(a=>a[0]===selZ),st=z?(P.zones[selZ]||0):0;
  const marked=ZALL().filter(a=>(P.zones[a[0]]||0)>0);
  let h="";
  if(!z)h=`<p style="margin:0">Touche une zone du corps pour dire où ça fait mal.</p>`;
  else h=`<b style="font:800 24px/1 var(--f-disp);text-transform:uppercase">${z[1]}</b><div class="chips" id="zst">${STNAME.map((n,i)=>`<button type="button" class="chip" data-st="${i}" aria-pressed="${st===i}">${n}</button>`).join("")}</div>`
   +(st===2&&DEFOK.includes(z[5])?`<label class="okrow"><input type="checkbox" id="zdef"${P.zdef[selZ]?" checked":""}><span>${defTxt}</span></label>`:"");
  if(marked.length)h+=`<div class="small"><b>Zones notées :</b> ${marked.map(a=>`${a[1].replace(/^(Le |La |L')/,"")} (${STNAME[P.zones[a[0]]].toLowerCase()})`).join(" · ")}</div>`;
  if(marked.some(a=>P.zones[a[0]]===2))h+=`<button id="z-trauma" class="red">Demander au docteur pour le choc</button>`;
  if(marked.some(a=>[1,3].includes(P.zones[a[0]])))h+=`<p class="note">Les douleurs que tu as notées sont déjà prises en compte quand tu choisis « Je suis malade » au tableau noir.</p>`;
  return h;
}
function rBody(){
  $("#fbody").innerHTML=`<div style="display:grid;gap:12px">
   <div class="chips" id="lay">${[["skin","Peau"],["bone","Squelette"],["org","Organes"]].map(([k,l])=>`<button type="button" class="chip" data-l="${k}" aria-pressed="${bodyLayer===k}">${l}</button>`).join("")}</div>
   ${bodySVG()}
   <div class="leg"><span><i style="background:#ffb347"></i>Douleur</span><span><i style="background:#ff6b81"></i>Choc</span><span><i style="background:#a98bff"></i>Gonflement</span></div>
   <div class="chips" id="xz">${ZX.map(a=>`<button type="button" class="chip" data-x="${a[0]}" aria-pressed="${selZ===a[0]}">${a[1]}</button>`).join("")}</div>
   <div class="panel" id="zpanel" style="gap:10px;padding:14px">${zpanel()}</div>
   <p class="note">Vue de face : la droite du patient est à gauche de l'image. Mannequin schématique (pas un vrai scanner). Seul ce que tu indiques est utilisé.</p></div>`;
}
function traumaFromSheet(){
  const id=Object.keys(P.zones).find(k=>P.zones[k]===2);if(!id)return;
  const z=ZALL().find(a=>a[0]===id);newSess();
  show("s-tableau");$("#ent").textContent="—";zone(z[5]);
  if(P.zdef[id]&&DEFOK.includes(z[5])){const c=$$("#bb input[data-l=haut]")[0];if(c)c.checked=true;}
  toast(`Le docteur a lu ta fiche : ${z[1].toLowerCase()}`);
}
function applyZones(){
  const syms=[];
  Object.keys(P.zones||{}).forEach(id=>{if(![1,3].includes(P.zones[id]))return;const z=ZALL().find(a=>a[0]===id);if(z&&z[6])syms.push(z[6]);});
  if(syms.includes("fid")&&!syms.includes("ventre"))syms.push("ventre");
  const todo=[...new Set(syms)].sort((a,b)=>(a==="fid")-(b==="fid"));
  let n=0;const put=(s,v)=>{if(E.put(SESS,s,v,"fiche"))n++;};
  todo.forEach(s=>put(s,true));
  n+=E.applyMeasures(SESS,measures());
  if(n)toast(`Le docteur a lu ta fiche : ${n} réponse${n>1?"s":""} déjà prise${n>1?"s":""} en compte.`);
}

/* ---------- constantes : repères selon l'âge ---------- */
function ranges(){const a=P.age;let fc,fr,sys;
  if(a<2){fc=[100,150];fr=[25,35];sys=[80,95];}else if(a<5){fc=[95,140];fr=[25,30];sys=[80,100];}
  else if(a<12){fc=[80,120];fr=[20,25];sys=[90,110];}else if(a<18){fc=[60,100];fr=[12,20];sys=[100,120];}
  else{fc=[60,100];fr=[12,20];sys=[90,119];}
  return {temp:[36,37.4],fc,fr,spo2:[95,100],sys,dia:a>=18?[60,79]:null};}
const FR=n=>String(n).replace(".",",");
function judge(k,v){const R=ranges(),a=P.age;let sev=0,txt="dans les repères";
  const dist=(r)=>{const w=r[1]-r[0];const d=v<r[0]?r[0]-v:v>r[1]?v-r[1]:0;return d===0?0:d/w<=.25?1:d/w<=.75?2:3;};
  if(k==="temp"){if(v<35){sev=3;txt="trop basse";}else if(v<36){sev=1;txt="un peu basse";}else if(v<37.5)sev=0;else if(v<38){sev=1;txt="un peu élevée";}else if(v<40){sev=2;txt="fièvre";}else{sev=3;txt="forte fièvre";}}
  else if(k==="spo2"){if(v>=95)sev=0;else if(v>=92){sev=1;txt="un peu basse";}else if(v>=90){sev=2;txt="basse";}else{sev=3;txt="très basse";}}
  else if(k==="sys"&&a>=18){if(v<80){sev=3;txt="très basse";}else if(v<90){sev=2;txt="basse";}else if(v<120)sev=0;else if(v<140){sev=1;txt="normale haute, à surveiller";}else if(v<180){sev=2;txt="élevée";}else{sev=3;txt="très élevée";}}
  else if(k==="dia"&&a>=18){if(v<50){sev=2;txt="basse";}else if(v<60){sev=1;txt="un peu basse";}else if(v<80)sev=0;else if(v<90){sev=1;txt="normale haute";}else if(v<120){sev=2;txt="élevée";}else{sev=3;txt="très élevée";}}
  else if(k==="dia"){sev=0;txt="à lire sur les tables de percentiles";}
  else{sev=dist(R[k]);txt=sev===0?"dans les repères":v<R[k][0]?(sev===1?"un peu bas":"bas"):(sev===1?"un peu haut":"haut");if(sev===3)txt="très "+(v<R[k][0]?"bas":"haut");}
  return {sev,txt};}
function rangeTxt(k){const R=ranges(),u={temp:"°C",fc:"bpm",fr:"/min",spo2:"%",sys:"mmHg",dia:"mmHg"}[k];
  if(k==="sys"&&P.age>=18)return "repère adulte : moins de 120 ; 140 et plus = haute";if(k==="dia"&&P.age>=18)return "repère adulte : moins de 80 ; 90 et plus = haute";
  if(k==="dia")return "enfant : tables AAP 2017 (âge, taille)";
  const r=R[k];return `repère à ${P.age} ans : ${FR(r[0])} à ${FR(r[1])} ${u}`;}
const VIT=[["temp","Température","°C",34,42,.1],["fc","Pouls au repos","bpm",30,220,1],["fr","Respiration","/min",6,60,1],["spo2","Oxygène dans le sang (SpO₂)","%",70,100,1],["sys","Tension, valeur haute","mmHg",50,250,1],["dia","Tension, valeur basse","mmHg",30,150,1]];
const vval=k=>{const t=P.vit&&P.vit[k];return t&&t.v!==""&&t.v!=null?+t.v:null;};
function attention(){const ks=VIT.map(a=>a[0]).filter(k=>vval(k)!==null);if(!ks.length)return null;
  const sv=ks.map(k=>judge(k,vval(k)).sev),mx=Math.max(...sv),n=sv.filter(x=>x>0).length;
  const lvl=mx>=3?1:mx===2?(n>=2?2:3):n>=2?3:n===1?4:5;
  return [null,["Urgence vitale","#ff4d6a","Appelle le 15 (ou le 112) tout de suite."],["Très urgent","#ff8a4c","Consulte sans attendre, appelle le 15 en cas de doute."],["Urgent","#ffc24c","À montrer à un médecin rapidement."],["Peu urgent","#9fdc7a","Surveille, et consulte si ça ne passe pas."],["Pas urgent","#34d399","Rien d'inquiétant dans ce que tu as mesuré."]][lvl].concat([lvl]);}
function rVit(){
  const vt=P.vit,att=attention();
  const rows=VIT.map(([k,l,u,mn,mx,stp])=>{const v=vval(k),j=v!==null?judge(k,v):null,t=vt[k];
    const tag=t&&t.src?` · <span class="tag ${t.dev==="med"?"med":t.dev==="watch"?"ind":""}">${t.dev==="med"?"mesure médicale":t.dev==="watch"?"indicatif (montre)":"saisi par toi"}</span>`:"";
    return `<div class="vrow"><div class="vl">${l} <span class="note">(${u})</span></div><input class="num-in" type="number" inputmode="decimal" step="${stp}" min="${mn}" max="${mx}" data-v="${k}" value="${v!==null?v:""}" placeholder="—" aria-label="${l}">
     <div class="vs"><span class="${j?"sev"+j.sev:""}"><b>${j?j.txt:"Non mesuré"}</b></span> · ${rangeTxt(k)}${tag}</div></div>`;}).join("");
  $("#fbody").innerHTML=`<div style="display:grid;gap:12px">
   <p class="note">Écris seulement ce que tu as <b>vraiment mesuré</b> avec un appareil. Aucune valeur n'est inventée : ce qui reste vide reste « non mesuré ».</p>
   ${rows}
   ${att?`<div class="att" style="border-color:${att[1]};background:${att[1]}1c"><span class="small">Niveau d'attention</span><b style="color:${att[1]}">${att[3]} sur 5 · ${att[0]}</b><span>${att[2]}</span><span class="note">Inspiré des niveaux de tri infirmier (ESI, 1 = le plus grave). Indicatif : ne remplace pas un tri par un soignant.</span></div>`:`<div class="avis">Entre au moins une constante pour obtenir un niveau d'attention.</div>`}
   <div class="panel" style="padding:14px"><b style="font:800 22px/1 var(--f-disp);text-transform:uppercase">Octogone du patient</b>${radarSVG(300)}<p class="note">Axes grisés = non mesurés. « Certitude » = ce que le docteur sait déjà après tes réponses.</p></div>
   <p class="disc"><b>Repères :</b> enfants, APLS / Resuscitation Council UK (valeurs de repos) ; adultes, ESC et ACC/AHA pour la tension, OMS ; SpO₂ d'après la British Thoracic Society. Les sources diffèrent un peu : ce sont des repères, pas des seuils de diagnostic.</p></div>`;
}

/* ---------- octogone ---------- */
function radarAxes(){
  const b=imc(),ad=P.age>=18,sc=k=>{const v=vval(k);return v===null?null:[1,.75,.42,.12][judge(k,v).sev];};
  const sys=sc("sys"),dia=sc("dia"),ten=sys===null&&dia===null?null:Math.min(sys??1,dia??1);
  const pas=dataOf("pas").filter(d=>!d.demo).slice(-7);
  const act=pas.length?Math.min(1,pas.reduce((s,d)=>s+d.v,0)/pas.length/8000):(P.sport?.9:null);
  const cert=(SESS&&SESS.ans.length)?Math.max(0,1-E.H(SESS.post)):null;
  return [["Corpulence",ad?Math.max(0,Math.min(1,1-Math.max(0,Math.abs(b-21.7)-3.3)/9)):null],["Température",sc("temp")],["Pouls",sc("fc")],["Souffle",(()=>{const a=sc("spo2"),c=sc("fr");return a===null&&c===null?null:Math.min(a??1,c??1);})()],["Tension",ten],["Activité",act],["Alimentation",P.fruits?.9:null],["Certitude",cert]];
}
function radarSVG(w){
  const ax=radarAxes(),cx=70,cy=70,R=38;const pt=(i,r)=>{const a=(-90+i*45)*Math.PI/180;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];};
  const ring=f=>ax.map((_,i)=>pt(i,R*f).join(",")).join(" ");
  const poly=ax.map((a,i)=>pt(i,R*(a[1]===null?0:Math.max(.04,a[1]))).join(",")).join(" ");
  return `<svg viewBox="-26 0 192 140" width="${w}" style="max-width:100%;display:block;margin:6px auto 0" role="img" aria-label="Octogone de 8 mesures">
   ${[.25,.5,.75,1].map(f=>`<polygon points="${ring(f)}" fill="none" stroke="#a0b9ff" stroke-opacity="${f===1?.4:.18}"/>`).join("")}
   ${ax.map((_,i)=>`<line x1="${cx}" y1="${cy}" x2="${pt(i,R)[0]}" y2="${pt(i,R)[1]}" stroke="#a0b9ff" stroke-opacity=".18"/>`).join("")}
   <polygon points="${poly}" fill="#34d399" fill-opacity=".28" stroke="#34d399" stroke-width="1.6"/>
   ${ax.map((a,i)=>{const p=pt(i,R*(a[1]===null?0:a[1])),l=pt(i,R+7),cs=Math.cos((-90+i*45)*Math.PI/180),an=cs>.3?"start":cs<-.3?"end":"middle";return `${a[1]!==null?`<circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="#ffe49a"/>`:""}<text x="${l[0]}" y="${l[1]+2.5}" text-anchor="${an}" font-size="8" font-weight="700" fill="${a[1]===null?"#5d6a88":"#c9d2e6"}" font-family="Manrope,sans-serif">${a[0]}</text>`;}).join("")}
  </svg>`;
}

/* ---------- données connectées ---------- */
const DT={fc:["Pouls au repos","bpm"],pas:["Pas par jour","pas"],som:["Sommeil","h"],spo2:["SpO₂","%"],temp:["Température","°C"],poids:["Poids","kg"]};
const dataOf=t=>(P.data||[]).filter(d=>d.t===t).sort((a,b)=>a.d-b.d);
function spark(vals){if(vals.length<2)return `<svg class="sp" viewBox="0 0 100 34"><text x="2" y="20" font-size="9" fill="#8f9bb6">pas assez de points</text></svg>`;
  const mn=Math.min(...vals),mx=Math.max(...vals),w=mx-mn||1;
  return `<svg class="sp" viewBox="0 0 100 34" preserveAspectRatio="none"><polyline fill="none" stroke="#34d399" stroke-width="2" vector-effect="non-scaling-stroke" points="${vals.map((v,i)=>`${i/(vals.length-1)*100},${30-(v-mn)/w*26}`).join(" ")}"/></svg>`;}
function rData(){
  const types=Object.keys(DT).filter(t=>dataOf(t).length);
  const cards=types.map(t=>{const arr=dataOf(t),last=arr[arr.length-1],prev=arr.slice(0,-1).slice(-14),mean=prev.length?prev.reduce((s,d)=>s+d.v,0)/prev.length:null;
    const rd=v=>FR(t==="pas"?Math.round(v):Math.round(v*10)/10),demo=arr.some(d=>d.demo),dev=last.dev==="med"?`<span class="tag med">mesure médicale</span>`:`<span class="tag ind">indicatif</span>`;
    const dv=mean?((last.v-mean)/mean*100):null;
    const notable=dv!==null&&((t==="fc"&&Math.abs(dv)>=15)||(t==="spo2"&&last.v<=mean-3)||(t==="temp"&&last.v-mean>=1));
    return `<div class="dcard"><div class="dh"><b>${DT[t][0]}</b><span>${demo?`<span class="tag demo">démo</span> `:dev}</span></div>
     <div><span class="big">${rd(last.v)}</span> <span class="note">${DT[t][1]}</span></div>${spark(arr.slice(-14).map(d=>d.v))}
     <div class="small">${mean!==null?`Ta moyenne récente : ${rd(mean)} ${DT[t][1]} (${dv>=0?"+":""}${Math.round(dv)} %)${notable?` · <b class="sev2">écart notable avec tes valeurs habituelles</b>`:""}`:"Un seul relevé pour l'instant."}</div>
     ${["fc","spo2","temp"].includes(t)?`<button class="ghost" data-use="${t}"${demo?" disabled":""}>Utiliser dans les constantes</button>`:""}</div>`;}).join("");
  $("#fbody").innerHTML=`<div style="display:grid;gap:12px">
   <div class="panel" style="padding:14px;gap:10px"><b style="font:800 22px/1 var(--f-disp);text-transform:uppercase">Brancher tes données</b>
    <p style="margin:0;font-size:0.875rem;color:var(--fg-2)">Montre, bracelet, téléphone… Dans cette version web, tu peux <b>saisir à la main</b> ou <b>importer un fichier</b> (CSV ou JSON exporté de Zepp / Amazfit, Google Fit, Fitbit…).</p>
    <p class="note">La connexion directe (Bluetooth, Health Connect sur Android, Apple Santé) demande une vraie appli Android ou iPhone : un navigateur n'a pas le droit de lire ces données.</p>
    <label class="lbl" for="imp">Importer un fichier</label><input class="num-in" id="imp" type="file" accept=".csv,.json,.txt,text/csv,application/json" style="padding-top:9px">
    <div id="impmsg" class="small"></div></div>
   <div class="panel" style="padding:14px;gap:8px"><b style="font:800 20px/1 var(--f-disp);text-transform:uppercase">Ajouter une mesure</b>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><select class="sel-in" id="mt">${Object.keys(DT).map(t=>`<option value="${t}">${DT[t][0]} (${DT[t][1]})</option>`).join("")}</select><input class="num-in" id="mv" type="number" step="0.1" inputmode="decimal" placeholder="Valeur"></div>
    <select class="sel-in" id="md"><option value="med">Mesurée avec un appareil médical (thermomètre, tensiomètre, oxymètre…)</option><option value="watch">Donnée de montre ou de téléphone (indicatif)</option></select>
    <button id="m-add">Ajouter</button></div>
   ${cards||`<p class="note">Aucune donnée pour l'instant.</p>`}
   <div class="row"><button class="ghost" id="m-demo">Charger des données de démonstration</button>${(P.data||[]).some(d=>d.demo)?`<button class="ghost" id="m-undemo">Effacer la démonstration</button>`:""}</div>
   <p class="disc"><b>Comment ça sert :</b> aujourd'hui, une <b>température mesurée</b> alimente directement les questions de fièvre du docteur. Les autres données servent de repères (comparées à <i>tes propres</i> valeurs habituelles). Une montre mesure de façon <b>indicative</b> : seul un appareil médical donne une « mesure médicale ». Les données de démonstration sont fictives et ne sont jamais utilisées dans les calculs.</p></div>`;
}
function importText(txt,name){
  const out=[];const MAP=[["fc",/heart|\bhr\b|pouls|bpm|card/i],["pas",/step|\bpas\b/i],["som",/sleep|sommeil/i],["spo2",/spo2|oxy|satur/i],["temp",/temp/i],["poids",/weight|poids/i]];
  const toD=s=>{const t=Date.parse(String(s).trim().replace(" ","T"));return isNaN(t)?(isFinite(+s)&&+s>1e9?(+s<1e12?+s*1000:+s):null):t;};
  const push=(t,v,d)=>{v=parseFloat(String(v).replace(",","."));if(!isFinite(v)||!DT[t])return;if(t==="som"&&v>24)v=v/60;out.push({t,v,d:d||Date.now(),src:"fichier",dev:"watch"});};
  try{
    const s=txt.trim();
    if(s[0]==="["||s[0]==="{"){let j=JSON.parse(s);if(!Array.isArray(j))j=j.data||j.records||[];
      j.forEach(r=>{const t=r.t||r.type||r.metric;const v=r.v??r.value;const d=toD(r.d||r.date||r.time||r.timestamp)||Date.now();
        if(t&&v!==undefined){const tt=MAP.find(m=>m[1].test(String(t)));if(tt)push(tt[0],v,d);}
        else MAP.forEach(m=>{const key=Object.keys(r).find(k=>m[1].test(k));if(key)push(m[0],r[key],d);});});}
    else{const lines=s.split(/\r?\n/).filter(Boolean),del=[";","\t",","].find(c=>lines[0].includes(c))||",";
      const head=lines[0].split(del).map(x=>x.trim().replace(/^"|"$/g,""));
      const dc=head.findIndex(h=>/date|time|heure|start|timestamp|day/i.test(h));
      const cols=head.map((h,i)=>({i,m:MAP.find(m=>m[1].test(h))})).filter(c=>c.m&&c.i!==dc);
      if(cols.length){lines.slice(1,5001).forEach(l=>{const c=l.split(del).map(x=>x.trim().replace(/^"|"$/g,""));const d=dc>=0?toD(c[dc]):null;cols.forEach(k=>push(k.m[0],c[k.i],d));});}
      else if(head.length>=3){lines.slice(1,5001).forEach(l=>{const c=l.split(del).map(x=>x.trim().replace(/^"|"$/g,""));const tt=MAP.find(m=>m[1].test(c[1]));if(tt)push(tt[0],c[2],toD(c[0]));});}}
  }catch(e){return -1;}
  P.data=(P.data||[]).concat(out).slice(-3000);persistP();return out.length;
}
function demoData(){
  const now=Date.now(),day=864e5,add=(t,v,i)=>P.data.push({t,v:Math.round(v*10)/10,d:now-i*day,src:"démo",dev:"watch",demo:true});
  for(let i=13;i>=0;i--){add("fc",63+Math.sin(i)*3+(i%3),i);add("pas",5500+((i*1373)%4200),i);add("som",7+((i*7)%10)/10*1.5,i);add("spo2",96+(i%3===0?1:0),i);}
  persistP();
}

/* ---------- dossier : antécédents, droits, destruction ---------- */
const FAM=[
 ["asthme","Asthme chez un parent","Un parent asthmatique : l'asthme est environ 2 à 3 fois plus fréquent chez l'enfant (revues d'études familiales). Le docteur en tient compte (×2, volontairement prudent).",false],
 ["allergie","Allergies chez un parent","Les allergies sont plus fréquentes dans les familles allergiques. Le docteur en tient compte pour la rhinite (×1,5, volontairement prudent).",false],
 ["diabete","Diabète chez un parent","Un parent diabétique de type 2 : risque plus élevé, de l'ordre de 2 à 3 fois (études familiales, chiffre à vérifier). Bouger et bien manger réduisent ce risque.",false],
 ["coeur","Infarctus précoce chez un parent","Infarctus chez le père avant 55 ans ou la mère avant 65 ans : risque cardiovasculaire environ doublé (Lloyd-Jones et al., JAMA, 2004).",false],
 ["colon","Cancer du côlon chez un parent","Un parent au 1er degré : risque environ doublé (Johns et Houlston, Am J Gastroenterol, 2001). Un dépistage plus précoce peut être proposé.",true],
 ["sein","Cancer du sein chez un parent","Une parente au 1er degré : risque environ 1,8 fois plus élevé (Collaborative Group on Hormonal Factors in Breast Cancer, The Lancet, 2001).",true],
 ["hta","Hypertension chez un parent","Parents hypertendus : tension plus souvent élevée à l'âge adulte (ordre de grandeur ×2, chiffre à vérifier).",false]
];
function rDos(){
  const fam=FAM.filter(f=>!(f[3]&&P.age<15));
  $("#fbody").innerHTML=`<div style="display:grid;gap:12px">
   <div class="panel" style="padding:14px;gap:10px"><b style="font:800 22px/1 var(--f-disp);text-transform:uppercase">Antécédents dans la famille</b>
    <p class="note">Touche ce qui est vrai pour tes parents ou ta fratrie proche. Facultatif.</p>
    <div class="chips" id="famc">${fam.map(f=>`<button type="button" class="chip" data-f="${f[0]}" aria-pressed="${!!P.fam[f[0]]}">${f[1]}</button>`).join("")}</div>
    ${fam.filter(f=>P.fam[f[0]]).map(f=>`<p style="margin:0;font-size:0.875rem;line-height:1.5;color:var(--fg-2)">${f[2]}</p>`).join("")}
    <p class="disc">Ce sont des <b>ordres de grandeur sur des populations</b> : ils ne disent pas si <i>toi</i> tu auras la maladie. Parles-en à un adulte et à ton médecin.</p></div>
   <div class="panel" style="padding:14px;gap:10px"><b style="font:800 22px/1 var(--f-disp);text-transform:uppercase">Tes données, ton choix</b>
    <ul class="lst"><li>Ce dossier reste <b>sur cet appareil</b>. Rien n'est envoyé ailleurs, rien n'est réutilisé.</li><li>Tu peux le <b>détruire</b> quand tu veux, ou l'<b>exporter</b> dans un fichier.</li><li>Ce n'est <b>qu'un avis</b> : pas un médecin, pas un diagnostic.</li></ul>
    <div class="row"><button class="ghost" id="d-exp">Exporter mon dossier</button><button class="red" id="d-del">Détruire mon dossier</button></div></div></div>`;
}
function exportDossier(){try{const blob=new Blob([JSON.stringify(P,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`dossier-${(P.nom||"patient").replace(/[^\w-]/g,"")}.json`;document.body.appendChild(a);a.click();a.remove();toast("Dossier exporté dans un fichier.");}catch(e){toast("Export impossible ici.");}}

/* ---------- ouverture de la fiche ---------- */
function setFTab(){$$("#ftabs .seg").forEach(b=>b.setAttribute("aria-selected",b.dataset.f===ficheTab));}
function renderFiche(){setFTab();({corps:rBody,vit:rVit,data:rData,dos:rDos})[ficheTab]();}
function openFiche(from){
  if(!P.nom){toast("Choisis d'abord un patient.");openChoix("manage");return;}
  ensureP();ficheFrom=from||"desk";ficheTab="corps";selZ=null;show("s-fiche");
  $("#fnom").textContent=P.nom;$("#fnum").textContent="Dossier MB-"+String(P.id||1).slice(-4).padStart(4,"0");
  const av=$("#fav");av.textContent=P.nom.charAt(0).toUpperCase();av.style.background=P.col;
  $("#fkv").innerHTML=`<div><b>${P.age}</b><span>ans</span></div><div><b>${P.taille}</b><span>cm</span></div><div><b>${P.poids}</b><span>kg</span></div><div><b>${imc().toFixed(1)}</b><span>IMC</span></div>`;
  $("#f-back").textContent=ficheFrom==="manage"?"Retour aux patients":"Continuer la consultation";
  renderFiche();
  $("#s-fiche .page").scrollTop=0;
}
$$("#ftabs .seg").forEach(b=>b.onclick=()=>{ficheTab=b.dataset.f;renderFiche();});
$("#f-back").onclick=()=>{persistP();if(ficheFrom==="manage")openChoix("manage");else if(ficheFrom==="scan"){show("s-cabinet");toBoard();}else{show("s-cabinet");deskMenu();}};
$("#fbody").addEventListener("click",e=>{
  const t=e.target;let el;
  if(el=t.closest(".zone")){selZ=el.dataset.z;rBody();return;}
  if(el=t.closest("[data-x]")){selZ=el.dataset.x;rBody();return;}
  if(el=t.closest("#lay [data-l]")){bodyLayer=el.dataset.l;const s=$("#bsvg");if(s)s.dataset.layer=bodyLayer;$$("#lay .chip").forEach(c=>c.setAttribute("aria-pressed",c===el));return;}
  if(el=t.closest("[data-st]")){const s=+el.dataset.st;if(s)P.zones[selZ]=s;else{delete P.zones[selZ];delete P.zdef[selZ];}if(s!==2)delete P.zdef[selZ];persistP();SND.bip();rBody();return;}
  if(t.closest("#z-trauma")){persistP();traumaFromSheet();return;}
  if(el=t.closest("#famc [data-f]")){P.fam[el.dataset.f]=!P.fam[el.dataset.f];persistP();rDos();return;}
  if(t.closest("#d-del")){persistP();destroyScene();return;}
  if(t.closest("#d-exp")){exportDossier();return;}
  if(el=t.closest("[data-use]")){const k=el.dataset.use,arr=dataOf(k);if(!arr.length)return;const l=arr[arr.length-1];if(l.demo){toast("Les données de démonstration ne sont pas utilisées.");return;}P.vit[k]={v:l.v,src:"données",dev:l.dev};persistP();toast("Relevé copié dans les constantes.");return;}
  if(t.closest("#m-add")){const k=$("#mt").value,v=parseFloat($("#mv").value);if(!isFinite(v)){toast("Écris une valeur.");return;}P.data.push({t:k,v,d:Date.now(),src:"manuel",dev:$("#md").value});persistP();rData();toast("Mesure ajoutée.");return;}
  if(t.closest("#m-demo")){P.data=(P.data||[]).filter(d=>!d.demo);demoData();rData();return;}
  if(t.closest("#m-undemo")){P.data=P.data.filter(d=>!d.demo);persistP();rData();return;}
});
$("#fbody").addEventListener("change",e=>{
  const t=e.target;
  if(t.id==="zdef"){if(t.checked)P.zdef[selZ]=true;else delete P.zdef[selZ];persistP();return;}
  if(t.dataset&&t.dataset.v){const k=t.dataset.v;if(t.value==="")delete P.vit[k];else P.vit[k]={v:+t.value,src:"saisie",dev:"self"};persistP();setTimeout(rVit,0);return;}
  if(t.id==="imp"&&t.files&&t.files[0]){const f=t.files[0],r=new FileReader();r.onload=()=>{const n=importText(String(r.result),f.name);
      if(n<0)$("#impmsg").innerHTML=`<b class="sev3">Fichier illisible.</b> Format attendu : CSV avec une colonne de date et des colonnes comme « heart rate », « steps », « sleep », « spo2 »…, ou JSON.`;
      else if(n===0)$("#impmsg").innerHTML=`<b class="sev2">Aucune mesure reconnue</b> dans ce fichier. Les colonnes doivent s'appeler par exemple « heart rate », « steps », « sleep », « spo2 », « temperature », « weight ».`;
      else{toast(`${n} mesure${n>1?"s":""} importée${n>1?"s":""}.`);rData();$("#impmsg").innerHTML=`<b class="sev0">${n} mesures importées</b> (tag « indicatif »).`;}};
    r.onerror=()=>{$("#impmsg").textContent="Lecture impossible.";};r.readAsText(f);}
});
$("#plist").addEventListener("click",e=>{const b=e.target.closest("[data-fi]");if(!b)return;P=Object.assign(defaultP(),PATS.find(x=>String(x.id)===b.dataset.fi));syncWho();openFiche("manage");});

/* ---------- moniteur derrière le docteur : le mannequin se mesure tout seul ---------- */
function ensureMon(){
  if($("#mon"))return;
  const m=document.createElement("div");m.className="mon";m.id="mon";m.hidden=true;
  m.innerHTML=`<div class="mh"><span>Fiche patient · <i id="mnum">MB-0001</i></span><span id="mstat">Machine en marche</span></div>
  <div class="mb"><svg viewBox="0 0 220 250" role="img" aria-label="Le mannequin sur son rail, la balance, la toise et le tensiomètre">
    <rect x="8" y="228" width="204" height="5" rx="2" fill="#31405e"/>${[20,50,80,110,140,170,200].map(x=>`<rect x="${x}" y="233" width="3" height="5" fill="#222d46"/>`).join("")}
    <rect id="mpad" x="118" y="214" width="88" height="13" rx="3" fill="#c9d2e6"/><rect x="134" y="217" width="56" height="8" rx="2" fill="#0d2a1d"/><text id="mkg" x="162" y="224" text-anchor="middle" font-size="7.5" font-weight="800" fill="#7cf5c4" font-family="monospace">0.0 kg</text>
    <rect x="10" y="240" width="200" height="6" rx="3" fill="#ffffff14"/><rect id="mbar" x="10" y="240" width="0" height="6" rx="3" fill="#34d399"/>
    <g id="mcar" style="transform:translateX(45px)"><rect x="-25" y="222" width="50" height="6" rx="3" fill="#8996b3"/><circle cx="-14" cy="229" r="3.4" fill="#222d46"/><circle cx="14" cy="229" r="3.4" fill="#222d46"/>
     <g id="mfig" style="transform-origin:0px 214px;transform:scale(1,1)"><g transform="translate(0 214)">
      <rect x="-13" y="-70" width="11" height="70" rx="5" fill="#f1ece2" stroke="#c9bfa8"/><rect x="2" y="-70" width="11" height="70" rx="5" fill="#f1ece2" stroke="#c9bfa8"/>
      <rect x="-17" y="-127" width="34" height="62" rx="13" fill="#f1ece2" stroke="#c9bfa8"/><path d="M-12 -120 L12 -72 M12 -120 L-12 -72" stroke="#d8d0c0" stroke-dasharray="3 3" fill="none"/>
      <path d="M-18 -120 L-31 -82" stroke="#f1ece2" stroke-width="9" stroke-linecap="round"/><path d="M18 -120 L31 -82" stroke="#f1ece2" stroke-width="9" stroke-linecap="round"/>
      <rect x="-4" y="-132" width="8" height="8" fill="#f1ece2"/><circle cx="0" cy="-141" r="11" fill="#f1ece2" stroke="#c9bfa8"/><rect id="mcard" x="-5" y="-147" width="10" height="6" rx="1" fill="#2f8a5a"/>
      <circle cx="-4" cy="-141" r="1.3" fill="#3b2a1c"/><circle cx="4" cy="-141" r="1.3" fill="#3b2a1c"/>
      <rect id="mcuff" x="23" y="-102" width="11" height="14" rx="2" fill="#3b82f6" stroke="#9ec1ff"/><path d="M34 -95 Q44 -90 44 -78" stroke="#9ec1ff" fill="none"/><circle cx="44" cy="-74" r="3.5" fill="#9ec1ff"/>
     </g></g></g>
    <rect x="209" y="26" width="3" height="188" fill="#8996b3"/>${Array.from({length:9},(_,i)=>`<rect x="204" y="${30+i*20}" width="5" height="1.4" fill="#8996b3"/>`).join("")}
    <rect id="mtoise" x="186" y="24" width="24" height="3.4" fill="#ffc24c" style="transform:translateY(0)"/>
  </svg>
  <div class="mro"><div><span>Taille</span><b id="rt">—</b></div><div><span>Poids</span><b id="rp">—</b></div><div><span>IMC</span><b id="ri">—</b></div><div><span>Tension</span><b id="rtn" style="font-size:0.8125rem">—</b></div><div class="rd" id="mrad"></div></div></div><div class="scan" id="mscan"></div>`;
  $("#stage").appendChild(m);
}
let scanSkip=false;const slp=ms=>sleep(scanSkip?25:ms);
function countTo(id,to,ms,dec,unit,extra){return new Promise(res=>{const t0=performance.now(),el=$(id);(function f(t){const q=scanSkip?1:Math.min(1,(t-t0)/ms),e=1-Math.pow(1-q,3),v=to*e;el.textContent=v.toFixed(dec)+(unit||"");if(extra)extra(v,q);if(q<1)requestAnimationFrame(f);else res();})(t0);});}
async function scanSeq(){
  ensureP();scanSkip=false;ensureMon();const mon=$("#mon");mon.hidden=false;mon.classList.remove("fast");imh.style.visibility="hidden";
  const g=id=>document.getElementById(id),b=imc(),sy=Math.max(.55,Math.min(1.28,P.taille/170)),sx=sy*Math.max(.7,Math.min(1.6,.78+(b-14)*.045));
  $("#mnum").textContent="MB-"+String(P.id||1).slice(-4).padStart(4,"0");g("mstat").textContent="Machine en marche";
  ["rt","rp","ri","rtn"].forEach(i=>g(i).textContent="—");g("mrad").innerHTML="";g("mkg").textContent="0.0 kg";g("mbar").setAttribute("width",0);
  g("mfig").style.transform="scale(1,1)";g("mcar").style.transform="translateX(45px)";g("mtoise").style.transform="translateY(0)";
  pose("impatient");docT={x:0,s:1,flip:1};placeDoc();
  acts([["Passer l'animation",()=>{scanSkip=true;mon.classList.add("fast");},"ghost"]]);
  const sc=g("mscan");sc.classList.remove("go");void sc.offsetWidth;sc.classList.add("go");SND.bip();
  say(`Sur l'écran derrière lui, la machine s'allume. Le docteur, lui, <b>ne fait rien</b> : il regarde son téléphone.`);await slp(2300);
  g("mstat").textContent="ADN reçu";say(`« Ton ADN est arrivé. » Le mannequin se transforme pour te ressembler. (Il copie seulement la taille et le poids de ta fiche : le vrai ADN, personne n'y comprend rien.)`);
  g("mfig").style.transform=`scale(${sx},${sy})`;SND.boum();await slp(2200);
  g("mstat").textContent="Pesée";say(`Le mannequin roule sur son rail jusqu'à la balance.`);g("mcar").style.transform="translateX(162px)";
  for(let i=0;i<4;i++){SND.pas();await slp(450);}await slp(250);
  say(`La balance se met en route…`);
  await countTo("#rp",P.poids,2200,1," kg",(v)=>{g("mkg").textContent=v.toFixed(1)+" kg";g("mbar").setAttribute("width",Math.min(200,v/150*200));});
  g("mkg").textContent=P.poids.toFixed(1)+" kg";tone("sine",1318,1318,.4,.35);g("mpad").classList.add("ping");SND.bip();
  say(`<b>PING !</b> Poids : ${P.poids} kg. Le docteur n'a toujours rien fait.`);await slp(1500);
  g("mstat").textContent="Toise";const top=214-150*sy;g("mtoise").style.transform=`translateY(${top-24}px)`;
  say(`La toise descend toute seule sur sa tête.`);await countTo("#rt",P.taille,1300,0," cm");SND.clonk();say(`<b>Clonk.</b> Taille : ${P.taille} cm.`);await slp(1100);
  g("mstat").textContent="Tension";say(`Le brassard se gonfle autour du bras… <b>pschhh</b>.`);
  for(let i=0;i<3;i++){g("mcuff").style.transform="scale(1.9,1.5)";noise(.5,.3,1400);await slp(650);g("mcuff").style.transform="scale(1,1)";await slp(450);}
  const sys=vval("sys"),dia=vval("dia");
  g("rtn").textContent=sys!==null?`${sys}/${dia??"—"}`:"à saisir";
  say(sys!==null?`Tension d'après ta fiche : ${sys}/${dia??"—"} mmHg.`:`Le brassard serre, mais aucun tensiomètre n'est branché : <b>la tension reste à saisir</b> dans la fiche. Le docteur n'invente jamais un chiffre.`);await slp(1500);
  g("ri").textContent=b.toFixed(1);g("mstat").textContent="Octogone";g("mrad").innerHTML=radarSVG(120).replace('style="max-width:100%;display:block;margin:6px auto 0"','style="width:100%;height:100%;display:block"');
  tone("sine",988,1318,.25,.3);
  say(`L'octogone du patient s'affiche. <b>Les axes vides sont ceux qu'on n'a pas mesurés</b> : rien n'est inventé.`);
  g("mstat").textContent="Fiche prête";
  acts([["Voir la fiche clinique",()=>openFiche("scan"),"ghost"],["Au tableau noir",toBoard,"mint"]]);
}
async function toBoard(){
  const mon=$("#mon");if(mon)mon.hidden=true;imh.style.visibility="";acts([]);const m=$("#mq");
  pose("tableau");m.style.left="72%";say(`Le mannequin file vers le coin de la pièce. Le docteur se dirige vers son tableau noir.`);await sleep(1600);startBoard();
}

/* ---------- destruction du dossier ---------- */
function wipePatient(){
  const id=P.id;if(id){PATS=PATS.filter(x=>x.id!==id);savePats();}
  try{localStorage.removeItem("mayboule.profil");}catch(e){}
  try{sessionStorage.removeItem("mayboule.scene");}catch(e){}
  P=defaultP();SESS=null;selZ=null;try{localStorage.removeItem("mb.v1.devices");}catch(e){}selZ=null;syncWho();
}
async function destroyScene(){
  const nom=P.nom||"le patient";
  show("s-cabinet");ensureMon();$("#mon").hidden=true;$("#vc").hidden=true;$("#dark").style.opacity=0;$("#wallL").style.scale="1";
  docT={x:0,s:1,flip:1};placeDoc();$("#mq").style.left="4%";$("#mq").classList.remove("plaf");
  pose("impatient");acts([]);say(`Tu veux faire disparaître ton dossier ? Le docteur lève un sourcil…`);await sleep(1700);
  pose("tape");SND.bam();shake();fx("TAC !");say(`Il tapote à nouveau sur le bureau. « Pour détruire le dossier, pas de problème. Ce sera <b>135 €</b>. »`);await sleep(3600);
  pose("face");SND.soupir();say(`Tu ouvres de grands yeux… Puis il ricane : « <b>Non, je rigole.</b> C'est gratuit. »`);await sleep(2800);
  say(`« Alors ? On détruit le dossier de ${esc(nom)} ? Une fois détruit, impossible de le retrouver. »`);
  acts([["Oui, détruire",doShred,"red"],["Non, je le garde",keepFile,"ghost"]]);
}
function keepFile(){persistP();pose("face");say(`« Bien. Je le range dans le tiroir. » (Il n'y a pas de tiroir : le dossier reste seulement sur ton appareil.)`);acts([["Retour au hall",openHall],["Voir la fiche",()=>openFiche("desk"),"ghost"]]);}
async function doShred(){
  acts([]);pose("balai");
  const steps=["Effacement des réponses…","Effacement des mesures et des zones du corps…","Effacement des données connectées…","Effacement de la fiche patient…","Broyage final…"];
  say(`<b>Destruction du dossier en cours…</b><div class="shred"><i id="shi"></i></div><div class="small" id="shs">Préparation…</div>`);await sleep(500);
  for(let i=0;i<steps.length;i++){$("#shs").textContent=steps[i];$("#shi").style.width=((i+1)/steps.length*100)+"%";SND.clonk();if(i%2)shake();await sleep(1000);}
  wipePatient();pose("face");fx("POUF !");SND.plaf();
  say(`<b>Dossier détruit.</b> Il ne reste rien sur cet appareil : ni réponses, ni mesures, ni fiche. (Le docteur garde quand même tes 30 €.)`);
  acts([["Retour au hall",openHall],["Écran d'accueil",()=>show("s-menu"),"ghost"]]);
}
function stampHTML(w,pw){const bad=pw>=.5&&w!=="autre";return `<div style="display:grid;gap:4px"><div class="stamp${bad?"":" ok"}">${bad?"Piste principale":"Analyse terminée"}</div><span class="small">${bad?"Selon le calcul du docteur à partir de tes réponses, pas selon un vrai examen.":"Le docteur n'est pas sûr : il faudrait un vrai examen."}</span></div>`;}
const AVIS_HTML=`<div class="avis"><b>Ce n'est qu'un avis.</b> Cette appli n'est pas un médecin et ne pose aucun diagnostic médical. Consulte un vrai médecin en cas de doute. Urgence : 15 ou 112.</div>`;
function endButtons(){return `<div class="row"><button class="ghost" id="b-fiche">Fiche clinique</button><button class="red" id="b-del">Détruire mon dossier</button></div>`;}
function bindEnd(){const f=$("#b-fiche"),d=$("#b-del");if(f)f.onclick=()=>openFiche("desk");if(d)d.onclick=()=>destroyScene();}

const _show0=show;show=function(id){imh.style.visibility="";_show0(id);};

/* ---------- REPRISE : après une mise à jour ou un rechargement, on revient où on était ---------- */
function resume(data){
  let sc=(data&&data.scene)||null;try{sc=sc||sessionStorage.getItem("mayboule.scene");}catch(e){}
  if(data&&data.P)P=Object.assign(P,data.P);
  if(!sc||sc==="s-menu")return;
  if(sc==="s-perso"){fillForm();show("s-perso");}
  else if(sc==="s-porte")goDoor();
  else if(sc==="s-entree"||sc==="s-hall")openHall();
  else if(sc==="s-choix")openChoix("door");
  else if(P.nom){show("s-cabinet");deskMenu();}
}
window.MB_CUR=()=>CUR;window.MB_GO=id=>{if(id==="s-hall")openHall();else if(id==="s-cabinet"){show("s-cabinet");deskMenu();}else show(id);};
window.MB_API={patient:()=>P,persist:()=>persistP(),importText:(t,n)=>importText(t,n),
 add:items=>{P.data=(P.data||[]).concat(items).slice(-3000);persistP();},
 setVit:(k,v)=>{P.vit=P.vit||{};P.vit[k]={v:Math.round(v*10)/10,src:"appareil",dev:"watch"};persistP();},
 setBody:b=>{if(b.poids)P.poids=Math.round(b.poids);if(b.taille)P.taille=Math.round(b.taille);persistP();},
 clearData:()=>{P.data=(P.data||[]).filter(d=>d.demo);persistP();}};
resume(null);