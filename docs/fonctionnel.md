# Documentation fonctionnelle

Ce que fait Carton plein, vu par la personne qui joue. Les noms entre `accents graves` sont les identifiants utilisés dans le code.

- [Vue d'ensemble](#vue-densemble)
- [Les écrans](#les-écrans)
- [Le déroulé d'une question](#le-déroulé-dune-question)
- [Les jeux](#les-jeux)
- [Les façons de jouer](#les-façons-de-jouer)
- [Les compétitions](#les-compétitions)
- [Les tirs au but](#les-tirs-au-but)
- [La séance de tactique](#la-séance-de-tactique)
- [La progression](#la-progression)
- [L'album](#lalbum)
- [Les réglages](#les-réglages)
- [Son et mouvement](#son-et-mouvement)
- [Le temps de jeu](#le-temps-de-jeu)
- [L'espace parent](#lespace-parent)
- [Installer sur l'écran d'accueil](#installer-sur-lécran-daccueil)
- [Les autorisations](#les-autorisations)
- [Quand quelque chose se passe mal](#quand-quelque-chose-se-passe-mal)
- [Sauvegarder, recharger, effacer](#sauvegarder-recharger-effacer)
- [Partager et offrir](#partager-et-offrir)
- [Accessibilité](#accessibilité)
- [Limites connues](#limites-connues)

## Vue d'ensemble

Le jeu vise un enfant ou un adolescent qui aime le football, et reste jouable par un adulte. Il poursuit trois buts : tester ses connaissances, les enrichir à chaque réponse, et comprendre le jeu (postes, choix, règles).

Trois principes guident toutes les règles :

1. **Une réponse apprend toujours quelque chose.** Juste ou fausse, elle ouvre une fiche avec l'histoire complète.
2. **L'information arrive petit à petit.** Plus la réponse est rapide, plus elle rapporte.
3. **Rien n'est perdu.** Chaque partie nourrit l'album, les points et les statistiques, même en cas de défaite.

## Les écrans

| Écran | Identifiant | Contenu |
|---|---|---|
| Jouer | `accueil` | partie à reprendre, défi du jour, grand mélange, rang, puis trois espaces : Compétitions, Quiz, Entraînement |
| Compétitions | `competitions` | coupes, championnats, tirs au but |
| Quiz | `quiz` | jeux sur les joueurs, les clubs et les matchs, puis les thèmes |
| Entraînement | `ecole` | gestes, arbitrage et tactique, avec une épreuve par sujet |
| Album | `album` | les vignettes, avec recherche et filtres |
| Vitrine | `vitrine` | "Mon palmarès" (trophées, succès) et "Ma progression" (courbe, réussite par jeu) |
| Réglages | `reglages` | une liste de zones, avec la valeur en cours ; chaque zone a son petit écran |
| Partage | `partage` | défi entre copains, envoi du jeu, duel |
| Règles et sources | `infos` | règles résumées, précisions, sources et licences |

Trois écrans apparaissent seulement dans certains cas : l'**accueil de bienvenue** (prénom, club, niveau) à la première ouverture, le **cadeau** si l'adresse contient `#pour=`, et le **défi reçu** si elle contient `#defi=`.

La navigation se trouve en bas sur téléphone, en haut sur grand écran. Pendant une partie, elle laisse place à un lien "Quitter". Le bouton retour du téléphone ramène à l'écran précédent. Dans une zone des réglages, il ramène d'abord à la liste.

**L'accueil met une seule action en avant**, en jaune : la partie à reprendre s'il y en a une, sinon le défi du jour, sinon le grand mélange quand le défi du jour est fait. Plus bas, une seule question : "Tu veux jouer à quoi ?", et trois espaces pour y répondre. Quand des exercices de tactique sont à revoir, l'espace "Entraînement" l'indique et s'ouvre sur eux.

### Les trois espaces

Chaque espace répond à une envie, et chaque jeu a une seule place.

| Espace | Envie | Onglets |
|---|---|---|
| Compétitions | choisir une équipe et gagner la coupe | Coupes (avec les tirs au but), Championnats |
| Quiz | deviner un joueur, un club ou un match | Joueurs, Clubs, Matchs, Thèmes |
| Entraînement | progresser en gestes, arbitrage et tactique | Gestes, Arbitrage, Tactique |

- **Niveau** : il se choisit en haut de chaque espace et vaut pour tout le jeu.
- **Onglet** : le dernier ouvert est retenu jusqu'à la fermeture du jeu.
- **Premier essai** : une page rappelle le but, les points et les aides avant de lancer le chrono. Ensuite, le jeu démarre directement.
- **Retour** : "Quitter", le bouton retour du téléphone et la fin d'une partie ramènent à l'espace et à l'onglet de départ.
- **Résultat** : une à trois étoiles (la moitié, les trois quarts ou toutes les réponses justes), un bouton principal pour rejouer, puis une proposition : le niveau supérieur à partir de 85 % de bonnes réponses, sinon un jeu voisin.

## Le déroulé d'une question

```mermaid
flowchart LR
  A[Premier indice] --> B{Réponse ?}
  B -- "le temps passe" --> C[Indice suivant, moins de points]
  C --> B
  B -- juste --> D[Points gagnés]
  B -- fausse --> E{Encore un essai ?}
  E -- oui --> C
  E -- non --> F[Zéro point]
  B -- "temps écoulé ou Je passe" --> F
  D --> G[Fiche et vignette]
  F --> G
```

### Les niveaux

| Niveau | Identifiant | Réponse | Sujets | Essais | Temps par indice | Points | Trophée |
|---|---|---|---|---|---|---|---|
| Espoir | `espoir` | quatre choix | les plus connus | 2 | 13 s | x 1 | bronze |
| Pro | `pro` | à écrire, avec propositions | connus et confirmés | 3 | 11 s | x 1,5 | argent |
| Légende | `legende` | à écrire, avec propositions | tous | 3 | 9 s | x 2 | or |

Certaines questions gardent des choix à tous les niveaux : arbitrage, hors-jeu, tactique, lecture du jeu et une partie des gestes. Aux niveaux Pro et Légende, elles laissent alors un seul essai. Les questions à deux choix laissent un seul essai partout.

Pour écrire une réponse, il suffit de deux lettres : le jeu propose jusqu'à six noms, sans tenir compte des accents ni des majuscules.

### Les points

Une question vaut 100 points au départ et descend jusqu'à 20 à mesure que le temps passe. Le résultat est multiplié par le niveau, puis par 3 en mode extrême, puis par 2 lors d'un moment fort de compétition. Une bonne réponse rapporte au moins 5 points.

Une erreur avance le chrono d'un demi-indice. Demander un indice avance le chrono jusqu'à l'indice suivant.

**La zone.** Après trois bonnes réponses de suite, la question suivante rapporte 1,5 fois plus. À partir de cinq, elle rapporte le double. Une erreur en fait sortir. La zone ne joue ni en compétition, ni à l'école, ni en duel sur le même écran.

### Le duel contre Jade

Chaque partie hors compétition, école et défi entre copains est un duel contre Jade, la rivale. Une barre montre les deux scores à chaque question.

- **Un plan tiré d'avance** : les points de Jade sont fixés avant la première question. Elle ne réagit donc pas aux réponses du joueur.
- **Une force qui s'adapte** : elle part du niveau moyen du joueur, monte après une défaite de Jade et baisse après sa victoire. En simulation, un débutant comme un expert gagne environ six duels sur dix.
- **Après la partie** : le score final, le bilan des duels et une revanche.
- **Son histoire** : une page se débloque après 1, 3, 7, 15 et 30 victoires. Elle se relit dans la vitrine. Son ton change avec ces pages et avec le rang.

Une carte de joueur ne garde pas le nombre exact de victoires. Les succès liés à Jade redonnent les paliers de 1, 7 et 30 victoires.

### Les aides

| Aide | Effet | Disponible |
|---|---|---|
| Indice | montre l'indice suivant tout de suite | si la question a plusieurs indices |
| VAR | retire deux mauvaises réponses, ou propose quatre choix s'il faut écrire | une par partie ou par match, deux par championnat ou défi |
| Pause | arrête le chrono pour la question en cours | comme la VAR, si le chrono est actif |
| Je passe | abandonne la question et montre la réponse | toujours |

Le défi du jour, le duel et les défis entre copains se jouent sans VAR ni pause, pour rester équitables.

## Les jeux

| Jeu | Identifiant | Ce qu'il propose | Indices |
|---|---|---|---|
| Carrière mystère | `carriere` | Devine le joueur grâce à ses clubs. | 4 à 8 : les clubs dans l'ordre, puis pays et poste, puis initiales |
| Palmarès mystère | `palmares` | Devine l'équipe grâce à ses titres. | 3 à 8 : les titres, puis pays ou continent, couleurs, stade et surnom |
| Tableau noir | `tactique` | Reconnais le système de jeu qui se dessine. | 5 : le schéma se dessine pendant que les indices tombent |
| L'absent du onze | `onze` | Trouve le joueur qui manque dans l'équipe. | 5 : match, numéro, Ballon d'Or, initiales, nom à trous |
| Match de légende | `match` | Devine l'affiche grâce au score et aux buteurs. | 4 à 7 : compétition, buteurs, lieu, année |
| Vestiaire mystère | `vestiaire` | Devine le club où ils ont tous joué. | 6 ou 7 : des joueurs passés par le club, puis des repères |
| Champion de l'année | `champion` | Trouve le champion de la saison. | 4 à 6 : saison, rivaux, points ou buts, puis repères |
| Finale de légende | `finale` | Trouve qui a gagné la Ligue des champions cette année-là. | 4 à 7 : année, ville, buteurs, adversaire |
| Machine à remonter le temps | `edition` | Devine de quelle année date cette Coupe du monde. | 6 : mascotte, buts, meilleur buteur, pays hôte |
| Ballon d'Or de l'année | `ballon` | Les meilleurs joueurs du monde, année par année | 6 ou 7 : le podium et le profil du vainqueur |
| Jeune pépite | `pepite` | Ils sont nés en 2003 ou après, et ils arrivent. | 5 à 7 : poste, génération, clubs, fait marquant |
| Club mystère | `blason` | Devine le club grâce à son maillot et son stade. | 4 à 6 : maillot, couleurs, pays, joueurs, surnom, stade, initiales |
| Le buteur oublié | `buteur` | Trouve le nom effacé de la feuille de match. | 4 : tous les autres buts, puis équipe, initiales, nom à trous |
| Héros du Mondial | `heros` | Devine le joueur grâce à ses Coupes du monde. | 5 : Coupes du monde jouées, poste et buts, club, pays, initiales |
| Mode extrême | `extreme` | Devine le joueur avec un seul mot. | 4 : un mot, une phrase, pays et poste, initiales |
| Gestes techniques | `geste` | Reconnais les gestes des stars, au ralenti. | 1 à 4 selon le type de question |
| L'arbitre, c'est toi | `arbitre` | Siffle, sors le carton ou laisse jouer. | 1 |
| L'œil de l'arbitre | `oeil` | But ou pas but ? Décide en un clin d'œil. | 1 |
| Lève la tête | `lecture` | Trouve le joueur libre avant la fin du chrono. | 1 |
| Hors-jeu ou pas ? | `horsjeu` | Lève le drapeau ou laisse jouer. | 1 |
| Séance de tactique | `ecole` | Apprends les postes et les bons choix. | 1 |

### Quand une question change de forme

- **Gestes techniques** : nommer le geste animé, le retrouver parmi quatre animations, connaître son secret, choisir le bon selon la situation, deviner son histoire, ou le reconnaître par sa description. Un bouton "Ralenti" aide à observer.
- **L'arbitre, c'est toi** : prendre une décision, connaître une règle ou un chiffre, dire si c'est vrai ou faux, lire un signal, montrer un signal.
- **L'œil de l'arbitre** : but ou pas but, sorti ou en jeu, penalty ou coup franc, reprise du jeu. Les situations sont créées à chaque question.
- **Lève la tête** : joueur libre, bonne passe, espace libre, surnombre, ligne de hors-jeu, pressing. Les situations sont créées à chaque question, avec une seule bonne réponse.
- **Hors-jeu ou pas ?** : cas simples, même ligne, passe en retrait, départ dans son camp, touche, gardien sorti. Les situations sont créées à chaque question.

## Les façons de jouer

| Façon | Identifiant | Règle |
|---|---|---|
| Jeu libre | nom du jeu | 5, 8 ou 12 questions du même jeu, avec un record par niveau et par longueur |
| Grand mélange | `mix` | des questions de jeux différents |
| Défi du jour | `jour` | 5 questions, les mêmes pour tous au même niveau. Le score de la première partie est retenu |
| Compétition | `comp` | voir [Les compétitions](#les-compétitions) |
| Tirs au but | `tirs` | voir [Les tirs au but](#les-tirs-au-but) |
| Duel | réglage "Joueurs" | deux personnes répondent chacune à leur tour sur le même écran. Le nombre de questions est arrondi au nombre pair supérieur |
| Défi entre copains | lien | mêmes questions, même chrono, un score à battre |

Le jeu évite les répétitions : environ 70 % des sujets possibles passent avant qu'un sujet revienne.

## Les compétitions

Une coupe ou un championnat peut attendre pendant qu'une épreuve se joue : le jeu garde une compétition avec équipe et une épreuve sans équipe. Chacune se garde à chaque question, et l'accueil propose de les reprendre. En lancer une autre du même type demande une confirmation.

Les huit défis sans équipe se trouvent là où est leur sujet : cinq dans l'onglet "Thèmes" du quiz, et une "Épreuve" au bout de chaque onglet de l'entraînement.

Pour choisir son équipe, l'équipe favorite est en premier et une recherche apparaît au-delà de douze équipes.

| Compétition | Identifiant | Format | Longueur | Équipes | Jeux utilisés |
|---|---|---|---|---|---|
| Coupe du monde | `cm` | coupe | 5 matchs | 35 | Match de légende, L'absent du onze, Machine à remonter le temps, Palmarès mystère, Héros du Mondial, Le buteur oublié |
| Ligue des champions | `c1` | coupe | 4 matchs | 47 | Finale de légende, Vestiaire mystère, Palmarès mystère, Carrière mystère, Club mystère |
| Championnat d'Europe | `eu` | coupe | 4 matchs | 15 | Match de légende, Le buteur oublié, Palmarès mystère, Carrière mystère |
| France | `FRA` | championnat | 10 journées | 20 | Champion de l'année, Vestiaire mystère, Carrière mystère, Palmarès mystère, Club mystère |
| Angleterre | `ENG` | championnat | 10 journées | 20 | Champion de l'année, Vestiaire mystère, Carrière mystère, Palmarès mystère, Club mystère |
| Espagne | `ESP` | championnat | 10 journées | 20 | Champion de l'année, Vestiaire mystère, Carrière mystère, Palmarès mystère, Club mystère |
| Italie | `ITA` | championnat | 10 journées | 20 | Champion de l'année, Vestiaire mystère, Carrière mystère, Palmarès mystère, Club mystère |
| Allemagne | `GER` | championnat | 10 journées | 20 | Champion de l'année, Vestiaire mystère, Carrière mystère, Palmarès mystère, Club mystère |
| Portugal | `POR` | championnat | 10 journées | 13 | Champion de l'année, Vestiaire mystère, Carrière mystère, Palmarès mystère, Club mystère |
| MLS | `MLS` | championnat | 10 journées | 20 | Champion de l'année, Vestiaire mystère, Carrière mystère, Palmarès mystère, Club mystère |
| Les pépites | `jeunes` | défi | 10 questions | sans équipe | Jeune pépite, Carrière mystère |
| Les Bleus | `bleus` | défi | 10 questions | sans équipe | Carrière mystère, Match de légende, L'absent du onze, Héros du Mondial, Le buteur oublié |
| Ballon d'Or | `ballon` | défi | 10 questions | sans équipe | Ballon d'Or de l'année, Carrière mystère, Mode extrême |
| Avant 1990 | `legendes` | défi | 10 questions | sans équipe | Carrière mystère, Match de légende, L'absent du onze, Finale de légende, Ballon d'Or de l'année, Le buteur oublié, Héros du Mondial |
| Mode extrême | `motunique` | défi | 10 questions | sans équipe | Mode extrême |
| Super arbitre | `sifflet` | défi | 10 questions | sans équipe | L'arbitre, c'est toi, Hors-jeu ou pas ?, L'œil de l'arbitre |
| Les artistes | `gestes` | défi | 10 questions | sans équipe | Gestes techniques |
| Le banc de touche | `coach` | défi | 10 questions | sans équipe | Séance de tactique, Lève la tête, Tableau noir |

Dans les coupes et les championnats, environ 70 % des questions portent sur l'équipe jouée ou sur son adversaire quand la base le permet. L'écran affiche alors "Spécial" suivi du nom de l'équipe.

### Le tableau de score

Il reste en haut de l'écran pendant toute la compétition.

- **Coupe** : maillots, score, tour, puis le film du match. Chaque action a sa minute et se remplit en jaune (but marqué) ou en rouge (but encaissé). Les moments forts sont soulignés.
- **Championnat** : points, adversaire du jour, place au classement, puis les dix résultats (V, N, D) avec les chocs annoncés.
- **Défi** : points obtenus, seuil des 9 points marqué en rouge.
- **Élan** : une jauge, dans les coupes et les défis.

### Les coupes

Un match compte quatre actions. Une bonne réponse donne un but, une mauvaise en donne un à l'adversaire.

| Moment | Quand | Effet |
|---|---|---|
| Moment fort | 2e ou 3e action, les deux en finale | le but compte double, des deux côtés |
| Tout ou rien | avant la 4e action, au choix | but double des deux côtés, un seul essai, 30 % de temps en moins, sans joker. L'autre choix, "Jouer placé", garde une action normale |
| Contre-attaque | quand la jauge d'élan est pleine | une question éclair : un but à prendre, rien à perdre |
| Temps additionnel | un seul but d'écart après 4 actions | une action de plus à la 90+3, avec 20 % de temps en moins |
| Tirs au but | égalité à la fin | cinq tirs chacun, puis mort subite |

Une seconde chance par compétition permet de rejouer un match perdu. À partir du quart de finale, l'adversaire est tiré parmi les six équipes les plus titrées encore disponibles. Un résumé du match s'affiche à la fin.

Le choix "Tout ou rien" est proposé sauf si l'écart atteint 4 buts.

### L'élan

| Réponse | Effet sur la jauge |
|---|---|
| juste, dans les 35 premiers % du temps | + 60 |
| juste, plus tard | + 40 |
| fausse | - 30 |

À 100, la jauge repart de zéro et déclenche une contre-attaque (coupe) ou une question bonus (défi).

### Les championnats

Dix journées, cinq rivaux suivis au classement.

| Réponse | Résultat | Points |
|---|---|---|
| juste, dans les 60 premiers % des indices | victoire | 3 |
| juste, plus tard | match nul | 1 |
| fausse | défaite | 0 |

- **But à la 90e** : après un match nul, une question éclair peut transformer le nul en victoire.
- **Chocs** : les journées 4, 7 et 10 opposent à un rival direct. Gagner le laisse à zéro point, perdre lui en donne trois. La 10e journée oppose toujours au meilleur rival : c'est le match du titre.
- **Course au titre** : une courbe compare les points journée après journée, à la mi-saison et à la fin.
- **Titre** : il faut finir premier. À égalité de points, la personne qui joue passe devant.

Les résultats des rivaux hors chocs sont tirés au sort. Ils gagnent plus souvent aux niveaux Pro et Légende.

### Les défis

Dix questions, 9 points pour le trophée.

- **Questions en or** : la 5e et la 10e valent deux points.
- **Question bonus** : quand l'élan est plein, une question en plus offre un point sans risque.

### Les trophées

Une victoire rapporte un trophée dans le métal du niveau joué. Un premier trophée rapporte 300 points de rang au niveau Espoir, 600 au niveau Pro et 1 000 au niveau Légende. Une victoire déjà obtenue au même niveau rapporte 100 points. Chaque match de coupe gagné rapporte 50 points.

## Les tirs au but

Une question courte, quatre coins du but, une réponse par coin. Le temps dépend du niveau (12, 9 ou 7 secondes) et du réglage du chrono.

- **Série libre** : marquer le plus possible avant trois ratés. Le record est gardé.
- **En compétition** : cinq tirs chacun, puis mort subite. Le tireur adverse marque dans 68 % des cas. Un message signale la balle de match ou le tir à ne pas manquer.

Les questions éclair (contre-attaque et but à la 90e) utilisent la même réserve de questions et les mêmes temps.

## La séance de tactique

| Chapitre | Identifiant | Contenu | Exercices |
|---|---|---|---|
| Lire le jeu | `lire` | Voir le joueur libre, la passe et l'espace, avec des situations toujours nouvelles | 6 |
| Les postes | `postes` | Qui joue où, et pour faire quoi | 56 |
| Avec le ballon | `ballon` | Appels, passes et espaces à créer | 16 |
| Sans le ballon | `sans` | Se placer, couvrir, presser | 16 |
| Au bon moment | `temps` | Contre-attaques, corners et fins de match | 15 |
| Les systèmes | `systemes` | Reconnaître un 4-3-3 et comprendre à quoi il sert | 28 |
| Les mots du foot | `mots` | Parler comme un entraîneur ou un commentateur | 82 |

Une séance compte huit exercices sans chrono : d'abord ceux qu'il faut revoir (cinq au plus), puis des nouveaux. Une bonne réponse du premier coup repousse la révision de 1, 3, 7, 16 puis 35 jours. Une erreur fait reculer de deux paliers et ramène l'exercice le jour même. Un exercice est maîtrisé après deux réussites.

Les postes se travaillent de quatre façons : montrer le poste sur le terrain, le nommer, le reconnaître à son rôle, trouver un joueur connu à ce poste. Les mots du foot se travaillent dans les deux sens.

La séance et ses chapitres se trouvent dans "Entraînement", onglet "Tactique", avec "Lève la tête" et "Tableau noir".

## La progression

### Les rangs

Chaque point gagné compte pour le rang. Un but aux tirs au but rapporte 10 points, une question éclair réussie 20, un succès 100.

| Rang | À partir de |
|---|---|
| Ramasseur de balles | 0 |
| Remplaçant | 300 |
| Titulaire | 900 |
| Buteur | 2000 |
| Capitaine | 4000 |
| International | 7000 |
| Star mondiale | 12000 |
| Ballon d'Or | 20000 |
| Légende du foot | 35000 |

### Les succès

Il y en a 38, plus un succès caché. Chacun se gagne une fois.

| Succès | Identifiant | Comment le gagner |
|---|---|---|
| Premier but | `but` | Trouver une première bonne réponse |
| Coup de tonnerre | `eclair` | Répondre juste dès le premier indice |
| Carton plein | `parfait` | Réussir toutes les questions d'une partie |
| Sang-froid | `tab5` | Marquer 5 tirs au but dans une série |
| Roi du point de penalty | `tab15` | Marquer 15 tirs au but dans une série |
| Au bout du suspense | `seance` | Gagner une séance de tirs au but en compétition |
| Contre assassin | `contre` | Marquer sur une contre-attaque |
| Tout ou rien | `toutrien` | Marquer le but double de la dernière action |
| Au bout du temps additionnel | `arrache` | Égaliser à la 90+3 |
| But à la 90e | `fin90` | Transformer un match nul en victoire |
| Patron du choc | `choc` | Battre un rival direct en championnat |
| La remontée | `remonte` | Gagner un match après avoir été mené 2 à 0 |
| Sur le toit du monde | `monde` | Gagner la Coupe du monde |
| La coupe aux grandes oreilles | `europe` | Gagner la Ligue des champions |
| Le triplé | `trois` | Gagner trois compétitions différentes |
| Tour d'Europe | `tour` | Gagner les six championnats européens |
| En or massif | `or` | Gagner une compétition au niveau Légende |
| Plus rien à gagner | `tout` | Gagner toutes les compétitions |
| Fidèle au poste | `jour3` | Jouer le défi du jour 3 jours de suite |
| Une semaine pleine | `jour7` | Jouer le défi du jour 7 jours de suite |
| Collection lancée | `alb50` | Réunir 50 vignettes |
| Grand collectionneur | `alb300` | Réunir 300 vignettes |
| Œil de recruteur | `recru` | Retrouver 15 jeunes pépites |
| Ça brille | `brill` | Réunir 10 vignettes brillantes |
| Un mot suffit | `unmot` | Trouver un joueur avec un seul mot en mode extrême |
| Magicien du ballon | `magie` | Trouver 15 gestes techniques |
| Virtuose | `virtuose` | Trouver 45 gestes techniques |
| Maître du sifflet | `sifflet` | Trouver 25 décisions ou signaux d'arbitre |
| Arbitre international | `inter` | Trouver 100 règles, décisions ou signaux |
| Œil de lynx | `lynx` | Juger 30 hors-jeu sans se tromper |
| Bon élève | `eleve` | Maîtriser 10 exercices de tactique |
| Entraîneur adjoint | `adjoint` | Maîtriser 60 exercices de tactique |
| Futur entraîneur | `coach` | Maîtriser tous les exercices de tactique |
| Esprit d'équipe | `copain` | Envoyer le jeu ou un défi à un copain |
| Chambrage autorisé | `defi` | Gagner le défi d'un copain |
| Elle a retenu ton nom | `jade1` | Battre Jade une première fois |
| Dans son carnet | `jade7` | Battre Jade 7 fois |
| Deux numéros 10 | `jade30` | Battre Jade 30 fois et finir son histoire |

### La surprise

Le jeu cache une surprise, pensée pour une personne qui joue régulièrement. Le détail est replié pour ne pas gâcher la découverte.

<details>
<summary>Dévoiler la surprise</summary>

**Le principe** : refaire la carrière de Kylian Mbappé, maillot après maillot, jusqu'au Real Madrid.

1. Gagner sa vignette, puis celles de Monaco, du Paris SG et du Real Madrid.
2. Dans l'album, ouvrir la fiche du joueur. Une phrase en italique met sur la voie.
3. Ouvrir ensuite les fiches des trois clubs, dans l'ordre de sa carrière et sans autre équipe entre eux. Le jeu compte : "Uno...", "Dos...".
4. Au troisième club, l'histoire commence, en trois tableaux : l'invitation au Real Madrid juste avant ses 14 ans, la présentation au stade Santiago-Bernabéu en 2024, puis l'affiche de la personne qui joue, avec son prénom.

**La récompense** : le succès `reve`, "Rêve d'enfant", et la "Tenue de rêve", un maillot blanc et or pour l'affiche de l'accueil. Elle se change dans les réglages (clé `tenue`). La fiche du joueur permet ensuite de revoir la surprise.

**Le dosage** :

- Rien ne l'annonce à une personne qui débute. La vitrine compte 38 succès.
- Après cinq jours de jeu, si la vignette du joueur manque encore, il sort un peu plus souvent dans "Carrière mystère" et "Héros du Mondial" en jeu libre.
- Après cinq jours de jeu et avec sa vignette, une ligne "?" apparaît au bas des succès : "Trois maillots, dans le bon ordre. La route est dans ton album."

**Les faits** : l'invitation, la voiture de Zinédine Zidane et la question des chaussures viennent du [récit de Kylian Mbappé](https://www.managingmadrid.com/2020/2/26/21154240/mbappe-at-14-i-trained-with-real-zidane-picked-us-up-in-his-car-and-i-thought-do-i-take-my-shoes-off) publié en 2020. La présentation du 16 juillet 2024 est racontée par le [Real Madrid](https://www.realmadrid.com/fr-FR/actualites/football/equipe-premiere/latest-news/mbappe-presentado-como-nuevo-jugador-del-real-madrid-16-07-2024) et par [Maxifoot](https://m.maxifoot.fr/football/article-58378.htm). Les dessins ne montrent ni visage ni blason.

</details>

### Les statistiques

"Ma progression" montre le taux de réussite global, les bonnes réponses des 14 derniers jours, la réussite par jeu, les trois jeux à travailler (moins de 70 % sur au moins quatre questions) et l'avancement de chaque chapitre de tactique.

## L'album

Chaque question répondue ajoute une vignette. Elle porte un état :

| État | Condition |
|---|---|
| À revoir | la réponse a été donnée par le jeu |
| Gagnée | bonne réponse |
| Brillante | bonne réponse au premier indice, sur une question d'au moins trois indices |

Le meilleur état est conservé. Une vignette ouvre la fiche complète, avec un passage à la précédente ou à la suivante. Quatre filtres existent : mes vignettes, brillantes, à revoir, manquantes. Les manquantes montrent un indice sans donner le nom.

| Catégorie | Identifiant | Vignettes |
|---|---|---|
| Joueurs | `j` | 1244 |
| Jeunes pépites | `y` | 61 |
| Équipes | `c` | 242 |
| Matchs | `m` | 177 |
| Onze de départ | `o` | 76 |
| Systèmes de jeu | `t` | 23 |
| Gestes | `g` | 61 |
| Règles | `r` | 197 |
| Leçons | `e` | 130 |
| **Total** | | **2211** |

## Les réglages

L'écran s'ouvre sur une liste. Chaque ligne montre la valeur en cours et ouvre sa zone.

| Groupe | Zones |
|---|---|
| Jouer | Mon profil, Mes parties, Son et image |
| Suivre | Ma progression, Temps de jeu, Espace parent |
| Le jeu | Installer le jeu, Jouer avec un copain, Règles et sources, Autorisations |
| Effacer | Repartir de zéro |

Les préférences sont dans les trois premières zones :

| Réglage | Clé | Valeurs | Par défaut |
|---|---|---|---|
| Ton prénom | `prenom` | 16 caractères au plus | vide |
| Ton club | `club` | un club ou aucun ; le jeu prend ses couleurs | aucun |
| Niveau | `niv` | Espoir, Pro, Légende | Espoir |
| Chrono | `vit` | Sans, Tranquille (x 1,7), Normal, Rapide (x 0,7) | Normal |
| Époque | `ep` | Toutes, 1970-1989, 1990-2009, Depuis 2010 | Toutes |
| Questions par partie | `nb` | 5, 8, 12 | 8 |
| Joueurs | `duel`, `noms` | Solo ou Duel, avec les deux noms | Solo |
| Musique | `mus` | Sans, Douce, Forte | Douce |
| Sons | `son` | Oui, Non | Oui |
| Vibrations | `vib` | Oui, Non | Oui |
| Animations | `anim` | Oui, Non | Oui |
| Grand texte | `grand` | Oui, Non | Non |

L'époque s'applique aux jeux libres et au grand mélange. Les compétitions ont leur propre sélection. Le défi du jour et les défis entre copains gardent le chrono normal et toutes les époques.

Un bouton en forme de haut-parleur, en haut de chaque écran, coupe et remet tout le son d'une touche.

## Son et mouvement

La musique suit la tension du match :

| Tension | Quand | Ce que l'on entend |
|---|---|---|
| 0 | menus, séance de tactique, écrans de résultat | une nappe calme |
| 1 | question normale | le pouls : basse et grosse caisse |
| 2 | moment fort, annonce, derniers 30 % du chrono | l'attaque : caisse claire et basse saturée |
| 3 | série de 3 bonnes réponses ou plus | une mélodie rapide en plus |

En compétition, les tribunes s'ajoutent et montent avec la tension. Le son se tait dès que le jeu quitte l'écran.

- **Arrivée d'une question** : une lame de lumière traverse l'écran et les blocs entrent l'un après l'autre. Les boutons répondent tout de suite.
- **Réponse** : des traits partent du doigt et la carte tremble. En compétition, un but envoie le ballon vers l'écran.
- **Moment fort** : trois bandes dessinées, le crampon, le regard et le ballon, entrent avant le titre.
- **Série** : à partir de deux bonnes réponses de suite, un compteur s'affiche. À trois, la zone s'ouvre, voir [Les points](#les-points). Elle repart à zéro après une erreur ou au début d'une partie.
- **Fin du chrono** : un tic par seconde pendant les cinq dernières secondes.

## Le temps de jeu

La zone "Temps de jeu" des réglages s'adresse au joueur et à ses parents. Elle affiche le temps passé sur les deux dernières heures (détaillé par tranche de 10 minutes), aujourd'hui, cette semaine (du lundi au dimanche, jour par jour), la semaine précédente et au total.

- **Ce qui compte** : le jeu est à l'écran et quelqu'un y a touché depuis moins de 2 minutes.
- **Ce qui ne l'efface pas** : la remise à zéro et le retour en arrière.
- **Départ** : le compteur commence à la première ouverture du jeu sur l'appareil.
- **Changement d'appareil** : la carte de joueur transporte le total et les 120 derniers jours. Si deux appareils ont servi, le plus grand des deux temps est gardé, sans les additionner.
- **Limite** : effacer les données du site, jouer ailleurs ou en navigation privée échappe au compteur. Pour fixer une durée, voir [L'espace parent](#lespace-parent).

## L'espace parent

Il se trouve dans les réglages, ligne "Espace parent". Il est désactivé au départ : un parent l'active en choisissant un code de 4 à 8 chiffres. Tout se passe sur l'appareil de la personne qui joue.

| Réglage | Choix | Au départ |
|---|---|---|
| Temps de jeu par jour | 30, 35, 40 ou 45 minutes | 45 minutes |
| Week-end libre | oui ou non, du samedi au dimanche soir | oui |
| Aujourd'hui seulement | + 15 min, + 30 min, libre jusqu'à ce soir, annuler l'ajout | aucun ajout |
| Mettre le jeu en pause | jusqu'à demain, 3 jours, 1 semaine, jusqu'à nouvel ordre | pas de pause |
| Le code | le changer, désactiver l'espace parent | |

**Ce que voit la personne qui joue** :

- **Le temps restant**, en haut de l'écran. Il devient jaune à 10 minutes et rouge à la dernière.
- **Trois alertes**, avec un son et une vibration : 10 minutes, 5 minutes, dernière minute.
- **Une fin en douceur** : la question en cours peut se terminer, pendant une minute au plus. Le jeu affiche ensuite "À demain sur le terrain !".
- **Une pause** : l'écran donne le jour du retour, sans parler de punition. Elle vaut aussi le week-end.
- **Une bonne nouvelle** : un message annonce le temps ajouté par le parent.

La progression est gardée dans tous les cas. Le temps compte comme dans [Le temps de jeu](#le-temps-de-jeu), à partir de l'activation.

**Code oublié** : le jeu affiche un numéro de demande. Le parent le donne à la personne qui lui a envoyé le jeu, qui répond avec un code de secours. Ce code marche une seule fois et sert à choisir un nouveau code parental. Les réglages restent. Après cinq codes parentaux faux, il faut attendre, d'abord une minute, puis de plus en plus.

**Ce qui ne le contourne pas** : recharger la page, le bouton retour, "Repartir de zéro", reprendre une carte de joueur, reculer l'horloge, ou l'avancer quand l'appareil est connecté.

**Ce qui le contourne** : effacer les données du navigateur, une navigation privée, un autre navigateur ou un autre appareil. Hors connexion, avancer la date du téléphone aussi. Pour un blocage plus solide, ajouter le contrôle parental du téléphone.

## Installer sur l'écran d'accueil

L'installation est proposée en permanence, en bas de l'accueil et dans les réglages, tant que le jeu n'est pas installé. Si l'appareil le permet, un bouton suffit. Sinon, le jeu affiche les étapes adaptées : Android, iPhone et iPad, Mac, ordinateur.

Sur iPhone et iPad, le jeu installé peut démarrer à zéro, car il n'a pas toujours accès à la progression faite dans Safari. Le jeu conseille donc de créer sa carte de joueur avant.

L'installation demande que le jeu soit ouvert depuis son adresse en ligne. Elle n'existe pas pour le fichier ouvert sur un ordinateur.

## Les autorisations

Aucune autorisation n'est nécessaire pour jouer. Les réglages listent ce que le jeu utilise, avec l'état réel sur l'appareil : enregistrement de la progression, protection contre le nettoyage automatique, son, vibrations, choix d'une photo, partage et copie, connexion.

La protection contre le nettoyage est demandée discrètement au premier appui. Sur Firefox, qui affiche alors une question, elle attend que la personne touche "Demander la protection".

## Quand quelque chose se passe mal

- **Partie interrompue** : un appel, un téléphone éteint ou un retour par erreur ne font pas perdre la partie. L'accueil propose de la reprendre à la même question pendant trois jours, joker et réponses compris. Cela vaut pour les jeux, le grand mélange, le défi du jour, les défis entre copains et le duel. Une série libre de tirs au but s'arrête, mais son record est gardé à chaque but.
- **Jeu ouvert deux fois** : les deux progressions sont réunies, et le meilleur de chacune est gardé.
- **Souci imprévu** : un écran "Petit arrêt de jeu" s'affiche avec un bouton pour revenir au jeu. La progression est gardée. Une compétition qui provoque trois soucis de suite est écartée.
- **Démarrage impossible** : un message propose d'essayer encore, au lieu d'un écran vide.
- **Mémoire de l'appareil pleine** : les anciens points de retour laissent leur place à la progression du jour.

## Sauvegarder, recharger, effacer

- **Automatique** : la progression s'enregistre sur l'appareil après chaque réponse. Si l'appareil refuse de l'enregistrer, par exemple en navigation privée, un message le signale.
- **Carte de joueur** : "Créer ma carte" dessine une image avec le prénom, le rang et les vignettes. Toute la progression est contenue dans son motif. Sur téléphone, le menu de partage permet de la ranger dans les photos ou de l'envoyer.
- **Reprendre avec une carte** : il suffit de choisir l'image, dans les réglages ou sur l'écran de bienvenue d'un nouvel appareil. Le jeu montre ce qu'il a trouvé et demande l'accord avant de changer quoi que ce soit.
- **Fusion** : la progression de la carte et celle de l'appareil sont réunies, et le meilleur résultat est gardé. Une vieille carte n'efface donc rien. Sur un appareil neuf, elle rend aussi le prénom, le club et les réglages.
- **Revenir en arrière** : le jeu garde l'état du début des trois derniers jours de jeu. Le plus récent prend le relais tout seul si l'enregistrement est abîmé.
- **Rappel** : l'accueil propose de refaire la carte après 4 000 points gagnés depuis la dernière.
- **Remise à zéro** : records, album, trophées et succès, statistiques, exercices de tactique, ou tout. Il faut confirmer.
- **Annuler** : un bouton annule le dernier changement, qu'il vienne d'une remise à zéro, d'un retour en arrière ou d'une carte.

La carte accepte les images recompressées par une messagerie, réduites, ou une capture d'écran. Il lui faut l'image entière, droite et nette : la photo d'un écran prise avec un autre appareil n'est pas prévue. Elle contient les 120 derniers jours de l'historique, et laisse de côté la compétition en cours.

Aucun écran du jeu n'affiche de contenu technique. Les crédits et les licences sont repliés en bas de "Règles et sources".

## Partager et offrir

- **Défi entre copains** : on joue, puis le jeu crée un lien avec les mêmes questions et le score à battre. La personne qui répond peut renvoyer le défi. Si les deux versions du jeu diffèrent, un message le signale. Jeux possibles : grand mélange, Mode extrême, Carrière mystère, Club mystère, Palmarès mystère, Vestiaire mystère, Le buteur oublié, Héros du Mondial, L'absent du onze, Match de légende, Gestes techniques, L'arbitre, c'est toi, Hors-jeu ou pas ?, L'œil de l'arbitre, Lève la tête, Tableau noir.
- **Envoyer le jeu** : un code à scanner et l'adresse.
- **Copier mon résultat** : un texte court, sans donner les réponses.
- **Offrir** : `#pour=Prénom` affiche un paquet cadeau à la première ouverture. Le message dit "Joyeux Noël" en décembre et "Surprise" le reste de l'année.

Tout passe par le lien, et rien ne transite par un serveur du jeu. Le prénom et le score y sont lisibles : mieux vaut l'envoyer en privé que le publier.

## Accessibilité

- Navigation complète au clavier : touches 1 à 4 pour répondre, Entrée pour valider et continuer.
- Zones à toucher d'au moins 44 pixels.
- Contrastes contrôlés au niveau AA des WCAG par un outil automatique.
- Animations coupées par le réglage du jeu ou par celui du système.
- Grand texte, chrono désactivable, son et vibrations désactivables.
- Couleur toujours doublée par un texte, une forme ou une position.
- Descriptions pour les lecteurs d'écran sur les jauges, les terrains et les scores. Les jeux qui reposent sur une image à observer (gestes, œil de l'arbitre, hors-jeu, lecture du jeu) restent difficiles sans la voir.

## Limites connues

- **La progression vit sur un appareil.** Changer de téléphone ou de navigateur demande une carte de joueur. Safari peut effacer les données d'un site après une semaine sans visite.
- **Une question de compétition quittée est remplacée** par une autre à la reprise, sans pénalité.
- **Une date de téléphone modifiée** change le défi du jour.
- **Les époques anciennes sont moins fournies** que les années récentes, car les bases ouvertes couvrent mal les années 1970 et 1980.
- **Les règles d'arbitrage sont simplifiées** et suivent les Lois du jeu 2026-2027. Les compétitions de jeunes ont parfois les leurs.
- **Les choix de jeu de la séance de tactique** retiennent une meilleure réponse pour apprendre un principe. En match, d'autres choix peuvent marcher.
- **Les vibrations** n'existent pas sur iPhone.
- **Une erreur de contenu reste possible**, surtout dans les anecdotes et les conseils rédigés à la main. [Données](donnees.md#niveau-de-vérification) précise ce qui a été recoupé.
