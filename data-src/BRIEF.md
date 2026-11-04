# Brief — rédiger les probabilités des maladies (moteur bayésien du Dr May-Boule)

## Le moteur
Appli française d'orientation santé « façon Akinator » (docteur grincheux, lisible par un enfant de 10 ans, hors connexion).
Moteur bayésien naïf : pour chaque maladie `d` et chaque symptôme `s`, il utilise `P(s=oui | d)` = `d.s[s]`.
Si `s` n'est pas dans `d.s`, le moteur prend le bruit de fond `bg` du symptôme (= « cette maladie n'influence pas ce symptôme »).
La probabilité de départ de chaque maladie = `p` (fréquence relative dans une consultation de médecine générale / urgences, fournie dans le lot)
× facteurs d'âge × sexe × saison × facteurs de risque du patient. Le moteur pose au patient les questions les plus informatives, une par une.

## Fichiers (lecture seule)
- `data-src/symptomes.json` : 277 symptômes `{id: {q (question posée), sys, bg, need?, auto?}}`. LIS-LE EN ENTIER : tu ne peux utiliser QUE ces ids.
- `data-src/facteurs.json` : ids autorisés pour `risk`.
- `data-src/lots/<TON-LOT>.json` : tes maladies `{id, n, c, fam, urg, grave, p}`.
- `data-src/legacy.json` : les 19 maladies d'origine (clé `D`), à titre d'exemple de forme ; pour celles qui sont dans ton lot, tu peux reprendre leurs `s`, `a`, `m`, `src` en les AMÉLIORANT (compléter, corriger) sans changer leur esprit.

## Ta sortie : `data-src/maladies/<TON-LOT>.json`
Un objet `{ "<id>": { ... } }` avec EXACTEMENT les ids de ton lot, chacun :
```
{
 "s": { "toux": 0.5, "fievre": 0.9, ... },   // 12 à 40 symptômes
 "a": "Conseil simple (≤ 2 phrases), ce qu'on peut faire en attendant.",
 "m": "Quand consulter / quoi faire (≤ 2 phrases), cohérent avec urg du lot.",
 "src": "Sources réelles : HAS ; NICE CKS ; Ameli ; Santé publique France ; Vidal ; OMS ; sociétés savantes…",
 "age": [[0,2,3.0],[2,15,1.0],[15,120,0.4]],       // facteurs multiplicatifs de l'âge (tranches [min,max[ ), 0.001 = quasi impossible
 "sexe": {"F":1.0,"M":0.3},                         // facultatif
 "saison": {"hiver":2,"printemps":1,"ete":0.5,"automne":1},   // facultatif (hiver = nov-mars, printemps = avr-juin, été = juil-sept, automne = oct)
 "risk": {"asthme":4,"fumeur":1.5},                 // facteurs de risque (ids de facteurs.json) : facteur > 1 si ça rend la maladie plus probable, < 1 sinon
 "inc": [1,4],                                      // facultatif : incubation en jours après contact avec un malade (maladies contagieuses)
 "note": "facultatif, remarque interne"
}
```

## Règles de qualité (importantes : on mesure la précision ensuite sur des cas indépendants)
1. `s[sym]` = probabilité réaliste qu'un patient ayant CETTE maladie réponde « oui » à la question posée (lis le texte `q` ! sa formulation compte). Tableau clinique classique + variantes fréquentes.
2. Mets aussi les **négatifs discriminants** (valeurs basses 0.01–0.10 : ex. `fievre` pour une migraine) et les **signes d'exclusion** — ils font autant avancer le moteur que les positifs.
3. Jamais exactement 0 ou 1 : borne entre 0.01 et 0.99.
4. Pour un symptôme avec `need`, la probabilité est conditionnelle à la réponse « oui » au parent (ex. `fievre39` est posé seulement si `fievre`=oui) : donne la valeur conditionnelle.
5. Les symptômes de `sys: contexte` (contact malade, voyage, morsure de tique, début brutal, durée…) comptent beaucoup : renseigne ceux qui sont pertinents.
6. Les signes mesurables (`auto`) : renseigne-les comme n'importe quel symptôme.
7. Pour les maladies `grave`/`urg` ≠ domicile : sois particulièrement précis sur les signes d'alerte (ce sont elles qu'on ne doit PAS rater).
8. Cohérence entre maladies voisines : leurs profils doivent se DISTINGUER sur les 3-5 symptômes qui les séparent en vrai médecine.
9. Textes `a` et `m` : français simple, tutoiement, **aucune posologie, aucun dosage, aucun nom de médicament avec dose**, le mot « diagnostic » est interdit (dis « piste », « hypothèse »). Pour une urgence vitale : `m` commence par « Appelle le 15 (ou le 112) tout de suite ». Pas de conseil dangereux. Si urg = "15" ou "urgences", `a` doit dire quoi faire sans danger en attendant (ex. rester allongé, ne pas manger).
10. Honnêteté : ce sont des **estimations cliniques** ; ne prétends à aucune validation. Si tu doutes d'un chiffre, prends le plus raisonnable et note-le dans `note`.
11. Tu peux t'aider de WebSearch/WebFetch pour vérifier des fréquences ou critères (HAS, NICE CKS, Ameli, Vidal, Orphanet, Merck Manual…), sans y passer trop de temps.
12. Aucune donnée personnelle. Aucun appel au réseau en dehors de la recherche.

## Vérification obligatoire avant de finir
`node data-src/validate.js data-src/maladies/<TON-LOT>.json data-src/lots/<TON-LOT>.json` doit afficher OK (corrige jusqu'à OK). Relis aussi 3 de tes maladies au hasard pour vérifier qu'un médecin n'y verrait pas d'absurdité (ex. appendicite avec `fid` à 0.1). Réponds ensuite en 3 lignes max : nombre de maladies, ce qui t'a paru fragile.
Écris uniquement ton fichier de sortie, rien d'autre dans le dépôt.
