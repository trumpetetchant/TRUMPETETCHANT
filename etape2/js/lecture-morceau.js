/**
 * lecture-morceau.js — Lecture de la mélodie (Web Audio) + curseur de mesure.
 * Enchaîne la partition en boucle (tours) pour couvrir toutes les strophes.
 */
(function (global) {
  'use strict';

  const ID = 'la-the-nana';
  let enCours = false;
  let monAppel = 0;

  function partition() {
    return global.TEC.PARTITIONS && global.TEC.PARTITIONS[ID];
  }

  function secParTick(p) {
    const bpm = (p.tempo && p.tempo.noire) || 80;
    const div = p.division || 480;
    return (60 / bpm) / div;
  }

  function ticksEntre(p, depuis, jusquExclu) {
    let acc = 0;
    (p.mesures || []).forEach(function (mes) {
      if (mes.n >= depuis && mes.n < jusquExclu) acc += mes.ticks || 1920;
    });
    return acc;
  }

  function dureeEcriture(p, depuis) {
    depuis = depuis || 1;
    const fin = (p.nbMesures || (p.mesures && p.mesures.length) || 12) + 1;
    return ticksEntre(p, depuis, fin) * secParTick(p);
  }

  function nbToursDefaut(p) {
    const ps = p && p.harmonisation && p.harmonisation.parolesSync;
    return (ps && ps.nbTours) || 1;
  }

  /**
   * Construit un fragment (t relatif à 0) à partir d’une mesure de départ (1-based).
   */
  function construireFragment(p, depuis) {
    const debut = Math.max(1, depuis || 1);
    const spt = secParTick(p);
    const notes = [];
    const pads = [];
    const marquesMesure = [];

    p.mesures.forEach(function (mes) {
      if (mes.n < debut) return;
      const t0 = ticksEntre(p, debut, mes.n) * spt;
      marquesMesure.push({ mesure: mes.n, t: t0 });

      let liaison = null;
      (mes.evenements || []).forEach(function (ev) {
        if (ev.type !== 'note') return;
        const tNote = t0 + ev.tick * spt;
        const dur = ev.ticks * spt;
        if (ev.liaison === 'debut') {
          liaison = { midi: ev.midi, t: tNote, duree: dur, mesure: mes.n, tick: ev.tick };
          return;
        }
        if (ev.liaison === 'fin' && liaison && liaison.midi === ev.midi) {
          liaison.duree += dur;
          notes.push(liaison);
          liaison = null;
          return;
        }
        if (liaison) {
          notes.push(liaison);
          liaison = null;
        }
        notes.push({ midi: ev.midi, t: tNote, duree: Math.max(dur * 0.92, 0.05), mesure: mes.n, tick: ev.tick });
      });
      if (liaison) notes.push(liaison);
    });

    const Th = global.TEC.Theorie;
    const harmo = p.harmonisation && p.harmonisation.accords ? p.harmonisation.accords : [];
    harmo.forEach(function (acc) {
      if (acc.mesure < debut || !acc.fondamentale) return;
      const marque = marquesMesure.filter(function (m) { return m.mesure === acc.mesure; })[0];
      if (!marque) return;
      const suiv = marquesMesure.filter(function (m) { return m.mesure === acc.mesure + 1; })[0];
      const dureeMes = suiv ? (suiv.t - marque.t) : (1920 * spt);
      let noms = acc.notes;
      if (!noms && Th) {
        try {
          if (acc.qualite === 'maj' || acc.qualite === 'min') {
            const triades = Th.accordsDiatoniques(acc.qualite === 'min' ? acc.fondamentale + 'm' : acc.fondamentale);
            noms = triades[0].notes;
          }
        } catch (e) { noms = [acc.fondamentale]; }
      }
      if (!noms || !noms.length || !Th) return;
      const placed = Th.midiAccord(noms).map(function (n) {
        return { freq: Th.frequenceMidi(n.midi - 12), midi: n.midi - 12 };
      });
      pads.push({
        freqs: placed.map(function (n) { return n.freq; }),
        t: marque.t,
        duree: Math.max(dureeMes - 0.04, 0.2),
        mesure: acc.mesure
      });
    });

    const theorie = global.TEC.Theorie;
    notes.forEach(function (n) {
      n.freq = theorie ? theorie.frequenceMidi(n.midi) : 440 * Math.pow(2, (n.midi - 69) / 12);
    });

    return { notes: notes, pads: pads, marquesMesure: marquesMesure, duree: dureeEcriture(p, debut) };
  }

  /**
   * Construit notes, pads et marques pour un ou plusieurs tours.
   * Le premier tour peut commencer en cours de partition (depuisMesure) ;
   * les tours suivants reprennent au début.
   */
  function construire(depuisMesure, opts) {
    opts = opts || {};
    const p = partition();
    if (!p) return null;
    const debut = Math.max(1, depuisMesure || 1);
    const tours = Math.max(1, opts.nbTours || nbToursDefaut(p));
    const notes = [];
    const pads = [];
    const marquesMesure = [];
    let tOff = 0;
    for (let tour = 1; tour <= tours; tour++) {
      const d = (tour === 1) ? debut : 1;
      const frag = construireFragment(p, d);
      frag.notes.forEach(function (n) {
        const c = {};
        Object.keys(n).forEach(function (k) { c[k] = n[k]; });
        c.t = n.t + tOff;
        c.tour = tour;
        notes.push(c);
      });
      frag.pads.forEach(function (n) {
        const c = {};
        Object.keys(n).forEach(function (k) { c[k] = n[k]; });
        c.t = n.t + tOff;
        c.tour = tour;
        pads.push(c);
      });
      frag.marquesMesure.forEach(function (n) {
        marquesMesure.push({ mesure: n.mesure, t: n.t + tOff, tour: tour });
      });
      tOff += frag.duree;
    }
    return { partition: p, notes: notes, pads: pads, marquesMesure: marquesMesure, duree: tOff, nbTours: tours };
  }

  function jouer(opts) {
    opts = opts || {};
    const Audio = global.TEC.Audio;
    if (!Audio || !Audio.disponible()) {
      if (typeof opts.onErreur === 'function') opts.onErreur(new Error('Web Audio indisponible'));
      return Promise.resolve();
    }
    const prep = construire(opts.depuisMesure || 1, { nbTours: opts.nbTours });
    if (!prep) {
      if (typeof opts.onErreur === 'function') opts.onErreur(new Error('Partition introuvable'));
      return Promise.resolve();
    }
    monAppel += 1;
    const tourAppel = monAppel;
    enCours = true;
    let dernierTourSignale = 0;
    function signaleTour(t) {
      if (t && t !== dernierTourSignale && typeof opts.onTour === 'function') {
        dernierTourSignale = t;
        opts.onTour(t, prep.nbTours);
      }
    }
    if (prep.marquesMesure[0] && prep.marquesMesure[0].tour) {
      signaleTour(prep.marquesMesure[0].tour);
    }
    return Audio.jouerMelodie(prep.notes, {
      pads: prep.pads,
      marquesMesure: prep.marquesMesure,
      onMesure: function (m, ev) {
        if (tourAppel !== monAppel) return;
        if (ev && ev.tour) signaleTour(ev.tour);
        if (typeof opts.onMesure === 'function') opts.onMesure(m, ev && ev.tour, ev);
      },
      onFin: function () {
        if (tourAppel !== monAppel) return;
        enCours = false;
        if (typeof opts.onFin === 'function') opts.onFin();
      }
    }).then(function () {
      if (tourAppel !== monAppel) return { notes: 0, pads: 0, duree: 0, nbTours: prep.nbTours };
      if (typeof opts.onNote === 'function') {
        prep.notes.forEach(function (n) {
          window.setTimeout(function () {
            if (tourAppel !== monAppel) return;
            opts.onNote(n);
          }, (0.05 + n.t) * 1000);
        });
      }
      if (typeof opts.onParole === 'function' && opts.marquesParoles) {
        opts.marquesParoles.forEach(function (ev) {
          window.setTimeout(function () {
            if (tourAppel !== monAppel) return;
            opts.onParole(ev);
          }, (0.05 + ev.t) * 1000);
        });
      }
      return { notes: prep.notes.length, pads: prep.pads.length, duree: prep.duree, nbTours: prep.nbTours };
    });
  }

  function arreter() {
    monAppel += 1;
    enCours = false;
    if (global.TEC.Audio && global.TEC.Audio.couper) global.TEC.Audio.couper();
  }

  const LectureMorceau = {
    id: ID,
    construire: construire,
    jouer: jouer,
    arreter: arreter,
    enCours: function () { return enCours; },
    dureeMesure: function () {
      const p = partition();
      if (!p) return 3;
      const bpm = (p.tempo && p.tempo.noire) || 80;
      const beats = (p.metrique && p.metrique.n) || 4;
      return (beats * 60) / bpm;
    },
    dureeEcriture: function (depuis) {
      const p = partition();
      if (!p) return 36;
      return dureeEcriture(p, depuis || 1);
    },
    nbTours: function () {
      return nbToursDefaut(partition());
    }
  };

  global.TEC = global.TEC || {};
  global.TEC.LectureMorceau = LectureMorceau;
})(typeof globalThis !== 'undefined' ? globalThis : this);
