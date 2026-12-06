/**
 * roue-neon.js — Onglet / fenêtre « Roue néon »
 * ------------------------------------------------------------
 * Roue des quintes en enseigne de bar : tubes néon un peu abîmés, fond mur sombre,
 * écritures en police d’enseigne (ou Matrix). La case de l’accord s’allume.
 *
 * Traits entre les cases, couleur de la tonalité du parcours / du morceau :
 *  - persistance en NOMBRE d’accords (les N derniers liens restent visibles) ;
 *  - un lien repris est plus lumineux et plus épais ;
 *  - le trait suit le son (volume, justesse, attaque) ; sans micro, valeur de base.
 *
 * « Figure complète » (bouton ou touche T) : toute la grille d’accords du morceau
 * ou du parcours, en néon atténué, sous le tracé live.
 *
 * Source : BroadcastChannel « tec-projection » (lecture seule) ou tonalité manuelle.
 * Micro : micro-analyse.js. Aucun envoi réseau.
 */
(function (global) {
  'use strict';

  const TEC = global.TEC = global.TEC || {};
  const NOM_CANAL = 'tec-projection';
  const STOCK = 'tec-roue-neon';
  const STOCK_AMBIANCE = 'tec-ambiance';
  const STOCK_JUSTESSE = 'tec-justesse';
  const NOMS = ['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const LUM_ETEINT = 0.07;
  const MAX_LIENS = 80;
  const PERSIST_DEFAUT = 8;
  const PERSIST_MS_PAR_ACCORD = 2000; /* 8 accords · 16 s : entre les 8 s de la V1 et la fenêtre longue de la V2 */
  const FATIGUES = [3, 8, 16, 21];
  const clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };

  /* ---------- Fonctions pures (testables sous Node) ---------- */

  function hachage(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function indexQuinteDePc(pc) {
    const p = ((pc % 12) + 12) % 12;
    for (let i = 0; i < 12; i++) if ((7 * i) % 12 === p) return i;
    return 0;
  }

  /** Case 0–23 : anneau 0 = majeurs (extérieur), 1 = mineurs (sous la relative). */
  function caseDeAccord(pc, mineur) {
    return mineur ? 12 + indexQuinteDePc(pc + 3) : indexQuinteDePc(pc);
  }

  function angleDePosition(k) {
    return (-90 + 30 * k) * Math.PI / 180;
  }

  function dureePersistMs(persistN) {
    return Math.max(1, persistN || PERSIST_DEFAUT) * PERSIST_MS_PAR_ACCORD;
  }
  function persistMsCourant() {
    if (TEC.params && TEC.params.persistMs != null) return TEC.params.persistMs;
    return dureePersistMs(persistN);
  }
  function persistNCourant() {
    return (TEC.params && TEC.params.persistMs != null) ? MAX_LIENS : persistN;
  }

  /**
   * Énergie d’un lien : le plus restrictif entre l’âge en nombre de changements
   * et l’âge en durée. 0 une fois sorti de l’une des deux fenêtres.
   */
  function energieLien(lien, generation, persistN, maintenant, persistMs) {
    const n = Math.max(1, persistN || PERSIST_DEFAUT);
    const ms = persistMs != null ? persistMs : dureePersistMs(n);
    const ageN = generation - lien.gen;
    if (ageN < 0 || ageN >= n) return 0;
    const eN = 1 - ageN / n;
    let eT = 1;
    if (maintenant != null && lien.t0 != null) {
      const ageT = maintenant - lien.t0;
      if (ageT >= ms) return 0;
      if (ageT > 0) eT = 1 - ageT / ms;
    }
    const e = Math.min(eN, eT);
    return e * Math.min(2.2, 0.85 + 0.35 * ((lien.n || 1) - 1));
  }

  function ajouterLien(liens, a, b, generation, persistN, teinte, t, persistMs) {
    if (a === b || a == null || b == null) return null;
    const cle = a < b ? a + '-' + b : b + '-' + a;
    let l = null;
    for (let i = 0; i < liens.length; i++) if (liens[i].cle === cle) { l = liens[i]; break; }
    if (l) {
      l.gen = generation; l.n = (l.n || 1) + 1; l.teinte = teinte; l.a = a; l.b = b;
      if (t != null) l.t0 = t;
    } else {
      l = { cle: cle, a: a, b: b, gen: generation, t0: t || 0, n: 1, teinte: teinte, phase: hachage(a * 13 + b * 7) * 6.28 };
      liens.push(l);
    }
    /* On ne garde que les liens encore dans la fenêtre, plus une petite marge. */
    const restants = [];
    for (let i = 0; i < liens.length; i++) {
      if (liens[i] === l || energieLien(liens[i], generation, persistN, t, persistMs) > 0) restants.push(liens[i]);
    }
    if (restants.length > MAX_LIENS) restants.splice(0, restants.length - MAX_LIENS);
    liens.length = 0;
    for (let i = 0; i < restants.length; i++) liens.push(restants[i]);
    return l;
  }

  /** Enchaînements d’une grille : liens { a, b, n, teinte }, n = nombre de passages. */
  function liensDepuisFigure(seq, teinte) {
    const map = {};
    const liste = [];
    let prev = null;
    (seq || []).forEach(function (acc) {
      if (!acc || acc.pc == null) return;
      const c = caseDeAccord(acc.pc, acc.mineur);
      if (prev != null && c !== prev) {
        const cle = c < prev ? c + '-' + prev : prev + '-' + c;
        if (map[cle]) map[cle].n++;
        else {
          map[cle] = { cle: cle, a: prev, b: c, n: 1, teinte: teinte, gen: 0 };
          liste.push(map[cle]);
        }
      }
      prev = c;
    });
    return liste;
  }

  /** Compacte une liste d’accords en ne gardant que les changements. */
  function compacterFigure(seq) {
    const out = [];
    (seq || []).forEach(function (a) {
      if (!a || a.pc == null) return;
      const last = out[out.length - 1];
      if (!last || last.pc !== a.pc || !!last.mineur !== !!a.mineur) out.push({ pc: a.pc, mineur: !!a.mineur });
    });
    return out;
  }

  const RoueNeon = {
    caseDeAccord: caseDeAccord, angleDePosition: angleDePosition, hachage: hachage,
    energieLien: energieLien, ajouterLien: ajouterLien, indexQuinteDePc: indexQuinteDePc,
    liensDepuisFigure: liensDepuisFigure, compacterFigure: compacterFigure,
    dureePersistMs: dureePersistMs, PERSIST_DEFAUT: PERSIST_DEFAUT, PERSIST_MS_PAR_ACCORD: PERSIST_MS_PAR_ACCORD
  };
  TEC.RoueNeon = RoueNeon;
  if (typeof document === 'undefined' || !document.getElementById('rn-scene')) {
    if (typeof module !== 'undefined' && module.exports) module.exports = RoueNeon;
    return;
  }

  /* ---------- Interface (navigateur uniquement) ---------- */

  const $ = function (s) { return document.querySelector(s); };
  const Couleurs = TEC.Couleurs, Th = TEC.Theorie, Amb = TEC.Ambiance;
  const embed = /[?&]embed=1/.test(location.search);
  const scene = $('#rn-scene');
  const canvas = $('#rn-canvas');
  const g = canvas.getContext('2d');
  const ui = $('#amb-ui');

  let sourceMode = 'suivre', suit = 'accord', persistN = PERSIST_DEFAUT, gresil = true, sensibilite = 50;
  let police = 'neon', figureOn = false;
  let dernierEtat = null, figureSeq = [];
  let tonalite = { pc: 0, mineur: false };
  let lumiereH = 28, lumiereI = 0;
  let accord = null;
  let caseAvant = null, generation = 0;
  let enPause = false, microVoulu = false, ram = 0, tPrec = 0;
  let largeur = 0, hauteur = 0, geo = null, mur = null;
  let timerUi = 0, policesPretes = false;
  const lum = new Array(24).fill(LUM_ETEINT);
  const allumeA = new Array(24).fill(-1e9);
  let liens = [];
  let pulsation = 0;
  const pluie = [];

  const micro = TEC.MicroAnalyse.creer({
    onAttaque: function (force) { pulsation = Math.max(pulsation, force); },
    onRepli: function () {
      alerte('Entrée choisie indisponible, repli sur l’entrée par défaut.');
      $('#rn-entree').value = ''; sauver();
    }
  });
  const S = micro.S;

  function charger() {
    try {
      let s = JSON.parse(localStorage.getItem(STOCK) || 'null');
      if (s) {
        if (typeof s.deviceId === 'string') micro.setDevice(s.deviceId);
        if (s.sensibilite >= 0 && s.sensibilite <= 100) sensibilite = s.sensibilite;
        if (typeof s.source === 'string') sourceMode = s.source;
        if (s.suit === 'tonalite' || s.suit === 'accord') suit = s.suit;
        if (s.persistVersion >= 3 && s.persistN >= 4 && s.persistN <= 24) persistN = s.persistN;
        else if (s.persistVersion >= 3 && s.persistance >= 4 && s.persistance <= 24) persistN = s.persistance;
        /* V2 enregistrait 12 par défaut : on passe à la valeur intermédiaire, sauf choix explicite déjà versionné. */
        if (typeof s.gresil === 'boolean') gresil = s.gresil;
        if (s.police === 'neon' || s.police === 'matrix') police = s.police;
        if (typeof s.figureOn === 'boolean') figureOn = s.figureOn;
        return;
      }
      s = JSON.parse(localStorage.getItem(STOCK_AMBIANCE) || 'null');
      if (s) {
        if (typeof s.deviceId === 'string') micro.setDevice(s.deviceId);
        if (s.sensibilite >= 0 && s.sensibilite <= 100) sensibilite = s.sensibilite;
        if (s.suit === 'tonalite' || s.suit === 'accord') suit = s.suit;
        return;
      }
      s = JSON.parse(localStorage.getItem(STOCK_JUSTESSE) || 'null');
      if (s && typeof s.deviceId === 'string') micro.setDevice(s.deviceId);
    } catch (e) { /* stockage indisponible */ }
  }
  function sauver() {
    try {
      localStorage.setItem(STOCK, JSON.stringify({
        deviceId: micro.getDevice(), sensibilite: sensibilite, source: sourceMode, suit: suit,
        persistN: persistN, persistVersion: 3, gresil: gresil, police: police, figureOn: figureOn
      }));
    } catch (e) { /* ignore */ }
  }
  function alerte(msg) {
    const el = $('#rn-alerte');
    el.textContent = msg || ''; el.hidden = !msg;
    majHauteurUi();
  }

  /* ----- Géométrie des tubes : épaisseur constante, coins en vrais arcs, rayon de cintrage minimal ----- */
  function pol(cx, cy, r, a) {
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  }
  function angVers(from, to) {
    return Math.atan2(to.y - from.y, to.x - from.x);
  }

  function cheminTube(cx, cy, rInt, rExt, a0, a1) {
    const largeur = rExt - rInt;
    const rCoin = Math.min(largeur * 0.30, rExt * 0.085);
    const dExt = Math.asin(clamp(rCoin / Math.max(rCoin + 1, rExt - rCoin), 0, 0.95));
    const dInt = Math.asin(clamp(rCoin / Math.max(rCoin + 1, rInt + rCoin), 0, 0.95));
    const cOR = pol(cx, cy, rExt - rCoin, a1 - dExt);
    const cIR = pol(cx, cy, rInt + rCoin, a1 - dInt);
    const cIL = pol(cx, cy, rInt + rCoin, a0 + dInt);
    const cOL = pol(cx, cy, rExt - rCoin, a0 + dExt);
    const tOR_o = pol(cx, cy, rExt, a1 - dExt);
    const tOR_r = pol(cx, cy, (rExt - rCoin) * Math.cos(dExt), a1);
    const tIR_r = pol(cx, cy, (rInt + rCoin) * Math.cos(dInt), a1);
    const tIR_i = pol(cx, cy, rInt, a1 - dInt);
    const tIL_i = pol(cx, cy, rInt, a0 + dInt);
    const tIL_r = pol(cx, cy, (rInt + rCoin) * Math.cos(dInt), a0);
    const tOL_r = pol(cx, cy, (rExt - rCoin) * Math.cos(dExt), a0);
    const tOL_o = pol(cx, cy, rExt, a0 + dExt);
    const p = new Path2D();
    p.moveTo(tOL_o.x, tOL_o.y);
    p.arc(cx, cy, rExt, a0 + dExt, a1 - dExt, false);
    p.arc(cOR.x, cOR.y, rCoin, angVers(cOR, tOR_o), angVers(cOR, tOR_r), false);
    p.arc(cIR.x, cIR.y, rCoin, angVers(cIR, tIR_r), angVers(cIR, tIR_i), false);
    p.arc(cx, cy, rInt, a1 - dInt, a0 + dInt, true);
    p.arc(cIL.x, cIL.y, rCoin, angVers(cIL, tIL_i), angVers(cIL, tIL_r), false);
    p.arc(cOL.x, cOL.y, rCoin, angVers(cOL, tOL_r), angVers(cOL, tOL_o), false);
    p.closePath();
    const am = (a0 + a1) / 2, rm = (rInt + rExt) / 2;
    return {
      path: p,
      centre: { x: cx + Math.cos(am) * rm, y: cy + Math.sin(am) * rm, rm: rm, a: am },
      attacheExt: pol(cx, cy, rExt, am),
      attacheInt: pol(cx, cy, rInt, am),
      a0: a0, a1: a1, rInt: rInt, rExt: rExt
    };
  }

  /* Ruelle sombre pré-rendue (sans éclairage) : murs en perspective, sol mouillé à peine visible. */
  function dessinerRuelleSur(ctx, w, h, horizon, vpX, vpY) {
    ctx.fillStyle = '#040406';
    ctx.fillRect(0, 0, w, h);
    /* ciel / fond de ruelle */
    const ciel = ctx.createLinearGradient(0, 0, 0, horizon);
    ciel.addColorStop(0, '#07070c');
    ciel.addColorStop(1, '#050508');
    ctx.fillStyle = ciel;
    ctx.fillRect(0, 0, w, horizon);
    /* sol */
    const sol = ctx.createLinearGradient(0, horizon, 0, h);
    sol.addColorStop(0, '#06060a');
    sol.addColorStop(1, '#08080c');
    ctx.fillStyle = sol;
    ctx.fillRect(0, horizon, w, h - horizon);
    /* murs qui fuient vers le point de fuite */
    ctx.fillStyle = '#09090e';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, h); ctx.lineTo(vpX, vpY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#08080d';
    ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w, h); ctx.lineTo(vpX, vpY); ctx.closePath(); ctx.fill();
    /* arêtes des immeubles (lignes vers le point de fuite) */
    ctx.strokeStyle = 'rgba(255,255,255,0.028)';
    ctx.lineWidth = 1;
    function arete(xBas, yBas) {
      ctx.beginPath(); ctx.moveTo(xBas, yBas); ctx.lineTo(vpX, vpY); ctx.stroke();
    }
    for (let i = 1; i <= 6; i++) {
      arete(0, h * (0.08 + i * 0.13));
      arete(w, h * (0.08 + i * 0.13));
    }
    /* lignes de perspective au sol (pavés mouillés, à peine visibles) */
    ctx.strokeStyle = 'rgba(180,190,210,0.035)';
    for (let i = -7; i <= 7; i++) {
      if (i === 0) continue;
      ctx.beginPath();
      ctx.moveTo(vpX + i * w * 0.12, h);
      ctx.lineTo(vpX, vpY);
      ctx.stroke();
    }
    for (let i = 1; i <= 10; i++) {
      const t = i / 10;
      const y = horizon + (h - horizon) * (t * t);
      const larg = (y - vpY) / (h - vpY) * w;
      ctx.beginPath();
      ctx.moveTo(vpX - larg / 2, y);
      ctx.lineTo(vpX + larg / 2, y);
      ctx.stroke();
    }
    /* fenêtres éteintes, tout juste présentes pour le relief */
    function fenetre(murGauche, k, rang) {
      const t = 0.18 + rang * 0.14;
      const lelong = murGauche ? 0 : w;
      const x0 = lelong * (1 - t) + vpX * t;
      const y0 = (h * (0.12 + k * 0.1)) * (1 - t) + vpY * t;
      const echelle = (1 - t) * 0.55 + 0.08;
      const fw = 18 * echelle, fh = 26 * echelle;
      ctx.fillStyle = 'rgba(12,14,20,0.7)';
      ctx.fillRect(x0 - (murGauche ? -4 : fw + 4) * (murGauche ? -1 : 1) - (murGauche ? 0 : 0), y0, murGauche ? fw : -fw, fh);
    }
    for (let rang = 0; rang < 4; rang++) {
      for (let k = 0; k < 4; k++) {
        fenetre(true, k, rang);
        fenetre(false, k, rang);
      }
    }
    /* vignette */
    const vig = ctx.createRadialGradient(vpX, horizon, h * 0.15, vpX, horizon, h * 0.95);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  function dimensionner() {
    const r = scene.getBoundingClientRect();
    const echelle = Math.min(1, 1280 / Math.max(1, r.width));
    const w = Math.max(2, Math.round(r.width * echelle));
    const h = Math.max(2, Math.round(r.height * echelle));
    if (w === largeur && h === hauteur && geo) return;
    largeur = w; hauteur = h;
    canvas.width = w; canvas.height = h;
    const horizon = Math.round(h * 0.62);
    const cx = w / 2, cy = Math.round(h * 0.40);
    mur = document.createElement('canvas');
    mur.width = w; mur.height = h;
    dessinerRuelleSur(mur.getContext('2d'), w, h, horizon, cx, horizon);
    const R = Math.min(w, h) * 0.40;
    geo = { cx: cx, cy: cy, R: R, horizon: horizon, tubes: [], cables: [] };
    const rayons = [[R * 0.64, R * 0.985], [R * 0.30, R * 0.61]];
    const interstice = 0.028;
    for (let ring = 0; ring < 2; ring++) {
      for (let k = 0; k < 12; k++) {
        const a = angleDePosition(k);
        const demi = (15 * Math.PI / 180) - interstice;
        const tube = cheminTube(geo.cx, geo.cy, rayons[ring][0], rayons[ring][1], a - demi, a + demi);
        tube.epaisseur = 1;
        geo.tubes[ring * 12 + k] = tube;
      }
    }
    /* câbles sombres entre sections voisines (anneau extérieur, puis intérieur) */
    for (let ring = 0; ring < 2; ring++) {
      for (let k = 0; k < 12; k++) {
        const a = geo.tubes[ring * 12 + k], b = geo.tubes[ring * 12 + ((k + 1) % 12)];
        const rFil = rayons[ring][0] + (rayons[ring][1] - rayons[ring][0]) * 0.15;
        const a0 = a.a1, a1 = b.a0;
        geo.cables.push({
          x0: geo.cx + Math.cos(a0) * rFil, y0: geo.cy + Math.sin(a0) * rFil,
          x1: geo.cx + Math.cos(a1) * rFil, y1: geo.cy + Math.sin(a1) * rFil,
          cx: geo.cx + Math.cos((a0 + a1) / 2) * (rFil * 0.92),
          cy: geo.cy + Math.sin((a0 + a1) / 2) * (rFil * 0.92)
        });
      }
    }
    if (police === 'matrix' && !pluie.length) initPluie();
  }

  function teinteCase(c) { return Couleurs.teinte(c % 12); }
  function teinteTonalite() { return Couleurs.teinte(indexQuinteDePc(tonalite.pc)); }
  function nomCase(c) {
    const emp = Th.EMPLACEMENTS_ROUE[c % 12];
    const id = c < 12 ? emp.majeur : emp.mineur;
    const t = Th.getTonalite(id);
    const nom = Th.nomFr(t.tonique, true).replace(/♯/g, '#').replace(/♭/g, 'b');
    return c < 12 ? nom : nom + ' m';
  }

  /* ----- Source ----- */
  function changerAccord(nouveau) {
    if (TEC.gel) return;                      /* Freeze figure (pilotage MIDI) */
    const c = nouveau ? caseDeAccord(nouveau.pc, nouveau.mineur) : null;
    if (c != null && caseAvant != null && c !== caseAvant) {
      generation += 1;
      ajouterLien(liens, caseAvant, c, generation, persistNCourant(), teinteTonalite(), performance.now(), persistMsCourant());
    }
    if (c != null) caseAvant = c;
    accord = nouveau;
    majEtat();
  }

  function appliquerFigure(seq) {
    figureSeq = compacterFigure(seq || []);
  }

  function surEtat(d) {
    dernierEtat = d;
    if (d && d.figure) appliquerFigure(d.figure);
    if (sourceMode !== 'suivre') return;
    const joue = d.enCours && d.mode !== 'attente';
    if (!joue) {
      caseAvant = null; accord = null; majEtat(); return;
    }
    const t = Amb.tonaliteDepuisEtat(d, Th);
    if (t) tonalite = t;
    const a = Amb.accordDepuisEtat(d, Couleurs, Th);
    if (a) {
      a.symbole = (d.accord && (d.accord.symboleReel || d.accord.symbole)) || '';
      changerAccord(a);
    } else majEtat();
  }

  function caseAllumee() {
    if (suit === 'tonalite') {
      if (sourceMode === 'suivre' && !(dernierEtat && dernierEtat.enCours && dernierEtat.mode !== 'attente')) return null;
      return caseDeAccord(tonalite.pc, tonalite.mineur);
    }
    return accord ? caseDeAccord(accord.pc, accord.mineur) : null;
  }

  function majEtat(note) {
    const parts = [];
    if (sourceMode === 'suivre') {
      if (dernierEtat && dernierEtat.enCours && dernierEtat.mode !== 'attente') {
        parts.push('Lecture : ' + (dernierEtat.mode === 'morceau' ? (dernierEtat.titre || 'morceau') : 'parcours'));
        parts.push('tonalité ' + NOMS[tonalite.pc] + (tonalite.mineur ? ' mineur' : ' majeur'));
        if (accord) parts.push('accord ' + NOMS[accord.pc] + (accord.mineur ? ' m' : ''));
      } else parts.push('En attente de la lecture');
    } else {
      parts.push('Tonalité manuelle ' + NOMS[tonalite.pc] + (tonalite.mineur ? ' mineur' : ' majeur') + ' (cliquer un pétale)');
    }
    if (figureOn) parts.push('figure complète');
    if (note) parts.push(note);
    $('#rn-etat').textContent = parts.join(' · ');
    $('#rn-attente').classList.toggle('cache', !!(caseAllumee() || liens.length || (figureOn && figureSeq.length)));
  }

  function ouvrirCanal() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const canal = new BroadcastChannel(NOM_CANAL);
      canal.onmessage = function (ev) {
        const d = ev.data || {};
        if (d.type === 'etat') surEtat(d);
      };
      canal.postMessage({ type: 'demande' });
    } catch (e) { /* mode manuel */ }
  }

  /* ----- Dessin ----- */
  function hsla(h, s, l, a) {
    return 'hsla(' + (((Math.round(h) % 360) + 360) % 360) + ',' + s + '%,' + l + '%,' + clamp(a, 0, 1).toFixed(3) + ')';
  }

  function famillePolice() {
    return police === 'matrix' ? 'VT323, monospace' : 'Neonderthaw, cursive';
  }

  function initPluie() {
    pluie.length = 0;
    for (let i = 0; i < 14; i++) {
      pluie.push({
        x: hachage(i * 3.2),
        y: hachage(i * 8.1),
        v: 0.04 + hachage(i * 1.7) * 0.08,
        n: 6 + Math.floor(hachage(i * 2.4) * 8)
      });
    }
  }

  function dessinerPluie(t, W, H) {
    if (police !== 'matrix') return;
    if (!pluie.length) initPluie();
    const glyphs = '01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜ0123456789';
    const taille = Math.max(8, Math.min(W, H) * 0.018);
    g.font = taille + 'px VT323, monospace';
    g.textAlign = 'center'; g.textBaseline = 'top';
    pluie.forEach(function (col, i) {
      col.y += col.v * 0.016;
      if (col.y > 1.2) { col.y = -0.2; col.x = hachage(t * 0.0001 + i); }
      for (let k = 0; k < col.n; k++) {
        const gy = ((col.y * H) - k * taille * 1.15);
        if (gy < -taille || gy > H) continue;
        const ch = glyphs.charAt(Math.floor(hachage(i * 40 + k + Math.floor(t / 180)) * glyphs.length));
        g.fillStyle = 'rgba(80,255,120,' + (0.04 + 0.10 * (1 - k / col.n)) + ')';
        g.fillText(ch, col.x * W, gy);
      }
    });
  }

  function tracerTube(path, teinte, intensite, ep, m) {
    const v = clamp(intensite, 0, 1);
    const w = Math.max(1.2, m * 0.007 * (ep || 1));
    g.lineJoin = 'round'; g.lineCap = 'round';
    /* verre éteint, à peine visible dans la pénombre */
    g.strokeStyle = 'hsla(220, 8%, 62%, 0.16)';
    g.lineWidth = w * 1.05;
    g.stroke(path);
    g.strokeStyle = 'hsla(220, 6%, 78%, 0.07)';
    g.lineWidth = Math.max(0.7, w * 0.32);
    g.stroke(path);
    if (v < 0.06) return;
    g.strokeStyle = hsla(teinte, 95, 50, 0.10 * v); g.lineWidth = w * 5.5; g.stroke(path);
    g.strokeStyle = hsla(teinte, 95, 55, 0.28 * v); g.lineWidth = w * 2.6; g.stroke(path);
    g.strokeStyle = hsla(teinte, 90, 62, 0.85 * v); g.lineWidth = w * 1.15; g.stroke(path);
    g.strokeStyle = hsla(teinte, 40, 94, 0.55 * v + 0.15); g.lineWidth = Math.max(0.8, w * 0.38); g.stroke(path);
  }

  function tracerTrait(p0, p1, teinte, intensite, ep, m) {
    /* Courbe douce vers le centre de la roue, sans zigzag. */
    const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
    const k = 0.22;
    const cpx = mx * (1 - k) + geo.cx * k, cpy = my * (1 - k) + geo.cy * k;
    const pth = new Path2D();
    pth.moveTo(p0.x, p0.y); pth.quadraticCurveTo(cpx, cpy, p1.x, p1.y);
    const v = clamp(intensite, 0, 1);
    const w = Math.max(1.2, m * 0.0055 * (ep || 1));
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = hsla(teinte, 95, 50, 0.10 * v); g.lineWidth = w * 6; g.stroke(pth);
    g.strokeStyle = hsla(teinte, 95, 55, 0.28 * v); g.lineWidth = w * 2.8; g.stroke(pth);
    g.strokeStyle = hsla(teinte, 80, 88, 0.9 * v); g.lineWidth = w * 0.85; g.stroke(pth);
  }

  function lumiereCase(c, v, t, allumee) {
    let x = v;
    if (FATIGUES.indexOf(c) >= 0) x *= 0.58 + 0.14 * Math.sin(t / 1100 + c);
    const slot = Math.floor(t / 90);
    if (hachage(c * 17.3 + slot * 0.11) > 0.987) x *= 0.22 + 0.45 * hachage(c + slot * 3);
    if (gresil && c === allumee && t - allumeA[c] < 420) {
      const q = (t - allumeA[c]) / 420;
      if (hachage(c + Math.floor(t / 30)) > 0.55 + 0.4 * q) x *= 0.3 + 0.5 * hachage(c * 0.7 + slot);
    }
    return x;
  }

  function dessiner(t, dt) {
    dimensionner();
    const W = largeur, H = hauteur, m = Math.min(W, H);
    const allumee = caseAllumee();
    const cibleH = allumee != null ? teinteCase(allumee) : lumiereH;
    const cibleI = allumee != null ? 1 : 0;
    if (Amb && Amb.approcherTeinte) lumiereH = Amb.approcherTeinte(lumiereH, cibleH, 1 - Math.exp(-dt * 5));
    else lumiereH = cibleH;
    lumiereI += (cibleI - lumiereI) * (1 - Math.exp(-dt * 4));

    g.globalCompositeOperation = 'source-over';
    g.drawImage(mur, 0, 0);

    /* La couleur de l’accord éclaire la ruelle (fond, reflets, brume). */
    if (lumiereI > 0.01) {
      const lx = allumee != null ? geo.tubes[allumee].centre.x : geo.cx;
      const ly = allumee != null ? geo.tubes[allumee].centre.y : geo.cy;
      g.globalCompositeOperation = 'lighter';
      const Rlum = Math.hypot(W, H) * 0.72;
      const gr = g.createRadialGradient(lx, ly, geo.R * 0.15, lx, ly, Rlum);
      gr.addColorStop(0, hsla(lumiereH, 90, 55, 0.32 * lumiereI));
      gr.addColorStop(0.28, hsla(lumiereH, 80, 42, 0.14 * lumiereI));
      gr.addColorStop(0.7, hsla(lumiereH, 70, 30, 0.04 * lumiereI));
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      /* reflet mouillé au sol */
      g.save();
      g.beginPath();
      g.rect(0, geo.horizon, W, H - geo.horizon);
      g.clip();
      const ry = geo.horizon + Math.max(12, (geo.horizon - ly) * 0.25);
      const gr2 = g.createRadialGradient(lx, ry, 0, lx, ry, geo.R * 1.8);
      gr2.addColorStop(0, hsla(lumiereH, 90, 60, 0.34 * lumiereI));
      gr2.addColorStop(0.4, hsla(lumiereH, 80, 45, 0.12 * lumiereI));
      gr2.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr2;
      g.fillRect(0, geo.horizon, W, H - geo.horizon);
      g.translate(lx, geo.horizon);
      g.scale(1.08, -0.34);
      const gr3 = g.createRadialGradient(0, -(geo.horizon - ly), 0, 0, -(geo.horizon - ly), geo.R * 1.15);
      gr3.addColorStop(0, hsla(lumiereH, 90, 58, 0.22 * lumiereI));
      gr3.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr3;
      g.beginPath(); g.arc(0, -(geo.horizon - ly), geo.R * 1.15, 0, Math.PI * 2); g.fill();
      g.restore();
      /* brume légère, colorée par l’accord */
      g.globalCompositeOperation = 'source-over';
      const brume = g.createLinearGradient(0, geo.horizon - H * 0.12, 0, geo.horizon + H * 0.10);
      brume.addColorStop(0, hsla(lumiereH, 25, 70, 0));
      brume.addColorStop(0.5, hsla(lumiereH, 30, 72, 0.06 * lumiereI));
      brume.addColorStop(1, hsla(lumiereH, 25, 70, 0));
      g.fillStyle = brume;
      g.fillRect(0, geo.horizon - H * 0.12, W, H * 0.22);
    }

    dessinerPluie(t, W, H);

    /* câbles et attaches, sous les tubes */
    g.strokeStyle = 'rgba(12,10,8,0.75)';
    g.lineWidth = Math.max(1, m * 0.0022);
    g.lineCap = 'round';
    geo.cables.forEach(function (c) {
      g.beginPath(); g.moveTo(c.x0, c.y0); g.quadraticCurveTo(c.cx, c.cy, c.x1, c.y1); g.stroke();
    });
    geo.tubes.forEach(function (tube) {
      [tube.attacheExt, tube.attacheInt].forEach(function (p) {
        g.save();
        g.translate(p.x, p.y);
        g.rotate(tube.centre.a + Math.PI / 2);
        const lw = m * 0.008, lh = m * 0.014;
        g.fillStyle = 'rgba(18,16,14,0.9)';
        g.fillRect(-lw / 2, -lh / 2, lw, lh);
        g.strokeStyle = 'rgba(55,50,42,0.7)';
        g.lineWidth = 1;
        g.strokeRect(-lw / 2, -lh / 2, lw, lh);
        g.restore();
      });
    });

    for (let c = 0; c < 24; c++) {
      const cible = c === allumee ? 1 : LUM_ETEINT;
      const tau = cible > lum[c] ? 0.08 : 0.32;
      if (cible === 1 && lum[c] < 0.35 && allumeA[c] < t - 1000) allumeA[c] = t;
      lum[c] += (cible - lum[c]) * (1 - Math.exp(-dt / tau));
    }
    pulsation *= Math.exp(-dt * 4);

    /* halo qui déborde de la case allumée */
    g.globalCompositeOperation = 'lighter';
    for (let c = 0; c < 24; c++) {
      const v = (lum[c] - LUM_ETEINT) / (1 - LUM_ETEINT);
      if (v < 0.04) continue;
      const p = geo.tubes[c].centre, h = teinteCase(c);
      const r = geo.R * (0.7 + 0.35 * v);
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      const gm = (TEC.params && TEC.params.glow != null) ? 2 * TEC.params.glow : 1;
      gr.addColorStop(0, hsla(h, 95, 55, Math.min(1, 0.28 * v * gm)));
      gr.addColorStop(0.55, hsla(h, 95, 50, Math.min(1, 0.08 * v * gm)));
      gr.addColorStop(1, hsla(h, 95, 50, 0));
      g.fillStyle = gr;
      g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill();
    }

    /* tubes des pétales */
    for (let c = 0; c < 24; c++) {
      const em = (TEC.params && TEC.params.eteint != null) ? 2 * TEC.params.eteint : 1;
      const v = lumiereCase(c, lum[c], t, allumee) * (c === allumee ? 1 : em);
      tracerTube(geo.tubes[c].path, teinteCase(c), v, geo.tubes[c].epaisseur, m);
    }

    /* figure complète, sous le tracé live, même style tube */
    if (figureOn && figureSeq.length) {
      const fig = liensDepuisFigure(figureSeq, teinteTonalite());
      fig.forEach(function (l) {
        const p0 = geo.tubes[l.a].centre, p1 = geo.tubes[l.b].centre;
        const ep = 0.7 + 0.45 * Math.min(3, l.n - 1);
        tracerTrait(p0, p1, l.teinte, 0.38 + 0.12 * Math.min(2, l.n - 1), ep, m);
      });
    }

    /* tracé live */
    const nv = micro.actif() ? S.niveau : 0.35;
    const f = 0.7 + 1.0 * nv + 0.9 * pulsation;
    const maintenant = (typeof performance !== 'undefined' && performance.now) ? performance.now() : t;
    const persistMs = persistMsCourant();
    const pN = persistNCourant();
    liens = liens.filter(function (l) { return energieLien(l, generation, pN, maintenant, persistMs) > 0; });
    liens.forEach(function (l) {
      let e = energieLien(l, generation, pN, maintenant, persistMs);
      if (S.faux > 0.05 && micro.actif()) {
        const scint = 0.5 + 0.5 * Math.sin(t / 21 + l.phase * 5) * Math.sin(t / 47 + l.phase);
        e *= 1 - S.faux * 0.65 * (1 - scint);
      }
      const p0 = geo.tubes[l.a].centre, p1 = geo.tubes[l.b].centre;
      tracerTrait(p0, p1, l.teinte, clamp(e, 0, 1.4) * (0.55 + 0.45 * Math.min(1, f)), f * (0.8 + 0.25 * ((l.n || 1) - 1)), m);
    });

    /* écritures */
    g.globalCompositeOperation = 'source-over';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fam = famillePolice();
    for (let c = 0; c < 24; c++) {
      const tube = geo.tubes[c], p = tube.centre, h = teinteCase(c);
      const v = lumiereCase(c, lum[c], t, allumee);
      const taille = m * (c < 12 ? (police === 'matrix' ? 0.036 : 0.042) : (police === 'matrix' ? 0.028 : 0.034));
      g.font = Math.round(taille) + 'px ' + fam;
      const txt = nomCase(c);
      if (police === 'matrix') {
        const glitch = hachage(c + Math.floor(t / 140)) > 0.92;
        if (glitch) {
          g.fillStyle = 'rgba(80,255,140,0.35)';
          g.fillText(txt, p.x + 1.5, p.y - 1);
        }
        const allum = clamp((v - LUM_ETEINT) / (1 - LUM_ETEINT), 0, 1);
        g.fillStyle = hsla(h, 40 + 30 * allum, 62 + 16 * allum, 0.12 + 0.80 * allum);
        g.shadowColor = hsla(h, 90, 60, 0.4 * allum);
        g.shadowBlur = 6 * v;
        g.fillText(txt, p.x, p.y);
        g.shadowBlur = 0;
      } else {
        const allum = clamp((v - LUM_ETEINT) / (1 - LUM_ETEINT), 0, 1);
        g.shadowColor = hsla(h, 95, 60, 0.55 * allum);
        g.shadowBlur = (8 + 10 * allum) * allum * ((TEC.params && TEC.params.glow != null) ? 2 * TEC.params.glow : 1);
        g.fillStyle = hsla(h, 30 + 50 * allum, 70 + 14 * allum, 0.12 + 0.80 * allum);
        g.fillText(txt, p.x, p.y);
        g.shadowBlur = 0;
        g.fillStyle = hsla(h, 40, 94, 0.08 + 0.70 * allum);
        g.fillText(txt, p.x, p.y);
      }
    }

    /* accord au centre, même police, pas d’habillage d’interface */
    const hT = teinteTonalite();
    const titre = accord && accord.symbole ? String(accord.symbole).replace(/♯/g, '#').replace(/♭/g, 'b')
      : (accord ? NOMS[accord.pc].replace(/♯/g, '#').replace(/♭/g, 'b') + (accord.mineur ? ' m' : '') : '');
    g.font = Math.round(m * (police === 'matrix' ? 0.07 : 0.08)) + 'px ' + fam;
    g.shadowColor = hsla(hT, 90, 60, 0.5);
    g.shadowBlur = 14;
    g.fillStyle = hsla(hT, 70, 82, 0.9);
    g.fillText(titre, geo.cx, geo.cy - m * 0.01);
    g.shadowBlur = 0;
    g.font = Math.round(m * 0.028) + 'px ' + fam;
    g.fillStyle = hsla(hT, 40, 70, 0.55);
    g.fillText(NOMS[tonalite.pc].replace(/♯/g, '#').replace(/♭/g, 'b') + (tonalite.mineur ? ' mineur' : ' majeur'), geo.cx, geo.cy + m * 0.045);
  }

  function image(t) {
    ram = requestAnimationFrame(image);
    const dt = tPrec ? Math.min(0.05, (t - tPrec) / 1000) : 0.016;
    tPrec = t;
    try {
      micro.setSensibilite(sensibilite);
      micro.analyser(t, dt);
      dessiner(t, dt);
      if (micro.actif() && S.note && S.niveau > 0.02) {
        const c = Math.round(S.note.cents);
        majEtat(NOMS[S.note.pc] + ' ' + (c > 0 ? '+' : '') + c + ' ¢');
      }
    } catch (err) { console.error(err); }
  }
  function lancerBoucle() { if (!ram && !enPause) { tPrec = 0; ram = requestAnimationFrame(image); } }
  function stopperBoucle() { if (ram) cancelAnimationFrame(ram); ram = 0; }

  function remplirEntrees() {
    return micro.lister().then(function (liste) {
      const sel = $('#rn-entree');
      sel.innerHTML = '';
      const o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Entrée par défaut'; sel.appendChild(o0);
      liste.forEach(function (d) {
        const o = document.createElement('option'); o.value = d.id; o.textContent = d.label; sel.appendChild(o);
      });
      const cur = micro.getDevice();
      if (cur && liste.some(function (d) { return d.id === cur; })) sel.value = cur;
      else { sel.value = ''; if (cur) { micro.setDevice(''); sauver(); } }
    });
  }
  function demarrerMicro() {
    return micro.demarrer().then(function () {
      microVoulu = true; alerte('');
      const b = $('#rn-micro'); b.textContent = 'Arrêter le micro'; b.setAttribute('aria-pressed', 'true');
      remplirEntrees(); lancerBoucle();
    }).catch(function (err) {
      alerte(/indisponible/.test(String(err && err.message)) ?
        'Micro indisponible : ouvrez la page en https (ou http://localhost) dans Chrome ou Edge.' :
        'Accès au micro refusé ou impossible (' + (err && err.name || err) + '). Autorisez le micro pour ce site.');
      throw err;
    });
  }
  function arreterMicro(garder) {
    micro.arreter();
    if (!garder) microVoulu = false;
    const b = $('#rn-micro'); b.textContent = 'Démarrer le micro'; b.setAttribute('aria-pressed', 'false');
  }

  function pleinEcran() {
    const el = document.documentElement;
    if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); }
    else if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
  }
  function montrerUi() {
    document.body.classList.remove('ui-cachee');
    window.clearTimeout(timerUi);
    if (embed && !document.fullscreenElement) return;
    timerUi = window.setTimeout(function () {
      if (ui.contains(document.activeElement) && document.activeElement.tagName === 'SELECT') return;
      document.body.classList.add('ui-cachee');
    }, 4500);
  }
  function majHauteurUi() {
    if (!embed || document.fullscreenElement) { document.documentElement.style.setProperty('--amb-ui-h', '0px'); return; }
    document.documentElement.style.setProperty('--amb-ui-h', ui.offsetHeight + 'px');
  }
  function mettreEnPause() {
    if (enPause) return;
    enPause = true; stopperBoucle();
    if (micro.actif()) arreterMicro(true);
  }
  function reprendre() {
    if (!enPause) return;
    enPause = false;
    if (microVoulu) demarrerMicro().catch(function () {}); else lancerBoucle();
  }

  function majBoutonFigure() {
    const b = $('#rn-figure');
    if (!b) return;
    b.setAttribute('aria-pressed', figureOn ? 'true' : 'false');
  }
  function basculerFigure() {
    figureOn = !figureOn; sauver(); majBoutonFigure(); majEtat();
  }

  function caseSousPointeur(ev) {
    const r = canvas.getBoundingClientRect();
    const x = (ev.clientX - r.left) * (largeur / r.width), y = (ev.clientY - r.top) * (hauteur / r.height);
    for (let c = 0; c < 24; c++) if (g.isPointInPath(geo.tubes[c].path, x, y)) return c;
    return null;
  }

  function init() {
    charger();
    const sel = $('#rn-source');
    [['maj', 'majeure'], ['min', 'mineure']].forEach(function (grp) {
      const og = document.createElement('optgroup'); og.label = 'Tonalités ' + grp[1] + 's';
      for (let k = 0; k < 12; k++) {
        const pc = (7 * k) % 12;
        const o = document.createElement('option'); o.value = grp[0] + pc;
        o.textContent = NOMS[pc] + ' ' + (grp[0] === 'maj' ? 'majeur' : 'mineur');
        og.appendChild(o);
      }
      sel.appendChild(og);
    });
    sel.value = sourceMode;
    if (sel.value !== sourceMode) { sourceMode = 'suivre'; sel.value = 'suivre'; }
    $('#rn-suit').value = suit;
    $('#rn-sens').value = String(sensibilite);
    $('#rn-persist').value = String(persistN);
    $('#rn-persist-val').textContent = persistN + ' accords · ' + Math.round(dureePersistMs(persistN) / 1000) + ' s';
    $('#rn-gresil').checked = gresil;
    $('#rn-police').value = police;
    majBoutonFigure();

    $('#rn-micro').addEventListener('click', function () {
      if (micro.actif()) arreterMicro(false); else demarrerMicro().catch(function () {});
    });
    $('#rn-entree').addEventListener('change', function (ev) {
      micro.setDevice(ev.target.value); sauver();
      if (micro.actif()) { micro.arreter(); demarrerMicro().catch(function () {}); }
    });
    $('#rn-sens').addEventListener('input', function (ev) { sensibilite = +ev.target.value; sauver(); });
    sel.addEventListener('change', function (ev) {
      sourceMode = ev.target.value; sauver();
      if (sourceMode === 'suivre') { caseAvant = null; accord = null; if (dernierEtat) surEtat(dernierEtat); else majEtat(); }
      else {
        const m = sourceMode.match(/^(maj|min)(\d+)$/);
        if (m) {
          tonalite = { pc: +m[2], mineur: m[1] === 'min' };
          caseAvant = null;
          accord = { pc: tonalite.pc, mineur: tonalite.mineur, symbole: '' };
          caseAvant = caseDeAccord(tonalite.pc, tonalite.mineur);
        }
        majEtat();
      }
    });
    $('#rn-suit').addEventListener('change', function (ev) { suit = ev.target.value; sauver(); majEtat(); });
    $('#rn-persist').addEventListener('input', function (ev) {
      persistN = +ev.target.value;
      $('#rn-persist-val').textContent = persistN + ' accords · ' + Math.round(dureePersistMs(persistN) / 1000) + ' s';
      sauver();
    });
    $('#rn-police').addEventListener('change', function (ev) {
      police = ev.target.value; if (police === 'matrix') initPluie(); sauver();
    });
    $('#rn-gresil').addEventListener('change', function (ev) { gresil = ev.target.checked; sauver(); });
    $('#rn-figure').addEventListener('click', basculerFigure);
    $('#rn-plein').addEventListener('click', pleinEcran);
    canvas.addEventListener('click', function (ev) {
      if (sourceMode === 'suivre' || !geo) return;
      const c = caseSousPointeur(ev);
      if (c == null) return;
      const pos = c % 12;
      const pc = c < 12 ? (7 * pos) % 12 : (7 * pos + 9) % 12;
      changerAccord({ pc: pc, mineur: c >= 12, symbole: '' });
    });
    window.addEventListener('tec-params', function (ev) {
      if (ev.detail && ev.detail.nom === 'persist') { /* redessin au prochain frame via persistMsCourant */ }
    });
    document.addEventListener('keydown', function (ev) {
      const tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
      const k = ev.key.toLowerCase();
      if (k === 'f') { ev.preventDefault(); pleinEcran(); }
      else if (k === 'm') { ev.preventDefault(); $('#rn-micro').click(); }
      else if (k === 't') { ev.preventDefault(); basculerFigure(); }
      else if (k === 'x') { ev.preventDefault(); liens = []; }
      else if (k === 'c') { ev.preventDefault(); document.body.classList.toggle('ui-cachee'); window.clearTimeout(timerUi); }
    });
    ['mousemove', 'pointerdown', 'touchstart'].forEach(function (n) { document.addEventListener(n, montrerUi, { passive: true }); });
    document.addEventListener('fullscreenchange', function () {
      if (embed) document.documentElement.classList.toggle('amb-embed', !document.fullscreenElement);
      majHauteurUi(); montrerUi();
    });
    window.addEventListener('resize', majHauteurUi);
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', function () { remplirEntrees(); });
    }
    window.addEventListener('message', function (ev) {
      if (ev.origin !== location.origin || ev.source !== window.parent) return;
      const d = ev.data || {};
      if (d.tec !== 'roue-neon') return;
      if (d.action === 'pause') mettreEnPause(); else if (d.action === 'reprendre') reprendre();
      else if (d.action === 'micro') { if (!enPause) demarrerMicro().catch(function () {}); }
      else if (d.action === 'micro-off') arreterMicro(false);
    });

    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('40px Neonderthaw'),
        document.fonts.load('40px VT323')
      ]).then(function () { policesPretes = true; }).catch(function () {});
    }

    remplirEntrees();
    ouvrirCanal();
    dimensionner();
    lancerBoucle();
    majHauteurUi();
    montrerUi();
    majEtat();
    if (!TEC.UIJustesse || !TEC.UIJustesse.detecterHauteur) alerte('Détection de hauteur indisponible (justesse.js non chargé).');
    TEC.RoueNeonUI = {
      etat: function () {
        return {
          micro: micro.actif(), niveau: S.niveau, faux: S.faux, tonalite: tonalite, accord: accord,
          allumee: caseAllumee(), liens: liens.length, enPause: enPause, source: sourceMode, suit: suit,
          lum: lum.slice(), persistance: persistN, persistMs: dureePersistMs(persistN), police: police, figureOn: figureOn, lumiere: lumiereI,
          figure: figureSeq.length, figureLiens: figureOn ? liensDepuisFigure(figureSeq, 0).length : 0,
          vis: liens.map(function (l) { return { cle: l.cle, n: l.n, e: +energieLien(l, generation, persistN).toFixed(2) }; })
        };
      },
      pause: mettreEnPause, reprendre: reprendre, basculerFigure: basculerFigure
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
