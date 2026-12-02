/**
 * roue-neon-onglet.js — Onglet « Roue néon » de la page de commande
 * ------------------------------------------------------------
 * - Charge roue-neon.html?embed=1 dans un cadre, à la première ouverture de l’onglet.
 * - Met le cadre en pause (micro coupé) quand on quitte l’onglet, le relance au retour.
 *   Ne touche jamais à la lecture de Parcours / Répertoire ni à la projection.
 * - Bouton « Allumer la roue » : fenêtre séparée (roue-neon.html), qui reçoit l’état
 *   de la lecture par le BroadcastChannel « tec-projection » sans rien émettre.
 */
(function (global) {
  'use strict';

  const FENETRE = 'tec-roue-neon';
  const URL_FENETRE = 'roue-neon.html';
  const URL_CADRE = 'roue-neon.html?embed=1';
  let cadre = null;

  function envoyer(action) {
    if (!cadre || !cadre.contentWindow) return;
    try { cadre.contentWindow.postMessage({ tec: 'roue-neon', action: action }, location.origin); }
    catch (e) { /* cadre indisponible */ }
  }

  /** Appelée par app.js à chaque changement d’onglet. */
  function surAffichage(visible) {
    const hote = document.getElementById('rn-hote-cadre');
    if (!hote) return;
    if (visible) {
      if (!cadre) {
        cadre = document.createElement('iframe');
        cadre.id = 'rn-cadre';
        cadre.className = 'rn-cadre';
        cadre.title = 'Roue néon';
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
    /* Fenêtre bloquée : le lien <a target="tec-roue-neon"> prend le relais. */
    return null;
  }

  function init() {
    document.querySelectorAll('[data-ouvrir-roue-neon]').forEach(function (el) {
      el.addEventListener('click', ouvrirFenetre);
    });
  }

  global.TEC = global.TEC || {};
  global.TEC.OngletRoueNeon = { surAffichage: surAffichage, ouvrirFenetre: ouvrirFenetre, init: init };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
