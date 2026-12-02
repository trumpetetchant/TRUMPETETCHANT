/**
 * grille-onglet.js — Bouton « Ouvrir la grille » de la page de commande
 * ------------------------------------------------------------
 * Ouvre grille.html dans une fenêtre séparée. La grille reçoit l’état
 * de la lecture par le BroadcastChannel « tec-projection » sans rien émettre.
 * N’interrompt ni la lecture, ni la projection, ni le micro.
 */
(function (global) {
  'use strict';

  const FENETRE = 'tec-grille';
  const URL_FENETRE = 'grille.html';

  function ouvrirFenetre(ev) {
    let fenetre = null;
    try { fenetre = window.open(URL_FENETRE, FENETRE, 'popup,width=1280,height=800'); }
    catch (e) { fenetre = null; }
    if (fenetre && !fenetre.closed) {
      if (ev) ev.preventDefault();
      try { fenetre.focus(); } catch (e) { /* ignore */ }
      return fenetre;
    }
    return null;
  }

  function init() {
    document.querySelectorAll('[data-ouvrir-grille]').forEach(function (el) {
      el.addEventListener('click', ouvrirFenetre);
    });
  }

  global.TEC = global.TEC || {};
  global.TEC.OngletGrille = { ouvrirFenetre: ouvrirFenetre, init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
