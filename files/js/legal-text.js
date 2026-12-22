/* Dr May-Boule - textes légaux (mentions légales, conditions d'utilisation, confidentialité).
   Texte seul, sans dépendance : utilisé par l'écran « Informations légales » ET par privacypolicy.html (exigée par Health Connect).
   Les informations de l'éditeur ne sont PAS écrites ici : elles viennent de legal-config.js (encadrés « À COMPLÉTER »). */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f(v) { return /\[À COMPLÉTER/.test(v || '') ? '<div class="todo">' + esc(v) + '</div>' : esc(v); }
  function line(l, v) { return '<p><b>' + esc(l) + ' :</b> ' + f(v) + '</p>'; }
  var NOM = 'Dr May-Boule';

  window.MB_LEGAL = {
    mentions: function (LG) {
      return '<div class="legal"><h2>Mentions légales</h2><h3>Éditeur de l\'application</h3>' +
        line('Nom ou raison sociale', LG.editeurNom) + line('Statut', LG.editeurStatut) + line('SIRET', LG.siret) + line('Adresse', LG.adresse) +
        line('Contact', LG.contact) + line('Directeur de la publication', LG.directeurPublication) + line('TVA', LG.tva) +
        '<h3>Distribution et hébergement</h3><p>L\'application s\'installe sur votre téléphone et fonctionne hors connexion. Les mises à jour sont distribuées par GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.</p>' +
        '<h3>Nature de l\'application</h3><p>' + NOM + ' est une application d\'<b>information et d\'orientation</b> à but éducatif. Ce n\'est <b>pas un dispositif médical</b>, elle ne pose <b>aucun diagnostic</b> et ne remplace jamais un professionnel de santé.</p>' +
        '<h3>Propriété intellectuelle</h3><p>L\'application, ses textes, son code, ses personnages et son identité visuelle sont protégés. Toute copie, revente ou diffusion sans accord écrit de l\'éditeur est interdite.</p>' +
        '<h3>Médiation de la consommation</h3>' + f(LG.mediation) +
        '<p class="small muted">Dernière mise à jour : ' + f(LG.dateMiseAJour) + '</p></div>';
    },
    cgu: function (LG) {
      return '<div class="legal"><h2>Conditions d\'utilisation</h2>' +
        '<h3>1. Objet</h3><p>' + NOM + ' est un docteur imaginaire qui pose des questions et classe des <b>pistes possibles</b> à partir des réponses données, d\'un profil (âge, sexe, taille, poids, antécédents) et, si vous le décidez, de mesures saisies ou importées d\'un appareil connecté. L\'application informe et oriente. Elle <b>ne pose pas de diagnostic</b>.</p>' +
        '<h3>2. Aucun avis médical — urgences</h3><p>Les résultats sont des <b>estimations statistiques</b>. Leur exactitude n\'a pas été validée par une étude clinique et <b>aucun taux de réussite n\'est garanti</b>. L\'application ne peut ni examiner, ni palper, ni écouter, ni analyser : seul un professionnel de santé le peut. Ne retardez jamais une consultation à cause de cette application. <b>En cas de doute ou d\'urgence, appelez le 15 (SAMU) ou le 112.</b></p>' +
        '<h3>3. Licence d\'utilisation</h3><p>L\'éditeur vous accorde un droit d\'usage personnel, non exclusif et non transmissible. Il est interdit de copier, revendre, modifier l\'application ou partager votre code d\'activation.</p>' +
        '<h3>4. Prix et paiement</h3>' + line('Prix de la licence', LG.prix) + '<p>Le paiement est réalisé via un prestataire tiers (PayPal). Après paiement, un code d\'activation vous est remis.</p>' +
        '<h3>5. Mineurs</h3><p>L\'application peut être utilisée par un enfant <b>sous la responsabilité et en présence d\'un adulte</b>. Avant 15 ans, l\'accord d\'un parent ou du responsable légal est nécessaire pour saisir des informations de santé.</p>' +
        '<h3>6. Appareils connectés</h3><p>La connexion d\'une montre, d\'une bague ou d\'un autre appareil est facultative. Les mesures de ces appareils sont indicatives et peuvent être imprécises : elles ne remplacent pas un appareil médical.</p>' +
        '<h3>7. Mises à jour</h3><p>L\'éditeur peut publier des mises à jour (corrections, nouvelles maladies, améliorations). L\'application vous les propose et vous les validez vous-même.</p>' +
        '<h3>8. Disponibilité</h3><p>L\'application fonctionne hors connexion. Les mises à jour demandent internet et dépendent de services tiers pouvant être indisponibles.</p>' +
        '<h3>9. Responsabilité</h3><p>Dans les limites permises par la loi, l\'éditeur ne peut être tenu responsable des décisions prises à partir des informations de l\'application. Les droits légaux du consommateur restent applicables.</p>' +
        '<h3>10. Droit de rétractation et remboursement</h3>' + f(LG.remboursement) +
        '<h3>11. Droit applicable et médiation</h3><p>Les présentes conditions sont soumises au droit français.</p>' + f(LG.mediation) +
        '<h3>12. Contact</h3>' + f(LG.contact) + '<p class="small muted">Dernière mise à jour : ' + f(LG.dateMiseAJour) + '</p></div>';
    },
    confidentialite: function (LG) {
      return '<div class="legal"><h2>Politique de confidentialité</h2>' +
        '<h3>Qui est responsable ?</h3><p>L\'éditeur indiqué dans les mentions légales. Contact :</p>' + f(LG.contact) +
        '<h3>Vos données de santé restent sur votre téléphone</h3><p>Les informations que vous saisissez (profil, zones du corps, mesures, réponses aux questions, antécédents familiaux) sont des <b>données de santé</b>, considérées comme sensibles. Elles sont enregistrées <b>uniquement sur votre téléphone</b>. Elles ne sont <b>ni envoyées, ni partagées, ni vendues, ni utilisées pour de la publicité</b>. Il n\'y a ni compte, ni outil de suivi, ni analyse statistique.</p>' +
        '<h3>Base légale</h3><p>Le traitement repose sur votre consentement, que vous donnez en cochant la case au premier lancement et que vous pouvez retirer à tout moment en détruisant votre dossier.</p>' +
        '<h3>Appareils connectés (Health Connect, Bluetooth)</h3><p>Si vous connectez un appareil, l\'application demande à Android l\'autorisation de <b>lire</b> (jamais d\'écrire) certaines mesures : pouls, tension, température, oxygène dans le sang, respiration, glycémie, sommeil, pas, poids et taille. La lecture se fait à votre demande ; les valeurs sont copiées sur votre téléphone, dans l\'application, et nulle part ailleurs. Vous pouvez retirer l\'autorisation à tout moment dans les réglages de Health Connect, puis supprimer les valeurs copiées dans l\'application.</p>' +
        '<h3>Mises à jour et licence</h3><p>Pour chercher une mise à jour, l\'application contacte GitHub : votre adresse internet (IP) est alors visible par ce service. Si l\'activation par serveur est utilisée, seuls un identifiant aléatoire d\'installation et le code de licence sont envoyés, jamais vos données de santé.</p>' +
        '<h3>Voix</h3><p>La lecture à voix haute utilise le moteur de synthèse vocale de votre téléphone. Avec une voix « avec connexion », le texte lu peut être traité par ce moteur (par exemple Google).</p>' +
        '<h3>Durée de conservation et suppression</h3><p>Les données restent sur votre téléphone tant que vous ne les effacez pas. Le bouton « Détruire mon dossier » efface réellement le patient et ses mesures. Désinstaller l\'application efface tout.</p>' +
        '<h3>Vos droits</h3><p>Vous pouvez accéder à vos données, les exporter, les corriger et les effacer directement dans l\'application. Vous pouvez aussi écrire à l\'adresse de contact, ou saisir la CNIL (cnil.fr).</p>' +
        '<p class="small muted">Dernière mise à jour : ' + f(LG.dateMiseAJour) + '</p></div>';
    }
  };
})();
