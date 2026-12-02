/**
 * les_passantes.js — Partition interne régénérée depuis le .mscz fourni par Mathieu.
 * Source : web/data/partitions/les_passantes.mscz (MuseScore 3.6.2, les_passantes.mscx).
 * Hauteurs et rythmes en son réel (comme dans le fichier). Pas de paroles, d'accords, d'armure ni de tempo
 * dans le .mscx : noire = 120 (défaut MuseScore), à valider. Reprise et voltas dans le fichier.
 * Sept tours sont proposés pour les sept strophes du texte (volta 2 au dernier tour), à valider.
 */
(function (global) {
  'use strict';
  const PARTITION_LES_PASSANTES =
{
  "id": "les-passantes",
  "titre": "Les passantes",
  "compositeur": "Georges Brassens",
  "source": {
    "fichier": "data/partitions/les_passantes.mscz",
    "mscx": "les_passantes.mscx",
    "programme": "MuseScore 3.6.2",
    "revision": "3224f34",
    "instrumentFichier": "Piano",
    "instrumentId": "piano",
    "nbPortees": 1,
    "cleImplicite": true,
    "dateCreationFichier": "2025-01-23",
    "tempoDansFichier": false,
    "tempoDefaut": 120
  },
  "clef": "treble",
  "armure": {
    "quintes": 0,
    "nom": "aucune"
  },
  "metrique": {
    "n": 6,
    "d": 8
  },
  "tempo": {
    "noire": 120,
    "origine": "défaut MuseScore (aucun tempo dans le .mscz) — à valider"
  },
  "division": 480,
  "nbMesures": 21,
  "parolesDansScore": false,
  "accordsDansScore": false,
  "reprisesDansScore": true,
  "layoutBreakApres": [
    4,
    8,
    12,
    16,
    21
  ],
  "forme": {
    "origine": "lecture du .mscz fourni par Mathieu, 2026-12-02",
    "description": "6/8, anacrouse (mesures 1–2 : silence puis levée Mi). La strophe va de la mesure 3 à la volta 1 (mesures 17–18) ou à la volta 2 (mesures 19–21). Le .mscz n'indique qu'une reprise (2 fois). Les 7 strophes du texte réutilisent la même musique : 7 tours sont proposés, volta 1 pour les tours 1 à 6, volta 2 pour le dernier (à valider).",
    "anacrouse": {
      "deMesure": 1,
      "aMesure": 2,
      "levee": {
        "mesure": 2,
        "tick": 1200
      }
    },
    "strophe": {
      "deMesure": 3,
      "volta1": [
        17,
        18
      ],
      "volta2": [
        19,
        20,
        21
      ]
    },
    "startRepeat": 3,
    "endRepeat": {
      "mesure": 18,
      "fois": 2
    },
    "voltas": [
      {
        "mesure": 17,
        "endings": [
          1
        ],
        "begin": "1.",
        "span": 2
      },
      {
        "mesure": 19,
        "endings": [
          2
        ],
        "begin": "2.",
        "span": 2
      }
    ],
    "ordreLecture": [
      1,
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
      17,
      18,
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
      17,
      18,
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
      17,
      18,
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
      17,
      18,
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
      17,
      18,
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
      17,
      18,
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
      19,
      20,
      21
    ],
    "ecartsAvecFichier": "Aucune parole, ni chiffrage, ni armure, ni tempo écrit dans le .mscx (noire = 120, défaut MuseScore, à valider). La reprise du fichier ne couvre que 2 passages ; les 7 strophes du texte ont conduit à proposer 7 tours. Harmonisation et synchro à valider."
  },
  "harmonisation": {
    "aValider": true,
    "libelle": "Accords proposés — à valider",
    "tonalite": {
      "id": "Am",
      "nom": "La mineur",
      "confiance": "haute",
      "commentaire": "Pas d'armure. La mélodie cadencie sur La ; le Sol♯ des mesures 4 et 12 est la sensible du mineur harmonique (dominante Mi majeur). La mesure 15 arège La mineur, la mesure 16 Sol majeur."
    },
    "accords": [
      {
        "mesure": 1,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne",
        "note": "Mesure de silence, tonique proposée."
      },
      {
        "mesure": 2,
        "fondamentale": "E",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne",
        "note": "Levée Mi vers la strophe."
      },
      {
        "mesure": 3,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "La répété."
      },
      {
        "mesure": 4,
        "fondamentale": "E",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Sol♯ puis Mi tenu, dominante."
      },
      {
        "mesure": 5,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne-haute",
        "note": "La–Mi–Fa–Sol–Fa–Mi."
      },
      {
        "mesure": 6,
        "fondamentale": "D",
        "qualite": "min",
        "degre": "iv",
        "confiance": "haute",
        "note": "Ré puis La tenu."
      },
      {
        "mesure": 7,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "III",
        "confiance": "moyenne",
        "note": "Do–La–Do. Alternative : Am.",
        "alternative": "Am"
      },
      {
        "mesure": 8,
        "fondamentale": "G",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "moyenne-haute",
        "note": "Si–Sol–La."
      },
      {
        "mesure": 9,
        "fondamentale": "E",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne-haute",
        "note": "Mi long (mesures 9–10)."
      },
      {
        "mesure": 10,
        "fondamentale": "E",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne-haute",
        "note": "Fin de la tenue, levée Mi."
      },
      {
        "mesure": 11,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Comme à la mesure 3."
      },
      {
        "mesure": 12,
        "fondamentale": "E",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Sol♯–Mi, levée Do–Si."
      },
      {
        "mesure": 13,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne-haute",
        "note": "Comme à la mesure 5."
      },
      {
        "mesure": 14,
        "fondamentale": "D",
        "qualite": "min",
        "degre": "iv",
        "confiance": "haute",
        "note": "Comme à la mesure 6."
      },
      {
        "mesure": 15,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Do–Mi–La, accord parfait de La mineur."
      },
      {
        "mesure": 16,
        "fondamentale": "G",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "haute",
        "note": "Ré–Si–Sol, accord parfait de Sol."
      },
      {
        "mesure": 17,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "La tenu, volta 1."
      },
      {
        "mesure": 18,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne",
        "note": "Fin de la tenue, levée Mi pour reprendre à la mesure 3."
      },
      {
        "mesure": 19,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "La tenu, volta 2."
      },
      {
        "mesure": 20,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne",
        "note": "Silence avant la tenue finale."
      },
      {
        "mesure": 21,
        "fondamentale": "A",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "La aigu tenu, cadence finale."
      }
    ],
    "parolesSync": {
      "commentaire": "Texte exact du fichier fourni par Mathieu, sept strophes de six vers sans ligne vide entre elles. Un tour par strophe. Découpage proposé : vers 1 sur les mesures 3–4 (levée à la mesure 2 au tour 1), vers 2 mesures 5–6, vers 3 mesures 7–10 (Mi long), vers 4 mesures 11–12, vers 5 mesures 13–14, vers 6 mesures 15–18 (ou 15–16 et 19–21 au dernier tour). Le titre et « Paroliers : … » ne sont pas chantés.",
      "nbStrophes": 7,
      "strophesParTour": 1,
      "nbTours": 7,
      "strophes": [
        {
          "n": 1,
          "lignes": [
            1,
            2,
            3,
            4,
            5,
            6
          ],
          "tour": 1
        },
        {
          "n": 2,
          "lignes": [
            7,
            8,
            9,
            10,
            11,
            12
          ],
          "tour": 2
        },
        {
          "n": 3,
          "lignes": [
            13,
            14,
            15,
            16,
            17,
            18
          ],
          "tour": 3
        },
        {
          "n": 4,
          "lignes": [
            19,
            20,
            21,
            22,
            23,
            24
          ],
          "tour": 4
        },
        {
          "n": 5,
          "lignes": [
            25,
            26,
            27,
            28,
            29,
            30
          ],
          "tour": 5
        },
        {
          "n": 6,
          "lignes": [
            31,
            32,
            33,
            34,
            35,
            36
          ],
          "tour": 6
        },
        {
          "n": 7,
          "lignes": [
            37,
            38,
            39,
            40,
            41,
            42
          ],
          "tour": 7
        }
      ],
      "entrees": [
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 1,
          "mesure": 2,
          "tick": 1200,
          "note": "Départ sur la levée Mi de la mesure 2."
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 2,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 3,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 4,
          "mesure": 11,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 5,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 6,
          "mesure": 15,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 7,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 8,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 9,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 10,
          "mesure": 11,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 11,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 12,
          "mesure": 15,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 13,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 14,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 15,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 16,
          "mesure": 11,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 17,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 18,
          "mesure": 15,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 19,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 20,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 21,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 22,
          "mesure": 11,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 23,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 24,
          "mesure": 15,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 25,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 26,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 27,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 28,
          "mesure": 11,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 29,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 30,
          "mesure": 15,
          "tick": 0
        },
        {
          "tour": 6,
          "strophe": 6,
          "ligne": 31,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 6,
          "strophe": 6,
          "ligne": 32,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 6,
          "strophe": 6,
          "ligne": 33,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 6,
          "strophe": 6,
          "ligne": 34,
          "mesure": 11,
          "tick": 0
        },
        {
          "tour": 6,
          "strophe": 6,
          "ligne": 35,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 6,
          "strophe": 6,
          "ligne": 36,
          "mesure": 15,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 37,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 38,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 39,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 40,
          "mesure": 11,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 41,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 42,
          "mesure": 15,
          "tick": 0
        }
      ]
    }
  },
  "mesures": [
    {
      "n": 1,
      "ticks": 1440,
      "evenements": [
        {
          "type": "rest",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0
        }
      ]
    },
    {
      "n": 2,
      "ticks": 1440,
      "evenements": [
        {
          "type": "rest",
          "dur": "q",
          "ticks": 480,
          "tick": 0
        },
        {
          "type": "rest",
          "dur": "8",
          "ticks": 240,
          "tick": 480
        },
        {
          "type": "rest",
          "dur": "q",
          "ticks": 480,
          "tick": 720
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        }
      ]
    },
    {
      "n": 3,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 480,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 600,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 4,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 0,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 240,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        }
      ]
    },
    {
      "n": 5,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 0,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        }
      ]
    },
    {
      "n": 6,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 0,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 240,
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17
        }
      ]
    },
    {
      "n": 7,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 480,
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        }
      ]
    },
    {
      "n": 8,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "B",
          "octave": 3,
          "midi": 59,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 480,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 9,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18,
          "liaison": "debut"
        }
      ]
    },
    {
      "n": 10,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18,
          "liaison": "fin"
        },
        {
          "type": "rest",
          "dur": "8",
          "ticks": 240,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        }
      ]
    },
    {
      "n": 11,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 480,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 600,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 12,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 0,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 240,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "rest",
          "dur": "8",
          "ticks": 240,
          "tick": 720
        },
        {
          "type": "note",
          "dur": "8d",
          "ticks": 360,
          "tick": 960,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1320,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        }
      ]
    },
    {
      "n": 13,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 0,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        }
      ]
    },
    {
      "n": 14,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 0,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 240,
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17
        }
      ]
    },
    {
      "n": 15,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 480,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 16,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 480,
          "nom": "B",
          "octave": 3,
          "midi": 59,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "G",
          "octave": 3,
          "midi": 55,
          "tpc": 15
        }
      ]
    },
    {
      "n": 17,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0,
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17,
          "liaison": "debut"
        }
      ]
    },
    {
      "n": 18,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17,
          "liaison": "fin"
        },
        {
          "type": "rest",
          "dur": "8",
          "ticks": 240,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        }
      ]
    },
    {
      "n": 19,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0,
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17
        }
      ]
    },
    {
      "n": 20,
      "ticks": 1440,
      "evenements": [
        {
          "type": "rest",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0
        }
      ]
    },
    {
      "n": 21,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    }
  ]
};

  global.TEC = global.TEC || {};
  global.TEC.PARTITIONS = global.TEC.PARTITIONS || {};
  global.TEC.PARTITIONS[PARTITION_LES_PASSANTES.id] = PARTITION_LES_PASSANTES;
})(typeof globalThis !== 'undefined' ? globalThis : this);
