// Fabrique www/data/base.js (et data-src/base.json pour les tests) à partir de data-src/ :
//   symptomes.json + catalogue.json + facteurs.json + maladies/*.json
// Usage : node tools/build-data.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = path.join(root, 'data-src');
const S = JSON.parse(fs.readFileSync(path.join(src, 'symptomes.json'), 'utf8'));
const FACT = JSON.parse(fs.readFileSync(path.join(src, 'facteurs.json'), 'utf8'));
const CAT = JSON.parse(fs.readFileSync(path.join(src, 'catalogue.json'), 'utf8'));
const legacy = JSON.parse(fs.readFileSync(path.join(src, 'legacy.json'), 'utf8'));
const files = fs.readdirSync(path.join(src, 'maladies')).filter(f => f.endsWith('.json'));
const M = {};
for (const f of files) Object.assign(M, JSON.parse(fs.readFileSync(path.join(src, 'maladies', f), 'utf8')));
const D = {}; const missing = [];
for (const c of CAT) {
  const m = M[c.id] || (c.id === 'autre' ? legacy.D.autre : null);
  if (!m) { missing.push(c.id); continue; }
  D[c.id] = { n: c.n, c: c.c || '', fam: c.fam, urg: c.urg, grave: !!c.grave, p: c.p, s: m.s || {}, a: m.a, m: m.m, src: m.src || '' };
  for (const k of ['age', 'sexe', 'saison', 'risk', 'inc']) if (m[k]) D[c.id][k] = m[k];
}
if (missing.length) { console.error('Maladies sans données :', missing.join(', ')); process.exit(1); }
// symptômes : on ne garde que ce que l'appli utilise
const S2 = {}; for (const k in S) { const s = S[k]; S2[k] = { q: s.q, sys: s.sys, bg: s.bg }; if (s.need) S2[k].need = s.need; if (s.auto) S2[k].auto = s.auto; }
const data = { S: S2, D, FACT, SRC_GEN: legacy.SRC_GEN };
const oi = process.argv.indexOf('--json-only');
if (oi > -1) { fs.writeFileSync(process.argv[oi + 1], JSON.stringify(data)); console.log('json écrit :', process.argv[oi + 1], Object.keys(D).length, 'maladies'); process.exit(0); }
fs.writeFileSync(path.join(src, 'base.json'), JSON.stringify(data));
fs.mkdirSync(path.join(root, 'www', 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'www', 'data', 'base.js'), '/* Fabriqué par tools/build-data.js - ne pas modifier à la main. */\nwindow.MB_DATA=' + JSON.stringify(data) + ';\n');
console.log('base.js :', Object.keys(D).length, 'maladies,', Object.keys(S2).length, 'symptômes,', (JSON.stringify(data).length / 1024).toFixed(0), 'Ko');
