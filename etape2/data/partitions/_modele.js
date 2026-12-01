/**
 * _modele.js — Gabarit d’un morceau (à recopier, pas chargé par la page).
 * Id du hash : « mon-morceau ». Enregistrer le fichier sous un nom lisible
 * (ex. mon_morceau.js) et l’ajouter en <script> dans index.html et projection.html.
 */
(function (global) {
  'use strict';
  const PARTITION = {
    "id": "mon-morceau",
    "titre": "Titre",
    "compositeur": "Auteur",
    "source": {
      "fichier": "data/partitions/mon_morceau.mscz",
      "programme": "MuseScore ou MusicXML"
    },
    "clef": "treble",
    "armure": { "quintes": 0, "nom": "aucune" },
    "metrique": { "n": 4, "d": 4 },
    "tempo": { "noire": 80 },
    "division": 480,
    "nbMesures": 0,
    "forme": {
      "description": "À renseigner d’après le fichier et, le cas échéant, une consigne."
    },
    "harmonisation": {
      "aValider": true,
      "libelle": "Accords proposés — à valider",
      "tonalite": { "id": "C", "nom": "Do majeur" },
      "accords": [
        { "mesure": 1, "fondamentale": "C", "qualite": "maj", "degre": "I" }
      ],
      "parolesSync": {
        "nbStrophes": 1,
        "strophesParTour": 1,
        "nbTours": 1,
        "strophes": [
          { "n": 1, "lignes": [1], "tour": 1 }
        ],
        "entrees": [
          { "tour": 1, "strophe": 1, "ligne": 1, "mesure": 1, "tick": 0 }
        ]
      }
    },
    "mesures": [
      {
        "n": 1,
        "ticks": 1920,
        "evenements": [
          { "type": "note", "dur": "w", "ticks": 1920, "tick": 0, "nom": "C", "octave": 4, "midi": 60 }
        ]
      }
    ]
  };

  global.TEC = global.TEC || {};
  global.TEC.PARTITIONS = global.TEC.PARTITIONS || {};
  global.TEC.PARTITIONS[PARTITION.id] = PARTITION;
})(typeof globalThis !== 'undefined' ? globalThis : this);
