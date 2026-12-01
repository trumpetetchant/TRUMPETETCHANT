/**
 * data/repertoire.js — Catalogue de morceaux (chargé en <script>, sans serveur).
 * Une entrée par morceau : id (hash `#repertoire/<id>`), titre, auteur, tonalité,
 * tempo, fichier de partition, paroles, points de structure.
 * Pour ajouter un morceau, voir `data/partitions/README.md`.
 *
 * Les paroles de « La the nana » sont le texte fourni par Mathieu, avec la ligne
 * d'ouverture « La "the nana" » ajoutée en tête de la strophe 1 (consigne de Mathieu).
 * Les points de structure suivent la partition (noire = 80, 11 mesures par tour,
 * 5 tours) : un tour = 33 s, durée totale = 2 min 45 s.
 * « Syracuse » (Henri Salvador) : texte des paroles repris tel quel du PDF fourni
 * par Mathieu ; noire = 120 (défaut MuseScore, à valider), 34 mesures, 1 tour = 1 min 08 s.
 */
(function (global) {
  'use strict';

  const LA_THE_NANA_PAROLES = "LA « THE NANA »\nLa \"the nana\"\nC'est dans la voix et dans le geste, la \"the nana\"\nC'est the nana avec un zeste, la \"the nana\"\nQuant à la jupe à ras l'bonbon, la \"the nana\"\nC'est pas compliqué mais c'est bon\nLa \"the nana\"\nQue ça vous mate ou qu'ça vous touche, la \"the nana\"\nC'est l'eau courante au fond d'la bouche, la \"the nana\"\nEt quand ça vous r'file une galoche, la \"the nana\"\nTu joues complet dans ton cinoche\nLa \"the nana\"\nC'est dans la taille et dans le faste, la \"the nana\"\nC'est the nana et puis c'est baste, la \"the nana\"\nQuant à chômer devant son cul, la \"the nana\"\nLes chômeurs ça court pas les rues\nLa \"the nana\"\nQue ça se traîne ou qu'ça s'trimballe, la \"the nana\"\nAu septième ciel tu fais tes malles, la \"the nana\"\nEt tu lui red'mandes un ticket, la \"the nana\"\nPour t'emballer au bout du quai\nLa \"the nana\"\nC'est du jasmin sous une guenille, la \"the nana\"\nDu cousu-main en espadrilles, la \"the nana\"\nC'est une prison dans sa bastille, la \"the nana\"\nC'est du vison en haut des quilles\nLa \"the nana\"\nQuand ça t'emballe au bout d'la rue, la \"the nana\"\nÇa t'fait marron et ça t'lâche plus, la \"the nana\"\nQuand ça vient lire au fond du paje, la \"the nana\"\nT'as même plus l'temps d'tourner les pages\nLa \"the nana\"\nC'est des baisers, c'est des caresses, la \"the nana\"\nÀ t'défoncer le tiroir-caisse, la \"the nana\"\nC'est d'la panthère qu'on t'sert en tasse, la \"the nana\"\nFaut laisser faire et puis ça passe\nLa \"the nana\"\nC'est comme un ange qu'aurait pas d'ailes, la \"the nana\"\nC'est un jouet au bout d'une ficelle, la \"the nana\"\nC'est un chagrin qui va tout nu, la \"the nana\"\nC'est un cri perdu dans la rue\nLa \"the nana\"\nC'est dans la voix et dans le geste, la \"the nana\"\nC'est the nana avec un zeste, la \"the nana\"\nQuant à la jupe à ras l'bonbon, la \"the nana\"\nC'est pas qu'c'est gagné\nMais c'est bon\n";

  const SYRACUSE_PAROLES = "SYRACUSE\n\nJ'aimerais tant voir Syracuse\nL'île de Pâques et Kairouan\nEt les grands oiseaux qui s'amusent\nÀ glisser l'aile sous le vent\n\nVoir les jardins de Babylone\nEt le palais du grand Lama\nRêver des amants de Vérone\nAu sommet du Fuji-Yama\n\nVoir le pays du matin calme\nAller pêcher au cormoran\nEt m'enivrer de vin de palme\nEn écoutant chanter le vent\n\nAvant que ma jeunesse s'use\nEt que mes printemps soient partis\nJ'aimerais tant voir Syracuse\nPour m'en souvenir à Paris\n\nParoliers : Henri Salvador / Bernard Dimey\n";

    const morceaux = [
    {
      id: 'la-the-nana',
      titre: 'La the nana',
      auteur: 'Léo Ferré',
      tonalite: 'C',
      tempo: 80,
      fichier: 'data/partitions/la_the_nana.js',
      paroles: LA_THE_NANA_PAROLES,
      /* Temps en secondes, calés sur la partition (3 s / mesure, 11 mesures / tour). */
      points: [
        { id: "s1", nom: "Strophe 1", temps: 0 },
        { id: "s2", nom: "Strophe 2", temps: 15 },
        { id: "s3", nom: "Strophe 3", temps: 30 },
        { id: "s4", nom: "Strophe 4", temps: 48 },
        { id: "s5", nom: "Strophe 5", temps: 63 },
        { id: "s6", nom: "Strophe 6", temps: 81 },
        { id: "s7", nom: "Strophe 7", temps: 96 },
        { id: "s8", nom: "Strophe 8", temps: 114 },
        { id: "s9", nom: "Strophe 9", temps: 129 },
        { id: "cadence", nom: "Cadence", temps: 150 },
        { id: "fin", nom: "Fin", temps: 165 }
      ]
    },
    {
      id: 'syracuse',
      titre: 'Syracuse',
      auteur: 'Henri Salvador',
      tonalite: 'Cm',
      tempo: 120,
      fichier: 'data/partitions/syracuse.js',
      paroles: SYRACUSE_PAROLES,
      /* Temps en secondes, calés sur la partition (2 s / mesure à noire = 120, 34 mesures, 1 tour). */
      points: [
        { id: "s1", nom: "Strophe 1", temps: 0 },
        { id: "s2", nom: "Strophe 2", temps: 16 },
        { id: "s3", nom: "Strophe 3", temps: 32 },
        { id: "s4", nom: "Strophe 4", temps: 48 },
        { id: "tenue", nom: "Tenue", temps: 62 },
        { id: "fin", nom: "Fin", temps: 68 }
      ]
    }
  ];

  global.TEC = global.TEC || {};
  global.TEC.RepertoireData = { morceaux: morceaux };
})(typeof globalThis !== 'undefined' ? globalThis : this);
