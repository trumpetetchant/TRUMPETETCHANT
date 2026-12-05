/**
 * ambiance-onglet.js — Onglet « Ambiance » de la page de commande
 * ------------------------------------------------------------
 * - Charge ambiance.html?embed=1 dans un cadre, à la première ouverture de l’onglet.
 * - Met le cadre en pause (micro coupé) quand on quitte l’onglet, le relance au retour.
 *   Ne touche jamais à la lecture de Parcours / Répertoire ni à la projection.
 * - Bouton « Ouvrir l’ambiance » : fenêtre séparée (ambiance.html), qui reçoit l’état
 *   de la lecture par le BroadcastChannel « tec-projection » sans rien émettre.
 */
(function (global) {
  'use strict';

  const FENETRE = 'tec-ambiance';
  const URL_FENETRE = 'ambiance.html?v=e23teintes';
  const URL_CADRE = 'ambiance.html?embed=1&v=e23teintes';
  let cadre = null;

  function envoyer(action) {
    if (!cadre || !cadre.contentWindow) return;
    try { cadre.contentWindow.postMessage({ tec: 'ambiance', action: action }, location.origin); }
    catch (e) { /* cadre indisponible */ }
  }

  /** Appelée par app.js à chaque changement d’onglet. */
  function surAffichage(visible) {
    const hote = document.getElementById('amb-hote-cadre');
    if (!hote) return;
    if (visible) {
      if (!cadre) {
        cadre = document.createElement('iframe');
        cadre.id = 'amb-cadre';
        cadre.className = 'amb-cadre';
        cadre.title = 'Ambiance : halo et vidéo de fond';
        cadre.setAttribute('allow', 'microphone; fullscreen; autoplay');
        cadre.setAttribute('allowfullscreen', '');
        cadre.src = URL_CADRE;
        hote.appendChild(cadre);
      } else {
        envoyer('reprendre');
      }
    } else if (cadre) {
      envoyer('pause');
    }
  }

  function ouvrirFenetre(ev) {
    let fenetre = null;
    try {
      fenetre = window.open(URL_FENETRE, FENETRE, 'popup,width=1280,height=720');
    } catch (e) { fenetre = null; }
    if (fenetre && !fenetre.closed) {
      if (ev) ev.preventDefault();
      try { fenetre.focus(); } catch (e) { /* ignore */ }
      /* Une seule source de micro à la fois : on met le cadre de l’onglet en pause. */
      envoyer('pause');
      return fenetre;
    }
    /* Fenêtre bloquée : le lien <a target="tec-ambiance"> prend le relais. */
    return null;
  }

  function init() {
    document.querySelectorAll('[data-ouvrir-ambiance]').forEach(function (el) {
      el.addEventListener('click', ouvrirFenetre);
    });
  }

  global.TEC = global.TEC || {};
  global.TEC.OngletAmbiance = { surAffichage: surAffichage, ouvrirFenetre: ouvrirFenetre, init: init };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
