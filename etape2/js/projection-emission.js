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
  const FENETRE_JUSTESSE = 'tec-justesse';
  let canal = null;
  let dernier = { type: 'etat', mode: 'attente', enCours: false, t0: null };
  let t0 = null;
  let fond = 'noir';

  function roleFenetre() {
    if (global.TEC && global.TEC.roleFenetre) return global.TEC.roleFenetre;
    try {
      if (typeof location !== 'undefined' && location.search &&
          new URLSearchParams(location.search).get('vue') === 'justesse') {
        return 'justesse';
      }
    } catch (e) { /* hors navigateur */ }
    return 'commande';
  }

  function fenetreJustesse() {
    return roleFenetre() === 'justesse';
  }

  function fondValide(v) {
    return FONDS.indexOf(v) >= 0 ? v : null;
  }

  function lireStockFond() {
    try { return fondValide(localStorage.getItem(STOCK_FOND)); } catch (e) { return null; }
  }

  function ecrireStockFond(v) {
    try { localStorage.setItem(STOCK_FOND, v); } catch (e) { /* privé / quota */ }
  }

  function urlProjection() {
    const v = fondValide(fond) || lireStockFond() || 'noir';
    return 'projection.html?fond=' + encodeURIComponent(v);
  }

  function urlJustesse() {
    return 'index.html?vue=justesse#justesse';
  }

  function majLiensProjection() {
    if (typeof document === 'undefined') return;
    const url = urlProjection();
    document.querySelectorAll('[data-ouvrir-projection]').forEach(function (el) {
      if (el.tagName === 'A') el.setAttribute('href', url);
    });
  }

  function ouvrirProjection(ev) {
    const url = urlProjection();
    majLiensProjection();
    let fenetre = null;
    try {
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        fenetre = window.open(url, NOM, 'popup,width=1920,height=1080');
      }
    } catch (e) {
      fenetre = null;
    }
    if (fenetre && !fenetre.closed) {
      if (ev) ev.preventDefault();
      try { fenetre.focus(); } catch (e) { /* ignore */ }
      return fenetre;
    }
    // Popup bloquée : laisser le lien <a target="tec-projection"> faire son travail.
    if (ev && ev.currentTarget && ev.currentTarget.tagName === 'A') return null;
    if (ev) ev.preventDefault();
    if (typeof document === 'undefined') return null;
    const a = document.createElement('a');
    a.href = url;
    a.target = NOM;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return null;
  }

  function ouvrirJustesse(ev) {
    const url = urlJustesse();
    if (typeof document !== 'undefined') {
      document.querySelectorAll('[data-ouvrir-justesse]').forEach(function (el) {
        if (el.tagName === 'A') el.setAttribute('href', url);
      });
    }
    let fenetre = null;
    try {
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        fenetre = window.open(url, FENETRE_JUSTESSE, 'popup,width=1100,height=800');
      }
    } catch (e) {
      fenetre = null;
    }
    if (fenetre && !fenetre.closed) {
      if (ev) ev.preventDefault();
      try { fenetre.focus(); } catch (e) { /* ignore */ }
      return fenetre;
    }
    if (ev && ev.currentTarget && ev.currentTarget.tagName === 'A') return null;
    if (ev) ev.preventDefault();
    if (typeof document === 'undefined') return null;
    const a = document.createElement('a');
    a.href = url;
    a.target = FENETRE_JUSTESSE;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return null;
  }

  function majBoutonsFond() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('[data-proj-fond]').forEach(function (btn) {
      const actif = btn.getAttribute('data-proj-fond') === fond;
      btn.classList.toggle('actif', actif);
      btn.setAttribute('aria-pressed', actif ? 'true' : 'false');
    });
    majLiensProjection();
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
    if (fenetreJustesse()) return null;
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
    if (fenetreJustesse()) return;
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
    if (!fenetreJustesse()) ouvert();
    if (typeof document === 'undefined') return;
    const go = function () {
      document.querySelectorAll('[data-proj-fond]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          setFond(btn.getAttribute('data-proj-fond'));
        });
      });
      document.querySelectorAll('[data-ouvrir-projection]').forEach(function (el) {
        el.addEventListener('click', ouvrirProjection);
      });
      document.querySelectorAll('[data-ouvrir-justesse]').forEach(function (el) {
        el.addEventListener('click', ouvrirJustesse);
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
    fond: function () { return fond; },
    urlProjection: urlProjection,
    ouvrirProjection: ouvrirProjection,
    urlJustesse: urlJustesse,
    ouvrirJustesse: ouvrirJustesse,
    fenetreJustesse: fenetreJustesse
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
