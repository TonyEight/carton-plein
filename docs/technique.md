# Documentation technique

Un seul fichier `index.html` d'environ 1,2 Mo (400 Ko compressés), en HTML, CSS et JavaScript sans bibliothèque. Données, polices et dessins sont dedans, et les sons sont créés par le navigateur.

| Chemin | Rôle |
|---|---|
| `build/gabarit.html` | tout le code et tout le style : c'est ici que l'on modifie le jeu |
| `build/construire.py` | assemble la page |
| `build/donnees.json` | données finales, produites par le script |
| `build/` (autres fichiers) | données saisies à la main, voir [Données](donnees.md) |
| `index.html` | le jeu, produit par la construction |
| `sw.js`, `carton.webmanifest`, `icone*.png` | jeu hors réseau et installation sur le téléphone |
| `tests/` | tests automatiques |

## Construire le jeu

Il faut Python 3.9 ou plus récent. Après un changement de code ou de style :

```bash
python3 -I build/construire.py
```

Après un changement de données, il faut aussi les bases ouvertes, clonées dans un dossier `sources` ignoré par git :

```bash
mkdir -p sources && cd sources
git clone --depth 1 https://github.com/jfjelstul/worldcup jfjelstul_worldcup
git clone --depth 1 https://github.com/martj42/international_results martj42_international_results
git clone --depth 1 https://github.com/HaimiRich99/footguess HaimiRich99_footguess
git clone --depth 1 https://github.com/withqwerty/reep withqwerty_reep
git clone --depth 1 https://github.com/SpoicyCurri/ballon-d-ata SpoicyCurri_ballon-d-ata
cd ..
python3 -I build/construire.py sources
```

Le script s'arrête sur une incohérence (score, nom en double, joueur inconnu). Les bases évoluent : relire les changements de `build/donnees.json` avant de les garder.

## Numéro de version

Il s'affiche en bas des réglages. À chaque commit, le hook `build/hooks/pre-commit` reconstruit le jeu, compare la page à celle en ligne (`origin/main`) et choisit le numéro suivant. Il s'active une fois par copie du dépôt :

```bash
git config core.hooksPath build/hooks
```


| Part de la page modifiée | Numéro | Exemple |
|---|---|---|
| moins de 0,1 %, ou documentation seule | correction | 1.0.0 devient 1.0.1 |
| de 0,1 à 10 % | nouveauté | 1.0.1 devient 1.1.0 |
| 10 % ou plus | refonte | 1.1.0 devient 2.0.0 |

Le numéro avance une seule fois par mise en ligne, même après plusieurs commits. Un changement fait depuis le site de GitHub ne passe pas par le hook.

## Tester

Il faut Node.js 20 ou plus récent. Les tests jouent au vrai jeu dans un navigateur, à la taille d'un téléphone.

```bash
cd tests
npm install
npx playwright install chromium
npm test
```

La suite complète prend une vingtaine de minutes. Chaque fichier se lance aussi seul :

| Après un changement de | Lancer |
|---|---|
| documentation | `node documentation.js` |
| texte, style ou dessin | `node affichage.js` et `node boutons.js` |
| questions ou données | `node questions.js` |
| règles, sauvegarde ou navigation | la suite complète |

`npm run webkit` essaie le moteur de Safari, sous Linux avec `webkit2gtk-driver` et `xvfb`. `node images.js` refait les icônes et les images du README. Un échec isolé de `boutons.js` peut venir d'un ordinateur chargé : le relancer seul.

## Se repérer dans le code

Chaque partie du gabarit commence par un commentaire `/* ---------- titre ---------- */`.

| Nom | Sens |
|---|---|
| `D`, `M` | les données, la mémoire de la personne qui joue |
| `sess`, `q`, `S` | la partie, la question et la compétition en cours |
| `MODES`, `COMPS`, `SUCCES`, `ESPACES` | jeux, compétitions, succès, rangement des jeux dans les menus |
| `E(texte)` | rend un texte sûr : à appliquer à tout ce qui vient de l'extérieur |

Un jeu est une entrée de `MODES`. Sa fonction `cree` renvoie la bonne réponse `rep`, les mauvaises `faux`, le nombre d'indices `etapes`, le dessin `vue(k, fin)` et l'explication `fiche()`.

| Besoin | Où |
|---|---|
| Ajouter un joueur | `build/carrieres.txt`, avec les clubs écrits comme dans `clubs.txt` |
| Mettre à jour un transfert | `build/transferts.txt` |
| Ajouter un geste, une règle, un exercice | `build/gestes.json`, `build/arbitre.json`, `build/ecole.json` |
| Ajouter un jeu | `MODES`, une vignette dans `vign`, puis `ESPACES` |
| Changer la difficulté | `NIV` et `CIBLE` |

## La mémoire

Tout est dans le `localStorage` du navigateur, sous des clés qui commencent par `carton-plein` : progression, points de retour, partie interrompue, temps de jeu, espace parent.

- **Ajouter un champ** : le déclarer dans `BASE`. `remplit` contrôle chaque valeur relue et remplace celles qui sont abîmées.
- **Carte de joueur** : changer son format demande un nouveau numéro de version dans `range`, et la lecture de l'ancien dans `deplie`. Les éléments y sont désignés par une empreinte de leur nom (`cleH`) : renommer un succès ou une vignette le fait perdre aux anciennes cartes.
- **Défis entre copains** : le lien contient une signature du contenu (`SIG`). Après un ajout, les anciens liens affichent un avertissement.

## La page de dépannage

`depannage.html` ne dépend pas du jeu, et `sw.js` n'en garde pas de copie : une correction y arrive donc même chez une personne bloquée sur une ancienne version.

- **Réparer** : la nouvelle page est reçue en entier avant de retirer la copie hors réseau. Si le réseau manque, rien ne change.
- **Réinitialiser** : toutes les clés `carton-plein` partent, sauf `-parent` et `-temps`. Une nouvelle clé qui touche à l'espace parent doit être ajoutée à cette liste.

## Les codes de secours

L'espace parent accepte 400 codes à usage unique. Le dépôt est public : il contient seulement leurs empreintes, dans `build/secours.json`.

```bash
python3 -I build/secours.py ../codes-de-secours.html
```

Cette commande tire de nouveaux codes et écrit une page privée, hors du dépôt. **Cette page contient les codes en clair : elle ne doit jamais entrer dans le dépôt.** Après la commande, reconstruire le jeu et le mettre en ligne. Les anciens codes ne marchent plus.

## Mettre en ligne

GitHub Pages sert la branche `main` : **chaque envoi sur `main` met le jeu à jour pour tout le monde.** Lancer les tests avant.

Pour une autre adresse, il faut les fichiers de la racine, puis adapter `ADR` dans le gabarit, le code à scanner `build/qr.txt`, le lien du README et la condition d'enregistrement de `sw.js`.

## Sécurité et vie privée

- **Réseau** : le jeu n'envoie rien. Il contacte seulement le site qui l'héberge.
- **Prénom** : facultatif, il reste sur l'appareil sauf dans un lien ou une carte de joueur, où il est lisible.
- **Scores et espace parent** : une personne qui sait modifier la mémoire de son navigateur peut les changer.
- **Dépôt** : `documentation.js` refuse les adresses mail, les chemins personnels et les prénoms dans les liens.

## Sobriété

Le jeu suit les bases du [référentiel général d'écoconception (RGESN 2024)](https://ecoresponsable.numerique.gouv.fr/publications/referentiel-general-ecoconception/). Ce n'est pas un audit complet.

| Critères | Ce que fait le jeu |
|---|---|
| Poids et requêtes (6.1, 6.7) | une page, au même endroit que toutes ses ressources. `documentation.js` refuse une page de plus de 1,25 Mo |
| Cache et compression (6.2, 6.3) | une copie reste sur l'appareil, GitHub Pages compresse l'envoi |
| Services tiers et données (1.6, 2.10) | aucun service tiers, aucune donnée collectée |
| Terminaux et réseau (2.2 à 2.5) | jouable sans connexion, dès 320 pixels de large |
| Polices (4.8) | trois familles, réduites aux caractères utiles |
| Images (5.1) | dessins vectoriels, aucune vidéo |
| Animations et sons (4.1, 4.6) | les flammes s'arrêtent après une dizaine de secondes. Tout se coupe dans les réglages |
| Maîtrise de l'usage (4.13 à 4.15) | aucune notification, temps de jeu visible et limitable |

**Deux écarts assumés** : la musique démarre au premier appui, et une partie des animations est décorative. Elles font l'ambiance du jeu.

**L'hébergement (8.1 à 8.7)** dépend de GitHub et n'a pas été évalué.

## Dette connue

- Le gabarit est un seul fichier, avec des lignes longues. Un même élément peut y être stylé à plusieurs endroits.
- Les transferts se mettent à jour à la main, à chaque période.
