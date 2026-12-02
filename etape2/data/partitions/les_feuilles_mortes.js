/**
 * les_feuilles_mortes.js — Partition interne régénérée depuis le .mscz fourni par Mathieu.
 * Source : web/data/partitions/les_feuilles_mortes.mscz (MuseScore 3.6.2, les_feuilles_mortes.mscx).
 * Hauteurs et rythmes en son réel (comme dans le fichier). Pas de paroles ni d'accords dans le .mscx.
 * Reprise et voltas présentes dans le fichier, suivies à la lecture (ordre 1–28, puis 13–27 et 29).
 * L'harmonisation et la synchro des paroles sont proposées, à valider. Tempo écrit : noire = 70.
 */
(function (global) {
  'use strict';
  const PARTITION_LES_FEUILLES_MORTES =
{
  "id": "les-feuilles-mortes",
  "titre": "Les feuilles mortes",
  "compositeur": "Joseph Kosma",
  "source": {
    "fichier": "data/partitions/les_feuilles_mortes.mscz",
    "mscx": "les_feuilles_mortes.mscx",
    "programme": "MuseScore 3.6.2",
    "revision": "3224f34",
    "instrumentFichier": "Piano",
    "instrumentId": "piano",
    "nbPortees": 1,
    "cleImplicite": true,
    "dateCreationFichier": "2025-01-25",
    "tempoDansFichier": true
  },
  "clef": "treble",
  "armure": {
    "quintes": 3,
    "nom": "3 dièses"
  },
  "metrique": {
    "n": 4,
    "d": 4
  },
  "tempo": {
    "noire": 70,
    "mscTempo": 1.1666666666666667,
    "origine": "tempo écrit dans le .mscz (noire = 70)"
  },
  "division": 480,
  "nbMesures": 29,
  "parolesDansScore": false,
  "accordsDansScore": false,
  "reprisesDansScore": true,
  "layoutBreakApres": [
    4,
    8,
    12,
    16,
    20,
    24,
    29
  ],
  "forme": {
    "origine": "lecture du .mscz fourni par Mathieu, 2026-12-02",
    "description": "Couplet écrit in extenso (mesures 1–12, triolets). Refrain avec reprise : barre de début à la mesure 13, volta 1 à la mesure 28 (retour à 13), volta 2 à la mesure 29. Ordre entendu : 1–28, puis 13–27 et 29.",
    "couplet": {
      "deMesure": 1,
      "aMesure": 12
    },
    "refrain": {
      "deMesure": 13,
      "volta1": 28,
      "volta2": 29
    },
    "startRepeat": 13,
    "endRepeat": {
      "mesure": 28,
      "fois": 2
    },
    "voltas": [
      {
        "mesure": 28,
        "endings": [
          1
        ],
        "begin": "1.",
        "span": 1
      },
      {
        "mesure": 29,
        "endings": [
          2
        ],
        "begin": "2.",
        "span": 1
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
      13,
      14,
      15,
      16,
      17,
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
      29
    ],
    "ecartsAvecFichier": "Aucune parole ni chiffrage dans le .mscx. Les reprises et voltas viennent du fichier et sont suivies à la lecture. L'harmonisation (enchaînement type « Autumn Leaves » en Fa♯ mineur pour le refrain) et la synchro des paroles sont proposées, à valider."
  },
  "harmonisation": {
    "aValider": true,
    "libelle": "Accords proposés — à valider",
    "tonalite": {
      "id": "F#m",
      "nom": "Fa♯ mineur",
      "confiance": "haute",
      "commentaire": "Armure de 3 dièses. Le couplet et le refrain cadencent sur Fa♯ ; le Mi♯ (sensible) apparaît aux mesures 15 et 20. Le refrain suit l'enchaînement iv–VII–III–VI puis ii°–V–i, typique de la chanson."
    },
    "accords": [
      {
        "mesure": 1,
        "fondamentale": "F#",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Motif Fa♯–Sol♯–La, tonique."
      },
      {
        "mesure": 2,
        "fondamentale": "C#",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne-haute",
        "note": "Montée vers Do♯."
      },
      {
        "mesure": 3,
        "fondamentale": "D",
        "qualite": "maj",
        "degre": "VI",
        "confiance": "moyenne",
        "note": "Do♯–Ré–Mi vers Si. Alternative : Bm.",
        "alternative": "Bm"
      },
      {
        "mesure": 4,
        "fondamentale": "C#",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne",
        "note": "Autour de Sol♯–La–Fa♯."
      },
      {
        "mesure": 5,
        "fondamentale": "F#",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Retour du motif de la mesure 1."
      },
      {
        "mesure": 6,
        "fondamentale": "C#",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne-haute",
        "note": "Arrivée sur Do♯ à la blanche."
      },
      {
        "mesure": 7,
        "fondamentale": "B",
        "qualite": "min",
        "degre": "iv",
        "confiance": "moyenne",
        "note": "Do♯–Mi–Ré vers Si. Alternative : D.",
        "alternative": "D"
      },
      {
        "mesure": 8,
        "fondamentale": "C#",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne",
        "note": "Comme à la mesure 4."
      },
      {
        "mesure": 9,
        "fondamentale": "F#",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Fa♯ puis Sol♯."
      },
      {
        "mesure": 10,
        "fondamentale": "B",
        "qualite": "min",
        "degre": "iv",
        "confiance": "moyenne",
        "note": "Fa♯ aigu puis descente Mi–Ré–Do♯. Alternative : D.",
        "alternative": "D"
      },
      {
        "mesure": 11,
        "fondamentale": "C#",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne-haute",
        "note": "Arrivée sur Do♯."
      },
      {
        "mesure": 12,
        "fondamentale": "D",
        "qualite": "maj",
        "degre": "VI",
        "confiance": "moyenne",
        "note": "Do bécarre (septième de Ré7) puis levée Fa♯–Sol♯–La vers le refrain. Alternative : D7.",
        "alternative": "D7",
        "symbole": "D7"
      },
      {
        "mesure": 13,
        "fondamentale": "B",
        "qualite": "min",
        "degre": "iv",
        "confiance": "haute",
        "note": "Ré aigu tenu. Début du refrain (enchaînement type « Autumn Leaves »)."
      },
      {
        "mesure": 14,
        "fondamentale": "E",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "haute",
        "note": "Do♯ tenu, typique VII après iv."
      },
      {
        "mesure": 15,
        "fondamentale": "A",
        "qualite": "maj",
        "degre": "III",
        "confiance": "moyenne",
        "note": "Si tenu puis course chromatique Do♯–Ré♯–Mi♯. Alternative : C#.",
        "alternative": "C#"
      },
      {
        "mesure": 16,
        "fondamentale": "D",
        "qualite": "maj",
        "degre": "VI",
        "confiance": "moyenne-haute",
        "note": "La tenu, levée vers la suite du refrain."
      },
      {
        "mesure": 17,
        "fondamentale": "B",
        "qualite": "min",
        "degre": "iv",
        "confiance": "haute",
        "note": "Comme à la mesure 13."
      },
      {
        "mesure": 18,
        "fondamentale": "E",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "haute",
        "note": "Comme à la mesure 14."
      },
      {
        "mesure": 19,
        "fondamentale": "G#",
        "qualite": "dim",
        "degre": "ii°",
        "confiance": "moyenne-haute",
        "note": "Si tenu puis Sol♯–Si–La. ii° de Fa♯ mineur. Alternative : C#.",
        "alternative": "C#"
      },
      {
        "mesure": 20,
        "fondamentale": "C#",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Fa♯ puis Mi♯–Fa♯, sensible de Do♯ majeur."
      },
      {
        "mesure": 21,
        "fondamentale": "C#",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne",
        "note": "Sol♯ et Do♯. Alternative : G#m.",
        "alternative": "G#m"
      },
      {
        "mesure": 22,
        "fondamentale": "F#",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne",
        "note": "La répété (tierce de Fa♯ m). Alternative : A.",
        "alternative": "A"
      },
      {
        "mesure": 23,
        "fondamentale": "E",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "moyenne",
        "note": "Si tenu puis Mi–Ré. Alternative : Bm.",
        "alternative": "Bm"
      },
      {
        "mesure": 24,
        "fondamentale": "A",
        "qualite": "maj",
        "degre": "III",
        "confiance": "moyenne",
        "note": "Do♯ long, Do bécarre de passage. Alternative : C#.",
        "alternative": "C#"
      },
      {
        "mesure": 25,
        "fondamentale": "G#",
        "qualite": "dim",
        "degre": "ii°",
        "confiance": "haute",
        "note": "Ré–Si–Sol♯, notes de Sol♯ diminué (ii°)."
      },
      {
        "mesure": 26,
        "fondamentale": "C#",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Do♯ long puis Fa♯."
      },
      {
        "mesure": 27,
        "fondamentale": "C#",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne-haute",
        "note": "Descente Si–La–Sol♯ vers Do♯."
      },
      {
        "mesure": 28,
        "fondamentale": "F#",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Fa♯, volta 1, levée Fa♯–Sol♯–La pour reprendre à la mesure 13."
      },
      {
        "mesure": 29,
        "fondamentale": "F#",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Fa♯ ronde, volta 2, cadence finale."
      }
    ],
    "parolesSync": {
      "commentaire": "Texte exact du fichier fourni par Mathieu. Couplet : un vers par mesure (1–12). Refrain, premier passage (tour 1, mesures 13–28, volta 1) : les 8 vers à raison de deux mesures chacun. Second passage (tour 2, mesures 13–27 et 29, volta 2) : le quatrain répété, chanté deux fois. Le titre et « Paroliers : … » ne sont pas chantés.",
      "nbStrophes": 3,
      "strophesParTour": 2,
      "nbTours": 2,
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
            8,
            9,
            10,
            11,
            12
          ],
          "tour": 1,
          "role": "couplet"
        },
        {
          "n": 2,
          "lignes": [
            13,
            14,
            15,
            16,
            17,
            18,
            19,
            20
          ],
          "tour": 1,
          "role": "refrain"
        },
        {
          "n": 3,
          "lignes": [
            21,
            22,
            23,
            24
          ],
          "tour": 2,
          "role": "refrain-reprise"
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
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 3,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 4,
          "mesure": 4,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 5,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 6,
          "mesure": 6,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 7,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 8,
          "mesure": 8,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 9,
          "mesure": 9,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 10,
          "mesure": 10,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 11,
          "mesure": 11,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 12,
          "mesure": 12,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 13,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 14,
          "mesure": 15,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 15,
          "mesure": 17,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 16,
          "mesure": 19,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 17,
          "mesure": 21,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 18,
          "mesure": 23,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 19,
          "mesure": 25,
          "tick": 0
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 20,
          "mesure": 27,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 3,
          "ligne": 21,
          "mesure": 13,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 3,
          "ligne": 22,
          "mesure": 15,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 3,
          "ligne": 23,
          "mesure": 17,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 3,
          "ligne": 24,
          "mesure": 19,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 3,
          "ligne": 21,
          "mesure": 21,
          "tick": 0,
          "note": "Reprise du quatrain sur la seconde moitié (volta 2)."
        },
        {
          "tour": 2,
          "strophe": 3,
          "ligne": 22,
          "mesure": 23,
          "tick": 0,
          "note": "Reprise du quatrain sur la seconde moitié (volta 2)."
        },
        {
          "tour": 2,
          "strophe": 3,
          "ligne": 23,
          "mesure": 25,
          "tick": 0,
          "note": "Reprise du quatrain sur la seconde moitié (volta 2)."
        },
        {
          "tour": 2,
          "strophe": 3,
          "ligne": 24,
          "mesure": 27,
          "tick": 0,
          "note": "Reprise du quatrain sur la seconde moitié (volta 2)."
        }
      ]
    }
  },
  "mesures": [
    {
      "n": 1,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 1,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 1,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 1,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 2,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 2,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 2,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 960,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 3,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1120,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 3,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1280,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 3,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 1440,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        }
      ]
    },
    {
      "n": 2,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 4,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 4,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 4,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 5,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 5,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 5,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 960,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 6,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1120,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 6,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1280,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 6,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 1440,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21
        }
      ]
    },
    {
      "n": 3,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "tuplet": {
            "id": 7,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "tuplet": {
            "id": 7,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "E",
          "octave": 5,
          "midi": 76,
          "tpc": 18,
          "tuplet": {
            "id": 7,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "tuplet": {
            "id": 8,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "tuplet": {
            "id": 8,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "E",
          "octave": 5,
          "midi": 76,
          "tpc": 18,
          "tuplet": {
            "id": 8,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 960,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "tuplet": {
            "id": 9,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1120,
          "nom": "E",
          "octave": 5,
          "midi": 76,
          "tpc": 18,
          "tuplet": {
            "id": 9,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1280,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "tuplet": {
            "id": 9,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 1440,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        }
      ]
    },
    {
      "n": 4,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 10,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 10,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 10,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 11,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 11,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 11,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 960,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 12,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1120,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 12,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1280,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 12,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 1440,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        }
      ]
    },
    {
      "n": 5,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 13,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 13,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 13,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 14,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 14,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 14,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 960,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 15,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1120,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 15,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1280,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 15,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 320,
          "tick": 1440,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 16,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1760,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 16,
            "normal": 2,
            "actual": 3
          }
        }
      ]
    },
    {
      "n": 6,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 17,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 17,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 17,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 18,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 18,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 18,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21
        }
      ]
    },
    {
      "n": 7,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "tuplet": {
            "id": 19,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "E",
          "octave": 5,
          "midi": 76,
          "tpc": 18,
          "tuplet": {
            "id": 19,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "tuplet": {
            "id": 19,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "tuplet": {
            "id": 20,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "E",
          "octave": 5,
          "midi": 76,
          "tpc": 18,
          "tuplet": {
            "id": 20,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "tuplet": {
            "id": 20,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 960,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "tuplet": {
            "id": 21,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1120,
          "nom": "E",
          "octave": 5,
          "midi": 76,
          "tpc": 18,
          "tuplet": {
            "id": 21,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1280,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "tuplet": {
            "id": 21,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 1440,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        }
      ]
    },
    {
      "n": 8,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 22,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 22,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 22,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 23,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 23,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 23,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 960,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 24,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1120,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 24,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1280,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 24,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 320,
          "tick": 1440,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 25,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1760,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 25,
            "normal": 2,
            "actual": 3
          }
        }
      ]
    },
    {
      "n": 9,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 26,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 26,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 26,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "tuplet": {
            "id": 27,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 27,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 27,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 1440,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        }
      ]
    },
    {
      "n": 10,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 28,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 28,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 28,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 320,
          "tick": 480,
          "nom": "F#",
          "octave": 5,
          "midi": 78,
          "tpc": 20,
          "tuplet": {
            "id": 29,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "F#",
          "octave": 5,
          "midi": 78,
          "tpc": 20,
          "tuplet": {
            "id": 29,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 960,
          "nom": "E",
          "octave": 5,
          "midi": 76,
          "tpc": 18,
          "tuplet": {
            "id": 30,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1120,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "tuplet": {
            "id": 30,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1280,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "liaison": "debut",
          "tuplet": {
            "id": 30,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 320,
          "tick": 1440,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "liaison": "fin",
          "tuplet": {
            "id": 31,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1760,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "tuplet": {
            "id": 31,
            "normal": 2,
            "actual": 3
          }
        }
      ]
    },
    {
      "n": 11,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 0,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "tuplet": {
            "id": 32,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 160,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 32,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 32,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 33,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 33,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "tuplet": {
            "id": 33,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21
        }
      ]
    },
    {
      "n": 12,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 320,
          "tick": 0,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14,
          "tuplet": {
            "id": 34,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 320,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 34,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 480,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 35,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 640,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 35,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 800,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 35,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1440,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20,
          "tuplet": {
            "id": 36,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1600,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22,
          "tuplet": {
            "id": 36,
            "normal": 2,
            "actual": 3
          }
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 160,
          "tick": 1760,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "tuplet": {
            "id": 36,
            "normal": 2,
            "actual": 3
          }
        }
      ]
    },
    {
      "n": 13,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "liaison": "debut"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "liaison": "fin"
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
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        }
      ]
    },
    {
      "n": 14,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "liaison": "debut"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "liaison": "fin"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        }
      ]
    },
    {
      "n": 15,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "liaison": "debut"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "liaison": "fin"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "C#",
          "octave": 4,
          "midi": 61,
          "tpc": 21
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "D#",
          "octave": 4,
          "midi": 63,
          "tpc": 23
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "E#",
          "octave": 4,
          "midi": 65,
          "tpc": 25
        }
      ]
    },
    {
      "n": 16,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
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
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 17,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "liaison": "debut"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16,
          "liaison": "fin"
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
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        }
      ]
    },
    {
      "n": 18,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "liaison": "debut"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21,
          "liaison": "fin"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        }
      ]
    },
    {
      "n": 19,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "liaison": "debut"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "liaison": "fin"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 20,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        },
        {
          "type": "rest",
          "dur": "q",
          "ticks": 480,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "E#",
          "octave": 4,
          "midi": 65,
          "tpc": 25
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        }
      ]
    },
    {
      "n": 21,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "qd",
          "ticks": 720,
          "tick": 0,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "C#",
          "octave": 4,
          "midi": 61,
          "tpc": 21
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        }
      ]
    },
    {
      "n": 22,
      "ticks": 1920,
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
          "dur": "q",
          "ticks": 480,
          "tick": 480,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "liaison": "debut"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17,
          "liaison": "fin"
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
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 23,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "liaison": "debut"
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19,
          "liaison": "fin"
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
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "E",
          "octave": 5,
          "midi": 76,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        }
      ]
    },
    {
      "n": 24,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21
        }
      ]
    },
    {
      "n": 25,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 0,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "qd",
          "ticks": 720,
          "tick": 960,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        }
      ]
    },
    {
      "n": 26,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 480,
          "nom": "C#",
          "octave": 5,
          "midi": 73,
          "tpc": 21
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 1440,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        }
      ]
    },
    {
      "n": 27,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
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
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "C#",
          "octave": 4,
          "midi": 61,
          "tpc": 21
        }
      ]
    },
    {
      "n": 28,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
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
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "G#",
          "octave": 4,
          "midi": 68,
          "tpc": 22
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 29,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "nom": "F#",
          "octave": 4,
          "midi": 66,
          "tpc": 20
        }
      ]
    }
  ]
};

  global.TEC = global.TEC || {};
  global.TEC.PARTITIONS = global.TEC.PARTITIONS || {};
  global.TEC.PARTITIONS[PARTITION_LES_FEUILLES_MORTES.id] = PARTITION_LES_FEUILLES_MORTES;
})(typeof globalThis !== 'undefined' ? globalThis : this);
