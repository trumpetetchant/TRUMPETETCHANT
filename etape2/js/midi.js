/**
 * midi.js — Sortie Web MIDI (port vers HeavyM) + hook « changement d'accord ».
 */
(function (global) {
  'use strict';

  const STOCK_PORT = 'tec-heavym-port';
  const STOCK_CANAL = 'tec-heavym-canal';
  const STOCK_ACCORDS = 'tec-heavym-accords';
  const NOMS_PC = [
    { fr: 'Do', en: 'C', asciiFr: 'Do', asciiEn: 'C' },
    { fr: 'Do♯', en: 'C♯', asciiFr: 'Dodiese', asciiEn: 'Cs' },
    { fr: 'Ré', en: 'D', asciiFr: 'Re', asciiEn: 'D' },
    { fr: 'Ré♯', en: 'D♯', asciiFr: 'Rediese', asciiEn: 'Ds' },
    { fr: 'Mi', en: 'E', asciiFr: 'Mi', asciiEn: 'E' },
    { fr: 'Fa', en: 'F', asciiFr: 'Fa', asciiEn: 'F' },
    { fr: 'Fa♯', en: 'F♯', asciiFr: 'Fadiese', asciiEn: 'Fs' },
    { fr: 'Sol', en: 'G', asciiFr: 'Sol', asciiEn: 'G' },
    { fr: 'Sol♯', en: 'G♯', asciiFr: 'Soldiese', asciiEn: 'Gs' },
    { fr: 'La', en: 'A', asciiFr: 'La', asciiEn: 'A' },
    { fr: 'La♯', en: 'A♯', asciiFr: 'Ladiese', asciiEn: 'As' },
    { fr: 'Si', en: 'B', asciiFr: 'Si', asciiEn: 'B' }
  ];

  const ecouteursAccord = [];
  const journal = [];
  const JOURNAL_MAX = 40;

  let acces = null;
  let etat = 'inactif';
  let messageEtat = '';
  let portId = null;
  let noteTenue = null;
  let envoiAccords = false;
  let timerTest = 0;
  let dejaInit = false;

  function $(sel) { return document.querySelector(sel); }

  function fenetreJustesse() {
    if (global.TEC && global.TEC.roleFenetre === 'justesse') return true;
    try {
      if (typeof location !== 'undefined' && location.search &&
          new URLSearchParams(location.search).get('vue') === 'justesse') {
        return true;
      }
    } catch (e) { /* hors navigateur */ }
    return false;
  }

  function lireStock(cle, def) {
    try {
      const v = localStorage.getItem(cle);
      return v == null ? def : v;
    } catch (e) { return def; }
  }
  function ecrireStock(cle, val) {
    try { localStorage.setItem(cle, String(val)); } catch (e) { /* privé / quota */ }
  }

  function canal() {
    const n = parseInt(lireStock(STOCK_CANAL, '1'), 10);
    return Math.max(1, Math.min(16, n || 1));
  }

  function disponible() {
    return typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';
  }

  function estFile() {
    return typeof location !== 'undefined' && location.protocol === 'file:';
  }

  function messageIndispo() {
    if (estFile()) {
      return 'Web MIDI n’est pas utilisable en ouvrant le fichier directement (file://). Utilisez Chrome ou Edge, et ouvrez la page en https (GitHub Pages) ou via un serveur local.';
    }
    return 'Web MIDI n’est pas disponible dans ce navigateur. Utilisez Chrome ou Edge (Firefox et Safari ne proposent pas cette API).';
  }

  function portsSortie() {
    const out = [];
    if (!acces || !acces.outputs) return out;
    acces.outputs.forEach(function (p) {
      out.push(p);
    });
    return out;
  }

  function portCourant() {
    if (!portId) return null;
    const liste = portsSortie();
    for (let i = 0; i < liste.length; i++) {
      if (liste[i].id === portId) return liste[i];
    }
    return null;
  }

  function hexOctets(octets) {
    return octets.map(function (n) {
      return ('0' + (n & 0xff).toString(16)).toUpperCase().slice(-2);
    }).join(' ');
  }

  function ajouterJournal(octets, libelle) {
    const ev = { octets: octets.slice(), libelle: libelle || '', quand: Date.now() };
    journal.push(ev);
    if (journal.length > JOURNAL_MAX) journal.shift();
    const ol = $('#hm-journal');
    if (!ol) return ev;
    const li = document.createElement('li');
    li.textContent = hexOctets(octets) + (libelle ? '  —  ' + libelle : '');
    ol.insertBefore(li, ol.firstChild);
    while (ol.childNodes.length > JOURNAL_MAX) ol.removeChild(ol.lastChild);
    return ev;
  }

  function envoyer(octets, libelle) {
    if (fenetreJustesse()) return false;
    const p = portCourant();
    if (!p || typeof p.send !== 'function') {
      ajouterJournal(octets, (libelle || '') + ' (aucun port sélectionné)');
      return false;
    }
    try {
      p.send(octets);
      ajouterJournal(octets, libelle);
      return true;
    } catch (err) {
      ajouterJournal(octets, (libelle || '') + ' — erreur : ' + (err && err.message ? err.message : err));
      return false;
    }
  }

  function noteOn(note, vel) {
    const ch = canal() - 1;
    envoyer([0x90 | ch, note & 0x7f, (vel == null ? 100 : vel) & 0x7f], 'Note On  ' + nomNote(note) + '  canal ' + canal());
  }
  function noteOff(note) {
    const ch = canal() - 1;
    envoyer([0x80 | ch, note & 0x7f, 0], 'Note Off  ' + nomNote(note) + '  canal ' + canal());
  }
  function controlChange(cc, val) {
    const ch = canal() - 1;
    envoyer([0xB0 | ch, cc & 0x7f, val & 0x7f], 'CC ' + cc + ' = ' + val + '  canal ' + canal());
  }

  function nomNote(note) {
    const pc = ((note % 12) + 12) % 12;
    const n = NOMS_PC[pc];
    if (note >= 72 && note <= 83) return n.fr + ' m / ' + n.en + 'm (' + note + ')';
    return n.fr + ' / ' + n.en + ' (' + note + ')';
  }

  /**
   * Qualité retenue pour la plage MIDI :
   * mineur → 72–83 ; tout le reste (majeur, diminué, augmenté) → 60–71.
   * Les diminués n’ont pas de MP4 dédié : on les envoie sur la plage majeure
   * (même fondamentale), plus proche d’un accord de dominante que d’une triade mineure.
   */
  function estMineur(info) {
    const acc = info && (info.accord || info);
    const q = (acc && acc.qualite) || (info && info.qualite) || '';
    const s = String(q).toLowerCase();
    return s === 'min' || s === 'mineur' || s === 'm';
  }

  function classeFondamentale(info) {
    const acc = info && (info.accord || info);
    const nom = acc && acc.fondamentale;
    if (!nom) return null;
    const Th = global.TEC && global.TEC.Theorie;
    if (Th && typeof Th.pitchClass === 'function') return Th.pitchClass(nom);
    return null;
  }

  function notePourAccord(info) {
    const pc = classeFondamentale(info);
    if (pc == null) return null;
    return (estMineur(info) ? 72 : 60) + pc;
  }

  function fichierMp4(note) {
    const n = Number(note);
    let pc, mineur;
    if (n >= 60 && n <= 71) { pc = n - 60; mineur = false; }
    else if (n >= 72 && n <= 83) { pc = n - 72; mineur = true; }
    else return '';
    const p = NOMS_PC[pc];
    if (!mineur) return n + '_' + p.asciiFr + '_' + p.asciiEn + '_majeur.mp4';
    return n + '_' + p.asciiFr + '_' + p.asciiEn + 'm_mineur.mp4';
  }

  function indexDegre(info) {
    const acc = info && (info.accord || info);
    if (!acc || acc.degre == null) return null;
    const s = String(acc.degre).toLowerCase().replace(/[^ivx]/g, '');
    const map = { i: 0, ii: 1, iii: 2, iv: 3, v: 4, vi: 5, vii: 6 };
    return map[s] != null ? map[s] : null;
  }

  function relacher() {
    if (noteTenue != null) {
      noteOff(noteTenue);
      noteTenue = null;
    }
  }

  function envoyerAccord(info) {
    try {
    if (!envoiAccords) return;
    if (!info) {
      relacher();
      return;
    }
    const note = notePourAccord(info);
    if (note == null) return;
    const deg = indexDegre(info);
    if (noteTenue === note) {
      if (deg != null) controlChange(20, deg);
      return;
    }
    if (noteTenue != null) noteOff(noteTenue);
    if (deg != null) controlChange(20, deg);
    noteOn(note, 100);
    noteTenue = note;
    } catch (err) { console.error(err); }
  }

  function choisirPort(id) {
    portId = id || null;
    if (portId) ecrireStock(STOCK_PORT, portId);
    majSelect();
  }

  function autoSelection() {
    const liste = portsSortie();
    if (!liste.length) {
      portId = null;
      return;
    }
    const sauve = lireStock(STOCK_PORT, '');
    if (sauve) {
      for (let i = 0; i < liste.length; i++) {
        if (liste[i].id === sauve || liste[i].name === sauve) {
          portId = liste[i].id;
          return;
        }
      }
    }
    for (let i = 0; i < liste.length; i++) {
      const nom = (liste[i].name || '') + ' ' + (liste[i].id || '');
      if (/heavym/i.test(nom)) {
        portId = liste[i].id;
        ecrireStock(STOCK_PORT, portId);
        return;
      }
    }
    if (!portId) portId = liste[0].id;
  }

  function majSelect() {
    const sel = $('#hm-port');
    if (!sel) return;
    const liste = portsSortie();
    const prev = portId;
    sel.innerHTML = '';
    if (!liste.length) {
      const o = document.createElement('option');
      o.value = '';
      o.textContent = etat === 'pret' ? 'Aucun port de sortie détecté' : '—';
      sel.appendChild(o);
      sel.disabled = true;
      return;
    }
    sel.disabled = false;
    liste.forEach(function (p) {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.name || p.id;
      sel.appendChild(o);
    });
    if (prev && liste.some(function (p) { return p.id === prev; })) sel.value = prev;
    else autoSelection();
    if (portId) sel.value = portId;
  }

  function majAide() {
    const el = $('#hm-aide-midi');
    if (!el) return;
    if (etat === 'indisponible' || etat === 'refuse') {
      el.hidden = false;
      el.textContent = messageEtat || messageIndispo();
    } else {
      el.hidden = !messageEtat;
      if (messageEtat) el.textContent = messageEtat;
    }
  }

  function tableNotes() {
    const lignes = [];
    NOMS_PC.forEach(function (n, pc) {
      const note = 60 + pc;
      lignes.push({
        note: note,
        fr: n.fr,
        en: n.en,
        qualite: 'maj',
        libelle: n.fr + ' majeur',
        fichier: fichierMp4(note)
      });
    });
    NOMS_PC.forEach(function (n, pc) {
      const note = 72 + pc;
      lignes.push({
        note: note,
        fr: n.fr,
        en: n.en + 'm',
        qualite: 'min',
        libelle: n.fr + ' mineur',
        fichier: fichierMp4(note)
      });
    });
    return lignes;
  }

  function rendreTable() {
    const tbody = $('#hm-table-notes');
    if (!tbody) return;
    tbody.innerHTML = tableNotes().map(function (r) {
      return '<tr><td>' + r.note + '</td><td>' + r.fr + ' / ' + r.en + '</td><td>' + r.libelle + '</td><td><code>' + r.fichier + '</code></td></tr>';
    }).join('');
  }

  function envoyerNoteTest() {
    if (timerTest) {
      clearTimeout(timerTest);
      timerTest = 0;
    }
    const note = 60;
    if (noteTenue != null && noteTenue !== note) noteOff(noteTenue);
    noteOn(note, 100);
    noteTenue = note;
    timerTest = setTimeout(function () {
      timerTest = 0;
      if (noteTenue === note) {
        noteOff(note);
        noteTenue = null;
      }
    }, 300);
  }

  function activerAccords(v) {
    envoiAccords = !!v;
    ecrireStock(STOCK_ACCORDS, envoiAccords ? '1' : '0');
    const cb = $('#hm-accords');
    if (cb) cb.checked = envoiAccords;
    if (!envoiAccords) relacher();
  }

  function rafraichirPorts() {
    autoSelection();
    majSelect();
  }

  function initialiser() {
    if (fenetreJustesse()) {
      etat = 'inactif';
      messageEtat = 'Cette fenêtre Justesse n’envoie pas de MIDI (réservé à la fenêtre de commande).';
      majAide();
      return Promise.resolve();
    }
    envoiAccords = lireStock(STOCK_ACCORDS, '0') === '1';
    if (!disponible()) {
      etat = 'indisponible';
      messageEtat = messageIndispo();
      majAide();
      majSelect();
      return Promise.resolve();
    }
    return navigator.requestMIDIAccess({ sysex: false }).then(function (acc) {
      acces = acc;
      etat = 'pret';
      messageEtat = '';
      if (typeof acc.addEventListener === 'function') {
        acc.addEventListener('statechange', rafraichirPorts);
      } else {
        acc.onstatechange = rafraichirPorts;
      }
      rafraichirPorts();
      majAide();
    }).catch(function (err) {
      etat = 'refuse';
      messageEtat = 'Accès MIDI refusé ou indisponible. ' + (err && err.message ? err.message : '') +
        ' Autorisez le MIDI dans Chrome ou Edge, sur une page https (GitHub Pages) ou un serveur local.';
      majAide();
    });
  }

  function initUI() {
    if (dejaInit) return;
    dejaInit = true;
    const sel = $('#hm-port');
    const btn = $('#hm-note-test');
    const cb = $('#hm-accords');
    const can = $('#hm-canal');
    if (can) {
      can.value = String(canal());
      can.addEventListener('change', function () {
        const n = Math.max(1, Math.min(16, parseInt(can.value, 10) || 1));
        can.value = String(n);
        ecrireStock(STOCK_CANAL, n);
      });
    }
    if (cb) {
      cb.checked = envoiAccords;
      cb.addEventListener('change', function () { activerAccords(cb.checked); });
    }
    if (sel) {
      sel.addEventListener('change', function () { choisirPort(sel.value || null); });
    }
    if (btn) {
      btn.addEventListener('click', function () { envoyerNoteTest(); });
    }
    rendreTable();
    if (!disponible()) {
      etat = 'indisponible';
      messageEtat = messageIndispo();
      majAide();
    }
    /* L'accès MIDI n'est demandé que lorsqu'on ouvre l'onglet HeavyM
       (geste utilisateur), pas au chargement de la page Live / Parcours. */
  }

  const Midi = {
    etat: function () { return etat; },
    acces: function () { return acces; },
    disponible: disponible,
    initialiser: initialiser,
    initUI: initUI,
    fermer: function () {
      relacher();
      etat = 'inactif';
      acces = null;
    },
    portsSortie: portsSortie,
    choisirPort: choisirPort,
    portCourant: portCourant,
    canal: canal,
    envoyerNoteTest: envoyerNoteTest,
    envoyerAccord: envoyerAccord,
    activerAccords: activerAccords,
    accordsActifs: function () { return envoiAccords; },
    notePourAccord: notePourAccord,
    fichierMp4: fichierMp4,
    tableNotes: tableNotes,
    journal: function () { return journal.slice(); },
    viderJournal: function () { journal.length = 0; const ol = $('#hm-journal'); if (ol) ol.innerHTML = ''; },
    onChangementAccord: function (callback) {
      if (typeof callback !== 'function') return function () {};
      ecouteursAccord.push(callback);
      return function () {
        const i = ecouteursAccord.indexOf(callback);
        if (i >= 0) ecouteursAccord.splice(i, 1);
      };
    },
    annoncerAccord: function (info) {
      try { envoyerAccord(info); } catch (err) { console.error(err); }
      ecouteursAccord.slice().forEach(function (cb) {
        try { cb(info); } catch (err) { console.error(err); }
      });
    }
  };

  global.TEC = global.TEC || {};
  global.TEC.Midi = Midi;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
    else initUI();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
