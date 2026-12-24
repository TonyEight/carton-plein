# Design

L'habillage s'appelle "l'arène" : un terrain fermé, la nuit, et l'intensité d'un manga de compétition. L'écran est une planche, avec des cases, des bulles et des bruits dessinés.

1. **La question d'abord.** Le spectacle entoure la carte, le texte à lire reste clair sur fond sombre.
2. **La tension se voit.** Un moment qui compte plus change l'écran.
3. **La personne qui joue est le héros.** Son prénom est sur le maillot, son club donne les couleurs.
4. **Parler à un grand.** Pas de mascotte ni de ton enfantin. Les répliques sont courtes, et la rivale provoque sans rabaisser.

## Marque

L'icône montre un retourné acrobatique devant un ballon géant. Le jaune et le rouge sont ceux des cartons. Le dessin est `build/icone.svg`. L'en-tête utilise une version simple : le ballon devant les deux cartons.

## Couleurs et polices

| Nom | Variable | Rôle |
|---|---|---|
| Fond, nuit, bleu | `--fond`, `--nuit`, `--bleu` | arrière-plan, aplats, couleur principale. Ils suivent le club préféré |
| Lueur | `--neon` | auras et liserés, en décoration seulement |
| Jaune | `--jaune` | action, réussite |
| Rouge | `--rouge` | danger, but encaissé, moment fort |

Le jaune et le rouge ne changent pas avec le club, car ils portent un sens. Bronze, argent et or correspondent aux trois niveaux.

Dela Gothic One sert aux grands titres, Barlow Condensed aux titres et aux boutons, Barlow au texte.

## Règles d'écran

- Conçu pour un téléphone, vérifié de 320 à 1 280 pixels de large.
- Zone à toucher de 44 pixels au moins, contraste au niveau AA des WCAG.
- Une couleur est toujours accompagnée d'un texte, d'une forme ou d'une position.
- Un effet ne retarde jamais un appui. Le réglage "Animations" et celui du système coupent tout mouvement décoratif.

## Œuvres et marques

Dessins, musique et textes sont originaux. Le jeu n'utilise aucun personnage, logo, titre, phrase ou symbole d'une série existante, et ne montre ni blason, ni logo de compétition, ni trophée officiel, ni visage de joueur. Tout ajout suit la même règle.
