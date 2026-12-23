# Documentation technique

- [En bref](#en-bref)
- [Architecture](#architecture)
- [Construire le jeu](#construire-le-jeu)
- [Plan du code](#plan-du-code)
- [Le moteur de questions](#le-moteur-de-questions)
- [Le choix des questions](#le-choix-des-questions)
- [Les compétitions](#les-compétitions)
- [Les appuis et la navigation](#les-appuis-et-la-navigation)
- [L'animation des gestes](#lanimation-des-gestes)
- [La mémoire locale](#la-mémoire-locale)
- [Les liens](#les-liens)
- [Le hors réseau](#le-hors-réseau)
- [Sécurité et vie privée](#sécurité-et-vie-privée)
- [Mettre en ligne](#mettre-en-ligne)
- [Recettes de modification](#recettes-de-modification)
- [Choix assumés et dette](#choix-assumés-et-dette)

## En bref

| Sujet | Choix |
|---|---|
| Livrable | un fichier `index.html` d'environ 1,1 Mo, données et polices comprises |
| Langage | HTML, CSS et JavaScript sans bibliothèque ni étape de compilation |
| Dessins | SVG écrits par le code : maillots, terrains, gestes, trophées, affiche |
| Sons | créés par le navigateur (Web Audio), sans fichier |
| Données | un objet JSON inséré dans la page |
| Construction | un script Python 3, bibliothèque standard seule |
| Mémoire | `localStorage` |
| Réseau | aucune requête pendant le jeu, sauf la mise en cache de la page en ligne |
| Navigateurs | versions récentes de Chrome, Edge, Firefox et Safari |

## Architecture

```mermaid
flowchart LR
  subgraph Sources
    O[Données ouvertes clonées<br>dossier sources]
    M[Fichiers saisis à la main<br>dossier build]
  end
  G[build/gabarit.html<br>code et style]
  P[build/polices]
  C[build/construire.py]
  O --> C
  M --> C
  G --> C
  P --> C
  C --> J[build/donnees.json]
  C --> I[index.html]
  I --> N[Navigateur]
  S[sw.js] --> N
  N <--> L[(localStorage)]
```

| Chemin | Rôle |
|---|---|
| `index.html` | le jeu, produit par la construction |
| `sw.js` | copie hors réseau, active seulement en ligne |
| `icone.png` | icône de l'écran d'accueil du téléphone |
| `build/gabarit.html` | tout le code et tout le style, avec trois repères remplacés à la construction |
| `build/construire.py` | croise les données, les contrôle et produit la page |
| `build/donnees.json` | les données finales, produites par la construction |
| `build/` (autres fichiers) | données saisies, décrites dans [Données](donnees.md) |
| `tests/` | tests automatiques, décrits dans [Tests](tests.md) |
| `docs/` | cette documentation |

## Construire le jeu

Il faut Python 3.9 ou plus récent, et cinq dépôts publics clonés côte à côte dans un dossier `sources`, chacun sous le nom `proprietaire_depot`. Ce dossier est ignoré par git.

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

Le script réécrit `build/donnees.json` et `index.html`. Il s'arrête sur une incohérence : score différent du nombre de buteurs, finale manquante, nom en double, joueur inconnu. Il affiche aussi des listes à relire, comme les pays non traduits ou les clubs sans fiche.

### Les repères du gabarit

| Repère | Remplacé par |
|---|---|
| `/*POLICES*/` | les polices en base64 |
| `"__DONNEES__"` | le JSON des données, avec `</` neutralisé |
| `__DATE__` | la date de construction |

### Changer seulement le code ou le style

Les données ouvertes sont inutiles dans ce cas. Ce script reprend `build/donnees.json` :

```bash
python3 -I - <<'FIN'
import re
g = open('build/gabarit.html', encoding='utf8').read()
d = open('build/donnees.json', encoding='utf8').read()
ancien = open('index.html', encoding='utf8').read()
polices = ''.join(re.findall(r'@font-face\{.*?\}\n', ancien))
date = re.search(r'Version du (\d\d/\d\d/\d{4})', ancien)[1]
g = g.replace('/*POLICES*/', polices).replace('"__DONNEES__"', d.replace('</', '<\\/')).replace('__DATE__', date)
open('index.html', 'w', encoding='utf8').write(g)
FIN
```

## Plan du code

`gabarit.html` contient le style, puis le script. Chaque partie commence par un commentaire `/* ---------- titre ---------- */`.

| Partie | Contenu |
|---|---|
| Habillage 1 à 4 | styles, du socle à l'habillage "nuit de match". Le dernier complète et remplace les précédents |
| Mémoire locale | `BASE`, `PERMIS`, `remplit`, `garde` |
| Hasard | `graine`, `pioche`, `melange` |
| Niveaux et époques | `NIV`, `EP` |
| Dessins et fiches | maillots, terrains, schémas, fiches de réponse |
| Réglages, progression | `habille`, sons, vibrations, `RANGS`, `SUCCES` |
| Jeux | `MODES`, `REGLES`, `LEC`, `creeOeil`, `creeLec`, `creeHJ`, `EXOS` |
| Compétitions | `COMPS`, `commence`, `joue`, `enjeu`, `compte`, `affiche` |
| Tirs au but | `eclair`, `tirs` |
| Partie | `lance`, `question`, `tic`, `dessine`, `repond`, `fin`, `bilan` |
| Partage et sauvegarde | `lienDefi`, `lisDefi`, `exporte`, `importe` |
| Écrans | `accueil`, `ecole`, `vitrine`, `album`, `reglages`, `infos`, `partage`, rassemblés dans `VUES` |
| Démarrage | écouteurs, garde contre le double appui, choix du premier écran |

Les noms courts à connaître :

| Nom | Sens |
|---|---|
| `D` | les données |
| `M` | la mémoire de la personne qui joue |
| `R` | la source de hasard en cours |
| `sess` | la partie en cours |
| `q` | la question en cours |
| `S` | la compétition en cours, gardée dans `M.coupe` |
| `E(texte)` | rend un texte sûr à insérer dans la page |
| `N(texte)` | met un texte en minuscules, sans accents ni ponctuation |

## Le moteur de questions

Chaque jeu est une entrée de `MODES`.

| Champ | Rôle |
|---|---|
| `n`, `q`, `d` | nom, question posée, description |
| `noms()` | les réponses proposées pendant la saisie |
| `cree(filtre)` | crée une question |
| `prix` | multiplicateur de points (mode extrême : 3) |
| `dur` | multiplicateur de temps |
| `fixe` | 1 : toujours des choix. 2 : toujours des choix et un seul essai |

`cree` renvoie :

| Champ | Rôle |
|---|---|
| `etapes` | nombre d'indices |
| `rep`, `faux` | bonne réponse et trois mauvaises |
| `vue(k, fin)` | le dessin après `k` indices. `fin` vaut vrai une fois la réponse donnée |
| `fiche()` | l'explication affichée après la réponse |
| `cle` | la vignette de l'album, ou rien |
| `choix`, `tap` | choix imposés, et réponse à toucher sur l'image |
| `titre`, `sous`, `consigne`, `montre`, `titreA` | textes qui remplacent ceux du jeu |
| `eco` | l'exercice de l'école à faire progresser |

```mermaid
sequenceDiagram
  participant J as Personne qui joue
  participant P as question
  participant T as tic
  participant F as fin
  P->>P: MODES[m].cree()
  P->>J: dessine()
  loop à chaque image
    T->>J: maj() : valeur, jauge, nouvel indice
  end
  J->>F: repond()
  F->>F: points, album, statistiques, compétition
  F->>J: fiche et bouton pour continuer
```

- **Chrono** : `tic` ajoute le temps écoulé depuis l'image précédente, borné entre 0 et 1 seconde. Le temps s'arrête si l'onglet est caché.
- **Indices** : l'indice affiché dépend du temps, `1 + partie entière(t / s)`.
- **Valeur** : `max(5, arrondi((100 - 80 x t / T) x niveau))`.
- **Mise à jour du dessin** : `change` compare l'ancien et le nouveau dessin, puis ne remplace que les morceaux différents. Un bouton touché pendant qu'un indice tombe reste donc en place.
- **Indice visible** : sur téléphone, `montreIndice` fait défiler l'écran si le nouvel indice se trouve derrière les réponses.

## Le choix des questions

- `tire` écarte les sujets vus récemment (70 % de la liste au plus, 200 au maximum par jeu), sauf pour le défi du jour et les défis entre copains.
- `parNiv` garde les sujets du niveau, et élargit si la liste devient trop courte.
- `filtre` applique l'époque choisie si elle laisse au moins six sujets.
- `choisitQ` choisit la question d'une compétition : 70 % de chances de porter sur l'équipe jouée ou son adversaire, sans reprendre un sujet déjà posé dans la compétition.
- Les mauvaises réponses sont choisies proches de la bonne : même époque, même poste, même pays ou même compétition.

### Le hasard reproductible

`graine(texte)` crée un hasard toujours identique pour un même texte. Le défi du jour utilise la date, le jeu et le niveau. Un défi entre copains utilise la graine du lien, le rang de la question et le jeu. Ces deux cas laissent de côté l'époque choisie et les sujets déjà vus, pour que tout le monde ait les mêmes questions.

`SIG` résume le contenu du jeu en un nombre. Un lien porte la signature de la version qui l'a créé, ce qui permet de prévenir quand deux versions diffèrent.

## Les compétitions

`COMPS` décrit chaque compétition : `type` (`coupe`, `saison`, `serie`), `eq()` pour les équipes, `q` pour les jeux et leurs filtres, `e` pour les questions éclair.

La fonction `joue` est l'aiguillage : elle lit l'état `S` et ouvre le bon écran. Toute reprise passe par elle.

```mermaid
flowchart TD
  J[joue] --> A{Séance de tirs en cours ?}
  A -- oui --> T[tirs]
  A -- non --> B{Question éclair en attente ?}
  B -- oui --> F[flash]
  B -- non --> C{Match, saison ou défi fini ?}
  C -- oui --> X[finMatch ou finCompte]
  C -- non --> D{Moment à annoncer ?}
  D -- oui --> N[annonce ou quitteOuDouble]
  N --> J
  D -- non --> Q[question]
  Q --> R[fin puis compte]
  R --> V[avance]
  F --> V
  V --> J
```

### L'état d'une compétition

| Champ | Formats | Sens |
|---|---|---|
| `v` | tous | version du format, 2 aujourd'hui. Un état d'une autre version est ignoré |
| `id`, `niv`, `eq` | tous | compétition, niveau, équipe |
| `gain`, `jok`, `der` | tous | points gagnés, jokers restants, dernière phrase |
| `vu` | tous | dernière annonce déjà montrée |
| `att` | tous | question éclair en attente : `contre` ou `fin90` |
| `last`, `deja` | tous | dernier jeu utilisé, sujets déjà posés |
| `tour`, `hist`, `chance`, `adv` | coupe | tour, matchs gagnés, seconde chance, adversaire |
| `sc`, `nq`, `mene` | coupe | score, actions jouées, mené de deux buts |
| `min`, `fort`, `tout` | coupe | minutes des actions, moments forts, choix avant la 4e action |
| `frise` | coupe | le film du match : minute, camp, valeur, type |
| `tab` | coupe | tirs au but des deux équipes |
| `elan` | coupe, défi | jauge de 0 à 100 |
| `j`, `pts`, `res`, `h` | championnat | journée, points, résultats, points cumulés |
| `adv`, `riv` | championnat | dix adversaires, cinq rivaux avec leur force et leurs points |
| `j`, `ok`, `bons`, `bonus`, `res` | défi | question, points, bonnes réponses, question bonus en attente, résultats |

`enjeu(S)` dit ce que vaut l'action et pourquoi : `fort`, `tout`, `temps`, `choc`, `bonus`, `or`, ou rien. `compte` applique la réponse, et reste la seule fonction à changer le score après une question.

## Les appuis et la navigation

Quatre protections assurent qu'un appui fait ce que la personne attend :

1. **Un seul écouteur** sur `#app` traite les réponses et la navigation. Il reste valable si l'écran est redessiné.
2. **Garde contre le double appui** : après un changement d'écran, un second appui au même endroit est ignoré (moins de 40 pixels, moins de 350 ms après le nouvel écran, moins de 500 ms après le premier appui).
3. **Entrée maintenue** : la répétition automatique de la touche ne valide pas deux écrans.
4. **Actions qui effacent** : la confirmation demande un second appui, au moins 400 ms après le premier.

Le bouton retour du téléphone repose sur une étape ajoutée à l'historique dès que l'on quitte l'accueil. Revenir en arrière ferme la fiche ouverte, ou ramène à l'accueil.

## L'animation des gestes

Chaque geste de `gestes.json` décrit des positions clés entre 0 (début) et 1 (fin). `entre` trouve les deux positions qui encadrent l'instant, et `mel` calcule l'intermédiaire. `imageG` dessine l'instant, `animeG` boucle sur tous les gestes visibles. Il existe deux vues : `haut` (vue du ciel) et `cote` (personnages articulés). Le détail des champs est dans [Données](donnees.md#gestesjson).

## La mémoire locale

| Clé du navigateur | Contenu |
|---|---|
| `carton-plein` | toute la mémoire |
| `carton-plein-secours` | copie du jour : `{date, m}` |
| `carton-plein-avant` | état avant la dernière remise à zéro : `{date, m}` |

| Champ | Format | Sauvegardé dans le fichier |
|---|---|---|
| `niv`, `vit`, `nb`, `ep`, `son`, `vib`, `anim`, `grand` | réglages | non |
| `prenom`, `club`, `accueilli`, `duel`, `noms` | profil et duel | non |
| `album` | `{clé: 1 à revoir, 2 gagnée, 3 brillante}` | oui |
| `rec` | `{jeu-niveau ou jeu-niveau-longueur: score}` | oui |
| `jour` | `{date-niveau: score}` | oui |
| `tro` | `{compétition-niveau: victoires}` | oui |
| `suc` | `{succès: 1}` | oui |
| `xp`, `tab` | points de rang, record aux tirs au but | oui |
| `stat` | `{jeu: [bonnes, total]}` | oui |
| `hist` | `{date: [points, bonnes, total]}`, 400 jours au plus | oui |
| `eco` | `{exercice: [palier de 0 à 5, date de révision]}` | oui |
| `coupe` | compétition en cours | non |
| `vus` | sujets récents par jeu | non |
| `xpc`, `copie` | points et date de la dernière sauvegarde en fichier | non |

`remplit` contrôle chaque champ relu et remplace une valeur invalide par la valeur de `BASE`. `importe` contrôle chaque ligne d'un fichier rechargé, ignore ce qui est inconnu et garde le meilleur des deux résultats.

Si le navigateur refuse l'enregistrement, le jeu continue avec une mémoire limitée à la visite.

## Les liens

| Ancre | Format | Effet |
|---|---|---|
| `#pour=Prénom&de=Nom` | textes libres, nettoyés et raccourcis | cadeau à la première ouverture |
| `#defi=jeu.niveau.nombre.graine.score.signature&de=Nom` | six valeurs séparées par des points | défi reçu |

`lisDefi` refuse toute valeur hors format. L'ancre reste dans le navigateur : elle n'est pas envoyée au serveur qui héberge la page.

L'adresse partagée est `ADR`. Si le dépôt ou le compte change, il faut modifier `ADR` et créer un nouveau `build/qr.txt`.

## Le hors réseau

`sw.js` est enregistré sur une adresse `.github.io` ou `localhost`. Il demande d'abord la page au réseau, puis utilise la copie locale si le réseau manque. Une nouvelle version est donc visible dès la première ouverture avec du réseau. Le fichier ouvert depuis un ordinateur n'a pas besoin de lui.

## Sécurité et vie privée

- **Aucune donnée envoyée** : ni mesure d'audience, ni compte, ni cookie. L'hébergeur de la page voit une visite, comme pour tout site.
- **Textes venus de l'extérieur** : les prénoms et les noms passent par `propre`, puis par `E` avant d'entrer dans la page.
- **Fichiers rechargés** : 2 Mo au plus, valeurs contrôlées une par une.
- **Scores** : ils sont modifiables par une personne qui sait le faire, dans son navigateur ou dans un lien. C'est sans conséquence pour un jeu entre amis.
- **Prénom d'un enfant** : il reste sur l'appareil, et dans les liens que la personne envoie elle-même. Ce dépôt n'en contient aucun.

## Mettre en ligne

1. Rendre le dépôt public si le compte GitHub est gratuit : "Settings", "Change visibility".
2. Dans "Settings", "Pages", choisir "Deploy from a branch", la branche `main` et le dossier `/ (root)`.
3. Ouvrir l'adresse au bout de quelques minutes et jouer une partie sur un téléphone.

Chaque envoi sur `main` met ensuite la page à jour. Un autre hébergeur de fichiers convient aussi : `index.html`, `sw.js` et `icone.png` suffisent. Hors `.github.io`, il faut adapter `ADR` et la condition d'enregistrement de `sw.js`.

## Recettes de modification

| Besoin | Où | À vérifier |
|---|---|---|
| Ajouter un joueur | `build/carrieres.txt` ou `build/legendes.txt` | orthographe des clubs identique à `clubs.txt` |
| Mettre à jour un transfert | `build/transferts.txt` | le joueur existe déjà |
| Ajouter un geste | `build/gestes.json` | l'animation, puis `d` dans `MODES` si le nombre est cité |
| Ajouter une règle | `build/arbitre.json` | le titre court est unique |
| Ajouter un exercice | `build/ecole.json` | une seule bonne réponse |
| Ajouter un jeu | `MODES`, une vignette dans `vign`, puis `LIBRES2` ou `COURS` | les mauvaises réponses, la fiche, la clé d'album |
| Ajouter une compétition | `COMPS`, puis la liste de `accueil` | le trophée (`forme`) et les filtres de questions |
| Ajouter un succès | `SUCCES`, avec une condition ou un appel à `donne` | la condition se produit vraiment |
| Changer l'équilibre | `NIV`, `CIBLE`, `OR`, `pousse`, forces des rivaux dans `commence` | les tests de compétition |

Après chaque ajout, compléter la [documentation fonctionnelle](fonctionnel.md) : un test signale tout jeu, compétition, succès, réglage ou fichier absent de la documentation. Un nouveau contenu change `SIG`, donc les anciens liens de défi affichent un avertissement.

## Choix assumés et dette

- **Un seul fichier source.** Il répond au besoin principal, un jeu que l'on envoie en pièce jointe. En contrepartie, le code est dense et les lignes sont longues.
- **Des noms de fonctions en français**, comme le reste du projet.
- **Quatre couches de style.** Le dernier habillage remplace une partie des règles précédentes. Un nettoyage allégerait le fichier.
- **Une question quittée en compétition n'est pas gardée.** La reprise en tire une nouvelle. Pour l'empêcher, il faudrait enregistrer la question dans `S`.
- **Données relues à la main.** Les transferts demandent une mise à jour à chaque période.
