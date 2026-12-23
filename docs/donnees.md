# Données

- [Vue d'ensemble](#vue-densemble)
- [Fichiers saisis](#fichiers-saisis)
- [Données finales](#données-finales)
- [Conventions](#conventions)
- [Niveau de vérification](#niveau-de-vérification)
- [Sources et licences](#sources-et-licences)

## Vue d'ensemble

Le jeu croise des bases ouvertes, clonées dans `sources/`, et des fichiers saisis à la main dans `build/`. `build/construire.py` les assemble dans `build/donnees.json`.

Périmètre : football masculin, de 1970 à décembre 2026.

## Fichiers saisis

Les fichiers `.txt` contiennent une entrée par ligne, avec des champs séparés par `|`. Les lignes qui commencent par `#` sont des commentaires.

### Joueurs

Une carrière est une suite de passages séparés par `;`. Un passage s'écrit `Club début-fin`. Une fin vide signale un club actuel, une seule année un passage court, et ` p` un prêt.

| Fichier | Entrées | Champs |
|---|---|---|
| `legendes.txt` | 226 | nom, pays, poste (`G`, `D`, `M`, `A`), carrière |
| `carrieres.txt` | 342 | nom, pays, poste, année de naissance, notoriété, carrière |
| `transferts.txt` | 109 | nom, passages à ajouter à la suite |
| `jeunes.txt` | 61 | nom, pays, poste détaillé, ligne, année de naissance, carrière, fait marquant |
| `iconiques.txt` | 93 | nom, un mot, une phrase (entre guillemets si c'est une citation), l'histoire |

### Clubs et championnats

| Fichier | Entrées | Champs |
|---|---|---|
| `clubs.txt` | 206 | nom, pays, couleurs en toutes lettres, stade, surnom, deux couleurs |
| `couleurs.txt` | 139 | nom, deux couleurs, pour les clubs sans fiche |
| `ligues.txt` | 7 | code du championnat, clubs séparés par des virgules |
| `clubs_saisons.txt` | 114 | `nom d'origine=nom du jeu`, pour les classements |
| `saisons.json` | 314 | par championnat puis par année : trois premiers, buts du champion, nombre d'équipes, fiabilité du total |
| `finales.txt` | 57 | finales de Ligue des champions : année, vainqueur, finaliste, score, tirs au but, ville, buteurs des deux équipes, détail |
| `mls.txt` | 31 | finales de MLS : année, vainqueur, finaliste, score, tirs au but |
| `titres.py` | | palmarès des championnats, des coupes d'Europe, de la Coupe de France et des sélections |

### Traductions et divers

| Fichier | Rôle |
|---|---|
| `clubs_fr.py` | nom français des clubs venus des bases ouvertes |
| `pays.py` | nom français des pays et des villes |
| `qr.txt` | code à scanner : largeur, puis tracé SVG |
| `polices/` | polices Barlow au format woff2, avec leur licence |
| `gabarit.html`, `construire.py` | code du jeu et script de construction, voir [Documentation technique](technique.md) |

### tactiques.json

23 systèmes de jeu : `nom`, `schema` (par exemple `4-3-3`), `an`, `exemple`, `indices` (cinq, du plus vague au plus précis), `fiche`.

### gestes.json

61 gestes.

| Champ | Sens |
|---|---|
| `n`, `d1`, `ex`, `j` | nom, description courte, explication, spécialistes |
| `g`, `t` | famille (`dribble`, `frappe`, `ballon`, `defense`, `gardien`) et niveau de 1 à 3 |
| `v`, `d` | vue (`haut` ou `cote`) et durée en secondes |
| `J`, `B` | positions clés du joueur et du ballon |
| `D`, `C`, `A`, `A2`, `M` | défenseur ou gardien, coéquipier, adversaires, décalage d'un second adversaire, mur |
| `p`, `ec` | pied posé sur le ballon, défenseur aux jambes écartées |
| `but`, `dr`, `z` | but visible et son côté, défenseur de champ malgré le but, cadrage |
| `co` | le secret du geste, suivi de trois mauvaises réponses |
| `si` | une situation, suivie de trois mauvais gestes |
| `hi` | questions d'histoire : question, réponse, trois mauvaises réponses, explication |

Une position clé commence par l'instant, de 0 à 1. En vue du ciel, elle continue avec x, y et l'orientation. De côté, elle continue avec x, puis les angles du corps (hauteur, buste, jambes, bras). Pour le ballon : x, y et la hauteur de la courbe.

### arbitre.json

184 entrées, sous forme de listes : question, réponse, mauvaises réponses, explication, niveau, titre court, genre. Le genre vaut `s` pour une règle à connaître et `v` pour un vrai ou faux. Sans genre, c'est une décision à prendre. Les 13 signaux sont dessinés dans le code (`SIGN`).

### ecole.json

| Clé | Entrées | Contenu |
|---|---|---|
| `postes` | 14 | nom, numéro, position, rôle, exemples de joueurs |
| `scenes` | 47 | un choix de jeu : `id`, chapitre `ch`, titre `mot`, question `q`, coéquipiers `b`, adversaires `r`, ballon `ball`, quatre options `o` dont la première est la bonne, déplacements `av`, flèches `fl`, explication `ex` |
| `sys` | 12 | système et description |
| `tacq` | 16 | titre, question, réponse, trois mauvaises réponses, explication |
| `mots` | 41 | mot, définition, précision |

## Données finales

`donnees.json` contient un objet. Les noms sont courts car il est inclus dans la page.

| Clé | Entrées | Contenu |
|---|---|---|
| `joueurs` | 1 250 | `n` nom, `p` pays, `o` poste, `a` année de naissance, `t` niveau, `b` Ballon d'Or (classements, meilleure place, année), `m` Coupe du monde (éditions, buts avant 2026, buts en 2026), `c` carrière |
| `clubs` | 64 | clubs titrés : fiche et palmarès (`l` championnat, `c1` à `c4` coupes d'Europe, `cf` Coupe de France) |
| `fiches` | 142 | autres clubs : `co` couleurs, `s` stade, `su` surnom |
| `sel` | 36 | sélections : `z` continent, `w` Coupe du monde, `eu` Europe, `ca` Copa América, `af` Afrique, `f` finales perdues, `d` demi-finales, `bt` meilleur buteur |
| `tac` | 23 | systèmes de jeu |
| `onze` | 76 | onze de demi-finales et de finales de Coupe du monde, avec les remplaçants |
| `matchs` | 177 | matchs à élimination directe de Coupe du monde et de Championnat d'Europe, avec les buteurs |
| `coul` | 278 | couleurs des maillots |
| `c1`, `mlsc` | 57 et 31 | finales de Ligue des champions et de MLS |
| `ligues`, `saisons`, `titres` | 7, 314 et 11 | clubs, classements et vainqueurs |
| `bo`, `ed` | 56 et 15 | podiums du Ballon d'Or, éditions de la Coupe du monde |
| `jeunes`, `ico` | 61 et 93 | jeunes joueurs, mode extrême |
| `geste`, `arb`, `eco` | 61, 184 et 5 | contenus de `gestes.json`, `arbitre.json` et `ecole.json` |
| `qr` | | code à scanner |

Le niveau `t` va de 1 (très connu) à 3 (rare). Pour les joueurs, il vient d'un score de notoriété : classements au Ballon d'Or, matchs et buts en Coupe du monde, présence dans la liste des légendes.

## Conventions

- **Années** : une saison porte l'année de sa fin. 2026 désigne la saison 2025-2026.
- **Palmarès** : compté depuis 1970. Les titres retirés ou non attribués sont exclus (France 1993, Italie 2005). Le titre italien 2006 revient à l'Inter.
- **Allemagne** : regroupe les titres de l'Allemagne de l'Ouest.
- **Coupe d'Afrique 2025** : absente, car son vainqueur a été contesté après la finale.
- **Carrières** : clubs seniors seulement, sans les équipes réserves. Quelques passages très courts peuvent manquer. La mention "prêt" est parfois déduite des dates.
- **Portugal** : classements disponibles depuis 1995.
- **Maillots** : dessins simplifiés à deux couleurs, sans blason ni logo.

## Niveau de vérification

| Contenu | Contrôle |
|---|---|
| Coupe du monde, Championnat d'Europe, buteurs | bases ouvertes, total des buts vérifié par le script |
| Carrières saisies | comparées avec Wikidata |
| Champions nationaux et titres des sélections | recoupés avec d'autres bases ouvertes |
| Vainqueurs et scores des finales de Ligue des champions | cohérence vérifiée par le script |
| Citations du mode extrême | recherchées une par une |
| Nouveautés d'arbitrage 2026-2027 | recoupées en ligne |
| Buteurs des finales de Ligue des champions, coupes C2 et C3, Coupe de France avant 2026 | rédigés sans second contrôle |
| Fiches tactiques, conseils, histoires des gestes, leçons, règles d'arbitrage classiques | rédigés sans second contrôle |

Une erreur se corrige dans le fichier saisi, puis par une nouvelle construction.

## Sources et licences

| Source | Usage | Licence |
|---|---|---|
| [Fjelstul World Cup Database](https://github.com/jfjelstul/worldcup), © 2023 Joshua C. Fjelstul, Ph.D. | onze, listes, buteurs. Données filtrées depuis 1970 et traduites | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode) |
| [International football results](https://github.com/martj42/international_results), Mart Jürisoo | matchs et buteurs des sélections | CC0 |
| [FootGuess](https://github.com/HaimiRich99/footguess) | carrières issues de Wikipédia. Clubs filtrés et traduits | Apache 2.0, contenu CC BY-SA |
| [Reep](https://github.com/withqwerty/reep), d'après Wikidata | pays, poste, année de naissance | CC0 |
| [Ballon d'ata](https://github.com/SpoicyCurri/ballon-d-ata) | classements du Ballon d'Or | MIT |
| [openfootball](https://github.com/openfootball) | classements des championnats, contrôle | CC0 |
| [engsoccerdata](https://github.com/jalapic/engsoccerdata) | classements des championnats, contrôle | voir le dépôt d'origine |
| [Wikidata](https://www.wikidata.org) | carrières ajoutées, transferts, contrôle | CC0 |
| [Barlow](https://github.com/jpt/barlow) | polices | OFL 1.1 |

Les données dérivées de sources CC BY-SA restent sous cette licence, y compris dans `index.html` et `build/donnees.json`.
