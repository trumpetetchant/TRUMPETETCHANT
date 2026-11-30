/**
 * la_the_nana.js — Partition interne régénérée depuis le .mscz fourni par Mathieu.
 * Source : web/data/partitions/la_the_nana.mscz (MuseScore 3.6.2, la__the_nana_.mscx).
 * Hauteurs et rythmes en son réel (comme dans le fichier). Pas de paroles, d'accords
 * ni de reprises dans le .mscx : la forme (levée, retour au début) est annotée
 * d'après la consigne de Mathieu, sans inventer de signes absents du fichier.
 */
(function (global) {
  'use strict';
  const PARTITION_LA_THE_NANA = {
  "id": "la-the-nana",
  "titre": "La \"the nana\"",
  "compositeur": "Léo Ferré",
  "source": {
    "fichier": "data/partitions/la_the_nana.mscz",
    "mscx": "la__the_nana_.mscx",
    "programme": "MuseScore 3.6.2",
    "revision": "3224f34",
    "instrumentFichier": "Piano",
    "instrumentId": "keyboard.piano",
    "nbPortees": 1,
    "cleImplicite": true,
    "dateCreationFichier": "2025-01-02"
  },
  "clef": "treble",
  "armure": {
    "quintes": 0,
    "nom": "aucune"
  },
  "metrique": {
    "n": 4,
    "d": 4
  },
  "tempo": {
    "noire": 80,
    "mscTempo": 1.33333
  },
  "division": 480,
  "nbMesures": 12,
  "parolesDansScore": false,
  "accordsDansScore": false,
  "reprisesDansScore": false,
  "layoutBreakApres": [4, 8, 12],
  "forme": {
    "origine": "consigne de Mathieu, 2026-11-30",
    "description": "Strophe 1 : du début jusqu'à la mesure 6 (avant la levée). La strophe suivante commence par la levée en fin de mesure 6 (trois doubles-croches, levée de la mesure 7). Après la cadence écrite (mesure 11, puis silence mesure 12), retour au début, etc.",
    "strophe1": {
      "deMesure": 1,
      "aMesure": 6,
      "finTick": 1560
    },
    "leveeStrophe2": {
      "mesure": 6,
      "tick": 1560,
      "notes": 3
    },
    "strophe2": {
      "deMesure": 6,
      "tickDebut": 1560,
      "aMesure": 11
    },
    "retourAuDebut": {
      "apresMesure": 11
    },
    "ecartsAvecFichier": "Le fichier MuseScore ne contient ni barre de reprise, ni volta, ni D.C., ni repère de levée. La deuxième strophe est écrite in extenso (levée de la mesure 6 jusqu'à la mesure 11, registre plus aigu, départ sur La). Le « retour au début » est la consigne de Mathieu, pas un signe du fichier. Aucune parole ni chiffrage d'accord dans le .mscx."
  },
  "harmonisation": {
    "aValider": true,
    "libelle": "Accords proposés — à valider",
    "tonalite": {
      "id": "C",
      "nom": "Do majeur",
      "confiance": "moyenne-haute",
      "commentaire": "Aucune armure, collection C–D–E–F–G–A–B (Si bécarre, donc pas Fa majeur). La mélodie part et cadences sur Fa (IV) et s’appuie longuement sur La (vi). Do majeur rend compte du Si–Do de la mesure 5 ; La mineur reste une lecture possible."
    },
    "accords": [
      { "mesure": 1, "fondamentale": "F", "qualite": "maj", "degre": "IV", "confiance": "haute", "note": "Levée Mi–Fa–Mi vers Fa." },
      { "mesure": 2, "fondamentale": "F", "qualite": "maj", "degre": "IV", "confiance": "haute", "note": "Blanche sur Fa." },
      { "mesure": 3, "fondamentale": "C", "qualite": "maj", "degre": "I", "confiance": "moyenne-haute", "note": "Mélodie centrée sur Mi (tierce de Do). Alternative : Am.", "alternative": "Am" },
      { "mesure": 4, "fondamentale": "G", "qualite": "maj", "degre": "V", "confiance": "moyenne", "note": "Mélodie centrée sur Ré (quinte de Sol). Alternative : Dm (ii), qui prépare aussi Do.", "alternative": "Dm" },
      { "mesure": 5, "fondamentale": "C", "qualite": "maj", "degre": "I", "confiance": "haute", "note": "Do répété, Si comme sensible." },
      { "mesure": 6, "fondamentale": "A", "qualite": "min", "degre": "vi", "confiance": "haute", "note": "Blanche sur La. Alternative : F (La = tierce).", "alternative": "F" },
      { "mesure": 7, "fondamentale": "A", "qualite": "min", "degre": "vi", "confiance": "haute", "note": "Blanche sur La, début de la 2e strophe écrite." },
      { "mesure": 8, "fondamentale": "A", "qualite": "min", "degre": "vi", "confiance": "moyenne-haute", "note": "Mélodie autour de La. Alternative : F.", "alternative": "F" },
      { "mesure": 9, "fondamentale": "G", "qualite": "maj", "degre": "V", "confiance": "haute", "note": "Noire sur Sol." },
      { "mesure": 10, "fondamentale": "F", "qualite": "maj", "degre": "IV", "confiance": "haute", "note": "Noire sur Fa." },
      { "mesure": 11, "fondamentale": "F", "qualite": "maj", "degre": "IV", "confiance": "haute", "note": "Fa long, cadence écrite." },
      { "mesure": 12, "fondamentale": "", "qualite": "", "degre": "", "confiance": "haute", "note": "Silence (mesure de repose)." }
    ],
    "parolesSync": {
      "commentaire": "Découpage proposé (facile à corriger). Chaque strophe commence par la ligne autonome La « the nana ». Pour la strophe 1, cette ligne a été ajoutée en tête du texte (consigne de Mathieu), avant « C'est dans la voix… », et est synchronisée dès le début du tour 1 (mesure 1, tick 0) ; le premier vers part sur la levée (mesure 1, tick 1560). Les strophes 2 à 9 s'ouvrent par la ligne qui terminait l'ancienne strophe précédente, sur la note longue ou la levée. 9 strophes ; 2 par tour de 12 mesures ; 5 tours. Le 5e tour (strophe 9) occupe la 1re moitié puis cadence.",
      "nbStrophes": 9,
      "strophesParTour": 2,
      "nbTours": 5,
      "strophes": [
        { "n": 1, "lignes": [1, 2, 3, 4, 5], "tour": 1, "moitie": "A", "ouvreParRefrain": true },
        { "n": 2, "lignes": [6, 7, 8, 9, 10], "tour": 1, "moitie": "B", "ouvreParRefrain": true },
        { "n": 3, "lignes": [11, 12, 13, 14, 15], "tour": 2, "moitie": "A", "ouvreParRefrain": true, "refrainTour": 1 },
        { "n": 4, "lignes": [16, 17, 18, 19, 20], "tour": 2, "moitie": "B", "ouvreParRefrain": true },
        { "n": 5, "lignes": [21, 22, 23, 24, 25], "tour": 3, "moitie": "A", "ouvreParRefrain": true, "refrainTour": 2 },
        { "n": 6, "lignes": [26, 27, 28, 29, 30], "tour": 3, "moitie": "B", "ouvreParRefrain": true },
        { "n": 7, "lignes": [31, 32, 33, 34, 35], "tour": 4, "moitie": "A", "ouvreParRefrain": true, "refrainTour": 3 },
        { "n": 8, "lignes": [36, 37, 38, 39, 40], "tour": 4, "moitie": "B", "ouvreParRefrain": true },
        { "n": 9, "lignes": [41, 42, 43, 44, 45, 46], "tour": 5, "moitie": "A", "ouvreParRefrain": true, "refrainTour": 4, "cadence": true }
      ],
      "entrees": [
        { "tour": 1, "strophe": 1, "ligne": 1, "mesure": 1, "tick": 0, "ouverture": true, "note": "La \"the nana\" en ouverture de la strophe 1, dès le début du tour 1 (mesure 1, tick 0)." },
        { "tour": 1, "strophe": 1, "ligne": 2, "mesure": 1, "tick": 1560, "note": "Premier vers sur la levée Mi–Fa–Mi, s'épanouit sur le Fa de la mesure 2." },
        { "tour": 1, "strophe": 1, "ligne": 3, "mesure": 3, "tick": 0 },
        { "tour": 1, "strophe": 1, "ligne": 4, "mesure": 4, "tick": 0 },
        { "tour": 1, "strophe": 1, "ligne": 5, "mesure": 5, "tick": 0, "note": "Ligne plus courte." },
        { "tour": 1, "strophe": 2, "ligne": 6, "mesure": 6, "tick": 0, "ouverture": true, "note": "La « the nana » sur la blanche qui ouvre la strophe 2." },
        { "tour": 1, "strophe": 2, "ligne": 7, "mesure": 6, "tick": 1560, "note": "Levée de la mesure 7, premier vers de la strophe 2." },
        { "tour": 1, "strophe": 2, "ligne": 8, "mesure": 8, "tick": 0 },
        { "tour": 1, "strophe": 2, "ligne": 9, "mesure": 9, "tick": 0 },
        { "tour": 1, "strophe": 2, "ligne": 10, "mesure": 10, "tick": 0, "note": "Ligne plus courte." },
        { "tour": 1, "strophe": 3, "ligne": 11, "mesure": 11, "tick": 0, "ouverture": true, "note": "La « the nana » sur le Fa long, ouvre la strophe 3 (versets au tour 2). Mesure 12 = silence." },
        { "tour": 2, "strophe": 3, "ligne": 12, "mesure": 1, "tick": 1560 },
        { "tour": 2, "strophe": 3, "ligne": 13, "mesure": 3, "tick": 0 },
        { "tour": 2, "strophe": 3, "ligne": 14, "mesure": 4, "tick": 0 },
        { "tour": 2, "strophe": 3, "ligne": 15, "mesure": 5, "tick": 0 },
        { "tour": 2, "strophe": 4, "ligne": 16, "mesure": 6, "tick": 0, "ouverture": true },
        { "tour": 2, "strophe": 4, "ligne": 17, "mesure": 6, "tick": 1560 },
        { "tour": 2, "strophe": 4, "ligne": 18, "mesure": 8, "tick": 0 },
        { "tour": 2, "strophe": 4, "ligne": 19, "mesure": 9, "tick": 0 },
        { "tour": 2, "strophe": 4, "ligne": 20, "mesure": 10, "tick": 0 },
        { "tour": 2, "strophe": 5, "ligne": 21, "mesure": 11, "tick": 0, "ouverture": true },
        { "tour": 3, "strophe": 5, "ligne": 22, "mesure": 1, "tick": 1560 },
        { "tour": 3, "strophe": 5, "ligne": 23, "mesure": 3, "tick": 0 },
        { "tour": 3, "strophe": 5, "ligne": 24, "mesure": 4, "tick": 0 },
        { "tour": 3, "strophe": 5, "ligne": 25, "mesure": 5, "tick": 0 },
        { "tour": 3, "strophe": 6, "ligne": 26, "mesure": 6, "tick": 0, "ouverture": true },
        { "tour": 3, "strophe": 6, "ligne": 27, "mesure": 6, "tick": 1560 },
        { "tour": 3, "strophe": 6, "ligne": 28, "mesure": 8, "tick": 0 },
        { "tour": 3, "strophe": 6, "ligne": 29, "mesure": 9, "tick": 0 },
        { "tour": 3, "strophe": 6, "ligne": 30, "mesure": 10, "tick": 0 },
        { "tour": 3, "strophe": 7, "ligne": 31, "mesure": 11, "tick": 0, "ouverture": true },
        { "tour": 4, "strophe": 7, "ligne": 32, "mesure": 1, "tick": 1560 },
        { "tour": 4, "strophe": 7, "ligne": 33, "mesure": 3, "tick": 0 },
        { "tour": 4, "strophe": 7, "ligne": 34, "mesure": 4, "tick": 0 },
        { "tour": 4, "strophe": 7, "ligne": 35, "mesure": 5, "tick": 0 },
        { "tour": 4, "strophe": 8, "ligne": 36, "mesure": 6, "tick": 0, "ouverture": true },
        { "tour": 4, "strophe": 8, "ligne": 37, "mesure": 6, "tick": 1560 },
        { "tour": 4, "strophe": 8, "ligne": 38, "mesure": 8, "tick": 0 },
        { "tour": 4, "strophe": 8, "ligne": 39, "mesure": 9, "tick": 0 },
        { "tour": 4, "strophe": 8, "ligne": 40, "mesure": 10, "tick": 0 },
        { "tour": 4, "strophe": 9, "ligne": 41, "mesure": 11, "tick": 0, "ouverture": true, "note": "Ouvre la reprise (strophe 9)." },
        { "tour": 5, "strophe": 9, "ligne": 42, "mesure": 1, "tick": 1560, "note": "Dernier tour : strophe 9 sur la 1re moitié, puis cadence." },
        { "tour": 5, "strophe": 9, "ligne": 43, "mesure": 3, "tick": 0 },
        { "tour": 5, "strophe": 9, "ligne": 44, "mesure": 4, "tick": 0 },
        { "tour": 5, "strophe": 9, "ligne": 45, "mesure": 5, "tick": 0, "note": "C'est pas qu'c'est gagné." },
        { "tour": 5, "strophe": 9, "ligne": 46, "mesure": 6, "tick": 0, "note": "Mais c'est bon, sur la blanche. Pas de nouvelle strophe ; mesures 7–12 = cadence instrumentale." }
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
          "dur": "h",
          "ticks": 960,
          "tick": 0
        },
        {
          "type": "rest",
          "dur": "q",
          "ticks": 480,
          "tick": 960
        },
        {
          "type": "rest",
          "dur": "16",
          "ticks": 120,
          "tick": 1440
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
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
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "rest",
          "dur": "16",
          "ticks": 120,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1080,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1200,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1320,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1440,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        }
      ]
    },
    {
      "n": 3,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 0,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 120,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 240,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 360,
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
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "rest",
          "dur": "16",
          "ticks": 120,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1080,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1200,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1320,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1440,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        }
      ]
    },
    {
      "n": 4,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 0,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 120,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 240,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 360,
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
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "rest",
          "dur": "16",
          "ticks": 120,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1080,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1200,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1320,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1440,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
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
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 0,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 120,
          "nom": "B",
          "octave": 3,
          "midi": 59,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 240,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 360,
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
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "rest",
          "dur": "16",
          "ticks": 120,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1080,
          "nom": "B",
          "octave": 3,
          "midi": 59,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1200,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1320,
          "nom": "D",
          "octave": 4,
          "midi": 62,
          "tpc": 16
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1440,
          "nom": "C",
          "octave": 4,
          "midi": 60,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "B",
          "octave": 3,
          "midi": 59,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
          "nom": "B",
          "octave": 3,
          "midi": 59,
          "tpc": 19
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
          "nom": "A",
          "octave": 3,
          "midi": 57,
          "tpc": 17
        },
        {
          "type": "rest",
          "dur": "q",
          "ticks": 480,
          "tick": 960
        },
        {
          "type": "rest",
          "dur": "16",
          "ticks": 120,
          "tick": 1440
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 7,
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
          "dur": "16",
          "ticks": 120,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1080,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1200,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1320,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1440,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "C",
          "octave": 5,
          "midi": 72,
          "tpc": 14
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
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
          "dur": "16",
          "ticks": 120,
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
          "tick": 120,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 240,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 360,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 480,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "rest",
          "dur": "16",
          "ticks": 120,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1080,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1200,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1320,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1440,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "B",
          "octave": 4,
          "midi": 71,
          "tpc": 19
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        }
      ]
    },
    {
      "n": 9,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 0,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 120,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 240,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 360,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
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
          "type": "rest",
          "dur": "16",
          "ticks": 120,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1080,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1200,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1320,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1440,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "A",
          "octave": 4,
          "midi": 69,
          "tpc": 17
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        }
      ]
    },
    {
      "n": 10,
      "ticks": 1920,
      "evenements": [
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 0,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 120,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 240,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 360,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 480,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "rest",
          "dur": "16",
          "ticks": 120,
          "tick": 960
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1080,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1200,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1320,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1440,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1560,
          "nom": "E",
          "octave": 4,
          "midi": 64,
          "tpc": 18
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1680,
          "nom": "G",
          "octave": 4,
          "midi": 67,
          "tpc": 15
        },
        {
          "type": "note",
          "dur": "16",
          "ticks": 120,
          "tick": 1800,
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
          "type": "note",
          "dur": "h",
          "ticks": 960,
          "tick": 0,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13,
          "liaison": "debut"
        },
        {
          "type": "note",
          "dur": "q",
          "ticks": 480,
          "tick": 960,
          "nom": "F",
          "octave": 4,
          "midi": 65,
          "tpc": 13,
          "liaison": "fin"
        },
        {
          "type": "rest",
          "dur": "q",
          "ticks": 480,
          "tick": 1440
        }
      ]
    },
    {
      "n": 12,
      "ticks": 1920,
      "evenements": [
        {
          "type": "rest",
          "dur": "w",
          "ticks": 1920,
          "tick": 0,
          "mesureEntiere": true
        }
      ]
    }
  ]
};

  global.TEC = global.TEC || {};
  global.TEC.PARTITIONS = global.TEC.PARTITIONS || {};
  global.TEC.PARTITIONS['la-the-nana'] = PARTITION_LA_THE_NANA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
