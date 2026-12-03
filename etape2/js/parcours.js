/**
 * parcours.js — Boucles d'accords diatoniques (2nds, 3rds, 4ths)
 * --------------------------------------------------------------
 * Pour une tonalité, on parcourt les 7 accords diatoniques selon
 * un intervalle (seconde, tierce, quarte/quinte) et un sens
 * (aller / retour), puis on revient à la tonique.
 *
 * Le calcul reproduit exactement les lignes MAJEURES du document
 * de Mathieu. En mineur, on utilise les accords du mineur naturel
 * (le document les écrivait par erreur comme ceux du majeur
 * homonyme). Une variante « harmonique » est proposée en option.
 *
 * Utilisable dans le navigateur (TEC.Parcours) et sous Node.
 */
(function (global) {
  'use strict';

  function theorie() {
    return (global.TEC && global.TEC.Theorie) || (typeof require !== 'undefined' ? require('./theorie.js') : null);
  }

  /**
   * pas = déplacement en degrés diatoniques (positif = montant).
   * 4ths aller : +4 = quinte montante (= quarte descendante).
   * 4ths retour : +3 = quarte montante.
   */
  const TYPES = {
    '2nds': {
      id: '2nds',
      nom: '2nds',
      nomFr: 'Secondes',
      aller: { pas: -1, libelle: 'secondes descendantes' },
      retour: { pas: 1, libelle: 'secondes montantes' }
    },
    '3rds': {
      id: '3rds',
      nom: '3rds',
      nomFr: 'Tierces',
      aller: { pas: -2, libelle: 'tierces descendantes' },
      retour: { pas: 2, libelle: 'tierces montantes' }
    },
    '4ths': {
      id: '4ths',
      nom: '4ths',
      nomFr: 'Quartes / quintes',
      aller: { pas: 4, libelle: 'quintes montantes (quartes descendantes)' },
      retour: { pas: 3, libelle: 'quartes montantes' }
    }
  };

  /** Les 12 majeures du document (Sol♭ plutôt que Fa♯, Ré♭ plutôt que Do♯). */
  const TONALITES_EXPORT_MAJEUR = ['C', 'G', 'D', 'A', 'E', 'B', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F'];

  /** 12 mineures : dièses côté aigu, bémols comme dans le document (Mi♭m, pas Ré♯m). */
  const TONALITES_EXPORT_MINEUR = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'Ebm', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];

  function indicesParcours(pas) {
    const out = [];
    for (let i = 0; i < 7; i++) {
      out.push(((pas * i) % 7 + 7) % 7);
    }
    return out;
  }

  /**
   * @param {string} tonaliteId
   * @param {'2nds'|'3rds'|'4ths'} type
   * @param {'aller'|'retour'} sens
   * @param {{variante?: 'naturel'|'harmonique'}} [options]
   */
  function calculer(tonaliteId, type, sens, options) {
    const Th = theorie();
    const defType = TYPES[type];
    if (!defType) throw new Error('Type de parcours inconnu : ' + type);
    const defSens = defType[sens];
    if (!defSens) throw new Error('Sens inconnu : ' + sens);

    const tonalite = Th.getTonalite(tonaliteId);
    const accords = Th.accordsDiatoniques(tonalite, options);
    const indices = indicesParcours(defSens.pas);

    function etape(i, idx, estRetour) {
      const acc = accords[idx];
      return {
        etape: i,
        indexDegre: idx,
        retour: !!estRetour,
        accord: acc,
        symbole: Th.symboleAccord(acc),
        couleurIndex: Th.indexQuinteAccord(acc.fondamentale, acc.qualite)
      };
    }

    const suite = indices.map(function (idx, i) { return etape(i, idx, false); });
    const avecRetour = suite.concat([etape(7, indices[0], true)]);
    const ligne = suite.map(function (e) { return e.symbole; }).join(' – ');

    return {
      tonalite: tonalite,
      type: type,
      sens: sens,
      variante: (options && options.variante) || 'naturel',
      libelleType: defType.nomFr,
      libelleSens: defSens.libelle,
      accords: accords,
      suite: suite,
      avecRetour: avecRetour,
      ligne: ligne
    };
  }

  /**
   * Tessiture écrite trompette : Fa♯3–Do6, de préférence Sol3–Sol5.
   * La fondamentale est choisie pour que la triade et l'arpège (jusqu'à
   * l'octave) restent dans la zone, en restant proches de l'accord précédent.
   */
  const MIDI_MIN = 54;      // Fa♯3
  const MIDI_MAX = 84;      // Do6
  const MIDI_PREF_BAS = 55; // Sol3
  const MIDI_PREF_HAUT = 79; // Sol5

  function placerAccord(acc, midiRacinePrecedente) {
    const Th = theorie();
    const nomsTriade = acc.notes;
    const nomsArpege = acc.notes.concat([acc.notes[0]]);
    const pc = Th.pitchClass(acc.notes[0]);

    const candidats = [];
    for (let midi = MIDI_MIN; midi <= 72; midi++) {
      if (((midi % 12) + 12) % 12 !== pc) continue;
      const triade = Th.placerNotes(nomsTriade, midi);
      const arpege = Th.placerNotes(nomsArpege, midi);
      const haut = arpege[arpege.length - 1].midi;
      const bas = triade[0].midi;
      if (bas < MIDI_MIN || haut > MIDI_MAX) continue;
      const horsPref = (bas < MIDI_PREF_BAS ? 1 : 0) + (haut > MIDI_PREF_HAUT ? 1 : 0);
      const proximite = midiRacinePrecedente == null ? 0 : Math.abs(midi - midiRacinePrecedente);
      const central = Math.abs(midi - 60);
      candidats.push({ midi: midi, triade: triade, arpege: arpege, horsPref: horsPref, proximite: proximite, central: central });
    }
    if (candidats.length === 0) {
      // repli : Do4 le plus proche
      const midi = Th.placerNotes ? null : 60;
      const fallback = (function () {
        for (let m = 48; m <= 84; m++) {
          if (((m % 12) + 12) % 12 === pc) {
            if (Math.abs(m - 60) < 6 || m >= 55) return m;
          }
        }
        return 60;
      })();
      return {
        triade: Th.placerNotes(nomsTriade, fallback),
        arpege: Th.placerNotes(nomsArpege, fallback)
      };
    }
    candidats.sort(function (a, b) {
      return a.horsPref - b.horsPref || a.proximite - b.proximite || a.central - b.central;
    });
    return { triade: candidats[0].triade, arpege: candidats[0].arpege, midiRacine: candidats[0].midi };
  }

  /**
   * Prépare les 8 accords (7 + retour) en son écrit, avec MIDI et couleur.
   * @param {object} parcours résultat de calculer()
   * @param {string} instrumentId
   */
  function realiser(parcours, instrumentId) {
    const Th = theorie();
    const instrument = Th.INSTRUMENTS[instrumentId] || Th.INSTRUMENTS['trompette-c'];
    const ecrite = Th.tonaliteEcrite(parcours.tonalite, instrument.id);
    const accordsEcrits = Th.accordsDiatoniques(ecrite, { variante: parcours.variante });

    let midiPrec = null;
    const etapes = parcours.avecRetour.map(function (e) {
      const accEcrit = accordsEcrits[e.indexDegre];
      const place = placerAccord(accEcrit, midiPrec);
      midiPrec = place.midiRacine;
      return {
        etape: e.etape,
        retour: e.retour,
        indexDegre: e.indexDegre,
        accordReel: e.accord,
        accordEcrit: accEcrit,
        symboleReel: e.symbole,
        symboleEcrit: Th.symboleAccord(accEcrit),
        couleurIndex: e.couleurIndex,
        triade: place.triade,
        arpege: place.arpege
      };
    });

    return {
      parcours: parcours,
      instrument: instrument,
      tonaliteEcrite: ecrite,
      etapes: etapes
    };
  }

  function catalogueExport(options) {
    const variante = (options && options.variante) || 'naturel';
    const maj = TONALITES_EXPORT_MAJEUR.map(function (id) {
      return { id: id, types: enumererTypes(id, { variante: 'naturel' }) };
    });
    const min = TONALITES_EXPORT_MINEUR.map(function (id) {
      return { id: id, types: enumererTypes(id, { variante: variante }) };
    });
    return { majeures: maj, mineures: min };
  }

  function enumererTypes(tonaliteId, options) {
    const out = {};
    ['2nds', '3rds', '4ths'].forEach(function (type) {
      out[type] = {
        aller: calculer(tonaliteId, type, 'aller', options),
        retour: calculer(tonaliteId, type, 'retour', options)
      };
    });
    return out;
  }

  const Parcours = {
    TYPES: TYPES,
    TONALITES_EXPORT_MAJEUR: TONALITES_EXPORT_MAJEUR,
    TONALITES_EXPORT_MINEUR: TONALITES_EXPORT_MINEUR,
    indicesParcours: indicesParcours,
    calculer: calculer,
    placerAccord: placerAccord,
    realiser: realiser,
    catalogueExport: catalogueExport,
    enumererTypes: enumererTypes,
    MIDI_MIN: MIDI_MIN,
    MIDI_MAX: MIDI_MAX
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Parcours;
  }
  global.TEC = global.TEC || {};
  global.TEC.Parcours = Parcours;
})(typeof globalThis !== 'undefined' ? globalThis : this);
