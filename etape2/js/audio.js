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
  const sourcesActives = [];
  let generation = 0;
  let rappelFin = null;
  const journal = [];

  function contexte() {
    if (ctx && ctx.state !== 'closed') return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      throw new Error('Web Audio API indisponible dans ce navigateur.');
    }
    ctx = new AC();
    volumeMaitre = ctx.createGain();
    volumeMaitre.gain.value = 0.22;
    volumeMaitre.connect(ctx.destination);
    return ctx;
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

    return reveiller().then(function () {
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

    return reveiller().then(function () {
      if (monTour !== generation) return;
      const c = contexte();
      const t0 = c.currentTime + 0.04;
      const amp = 1 / Math.sqrt(notes.length);
      notes.forEach(function (n) {
        programmerNote(n.freq, t0, duree, amp);
      });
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
    return reveiller().then(function () {
      if (monTour !== generation) return;
      const c = contexte();
      let t0 = c.currentTime + 0.04;
      let elapsed = 0.04;
      let derniereEtape = null;
      items.forEach(function (item) {
        const debut = t0;
        const duree = item.duree;
        if (item.type === 'accord') {
          const notes = item.notes || [];
          const amp = 1 / Math.sqrt(Math.max(notes.length, 1));
          notes.forEach(function (n) { programmerNote(n.freq, debut, duree, amp); });
        } else if (item.type === 'note' && item.note) {
          programmerNote(item.note.freq, debut, duree, 1);
        }
        t0 += duree;
        if (typeof opts.onEtape === 'function' && item.etape != null && item.etape !== derniereEtape) {
          const etape = item.etape;
          const meta = item;
          window.setTimeout(function () {
            if (monTour !== generation) return;
            opts.onEtape(etape, meta);
          }, elapsed * 1000);
          derniereEtape = item.etape;
        }
        elapsed += duree;
      });
      rappelFin = opts.onFin || null;
      window.setTimeout(function () {
        if (monTour !== generation) return;
        const fin = rappelFin;
        rappelFin = null;
        if (typeof fin === 'function') fin();
      }, (elapsed + 0.08) * 1000);
    });
  }

  /**
   * Joue une mélodie (et éventuellement des accords d'accompagnement).
   * @param {{freq:number, duree:number, t:number, mesure?:number}[]} notes
   *   t = décalage en secondes depuis le début.
   * @param {{pads?:{freqs:number[], t:number, duree:number, mesure?:number}[],
   *          onMesure?:Function, onFin?:Function, ampMelodie?:number, ampPad?:number}} [opts]
   */
  function jouerMelodie(notes, opts) {
    opts = opts || {};
    couper();
    const monTour = generation;
    journal.length = 0;
    const ampMel = opts.ampMelodie == null ? 1 : opts.ampMelodie;
    const ampPad = opts.ampPad == null ? 0.28 : opts.ampPad;
    return reveiller().then(function () {
      if (monTour !== generation) return;
      const c = contexte();
      const t0 = c.currentTime + 0.05;
      (notes || []).forEach(function (n) {
        if (!n || !n.freq || n.duree <= 0) return;
        programmerNote(n.freq, t0 + n.t, n.duree, ampMel);
      });
      (opts.pads || []).forEach(function (pad) {
        const freqs = pad.freqs || [];
        const amp = ampPad / Math.sqrt(Math.max(freqs.length, 1));
        freqs.forEach(function (f) {
          programmerNote(f, t0 + pad.t, pad.duree, amp);
        });
      });
      const evenementsMesure = (opts.marquesMesure && opts.marquesMesure.length)
        ? opts.marquesMesure.slice()
        : [];
      if (!evenementsMesure.length) {
        (notes || []).concat(opts.pads || []).forEach(function (n) {
          if (n && n.mesure != null) evenementsMesure.push({ t: n.t, mesure: n.mesure });
        });
      }
      evenementsMesure.sort(function (a, b) { return a.t - b.t || a.mesure - b.mesure; });
      let derniere = null;
      evenementsMesure.forEach(function (ev) {
        if (ev.mesure === derniere) return;
        derniere = ev.mesure;
        if (typeof opts.onMesure === 'function') {
          const mes = ev.mesure;
          window.setTimeout(function () {
            if (monTour !== generation) return;
            opts.onMesure(mes, ev);
          }, (0.05 + ev.t) * 1000);
        }
      });
      let fin = 0.05;
      (notes || []).forEach(function (n) {
        if (n) fin = Math.max(fin, 0.05 + n.t + (n.duree || 0));
      });
      (opts.pads || []).forEach(function (n) {
        if (n) fin = Math.max(fin, 0.05 + n.t + (n.duree || 0));
      });
      rappelFin = opts.onFin || null;
      window.setTimeout(function () {
        if (monTour !== generation) return;
        const cb = rappelFin;
        rappelFin = null;
        if (typeof cb === 'function') cb();
      }, (fin + 0.08) * 1000);
    });
  }

  const Audio = {
    reveiller: reveiller,
    couper: couper,
    jouerGamme: jouerGamme,
    jouerAccord: jouerAccord,
    jouerSequence: jouerSequence,
    jouerMelodie: jouerMelodie,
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

  global.TEC = global.TEC || {};
  global.TEC.Audio = Audio;
})(typeof globalThis !== 'undefined' ? globalThis : this);
