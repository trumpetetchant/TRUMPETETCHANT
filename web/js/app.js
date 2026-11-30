/**
 * app.js — Application principale de l'interface TRUMPET&CHANT
 * -------------------------------------------------------------
 * Relie la roue, le sélecteur d'instrument, le panneau de
 * détails et la lecture audio.
 *
 * Extensions prévues (ne pas casser ces points d'entrée) :
 *   - partitions (affichage / import dans #zone-partitions)
 *   - Web MIDI, MPK Mini MK3 (TEC.Midi)
 *   - pédale de tourne-page ou de déclenchement audio
 *   - liaison des couleurs avec HeavyM (js/couleurs.js)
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
    lecture: null // 'gamme' | 'accord' | null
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

  function selectionner(id, options) {
    options = options || {};
    if (!Theorie.TONALITES[id]) return;
    ETAT.tonaliteId = id;
    if (!options.garderAudio) {
      arreterLecture();
    }
    if (roue) roue.majSelection(id);
    rendreDetails();
    try {
      if (history.replaceState) {
        const url = new URL(window.location.href);
        url.hash = id;
        history.replaceState(null, '', url);
      }
    } catch (e) { /* fichier local sans URL manipulable */ }
  }

  function choisirInstrument(id) {
    if (!Theorie.INSTRUMENTS[id]) return;
    ETAT.instrumentId = id;
    document.querySelectorAll('.instrument-btn').forEach(function (btn) {
      const actif = btn.getAttribute('data-instrument') === id;
      btn.classList.toggle('actif', actif);
      btn.setAttribute('aria-checked', actif ? 'true' : 'false');
    });
    rendreDetails();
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
    } else if (ev.key === ' ' && ev.target === document.body) {
      ev.preventDefault();
      jouerGamme();
    }
  }

  function tonaliteInitiale() {
    try {
      const h = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
      if (h && Theorie.TONALITES[h]) return h;
    } catch (e) { /* ignore */ }
    return 'C';
  }

  function demarrer() {
    const hoteRoue = $('#roue');
    const fiche = $('#fiche');
    if (!hoteRoue || !fiche) {
      console.error('Éléments #roue ou #fiche introuvables.');
      return;
    }

    roue = Roue.creer(hoteRoue, {
      onSelection: function (id) { selectionner(id); }
    });

    document.querySelectorAll('.instrument-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        choisirInstrument(btn.getAttribute('data-instrument'));
      });
    });

    fiche.addEventListener('click', onFicheClick);
    document.addEventListener('keydown', onClavier);

    // Premier geste utilisateur : déverrouiller l'audio au cas où.
    document.addEventListener('pointerdown', function uneFois() {
      if (Audio.disponible()) {
        Audio.reveiller().catch(function () { /* ignore */ });
      }
      document.removeEventListener('pointerdown', uneFois);
    });

    choisirInstrument(ETAT.instrumentId);
    selectionner(tonaliteInitiale());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
