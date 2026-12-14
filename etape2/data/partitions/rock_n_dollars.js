/**
 * rock_n_dollars.js — Partition interne générée depuis le .mscz fourni par Mathieu (outil : tools/mscz_vers_partition.py).
 * Source : data/partitions/rock_n_dollars.mscz (MuseScore 3.6.2).
 * 4/4, 32 mesures écrites : section A (mesures 1–16) avec barre de reprise ×2, puis section B (mesures 17–32) avec barre de reprise ×2. Déroulé suivi : A, A, B, B = 4 tours pour les 4 blocs du texte, plus un 5e tour de fin (mesures 17–20 rejouées) pour le dernier couple de vers « Oh, oh, oh, madame / Des décibels pour mon tuner », absent de la musique écrite.
 * Pas d'accords ni de paroles dans le .mscx : harmonisation et synchro des paroles proposées, à valider.
 */
(function (global) {
  'use strict';
  const PARTITION_ROCK_N_DOLLARS =
{
  "id": "rock-n-dollars",
  "titre": "Rock'n'dollars",
  "compositeur": "William Sheller",
  "source": {
    "fichier": "data/partitions/rock_n_dollars.mscz",
    "mscx": "rock'n'dollars.mscx",
    "programme": "MuseScore 3.6.2",
    "revision": "3224f34",
    "instrumentFichier": "Piano",
    "instrumentId": "piano",
    "nbPortees": 1,
    "dateCreationFichier": "2024-12-26",
    "tempoDansFichier": false
  },
  "clef": "treble",
  "armure": {
    "quintes": -3,
    "nom": "3 bémols"
  },
  "metrique": {
    "n": 4,
    "d": 4
  },
  "tempo": {
    "noire": 120,
    "origine": "aucun tempo dans le .mscz : noire = 120 proposée (défaut MuseScore), à valider"
  },
  "division": 480,
  "nbMesures": 32,
  "parolesDansScore": false,
  "accordsDansScore": false,
  "reprisesDansScore": true,
  "forme": {
    "origine": "lecture du .mscz fourni par Mathieu, 2026-12-14",
    "description": "4/4, 32 mesures écrites : section A (mesures 1–16) avec barre de reprise ×2, puis section B (mesures 17–32) avec barre de reprise ×2. Déroulé suivi : A, A, B, B = 4 tours pour les 4 blocs du texte, plus un 5e tour de fin (mesures 17–20 rejouées) pour le dernier couple de vers « Oh, oh, oh, madame / Des décibels pour mon tuner », absent de la musique écrite.",
    "ordreLecture": [
      {
        "mesure": 1,
        "tour": 1
      },
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      {
        "mesure": 1,
        "tour": 2
      },
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      {
        "mesure": 17,
        "tour": 3
      },
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      {
        "mesure": 17,
        "tour": 4
      },
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      {
        "mesure": 17,
        "tour": 5
      },
      18,
      19,
      20
    ],
    "ecartsAvecFichier": "Aucune parole ni chiffrage dans le .mscx. Reprises du fichier suivies (2 × A puis 2 × B). Le texte compte un couple de vers de plus que la musique de B : un 5e tour court (mesures 17–20) est ajouté, à valider."
  },
  "harmonisation": {
    "aValider": true,
    "libelle": "Accords proposés — à valider",
    "tonalite": {
      "id": "Eb",
      "nom": "Mi♭ majeur",
      "confiance": "moyenne",
      "commentaire": "Armure de 3 bémol(s) ; tonique retenue d'après les notes longues et la dernière note."
    },
    "accords": [
      {
        "mesure": 1,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "moyenne"
      },
      {
        "mesure": 2,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "moyenne"
      },
      {
        "mesure": 3,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute"
      },
      {
        "mesure": 4,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      },
      {
        "mesure": 5,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne"
      },
      {
        "mesure": 6,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "moyenne"
      },
      {
        "mesure": 7,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute"
      },
      {
        "mesure": 8,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V/ii",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      },
      {
        "mesure": 9,
        "fondamentale": "F",
        "qualite": "maj",
        "degre": "V/V",
        "confiance": "moyenne"
      },
      {
        "mesure": 10,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "basse"
      },
      {
        "mesure": 11,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      },
      {
        "mesure": 12,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V/ii",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      },
      {
        "mesure": 13,
        "fondamentale": "F",
        "qualite": "maj",
        "degre": "V/V",
        "confiance": "moyenne"
      },
      {
        "mesure": 14,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "basse"
      },
      {
        "mesure": 15,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V/ii",
        "confiance": "basse"
      },
      {
        "mesure": 16,
        "fondamentale": "F",
        "qualite": "maj",
        "degre": "V/V",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      },
      {
        "mesure": 17,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne"
      },
      {
        "mesure": 18,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "moyenne"
      },
      {
        "mesure": 19,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute"
      },
      {
        "mesure": 20,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      },
      {
        "mesure": 21,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne"
      },
      {
        "mesure": 22,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "moyenne"
      },
      {
        "mesure": 23,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute"
      },
      {
        "mesure": 24,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V/ii",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      },
      {
        "mesure": 25,
        "fondamentale": "F",
        "qualite": "maj",
        "degre": "V/V",
        "confiance": "moyenne"
      },
      {
        "mesure": 26,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "basse"
      },
      {
        "mesure": 27,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      },
      {
        "mesure": 28,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V/ii",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      },
      {
        "mesure": 29,
        "fondamentale": "F",
        "qualite": "maj",
        "degre": "V/V",
        "confiance": "moyenne"
      },
      {
        "mesure": 30,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "basse"
      },
      {
        "mesure": 31,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "I",
        "confiance": "moyenne"
      },
      {
        "mesure": 32,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "V",
        "confiance": "basse",
        "note": "Mesure sans note : accord conservé de la logique harmonique."
      }
    ],
    "parolesSync": {
      "commentaire": "Texte du fichier .odt fourni par Mathieu ; titre et crédit non chantés. Départs de vers proposés par alignement sur les attaques de notes (syllabes), à valider.",
      "nbStrophes": 5,
      "strophesParTour": 1,
      "nbTours": 5,
      "strophes": [
        {
          "n": 1,
          "lignes": [
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8
          ],
          "tour": 1
        },
        {
          "n": 2,
          "lignes": [
            9,
            10,
            11,
            12,
            13,
            14,
            15,
            16
          ],
          "tour": 2
        },
        {
          "n": 3,
          "lignes": [
            17,
            18,
            19,
            20,
            21,
            22,
            23,
            24
          ],
          "tour": 3
        },
        {
          "n": 4,
          "lignes": [
            25,
            26,
            27,
            28,
            29,
            30,
            31,
            32
          ],
          "tour": 4
        },
        {
          "n": 5,
          "lignes": [
            33,
            34
          ],
          "tour": 5
        }
      ],
      "entrees": [
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 1,
          "mesure": 1,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 2,
          "mesure": 2,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 3,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 4,
          "mesure": 6,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 5,
          "mesure": 9,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 6,
          "mesure": 10,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 7,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 8,
          "mesure": 14,
          "tick": 240
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 9,
          "mesure": 1,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 10,
          "mesure": 2,
          "tick": 240
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 11,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 12,
          "mesure": 6,
          "tick": 240
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 13,
          "mesure": 9,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 14,
          "mesure": 10,
          "tick": 240
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 15,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 16,
          "mesure": 14,
          "tick": 240
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 17,
          "mesure": 17,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 18,
          "mesure": 18,
          "tick": 240
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 19,
          "mesure": 21,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 20,
          "mesure": 22,
          "tick": 240
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 21,
          "mesure": 25,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 22,
          "mesure": 26,
          "tick": 240
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 23,
          "mesure": 29,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 24,
          "mesure": 30,
          "tick": 240
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 25,
          "mesure": 17,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 26,
          "mesure": 18,
          "tick": 240
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 27,
          "mesure": 21,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 28,
          "mesure": 22,
          "tick": 240
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 29,
          "mesure": 25,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 30,
          "mesure": 26,
          "tick": 240
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 31,
          "mesure": 29,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 32,
          "mesure": 30,
          "tick": 240
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 33,
          "mesure": 17,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 34,
          "mesure": 18,
          "tick": 240
        }
      ]
    }
  },
  "mesures": [
    {"n":1,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"Ab","octave":4,"midi":68,"tpc":10},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"G","octave":4,"midi":67,"tpc":15},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"debut"}]},
    {"n":2,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"Ab","octave":4,"midi":68,"tpc":10},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"G","octave":4,"midi":67,"tpc":15},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"debut"}]},
    {"n":3,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"fin"},{"type":"note","dur":"qd","ticks":720,"tick":240,"nom":"Bb","octave":4,"midi":70,"tpc":12,"dots":1},{"type":"rest","dur":"h","ticks":960,"tick":960}]},
    {"n":4,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]},
    {"n":5,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"Ab","octave":4,"midi":68,"tpc":10},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"G","octave":4,"midi":67,"tpc":15},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"debut"}]},
    {"n":6,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"Ab","octave":4,"midi":68,"tpc":10},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"G","octave":4,"midi":67,"tpc":15},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"debut"}]},
    {"n":7,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"fin"},{"type":"note","dur":"qd","ticks":720,"tick":240,"nom":"Bb","octave":4,"midi":70,"tpc":12,"dots":1},{"type":"rest","dur":"h","ticks":960,"tick":960}]},
    {"n":8,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]},
    {"n":9,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"q","ticks":480,"tick":1200,"nom":"Eb","octave":4,"midi":63,"tpc":11},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"debut"}]},
    {"n":10,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"Eb","octave":4,"midi":63,"tpc":11},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"F","octave":4,"midi":65,"tpc":13}]},
    {"n":11,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]},
    {"n":12,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]},
    {"n":13,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13,"liaison":"debut"},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"F","octave":4,"midi":65,"tpc":13,"liaison":"fin"},{"type":"note","dur":"q","ticks":480,"tick":1200,"nom":"Eb","octave":4,"midi":63,"tpc":11},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"debut"}]},
    {"n":14,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"debut"}]},
    {"n":15,"ticks":1920,"evenements":[{"type":"note","dur":"qd","ticks":720,"tick":0,"nom":"G","octave":4,"midi":67,"tpc":15,"dots":1,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"E","octave":4,"midi":64,"tpc":18},{"type":"note","dur":"qd","ticks":720,"tick":1200,"nom":"D","octave":4,"midi":62,"tpc":16,"dots":1}]},
    {"n":16,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]},
    {"n":17,"ticks":1920,"evenements":[{"type":"note","dur":"q","ticks":480,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"q","ticks":480,"tick":480,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"A","octave":4,"midi":69,"tpc":17},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"G","octave":4,"midi":67,"tpc":15},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"debut"}]},
    {"n":18,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"A","octave":4,"midi":69,"tpc":17},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"G","octave":4,"midi":67,"tpc":15},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"debut"}]},
    {"n":19,"ticks":1920,"evenements":[{"type":"note","dur":"q","ticks":480,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"fin"},{"type":"rest","dur":"q","ticks":480,"tick":480},{"type":"rest","dur":"h","ticks":960,"tick":960}]},
    {"n":20,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]},
    {"n":21,"ticks":1920,"evenements":[{"type":"note","dur":"q","ticks":480,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"q","ticks":480,"tick":480,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"A","octave":4,"midi":69,"tpc":17},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"G","octave":4,"midi":67,"tpc":15},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"debut"}]},
    {"n":22,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"A","octave":4,"midi":69,"tpc":17},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"G","octave":4,"midi":67,"tpc":15},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"debut"}]},
    {"n":23,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"Bb","octave":4,"midi":70,"tpc":12,"liaison":"fin"},{"type":"note","dur":"q","ticks":480,"tick":240,"nom":"Bb","octave":4,"midi":70,"tpc":12},{"type":"rest","dur":"8","ticks":240,"tick":720},{"type":"rest","dur":"h","ticks":960,"tick":960}]},
    {"n":24,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]},
    {"n":25,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13,"liaison":"debut"},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"F","octave":4,"midi":65,"tpc":13,"liaison":"fin"},{"type":"note","dur":"q","ticks":480,"tick":1200,"nom":"Eb","octave":4,"midi":63,"tpc":11},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"debut"}]},
    {"n":26,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"Eb","octave":4,"midi":63,"tpc":11},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"F","octave":4,"midi":65,"tpc":13}]},
    {"n":27,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]},
    {"n":28,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]},
    {"n":29,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13,"liaison":"debut"},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"F","octave":4,"midi":65,"tpc":13,"liaison":"fin"},{"type":"note","dur":"q","ticks":480,"tick":1200,"nom":"Eb","octave":4,"midi":63,"tpc":11},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"debut"}]},
    {"n":30,"ticks":1920,"evenements":[{"type":"note","dur":"8","ticks":240,"tick":0,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":240,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":480,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1200,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1440,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":1680,"nom":"G","octave":4,"midi":67,"tpc":15,"liaison":"debut"}]},
    {"n":31,"ticks":1920,"evenements":[{"type":"note","dur":"qd","ticks":720,"tick":0,"nom":"G","octave":4,"midi":67,"tpc":15,"dots":1,"liaison":"fin"},{"type":"note","dur":"8","ticks":240,"tick":720,"nom":"F","octave":4,"midi":65,"tpc":13},{"type":"note","dur":"8","ticks":240,"tick":960,"nom":"Eb","octave":4,"midi":63,"tpc":11},{"type":"note","dur":"qd","ticks":720,"tick":1200,"nom":"D","octave":4,"midi":62,"tpc":16,"dots":1}]},
    {"n":32,"ticks":1920,"evenements":[{"type":"rest","dur":"w","ticks":1920,"tick":0}]}
  ]
};

  global.TEC = global.TEC || {};
  global.TEC.PARTITIONS = global.TEC.PARTITIONS || {};
  global.TEC.PARTITIONS[PARTITION_ROCK_N_DOLLARS.id] = PARTITION_ROCK_N_DOLLARS;
})(typeof globalThis !== 'undefined' ? globalThis : this);
