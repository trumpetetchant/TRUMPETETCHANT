/**
 * conducteur.js — « Conducteur » : toutes les pistes en piano roll néon (dessin repris de midi-test.js),
 * synchronisé avec la lecture du Répertoire ou avec un fichier MIDI chargé (js/midi-fichier.js).
 * ------------------------------------------------------------
 * Répertoire : la page de commande reste maîtresse (son, tempo, K1 à la mesure suivante, avance des paroles).
 *   Le Conducteur reçoit l’état par le BroadcastChannel « tec-projection » (lecture seule) et envoie lancer / pause /
 *   aller à (mesure, tour) sur le canal « tec-conducteur ». Il n’émet jamais sur « tec-projection » ni MIDI :
 *   la scène (teinte, glow) n’est pas touchée.
 * Fichier MIDI : lecture locale dans cette fenêtre (échantillons GM de la banque de sons, repli oscillateurs).
 * Couleurs d’instruments NEUTRES (blanc, gris, bleu acier désaturé) ; seules la luminosité et la trame varient.
 */
(function (global) {
  'use strict';

  /* ---------- Palette neutre : teintes froides très peu saturées, variations de luminosité et de trame ---------- */
  const PALETTE = [
    { c: '#f4f6fa', motif: 'plein' },      /* blanc */
    { c: '#7f9ab4', motif: 'plein' },      /* bleu acier */
    { c: '#a3abb5', motif: 'contour' },    /* gris clair */
    { c: '#5d7a94', motif: 'hachure' },    /* bleu-gris froid */
    { c: '#d5dbe3', motif: 'pointille' },  /* gris très clair */
    { c: '#8892a0', motif: 'plein' },      /* gris moyen */
    { c: '#b7c6d6', motif: 'hachure' },    /* bleu pâle */
    { c: '#6c7886', motif: 'contour' }     /* gris acier */
  ];
  const TETE = { c: '#eaf6ff', halo: 'rgba(160,210,255,.85)' };

  /* ---------- Fonctions pures (testées sous Node) ---------- */
  function midiDeFreq(f) { return Math.round(69 + 12 * Math.log2(f / 440)); }

  /**
   * Modèle d’un morceau du répertoire. Unité de temps = temps (noires) : construire(..., tempo 60) donne 1 s = 1 temps ;
   * la durée réelle dépend du tempo en vigueur (suivi barre par barre), donc un changement de tempo ne redessine rien.
   */
  function modeleRepertoire(id, nbTours) {
    const L = global.TEC && global.TEC.LectureMorceau;
    if (!L || !id) return null;
    const prep = L.construire(1, { id: id, nbTours: nbTours || undefined, tempo: 60 });
    if (!prep) return null;
    const melodie = prep.notes.map(function (n) { return { t: n.t, fin: n.t + n.duree, note: n.midi }; });
    const accords = [];
    prep.pads.forEach(function (p) {
      p.freqs.forEach(function (f) { accords.push({ t: p.t, fin: p.t + p.duree, note: midiDeFreq(f) }); });
    });
    const basse = prep.basses.map(function (b) { return { t: b.t, fin: b.t + b.duree, note: midiDeFreq(b.freq) }; });
    const pistes = [{ nom: 'Mélodie', notes: melodie }, { nom: 'Accords', notes: accords }, { nom: 'Basse', notes: basse }]
      .filter(function (p) { return p.notes.length; });
    const marques = prep.marquesMesure.map(function (m) { return { mesure: m.mesure, tour: m.tour, t: m.t, ticks: m.ticks }; });
    return { source: 'repertoire', id: id, nbToursDemande: nbTours || 0, unite: 'temps', duree: prep.duree, pistes: pistes, marques: marques, nbTours: prep.nbTours };
  }

  /** Modèle d’un fichier MIDI analysé (secondes). */
  function modeleMidi(analyse) {
    const pistes = analyse.pistes.filter(function (p) { return p.notes.length; }).map(function (p) {
      return {
        nom: p.nom, batterie: !!p.batterie, programme: p.programme, choix: 'auto', muet: false, solo: false,
        notes: p.notes.map(function (n) { return { t: n.t, fin: n.fin, note: n.note, vel: n.vel }; })
      };
    });
    let marques = [];
    try {
      const g = global.TEC.MidiFichier.mesures(analyse);
      marques = g.mesures.map(function (m) { return { mesure: m.n, tour: 1, t: m.t }; });
    } catch (e) { marques = []; }
    if (!marques.length) marques = [{ mesure: 1, tour: 1, t: 0 }];
    return { source: 'midi', analyse: analyse, unite: 's', duree: Math.max(0.1, analyse.duree), pistes: pistes, marques: marques };
  }

  /** Marque (mesure, tour) la plus proche en avant de `apres` quand le couple se répète. */
  function trouverMarque(modele, mesure, tour, apres) {
    const liste = modele.marques.filter(function (m) { return m.mesure === mesure && (tour == null || m.tour === tour); });
    if (!liste.length) return null;
    const suite = liste.filter(function (m) { return m.t >= (apres || 0) - 1e-6; });
    return suite.length ? suite[0] : liste[0];
  }
  function indexMarqueAuPoint(modele, pos) {
    let idx = 0;
    for (let i = 0; i < modele.marques.length; i++) if (modele.marques[i].t <= pos + 1e-6) idx = i;
    return idx;
  }
  function dureeMesureTemps(modele, i) {
    const m = modele.marques[i], suiv = modele.marques[i + 1];
    return (suiv ? suiv.t : modele.duree) - m.t;
  }

  /** Position (temps) d’après le dernier état du Répertoire : début de la mesure + écoulé × tempo réellement joué. */
  function positionSync(sync, modele, maintenant, dernierePos) {
    if (!sync || !modele) return null;
    const m = trouverMarque(modele, sync.mesure, sync.tour, (dernierePos || 0) - 0.5 * 4);
    if (!m) return null;
    const i = modele.marques.indexOf(m);
    const ecoule = Math.max(0, (maintenant - sync.stamp) / 1000);
    const dans = Math.min(dureeMesureTemps(modele, i), ecoule * (sync.tempo || 80) / 60);
    return m.t + dans;
  }

  /** Fenêtre visible [debut, fin] : la tête de lecture reste au quart gauche. */
  function fenetreVue(pos, taille, duree) {
    if (!taille || taille >= duree) return { debut: 0, fin: duree };
    let debut = pos - taille * 0.25;
    debut = Math.max(0, Math.min(duree - taille, debut));
    return { debut: debut, fin: debut + taille };
  }

  const API = { PALETTE: PALETTE, midiDeFreq: midiDeFreq, modeleRepertoire: modeleRepertoire, modeleMidi: modeleMidi,
    trouverMarque: trouverMarque, indexMarqueAuPoint: indexMarqueAuPoint, positionSync: positionSync, fenetreVue: fenetreVue };
  global.TEC = global.TEC || {};
  global.TEC.Conducteur = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof document === 'undefined' || !document.getElementById('cd-roll')) return;

  /* ====================== Interface (navigateur) ====================== */
  const $ = function (s) { return document.querySelector(s); };
  const modeTab = /[?&]mode=midi/.test(location.search);      /* onglet MIDI du site */
  const modePublic = /[?&]public=1/.test(location.search);    /* cellule de scène : visuel seul */
  const CLE = modeTab ? 'tec-conducteur-midi' : 'tec-conducteur';
  const CANAL_MIDI = 'tec-midi';
  const CANAL_PROJ = 'tec-projection';
  const CANAL_CMD = 'tec-conducteur';
  const embed = /[?&]embed=1/.test(location.search);
  const prefs = { source: 'repertoire', morceauId: '', zoom: 8, zoomV: 1, couleurs: 'blanc' };
  let modele = null;
  let sync = null;             /* Répertoire : { mesure, tour, stamp, tempo } pendant la lecture */
  let enCoursRep = false;
  let posPause = 0;            /* position figée (temps) quand rien ne joue */
  let dernierePos = 0;
  let infoRep = { accord: '', parole: '', suite: '', titre: '' };
  let canalCmd = null;
  let raf = 0;
  let distant = null;          /* MIDI joué dans l’onglet MIDI : { pos, stamp } */
  let modeleDistant = null;
  let canalProj = null, canalMidi = null, pubActif = false, pubMesure = -1, pubDernier = 0, pubT0 = 0;
  let glisse = null;           /* { cible: 'roll' | 'vue' } pendant un glisser */
  let motifs = null;

  /* Lecteur local (fichier MIDI) */
  const midi = { ctx: null, maitre: null, joue: false, departCtx: 0, departPos: 0, sources: [], pompe: 0, file: [], curseur: 0, bruit: null };

  function chargerPrefs() {
    try { const s = JSON.parse(localStorage.getItem(CLE) || 'null'); if (s) { Object.keys(prefs).forEach(function (k) { if (s[k] != null) prefs[k] = s[k]; }); } } catch (e) { /* ignore */ }
  }
  function sauverPrefs() { try { localStorage.setItem(CLE, JSON.stringify(prefs)); } catch (e) { /* ignore */ } }
  function typo(s) { return String(s == null ? '' : s).replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭'); }

  /* ---------- Position ---------- */
  function joue() { return prefs.source === 'midi' ? midi.joue : enCoursRep; }
  function position() {
    if (!modele) return 0;
    let p;
    if (prefs.source === 'midi') {
      p = midi.joue && midi.ctx ? midi.departPos + (midi.ctx.currentTime - midi.departCtx) : posPause;
    } else if (enCoursRep && distant) {
      p = distant.pos + (Date.now() - distant.stamp) / 1000;
    } else if (enCoursRep && sync) {
      p = positionSync(sync, modele, Date.now(), dernierePos);
      if (p == null) p = posPause;
    } else p = posPause;
    p = Math.max(0, Math.min(modele.duree, p));
    dernierePos = p;
    return p;
  }

  /* ---------- Commandes de transport ---------- */
  function envoyerCmd(cmd, m) {
    if (!canalCmd) return;
    try { canalCmd.postMessage({ type: 'cmd', cmd: cmd, morceauId: modele && modele.id, mesure: m && m.mesure, tour: m && m.tour }); } catch (e) { /* ignore */ }
  }
  function jouerPause() {
    if (!modele) return;
    if (prefs.source === 'midi') { if (midi.joue) midiPause(); else midiJouer(posPause); return; }
    if (enCoursRep) { posPause = position(); envoyerCmd('pause'); }
    else envoyerCmd('lancer', modele.marques[indexMarqueAuPoint(modele, posPause)]);
  }
  function aller(pos) {
    if (!modele) return;
    pos = Math.max(0, Math.min(modele.duree - 0.001, pos));
    if (prefs.source === 'midi') { if (midi.joue) midiJouer(pos); else posPause = pos; dessiner(); return; }
    const m = modele.marques[indexMarqueAuPoint(modele, pos)];
    posPause = m.t;
    if (enCoursRep) envoyerCmd('lancer', m);
    else { sync = null; }
    dessiner();
  }
  function allerMesure(delta) {
    if (!modele) return;
    const i = Math.max(0, Math.min(modele.marques.length - 1, indexMarqueAuPoint(modele, position() + 0.001) + delta));
    aller(modele.marques[i].t);
  }

  /* ---------- Lecteur MIDI local ---------- */
  function ctxAudio() {
    if (!midi.ctx) {
      midi.ctx = new (global.AudioContext || global.webkitAudioContext)();
      midi.maitre = midi.ctx.createGain(); midi.maitre.gain.value = 0.6;
      const comp = midi.ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 8;
      midi.maitre.connect(comp); comp.connect(midi.ctx.destination);
      const nb = Math.floor(midi.ctx.sampleRate * 0.05);
      midi.bruit = midi.ctx.createBuffer(1, nb, midi.ctx.sampleRate);
      const d = midi.bruit.getChannelData(0);
      for (let i = 0; i < nb; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / nb);
    }
    if (midi.ctx.state === 'suspended') midi.ctx.resume();
    return midi.ctx;
  }
  function formeOsc(p) {
    if (p.batterie) return 'batterie';
    const g = p.programme || 0;
    if (g >= 32 && g <= 39) return 'sine';
    if (g >= 56 && g <= 63) return 'sawtooth';
    if (g >= 64 && g <= 71) return 'square';
    return 'triangle';
  }
  function idBanque(p) {
    const B = global.TEC && global.TEC.Banque;
    const ch = p.choix || 'auto';
    if (ch === 'auto') return (!p.batterie && B && B.instrumentPourProgramme) ? B.instrumentPourProgramme(p.programme) : null;
    return ch.indexOf('banque:') === 0 ? ch.slice(7) : null;
  }
  function audible(p) {
    const solo = modele && modele.pistes.some(function (x) { return x.solo; });
    return solo ? (p.solo && !p.muet) : !p.muet;
  }
  function noteOn(piste, n, quand, duree) {
    const c = ctxAudio(), B = global.TEC && global.TEC.Banque;
    const banque = idBanque(piste);
    const choixOsc = piste.choix && piste.choix !== 'auto' && piste.choix.indexOf('banque:') !== 0 ? piste.choix : null;
    const vel = n.vel || 90;
    if (banque && B.prete(banque)) {
      const srcs = B.jouer({ ctx: c, dest: midi.maitre, id: banque, midi: n.note, quand: quand, duree: duree, amp: 0.9 * Math.max(0.2, vel / 127) });
      if (srcs) { srcs.forEach(function (s) { midi.sources.push(s); s.onended = function () { const k = midi.sources.indexOf(s); if (k >= 0) midi.sources.splice(k, 1); }; }); return; }
    }
    const g = c.createGain(), amp = 0.07 * Math.max(0.15, vel / 127);
    g.gain.setValueAtTime(0.0001, quand);
    g.gain.exponentialRampToValueAtTime(amp, quand + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, quand + Math.max(0.04, duree));
    g.connect(midi.maitre);
    const type = choixOsc || formeOsc(piste);
    if (type === 'batterie') { const s = c.createBufferSource(); s.buffer = midi.bruit; s.connect(g); s.start(quand); midi.sources.push(s); return; }
    const o = c.createOscillator();
    o.type = type; o.frequency.setValueAtTime(440 * Math.pow(2, (n.note - 69) / 12), quand);
    o.connect(g); o.start(quand); o.stop(quand + Math.max(0.05, duree) + 0.02);
    o.onended = function () { const k = midi.sources.indexOf(o); if (k >= 0) midi.sources.splice(k, 1); try { g.disconnect(); } catch (e) { /* ignore */ } };
    midi.sources.push(o);
  }
  function midiStopSources() { midi.sources.forEach(function (s) { try { s.stop(); } catch (e) { /* ignore */ } }); midi.sources = []; }
  function midiJouer(depuis) {
    if (!modele || modele.source !== 'midi') return;
    midiStopSources(); clearInterval(midi.pompe);
    const c = ctxAudio();
    midi.joue = true; midi.departCtx = c.currentTime + 0.08; midi.departPos = depuis;
    midi.file = [];
    modele.pistes.forEach(function (p) { p.notes.forEach(function (n) { if (n.fin > depuis) midi.file.push({ p: p, n: n }); }); });
    midi.file.sort(function (a, b) { return a.n.t - b.n.t; });
    midi.curseur = 0;
    const B = global.TEC && global.TEC.Banque;
    if (B && B.lier) { B.lier({ contexte: ctxAudio }); modele.pistes.forEach(function (p) { const id = idBanque(p); if (id) B.charger(id); }); }
    const pomper = function () {
      if (!midi.joue) return;
      const pos = midi.departPos + (c.currentTime - midi.departCtx);
      while (midi.curseur < midi.file.length && midi.file[midi.curseur].n.t < pos + 1.5) {
        const it = midi.file[midi.curseur++];
        const dt = Math.max(0, it.n.t - depuis);
        const quand = midi.departCtx + dt;
        if (quand + (it.n.fin - it.n.t) < c.currentTime) continue;
        if (!audible(it.p)) continue;
        noteOn(it.p, it.n, Math.max(quand, c.currentTime), Math.max(0.05, it.n.fin - Math.max(it.n.t, depuis)));
      }
      if (pos >= modele.duree) { midiPause(); posPause = 0; }
    };
    pomper(); midi.pompe = setInterval(function () { pomper(); publierEtat(false); }, 100);
    majBoutonJouer(); demarrerRaf(); publierEtat(true);
  }
  function midiPause() {
    if (midi.joue) posPause = Math.min(modele.duree, midi.departPos + (midi.ctx.currentTime - midi.departCtx));
    midi.joue = false; clearInterval(midi.pompe); midiStopSources(); majBoutonJouer(); publierEtat(true);
  }

  /* ---------- Dessin (repris de midi-test.js : fond sombre, notes, tête de lecture), style néon neutre ---------- */
  function motifHachure(g, couleur) {
    const k = couleur;
    if (motifs && motifs[k]) return motifs[k];
    const c = document.createElement('canvas'); c.width = c.height = 6;
    const x = c.getContext('2d'); x.strokeStyle = couleur; x.lineWidth = 1.2;
    x.beginPath(); x.moveTo(0, 6); x.lineTo(6, 0); x.stroke();
    motifs = motifs || {};
    motifs[k] = g.createPattern(c, 'repeat');
    return motifs[k];
  }
  function ajusterCanvas(cv) {
    const r = cv.getBoundingClientRect(), d = global.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return d;
  }
  function tailleFenetre() {
    if (!modele) return 0;
    if (!prefs.zoom) return modele.duree;
    const moy = modele.duree / Math.max(1, modele.marques.length);
    return Math.min(modele.duree, moy * prefs.zoom);
  }
  function dessinerPiste(g, piste, i, x0, y0, W, H, vue, pos, d) {
    let st = PALETTE[i % PALETTE.length];
    if (prefs.couleurs === 'roue' && couleurAccordCourant) st = { c: couleurAccordCourant, motif: st.motif };
    let min = 127, max = 0;
    piste.notes.forEach(function (n) { min = Math.min(min, n.note); max = Math.max(max, n.note); });
    if (max < min) { min = 48; max = 72; }
    min -= 1; max += 1;
    if (max - min < 11) { const m = (max + min) / 2; min = m - 5.5; max = m + 5.5; }
    if (prefs.zoomV && prefs.zoomV !== 1) { const c = (max + min) / 2, demi = (max - min) / 2 / prefs.zoomV; min = c - demi; max = c + demi; }
    const span = max - min + 1, haut = Math.max(2 * d, H / span - 1 * d);
    const echelle = W / (vue.fin - vue.debut);
    g.save();
    g.beginPath(); g.rect(x0, y0, W, H); g.clip();
    g.shadowColor = 'rgba(190,210,235,.55)'; g.shadowBlur = 6 * d;
    piste.notes.forEach(function (n) {
      if (n.fin < vue.debut || n.t > vue.fin) return;
      const x = x0 + (n.t - vue.debut) * echelle, w = Math.max(1.5 * d, (n.fin - n.t) * echelle - 1 * d);
      const y = y0 + H - ((n.note - min + 1) / span) * H;
      const sonne = pos >= n.t && pos < n.fin;
      g.globalAlpha = sonne ? 1 : (n.fin <= pos ? 0.4 : 0.8);
      g.shadowBlur = sonne ? 14 * d : 4 * d;
      if (piste.batterie) { g.fillStyle = st.c; g.fillRect(x, y0 + H * 0.5 - 3 * d, Math.max(2 * d, w), 6 * d); return; }
      if (st.motif === 'contour') { g.strokeStyle = st.c; g.lineWidth = 1.3 * d; g.strokeRect(x + .5 * d, y, w, haut); }
      else if (st.motif === 'hachure') { g.fillStyle = motifHachure(g, st.c); g.fillRect(x, y, w, haut); g.strokeStyle = st.c; g.lineWidth = 1 * d; g.strokeRect(x + .5 * d, y, w, haut); }
      else if (st.motif === 'pointille') { g.fillStyle = st.c; g.globalAlpha *= 0.6; g.fillRect(x, y, w, haut); g.globalAlpha = sonne ? 1 : 0.8; g.setLineDash([2 * d, 2 * d]); g.strokeStyle = st.c; g.lineWidth = 1 * d; g.strokeRect(x + .5 * d, y, w, haut); g.setLineDash([]); }
      else { g.fillStyle = st.c; g.fillRect(x, y, w, haut); }
    });
    g.restore();
  }
  function dessiner() {
    const cv = $('#cd-roll');
    if (!cv) return;
    const d = ajusterCanvas(cv), g = cv.getContext('2d'), W = cv.width, H = cv.height;
    g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H);
    const pos = position();
    if (!modele || !modele.pistes.length) {
      g.fillStyle = '#6d7885'; g.font = (14 * d) + 'px system-ui, sans-serif'; g.textAlign = 'center';
      g.fillText(prefs.source === 'midi' ? 'Chargez un fichier MIDI.' : 'Aucun morceau.', W / 2, H / 2);
      majTextes(pos); dessinerVue(pos);
      return;
    }
    const regle = 20 * d, marge = 70 * d, hauteurPistes = H - regle, n = modele.pistes.length, hl = hauteurPistes / n;
    const vue = fenetreVue(pos, tailleFenetre(), modele.duree);
    const x0 = marge, Wu = W - marge, echelle = Wu / (vue.fin - vue.debut);
    /* mesures : traits fins et numéros */
    g.font = (10 * d) + 'px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
    modele.marques.forEach(function (m, i) {
      if (m.t < vue.debut - 1e-6 || m.t > vue.fin) return;
      const x = x0 + (m.t - vue.debut) * echelle;
      const fort = (m.mesure % 4 === 1);
      g.strokeStyle = fort ? 'rgba(170,190,210,.38)' : 'rgba(150,170,190,.18)'; g.lineWidth = 1 * d;
      g.beginPath(); g.moveTo(x, regle * 0.1); g.lineTo(x, H); g.stroke();
      if (echelle * dureeMesureTemps(modele, i) > 22 * d) { g.fillStyle = '#8693a1'; g.fillText(String(m.mesure) + (prefs.source === 'repertoire' && m.tour > 1 && m.mesure === 1 ? ' (t.' + m.tour + ')' : ''), x + 3 * d, regle * 0.5); }
    });
    /* mesure en cours : bande à peine visible */
    const im = indexMarqueAuPoint(modele, pos);
    const xm = x0 + (modele.marques[im].t - vue.debut) * echelle, wm = dureeMesureTemps(modele, im) * echelle;
    g.fillStyle = 'rgba(190,210,235,.06)'; g.fillRect(xm, regle, wm, hauteurPistes);
    /* pistes */
    modele.pistes.forEach(function (p, i) {
      const y0 = regle + i * hl;
      g.strokeStyle = 'rgba(160,180,200,.22)'; g.lineWidth = 1 * d;
      g.beginPath(); g.moveTo(0, y0); g.lineTo(W, y0); g.stroke();
      dessinerPiste(g, p, i, x0, y0 + 2 * d, Wu, hl - 4 * d, vue, pos, d);
      g.fillStyle = PALETTE[i % PALETTE.length].c; g.globalAlpha = .85;
      g.font = (11 * d) + 'px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'top';
      const nom = (p.nom || '').length > 11 ? p.nom.slice(0, 10) + '…' : p.nom;
      g.fillText(nom, 6 * d, y0 + 5 * d); g.globalAlpha = 1;
    });
    /* tête de lecture néon */
    const xp = x0 + (pos - vue.debut) * echelle;
    g.save();
    g.shadowColor = TETE.halo; g.shadowBlur = 14 * d; g.strokeStyle = TETE.c; g.lineWidth = 1.6 * d;
    g.beginPath(); g.moveTo(xp, 0); g.lineTo(xp, H); g.stroke();
    g.restore();
    majTextes(pos);
    dessinerVue(pos);
  }
  function dessinerVue(pos) {
    const cv = $('#cd-vue');
    if (!cv) return;
    const d = ajusterCanvas(cv), g = cv.getContext('2d'), W = cv.width, H = cv.height;
    g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H);
    if (!modele) return;
    modele.pistes.forEach(function (p, i) {
      const st = PALETTE[i % PALETTE.length];
      const hy = H / modele.pistes.length;
      g.fillStyle = st.c; g.globalAlpha = .55;
      p.notes.forEach(function (n) { g.fillRect((n.t / modele.duree) * W, i * hy + 1, Math.max(1, ((n.fin - n.t) / modele.duree) * W), Math.max(1, hy - 2)); });
    });
    g.globalAlpha = 1;
    const vue = fenetreVue(pos, tailleFenetre(), modele.duree);
    g.strokeStyle = 'rgba(190,210,235,.4)'; g.lineWidth = 1 * d;
    g.strokeRect((vue.debut / modele.duree) * W, 1, Math.max(2, ((vue.fin - vue.debut) / modele.duree) * W), H - 2);
    g.save(); g.shadowColor = TETE.halo; g.shadowBlur = 8 * d; g.strokeStyle = TETE.c; g.lineWidth = 1.5 * d;
    const x = (pos / modele.duree) * W; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.restore();
  }

  /* ---------- Textes : accord discret, position, paroles ---------- */
  function majTextes(pos) {
    const posEl = $('#cd-position'), acc = $('#cd-accord'), par = $('#cd-parole'), suite = $('#cd-parole-suite');
    if (!modele) { if (posEl) posEl.textContent = '—'; return; }
    const im = indexMarqueAuPoint(modele, pos), m = modele.marques[im];
    if (posEl) posEl.textContent = 'Mesure ' + m.mesure + (modele.source === 'repertoire' ? ' · tour ' + m.tour : '') + (modele.source === 'midi' ? ' · ' + formatS(pos) + ' / ' + formatS(modele.duree) : '');
    if (prefs.source === 'repertoire') {
      acc.textContent = (enCoursRep && infoRep.accord) ? typo(infoRep.accord) : '—';
      par.textContent = enCoursRep ? infoRep.parole : ''; suite.textContent = enCoursRep ? infoRep.suite : '';
    } else {
      let a = null;
      try {
        if (!modele.grille) modele.grille = global.TEC.MidiFichier.mesures(modele.analyse);
        const mm = modele.grille.mesures[im]; a = mm && mm.accord;
      } catch (e) { a = null; }
      acc.textContent = a ? typo(a.nom) : '—';
      couleurAccordCourant = a ? accordCouleur(a) : null;
      const pl = modele.analyse.paroles || []; let idx = -1;
      pl.forEach(function (l, k) { if (modele.analyse.secondes(l.tick) <= pos) idx = k; });
      par.textContent = idx >= 0 ? pl[idx].texte : ''; suite.textContent = idx + 1 < pl.length ? pl[idx + 1].texte : '';
    }
  }
  function formatS(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function majBoutonJouer() { const b = $('#cd-jouer'); if (b) { b.textContent = joue() ? '❚❚' : '▶'; b.setAttribute('aria-pressed', joue() ? 'true' : 'false'); } }

  /* ---------- Boucle d’animation (seulement pendant la lecture) ---------- */
  function demarrerRaf() {
    if (raf) return;
    const tour = function () {
      raf = 0;
      dessiner();
      publierEtat(false);
      if (joue()) raf = requestAnimationFrame(tour);
    };
    raf = requestAnimationFrame(tour);
  }

  /* ---------- Sources ---------- */
  function titreMeta(t, m) { $('#cd-titre').textContent = t; $('#cd-meta').textContent = m; }
  function chargerRepertoire(id, nbTours) {
    const data = global.TEC.RepertoireData;
    const fiche = data && data.morceaux ? data.morceaux.filter(function (x) { return x.id === id; })[0] : null;
    modele = modeleRepertoire(id, nbTours);
    prefs.morceauId = id; sauverPrefs();
    if (!modele) { titreMeta('Conducteur', 'Morceau sans partition : pas de pistes à afficher.'); dessiner(); return; }
    $('#cd-morceau').value = id;
    infoRep.titre = fiche ? fiche.titre : id;
    titreMeta(infoRep.titre, 'Pistes : ' + modele.pistes.map(function (p) { return p.nom; }).join(', ') + ' · ' + modele.marques.length + ' mesures (' + modele.nbTours + ' tour' + (modele.nbTours > 1 ? 's' : '') + ')');
    dessiner();
  }
  function chargerFichier(f) {
    if (!f) return;
    f.arrayBuffer().then(function (buf) {
      midiPause();
      const analyse = global.TEC.MidiFichier.lire(buf);
      modele = modeleMidi(analyse); posPause = 0;
      titreMeta(analyse.titre || f.name, modele.pistes.length + ' pistes · ' + modele.marques.length + ' mesures · ' + formatS(analyse.duree));
      construirePanneauPistes(); emettreModele();
      dessiner();
    }).catch(function (err) { titreMeta('Conducteur', 'Lecture impossible : ' + err.message); });
  }
  function changerSource(src) {
    if (prefs.source === 'midi' && src !== 'midi') midiPause();
    prefs.source = src; sauverPrefs();
    $('#cd-source').value = src;
    $('#cd-champ-morceau').hidden = src !== 'repertoire';
    $('#cd-champ-fichier').hidden = src !== 'midi';
    posPause = 0; sync = null;
    if (src === 'repertoire') { chargerRepertoire(prefs.morceauId || $('#cd-morceau').value); majSuivi(); }
    else { modele = null; titreMeta('Conducteur', 'Choisissez un fichier MIDI (.mid) : il reste sur votre appareil.'); $('#cd-suivi').textContent = 'Lecture locale'; dessiner(); }
    majBoutonJouer();
  }
  function majSuivi() { $('#cd-suivi').textContent = prefs.source !== 'repertoire' ? 'Lecture locale' : (enCoursRep ? 'Suit la lecture du Répertoire' : 'Répertoire à l’arrêt'); }

  /* ---------- Onglet MIDI : panneau des pistes (instrument, muet, solo) ---------- */
  function construirePanneauPistes() {
    const hote = $('#cd-pistes');
    if (!hote) return;
    hote.innerHTML = '';
    hote.hidden = !modele || modele.source !== 'midi';
    if (hote.hidden) return;
    const B = global.TEC.Banque;
    const opts = [['auto', 'Selon le programme GM']];
    if (B && B.CATALOGUE) B.CATALOGUE.forEach(function (c) { if (c.id !== 'synthe' && c.id !== 'cornet') opts.push(['banque:' + c.id, c.nom]); });
    opts.push(['sawtooth', 'Synthé : cuivre'], ['triangle', 'Synthé : doux'], ['sine', 'Synthé : sinus'], ['square', 'Synthé : carré'], ['batterie', 'Percussion (bruit)']);
    modele.pistes.forEach(function (p, i) {
      const l = document.createElement('div'); l.className = 'cd-piste';
      const pas = document.createElement('span'); pas.className = 'cd-pastille'; pas.style.background = PALETTE[i % PALETTE.length].c;
      const nom = document.createElement('span'); nom.className = 'cd-piste-nom';
      let gm = ''; try { gm = global.TEC.MidiFichier.nomProgramme(p.programme || 0, p.batterie); } catch (e) { gm = ''; }
      nom.textContent = (p.nom || ('Piste ' + (i + 1))) + (gm ? ' · ' + gm : '');
      const sel = document.createElement('select');
      opts.forEach(function (o) { const op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; sel.appendChild(op); });
      sel.value = p.choix || 'auto';
      sel.addEventListener('change', function () {
        p.choix = sel.value;
        const id = idBanque(p); if (id && B && B.charger) B.charger(id);
      });
      function caseA(lib, cle) {
        const lb = document.createElement('label'); const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!p[cle];
        cb.addEventListener('change', function () { p[cle] = cb.checked; });
        lb.appendChild(cb); lb.appendChild(document.createTextNode(' ' + lib)); return lb;
      }
      l.append(pas, nom, sel, caseA('Muet', 'muet'), caseA('Solo', 'solo'));
      hote.appendChild(l);
    });
  }

  /* ---------- Diffusion de l’onglet MIDI vers la scène (paroles, grille, couleur de l’accord) ---------- */
  function accordCouleur(a) {
    const Th = global.TEC.Theorie, C = global.TEC.Couleurs;
    if (!a || !Th || !C) return null;
    const q = /^m(?!aj)/.test(a.qualite) ? 'min' : (a.qualite === 'dim' ? 'dim' : 'maj');
    try { return C.couleurTonalite(Th.indexQuinteAccord(a.fondamentale, q), Th.estQualiteMineure(q) ? 'mineur' : 'majeur'); } catch (e) { return null; }
  }
  function grilleMidi() {
    if (!modele.grille) modele.grille = global.TEC.MidiFichier.mesures(modele.analyse);
    return modele.grille;
  }
  function idMidi() { return 'midi-' + (modele.analyse.titre || '') + '-' + modele.duree.toFixed(1) + '-' + modele.pistes.reduce(function (s, p) { return s + p.notes.length; }, 0); }
  function tonaliteEstimee() {
    const cpt = {};
    grilleMidi().mesures.forEach(function (m) { if (m.accord) { const k = m.accord.fondamentale + (/^m(?!aj)/.test(m.accord.qualite) ? 'm' : ''); cpt[k] = (cpt[k] || 0) + 1; } });
    const ks = Object.keys(cpt).sort(function (a, b) { return cpt[b] - cpt[a]; });
    const Th = global.TEC.Theorie;
    for (let i = 0; i < ks.length; i++) { try { if (Th.getTonalite(ks[i])) return ks[i]; } catch (e) { /* suivant */ } }
    return null;
  }
  function emettreModele() {
    if (!modeTab || !canalMidi || !modele || modele.source !== 'midi') return;
    try {
      const g = grilleMidi();
      const sig = g.signature || { num: 4, den: 4 };
      const t0 = modele.analyse.tempos && modele.analyse.tempos[0];
      modele.idDiffusion = idMidi();
      modeleDiffuse = {
        type: 'modele', id: modele.idDiffusion, titre: modele.analyse.titre || '',
        meta: sig.num + '/' + sig.den + (t0 ? ' · noire = ' + t0.bpm : '') + ' · accords estimés',
        grille: g.mesures.map(function (m) { return { n: m.n, symbole: m.accord ? typo(m.accord.nom) : '—', couleur: accordCouleur(m.accord), vide: !m.accord }; }),
        tonaliteId: tonaliteEstimee(),
        duree: modele.duree,
        paroles: global.TEC.MidiFichier.parolesAffichage ? global.TEC.MidiFichier.parolesAffichage(modele.analyse) : null,
        conducteur: {
          duree: modele.duree, marques: modele.marques,
          pistes: modele.pistes.map(function (p) { return { nom: p.nom, batterie: p.batterie, programme: p.programme, notes: p.notes.map(function (n) { return { t: n.t, fin: n.fin, note: n.note }; }) }; })
        }
      };
      canalMidi.postMessage(modeleDiffuse);
    } catch (e) { console.error(e); }
  }
  let modeleDiffuse = null;
  function publierEtat(force) {
    if (!modeTab || !canalProj) return;
    const now = Date.now();
    if (!modele || modele.source !== 'midi' || !midi.joue) {
      if (pubActif) { pubActif = false; pubMesure = -1; try { canalProj.postMessage({ type: 'etat', mode: 'attente', enCours: false, t0: null, maintenant: now }); } catch (e) { /* ignore */ } }
      return;
    }
    const pos = position(), im = indexMarqueAuPoint(modele, pos), m = modele.marques[im];
    if (!force && im === pubMesure && now - pubDernier < 1000) return;
    pubMesure = im; pubDernier = now;
    if (!pubActif) pubT0 = now;
    pubActif = true;
    let a = null;
    try { const mm = grilleMidi().mesures[im]; a = mm && mm.accord; } catch (e) { a = null; }
    const pl = modele.analyse.paroles || []; let idx = -1;
    pl.forEach(function (l, k) { if (modele.analyse.secondes(l.tick) <= pos) idx = k; });
    const q = a && (/^m(?!aj)/.test(a.qualite) ? 'min' : (a.qualite === 'dim' ? 'dim' : 'maj'));
    try {
      canalProj.postMessage({
        type: 'etat', mode: 'midi', enCours: true, t0: pubT0, maintenant: now, pos: pos,
        titre: modele.analyse.titre || '', midiId: modele.idDiffusion || idMidi(), mesure: m.mesure, tour: 1, tempo: 0,
        tonaliteId: (modeleDiffuse && modeleDiffuse.tonaliteId) || 'C', instrumentId: 'trompette-c',
        accord: a ? { symbole: typo(a.nom), qualite: q, fondamentale: a.fondamentale, couleur: accordCouleur(a), mesure: m.mesure } : null,
        paroleCourante: idx >= 0 ? pl[idx].texte : '', paroleCouranteSuite: '', paroleSuivante: idx + 1 < pl.length ? pl[idx + 1].texte : '',
        figure: []
      });
    } catch (e) { /* canal fermé */ }
  }

  let couleurAccordCourant = null;
  /* ---------- Cellule de scène : barre de réglages qui se replie (zoom temps, zoom hauteur, couleurs) ---------- */
  function reglerPublic() {
    const barre = document.createElement('div');
    barre.className = 'cd-reglages';
    barre.innerHTML = '<button type="button" data-z="-1" title="Dézoomer (molette)">−</button><span data-zoom-txt></span><button type="button" data-z="1" title="Zoomer (molette)">+</button>' +
      '<button type="button" data-v="-1" title="Hauteur : moins">↕−</button><button type="button" data-v="1" title="Hauteur : plus">↕+</button>' +
      '<button type="button" data-c title="Couleurs : blanc / roue">◐</button>';
    document.body.appendChild(barre);
    const zoomsT = [2, 4, 8, 16, 32, 0];
    function maj() { const t = barre.querySelector('[data-zoom-txt]'); t.textContent = prefs.zoom ? prefs.zoom + ' m.' : 'tout'; barre.querySelector('[data-c]').textContent = prefs.couleurs === 'roue' ? '◉ roue' : '◐ blanc'; }
    function zoomT(sens) {
      let i = zoomsT.indexOf(Number(prefs.zoom)); if (i < 0) i = 2;
      i = Math.max(0, Math.min(zoomsT.length - 1, i - sens)); /* molette vers le haut = zoom avant (moins de mesures) */
      prefs.zoom = zoomsT[i]; sauverPrefs(); maj(); dessiner();
    }
    function zoomV(sens) { prefs.zoomV = Math.max(0.5, Math.min(4, (prefs.zoomV || 1) * (sens > 0 ? 1.25 : 0.8))); sauverPrefs(); dessiner(); }
    barre.addEventListener('click', function (ev) {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.z) zoomT(Number(b.dataset.z));
      else if (b.dataset.v) zoomV(Number(b.dataset.v));
      else if (b.hasAttribute('data-c')) { prefs.couleurs = prefs.couleurs === 'roue' ? 'blanc' : 'roue'; sauverPrefs(); maj(); dessiner(); }
    });
    let minuteur = 0;
    function montrer() { barre.classList.add('visible'); clearTimeout(minuteur); minuteur = setTimeout(function () { barre.classList.remove('visible'); }, 1500); }
    document.addEventListener('mousemove', montrer, { passive: true });
    document.addEventListener('wheel', function (ev) {
      ev.preventDefault(); montrer();
      if (ev.shiftKey) zoomV(ev.deltaY < 0 ? 1 : -1); else zoomT(ev.deltaY < 0 ? 1 : -1);
    }, { passive: false });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === '+' || ev.key === '=') zoomT(1); else if (ev.key === '-') zoomT(-1);
      else if (ev.key === 'c' || ev.key === 'C') { prefs.couleurs = prefs.couleurs === 'roue' ? 'blanc' : 'roue'; sauverPrefs(); maj(); dessiner(); }
    });
    maj();
  }

  /* ---------- Réception de l’état du Répertoire ---------- */
  function surEtat(e) {
    if (!e || e.type !== 'etat' || prefs.source !== 'repertoire') return;
    const avant = enCoursRep;
    if (e.enCours && e.mode === 'midi') {
      if (!modeleDistant) { if (canalMidi) try { canalMidi.postMessage({ type: 'demande' }); } catch (er) { /* ignore */ } return; }
      if (!modele || modele.id !== modeleDistant.id) {
        const c = modeleDistant.conducteur;
        modele = { source: 'midi-distant', id: modeleDistant.id, unite: 's', duree: c.duree, pistes: c.pistes, marques: c.marques, nbTours: 1 };
        titreMeta(modeleDistant.titre || 'MIDI', c.pistes.length + ' pistes · ' + c.marques.length + ' mesures');
      }
      enCoursRep = true; sync = null; distant = { pos: e.pos || 0, stamp: e.maintenant || Date.now() };
      infoRep.accord = (e.accord && e.accord.symbole) || ''; couleurAccordCourant = (e.accord && e.accord.couleur) || null;
      infoRep.parole = e.paroleCourante || ''; infoRep.suite = e.paroleSuivante || '';
      demarrerRaf();
      if (avant !== enCoursRep) { majBoutonJouer(); majSuivi(); }
      return;
    }
    if (e.enCours && e.mode === 'parcours') {
      /* Parcours : pas de piano roll, seulement l’accord en cours en texte */
      if (enCoursRep && modele) posPause = position();
      enCoursRep = false; sync = null; distant = null;
      const a = $('#cd-accord'), p = $('#cd-parole'), s = $('#cd-parole-suite');
      if (a) a.textContent = (e.accord && e.accord.symbole) ? typo(e.accord.symbole) : '—';
      if (p) p.textContent = typo((e.tonaliteNom || '') + (e.parcoursLibelle ? ' · ' + e.parcoursLibelle : ''));
      if (s) s.textContent = '';
      return;
    }
    if (e.enCours && e.mode === 'morceau') {
      distant = null;
      if (e.morceauId && (!modele || modele.id !== e.morceauId || (e.nbTours && modele.nbTours !== e.nbTours))) chargerRepertoire(e.morceauId, e.nbTours && e.nbTours !== (modele && modele.nbTours) ? e.nbTours : undefined);
      enCoursRep = true;
      sync = { mesure: e.mesure || 1, tour: e.tour || 1, stamp: e.debutMesure || e.maintenant || Date.now(), tempo: e.tempoBarre || e.tempo || 80 };
      infoRep.accord = (e.accord && e.accord.symbole) || ''; couleurAccordCourant = (e.accord && e.accord.couleur) || null;
      infoRep.parole = e.paroleCourante || ''; infoRep.suite = e.paroleSuivante || '';
      demarrerRaf();
    } else {
      if (enCoursRep && modele) posPause = position();
      enCoursRep = false; sync = null; distant = null;
    }
    if (avant !== enCoursRep) { majBoutonJouer(); majSuivi(); dessiner(); }
  }

  /* ---------- Souris, tactile, clavier ---------- */
  function posDepuisEvt(ev, cible) {
    const cv = cible === 'vue' ? $('#cd-vue') : $('#cd-roll'), r = cv.getBoundingClientRect();
    if (!modele) return 0;
    if (cible === 'vue') return Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * modele.duree;
    const marge = 70; /* marge des étiquettes, en px CSS (voir dessiner) */
    const vue = fenetreVue(position(), tailleFenetre(), modele.duree);
    const f = Math.max(0, Math.min(1, (ev.clientX - r.left - marge) / (r.width - marge)));
    return vue.debut + f * (vue.fin - vue.debut);
  }
  function lierPointeur(cible) {
    const cv = cible === 'vue' ? $('#cd-vue') : $('#cd-roll');
    let base = 0, depart = 0, vueFigee = null, dernierAller = 0;
    cv.addEventListener('pointerdown', function (ev) {
      if (!modele) return;
      cv.setPointerCapture && cv.setPointerCapture(ev.pointerId);
      glisse = { cible: cible };
      depart = ev.clientX; base = position(); vueFigee = fenetreVue(base, tailleFenetre(), modele.duree);
      if (cible === 'vue') aller(posDepuisEvt(ev, 'vue'));
      else aller(posDepuisEvt(ev, 'roll'));
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!glisse || glisse.cible !== cible) return;
      const now = Date.now();
      if (now - dernierAller < 120) return;   /* en Répertoire, chaque saut relance la lecture : on espace les ordres */
      dernierAller = now;
      aller(posDepuisEvt(ev, cible));
    });
    const fin = function (ev) { if (glisse && glisse.cible === cible) { aller(posDepuisEvt(ev, cible)); glisse = null; } };
    cv.addEventListener('pointerup', fin);
    cv.addEventListener('pointercancel', function () { glisse = null; });
  }
  function surClavier(ev) {
    const t = ev.target && ev.target.tagName;
    if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') return;
    if (ev.key === ' ') { ev.preventDefault(); jouerPause(); }
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); allerMesure(ev.shiftKey ? 4 : 1); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); allerMesure(ev.shiftKey ? -4 : -1); }
    else if (ev.key === 'Home') { ev.preventDefault(); aller(0); }
  }

  function init() {
    chargerPrefs();
    if (embed) document.documentElement.classList.add('cd-embed');
    const data = global.TEC.RepertoireData;
    const sel = $('#cd-morceau');
    const morceaux = ((data && data.morceaux) || []).filter(function (m) { return global.TEC.PARTITIONS && global.TEC.PARTITIONS[m.id]; });
    sel.innerHTML = morceaux.map(function (m) { return '<option value="' + m.id + '">' + m.titre.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</option>'; }).join('');
    if (!prefs.morceauId || !morceaux.some(function (m) { return m.id === prefs.morceauId; })) prefs.morceauId = morceaux.length ? morceaux[0].id : '';
    $('#cd-zoom').value = String(prefs.zoom);
    $('#cd-source').addEventListener('change', function (ev) { changerSource(ev.target.value); });
    sel.addEventListener('change', function () { posPause = 0; sync = null; chargerRepertoire(sel.value); });
    $('#cd-fichier').addEventListener('change', function (ev) { chargerFichier(ev.target.files[0]); });
    $('#cd-zoom').addEventListener('change', function (ev) { prefs.zoom = Number(ev.target.value); sauverPrefs(); dessiner(); });
    $('#cd-jouer').addEventListener('click', jouerPause);
    $('#cd-plus').addEventListener('click', function () { allerMesure(1); });
    $('#cd-moins').addEventListener('click', function () { allerMesure(-1); });
    $('#cd-debut').addEventListener('click', function () { aller(0); });
    if (!modePublic) { lierPointeur('roll'); lierPointeur('vue'); document.addEventListener('keydown', surClavier); }
    if (modePublic) { document.documentElement.classList.add('cd-public'); reglerPublic(); }
    if (modeTab) document.documentElement.classList.add('cd-mode-midi');
    global.addEventListener('resize', dessiner);
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const cp = canalProj = new BroadcastChannel(CANAL_PROJ);
        cp.onmessage = function (ev) {
          const d = ev.data || {};
          if (modeTab) { if (d.type === 'demande') publierEtat(true); return; }
          surEtat(d);
        };
        if (!modeTab) cp.postMessage({ type: 'demande' });
        canalCmd = new BroadcastChannel(CANAL_CMD);
        canalMidi = new BroadcastChannel(CANAL_MIDI);
        canalMidi.onmessage = function (ev) {
          const d = ev.data || {};
          if (modeTab) { if (d.type === 'demande') emettreModele(); return; }
          if (d.type === 'modele') modeleDistant = d;
        };
        if (!modeTab) canalMidi.postMessage({ type: 'demande' });
      } catch (e) { /* canaux indisponibles */ }
    }
    global.addEventListener('message', function () { /* scène : réservé (pause/reprise), sans effet ici */ });
    changerSource(modeTab ? 'midi' : (embed ? 'repertoire' : (prefs.source === 'midi' ? 'midi' : 'repertoire')));
  }
  global.TEC.ConducteurUI = { aller: aller, allerMesure: allerMesure, jouerPause: jouerPause, position: position, modele: function () { return modele; }, etat: function () { return { enCoursRep: enCoursRep, sync: sync, posPause: posPause, source: prefs.source }; }, surEtat: surEtat };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
