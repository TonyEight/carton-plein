# Contribuer

Les corrections de contenu, les signalements de bugs et les idées sont bienvenus.

## Signaler ou proposer

Ouvrir un [ticket](https://github.com/TonyEight/carton-plein/issues/new/choose) et choisir le modèle adapté. Pour une faille, suivre [Sécurité](SECURITY.md).

Le jeu s'adresse aussi à des enfants, et tout ce qui est écrit ici est public. Ne jamais donner de prénom, d'âge, d'école, de carte de joueur ou de lien contenant un prénom.

## Envoyer un changement

1. Pour un changement important, en parler d'abord dans un ticket.
2. Copier le dépôt et créer une branche.
3. Modifier `build/gabarit.html` ou les données de `build/`, puis suivre [Construire le jeu](docs/technique.md#construire-le-jeu).
4. Lancer les [tests](docs/tests.md).
5. Ouvrir une demande de fusion vers `main`.

Un contrôle automatique vérifie que `index.html` correspond bien au code et relance les tests. Une demande de fusion est acceptée quand il passe et que le changement a été relu.

## Règles du projet

- **Un seul fichier, aucune connexion** : pas de bibliothèque, de police ou d'image chargée depuis un autre site.
- **Des faits vérifiables** : donner une source. Les données copiées doivent avoir une licence compatible, voir [Sources et licences](docs/licences.md).
- **Des dessins originaux** : ni blason, ni logo, ni visage, voir [Design](docs/design.md#œuvres-et-marques).
- **Des mots simples** : le texte se lit à 10 ans et n'affiche rien de technique.

En proposant un changement, on accepte qu'il soit partagé sous la [licence GNU GPL 3](LICENSE) du projet.

## Se parler

Rester courtois, critiquer les idées et non les personnes, accueillir les débutants. Un message insultant, discriminant ou qui expose la vie privée de quelqu'un est supprimé, et son auteur peut être bloqué. Un comportement grave se signale par le [signalement privé](https://github.com/TonyEight/carton-plein/security/advisories/new).
