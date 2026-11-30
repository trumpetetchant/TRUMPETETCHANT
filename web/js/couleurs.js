/**
 * couleurs.js — Correspondance tonalité → couleur
 * ------------------------------------------------
 * Une teinte distincte par position dans le cycle des quintes
 * (30° d'écart sur le cercle chromatique HSL).
 *
 * Ce fichier est volontairement le seul endroit où l'on règle
 * les couleurs : Mathieu pourra faire évoluer la correspondance
 * (et, plus tard, la relier à HeavyM) sans toucher au reste.
 *
 * Index 0 = Do, au sommet de la roue, puis sens horaire :
 * Sol, Ré, La, Mi, Si, Fa♯/Sol♭, Ré♭/Do♯, La♭, Mi♭, Si♭, Fa.
 *
 * Utilisable dans le navigateur (TEC.Couleurs) et sous Node.
 */
(function (global) {
  'use strict';

  /**
   * Teinte de départ (0–360) pour le Do majeur.
   * 28 donne un cuivre / rouge-orangé, en écho au laiton.
   * Augmenter cette valeur fait tourner tout le spectre.
   */
  const TEINTE_DEPART = 28;

  /** Écart de teinte entre deux tonalités voisines sur la roue. */
  const ECART_TEINTE = 30;

  /** Saturation HSL commune (0–100). */
  const SATURATION = 62;

  /** Luminosité des segments majeurs (cercle extérieur). */
  const LUMINOSITE_MAJEUR = 48;

  /** Luminosité des segments mineurs (cercle intérieur), un peu plus sombre. */
  const LUMINOSITE_MINEUR = 36;

  /** Luminosité du moyeu central quand une tonalité est sélectionnée. */
  const LUMINOSITE_CENTRE = 28;

  /**
   * Surcharges facultatives, par identifiant de tonalité (ex. 'C', 'Am', 'F#').
   * Quand une entrée est présente, elle remplace le calcul HSL.
   * Utile plus tard pour caler des couleurs exactes sur HeavyM.
   *
   * Exemple :
   *   SURCHARGE['C'] = '#e45a2b';
   */
  const SURCHARGE = {
    // 'C': '#e45a2b',
  };

  /**
   * Teinte HSL (0–360) d'une position sur le cycle des quintes.
   * @param {number} indexQuinte entier 0–11
   */
  function teinte(indexQuinte) {
    const i = ((Number(indexQuinte) % 12) + 12) % 12;
    return (TEINTE_DEPART + i * ECART_TEINTE) % 360;
  }

  /**
   * Couleur CSS d'une tonalité.
   * @param {number} indexQuinte 0–11
   * @param {'majeur'|'mineur'|'centre'} variante
   * @param {string} [idTonalite] identifiant ('C', 'F#m'…) pour une surcharge
   * @returns {string} css color
   */
  function couleurTonalite(indexQuinte, variante, idTonalite) {
    if (idTonalite && SURCHARGE[idTonalite]) {
      return SURCHARGE[idTonalite];
    }
    const h = teinte(indexQuinte);
    let l = LUMINOSITE_MAJEUR;
    if (variante === 'mineur') l = LUMINOSITE_MINEUR;
    if (variante === 'centre') l = LUMINOSITE_CENTRE;
    return 'hsl(' + h + ', ' + SATURATION + '%, ' + l + '%)';
  }

  /**
   * Couleur de texte lisible sur un fond donné
   * (clair sur fond sombre, sombre sur fond clair).
   * @param {string} cssColor hsl() ou #hex
   * @returns {'#1a1612'|'#f7f3ea'}
   */
  function couleurTexteSur(cssColor) {
    const rgb = cssVersRgb(cssColor);
    if (!rgb) return '#f7f3ea';
    const lin = function (c) {
      c = c / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    const L = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
    return L > 0.45 ? '#1a1612' : '#f7f3ea';
  }

  function cssVersRgb(cssColor) {
    if (!cssColor) return null;
    const hex = cssColor.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
      let h = hex[1];
      if (h.length === 3) {
        h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      }
      return [
        parseInt(h.slice(0, 2), 16),
        parseInt(h.slice(2, 4), 16),
        parseInt(h.slice(4, 6), 16)
      ];
    }
    const hsl = cssColor.match(/^hsl\(\s*([0-9.]+)\s*,\s*([0-9.]+)%\s*,\s*([0-9.]+)%\s*\)$/i);
    if (hsl) {
      return hslVersRgb(+hsl[1], +hsl[2] / 100, +hsl[3] / 100);
    }
    return null;
  }

  function hslVersRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    if (s === 0) {
      const v = Math.round(l * 255);
      return [v, v, v];
    }
    const hue2rgb = function (p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [
      Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
      Math.round(hue2rgb(p, q, h) * 255),
      Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
    ];
  }

  const Couleurs = {
    TEINTE_DEPART: TEINTE_DEPART,
    ECART_TEINTE: ECART_TEINTE,
    SATURATION: SATURATION,
    LUMINOSITE_MAJEUR: LUMINOSITE_MAJEUR,
    LUMINOSITE_MINEUR: LUMINOSITE_MINEUR,
    LUMINOSITE_CENTRE: LUMINOSITE_CENTRE,
    SURCHARGE: SURCHARGE,
    teinte: teinte,
    couleurTonalite: couleurTonalite,
    couleurTexteSur: couleurTexteSur
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Couleurs;
  }
  global.TEC = global.TEC || {};
  global.TEC.Couleurs = Couleurs;
})(typeof globalThis !== 'undefined' ? globalThis : this);
