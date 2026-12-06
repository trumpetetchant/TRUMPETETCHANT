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
  let attenteReplan = false;
  let optsCourants = null;
  let mesureSignalee = null;
  let tourSignale = null;
  let session = null;


  /**
   * Première marque de mesure strictement après l’instant relatif tRelatif (secondes
   * depuis le début du planning courant). Marge 20 ms pour ne pas recouper la barre
   * qui commence tout juste.
   */
  function prochaineBarre(marques, tRelatif) {
    const t = tRelatif + 0.02;
    const liste = marques || [];
    for (let i = 0; i < liste.length; i++) {
      if (liste[i].t > t) return liste[i];
    }
    return null;
  }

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

  /**
   * Plan de lecture (mesure écrite + tour). Si forme.ordreLecture est fourni
   * (reprises / voltas), on le suit ; un retour en arrière incrémente le tour.
   * Sinon : 1..nbMesures, répété nbTours fois.
   */
  function planLecture(p, opts) {
    opts = opts || {};
    const plan = [];
    const ordre = p && p.forme && Array.isArray(p.forme.ordreLecture) && p.forme.ordreLecture.length
      ? p.forme.ordreLecture
      : null;
    if (ordre) {
      let tour = 1;
      let dernier = 0;
      ordre.forEach(function (item) {
        let mes, tr;
        if (item && typeof item === 'object') {
          mes = item.mesure;
          tr = item.tour || tour;
          tour = tr;
        } else {
          mes = item;
          if (dernier && mes < dernier) tour += 1;
          tr = tour;
        }
        dernier = mes;
        plan.push({ mesure: mes, tour: tr });
      });
      return plan;
    }
    const tours = Math.max(1, opts.nbTours || nbToursDefaut(p));
    const n = (p && (p.nbMesures || (p.mesures && p.mesures.length))) || 0;
    for (let tr = 1; tr <= tours; tr++) {
      for (let m = 1; m <= n; m++) plan.push({ mesure: m, tour: tr });
    }
    return plan;
  }

  function mesureParN(p, n) {
    const liste = (p && p.mesures) || [];
    for (let i = 0; i < liste.length; i++) {
      if (liste[i].n === n) return liste[i];
    }
    return liste[n - 1] || null;
  }

  function indexDebutPlan(plan, depuis, tour) {
    depuis = Math.max(1, depuis || 1);
    if (tour != null) {
      for (let i = 0; i < plan.length; i++) {
        if (plan[i].mesure === depuis && plan[i].tour === tour) return i;
      }
    }
    for (let i = 0; i < plan.length; i++) {
      if (plan[i].mesure === depuis) return i;
    }
    return 0;
  }

  function tempsDansPlan(p, mesure, tick, tour, opts) {
    const plan = planLecture(p, opts);
    const spt = secParTick(p, opts);
    let acc = 0;
    for (let i = 0; i < plan.length; i++) {
      const et = plan[i];
      const mes = mesureParN(p, et.mesure);
      const ticksMes = (mes && mes.ticks) || 1920;
      const tourOk = (tour == null) || et.tour === tour;
      if (tourOk && et.mesure === mesure) {
        return acc + (tick || 0) * spt;
      }
      acc += ticksMes * spt;
    }
    return acc;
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
  function construireFragment(p, depuis, opts, jusquA) {
    const debut = Math.max(1, depuis || 1);
    const fin = (jusquA == null) ? Infinity : jusquA;
    const spt = secParTick(p, opts);
    const notes = [];
    const pads = [];
    const basses = [];
    const clics = [];
    const marquesMesure = [];
    const beats = (p.metrique && p.metrique.n) || 4;
    let liaison = null;

    p.mesures.forEach(function (mes) {
      if (mes.n < debut || mes.n > fin) return;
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
      duree: (fin === Infinity)
        ? dureeEcriture(p, debut, opts)
        : ticksEntre(p, debut, fin + 1) * spt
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
    const plan = planLecture(p, opts);
    const startIdx = indexDebutPlan(plan, debut, opts.depuisTour);
    const notes = [];
    const pads = [];
    const basses = [];
    const clics = [];
    const marquesMesure = [];
    let tOff = 0;
    let i = startIdx;
    let toursVus = 1;
    while (i < plan.length) {
      const tour = plan[i].tour;
      toursVus = Math.max(toursVus, tour);
      /* Un fragment d’une traite tant que les mesures écrites s’enchaînent
         sans saut (pour conserver les liaisons). */
      const suite = [];
      let prev = 0;
      while (i < plan.length && plan[i].tour === tour) {
        const n = plan[i].mesure;
        if (suite.length && n !== prev + 1) break;
        suite.push(n);
        prev = n;
        i += 1;
      }
      if (!suite.length) break;
      const frag = construireFragment(p, suite[0], opts, suite[suite.length - 1]);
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
      nbTours: toursVus,
      plan: plan
    };
  }

  function optsAudioDe(prep, opts, tourAppel) {
    const mode = opts.mode || 'melodie';
    const avecMelodie = mode !== 'backtrack';
    const avecAccords = mode !== 'melodie';
    let dernierTourSignale = 0;
    function signaleTour(t) {
      if (t && t !== dernierTourSignale && typeof opts.onTour === 'function') {
        dernierTourSignale = t;
        opts.onTour(t, prep.nbTours);
      }
    }
    if (prep.marquesMesure[0] && prep.marquesMesure[0].tour) signaleTour(prep.marquesMesure[0].tour);
    return {
      pads: avecAccords ? prep.pads : [],
      basses: (avecAccords && opts.basse) ? prep.basses : [],
      clics: (avecAccords && opts.clic) ? prep.clics : [],
      ampMelodie: 1,
      ampPad: 0.42,
      marquesMesure: prep.marquesMesure,
      marquesNotes: (avecMelodie && typeof opts.onNote === 'function') ? prep.notes : [],
      marquesParoles: opts.marquesParoles || [],
      onNote: opts.onNote,
      onParole: opts.onParole,
      onMesure: function (m, ev) {
        if (tourAppel !== monAppel) return;
        const tour = (ev && ev.tour) || null;
        if (tour) signaleTour(tour);
        mesureSignalee = m;
        tourSignale = tour;
        if (typeof opts.onMesure === 'function') opts.onMesure(m, tour, ev);
      },
      onFin: function () {
        if (tourAppel !== monAppel) return;
        enCours = false;
        session = null;
        if (typeof opts.onFin === 'function') opts.onFin();
      }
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
    optsCourants = opts;
    const mode = opts.mode || 'melodie';
    const prep = construire(opts.depuisMesure || 1, { nbTours: opts.nbTours, id: opts.id, depuisTour: opts.depuisTour, tempo: opts.tempo });
    if (!prep) {
      if (typeof opts.onErreur === 'function') opts.onErreur(new Error('Partition introuvable'));
      return Promise.resolve();
    }
    monAppel += 1;
    const tourAppel = monAppel;
    enCours = true;
    attenteReplan = false;
    const avecMelodie = mode !== 'backtrack';
    const avecAccords = mode !== 'melodie';
    const oa = optsAudioDe(prep, opts, tourAppel);
    return Audio.jouerMelodie(avecMelodie ? prep.notes : [], oa).then(function (res) {
      if (tourAppel !== monAppel) return { notes: 0, pads: 0, duree: 0, nbTours: prep.nbTours };
      session = {
        tourAppel: tourAppel,
        t0: (res && res.t0) || (Audio.t0Melodie && Audio.t0Melodie()),
        prep: prep,
        opts: opts,
        avecMelodie: avecMelodie,
        avecAccords: avecAccords
      };
      return {
        notes: avecMelodie ? prep.notes.length : 0,
        pads: avecAccords ? prep.pads.length : 0,
        duree: prep.duree,
        nbTours: prep.nbTours,
        mode: mode
      };
    });
  }

  function replanifierTempo(bpm) {
    const Audio = global.TEC.Audio;
    if (!enCours || !session || !Audio || !Audio.remplacerAPartir || !Audio.heure) return null;
    const t0 = session.t0;
    if (t0 == null) return null;
    const now = Audio.heure();
    const barre = prochaineBarre(session.prep.marquesMesure, now - t0);
    if (!barre) return null;
    if (session.replanCible
        && session.replanCible.bpm === bpm
        && session.replanCible.mesure === barre.mesure
        && session.replanCible.tour === barre.tour) {
      return session.replanCible.info;
    }
    const quand = t0 + barre.t;
    const opts = session.opts || {};
    if (typeof opts.parolesDepuis === 'function') {
      opts.marquesParoles = opts.parolesDepuis(barre.mesure, barre.tour) || [];
    }
    const nouveau = construire(barre.mesure, {
      nbTours: opts.nbTours,
      id: opts.id,
      depuisTour: barre.tour,
      tempo: bpm
    });
    if (!nouveau) return null;
    const oa = optsAudioDe(nouveau, opts, session.tourAppel);
    Audio.remplacerAPartir(quand, session.avecMelodie ? nouveau.notes : [], oa);
    session.t0 = quand;
    session.prep = nouveau;
    const info = {
      mesure: barre.mesure,
      tour: barre.tour,
      dureeRestante: nouveau.duree,
      tBarre: quand,
      delaiBarre: Math.max(0, quand - now)
    };
    session.replanCible = { bpm: bpm, mesure: barre.mesure, tour: barre.tour, info: info };
    if (typeof opts.onReplan === 'function') opts.onReplan(info);
    return info;
  }

  function arreter() {
    monAppel += 1;
    enCours = false;
    attenteReplan = false;
    mesureSignalee = null;
    tourSignale = null;
    session = null;
    if (global.TEC.Audio && global.TEC.Audio.couper) global.TEC.Audio.couper();
  }

  const LectureMorceau = {
    get id() { return idCourant; },
    setId: function (id) { if (id) idCourant = id; },
    setTempo: function (bpm) {
      if (typeof bpm === 'number' && isFinite(bpm) && bpm > 0) tempoOverride = bpm;
      else tempoOverride = null;
      if (enCours && typeof bpm === 'number' && isFinite(bpm) && bpm > 0) replanifierTempo(bpm);
    },
    getTempo: function (id) {
      return tempoDe(partition(id), null);
    },
    construire: construire,
    planLecture: function (id, opts) { return planLecture(partition(id), opts || {}); },
    tempsDe: function (mesure, tick, tour, opts) {
      opts = opts || {};
      const p = partition(opts.id);
      if (!p) return 0;
      return tempsDansPlan(p, mesure, tick, tour, opts);
    },
    jouer: jouer,
    arreter: arreter,
    enCours: function () { return enCours; },
    prochaineBarre: prochaineBarre,
    replanifierTempo: replanifierTempo,
    dureeMesure: function (id, opts) {
      const p = partition(id);
      if (!p) return 3;
      const spt = secParTick(p, opts);
      const mes = mesureParN(p, 1) || (p.mesures && p.mesures[0]);
      if (mes && mes.ticks) return mes.ticks * spt;
      const bpm = tempoDe(p, opts);
      const beats = (p.metrique && p.metrique.n) || 4;
      const den = (p.metrique && p.metrique.d) || 4;
      return (beats * (4 / den) * 60) / bpm;
    },
    dureeEcriture: function (depuis, id, opts) {
      const p = partition(id);
      if (!p) return 0;
      return dureeEcriture(p, depuis || 1, opts);
    },
    dureeTotale: function (id, opts) {
      const prep = construire(1, Object.assign({}, opts || {}, { id: id || idCourant }));
      return prep ? prep.duree : 0;
    },
    nbTours: function (id) {
      return nbToursDefaut(partition(id));
    }
  };

  global.TEC = global.TEC || {};
  global.TEC.LectureMorceau = LectureMorceau;
})(typeof globalThis !== 'undefined' ? globalThis : this);
