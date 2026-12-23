# Carton plein

Le jeu tient dans le seul fichier `carton-plein-AAAA-MM-JJ.html`. Il s'ouvre dans un navigateur, sans connexion. `index.html` renvoie vers lui, pour une mise en ligne avec GitHub Pages.

## Mettre à jour les données

1. Cloner côte à côte, dans un dossier `sources`, ces dépôts GitHub publics sous le nom `proprietaire_depot` : `jfjelstul/worldcup`, `martj42/international_results`, `HaimiRich99/footguess`, `withqwerty/reep`, `SpoicyCurri/ballon-d-ata`.
2. Modifier si besoin les fichiers saisis à la main : `build/legendes.txt` (carrières), `build/titres.py` (palmarès), `build/clubs.txt` (fiches clubs), `build/tactiques.json` (systèmes de jeu).
3. Lancer `python3 -I build/construire.py sources`. La page datée du jour remplace la précédente.

## Sources et licences

- [Fjelstul World Cup Database](https://github.com/jfjelstul/worldcup), © 2023 Joshua C. Fjelstul, Ph.D., [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode) : données filtrées depuis 1970 et traduites
- [International football results](https://github.com/martj42/international_results), CC0
- [FootGuess](https://github.com/HaimiRich99/footguess), Apache 2.0, carrières issues de Wikipédia (CC BY-SA) : clubs filtrés et traduits
- [Reep](https://github.com/withqwerty/reep), d'après Wikidata, CC0
- [Ballon d'ata](https://github.com/SpoicyCurri/ballon-d-ata), MIT
- Polices Barlow, OFL 1.1

Les données dérivées de sources CC BY-SA restent sous cette licence.
