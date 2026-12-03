/**
 * theorie.js — Théorie musicale de TRUMPET&CHANT
 * ------------------------------------------------
 * Tonalités, armures, gammes, accords diatoniques, transposition
 * (trompette en C, cornet en Sib, voix) et tonalités voisines.
 *
 * Fonctionne dans le navigateur (TEC.Theorie) et sous Node.js
 * (module.exports) pour les tests.
 *
 * Extensions prévues : gammes harmonique / mélodique, modes,
 * chiffrage d'accords enrichi, export MIDI des gammes.
 */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  Noms de notes                                                      */
  /* ------------------------------------------------------------------ */

  const FR_LETTRE = { C: 'do', D: 'ré', E: 'mi', F: 'fa', G: 'sol', A: 'la', B: 'si' };
  const ALTER_SYM = { bb: '♭♭', b: '♭', '': '', '#': '♯', x: '𝄪' };
  const ALTER_PC = { bb: -2, b: -1, '': 0, '#': 1, x: 2 };
  const PC_LETTRE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function parserNote(nom) {
    const m = String(nom).match(/^([A-G])(bb|b|#|x)?$/);
    if (!m) {
      throw new Error('Note inconnue : ' + nom);
    }
    return { lettre: m[1], alter: m[2] || '' };
  }

  /**
   * Nom français d'une note (do, ré, fa♯, si♭…).
   * @param {string} nom identifiant anglais ('C', 'F#', 'Bb')
   * @param {boolean} [capital=false] Do / do
   */
  function nomFr(nom, capital) {
    const n = parserNote(nom);
    let s = FR_LETTRE[n.lettre];
    if (capital) {
      s = s.charAt(0).toUpperCase() + s.slice(1);
    }
    return s + (ALTER_SYM[n.alter] || '');
  }

  /** Nom anglais typographié (C♯, B♭). */
  function nomEn(nom) {
    const n = parserNote(nom);
    return n.lettre + (ALTER_SYM[n.alter] || '');
  }

  function pitchClass(nom) {
    const n = parserNote(nom);
    return ((PC_LETTRE[n.lettre] + ALTER_PC[n.alter]) % 12 + 12) % 12;
  }

  function nomCompletFr(tonalite) {
    return nomFr(tonalite.tonique, true) + ' ' + tonalite.mode;
  }

  function nomCompletEn(tonalite) {
    const mode = tonalite.mode === 'majeur' ? 'major' : 'minor';
    return nomEn(tonalite.tonique) + ' ' + mode;
  }

  /* ------------------------------------------------------------------ */
  /*  Armures                                                            */
  /* ------------------------------------------------------------------ */

  /**
   * @param {{type:string,n:number,notes:string[]}} armure
   * @param {boolean} [detail=false] ajoute le nom des altérations
   */
  function libelleArmure(armure, detail) {
    if (!armure || armure.n === 0) {
      return detail ? 'aucune altération' : '0';
    }
    const estDieses = armure.type === 'dieses';
    const signe = estDieses ? '♯' : '♭';
    const court = armure.n + signe;
    if (!detail) {
      return court;
    }
    const mot = estDieses
      ? (armure.n > 1 ? 'dièses' : 'dièse')
      : (armure.n > 1 ? 'bémols' : 'bémol');
    const notes = armure.notes.map(function (n) { return nomFr(n, false); }).join(', ');
    return court + ' — ' + armure.n + ' ' + mot + ' (' + notes + ')';
  }

  /* ------------------------------------------------------------------ */
  /*  Catalogue des tonalités                                            */
  /* ------------------------------------------------------------------ */

  /**
   * Données de base. Les relations (relative, parallèle, dominante,
   * sous-dominante) sont calculées ensuite, pour éviter les doublons.
   *
   * iq = index sur le cycle des quintes (0 = Do, sens horaire).
   */
  const BRUTES = [
    // Majeures — dièses
    { id: 'C',  tonique: 'C',  mode: 'majeur', iq: 0,  typ: 'aucune', n: 0, notes: '',              gamme: 'C D E F G A B',             enh: null },
    { id: 'G',  tonique: 'G',  mode: 'majeur', iq: 1,  typ: 'dieses', n: 1, notes: 'F#',            gamme: 'G A B C D E F#',            enh: null },
    { id: 'D',  tonique: 'D',  mode: 'majeur', iq: 2,  typ: 'dieses', n: 2, notes: 'F# C#',         gamme: 'D E F# G A B C#',           enh: null },
    { id: 'A',  tonique: 'A',  mode: 'majeur', iq: 3,  typ: 'dieses', n: 3, notes: 'F# C# G#',      gamme: 'A B C# D E F# G#',          enh: null },
    { id: 'E',  tonique: 'E',  mode: 'majeur', iq: 4,  typ: 'dieses', n: 4, notes: 'F# C# G# D#',   gamme: 'E F# G# A B C# D#',         enh: null },
    { id: 'B',  tonique: 'B',  mode: 'majeur', iq: 5,  typ: 'dieses', n: 5, notes: 'F# C# G# D# A#', gamme: 'B C# D# E F# G# A#',       enh: 'Cb' },
    { id: 'F#', tonique: 'F#', mode: 'majeur', iq: 6,  typ: 'dieses', n: 6, notes: 'F# C# G# D# A# E#', gamme: 'F# G# A# B C# D# E#',   enh: 'Gb' },
    { id: 'C#', tonique: 'C#', mode: 'majeur', iq: 7,  typ: 'dieses', n: 7, notes: 'F# C# G# D# A# E# B#', gamme: 'C# D# E# F# G# A# B#', enh: 'Db' },
    // Majeures — bémols
    { id: 'F',  tonique: 'F',  mode: 'majeur', iq: 11, typ: 'bemols', n: 1, notes: 'Bb',            gamme: 'F G A Bb C D E',            enh: null },
    { id: 'Bb', tonique: 'Bb', mode: 'majeur', iq: 10, typ: 'bemols', n: 2, notes: 'Bb Eb',         gamme: 'Bb C D Eb F G A',           enh: null },
    { id: 'Eb', tonique: 'Eb', mode: 'majeur', iq: 9,  typ: 'bemols', n: 3, notes: 'Bb Eb Ab',      gamme: 'Eb F G Ab Bb C D',          enh: null },
    { id: 'Ab', tonique: 'Ab', mode: 'majeur', iq: 8,  typ: 'bemols', n: 4, notes: 'Bb Eb Ab Db',   gamme: 'Ab Bb C Db Eb F G',         enh: null },
    { id: 'Db', tonique: 'Db', mode: 'majeur', iq: 7,  typ: 'bemols', n: 5, notes: 'Bb Eb Ab Db Gb', gamme: 'Db Eb F Gb Ab Bb C',       enh: 'C#' },
    { id: 'Gb', tonique: 'Gb', mode: 'majeur', iq: 6,  typ: 'bemols', n: 6, notes: 'Bb Eb Ab Db Gb Cb', gamme: 'Gb Ab Bb Cb Db Eb F',    enh: 'F#' },
    { id: 'Cb', tonique: 'Cb', mode: 'majeur', iq: 5,  typ: 'bemols', n: 7, notes: 'Bb Eb Ab Db Gb Cb Fb', gamme: 'Cb Db Eb Fb Gb Ab Bb', enh: 'B' },
    // Mineures relatives (même armure)
    { id: 'Am',  tonique: 'A',  mode: 'mineur', iq: 0,  typ: 'aucune', n: 0, notes: '',              gamme: 'A B C D E F G',             enh: null },
    { id: 'Em',  tonique: 'E',  mode: 'mineur', iq: 1,  typ: 'dieses', n: 1, notes: 'F#',            gamme: 'E F# G A B C D',            enh: null },
    { id: 'Bm',  tonique: 'B',  mode: 'mineur', iq: 2,  typ: 'dieses', n: 2, notes: 'F# C#',         gamme: 'B C# D E F# G A',           enh: null },
    { id: 'F#m', tonique: 'F#', mode: 'mineur', iq: 3,  typ: 'dieses', n: 3, notes: 'F# C# G#',      gamme: 'F# G# A B C# D E',          enh: null },
    { id: 'C#m', tonique: 'C#', mode: 'mineur', iq: 4,  typ: 'dieses', n: 4, notes: 'F# C# G# D#',   gamme: 'C# D# E F# G# A B',         enh: null },
    { id: 'G#m', tonique: 'G#', mode: 'mineur', iq: 5,  typ: 'dieses', n: 5, notes: 'F# C# G# D# A#', gamme: 'G# A# B C# D# E F#',       enh: 'Abm' },
    { id: 'D#m', tonique: 'D#', mode: 'mineur', iq: 6,  typ: 'dieses', n: 6, notes: 'F# C# G# D# A# E#', gamme: 'D# E# F# G# A# B C#',    enh: 'Ebm' },
    { id: 'A#m', tonique: 'A#', mode: 'mineur', iq: 7,  typ: 'dieses', n: 7, notes: 'F# C# G# D# A# E# B#', gamme: 'A# B# C# D# E# F# G#', enh: 'Bbm' },
    { id: 'Dm',  tonique: 'D',  mode: 'mineur', iq: 11, typ: 'bemols', n: 1, notes: 'Bb',            gamme: 'D E F G A Bb C',            enh: null },
    { id: 'Gm',  tonique: 'G',  mode: 'mineur', iq: 10, typ: 'bemols', n: 2, notes: 'Bb Eb',         gamme: 'G A Bb C D Eb F',           enh: null },
    { id: 'Cm',  tonique: 'C',  mode: 'mineur', iq: 9,  typ: 'bemols', n: 3, notes: 'Bb Eb Ab',      gamme: 'C D Eb F G Ab Bb',          enh: null },
    { id: 'Fm',  tonique: 'F',  mode: 'mineur', iq: 8,  typ: 'bemols', n: 4, notes: 'Bb Eb Ab Db',   gamme: 'F G Ab Bb C Db Eb',         enh: null },
    { id: 'Bbm', tonique: 'Bb', mode: 'mineur', iq: 7,  typ: 'bemols', n: 5, notes: 'Bb Eb Ab Db Gb', gamme: 'Bb C Db Eb F Gb Ab',       enh: 'A#m' },
    { id: 'Ebm', tonique: 'Eb', mode: 'mineur', iq: 6,  typ: 'bemols', n: 6, notes: 'Bb Eb Ab Db Gb Cb', gamme: 'Eb F Gb Ab Bb Cb Db',    enh: 'D#m' },
    { id: 'Abm', tonique: 'Ab', mode: 'mineur', iq: 5,  typ: 'bemols', n: 7, notes: 'Bb Eb Ab Db Gb Cb Fb', gamme: 'Ab Bb Cb Db Eb Fb Gb', enh: 'G#m' }
  ];

  function decouper(s) {
    if (!s) return [];
    if (Array.isArray(s)) return s.slice();
    return String(s).trim().split(/\s+/);
  }

  const TONALITES = {};

  BRUTES.forEach(function (b) {
    TONALITES[b.id] = {
      id: b.id,
      tonique: b.tonique,
      mode: b.mode,
      indexQuinte: b.iq,
      enharmonique: b.enh,
      armure: { type: b.typ, n: b.n, notes: decouper(b.notes) },
      gamme: decouper(b.gamme),
      relative: null,
      parallele: null,
      dominante: null,
      sousDominante: null
    };
  });

  function memeFamilleArmure(a, b) {
    if (a.armure.type === 'aucune' || b.armure.type === 'aucune') return true;
    return a.armure.type === b.armure.type;
  }

  function trouver(mode, pc, prefere) {
    const candidats = Object.keys(TONALITES)
      .map(function (id) { return TONALITES[id]; })
      .filter(function (x) {
        return x.mode === mode && pitchClass(x.tonique) === pc;
      });
    if (candidats.length === 0) return null;
    if (prefere) {
      const famille = candidats.filter(function (x) { return memeFamilleArmure(prefere, x); });
      const pool = famille.length ? famille : candidats;
      pool.sort(function (a, b) { return a.armure.n - b.armure.n; });
      return pool[0];
    }
    candidats.sort(function (a, b) { return a.armure.n - b.armure.n; });
    return candidats[0];
  }

  Object.keys(TONALITES).forEach(function (id) {
    const t = TONALITES[id];
    const relMode = t.mode === 'majeur' ? 'mineur' : 'majeur';
    const relPc = t.mode === 'majeur'
      ? pitchClass(t.gamme[5])
      : pitchClass(t.gamme[2]);
    const rel = trouver(relMode, relPc, t);
    t.relative = rel ? rel.id : null;

    const par = trouver(relMode, pitchClass(t.tonique), t);
    t.parallele = par ? par.id : null;

    const dom = trouver(t.mode, (pitchClass(t.tonique) + 7) % 12, t);
    t.dominante = dom ? dom.id : null;

    const sous = trouver(t.mode, (pitchClass(t.tonique) + 5) % 12, t);
    t.sousDominante = sous ? sous.id : null;
  });

  /**
   * Emplacements de la roue (12 positions).
   * Pour Fa♯/Sol♭ et Ré♭/Do♯, `alt` donne l'orthographe enharmonique.
   * B / Do♭ est disponible via le bouton enharmonique, mais reste rare.
   */
  const EMPLACEMENTS_ROUE = [
    { index: 0,  majeur: 'C',  mineur: 'Am',  altMajeur: null, altMineur: null },
    { index: 1,  majeur: 'G',  mineur: 'Em',  altMajeur: null, altMineur: null },
    { index: 2,  majeur: 'D',  mineur: 'Bm',  altMajeur: null, altMineur: null },
    { index: 3,  majeur: 'A',  mineur: 'F#m', altMajeur: null, altMineur: null },
    { index: 4,  majeur: 'E',  mineur: 'C#m', altMajeur: null, altMineur: null },
    { index: 5,  majeur: 'B',  mineur: 'G#m', altMajeur: 'Cb', altMineur: 'Abm' },
    { index: 6,  majeur: 'F#', mineur: 'D#m', altMajeur: 'Gb', altMineur: 'Ebm' },
    { index: 7,  majeur: 'Db', mineur: 'Bbm', altMajeur: 'C#', altMineur: 'A#m' },
    { index: 8,  majeur: 'Ab', mineur: 'Fm',  altMajeur: null, altMineur: null },
    { index: 9,  majeur: 'Eb', mineur: 'Cm',  altMajeur: null, altMineur: null },
    { index: 10, majeur: 'Bb', mineur: 'Gm',  altMajeur: null, altMineur: null },
    { index: 11, majeur: 'F',  mineur: 'Dm',  altMajeur: null, altMineur: null }
  ];

  /* ------------------------------------------------------------------ */
  /*  Instruments                                                        */
  /* ------------------------------------------------------------------ */

  /**
   * transposition = décalage en demi-tons de l'écrit par rapport au son réel.
   * Cornet en Sib : ce qui sonne do s'écrit ré (écrit = réel + 1 ton).
   */
  const INSTRUMENTS = {
    'trompette-c': {
      id: 'trompette-c',
      nom: 'Trompette en C',
      nomCourt: 'Trompette C',
      description: 'Son réel : la tonalité écrite est la tonalité entendue.',
      transposition: 0,
      sonReel: true
    },
    'cornet-sib': {
      id: 'cornet-sib',
      nom: 'Cornet en Sib',
      nomCourt: 'Cornet Sib',
      description: 'Instrument transpositeur : l’écrit est un ton au-dessus du son réel.',
      transposition: 2,
      sonReel: false
    },
    'voix': {
      id: 'voix',
      nom: 'Voix',
      nomCourt: 'Voix',
      description: 'Son réel, comme la trompette en C : pas de transposition.',
      transposition: 0,
      sonReel: true
    }
  };

  /* ------------------------------------------------------------------ */
  /*  Accords diatoniques                                                */
  /* ------------------------------------------------------------------ */

  const QUALITES_MAJEUR = [
    { romain: 'I',    qualite: 'maj', suffixeFr: '',   suffixeEn: '' },
    { romain: 'ii',   qualite: 'min', suffixeFr: ' m', suffixeEn: 'm' },
    { romain: 'iii',  qualite: 'min', suffixeFr: ' m', suffixeEn: 'm' },
    { romain: 'IV',   qualite: 'maj', suffixeFr: '',   suffixeEn: '' },
    { romain: 'V',    qualite: 'maj', suffixeFr: '',   suffixeEn: '' },
    { romain: 'vi',   qualite: 'min', suffixeFr: ' m', suffixeEn: 'm' },
    { romain: 'vii°', qualite: 'dim', suffixeFr: '°',  suffixeEn: 'dim' }
  ];

  const QUALITES_MINEUR = [
    { romain: 'i',    qualite: 'min', suffixeFr: ' m', suffixeEn: 'm' },
    { romain: 'ii°',  qualite: 'dim', suffixeFr: '°',  suffixeEn: 'dim' },
    { romain: 'III',  qualite: 'maj', suffixeFr: '',   suffixeEn: '' },
    { romain: 'iv',   qualite: 'min', suffixeFr: ' m', suffixeEn: 'm' },
    { romain: 'v',    qualite: 'min', suffixeFr: ' m', suffixeEn: 'm' },
    { romain: 'VI',   qualite: 'maj', suffixeFr: '',   suffixeEn: '' },
    { romain: 'VII',  qualite: 'maj', suffixeFr: '',   suffixeEn: '' }
  ];

  function getTonalite(idOuObjet) {
    if (!idOuObjet) return null;
    if (typeof idOuObjet === 'object' && idOuObjet.id) {
      return TONALITES[idOuObjet.id] || idOuObjet;
    }
    const t = TONALITES[idOuObjet];
    if (!t) {
      throw new Error('Tonalité inconnue : ' + idOuObjet);
    }
    return t;
  }

  const QUALITES_MINEUR_HARMONIQUE = [
    { romain: 'i',    qualite: 'min', suffixeFr: ' m', suffixeEn: 'm',   suffixeAscii: 'm' },
    { romain: 'ii°',  qualite: 'dim', suffixeFr: '°',  suffixeEn: 'dim', suffixeAscii: '°' },
    { romain: 'III+', qualite: 'aug', suffixeFr: '+',  suffixeEn: 'aug', suffixeAscii: '+' },
    { romain: 'iv',   qualite: 'min', suffixeFr: ' m', suffixeEn: 'm',   suffixeAscii: 'm' },
    { romain: 'V',    qualite: 'maj', suffixeFr: '',   suffixeEn: '',    suffixeAscii: '' },
    { romain: 'VI',   qualite: 'maj', suffixeFr: '',   suffixeEn: '',    suffixeAscii: '' },
    { romain: 'vii°', qualite: 'dim', suffixeFr: '°',  suffixeEn: 'dim', suffixeAscii: '°' }
  ];

  /** Hausse d'un demi-ton en conservant la lettre (sensible du mineur harmonique). */
  function hausserDemiTon(nom) {
    const n = parserNote(nom);
    if (n.alter === 'bb') return n.lettre + 'b';
    if (n.alter === 'b') return n.lettre;
    if (n.alter === '') return n.lettre + '#';
    if (n.alter === '#') return n.lettre + 'x';
    throw new Error('Impossible de hausser ' + nom);
  }

  function gammeHarmonique(tonaliteOuId) {
    const t = getTonalite(tonaliteOuId);
    if (t.mode !== 'mineur') return t.gamme.slice();
    return t.gamme.slice(0, 6).concat([hausserDemiTon(t.gamme[6])]);
  }

  function fabriquerAccords(gamme, quals) {
    return quals.map(function (q, i) {
      const fond = gamme[i];
      const tierce = gamme[(i + 2) % 7];
      const quinte = gamme[(i + 4) % 7];
      return {
        degre: q.romain,
        qualite: q.qualite,
        fondamentale: fond,
        notes: [fond, tierce, quinte],
        nomFr: nomFr(fond, true) + q.suffixeFr,
        nomEn: nomEn(fond) + q.suffixeEn,
        symbole: fond + (q.suffixeAscii != null ? q.suffixeAscii : (q.qualite === 'min' ? 'm' : q.qualite === 'dim' ? '°' : q.qualite === 'aug' ? '+' : ''))
      };
    });
  }

  /**
   * Accords diatoniques.
   * @param {string|{id:string}} tonaliteOuId
   * @param {{variante?: 'naturel'|'harmonique'}} [options]
   *   En mineur, 'harmonique' relève la sensible (V majeur, vii°, III+).
   */
  function accordsDiatoniques(tonaliteOuId, options) {
    const t = getTonalite(tonaliteOuId);
    const variante = (options && options.variante) || 'naturel';
    if (t.mode === 'mineur' && variante === 'harmonique') {
      return fabriquerAccords(gammeHarmonique(t), QUALITES_MINEUR_HARMONIQUE);
    }
    const quals = t.mode === 'majeur' ? QUALITES_MAJEUR : QUALITES_MINEUR;
    // suffixeAscii pour le chiffrage type « B° », « Am »
    const qualsNorm = quals.map(function (q) {
      return Object.assign({
        suffixeAscii: q.qualite === 'min' ? 'm' : q.qualite === 'dim' ? '°' : q.qualite === 'aug' ? '+' : ''
      }, q);
    });
    return fabriquerAccords(t.gamme, qualsNorm);
  }

  /**
   * Symbole d'accord au format du document de Mathieu : C, B°, Am, F#°, Ebm, C+.
   */
  function symboleAccord(acc) {
    return acc.symbole || (acc.fondamentale + (acc.qualite === 'min' ? 'm' : acc.qualite === 'dim' ? '°' : acc.qualite === 'aug' ? '+' : ''));
  }

  /** Index 0–11 sur le cycle des quintes (0 = Do, 1 = Sol, …, 11 = Fa). */
  function indexQuinteDePc(pc) {
    const p = ((Number(pc) % 12) + 12) % 12;
    for (let i = 0; i < 12; i++) {
      if ((7 * i) % 12 === p) return i;
    }
    return 0;
  }

  function indexQuinteDeNote(nom) {
    return indexQuinteDePc(pitchClass(nom));
  }

  /** Dièses/bémols typographiques → ASCII, pour parser les symboles (C♯m, G♭…). */
  function normaliserAlter(nom) {
    return String(nom == null ? '' : nom).replace(/♯/g, '#').replace(/♭/g, 'b');
  }

  /** Seul « min » / « mineur » / « m » va vers la case mineure de la roue.
   *  Diminué, augmenté et les 7 prennent la case majeure de la même fondamentale. */
  function estQualiteMineure(q) {
    const s = String(q || '').toLowerCase();
    return s === 'min' || s === 'mineur' || s === 'm';
  }

  /**
   * Fondamentale + qualité à partir d’un nom d’accord (« C#m », « G♯° », « Db7 »)
   * ou d’une fondamentale déjà séparée (« C# ») et d’une qualité optionnelle.
   */
  function fondEtQualite(nom, qualite) {
    const s = normaliserAlter(nom).trim();
    const m = s.match(/^([A-G])(bb|b|#|x)?(.*)$/i);
    if (!m) throw new Error('Accord inconnu : ' + nom);
    const fond = m[1].toUpperCase() + (m[2] || '');
    if (qualite != null && String(qualite).trim() !== '') {
      return { fond: fond, qualite: qualite };
    }
    const suf = (m[3] || '').replace(/\s+/g, '').toLowerCase();
    let q = 'maj';
    if (suf === 'm' || suf === 'min' || suf === 'mineur') q = 'min';
    else if (suf === '°' || suf === 'dim' || suf === 'o') q = 'dim';
    else if (suf === '+' || suf === 'aug') q = 'aug';
    return { fond: fond, qualite: q };
  }

  /**
   * Position 0–11 sur la roue des quintes pour un accord (même convention que
   * la roue néon : un mineur prend la case de sa relative majeure, pc + 3).
   * @param {string} nom fondamentale (« C# ») ou symbole (« C#m », « G#° »)
   * @param {string} [qualite] « min », « maj », « dim »… ; déduite du symbole si absente
   */
  function indexQuinteAccord(nom, qualite) {
    try {
      const a = fondEtQualite(nom, qualite);
      const pc = pitchClass(a.fond);
      const iq = estQualiteMineure(a.qualite) ? indexQuinteDePc(pc + 3) : indexQuinteDePc(pc);
      return (iq == null || iq !== iq) ? 0 : iq;
    } catch (e) {
      try { return indexQuinteDeNote(nom); } catch (e2) { return 0; }
    }
  }

  /**
   * Numéro d'octave scientifique (C4 = 60) correspondant à une note nommée et son MIDI.
   * B#3 et C4 partagent le MIDI 60 mais pas l'octave écrite.
   */
  function octaveDeMidi(nom, midi) {
    const n = parserNote(nom);
    for (let o = -1; o <= 9; o++) {
      const midiLettre = 12 * (o + 1) + PC_LETTRE[n.lettre];
      if (midiLettre + ALTER_PC[n.alter] === midi) return o;
    }
    throw new Error('Octave introuvable pour ' + nom + ' MIDI ' + midi);
  }

  /**
   * Place une liste de notes (ascendantes) à partir d'un MIDI de fondamentale.
   */
  function placerNotes(noms, midiRacine) {
    let midi = midiRacine;
    let prevPc = pitchClass(noms[0]);
    return noms.map(function (nom, i) {
      const pc = pitchClass(nom);
      if (i > 0) midi += (pc - prevPc + 12) % 12;
      prevPc = pc;
      return { nom: nom, midi: midi, freq: frequenceMidi(midi), octave: octaveDeMidi(nom, midi) };
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Transposition et voisines                                          */
  /* ------------------------------------------------------------------ */

  function transposerTonalite(tonaliteOuId, demiTons) {
    const t = getTonalite(tonaliteOuId);
    const n = ((Number(demiTons) % 12) + 12) % 12;
    if (n === 0) return t;
    const pc = (pitchClass(t.tonique) + n) % 12;
    const cible = trouver(t.mode, pc, t);
    if (!cible) {
      throw new Error('Impossible de transposer ' + t.id + ' de ' + demiTons + ' demi-tons');
    }
    return cible;
  }

  function tonaliteEcrite(tonaliteOuId, instrumentId) {
    const instrument = INSTRUMENTS[instrumentId];
    if (!instrument) {
      throw new Error('Instrument inconnu : ' + instrumentId);
    }
    return transposerTonalite(tonaliteOuId, instrument.transposition);
  }

  function voisines(tonaliteOuId) {
    const t = getTonalite(tonaliteOuId);
    function ref(id, role) {
      if (!id) return null;
      const v = getTonalite(id);
      return {
        id: v.id,
        role: role,
        tonalite: v,
        nomFr: nomCompletFr(v),
        nomEn: nomCompletEn(v)
      };
    }
    return {
      dominante: ref(t.dominante, 'dominante'),
      sousDominante: ref(t.sousDominante, 'sous-dominante'),
      relative: ref(t.relative, 'relative'),
      parallele: ref(t.parallele, 'parallèle')
    };
  }

  /* ------------------------------------------------------------------ */
  /*  MIDI / fréquences (pour l'audio)                                   */
  /* ------------------------------------------------------------------ */

  function frequenceMidi(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /** MIDI dans [midiMin, midiMax] de la hauteur demandée, au plus près de 60. */
  function midiDansTessiture(pc, midiMin, midiMax) {
    let meilleur = null;
    let meilleurEcart = Infinity;
    for (let m = midiMin; m <= midiMax; m++) {
      if (((m % 12) + 12) % 12 === pc) {
        const e = Math.abs(m - 60);
        if (e < meilleurEcart) {
          meilleurEcart = e;
          meilleur = m;
        }
      }
    }
    return meilleur;
  }

  /**
   * Degrés de la gamme, plus l'octave supérieure, avec MIDI et fréquence.
   * Tessiture confortable autour du do4 (utile pour trompette et voix).
   */
  function midiGamme(tonaliteOuId) {
    const t = getTonalite(tonaliteOuId);
    const noms = t.gamme.concat([t.gamme[0]]);
    let midi = midiDansTessiture(pitchClass(noms[0]), 55, 68);
    let prevPc = pitchClass(noms[0]);
    return noms.map(function (nom, i) {
      const pc = pitchClass(nom);
      if (i > 0) {
        midi += (pc - prevPc + 12) % 12;
      }
      prevPc = pc;
      return { nom: nom, midi: midi, freq: frequenceMidi(midi), index: i };
    });
  }

  /**
   * Accord (triade) à partir de notes écrites, ou de la tonique d'une tonalité.
   * Les notes montent dans la même octave / l'octave suivante.
   */
  function midiAccord(notesOuTonalite) {
    let notes;
    if (typeof notesOuTonalite === 'string' || (notesOuTonalite && notesOuTonalite.id && notesOuTonalite.gamme)) {
      const accords = accordsDiatoniques(notesOuTonalite);
      notes = accords[0].notes;
    } else {
      notes = notesOuTonalite;
    }
    let midi = midiDansTessiture(pitchClass(notes[0]), 55, 68);
    let prevPc = pitchClass(notes[0]);
    return notes.map(function (nom, i) {
      const pc = pitchClass(nom);
      if (i > 0) {
        midi += (pc - prevPc + 12) % 12;
      }
      prevPc = pc;
      return { nom: nom, midi: midi, freq: frequenceMidi(midi), index: i };
    });
  }

  function notesGamme(tonaliteOuId) {
    const t = getTonalite(tonaliteOuId);
    return t.gamme.map(function (nom) {
      return {
        nom: nom,
        fr: nomFr(nom, false),
        en: nomEn(nom),
        pc: pitchClass(nom)
      };
    });
  }

  const Theorie = {
    TONALITES: TONALITES,
    EMPLACEMENTS_ROUE: EMPLACEMENTS_ROUE,
    INSTRUMENTS: INSTRUMENTS,
    pitchClass: pitchClass,
    nomFr: nomFr,
    nomEn: nomEn,
    nomCompletFr: nomCompletFr,
    nomCompletEn: nomCompletEn,
    libelleArmure: libelleArmure,
    getTonalite: getTonalite,
    transposerTonalite: transposerTonalite,
    tonaliteEcrite: tonaliteEcrite,
    accordsDiatoniques: accordsDiatoniques,
    gammeHarmonique: gammeHarmonique,
    symboleAccord: symboleAccord,
    indexQuinteDePc: indexQuinteDePc,
    indexQuinteDeNote: indexQuinteDeNote,
    indexQuinteAccord: indexQuinteAccord,
    estQualiteMineure: estQualiteMineure,
    fondEtQualite: fondEtQualite,
    octaveDeMidi: octaveDeMidi,
    placerNotes: placerNotes,
    hausserDemiTon: hausserDemiTon,
    voisines: voisines,
    frequenceMidi: frequenceMidi,
    midiGamme: midiGamme,
    midiAccord: midiAccord,
    notesGamme: notesGamme
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Theorie;
  }
  global.TEC = global.TEC || {};
  global.TEC.Theorie = Theorie;
})(typeof globalThis !== 'undefined' ? globalThis : this);
