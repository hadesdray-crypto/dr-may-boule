const fs=require('fs');let s=fs.readFileSync('www/js/licence.js','utf8');
s=s.replace("  Lc.activate = function (code) {\n    return Lc.verify(code)",`  /* Mode serveur : la future appli de vente (POST /api/activate et /api/verify, identifiant d'appareil aléatoire, jeton valable 7 jours hors connexion). */
  function devId() { var s = T.store.s; if (!s.installId) { s.installId = T.uid() + T.uid(); T.store.save(); } return s.installId; }
  function post(path, body) {
    var base = String(T.cfg.LICENCE_SERVER_URL || '').replace(/\\/+$/, ''); if (!base) return Promise.reject(new Error('non_configure'));
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
    return fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(to); return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); }, function (e) { clearTimeout(to); throw e; });
  }
  Lc.serverActivate = function (code) {
    return post('/api/activate', { code: cleanCode(code), device_id: devId(), app: T.cfg.APP_ID }).then(function (r) {
      if (r.ok && (r.j.ok !== false) && (r.j.valid !== false)) {
        T.store.s.licence = { code: cleanCode(code), server: true, token: r.j.token || '', checked: Date.now(), at: Date.now() }; T.store.save();
        Lc.valid = true; Lc.info = { id: r.j.id || '' }; return { ok: true, payload: Lc.info };
      }
      return { ok: false, reason: r.j && r.j.reason === 'revoked' ? 'revoque' : 'signature' };
    }, function () { return { ok: false, reason: 'erreur' }; });
  };
  Lc.activate = function (code) {
    if (T.cfg.LICENCE_SERVER_URL && cleanCode(code).split('.').length !== 3) return Lc.serverActivate(code);
    return Lc.verify(code)`);
s=s.replace("    if (!l || !l.code) return Promise.resolve();\n","    if (!l || !l.code) return Promise.resolve();\n    if (l.server) {\n      var fresh = Date.now() - (l.checked || 0) < 7 * 864e5;\n      return post('/api/verify', { code: l.code, device_id: devId(), token: l.token }).then(function (r) {\n        if (r.ok && r.j.ok !== false && r.j.valid !== false) { l.checked = Date.now(); T.store.save(); Lc.valid = true; } else Lc.valid = false;\n      }, function () { Lc.valid = fresh; }).then(function () { Lc.info = Lc.valid ? { id: l.id || '' } : null; });\n    }\n");
fs.writeFileSync('www/js/licence.js',s);
