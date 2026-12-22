/* Dr May-Boule - appareils connectés. Lecture seule. Solutions en cascade :
   1) Health Connect (montres, bagues, applis de sport) 2) Bluetooth pouls 3) import d'un fichier CSV/JSON 4) saisie à la main. */
(function () {
  'use strict';
  var T = window.T, N = T.native, Dv = T.devices = {};
  function st() { var s = T.store.s; if (!s.devices) s.devices = {}; return s.devices; }
  function api() { return window.MB_API || null; }
  function dayStart() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); }
  function daysAgo(n) { return new Date(Date.now() - n * 864e5).toISOString(); }
  var READ = ['heartRate', 'restingHeartRate', 'respiratoryRate', 'oxygenSaturation', 'bodyTemperature', 'bloodPressure', 'steps', 'sleep', 'weight', 'height'];

  Dv.hcAvailable = function () { var H = N.P.Health; if (!H) return Promise.resolve(false); return H.isAvailable().then(function (r) { return !!(r && r.available); }, function () { return false; }); };
  Dv.hcSync = function () {
    var H = N.P.Health, A = api(); if (!H || !A) return Promise.reject(new Error('non_dispo'));
    var out = [], vit = {}, now = Date.now(), body = {};
    function rd(type, limit, days) { return H.readSamples({ dataType: type, startDate: daysAgo(days || 7), endDate: new Date().toISOString(), limit: limit || 50, ascending: false }).then(function (r) { return (r && r.samples) || []; }, function () { return []; }); }
    return H.requestAuthorization({ read: READ }).then(function () {
      return Promise.all(READ.map(function (t) { return rd(t, t === 'steps' || t === 'sleep' ? 200 : 40, t === 'weight' || t === 'height' ? 365 : 7).then(function (s) { return [t, s]; }); }));
    }).then(function (all) {
      var m = {}; all.forEach(function (x) { m[x[0]] = x[1]; });
      function ts(s) { return Date.parse(s.endDate || s.startDate) || now; }
      function add(t, v, d) { if (isFinite(v)) out.push({ t: t, v: Math.round(v * 100) / 100, d: d, src: 'Health Connect', dev: 'watch' }); }
      (m.heartRate || []).slice(0, 30).forEach(function (s) { add('fc', s.value, ts(s)); });
      (m.restingHeartRate || []).slice(0, 7).forEach(function (s) { add('fc', s.value, ts(s)); });
      (m.oxygenSaturation || []).slice(0, 10).forEach(function (s) { add('spo2', s.value <= 1 ? s.value * 100 : s.value, ts(s)); });
      (m.bodyTemperature || []).slice(0, 10).forEach(function (s) { add('temp', s.unit === 'fahrenheit' ? (s.value - 32) / 1.8 : s.value, ts(s)); });
      var byDay = {}; (m.steps || []).forEach(function (s) { var k = new Date(ts(s)).toDateString(); byDay[k] = (byDay[k] || 0) + s.value; });
      Object.keys(byDay).forEach(function (k) { add('pas', byDay[k], Date.parse(k) + 12 * 36e5); });
      var sl = {}; (m.sleep || []).forEach(function (s) { if (s.sleepState && s.sleepState !== 'asleep' && s.sleepState !== 'deep' && s.sleepState !== 'rem' && s.sleepState !== 'light') return; var k = new Date(ts(s)).toDateString(); sl[k] = (sl[k] || 0) + Math.max(0, (Date.parse(s.endDate) - Date.parse(s.startDate)) / 36e5); });
      Object.keys(sl).forEach(function (k) { if (sl[k] > 0.5 && sl[k] < 20) add('som', sl[k], Date.parse(k) + 12 * 36e5); });
      if (m.weight && m.weight[0]) { add('poids', m.weight[0].value, ts(m.weight[0])); body.poids = m.weight[0].value; }
      if (m.height && m.height[0]) body.taille = m.height[0].unit === 'meter' ? m.height[0].value * 100 : m.height[0].value;
      var lr = m.respiratoryRate && m.respiratoryRate[0]; if (lr) vit.fr = lr.value;
      var bp = (m.bloodPressure || [])[0]; if (bp) { vit.sys = bp.systolic; vit.dia = bp.diastolic; }
      var hr = (m.heartRate || [])[0] || (m.restingHeartRate || [])[0]; if (hr) vit.fc = hr.value;
      var ox = (m.oxygenSaturation || [])[0]; if (ox) vit.spo2 = ox.value <= 1 ? ox.value * 100 : ox.value;
      var bt = (m.bodyTemperature || [])[0]; if (bt) vit.temp = bt.unit === 'fahrenheit' ? (bt.value - 32) / 1.8 : bt.value;
      A.add(out); Object.keys(vit).forEach(function (k) { A.setVit(k, vit[k]); });
      if (body.poids || body.taille) A.setBody(body);
      st().hcLast = Date.now(); T.store.save();
      return out.length + Object.keys(vit).length;
    });
  };

  /* Bluetooth : service standard « pouls » (0x180D / 0x2A37), pris une quinzaine de secondes puis moyenné */
  Dv.bleHeart = function () {
    var B = N.P.BLE, A = api(); if (!B || !A) return Promise.reject(new Error('non_dispo'));
    var vals = [], devId = null;
    function hr(dv) { var f = dv.getUint8(0); return (f & 1) ? dv.getUint16(1, true) : dv.getUint8(1); }
    return B.initialize().then(function () { return B.requestDevice({ services: ['0000180d-0000-1000-8000-00805f9b34fb'] }); }).then(function (d) {
      devId = d.deviceId; return B.connect(devId);
    }).then(function () {
      return B.startNotifications(devId, '0000180d-0000-1000-8000-00805f9b34fb', '00002a37-0000-1000-8000-00805f9b34fb', function (v) { try { vals.push(hr(v)); } catch (e) {} });
    }).then(function () { return new Promise(function (r) { setTimeout(r, 15000); }); }).then(function () {
      return B.stopNotifications(devId, '0000180d-0000-1000-8000-00805f9b34fb', '00002a37-0000-1000-8000-00805f9b34fb').catch(function () {});
    }).then(function () { return B.disconnect(devId).catch(function () {}); }).then(function () {
      vals = vals.filter(function (x) { return x > 25 && x < 230; });
      if (!vals.length) throw new Error('aucune_mesure');
      var avg = Math.round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length);
      A.add([{ t: 'fc', v: avg, d: Date.now(), src: 'Bluetooth', dev: 'watch' }]); A.setVit('fc', avg); st().bleLast = Date.now(); T.store.save(); return avg;
    });
  };

  T.route(/^\/appareils$/, 'r', function () {
    var s = st(), A = api(), has = !!(A && A.patient().id);
    var h = '<div class="hero"><h2>Appareils connectés</h2><p>Plus le docteur connaît ton cœur, ton souffle et ton sommeil, plus ses pistes sont précises.</p></div>';
    if (!has) h += '<div class="notice warn">Crée d\'abord ton patient (écran « Mon patient »). Les mesures sont rangées dans sa fiche.</div>';
    h += '<div class="card"><h3>1. Montre, bague, objets de sport (Health Connect)</h3><p class="small">Android rassemble les mesures de ta montre ou de ta bague dans « Health Connect ». L\'appli <b>lit seulement</b> : pouls, souffle, oxygène, tension, température, sommeil, pas, poids, taille. Rien n\'est écrit, rien n\'est envoyé.</p><p class="small muted">' + (s.hcLast ? 'Dernière lecture : ' + new Date(s.hcLast).toLocaleString('fr-FR') : 'Jamais lu.') + '</p><div id="hc-msg"></div><button class="btn primary block" data-act="hcgo"' + (has ? '' : ' disabled') + '>Lire mes mesures</button></div>';
    h += '<div class="card"><h3>2. Bluetooth : pouls en direct</h3><p class="small">Pour une ceinture, une montre ou une bague qui envoie le pouls en Bluetooth : active-la, touche le bouton, choisis-la dans la liste. La mesure dure environ 15 secondes.</p><div id="ble-msg"></div><button class="btn block" data-act="blego"' + (has ? '' : ' disabled') + '>Mesurer mon pouls</button></div>';
    h += '<div class="card"><h3>3. Importer un fichier</h3><p class="small">Fichier exporté d\'une appli de sport (CSV ou JSON) : pouls, pas, sommeil, oxygène, température, poids.</p><div id="imp-msg"></div><button class="btn block" data-act="impgo"' + (has ? '' : ' disabled') + '>Choisir un fichier</button><input type="file" id="imp-file" accept=".csv,.json,.txt,text/csv,application/json,text/plain" hidden></div>';
    h += '<div class="card"><h3>4. Saisir à la main</h3><p class="small">Dans le cabinet : « Fiche clinique », onglet « Mesures ». Thermomètre, tensiomètre, oxymètre : tout se tape à la main.</p></div>';
    h += '<div class="card"><h3>Effacer</h3><p class="small muted">Supprime les mesures copiées depuis un appareil pour le patient en cours. Tu peux aussi retirer l\'autorisation dans les réglages de Health Connect.</p><button class="btn danger" data-act="devclear"' + (has ? '' : ' disabled') + '>Effacer les mesures copiées</button></div>';
    return { title: 'Appareils connectés', html: h, after: function () {
      var f = document.getElementById('imp-file'); if (f) f.onchange = function () {
        var file = f.files && f.files[0], box = document.getElementById('imp-msg'); if (!file) return;
        var r = new FileReader(); r.onload = function () { var n = api().importText(String(r.result), file.name); box.innerHTML = n < 0 ? '<div class="notice bad">Ce fichier n\'a pas pu être lu.</div>' : n === 0 ? '<div class="notice warn">Aucune mesure reconnue dans ce fichier.</div>' : '<div class="notice ok">' + n + ' mesure' + (n > 1 ? 's' : '') + ' ajoutée' + (n > 1 ? 's' : '') + '.</div>'; };
        r.onerror = function () { box.innerHTML = '<div class="notice bad">Ce fichier n\'a pas pu être lu.</div>'; }; r.readAsText(file);
      };
    } };
  });
  function msg(id, cls, t) { var b = document.getElementById(id); if (b) b.innerHTML = '<div class="notice ' + cls + '">' + T.esc(t) + '</div>'; }
  T.act.hcgo = function () {
    if (!N.isNative || !N.P.Health) return msg('hc-msg', 'warn', 'Health Connect n\'existe que dans l\'application installée sur un téléphone Android (version 9 ou plus). Utilise l\'import de fichier ou la saisie à la main.');
    msg('hc-msg', '', 'Lecture en cours…');
    Dv.hcAvailable().then(function (ok) {
      if (!ok) return msg('hc-msg', 'warn', 'Health Connect n\'est pas prêt sur ce téléphone. Installe ou mets à jour « Health Connect » depuis le Play Store, puis réessaie.');
      return Dv.hcSync().then(function (n) { msg('hc-msg', n ? 'ok' : 'warn', n ? n + ' mesure(s) lue(s). Le docteur les utilisera pour répondre tout seul à certaines questions.' : 'Aucune mesure trouvée. Vérifie que ta montre est bien reliée à Health Connect et que tu as accepté les autorisations.'); });
    }).catch(function (e) { msg('hc-msg', 'bad', 'La lecture a échoué. Vérifie les autorisations de Health Connect puis réessaie.'); });
  };
  T.act.blego = function () {
    if (!N.isNative || !N.P.BLE) return msg('ble-msg', 'warn', 'Le Bluetooth fonctionne dans l\'application installée sur le téléphone. Utilise l\'import de fichier ou la saisie à la main.');
    msg('ble-msg', '', 'Choisis ton appareil dans la liste, puis ne bouge pas pendant 15 secondes…');
    Dv.bleHeart().then(function (v) { msg('ble-msg', 'ok', 'Pouls mesuré : ' + v + ' battements par minute.'); }, function (e) { msg('ble-msg', 'bad', e && e.message === 'aucune_mesure' ? 'Aucune mesure reçue. Vérifie que l\'appareil envoie bien le pouls en Bluetooth.' : 'La connexion a échoué. Active le Bluetooth et la localisation, puis réessaie.'); });
  };
  T.act.impgo = function () { var f = document.getElementById('imp-file'); if (f) f.click(); };
  T.act.devclear = function () {
    T.confirm('Effacer les mesures copiées ?', 'Les mesures venues d\'un appareil ou d\'un fichier seront supprimées pour ce patient.', 'Effacer', function () { api().clearData(); T.toast('Mesures effacées.'); }, true);
  };
})();
