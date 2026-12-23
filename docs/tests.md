# Tests

Les tests ouvrent le vrai jeu dans un navigateur Chromium, à la taille d'un téléphone, et touchent l'écran comme un doigt.

## Lancer les tests

Il faut Node.js 20 ou plus récent.

```bash
cd tests
npm ci
npx playwright install chromium
npm test
```

Les tests lisent `index.html` : reconstruire le jeu avant de les lancer. Chaque fichier se lance aussi seul, par exemple `node competitions.js`. Une ligne `ok` ou `ECHEC` résume chaque contrôle, et le code de sortie vaut 1 en cas d'échec.

Pour une recherche de pannes plus longue : `SINGE=150 GRAINE=42 TOUT=1 node robustesse.js`. `SINGE` donne la durée des appuis au hasard en secondes, `GRAINE` change leur suite et `TOUT` essaie toutes les mémoires abîmées au lieu d'un tiers.

`npm run webkit` essaie le jeu sur le moteur de Safari. Il faut Linux et les paquets `webkit2gtk-driver` et `xvfb`. Ce n'est pas un iPhone : un essai sur un vrai téléphone reste utile.

## Ce qui est vérifié

| Fichier | Contrôles |
|---|---|
| `boutons.js` | chaque bouton de chaque écran réagit, reste visible et mesure au moins 44 pixels ; la bonne réponse est prise en compte dans tous les jeux à choix, même avec une horloge décalée ; un double appui ne déclenche rien sur l'écran suivant ; clavier, retour du téléphone, fiche de l'album |
| `competitions.js` | des compétitions entières, aux trois niveaux et à trois taux de réussite ; chaque but, point et bonus est recalculé ; aucune partie ne reste bloquée |
| `questions.js` | des milliers de questions tirées ; réponse présente une seule fois, aucune réponse visible dans les indices, vignette existante ; situations créées par le jeu sans ambiguïté ; aucune requête réseau |
| `parcours.js` | cadeau, jeu sans réseau, défi entre copains (mêmes questions des deux côtés), carte de joueur créée puis relue après recompression, réduction et capture d'écran, points de retour, mémoire abîmée ou refusée, remise à zéro et annulation, absence de mot technique à l'écran, reprise d'une compétition, surprise invisible au départ puis atteignable |
| `appareil.js` | musique selon la tension, silence hors de l'écran, niveau de chaque effet ; jauge fidèle au chrono, effets retirés ou absents si les animations sont coupées ; temps de jeu avec une horloge simulée ; installation et ouverture avec un réseau lent ; aucune autorisation sensible demandée |
| `robustesse.js` | appuis au hasard sur tous les écrans ; mémoire abîmée valeur par valeur ; coupure à chaque étape d'une partie et d'une compétition ; jeu ouvert deux fois ; appareil ancien, mémoire refusée ou pleine ; écran de secours ; réponses défaillantes du réseau |
| `securite.js` | textes piégés dans les liens et dans la mémoire, sur tous les écrans ; script inconnu refusé ; aucun envoi vers un autre site |
| `webkit.js` | à part de la suite : tous les jeux, les compétitions, la carte et le son sur WebKit, le moteur de Safari |
| `affichage.js` | 33 écrans à quatre largeurs, dont une en grand texte ; aucun débordement ; règles d'accessibilité automatiques |
| `documentation.js` | chaque jeu, compétition, succès, réglage, chapitre, rang, écran et fichier est cité dans la documentation ; les liens internes et les images existent ; aucun fichier du dépôt ne contient de donnée privée |
| `images.js` | à part de la suite : refait les images du README |
| `outils.js` | fonctions communes. Il ouvre une copie temporaire du jeu dont les fonctions internes sont accessibles |

## Sur GitHub

La suite se lance seule à chaque envoi sur `main` et à chaque demande de fusion. La mise en ligne attend qu'elle passe, voir [Mettre en ligne](technique.md#mettre-en-ligne).

## Contrôles à faire à la main

- Une partie et une compétition sur un vrai iPhone et un vrai téléphone Android.
- Le son et les vibrations, avec et sans le bouton silencieux.
- L'installation sur l'écran d'accueil, sur Android et sur iPhone.
- L'envoi d'un défi par le menu de partage du téléphone.
- Une carte de joueur : l'enregistrer dans les photos, l'envoyer par messagerie, puis la reprendre sur un autre téléphone.
- L'ouverture sans réseau, après une première visite en ligne.
- La lecture des nouveaux contenus par une personne qui connaît le football.

## En cas d'échec

Un échec isolé dans `boutons.js` peut venir d'un ordinateur très chargé, car ce test dépend du rythme des appuis. Le relancer seul permet de trancher. Un échec qui se répète est un défaut.
