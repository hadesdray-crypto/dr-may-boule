/* Dr May-Boule - MOTEUR D'ORIENTATION (bayésien naïf + gain d'information).
   Module pur : aucune dépendance au navigateur, donc testable sous Node (tests/eval-vignettes.js).
   Données : window.MB_DATA = { S: symptômes, D: maladies, FACT: facteurs de risque } (voir data/base.js, fabriqué par tools/build-data.js).

   Principe : chaque maladie d a une probabilité de départ (fréquence × âge × sexe × saison × facteurs de risque).
   Chaque réponse oui/non multiplie la probabilité de chaque maladie par P(réponse | maladie) puis on renormalise.
   La question suivante est celle qui réduit le plus l'incertitude (gain d'information attendu).
   Ce n'est PAS un diagnostic : c'est un classement de pistes avec une confiance calculée. */
(function (root) {
  'use strict';
  var E = {}, DATA = null, KEYS = [];

  E.VERSION = 2;
  E.MAX_QUESTIONS = 28;       /* arrêt dur */
  E.MIN_QUESTIONS = 5;        /* on ne conclut jamais avant */
  E.STOP_CONF = 0.9;          /* confiance suffisante pour s'arrêter */
  E.STOP_CONF_LATE = 0.8;     /* ... assouplie après 9 questions */
  E.MIN_GAIN = 0.0015;        /* plus rien d'utile à demander */
  E.GRAVE_W = 2;              /* poids des maladies graves pour choisir les questions (ne rien rater) */

  E.setData = function (d) { DATA = d; KEYS = Object.keys(d.D); E.data = d; return E; };

  /* ---------- Outils ---------- */
  function norm(o) { var t = 0, k; for (k in o) t += o[k]; if (!(t > 0)) { var n = Object.keys(o).length; for (k in o) o[k] = 1 / n; return o; } for (k in o) o[k] /= t; return o; }
  function H(p) { var h = 0, n = 0, k; for (k in p) { n++; if (p[k] > 0) h -= p[k] * Math.log(p[k]); } return n > 1 ? h / Math.log(n) : 0; }
  E.H = H;
  /* P(réponse « oui » | maladie d) pour le symptôme s */
  function L(d, s) {
    var D = DATA.D[d], v = D && D.s ? D.s[s] : undefined;
    return (typeof v === 'number') ? v : DATA.S[s].bg;
  }
  E.L = L;

  /* ---------- Profil -> facteurs ---------- */
  E.season = function (mois) { return [11, 12, 1, 2, 3].indexOf(mois) >= 0 ? 'hiver' : [4, 5, 6].indexOf(mois) >= 0 ? 'printemps' : [7, 8, 9].indexOf(mois) >= 0 ? 'ete' : 'automne'; };
  E.imc = function (P) { return (P.taille > 0 && P.poids > 0) ? P.poids / Math.pow(P.taille / 100, 2) : 0; };
  E.pa = function (P) { return Math.round((P.cig || 0) / 20 * (P.ans || 0) * 10) / 10; };   /* paquets-années */
  /* Facteurs de risque actifs : { id: true } */
  E.facteurs = function (P) {
    var f = {}, id, age = +P.age || 0, imc = E.imc(P), pa = E.pa(P), fam = P.fam || {};
    for (id in DATA.FACT) { if (P[id] === true) f[id] = true; }
    if (pa > 0 || P.fumeur === true) f.fumeur = true;
    if (pa >= 20 || P.gros_fumeur === true) f.gros_fumeur = true;
    if (age >= 18 && imc >= 30) f.obesite = true;
    else if (age >= 18 && imc >= 25) f.surpoids = true;
    if (P.sexe !== 'F' || age < 12 || age > 55) delete f.grossesse;
    ['asthme', 'allergie', 'diabete', 'hta', 'coeur', 'migraine', 'thyroide'].forEach(function (k) { if (fam[k] === true && DATA.FACT['fam_' + k]) f['fam_' + k] = true; });
    if (P.sport === false && age >= 18 && P.sedentaire !== false && P.sedentaire === true) f.sedentaire = true;
    return f;
  };

  function band(list, age) {
    if (!list) return 1;
    for (var i = 0; i < list.length; i++) if (age >= list[i][0] && age < list[i][1]) return list[i][2];
    return 1;
  }

  /* Probabilités de départ + phrases d'explication (« ton profil a déplacé les probabilités ») */
  E.priors = function (P, mois) {
    var pr = {}, base = {}, mod = [], age = +P.age || 0, sx = P.sexe === 'F' ? 'F' : 'M', se = E.season(mois || (new Date().getMonth() + 1)), f = E.facteurs(P), fx = {}, i, k, d;
    var parts = { age: {}, sexe: {}, saison: {}, risk: {} };
    for (i = 0; i < KEYS.length; i++) {
      k = KEYS[i]; d = DATA.D[k]; base[k] = d.p || 0.001; var v = base[k], a = band(d.age, age), s = d.sexe && d.sexe[sx] != null ? d.sexe[sx] : 1, z = d.saison && d.saison[se] != null ? d.saison[se] : 1, r = 1, id;
      if (d.risk) for (id in d.risk) if (f[id]) { r *= d.risk[id]; (fx[id] = fx[id] || []).push([k, d.risk[id]]); }
      parts.age[k] = a; parts.sexe[k] = s; parts.saison[k] = z; parts.risk[k] = r;
      pr[k] = Math.max(1e-6, v * a * s * z * r);
    }
    pr = norm(pr);
    /* Explications : les maladies dont la probabilité a le plus bougé à cause du profil */
    function top(map, up, n) {
      return KEYS.filter(function (x) { return x !== 'autre' && (up ? map[x] >= 2 : map[x] <= 0.4) && pr[x] * (up ? 1 : 1 / Math.max(map[x], 0.001)) > 0.004; })
        .sort(function (x, y) { return up ? (map[y] * base[y]) - (map[x] * base[x]) : (base[y] * (1 / Math.max(map[y], 1e-3))) - (base[x] * (1 / Math.max(map[x], 1e-3))); }).slice(0, n);
    }
    var ua = top(parts.age, true, 3), us = top(parts.sexe, true, 2), uz = top(parts.saison, true, 3), ur = top(parts.risk, true, 3);
    if (ua.length) mod.push('À ' + Math.round(age) + ' an' + (age >= 2 ? 's' : '') + ', ces pistes sont plus fréquentes : ' + ua.map(function (x) { return DATA.D[x].n; }).join(', ') + '.');
    if (us.length) mod.push((sx === 'F' ? 'Pour une femme' : 'Pour un homme') + ' : ' + us.map(function (x) { return DATA.D[x].n; }).join(', ') + ' montent.');
    if (uz.length) mod.push('Saison (' + se.replace('ete', 'été') + ') : ' + uz.map(function (x) { return DATA.D[x].n; }).join(', ') + ' circulent davantage.');
    if (ur.length) mod.push('Tes antécédents font monter : ' + ur.map(function (x) { return DATA.D[x].n; }).join(', ') + '.');
    return { pr: pr, mod: mod, facteurs: f };
  };

  /* ---------- Séance de questions ---------- */
  E.session = function (P, mois) {
    var r = E.priors(P, mois);
    return { P: P, post: r.pr, prior: JSON.parse(JSON.stringify(r.pr)), mods: r.mod, facteurs: r.facteurs, asked: {}, ans: [], mois: mois || (new Date().getMonth() + 1), motifs: [], mesures: {} };
  };
  E.update = function (post, s, v) {
    var o = {}, k;
    for (k in post) { var l = L(k, s); o[k] = post[k] * (v ? l : 1 - l); }
    return norm(o);
  };
  /* Réponse oui / non. null = « je ne sais pas » (rien ne change, mais on ne repose pas la question). */
  E.answer = function (sess, s, v) {
    if (sess.asked[s]) return;
    sess.asked[s] = true;
    if (v === null || v === undefined) return;
    sess.post = E.update(sess.post, s, !!v); sess.ans.push({ s: s, v: !!v });
  };
  /* Réponse acquise sans question (fiche du corps, appareil connecté) */
  E.put = function (sess, s, v, src) {
    if (!DATA.S[s] || sess.asked[s]) return false;
    sess.asked[s] = true; sess.post = E.update(sess.post, s, !!v); sess.ans.push({ s: s, v: !!v, auto: src || true });
    return true;
  };

  /* « Qu'est-ce qui te gêne ? » : un motif = plusieurs symptômes possibles (au moins un). Vraisemblance par « OU bruité » sur les données. */
  E.MOTIFS = [
    { id: 'fievre', t: 'Fièvre, fatigue, frissons', s: ['fievre', 'frissons', 'fatigue', 'malaise'] },
    { id: 'tete', t: 'Mal à la tête, vertiges, malaise', s: ['tete', 'vertige', 'perteconn', 'confus', 'malaise'] },
    { id: 'orl', t: 'Gorge, nez, oreilles, bouche, dents', s: ['gorge', 'nez', 'oreille', 'dentmal', 'voixrauque', 'aphtes'] },
    { id: 'resp', t: 'Toux, respiration, poitrine', s: ['toux', 'souffle', 'siffle', 'poitrine', 'touxaboie'] },
    { id: 'coeur', t: 'Cœur, palpitations, tension, jambes lourdes', s: ['douleurthor', 'palpit', 'tachy', 'oedemejambes', 'hta180', 'claudication'] },
    { id: 'ventre', t: 'Ventre, digestion, transit', s: ['ventre', 'nausee', 'diarrhee', 'vomis', 'constip', 'reflux', 'sellesang', 'anal'] },
    { id: 'urine', t: 'Urine, reins, parties intimes', s: ['pipi', 'pipifreq', 'douleurflanc', 'ecoulement', 'testicule', 'demangintime', 'retention'] },
    { id: 'femme', t: 'Règles, grossesse, seins, douleurs du bassin', s: ['reglesdoul', 'reglesabond', 'cycleirr', 'saignementhors', 'douleurpelv', 'pertes', 'enceinte', 'seinsdoul'] },
    { id: 'peau', t: 'Peau, boutons, démangeaisons, cheveux, ongles', s: ['boutons', 'eruption', 'demangeaisons', 'vesicules', 'plaquessec', 'urticaire', 'cheveux', 'ongles', 'piqure'] },
    { id: 'os', t: 'Dos, articulations, muscles, os', s: ['douleurdos', 'douleurarticul', 'articgonfle', 'crampes', 'tendon', 'douleurdiffuse', 'douleurcou'] },
    { id: 'yeux', t: 'Yeux, vue', s: ['yeuxrouges', 'yeuxgratte', 'oeildouleur', 'visionbaisse', 'mouches', 'vuedouble', 'yeuxsecs'] },
    { id: 'psy', t: 'Moral, stress, sommeil, concentration', s: ['humeur', 'anxiete', 'panique', 'insomnie', 'epuisement', 'stress', 'concentr'] },
    { id: 'soif', t: 'Soif, poids qui change, chaleur ou froid anormaux', s: ['soif', 'amaigri', 'prisepoids', 'chaleurmal', 'frilosite', 'sueursnuit'] },
    { id: 'bebe', t: 'Bébé ou petit enfant qui ne va pas bien', s: ['pleurs', 'refusbib', 'regurg', 'bebeeruption', 'fievrebebe', 'bebemou'] }
  ];
  function motifL(d, m) { var q = 1, i; for (i = 0; i < m.s.length; i++) if (DATA.S[m.s[i]]) q *= 1 - L(d, m.s[i]); return Math.min(0.97, Math.max(0.03, 1 - q)); }
  E.motif = function (sess, ids) {
    if (!ids || !ids.length) return;
    var ms = E.MOTIFS.filter(function (m) { return ids.indexOf(m.id) >= 0; }), o = {}, k;
    for (k in sess.post) { var l = 0.03, i; for (i = 0; i < ms.length; i++) l = Math.max(l, motifL(k, ms[i])); o[k] = sess.post[k] * l; }
    sess.post = norm(o); sess.motifs = ids.slice();
  };

  /* Incubation : « la personne malade autour de toi, c'était il y a combien de temps ? » */
  E.BUK = [[0, 2], [2, 5], [5, 10], [10, 22], [22, 60]];
  E.BUKL = ['Moins de 2 jours', '2 à 4 jours', '5 à 9 jours', '10 à 21 jours', 'Plus de 3 semaines'];
  function Linc(d, b) { var r = DATA.D[d].inc; if (!r) return 0.2; var lo = r[0], hi = r[1] + 1, a = E.BUK[b][0], c = E.BUK[b][1]; return 0.03 + 0.85 * Math.max(0, Math.min(hi, c) - Math.max(lo, a)) / (hi - lo); }
  E.Linc = Linc;
  E.answerIncub = function (sess, b) {
    sess.asked.incub = true;
    var o = {}, k; for (k in sess.post) o[k] = sess.post[k] * Linc(k, b);
    sess.post = norm(o); sess.ans.push({ s: 'incub', b: b });
  };

  /* ---------- Choix de la meilleure question ---------- */
  function weighted(post) { var o = {}, k; for (k in post) o[k] = post[k] * (DATA.D[k].grave ? E.GRAVE_W : 1); return norm(o); }
  function candidates(sess) {
    var c = [], s, S = DATA.S;
    for (s in S) {
      if (sess.asked[s]) continue;
      var need = S[s].need;
      if (need && !sess.ans.some(function (a) { return a.s === need && a.v === true; })) continue;
      c.push(s);
    }
    if (!sess.asked.incub && sess.ans.some(function (a) { return a.s === 'contact' && a.v === true; })) c.push('incub');
    return c;
  }
  /* Matrice P(oui | maladie, symptôme) pour aller vite (construite une fois). */
  var LM = null, SIDX = null, NK = 0;
  function buildMatrix() {
    var sids = Object.keys(DATA.S), i, j; NK = KEYS.length; SIDX = {};
    LM = new Float64Array(sids.length * NK);
    for (i = 0; i < sids.length; i++) { SIDX[sids[i]] = i; for (j = 0; j < NK; j++) LM[i * NK + j] = L(KEYS[j], sids[i]); }
  }
  E.best = function (sess) {
    if (!LM) buildMatrix();
    var post = sess.post, w = weighted(post), cs = candidates(sess), i, j;
    var act = [], wa = [];
    for (j = 0; j < NK; j++) if (w[KEYS[j]] > 1e-5) { act.push(j); wa.push(w[KEYS[j]]); }
    var tot = 0; for (j = 0; j < wa.length; j++) tot += wa[j]; for (j = 0; j < wa.length; j++) wa[j] /= tot;
    var h0 = 0; for (j = 0; j < wa.length; j++) h0 -= wa[j] * Math.log(wa[j]);
    var bestS = null, g = -Infinity;
    for (i = 0; i < cs.length; i++) {
      var s = cs[i], e = 0;
      if (s === 'incub') {
        for (var b = 0; b < 5; b++) {
          var pb = 0, sy = 0;
          for (j = 0; j < act.length; j++) { var y0 = wa[j] * Linc(KEYS[act[j]], b); pb += y0; if (y0 > 0) sy += y0 * Math.log(y0); }
          if (pb > 0) e += pb * Math.log(pb) - sy;
        }
      } else {
        var base = SIDX[s] * NK, ty = 0, tn = 0, sy2 = 0, sn = 0;
        for (j = 0; j < act.length; j++) {
          var l = LM[base + act[j]], y = wa[j] * l, n = wa[j] - y;
          ty += y; tn += n;
          if (y > 0) sy2 += y * Math.log(y);
          if (n > 0) sn += n * Math.log(n);
        }
        e = (ty > 0 ? ty * Math.log(ty) : 0) - sy2 + (tn > 0 ? tn * Math.log(tn) : 0) - sn;
      }
      var gain = h0 - e;
      if (gain > g) { g = gain; bestS = s; }
    }
    return { s: bestS, g: g / Math.log(NK) };
  };
  E.top = function (sess, n) {
    var p = sess.post; return Object.keys(p).sort(function (a, b) { return p[b] - p[a]; }).slice(0, n);
  };
  /* Classement montré à la personne : « Autre chose » n'est jamais une piste, on affiche à part la probabilité qu'aucune ne convienne. */
  E.rank = function (sess, n) {
    var p = sess.post; return Object.keys(p).filter(function (k) { return k !== 'autre'; }).sort(function (a, b) { return p[b] - p[a]; }).slice(0, n);
  };
  /* Faut-il s'arrêter ? */
  E.done = function (sess, b) {
    var asked = sess.ans.filter(function (a) { return !a.auto; }).length, t = E.top(sess, 1)[0], pt = sess.post[t];
    b = b || E.best(sess);
    if (!b.s) return true;
    if (asked >= E.MAX_QUESTIONS) return true;
    if (asked < E.MIN_QUESTIONS) return false;
    if (pt >= E.STOP_CONF) return true;
    if (asked >= 9 && pt >= E.STOP_CONF_LATE) return true;
    return b.g < E.MIN_GAIN;
  };

  /* ---------- Mesures d'un appareil / saisies : elles répondent toutes seules à certaines questions ---------- */
  var RULE = /^(temp|fc|fr|spo2|sys|dia|imc|pas|sommeil)(>=|<=|>|<)(\d+(?:\.\d+)?)$/;
  E.applyMeasures = function (sess, m) {
    var n = 0, s;
    if (!m) return 0;
    sess.mesures = m;
    for (s in DATA.S) {
      var r = DATA.S[s].auto; if (!r) continue;
      var x = RULE.exec(r); if (!x) continue;
      var val = m[x[1]]; if (val === undefined || val === null || val === '' || isNaN(+val)) continue;
      val = +val; var th = +x[3], op = x[2], ok;
      ok = op === '>=' ? val >= th : op === '>' ? val > th : op === '<=' ? val <= th : val < th;
      var clearlyNo = (op === '>=' || op === '>') ? val < th * 0.97 : val > th * 1.03;
      if (ok) { if (E.put(sess, s, true, 'mesure')) n++; }
      else if (clearlyNo) { if (E.put(sess, s, false, 'mesure')) n++; }
    }
    return n;
  };

  /* ---------- Résultat ---------- */
  var URG_ORDER = { domicile: 0, normal: 1, rapide: 2, urgences: 3, '15': 4 };
  E.URG_TXT = { domicile: 'Soins à la maison', normal: 'Rendez-vous chez le médecin', rapide: 'Médecin sous 24 à 48 heures', urgences: 'Urgences aujourd\'hui', '15': 'Appeler le 15 tout de suite' };
  E.result = function (sess) {
    var post = sess.post, ids = E.rank(sess, 5), main = ids[0];
    var worst = 'domicile', alerts = [], k;
    for (k in post) {
      var d = DATA.D[k];
      if (d.grave && k !== main && post[k] >= 0.05) alerts.push(k);
      if (post[k] >= (d.grave ? 0.08 : 0.25) && URG_ORDER[d.urg] > URG_ORDER[worst]) worst = d.urg;
    }
    alerts.sort(function (a, b) { return post[b] - post[a]; });
    return { ids: ids, main: main, p: post[main], pAutre: post.autre || 0, alerts: alerts.slice(0, 4), urgence: worst, nq: sess.ans.length };
  };
  /* Indices qui ont compté pour la piste principale (rapport de vraisemblance) */
  E.evidence = function (sess, d) {
    function la(dd, a) { return a.s === 'incub' ? Linc(dd, a.b) : (a.v ? L(dd, a.s) : 1 - L(dd, a.s)); }
    return sess.ans.map(function (a) {
      var o = 0, t = 0, k;
      for (k in sess.post) { if (k === d) continue; o += sess.post[k] * la(k, a); t += sess.post[k]; }
      o = t > 0 ? o / t : 1;
      return { a: a, lr: la(d, a) / Math.max(o, 1e-6) };
    }).filter(function (e) { return e.lr > 1.3; }).sort(function (x, y) { return y.lr - x.lr; }).slice(0, 4);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.MBE = E;
})(typeof window !== 'undefined' ? window : globalThis);
