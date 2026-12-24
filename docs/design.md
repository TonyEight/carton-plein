# Design

## L'intention

Le jeu s'adresse d'abord à un public adolescent, et reste agréable pour un adulte. L'habillage s'appelle "l'arène" : un terrain fermé, la nuit noire, et l'intensité d'un manga de compétition. L'écran est une planche : cases, bulles, bruits dessinés. La lumière vient des regards et des auras. Chaque écran dit la même chose : le match se joue sur toi.

Quatre principes :

1. **La question d'abord.** Le spectacle entoure la carte. Le texte à lire reste clair sur fond sombre, sans effet.
2. **La tension se voit.** Un moment qui compte plus change l'écran : fond sombre, rayons, grand titre, bord rouge.
3. **La personne qui joue est le héros.** Son prénom est sur le maillot, son club donne les couleurs.
4. **Parler à un grand.** Pas de mascotte, pas de ton enfantin, des phrases courtes.

## Le vocabulaire graphique

| Élément | Usage |
|---|---|
| Le retourné acrobatique | la marque et l'icône : un joueur rouge frappe devant un ballon géant, sur un fond jaune. Le rouge et le jaune sont ceux des cartons. Le dessin complet est `build/icone.svg`. L'en-tête et l'onglet montrent une version simple : le ballon devant les deux cartons |
| Deux cartons, jaune et rouge | les repères de titre |
| Coupe diagonale | boutons, panneaux, fond, tableau de score |
| Filet hexagonal | le terrain fermé : fond de page, espaces, cartes de compétition |
| Trame de points | profondeur de l'affiche et des fiches de réponse |
| Lignes de vitesse | affiche de l'accueil, moments forts, but marqué, trophée |
| Joueur de dos et son aura | affiche de l'accueil. L'aura grandit avec le rang, de "Ramasseur de balles" à "Légende du foot" |
| Héros et rivale | deux personnages dessinés pour le jeu, de trois quarts : trait fin, menton pointu, iris détaillés, ombres hachurées, contour de lumière. Le héros : longues mèches noires aux pointes de la couleur du club, pansement sur la joue. La rivale : queue de cheval verte, cicatrice sur la joue. Six expressions chacun |
| Répliques | courtes, moins de 45 signes en jeu, avec une image ou une pointe d'humour. Une bonne réponse ne reçoit jamais un simple bravo, une erreur donne envie de rejouer. La rivale provoque sans rabaisser. Une phrase ne revient qu'une fois toutes les autres du même moment passées |
| Aura | des flammes dégradées, du noir au blanc en passant par la couleur du club, rouges pour la rivale (violettes si le club est rouge). Elle grandit avec la série de bonnes réponses |
| Trait d'encre et lettres usées | un coup de pinceau aux bords râpés sépare les cases, les bruits dessinés sont rayés |
| Bulle et bruit dessiné | réaction après chaque réponse, accueil, buts |
| Chapitre et épisode | un chapitre par jour de jeu sur l'accueil, un épisode par match de coupe, "À suivre..." à la fin |
| Regard qui s'allume | affiche de l'accueil, moments forts, séries de bonnes réponses |
| Face-à-face | avant chaque match de coupe et chaque choc de championnat : les deux maillots se percutent |
| Écran brisé | but, victoire, question en or |
| Éveil | une page entière à chaque nouveau rang |
| Bandeau en travers | but, victoire, question en or |

## Les couleurs

| Nom | Variable | Valeur | Rôle |
|---|---|---|---|
| Encre | `--encre` | `#0b1026` | textes, contours, tableau de score |
| Fond | `--fond` | `#080b1c` | arrière-plan |
| Nuit | `--nuit` | `#141c5c` | grands aplats |
| Bleu | `--bleu` | `#2338d6` | couleur principale, chrono |
| Lueur | `--neon` | `#3fd0ff` | aura, regard, filet, liserés. Elle décore, l'information passe par le texte |
| Jaune | `--jaune` | `#ffde3b` | action, réussite |
| Rouge | `--rouge` | `#e3242f` | danger, but encaissé, moment fort |
| Vert | `--vert` | `#1f8f4e` | terrain |
| Gris | `--gris` | `#5a6283` | textes secondaires |
| Filet, pâle | `--filet`, `--pale` | `#d5daec`, `#eef1fb` | traits et fonds de liste |

**Les couleurs du club** : `habille()` choisit la couleur la plus vive du club préféré, puis l'assombrit pour obtenir `--bleu`, `--nuit` et `--fond`. Le texte blanc reste ainsi lisible avec tous les clubs. La même couleur, poussée et éclaircie, donne `--neon`. Le jaune et le rouge ne changent pas, car ils portent un sens.

**Les métaux** : bronze, argent et or correspondent aux niveaux Espoir, Pro et Légende.

## La typographie

| Police | Usage |
|---|---|
| Dela Gothic One | grands titres, bruits dessinés, "But !", chapitres |
| Barlow Condensed 800 italique | titres, boutons, scores, chiffres |
| Barlow Condensed 700 | sous-titres, noms, textes dans les dessins |
| Barlow 400 et 600 | tout ce qui se lit |

Les polices sont incluses dans la page. Les titres s'écrivent en minuscules avec une majuscule initiale.

## Le mouvement

Le rythme est celui d'une page de manga : arrivée brève, arrêt net, choc.

| Moment | Effet | Durée |
|---|---|---|
| Nouvelle question | lame de lumière, blocs en cascade | 0,3 seconde |
| Bonne réponse | éclair léger, une entaille et des traits partent du doigt | 0,4 seconde |
| But | trois cases claquent (le regard, la frappe, la rivale stupéfaite), le bandeau tranche, puis tout se brise en éclats | 1,65 seconde |
| But adverse | la rivale surgit avec le score | 1,15 seconde |
| Éveil, à chaque nouveau rang | le regard, le personnage et son aura, puis le nom du rang. Une touche le referme | 2,6 secondes |
| Avant-match | les deux camps entrent de chaque côté, la foudre les sépare, "VS" claque | 0,65 seconde |
| Moment fort | trois bandes, titre qui claque, rayons saccadés | 0,4 seconde, puis en boucle |
| Série de 3, 5, 8, 12 ou 20 | le regard traverse l'écran | 1,05 seconde |
| Pendant la série | en-tête de nuit, compteur, liseré animé, filet qui pulse | tant que la série dure |
| Aura et regard | battement par à-coups, comme un dessin animé | en boucle |

- Aucun effet ne retarde un appui.
- Un seul éclair par réponse, bref et à demi transparent, pour ménager les yeux.
- Les confettis sont réservés aux qualifications, aux trophées et aux parties parfaites.
- Le réglage "Animations" et celui du système coupent tout mouvement décoratif.

## La voix

Le jeu parle d'ambition et encourage toujours : "Un seul numéro 10 sur le terrain. Prouve que c'est toi.", "Tu imposes ton jeu.", "Ça, c'était l'échauffement. Reviens plus fort." Une phrase par écran suffit. Les consignes, elles, restent neutres et claires.

## Le son

Une musique électronique tendue, écrite pour ce jeu, dont les couches s'ajoutent avec l'enjeu. Les effets sont courts et graves pour les chocs, clairs pour les réussites. Le volume de départ est doux, et un bouton toujours visible coupe tout.

## Règles d'écran

- Conçu pour un téléphone de 360 à 430 pixels de large, vérifié de 320 à 1 280 pixels.
- Au niveau Espoir, les quatre réponses restent visibles en bas de l'écran.
- Zone à toucher : 44 pixels au moins.
- Contraste : niveau AA des WCAG, contrôlé automatiquement.
- Une couleur est toujours accompagnée d'un texte, d'une forme ou d'une position.

## Les images du README

La bannière, le bouton, les chiffres et les écrans du README utilisent les dessins, les polices et les couleurs du jeu. `node tests/images.js` les refait dans `docs/images/`. À relancer quand l'habillage ou les chiffres changent.

Ces images montrent toujours un jeu neuf, sans prénom ni progression.

## Œuvres et marques

Tous les dessins sont écrits pour ce jeu. Les codes utilisés (lignes de vitesse, trame, aura, regard en gros plan, plongée dans l'action) appartiennent au langage courant de la bande dessinée et de l'affiche sportive.

Pour rester dans ce cadre, le jeu n'utilise aucun personnage, logo, titre, phrase ou symbole propre à une série existante. Il ne montre pas non plus de blason de club, de logo de compétition, de trophée officiel ni de visage de joueur. Les maillots et les trophées sont des formes simplifiées. La musique et les effets sont originaux et ne reprennent aucun thème existant. Toute nouvelle illustration ou musique doit suivre la même règle.
