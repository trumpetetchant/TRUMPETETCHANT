/**
 * grille.js — Grille d’accords (parcours et répertoire), style néon
 * ------------------------------------------------------------
 * Affiche la grille de la lecture en cours (BroadcastChannel « tec-projection »,
 * lecture seule, demande l’état au démarrage). Hors lecture, un sélecteur permet
 * d’étudier ou d’imprimer n’importe quel parcours (24 tonalités) ou morceau
 * du répertoire. Cette page n’émet ni MIDI ni synchro.
 */
(function (global) {
  'use strict';

  const $ = function (s) { return document.querySelector(s); };
  const embed = /[?&]embed=1/.test(location.search);
  const TON_MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  const TON_MIN = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'Ebm', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];
  const LABELS_FORME = {
    couplet: 'Couplet', refrain: 'Refrain', strophe: 'Strophe',
    strophe1: 'Strophe 1', strophe2: 'Strophe 2', strophe3: 'Strophe 3', strophe4: 'Strophe 4',
    anacrouse: 'Anacrouse', silence: 'Silence', cadence: 'Cadence'
  };
  const CLE = 'tec-grille';

  let instrumentId = 'trompette-c';
  let enCours = false;
  let cleGrille = '';
  let idxOrdre = -1;
  let ordreLecture = null;
  let prefs = { source: 'auto', tonaliteId: 'C', type: '2nds', sens: 'aller', variante: 'naturel', morceauId: 'les-feuilles-mortes' };

  function typo(s) {
    return String(s == null ? '' : s).replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭');
  }
  function echapper(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function Th() { return global.TEC && global.TEC.Theorie; }
  function Couleurs() { return global.TEC && global.TEC.Couleurs; }
  function partitions() { return (global.TEC && global.TEC.PARTITIONS) || {}; }

  function chargerPrefs() {
    try {
      const s = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (s && typeof s === 'object') {
        if (s.source === 'parcours' || s.source === 'morceau' || s.source === 'auto') prefs.source = s.source;
        if (s.tonaliteId) prefs.tonaliteId = s.tonaliteId;
        if (s.type === '2nds' || s.type === '3rds' || s.type === '4ths') prefs.type = s.type;
        if (s.sens === 'aller' || s.sens === 'retour') prefs.sens = s.sens;
        if (s.variante === 'naturel' || s.variante === 'harmonique') prefs.variante = s.variante;
        if (s.morceauId) prefs.morceauId = s.morceauId;
      }
    } catch (e) { /* ignore */ }
  }
  /* Ancienne valeur mémorisée « parcours » (défaut d’avant) : repasser en Auto une fois. */
  function migrerAuto() {
    try { if (!localStorage.getItem('tec-grille-auto')) { prefs.source = 'auto'; localStorage.setItem('tec-grille-auto', '1'); sauverPrefs(); } } catch (e) { prefs.source = 'auto'; }
  }
  function sauverPrefs() {
    try { localStorage.setItem(CLE, JSON.stringify(prefs)); } catch (e) { /* ignore */ }
  }

  function transposer(fond, qualite, instrId) {
    const T = Th();
    if (!T || !fond) return { fond: fond, qualite: qualite };
    const instr = T.INSTRUMENTS[instrId || instrumentId] || T.INSTRUMENTS['trompette-c'];
    const demi = instr && instr.transposition;
    if (!demi) return { fond: fond, qualite: qualite };
    try {
      const tecr = T.transposerTonalite(fond + (qualite === 'min' ? 'm' : ''), demi);
      return { fond: tecr.tonique, qualite: tecr.mode === 'mineur' ? 'min' : (qualite || 'maj') };
    } catch (e) { return { fond: fond, qualite: qualite }; }
  }

  function symboleDe(fond, qualite) {
    const T = Th();
    if (T && T.symboleAccord) return typo(T.symboleAccord({ fondamentale: fond, qualite: qualite }));
    return typo(fond + (qualite === 'min' ? 'm' : qualite === 'dim' ? '°' : qualite === 'aug' ? '+' : ''));
  }

  function couleurDe(fond, qualite) {
    const T = Th(), C = Couleurs();
    if (!T || !C || !fond) return '#c9a36a';
    const iq = T.indexQuinteAccord(fond, qualite);
    return C.couleurTonalite(iq, T.estQualiteMineure(qualite) ? 'mineur' : 'majeur');
  }

  function nomTonalite(id, instrId) {
    const T = Th();
    if (!T) return typo(id);
    try {
      let t = T.getTonalite(id);
      const instr = T.INSTRUMENTS[instrId || instrumentId];
      if (instr && instr.transposition && T.tonaliteEcrite) t = T.tonaliteEcrite(t, instr.id);
      return typo(T.nomCompletFr ? T.nomCompletFr(t) : t.id);
    } catch (e) { return typo(id); }
  }

  function sectionsDe(p) {
    const forme = (p && p.forme) || {};
    const out = [];
    Object.keys(forme).forEach(function (k) {
      const v = forme[k];
      if (v && typeof v === 'object' && v.deMesure && LABELS_FORME[k]) {
        out.push({ n: v.deMesure, nom: LABELS_FORME[k] });
      }
    });
    out.sort(function (a, b) { return a.n - b.n; });
    return out;
  }

  function morceaux() {
    const P = partitions();
    const ordre = ['la-the-nana', 'syracuse', 'est-ce-ainsi-que-les-hommes-vivent', 'les-feuilles-mortes', 'les-passantes'];
    const ids = ordre.filter(function (id) { return P[id]; }).concat(Object.keys(P).filter(function (id) {
      return ordre.indexOf(id) < 0 && P[id] && P[id].harmonisation && (P[id].harmonisation.accords || []).length;
    }));
    return ids.map(function (id) { return P[id]; }).filter(Boolean);
  }

  function construireMorceau(id) {
    const p = partitions()[id];
    if (!p) return null;
    const nMes = p.nbMesures || (p.mesures && p.mesures.length) || 0;
    const breaks = (p.layoutBreakApres && p.layoutBreakApres.length) ? p.layoutBreakApres.slice() : null;
    const parAcc = {};
    ((p.harmonisation && p.harmonisation.accords) || []).forEach(function (a) { if (a && a.mesure) parAcc[a.mesure] = a; });
    const cases = [];
    for (let n = 1; n <= nMes; n++) {
      const acc = parAcc[n];
      const mes = (p.mesures || []).filter(function (m) { return m.n === n; })[0];
      let met = (p.metrique && p.metrique.n) ? { n: p.metrique.n, d: p.metrique.d || 4 } : { n: 4, d: 4 };
      if (mes && mes.metrique && mes.metrique.n) met = { n: mes.metrique.n, d: mes.metrique.d || 4 };
      else if (mes && mes.ticks === 1440 && met.n === 4 && met.d === 4) met = { n: 3, d: 4 };
      let fond = acc && acc.fondamentale, qualite = acc && acc.qualite;
      if (fond) {
        const tr = transposer(fond, qualite, instrumentId);
        /* couleur : accord réel (sonné), nom : écrit (éventuellement transposé pour le cornet) */
        const coulFond = acc.fondamentale;
        cases.push({
          n: n, symbole: symboleDe(tr.fond, tr.qualite), degre: acc.degre || '',
          couleur: couleurDe(coulFond, acc.qualite), vide: false, metrique: met
        });
      } else {
        cases.push({ n: n, symbole: '—', degre: '', couleur: null, vide: true, metrique: met });
      }
    }
    const lignes = [];
    let ligne = [];
    cases.forEach(function (c) {
      ligne.push(c);
      if (breaks ? breaks.indexOf(c.n) >= 0 : ligne.length >= 4) { lignes.push(ligne); ligne = []; }
    });
    if (ligne.length) lignes.push(ligne);
    const forme = p.forme || {};
    const tempo = (p.tempo && p.tempo.noire) || '';
    const met0 = p.metrique || { n: 4, d: 4 };
    const h = p.harmonisation || {};
    return {
      kind: 'morceau', id: p.id,
      titre: p.titre || id,
      meta: nomTonalite((h.tonalite && h.tonalite.id) || 'C') + ' · ' + met0.n + '/' + met0.d +
        (tempo ? ' · noire = ' + tempo : '') +
        (p.compositeur ? ' · ' + p.compositeur : ''),
      lignes: lignes,
      sections: sectionsDe(p),
      startRepeat: forme.startRepeat || null,
      endRepeat: forme.endRepeat ? forme.endRepeat.mesure : null,
      voltas: forme.voltas || [],
      ordre: forme.ordreLecture || null
    };
  }

  function construireParcours(tonaliteId, type, sens, variante) {
    const Parcours = global.TEC && global.TEC.Parcours;
    if (!Parcours) return null;
    const calc = Parcours.calculer(tonaliteId, type, sens, { variante: variante || 'naturel' });
    const real = Parcours.realiser(calc, instrumentId);
    const cases = (real.etapes || []).map(function (e, i) {
      const accR = e.accordReel || e.accord;
      const accE = e.accordEcrit || accR;
      return {
        n: i + 1,
        symbole: typo(e.symboleEcrit || e.symboleReel || ''),
        degre: (accE && accE.degre) || '',
        couleur: couleurDe(accR && accR.fondamentale, accR && accR.qualite),
        vide: false,
        retour: !!e.retour,
        metrique: { n: 4, d: 4 }
      };
    });
    const lignes = [];
    for (let i = 0; i < cases.length; i += 4) lignes.push(cases.slice(i, i + 4));
    const typ = Parcours.TYPES[type];
    const libSens = typ && typ[sens] ? typ[sens].libelle : sens;
    return {
      kind: 'parcours', id: [tonaliteId, type, sens, variante || 'naturel'].join('|'),
      titre: 'Parcours · ' + (typ ? typ.nomFr : type),
      meta: nomTonalite(tonaliteId) + ' · ' + libSens +
        ((variante === 'harmonique') ? ' · mineur harmonique' : '') + ' · 4/4',
      lignes: lignes, sections: [], startRepeat: null, endRepeat: null, voltas: [], ordre: null
    };
  }

  function voltaPour(n, voltas) {
    for (let i = 0; i < (voltas || []).length; i++) {
      const v = voltas[i];
      if (v.mesure === n) return v.begin || ((v.endings || []).join('.') + '.');
    }
    return '';
  }

  function rendre(modele) {
    const hote = $('#gr-lignes');
    const vide = $('#gr-vide');
    if (!hote) return;
    ordreLecture = (modele && modele.ordre) || null;
    idxOrdre = -1;
    if (!modele || !modele.lignes.length) {
      hote.innerHTML = '';
      if (vide) vide.hidden = false;
      $('#gr-titre').textContent = 'Grille d’accords';
      $('#gr-meta').textContent = 'Choisissez un parcours ou un morceau, ou lancez une lecture.';
      return;
    }
    if (vide) vide.hidden = true;
    $('#gr-titre').textContent = modele.titre;
    $('#gr-meta').textContent = modele.meta;
    const sections = modele.sections || [];
    let html = '';
    modele.lignes.forEach(function (ligne) {
      const debut = ligne[0].n;
      const secs = sections.filter(function (s) { return s.n >= debut && s.n <= ligne[ligne.length - 1].n; });
      html += '<div class="gr-ligne" data-cols="' + ligne.length + '" data-debut="' + debut + '">';
      secs.forEach(function (s) { html += '<div class="gr-section">' + echapper(s.nom) + '</div>'; });
      ligne.forEach(function (c) {
        const cls = ['gr-case'];
        if (c.vide) cls.push('gr-vide-accord');
        if (modele.startRepeat === c.n) cls.push('gr-reprise-debut');
        if (modele.endRepeat === c.n) cls.push('gr-reprise-fin');
        const volta = voltaPour(c.n, modele.voltas);
        const style = c.couleur ? ' style="--coul:' + echapper(c.couleur) + '"' : '';
        html += '<article class="' + cls.join(' ') + '" data-n="' + c.n + '"' + style + '>' +
          '<span class="gr-n">' + c.n + '</span>' +
          (volta ? '<span class="gr-volta">' + echapper(volta) + '</span>' : '') +
          (c.degre ? '<span class="gr-degre">' + echapper(typo(c.degre)) + '</span>' : '') +
          '<span class="gr-nom">' + echapper(c.symbole) + '</span>' +
          (c.retour ? '<span class="gr-marque">retour</span>' : '') +
          '</article>';
      });
      html += '</div>';
    });
    hote.innerHTML = html;
  }

  function suivanteDe(n) {
    if (n == null) return null;
    if (ordreLecture && ordreLecture.length) {
      let i = ordreLecture.indexOf(n, idxOrdre + 1);
      if (i < 0) i = ordreLecture.indexOf(n);
      if (i >= 0) {
        idxOrdre = i;
        return ordreLecture[i + 1] != null ? ordreLecture[i + 1] : null;
      }
    }
    return n + 1;
  }

  function surligner(n) {
    const hote = $('#gr-lignes');
    if (!hote) return;
    const suiv = suivanteDe(n);
    hote.querySelectorAll('.gr-case').forEach(function (el) {
      const v = Number(el.getAttribute('data-n'));
      el.classList.toggle('gr-courante', n != null && v === n);
      el.classList.toggle('gr-suivante', suiv != null && v === suiv && v !== n);
    });
    defiler(n, suiv);
  }

  function defiler(n, suiv) {
    const scroller = document.scrollingElement || document.documentElement;
    const cur = n != null ? document.querySelector('.gr-case[data-n="' + n + '"]') : null;
    if (!cur) return;
    const ligne = cur.closest('.gr-ligne');
    const nextLigne = suiv != null ? (document.querySelector('.gr-case[data-n="' + suiv + '"]') || {}).closest &&
      document.querySelector('.gr-case[data-n="' + suiv + '"]').closest('.gr-ligne') : (ligne && ligne.nextElementSibling);
    const cible = nextLigne || ligne;
    if (!cible) return;
    const rL = ligne.getBoundingClientRect();
    const rC = cible.getBoundingClientRect();
    const hautUtile = 90;
    const basUtile = window.innerHeight - 16;
    if (rL.top >= hautUtile && rC.bottom <= basUtile) return;
    const top = (window.scrollY || scroller.scrollTop) + rL.top - hautUtile;
    try { window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); }
    catch (e) { window.scrollTo(0, Math.max(0, top)); }
  }

  function appliquerPrefsAuForm() {
    $('#gr-source').value = prefs.source;
    $('#gr-tonalite').value = prefs.tonaliteId;
    $('#gr-type').value = prefs.type;
    $('#gr-sens').value = prefs.sens;
    $('#gr-variante').value = prefs.variante;
    if ($('#gr-morceau').querySelector('option[value="' + prefs.morceauId + '"]')) $('#gr-morceau').value = prefs.morceauId;
    majVisibiliteChamps();
  }

  function majVisibiliteChamps() {
    const morceau = prefs.source === 'morceau';
    $('#gr-champ-morceau').hidden = !morceau;
    $('#gr-champ-ton').hidden = morceau;
    $('#gr-champ-type').hidden = morceau;
    $('#gr-champ-sens').hidden = morceau;
    const t = Th() && Th().getTonalite && Th().getTonalite(prefs.tonaliteId);
    $('#gr-champ-variante').hidden = morceau || !(t && t.mode === 'mineur');
  }

  function afficherDepuisPrefs() {
    let modele = null;
    if (prefs.source === 'morceau') modele = construireMorceau(prefs.morceauId);
    else modele = construireParcours(prefs.tonaliteId, prefs.type, prefs.sens, prefs.variante);
    cleGrille = modele ? modele.kind + '|' + modele.id + '|' + instrumentId : '';
    rendre(modele);
  }

  let modeleMidiRecu = null;
  function construireMidi(m) {
    const cases = (m.grille || []).map(function (c) {
      return { n: c.n, symbole: c.symbole, degre: '', couleur: c.couleur, vide: !!c.vide, metrique: { n: 4, d: 4 } };
    });
    const lignes = []; let l = [];
    cases.forEach(function (c) { l.push(c); if (l.length >= 4) { lignes.push(l); l = []; } });
    if (l.length) lignes.push(l);
    return { kind: 'midi', id: m.id, titre: m.titre || 'Fichier MIDI', meta: (m.meta || ''), lignes: lignes, sections: [], voltas: [], ordre: null };
  }
  function appliquerEtat(d) {
    if (d && d.type === 'modele') { modeleMidiRecu = d; return; }
    if (!d || (d.type && d.type !== 'etat')) return;
    if (d.instrumentId === 'cornet-sib' || d.instrumentId === 'trompette-c') instrumentId = d.instrumentId;
    const joue = !!(d.enCours && d.mode && d.mode !== 'attente');
    enCours = joue;
    $('#gr-suivi').hidden = !joue;
    $('#gr-ui').classList.toggle('gr-verrouille', joue);

    if (joue && prefs.source !== 'auto') {
      /* forçage manuel : on garde la grille choisie */
      return;
    }
    if (joue && d.mode === 'midi') {
      if (!modeleMidiRecu) { try { canalMidiG.postMessage({ type: 'demande' }); } catch (e) { /* ignore */ } return; }
      const cle = 'midi|' + modeleMidiRecu.id;
      if (cle !== cleGrille) { cleGrille = cle; rendre(construireMidi(modeleMidiRecu)); }
      surligner(d.mesure != null ? d.mesure : null);
      return;
    }
    if (joue && d.mode === 'morceau' && d.morceauId) {
      const cle = 'morceau|' + d.morceauId + '|' + instrumentId;
      if (cle !== cleGrille) {
        const modele = construireMorceau(d.morceauId);
        if (modele) {
          prefs.morceauId = d.morceauId; sauverPrefs(); appliquerPrefsAuForm();
          cleGrille = cle; rendre(modele);
        }
      }
      if (d.tempo && $('#gr-meta').textContent.indexOf('noire') >= 0) {
        /* le méta de base suffit ; on ajoute le tempo de lecture s’il diffère à la prochaine reconstruction */
      }
      surligner(d.mesure != null ? d.mesure : null);
      return;
    }
    if (joue && d.mode === 'parcours' && d.tonaliteId && d.parcoursType && d.parcoursSens) {
      const variante = d.parcoursVariante || 'naturel';
      const cle = 'parcours|' + [d.tonaliteId, d.parcoursType, d.parcoursSens, variante].join('|') + '|' + instrumentId;
      if (cle !== cleGrille) {
        const modele = construireParcours(d.tonaliteId, d.parcoursType, d.parcoursSens, variante);
        if (modele) {
          /* Auto : la source affichée suit la lecture sans changer le menu */
          prefs.tonaliteId = d.tonaliteId; prefs.type = d.parcoursType;
          prefs.sens = d.parcoursSens; prefs.variante = variante;
          sauverPrefs(); appliquerPrefsAuForm();
          if (d.tempo) modele.meta += ' · noire = ' + d.tempo;
          cleGrille = cle; rendre(modele);
        }
      }
      surligner(d.etape != null ? (d.etape + 1) : null);
      return;
    }
    /* plus de lecture : on retire le surlignage, on garde la grille */
    if (!joue) surligner(null);
  }

  function remplirSelects() {
    const selT = $('#gr-tonalite');
    const T = Th();
    function opt(id) {
      let nom = typo(id);
      try { if (T && T.getTonalite) nom = typo(T.nomCompletFr(T.getTonalite(id))); } catch (e) { /* ignore */ }
      return '<option value="' + echapper(id) + '">' + echapper(nom) + '</option>';
    }
    selT.innerHTML = '<optgroup label="Majeures">' + TON_MAJ.map(opt).join('') +
      '</optgroup><optgroup label="Mineures">' + TON_MIN.map(opt).join('') + '</optgroup>';
    const selM = $('#gr-morceau');
    selM.innerHTML = morceaux().map(function (p) {
      const acc = (p.harmonisation && p.harmonisation.accords) || [];
      if (!acc.length) return '';
      return '<option value="' + echapper(p.id) + '">' + echapper(p.titre) + (p.compositeur ? ' — ' + p.compositeur : '') + '</option>';
    }).join('');
  }

  let canalMidiG = null, canalProjG = null;
  function ouvrirCanal() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      canalMidiG = new BroadcastChannel('tec-midi');
      canalMidiG.onmessage = function (ev) {
        if (ev.data && ev.data.type === 'modele') { modeleMidiRecu = ev.data; if (enCours && cleGrille.indexOf('midi|') !== 0) return; }
      };
      canalMidiG.postMessage({ type: 'demande' });
    } catch (e) { canalMidiG = null; }
    try {
      const canal = canalProjG = new BroadcastChannel('tec-projection');
      canal.onmessage = function (ev) { appliquerEtat(ev.data || {}); };
      try { canal.postMessage({ type: 'demande' }); } catch (e) { /* ignore */ }
    } catch (e) { /* ignore */ }
  }

  function montrerUi() {
    if (!embed) return;
    document.body.classList.remove('ui-cachee');
    clearTimeout(montrerUi._t);
    montrerUi._t = setTimeout(function () {
      const a = document.activeElement;
      if (a && $('#gr-ui') && $('#gr-ui').contains(a)) { montrerUi(); return; }
      document.body.classList.add('ui-cachee');
    }, 1500);
  }

  function init() {
    if (embed) document.documentElement.classList.add('gr-embed');
    chargerPrefs(); migrerAuto();
    remplirSelects();
    appliquerPrefsAuForm();
    afficherDepuisPrefs();
    ['gr-source', 'gr-morceau', 'gr-tonalite', 'gr-type', 'gr-sens', 'gr-variante'].forEach(function (id) {
      const el = $('#' + id);
      if (!el) return;
      el.addEventListener('change', function () {
        prefs.source = $('#gr-source').value;
        if (prefs.source === 'auto') { cleGrille = ''; try { if (canalProjG) canalProjG.postMessage({ type: 'demande' }); } catch (e) { /* ignore */ } }
        prefs.morceauId = $('#gr-morceau').value;
        prefs.tonaliteId = $('#gr-tonalite').value;
        prefs.type = $('#gr-type').value;
        prefs.sens = $('#gr-sens').value;
        prefs.variante = $('#gr-variante').value;
        sauverPrefs(); majVisibiliteChamps(); afficherDepuisPrefs();
      });
    });
    $('#gr-imprimer').addEventListener('click', function () { window.print(); });
    document.addEventListener('keydown', function (ev) {
      if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT')) return;
      if (ev.key === 'f' || ev.key === 'F') {
        ev.preventDefault();
        if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
        else document.documentElement.requestFullscreen().catch(function () {});
      }
    });
    if (embed) {
      document.addEventListener('mousemove', montrerUi);
      montrerUi();
    }
    ouvrirCanal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
