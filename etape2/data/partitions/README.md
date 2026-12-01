# Ajouter un morceau au répertoire

Le Répertoire est une table des matières (`#repertoire`) qui ouvre une page Live par morceau (`#repertoire/<id>`). La vue complémentaire (partition complète, paroles, structure) est à `#repertoire/<id>/plus`.

Chaque morceau a :

1. un fichier `web/data/partitions/<fichier>.js` enregistré dans `TEC.PARTITIONS['<id>']` (voir `_modele.js`) ;
2. une entrée dans `web/data/repertoire.js` (titre, auteur, tonalité, tempo, paroles, points de structure) ;
3. une balise `<script src="data/partitions/<fichier>.js">` dans `web/index.html` et `web/projection.html` (pas de bundler : chaque fichier doit être chargé explicitement).

L’`id` du hash utilise des tirets (`la-the-nana`) ; le nom de fichier peut utiliser des underscores (`la_the_nana.js`).

## Depuis un .mscz ou un MusicXML

1. Récupérer le fichier MuseScore (`.mscz`, qui est un zip contenant un `.mscx`) ou un export MusicXML.
2. Relever : métrique, tempo (noire), armure, clé, et pour chaque mesure les notes et silences (hauteur, durée, tick, liaisons). Les hauteurs sont en **son réel**.
3. Recopier `_modele.js` vers `<id_fichier>.js` et remplir `mesures` (voir les champs commentés). Ne pas inventer de reprises, paroles ou chiffrages absents du fichier : les annoter dans `forme` s’ils viennent d’une consigne.
4. Proposer une harmonisation diatonique (`harmonisation.accords`) : **un accord par mesure, premier choix** (une `alternative` éventuelle reste documentaire). C’est ce premier choix que le backtrack joue en ronde.
5. Coller les paroles dans l’entrée du catalogue, puis remplir `harmonisation.parolesSync` (une entrée par ligne chantée : tour, mesure, tick). Vérifier que toutes les lignes sont synchronisées, y compris la fin.
6. Déclarer `nbTours` si le morceau reprend la partition plusieurs fois (comme « La the nana », 5 tours).
7. Ajouter l’entrée dans `data/repertoire.js`, les `<script>` dans les HTML, et ouvrir `#repertoire/<id>`.

Il n’y a pas encore de convertisseur automatique : la saisie se fait à la main (ou avec un petit script personnel à partir du `.mscx` / MusicXML). Le premier exemple rempli est `la_the_nana.js`.
