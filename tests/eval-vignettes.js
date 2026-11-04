// Mesure la justesse du moteur sur des cas cliniques écrits par des agents indépendants (data-src/vignettes/v-*.json).
// Usage : node tests/eval-vignettes.js [--noise 0.05] [--nomotif] [--verbose] [--dx id]
// IMPORTANT : ce sont des cas rédigés, pas des vrais patients. Le résultat mesure la cohérence du moteur avec des
// tableaux cliniques classiques ; ce n'est PAS une validation clinique.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const _bi = process.argv.indexOf('--base');
const data = JSON.parse(fs.readFileSync(_bi > -1 ? process.argv[_bi + 1] : path.join(root, 'data-src', 'base.json'), 'utf8'));
const E = require(path.join(root, 'www', 'js', 'engine.js')).setData(data);
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > -1 ? (process.argv[i + 1] === undefined || process.argv[i + 1].startsWith('--') ? true : process.argv[i + 1]) : d; };
const noise = parseFloat(arg('noise', 0)) || 0, useMotif = !arg('nomotif', false), verbose = !!arg('verbose', false), only = arg('dx', null), setSel = arg('set', 'all'), useMes = !arg('nomes', false);
const dir = path.join(root, 'data-src', 'vignettes');
let V = []; for (const f of fs.readdirSync(dir).filter(f => /^v-\d+\.json$/.test(f))) V = V.concat(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
if (only) V = V.filter(v => v.dx === only);
// Jeu d'ajustement / jeu de contrôle : pour chaque maladie, les 4 premiers cas servent à ajuster, les 2 derniers ne servent JAMAIS à ajuster.
{ const cnt = {}; V = V.filter(v => { const i = cnt[v.dx] = (cnt[v.dx] || 0) + 1; return setSel === 'all' || (setSel === 'train' ? i <= 4 : i > 4); }); }
let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
function profile(v) {
  const age = v.age, taille = age < 2 ? 70 : age < 12 ? 100 + age * 5 : 165, poids = age < 2 ? 9 : age < 12 ? 15 + age * 2.5 : 68;
  const P = { age, sexe: v.sexe, taille, poids, cig: 0, ans: 0, fam: {} };
  (v.fact || []).forEach(f => { if (f.startsWith('fam_')) P.fam[f.slice(4)] = true; else P[f] = true; });
  if (P.fumeur && !P.gros_fumeur) { P.cig = 10; P.ans = 10; }
  if (P.gros_fumeur) { P.cig = 20; P.ans = 25; }
  if (P.obesite) P.poids = Math.round(1.7 * 1.7 * 1.7 * 10 * 3.2);   // ~ IMC 30+
  return P;
}
function motifFor(v) {
  let best = null, bs = 0;
  for (const m of E.MOTIFS) { const n = m.s.filter(s => v.oui.includes(s)).length; if (n > bs) { bs = n; best = m.id; } }
  return best ? [best] : [];
}
const res = { n: 0, top1: 0, top3: 0, top5: 0, q: 0, graveN: 0, graveSeen: 0, tooEarly: 0 }, byDx = {}, confusions = {};
for (const v of V) {
  const P = profile(v), sess = E.session(P, v.mois);
  if (useMes && v.mesures) E.applyMeasures(sess, v.mesures);
  if (useMotif) E.motif(sess, motifFor(v));
  let guard = 0;
  while (guard++ < 60) {
    const b = E.best(sess);
    if (E.done(sess, b)) break;
    if (b.s === 'incub') { sess.asked.incub = true; continue; }
    let ans = v.oui.includes(b.s);
    if (noise && rnd() < noise) ans = !ans;
    E.answer(sess, b.s, ans);
  }
  const r = E.result(sess), rank = E.rank(sess, 5);
  const i = rank.indexOf(v.dx);
  res.n++; if (i === 0) res.top1++; if (i >= 0 && i < 3) res.top3++; if (i >= 0) res.top5++;
  res.q += sess.ans.filter(a => !a.auto).length;
  const d = data.D[v.dx];
  if (d.grave) { res.graveN++; if (i >= 0 && i < 3 || r.alerts.includes(v.dx)) res.graveSeen++; }
  (byDx[v.dx] = byDx[v.dx] || { n: 0, t1: 0, t3: 0 }).n++; if (i === 0) byDx[v.dx].t1++; if (i >= 0 && i < 3) byDx[v.dx].t3++;
  if (i !== 0) { const k = v.dx + ' -> ' + rank[0]; confusions[k] = (confusions[k] || 0) + 1; }
  if (verbose && i !== 0) console.log('RATÉ', v.dx, '| trouvé:', rank.slice(0, 3).map(x => x + ' ' + (sess.post[x] * 100).toFixed(0) + '%').join(', '), '| age', v.age, v.sexe);
}
const pc = x => (100 * x / res.n).toFixed(1) + ' %';
console.log(`Jeu : ${setSel} | Cas : ${res.n} | bruit ${noise} | motif ${useMotif} | mesures ${useMes}`);
console.log(`Bonne piste en 1er : ${pc(res.top1)} | dans les 3 premières : ${pc(res.top3)} | dans les 5 premières : ${pc(res.top5)}`);
console.log(`Questions posées en moyenne : ${(res.q / res.n).toFixed(1)}`);
console.log(`Urgences graves vues (top3 ou alerte) : ${res.graveSeen}/${res.graveN} (${(100 * res.graveSeen / Math.max(1, res.graveN)).toFixed(1)} %)`);
const weak = Object.entries(byDx).map(([k, v]) => [k, v.t3 / v.n, v.t1 / v.n]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, 25);
console.log('Maladies les plus faibles (top3 / top1) :\n' + weak.map(w => `  ${w[0]}: ${(w[1] * 100).toFixed(0)} % / ${(w[2] * 100).toFixed(0)} %`).join('\n'));
const cf = Object.entries(confusions).sort((a, b) => b[1] - a[1]).slice(0, 25);
console.log('Confusions fréquentes :\n' + cf.map(c => `  ${c[0]} (${c[1]})`).join('\n'));
if (arg('json', false)) fs.writeFileSync(path.join(root, 'data-src', 'eval-last.json'), JSON.stringify({ res, byDx, confusions }, null, 1));
