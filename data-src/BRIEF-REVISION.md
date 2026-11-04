# Brief — révision d'un lot de maladies après mesure (moteur Dr May-Boule)

Contexte : voir BRIEF.md (schéma, règles). Ton lot a été écrit une première fois puis MESURÉ sur des cas cliniques rédigés par un autre médecin (agent), sans qu'il voie tes chiffres.
Ton rapport : `data-src/rapports/<LOT>.json` = pour chaque maladie de ton lot, sur 4 cas d'ajustement : combien de fois elle est en 1re/3 premières places, quelles maladies lui « volent » la place, et pour chaque échec : les symptômes `oui` du cas qui sont peu probables dans ton profil, les signes que tu attendais (P ≥ 0.6) mais absents du cas, etc.

## Ce que tu dois faire
1. Relis chaque maladie de `data-src/maladies/<LOT>.json` (le fichier à corriger, sur place) avec le rapport.
2. **Ne cherche pas à « coller aux 4 cas »** (il y a d'autres cas cachés qui serviront de contrôle, tu ne les verras pas). Cherche les VRAIS défauts du profil :
   - symptômes **génériques** (début progressif, durée > 10 jours, récidive, stress, fatigue, éruption…) surévalués dans le profil : un patient réel ne les confirme pas toujours ; ramène-les près du bruit de fond (`bg` dans symptomes.json) sauf s'ils discriminent vraiment la maladie ;
   - symptômes **discriminants** manquants ou sous-évalués (un signe quasi pathognomonique doit peser très fort : P ≈ 0.8–0.95 pour la maladie et P ≈ 0.01–0.05 pour les maladies voisines ; vérifie dans les autres lots si besoin en lisant les fichiers `data-src/maladies/*.json` des maladies voisines, mais ne les modifie pas) ;
   - formes **atypiques / légères** réalistes : baisse un peu les P des symptômes « tableau complet » (0.9 → 0.75) quand ils manquent souvent ;
   - facteurs `age`, `sexe`, `saison`, `risk` incohérents ;
   - erreurs médicales ou conseils (`a`, `m`) dangereux ou flous ; urgences (`m` doit coller à `urg` du lot).
3. Respecte toutes les règles de BRIEF.md (ids autorisés, bornes 0.01–0.99, pas de dosage, pas « diagnostic »).
4. Modifie directement `data-src/maladies/<LOT>.json` (garde une copie de départ dans `data-src/maladies-v1/` : déjà faite). Valide : `node data-src/validate.js data-src/maladies/<LOT>.json data-src/lots/<LOT>.json` doit afficher OK.
5. Mesure ton effet : `cd /home/claude/dr-may-boule && node tools/build-data.js --json-only /tmp/base-<LOT>.json && node tests/eval-vignettes.js --base /tmp/base-<LOT>.json --set train --dx <id>` (le --json-only évite d'écraser les fichiers des autres agents ; n'écris jamais www/data/base.js ni data-src/base.json) (jeu d'ajustement seulement ; n'utilise JAMAIS `--set test` ni `--set all`, ni ne lis `data-src/vignettes/` : c'est le jeu de contrôle). Ne passe pas plus de 3 itérations.
6. Réponse finale : 3 lignes max (ce que tu as changé d'important, ce qui reste fragile).
Écris uniquement ton fichier maladies/<LOT>.json.
