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
- [La carte de joueur](#la-carte-de-joueur)
- [Les liens](#les-liens)
- [La résistance aux pannes](#la-résistance-aux-pannes)
- [Le son](#le-son)
- [Le mouvement](#le-mouvement)
- [Le temps de jeu](#le-temps-de-jeu)
- [L'espace parent](#lespace-parent)
- [L'installation et les autorisations](#linstallation-et-les-autorisations)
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
| Dessins | SVG écrits par le code : maillots, terrains, gestes, trophées. Les personnages, les auras et les décors (`ART`) sont convertis en images à la première utilisation, puis réutilisés, pour garder des animations fluides |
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
| `LICENSE` | licence GNU GPL 3 du jeu, voir [Sources et licences](licences.md) |
| `sw.js` | copie hors réseau, active seulement en ligne |
| `carton.webmanifest`, `icone-192.png`, `icone-512.png`, `icone-ronde.png` | fiche et icônes d'installation |
| `icone.png` | icône de l'écran d'accueil du téléphone |
| `build/icone.svg` | dessin de l'icône, converti par `tests/images.js` |
| `build/gabarit.html` | tout le code et tout le style, avec quatre repères remplacés à la construction |
| `build/construire.py` | croise les données, les contrôle et produit la page |
| `build/donnees.json` | les données finales, produites par la construction |
| `build/` (autres fichiers) | données saisies, décrites dans [Données](donnees.md) |
| `tests/` | tests automatiques, décrits dans [Tests](tests.md) |
| `docs/` | cette documentation, et les images du README dans `docs/images/` |

## Construire le jeu

Il faut Python 3.9 ou plus récent, sans autre dépendance.

### Après un changement de code ou de style

```bash
python3 -I build/construire.py
```

La page est assemblée avec `build/gabarit.html`, les polices et le fichier `build/donnees.json` existant.

### Après un changement de données

Pour tout autre fichier de `build/`, il faut aussi les bases ouvertes : cinq dépôts publics clonés côte à côte dans un dossier `sources`, chacun sous le nom `proprietaire_depot`. Ce dossier est ignoré par git.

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
| `__SECOURS__` | `secours.json`, les empreintes des codes de secours, voir [L'espace parent](#lespace-parent) |

### Vérifier une construction

Les deux commandes donnent la même page tant que les sources n'ont pas changé. `git diff --stat` montre ce qui a bougé. Les bases ouvertes évoluent : après une reconstruction complète, relire les changements de `build/donnees.json` avant de les garder.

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
| Ambiance sonore, mouvement | `moteur`, `composer`, `ambiance`, `effet`, `entree`, `impact`, `jauge` |
| Temps de jeu, installation, autorisations | `releve`, `bilanTemps`, `installe`, `autorise` |
| Partage | `lienDefi`, `lisDefi`, `envoie` |
| Sauvegarde et carte de joueur | `importe`, `range`, `deplie`, `motif`, `dessineCarte`, `litMotif`, `creeCarte`, `brancheReprise` |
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
| `eco` | l'exercice de tactique à faire progresser |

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

- **Chrono** : `tic` s'exécute environ 11 fois par seconde et ajoute le temps écoulé, borné entre 0 et 1,5 seconde. Le temps s'arrête si l'onglet est caché. La jauge glisse par une animation du navigateur, que `jauge` recale seulement quand le temps saute.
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

Le bouton retour du téléphone repose sur une étape ajoutée à l'historique dès que l'on quitte l'accueil. Revenir en arrière ferme la fiche ouverte, passe d'une zone des réglages à leur liste, ou ramène à l'accueil. `reglages()` affiche la liste (`GROUPES`, `ZONES`, `valeurR`) et `reglages('son')` une zone.

## L'animation des gestes

Chaque geste de `gestes.json` décrit des positions clés entre 0 (début) et 1 (fin). `entre` trouve les deux positions qui encadrent l'instant, et `mel` calcule l'intermédiaire. `imageG` dessine l'instant, `animeG` boucle sur tous les gestes visibles. Il existe deux vues : `haut` (vue du ciel) et `cote` (personnages articulés). Le détail des champs est dans [Données](donnees.md#gestesjson).

## La mémoire locale

| Clé du navigateur | Contenu |
|---|---|
| `carton-plein` | toute la mémoire |
| `carton-plein-secours` | points de retour, trois au plus : `{points: [{date, m}]}` |
| `carton-plein-temps` | temps de jeu, voir [Le temps de jeu](#le-temps-de-jeu) |
| `carton-plein-parent` | réglages de l'espace parent, voir [L'espace parent](#lespace-parent) |
| `carton-plein-partie` | partie interrompue, voir [La résistance aux pannes](#la-résistance-aux-pannes) |
| `carton-plein-voix` | répliques déjà dites, par moment du jeu : `{ok: [3, 11]}`. Relue avec contrôle, sans effet sur la progression |
| `carton-plein-avant` | état avant le dernier changement important : `{date, m}` |

| Champ | Format | Dans la carte |
|---|---|---|
| `mus`, `muet` | volume de la musique, son coupé | non |
| `niv`, `vit`, `nb`, `ep`, `son`, `vib`, `anim`, `grand` | réglages | oui, repris sur un appareil neuf |
| `prenom`, `club` | profil | oui, repris sur un appareil neuf |
| `accueilli`, `duel`, `noms` | première visite faite, duel | non |
| `album` | `{clé: 1 à revoir, 2 gagnée, 3 brillante}` | oui |
| `rec` | `{jeu-niveau ou jeu-niveau-longueur: score}` | oui |
| `jour` | `{date-niveau: score}` | 120 derniers jours |
| `tro` | `{compétition-niveau: victoires}` | oui |
| `suc` | `{succès: 1}` | oui |
| `tenue` | tenue de l'affiche, voir [La surprise](fonctionnel.md#la-surprise) | non |
| `jg`, `jp` | duels gagnés et perdus contre Jade | non |
| `jf`, `jm` | force de Jade, en centièmes, et moyenne de points par question du joueur | non |
| `raz` | moment de la dernière remise à zéro ou du dernier retour en arrière | non |
| `xp`, `tab` | points de rang, record aux tirs au but | oui |
| `stat` | `{jeu: [bonnes, total]}` | oui |
| `hist` | `{date: [points, bonnes, total]}`, 400 jours au plus | 120 derniers jours |
| `eco` | `{exercice: [palier de 0 à 5, date de révision]}` | oui |
| `coupe` | compétition active | non |
| `cote` | compétition qui attend : une avec équipe et une sans équipe peuvent coexister | non |
| `vus` | sujets récents par jeu | non |
| `xpc`, `copie` | points et date de la dernière carte | non |

`remplit` contrôle chaque champ relu et remplace une valeur invalide par la valeur de `BASE`. `importe` contrôle chaque valeur lue dans une carte, ignore ce qui est inconnu et garde le meilleur des deux résultats.

`points` relit les points de retour, y compris l'ancien format à une seule copie. Un point est créé au premier lancement de chaque jour. Si la place manque, seul le plus récent est gardé.

Si le navigateur refuse l'enregistrement, le jeu continue avec une mémoire limitée à la visite et `garde` affiche une alerte. Quand le jeu est ouvert deux fois, l'écran au repos reprend la progression enregistrée par l'autre.

## La carte de joueur

La sauvegarde est une image, choisie pour trois raisons : tout le monde sait la garder et l'envoyer, le menu de partage des téléphones l'accepte, et elle ne montre rien de technique.

```mermaid
flowchart LR
  M[Progression] --> R[range<br>suite d'octets]
  R --> C[motif<br>code correcteur et cases]
  C --> D[dessineCarte<br>image]
  D --> V{creeCarte<br>se relit ?}
  V -- oui --> P[Proposée]
  I[Image choisie] --> L[litMotif<br>repères, cases, réparation]
  L --> O[deplie]
  O --> F[importe<br>contrôle et fusion]
```

| Étape | Fonctionnement |
|---|---|
| Contenu | `range` écrit la version, la date, le profil, puis chaque liste. Un élément est désigné par une empreinte de 20 bits de sa clé (`cleH`), et les empreintes triées sont codées par écarts. Une carte reste donc lisible quand le jeu gagne du contenu, et ce qui a disparu est ignoré |
| Taille | environ 40 octets pour une partie neuve, 1,9 Ko pour un quart du jeu, 6 Ko pour un jeu fini |
| Protection | longueur, somme de contrôle de 32 bits, puis un code de Reed-Solomon par bloc de 255 octets au plus : 64 octets de secours, donc 32 octets faux réparables par bloc. Les blocs sont entrelacés |
| Dessin | un carré de 72 à 288 cases de côté (`TAILLES`), le plus petit possible, avec un repère rond dans chaque coin |
| Lecture | `litMotif` cherche les quatre repères, en déduit la position des cases, puis essaie chaque taille. L'image peut être réduite, recadrée autour du motif ou entourée d'autre chose |
| Contrôle | `creeCarte` relit chaque carte avant de la proposer |

**Changer le format** : augmenter le numéro de version écrit par `range`, et garder la lecture de l'ancien dans `deplie`. Un test vérifie que deux éléments n'ont pas la même empreinte. S'il échoue après un ajout, il faut une nouvelle version avec un autre préfixe dans `cleH`.

La carte n'est pas chiffrée : une personne qui connaît le code du jeu peut y lire le prénom et les scores.

## Les liens

| Ancre | Format | Effet |
|---|---|---|
| `#pour=Prénom&de=Nom` | textes libres, nettoyés et raccourcis | cadeau à la première ouverture |
| `#defi=jeu.niveau.nombre.graine.score.signature&de=Nom` | six valeurs séparées par des points | défi reçu |

`lisDefi` refuse toute valeur hors format. L'ancre reste dans le navigateur : elle n'est pas envoyée au serveur qui héberge la page.

L'adresse partagée est `ADR`. Si le dépôt ou le compte change, il faut modifier `ADR` et créer un nouveau `build/qr.txt`.

## La résistance aux pannes

- **Relire** : `remplit` contrôle chaque valeur de la mémoire, jusque dans les listes (`SAIN`), et retire seulement ce qui est abîmé. `coupeOk` vérifie qu'une compétition est cohérente avant de la reprendre.
- **Écrire** : `garde` compare la mémoire au dernier texte connu. Si un autre onglet a écrit entre-temps, `fusionne` réunit les deux. Une valeur `raz` plus récente l'emporte, pour qu'une remise à zéro ne soit pas annulée. Si la place manque, les copies anciennes sont retirées une à une.
- **Reprendre** : `notePartie` enregistre la partie au début de chaque question et après chaque réponse. `lisPartie` la contrôle, `reprendPartie` la relance.
- **Construire une question** : `creeQ` essaie cinq fois, puis pose une question "Carrière mystère". La partie continue.
- **Décor** : `doux` entoure les effets visuels. S'ils échouent, ils sont sautés.
- **Erreur imprévue** : `panne` affiche l'écran de secours et `rentre` ramène à l'accueil. Si l'accueil échoue aussi, le jeu écarte la compétition, puis revient au dernier point de retour, puis repart à neuf en gardant l'ancien état dans `carton-plein-avant`.
- **Démarrage** : un petit script à part, écrit pour les navigateurs anciens, affiche un message si `cartonPret` n'est pas posé à la fin du chargement.
- **Compatibilité** : le code évite les fonctions apparues après 2021 ou prévoit un repli.

`pannes` liste les incidents de la session. Les tests exigent qu'elle reste vide.

## Le son

Tout est synthétisé par le navigateur, sans enregistrement ni échantillon. La musique est une composition originale : huit mesures en mi mineur, à 150 battements par minute.

- `moteur` crée le circuit au premier appui : effets et musique, volume général, compresseur. Sur iPhone, le type `ambient` respecte le bouton silencieux.
- `composer` calcule les cinq boucles de `PISTES` une seule fois, l'une après l'autre, hors du fil principal. Elles tournent ensuite ensemble.
- `ambiance(n)` change seulement les volumes, selon `DOSE`. Le coût pendant le jeu est donc très faible.
- `effet(nom)` joue une entrée de `SONS` et la vibration de `VIBRE`. L'effet `bon` monte d'un demi-ton par bonne réponse de suite.

## Le mouvement

Les effets bougent seulement `transform` et `opacity`, que le navigateur anime sans recalculer la page. Les calques (`eclat`, `impact`, `lame`) laissent passer les appuis et se retirent seuls. `calme()` les supprime si le réglage "Animations" est coupé ou si l'appareil demande moins de mouvement.

La classe `entre`, posée par `entree` pendant une demi-seconde, déclenche l'arrivée des blocs. Un écran simplement redessiné ne rejoue donc rien.

## Le temps de jeu

Il vit dans sa propre clé, `carton-plein-temps`, pour rester à l'écart des remises à zéro et des points de retour.

| Champ | Contenu |
|---|---|
| `d` | premier jour compté |
| `t` | total en secondes |
| `j` | secondes par jour, 400 jours au plus |
| `m` | secondes par minute, sur les deux dernières heures |

`releve` ajoute le temps toutes les 10 secondes et quand le jeu quitte l'écran. `bilanTemps` calcule les totaux affichés. La carte de joueur les contient depuis la version 2 de son format. La version 1 reste lisible.

## L'espace parent

Il vit dans sa propre clé, `carton-plein-parent`, hors des remises à zéro et de la carte de joueur. `lisPar` contrôle chaque valeur et passe au jour suivant.

| Champ | Contenu |
|---|---|
| `h`, `sel` | empreinte du code parental ; `h` vide veut dire désactivé |
| `lim`, `we` | minutes par jour, week-end libre |
| `bloc` | jour du retour, `x` pour une pause sans fin, ou rien |
| `u` | jour en cours : date `d`, secondes jouées `s`, minutes ajoutées `m` (999 : libre) |
| `es` | codes faux et heure du prochain essai |
| `dem`, `uses` | numéro de demande affiché, numéros déjà servis |
| `dep` | jour de l'activation |

- **Surveiller** : `surveille` passe chaque seconde. Il prévient, laisse finir la question, puis `voile` couvre le jeu avec `#verrou`. La zone de jeu devient inerte, et `absent()` arrête le chrono et la musique.
- **Compter** : `passe` ajoute les secondes au temps de jeu et au jour en cours.
- **Horloge** : le jour enregistré ne recule jamais. En ligne, `heureSure` lit l'heure du site du jeu et corrige un écart de plus de 15 minutes.
- **Code parental** : il est gardé sous forme d'empreinte PBKDF2. Quelqu'un qui sait modifier la mémoire du navigateur peut l'effacer.

### Les codes de secours

Le code du jeu est public : un code universel y serait lisible. Il existe donc 400 codes, un par numéro de demande de 100 à 499. Le jeu contient seulement leurs empreintes, dans `build/secours.json`.

```
python3 -I build/secours.py ../codes-de-secours.html
```

Cette commande tire de nouveaux codes, remplace `secours.json` et écrit une page privée, hors du dépôt. La page donne le code d'un numéro de demande, même sans connexion. Elle contient tous les codes en clair : la garder pour soi. Si elle est perdue ou divulguée, relancer la commande, reconstruire le jeu et le mettre en ligne. Les anciens codes ne marchent alors plus.

## L'installation et les autorisations

Le jeu garde l'évènement `beforeinstallprompt` dans `invite` et affiche un bouton. Sans cet évènement, `installe` montre les étapes de `PAS`. La fiche d'installation est ajoutée par le code, seulement en ligne, pour ne rien demander quand le jeu est ouvert comme un simple fichier.

`autorise` lit l'état réel de chaque fonction. Le jeu n'appelle aucune interface de caméra, de micro, de position ou de notification. La seule demande possible est `navigator.storage.persist`.

## Le hors réseau

`sw.js` est enregistré sur une adresse `.github.io` ou `localhost`. Il demande d'abord la page au réseau. Si la réponse manque ou tarde plus de 2,5 secondes, il affiche la copie locale et met la copie à jour en arrière-plan. Une réponse en erreur, une page coupée en route ou une page de connexion au wifi ne remplacent jamais cette copie. Avec un bon réseau, une nouvelle version est donc visible dès la première ouverture. Le fichier ouvert depuis un ordinateur n'a pas besoin de lui.

## Sécurité et vie privée

- **Aucune donnée envoyée** : ni mesure d'audience, ni compte, ni cookie. L'hébergeur de la page voit une visite, comme pour tout site.
- **Textes venus de l'extérieur** : les prénoms et les noms passent par `propre`, puis par `E` avant d'entrer dans la page.
- **Cartes relues** : contenu contrôlé valeur par valeur, et rien ne change sans l'accord de la personne. Une image sans motif valide est refusée.
- **Scores** : ils sont modifiables par une personne qui sait le faire, dans son navigateur ou dans un lien. C'est sans conséquence pour un jeu entre amis.
- **Prénom** : facultatif. Il reste sur l'appareil, sauf si la personne partage un lien ou sa carte de joueur, où il est lisible.
- **Dépôt** : il ne contient aucune donnée sur les personnes qui jouent. Un test refuse les adresses mail, les chemins d'un ordinateur personnel, les prénoms dans les liens d'exemple et les informations cachées dans les images.

## Mettre en ligne

1. Rendre le dépôt public si le compte GitHub est gratuit : "Settings", "Change visibility".
2. Dans "Settings", "Pages", choisir "Deploy from a branch", la branche `main` et le dossier `/ (root)`.
3. Ouvrir l'adresse au bout de quelques minutes et jouer une partie sur un téléphone.

Un dépôt public montre aussi son historique : chaque commit porte le nom et l'adresse mail de son auteur. GitHub fournit une adresse anonyme pour éviter de montrer la sienne, dans "Settings", "Emails".

Chaque envoi sur `main` met ensuite la page à jour. Un autre hébergeur de fichiers convient aussi : `index.html`, `sw.js`, `carton.webmanifest` et les trois icônes suffisent. Hors `.github.io`, il faut adapter `ADR`, le lien du README et la condition d'enregistrement de `sw.js`.

## Recettes de modification

| Besoin | Où | À vérifier |
|---|---|---|
| Ajouter un joueur | `build/carrieres.txt` ou `build/legendes.txt` | orthographe des clubs identique à `clubs.txt` |
| Mettre à jour un transfert | `build/transferts.txt` | le joueur existe déjà |
| Ajouter un geste | `build/gestes.json` | l'animation, puis `d` dans `MODES` si le nombre est cité |
| Ajouter une règle | `build/arbitre.json` | le titre court est unique |
| Ajouter un exercice | `build/ecole.json` | une seule bonne réponse |
| Ajouter un jeu | `MODES`, une vignette dans `vign`, puis sa place dans `ESPACES` | les mauvaises réponses, la fiche, la clé d'album |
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
