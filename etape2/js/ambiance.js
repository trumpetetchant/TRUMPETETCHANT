/**
 * ambiance.js — Onglet / fenêtre « Ambiance »
 * ------------------------------------------------------------
 * Un halo plein écran qui réagit à la trompette (micro) posé sur une vidéo de fond
 * liée à la tonalité ou à l’accord en cours.
 *
 *  - volume (RMS)  → luminosité et taille du halo ;
 *  - hauteur       → teinte, selon la même palette que la roue des quintes (couleurs.js) ;
 *  - justesse      → couleur stable si la note est juste, vibration + scintillement sinon ;
 *  - attaque       → une onde part du centre ;
 *  - vidéo         → media/ambiance/[serie/]NN.mp4 (NN = note MIDI HeavyM : 60-71 majeurs, 72-83 mineurs),
 *                    séries néon d’origine, personnage, abstrait ; fondu enchaîné à chaque changement ;
 *                    teintes personnage/abstrait recalées sur la roue (data/ambiance-teintes.json, option UI) ;
 *  - source        → état diffusé par Parcours / Répertoire (BroadcastChannel « tec-projection »,
 *                    en lecture seule : cette page n’émet rien) ou sélecteur manuel.
 *
 * Détection de hauteur : TEC.UIJustesse.detecterHauteur (justesse.js, YIN).
 * Aucun envoi réseau. Chrome ou Edge, en https (ou http://localhost) pour le micro.
 */
(function (global) {
  'use strict';

  const TEC = global.TEC = global.TEC || {};
  const NOM_CANAL = 'tec-projection';
  const STOCK = 'tec-ambiance';
  const STOCK_JUSTESSE = 'tec-justesse';
  const NOMS = ['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const DOSSIER_VIDEOS = 'media/ambiance/';
  const SERIES_OK = { neon: 1, personnage: 1, abstrait: 1 };
  let serie = 'neon';        /* dossier sous media/ambiance/ ; « neon » = racine (série d’origine) */
  const FONDU_MS = 300;      /* fondu court par défaut, adapté au tempo (voir dureeFonduMs) */
  const TOL_JUSTE = 10;      /* cents : en dessous, couleur parfaitement stable */
  const TOL_FAUX = 40;       /* cents : au-delà, vibration maximale */
  const PAS_HAUTEUR_MS = 35; /* détection de hauteur ~28 fois / s (le RMS, lui, est à chaque image) */

  const $ = function (s) { return document.querySelector(s); };
  const clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };

  /* ---------- Fonctions pures (testables sous Node) ---------- */

  function lireHsl(css) {
    const m = String(css || '').match(/^hsla?\(\s*([0-9.]+)\s*,\s*([0-9.]+)%\s*,\s*([0-9.]+)%/i);
    return m ? { h: +m[1], s: +m[2], l: +m[3] } : null;
  }

  /** Numéro de vidéo (60-83) d’une classe de hauteur et d’un mode. */
  function numeroVideo(pc, mineur) {
    return (mineur ? 72 : 60) + (((pc % 12) + 12) % 12);
  }

  function normaliserSerie(s) {
    return SERIES_OK[s] ? s : 'neon';
  }

  function urlVideo(pc, mineur, serieOpt) {
    const s = normaliserSerie(serieOpt != null ? serieOpt : serie);
    const sous = (s === 'neon') ? '' : (s + '/');
    return DOSSIER_VIDEOS + sous + numeroVideo(pc, mineur) + '.mp4';
  }

  function indexQuinteDePc(pc) {
    const p = ((pc % 12) + 12) % 12;
    for (let i = 0; i < 12; i++) if ((7 * i) % 12 === p) return i;
    return 0;
  }

  /** Comme le mapping MIDI : seul « min » / « mineur » va vers la vidéo mineure.
   *  Diminué et augmenté prennent la majeure de la même fondamentale. */
  function estMineurQualite(q) {
    const s = String(q || '').toLowerCase();
    return s === 'min' || s === 'mineur' || s === 'm';
  }

  /**
   * Accord { pc, mineur } d’après l’état diffusé.
   * Ordre : fondamentale + qualité (préféré), puis symbole (Am, F♯°, B♭…),
   * puis la couleur (teinte = position sur la roue, luminosité = majeur / mineur).
   */
  function accordDepuisEtat(etat, Couleurs, Theorie) {
    const acc = etat && etat.accord;
    if (!acc) return null;
    const Th = Theorie || (global.TEC && global.TEC.Theorie);
    if (acc.fondamentale && Th && typeof Th.pitchClass === 'function') {
      try {
        return { pc: Th.pitchClass(acc.fondamentale), mineur: estMineurQualite(acc.qualite) };
      } catch (e) { /* repli sur le symbole ou la couleur */ }
    }
    const m = String(acc.symboleReel || acc.symbole || '').match(/^([A-G])([#♯b♭]?)(.*)$/);
    if (m) {
      const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
      const alt = (m[2] === '#' || m[2] === '♯') ? 1 : ((m[2] === 'b' || m[2] === '♭') ? -1 : 0);
      const reste = m[3] || '';
      const mineur = acc.qualite ? estMineurQualite(acc.qualite) : /^m(?!aj)/.test(reste);
      return { pc: ((base + alt) % 12 + 12) % 12, mineur: mineur };
    }
    const c = Couleurs || (global.TEC && global.TEC.Couleurs);
    const hsl = lireHsl(acc.couleur);
    if (hsl && c) {
      const ecart = c.ECART_TEINTE || 30;
      const iq = Math.round((((hsl.h - c.TEINTE_DEPART) % 360 + 360) % 360) / ecart) % 12;
      const seuil = (c.LUMINOSITE_MAJEUR + c.LUMINOSITE_MINEUR) / 2;
      return { pc: (7 * iq) % 12, mineur: hsl.l < seuil };
    }
    return null;
  }

  /**
   * Durée du fondu enchaîné, adaptée au tempo.
   * Environ 300 ms à 80 noires/min, raccourcie si le temps est plus court
   * pour que le changement soit posé avant l’accord suivant.
   */
  function dureeFonduMs(tempo) {
    const bpm = (tempo >= 40 && tempo <= 240) ? Number(tempo) : 80;
    const beatMs = 60000 / bpm;
    return Math.round(clamp(Math.min(FONDU_MS, beatMs * 0.4), 120, FONDU_MS));
  }

  /** Tonalité { pc, mineur } d’après l’état (tonaliteId du site : 'C', 'F#m', 'Bb'…). */
  function tonaliteDepuisEtat(etat, Theorie) {
    const Th = Theorie || (global.TEC && global.TEC.Theorie);
    if (!etat || !etat.tonaliteId || !Th) return null;
    try {
      const t = Th.getTonalite(etat.tonaliteId);
      if (!t) return null;
      return { pc: Th.pitchClass(t.tonique), mineur: t.mode === 'mineur' };
    } catch (e) { return null; }
  }

  /** Teinte circulaire : avance de `part` (0–1) vers la cible par le plus court chemin. */
  function approcherTeinte(h, cible, part) {
    let d = ((cible - h + 540) % 360) - 180;
    return (h + d * clamp(part, 0, 1) + 360) % 360;
  }

  /** 0 = parfaitement juste (≤ 10 cents), 1 = franchement faux (≥ 40 cents). */
  function fauxDe(cents) {
    return clamp((Math.abs(cents) - TOL_JUSTE) / (TOL_FAUX - TOL_JUSTE), 0, 1);
  }

  /* ---------- Interface (navigateur uniquement) ---------- */

  const Ambiance = {
    lireHsl: lireHsl, numeroVideo: numeroVideo, urlVideo: urlVideo,
    accordDepuisEtat: accordDepuisEtat, tonaliteDepuisEtat: tonaliteDepuisEtat,
    estMineurQualite: estMineurQualite, dureeFonduMs: dureeFonduMs,
    approcherTeinte: approcherTeinte, fauxDe: fauxDe
  };
  TEC.Ambiance = Ambiance;
  if (typeof document === 'undefined' || !document.getElementById('amb-scene')) {
    if (typeof module !== 'undefined' && module.exports) module.exports = Ambiance;
    return;
  }

  const Couleurs = TEC.Couleurs;
  const Justesse = TEC.UIJustesse;
  const embed = /[?&]embed=1/.test(location.search);

  const scene = $('#amb-scene');
  const videos = [$('#amb-video-0'), $('#amb-video-1')];
  const canvas = $('#amb-halo');
  const g = canvas.getContext('2d');
  const ui = $('#amb-ui');

  let ctxAudio = null, flux = null, source = null, analyseur = null, tampon = null;
  let ram = 0, tPrec = 0, tPas = 0, enPause = false, microVoulu = false;
  let deviceId = '', sensibilite = 50;
  let videoActive = 0, jeton = 0, cleVideo = '', videoOn = true;
  let sourceMode = 'suivre', suit = 'accord';
  let corrigerTeintes = true;
  let teintesCarte = { personnage: {}, abstrait: {} };
  let dernierEtat = null, couleurAccordHsl = null;
  let cibleCourante = null; /* { pc, mineur } */
  let largeur = 0, hauteur = 0;
  let timerUi = 0, timerPause = 0;

  /* Signal lissé */
  const S = {
    niveau: 0, lent: 0, rmsBrut: 0,
    teinte: 28, teintePrec: 28,
    note: null,            /* { pc, midi, cents } lissée */
    histo: [],             /* dernières mesures valides */
    vuLe: 0,               /* dernier instant avec hauteur */
    stable: 0,             /* nb de trames sur la même note */
    pcStable: -1,
    faux: 0,               /* 0–1 lissé */
    derniereAttaque: -1e9,
    ondes: []
  };

  /* ----- Préférences ----- */
  function charger() {
    try {
      const s = JSON.parse(localStorage.getItem(STOCK) || 'null');
      if (s) {
        if (typeof s.deviceId === 'string') deviceId = s.deviceId;
        if (s.sensibilite >= 0 && s.sensibilite <= 100) sensibilite = s.sensibilite;
        if (typeof s.source === 'string') sourceMode = s.source;
        if (s.suit === 'tonalite' || s.suit === 'accord') suit = s.suit;
        if (typeof s.video === 'boolean') videoOn = s.video;
        if (SERIES_OK[s.serie]) serie = s.serie;
        if (typeof s.teintes === 'boolean') corrigerTeintes = s.teintes;
        return;
      }
      /* Première ouverture : on reprend l’entrée choisie dans Justesse & Son (ex. Silent Brass). */
      const j = JSON.parse(localStorage.getItem(STOCK_JUSTESSE) || 'null');
      if (j && typeof j.deviceId === 'string') deviceId = j.deviceId;
    } catch (e) { /* stockage indisponible */ }
  }
  function sauver() {
    try {
      localStorage.setItem(STOCK, JSON.stringify({
        deviceId: deviceId, sensibilite: sensibilite, source: sourceMode, suit: suit, video: videoOn, serie: serie, teintes: corrigerTeintes
      }));
    } catch (e) { /* ignore */ }
  }

  function alerte(msg) {
    const el = $('#amb-alerte');
    el.textContent = msg || '';
    el.hidden = !msg;
    majHauteurUi();
  }
  function etat(msg) { $('#amb-etat').textContent = msg || ''; }

  /* ----- Vidéo de fond ----- */
  function nomCible(c) { return NOMS[c.pc] + (c.mineur ? ' mineur' : ' majeur'); }

  function appliquerCible(c, force) {
    if (!c) return;
    const cle = serie + '|' + numeroVideo(c.pc, c.mineur) + '|' + (videoOn ? 1 : 0) + '|' + (corrigerTeintes ? 1 : 0);
    const iq = indexQuinteDePc(c.mineur ? c.pc + 3 : c.pc);
    const hsl = lireHsl(Couleurs.couleurTonalite(iq, c.mineur ? 'mineur' : 'majeur'));
    cibleCourante = c;
    couleurAccordHsl = hsl;
    if (hsl) scene.style.backgroundColor = 'hsl(' + hsl.h + ', 55%, 13%)';
    $('#amb-etiquette').textContent = nomCible(c);
    if (cle === cleVideo && !force) return;
    cleVideo = cle;
    if (!videoOn) {
      scene.classList.add('sans-video');
      videos.forEach(function (v) { v.pause(); });
      return;
    }
    scene.classList.remove('sans-video');
    fondu(urlVideo(c.pc, c.mineur));
  }

  function appliquerDureeFondu() {
    const ms = dureeFonduMs(dernierEtat && dernierEtat.tempo);
    document.documentElement.style.setProperty('--amb-fondu', ms + 'ms');
    return ms;
  }

  function filtreTeinte(url) {
    if (!corrigerTeintes) return '';
    const m = String(url || '').match(/(?:^|\/)(personnage|abstrait)\/(\d+)\.mp4(?:\?|$)/);
    if (!m) return '';
    const deg = (teintesCarte[m[1]] || {})[m[2]];
    if (deg == null || deg === 0) return '';
    return 'hue-rotate(' + deg + 'deg)';
  }
  function appliquerFiltre(el, url) {
    if (el) el.style.filter = filtreTeinte(url);
  }
  function appliquerFiltresCourants() {
    videos.forEach(function (v) {
      appliquerFiltre(v, v.currentSrc || v.getAttribute('src') || v.src || '');
    });
  }
  function chargerTeintes() {
    return fetch('data/ambiance-teintes.json?v=e23teintes')
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) {
        if (d && (d.personnage || d.abstrait)) {
          teintesCarte = { personnage: d.personnage || {}, abstrait: d.abstrait || {} };
        }
        appliquerFiltresCourants();
      })
      .catch(function () { /* sans le JSON, les clips restent tels quels */ });
  }

  function fondu(url) {
    const mon = ++jeton;
    const ms = appliquerDureeFondu();
    const suivante = videos[1 - videoActive];
    const ancienne = videos[videoActive];
    appliquerFiltre(suivante, url);
    const basculer = function () {
      if (mon !== jeton) return;
      suivante.classList.add('visible');
      ancienne.classList.remove('visible');
      videoActive = 1 - videoActive;
      window.setTimeout(function () {
        if (mon === jeton && videos[1 - videoActive] === ancienne) ancienne.pause();
      }, ms + 200);
    };
    suivante.onloadeddata = function () { suivante.onloadeddata = null; basculer(); };
    suivante.onerror = function () { suivante.onerror = null; /* le fond reste la couleur unie */ };
    suivante.src = url;
    suivante.load();
    const p = suivante.play();
    if (p && p.catch) p.catch(function () { /* lecture auto refusée : sans gravité */ });
  }

  /* Cible = ce que le sélecteur et l’état diffusé indiquent */
  function recalculerCible(force) {
    let c = null;
    if (sourceMode !== 'suivre') {
      const m = sourceMode.match(/^(maj|min)(\d+)$/);
      if (m) c = { pc: +m[2], mineur: m[1] === 'min' };
    } else if (dernierEtat && dernierEtat.enCours && dernierEtat.mode !== 'attente') {
      if (suit === 'accord') c = accordDepuisEtat(dernierEtat, Couleurs);
      if (!c) c = tonaliteDepuisEtat(dernierEtat, TEC.Theorie);
    }
    if (!c) c = cibleCourante || { pc: 0, mineur: false };
    appliquerCible(c, force);
    majEtatTexte();
  }

  function majEtatTexte(note) {
    const parts = [];
    if (sourceMode === 'suivre') {
      if (dernierEtat && dernierEtat.enCours && dernierEtat.mode !== 'attente') {
        const src = dernierEtat.mode === 'morceau' ? (dernierEtat.titre || 'morceau') : 'parcours';
        const acc = (suit === 'accord' && cibleCourante) ? (' · ' + nomCible(cibleCourante)) : '';
        parts.push('Lecture : ' + src + acc);
      } else {
        parts.push('En attente de la lecture');
      }
    } else parts.push('Tonalité manuelle');
    if (note) parts.push(note);
    etat(parts.join(' · '));
  }

  /* ----- Canal de la projection (réception seule) ----- */
  function ouvrirCanal() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const canal = new BroadcastChannel(NOM_CANAL);
      canal.onmessage = function (ev) {
        const d = ev.data || {};
        if (d.type !== 'etat') return;
        dernierEtat = d;
        if (sourceMode === 'suivre') recalculerCible(false);
      };
      canal.postMessage({ type: 'demande' });
    } catch (e) { /* canal indisponible : le sélecteur manuel reste utilisable */ }
  }

  /* ----- Micro ----- */
  function contraintes() {
    const audio = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
    if (deviceId) audio.deviceId = { exact: deviceId };
    return { audio: audio };
  }

  function relacher() {
    if (flux) flux.getTracks().forEach(function (t) { t.stop(); });
    flux = null;
    if (source) { try { source.disconnect(); } catch (e) { /* ignore */ } }
    source = null; analyseur = null;
  }

  function listerEntrees() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return Promise.resolve();
    return navigator.mediaDevices.enumerateDevices().then(function (devs) {
      const sel = $('#amb-entree');
      const entrees = devs.filter(function (d) { return d.kind === 'audioinput'; });
      sel.innerHTML = '';
      const o0 = document.createElement('option');
      o0.value = ''; o0.textContent = 'Entrée par défaut';
      sel.appendChild(o0);
      entrees.forEach(function (d, i) {
        const o = document.createElement('option');
        o.value = d.deviceId;
        o.textContent = d.label || ('Entrée ' + (i + 1));
        sel.appendChild(o);
      });
      if (deviceId && entrees.some(function (d) { return d.deviceId === deviceId; })) sel.value = deviceId;
      else { sel.value = ''; if (deviceId) { deviceId = ''; sauver(); } }
    }).catch(function () { /* ignore */ });
  }

  function demarrerMicro() {
    if (flux) return Promise.resolve();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alerte('Micro indisponible : ouvrez la page en https (ou http://localhost) dans Chrome ou Edge.');
      return Promise.reject(new Error('getUserMedia indisponible'));
    }
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!ctxAudio) ctxAudio = new AC();
    const reveil = ctxAudio.state === 'suspended' ? ctxAudio.resume() : Promise.resolve();
    return reveil.then(function () {
      return navigator.mediaDevices.getUserMedia(contraintes());
    }).catch(function (err) {
      if (deviceId) {
        alerte('Entrée choisie indisponible, repli sur l’entrée par défaut.');
        deviceId = ''; sauver();
        return navigator.mediaDevices.getUserMedia(contraintes());
      }
      throw err;
    }).then(function (s) {
      flux = s;
      source = ctxAudio.createMediaStreamSource(s);
      analyseur = ctxAudio.createAnalyser();
      analyseur.fftSize = 2048;
      analyseur.smoothingTimeConstant = 0;
      tampon = new Float32Array(analyseur.fftSize);
      source.connect(analyseur);
      microVoulu = true;
      alerte('');
      const b = $('#amb-micro');
      b.textContent = 'Arrêter le micro'; b.setAttribute('aria-pressed', 'true');
      $('#amb-attente').classList.add('cache');
      listerEntrees();
      lancerBoucle();
    }).catch(function (err) {
      alerte('Accès au micro refusé ou impossible (' + (err && err.name || err) + '). Autorisez le micro pour ce site.');
      throw err;
    });
  }

  function arreterMicro(garderVoulu) {
    relacher();
    if (!garderVoulu) microVoulu = false;
    const b = $('#amb-micro');
    b.textContent = 'Démarrer le micro'; b.setAttribute('aria-pressed', 'false');
    $('#amb-attente').classList.remove('cache');
    S.histo = []; S.note = null; S.stable = 0; S.pcStable = -1;
  }

  /* ----- Boucle d’analyse et de dessin ----- */
  function lancerBoucle() {
    if (ram || enPause) return;
    tPrec = 0;
    ram = requestAnimationFrame(image);
  }
  function stopperBoucle() {
    if (ram) cancelAnimationFrame(ram);
    ram = 0;
  }

  function mediane(v) {
    const s = v.slice().sort(function (a, b) { return a - b; });
    return s[Math.floor(s.length / 2)];
  }

  function analyser(t, dt) {
    let rms = 0;
    if (analyseur) {
      analyseur.getFloatTimeDomainData(tampon);
      let s = 0;
      for (let i = 0; i < tampon.length; i++) s += tampon[i] * tampon[i];
      rms = Math.sqrt(s / tampon.length);
    }
    /* Sensibilité : 50 = réglage neutre ; chaque palier de 50 = un facteur 10. */
    const gain = 5 * Math.pow(10, (sensibilite - 50) / 50);
    const seuilRms = 0.01 * Math.pow(10, -(sensibilite - 50) / 50);
    const cible = clamp(Math.pow(rms * gain, 0.75), 0, 1); /* léger écrasement : les nuances douces restent visibles */
    const k = cible > S.niveau ? 1 - Math.exp(-dt * 30) : 1 - Math.exp(-dt * 5); /* attaque vive, relâchement doux */
    S.niveau += (cible - S.niveau) * k;
    S.rmsBrut = rms;

    /* Attaque : le signal rapide dépasse nettement l’enveloppe lente. */
    S.lent += (cible - S.lent) * (1 - Math.exp(-dt * 4));
    if (cible > 0.12 && cible > S.lent * 1.7 + 0.05 && t - S.derniereAttaque > 140) {
      S.derniereAttaque = t;
      lancerOnde(clamp(0.4 + cible * 0.8, 0.4, 1));
    }

    /* Hauteur (moins souvent que l’image : le calcul est coûteux sur un PC modeste). */
    if (analyseur && Justesse && t - tPas >= PAS_HAUTEUR_MS) {
      tPas = t;
      const r = Justesse.detecterHauteur(tampon, ctxAudio.sampleRate, { rmsMin: seuilRms });
      if (r && r.clarte > 0.8) {
        const nt = Justesse.noteDe(r.freq, 440);
        S.histo.push({ midi: nt.midi, cents: nt.cents, exact: nt.exact });
        if (S.histo.length > 5) S.histo.shift();
        S.vuLe = t;
      } else if (S.histo.length) {
        S.histo.shift();
      }
      if (S.histo.length >= 3) {
        const midi = mediane(S.histo.map(function (h) { return h.midi; }));
        const mesures = S.histo.filter(function (h) { return h.midi === midi; });
        const cents = mediane(mesures.map(function (h) { return h.cents; }));
        const pc = ((midi % 12) + 12) % 12;
        if (pc === S.pcStable) S.stable++;
        else {
          const premiere = S.pcStable < 0;
          S.pcStable = pc; S.stable = 1;
          /* Changement de note sans nouvelle attaque (legato) : petite onde. */
          if (!premiere && t - S.derniereAttaque > 140 && S.niveau > 0.08) {
            S.derniereAttaque = t;
            lancerOnde(0.5);
          }
        }
        S.note = { pc: pc, midi: midi, cents: cents };
      } else if (!S.histo.length) {
        S.note = null; S.pcStable = -1; S.stable = 0;
      }
    }

    /* Teinte : suit la note jouée (après 2 mesures sur la même note), sinon l’accord/la tonalité. */
    let teinteCible = S.teinte;
    if (S.note && S.stable >= 2 && S.niveau > 0.02) {
      teinteCible = Couleurs.teinte(indexQuinteDePc(S.note.pc));
    } else if (couleurAccordHsl) {
      teinteCible = couleurAccordHsl.h;
    }
    /* Plus vif vers la couleur d’accord (changement de mesure), plus doux sur la note jouée. */
    const vitesseTeinte = (S.note && S.niveau > 0.02) ? 7 : 12;
    S.teinte = approcherTeinte(S.teinte, teinteCible, 1 - Math.exp(-dt * vitesseTeinte));

    /* Justesse : 0 = juste, 1 = faux, lissé. */
    const fauxCible = (S.note && S.niveau > 0.02) ? fauxDe(S.note.cents) : 0;
    S.faux += (fauxCible - S.faux) * (1 - Math.exp(-dt * 6));
  }

  function lancerOnde(force) {
    S.ondes.push({ t0: performance.now(), force: force, teinte: S.teinte });
    if (S.ondes.length > 6) S.ondes.shift();
  }

  function dimensionner() {
    const r = scene.getBoundingClientRect();
    /* Résolution limitée : le halo est flou, inutile de dessiner en 1080p sur un PC modeste. */
    const echelle = Math.min(1, 1280 / Math.max(1, r.width));
    const w = Math.max(2, Math.round(r.width * echelle));
    const h = Math.max(2, Math.round(r.height * echelle));
    if (w !== largeur || h !== hauteur) {
      largeur = w; hauteur = h;
      canvas.width = w; canvas.height = h;
    }
  }

  function dessiner(t, dt) {
    dimensionner();
    const W = largeur, H = hauteur;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    const cx = W / 2, cy = H / 2, m = Math.min(W, H);
    const niv = S.niveau;
    const respiration = 0.5 + 0.5 * Math.sin(t / 1800);
    const actif = analyseur ? 1 : 0;

    /* Vibration de teinte et scintillement quand la note est fausse. */
    const vib = S.faux * 28 * Math.sin(t / 55) * (0.4 + 0.6 * Math.sin(t / 137 + 1));
    const h = (S.teinte + vib + 360) % 360;
    const scint = 1 - S.faux * 0.35 * (0.5 + 0.5 * Math.sin(t / 37));

    const R = m * (0.13 + 0.42 * niv) + m * 0.015 * respiration * (1 - niv);
    const a = (0.1 + 0.18 * respiration * (1 - niv) * (actif ? 0.5 : 1) + 0.6 * niv) * scint;

    /* Grand halo */
    let gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 2.1);
    gr.addColorStop(0, 'hsla(' + h + ', 95%, 58%, ' + clamp(a, 0, 1) + ')');
    gr.addColorStop(0.45, 'hsla(' + h + ', 95%, 50%, ' + clamp(a * 0.55, 0, 1) + ')');
    gr.addColorStop(1, 'hsla(' + h + ', 95%, 45%, 0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);

    /* Cœur lumineux */
    const Rc = R * 0.55;
    gr = g.createRadialGradient(cx, cy, 0, cx, cy, Rc);
    gr.addColorStop(0, 'hsla(' + h + ', 80%, 88%, ' + clamp(0.12 + niv * 0.65, 0, 1) * scint + ')');
    gr.addColorStop(1, 'hsla(' + h + ', 90%, 60%, 0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(cx, cy, Rc, 0, Math.PI * 2); g.fill();

    /* Anneau net quand la note est juste et tenue */
    const juste = S.note && niv > 0.05 ? (1 - S.faux) * clamp(S.stable / 12, 0, 1) : 0;
    if (juste > 0.05) {
      g.strokeStyle = 'hsla(' + h + ', 85%, 80%, ' + (0.55 * juste * clamp(niv * 2, 0, 1)) + ')';
      g.lineWidth = Math.max(1.5, m * 0.004);
      g.beginPath(); g.arc(cx, cy, R * 1.05, 0, Math.PI * 2); g.stroke();
    }

    /* Étincelles quand la note est fausse */
    const n = Math.floor(S.faux * niv * 26);
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rr = R * (0.7 + Math.random() * 1.1);
      g.fillStyle = 'hsla(' + ((h + Math.random() * 50 - 25 + 360) % 360) + ', 90%, 82%, ' + (0.4 + Math.random() * 0.5) + ')';
      g.beginPath();
      g.arc(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 1 + Math.random() * m * 0.006, 0, Math.PI * 2);
      g.fill();
    }

    /* Ondes d’attaque */
    const maintenant = performance.now();
    S.ondes = S.ondes.filter(function (o) { return maintenant - o.t0 < 1900; });
    S.ondes.forEach(function (o) {
      const p = (maintenant - o.t0) / 1900;
      const ease = 1 - Math.pow(1 - p, 2);
      const rr = m * (0.1 + 0.85 * ease);
      const al = Math.pow(1 - p, 2) * 0.55 * o.force;
      g.strokeStyle = 'hsla(' + o.teinte + ', 90%, 72%, ' + al + ')';
      g.lineWidth = Math.max(1.5, m * 0.012 * (1 - p) + 1);
      g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.stroke();
    });
  }

  function image(t) {
    ram = requestAnimationFrame(image);
    const dt = tPrec ? Math.min(0.05, (t - tPrec) / 1000) : 0.016;
    tPrec = t;
    try {
      analyser(t, dt);
      dessiner(t, dt);
      if (S.note && S.niveau > 0.02) {
        const c = Math.round(S.note.cents);
        majEtatTexte(NOMS[S.note.pc] + ' ' + (c > 0 ? '+' : '') + c + ' ¢');
      }
    } catch (err) {
      console.error(err);
    }
  }

  /* ----- Plein écran, commandes, pause ----- */
  function pleinEcran() {
    const el = document.documentElement;
    if (document.fullscreenElement) {
      if (document.exitFullscreen) document.exitFullscreen();
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(function () { /* refusé */ });
    }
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
    if (!embed || document.fullscreenElement) {
      document.documentElement.style.setProperty('--amb-ui-h', '0px');
      return;
    }
    document.documentElement.style.setProperty('--amb-ui-h', ui.offsetHeight + 'px');
  }

  function mettreEnPause() {
    if (enPause) return;
    enPause = true;
    stopperBoucle();
    const etaitMicro = !!flux;
    if (etaitMicro) arreterMicro(true);
    videos.forEach(function (v) { v.pause(); });
  }
  function reprendre() {
    if (!enPause) return;
    enPause = false;
    if (videoOn) { const v = videos[videoActive]; if (v.src) { const p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    if (microVoulu) demarrerMicro().catch(function () {});
    else { lancerBoucle(); }
  }

  function remplirSelecteurTonalite() {
    const sel = $('#amb-source');
    [['maj', 'majeure'], ['min', 'mineure']].forEach(function (g2) {
      const og = document.createElement('optgroup');
      og.label = 'Tonalités ' + g2[1] + 's';
      for (let k = 0; k < 12; k++) {
        const iq = k; const pc = (7 * iq) % 12; /* ordre de la roue des quintes */
        const o = document.createElement('option');
        o.value = g2[0] + pc;
        o.textContent = NOMS[pc] + ' ' + (g2[0] === 'maj' ? 'majeur' : 'mineur');
        og.appendChild(o);
      }
      sel.appendChild(og);
    });
  }

  function init() {
    charger();
    remplirSelecteurTonalite();
    $('#amb-sens').value = String(sensibilite);
    $('#amb-source').value = sourceMode;
    if ($('#amb-source').value !== sourceMode) { sourceMode = 'suivre'; $('#amb-source').value = 'suivre'; }
    $('#amb-suit').value = suit;
    $('#amb-video-on').checked = videoOn;
    if ($('#amb-serie')) $('#amb-serie').value = serie;
    if ($('#amb-teintes')) $('#amb-teintes').checked = corrigerTeintes;
    $('#amb-micro').addEventListener('click', function () {
      if (flux) arreterMicro(false);
      else demarrerMicro().catch(function () {});
    });
    $('#amb-entree').addEventListener('change', function (ev) {
      deviceId = ev.target.value; sauver();
      if (flux) { relacher(); demarrerMicro().catch(function () {}); }
    });
    $('#amb-sens').addEventListener('input', function (ev) { sensibilite = +ev.target.value; sauver(); });
    $('#amb-source').addEventListener('change', function (ev) {
      sourceMode = ev.target.value; sauver(); recalculerCible(false);
    });
    $('#amb-suit').addEventListener('change', function (ev) {
      suit = ev.target.value; sauver(); recalculerCible(false);
    });
    $('#amb-video-on').addEventListener('change', function (ev) {
      videoOn = ev.target.checked; sauver(); recalculerCible(true);
    });
    if ($('#amb-serie')) $('#amb-serie').addEventListener('change', function (ev) {
      serie = normaliserSerie(ev.target.value); sauver(); recalculerCible(true);
    });
    if ($('#amb-teintes')) $('#amb-teintes').addEventListener('change', function (ev) {
      corrigerTeintes = ev.target.checked; sauver(); appliquerFiltresCourants();
    });
    window.addEventListener('storage', function (ev) {
      if (ev.key !== STOCK) return;
      charger();
      if ($('#amb-serie')) $('#amb-serie').value = serie;
      if ($('#amb-teintes')) $('#amb-teintes').checked = corrigerTeintes;
      if ($('#amb-video-on')) $('#amb-video-on').checked = videoOn;
      if ($('#amb-suit')) $('#amb-suit').value = suit;
      if ($('#amb-source') && sourceMode) $('#amb-source').value = sourceMode;
      recalculerCible(true);
    });
    $('#amb-plein').addEventListener('click', pleinEcran);
    document.addEventListener('keydown', function (ev) {
      const tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
      const k = ev.key.toLowerCase();
      if (k === 'f') { ev.preventDefault(); pleinEcran(); }
      else if (k === 'm') { ev.preventDefault(); $('#amb-micro').click(); }
      else if (k === 'c') { ev.preventDefault(); document.body.classList.toggle('ui-cachee'); window.clearTimeout(timerUi); }
    });
    ['mousemove', 'pointerdown', 'touchstart'].forEach(function (n) {
      document.addEventListener(n, montrerUi, { passive: true });
    });
    document.addEventListener('fullscreenchange', function () {
      if (embed) document.documentElement.classList.toggle('amb-embed', !document.fullscreenElement);
      majHauteurUi(); montrerUi();
    });
    window.addEventListener('resize', majHauteurUi);
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', function () { listerEntrees(); });
    }
    /* Pilotage par l’onglet du site (iframe) : pause quand l’onglet est masqué. */
    window.addEventListener('message', function (ev) {
      if (ev.origin !== location.origin || ev.source !== window.parent) return;
      const d = ev.data || {};
      if (d.tec !== 'ambiance') return;
      if (d.action === 'pause') mettreEnPause();
      else if (d.action === 'reprendre') reprendre();
      else if (d.action === 'micro') { if (!enPause) demarrerMicro().catch(function () {}); }
      else if (d.action === 'micro-off') arreterMicro(false);
    });

    listerEntrees();
    ouvrirCanal();
    chargerTeintes();
    recalculerCible(true);
    lancerBoucle();
    majHauteurUi();
    montrerUi();
    if (!Justesse || !Justesse.detecterHauteur) alerte('Détection de hauteur indisponible (justesse.js non chargé).');
    TEC.AmbianceUI = {
      etat: function () {
        return {
          micro: !!flux, niveau: S.niveau, teinte: S.teinte, faux: S.faux,
          note: S.note, cible: cibleCourante, video: cleVideo, source: sourceMode,
          ondes: S.ondes.length, enPause: enPause
        };
      },
      pause: mettreEnPause, reprendre: reprendre
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
