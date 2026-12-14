/**
 * audio.js — Lecture des gammes et accords (Web Audio API)
 * ---------------------------------------------------------
 * Aucune dépendance externe. Son volontairement simple :
 * un oscillateur en dent de scie légèrement filtré, avec
 * enveloppe d'attaque / relâchement, pour un timbre un peu
 * « cuivré » sans prétendre imiter une trompette.
 *
 * Prévu plus tard : échantillons, velo MIDI, pédale pour
 * déclencher la lecture.
 */
(function (global) {
  'use strict';

  let ctx = null;
  let volumeMaitre = null;
  const GAIN_NORMAL = 0.22;
  const STOCK_MUET = 'tec-audio-muet';
  let muet = false;
  try { muet = localStorage.getItem(STOCK_MUET) === '1'; } catch (e) { /* ignore */ }
  const STOCK_VOL = 'tec-audio-volume';
  let volumeNiv = 1;
  try {
    const xv = parseFloat(localStorage.getItem(STOCK_VOL));
    if (xv === xv && xv >= 0) volumeNiv = Math.max(0, Math.min(1, xv));
  } catch (e) { /* ignore */ }
  const sourcesActives = [];
  let timersActifs = [];
  let generation = 0;
  let rappelFin = null;
  let t0Melodie = 0;
  const journal = [];

  function contexte() {
    if (ctx && ctx.state !== 'closed') return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      throw new Error('Web Audio API indisponible dans ce navigateur.');
    }
    ctx = new AC();
    volumeMaitre = ctx.createGain();
    volumeMaitre.gain.value = muet ? 0 : GAIN_NORMAL * volumeNiv;
    /* Limiteur commun : évite saturation et grésillement quand plusieurs voix s'additionnent. */
    const limiteur = ctx.createDynamicsCompressor();
    limiteur.threshold.value = -8;
    limiteur.knee.value = 8;
    limiteur.ratio.value = 10;
    limiteur.attack.value = 0.004;
    limiteur.release.value = 0.18;
    volumeMaitre.connect(limiteur);
    limiteur.connect(ctx.destination);
    return ctx;
  }

  function appliquerMuet() {
    if (volumeMaitre) volumeMaitre.gain.value = muet ? 0 : GAIN_NORMAL * volumeNiv;
    if (typeof document === 'undefined') return;
    document.querySelectorAll('[data-muet]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(muet));
    });
  }
  function setVolume(v) {
    volumeNiv = Math.max(0, Math.min(1, Number(v)));
    if (volumeNiv !== volumeNiv) volumeNiv = 1;
    try { localStorage.setItem(STOCK_VOL, String(volumeNiv)); } catch (e) { /* ignore */ }
    appliquerMuet();
    return volumeNiv;
  }
  function setMuet(v) {
    muet = !!v;
    try { localStorage.setItem(STOCK_MUET, muet ? '1' : '0'); } catch (e) { /* ignore */ }
    appliquerMuet();
    return muet;
  }

  function reveiller() {
    const c = contexte();
    if (c.state === 'suspended') {
      return c.resume();
    }
    return Promise.resolve();
  }

  function couper() {
    generation += 1;
    viderTimers();
    sourcesActives.slice().forEach(function (s) {
      try { s.stop(); } catch (e) { /* déjà arrêtée */ }
    });
    sourcesActives.length = 0;
    if (typeof rappelFin === 'function') {
      const fin = rappelFin;
      rappelFin = null;
      fin();
    }
  }


  function viderTimers() {
    timersActifs.forEach(function (tm) { try { clearTimeout(tm.id); } catch (e) { /* ignore */ } });
    timersActifs.length = 0;
  }
  function ajouterTimer(fn, delaiMs, quandAudio) {
    const tm = { id: null, quand: quandAudio };
    tm.id = window.setTimeout(function () {
      const i = timersActifs.indexOf(tm);
      if (i >= 0) timersActifs.splice(i, 1);
      fn();
    }, Math.max(0, delaiMs));
    timersActifs.push(tm);
    return tm.id;
  }
  function viderTimersApres(quand) {
    const rest = [];
    timersActifs.forEach(function (tm) {
      if (tm.quand != null && tm.quand >= quand - 0.0005) {
        try { clearTimeout(tm.id); } catch (e) { /* ignore */ }
      } else rest.push(tm);
    });
    timersActifs = rest;
  }
  function couperApres(quand) {
    viderTimersApres(quand);
    sourcesActives.slice().forEach(function (src) {
      if (src._debut != null && src._debut >= quand - 0.0005) {
        try { src.stop(); } catch (e) { /* déjà arrêtée */ }
        const i = sourcesActives.indexOf(src);
        if (i >= 0) sourcesActives.splice(i, 1);
      }
    });
  }
  function heurAudio() {
    try { return contexte().currentTime; } catch (e) { return 0; }
  }


  /* ---------- Banque d'instruments (échantillons) ---------- */
  function banque() { return (global.TEC && global.TEC.Banque) || null; }
  function lierBanque() {
    const B = banque();
    if (B && B.lier) B.lier({ contexte: contexte });
  }
  function enregistrerSources(liste) {
    liste.forEach(function (src) {
      sourcesActives.push(src);
      src.onended = function () {
        const i = sourcesActives.indexOf(src);
        if (i >= 0) sourcesActives.splice(i, 1);
      };
    });
  }
  function journalBanque(id, freq, quand, duree, amp, type) {
    journal.push({
      freq: freq, quand: quand, duree: duree, amplitude: amp, type: type || 'banque', banque: id,
      tContexte: contexte().currentTime,
      graphe: {
        oscVersFiltre: false, filtreVersGain: true, gainVersMaitre: true,
        maitreVersDestination: !!(volumeMaitre && volumeMaitre.numberOfOutputs >= 1),
        gainMaitre: volumeMaitre ? volumeMaitre.gain.value : 0,
        etat: contexte().state
      }
    });
  }
  /** Mélodie : instrument choisi s'il est chargé, sinon false (le synthé d'origine prend le relais). */
  function melodieBanque(freq, quand, duree, amp) {
    const B = banque();
    if (!B) return false;
    const id = B.choix().melodie;
    if (!id || id === 'synthe' || !B.prete(id)) return false;
    const srcs = B.jouer({ ctx: contexte(), dest: volumeMaitre, id: id, midi: B.midiDeFreq(freq), quand: quand, duree: duree, amp: Math.min(2, amp * 1.8) });
    if (!srcs) return false;
    enregistrerSources(srcs);
    journalBanque(id, freq, quand, duree, amp, 'melodie');
    return true;
  }
  /** Accord / backtrack : toutes les notes (accord) ou fondamentale seule repliée (instrument de basse). */
  function accordBanque(freqs, quand, duree, ampPar) {
    const B = banque();
    if (!B || !freqs || !freqs.length) return false;
    const id = B.choix().backtrack;
    if (!id || id === 'synthe' || !B.prete(id)) return false;
    const cat = B.info(id);
    let ok = false;
    if (cat && cat.mode === 'basse') {
      const m = B.noteBasse(freqs, cat.lo, cat.hi);
      if (m != null) {
        const srcs = B.jouer({ ctx: contexte(), dest: volumeMaitre, id: id, midi: m, quand: quand, duree: duree, amp: 1.1 });
        if (srcs) { enregistrerSources(srcs); journalBanque(id, 440 * Math.pow(2, (m - 69) / 12), quand, duree, 1.1, 'backtrack'); ok = true; }
      }
    } else {
      const amp = 1.7 * Math.min(1, ampPar) / Math.sqrt(Math.max(freqs.length, 1));
      freqs.forEach(function (f) {
        const srcs = B.jouer({ ctx: contexte(), dest: volumeMaitre, id: id, midi: B.midiDeFreq(f), quand: quand, duree: duree, amp: amp });
        if (srcs) { enregistrerSources(srcs); journalBanque(id, f, quand, duree, amp, 'backtrack'); ok = true; }
      });
    }
    return ok;
  }
  function basseBanque(freq, quand, duree, amp) {
    const B = banque();
    if (!B || !B.prete('acoustic_bass')) return false;
    const srcs = B.jouer({ ctx: contexte(), dest: volumeMaitre, id: 'acoustic_bass', midi: B.midiDeFreq(freq), quand: quand, duree: duree, amp: Math.min(1.6, amp * 2) });
    if (!srcs) return false;
    enregistrerSources(srcs);
    journalBanque('acoustic_bass', freq, quand, duree, amp, 'basse');
    return true;
  }
  /** Réveille le contexte et attend (au plus 4 s) le chargement des instruments choisis ; jamais bloquant. */
  function pret() {
    return reveiller().then(function () {
      const B = banque();
      if (!B) return null;
      lierBanque();
      return B.attendre(4000);
    });
  }

  /**
   * Joue une note à un instant donné du contexte.
   * @param {number} freq
   * @param {number} quand temps AudioContext
   * @param {number} duree secondes
   * @param {number} [amplitude=1]
   */
  function programmerNote(freq, quand, duree, amplitude) {
    const c = contexte();
    const amp = amplitude == null ? 1 : amplitude;
    if (melodieBanque(freq, quand, duree, amp)) return;

    const osc = c.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, quand);

    const filtre = c.createBiquadFilter();
    filtre.type = 'lowpass';
    filtre.frequency.setValueAtTime(1400, quand);
    filtre.frequency.exponentialRampToValueAtTime(700, quand + duree);
    filtre.Q.value = 0.7;

    const gain = c.createGain();
    const attaque = 0.02;
    const relache = Math.min(0.12, duree * 0.35);
    const pic = 0.85 * amp;
    gain.gain.setValueAtTime(0.0001, quand);
    gain.gain.exponentialRampToValueAtTime(pic, quand + attaque);
    gain.gain.exponentialRampToValueAtTime(pic * 0.7, quand + attaque + 0.08);
    gain.gain.setValueAtTime(pic * 0.7, Math.max(quand + attaque + 0.08, quand + duree - relache));
    gain.gain.exponentialRampToValueAtTime(0.0001, quand + duree);

    osc.connect(filtre);
    filtre.connect(gain);
    gain.connect(volumeMaitre);

    journal.push({
      freq: freq,
      quand: quand,
      duree: duree,
      amplitude: amp,
      tContexte: c.currentTime,
      graphe: {
        oscVersFiltre: true,
        filtreVersGain: true,
        gainVersMaitre: true,
        maitreVersDestination: !!(volumeMaitre && volumeMaitre.numberOfOutputs >= 1),
        gainMaitre: volumeMaitre ? volumeMaitre.gain.value : 0,
        etat: c.state
      }
    });

    osc.start(quand);
    osc.stop(quand + duree + 0.02);
    osc._debut = quand;
    sourcesActives.push(osc);
    osc.onended = function () {
      const i = sourcesActives.indexOf(osc);
      if (i >= 0) sourcesActives.splice(i, 1);
    };
  }

  /**
   * @param {{freq:number}[]} notes
   * @param {{dureeNote?:number, pause?:number, onNote?:Function, onFin?:Function}} [opts]
   */
  function jouerGamme(notes, opts) {
    opts = opts || {};
    couper();
    const monTour = generation;
    const dureeNote = opts.dureeNote || 0.32;
    const pause = opts.pause == null ? 0.05 : opts.pause;
    const pas = dureeNote + pause;

    return pret().then(function () {
      if (monTour !== generation) return;
      const c = contexte();
      const t0 = c.currentTime + 0.04;
      notes.forEach(function (n, i) {
        programmerNote(n.freq, t0 + i * pas, dureeNote, 1);
      });
      const dureeTotale = notes.length * pas + 0.05;
      rappelFin = opts.onFin || null;
      if (typeof opts.onNote === 'function') {
        notes.forEach(function (n, i) {
          window.setTimeout(function () {
            if (monTour !== generation) return;
            opts.onNote(n, i);
          }, (0.04 + i * pas) * 1000);
        });
      }
      window.setTimeout(function () {
        if (monTour !== generation) return;
        const fin = rappelFin;
        rappelFin = null;
        if (typeof fin === 'function') fin();
      }, dureeTotale * 1000);
    });
  }

  /**
   * @param {{freq:number}[]} notes
   * @param {{duree?:number, onDebut?:Function, onFin?:Function}} [opts]
   */
  function jouerAccord(notes, opts) {
    opts = opts || {};
    couper();
    const monTour = generation;
    const duree = opts.duree || 1.15;

    return pret().then(function () {
      if (monTour !== generation) return;
      const c = contexte();
      const t0 = c.currentTime + 0.04;
      const amp = 1 / Math.sqrt(notes.length);
      if (!accordBanque(notes.map(function (n) { return n.freq; }), t0, duree, 0.9)) {
        notes.forEach(function (n) {
          programmerNote(n.freq, t0, duree, amp);
        });
      }
      rappelFin = opts.onFin || null;
      if (typeof opts.onDebut === 'function') {
        opts.onDebut(notes);
      }
      window.setTimeout(function () {
        if (monTour !== generation) return;
        const fin = rappelFin;
        rappelFin = null;
        if (typeof fin === 'function') fin();
      }, (duree + 0.08) * 1000);
    });
  }

  /**
   * Joue une séquence d'accords et de notes (parcours).
   * @param {{type:string, notes?:{freq:number}[], note?:{freq:number}, duree:number, etape?:number}[]} items
   * @param {{onEtape?:Function, onFin?:Function}} [opts]
   */
  function jouerSequence(items, opts) {
    opts = opts || {};
    couper();
    const monTour = generation;
    return pret().then(function () {
      if (monTour !== generation) return;
      function grouper(liste) {
        const g = [];
        (liste || []).forEach(function (item) {
          const k = item.etape;
          if (!g.length || g[g.length - 1].etape !== k) g.push({ etape: k, items: [] });
          g[g.length - 1].items.push(item);
        });
        return g;
      }
      let groupes = grouper(items);
      let i = 0;
      rappelFin = opts.onFin || null;
      function noireActuelle() {
        if (typeof opts.noire === 'function') return opts.noire();
        if (typeof opts.noire === 'number') return opts.noire;
        return null;
      }
      function programmerItem(item, debut, duree) {
        if (item.type === 'accord') {
          const notes = item.notes || [];
          const amp = 1 / Math.sqrt(Math.max(notes.length, 1));
          if (!accordBanque(notes.map(function (n) { return n.freq; }), debut, duree, 0.9)) {
            notes.forEach(function (n) { programmerNote(n.freq, debut, duree, amp); });
          }
        } else if (item.type === 'note' && item.note) {
          programmerNote(item.note.freq, debut, duree, 1);
        }
      }
      function etapeSuivante() {
        if (monTour !== generation) return;
        if (i >= groupes.length) {
          const fin = rappelFin;
          rappelFin = null;
          if (typeof fin === 'function') fin();
          return;
        }
        /* Changement de tonalité demandé pendant la lecture : remplace les étapes à partir de celle-ci. */
        if (typeof opts.avantEtape === 'function') {
          let nouveaux = null;
          try { nouveaux = opts.avantEtape(i); } catch (e) { nouveaux = null; }
          if (nouveaux && nouveaux.length) {
            const ng = grouper(nouveaux);
            if (i < ng.length) groupes = ng;
          }
        }
        const g = groupes[i++];
        const noire = noireActuelle();
        const c = contexte();
        let t = c.currentTime + 0.01;
        g.items.forEach(function (item) {
          const duree = (noire && item.dureeBeats != null) ? item.dureeBeats * noire : item.duree;
          programmerItem(item, t, duree);
          t += duree;
        });
        if (typeof opts.onEtape === 'function' && g.etape != null) {
          try { opts.onEtape(g.etape, g.items[0]); } catch (e) { /* ignore */ }
        }
        const attente = Math.max(0, t - contexte().currentTime);
        window.setTimeout(etapeSuivante, attente * 1000);
      }
      etapeSuivante();
    });
  }


  /**
   * Accord doux type pad / orgue, registre médium-grave.
   */
  function programmerPad(freq, quand, duree, amplitude) {
    const c = contexte();
    const amp = amplitude == null ? 0.32 : amplitude;
    const osc1 = c.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, quand);
    const osc2 = c.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.003, quand);
    const filtre = c.createBiquadFilter();
    filtre.type = 'lowpass';
    filtre.frequency.setValueAtTime(820, quand);
    filtre.Q.value = 0.5;
    const gain = c.createGain();
    const attaque = Math.min(0.12, Math.max(0.05, duree * 0.12));
    const relache = Math.min(0.3, duree * 0.22);
    const pic = 0.38 * amp;
    gain.gain.setValueAtTime(0.0001, quand);
    gain.gain.exponentialRampToValueAtTime(pic, quand + attaque);
    gain.gain.setValueAtTime(pic * 0.82, Math.max(quand + attaque, quand + duree - relache));
    gain.gain.exponentialRampToValueAtTime(0.0001, quand + duree);
    osc1.connect(filtre);
    osc2.connect(filtre);
    filtre.connect(gain);
    gain.connect(volumeMaitre);
    journal.push({
      freq: freq, quand: quand, duree: duree, amplitude: amp, type: 'pad',
      tContexte: c.currentTime,
      graphe: {
        oscVersFiltre: true, filtreVersGain: true, gainVersMaitre: true,
        maitreVersDestination: !!(volumeMaitre && volumeMaitre.numberOfOutputs >= 1),
        gainMaitre: volumeMaitre ? volumeMaitre.gain.value : 0,
        etat: c.state
      }
    });
    osc1.start(quand);
    osc2.start(quand);
    osc1.stop(quand + duree + 0.02);
    osc2.stop(quand + duree + 0.02);
    osc1._debut = quand; osc2._debut = quand;
    sourcesActives.push(osc1, osc2);
    osc1.onended = function () {
      const i = sourcesActives.indexOf(osc1);
      if (i >= 0) sourcesActives.splice(i, 1);
    };
    osc2.onended = function () {
      const i = sourcesActives.indexOf(osc2);
      if (i >= 0) sourcesActives.splice(i, 1);
    };
  }

  function programmerBasse(freq, quand, duree, amplitude) {
    const c = contexte();
    const amp = amplitude == null ? 0.4 : amplitude;
    if (basseBanque(freq, quand, duree, amp)) return;
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, quand);
    const filtre = c.createBiquadFilter();
    filtre.type = 'lowpass';
    filtre.frequency.setValueAtTime(280, quand);
    const gain = c.createGain();
    const attaque = 0.06;
    const relache = Math.min(0.25, duree * 0.2);
    const pic = 0.5 * amp;
    gain.gain.setValueAtTime(0.0001, quand);
    gain.gain.exponentialRampToValueAtTime(pic, quand + attaque);
    gain.gain.setValueAtTime(pic * 0.85, Math.max(quand + attaque, quand + duree - relache));
    gain.gain.exponentialRampToValueAtTime(0.0001, quand + duree);
    osc.connect(filtre);
    filtre.connect(gain);
    gain.connect(volumeMaitre);
    journal.push({
      freq: freq, quand: quand, duree: duree, amplitude: amp, type: 'basse',
      tContexte: c.currentTime,
      graphe: {
        oscVersFiltre: true, filtreVersGain: true, gainVersMaitre: true,
        maitreVersDestination: !!(volumeMaitre && volumeMaitre.numberOfOutputs >= 1),
        gainMaitre: volumeMaitre ? volumeMaitre.gain.value : 0,
        etat: c.state
      }
    });
    osc.start(quand);
    osc.stop(quand + duree + 0.02);
    osc._debut = quand;
    sourcesActives.push(osc);
    osc.onended = function () {
      const i = sourcesActives.indexOf(osc);
      if (i >= 0) sourcesActives.splice(i, 1);
    };
  }

  /** Clic de métronome discret (attaques courtes). */
  function programmerClic(quand, accent) {
    const c = contexte();
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1320 : 980, quand);
    const gain = c.createGain();
    const pic = accent ? 0.055 : 0.028;
    gain.gain.setValueAtTime(pic, quand);
    gain.gain.exponentialRampToValueAtTime(0.0001, quand + 0.03);
    osc.connect(gain);
    gain.connect(volumeMaitre);
    journal.push({
      freq: accent ? 1320 : 980, quand: quand, duree: 0.03, amplitude: pic, type: 'clic',
      tContexte: c.currentTime,
      graphe: {
        oscVersFiltre: false, filtreVersGain: false, gainVersMaitre: true,
        maitreVersDestination: !!(volumeMaitre && volumeMaitre.numberOfOutputs >= 1),
        gainMaitre: volumeMaitre ? volumeMaitre.gain.value : 0,
        etat: c.state
      }
    });
    osc.start(quand);
    osc.stop(quand + 0.04);
    osc._debut = quand;
    sourcesActives.push(osc);
    osc.onended = function () {
      const i = sourcesActives.indexOf(osc);
      if (i >= 0) sourcesActives.splice(i, 1);
    };
  }

  /**
   * Joue une mélodie (et éventuellement des accords d'accompagnement).
   * @param {{freq:number, duree:number, t:number, mesure?:number}[]} notes
   *   t = décalage en secondes depuis le début.
   * @param {{pads?:{freqs:number[], t:number, duree:number, mesure?:number}[],
   *          onMesure?:Function, onFin?:Function, ampMelodie?:number, ampPad?:number}} [opts]
   */
  function evenementsMesureDe(notes, opts) {
    const evenementsMesure = (opts.marquesMesure && opts.marquesMesure.length)
      ? opts.marquesMesure.slice()
      : [];
    if (!evenementsMesure.length) {
      (notes || []).concat(opts.pads || []).forEach(function (n) {
        if (n && n.mesure != null) evenementsMesure.push({ t: n.t, mesure: n.mesure, tour: n.tour });
      });
    }
    evenementsMesure.sort(function (a, b) { return a.t - b.t || a.mesure - b.mesure; });
    return evenementsMesure;
  }

  function dureeMelodie(notes, opts) {
    let fin = 0;
    (notes || []).forEach(function (n) { if (n) fin = Math.max(fin, n.t + (n.duree || 0)); });
    (opts.pads || []).forEach(function (n) { if (n) fin = Math.max(fin, n.t + (n.duree || 0)); });
    (opts.basses || []).forEach(function (n) { if (n) fin = Math.max(fin, n.t + (n.duree || 0)); });
    (opts.clics || []).forEach(function (n) { if (n) fin = Math.max(fin, n.t); });
    (opts.marquesParoles || []).forEach(function (n) { if (n) fin = Math.max(fin, n.t); });
    return fin;
  }

  function programmerMelodieA(t0, notes, opts, monTour) {
    opts = opts || {};
    const ampMel = opts.ampMelodie == null ? 1 : opts.ampMelodie;
    const ampPad = opts.ampPad == null ? 0.28 : opts.ampPad;
    (notes || []).forEach(function (n) {
      if (!n || !n.freq || n.duree <= 0) return;
      programmerNote(n.freq, t0 + n.t, n.duree, ampMel);
    });
    (opts.pads || []).forEach(function (pad) {
      const freqs = pad.freqs || [];
      const amp = ampPad / Math.sqrt(Math.max(freqs.length, 1));
      const typ = pad.type || 'pad';
      if (accordBanque(freqs, t0 + pad.t, pad.duree, Math.min(1, ampPad * 2.2))) return;
      freqs.forEach(function (f) {
        if (typ === 'note') programmerNote(f, t0 + pad.t, pad.duree, amp);
        else programmerPad(f, t0 + pad.t, pad.duree, amp);
      });
    });
    (opts.basses || []).forEach(function (b) {
      if (!b || !b.freq || b.duree <= 0) return;
      programmerBasse(b.freq, t0 + b.t, b.duree, opts.ampBasse == null ? 0.55 : opts.ampBasse);
    });
    (opts.clics || []).forEach(function (cl) {
      if (!cl) return;
      programmerClic(t0 + cl.t, !!cl.accent);
    });
    const now = contexte().currentTime;
    evenementsMesureDe(notes, opts).forEach(function (ev, idx, arr) {
      if (idx && ev.mesure === arr[idx - 1].mesure && ev.tour === arr[idx - 1].tour) return;
      if (typeof opts.onMesure === 'function') {
        const mes = ev.mesure;
        const quand = t0 + ev.t;
        ajouterTimer(function () {
          if (monTour !== generation) return;
          opts.onMesure(mes, ev);
        }, (quand - now) * 1000, quand);
      }
    });
    (opts.marquesNotes || []).forEach(function (n) {
      if (typeof opts.onNote !== 'function') return;
      const quand = t0 + n.t;
      ajouterTimer(function () {
        if (monTour !== generation) return;
        opts.onNote(n);
      }, (quand - now) * 1000, quand);
    });
    (opts.marquesParoles || []).forEach(function (ev) {
      if (typeof opts.onParole !== 'function') return;
      const quand = t0 + ev.t;
      ajouterTimer(function () {
        if (monTour !== generation) return;
        opts.onParole(ev);
      }, (quand - now) * 1000, quand);
    });
    const fin = t0 + dureeMelodie(notes, opts);
    rappelFin = opts.onFin || null;
    ajouterTimer(function () {
      if (monTour !== generation) return;
      const cb = rappelFin;
      rappelFin = null;
      if (typeof cb === 'function') cb();
    }, (fin + 0.08 - now) * 1000, fin + 0.08);
    t0Melodie = t0;
  }

  /**
   * Remplace uniquement les notes à venir (à partir de l’instant audio `quand`).
   * Les notes déjà commencées continuent. Ne déclenche pas onFin.
   */
  function remplacerAPartir(quand, notes, opts) {
    if (!ctx) return null;
    couperApres(quand);
    const monTour = generation;
    programmerMelodieA(quand, notes, opts, monTour);
    return { t0: quand };
  }

  function jouerMelodie(notes, opts) {
    opts = opts || {};
    couper();
    const monTour = generation;
    journal.length = 0;
    return pret().then(function () {
      if (monTour !== generation) return;
      const t0 = contexte().currentTime + 0.05;
      programmerMelodieA(t0, notes, opts, monTour);
      return { t0: t0 };
    });
  }

  const Audio = {
    reveiller: reveiller,
    couper: couper,
    setMuet: setMuet,
    setVolume: setVolume,
    volume: function () { return volumeNiv; },
    estMuet: function () { return muet; },
    jouerGamme: jouerGamme,
    jouerAccord: jouerAccord,
    jouerSequence: jouerSequence,
    jouerMelodie: jouerMelodie,
    remplacerAPartir: remplacerAPartir,
    contexte: contexte,
    sortie: function () { contexte(); return volumeMaitre; },
    precharger: function () { const B = banque(); if (!B) return Promise.resolve(); lierBanque(); return B.precharger(); },
    heure: heurAudio,
    t0Melodie: function () { return t0Melodie; },
    journalNotes: function () { return journal.slice(); },
    viderJournal: function () { journal.length = 0; },
    disponible: function () {
      return !!(window.AudioContext || window.webkitAudioContext);
    },
    diagnostic: function () {
      const dernier = journal.length ? journal[journal.length - 1] : null;
      return {
        etat: ctx ? ctx.state : 'absent',
        gainMaitre: volumeMaitre ? volumeMaitre.gain.value : null,
        maitreConnecte: !!(volumeMaitre && volumeMaitre.numberOfOutputs >= 1),
        notesProgrammees: journal.length,
        premier: journal[0] || null,
        dernier: dernier,
        graphe: dernier && dernier.graphe ? dernier.graphe : null
      };
    }
  };

  if (typeof document !== 'undefined') {
    const lierMuet = function () {
      appliquerMuet();
      document.querySelectorAll('[data-muet]').forEach(function (b) {
        if (b.getAttribute('data-muet-lie')) return;
        b.setAttribute('data-muet-lie', '1');
        b.addEventListener('click', function () { setMuet(!muet); });
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lierMuet);
    else lierMuet();
  }

  global.TEC = global.TEC || {};
  global.TEC.Audio = Audio;
})(typeof globalThis !== 'undefined' ? globalThis : this);
