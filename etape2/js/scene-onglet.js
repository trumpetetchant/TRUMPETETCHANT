/**
 * scene-onglet.js — Onglet « Scène » de la page de commande
 * ------------------------------------------------------------
 * - Charge scene.html dans un cadre, à la première ouverture de l’onglet.
 * - Met le cadre en pause (micro coupé) quand on quitte l’onglet, le relance au retour.
 *   Ne touche jamais à la lecture de Parcours / Répertoire ni à la projection.
 * - Bouton « Ouvrir la scène » : fenêtre séparée (scene.html), qui reçoit l’état
 *   de la lecture par le BroadcastChannel « tec-projection » sans rien émettre.
 */
(function (global) {
  'use strict';

  const FENETRE = 'tec-scene';
  const URL_FENETRE = 'scene.html?v=e30grille1';
  const URL_CADRE = 'scene.html';
  let cadre = null;

  function envoyer(action) {
    if (!cadre || !cadre.contentWindow) return;
    try { cadre.contentWindow.postMessage({ tec: 'scene', action: action }, location.origin); }
    catch (e) { /* cadre indisponible */ }
  }

  /** Appelée par app.js à chaque changement d’onglet. */
  function surAffichage(visible) {
    const hote = document.getElementById('sc-hote-cadre');
    if (!hote) return;
    if (visible) {
      if (!cadre) {
        cadre = document.createElement('iframe');
        cadre.id = 'sc-cadre';
        cadre.className = 'sc-cadre';
        cadre.title = 'Scène';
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
      fenetre = window.open(URL_FENETRE, FENETRE, 'popup,width=1600,height=900');
    } catch (e) { fenetre = null; }
    if (fenetre && !fenetre.closed) {
      /* Fenêtre déjà ouverte (même nom) : window.open ne la recharge pas toujours ; on force le rechargement
         pour qu’elle prenne la dernière version et redemande l’état courant (demande). */
      try { fenetre.location.reload(); } catch (e) { /* ignore */ }
      if (ev) ev.preventDefault();
      try { fenetre.focus(); } catch (e) { /* ignore */ }
      /* Une seule source de micro à la fois : on met le cadre de l’onglet en pause. */
      envoyer('pause');
      return fenetre;
    }
    /* Fenêtre bloquée : le lien <a target="tec-scene"> prend le relais. */
    return null;
  }

  function init() {
    document.querySelectorAll('[data-ouvrir-scene]').forEach(function (el) {
      el.addEventListener('click', ouvrirFenetre);
    });
  }

  global.TEC = global.TEC || {};
  global.TEC.OngletScene = { surAffichage: surAffichage, ouvrirFenetre: ouvrirFenetre, init: init };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
