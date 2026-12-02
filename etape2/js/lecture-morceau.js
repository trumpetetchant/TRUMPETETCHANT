/**
 * lecture-morceau.js — Lecture d’un morceau (mélodie et/ou backtrack).
 * Enchaîne la partition en boucle (tours) pour couvrir toutes les strophes.
 * Modes : mélodie, backtrack (accords en rondes, pad/orgue), les deux.
 */
(function (global) {
  'use strict';

  let idCourant = 'la-the-nana';
  let enCours = false;
  let monAppel = 0;
  let tempoOverride = null;

  function tempoDe(p, opts) {
    if (opts && typeof opts.tempo === 'number' && isFinite(opts.tempo) && opts.tempo > 0) {
      return opts.tempo;
    }
    if (typeof tempoOverride === 'number' && isFinite(tempoOverride) && tempoOverride > 0) {
      return tempoOverride;
    }
    return (p && p.tempo && p.tempo.noire) || 80;
  }

  function partition(id) {
    const cle = id || idCourant;
    return global.TEC.PARTITIONS && global.TEC.PARTITIONS[cle];
  }

  function secParTick(p, opts) {
    const bpm = tempoDe(p, opts);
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

  function dureeEcriture(p, depuis, opts) {
    depuis = depuis || 1;
    const fin = (p.nbMesures || (p.mesures && p.mesures.length) || 0) + 1;
    return ticksEntre(p, depuis, fin) * secParTick(p, opts);
  }

  function nbToursDefaut(p) {
    const ps = p && p.harmonisation && p.harmonisation.parolesSync;
    return (ps && ps.nbTours) || 1;
  }

  function midiDansRegistre(pc, bas, haut) {
    let m = pc;
    while (m < bas) m += 12;
    while (m > haut) m -= 12;
    if (m < bas) m += 12;
    return m;
  }

  /**
   * Construit un fragment (t relatif à 0) à partir d’une mesure de départ (1-based).
   */
  function construireFragment(p, depuis, opts) {
    const debut = Math.max(1, depuis || 1);
    const spt = secParTick(p, opts);
    const notes = [];
    const pads = [];
    const basses = [];
    const clics = [];
    const marquesMesure = [];
    const beats = (p.metrique && p.metrique.n) || 4;
    let liaison = null;

    p.mesures.forEach(function (mes) {
      if (mes.n < debut) return;
      const t0 = ticksEntre(p, debut, mes.n) * spt;
      marquesMesure.push({ mesure: mes.n, t: t0, ticks: mes.ticks || 1920 });

      (mes.evenements || []).forEach(function (ev) {
        if (ev.type !== 'note') return;
        const tNote = t0 + ev.tick * spt;
        const dur = ev.ticks * spt;
        if (ev.liaison === 'debut') {
          liaison = { midi: ev.midi, t: tNote, duree: dur, mesure: mes.n, tick: ev.tick };
          return;
        }
        if (ev.liaison === 'tenue' && liaison && liaison.midi === ev.midi) {
          liaison.duree += dur;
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
    });
    if (liaison) notes.push(liaison);

    const Th = global.TEC.Theorie;
    const harmo = p.harmonisation && p.harmonisation.accords ? p.harmonisation.accords : [];
    harmo.forEach(function (acc) {
      if (acc.mesure < debut || !acc.fondamentale) return;
      const marque = marquesMesure.filter(function (m) { return m.mesure === acc.mesure; })[0];
      if (!marque) return;
      const suiv = marquesMesure.filter(function (m) { return m.mesure === acc.mesure + 1; })[0];
      const dureeMes = suiv ? (suiv.t - marque.t) : ((marque.ticks || 1920) * spt);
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
      /* Premier choix de la mesure (pas l’alternative). Registre médium-grave. */
      const placed = Th.midiAccord(noms).map(function (n) {
        return { midi: n.midi - 12, freq: Th.frequenceMidi(n.midi - 12) };
      });
      pads.push({
        freqs: placed.map(function (n) { return n.freq; }),
        t: marque.t,
        duree: Math.max(dureeMes - 0.03, 0.2),
        mesure: acc.mesure
      });
      const pcFond = Th.pitchClass(acc.fondamentale);
      const midiBasse = midiDansRegistre(pcFond, 36, 47);
      basses.push({
        freq: Th.frequenceMidi(midiBasse),
        t: marque.t,
        duree: Math.max(dureeMes - 0.03, 0.2),
        mesure: acc.mesure
      });
    });

    marquesMesure.forEach(function (marque) {
      const suiv = marquesMesure.filter(function (m) { return m.mesure === marque.mesure + 1; })[0];
      const dureeMes = suiv ? (suiv.t - marque.t) : ((marque.ticks || 1920) * spt);
      const pas = dureeMes / beats;
      for (let b = 0; b < beats; b++) {
        clics.push({
          t: marque.t + b * pas,
          accent: b === 0,
          mesure: marque.mesure
        });
      }
    });

    const theorie = global.TEC.Theorie;
    notes.forEach(function (n) {
      n.freq = theorie ? theorie.frequenceMidi(n.midi) : 440 * Math.pow(2, (n.midi - 69) / 12);
    });

    return {
      notes: notes,
      pads: pads,
      basses: basses,
      clics: clics,
      marquesMesure: marquesMesure,
      duree: dureeEcriture(p, debut, opts)
    };
  }

  /**
   * Construit notes, pads et marques pour un ou plusieurs tours.
   * Le premier tour peut commencer en cours de partition (depuisMesure) ;
   * les tours suivants reprennent au début.
   */
  function construire(depuisMesure, opts) {
    opts = opts || {};
    const p = partition(opts.id);
    if (!p) return null;
    const debut = Math.max(1, depuisMesure || 1);
    const tours = Math.max(1, opts.nbTours || nbToursDefaut(p));
    const notes = [];
    const pads = [];
    const basses = [];
    const clics = [];
    const marquesMesure = [];
    let tOff = 0;
    for (let tour = 1; tour <= tours; tour++) {
      const d = (tour === 1) ? debut : 1;
      const frag = construireFragment(p, d, opts);
      function decaler(src, dest) {
        src.forEach(function (n) {
          const c = {};
          Object.keys(n).forEach(function (k) { c[k] = n[k]; });
          c.t = n.t + tOff;
          c.tour = tour;
          dest.push(c);
        });
      }
      decaler(frag.notes, notes);
      decaler(frag.pads, pads);
      decaler(frag.basses, basses);
      decaler(frag.clics, clics);
      frag.marquesMesure.forEach(function (n) {
        marquesMesure.push({ mesure: n.mesure, t: n.t + tOff, tour: tour });
      });
      tOff += frag.duree;
    }
    return {
      partition: p,
      notes: notes,
      pads: pads,
      basses: basses,
      clics: clics,
      marquesMesure: marquesMesure,
      duree: tOff,
      nbTours: tours
    };
  }

  function jouer(opts) {
    opts = opts || {};
    const Audio = global.TEC.Audio;
    if (!Audio || !Audio.disponible()) {
      if (typeof opts.onErreur === 'function') opts.onErreur(new Error('Web Audio indisponible'));
      return Promise.resolve();
    }
    if (opts.id) idCourant = opts.id;
    const mode = opts.mode || 'melodie';
    const prep = construire(opts.depuisMesure || 1, { nbTours: opts.nbTours, id: opts.id });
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
    const avecMelodie = mode !== 'backtrack';
    const avecAccords = mode !== 'melodie';
    return Audio.jouerMelodie(avecMelodie ? prep.notes : [], {
      pads: avecAccords ? prep.pads : [],
      basses: (avecAccords && opts.basse) ? prep.basses : [],
      clics: (avecAccords && opts.clic) ? prep.clics : [],
      ampMelodie: 1,
      ampPad: 0.42,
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
      if (typeof opts.onNote === 'function' && avecMelodie) {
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
      return {
        notes: avecMelodie ? prep.notes.length : 0,
        pads: avecAccords ? prep.pads.length : 0,
        duree: prep.duree,
        nbTours: prep.nbTours,
        mode: mode
      };
    });
  }

  function arreter() {
    monAppel += 1;
    enCours = false;
    if (global.TEC.Audio && global.TEC.Audio.couper) global.TEC.Audio.couper();
  }

  const LectureMorceau = {
    get id() { return idCourant; },
    setId: function (id) { if (id) idCourant = id; },
    setTempo: function (bpm) {
      if (typeof bpm === 'number' && isFinite(bpm) && bpm > 0) tempoOverride = bpm;
      else tempoOverride = null;
    },
    getTempo: function (id) {
      return tempoDe(partition(id), null);
    },
    construire: construire,
    jouer: jouer,
    arreter: arreter,
    enCours: function () { return enCours; },
    dureeMesure: function (id, opts) {
      const p = partition(id);
      if (!p) return 3;
      const bpm = tempoDe(p, opts);
      const beats = (p.metrique && p.metrique.n) || 4;
      return (beats * 60) / bpm;
    },
    dureeEcriture: function (depuis, id, opts) {
      const p = partition(id);
      if (!p) return 0;
      return dureeEcriture(p, depuis || 1, opts);
    },
    nbTours: function (id) {
      return nbToursDefaut(partition(id));
    }
  };

  global.TEC = global.TEC || {};
  global.TEC.LectureMorceau = LectureMorceau;
})(typeof globalThis !== 'undefined' ? globalThis : this);
