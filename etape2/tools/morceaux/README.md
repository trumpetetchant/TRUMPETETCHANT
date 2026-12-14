# Conversion .mscz → partition du Répertoire

1. Écrire `morceaux/<slug>.json` (voir `rock_n_dollars.json`) : chemins du .mscz et du .odt, id, titre, tempo proposé si absent du fichier,
   `passes` = un tour par bloc de paroles (`de`/`a` = mesures jouées, `lignes` = vers du texte, `forcer` = départs de vers imposés
   `[ligne, mesure, tick]`).
2. `python3 tools/mscz_vers_partition.py tools/morceaux/<slug>.json --rapport` : relire l'alignement vers/mesures et le plan de lecture ;
   sans `--rapport`, écrit `data/partitions/<fichier>.js` et `tools/morceaux/_catalogue_<id>.json`.
3. `python3 tools/ajouter_au_catalogue.py <id>` : insère le morceau dans `data/repertoire.js` et ajoute le `<script>` aux pages.
4. Incrémenter `?v=` dans les pages HTML, tester (`#repertoire/<id>`), commit, push.

Accords et départs de vers sont **proposés** (harmonisation automatique, alignement sur les syllabes) : à valider à l'écoute.
Morceaux de la fournée du 14 déc. 2026 non encore ajoutés : `l_hymne_a_l_amour.json`, `fio_maravilha.json` (structure à clarifier).
