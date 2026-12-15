/**
 * app.js — Application principale de l'interface TRUMPET&CHANT
 * -------------------------------------------------------------
 * Relie la roue, le sélecteur d'instrument, le panneau de
 * détails, la vue Parcours (portée, lecture, export) et l'audio.
 *
 * Extensions prévues :
 *   - Web MIDI, MPK Mini MK3 (TEC.Midi)
 *   - pédale de tourne-page ou de déclenchement audio
 *   - TEC.Midi.annoncerAccord → note / CC vers HeavyM
 */
(function (global) {
  'use strict';

  const Theorie = global.TEC.Theorie;
  const Couleurs = global.TEC.Couleurs;
  const Audio = global.TEC.Audio;
  const Roue = global.TEC.Roue;

  const ETAT = {
    tonaliteId: 'C',
    instrumentId: 'trompette-c',
    lecture: null, // 'gamme' | 'accord' | 'parcours' | null
    vue: 'parcours',
    parcoursType: '3rds',
    parcoursSens: 'aller',
    parcoursVariante: 'naturel',
    tempo: 80,
    morceauId: null
  };

  let roue = null;

  const $ = function (sel, racine) {
    return (racine || document).querySelector(sel);
  };

  function echapper(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pillsNotes(notes, prefixeId) {
    return notes.map(function (n, i) {
      const id = prefixeId ? ' data-note="' + prefixeId + '-' + i + '"' : '';
      return (
        '<span class="note-pill"' + id + '>' +
          '<span class="note-fr">' + echapper(n.fr) + '</span>' +
          '<span class="note-en">' + echapper(n.en) + '</span>' +
        '</span>'
      );
    }).join('');
  }

  function notesDeGamme(t) {
    return t.gamme.map(function (nom) {
      return { nom: nom, fr: Theorie.nomFr(nom, false), en: Theorie.nomEn(nom) };
    });
  }

  function rendreDetails() {
    const t = Theorie.getTonalite(ETAT.tonaliteId);
    const instr = Theorie.INSTRUMENTS[ETAT.instrumentId];
    const ecrite = Theorie.tonaliteEcrite(t, ETAT.instrumentId);
    const transpositeur = instr.transposition !== 0;
    const voisines = Theorie.voisines(t);
    const accords = Theorie.accordsDiatoniques(t);
    const couleur = Couleurs.couleurTonalite(t.indexQuinte, 'majeur', t.id);

    document.documentElement.style.setProperty('--couleur-tonalite', couleur);

    const titre = Theorie.nomCompletFr(t);
    const sousTitre = Theorie.nomCompletEn(t);

    let html = '';
    html += '<header class="fiche-entete">';
    html += '  <p class="fiche-kicker">Tonalité réelle</p>';
    html += '  <h2>' + echapper(titre) + '</h2>';
    html += '  <p class="fiche-en">' + echapper(sousTitre) + '</p>';
    html += '  <p class="fiche-armure">' + echapper(Theorie.libelleArmure(t.armure, true)) + '</p>';
    if (t.enharmonique) {
      const enh = Theorie.getTonalite(t.enharmonique);
      html += '  <button type="button" class="btn-lien" data-action="enharmonique" data-id="' + echapper(enh.id) + '">';
      html += '    Écrire plutôt en ' + echapper(Theorie.nomCompletFr(enh));
      html += '  </button>';
    }
    html += '</header>';

    html += '<section class="fiche-bloc">';
    html += '  <h3>Tonalité écrite <span class="instr-nom">(' + echapper(instr.nom) + ')</span></h3>';
    if (transpositeur) {
      html += '  <p class="fiche-ecrite">';
      html +=      '<strong>' + echapper(Theorie.nomCompletFr(ecrite)) + '</strong>';
      html +=      ' <span class="fiche-en">(' + echapper(Theorie.nomCompletEn(ecrite)) + ')</span>';
      html += '  </p>';
      html += '  <p class="fiche-aide">' + echapper(instr.description) + '</p>';
    } else {
      html += '  <p class="fiche-ecrite">Identique au son réel.</p>';
      html += '  <p class="fiche-aide">' + echapper(instr.description) + '</p>';
    }
    html += '</section>';

    html += '<section class="fiche-bloc">';
    html += '  <h3>Gamme' + (t.mode === 'mineur' ? ' naturelle' : '') + '</h3>';
    html += '  <p class="gamme-legende">Notes réelles</p>';
    html += '  <div class="gamme-ligne" id="gamme-reelle">' + pillsNotes(notesDeGamme(t), 'r') + '</div>';
    if (transpositeur) {
      html += '  <p class="gamme-legende">Notes écrites <span class="instr-nom">(' + echapper(instr.nomCourt) + ')</span></p>';
      html += '  <div class="gamme-ligne" id="gamme-ecrite">' + pillsNotes(notesDeGamme(ecrite), 'e') + '</div>';
    }
    html += '</section>';

    html += '<section class="fiche-actions">';
    html += '  <button type="button" class="btn-principal" data-action="jouer-gamme" id="btn-gamme">Jouer la gamme</button>';
    html += '  <button type="button" class="btn-principal btn-secondaire" data-action="jouer-accord" id="btn-accord">Jouer l’accord</button>';
    if (!Audio.disponible()) {
      html += '  <p class="fiche-aide">La lecture audio n’est pas disponible dans ce navigateur.</p>';
    }
    html += '</section>';

    html += '<section class="fiche-bloc">';
    html += '  <h3>Accords diatoniques</h3>';
    html += '  <p class="fiche-aide">Cliquez un accord pour l’entendre. En mineur : gamme naturelle (dominante mineure).</p>';
    html += '  <ul class="accords-liste">';
    accords.forEach(function (acc, i) {
      const notesFr = acc.notes.map(function (n) { return Theorie.nomFr(n, false); }).join('–');
      const notesEn = acc.notes.map(function (n) { return Theorie.nomEn(n); }).join('–');
      html += '<li>';
      html += '  <button type="button" class="accord-btn" data-action="accord" data-index="' + i + '">';
      html += '    <span class="accord-degre">' + echapper(acc.degre) + '</span>';
      html += '    <span class="accord-nom"><span class="note-fr">' + echapper(acc.nomFr) + '</span> <span class="note-en">(' + echapper(acc.nomEn) + ')</span></span>';
      html += '    <span class="accord-notes">' + echapper(notesFr) + ' <span class="note-en">(' + echapper(notesEn) + ')</span></span>';
      html += '  </button>';
      html += '</li>';
    });
    html += '  </ul>';
    html += '</section>';

    html += '<section class="fiche-bloc">';
    html += '  <h3>Tonalités voisines</h3>';
    html += '  <ul class="voisines-liste">';
    [
      { cle: 'dominante', libelle: 'Dominante' },
      { cle: 'sousDominante', libelle: 'Sous-dominante' },
      { cle: 'relative', libelle: t.mode === 'majeur' ? 'Relative mineure' : 'Relative majeure' },
      { cle: 'parallele', libelle: t.mode === 'majeur' ? 'Parallèle mineure' : 'Parallèle majeure' }
    ].forEach(function (item) {
      const v = voisines[item.cle];
      if (!v) return;
      html += '<li>';
      html += '  <button type="button" class="voisine-btn" data-action="tonalite" data-id="' + echapper(v.id) + '">';
      html += '    <span class="voisine-role">' + echapper(item.libelle) + '</span>';
      html += '    <span class="voisine-nom">' + echapper(v.nomFr) + ' <span class="note-en">(' + echapper(v.nomEn) + ')</span></span>';
      html += '  </button>';
      html += '</li>';
    });
    html += '  </ul>';
    html += '</section>';


    const fiche = $('#fiche');
    fiche.innerHTML = html;
    majBoutonsLecture();
  }

  function majBoutonsLecture() {
    const btnG = $('#btn-gamme');
    const btnA = $('#btn-accord');
    if (btnG) btnG.textContent = ETAT.lecture === 'gamme' ? 'Arrêter' : 'Jouer la gamme';
    if (btnA) btnA.textContent = ETAT.lecture === 'accord' ? 'Arrêter' : 'Jouer l’accord';
    if (btnG) btnG.setAttribute('aria-pressed', ETAT.lecture === 'gamme' ? 'true' : 'false');
    if (btnA) btnA.setAttribute('aria-pressed', ETAT.lecture === 'accord' ? 'true' : 'false');
  }

  function etaindreNotes() {
    document.querySelectorAll('.note-pill.en-cours, .accord-btn.en-cours').forEach(function (el) {
      el.classList.remove('en-cours');
    });
  }

  function arreterLecture() {
    Audio.couper();
    ETAT.lecture = null;
    etaindreNotes();
    majBoutonsLecture();
    if (global.TEC.UIParcours && ETAT.vue === 'parcours') {
      global.TEC.UIParcours.arreter();
    }
  }

  function jouerGamme() {
    if (ETAT.lecture === 'gamme') {
      arreterLecture();
      return;
    }
    const notes = Theorie.midiGamme(ETAT.tonaliteId);
    ETAT.lecture = 'gamme';
    majBoutonsLecture();
    Audio.jouerGamme(notes, {
      onNote: function (n, i) {
        etaindreNotes();
        const el = document.querySelector('[data-note="r-' + Math.min(i, 6) + '"]');
        if (el) el.classList.add('en-cours');
        const elE = document.querySelector('[data-note="e-' + Math.min(i, 6) + '"]');
        if (elE) elE.classList.add('en-cours');
      },
      onFin: function () {
        ETAT.lecture = null;
        etaindreNotes();
        majBoutonsLecture();
      }
    }).catch(function (err) {
      ETAT.lecture = null;
      majBoutonsLecture();
      console.error(err);
    });
  }

  function jouerAccord(index) {
    if (index == null && ETAT.lecture === 'accord') {
      arreterLecture();
      return;
    }
    const accords = Theorie.accordsDiatoniques(ETAT.tonaliteId);
    const acc = accords[index == null ? 0 : index];
    const notes = Theorie.midiAccord(acc.notes);
    ETAT.lecture = 'accord';
    majBoutonsLecture();
    etaindreNotes();
    const btn = document.querySelector('.accord-btn[data-index="' + (index == null ? 0 : index) + '"]');
    if (btn) btn.classList.add('en-cours');
    // Surligner les notes de l'accord dans la gamme réelle
    const gamme = Theorie.getTonalite(ETAT.tonaliteId).gamme;
    acc.notes.forEach(function (nom) {
      const idx = gamme.indexOf(nom);
      if (idx >= 0) {
        const el = document.querySelector('[data-note="r-' + idx + '"]');
        if (el) el.classList.add('en-cours');
        const elE = document.querySelector('[data-note="e-' + idx + '"]');
        if (elE) elE.classList.add('en-cours');
      }
    });
    Audio.jouerAccord(notes, {
      onFin: function () {
        ETAT.lecture = null;
        etaindreNotes();
        majBoutonsLecture();
      }
    }).catch(function (err) {
      ETAT.lecture = null;
      etaindreNotes();
      majBoutonsLecture();
      console.error(err);
    });
  }

  function majHash() {
    try {
      if (!history.replaceState) return;
      const url = new URL(window.location.href);
      if (ETAT.vue === 'repertoire-plus') {
        url.hash = ETAT.morceauId ? ('repertoire/' + ETAT.morceauId + '/plus') : 'repertoire/plus';
      } else if (ETAT.vue === 'repertoire') {
        url.hash = ETAT.morceauId ? ('repertoire/' + ETAT.morceauId) : 'repertoire';
      } else if (ETAT.vue === 'justesse') {
        url.hash = 'justesse';
      } else if (ETAT.vue === 'ambiance') {
        url.hash = 'ambiance';
      } else if (ETAT.vue === 'roue-neon') {
        url.hash = 'roue-neon';
      } else if (ETAT.vue === 'scene') {
        url.hash = 'scene';
    } else if (ETAT.vue === 'parcours') {
        url.hash = 'parcours/' + ETAT.tonaliteId + '/' + ETAT.parcoursType + '/' + ETAT.parcoursSens + '/' + ETAT.instrumentId;
      } else {
        url.hash = ETAT.tonaliteId;
      }
      history.replaceState(null, '', url);
    } catch (e) { /* fichier local sans URL manipulable */ }
  }

  function modeFenetreJustesse() {
    return !!(global.TEC && global.TEC.roleFenetre === 'justesse');
  }

  let canalAudio = null;
  function canalExclusivite() {
    if (canalAudio) return canalAudio;
    if (typeof BroadcastChannel === 'undefined') return null;
    try {
      canalAudio = new BroadcastChannel('tec-audio-exclusif');
      canalAudio.onmessage = function (ev) {
        const d = ev.data || {};
        if (d.type === 'ceder' && d.source) cederAudio(d.source, { silencieux: true });
      };
    } catch (e) {
      canalAudio = null;
    }
    return canalAudio;
  }

  /**
   * Un seul flux de lecture à la fois (parcours, morceau du répertoire,
   * ou backtrack de Justesse). Le micro / accordeur n’est pas coupé.
   */
  function cederAudio(source, opts) {
    opts = opts || {};
    if (source !== 'parcours' && global.TEC.UIParcours && global.TEC.UIParcours.estEnCours &&
        global.TEC.UIParcours.estEnCours()) {
      try { global.TEC.UIParcours.arreter(); } catch (e) { /* ignore */ }
    }
    if (source !== 'repertoire' && global.TEC.UIRepertoire && global.TEC.UIRepertoire.estEnCours &&
        global.TEC.UIRepertoire.estEnCours()) {
      try { global.TEC.UIRepertoire.arreter(); } catch (e) { /* ignore */ }
    }
    if (source !== 'justesse-backtrack' && global.TEC.UIJustesse && global.TEC.UIJustesse.arreterBacktrack) {
      try { global.TEC.UIJustesse.arreterBacktrack(); } catch (e) { /* ignore */ }
    }
    if (!opts.silencieux) {
      const c = canalExclusivite();
      if (c) {
        try { c.postMessage({ type: 'ceder', source: source }); } catch (e) { /* ignore */ }
      }
    }
  }

  function rafraichirParcours() {
    if (ETAT.vue === 'parcours' && global.TEC.UIParcours) {
      global.TEC.UIParcours.rafraichir();
    } else {
      majHash();
    }
  }

  function afficherVue(vue, opts) {
    opts = opts || {};
    if (!vue) vue = 'parcours';
    if (vue === 'partition') vue = 'repertoire-plus';
    if (modeFenetreJustesse()) vue = 'justesse';
    /* On conserve le morceau en cours en changeant d’onglet, pour que la
       lecture et le retour au Live restent possibles. */
    if ((vue === 'repertoire' || vue === 'repertoire-plus') &&
        Object.prototype.hasOwnProperty.call(opts, 'morceauId')) {
      ETAT.morceauId = opts.morceauId || null;
    }
    if (vue === 'repertoire' && !ETAT.morceauId) {
      /* Table des matières. */
    }
    /* Ne plus arrêter parcours / répertoire au changement d’onglet :
       seul un Stop explicite (ou le lancement d’un backtrack Justesse)
       interrompt la lecture et la projection. On coupe seulement le micro
       en quittant Justesse. */
    if (ETAT.vue !== vue && ETAT.vue === 'justesse' && global.TEC.UIJustesse) {
      global.TEC.UIJustesse.arreter();
    }
    const vuePrec = ETAT.vue;
    ETAT.vue = vue;
    const vueOnglet = (vue === 'repertoire-plus') ? 'repertoire' : vue;
    const vueLarge = (vue === 'repertoire' || vue === 'repertoire-plus' || vue === 'justesse' || vue === 'ambiance' || vue === 'roue-neon' || vue === 'scene' || vue === 'midi');
    document.body.classList.toggle('vue-live', vue === 'midi' || vue === 'repertoire' || vue === 'repertoire-plus' || vue === 'justesse' || vue === 'ambiance' || vue === 'roue-neon' || vue === 'scene');
    const panP = $('#panneau-parcours');
    const bandeau = $('#bandeau-portee');
    const panRoue = document.querySelector('.panneau-roue');
    if (panP) panP.hidden = vue !== 'parcours';
    if (bandeau) bandeau.hidden = vue !== 'parcours';
    if (panRoue) panRoue.hidden = vueLarge;
    document.querySelectorAll('[data-panneau]').forEach(function (s) {
      s.hidden = s.getAttribute('data-panneau') !== vue;
    });
    document.querySelectorAll('.vue-btn').forEach(function (btn) {
      const actif = btn.getAttribute('data-vue') === vueOnglet;
      btn.classList.toggle('actif', actif);
      btn.setAttribute('aria-selected', actif ? 'true' : 'false');
    });
    rafraichirParcours();
    if ((vue === 'repertoire' || vue === 'repertoire-plus') && global.TEC.UIRepertoire) {
      if (global.TEC.UIRepertoire.afficher) {
        const page = (vue === 'repertoire-plus') ? 'plus' : (ETAT.morceauId ? 'live' : 'sommaire');
        global.TEC.UIRepertoire.afficher({ page: page, id: ETAT.morceauId });
      } else if (global.TEC.UIRepertoire.rafraichir) {
        global.TEC.UIRepertoire.rafraichir();
      }
    }
    if (vue === 'heavym' && global.TEC.Midi && global.TEC.Midi.initialiser) {
      global.TEC.Midi.initialiser();
    }
    /* Ambiance : charge le cadre à la première ouverture, le met en pause (micro coupé)
       en quittant l’onglet. N’interrompt ni la lecture ni la projection. */
    if (global.TEC.OngletAmbiance && (vue === 'ambiance' || vuePrec === 'ambiance')) {
      global.TEC.OngletAmbiance.surAffichage(vue === 'ambiance');
    }
    /* Roue néon : même principe (cadre chargé à la première ouverture, micro en pause en quittant). */
    if (global.TEC.OngletRoueNeon && (vue === 'roue-neon' || vuePrec === 'roue-neon')) {
      global.TEC.OngletRoueNeon.surAffichage(vue === 'roue-neon');
    }
    if (global.TEC.OngletMidi && vue === 'midi') global.TEC.OngletMidi.surAffichage(true);
    /* Scène : même principe. */
    if (global.TEC.OngletScene && (vue === 'scene' || vuePrec === 'scene')) {
      global.TEC.OngletScene.surAffichage(vue === 'scene');
    }
  }

  function selectionner(id, options) {
    options = options || {};
    if (!Theorie.TONALITES[id]) return;
    document.querySelectorAll('[data-tonalite]').forEach(function (b) {
      b.classList.toggle('actif', b.getAttribute('data-tonalite') === id);
    });
    ETAT.tonaliteId = id;
    if (!options.garderAudio) {
      arreterLecture();
    }
    if (roue) roue.majSelection(id);
    rendreDetails();
    rafraichirParcours();
  }

  function choisirInstrument(id) {
    if (!Theorie.INSTRUMENTS[id]) return;
    ETAT.instrumentId = id;
    document.querySelectorAll('.instrument-btn[data-instrument]').forEach(function (btn) {
      const actif = btn.getAttribute('data-instrument') === id;
      btn.classList.toggle('actif', actif);
      btn.setAttribute('aria-checked', actif ? 'true' : 'false');
    });
    rendreDetails();
    rafraichirParcours();
    if ((ETAT.vue === 'repertoire' || ETAT.vue === 'repertoire-plus') && global.TEC.UIRepertoire && global.TEC.UIRepertoire.rafraichir) {
      global.TEC.UIRepertoire.rafraichir();
    }
  }

  function onFicheClick(ev) {
    const btn = ev.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    if (action === 'tonalite' || action === 'enharmonique') {
      selectionner(btn.getAttribute('data-id'));
    } else if (action === 'jouer-gamme') {
      jouerGamme();
    } else if (action === 'jouer-accord') {
      jouerAccord(null);
    } else if (action === 'accord') {
      jouerAccord(parseInt(btn.getAttribute('data-index'), 10));
    }
  }

  /**
   * Navigation clavier (prépare aussi une future pédale,
   * souvent émulée comme PageDown / flèches).
   * Flèches : tourner sur la roue. m : majeur ↔ mineur.
   * 1/2/3 : instrument. Espace : jouer / arrêter la gamme.
   */
  function onClavier(ev) {
    const tag = ev.target && ev.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (ETAT.vue === 'repertoire' || ETAT.vue === 'repertoire-plus' || ETAT.vue === 'justesse' || ETAT.vue === 'ambiance' || ETAT.vue === 'roue-neon' || ETAT.vue === 'scene' || ETAT.vue === 'midi') return;
    const t = Theorie.getTonalite(ETAT.tonaliteId);
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      ev.preventDefault();
      const sens = ev.key === 'ArrowRight' ? 1 : -1;
      const iq = (t.indexQuinte + sens + 12) % 12;
      const emp = Theorie.EMPLACEMENTS_ROUE[iq];
      const id = t.mode === 'majeur' ? emp.majeur : emp.mineur;
      selectionner(id);
    } else if (ev.key === 'm' || ev.key === 'M') {
      ev.preventDefault();
      if (t.relative) selectionner(t.relative);
    } else if (ev.key === '1') {
      choisirInstrument('trompette-c');
    } else if (ev.key === '2') {
      choisirInstrument('cornet-sib');
    } else if (ev.key === '3') {
      choisirInstrument('voix');
    } else if (ev.key === 'p' || ev.key === 'P') {
      ev.preventDefault();
      afficherVue(ETAT.vue === 'parcours' ? 'tonalite' : 'parcours');
    } else if (ev.key === ' ' && (ev.target === document.body || ev.target === document.documentElement)) {
      ev.preventDefault();
      if (ETAT.vue === 'parcours' && global.TEC.UIParcours) {
        global.TEC.UIParcours.jouer();
      } else {
        jouerGamme();
      }
    }
  }

  function lireHash() {
    try {
      const h = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
      const parts = h.split('/').filter(Boolean);
      if (parts[0] === 'parcours') {
        return {
          vue: 'parcours',
          tonaliteId: Theorie.TONALITES[parts[1]] ? parts[1] : 'C',
          type: (global.TEC.Parcours && global.TEC.Parcours.TYPES[parts[2]]) ? parts[2] : '3rds',
          sens: parts[3] === 'retour' ? 'retour' : 'aller',
          instrumentId: Theorie.INSTRUMENTS[parts[4]] ? parts[4] : null
        };
      }
      if (parts[0] === 'justesse' || parts[0] === 'session') {
        return { vue: 'justesse', tonaliteId: 'C', type: null, sens: null, instrumentId: null };
      }
      if (parts[0] === 'ambiance') {
        return { vue: 'ambiance', tonaliteId: 'C', type: null, sens: null, instrumentId: null };
      }
      if (parts[0] === 'roue-neon') {
        return { vue: 'roue-neon', tonaliteId: 'C', type: null, sens: null, instrumentId: null };
      }
      if (parts[0] === 'scene') {
        return { vue: 'scene', tonaliteId: 'C', type: null, sens: null, instrumentId: null };
      }
      if (parts[0] === 'partition' || h === 'partition') {
        return { vue: 'repertoire-plus', tonaliteId: 'C', type: null, sens: null, instrumentId: null, morceauId: 'la-the-nana' };
      }
      if (parts[0] === 'repertoire' || h === 'repertoire') {
        let sous = 'repertoire';
        let morceauId = null;
        if (parts[1] === 'plus') {
          sous = 'repertoire-plus';
          morceauId = 'la-the-nana';
        } else if (parts[1]) {
          morceauId = parts[1];
          if (parts[2] === 'plus') sous = 'repertoire-plus';
        }
        return { vue: sous, tonaliteId: 'C', type: null, sens: null, instrumentId: null, morceauId: morceauId };
      }
      return {
        vue: 'tonalite',
        tonaliteId: Theorie.TONALITES[h] ? h : 'C',
        type: null,
        sens: null,
        instrumentId: null
      };
    } catch (e) {
      return { vue: 'tonalite', tonaliteId: 'C', type: null, sens: null, instrumentId: null };
    }
  }

  function demarrer() {
    const hoteRoue = $('#roue');
    const fiche = $('#fiche');
    if (!hoteRoue || !fiche) {
      console.error('Éléments #roue ou #fiche introuvables.');
      return;
    }

    const hashInitial = window.location.hash || '';
    const init = lireHash();
    ETAT.vue = 'parcours';
    if (init.type) ETAT.parcoursType = init.type;
    if (init.sens) ETAT.parcoursSens = init.sens;
    if (init.instrumentId) ETAT.instrumentId = init.instrumentId;

    roue = Roue.creer(hoteRoue, {
      onSelection: function (id) { selectionner(id); }
    });

    document.querySelectorAll('.instrument-btn[data-instrument]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        choisirInstrument(btn.getAttribute('data-instrument'));
      });
    });

    document.querySelectorAll('[data-tonalite]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectionner(btn.getAttribute('data-tonalite')); });
    });
    if (roue.activerTous) roue.activerTous();
    else if (roue.desactiverSauf && Theorie.TONALITES) {
      roue.desactiverSauf(Object.keys(Theorie.TONALITES));
    }

    document.querySelectorAll('.vue-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const vue = btn.getAttribute('data-vue');
        if (vue === 'repertoire') {
          const cible = (ETAT.vue === 'repertoire-plus') ? 'repertoire-plus' : 'repertoire';
          afficherVue(cible, { morceauId: ETAT.morceauId });
        } else afficherVue(vue);
      });
    });

    if (global.TEC.UIRepertoire) {
      global.TEC.UIRepertoire.init({
        getEtat: function () { return ETAT; }
      });
    }
    if (global.TEC.UIPartition) {
      global.TEC.UIPartition.init({
        getEtat: function () { return ETAT; }
      });
    }

    if (global.TEC.UIParcours) {
      global.TEC.UIParcours.init({
        getEtat: function () { return ETAT; },
        selectionnerTonalite: function (id) { selectionner(id, { garderAudio: true }); },
        setType: function (type) { ETAT.parcoursType = type; rafraichirParcours(); },
        setSens: function (sens) { ETAT.parcoursSens = sens; rafraichirParcours(); },
        setVariante: function (v) { ETAT.parcoursVariante = v; rafraichirParcours(); },
        setTempo: function (n) { ETAT.tempo = n; },
        majHash: majHash,
        surlignerRoue: function (indexQuinte, mineur) {
          if (roue && roue.majAccordEnCours) roue.majAccordEnCours(indexQuinte, !!mineur);
        },
        onLecture: function (actif) { ETAT.lecture = actif ? 'parcours' : null; }
      });
    }

    fiche.addEventListener('click', onFicheClick);
    document.addEventListener('keydown', onClavier);

    // Premier geste utilisateur : déverrouiller l'audio au cas où.
    document.addEventListener('pointerdown', function uneFois() {
      if (Audio.disponible()) {
        Audio.reveiller().catch(function () { /* ignore */ });
      }
      document.removeEventListener('pointerdown', uneFois);
    });

    canalExclusivite();
    if (modeFenetreJustesse()) {
      document.body.classList.add('mode-justesse');
      document.documentElement.classList.add('mode-justesse');
    }

    choisirInstrument(ETAT.instrumentId);
    selectionner(Theorie.TONALITES[init.tonaliteId] ? init.tonaliteId : 'C');
    var vueInit = 'parcours';
    if (init.vue === 'justesse' || modeFenetreJustesse()) vueInit = 'justesse';
    else if (init.vue === 'ambiance') vueInit = 'ambiance';
    else if (init.vue === 'roue-neon') vueInit = 'roue-neon';
    else if (init.vue === 'scene') vueInit = 'scene';
    if (init.vue === 'repertoire' || init.vue === 'repertoire-plus') {
      vueInit = init.vue;
      ETAT.morceauId = init.morceauId || null;
    }
    afficherVue(vueInit, { morceauId: ETAT.morceauId });

    window.addEventListener('hashchange', function () {
      const lu = lireHash();
      if (lu.vue === 'repertoire' || lu.vue === 'repertoire-plus') {
        afficherVue(lu.vue, { morceauId: lu.morceauId || null });
      } else if (lu.vue === 'justesse') {
        afficherVue('justesse');
      } else if (lu.vue === 'ambiance') {
        afficherVue('ambiance');
      } else if (lu.vue === 'roue-neon') {
        afficherVue('roue-neon');
      } else if (lu.vue === 'scene') {
        afficherVue('scene');
      } else if (lu.vue === 'parcours') {
        if (lu.type) ETAT.parcoursType = lu.type;
        if (lu.sens) ETAT.parcoursSens = lu.sens;
        if (lu.instrumentId) choisirInstrument(lu.instrumentId);
        if (lu.tonaliteId) selectionner(lu.tonaliteId, { garderAudio: true });
        afficherVue('parcours');
      }
    });
  }

  global.TEC.afficherVue = afficherVue;
  global.TEC.etatVue = function () { return ETAT.vue; };
  global.TEC.cederAudio = cederAudio;


  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
