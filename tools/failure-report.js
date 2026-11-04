// Rapport d'échecs par lot (jeu d'AJUSTEMENT uniquement : jamais le jeu de contrôle) pour relire les probabilités.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data-src', 'base.json'), 'utf8'));
const E = require(path.join(root, 'www', 'js', 'engine.js')).setData(data);
const dir = path.join(root, 'data-src', 'vignettes');
let V = []; for (const f of fs.readdirSync(dir).filter(f => /^v-\d+\.json$/.test(f))) V = V.concat(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
const cnt = {}; V = V.filter(v => (cnt[v.dx] = (cnt[v.dx] || 0) + 1) <= 4);
function profile(v) {
  const age = v.age, taille = age < 2 ? 70 : age < 12 ? 100 + age * 5 : 165, poids = age < 2 ? 9 : age < 12 ? 15 + age * 2.5 : 68;
  const P = { age, sexe: v.sexe, taille, poids, cig: 0, ans: 0, fam: {} };
  (v.fact || []).forEach(f => { if (f.startsWith('fam_')) P.fam[f.slice(4)] = true; else P[f] = true; });
  if (P.fumeur && !P.gros_fumeur) { P.cig = 10; P.ans = 10; } if (P.gros_fumeur) { P.cig = 20; P.ans = 25; }
  return P;
}
function motifFor(v) { let best = null, bs = 0; for (const m of E.MOTIFS) { const n = m.s.filter(s => v.oui.includes(s)).length; if (n > bs) { bs = n; best = m.id; } } return best ? [best] : []; }
const out = {};
for (const v of V) {
  const sess = E.session(profile(v), v.mois); if (v.mesures) E.applyMeasures(sess, v.mesures); E.motif(sess, motifFor(v));
  for (let g = 0; g < 60; g++) { const b = E.best(sess); if (E.done(sess, b)) break; if (b.s === 'incub') { sess.asked.incub = true; continue; } E.answer(sess, b.s, v.oui.includes(b.s)); }
  const rank = E.rank(sess, 3), i = rank.indexOf(v.dx);
  const o = out[v.dx] = out[v.dx] || { id: v.dx, nom: data.D[v.dx].n, cas: 0, top1: 0, top3: 0, prisPar: {}, echecs: [] };
  o.cas++; if (i === 0) o.top1++; if (i >= 0) o.top3++;
  if (i !== 0) {
    o.prisPar[rank[0]] = (o.prisPar[rank[0]] || 0) + 1;
    const d = data.D[v.dx], w = data.D[rank[0]];
    const faibles = v.oui.filter(s => (d.s[s] ?? data.S[s].bg) < 0.12).map(s => `${s} (P dans ton profil: ${(d.s[s] ?? data.S[s].bg).toFixed(2)}${d.s[s] === undefined ? ', absent => bruit de fond' : ''})`);
    const attendus = Object.keys(d.s).filter(s => d.s[s] >= 0.6 && !v.oui.includes(s)).map(s => `${s} (P=${d.s[s]})`);
    o.echecs.push({ age: v.age, sexe: v.sexe, mois: v.mois, fact: v.fact, oui: v.oui, classementObtenu: rank.map(x => x + ' ' + Math.round(sess.post[x] * 100) + '%'), ouiPeuProbablesDansTonProfil: faibles, signesAttendusMaisAbsents: attendus.slice(0, 8), signesDuGagnantQuiLeFavorisent: v.oui.filter(s => (w.s[s] ?? 0) > (d.s[s] ?? data.S[s].bg) * 2).slice(0, 8) });
  }
}
const lots = path.join(root, 'data-src', 'lots');
for (const f of fs.readdirSync(lots)) {
  const ids = JSON.parse(fs.readFileSync(path.join(lots, f), 'utf8')).map(x => x.id);
  fs.writeFileSync(path.join(root, 'data-src', 'rapports', f), JSON.stringify(ids.map(i => out[i]).filter(Boolean), null, 1));
}
console.log('rapports écrits');
