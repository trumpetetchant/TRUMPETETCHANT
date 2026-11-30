/**
 * projection-emission.js — Diffusion de l’état vers la page de projection
 * via BroadcastChannel (même origine, pas file://).
 * Le son reste dans la page de commande.
 */
(function (global) {
  'use strict';

  const NOM = 'tec-projection';
  const STOCK_FOND = 'tec-projection-fond';
  const FONDS = ['noir', 'transparent', 'vert'];
  let canal = null;
  let dernier = { type: 'etat', mode: 'attente', enCours: false, t0: null };
  let t0 = null;
  let fond = 'noir';

  function fondValide(v) {
    return FONDS.indexOf(v) >= 0 ? v : null;
  }

  function lireStockFond() {
    try { return fondValide(localStorage.getItem(STOCK_FOND)); } catch (e) { return null; }
  }

  function ecrireStockFond(v) {
    try { localStorage.setItem(STOCK_FOND, v); } catch (e) { /* privé / quota */ }
  }

  function majBoutonsFond() {
    document.querySelectorAll('[data-proj-fond]').forEach(function (btn) {
      const actif = btn.getAttribute('data-proj-fond') === fond;
      btn.classList.toggle('actif', actif);
      btn.setAttribute('aria-pressed', actif ? 'true' : 'false');
    });
  }

  function posterFond() {
    const c = ouvert();
    if (!c) return;
    try { c.postMessage({ type: 'fond', fond: fond }); } catch (e) { /* canal fermé */ }
  }

  function setFond(nom, options) {
    options = options || {};
    const v = fondValide(nom);
    if (!v) return fond;
    if (v === fond && !options.force) {
      majBoutonsFond();
      return fond;
    }
    fond = v;
    ecrireStockFond(v);
    majBoutonsFond();
    if (options.diffuser !== false) posterFond();
    return fond;
  }

  function ouvert() {
    if (canal) return canal;
    if (typeof BroadcastChannel === 'undefined') return null;
    try {
      canal = new BroadcastChannel(NOM);
      canal.onmessage = function (ev) {
        const d = ev.data || {};
        if (d.type === 'demande') {
          envoyer(dernier);
          posterFond();
        } else if (d.type === 'fond' && d.fond) {
          setFond(d.fond, { diffuser: false });
        }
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
    fond = lireStockFond() || 'noir';
    ouvert();
    if (typeof document === 'undefined') return;
    const go = function () {
      document.querySelectorAll('[data-proj-fond]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setFond(btn.getAttribute('data-proj-fond'));
        });
      });
      majBoutonsFond();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
  }

  init();

  global.TEC = global.TEC || {};
  global.TEC.ProjectionEmission = {
    NOM: NOM,
    init: init,
    publier: publier,
    attente: attente,
    nouveauDepart: nouveauDepart,
    setFond: setFond,
    fond: function () { return fond; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
