/**
 * justesse-vue.js — Vue « Analyse du son » (Scène ou fenêtre autonome)
 * ------------------------------------------------------------
 * Réutilise TEC.UIJustesse (YIN, noteDe, nomNote). N’initialise pas
 * l’onglet Justesse & Son (celui-ci ne se lance que s’il trouve son panneau).
 * Style néon : note colorée, aiguille en tube, vert stable si juste, scintillement si faux.
 * Micro : getUserMedia propre à cette vue (Chrome autorise plusieurs flux en parallèle).
 * Pilotage par l’iframe parente (postMessage tec: 'justesse-vue', actions pause / reprendre / micro / micro-off).
 * Instrument : lu dans le BroadcastChannel « tec-projection » (lecture seule) ou dans tec-justesse.
 */
(function (global) {
  'use strict';

  const $ = function (s) { return document.querySelector(s); };
  const TOL = 10;
  const FENETRE_S = 8;
  const Justesse = function () { return global.TEC && global.TEC.UIJustesse; };

  let ctx = null, source = null, analyseur = null, tampon = null, flux = null;
  let ram = 0, enPause = false, microVoulu = false, deviceId = '', sansTraitement = true;
  let la = 440, instrument = 'trompette-c', volumeLisse = 0;
  let historique = [];
  const piste = []; /* { t, cents|null } pour la courbe live */
  let tUi = 0;

  function echapper(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function transposition() { return instrument === 'cornet-sib' ? 2 : 0; }

  function chargerPrefs() {
    try {
      const s = JSON.parse(localStorage.getItem('tec-justesse-vue') || 'null') || {};
      const j = JSON.parse(localStorage.getItem('tec-justesse') || 'null') || {};
      const src = Object.assign({}, j, s);
      if (src.instrument === 'cornet-sib' || src.instrument === 'trompette-c') instrument = src.instrument;
      if (src.la >= 415 && src.la <= 466) la = src.la;
      if (typeof src.deviceId === 'string') deviceId = src.deviceId;
      if (typeof src.sansTraitement === 'boolean') sansTraitement = src.sansTraitement;
    } catch (e) { /* ignore */ }
  }
  function sauverPrefs() {
    try { localStorage.setItem('tec-justesse-vue', JSON.stringify({ instrument: instrument, la: la, deviceId: deviceId, sansTraitement: sansTraitement })); }
    catch (e) { /* ignore */ }
  }

  function alerte(msg) {
    const el = $('#jv-alerte');
    if (!el) return;
    el.hidden = !msg;
    el.textContent = msg || '';
  }

  function teinteNote(midi) {
    const Couleurs = global.TEC && global.TEC.Couleurs;
    const pc = ((midi % 12) + 12) % 12;
    const iq = (pc * 7) % 12;
    const h = Couleurs ? Couleurs.teinte(iq) : ((28 + 30 * iq) % 360);
    return { css: 'hsl(' + h + ', 70%, 58%)', clair: 'hsl(' + h + ', 80%, 78%)' };
  }

  function appliquerTeinte(midi) {
    if (midi == null) {
      document.documentElement.style.setProperty('--jv-teinte', '#c9a36a');
      document.documentElement.style.setProperty('--jv-clair', '#ffe7b0');
      return;
    }
    const t = teinteNote(midi);
    document.documentElement.style.setProperty('--jv-teinte', t.css);
    document.documentElement.style.setProperty('--jv-clair', t.clair);
  }

  function afficher(r, rms) {
    const nom = $('#jv-note');
    const det = $('#jv-detail');
    const cents = $('#jv-cents');
    const aig = $('#jv-aiguille');
    const cad = $('#jv-cadran');
    const vol = $('#jv-volume');
    if (vol) vol.style.width = Math.min(100, Math.max(0, rms * 280)) + '%';
    if (!r) {
      nom.textContent = '—';
      det.textContent = flux ? 'Jouez une note tenue…' : 'Micro coupé';
      cents.textContent = '';
      if (aig) aig.style.left = '50%';
      if (cad) cad.classList.remove('juste', 'faux');
      document.body.classList.remove('jv-juste', 'jv-faux');
      appliquerTeinte(null);
      return;
    }
    const J = Justesse();
    const n = J.nomNote(r.midi, transposition());
    nom.textContent = n.fr + n.octave;
    const reel = J.nomNote(r.midi, 0);
    det.textContent = (transposition() ? 'écrit Si♭ · sonne ' + reel.fr + reel.octave + ' · ' : n.en + n.octave + ' · ') +
      r.freq.toFixed(1) + ' Hz';
    const abs = Math.abs(r.cents);
    const juste = abs <= TOL;
    cents.textContent = (r.cents >= 0 ? '+' : '−') + abs.toFixed(0) + ' cents' +
      (juste ? ' · juste' : (r.cents > 0 ? ' · trop haut' : ' · trop bas'));
    const c = Math.max(-50, Math.min(50, r.cents));
    if (aig) aig.style.left = (50 + c) + '%';
    if (cad) { cad.classList.toggle('juste', juste); cad.classList.toggle('faux', !juste); }
    document.body.classList.toggle('jv-juste', juste);
    document.body.classList.toggle('jv-faux', !juste);
    appliquerTeinte(r.midi);
  }

  function dessinerCourbe() {
    const cv = $('#jv-courbe');
    if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(200, Math.floor(cv.clientWidth * dpr));
    const h = Math.max(60, Math.floor(cv.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext('2d');
    g.clearRect(0, 0, w, h);
    const now = performance.now();
    const t0 = now - FENETRE_S * 1000;
    const xDe = function (t) { return (t - t0) / (FENETRE_S * 1000) * w; };
    const yDe = function (cents) { return h / 2 - (cents / 50) * (h * 0.42); };
    g.strokeStyle = 'rgba(154,166,255,.35)';
    g.lineWidth = 1 * dpr;
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.setLineDash([4 * dpr, 6 * dpr]);
    g.beginPath(); g.moveTo(0, yDe(25)); g.lineTo(w, yDe(25)); g.moveTo(0, yDe(-25)); g.lineTo(w, yDe(-25)); g.stroke();
    g.setLineDash([]);
    /* zone de justesse ±TOL */
    g.fillStyle = 'rgba(93,255,122,.06)';
    g.fillRect(0, yDe(TOL), w, yDe(-TOL) - yDe(TOL));
    if (piste.length < 2) return;
    const teinte = getComputedStyle(document.documentElement).getPropertyValue('--jv-clair').trim() || '#ffe7b0';
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.lineWidth = 2 * dpr;
    g.strokeStyle = teinte;
    g.shadowColor = teinte; g.shadowBlur = 8 * dpr;
    g.beginPath();
    let trait = false;
    for (let i = 0; i < piste.length; i++) {
      const p = piste[i];
      if (p.t < t0 || p.cents == null) { trait = false; continue; }
      const x = xDe(p.t), y = yDe(p.cents);
      if (!trait) { g.moveTo(x, y); trait = true; } else g.lineTo(x, y);
    }
    g.stroke();
    g.shadowBlur = 0;
  }

  function rmsDe(buf) {
    let s = 0;
    for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return Math.sqrt(s / buf.length);
  }

  function boucle() {
    ram = requestAnimationFrame(boucle);
    if (!analyseur || enPause) return;
    analyseur.getFloatTimeDomainData(tampon);
    const J = Justesse();
    const now = performance.now();
    const rms = rmsDe(tampon);
    volumeLisse += (rms - volumeLisse) * 0.25;
    const r0 = J ? J.detecterHauteur(tampon, ctx.sampleRate) : null;
    if (r0 && r0.clarte > 0.8) {
      historique.push({ freq: r0.freq, midi: J.noteDe(r0.freq, la).midi });
      if (historique.length > 5) historique.shift();
    } else if (historique.length) {
      historique.shift();
    }
    let aff = null;
    if (historique.length >= 3) {
      const freqs = historique.map(function (h) { return h.freq; }).sort(function (a, b) { return a - b; });
      const f = freqs[Math.floor(freqs.length / 2)];
      const nt = J.noteDe(f, la);
      aff = { freq: f, midi: nt.midi, cents: nt.cents };
    }
    piste.push({ t: now, cents: aff ? aff.cents : null });
    while (piste.length && piste[0].t < now - (FENETRE_S + 0.4) * 1000) piste.shift();
    afficher(aff, volumeLisse);
    if (now - tUi > 40) { tUi = now; dessinerCourbe(); }
  }

  function lancerBoucle() { if (!ram) ram = requestAnimationFrame(boucle); }
  function stopperBoucle() { if (ram) cancelAnimationFrame(ram); ram = 0; }

  function relacherFlux() {
    if (flux) flux.getTracks().forEach(function (tr) { tr.stop(); });
    flux = null;
    if (source) { try { source.disconnect(); } catch (e) { /* ignore */ } }
    source = null; analyseur = null;
  }

  function contraintes() {
    const audio = { echoCancellation: sansTraitement ? false : false, noiseSuppression: false, autoGainControl: false };
    if (deviceId) audio.deviceId = { exact: deviceId };
    return { audio: audio };
  }

  function listerEntrees() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return Promise.resolve();
    return navigator.mediaDevices.enumerateDevices().then(function (devs) {
      const sel = $('#jv-entree');
      if (!sel) return;
      const inputs = devs.filter(function (d) { return d.kind === 'audioinput'; });
      const cur = deviceId || sel.value;
      sel.innerHTML = '<option value="">Entrée par défaut</option>' + inputs.map(function (d, i) {
        return '<option value="' + echapper(d.deviceId) + '">' + echapper(d.label || ('Entrée ' + (i + 1))) + '</option>';
      }).join('');
      if (cur && inputs.some(function (d) { return d.deviceId === cur; })) { sel.value = cur; deviceId = cur; }
      else if (cur) { deviceId = ''; sel.value = ''; sauverPrefs(); }
    }).catch(function () {});
  }

  function majBoutonMicro() {
    const b = $('#jv-micro');
    if (!b) return;
    b.setAttribute('aria-pressed', String(!!flux));
    b.textContent = flux ? 'Arrêter le micro' : 'Démarrer le micro';
  }

  function demarrerMicro() {
    microVoulu = true; alerte('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alerte('Micro indisponible : ouvrez la page en https (ou http://localhost).');
      return Promise.reject(new Error('getUserMedia indisponible'));
    }
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!ctx) ctx = new AC();
    const reveil = ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
    if (flux) relacherFlux();
    return reveil.then(function () { return navigator.mediaDevices.getUserMedia(contraintes()); })
      .catch(function (err) {
        if (deviceId) {
          deviceId = ''; const sel = $('#jv-entree'); if (sel) sel.value = ''; sauverPrefs();
          return navigator.mediaDevices.getUserMedia(contraintes());
        }
        throw err;
      })
      .then(function (s) {
        flux = s;
        source = ctx.createMediaStreamSource(s);
        analyseur = ctx.createAnalyser();
        analyseur.fftSize = 2048;
        tampon = new Float32Array(analyseur.fftSize);
        source.connect(analyseur);
        majBoutonMicro();
        listerEntrees();
        if (!enPause) lancerBoucle();
        return s;
      })
      .catch(function (err) {
        alerte('Accès au micro refusé ou impossible (' + (err && err.name || err) + ').');
        majBoutonMicro();
        throw err;
      });
  }

  function arreterMicro(garderVoulu) {
    if (!garderVoulu) microVoulu = false;
    relacherFlux();
    historique = [];
    volumeLisse = 0;
    afficher(null, 0);
    majBoutonMicro();
  }

  function mettreEnPause() {
    if (enPause) return;
    enPause = true;
    stopperBoucle();
    if (flux) arreterMicro(true);
  }
  function reprendre() {
    if (!enPause) return;
    enPause = false;
    if (microVoulu) demarrerMicro().catch(function () {});
    else lancerBoucle();
  }

  function majInstrumentLib() {
    const el = $('#jv-instr');
    if (el) el.textContent = instrument === 'cornet-sib' ? 'Cornet en Sib' : 'Trompette en C';
  }

  function ouvrirCanal() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const canal = new BroadcastChannel('tec-projection');
      canal.onmessage = function (ev) {
        const d = ev.data || ev;
        if (!d || typeof d !== 'object') return;
        const id = d.instrumentId || (d.etat && d.etat.instrumentId);
        if (id === 'cornet-sib' || id === 'trompette-c') {
          instrument = id; majInstrumentLib();
        }
      };
    } catch (e) { /* ignore */ }
  }

  function montrerUi() {
    document.body.classList.remove('ui-cachee');
    clearTimeout(montrerUi._t);
    montrerUi._t = setTimeout(function () { const a = document.activeElement; if (a && (a.tagName === 'SELECT' || a.tagName === 'INPUT')) { montrerUi(); return; } document.body.classList.add('ui-cachee'); }, 1500);
  }

  function init() {
    chargerPrefs();
    const inLa = $('#jv-la');
    if (inLa) {
      inLa.value = la;
      inLa.addEventListener('change', function () {
        const v = parseFloat(inLa.value);
        if (v >= 415 && v <= 466) { la = v; sauverPrefs(); } else inLa.value = la;
      });
    }
    const sel = $('#jv-entree');
    if (sel) sel.addEventListener('change', function () {
      deviceId = sel.value; sauverPrefs();
      if (flux) demarrerMicro().catch(function () {});
    });
    $('#jv-micro').addEventListener('click', function () {
      if (flux) arreterMicro(false); else demarrerMicro().catch(function () {});
    });
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', function () { listerEntrees(); });
    }
    document.addEventListener('mousemove', montrerUi);
    document.addEventListener('keydown', function (ev) {
      if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT')) return;
      if (ev.key === 'f' || ev.key === 'F') {
        ev.preventDefault();
        if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
        else document.documentElement.requestFullscreen().catch(function () {});
      }
    });
    window.addEventListener('message', function (ev) {
      if (ev.origin !== location.origin || ev.source !== window.parent) return;
      const d = ev.data || {};
      if (d.tec !== 'justesse-vue') return;
      if (d.action === 'pause') mettreEnPause();
      else if (d.action === 'reprendre') reprendre();
      else if (d.action === 'micro') { if (!enPause) demarrerMicro().catch(function () {}); }
      else if (d.action === 'micro-off') arreterMicro(false);
    });
    window.addEventListener('resize', dessinerCourbe);
    listerEntrees();
    ouvrirCanal();
    majInstrumentLib();
    afficher(null, 0);
    dessinerCourbe();
    montrerUi();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
