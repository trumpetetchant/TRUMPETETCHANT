/**
 * midi-onglet.js — Onglet « MIDI » de la page de commande
 * Charge conducteur.html?mode=midi dans un cadre à la première ouverture ; le cadre reste en place
 * (la lecture continue quand on change d’onglet). Il diffuse paroles / grille vers la scène.
 */
(function (global) {
  'use strict';
  let cadre = null;
  function surAffichage(visible) {
    const hote = document.getElementById('midi-hote-cadre');
    if (!hote || !visible || cadre) return;
    cadre = document.createElement('iframe');
    cadre.className = 'sc-cadre';
    cadre.title = 'MIDI';
    cadre.setAttribute('allow', 'autoplay; fullscreen');
    cadre.src = 'conducteur.html?embed=1&mode=midi&v=e30grille1';
    hote.appendChild(cadre);
  }
  global.TEC = global.TEC || {};
  global.TEC.OngletMidi = { surAffichage: surAffichage };
})(typeof globalThis !== 'undefined' ? globalThis : this);
