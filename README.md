# Carton plein

Un jeu de quiz sur le football, de 1970 à aujourd'hui : retrouver un joueur par sa carrière, gagner la Coupe du monde, tirer au but, reconnaître un geste technique, arbitrer, apprendre à lire le jeu.

Le jeu tient dans un seul fichier, `index.html`, données et polices comprises. Il s'ouvre dans un navigateur récent, sur téléphone comme sur ordinateur. Il ne demande ni compte, ni installation, ni connexion, et n'appelle aucun service tiers.

| En chiffres | |
|---|---|
| Jeux de questions | 21, plus les tirs au but |
| Compétitions | 18 : 3 coupes, 7 championnats, 8 défis |
| Joueurs, clubs | 1 250 joueurs avec leur carrière, 206 clubs avec leur fiche |
| Gestes techniques | 61, animés |
| Arbitrage | 184 situations et règles, 13 signaux |
| École du foot | 219 exercices en 7 chapitres |
| Album | 2211 vignettes |

## Jouer

- **Sur ordinateur** : télécharger `index.html` et l'ouvrir.
- **Sur téléphone** : passer par une adresse web, par exemple avec GitHub Pages (branche `main`, dossier `/ (root)`). Après une première visite, le jeu marche aussi sans réseau.
- **L'offrir** : ajouter `#pour=Prénom` à l'adresse affiche un paquet cadeau à la première ouverture. `&de=Nom` ajoute une signature.

## Documentation

| Document | Pour savoir |
|---|---|
| [Documentation fonctionnelle](docs/fonctionnel.md) | ce que fait le jeu : écrans, règles, points, compétitions, réglages |
| [Documentation technique](docs/technique.md) | comment il est construit, et comment le modifier |
| [Données](docs/donnees.md) | le format de chaque fichier, les sources et les licences |
| [Design](docs/design.md) | les couleurs, la typographie et les principes graphiques |
| [Tests](docs/tests.md) | ce qui est vérifié, et comment lancer les tests |
| [Journal des changements](CHANGELOG.md) | ce qui a changé, et quand |

## Modifier le jeu

1. Changer `build/gabarit.html` (code et style) ou un fichier de données du dossier `build/`.
2. Reconstruire avec `python3 -I build/construire.py sources`, où `sources` contient les données ouvertes clonées. La [documentation technique](docs/technique.md#construire-le-jeu) donne la marche à suivre.
3. Lancer les [tests](docs/tests.md).

`index.html` est un fichier produit : toute modification faite directement dedans disparaît à la construction suivante.

## Sources et licences

Les données viennent de sources ouvertes, citées avec leur licence dans [Données](docs/donnees.md#sources-et-licences) et dans l'écran "Règles et sources" du jeu. Celles qui sont dérivées de sources CC BY-SA restent sous cette licence. Les polices Barlow sont sous licence OFL 1.1.

Ce jeu est un projet personnel et gratuit. Il n'est lié à aucun club, aucune fédération, aucune ligue ni aucun joueur.
