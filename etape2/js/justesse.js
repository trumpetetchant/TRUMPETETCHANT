/**
 * justesse.js — Onglet « Justesse & Son »
 * Accordeur micro (YIN simplifié), enregistrement (MediaRecorder) avec
 * backtrack optionnel, analyse a posteriori (courbe en cents, notes).
 * Tout reste dans le navigateur : aucun envoi réseau.
 */
(function (global) {
  'use strict';

  const NOMS = ['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const NOMS_EN = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const F_MIN = 110;   /* sous le Fa♯3 grave de la trompette, marge */
  const F_MAX = 1400;
  const STOCK = 'tec-justesse';

  /* ---------- Analyse pure (testable sous Node) ---------- */

  /**
   * YIN simplifié. Renvoie { freq, clarte } ou null.
   * @param {Float32Array|number[]} buf
   * @param {number} sr fréquence d'échantillonnage
   */
  function detecterHauteur(buf, sr, opts) {
    opts = opts || {};
    const seuil = opts.seuil || 0.15;
    const n = buf.length;
    let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < (opts.rmsMin || 0.01)) return null;
    const tauMin = Math.max(2, Math.floor(sr / F_MAX));
    const tauMax = Math.min(Math.floor(n / 2), Math.ceil(sr / F_MIN));
    const w = n - tauMax;
    if (w < 32) return null;
    const d = new Float32Array(tauMax + 1);
    for (let tau = 1; tau <= tauMax; tau++) {
      let s = 0;
      for (let i = 0; i < w; i++) {
        const x = buf[i] - buf[i + tau];
        s += x * x;
      }
      d[tau] = s;
    }
    /* différence cumulée normalisée */
    let cumul = 0;
    const dn = new Float32Array(tauMax + 1);
    dn[0] = 1;
    for (let tau = 1; tau <= tauMax; tau++) {
      cumul += d[tau];
      dn[tau] = cumul ? d[tau] * tau / cumul : 1;
    }
    let tau = -1;
    for (let t = tauMin; t <= tauMax; t++) {
      if (dn[t] < seuil) {
        while (t + 1 <= tauMax && dn[t + 1] < dn[t]) t++;
        tau = t;
        break;
      }
    }
    if (tau < 0) return null;
    /* interpolation parabolique */
    let t = tau;
    if (tau > 1 && tau < tauMax) {
      const a = dn[tau - 1], b = dn[tau], c = dn[tau + 1];
      const den = a + c - 2 * b;
      if (den) t = tau + (a - c) / (2 * den);
    }
    const freq = sr / t;
    if (freq < F_MIN || freq > F_MAX) return null;
    return { freq: freq, clarte: 1 - dn[tau], rms: rms };
  }

  /** Fréquence → { midi (entier le plus proche), cents, nom } avec La = la Hz. */
  function noteDe(freq, la) {
    const m = 69 + 12 * Math.log2(freq / (la || 440));
    const midi = Math.round(m);
    return { midi: midi, cents: (m - midi) * 100, exact: m };
  }

  function nomNote(midi, transposition) {
    const m = midi + (transposition || 0);
    const pc = ((m % 12) + 12) % 12;
    return { fr: NOMS[pc], en: NOMS_EN[pc], octave: Math.floor(m / 12) - 1 };
  }

  /**
   * Analyse un signal complet : piste de hauteur par trames.
   * Décime vers ~16 kHz pour rester rapide.
   */
  function analyserSignal(data, sr, la) {
    const k = Math.max(1, Math.round(sr / 16000));
    const srD = sr / k;
    const nD = Math.floor(data.length / k);
    const dec = new Float32Array(nD);
    for (let i = 0; i < nD; i++) {
      let s = 0;
      for (let j = 0; j < k; j++) s += data[i * k + j];
      dec[i] = s / k;
    }
    const fen = 1024;
    const pas = Math.round(srD * 0.02); /* 20 ms */
    const piste = [];
    for (let i = 0; i + fen <= nD; i += pas) {
      const r = detecterHauteur(dec.subarray(i, i + fen), srD);
      const t = (i + fen / 2) / srD;
      if (r && r.clarte > 0.8) {
        const nt = noteDe(r.freq, la);
        piste.push({ t: t, freq: r.freq, midi: nt.midi, cents: nt.cents });
      } else {
        piste.push({ t: t, freq: 0, midi: null, cents: null });
      }
    }
    return piste;
  }

  function mediane(v) {
    const s = v.slice().sort(function (a, b) { return a - b; });
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  /**
   * Segmente une piste en notes (même note la plus proche, trous ≤ 2 trames,
   * durée ≥ 100 ms). tol = tolérance en cents.
   */
  function segmenter(piste, tol) {
    tol = tol == null ? 10 : tol;
    const notes = [];
    let cur = null;
    let trou = 0;
    function fermer() {
      if (cur && cur.fin - cur.debut >= 0.1 && cur.cents.length >= 4) {
        /* on ignore l'attaque : 20 % du début */
        const c = cur.cents.slice(Math.floor(cur.cents.length * 0.2));
        const med = mediane(c);
        notes.push({
          midi: cur.midi,
          debut: cur.debut,
          fin: cur.fin,
          cents: med,
          juste: Math.abs(med) <= tol,
          sens: Math.abs(med) <= tol ? 'juste' : (med > 0 ? 'haut' : 'bas')
        });
      }
      cur = null;
      trou = 0;
    }
    piste.forEach(function (p) {
      if (p.midi == null) {
        if (cur && ++trou > 2) fermer();
        return;
      }
      if (cur && p.midi === cur.midi) {
        cur.fin = p.t;
        cur.cents.push(p.cents);
        trou = 0;
      } else {
        fermer();
        cur = { midi: p.midi, debut: p.t, fin: p.t, cents: [p.cents] };
      }
    });
    fermer();
    const justes = notes.filter(function (n) { return n.juste; }).length;
    return {
      notes: notes,
      justes: justes,
      hauts: notes.filter(function (n) { return n.sens === 'haut'; }).length,
      bas: notes.filter(function (n) { return n.sens === 'bas'; }).length,
      pourcent: notes.length ? Math.round(100 * justes / notes.length) : 0
    };
  }

  /* ---------- Interface ---------- */

  const TOL = 10;
  const $ = function (s) { return document.querySelector(s); };
  let ctx = null;
  let flux = null;
  let source = null;
  let analyseur = null;
  let tampon = null;
  let ram = 0;
  let historique = [];
  let instrument = 'trompette-c';
  let la = 440;
  let enregistreur = null;
  let morceaux = [];
  let urlPrise = null;
  let debutRec = 0;
  let chronoTimer = 0;
  let backtrackEnCours = false;
  let pisteLive = [];
  let derniereAnalyse = null;

  function transposition() { return instrument === 'cornet-sib' ? 2 : 0; }

  function charger() {
    try {
      const s = JSON.parse(localStorage.getItem(STOCK) || 'null');
      if (s) {
        if (s.instrument === 'cornet-sib' || s.instrument === 'trompette-c') instrument = s.instrument;
        if (s.la >= 415 && s.la <= 466) la = s.la;
      }
    } catch (e) { /* ignore */ }
  }
  function sauver() {
    try { localStorage.setItem(STOCK, JSON.stringify({ instrument: instrument, la: la })); } catch (e) { /* ignore */ }
  }

  function alerte(msg) {
    const el = $('#js-alerte');
    if (!el) return;
    el.textContent = msg || '';
    el.hidden = !msg;
  }

  function majInstrument() {
    document.querySelectorAll('[data-js-instrument]').forEach(function (b) {
      const a = b.getAttribute('data-js-instrument') === instrument;
      b.classList.toggle('actif', a);
      b.setAttribute('aria-checked', a ? 'true' : 'false');
    });
    if (derniereAnalyse) afficherAnalyse(derniereAnalyse);
  }

  function libelleNote(midi) {
    const n = nomNote(midi, transposition());
    return n.fr + n.octave;
  }

  function activerMicro(avecAEC) {
    if (flux) return Promise.resolve(flux);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alerte('Micro indisponible : ouvrez la page en https (ou http://localhost) dans un navigateur récent.');
      return Promise.reject(new Error('getUserMedia indisponible'));
    }
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!ctx) ctx = new AC();
    const reveil = ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
    return reveil.then(function () {
      return navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: !!avecAEC,
          noiseSuppression: false,
          autoGainControl: false
        }
      });
    }).then(function (s) {
      flux = s;
      source = ctx.createMediaStreamSource(s);
      analyseur = ctx.createAnalyser();
      analyseur.fftSize = 2048;
      tampon = new Float32Array(analyseur.fftSize);
      source.connect(analyseur);
      alerte('');
      const b = $('#js-micro');
      if (b) { b.textContent = 'Couper le micro'; b.setAttribute('aria-pressed', 'true'); }
      boucle();
      return s;
    }).catch(function (err) {
      alerte('Accès au micro refusé ou impossible (' + (err && err.name || err) + '). Autorisez le micro pour ce site.');
      throw err;
    });
  }

  function couperMicro() {
    if (enregistreur && enregistreur.state !== 'inactive') arreterEnregistrement();
    if (ram) cancelAnimationFrame(ram);
    ram = 0;
    if (flux) flux.getTracks().forEach(function (t) { t.stop(); });
    flux = null;
    if (source) { try { source.disconnect(); } catch (e) { /* ignore */ } }
    source = null;
    analyseur = null;
    historique = [];
    const b = $('#js-micro');
    if (b) { b.textContent = 'Activer le micro'; b.setAttribute('aria-pressed', 'false'); }
    afficherAccordeur(null);
  }

  function afficherAccordeur(r) {
    const nom = $('#js-note-nom');
    const det = $('#js-note-detail');
    const cents = $('#js-cents');
    const aig = $('#js-aiguille');
    const cad = $('#js-cadran');
    if (!nom) return;
    if (!r) {
      nom.textContent = '—';
      det.textContent = flux ? 'Jouez une note tenue…' : 'Micro coupé';
      cents.textContent = '';
      if (aig) aig.style.left = '50%';
      if (cad) cad.classList.remove('juste', 'faux');
      return;
    }
    const n = nomNote(r.midi, transposition());
    nom.textContent = n.fr + n.octave;
    const reel = nomNote(r.midi, 0);
    det.textContent = (transposition() ? 'écrit Si♭ · sonne ' + reel.fr + reel.octave + ' · ' : n.en + n.octave + ' · ') +
      r.freq.toFixed(1) + ' Hz';
    const c = Math.max(-50, Math.min(50, r.cents));
    cents.textContent = (r.cents >= 0 ? '+' : '−') + Math.abs(r.cents).toFixed(0) + ' cents' +
      (Math.abs(r.cents) <= TOL ? ' · juste' : (r.cents > 0 ? ' · trop haut' : ' · trop bas'));
    if (aig) aig.style.left = (50 + c) + '%';
    if (cad) {
      cad.classList.toggle('juste', Math.abs(r.cents) <= TOL);
      cad.classList.toggle('faux', Math.abs(r.cents) > TOL);
    }
  }

  function boucle() {
    ram = requestAnimationFrame(boucle);
    if (!analyseur) return;
    analyseur.getFloatTimeDomainData(tampon);
    const r = detecterHauteur(tampon, ctx.sampleRate);
    if (r && r.clarte > 0.8) {
      const nt = noteDe(r.freq, la);
      historique.push({ freq: r.freq, midi: nt.midi });
      if (historique.length > 5) historique.shift();
      if (enregistreur && enregistreur.state === 'recording') {
        pisteLive.push({ t: (performance.now() - debutRec) / 1000, freq: r.freq, midi: nt.midi, cents: nt.cents });
      }
    } else {
      if (historique.length) historique.shift();
      if (enregistreur && enregistreur.state === 'recording') {
        pisteLive.push({ t: (performance.now() - debutRec) / 1000, freq: 0, midi: null, cents: null });
      }
    }
    if (historique.length >= 3) {
      const f = mediane(historique.map(function (h) { return h.freq; }));
      const nt = noteDe(f, la);
      afficherAccordeur({ freq: f, midi: nt.midi, cents: nt.cents });
    } else if (!historique.length) {
      afficherAccordeur(null);
    }
  }

  function typeMime() {
    const MR = global.MediaRecorder;
    if (!MR) return null;
    const c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
    for (let i = 0; i < c.length; i++) {
      if (!MR.isTypeSupported || MR.isTypeSupported(c[i])) return c[i];
    }
    return '';
  }

  function majBoutons() {
    const rec = enregistreur && enregistreur.state === 'recording';
    const r = $('#js-rec'), s = $('#js-stop'), p = $('#js-play');
    if (r) { r.disabled = !!rec; r.textContent = rec ? 'Enregistrement…' : 'Enregistrer'; }
    if (s) s.disabled = !rec;
    if (p) p.disabled = !urlPrise || rec;
  }

  function lancerBacktrack() {
    const coche = $('#js-avec-backtrack');
    const sel = $('#js-morceau');
    if (!coche || !coche.checked || !sel || !sel.value) return;
    const L = global.TEC.LectureMorceau;
    const A = global.TEC.Audio;
    if (!L || !A) return;
    const id = sel.value;
    /* Comme dans le Live : réveiller puis planifier tout de suite. */
    A.reveiller().then(function () {
      backtrackEnCours = true;
      return L.jouer({
        id: id,
        mode: 'backtrack',
        nbTours: L.nbTours(id),
        onFin: function () {
          backtrackEnCours = false;
          try { arreterEnregistrement(); } catch (e) { console.error(e); }
        }
      });
    }).catch(function (err) { console.error(err); });
  }

  function demarrerEnregistrement() {
    if (!global.MediaRecorder) {
      alerte('Enregistrement indisponible : ce navigateur ne gère pas MediaRecorder.');
      return;
    }
    const coche = $('#js-avec-backtrack');
    const avecBT = !!(coche && coche.checked);
    /* Le backtrack doit partir dans le geste utilisateur. */
    if (avecBT && global.TEC.Audio) global.TEC.Audio.reveiller().catch(function () {});
    activerMicro(avecBT).then(function (s) {
      const mime = typeMime();
      const morceaux = [];
      try {
        enregistreur = mime ? new MediaRecorder(s, { mimeType: mime }) : new MediaRecorder(s);
      } catch (e) {
        enregistreur = new MediaRecorder(s);
      }
      enregistreur.ondataavailable = function (ev) { if (ev.data && ev.data.size) morceaux.push(ev.data); };
      enregistreur.onstop = function () {
        const type = enregistreur.mimeType || mime || 'audio/webm';
        const blob = new Blob(morceaux, { type: type });
        terminerPrise(blob, type);
      };
      pisteLive = [];
      debutRec = performance.now();
      enregistreur.start(250);
      lancerBacktrack();
      majBoutons();
      if (chronoTimer) clearInterval(chronoTimer);
      chronoTimer = setInterval(majChrono, 250);
    }).catch(function () { majBoutons(); });
  }

  function majChrono() {
    const el = $('#js-chrono');
    if (!el) return;
    const s = Math.floor((performance.now() - debutRec) / 1000);
    el.textContent = Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
  }

  function arreterEnregistrement() {
    if (chronoTimer) { clearInterval(chronoTimer); chronoTimer = 0; }
    if (backtrackEnCours && global.TEC.LectureMorceau) {
      backtrackEnCours = false;
      global.TEC.LectureMorceau.arreter();
    }
    if (enregistreur && enregistreur.state !== 'inactive') enregistreur.stop();
    majBoutons();
  }

  function terminerPrise(blob, type) {
    if (urlPrise) URL.revokeObjectURL(urlPrise);
    urlPrise = URL.createObjectURL(blob);
    const audio = $('#js-audio');
    if (audio) { audio.src = urlPrise; audio.hidden = false; }
    const dl = $('#js-dl');
    if (dl) {
      const ext = type.indexOf('ogg') >= 0 ? 'ogg' : (type.indexOf('mp4') >= 0 ? 'm4a' : 'webm');
      const d = new Date();
      const p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      dl.href = urlPrise;
      dl.download = 'trumpetetchant-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) +
        '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.' + ext;
      dl.hidden = false;
    }
    majBoutons();
    const resume = $('#js-resume');
    if (resume) resume.textContent = 'Analyse en cours…';
    /* Analyse a posteriori : décoder la prise ; sinon, piste relevée en direct. */
    blob.arrayBuffer().then(function (buf) {
      return ctx.decodeAudioData(buf);
    }).then(function (ab) {
      const piste = analyserSignal(ab.getChannelData(0), ab.sampleRate, la);
      afficherAnalyse({ piste: piste, duree: ab.duration, source: 'prise' });
    }).catch(function () {
      const duree = pisteLive.length ? pisteLive[pisteLive.length - 1].t : 0;
      afficherAnalyse({ piste: pisteLive, duree: duree, source: 'direct' });
    });
  }

  function afficherAnalyse(a) {
    derniereAnalyse = a;
    const seg = segmenter(a.piste, TOL);
    a.segments = seg;
    const resume = $('#js-resume');
    if (resume) {
      resume.textContent = seg.notes.length
        ? (seg.notes.length + ' notes détectées · ' + seg.pourcent + ' % justes (±' + TOL + ' cents) · ' +
           seg.hauts + ' trop hautes · ' + seg.bas + ' trop basses')
        : 'Aucune note tenue détectée dans la prise.';
    }
    dessinerCourbe(a);
    const ol = $('#js-notes');
    if (ol) {
      ol.innerHTML = seg.notes.slice(0, 120).map(function (n) {
        const signe = n.cents >= 0 ? '+' : '−';
        return '<li class="js-note-chip ' + n.sens + '" title="' + n.debut.toFixed(2) + ' s">' +
          '<span class="js-chip-nom">' + libelleNote(n.midi) + '</span>' +
          '<span class="js-chip-cents">' + signe + Math.abs(n.cents).toFixed(0) + '</span></li>';
      }).join('');
    }
  }

  function dessinerCourbe(a) {
    const cv = $('#js-courbe');
    if (!cv || !cv.getContext) return;
    const largeur = Math.max(600, Math.floor(cv.clientWidth || 1000));
    const dpr = global.devicePixelRatio || 1;
    cv.width = largeur * dpr;
    cv.height = 260 * dpr;
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = largeur, H = 260, mg = 36, haut = 14, bas = 22;
    const y = function (c) { return haut + (H - haut - bas) * (0.5 - Math.max(-50, Math.min(50, c)) / 100); };
    const duree = Math.max(a.duree || 0, 1);
    const x = function (t) { return mg + (W - mg - 8) * (t / duree); };
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#141210';
    g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(111, 191, 115, 0.16)';
    g.fillRect(mg, y(TOL), W - mg - 8, y(-TOL) - y(TOL));
    g.strokeStyle = '#322e27';
    g.fillStyle = '#a39b8c';
    g.font = '11px sans-serif';
    [-50, -25, 0, 25, 50].forEach(function (c) {
      g.beginPath();
      g.moveTo(mg, y(c));
      g.lineTo(W - 8, y(c));
      g.stroke();
      g.fillText((c > 0 ? '+' : '') + c, 4, y(c) + 4);
    });
    const pas = duree > 60 ? 10 : (duree > 20 ? 5 : 1);
    for (let t = 0; t <= duree; t += pas) {
      g.fillText(t + ' s', x(t) - 8, H - 6);
    }
    /* points de la piste */
    a.piste.forEach(function (p) {
      if (p.cents == null) return;
      const ok = Math.abs(p.cents) <= TOL;
      g.fillStyle = ok ? '#6fbf73' : (p.cents > 0 ? '#e0884a' : '#6a9ee0');
      g.fillRect(x(p.t) - 1, y(p.cents) - 1, 2, 2);
    });
    /* médiane par note */
    (a.segments ? a.segments.notes : []).forEach(function (n) {
      g.strokeStyle = n.juste ? '#6fbf73' : (n.cents > 0 ? '#e0884a' : '#6a9ee0');
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x(n.debut), y(n.cents));
      g.lineTo(x(n.fin), y(n.cents));
      g.stroke();
      g.lineWidth = 1;
      if (x(n.fin) - x(n.debut) > 22) {
        g.fillStyle = '#f3efe6';
        g.fillText(libelleNote(n.midi), x(n.debut), haut + 10);
      }
    });
  }

  function remplirMorceaux() {
    const sel = $('#js-morceau');
    const data = global.TEC.RepertoireData;
    morceaux = (data && data.morceaux) || [];
    if (!sel) return;
    sel.innerHTML = morceaux.map(function (m) {
      return '<option value="' + m.id + '">' + m.titre + ' — ' + (m.auteur || '') + '</option>';
    }).join('');
  }

  function init() {
    if (typeof document === 'undefined' || !$('[data-panneau="justesse"]')) return;
    charger();
    remplirMorceaux();
    majInstrument();
    const inLa = $('#js-la');
    if (inLa) {
      inLa.value = la;
      inLa.addEventListener('change', function () {
        const v = parseFloat(inLa.value);
        if (v >= 415 && v <= 466) { la = v; sauver(); }
        else inLa.value = la;
        if (derniereAnalyse) afficherAnalyse(derniereAnalyse);
      });
    }
    document.querySelectorAll('[data-js-instrument]').forEach(function (b) {
      b.addEventListener('click', function () {
        instrument = b.getAttribute('data-js-instrument');
        sauver();
        majInstrument();
      });
    });
    const micro = $('#js-micro');
    if (micro) micro.addEventListener('click', function () {
      if (flux) couperMicro(); else activerMicro(false).catch(function () {});
    });
    const rec = $('#js-rec');
    if (rec) rec.addEventListener('click', demarrerEnregistrement);
    const stop = $('#js-stop');
    if (stop) stop.addEventListener('click', arreterEnregistrement);
    const play = $('#js-play');
    if (play) play.addEventListener('click', function () {
      const audio = $('#js-audio');
      if (audio && urlPrise) { audio.currentTime = 0; audio.play().catch(function () {}); }
    });
    afficherAccordeur(null);
    majBoutons();
  }

  const API = {
    detecterHauteur: detecterHauteur,
    noteDe: noteDe,
    nomNote: nomNote,
    analyserSignal: analyserSignal,
    segmenter: segmenter,
    init: init,
    arreter: function () { couperMicro(); },
    etat: function () {
      return {
        micro: !!flux,
        enregistrement: enregistreur ? enregistreur.state : 'inactive',
        prise: !!urlPrise,
        analyse: derniereAnalyse ? {
          notes: derniereAnalyse.segments.notes.length,
          pourcent: derniereAnalyse.segments.pourcent,
          hauts: derniereAnalyse.segments.hauts,
          bas: derniereAnalyse.segments.bas,
          source: derniereAnalyse.source,
          detail: derniereAnalyse.segments.notes.map(function (n) {
            return { midi: n.midi, cents: Math.round(n.cents), sens: n.sens };
          })
        } : null,
        backtrack: backtrackEnCours
      };
    }
  };

  global.TEC = global.TEC || {};
  global.TEC.UIJustesse = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
