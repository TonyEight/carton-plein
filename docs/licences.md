# Sources et licences

- [Les sources](#les-sources)
- [Ce que l'on peut réutiliser](#ce-que-lon-peut-réutiliser)
- [Les noms et les marques](#les-noms-et-les-marques)
- [Licence MIT de Ballon d'ata](#licence-mit-de-ballon-data)

Les mêmes crédits figurent dans le jeu, en bas de l'écran "Règles et sources".

## Les sources

| Source | Usage | Licence |
|---|---|---|
| [Fjelstul World Cup Database](https://github.com/jfjelstul/worldcup), © 2023 Joshua C. Fjelstul, Ph.D. | onze, listes, buteurs. Données filtrées depuis 1970 et traduites | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode) |
| [International football results](https://github.com/martj42/international_results), Mart Jürisoo | matchs et buteurs des sélections | CC0 |
| [FootGuess](https://github.com/HaimiRich99/footguess) | carrières issues de Wikipédia. Clubs filtrés et traduits | code Apache 2.0, contenu CC BY-SA |
| [Reep](https://github.com/withqwerty/reep), d'après Wikidata | pays, poste, année de naissance | CC0 |
| [Ballon d'ata](https://github.com/SpoicyCurri/ballon-d-ata), © 2025 Fergus Walden | classements du Ballon d'Or | MIT, texte plus bas |
| [openfootball](https://github.com/openfootball) | classements des championnats, contrôle | CC0 |
| [engsoccerdata](https://github.com/jalapic/engsoccerdata) | classements des championnats, contrôle | GPL 2 ou plus récente |
| [Wikidata](https://www.wikidata.org) | carrières ajoutées, transferts, contrôle | CC0 |
| [Barlow](https://github.com/jpt/barlow) | polices | [OFL 1.1](../build/polices/LICENSE-OFL.txt) |
| [Dela Gothic One](https://github.com/syakuzen/DelaGothic) | police des grands titres | [OFL 1.1](../build/polices/LICENSE-OFL-dela.txt) |

D'engsoccerdata et d'openfootball, le jeu reprend seulement des faits : classements, points et buts par saison. Aucun code de ces projets n'est utilisé.

## Ce que l'on peut réutiliser

| Élément | Conditions |
|---|---|
| `build/donnees.json` et les données incluses dans `index.html` | CC BY-SA 4.0 pour ce qui dérive de Fjelstul et de Wikipédia : citer les auteurs, indiquer les changements, partager sous la même licence |
| Polices du dossier `build/polices/` | OFL 1.1 : utilisation libre, vente des polices seules interdite |
| Code, dessins, sons et textes écrits pour le jeu, © 2026 TonyEight | [GNU GPL 3](../LICENSE), cette version seulement (`GPL-3.0-only`) : garder la licence et les mentions, signaler les changements, fournir le code source |

### Partager une version modifiée

1. Garder le fichier `LICENSE` et les crédits de l'écran "Règles et sources".
2. Indiquer que le jeu a été modifié, et à quelle date.
3. Donner accès au code source, c'est-à-dire au dossier `build/` : `index.html` est produit à partir de lui.
4. Changer l'adresse du jeu, comme expliqué dans [Mettre en ligne](technique.md#mettre-en-ligne).

La GPL 3 est compatible avec les licences des sources : la CC BY-SA 4.0 permet d'intégrer ses contenus dans une œuvre sous GPL 3, et les licences MIT, Apache 2.0, CC0 et GPL 2 ou plus récente l'acceptent aussi. Les données gardent leur propre licence quand on les reprend seules. Ce résumé aide à s'y retrouver, et seul le texte des licences fait foi.

Les bases d'origine sont fournies par leurs auteurs sans garantie. Leurs données ont été filtrées depuis 1970, traduites, croisées et complétées pour ce jeu.

## Les noms et les marques

Les noms de joueurs, de clubs et de compétitions servent à poser des questions sur des faits publics. Le jeu n'est lié à aucun de leurs titulaires. Il ne contient ni blason, ni logo, ni photo, ni trophée officiel. [Design](design.md#œuvres-et-marques) donne la règle suivie pour les dessins et la musique.

## Licence MIT de Ballon d'ata

Cette licence demande de garder son texte d'origine.

```text
MIT License

Copyright (c) 2025 Fergus Walden

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
