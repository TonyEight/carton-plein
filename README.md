<p align="center">
  <img src="docs/images/banniere.jpg" width="100%" alt="Carton plein : plus de 50 ans de football à deviner, à arbitrer et à comprendre. Un joueur de dos, un point d'interrogation sur son maillot.">
</p>

<p align="center">
  <a href="https://tonyeight.github.io/carton-plein/"><img src="docs/images/jouer.png" width="260" alt="Jouer maintenant"></a>
</p>

**Carton plein** est un quiz sur le football masculin, de 1970 à aujourd'hui. On y retrouve un joueur par sa carrière, on gagne la Coupe du monde, on tire au but, on reconnaît un geste technique, on arbitre et on apprend à lire le jeu.

Il est gratuit et en français. Il ne demande ni compte ni installation, n'affiche aucune publicité et n'envoie aucune donnée.

<p align="center">
  <img src="docs/images/ecrans.jpg" width="100%" alt="Quatre écrans du jeu : retrouver un joueur par ses maillots, reconnaître un geste animé, vivre un moment fort en Coupe du monde, trouver le partenaire libre.">
</p>

## Ce qu'on peut y faire

- **Deviner** : les indices tombent un à un, et plus la réponse est rapide, plus elle rapporte.
- **Gagner** : des coupes, des championnats et des défis, avec contre-attaques, temps additionnel et tirs au but.
- **Apprendre** : chaque réponse ouvre une fiche. L'entraînement fait travailler les gestes, l'arbitrage et la tactique.
- **Collectionner** : un album de vignettes, des trophées et des rangs.
- **Se défier** : un lien envoie les mêmes questions et le score à battre.

Trois niveaux, un chrono réglable et un mode grand texte permettent de jouer à tout âge.

Il réunit 1 250 joueurs avec leur carrière, 206 clubs, 61 gestes animés, 184 situations et règles d'arbitrage, et plus de 200 exercices de tactique.

## Jouer

- **En ligne**, sur téléphone ou ordinateur : [tonyeight.github.io/carton-plein](https://tonyeight.github.io/carton-plein/). Après une première visite, le jeu marche aussi sans réseau et peut s'ajouter à l'écran d'accueil.
- **Avec un fichier**, sur ordinateur : télécharger [`index.html`](index.html) et l'ouvrir. Tout est dedans : données, dessins, polices et sons.
- **En cadeau** : ajouter `#pour=Prénom` à l'adresse affiche un paquet à ouvrir. `&de=Nom` ajoute une signature. Le prénom est lisible dans le lien : mieux vaut l'envoyer en privé.

## Vie privée

- La progression reste sur l'appareil. Il n'y a ni compte, ni cookie, ni mesure d'audience.
- Le jeu ne contacte aucun service tiers. Seul l'hébergeur de la page voit une visite, comme pour tout site.
- Le prénom est facultatif. Il quitte l'appareil seulement si la personne partage un lien ou sa carte de joueur.

Le détail se trouve dans [Sécurité et vie privée](docs/technique.md#sécurité-et-vie-privée).

## Documentation

| Document | Pour savoir |
|---|---|
| [Fonctionnement](docs/fonctionnel.md) | les règles, les points, les compétitions, l'espace parent |
| [Technique](docs/technique.md) | construire, modifier, tester et mettre en ligne |
| [Données](docs/donnees.md) | le format des fichiers et ce qui a été vérifié |
| [Design](docs/design.md) | les principes graphiques |
| [Sources et licences](docs/licences.md) | d'où viennent les données, et ce que l'on peut en faire |

## Modifier le jeu

Il faut Python 3.9 ou plus récent, sans rien installer d'autre.

1. Changer le code dans `build/gabarit.html`.
2. Reconstruire la page :

   ```bash
   python3 -I build/construire.py
   ```

3. Lancer les [tests](docs/technique.md#tester).

`index.html` est un fichier produit : une modification faite directement dedans disparaît à la construction suivante. Pour changer les données, suivre [Construire le jeu](docs/technique.md#construire-le-jeu).

## Signaler une erreur

Une carrière incomplète, une date fausse, un bouton qui ne répond pas : ouvrir un ticket dans l'onglet "Issues", avec le nom du jeu, la question et, si possible, une source. Les tickets sont publics : retirer tout prénom des captures et garder sa carte de joueur pour soi, car elle contient le prénom et la progression.

## Licences

- **Code, dessins, textes et sons du jeu** : © 2026 TonyEight, [licence GNU GPL 3](LICENSE). On peut les utiliser, les modifier et les partager, à condition de garder la même licence, de signaler ses changements et de fournir le code source. Le jeu est fourni sans garantie.
- **Données** : issues de sources ouvertes, citées dans [Sources et licences](docs/licences.md). Celles qui dérivent de sources CC BY-SA restent sous cette licence.
- **Polices** : Barlow et Dela Gothic One, licence OFL 1.1.

Projet personnel et gratuit, sans lien avec un club, une fédération, une ligue ou un joueur. Les noms cités servent seulement à poser les questions.
