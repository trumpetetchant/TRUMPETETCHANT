# Banque d'instruments — licence et attribution

Les fichiers `*.bin` de ce dossier contiennent des échantillons dérivés de la soundfont **FluidR3_GM**
(Frank Wen), via les soundfonts pré-rendues du dépôt
[gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) (dossier `FluidR3_GM`).

- Licence indiquée par ce dépôt : **Creative Commons Attribution 3.0** (https://creativecommons.org/licenses/by/3.0/us/).
- Modifications : sélection d'une note sur trois, passage en mono 32 kHz, durée limitée à 2,6 s,
  niveau égalisé, ré-encodage MP3, regroupement des notes d'un instrument dans un fichier `.bin`
  (voir `../tools/construire-banque.js`).
- Attribution affichée dans le pied de page de `index.html`.

Instruments : trompette (GM 56), trombone (57), tuba (58), cor (60), sax alto (65), sax ténor (66), sax baryton (67),
basse acoustique (32), basse électrique au doigt (33), piano (0), cordes (48), vibraphone (11).
Aucun kit de batterie n'est fourni par cette banque : la batterie de la page de test reste synthétisée.
