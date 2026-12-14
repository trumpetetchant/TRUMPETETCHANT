/**
 * midi-controle.js — Pilotage de l'interface par Web MIDI (Akai MPK Mini MK3 + Soundbrenner Stomp).
 * ------------------------------------------------------------------------------------------------
 * - Un SEUL onglet écoute le MIDI : celui où « MIDI actif » est coché (verrou localStorage
 *   `tec-midi-proprietaire` avec battement de cœur ; le dernier qui l'active prend la main).
 * - Les actions sont exécutées dans la fenêtre propriétaire et diffusées sur le BroadcastChannel
 *   `tec-commande` : toutes les pages ouvertes (iframes de la scène, fenêtres détachées…) les appliquent.
 * - Les « emplacements » (pads A/B, potards A/B, pédale) ont un réglage par défaut et un mode
 *   apprentissage ; le réglage est mémorisé dans localStorage `tec-midi-mapping`.
 * - Les potards n'ont pas de bank matérielle : leur bank = celle du dernier pad A/B utilisé.
 * Chargé aussi en Node pour les tests (aucun accès DOM hors navigateur).
 */
(function (global) {
  'use strict';

  const TEC = global.TEC = global.TEC || {};
  const DOM = typeof document !== 'undefined' && typeof window !== 'undefined';
  const STOCK_MAP = 'tec-midi-mapping';
  const STOCK_PARAMS = 'tec-midi-params';
  const STOCK_PROP = 'tec-midi-proprietaire';
  const STOCK_ACTIF = 'tec-midi-actif';
  const STOCK_MUET = 'tec-audio-muet';
  const STOCK_K1REL = 'tec-midi-k1-relatif';
  const STOCK_FEN = 'tec-midi-fenetres';
  const CANAL = 'tec-commande';

  /* ---------- Emplacements ---------- */
  const PADS_A = [['ouvrirRep', 'Bascule Répertoire / Live ↔ Parcours (1ers)'], ['backtrack', 'Bascule Backtrack / Mélodie'],
    ['boucle-', 'Intervalle / boucle / mesure préc.'], ['boucle+', 'Intervalle / boucle / mesure suiv.'],
    ['playstop', 'Lancer / arrêter'], ['muet', 'Muet'],
    ['parcours-', 'Tonalité / parcours / morceau préc.'], ['parcours+', 'Tonalité / parcours / morceau suiv.']];
  const PADS_B = [['ambiance+', 'Ambiance : collection MP4 suivante'], ['zoomPortee', 'Zoom portée 4 ↔ 2 mesures'],
    ['fenetre3', 'Détacher / fermer fenêtre 3'], ['fenetre4', 'Détacher / fermer fenêtre 4'],
    ['scene', 'Ouvrir / fermer la scène'], ['teinte0', 'Remise à zéro de la teinte (0°)'],
    ['fenetre1', 'Détacher / fermer fenêtre 1'], ['fenetre2', 'Détacher / fermer fenêtre 2']];
  const POTARDS = [['tempo', 'Tempo (60–180 BPM)'], ['sens', 'Sensibilité micro'],
    ['volume', 'Volume général'], ['teinte', 'Teinte globale (−180° à +180°)'],
    ['glow', 'Intensité du glow'], ['ambiance', 'Intensité de l’ambiance'],
    ['persist', 'Persistance des figures (0–10 s)'], ['eteint', 'Opacité des quartiers éteints']];
  const PEDALE = [['mesure+', 'FS1 gauche : mesure / parole suivante'], ['muet', 'FS2 centre : Mute'],
    ['mesure-', 'FS3 droite : mesure / parole précédente'], ['gel', 'FS4 : Freeze']];
  const INACTIFS = { reserve: true };

  const EMPLACEMENTS = [];
  PADS_A.forEach(function (a, i) { EMPLACEMENTS.push({ id: 'pA' + (i + 1), groupe: 'Pads bank A (vert)', lib: (i + 1) + ' · ' + a[1], action: a[0], type: 'bouton', bank: 'A' }); });
  PADS_B.forEach(function (a, i) { EMPLACEMENTS.push({ id: 'pB' + (i + 1), groupe: 'Pads bank B (rouge)', lib: (i + 1) + ' · ' + a[1], action: a[0], type: 'bouton', bank: 'B' }); });
  POTARDS.forEach(function (a, i) { EMPLACEMENTS.push({ id: 'kA' + (i + 1), groupe: 'Potards', lib: 'K' + (i + 1) + ' · ' + a[1], action: a[0], type: 'param', bank: null }); });
  PEDALE.forEach(function (a, i) { EMPLACEMENTS.push({ id: 'fs' + (i + 1), groupe: 'Pédale Stomp', lib: a[1], action: a[0], type: 'bouton', bank: null }); });
  const PAR_ID = {};
  EMPLACEMENTS.forEach(function (e) { PAR_ID[e.id] = e; });

  /* Réglage d'usine (MPK de Mathieu, Note On canal 10). Ordre des pads 1 à 8, noté explicitement. */
  const NOTES_A = [44, 45, 46, 47, 48, 49, 50, 51];   // bank A (vert), pads gravés 1 à 8
  const NOTES_B = [36, 37, 38, 39, 40, 41, 42, 43];   // bank B (rouge), pads gravés 1 à 8
  function defauts() {
    const m = {};
    for (let i = 0; i < 8; i++) {
      m['pA' + (i + 1)] = ['n:10:' + NOTES_A[i], 'c:10:' + (28 + i)];   // alias secondaire : mode CC du mini (vert)
      m['pB' + (i + 1)] = ['n:10:' + NOTES_B[i]];
      m['kA' + (i + 1)] = ['c:1:' + (70 + i)];
    }
    for (let i = 0; i < 4; i++) m['fs' + (i + 1)] = ['c:*:' + (80 + i)];
    return m;
  }

  /* ---------- État ---------- */
  const idPage = Math.random().toString(36).slice(2, 10);
  let mapping = defauts();
  let index = {};
  let bank = 'A';
  let apprend = null;
  let k1Relatif = false;
  try { k1Relatif = global.localStorage && global.localStorage.getItem(STOCK_K1REL) === '1'; } catch (e) { /* ignore */ }
  let suite = [];
  let actif = false;
  let acces = null;
  let canal = null;
  let battement = null;
  let dernierMsg = 'aucun message';
  const derniereFois = {};
  const attente = {};
  const journal = [];            // utilisé hors navigateur (tests)
  const params = TEC.params = TEC.params || {};
  const etat = { style: null, ambiance: 0, gel: false };
  let fonctionsUI = { maj: function () {} };

  function lire(cle) { try { return JSON.parse(global.localStorage.getItem(cle)); } catch (e) { return null; } }
  function ecrire(cle, v) { try { global.localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* quota / privé */ } }

  function chargerMapping() {
    mapping = defauts();
    const m = lire(STOCK_MAP);
    if (m && typeof m === 'object') Object.keys(m).forEach(function (k) { if (PAR_ID[k] && Array.isArray(m[k])) mapping[k] = m[k].filter(function (x) { return typeof x === 'string'; }); });
    reindexer();
  }
  function reindexer() {
    index = {};
    Object.keys(mapping).forEach(function (id) { (mapping[id] || []).forEach(function (k) { (index[k] = index[k] || []).push(id); }); });
  }
  function sauverMapping() { ecrire(STOCK_MAP, mapping); reindexer(); }

  /* ---------- Exécution locale d'une action (dans chaque page) ---------- */
  function estIndex() { return !!(TEC.afficherVue) && TEC.roleFenetre !== 'justesse'; }
  function estTop() { return DOM && window === window.top; }
  function $(s) { return DOM ? document.querySelector(s) : null; }
  function touche(k) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  }
  function regler(el, v01) {
    if (!el) return;
    const min = Number(el.min || 0), max = Number(el.max || 100), pas = Number(el.step || 1) || 1;
    let n = min + (max - min) * v01;
    n = Math.round((n - min) / pas) * pas + min;
    n = Math.max(min, Math.min(max, n));
    if (String(el.value) === String(n)) return;
    el.value = String(n);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function choisir(sel, valeur) {
    if (!sel || sel.value === valeur) return;
    sel.value = valeur;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function tempoDepuisCC(d2) {
    if (k1Relatif) {
      let delta = 0;
      if (d2 >= 1 && d2 <= 63) delta = d2;
      else if (d2 >= 65 && d2 <= 127) delta = -(128 - d2);
      const actuel = (typeof params.tempo === 'number' && params.tempo >= 60) ? params.tempo : 80;
      return Math.max(60, Math.min(180, actuel + delta));
    }
    return 60 + Math.round(d2 * 120 / 127);
  }
  function teinteDepuisCC(d2) {
    if (d2 === 63 || d2 === 64) return 0;
    return Math.max(-180, Math.min(180, Math.round(d2 * 360 / 127 - 180)));
  }
  function valeurParam(action, d2) {
    if (action === 'tempo') return tempoDepuisCC(d2);
    if (action === 'teinte') return teinteDepuisCC(d2);
    return d2 / 127;
  }

  function appliquerParam(nom, v, depuisStock) {
    params[nom] = v;
    if (!DOM) return;
    if (nom === 'tempo') {
      const bpm = Math.max(60, Math.min(180, Math.round(v)));
      params.tempo = bpm;
      ['#parcours-tempo', '#rep-tempo', '#js-tempo', '#rep-tempo-champ'].forEach(function (sel) {
        const el = $(sel);
        if (!el) return;
        if (String(el.value) === String(bpm)) return;
        el.value = String(bpm);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      const val = $('#parcours-tempo-val') || $('#js-tempo-val');
      if (val) val.textContent = String(bpm);
    } else if (nom === 'sens' && !depuisStock) { regler($('#rn-sens'), v); regler($('#amb-sens'), v); }
    else if (nom === 'persist') {
      params.persistMs = Math.max(0, Math.min(10000, (typeof v === 'number' && v <= 1 ? v * 10000 : v)));
    } else if (nom === 'volume') {
      if (TEC.Audio && TEC.Audio.setVolume) TEC.Audio.setVolume(v);
    } else if (nom === 'teinte') {
      const deg = Math.max(-180, Math.min(180, Math.round(v)));
      const conteneur = /\/(index\.html|scene\.html)?$/.test(location.pathname);
      if (!conteneur) document.documentElement.style.filter = deg === 0 ? '' : 'hue-rotate(' + deg + 'deg)';
    } else if (nom === 'ambiance' || nom === 'halo') {
      const halo = $('#amb-halo');
      if (halo) halo.style.opacity = String(v);
      if (nom === 'ambiance') document.querySelectorAll('.amb-video').forEach(function (el) { el.style.filter = 'brightness(' + (0.1 + 0.9 * v).toFixed(2) + ')'; });
    }
    try { global.dispatchEvent(new CustomEvent('tec-params', { detail: { nom: nom, valeur: v } })); } catch (e) { /* ignore */ }
  }

  function flash() {
    if (!DOM || !document.body || !document.body.animate) return;
    const i = params.flashInt == null ? 0.5 : params.flashInt;
    const b = (1 + 2.5 * i).toFixed(2);
    document.body.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(' + b + ')', offset: 0.15 }, { filter: 'brightness(1)' }],
      { duration: 450, easing: 'ease-out' });
  }

  function vueCourante() {
    if (TEC.etatVue) return TEC.etatVue();
    if (!DOM) return '';
    const b = document.querySelector('.vue-btn.actif');
    if (b && b.getAttribute('data-vue')) return b.getAttribute('data-vue');
    return ((location.hash || '').replace(/^#/, '').split('/')[0]) || '';
  }
  function cliquerCycle(sel, dir) {
    const boutons = Array.prototype.slice.call(document.querySelectorAll(sel));
    if (!boutons.length) return;
    let c = boutons.findIndex(function (b) { return b.classList.contains('actif'); });
    if (c < 0) c = 0;
    boutons[(c + dir + boutons.length) % boutons.length].click();
  }
  function changerMorceau(dir) {
    const data = TEC.RepertoireData && TEC.RepertoireData.morceaux;
    const h = (location.hash || '').replace(/^#/, '').split('/');
    if (data && data.length && (h[0] === 'repertoire' || h[0] === 'repertoire-plus' || vueCourante().indexOf('repertoire') === 0)) {
      const i = data.findIndex(function (m) { return m.id === h[1]; });
      const n = i < 0 ? (dir > 0 ? 0 : data.length - 1) : (i + dir + data.length) % data.length;
      location.hash = 'repertoire/' + data[n].id + (h[2] === 'plus' ? '/plus' : '');
      return;
    }
    cliquerCycle('[data-parcours-type]', dir);
  }
  function changerTonalite(dir) {
    if (estIndex()) touche(dir > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  function navParcours(dir) {
    if (vueCourante() === 'parcours') changerTonalite(dir);
    else changerMorceau(dir);
  }
  function navBoucle(dir) {
    const vue = vueCourante();
    if (vue === 'parcours') cliquerCycle('[data-parcours-type]', dir);
    else if (vue === 'repertoire' || vue === 'repertoire-plus') {
      if (TEC.UIRepertoire && TEC.UIRepertoire.allerABoucle) TEC.UIRepertoire.allerABoucle(dir);
      else touche(dir > 0 ? 'ArrowRight' : 'ArrowLeft');
    } else if (estIndex()) touche(dir > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  /* Références des fenêtres ouvertes par cette page (perdue au rechargement). */
  const refs = {};

  function signalerOuverture(nom, on) {
    if (!DOM || !nom) return;
    const o = lire(STOCK_FEN) || {};
    if (on) o[nom] = Date.now();
    else delete o[nom];
    ecrire(STOCK_FEN, o);
  }
  function connueOuverte(nom) {
    if (refs[nom] && !refs[nom].closed) return true;
    if (!DOM) return false;
    const o = lire(STOCK_FEN) || {};
    return !!(o[nom] && Date.now() - o[nom] < 4000);
  }
  /* Cherche une fenêtre déjà ouverte. N'est appelé que si un battement dit qu'elle existe,
     pour éviter de créer une fenêtre vide avec window.open('', nom). Si malgré tout on
     obtient about:blank, on la referme tout de suite. */
  function retrouverFenetre(nom, opts) {
    if (!DOM || !connueOuverte(nom)) return null;
    let w = null;
    try { w = window.open('', nom, opts || 'popup,width=1280,height=720'); } catch (e) { return null; }
    if (!w) return null;
    let existante = false;
    try { existante = !!(w.location.href && w.location.href !== 'about:blank'); } catch (e) { existante = true; }
    if (existante && !w.closed) return w;
    try { w.close(); } catch (e) { /* ignore */ }
    return null;
  }
  function fermerFenetreNom(nom, opts) {
    if (refs[nom] && !refs[nom].closed) {
      try { refs[nom].close(); } catch (e) { /* ignore */ }
      delete refs[nom];
      signalerOuverture(nom, false);
      return 'fermee';
    }
    const w = retrouverFenetre(nom, opts);
    if (w) {
      try { w.close(); } catch (e) { /* ignore */ }
      delete refs[nom];
      signalerOuverture(nom, false);
      return 'fermee';
    }
    if (connueOuverte(nom) && canal) {
      try { canal.postMessage({ tec: 'commande', action: 'fermerFenetre', valeur: nom, de: idPage }); } catch (e) { /* ignore */ }
      delete refs[nom];
      signalerOuverture(nom, false);
      return 'fermee';
    }
    return null;
  }

  /* Ouvre (ou réutilise) une fenêtre nommée sans la recharger si elle existe déjà, puis tente le premier plan. */
  function ouvrirFenetre(url, nom, opts) {
    let w = null;
    try { w = window.open('', nom, opts || 'popup,width=1280,height=720'); } catch (e) { w = null; }
    if (!w) return null;
    let existante = true;
    try { existante = !!w.location.href && w.location.href !== 'about:blank'; } catch (e) { existante = true; }
    if (!existante) { try { w.location.href = url; } catch (e) { /* ignore */ } }
    try { w.focus(); } catch (e) { /* ignore */ }
    if (w && !w.closed) refs[nom] = w;
    return w;
  }
  /* Ferme la fenêtre si elle est ouverte (réf. vivante, ou retrouvée, ou consigne à la fenêtre de se fermer), sinon l'ouvre. */
  function basculerFenetre(url, nom, opts) {
    if ((refs[nom] && !refs[nom].closed) || connueOuverte(nom)) {
      return fermerFenetreNom(nom, opts) || 'fermee';
    }
    if (!DOM) {
      refs[nom] = { closed: false, close: function () { this.closed = true; } };
      return 'ouverte';
    }
    const w = ouvrirFenetre(url, nom, opts);
    if (w && !w.closed) { refs[nom] = w; return 'ouverte'; }
    return 'bloquee';
  }
  TEC.ouvrirFenetre = ouvrirFenetre;
  TEC.basculerFenetre = basculerFenetre;

  function demarrerPresence() {
    if (!DOM || window !== window.top) return;
    const nom = window.name;
    if (!nom || nom.indexOf('tec-') !== 0) return;
    signalerOuverture(nom, true);
    const id = setInterval(function () { signalerOuverture(nom, true); }, 1500);
    window.addEventListener('pagehide', function () { clearInterval(id); signalerOuverture(nom, false); });
  }

  function playStop() {
    const l = $('#rep-lancer');
    const visible = function (el) { return !!(el && el.offsetParent !== null); };
    if (visible(l)) { (l.getAttribute('aria-pressed') === 'true' ? $('#rep-arreter') : l).click(); return; }
    const b = $('#btn-parcours-jouer');
    if (visible(b)) b.click();
  }

  function basculerBacktrack() {
    const bt = $('[data-lecture-mode="backtrack"]'), me = $('[data-lecture-mode="melodie"]');
    if (!bt || !me || bt.offsetParent === null) return;
    (bt.classList.contains('actif') ? me : bt).click();
  }

  function cibleBasculeOnglet(vue) {
    return (vue === 'repertoire' || vue === 'repertoire-plus') ? 'parcours' : 'repertoire';
  }
  function premiereTonalite() {
    const emp = TEC.Theorie && TEC.Theorie.EMPLACEMENTS_ROUE && TEC.Theorie.EMPLACEMENTS_ROUE[0];
    if (emp && emp.majeur) return emp.majeur;
    const el = DOM && document.querySelector('[data-tonalite]');
    return (el && el.getAttribute('data-tonalite')) || 'C';
  }
  function ouvrirRepertoire() {
    const data = TEC.RepertoireData && TEC.RepertoireData.morceaux;
    if (data && data.length) location.hash = 'repertoire/' + data[0].id;
    else if (TEC.afficherVue) TEC.afficherVue('repertoire');
  }
  function ouvrirParcoursPremier() {
    const ton = premiereTonalite();
    const instBtn = DOM && document.querySelector('[data-instrument].actif');
    const inst = (instBtn && instBtn.getAttribute('data-instrument')) || 'trompette-c';
    if (DOM) location.hash = 'parcours/' + ton + '/2nds/aller/' + inst;
    else if (TEC.afficherVue) TEC.afficherVue('parcours');
  }
  function ouvrirRepOuParcours() {
    if (cibleBasculeOnglet(vueCourante()) === 'parcours') ouvrirParcoursPremier();
    else ouvrirRepertoire();
  }

  const LOCAL = {
    playstop: function () { if (estIndex()) playStop(); },
    backtrack: function () { if (estIndex()) basculerBacktrack(); },
    ouvrirRep: function () { if (estIndex()) ouvrirRepOuParcours(); },
    scene: function () { /* géré dans declencher via basculerFenetre */ },
    fermerFenetre: function (nom) {
      if (window.name === nom) { signalerOuverture(nom, false); try { window.close(); } catch (e) { /* ignore */ } }
    },
    premierPlan: function (nom) {
      if (nom === 'principale') { if (estTop() && estIndex()) window.focus(); }
      else if (window.name === nom) window.focus();
    },
    muet: function (v) {
      try { global.localStorage.setItem(STOCK_MUET, v ? '1' : '0'); } catch (e) { /* ignore */ }
      if (TEC.Audio && TEC.Audio.setMuet) TEC.Audio.setMuet(!!v);
    },
    figure: function () { if ($('#rn-micro')) touche('t'); },
    efface: function () { if ($('#rn-micro')) touche('x'); },
    'mesure+': function () { if (estIndex()) touche('ArrowRight'); },
    'mesure-': function () { if (estIndex()) touche('ArrowLeft'); },
    fenetre: function (n) { if ($('#sc-grille')) touche(String(n)); },
    plein: function () {
      if (estTop() && !estIndex() && ($('#rn-micro') || $('#amb-micro') || $('#sc-grille') || $('#gr-source'))) touche('f');
    },
    style: function (v) { choisir($('#rn-police'), v); },
    ambiance: function (n) {
      const s = $('#amb-serie');
      if (s && s.options.length) { const o = s.options[((n % s.options.length) + s.options.length) % s.options.length]; choisir(s, o.value); }
    },
    parcours: function (dir) { if (estIndex()) navParcours(dir); },
    boucle: function (dir) { if (estIndex()) navBoucle(dir); },
    flash: flash,
    gel: function (v) { TEC.gel = !!v; }
  };

  function executer(action, valeur) {
    if (!DOM) { journal.push({ action: action, valeur: valeur }); return; }
    try {
      if (action === 'param') appliquerParam(valeur.nom, valeur.v);
      else if (LOCAL[action]) LOCAL[action](valeur);
    } catch (e) { if (global.console) console.warn('[MIDI] action', action, e); }
  }

  /* ---------- Propriétaire : calcule, diffuse et exécute ---------- */
  function diffuser(action, valeur, localSeul) {
    try { if (canal && !localSeul) canal.postMessage({ tec: 'commande', action: action, valeur: valeur, de: idPage }); } catch (e) { /* ignore */ }
    executer(action, valeur);
  }

  function declencher(emp) {
    const a = emp.action;
    let m = '';
    if (a === 'muet') { const v = !(lire(STOCK_MUET) === 1 || (global.localStorage && global.localStorage.getItem(STOCK_MUET) === '1')); diffuser('muet', v); m = v ? 'son coupé' : 'son rétabli'; }
    else if (a === 'figure' || a === 'efface' || a === 'plein' || a === 'flash' || a === 'playstop' || a === 'backtrack' || a === 'ouvrirRep') { diffuser(a, null); }
    else if (a === 'reserve') { m = 'réservé'; }
    else if (a === 'teinte0') { envoyerParam('teinte', 0); m = 'teinte 0°'; }
    else if (a === 'scene') {
      const r = basculerFenetre('scene.html', 'tec-scene', 'popup,width=1920,height=1080');
      if (!DOM) journal.push({ action: 'scene', valeur: r });
      if (r === 'ouverte') { diffuser('premierPlan', 'tec-scene'); m = 'scène ouverte'; }
      else m = r === 'fermee' ? 'scène fermée' : 'popup bloquée';
    }
    else if (a === 'principale') {
      diffuser('premierPlan', 'principale');
      try { if (window.opener && !window.opener.closed) window.opener.focus(); } catch (e) { /* ignore */ }
    }
    else if (a === 'zoomPortee') {
      etat.parLigne = (etat.parLigne || params.parLigne || 4) === 4 ? 2 : 4;
      const st = lire(STOCK_PARAMS) || {}; st.parLigne = etat.parLigne; ecrire(STOCK_PARAMS, st);
      diffuser('param', { nom: 'parLigne', v: etat.parLigne }); m = etat.parLigne + ' mesures par ligne';
    }
    else if (a === 'mesure+' || a === 'mesure-') diffuser(a, null);
    else if (a === 'boucle+') diffuser('boucle', 1);
    else if (a === 'boucle-') diffuser('boucle', -1);
    else if (a.indexOf('fenetre') === 0) diffuser('fenetre', Number(a.slice(7)));
    else if (a === 'gel') { etat.gel = !etat.gel; diffuser('gel', etat.gel); m = etat.gel ? 'figure gelée' : 'figure dégelée'; }
    else if (a === 'style') {
      if (!etat.style) { const s = DOM && $('#rn-police'); etat.style = (s && s.value) || (global.localStorage && global.localStorage.getItem('tec-midi-style')) || 'neon'; }
      etat.style = etat.style === 'matrix' ? 'neon' : 'matrix';
      try { global.localStorage.setItem('tec-midi-style', etat.style); } catch (e) { /* ignore */ }
      diffuser('style', etat.style); m = etat.style;
    } else if (a === 'ambiance+') {
      if (DOM && $('#amb-serie') && !etat.ambianceInit) { etat.ambiance = $('#amb-serie').selectedIndex; etat.ambianceInit = true; }
      etat.ambiance += 1; diffuser('ambiance', etat.ambiance);
    } else if (a === 'parcours+') diffuser('parcours', 1);
    else if (a === 'parcours-') diffuser('parcours', -1);
    return m;
  }

  const dernierEnvoi = {};
  function envoyerParam(nom, v) {
    params[nom] = v;
    const p = lire(STOCK_PARAMS) || {}; p[nom] = v; ecrire(STOCK_PARAMS, p);
    const maint = Date.now();
    if (attente[nom]) { attente[nom].v = v; return; }
    if (maint - (dernierEnvoi[nom] || 0) >= 40) { dernierEnvoi[nom] = maint; diffuser('param', { nom: nom, v: v }); return; }
    attente[nom] = { v: v };                                   // trop rapproché : la dernière valeur part en différé
    setTimeout(function () {
      const x = attente[nom]; delete attente[nom];
      dernierEnvoi[nom] = Date.now();
      if (x) diffuser('param', { nom: nom, v: x.v });
    }, 40);
  }

  /* ---------- Réception MIDI ---------- */
  function cleDe(type, canalMidi, num) { return type + ':' + canalMidi + ':' + num; }
  function trouver(type, ch, num) {
    return (index[cleDe(type, ch, num)] || []).concat(index[cleDe(type, '*', num)] || []);
  }
  function decrire(type, ch, num, val) {
    return (type === 'n' ? 'Note On' : 'CC') + ' ch' + ch + ' #' + num + ' = ' + val;
  }

  function apprendre(type, ch, num) {
    const emp = PAR_ID[apprend];
    const cle = cleDe(type, ch, num);
    if (!emp) { apprend = null; return; }
    if (emp.type === 'param' && type !== 'c') return;          // un potard doit envoyer un CC
    const ancien = (mapping[emp.id] || [])[0];
    Object.keys(mapping).forEach(function (id) {
      const e = PAR_ID[id];
      const frere = emp.type === 'param' && e.type === 'param' && e.id.slice(2) === emp.id.slice(2);
      if (id !== emp.id && !frere) mapping[id] = (mapping[id] || []).filter(function (k) { return k !== cle; });
    });
    mapping[emp.id] = [cle];
    if (emp.type === 'param') {
      const frere = (emp.id[1] === 'A' ? 'kB' : 'kA') + emp.id.slice(2);
      if (PAR_ID[frere] && ancien && (mapping[frere] || [])[0] === ancien) mapping[frere] = [cle];
    }
    sauverMapping();
    apprend = suite.length ? suite.shift() : null;
    dernierMsg = 'appris : ' + emp.lib + ' ← ' + decrire(type, ch, num, '') + (apprend ? ' — maintenant : ' + PAR_ID[apprend].groupe + ' ' + PAR_ID[apprend].lib : '');
    fonctionsUI.maj();
  }

  /* ---------- Clavier du MPK : choix de la tonalité dans Parcours (TRU-27) ---------- */
  const PC_CLAVIER = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const REBOND_CLAVIER_MS = 150;
  let derniereToucheClavier = 0;

  function pcDe(nom) {
    const Th = global.TEC.Theorie;
    if (Th && Th.pitchClass) { try { return Th.pitchClass(nom); } catch (e) { /* suite */ } }
    const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[String(nom).charAt(0)];
    let pc = base;
    for (let i = 1; i < String(nom).length; i++) { if (nom[i] === '#') pc++; else if (nom[i] === 'b') pc--; }
    return ((pc % 12) + 12) % 12;
  }

  /**
   * Note MIDI → tonalité de même classe de hauteur que la touche, dans le mode de la tonalité courante.
   * Enharmonies : on garde l'orthographe de la tonalité courante si elle correspond (Sol♭ reste Sol♭),
   * sinon l'orthographe principale de la roue (Fa♯ en majeur, etc.). Renvoie null si rien ne correspond.
   */
  function tonalitePourNote(note, idCourant) {
    const Th = global.TEC.Theorie;
    if (!Th || !Th.TONALITES) return null;
    const T = Th.TONALITES;
    const courant = T[idCourant] || T.C;
    if (!courant) return null;
    const pc = ((note % 12) + 12) % 12;
    const cands = Object.keys(T).map(function (k) { return T[k]; })
      .filter(function (t) { return t.mode === courant.mode && pcDe(t.tonique) === pc; });
    if (!cands.length) return null;
    let choisi = cands.filter(function (t) { return t.id === courant.id; })[0];
    if (!choisi && cands.length > 1) {
      /* Orthographe principale de la roue (celle qu'atteignent les pads 7/8). */
      const roue = Th.EMPLACEMENTS_ROUE || [];
      const principal = roue.map(function (e) { return courant.mode === 'majeur' ? e.majeur : e.mineur; });
      choisi = cands.filter(function (t) { return principal.indexOf(t.id) >= 0; })[0];
    }
    if (!choisi) choisi = cands[0];
    return {
      id: choisi.id,
      touche: PC_CLAVIER[pc],
      enharmonie: cands.length > 1,
      orthographeDifferente: choisi.tonique !== PC_CLAVIER[pc]
    };
  }

  function clavierTonalite(ch, note) {
    if (!estIndex()) return false;
    if (vueCourante() !== 'parcours') return false;
    const maint = Date.now();
    if (maint - derniereToucheClavier < REBOND_CLAVIER_MS) { dernierMsg = 'Note ' + note + ' : anti-rebond'; return true; }
    derniereToucheClavier = maint;
    const UI = global.TEC.UIParcours;
    if (!UI || !UI.tonaliteDepuisClavier) return false;
    const r = UI.tonaliteDepuisClavier(note);
    dernierMsg = 'Clavier note ' + note + ' → ' + (r && r.message ? r.message : 'tonalité inchangée');
    fonctionsUI.maj();
    return true;
  }

  function traiter(octets) {
    if (!actif || !octets || octets.length < 2) return;
    const st = octets[0] & 0xf0;
    const ch = (octets[0] & 0x0f) + 1;
    const d1 = octets[1], d2 = octets.length > 2 ? octets[2] : 0;
    let type = null;
    if (st === 0x90 && d2 > 0) type = 'n';
    else if (st === 0xb0) type = 'c';
    else return;
    if (apprend) {
      const emp = PAR_ID[apprend];
      if (type === 'c' && emp && emp.type === 'bouton' && d2 === 0) return;
      apprendre(type, ch, d1);
      return;
    }
    /* Touches du clavier (Note On hors canal 10) : tonalité dans Parcours, seulement si la note n'est pas déjà associée. */
    if (type === 'n' && ch !== 10 && !trouver('n', ch, d1).length) {
      if (clavierTonalite(ch, d1)) return;
    }
    const ids = trouver(type, ch, d1);
    if (!ids.length) { dernierMsg = decrire(type, ch, d1, d2) + ' → (non associé)'; fonctionsUI.maj(); return; }
    let cibles = ids.map(function (i) { return PAR_ID[i]; });
    const params_ = cibles.filter(function (e) { return e.type === 'param'; });
    if (params_.length) {
      const pb = params_.filter(function (e) { return !e.bank; })[0] || params_.filter(function (e) { return e.bank === bank; })[0] || params_[0];
      if (pb.action === 'reserve') {
        dernierMsg = decrire(type, ch, d1, d2) + ' → ' + pb.lib + ' (bank ' + bank + ', sans action)';
        fonctionsUI.maj();
        return;
      }
      envoyerParam(pb.action, valeurParam(pb.action, d2));
      dernierMsg = decrire(type, ch, d1, d2) + ' → ' + pb.lib + ' (bank ' + bank + ')';
      fonctionsUI.maj();
      return;
    }
    if (type === 'c' && d2 === 0) return;                      // relâchement de pédale
    const emp = cibles[0];
    const cleD = cleDe(type, ch, d1);
    const maint = Date.now();
    if (derniereFois[cleD] && maint - derniereFois[cleD] < 120) return;
    derniereFois[cleD] = maint;
    if (emp.bank) bank = emp.bank;
    const info = declencher(emp);
    dernierMsg = decrire(type, ch, d1, d2) + ' → ' + emp.lib + (info ? ' (' + info + ')' : '');
    fonctionsUI.maj();
  }

  /* ---------- Accès Web MIDI ---------- */
  function lierEntrees() {
    if (!acces) return;
    acces.inputs.forEach(function (inp) { inp.onmidimessage = function (ev) { traiter(ev.data); }; });
    fonctionsUI.maj();
  }
  function noms() {
    const n = [];
    if (acces) acces.inputs.forEach(function (i) { n.push((i.name || i.id) + (i.state === 'connected' ? '' : ' (déconnecté)')); });
    return n;
  }

  function proprietaireFrais() {
    const p = lire(STOCK_PROP);
    return p && p.id !== idPage && Date.now() - p.t < 5000 ? p : null;
  }
  function battre() {
    const p = lire(STOCK_PROP);
    if (p && p.id !== idPage && Date.now() - p.t < 5000) { arreterMidi('MIDI repris par une autre fenêtre'); return; }
    ecrire(STOCK_PROP, { id: idPage, t: Date.now() });
  }

  function demarrerMidi() {
    if (!global.navigator || !global.navigator.requestMIDIAccess) { dernierMsg = 'Web MIDI indisponible (utilise Chrome ou Edge, en https)'; fonctionsUI.maj(); return Promise.resolve(false); }
    return global.navigator.requestMIDIAccess({ sysex: false }).then(function (a) {
      acces = a; actif = true;
      a.onstatechange = function () { lierEntrees(); };
      ecrire(STOCK_PROP, { id: idPage, t: Date.now() });
      ecrire(STOCK_ACTIF, 1);
      clearInterval(battement); battement = setInterval(battre, 1500);
      dernierMsg = 'MIDI actif, en attente de messages';
      lierEntrees();
      return true;
    }).catch(function (e) {
      actif = false; dernierMsg = 'MIDI refusé : ' + (e && e.message ? e.message : e); fonctionsUI.maj(); return false;
    });
  }
  function arreterMidi(msg) {
    actif = false; apprend = null;
    clearInterval(battement); battement = null;
    if (acces) { acces.inputs.forEach(function (i) { i.onmidimessage = null; }); acces.onstatechange = null; }
    const p = lire(STOCK_PROP);
    if (p && p.id === idPage) { try { global.localStorage.removeItem(STOCK_PROP); } catch (e) { /* ignore */ } }
    if (!msg) ecrire(STOCK_ACTIF, 0);
    dernierMsg = msg || 'MIDI désactivé';
    fonctionsUI.maj();
  }

  /* ---------- Panneau ---------- */
  const CSS = '.tm-bouton{position:fixed;left:8px;bottom:8px;z-index:99999;font:bold 15px/1 system-ui,sans-serif;color:#7ff;background:rgba(0,0,0,.55);' +
    'border:1px solid rgba(100,255,255,.45);border-radius:14px;padding:8px 14px;cursor:pointer;opacity:.9;transition:opacity .2s;text-shadow:0 0 6px #0ff}' +
    '.tm-bouton:hover,.tm-bouton.tm-on{opacity:1}.tm-bouton.tm-actif{color:#fa6;border-color:#fa6;text-shadow:0 0 6px #f80}' +
    '.tm-panneau{position:fixed;left:8px;bottom:40px;z-index:99999;width:min(380px,92vw);max-height:78vh;overflow:auto;background:rgba(5,5,12,.94);' +
    'color:#cfe;font:12px/1.4 system-ui,sans-serif;border:1px solid rgba(100,255,255,.5);border-radius:10px;padding:10px;box-shadow:0 0 18px rgba(0,255,255,.25)}' +
    '.tm-panneau h3{margin:0 0 6px;font-size:13px;color:#7ff;text-shadow:0 0 6px #0ff}.tm-panneau button{font:inherit;color:#7ff;background:#0a1418;border:1px solid #377;border-radius:6px;padding:2px 7px;cursor:pointer}' +
    '.tm-panneau button:hover{border-color:#7ff}.tm-ligne{display:flex;gap:6px;align-items:center;justify-content:space-between;margin:2px 0}' +
    '.tm-bank{font-weight:700;color:#fa6}.tm-dernier{margin:6px 0;padding:4px 6px;background:#0a1014;border-radius:6px;color:#9fc;word-break:break-word}' +
    '.tm-panneau details{margin:4px 0}.tm-panneau summary{cursor:pointer;color:#7ff}.tm-cle{color:#89a;font-size:11px}.tm-app{border-color:#fa6!important;color:#fa6!important}';

  function cleLisible(k) { return k ? k.replace(/^n:/, 'Note ').replace(/^c:/, 'CC ').replace(':*:', ' tout canal #').replace(/:(\d+):/, ' ch$1 #') : '—'; }

  function construirePanneau() {
    const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tm-bouton'; btn.textContent = '🎹 MIDI';
    btn.title = 'Contrôle MIDI (MPK Mini + Stomp)';
    const pan = document.createElement('div'); pan.className = 'tm-panneau'; pan.hidden = true;
    document.body.appendChild(btn); document.body.appendChild(pan);

    const tete = document.createElement('div');
    tete.innerHTML = '<h3>Contrôle MIDI</h3>';
    const ligneActif = document.createElement('label'); ligneActif.className = 'tm-ligne';
    const cb = document.createElement('input'); cb.type = 'checkbox';
    const lbl = document.createElement('span'); lbl.textContent = 'MIDI actif (cette fenêtre écoute)';
    const gauche = document.createElement('span'); gauche.append(cb, ' ', lbl);
    const bankEl = document.createElement('span'); bankEl.className = 'tm-bank';
    ligneActif.append(gauche, bankEl);
    bankEl.style.cursor = 'pointer'; bankEl.title = 'Cliquer pour basculer bank A / B (le bouton de bank du MPK n\'envoie aucun message MIDI)';
    bankEl.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); bank = bank === 'A' ? 'B' : 'A'; majUI(); });
    const appareils = document.createElement('div'); appareils.className = 'tm-cle';
    const dernier = document.createElement('div'); dernier.className = 'tm-dernier';
    const outils = document.createElement('div'); outils.className = 'tm-ligne';
    const bReinit = document.createElement('button'); bReinit.textContent = 'Réinitialiser';
    const bExp = document.createElement('button'); bExp.textContent = 'Exporter';
    const bImp = document.createElement('button'); bImp.textContent = 'Importer';
    const bSuite = document.createElement('button'); bSuite.textContent = 'Apprendre les 16 pads';
    bSuite.title = 'Pads 1 à 8 en bank A (vert), puis pads 1 à 8 en bank B (rouge), dans l\'ordre';
    outils.append(bSuite, bReinit, bExp, bImp);
    bSuite.addEventListener('click', function (ev) {
      ev.preventDefault();
      const lancer = function () {
        suite = []; for (let i = 1; i <= 8; i++) suite.push('pA' + i); for (let i = 1; i <= 8; i++) suite.push('pB' + i);
        apprend = suite.shift();
        dernierMsg = 'Frappe dans l\'ordre : pads 1 à 8 en vert (A), puis passe en rouge et pads 1 à 8 (B). Maintenant : Pads bank A 1';
        majUI();
      };
      if (!actif) demarrerMidi().then(lancer); else lancer();
    });
    const liste = document.createElement('div');
    const aide = document.createElement('p'); aide.className = 'tm-cle';
    aide.textContent = 'Apprentissage : clique « Apprendre » sur une ligne, puis touche le pad, le potard ou la pédale.';
    const aideClavier = document.createElement('p'); aideClavier.className = 'tm-cle';
    aideClavier.textContent = 'Clavier (touches piano, hors canal 10) : dans l’onglet Parcours, une touche choisit la tonalité de même nom (Do → Do, toute octave), en gardant le mode majeur/mineur et l’exercice. Pendant la lecture, le changement s’applique à l’étape suivante, sans arrêt. Hors Parcours, les touches ne font rien.';
    pan.appendChild(aideClavier);
    const ligneK1 = document.createElement('label'); ligneK1.className = 'tm-ligne';
    const cbK1 = document.createElement('input'); cbK1.type = 'checkbox'; cbK1.checked = k1Relatif;
    const lblK1 = document.createElement('span'); lblK1.textContent = 'K1 en mode relatif (crans)';
    ligneK1.title = 'En relatif Akai : 1–63 = +n BPM, 65–127 = −n BPM, crans de 1, borné 60–180.';
    ligneK1.append(cbK1, ' ', lblK1);
    cbK1.addEventListener('change', function () {
      k1Relatif = cbK1.checked;
      try { global.localStorage.setItem(STOCK_K1REL, k1Relatif ? '1' : '0'); } catch (e) { /* ignore */ }
    });
    const etatParams = document.createElement('div'); etatParams.className = 'tm-cle';
    pan.append(tete, ligneActif, ligneK1, etatParams, appareils, dernier, outils, aide, liste);

    const groupes = {};
    EMPLACEMENTS.forEach(function (e) {
      if (!groupes[e.groupe]) {
        const d = document.createElement('details'); const s = document.createElement('summary'); s.textContent = e.groupe;
        d.appendChild(s); liste.appendChild(d); groupes[e.groupe] = d;
      }
      const l = document.createElement('div'); l.className = 'tm-ligne'; l.dataset.id = e.id;
      const t = document.createElement('span'); t.innerHTML = '<span></span> <span class="tm-cle"></span>';
      t.firstChild.textContent = e.lib + (INACTIFS[e.action] ? ' (inactif)' : '');
      const b = document.createElement('button'); b.textContent = 'Apprendre';
      b.addEventListener('click', function () {
        if (!actif) { demarrerMidi().then(function () { apprend = e.id; majUI(); }); return; }
        apprend = apprend === e.id ? null : e.id; majUI();
      });
      l.append(t, b); groupes[e.groupe].appendChild(l);
    });

    function majUI() {
      cb.checked = actif; btn.classList.toggle('tm-actif', actif);
      bankEl.textContent = actif ? 'Bank ' + bank + ' ⇄' : '';
      btn.textContent = actif ? '🎹 MIDI · ' + bank : '🎹 MIDI';
      const n = noms();
      appareils.textContent = actif ? (n.length ? 'Appareils : ' + n.join(' · ') : 'Aucun appareil MIDI détecté') : 'MIDI inactif';
      const bpmAff = (typeof params.tempo === 'number' && params.tempo >= 60) ? Math.round(params.tempo)
        : (function () { const el = $('#parcours-tempo') || $('#rep-tempo') || $('#js-tempo'); return el ? el.value : '—'; })();
      const degAff = (typeof params.teinte === 'number') ? Math.round(params.teinte) : 0;
      etatParams.textContent = 'Tempo visé : ' + bpmAff + ' BPM  ·  Teinte : ' + (degAff > 0 ? '+' : '') + degAff + '°';
      dernier.textContent = apprend ? '… appuie sur le contrôle à associer à « ' + PAR_ID[apprend].lib + ' »' : 'Dernier : ' + dernierMsg;
      liste.querySelectorAll('[data-id]').forEach(function (l) {
        const e = PAR_ID[l.dataset.id];
        l.querySelector('.tm-cle').textContent = cleLisible((mapping[e.id] || [])[0]);
        const b = l.querySelector('button'); b.classList.toggle('tm-app', apprend === e.id);
        b.textContent = apprend === e.id ? 'Annuler' : 'Apprendre';
      });
    }
    fonctionsUI.maj = majUI;
    btn.addEventListener('click', function () { pan.hidden = !pan.hidden; btn.classList.toggle('tm-on', !pan.hidden); majUI(); });
    cb.addEventListener('change', function () { if (cb.checked) demarrerMidi().then(majUI); else arreterMidi(); });
    bReinit.addEventListener('click', function () { suite = []; try { global.localStorage.removeItem(STOCK_MAP); } catch (e) { /* ignore */ } chargerMapping(); apprend = null; majUI(); });
    bExp.addEventListener('click', function () { global.prompt('Copie ce JSON (mapping MIDI) :', JSON.stringify(mapping)); });
    bImp.addEventListener('click', function () {
      const t = global.prompt('Colle le JSON du mapping MIDI :');
      if (!t) return;
      try { const o = JSON.parse(t); ecrire(STOCK_MAP, o); chargerMapping(); majUI(); } catch (e) { dernierMsg = 'JSON invalide'; majUI(); }
    });
    document.addEventListener('fullscreenchange', function () { const f = !!document.fullscreenElement; btn.hidden = f; if (f) pan.hidden = true; });
    window.addEventListener('pagehide', function () { const p = lire(STOCK_PROP); if (p && p.id === idPage) { try { global.localStorage.removeItem(STOCK_PROP); } catch (e) { /* ignore */ } } });
    majUI();

    /* reprise automatique si l'autorisation est déjà accordée et si personne d'autre n'écoute */
    if (lire(STOCK_ACTIF) === 1 && !proprietaireFrais() && global.navigator.permissions && global.navigator.permissions.query) {
      global.navigator.permissions.query({ name: 'midi' }).then(function (r) { if (r.state === 'granted') demarrerMidi().then(majUI); }).catch(function () {});
    }
  }

  /* ---------- Initialisation ---------- */
  chargerMapping();
  if (DOM) {
    try { if (typeof BroadcastChannel !== 'undefined') canal = new BroadcastChannel(CANAL); } catch (e) { canal = null; }
    if (canal) canal.onmessage = function (ev) {
      const d = ev.data;
      if (d && d.tec === 'commande' && d.de !== idPage) executer(d.action, d.valeur);
    };
    const stock = lire(STOCK_PARAMS);
    if (stock) Object.keys(stock).forEach(function (k) { params[k] = stock[k]; });
    const appliquerStock = function () {
      Object.keys(params).forEach(function (k) { if (typeof params[k] === 'number') appliquerParam(k, params[k], true); });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', appliquerStock); else appliquerStock();
    window.addEventListener('load', appliquerStock);
    demarrerPresence();
    if (window === window.top) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', construirePanneau); else construirePanneau();
    }
  }

  TEC.MidiControle = {
    traiter: traiter, tonalitePourNote: tonalitePourNote, defauts: defauts, EMPLACEMENTS: EMPLACEMENTS, basculerFenetre: basculerFenetre, cibleBasculeOnglet: cibleBasculeOnglet,
    tempoDepuisCC: tempoDepuisCC, teinteDepuisCC: teinteDepuisCC,
    _test: {
      journal: journal, params: params, activer: function () { actif = true; }, getBank: function () { return bank; },
      setK1Relatif: function (v) { k1Relatif = !!v; },
      setCanal: function (c) { canal = c; }, tonalitePourNote: tonalitePourNote, apprendre: function (id) { apprend = id; }, getMapping: function () { return mapping; },
      reset: function () { mapping = defauts(); reindexer(); bank = 'A'; apprend = null; Object.keys(derniereFois).forEach(function (k) { delete derniereFois[k]; }); Object.keys(refs).forEach(function (k) { delete refs[k]; }); },
      derniereMsg: function () { return dernierMsg; }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = TEC.MidiControle;
})(typeof globalThis !== 'undefined' ? globalThis : this);
