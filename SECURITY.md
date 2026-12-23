# Sécurité

## Signaler un problème

Pour une faille ou une donnée privée exposée, utiliser le [signalement privé](https://github.com/TonyEight/carton-plein/security/advisories/new) de GitHub. Un ticket public montrerait le problème à tout le monde avant sa correction.

Décrire le problème, les étapes pour le reproduire et l'appareil utilisé. Le projet est maintenu sur du temps personnel : la réponse vient dès que possible, sans délai garanti.

## Version suivie

Seule la version en ligne, construite depuis la branche `main`, est corrigée. Un fichier `index.html` téléchargé ne se met pas à jour seul : il faut le télécharger à nouveau.

## Ce qui est concerné

- Un texte venu d'un lien, d'une carte de joueur ou de la mémoire qui s'exécute dans la page.
- Une donnée qui quitte l'appareil sans action de la personne.
- Un contournement des contrôles avant la mise en ligne.

Modifier ses propres scores n'est pas une faille : ils vivent sur l'appareil, et le jeu n'a pas de classement public.

Les protections en place sont décrites dans [Sécurité et vie privée](docs/technique.md#sécurité-et-vie-privée).
