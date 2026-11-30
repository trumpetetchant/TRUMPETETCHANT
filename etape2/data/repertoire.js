/**
 * data/repertoire.js — Catalogue de morceaux (chargé en <script>, sans serveur).
 * Prêt à accueillir d'autres entrées : titre, auteur, tonalité, tempo, paroles, points.
 * Les paroles de « La the nana » sont le texte fourni par Mathieu, avec la ligne
 * d'ouverture « La "the nana" » ajoutée en tête de la strophe 1 (consigne de Mathieu).
 */
(function (global) {
  'use strict';

  const LA_THE_NANA_PAROLES = "LA « THE NANA »\nLa \"the nana\"\nC'est dans la voix et dans le geste, la \"the nana\"\nC'est the nana avec un zeste, la \"the nana\"\nQuant à la jupe à ras l'bonbon, la \"the nana\"\nC'est pas compliqué mais c'est bon\nLa \"the nana\"\nQue ça vous mate ou qu'ça vous touche, la \"the nana\"\nC'est l'eau courante au fond d'la bouche, la \"the nana\"\nEt quand ça vous r'file une galoche, la \"the nana\"\nTu joues complet dans ton cinoche\nLa \"the nana\"\nC'est dans la taille et dans le faste, la \"the nana\"\nC'est the nana et puis c'est baste, la \"the nana\"\nQuant à chômer devant son cul, la \"the nana\"\nLes chômeurs ça court pas les rues\nLa \"the nana\"\nQue ça se traîne ou qu'ça s'trimballe, la \"the nana\"\nAu septième ciel tu fais tes malles, la \"the nana\"\nEt tu lui red'mandes un ticket, la \"the nana\"\nPour t'emballer au bout du quai\nLa \"the nana\"\nC'est du jasmin sous une guenille, la \"the nana\"\nDu cousu-main en espadrilles, la \"the nana\"\nC'est une prison dans sa bastille, la \"the nana\"\nC'est du vison en haut des quilles\nLa \"the nana\"\nQuand ça t'emballe au bout d'la rue, la \"the nana\"\nÇa t'fait marron et ça t'lâche plus, la \"the nana\"\nQuand ça vient lire au fond du paje, la \"the nana\"\nT'as même plus l'temps d'tourner les pages\nLa \"the nana\"\nC'est des baisers, c'est des caresses, la \"the nana\"\nÀ t'défoncer le tiroir-caisse, la \"the nana\"\nC'est d'la panthère qu'on t'sert en tasse, la \"the nana\"\nFaut laisser faire et puis ça passe\nLa \"the nana\"\nC'est comme un ange qu'aurait pas d'ailes, la \"the nana\"\nC'est un jouet au bout d'une ficelle, la \"the nana\"\nC'est un chagrin qui va tout nu, la \"the nana\"\nC'est un cri perdu dans la rue\nLa \"the nana\"\nC'est dans la voix et dans le geste, la \"the nana\"\nC'est the nana avec un zeste, la \"the nana\"\nQuant à la jupe à ras l'bonbon, la \"the nana\"\nC'est pas qu'c'est gagné\nMais c'est bon\n";

  const morceaux = [
    {
      id: 'la-the-nana',
      titre: 'La the nana',
      auteur: 'Léo Ferré',
      tonalite: 'C',
      tempo: 80,
      paroles: LA_THE_NANA_PAROLES,
      /* 4 s par ligne : les strophes 1–8 se terminent chacune par la ligne La "the nana". */
      points: [
      { id: "intro", nom: "Intro", temps: 0 },
      { id: "s1", nom: "Strophe 1", temps: 4 },
      { id: "s2", nom: "Strophe 2", temps: 24 },
      { id: "s3", nom: "Strophe 3", temps: 44 },
      { id: "s4", nom: "Strophe 4", temps: 64 },
      { id: "s5", nom: "Strophe 5", temps: 84 },
      { id: "s6", nom: "Strophe 6", temps: 104 },
      { id: "s7", nom: "Strophe 7", temps: 124 },
      { id: "s8", nom: "Strophe 8", temps: 144 },
      { id: "reprise", nom: "Reprise", temps: 164 },
      { id: "fin", nom: "Fin", temps: 184 }
      ]
    }
  ];

  global.TEC = global.TEC || {};
  global.TEC.RepertoireData = { morceaux: morceaux, secondesParLigne: 4 };
})(typeof globalThis !== 'undefined' ? globalThis : this);
