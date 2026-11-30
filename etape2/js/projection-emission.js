/**
 * projection-emission.js — Diffusion de l’état vers la page de projection
 * via BroadcastChannel (même origine, pas file://).
 * Le son reste dans la page de commande.
 */
(function (global) {
  'use strict';

  const NOM = 'tec-projection';
  let canal = null;
  let dernier = { type: 'etat', mode: 'attente', enCours: false, t0: null };
  let t0 = null;

  function ouvert() {
    if (canal) return canal;
    if (typeof BroadcastChannel === 'undefined') return null;
    try {
      canal = new BroadcastChannel(NOM);
      canal.onmessage = function (ev) {
        const d = ev.data || {};
        if (d.type === 'demande') envoyer(dernier);
      };
    } catch (e) {
      canal = null;
    }
    return canal;
  }

  function envoyer(etat) {
    dernier = etat;
    const c = ouvert();
    if (!c) return;
    try { c.postMessage(etat); } catch (e) { /* canal fermé */ }
  }

  function nouveauDepart() {
    t0 = Date.now();
    return t0;
  }

  function publier(partiel) {
    try {
    const etat = {};
    const src = partiel || {};
    Object.keys(src).forEach(function (k) { etat[k] = src[k]; });
    etat.type = 'etat';
    etat.maintenant = Date.now();
    if (etat.enCours && etat.mode && etat.mode !== 'attente') {
      if (!t0) t0 = etat.t0 || Date.now();
      etat.t0 = t0;
    } else {
      t0 = null;
      etat.mode = 'attente';
      etat.enCours = false;
      etat.t0 = null;
    }
    envoyer(etat);
    } catch (err) { console.error(err); }
  }

  function attente() {
    t0 = null;
    publier({ mode: 'attente', enCours: false });
  }

  function init() {
    ouvert();
  }

  init();

  global.TEC = global.TEC || {};
  global.TEC.ProjectionEmission = {
    NOM: NOM,
    init: init,
    publier: publier,
    attente: attente,
    nouveauDepart: nouveauDepart
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
