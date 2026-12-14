/**
 * est_ce_ainsi_que_les_hommes_vivent.js — Partition interne régénérée depuis le .mscz fourni par Mathieu.
 * Source : web/data/partitions/est_ce_ainsi_que_les_hommes_vivent.mscz (MuseScore 3.6.2, est-ce_ainsi_que_les_hommes_vivent.mscx).
 * Hauteurs et rythmes en son réel (comme dans le fichier). Pas de paroles, d'accords
 * ni de reprises dans le .mscx : le couplet est en 4/4, le refrain en 3/4 à partir de la mesure 9.
 * L'harmonisation et la synchro des paroles (première strophe et premier refrain) sont proposées, à valider.
 */
(function (global) {
  'use strict';
  const PARTITION_EST_CE_AINSI =
{
  "id": "est-ce-ainsi-que-les-hommes-vivent",
  "titre": "Est-ce ainsi que les hommes vivent",
  "compositeur": "Léo Ferré",
  "source": {
    "fichier": "data/partitions/est_ce_ainsi_que_les_hommes_vivent.mscz",
    "mscx": "est-ce_ainsi_que_les_hommes_vivent.mscx",
    "programme": "MuseScore 3.6.2",
    "revision": "3224f34",
    "instrumentFichier": "Piano",
    "instrumentId": "piano",
    "nbPortees": 1,
    "cleImplicite": true,
    "dateCreationFichier": "2025-01-02",
    "tempoDansFichier": true
  },
  "clef": "treble",
  "armure": {
    "quintes": -4,
    "nom": "4 bémols"
  },
  "metrique": {
    "n": 4,
    "d": 4
  },
  "tempo": {
    "noire": 120,
    "mscTempo": 2.0,
    "origine": "tempo écrit dans le .mscz (noire = 120)"
  },
  "division": 480,
  "nbMesures": 20,
  "parolesDansScore": false,
  "accordsDansScore": false,
  "reprisesDansScore": false,
  "layoutBreakApres": [
    4,
    8,
    12,
    16,
    20
  ],
  "forme": {
    "origine": "lecture du .mscz fourni par Mathieu, 2026-12-02",
    "description": "Couplet en 4/4 (mesures 1–8) cadencé à la mesure 9 (Fa tenu), deux mesures de silence (10–11), puis refrain en 3/4 (mesures 12–20, levée Ré♭ à la mesure 12). Le fichier n'a ni reprise ni volta. Le déroulé complet suit l'ordre du texte .odt : couplet, couplet, refrain, couplet, couplet, refrain, couplet, couplet, refrain, couplet, refrain, puis le dernier vers « Comme des soleils révolus » sur la cadence (mesures 9–11). 12 tours.",
    "couplet": {
      "deMesure": 1,
      "aMesure": 9,
      "metrique": "4/4 puis cadence"
    },
    "silence": {
      "deMesure": 10,
      "aMesure": 11
    },
    "refrain": {
      "deMesure": 12,
      "aMesure": 20,
      "metrique": "3/4",
      "levee": {
        "mesure": 12,
        "tick": 960
      }
    },
    "changementMetrique": {
      "aMesure": 9,
      "de": "4/4",
      "vers": "3/4"
    },
    "ecartsAvecFichier": "Le fichier ne contient ni reprise ni parole : une seule strophe et un refrain sont écrits. Les tours sont construits d'après le texte : couplet = mesures 1–8, refrain = mesures 9–20. Le couplet 5 (« Le ciel était gris de nuages ») n'a que 7 vers dans le texte : il est chanté sur les mesures 1–7 et la mesure 8 reste sans nouveau vers. Le dernier vers, isolé dans le texte, n'a pas de musique propre : il est placé sur la cadence finale (mesures 9–11), à valider.",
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
      {
        "mesure": 9,
        "tour": 3
      },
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
      {
        "mesure": 1,
        "tour": 4
      },
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      {
        "mesure": 1,
        "tour": 5
      },
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      {
        "mesure": 9,
        "tour": 6
      },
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
      {
        "mesure": 1,
        "tour": 7
      },
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      {
        "mesure": 1,
        "tour": 8
      },
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      {
        "mesure": 9,
        "tour": 9
      },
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
      {
        "mesure": 1,
        "tour": 10
      },
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      {
        "mesure": 9,
        "tour": 11
      },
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
      {
        "mesure": 9,
        "tour": 12
      },
      10,
      11
    ]
  },
  "harmonisation": {
    "aValider": true,
    "libelle": "Accords proposés — à valider",
    "tonalite": {
      "id": "Fm",
      "nom": "Fa mineur",
      "confiance": "haute",
      "commentaire": "Armure de 4 bémols (Fa mineur / La♭ majeur). Le Mi bécarre des mesures 8 et 13–18 est la sensible du mineur harmonique, et le refrain arège Do–Mi–Sol (dominante). Cadences sur Fa aux mesures 9 et 20."
    },
    "accords": [
      {
        "mesure": 1,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne",
        "note": "Ostinato Do–Ré♭ (quinte et sixte mineure de Fa). Alternative : Bbm ou C.",
        "alternative": "Bbm"
      },
      {
        "mesure": 2,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne",
        "note": "Même ostinato."
      },
      {
        "mesure": 3,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne",
        "note": "Oscillation Sol–Fa. Alternative : Eb.",
        "alternative": "Eb"
      },
      {
        "mesure": 4,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne-haute",
        "note": "Montée vers Do aigu, dominante de Fa mineur (mineur harmonique)."
      },
      {
        "mesure": 5,
        "fondamentale": "Bb",
        "qualite": "min",
        "degre": "iv",
        "confiance": "moyenne",
        "note": "Mélodie Do–Sib. Alternative : Eb.",
        "alternative": "Eb"
      },
      {
        "mesure": 6,
        "fondamentale": "Ab",
        "qualite": "maj",
        "degre": "III",
        "confiance": "moyenne",
        "note": "Descente vers La♭–Sol."
      },
      {
        "mesure": 7,
        "fondamentale": "Bb",
        "qualite": "min",
        "degre": "iv",
        "confiance": "moyenne",
        "note": "Descente Sib–La♭–Sol–Fa."
      },
      {
        "mesure": 8,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Fa puis Mi bécarre, sensible de Fa mineur."
      },
      {
        "mesure": 9,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Fa tenu, cadence."
      },
      {
        "mesure": 10,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne",
        "note": "Mesures silencieuses, pédale proposée."
      },
      {
        "mesure": 11,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne",
        "note": "Mesure silencieuse, pédale proposée."
      },
      {
        "mesure": 12,
        "fondamentale": "Db",
        "qualite": "maj",
        "degre": "VI",
        "confiance": "moyenne",
        "note": "Levée Ré♭ vers le refrain."
      },
      {
        "mesure": 13,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Do–Mi–Sol, accord de dominante."
      },
      {
        "mesure": 14,
        "fondamentale": "Bb",
        "qualite": "min",
        "degre": "iv",
        "confiance": "moyenne-haute",
        "note": "Sib–Ré♭–Do."
      },
      {
        "mesure": 15,
        "fondamentale": "Bb",
        "qualite": "min",
        "degre": "iv",
        "confiance": "moyenne",
        "note": "Sib tenu. Alternative : Eb.",
        "alternative": "Eb"
      },
      {
        "mesure": 16,
        "fondamentale": "Db",
        "qualite": "maj",
        "degre": "VI",
        "confiance": "moyenne",
        "note": "La♭ puis Ré♭."
      },
      {
        "mesure": 17,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Do–Mi–Sol, comme à la mesure 13."
      },
      {
        "mesure": 18,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne-haute",
        "note": "Sib–La♭–Mi bécarre, dominante."
      },
      {
        "mesure": 19,
        "fondamentale": "C",
        "qualite": "maj",
        "degre": "V",
        "confiance": "moyenne",
        "note": "Sol tenu (quinte de Do)."
      },
      {
        "mesure": 20,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Fa tenu, cadence finale du refrain."
      }
    ],
    "parolesSync": {
      "commentaire": "Texte du fichier .odt fourni par Mathieu (identique au texte du site). Déroulé complet en 12 tours : 7 couplets (le 5e n'a que 7 vers), 4 refrains de 2 vers (mesures 12–20) et le dernier vers sur la cadence (mesure 9). Le titre et la ligne « Paroliers : … » ne sont pas chantés.",
      "nbStrophes": 12,
      "strophesParTour": 1,
      "nbTours": 12,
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
          "tour": 1,
          "role": "couplet"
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
          "tour": 2,
          "role": "couplet"
        },
        {
          "n": 3,
          "lignes": [
            17,
            18
          ],
          "tour": 3,
          "role": "refrain"
        },
        {
          "n": 4,
          "lignes": [
            19,
            20,
            21,
            22,
            23,
            24,
            25,
            26
          ],
          "tour": 4,
          "role": "couplet"
        },
        {
          "n": 5,
          "lignes": [
            27,
            28,
            29,
            30,
            31,
            32,
            33,
            34
          ],
          "tour": 5,
          "role": "couplet"
        },
        {
          "n": 6,
          "lignes": [
            35,
            36
          ],
          "tour": 6,
          "role": "refrain"
        },
        {
          "n": 7,
          "lignes": [
            37,
            38,
            39,
            40,
            41,
            42,
            43
          ],
          "tour": 7,
          "role": "couplet"
        },
        {
          "n": 8,
          "lignes": [
            44,
            45,
            46,
            47,
            48,
            49,
            50,
            51
          ],
          "tour": 8,
          "role": "couplet"
        },
        {
          "n": 9,
          "lignes": [
            52,
            53
          ],
          "tour": 9,
          "role": "refrain"
        },
        {
          "n": 10,
          "lignes": [
            54,
            55,
            56,
            57,
            58,
            59,
            60,
            61
          ],
          "tour": 10,
          "role": "couplet"
        },
        {
          "n": 11,
          "lignes": [
            62,
            63
          ],
          "tour": 11,
          "role": "refrain"
        },
        {
          "n": 12,
          "lignes": [
            64
          ],
          "tour": 12,
          "role": "coda"
        }
      ],
      "entrees": [
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 1,
          "mesure": 1,
          "tick": 240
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
          "tour": 2,
          "strophe": 2,
          "ligne": 9,
          "mesure": 1,
          "tick": 240
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 10,
          "mesure": 2,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 11,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 12,
          "mesure": 4,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 13,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 14,
          "mesure": 6,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 15,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 2,
          "strophe": 2,
          "ligne": 16,
          "mesure": 8,
          "tick": 0
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 17,
          "mesure": 12,
          "tick": 960
        },
        {
          "tour": 3,
          "strophe": 3,
          "ligne": 18,
          "mesure": 17,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 19,
          "mesure": 1,
          "tick": 240
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 20,
          "mesure": 2,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 21,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 22,
          "mesure": 4,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 23,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 24,
          "mesure": 6,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 25,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 4,
          "strophe": 4,
          "ligne": 26,
          "mesure": 8,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 27,
          "mesure": 1,
          "tick": 240
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 28,
          "mesure": 2,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 29,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 30,
          "mesure": 4,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 31,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 32,
          "mesure": 6,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 33,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 5,
          "strophe": 5,
          "ligne": 34,
          "mesure": 8,
          "tick": 0
        },
        {
          "tour": 6,
          "strophe": 6,
          "ligne": 35,
          "mesure": 12,
          "tick": 960
        },
        {
          "tour": 6,
          "strophe": 6,
          "ligne": 36,
          "mesure": 17,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 37,
          "mesure": 1,
          "tick": 240
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 38,
          "mesure": 2,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 39,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 40,
          "mesure": 4,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 41,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 42,
          "mesure": 6,
          "tick": 0
        },
        {
          "tour": 7,
          "strophe": 7,
          "ligne": 43,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 8,
          "strophe": 8,
          "ligne": 44,
          "mesure": 1,
          "tick": 240
        },
        {
          "tour": 8,
          "strophe": 8,
          "ligne": 45,
          "mesure": 2,
          "tick": 0
        },
        {
          "tour": 8,
          "strophe": 8,
          "ligne": 46,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 8,
          "strophe": 8,
          "ligne": 47,
          "mesure": 4,
          "tick": 0
        },
        {
          "tour": 8,
          "strophe": 8,
          "ligne": 48,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 8,
          "strophe": 8,
          "ligne": 49,
          "mesure": 6,
          "tick": 0
        },
        {
          "tour": 8,
          "strophe": 8,
          "ligne": 50,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 8,
          "strophe": 8,
          "ligne": 51,
          "mesure": 8,
          "tick": 0
        },
        {
          "tour": 9,
          "strophe": 9,
          "ligne": 52,
          "mesure": 12,
          "tick": 960
        },
        {
          "tour": 9,
          "strophe": 9,
          "ligne": 53,
          "mesure": 17,
          "tick": 0
        },
        {
          "tour": 10,
          "strophe": 10,
          "ligne": 54,
          "mesure": 1,
          "tick": 240
        },
        {
          "tour": 10,
          "strophe": 10,
          "ligne": 55,
          "mesure": 2,
          "tick": 0
        },
        {
          "tour": 10,
          "strophe": 10,
          "ligne": 56,
          "mesure": 3,
          "tick": 0
        },
        {
          "tour": 10,
          "strophe": 10,
          "ligne": 57,
          "mesure": 4,
          "tick": 0
        },
        {
          "tour": 10,
          "strophe": 10,
          "ligne": 58,
          "mesure": 5,
          "tick": 0
        },
        {
          "tour": 10,
          "strophe": 10,
          "ligne": 59,
          "mesure": 6,
          "tick": 0
        },
        {
          "tour": 10,
          "strophe": 10,
          "ligne": 60,
          "mesure": 7,
          "tick": 0
        },
        {
          "tour": 10,
          "strophe": 10,
          "ligne": 61,
          "mesure": 8,
          "tick": 0
        },
        {
          "tour": 11,
          "strophe": 11,
          "ligne": 62,
          "mesure": 12,
          "tick": 960
        },
        {
          "tour": 11,
          "strophe": 11,
          "ligne": 63,
          "mesure": 17,
          "tick": 0
        },
        {
          "tour": 12,
          "strophe": 12,
          "ligne": 64,
          "mesure": 9,
          "tick": 0,
          "note": "Dernier vers sur la cadence finale (Fa tenu), proposé."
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
          "type": "rest",
          "dur": "8",
          "ticks": 240,
          "tick": 0
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "Db",
          "octave": 4,
          "midi": 61,
          "tpc": 9
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "Db",
          "octave": 4,
          "midi": 61,
          "tpc": 9
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "Db",
          "octave": 4,
          "midi": 61,
          "tpc": 9
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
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
          "ticks": 240,
          "tick": 0,
          "nom": "Db",
          "octave": 4,
          "midi": 61,
          "tpc": 9
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "Db",
          "octave": 4,
          "midi": 61,
          "tpc": 9
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "Db",
          "octave": 4,
          "midi": 61,
          "tpc": 9
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "Db",
          "octave": 4,
          "midi": 61,
          "tpc": 9
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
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
          "ticks": 240,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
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
          "ticks": 240,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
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
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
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
          "ticks": 240,
          "tick": 0,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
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
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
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
          "ticks": 240,
          "tick": 0,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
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
          "ticks": 240,
          "tick": 0,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 720,
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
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
          "ticks": 240,
          "tick": 0,
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 240,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 480,
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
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
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1440,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1680,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        }
      ]
    },
    {
      "n": 9,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "rest",
          "dur": "q",
          "ticks": 480,
          "tick": 960
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 10,
      "ticks": 1440,
      "evenements": [
        {
          "type": "rest",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 11,
      "ticks": 1440,
      "evenements": [
        {
          "type": "rest",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 12,
      "ticks": 1440,
      "evenements": [
        {
          "type": "rest",
          "dur": "h",
          "ticks": 960,
          "tick": 0
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "Db",
          "octave": 4,
          "midi": 61,
          "tpc": 9
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 13,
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
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 14,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 480,
          "nom": "Db",
          "octave": 5,
          "midi": 73,
          "tpc": 9
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 15,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 16,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "Db",
          "octave": 4,
          "midi": 61,
          "tpc": 9
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 17,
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
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 18,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 0,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 480,
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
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
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    },
    {
      "n": 20,
      "ticks": 1440,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "rest",
          "dur": "q",
          "ticks": 480,
          "tick": 960
        }
      ],
      "metrique": {
        "n": 3,
        "d": 4
      }
    }
  ]
};

  global.TEC = global.TEC || {};
  global.TEC.PARTITIONS = global.TEC.PARTITIONS || {};
  global.TEC.PARTITIONS[PARTITION_EST_CE_AINSI.id] = PARTITION_EST_CE_AINSI;
})(typeof globalThis !== 'undefined' ? globalThis : this);
