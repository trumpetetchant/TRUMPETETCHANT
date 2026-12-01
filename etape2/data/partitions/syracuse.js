/**
 * syracuse.js — Partition interne régénérée depuis le .mscz fourni par Mathieu.
 * Source : web/data/partitions/syracuse.mscz (MuseScore 3.6.2, syracuse.mscx).
 * Hauteurs et rythmes en son réel (comme dans le fichier). Pas de paroles, d'accords
 * ni de reprises dans le .mscx : la forme, l’harmonisation et la synchro des paroles
 * sont proposées d’après le fichier et le texte du PDF, à valider. Aucun tempo écrit :
 * noire = 120 (défaut MuseScore), à valider.
 */
(function (global) {
  'use strict';
  const PARTITION_SYRACUSE = 
{
  "id": "syracuse",
  "titre": "Syracuse",
  "compositeur": "Henri Salvador",
  "source": {
    "fichier": "data/partitions/syracuse.mscz",
    "mscx": "syracuse.mscx",
    "programme": "MuseScore 3.6.2",
    "revision": "3224f34",
    "instrumentFichier": "Piano",
    "instrumentId": "keyboard.piano",
    "nbPortees": 1,
    "cleImplicite": true,
    "dateCreationFichier": "2025-01-11",
    "tempoDansFichier": false,
    "tempoDefaut": 120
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
    "origine": "défaut MuseScore (aucun tempo dans le .mscz) — à valider"
  },
  "division": 480,
  "nbMesures": 34,
  "parolesDansScore": false,
  "accordsDansScore": false,
  "reprisesDansScore": false,
  "layoutBreakApres": [
    4,
    8,
    12,
    16,
    20,
    24,
    28,
    32,
    34
  ],
  "forme": {
    "origine": "lecture du .mscz fourni par Mathieu, 2026-12-01",
    "description": "Quatre strophes écrites in extenso, sans barre de reprise ni volta. Strophe 1 : mesures 1–8. Strophe 2 : mesures 9–16 (même motif, mesure 10 = Sol puis Fa au lieu de deux Sol). Strophe 3 : mesures 17–24 (mélodie contrastée, La♭ et Mi♭). Strophe 4 : mesures 25–32, dernier Sol tenu par liaison jusqu’à la mesure 34 (blanche pointée + soupir). Chaque vers occupe deux mesures et commence après un soupir de croche (tick 240).",
    "strophe1": {
      "deMesure": 1,
      "aMesure": 8
    },
    "strophe2": {
      "deMesure": 9,
      "aMesure": 16
    },
    "strophe3": {
      "deMesure": 17,
      "aMesure": 24
    },
    "strophe4": {
      "deMesure": 25,
      "aMesure": 32,
      "tenueJusqua": 34
    },
    "ecartsAvecFichier": "Le fichier n’a ni tempo écrit (noire = 120 retenu comme défaut MuseScore, à valider), ni clé explicite (clé de sol implicite), ni paroles, ni chiffrages, ni reprises. L’harmonisation et la synchro paroles sont proposées, à valider."
  },
  "harmonisation": {
    "aValider": true,
    "libelle": "Accords proposés — à valider",
    "tonalite": {
      "id": "Cm",
      "nom": "Do mineur",
      "confiance": "moyenne-haute",
      "commentaire": "Armure à 3 bémols, collection Do–Ré–Mi♭–Fa–Sol–La♭–Si♭. La mélodie s’appuie sur Do, Sol et Si♭, avec des cadences fréquentes sur Sol (V). Do mineur rend compte du caractère et de l’armure ; Mi♭ majeur (même armure) reste une lecture possible, mais les tenues finales sur Sol s’entendent plus naturellement comme dominante de Do mineur que comme médiante de Mi♭."
    },
    "accords": [
      {
        "mesure": 1,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "haute",
        "note": "Mélodie part sur Si♭–Do–Ré (accord de Si♭)."
      },
      {
        "mesure": 2,
        "fondamentale": "G",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Long Sol : cadence sur la dominante. Alternative : Cm.",
        "alternative": "Cm"
      },
      {
        "mesure": 3,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "moyenne-haute",
        "note": "Même geste que la mesure 1, plus grave."
      },
      {
        "mesure": 4,
        "fondamentale": "G",
        "qualite": "min",
        "degre": "v",
        "confiance": "moyenne",
        "note": "Ré long (quinte de Sol m). Alternative : G ou Ddim.",
        "alternative": "G"
      },
      {
        "mesure": 5,
        "fondamentale": "C",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Mélodie centrée sur Do et Sol."
      },
      {
        "mesure": 6,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "iv",
        "confiance": "haute",
        "note": "Sol puis Fa : sous-dominante."
      },
      {
        "mesure": 7,
        "fondamentale": "C",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Comme la mesure 5."
      },
      {
        "mesure": 8,
        "fondamentale": "G",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Sol long, fin de strophe 1."
      },
      {
        "mesure": 9,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "haute",
        "note": "Reprise du motif d’ouverture."
      },
      {
        "mesure": 10,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "iv",
        "confiance": "moyenne-haute",
        "note": "Sol puis Fa (différent de la mesure 2, G–G). Alternative : Cm.",
        "alternative": "Cm"
      },
      {
        "mesure": 11,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "moyenne-haute"
      },
      {
        "mesure": 12,
        "fondamentale": "G",
        "qualite": "min",
        "degre": "v",
        "confiance": "moyenne",
        "note": "Ré long. Alternative : G.",
        "alternative": "G"
      },
      {
        "mesure": 13,
        "fondamentale": "C",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute"
      },
      {
        "mesure": 14,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "iv",
        "confiance": "haute"
      },
      {
        "mesure": 15,
        "fondamentale": "C",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute"
      },
      {
        "mesure": 16,
        "fondamentale": "G",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Fin de strophe 2."
      },
      {
        "mesure": 17,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "haute",
        "note": "Mélodie contrastée, autour de Si♭ et Do."
      },
      {
        "mesure": 18,
        "fondamentale": "C",
        "qualite": "min",
        "degre": "i",
        "confiance": "moyenne-haute",
        "note": "Do puis Si♭. Alternative : Bb.",
        "alternative": "Bb"
      },
      {
        "mesure": 19,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "haute"
      },
      {
        "mesure": 20,
        "fondamentale": "C",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute",
        "note": "Do long."
      },
      {
        "mesure": 21,
        "fondamentale": "Ab",
        "qualite": "maj",
        "degre": "VI",
        "confiance": "haute",
        "note": "La♭–Si♭–La♭–Mi♭ : accord de La♭."
      },
      {
        "mesure": 22,
        "fondamentale": "Ab",
        "qualite": "maj",
        "degre": "VI",
        "confiance": "moyenne-haute",
        "note": "Si♭ puis La♭, on reste en VI. Alternative : Fm.",
        "alternative": "Fm"
      },
      {
        "mesure": 23,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "III",
        "confiance": "haute",
        "note": "Mi♭–Fa–Sol : accord de Mi♭."
      },
      {
        "mesure": 24,
        "fondamentale": "Eb",
        "qualite": "maj",
        "degre": "III",
        "confiance": "moyenne",
        "note": "Même motif. Alternative : Cm.",
        "alternative": "Cm"
      },
      {
        "mesure": 25,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "haute",
        "note": "Retour du motif d’ouverture (strophe 4)."
      },
      {
        "mesure": 26,
        "fondamentale": "G",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Comme la mesure 2."
      },
      {
        "mesure": 27,
        "fondamentale": "Bb",
        "qualite": "maj",
        "degre": "VII",
        "confiance": "moyenne-haute"
      },
      {
        "mesure": 28,
        "fondamentale": "G",
        "qualite": "min",
        "degre": "v",
        "confiance": "moyenne",
        "note": "Ré long. Alternative : G.",
        "alternative": "G"
      },
      {
        "mesure": 29,
        "fondamentale": "C",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute"
      },
      {
        "mesure": 30,
        "fondamentale": "F",
        "qualite": "min",
        "degre": "iv",
        "confiance": "haute"
      },
      {
        "mesure": 31,
        "fondamentale": "C",
        "qualite": "min",
        "degre": "i",
        "confiance": "haute"
      },
      {
        "mesure": 32,
        "fondamentale": "G",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Sol tenu (liaison mes. 32–34), fin « à Paris ». Alternative : Cm.",
        "alternative": "Cm"
      },
      {
        "mesure": 33,
        "fondamentale": "G",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Continuation de la tenue."
      },
      {
        "mesure": 34,
        "fondamentale": "G",
        "qualite": "maj",
        "degre": "V",
        "confiance": "haute",
        "note": "Fin de tenue + silence. Alternative : Cm.",
        "alternative": "Cm"
      }
    ],
    "parolesSync": {
      "commentaire": "Texte exact du PDF fourni par Mathieu (titre, quatre quatrains, crédit des paroliers). Seuls les 16 vers chantés sont synchronisés ; le titre et la ligne « Paroliers : … » ne sont pas chantés. Choix : un vers = deux mesures, départ à la première note (mesure impaire, tick 240). Strophes 1–4 sur les mesures 1–8, 9–16, 17–24 et 25–32 (tenue 32–34). Un seul tour : les quatre strophes sont déjà écrites en entier, sans reprise dans le fichier.",
      "nbStrophes": 4,
      "strophesParTour": 4,
      "nbTours": 1,
      "strophes": [
        {
          "n": 1,
          "lignes": [
            2,
            3,
            4,
            5
          ],
          "tour": 1
        },
        {
          "n": 2,
          "lignes": [
            7,
            8,
            9,
            10
          ],
          "tour": 1
        },
        {
          "n": 3,
          "lignes": [
            12,
            13,
            14,
            15
          ],
          "tour": 1
        },
        {
          "n": 4,
          "lignes": [
            17,
            18,
            19,
            20
          ],
          "tour": 1
        }
      ],
      "entrees": [
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 2,
          "mesure": 1,
          "tick": 240,
          "note": "Départ sur la première note (après le soupir de croche)."
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 3,
          "mesure": 3,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 4,
          "mesure": 5,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 1,
          "ligne": 5,
          "mesure": 7,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 7,
          "mesure": 9,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 8,
          "mesure": 11,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 9,
          "mesure": 13,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 2,
          "ligne": 10,
          "mesure": 15,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 3,
          "ligne": 12,
          "mesure": 17,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 3,
          "ligne": 13,
          "mesure": 19,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 3,
          "ligne": 14,
          "mesure": 21,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 3,
          "ligne": 15,
          "mesure": 23,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 4,
          "ligne": 17,
          "mesure": 25,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 4,
          "ligne": 18,
          "mesure": 27,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 4,
          "ligne": 19,
          "mesure": 29,
          "tick": 240
        },
        {
          "tour": 1,
          "strophe": 4,
          "ligne": 20,
          "mesure": 31,
          "tick": 240,
          "note": "Dernier vers ; « Paris » tenu mes. 32–34."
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
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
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
      "n": 2,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ]
    },
    {
      "n": 3,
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
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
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
      "n": 4,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        }
      ]
    },
    {
      "n": 5,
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        }
      ]
    },
    {
      "n": 6,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        }
      ]
    },
    {
      "n": 7,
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        }
      ]
    },
    {
      "n": 8,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ]
    },
    {
      "n": 9,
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
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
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
      "n": 10,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        }
      ]
    },
    {
      "n": 11,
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
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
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
      "n": 12,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        }
      ]
    },
    {
      "n": 13,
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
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
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        }
      ]
    },
    {
      "n": 15,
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        }
      ]
    },
    {
      "n": 16,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ]
    },
    {
      "n": 17,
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
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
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
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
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
      "n": 18,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        }
      ]
    },
    {
      "n": 19,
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
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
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
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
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
      "n": 20,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        }
      ]
    },
    {
      "n": 21,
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
          "nom": "Eb",
          "octave": 4,
          "midi": 63,
          "tpc": 11
        }
      ]
    },
    {
      "n": 22,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "Bb",
          "octave": 4,
          "midi": 70,
          "tpc": 12
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "Ab",
          "octave": 4,
          "midi": 68,
          "tpc": 10
        }
      ]
    },
    {
      "n": 23,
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
          "nom": "Eb",
          "octave": 4,
          "midi": 63,
          "tpc": 11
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
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ]
    },
    {
      "n": 24,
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
          "nom": "Eb",
          "octave": 4,
          "midi": 63,
          "tpc": 11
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
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ]
    },
    {
      "n": 25,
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
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 960,
          "nom": "D",
          "octave": 5,
          "midi": 74,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "8",
          "ticks": 240,
          "tick": 1200,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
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
      "n": 26,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ]
    },
    {
      "n": 27,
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
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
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
      "n": 28,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        }
      ]
    },
    {
      "n": 29,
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        }
      ]
    },
    {
      "n": 30,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 960,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        }
      ]
    },
    {
      "n": 31,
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        }
      ]
    },
    {
      "n": 32,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15,
          "liaison": "debut"
        }
      ]
    },
    {
      "n": 33,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15,
          "liaison": "tenue"
        }
      ]
    },
    {
      "n": 34,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "hd",
          "ticks": 1440,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15,
          "dots": 1,
          "liaison": "fin"
        },
        {
          "type": "rest",
          "dur": "q",
          "ticks": 480,
          "tick": 1440
        }
      ]
    }
  ]
};

  global.TEC = global.TEC || {};
  global.TEC.PARTITIONS = global.TEC.PARTITIONS || {};
  global.TEC.PARTITIONS['syracuse'] = PARTITION_SYRACUSE;
})(typeof globalThis !== 'undefined' ? globalThis : this);
