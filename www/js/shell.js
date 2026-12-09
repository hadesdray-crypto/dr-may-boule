/* Dr May-Boule - panneau « Réglages et informations » : routeur, pages, bouton retour, démarrage. */
(function () {
  'use strict';
  var T = window.T, LG = window.MB_LEGAL_CFG || {}, LGT = window.MB_LEGAL;
  T.cur = { path: '', root: true }; T.query = {};
  var ROOT = /^\/(reglages|aide|apropos)$/;

  function link(h, t, s) { return '<a class="link" href="' + h + '"><b>' + T.esc(t) + '</b>' + (s ? '<span class="small muted">' + T.esc(s) + '</span>' : '') + '</a>'; }
  function parseHash() {
    var h = (location.hash || '').replace(/^#/, '') || '/reglages';
    var i = h.indexOf('?'); if (i >= 0) h = h.slice(0, i); if (h.charAt(0) !== '/') h = '/' + h;
    return h;
  }
  function errorPage() { return { title: 'Dr May-Boule', html: '<div class="card"><h2>Oups</h2><p>Cette page n\'a pas pu s\'afficher. Tout est conservé.</p><button class="btn primary block" data-act="shellclose">Retour au cabinet</button></div>' }; }
  T.render = function (keep) {
    var sh = document.getElementById('tshell'), view = document.getElementById('tview'); if (!sh || !sh.classList.contains('on')) return;
    var top = view.scrollTop, path = parseHash(), r = null, m, i, res;
    for (i = 0; i < T.routes.length; i++) { m = T.routes[i].re.exec(path); if (m) { r = T.routes[i]; break; } }
    if (!r) { path = '/reglages'; r = T.routes.filter(function (x) { return x.re.test('/reglages'); })[0]; m = r.re.exec(path); }
    try { res = r.fn(m); } catch (e) { if (window.console) console.error(e); res = errorPage(); }
    T.cur = { path: path, root: !!r.root || ROOT.test(path) };
    view.innerHTML = res.html;
    document.getElementById('ttitle').textContent = res.title || 'Dr May-Boule';
    view.scrollTop = keep ? top : 0;
    if (res.after) { try { res.after(); } catch (e) {} }
  };
  T.openShell = function (path) {
    var sh = document.getElementById('tshell'); sh.classList.add('on');
    if (path) location.hash = '#' + path; else if (!location.hash) location.hash = '#/reglages';
    T.render();
  };
  T.closeShell = function () {
    var sh = document.getElementById('tshell'); if (!sh) return;
    sh.classList.remove('on'); try { T.voice.stop(); } catch (e) {}
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  };
  window.addEventListener('hashchange', function () { try { T.voice.stop(); } catch (e) {} T.render(); });
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null; if (!el) return;
    var fn = T.act[el.getAttribute('data-act')]; if (el.tagName === 'BUTTON' && el.disabled) return;
    if (fn) { try { fn(el, e); } catch (err) { if (window.console) console.error(err); T.toast('Une action n\'a pas pu se faire. Réessayez.'); } }
  });
  document.addEventListener('input', function (e) {
    var el = e.target.closest ? e.target.closest('[data-input]') : null; if (!el) return;
    var fn = T.input[el.getAttribute('data-input')]; if (fn) { try { fn(el, e); } catch (err) {} }
  });
  T.act.back = function () { if (T.cur.root) T.closeShell(); else if (history.length > 1) history.back(); else location.hash = '#/reglages'; };
  T.act.shellclose = function () { T.closeShell(); };
  T.act.shellopen = function (el) { T.openShell(el.getAttribute('data-path') || '/reglages'); };

  /* ---------- Pages ---------- */
  function seg(act, items, cur) { return '<div class="chips">' + items.map(function (i) { return '<button class="chip' + (String(cur) === String(i[0]) ? ' on' : '') + '" data-act="' + act + '" data-val="' + i[0] + '" aria-pressed="' + (String(cur) === String(i[0])) + '">' + T.esc(i[1]) + '</button>'; }).join('') + '</div>'; }
  T.route(/^\/reglages$/, 'r', function () {
    var s = T.set(), h = '';
    h += '<div class="card"><h2>Taille du texte</h2>' + seg('setscale', [[1, 'Normal'], [1.2, 'Grand'], [1.4, 'Très grand'], [2, 'Énorme']], s.scale) + '<p class="muted small">Le texte suit aussi la taille réglée dans votre téléphone.</p></div>';
    h += '<div class="card"><h2>Apparence</h2><p class="muted small">Le style d\'origine est « Nuit et or ». Les autres sont facultatifs.</p>' + seg('settheme', [['nuit', 'Nuit et or'], ['clair', 'Clair'], ['contraste', 'Contraste fort']], s.theme) + '</div>';
    h += '<div class="card"><h2>Voix</h2>' + link('#/voix', 'Choisir la voix', 'Fille ou garçon, avec ou sans connexion, grave ou aiguë, vitesse') + seg('voiceon', [['1', 'Voix activée'], ['0', 'Voix coupée']], s.voiceOn ? '1' : '0') + '</div>';
    h += '<div class="card"><h2>Appareils connectés</h2>' + link('#/appareils', 'Montre, bague, objet de sport', 'Pour affiner les pistes avec ton pouls, ton souffle, ton sommeil…') + '</div>';
    h += '<div class="card"><h2>Aide et informations</h2>' + link('#/aide', 'Comment ça marche') + link('#/aide-installation', 'Si l\'installation ou l\'appli est bloquée', 'Samsung, Play Protect, économie de batterie') + link('#/maj', 'Mises à jour', 'Rechercher une nouvelle version') + link('#/licence', 'Licence', T.licence.valid ? 'Activée' : 'Activation') + link('#/legal/mentions', 'Mentions légales') + link('#/legal/cgu', 'Conditions d\'utilisation') + link('#/legal/confidentialite', 'Politique de confidentialité') + link('#/apropos', 'À propos') + '</div>';
    h += '<div class="card"><h2>Mes données</h2><p class="muted small">Tes fiches patient et tes réglages restent uniquement sur ce téléphone.</p><button class="btn danger" data-act="resetdata">Tout effacer de ce téléphone</button></div>';
    return { title: 'Réglages', html: h };
  }, true);
  T.act.setscale = function (el) { T.set().scale = parseFloat(el.getAttribute('data-val')) || 1; T.store.save(); T.applyDisplay(); T.render(true); };
  T.act.settheme = function (el) { T.set().theme = el.getAttribute('data-val'); T.store.save(); T.applyDisplay(); T.render(true); };
  T.act.voiceon = function (el) { T.set().voiceOn = el.getAttribute('data-val') === '1'; if (!T.set().voiceOn) T.voice.stop(); T.store.save(); T.render(true); };
  T.act.resetdata = function () {
    T.confirm('Tout effacer ?', 'Les fiches patient, les mesures et les réglages seront effacés de ce téléphone. C\'est définitif.', 'Tout effacer', function () {
      try { localStorage.clear(); } catch (e) {} try { sessionStorage.clear(); } catch (e) {} T.toast('Données effacées.'); setTimeout(function () { location.reload(); }, 600);
    }, true);
  };
  T.route(/^\/voix$/, 'r', function () {
    var V = T.voice, h = '<div class="card"><h2>Voix</h2>';
    if (!V.available()) h += '<div class="notice warn">Aucune voix trouvée sur ce téléphone. Dans les réglages Android, cherchez « Synthèse vocale » et installez « Synthèse vocale Google » avec le français.</div>';
    else if (V.voices.length) h += '<p class="muted small">Fais défiler : la voix au centre se fait entendre.</p><div id="vw-box"></div><div class="notice"><b>Libérer de la place :</b> les voix sont stockées par Android. Réglages du téléphone, « Synthèse vocale », roue dentée du moteur Google, « Installer les données vocales ».</div>';
    else h += '<p>La voix par défaut du téléphone sera utilisée.</p><button class="btn primary block" data-act="voicetest">Écouter un exemple</button>';
    return { title: 'Voix', html: h + '</div>', after: function () { T.voiceWheel(document.getElementById('vw-box')); } };
  });
  T.act.voicetest = function () { T.voice.speak('Bonjour, voici ma voix. Le docteur est grincheux, mais il vous écoute.'); };

  function sec(t, items) { return '<div class="card"><h3>' + T.esc(t) + '</h3><ol class="steps">' + T.list(items) + '</ol></div>'; }
  T.route(/^\/aide$/, 'r', function () {
    return { title: 'Comment ça marche', html: '<div class="hero"><h2>Comment ça marche</h2><p>Quelques minutes pour tout comprendre.</p></div>' +
      sec('Une consultation', ['Touche « Entrer dans le cabinet », puis crée ou choisis ton patient.', 'Coche les signes d\'alerte s\'il y en a. Sinon, dis si tu es malade ou blessé.', 'Choisis ce qui te gêne, puis réponds par oui, non ou je ne sais pas.', 'Le docteur propose des pistes classées, le degré d\'urgence et ce qu\'il ne faut pas rater.']) +
      sec('Rendre les pistes plus précises', ['Renseigne l\'âge, la taille, le poids, les antécédents et la famille.', 'Remplis la fiche du corps (zones douloureuses) et les mesures : température, pouls, souffle, tension.', 'Connecte une montre ou une bague : les mesures répondent toutes seules à certaines questions.']) +
      sec('Important', ['Ce n\'est qu\'un avis : l\'appli ne pose aucun diagnostic.', 'Urgence : 15 (SAMU) ou 112. Détresse morale : 3114.', 'Les pourcentages sont des estimations, pas des garanties.']) +
      '<div class="card"><h3>Sans internet</h3><p>Tout marche sans connexion. Seules les mises à jour demandent internet.</p><a class="btn block" href="#/aide-installation">Si l\'installation ou l\'appli est bloquée</a></div>' };
  }, true);
  T.route(/^\/aide-installation$/, 'r', function () {
    return { title: 'Si ça bloque', html: '<div class="notice">Les noms des menus varient un peu selon la marque et la version d\'Android.</div>' +
      sec('Samsung : « Auto Blocker » empêche l\'installation', ['Ouvre « Paramètres », puis « Sécurité et confidentialité ».', 'Touche « Auto Blocker ».', 'Désactive le blocage des installations de sources non autorisées (ou coupe Auto Blocker le temps de l\'installation).', 'Installe l\'application, puis tu peux tout réactiver.']) +
      sec('Play Protect affiche un avertissement', ['Quand le message apparaît, touche « Détails » (ou « Plus de détails »).', 'Touche « Installer quand même ».', 'Si besoin : Play Store, ton profil, « Play Protect », l\'engrenage, puis désactive « Analyser les applications avec Play Protect » le temps de l\'installation.']) +
      sec('Samsung : mise en veille de l\'application', ['Ouvre « Paramètres », puis « Batterie ».', 'Touche « Limites d\'utilisation en arrière-plan ».', 'Touche « Applications jamais en veille » et ajoute Dr May-Boule.']) +
      sec('Xiaomi : économie de batterie', ['Ouvre « Paramètres », « Applications », « Gérer les applications ».', 'Touche Dr May-Boule, puis « Économiseur de batterie ».', 'Choisis « Aucune restriction ».']) +
      sec('Honor : lancement des applications', ['Ouvre « Paramètres », puis « Batterie ».', 'Touche « Lancement d\'applications », puis Dr May-Boule.', 'Choisis « Gérer manuellement » et laisse tout activé.']) +
      sec('Appareil non compatible', ['Il faut Android 8 ou plus (Android 11 à 16 testés).', 'Mets à jour « Android System WebView » et « Google Chrome » depuis le Play Store.', 'Ferme complètement l\'application, puis rouvre-la.']) };
  });
  T.route(/^\/legal\/(mentions|cgu|confidentialite)$/, 'r', function (m) {
    var t = { mentions: 'Mentions légales', cgu: 'Conditions d\'utilisation', confidentialite: 'Confidentialité' }[m[1]];
    return { title: t, html: '<div class="card">' + LGT[m[1]](LG) + '</div>' };
  });
  T.route(/^\/apropos$/, 'r', function () {
    var n = Object.keys(window.MB_DATA.D).filter(function (k) { return k !== 'autre'; }).length;
    return { title: 'À propos', html: '<div class="card"><h2>Dr May-Boule</h2><p>Un docteur grincheux qui raisonne avec les probabilités. Application d\'information et d\'orientation, pas un dispositif médical.</p><dl class="kv"><dt>Version</dt><dd>' + T.esc(T.cfg.VERSION_WEB) + '</dd><dt>Pistes connues</dt><dd>' + n + ' maladies et problèmes de santé</dd><dt>Précision</dt><dd>estimée sur des cas de test écrits à la main, pas sur de vrais patients ; aucun taux n\'est garanti</dd></dl></div>' };
  }, true);

  /* ---------- Bouton retour Android ---------- */
  var BACK = { 's-perso': 's-menu', 's-entree': 's-menu', 's-hall': 's-menu', 's-choix': 's-hall', 's-porte': 's-hall', 's-cabinet': 's-hall', 's-tableau': 's-cabinet', 's-ordi': 's-hall', 's-fiche': 's-cabinet' };
  T.onBack = function () {
    var top = T.modalStack[T.modalStack.length - 1];
    if (top) { if (top.o.dismissable === false) return; top.close(); return; }
    var sh = document.getElementById('tshell');
    if (sh && sh.classList.contains('on')) { T.act.back(); return; }
    var c = document.getElementById('consent'); if (c && !c.hidden) return;
    var cur = window.MB_CUR ? window.MB_CUR() : 's-menu';
    if (BACK[cur] && window.MB_GO) { window.MB_GO(BACK[cur]); return; }
    T.modal({
      title: 'Quitter l\'application ?',
      html: '<p>Tu veux fermer Dr May-Boule ?</p>',
      buttons: [{ label: 'Rester' }, { label: 'Quitter', primary: true, onClick: function () { T.native.exitApp(); } }]
    });
  };

  /* ---------- Démarrage ---------- */
  function boot() {
    var inc = document.getElementById('incompat');
    if (window.__MB_INCOMPAT) { if (inc) inc.hidden = false; document.getElementById('app').hidden = true; T.native.hideSplash(); window.__MB_STARTED = true; return; }
    T.store.init().then(function () { return T.licence.init().catch(function () {}); }).then(function () {
      T.applyDisplay(); T.native.info(); T.native.checkOnline();
      return T.updater.boot().catch(function () {});
    }).then(function () {
      T.native.hideSplash(); window.__MB_STARTED = true;
      T.voice.init();
      T.native.onBack(T.onBack);
      T.native.onResume(function () { T.native.checkOnline(); });
      setTimeout(function () { T.updater.markHealthy(); }, 3000);
      setTimeout(function () { T.updater.autoCheck(); }, 2500);
      var b = document.getElementById('b-menu'); if (b) b.onclick = function () { T.openShell('/reglages'); };
      var c = document.getElementById('t-close'); if (c) c.onclick = function () { T.closeShell(); };
      var bk = document.getElementById('t-back'); if (bk) bk.onclick = function () { T.act.back(); };
      if (T.licence.blocked()) T.openShell('/licence');
    }).catch(function (e) { if (window.console) console.error(e); window.__MB_STARTED = true; T.native.hideSplash(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
