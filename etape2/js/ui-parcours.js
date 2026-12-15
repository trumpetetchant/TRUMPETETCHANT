/**
 * ui-parcours.js — Interface de la vue « Parcours »
 * -------------------------------------------------
 * Commandes, suite colorée, portée, lecture et export.
 * L'état (tonalité, instrument, type, sens) vit dans app.js ;
 * ce module rafraîchit le DOM et pilote l'audio / la portée.
 */
(function (global) {
  'use strict';

  const $ = function (sel, racine) {
    return (racine || document).querySelector(sel);
  };

  function typo(s) {
    return String(s).replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭');
  }

  function echapper(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function couleurPourIndex(indexQuinte, qualite) {
    const Couleurs = global.TEC.Couleurs;
    const variante = qualite === 'min' ? 'mineur' : 'majeur';
    return Couleurs.couleurTonalite(indexQuinte, variante);
  }

  let api = null;
  let realisationCourante = null;
  let renduPortee = null;
  let enCours = false;
  let boucleActive = true;
  let relancerApresFin = false;
  let timerRedim = null;

  function etat() {
    return api.getEtat();
  }

  function majCommandes() {
    const e = etat();
    document.querySelectorAll('[data-parcours-type]').forEach(function (btn) {
      const actif = btn.getAttribute('data-parcours-type') === e.parcoursType;
      btn.classList.toggle('actif', actif);
      btn.setAttribute('aria-checked', actif ? 'true' : 'false');
    });
    const defType = global.TEC.Parcours.TYPES[e.parcoursType];
    document.querySelectorAll('[data-parcours-sens]').forEach(function (btn) {
      const sens = btn.getAttribute('data-parcours-sens');
      const actif = sens === e.parcoursSens;
      btn.classList.toggle('actif', actif);
      btn.setAttribute('aria-checked', actif ? 'true' : 'false');
      const hint = btn.querySelector('.instrument-hint');
      if (hint && defType && defType[sens]) {
        hint.textContent = defType[sens].libelle;
      }
    });
    const blocVar = $('#parcours-variante');
    const t = global.TEC.Theorie.getTonalite(e.tonaliteId);
    if (blocVar) {
      blocVar.hidden = !(t && t.mode === 'mineur');
    }
    document.querySelectorAll('[data-parcours-variante]').forEach(function (btn) {
      const actif = btn.getAttribute('data-parcours-variante') === e.parcoursVariante;
      btn.classList.toggle('actif', actif);
      btn.setAttribute('aria-checked', actif ? 'true' : 'false');
    });
    const tempo = $('#parcours-tempo');
    const tempoVal = $('#parcours-tempo-val');
    if (tempo && String(tempo.value) !== String(e.tempo)) tempo.value = e.tempo;
    if (tempoVal) tempoVal.textContent = String(e.tempo);
    majBoutonLecture();
  }

  function majBoutonLecture() {
    const btn = $('#btn-parcours-jouer');
    if (!btn) return;
    btn.textContent = enCours ? 'Arrêter' : 'Jouer le parcours';
    btn.setAttribute('aria-pressed', enCours ? 'true' : 'false');
  }

  /** Les 7 triades diatoniques dans l'ordre des degrés (son réel). */
  function rendreBase(realisation) {
    const ol = $('#parcours-base');
    if (!ol) return;
    const Th = global.TEC.Theorie;
    ol.innerHTML = realisation.parcours.accords.map(function (acc) {
      const iq = Th.indexQuinteAccord(acc.fondamentale, acc.qualite);
      const coul = couleurPourIndex(iq, acc.qualite);
      const encre = global.TEC.Couleurs.couleurTexteSur(coul);
      return '<li><span class="chip-accord" style="--chip:' + coul + ';color:' + encre + '">' +
        '<span class="chip-degre">' + echapper(acc.degre) + '</span>' +
        '<span class="chip-nom">' + echapper(typo(Th.symboleAccord(acc))) + '</span></span></li>';
    }).join('');
  }

  function rendreSuite(realisation) {
    rendreBase(realisation);
    const ol = $('#parcours-suite');
    if (!ol) return;
    ol.innerHTML = realisation.etapes.map(function (et, i) {
      const coul = couleurPourIndex(et.couleurIndex, et.accordReel.qualite);
      const encre = global.TEC.Couleurs.couleurTexteSur(coul);
      const texte = typo(et.symboleEcrit);
      const reel = typo(et.symboleReel);
      const extra = (!realisation.instrument.sonReel && reel !== texte)
        ? '<span class="chip-reel">sonne ' + echapper(reel) + '</span>'
        : '';
      const retour = et.retour ? ' chip-retour' : '';
      return (
        '<li>' +
          '<button type="button" class="chip-accord' + retour + '" data-etape="' + i + '" style="--chip:' + coul + ';color:' + encre + '">' +
            '<span class="chip-degre">' + echapper(et.accordEcrit.degre) + '</span>' +
            '<span class="chip-nom">' + echapper(texte) + '</span>' +
            extra +
          '</button>' +
        '</li>'
      );
    }).join('');
  }

  function legendePortee(realisation) {
    const Th = global.TEC.Theorie;
    const p = realisation.parcours;
    const t = p.tonalite;
    const ecr = realisation.tonaliteEcrite;
    const instr = realisation.instrument;
    let s = typo(Th.nomCompletFr(t)) + ' · ' + p.type + ' · ' + p.libelleSens;
    if (t.mode === 'mineur') {
      s += p.variante === 'harmonique' ? ' · mineur harmonique' : ' · mineur naturel';
    }
    s += ' · ' + instr.nom + ' · portée en son écrit : ' + typo(Th.nomCompletFr(ecr));
    s += ' (' + typo(Th.libelleArmure(ecr.armure, true)) + ')';
    const el = $('#portee-legende');
    if (el) el.textContent = s;
  }

  function dessinerPortee(realisation) {
    const hote = $('#portee');
    if (!hote) return;
    realisationCourante = realisation;
    const Portee = global.TEC.Portee;
    if (!Portee || !Portee.disponible()) {
      hote.innerHTML = '<p class="fiche-aide">Notation indisponible (VexFlow non chargé).</p>';
      renduPortee = null;
      return;
    }
    Portee.attendrePolices().then(function () {
      if (realisationCourante !== realisation) return;
      renduPortee = Portee.dessiner(hote, realisation, { couleurPourIndex: couleurPourIndex });
    }).catch(function (err) {
      console.error(err);
      hote.innerHTML = '<p class="fiche-aide">Impossible de dessiner la portée.</p>';
    });
  }

  function rafraichir() {
    if (!api) return;
    majCommandes();
    const e = etat();
    if (e.vue !== 'parcours') return;
    if (enCours && realisationCourante) {
      if (api.majHash) api.majHash();
      /* Tonalité changée pendant la lecture : on la prépare, elle sera jouée à partir de l’étape suivante. */
      const e2 = etat();
      if (e2.tonaliteId !== tonaliteLecture) changementEnAttente = e2.tonaliteId;
      return;
    }
    try {
      const calc = global.TEC.Parcours.calculer(e.tonaliteId, e.parcoursType, e.parcoursSens, {
        variante: e.parcoursVariante
      });
      const real = global.TEC.Parcours.realiser(calc, e.instrumentId);
      rendreSuite(real);
      legendePortee(real);
      dessinerPortee(real);
    } catch (err) {
      console.error(err);
    }
    if (api.majHash) api.majHash();
  }


  function publierProjection(index) {
    try {
    const P = global.TEC.ProjectionEmission;
    if (!P) return;
    if (!enCours || index == null || !realisationCourante) {
      if (!enCours) P.attente();
      return;
    }
    const e = etat();
    const Th = global.TEC.Theorie;
    const et = realisationCourante.etapes[index];
    const t = realisationCourante.parcours && realisationCourante.parcours.tonalite;
    const coul = et ? couleurPourIndex(et.couleurIndex, et.accordReel.qualite) : null;
    const figure = [];
    realisationCourante.etapes.forEach(function (etp) {
      const acc = etp.accordReel;
      if (!acc || !acc.fondamentale || !Th.pitchClass) return;
      const item = { pc: Th.pitchClass(acc.fondamentale), mineur: acc.qualite === 'min' };
      const last = figure[figure.length - 1];
      if (!last || last.pc !== item.pc || last.mineur !== item.mineur) figure.push(item);
    });
    P.publier({
      mode: 'parcours',
      enCours: true,
      tempo: e.tempo,
      tonaliteId: e.tonaliteId,
      tonaliteNom: t && Th.nomCompletFr ? typo(Th.nomCompletFr(t)) : e.tonaliteId,
      parcoursType: e.parcoursType,
      parcoursSens: e.parcoursSens,
      parcoursVariante: e.parcoursVariante,
      parcoursLibelle: realisationCourante.parcours ? realisationCourante.parcours.libelleSens : '',
      instrumentId: e.instrumentId,
      etape: index,
      accord: et ? {
        symbole: typo(et.symboleEcrit || et.symboleReel),
        symboleReel: typo(et.symboleReel),
        degre: et.accordEcrit && et.accordEcrit.degre,
        qualite: et.accordReel && et.accordReel.qualite,
        fondamentale: et.accordReel && et.accordReel.fondamentale,
        couleur: coul
      } : null,
      figure: figure
    });
    } catch (err) { console.error(err); }
  }

  function etaindreChips() {
    document.querySelectorAll('.chip-accord.en-cours').forEach(function (el) {
      el.classList.remove('en-cours');
    });
  }

  function surligner(index, meta) {
    etaindreChips();
    if (index == null) {
      if (renduPortee) renduPortee.surligner(null);
      if (api.surlignerRoue) api.surlignerRoue(null);
      try {
        if (global.TEC.Midi && global.TEC.Midi.annoncerAccord) global.TEC.Midi.annoncerAccord(null);
      } catch (err) { console.error(err); }
      publierProjection(null);
      return;
    }
    const chip = document.querySelector('.chip-accord[data-etape="' + index + '"]');
    if (chip) chip.classList.add('en-cours');
    if (renduPortee) renduPortee.surligner(index);
    const et = realisationCourante && realisationCourante.etapes[index];
    if (api.surlignerRoue) {
      api.surlignerRoue(et ? et.couleurIndex : null, !!(et && et.accordReel && et.accordReel.qualite === 'min'));
    }
    if (et && global.TEC.Midi && global.TEC.Midi.annoncerAccord) {
      try {
        const coul = couleurPourIndex(et.couleurIndex, et.accordReel.qualite);
        global.TEC.Midi.annoncerAccord({
          etape: index,
          symbole: et.symboleReel,
          symboleEcrit: et.symboleEcrit,
          indexQuinte: et.couleurIndex,
          couleur: coul,
          accord: et.accordReel,
          accordEcrit: et.accordEcrit
        });
      } catch (err) { console.error(err); }
    }
    publierProjection(index);
  }

  function majBoutonBoucle() {
    const b = $('#btn-parcours-boucle');
    if (!b) return;
    b.classList.toggle('actif', boucleActive);
    b.setAttribute('aria-pressed', boucleActive ? 'true' : 'false');
  }

  function setBoucle(v) {
    boucleActive = !!v;
    majBoutonBoucle();
  }

  function arreter() {
    relancerApresFin = false;
    changementEnAttente = null;
    generationSequence += 1;
    if (global.TEC.Audio) global.TEC.Audio.couper();
    enCours = false;
    surligner(null);
    majBoutonLecture();
    if (api.onLecture) api.onLecture(false);
  }

  function stop() { arreter(); }

  let tonaliteLecture = null;       // tonalité réellement jouée
  let changementEnAttente = null;   // tonalité choisie pendant la lecture (appliquée à l’étape suivante)
  let generationSequence = 0;

  function itemsDe(realisation, noire) {
    const items = [];
    realisation.etapes.forEach(function (et) {
      items.push({ type: 'accord', notes: et.triade, duree: noire * 2, dureeBeats: 2, etape: et.etape, meta: et });
      et.arpege.forEach(function (n) {
        items.push({ type: 'note', note: n, duree: noire / 2, dureeBeats: 0.5, etape: et.etape, meta: et });
      });
    });
    return items;
  }

  /** Appelé par audio.js avant chaque étape : renvoie les nouveaux items si la tonalité a changé. */
  function avantEtape(i) {
    if (!changementEnAttente) return null;
    const id = changementEnAttente;
    changementEnAttente = null;
    const e = etat();
    try {
      const calc = global.TEC.Parcours.calculer(id, e.parcoursType, e.parcoursSens, { variante: e.parcoursVariante });
      const real = global.TEC.Parcours.realiser(calc, e.instrumentId);
      if (!real || real.etapes.length !== realisationCourante.etapes.length) return null;
      realisationCourante = real;
      tonaliteLecture = id;
      rendreSuite(real);
      legendePortee(real);
      dessinerPortee(real);
      return itemsDe(real, 60 / Math.max(40, Math.min(180, e.tempo || 80)));
    } catch (err) {
      console.error(err);
      return null;
    }
  }

  function messageTonalite(texte) {
    const el = $('#portee-legende');
    if (!el) return;
    let m = document.getElementById('parcours-msg-tonalite');
    if (!m) {
      m = document.createElement('span');
      m.id = 'parcours-msg-tonalite';
      m.setAttribute('role', 'status');
      m.style.cssText = 'margin-left:.6em;color:#e0a15a;font-weight:600';
      el.parentNode.insertBefore(m, el.nextSibling);
    }
    m.textContent = texte || '';
    clearTimeout(m._t);
    if (texte) m._t = setTimeout(function () { m.textContent = ''; }, 2600);
  }

  const NOMS_FR = { C: 'Do', D: 'Ré', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
  function nomToucheFr(n) {
    return NOMS_FR[n.charAt(0)] + (n.indexOf('#') > 0 ? '♯' : (n.indexOf('b') > 0 ? '♭' : ''));
  }

  /** Touche du clavier MIDI → tonalité (dans Parcours). Renvoie { id, message }. */
  function tonaliteDepuisClavier(note) {
    const M = global.TEC.MidiControle;
    const Th = global.TEC.Theorie;
    if (!api || !Th) return null;
    const e = etat();
    const r = M && M.tonalitePourNote ? M.tonalitePourNote(note, e.tonaliteId) : null;
    if (!r) return { id: null, message: 'aucune tonalité correspondante' };
    const cible = Th.getTonalite(r.id);
    const nom = Th.nomCompletFr ? typo(Th.nomCompletFr(cible)) : r.id;
    let msg = nom;
    if (r.orthographeDifferente) msg = nomToucheFr(r.touche) + (Th.getTonalite(e.tonaliteId).mode === 'mineur' ? ' mineur' : '') + ' → ' + nom;
    if (r.id !== e.tonaliteId) {
      if (api.selectionnerTonalite) api.selectionnerTonalite(r.id);
    }
    if (enCours && r.id !== tonaliteLecture) msg += ' (à l’étape suivante)';
    messageTonalite('Tonalité : ' + msg);
    return { id: r.id, message: msg };
  }

  function demarrer() {
    if (global.TEC.cederAudio) global.TEC.cederAudio('parcours');
    if (!realisationCourante) rafraichir();
    if (!realisationCourante || !global.TEC.Audio) return;
    const noireDe = function () {
      const e = etat();
      return 60 / Math.max(40, Math.min(180, e.tempo || 80));
    };
    const noire = noireDe();
    const items = itemsDe(realisationCourante, noire);
    tonaliteLecture = etat().tonaliteId;
    changementEnAttente = null;
    generationSequence += 1;
    const genSeq = generationSequence;
    enCours = true;
    relancerApresFin = boucleActive;
    majBoutonLecture();
    if (api.onLecture) api.onLecture(true);
    if (global.TEC.Audio.reveiller) global.TEC.Audio.reveiller();
    global.TEC.Audio.jouerSequence(items, {
      noire: noireDe,
      avantEtape: avantEtape,
      onEtape: function (index) {
        try { surligner(index); } catch (err) { console.error(err); }
      },
      onFin: function () {
        if (genSeq !== generationSequence) return;
        try {
          if (relancerApresFin && boucleActive) {
            demarrer();
            return;
          }
          enCours = false;
          surligner(null);
          majBoutonLecture();
          if (api.onLecture) api.onLecture(false);
        } catch (err) { console.error(err); }
      }
    }).catch(function (err) {
      enCours = false;
      majBoutonLecture();
      console.error(err);
    });
    try {
      if (global.TEC.ProjectionEmission && global.TEC.ProjectionEmission.nouveauDepart) {
        global.TEC.ProjectionEmission.nouveauDepart();
      }
      publierProjection(0);
    } catch (err) { console.error(err); }
  }

  function jouer() {
    if (enCours) arreter();
    else demarrer();
  }

  function toggle() { jouer(); }

  function onClick(ev) {
    const typeBtn = ev.target.closest('[data-parcours-type]');
    if (typeBtn && api.setType) {
      arreter();
      api.setType(typeBtn.getAttribute('data-parcours-type'));
      return;
    }
    const sensBtn = ev.target.closest('[data-parcours-sens]');
    if (sensBtn && api.setSens) {
      arreter();
      api.setSens(sensBtn.getAttribute('data-parcours-sens'));
      return;
    }
    const varBtn = ev.target.closest('[data-parcours-variante]');
    if (varBtn && api.setVariante) {
      arreter();
      api.setVariante(varBtn.getAttribute('data-parcours-variante'));
      return;
    }
    const boucleBtn = ev.target.closest('#btn-parcours-boucle');
    if (boucleBtn) {
      setBoucle(!boucleActive);
      return;
    }
    const jouerBtn = ev.target.closest('#btn-parcours-jouer');
    if (jouerBtn) {
      jouer();
      return;
    }
  }

  function onTempo() {
    const tempo = $('#parcours-tempo');
    if (!tempo || !api.setTempo) return;
    api.setTempo(parseInt(tempo.value, 10));
    const val = $('#parcours-tempo-val');
    if (val) val.textContent = tempo.value;
  }

  function onRedim() {
    window.clearTimeout(timerRedim);
    timerRedim = window.setTimeout(function () {
      if (etat().vue === 'parcours' && realisationCourante) {
        dessinerPortee(realisationCourante);
      }
    }, 200);
  }

  function init(handlers) {
    api = handlers || {};
    const racine = document;
    racine.addEventListener('click', onClick);
    const tempo = $('#parcours-tempo');
    if (tempo) tempo.addEventListener('input', onTempo);
    window.addEventListener('resize', onRedim);
    majBoutonBoucle();
  }

  global.TEC = global.TEC || {};
  global.TEC.UIParcours = {
    init: init,
    rafraichir: rafraichir,
    arreter: arreter,
    stop: stop,
    jouer: jouer,
    toggle: toggle,
    setBoucle: setBoucle,
    estEnBoucle: function () { return boucleActive; },
    surligner: surligner,
    estEnCours: function () { return enCours; },
    tonaliteDepuisClavier: tonaliteDepuisClavier
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
