# Tests

Les tests ouvrent le vrai jeu dans un navigateur Chromium, à la taille d'un téléphone, et touchent l'écran comme un doigt.

## Lancer les tests

Il faut Node.js 20 ou plus récent.

```bash
cd tests
npm install
npx playwright install chromium
npm test
```

Les tests lisent `index.html` : reconstruire le jeu avant de les lancer. Chaque fichier se lance aussi seul, par exemple `node competitions.js`. Une ligne `ok` ou `ECHEC` résume chaque contrôle, et le code de sortie vaut 1 en cas d'échec.

## Ce qui est vérifié

| Fichier | Contrôles |
|---|---|
| `boutons.js` | chaque bouton de chaque écran réagit, reste visible et mesure au moins 44 pixels ; la bonne réponse est prise en compte dans tous les jeux à choix, même avec une horloge décalée ; un double appui ne déclenche rien sur l'écran suivant ; clavier, retour du téléphone, fiche de l'album |
| `competitions.js` | des compétitions entières, aux trois niveaux et à trois taux de réussite ; chaque but, point et bonus est recalculé ; aucune partie ne reste bloquée |
| `questions.js` | des milliers de questions tirées ; réponse présente une seule fois, aucune réponse visible dans les indices, vignette existante ; situations créées par le jeu sans ambiguïté ; aucune requête réseau |
| `parcours.js` | cadeau, jeu sans réseau, défi entre copains (mêmes questions des deux côtés), sauvegarde et recharge, fichier invalide, remise à zéro et annulation, reprise d'une compétition |
| `affichage.js` | 33 écrans à quatre largeurs, dont une en grand texte ; aucun débordement ; règles d'accessibilité automatiques |
| `documentation.js` | chaque jeu, compétition, succès, réglage, chapitre, rang, écran et fichier est cité dans la documentation ; les liens internes existent |
| `outils.js` | fonctions communes. Il ouvre une copie temporaire du jeu dont les fonctions internes sont accessibles |

## Contrôles à faire à la main

- Une partie et une compétition sur un vrai iPhone et un vrai téléphone Android.
- Le son et les vibrations.
- L'envoi d'un défi et d'une sauvegarde par le menu de partage du téléphone.
- L'ouverture sans réseau, après une première visite en ligne.
- La lecture des nouveaux contenus par une personne qui connaît le football.

## En cas d'échec

Un échec isolé dans `boutons.js` peut venir d'un ordinateur très chargé, car ce test dépend du rythme des appuis. Le relancer seul permet de trancher. Un échec qui se répète est un défaut.
