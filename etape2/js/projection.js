/**
 * projection.js — Page plein écran pour HeavyM / vidéoprojecteur.
 * Reçoit l’état de la page de commande via BroadcastChannel.
 * Aucun son, aucun bouton.
 */
(function (global) {
  'use strict';

  const NOM = (global.TEC && global.TEC.ProjectionEmission && global.TEC.ProjectionEmission.NOM) || 'tec-projection';
  const $ = function (s) { return document.querySelector(s); };

  let canal = null;
  let dernier = null;
  let rendu = null;
  let modePortee = null; // 'morceau' | 'parcours' | null
  let clePortee = '';
  let redimTimer = 0;

  function typo(s) {
    return String(s || '').replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭');
  }

  function montrerAttente(oui) {
    const att = $('#proj-attente');
    const scene = $('#proj-scene');
    if (att) att.hidden = !oui;
    if (scene) scene.hidden = !!oui;
    if (oui) {
      document.body.style.removeProperty('--proj-accord');
      document.body.classList.remove('a-un-accord');
    }
  }

  function appliquerCouleur(accord) {
    const bande = $('#proj-accord');
    const carre = $('#proj-accord-carre');
    const nom = $('#proj-accord-nom');
    const coul = accord && accord.couleur;
    if (!coul) {
      document.body.style.removeProperty('--proj-accord');
      document.body.classList.remove('a-un-accord');
      if (nom) nom.textContent = '';
      if (bande) bande.hidden = true;
      return;
    }
    document.body.style.setProperty('--proj-accord', coul);
    document.body.classList.add('a-un-accord');
    if (bande) bande.hidden = false;
    if (carre) carre.style.background = coul;
    if (nom) {
      const degre = accord.degre ? typo(accord.degre) + '  ' : '';
      nom.textContent = degre + typo(accord.symbole || '');
    }
  }

  /* ---------- Paroles d’un MIDI dans la cellule Paroles ---------- */
  let modeleMidiP = null, canalMidiP = null, blocTexte = null, defilementAuto = true, pauseManuelle = 0, dernierIdParoles = '';
  try { defilementAuto = localStorage.getItem('tec-paroles-defile') !== '0'; } catch (e) { /* ignore */ }
  function ouvrirCanalMidi() {
    if (canalMidiP || typeof BroadcastChannel === 'undefined') return;
    try {
      canalMidiP = new BroadcastChannel('tec-midi');
      canalMidiP.onmessage = function (ev) { if (ev.data && ev.data.type === 'modele') { modeleMidiP = ev.data; if (dernier && dernier.mode === 'midi') appliquer(dernier); } };
      canalMidiP.postMessage({ type: 'demande' });
    } catch (e) { canalMidiP = null; }
  }
  function quitterTexteComplet() {
    if (blocTexte) blocTexte.hidden = true;
    const bloc = $('#proj-paroles'); if (bloc) bloc.classList.remove('proj-paroles-cache');
  }
  function rendreParolesMidi(etat) {
    const p = modeleMidiP && modeleMidiP.paroles;
    const bloc = $('#proj-paroles'), ton = $('#proj-tonalite');
    if (ton) ton.hidden = true;
    if (!p || p.sync) { quitterTexteComplet(); rendreParoles(Object.assign({}, etat, { mode: 'morceau' })); return; }
    if (!blocTexte) {
      blocTexte = document.createElement('div');
      blocTexte.className = 'proj-texte-midi';
      blocTexte.tabIndex = 0;
      blocTexte.innerHTML = '<div class="proj-texte-midi-lignes"></div><button type="button" class="proj-texte-midi-auto" title="Défilement automatique">Auto</button>';
      (bloc && bloc.parentNode ? bloc.parentNode : document.body).appendChild(blocTexte);
      const noter = function () { pauseManuelle = Date.now() + 6000; };
      blocTexte.addEventListener('wheel', noter, { passive: true });
      blocTexte.addEventListener('pointerdown', noter, { passive: true });
      blocTexte.addEventListener('touchstart', noter, { passive: true });
      blocTexte.addEventListener('keydown', function (ev) {
        const pas = blocTexte.clientHeight * 0.3;
        if (ev.key === 'ArrowDown' || ev.key === 'PageDown') { ev.preventDefault(); blocTexte.scrollTop += pas; noter(); }
        else if (ev.key === 'ArrowUp' || ev.key === 'PageUp') { ev.preventDefault(); blocTexte.scrollTop -= pas; noter(); }
        else if (ev.key === 'Home') { blocTexte.scrollTop = 0; noter(); }
        else if (ev.key === 'End') { blocTexte.scrollTop = blocTexte.scrollHeight; noter(); }
      });
      const btn = blocTexte.querySelector('.proj-texte-midi-auto');
      btn.addEventListener('click', function () {
        defilementAuto = !defilementAuto; pauseManuelle = 0;
        try { localStorage.setItem('tec-paroles-defile', defilementAuto ? '1' : '0'); } catch (e) { /* ignore */ }
        majBoutonAuto();
      });
    }
    majBoutonAuto();
    if (bloc) bloc.classList.add('proj-paroles-cache');
    blocTexte.hidden = false;
    const id = modeleMidiP.id + '|' + p.texte.length;
    if (id !== dernierIdParoles) {
      dernierIdParoles = id;
      blocTexte.querySelector('.proj-texte-midi-lignes').innerHTML = p.texte.map(function (l) { return '<p>' + String(l).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>'; }).join('');
      blocTexte.scrollTop = 0;
    }
    if (defilementAuto && Date.now() > pauseManuelle) {
      const duree = modeleMidiP.duree || 1;
      const pos = (etat.pos || 0) + (etat.maintenant ? Math.max(0, Date.now() - etat.maintenant) / 1000 : 0);
      const frac = Math.max(0, Math.min(1, pos / duree));
      const max = blocTexte.scrollHeight - blocTexte.clientHeight;
      if (max > 0) blocTexte.scrollTop = frac * max;
    }
  }
  function majBoutonAuto() {
    if (!blocTexte) return;
    const b = blocTexte.querySelector('.proj-texte-midi-auto');
    b.textContent = defilementAuto ? 'Auto ✓' : 'Auto ✗';
    b.setAttribute('aria-pressed', defilementAuto ? 'true' : 'false');
  }
  setInterval(function () {
    if (dernier && dernier.enCours && dernier.mode === 'midi' && document.body.classList.contains('sv-paroles')) rendreParolesMidi(dernier);
  }, 400);

  function rendreParoles(etat) {
    const bloc = $('#proj-paroles');
    const cur = $('#proj-parole-courante');
    const suiv = $('#proj-parole-suivante');
    const ton = $('#proj-tonalite');
    if (etat.mode === 'parcours') {
      if (bloc) bloc.hidden = true;
      if (ton) {
        ton.hidden = false;
        const el = $('#proj-tonalite-nom');
        if (el) el.textContent = typo(etat.tonaliteNom || etat.tonaliteId || '');
        const meta = $('#proj-tonalite-meta');
        if (meta) {
          const bits = [etat.parcoursType, etat.parcoursLibelle].filter(Boolean);
          meta.textContent = bits.join(' · ');
        }
      }
      return;
    }
    if (ton) ton.hidden = true;
    if (bloc) bloc.hidden = false;
    if (!cur) return;
    cur.textContent = '';
    const t1 = etat.paroleCourante || '';
    const t2 = etat.paroleCouranteSuite || '';
    if (!t1) {
      cur.classList.add('vide');
    } else {
      cur.classList.remove('vide');
      if (t2) {
        const s1 = document.createElement('span');
        s1.className = 'proj-refrain';
        s1.textContent = t1;
        const s2 = document.createElement('span');
        s2.className = 'proj-strophe-suite';
        s2.textContent = t2;
        cur.appendChild(s1);
        cur.appendChild(s2);
      } else {
        cur.textContent = t1;
      }
    }
    if (suiv) {
      suiv.textContent = etat.paroleSuivante || '';
      suiv.hidden = !suiv.textContent;
    }
  }

  function accordPourMesure(n, instrumentId, morceauId) {
    const id = morceauId || 'la-the-nana';
    const p = global.TEC.PARTITIONS && global.TEC.PARTITIONS[id];
    const Th = global.TEC.Theorie;
    const Couleurs = global.TEC.Couleurs;
    if (!p || !Th || !Couleurs) return null;
    const liste = (p.harmonisation && p.harmonisation.accords) || [];
    let acc = null;
    liste.forEach(function (a) { if (a.mesure === n) acc = a; });
    if (!acc || !acc.fondamentale) return null;
    const instr = Th.INSTRUMENTS[instrumentId || 'trompette-c'] || Th.INSTRUMENTS['trompette-c'];
    const demi = instr.transposition || 0;
    let fond = acc.fondamentale;
    let qualite = acc.qualite;
    if (demi) {
      try {
        const tecr = Th.transposerTonalite(fond + (qualite === 'min' ? 'm' : ''), demi);
        fond = tecr.tonique;
        qualite = tecr.mode === 'mineur' ? 'min' : 'maj';
      } catch (e) { /* garde le son réel */ }
    }
    const symbole = typo(Th.symboleAccord({ fondamentale: fond, qualite: qualite }));
    let iq = 0;
    try { iq = Th.indexQuinteAccord(fond, qualite); } catch (e) { iq = 0; }
    if (iq == null || iq !== iq) iq = 0;
    const coul = Couleurs.couleurTonalite(iq, Th.estQualiteMineure(qualite) ? 'mineur' : 'majeur');
    return {
      symbole: symbole,
      couleur: coul,
      encre: Couleurs.couleurTexteSur(coul),
      degre: acc.degre
    };
  }

  function dessinerMorceau(etat) {
    const hote = $('#proj-portee');
    const UI = global.TEC.UIPartition;
    if (!hote || !UI || !UI.dessinerScore) return;
    const instrumentId = etat.instrumentId || 'trompette-c';
    rendu = UI.dessinerScore(hote, {
      cornetSib: instrumentId === 'cornet-sib',
      reperesForme: false,
      tempo: false,
      partition: (global.TEC.PARTITIONS && global.TEC.PARTITIONS[etat.morceauId || 'la-the-nana']) || null,
      accordPour: function (n) { return accordPourMesure(n, instrumentId, etat.morceauId); }
    });
    modePortee = 'morceau';
    clePortee = 'morceau|' + instrumentId;
    if (etat.mesure != null && rendu && rendu.surligner) {
      rendu.surligner(etat.mesure - 1, $('#proj-portee-bandeau') || hote);
    }
    defilerPortee(etat);
  }

  function dessinerParcours(etat) {
    const hote = $('#proj-portee');
    const Portee = global.TEC.Portee;
    const Parcours = global.TEC.Parcours;
    const Couleurs = global.TEC.Couleurs;
    if (!hote || !Portee || !Parcours) return;
    try {
      const calc = Parcours.calculer(etat.tonaliteId, etat.parcoursType, etat.parcoursSens, {
        variante: etat.parcoursVariante
      });
      const real = Parcours.realiser(calc, etat.instrumentId || 'trompette-c');
      rendu = Portee.dessiner(hote, real, {
        couleurPourIndex: function (indexQuinte, qualite) {
          const Th = global.TEC.Theorie;
          const min = Th && Th.estQualiteMineure ? Th.estQualiteMineure(qualite) : (qualite === 'min');
          const iq = (indexQuinte == null || indexQuinte !== indexQuinte) ? 0 : indexQuinte;
          return Couleurs.couleurTonalite(iq, min ? 'mineur' : 'majeur');
        }
      });
      modePortee = 'parcours';
      clePortee = ['parcours', etat.tonaliteId, etat.parcoursType, etat.parcoursSens, etat.parcoursVariante, etat.instrumentId].join('|');
      if (etat.etape != null && rendu && rendu.surligner) {
        rendu.surligner(etat.etape);
      }
      defilerPortee(etat);
    } catch (err) {
      console.error(err);
      hote.innerHTML = '';
      rendu = null;
    }
  }


  function defilerPortee(etat) {
    const scroller = $('#proj-portee-bandeau');
    if (!rendu || !scroller) return;
    let m = null;
    if (etat.mode === 'morceau' && rendu.boites && etat.mesure != null) {
      m = rendu.boites[etat.mesure - 1];
    } else if (etat.mode === 'parcours' && rendu.mesures && etat.etape != null) {
      m = rendu.mesures[etat.etape];
    }
    if (!m) return;
    if (scroller.scrollHeight > scroller.clientHeight + 8) {
      /* échelle réelle du SVG (cellule Scène : la portée est ajustée à la largeur) */
      const sv = scroller.querySelector('svg');
      const vbw = sv && sv.viewBox && sv.viewBox.baseVal ? sv.viewBox.baseVal.width : 0;
      const k = vbw ? sv.getBoundingClientRect().width / vbw : 1;
      const top = Math.max(0, ((m.y || 0) - 12) * (k > 0 ? k : 1));
      try { scroller.scrollTo({ top: top, behavior: 'smooth' }); }
      catch (e) { scroller.scrollTop = top; }
    }
  }

  function assurerPortee(etat) {
    const hote = $('#proj-portee');
    if (!hote) return;
    if (document.body.classList.contains('sv-paroles')) return; /* cellule Scène « Paroles » : pas de portée */
    if (etat.mode === 'midi') { rendu = null; modePortee = 'midi'; clePortee = ''; hote.innerHTML = '<p class="proj-portee-vide">Portée : non disponible pour un fichier MIDI (v1)</p>'; return; }
    let cle;
    if (etat.mode === 'morceau') cle = 'morceau|' + (etat.instrumentId || 'trompette-c');
    else cle = ['parcours', etat.tonaliteId, etat.parcoursType, etat.parcoursSens, etat.parcoursVariante, etat.instrumentId].join('|');

    const go = function () {
      if (modePortee !== etat.mode || clePortee !== cle || !rendu) {
        if (etat.mode === 'morceau') dessinerMorceau(etat);
        else dessinerParcours(etat);
      } else if (rendu && rendu.surligner) {
        if (etat.mode === 'morceau') {
          rendu.surligner(etat.mesure == null ? null : etat.mesure - 1, $('#proj-portee-bandeau') || hote);
        } else {
          rendu.surligner(etat.etape == null ? null : etat.etape);
        }
        defilerPortee(etat);
      }
    };
    const Portee = global.TEC.Portee;
    if (Portee && Portee.attendrePolices) Portee.attendrePolices().then(go).catch(go);
    else go();
  }

  function appliquer(etat) {
    if (!etat || etat.type === 'demande') return;
    if (etat.type === 'fond') {
      if (etat.fond) appliquerFond(etat.fond, { sauver: true, diffuser: false });
      return;
    }
    dernier = etat;
    if (!etat.enCours || etat.mode === 'attente') {
      quitterTexteComplet();
      montrerAttente(true);
      rendu = null;
      modePortee = null;
      clePortee = '';
      return;
    }
    montrerAttente(false);
    if (etat.mode === 'midi' && document.body.classList.contains('sv-paroles')) { ouvrirCanalMidi(); if (!modeleMidiP && canalMidiP) { try { canalMidiP.postMessage({ type: 'demande' }); } catch (e) { /* ignore */ } } rendreParolesMidi(etat); }
    else { quitterTexteComplet(); rendreParoles(etat); }
    appliquerCouleur(etat.accord);
    assurerPortee(etat);
  }

  function onRedim() {
    window.clearTimeout(redimTimer);
    redimTimer = window.setTimeout(function () {
      if (!dernier || !dernier.enCours) return;
      rendu = null;
      modePortee = null;
      clePortee = '';
      assurerPortee(dernier);
    }, 200);
  }

  const FONDS = ['noir', 'transparent', 'vert'];
  const STOCK_FOND = 'tec-projection-fond';
  let fondCourant = 'noir';

  function fondValide(v) {
    return FONDS.indexOf(v) >= 0 ? v : null;
  }

  function lireStockFond() {
    try { return fondValide(localStorage.getItem(STOCK_FOND)); } catch (e) { return null; }
  }

  function ecrireStockFond(v) {
    try { localStorage.setItem(STOCK_FOND, v); } catch (e) { /* privé / quota */ }
  }

  function appliquerFond(nom, options) {
    options = options || {};
    const v = fondValide(nom) || 'noir';
    fondCourant = v;
    document.documentElement.setAttribute('data-fond', v);
    document.body.setAttribute('data-fond', v);
    const btn = $('#proj-fond-btn');
    if (btn) {
      const titres = { noir: 'Noir', transparent: 'Transparent', vert: 'Vert chroma' };
      btn.title = 'Fond : ' + titres[v] + ' — clic ou touche B pour changer';
      btn.setAttribute('aria-label', 'Fond de projection : ' + titres[v]);
    }
    if (options.sauver !== false) ecrireStockFond(v);
    if (options.diffuser && canal) {
      try { canal.postMessage({ type: 'fond', fond: v }); } catch (e) { /* canal fermé */ }
    }
  }

  function fondSuivant() {
    const i = FONDS.indexOf(fondCourant);
    appliquerFond(FONDS[(i + 1) % FONDS.length], { sauver: true, diffuser: true });
  }

  function fondDepuisUrl() {
    try {
      const q = new URL(window.location.href).searchParams.get('fond');
      return fondValide(q);
    } catch (e) { return null; }
  }

  function init() {
    appliquerFond(fondDepuisUrl() || lireStockFond() || 'noir', { sauver: !fondDepuisUrl(), diffuser: false });
    const btn = $('#proj-fond-btn');
    if (btn) btn.addEventListener('click', function (ev) { ev.preventDefault(); fondSuivant(); });
    document.addEventListener('keydown', function (ev) {
      if (document.body.classList.contains('scene-vue')) return; /* cellule Scène : ne change pas le fond de la projection */
      if (ev.key !== 'b' && ev.key !== 'B') return;
      const tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      ev.preventDefault();
      fondSuivant();
    });
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        canal = new BroadcastChannel(NOM);
        canal.onmessage = function (ev) { appliquer(ev.data); };
        canal.postMessage({ type: 'demande' });
      } catch (e) {
        canal = null;
      }
    }
    window.addEventListener('resize', onRedim);
    window.addEventListener('tec-params', function (ev) { if (ev.detail && ev.detail.nom === 'parLigne') onRedim(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
