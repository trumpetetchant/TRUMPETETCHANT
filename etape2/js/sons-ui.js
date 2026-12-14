/**
 * sons-ui.js — Menus « Instrument mélodie » et « Instrument backtrack » (Parcours et Répertoire / Live),
 * mémorisés (localStorage tec-instruments), avec indicateur de chargement des sons.
 */
(function () {
  'use strict';
  const B = window.TEC && TEC.Banque;
  if (!B || !document.querySelector) return;

  const boites = [];
  function css() {
    const st = document.createElement('style');
    st.textContent = '.sons-choix{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin:10px 0;font-size:.9rem}' +
      '.sons-choix label{display:inline-flex;gap:6px;align-items:center}.sons-choix select{max-width:220px}' +
      '.sons-etat{color:#e0a15a;min-width:11em}';
    document.head.appendChild(st);
  }
  function remplir(sel, role) {
    const c = B.choix();
    B.CATALOGUE.filter(function (x) { return x[role]; }).forEach(function (x) {
      const o = document.createElement('option');
      o.value = x.id;
      o.textContent = x.nom + (role === 'backtrack' && x.mode === 'basse' ? ' — fondamentale' : '');
      sel.appendChild(o);
    });
    sel.value = c[role];
  }
  function creer() {
    const d = document.createElement('div');
    d.className = 'sons-choix';
    d.innerHTML = '<label>Instrument mélodie <select data-sons-role="melodie"></select></label>' +
      '<label>Instrument backtrack <select data-sons-role="backtrack"></select></label>' +
      '<span class="sons-etat" role="status" aria-live="polite"></span>';
    remplir(d.querySelector('[data-sons-role="melodie"]'), 'melodie');
    remplir(d.querySelector('[data-sons-role="backtrack"]'), 'backtrack');
    d.addEventListener('change', function (ev) {
      const sel = ev.target.closest('select[data-sons-role]');
      if (!sel) return;
      B.choisir(sel.getAttribute('data-sons-role'), sel.value);
      synchroniser();
      precharger();
    });
    boites.push(d);
    return d;
  }
  function synchroniser() {
    const c = B.choix();
    boites.forEach(function (b) {
      b.querySelectorAll('select[data-sons-role]').forEach(function (s) { s.value = c[s.getAttribute('data-sons-role')]; });
    });
  }
  function etat(e) {
    const n = e.total - e.fait;
    const txt = n > 0 ? 'Chargement des sons… (' + e.fait + '/' + e.total + ')'
      : (e.erreurs ? 'Sons indisponibles : synthé d’origine' : (e.total ? 'Sons prêts' : ''));
    boites.forEach(function (b) { b.querySelector('.sons-etat').textContent = txt; });
  }
  function precharger() {
    if (window.TEC && TEC.Audio && TEC.Audio.precharger && TEC.Audio.disponible()) {
      TEC.Audio.precharger().catch(function () {});
    }
  }
  function init() {
    css();
    const parcours = document.querySelector('#panneau-parcours .parcours-actions');
    if (parcours && parcours.parentNode) parcours.parentNode.insertBefore(creer(), parcours.nextSibling);
    const live = document.querySelector('.live-lecture');
    if (live) live.appendChild(creer());
    B.surEtat(etat);
    window.addEventListener('hashchange', function () { if (/^#repertoire\//.test(location.hash) || /^#parcours/.test(location.hash)) precharger(); });
    window.addEventListener('storage', function (ev) { if (ev.key === 'tec-instruments') { B.relire(); synchroniser(); precharger(); } });
    setTimeout(precharger, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
