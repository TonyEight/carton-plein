# Carton plein

Un quiz sur le football de 1970 à aujourd'hui : carrières, palmarès, systèmes de jeu, compétitions à gagner et tirs au but.

Le jeu tient dans le seul fichier `index.html`, données comprises. Il s'ouvre dans un navigateur, sans connexion et sans service tiers. En ligne, `sw.js` en garde une copie pour jouer hors réseau et `icone.png` sert de raccourci sur l'écran d'accueil.

## L'offrir

Ajouter `#pour=Prénom` à l'adresse du jeu affiche un paquet cadeau à la première ouverture. `&de=Nom` ajoute la signature. Ces textes restent dans l'adresse et sur l'appareil de la personne qui joue.

## Mettre à jour les données

1. Cloner côte à côte, dans un dossier `sources`, ces dépôts GitHub publics sous le nom `proprietaire_depot` : `jfjelstul/worldcup`, `martj42/international_results`, `HaimiRich99/footguess`, `withqwerty/reep`, `SpoicyCurri/ballon-d-ata`.
2. Modifier si besoin les fichiers saisis à la main : `build/legendes.txt` (carrières), `build/transferts.txt` (transferts récents), `build/jeunes.txt` (jeunes pépites), `build/titres.py` (palmarès), `build/finales.txt` et `build/mls.txt` (finales), `build/saisons.json` et `build/clubs_saisons.txt` (classements des championnats), `build/clubs.txt`, `build/couleurs.txt` et `build/ligues.txt` (clubs), `build/tactiques.json` (systèmes de jeu).
3. Lancer `python3 -I build/construire.py sources`. Le script réécrit `index.html` et y inscrit la date du jour.

## Sources et licences

- [Fjelstul World Cup Database](https://github.com/jfjelstul/worldcup), © 2023 Joshua C. Fjelstul, Ph.D., [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode) : données filtrées depuis 1970 et traduites
- [International football results](https://github.com/martj42/international_results), CC0
- [FootGuess](https://github.com/HaimiRich99/footguess), Apache 2.0, carrières issues de Wikipédia (CC BY-SA) : clubs filtrés et traduits
- [Reep](https://github.com/withqwerty/reep), d'après Wikidata, CC0
- [Ballon d'ata](https://github.com/SpoicyCurri/ballon-d-ata), MIT
- [openfootball](https://github.com/openfootball), CC0, et [engsoccerdata](https://github.com/jalapic/engsoccerdata) : classements des championnats et contrôle des finales
- [Wikidata](https://www.wikidata.org), CC0 : transferts récents et contrôle des carrières
- Polices Barlow, OFL 1.1

Les données dérivées de sources CC BY-SA restent sous cette licence.
