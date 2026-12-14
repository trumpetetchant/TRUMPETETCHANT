/**
 * conducteur-onglet.js — Bouton « Conducteur » de la page de commande
 * ------------------------------------------------------------
 * Ouvre conducteur.html dans une fenêtre séparée (même nom de fenêtre = pas de doublon ; le lien <a target>
 * sert de repli si le navigateur bloque la fenêtre). Le Conducteur suit la lecture par le BroadcastChannel
 * « tec-projection » (lecture seule) ; il n’interrompt ni la lecture, ni la projection, ni le micro.
 * Un second clic referme la fenêtre ouverte depuis cette page.
 */
(function (global) {
  'use strict';

  const FENETRE = 'tec-conducteur';
  const URL_FENETRE = 'conducteur.html';
  let ref = null;

  function ouvrirFenetre(ev) {
    if (ref && !ref.closed) {
      try { ref.close(); } catch (e) { /* ignore */ }
      ref = null;
      if (ev) ev.preventDefault();
      return null;
    }
    let fenetre = null;
    try { fenetre = window.open(URL_FENETRE, FENETRE, 'popup,width=1280,height=720'); }
    catch (e) { fenetre = null; }
    if (fenetre && !fenetre.closed) {
      ref = fenetre;
      if (ev) ev.preventDefault();
      try { fenetre.focus(); } catch (e) { /* ignore */ }
      return fenetre;
    }
    return null;
  }

  function init() {
    document.querySelectorAll('[data-ouvrir-conducteur]').forEach(function (el) {
      el.addEventListener('click', ouvrirFenetre);
    });
  }

  global.TEC = global.TEC || {};
  global.TEC.OngletConducteur = { ouvrirFenetre: ouvrirFenetre, init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
