/**
 * scene.js — Page « Scène » : mosaïque 2×2 de vues synchronisées
 * ------------------------------------------------------------
 * - 4 cellules, chacune avec un menu discret (visible au survol) :
 *   Roue néon, Ambiance, Paroles, Portée, ou vide. Composition mémorisée (localStorage « tec-scene »).
 * - Chaque cellule est un cadre (iframe) vers une page existante : roue-neon.html, ambiance.html
 *   ou scene-vue.html (paroles / portée). Elles reçoivent toutes l’état de la lecture par le
 *   BroadcastChannel « tec-projection » (cette page n’émet rien : elle ne joue ni MIDI ni son).
 * - Cellule plein écran : bouton ⤢ ou double-clic sur sa barre ; Échap ou même geste pour revenir.
 *   Pendant ce temps, les vues lourdes des autres cellules (roue, ambiance) sont mises en pause.
 * - Touches : F plein écran de la page · 1-4 agrandit la cellule · Échap revient à la mosaïque.
 * - Micro : chaque vue gère son propre getUserMedia ; le bouton « Micro » l’active dans les deux
 *   vues qui l’utilisent (roue néon, ambiance).
 */
(function () {
  'use strict';

  const CLE = 'tec-scene';
  const DEFAUT = ['roue', 'ambiance', 'paroles', 'portee'];
  const TYPES = {
    roue:     { nom: 'Roue néon', url: 'roue-neon.html?cellule=1', msg: 'roue-neon' },
    ambiance: { nom: 'Ambiance',  url: 'ambiance.html?cellule=1',  msg: 'ambiance' },
    paroles:  { nom: 'Paroles',   url: 'scene-vue.html?vue=paroles' },
    portee:   { nom: 'Portée',    url: 'scene-vue.html?vue=portee' },
    vide:     { nom: 'Vide',      url: null }
  };

  const grille = document.getElementById('sc-grille');
  const btnMicro = document.getElementById('sc-micro');
  const cellules = [];
  let zoom = null;
  let microOn = false;
  let pauseGlobale = false; /* onglet masqué dans la page de commande */

  function lire() {
    try {
      const o = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (o && Array.isArray(o.cellules) && o.cellules.length === 4 && o.cellules.every(function (t) { return TYPES[t]; })) return o.cellules;
    } catch (e) { /* ignoré */ }
    return DEFAUT.slice();
  }
  function ecrire() {
    try { localStorage.setItem(CLE, JSON.stringify({ cellules: cellules.map(function (c) { return c.type; }) })); }
    catch (e) { /* stockage indisponible */ }
  }

  function envoyer(c, action) {
    const t = TYPES[c.type];
    if (!t || !t.msg || !c.frame || !c.frame.contentWindow) return;
    try { c.frame.contentWindow.postMessage({ tec: t.msg, action: action }, location.origin); } catch (e) { /* ignoré */ }
  }

  function charger(c) {
    const t = TYPES[c.type];
    c.pause = false; c.microEnvoye = false;
    if (c.frame) { c.frame.remove(); c.frame = null; }
    c.el.classList.toggle('sc-vide', !t.url);
    c.titre.textContent = t.nom;
    c.select.value = c.type;
    if (!t.url) return;
    const f = document.createElement('iframe');
    f.title = t.nom;
    f.setAttribute('allow', 'microphone; fullscreen; autoplay');
    f.setAttribute('allowfullscreen', '');
    f.addEventListener('load', function () { appliquerPauses(); if (microOn) envoyerMicro(c); });
    f.src = t.url;
    c.el.insertBefore(f, c.barre);
    c.frame = f;
  }

  function envoyerMicro(c) {
    if (!TYPES[c.type].msg || c.pause) return;
    envoyer(c, microOn ? 'micro' : 'micro-off');
    c.microEnvoye = microOn;
  }

  /* Pendant qu’une cellule est agrandie, les autres vues lourdes sont en pause. */
  function appliquerPauses() {
    cellules.forEach(function (c, i) {
      if (!TYPES[c.type].msg) return;
      const doitPauser = pauseGlobale || (zoom !== null && zoom !== i);
      if (doitPauser && !c.pause) { envoyer(c, 'pause'); c.pause = true; c.microEnvoye = false; }
      else if (!doitPauser && c.pause) {
        c.pause = false; envoyer(c, 'reprendre');
        if (microOn) setTimeout(function () { if (!c.microEnvoye) envoyerMicro(c); }, 400);
      }
    });
  }

  function agrandir(i) {
    zoom = (zoom === i) ? null : i;
    cellules.forEach(function (c, k) { c.el.classList.toggle('sc-zoom', zoom === k); c.plein.textContent = (zoom === k) ? '⤡' : '⤢'; });
    appliquerPauses();
  }

  function pleinEcranPage() {
    if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); return; }
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
  }

  function basculerMicro() {
    microOn = !microOn;
    btnMicro.setAttribute('aria-pressed', String(microOn));
    btnMicro.textContent = microOn ? 'Micro actif' : 'Micro';
    cellules.forEach(envoyerMicro);
  }

  function construire() {
    const types = lire();
    types.forEach(function (type, i) {
      const el = document.createElement('section');
      el.className = 'sc-cell';
      el.dataset.cellule = String(i + 1);
      const barre = document.createElement('div');
      barre.className = 'sc-barre';
      const titre = document.createElement('span'); titre.className = 'sc-titre';
      const select = document.createElement('select');
      select.setAttribute('aria-label', 'Contenu de la cellule ' + (i + 1));
      Object.keys(TYPES).forEach(function (k) {
        const o = document.createElement('option'); o.value = k; o.textContent = TYPES[k].nom; select.appendChild(o);
      });
      const plein = document.createElement('button');
      plein.type = 'button'; plein.textContent = '⤢';
      plein.title = 'Agrandir la cellule (double-clic sur la barre, touche ' + (i + 1) + ')';
      plein.setAttribute('aria-label', 'Agrandir ou réduire la cellule ' + (i + 1));
      barre.append(titre, select, plein);
      el.appendChild(barre);
      grille.appendChild(el);
      const c = { el: el, barre: barre, titre: titre, select: select, plein: plein, type: type, frame: null, pause: false, microEnvoye: false };
      cellules.push(c);
      select.addEventListener('change', function () { c.type = select.value; ecrire(); charger(c); appliquerPauses(); });
      plein.addEventListener('click', function () { agrandir(i); });
      barre.addEventListener('dblclick', function (ev) { if (ev.target === barre || ev.target === titre) agrandir(i); });
      charger(c);
    });
  }

  document.addEventListener('keydown', function (ev) {
    const tag = ev.target && ev.target.tagName;
    if (tag === 'SELECT' || tag === 'INPUT' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'f' || ev.key === 'F') { ev.preventDefault(); pleinEcranPage(); }
    else if (ev.key >= '1' && ev.key <= '4') { ev.preventDefault(); agrandir(Number(ev.key) - 1); }
    else if (ev.key === 'Escape' && zoom !== null) { agrandir(zoom); }
  });

  document.getElementById('sc-plein').addEventListener('click', pleinEcranPage);
  btnMicro.addEventListener('click', basculerMicro);
  document.getElementById('sc-reinit').addEventListener('click', function () {
    if (zoom !== null) agrandir(zoom);
    cellules.forEach(function (c, i) { c.type = DEFAUT[i]; charger(c); });
    ecrire();
  });

  /* Les outils de la page apparaissent au mouvement de la souris, puis s’effacent. */
  let repos = null;
  function bouge() {
    document.body.classList.add('sc-bouge'); document.body.classList.remove('sc-repos');
    clearTimeout(repos);
    repos = setTimeout(function () { document.body.classList.remove('sc-bouge'); if (document.fullscreenElement) document.body.classList.add('sc-repos'); }, 3500);
  }
  document.addEventListener('mousemove', bouge);

  /* Pilotage par l’onglet « Scène » de la page de commande (iframe) : pause quand l’onglet est masqué. */
  window.addEventListener('message', function (ev) {
    if (ev.origin !== location.origin || ev.source !== window.parent) return;
    const d = ev.data || {};
    if (d.tec !== 'scene') return;
    if (d.action === 'pause') { pauseGlobale = true; appliquerPauses(); }
    else if (d.action === 'reprendre') { pauseGlobale = false; appliquerPauses(); }
  });

  construire();
})();
