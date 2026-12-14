/**
 * repertoire.js — Onglet Répertoire / Live
 * Vue principale : paroles (courante + suivante), portée trompette,
 * petits accords colorés sur la portée, lecture synchronisée.
 * Page complémentaire : partition (lien), paroles complètes, structure.
 */
(function (global) {
  'use strict';

  const STOCK_OPTS = 'tec-lecture-opts';
  const TEMPO_MIN = 60;
  const TEMPO_MAX = 180;
  let catalogue = [];
  let morceau = null;
  let tempoChoisi = null;
  /* Avance d’affichage des paroles (s) : une ligne apparaît avant sa place réelle. Défaut du site ; réglable par morceau (stocké). */
  const AVANCE_PAROLES_DEFAUT = 2.5;
  const AVANCE_PAROLES_MAX = 8;
  let avanceChoisie = null;
  let page = 'sommaire'; /* sommaire | live | plus */
  let lignes = [];
  let ligneCourante = null;
  let temps = 0;
  let duree = 0;
  let enCours = false;
  let dernierHorloge = 0;
  let ram = 0;
  let mesureEnCours = null;
  let renduLive = null;
  let tourCourant = 1;
  let entreeCourante = null;
  let modeLecture = 'melodie';
  let avecBasse = false;
  let avecClic = false;
  let getEtat = function () { return { instrumentId: 'trompette-c' }; };

  const $ = function (s) { return document.querySelector(s); };

  function typo(s) {
    return String(s).replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭');
  }

  function formaterTemps(s) {
    s = Math.max(0, Math.floor(s));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function lignesDe(texte) {
    const l = String(texte).replace(/\r\n/g, '\n').split('\n');
    if (l.length && l[l.length - 1] === '') l.pop();
    return l;
  }

  function partition() {
    const id = morceau && morceau.id;
    return (id && global.TEC.PARTITIONS && global.TEC.PARTITIONS[id]) || null;
  }

  function stockageCle() {
    return 'tec-repertoire-' + ((morceau && morceau.id) || 'sans-id');
  }

  function bornesTempo(v) {
    const n = typeof v === 'number' ? v : parseFloat(v);
    if (!isFinite(n)) return null;
    return Math.max(TEMPO_MIN, Math.min(TEMPO_MAX, Math.round(n)));
  }

  function tempoDefaut() {
    const p = partition();
    if (p && p.tempo && p.tempo.noire) return p.tempo.noire;
    if (morceau && morceau.tempo) return morceau.tempo;
    return 120;
  }

  function tempoEffectif() {
    const borne = bornesTempo(tempoChoisi);
    return borne != null ? borne : tempoDefaut();
  }

  function appliquerTempoLecture() {
    const L = global.TEC.LectureMorceau;
    if (L && L.setTempo) L.setTempo(tempoEffectif());
  }

  function harmo() {
    const p = partition();
    return (p && p.harmonisation) || {};
  }

  function dureeTotale(points, nLignes) {
    const score = dureeLecture(1);
    if (score) return score;
    let max = nLignes ? nLignes * 3 : 0;
    (points || []).forEach(function (pt) {
      if (pt.temps > max) max = pt.temps;
    });
    return Math.max(max, 1);
  }

  function dureeEntree(entree) {
    if (!entree) return 0;
    const p = global.TEC.PARTITIONS && global.TEC.PARTITIONS[entree.id];
    const L = global.TEC.LectureMorceau;
    const bpm = (p && p.tempo && p.tempo.noire) || entree.tempo || 120;
    if (p && L && L.dureeTotale) {
      const d = L.dureeTotale(entree.id, { tempo: bpm, id: entree.id });
      if (d) return d;
    }
    const beats = (p && p.metrique && p.metrique.n) || 4;
    const den = (p && p.metrique && p.metrique.d) || 4;
    const mes = p ? (p.nbMesures || (p.mesures && p.mesures.length) || 0) : 0;
    const tours = (p && p.harmonisation && p.harmonisation.parolesSync && p.harmonisation.parolesSync.nbTours) || 1;
    if (mes) return mes * beats * (4 / den) * 60 / bpm * tours;
    const pts = entree.points || [];
    let max = 0;
    pts.forEach(function (pt) { if (pt.temps > max) max = pt.temps; });
    return max;
  }

  function dureeScore() {
    const p = partition();
    if (!p) return 36;
    const bpm = tempoEffectif();
    const beats = (p.metrique && p.metrique.n) || 4;
    return p.nbMesures * beats * 60 / bpm;
  }

  function bornesAvance(v) {
    const n = typeof v === 'number' ? v : parseFloat(v);
    if (!isFinite(n)) return null;
    return Math.max(0, Math.min(AVANCE_PAROLES_MAX, Math.round(n * 2) / 2));
  }

  function avanceParoles() {
    const b = bornesAvance(avanceChoisie);
    if (b != null) return b;
    const m = morceau && bornesAvance(morceau.avanceParoles);
    return m != null ? m : AVANCE_PAROLES_DEFAUT;
  }

  function majAvanceUI() {
    const champ = $('#rep-avance');
    const val = String(avanceParoles());
    if (champ && champ.value !== val) champ.value = val;
  }

  function onAvanceChange(valeur) {
    const b = bornesAvance(valeur);
    if (b == null) { majAvanceUI(); return; }
    avanceChoisie = b;
    sauver();
  }

  function chargerStockage() {
    try {
      const brut = localStorage.getItem(stockageCle());
      return brut ? JSON.parse(brut) : null;
    } catch (e) { return null; }
  }

  function sauver() {
    if (!morceau) return;
    try {
      localStorage.setItem(stockageCle(), JSON.stringify({
        paroles: morceau.paroles,
        tempo: tempoEffectif(),
        avance: avanceParoles()
      }));
    } catch (e) { /* quota / mode privé */ }
  }

  function chargerOpts() {
    try {
      const brut = localStorage.getItem(STOCK_OPTS);
      return brut ? JSON.parse(brut) : null;
    } catch (e) { return null; }
  }

  function sauverOpts() {
    try {
      localStorage.setItem(STOCK_OPTS, JSON.stringify({
        mode: modeLecture,
        basse: !!avecBasse,
        clic: !!avecClic
      }));
    } catch (e) { /* quota / mode privé */ }
  }

  function appliquerTexte(texte, depuisImport) {
    morceau.paroles = texte;
    lignes = lignesDe(texte);
    duree = dureeScore();
    if (ligneCourante != null && ligneCourante >= lignes.length) ligneCourante = Math.max(0, lignes.length - 1);
    const ta = $('#rep-paroles');
    if (ta && ta.value !== texte) ta.value = texte;
    rendreApercu();
    rendreParoleCourante();
    if (depuisImport) sauver();
  }

  function echapper(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function instrumentId() {
    const e = getEtat() || {};
    return e.instrumentId || 'trompette-c';
  }

  function accordAffiche(acc) {
    const Th = global.TEC.Theorie;
    if (!acc || !acc.fondamentale) {
      return { symbole: '—', degre: '', qualite: '', symboleReel: '', iq: 0 };
    }
    const instr = Th.INSTRUMENTS[instrumentId()] || Th.INSTRUMENTS['trompette-c'];
    const demi = instr.transposition || 0;
    const id = acc.fondamentale + (acc.qualite === 'min' ? 'm' : '');
    const symboleReel = typo(Th.symboleAccord({
      fondamentale: acc.fondamentale,
      qualite: acc.qualite
    }));
    if (!demi) {
      return {
        symbole: symboleReel,
        degre: acc.degre || '',
        qualite: acc.qualite,
        fondamentale: acc.fondamentale,
        symboleReel: symboleReel,
        iq: Th.indexQuinteAccord(acc.fondamentale, acc.qualite)
      };
    }
    const tecr = Th.transposerTonalite(id, demi);
    const qualite = tecr.mode === 'mineur' ? 'min' : 'maj';
    return {
      symbole: typo(Th.symboleAccord({ fondamentale: tecr.tonique, qualite: qualite })),
      degre: acc.degre || '',
      qualite: qualite,
      fondamentale: tecr.tonique,
      symboleReel: symboleReel,
      iq: Th.indexQuinteAccord(tecr.tonique, qualite)
    };
  }

  function couleurAccord(affiche) {
    const Couleurs = global.TEC.Couleurs;
    const variante = affiche.qualite === 'min' ? 'mineur' : 'majeur';
    return Couleurs.couleurTonalite(affiche.iq || 0, variante);
  }

  function rendreGrille() {
    const ol = $('#live-grille');
    if (!ol) return;
    const h = harmo();
    const accords = h.accords || [];
    const sonReel = instrumentId() !== 'cornet-sib';
    ol.innerHTML = accords.map(function (acc) {
      const aff = accordAffiche(acc);
      const vide = !acc.fondamentale;
      const coul = vide ? 'transparent' : couleurAccord(aff);
      const encre = vide ? 'var(--text-dim)' : global.TEC.Couleurs.couleurTexteSur(coul);
      const extra = (!sonReel && aff.symboleReel && aff.symboleReel !== aff.symbole)
        ? '<span class="chip-reel">sonne ' + echapper(aff.symboleReel) + '</span>'
        : '';
      const actif = mesureEnCours === acc.mesure ? ' en-cours' : '';
      const silent = vide ? ' live-case-vide' : '';
      return '<li>' +
        '<button type="button" class="chip-accord live-case' + actif + silent +
          '" data-mesure="' + acc.mesure +
          '" style="--chip:' + coul + ';color:' + encre + '">' +
          '<span class="live-mesure-n">m. ' + acc.mesure + '</span>' +
          '<span class="chip-degre">' + echapper(aff.degre) + '</span>' +
          '<span class="chip-nom">' + echapper(aff.symbole) + '</span>' +
          extra +
        '</button></li>';
    }).join('');
  }

  function planSync() {
    return harmo().parolesSync || {};
  }

  function parolesSync() {
    const h = harmo();
    if (h.parolesSync && h.parolesSync.entrees) return h.parolesSync.entrees;
    return (h.parolesParMesure || []).map(function (m) {
      return { ligne: m.ligne, mesure: m.mesure, tick: m.tick || 0, tour: 1 };
    });
  }

  function nbTours() {
    const n = planSync().nbTours;
    if (n) return n;
    const L = global.TEC.LectureMorceau;
    return (L && L.nbTours) ? L.nbTours() : 1;
  }

  function memeEntree(a, b) {
    if (!a || !b) return false;
    return a.ligne === b.ligne && (a.tour || 1) === (b.tour || 1) &&
      a.mesure === b.mesure && (a.tick || 0) === (b.tick || 0);
  }

  function indexEntree(cible) {
    const sync = parolesSync();
    for (let i = 0; i < sync.length; i++) {
      if (memeEntree(sync[i], cible)) return i;
    }
    return -1;
  }

  function entreeAuPoint(mesure, tick, tour) {
    if (mesure == null) return null;
    tick = tick || 0;
    tour = tour == null ? (tourCourant || 1) : tour;
    let found = null;
    parolesSync().forEach(function (e) {
      const et = e.tour || 1;
      if (et < tour || (et === tour && (e.mesure < mesure || (e.mesure === mesure && (e.tick || 0) <= tick)))) {
        found = e;
      }
    });
    return found;
  }

  function ligneAuPoint(mesure, tick, tour) {
    const e = entreeAuPoint(mesure, tick, tour);
    return e ? e.ligne : null;
  }

  function ligneSuivanteDepuis(entreeOuLigne, tour) {
    const sync = parolesSync();
    if (!sync.length) return null;
    if (entreeOuLigne && typeof entreeOuLigne === 'object') {
      const i = indexEntree(entreeOuLigne);
      if (i >= 0 && sync[i + 1]) return sync[i + 1].ligne;
      return null;
    }
    const ligne = entreeOuLigne;
    if (ligne == null) return sync[0].ligne;
    let idx = -1;
    for (let i = 0; i < sync.length; i++) {
      if (sync[i].ligne === ligne && (tour == null || (sync[i].tour || 1) === tour || idx < 0)) idx = i;
    }
    return (idx >= 0 && sync[idx + 1]) ? sync[idx + 1].ligne : null;
  }

  function ligneSuivante(ligne) {
    return ligneSuivanteDepuis(entreeCourante || ligne, tourCourant);
  }

  function lignePourMesure(n) {
    return ligneAuPoint(n, 0, tourCourant);
  }

  function ouvertureAutour(entree) {
    if (!entree) return null;
    if (entree.ouverture) return entree;
    const sync = parolesSync();
    const i = indexEntree(entree);
    if (i > 0 && sync[i - 1].ouverture) return sync[i - 1];
    return null;
  }

  function texteLigne(idx) {
    return (idx != null && lignes[idx] != null) ? lignes[idx] : '';
  }

  function rendreParoleCourante() {
    const curEl = $('#live-parole-courante');
    const suivEl = $('#live-parole-suivante');
    if (!curEl) return;
    const entree = entreeCourante || (mesureEnCours != null ? entreeAuPoint(mesureEnCours, 0, tourCourant) : null);
    const ouv = ouvertureAutour(entree);
    let html = '';
    let vide = false;
    let suivIdx = null;
    if (ouv) {
      const iOuv = indexEntree(ouv);
      const vers = (iOuv >= 0 && parolesSync()[iOuv + 1]) ? parolesSync()[iOuv + 1] : null;
      const tRef = texteLigne(ouv.ligne);
      const tVers = vers ? texteLigne(vers.ligne) : '';
      html = '<span class="live-refrain"></span>';
      curEl.textContent = '';
      const s1 = document.createElement('span');
      s1.className = 'live-refrain';
      s1.textContent = tRef;
      curEl.appendChild(s1);
      if (tVers) {
        const s2 = document.createElement('span');
        s2.className = 'live-strophe-suite';
        s2.textContent = tVers;
        curEl.appendChild(s2);
      }
      suivIdx = vers ? ligneSuivanteDepuis(vers) : ligneSuivanteDepuis(ouv);
      curEl.classList.toggle('vide', !tRef);
    } else {
      const idx = ligneCourante;
      const texte = texteLigne(idx);
      if (!texte && !enCours) {
        curEl.textContent = 'La ligne de paroles s’affiche ici à la lecture.';
        curEl.classList.add('vide');
        vide = true;
      } else {
        curEl.textContent = texte;
        curEl.classList.toggle('vide', !texte);
      }
      suivIdx = ligneSuivanteDepuis(entree || idx, tourCourant);
    }
    if (suivEl) {
      const suivTexte = vide ? texteLigne(lignes.length ? 1 : null) : texteLigne(suivIdx);
      // à l'arrêt, proposer la première ligne chantée en « suivante »
      if (vide) {
        const prem = parolesSync()[0];
        suivEl.textContent = prem ? texteLigne(prem.ligne) : '';
      } else {
        suivEl.textContent = texteLigne(suivIdx);
      }
      suivEl.hidden = !suivEl.textContent;
    }
  }

  function tempsLocal(p, mesure, tick, tour) {
    const L = global.TEC.LectureMorceau;
    if (L && L.tempsDe) {
      return L.tempsDe(mesure, tick || 0, tour, { id: p && p.id, tempo: tempoEffectif() });
    }
    const bpm = tempoEffectif();
    const div = p.division || 480;
    const spt = (60 / bpm) / div;
    let ticks = 0;
    (p.mesures || []).forEach(function (mes) {
      if (mes.n < mesure) ticks += mes.ticks || 1920;
    });
    ticks += tick || 0;
    return ticks * spt;
  }

  function dureeLecture(depuis) {
    const L = global.TEC.LectureMorceau;
    const tours = nbTours();
    appliquerTempoLecture();
    if (L && L.construire) {
      const prep = L.construire(depuis || 1, { nbTours: tours, tempo: tempoEffectif() });
      if (prep && prep.duree) return prep.duree;
    }
    return dureeScore() * tours;
  }

  function marquesParolesDepuis(debut, tour) {
    const p = partition();
    if (!p) return [];
    const t0abs = tempsLocal(p, debut, 0, tour || 1);
    const avance = avanceParoles();
    const out = [];
    let reelPrec = 0;
    let tPrec = -1;
    parolesSync().forEach(function (e) {
      const tr = e.tour || 1;
      const tAbs = tempsLocal(p, e.mesure, e.tick || 0, tr) - t0abs;
      if (tAbs >= -0.02) {
        const reel = Math.max(0, tAbs);
        /* Avance : la ligne s’affiche `avance` s plus tôt, mais jamais avant la moitié de l’intervalle qui la sépare de la ligne
           précédente (sinon une ligne courte ne serait presque pas affichée pendant qu’on la chante). */
        let t = Math.max(0, reel - avance);
        if (tPrec >= 0) t = Math.max(t, (reelPrec + reel) / 2);
        if (t <= tPrec) t = tPrec + 0.001;
        out.push({
          ligne: e.ligne,
          t: t,
          tReel: reel,
          avance: avance,
          mesure: e.mesure,
          tick: e.tick || 0,
          tour: tr,
          strophe: e.strophe,
          ouverture: !!e.ouverture
        });
        reelPrec = reel;
        tPrec = t;
      }
    });
    return out;
  }

  function majTour() {
    const el = $('#live-tour');
    if (!el) return;
    const n = nbTours();
    el.hidden = n <= 1;
    el.textContent = 'Tour ' + (tourCourant || 1) + ' / ' + n;
  }

  function dessinerPorteeLive() {
    const hote = $('#live-portee');
    const UI = global.TEC.UIPartition;
    if (!hote || !UI || !UI.dessinerScore) return;
    const go = function () {
      renduLive = UI.dessinerScore(hote, {
        partition: partition(),
        cornetSib: instrumentId() === 'cornet-sib',
        reperesForme: false,
        tempo: false,
        accordPour: function (n) {
          const liste = harmo().accords || [];
          let acc = null;
          liste.forEach(function (a) { if (a.mesure === n) acc = a; });
          if (!acc || !acc.fondamentale) return null;
          const aff = accordAffiche(acc);
          const coul = couleurAccord(aff);
          return {
            symbole: aff.symbole,
            couleur: coul,
            encre: global.TEC.Couleurs.couleurTexteSur(coul),
            degre: aff.degre
          };
        },
        onClicMesure: function (n) {
          if (enCours) arreter();
          lancer(n);
        }
      });
      if (mesureEnCours != null && renduLive && renduLive.surligner) {
        renduLive.surligner(mesureEnCours - 1, $('#live-portee-bandeau') || hote);
      }
    };
    const Portee = global.TEC.Portee;
    if (Portee && Portee.attendrePolices) Portee.attendrePolices().then(go).catch(go);
    else go();
  }

  function rendreEntete() {
    const p = partition();
    const h = harmo();
    const Th = global.TEC.Theorie;
    const titre = $('#rep-titre-morceau');
    if (titre && morceau) titre.textContent = morceau.titre + ' — ' + morceau.auteur;
    const meta = $('#rep-meta');
    const badge = $('#live-badge');
    const instr = Th.INSTRUMENTS[instrumentId()];
    const tonId = (h.tonalite && h.tonalite.id) || (morceau && morceau.tonalite) || 'C';
    const tempo = tempoEffectif();
    const tempoOrigine = tempoDefaut();
    let nomTon = (h.tonalite && h.tonalite.nom) || tonId;
    let hint = 'son réel';
    if (instr && !instr.sonReel) {
      try {
        const tecr = Th.tonaliteEcrite(tonId, instr.id);
        nomTon = Th.nomCompletFr ? Th.nomCompletFr(tecr) : tecr.id;
        hint = 'écrit cornet Sib (+ 1 ton)';
      } catch (e) { /* ignore */ }
    }
    if (meta) {
      const nMes = p && (p.nbMesures || (p.mesures && p.mesures.length));
      const tours = nbTours();
      const dur = dureeLecture(1);
      let morceauMeta = nomTon + ' · noire = ' + tempo;
      if (tempo !== tempoOrigine) morceauMeta += ' (défaut ' + tempoOrigine + ')';
      morceauMeta += ' · ' + hint;
      if (nMes) morceauMeta += ' · ' + nMes + ' mesures';
      if (tours > 1) morceauMeta += ' · ' + tours + ' tours';
      if (dur) morceauMeta += ' · ' + formaterTemps(dur);
      meta.textContent = morceauMeta;
    }
    if (badge) badge.textContent = (h.libelle) || 'Accords proposés — à valider';
  }

  function rendreApercu() {
    const el = $('#rep-apercu');
    if (!el) return;
    const strophes = planSync().strophes || [];
    const debutStrophe = {};
    strophes.forEach(function (s) {
      if (s.lignes && s.lignes.length) debutStrophe[s.lignes[0]] = s;
    });
    el.innerHTML = lignes.map(function (l, i) {
      const vide = l.trim() === '' ? ' rep-ligne-vide' : '';
      const cur = i === ligneCourante ? ' en-cours' : '';
      let head = '';
      if (debutStrophe[i]) {
        const s = debutStrophe[i];
        const extra = s.ouvreParRefrain ? ' · ouvre par « La "the nana" »' : '';
        head = '<div class="rep-strophe-entete">Strophe ' + s.n + ' · tour ' + s.tour + extra + '</div>';
      }
      return head + '<div class="rep-ligne' + cur + vide + '" data-ligne="' + i + '">' +
        (l.trim() === '' ? '·' : echapper(l)) + '</div>';
    }).join('');
    const cur = el.querySelector('.rep-ligne.en-cours');
    if (cur && typeof cur.scrollIntoView === 'function') {
      cur.scrollIntoView({ block: 'center' });
    }
  }

  function allerA(nouveauTemps, nouvelleLigne) {
    duree = dureeScore();
    if (nouvelleLigne != null) {
      ligneCourante = Math.max(0, Math.min(lignes.length - 1, nouvelleLigne));
      temps = ligneCourante * 4;
    } else {
      temps = Math.max(0, Math.min(duree, nouveauTemps));
      ligneCourante = Math.max(0, Math.min(lignes.length - 1, Math.floor(temps / 4)));
    }
    majChrono();
    rendreApercu();
    majCurseur();
  }

  function majChrono() {
    const el = $('#rep-chrono');
    if (el) el.textContent = formaterTemps(temps) + ' / ' + formaterTemps(duree);
  }

  function majCurseur() {
    const cur = $('#rep-curseur');
    const piste = $('#rep-piste');
    if (!cur || !piste) return;
    const pct = duree ? (temps / duree) * 100 : 0;
    cur.style.left = pct + '%';
    document.querySelectorAll('.rep-jalon').forEach(function (j) {
      const t = parseFloat(j.getAttribute('data-temps'), 10);
      j.classList.toggle('actif', Math.abs(t - temps) < 1.5 || (t <= temps && t + 4 > temps));
    });
  }

  function facteurTempo() {
    const orig = tempoDefaut();
    return orig ? (orig / tempoEffectif()) : 1;
  }

  function tempsPoint(p) {
    return (p && p.temps ? p.temps : 0) * facteurTempo();
  }

  function rendreTimeline() {
    const piste = $('#rep-piste');
    const liste = $('#rep-points');
    if (!piste || !liste || !morceau) return;
    const durStruct = dureeTotale(morceau.points, lignes.length);
    const jalons = morceau.points.map(function (p) {
      const tEff = tempsPoint(p);
      const pct = durStruct ? (tEff / durStruct) * 100 : 0;
      return '<button type="button" class="rep-jalon" data-id="' + echapper(p.id) + '" data-temps="' + tEff + '" style="left:' + pct + '%" title="' + echapper(p.nom) + ' — ' + formaterTemps(tEff) + '"><span>' + echapper(p.nom) + '</span></button>';
    }).join('');
    piste.innerHTML = '<div id="rep-curseur" class="rep-curseur"></div>' + jalons;
    liste.innerHTML = morceau.points.map(function (p, i) {
      return '<label class="rep-point-edit">' +
        '<input type="text" data-pt-nom="' + i + '" value="' + echapper(p.nom) + '">' +
        '<input type="number" data-pt-temps="' + i + '" min="0" step="1" value="' + Math.round(tempsPoint(p)) + '"> s' +
        '</label>';
    }).join('');
    majCurseur();
  }


  function extraireParoles() {
    const cur = $('#live-parole-courante');
    const suiv = $('#live-parole-suivante');
    const refrain = cur && cur.querySelector('.live-refrain');
    const suite = cur && cur.querySelector('.live-strophe-suite');
    const vide = cur && cur.classList.contains('vide');
    return {
      paroleCourante: vide ? '' : (refrain ? (refrain.textContent || '') : (cur ? cur.textContent : '')),
      paroleCouranteSuite: (!vide && suite) ? (suite.textContent || '') : '',
      paroleSuivante: (suiv && !suiv.hidden) ? (suiv.textContent || '') : ''
    };
  }

  function accordProjection() {
    const liste = harmo().accords || [];
    let acc = null;
    liste.forEach(function (a) { if (a.mesure === mesureEnCours) acc = a; });
    const aff = accordAffiche(acc);
    const coul = (acc && acc.fondamentale) ? couleurAccord(aff) : null;
    return {
      symbole: aff.symbole,
      degre: aff.degre,
      qualite: aff.qualite,
      fondamentale: aff.fondamentale,
      couleur: coul,
      mesure: mesureEnCours
    };
  }


  function annoncerAccordLive() {
    try {
      const Midi = global.TEC.Midi;
      if (!Midi || !Midi.annoncerAccord) return;
      if (!enCours || mesureEnCours == null) {
        Midi.annoncerAccord(null);
        return;
      }
      const liste = harmo().accords || [];
      let acc = null;
      liste.forEach(function (a) { if (a.mesure === mesureEnCours) acc = a; });
      if (!acc || !acc.fondamentale) {
        Midi.annoncerAccord(null);
        return;
      }
      const aff = accordAffiche(acc);
      Midi.annoncerAccord({
        symbole: aff.symboleReel || aff.symbole,
        accord: { fondamentale: acc.fondamentale, qualite: acc.qualite, degre: acc.degre },
        mesure: mesureEnCours
      });
    } catch (err) { console.error(err); }
  }

  /* Conducteur : repère d’horloge partagé (Date.now(), commun aux fenêtres du même navigateur).
     debutMesure = instant où la mesure en cours a commencé ; tempoBarre = tempo réellement joué dans cette mesure
     (un changement de tempo ne s’applique qu’à la mesure suivante). */
  let debutMesureStamp = 0;
  let tempoBarre = 0;

  function publierProjection() {
    try {
    const P = global.TEC.ProjectionEmission;
    if (!P) return;
    if (!enCours) {
      P.attente();
      return;
    }
    const h = harmo();
    const paroles = extraireParoles();
    const figure = [];
    (h.accords || []).forEach(function (acc) {
      if (!acc || !acc.fondamentale) return;
      const aff = accordAffiche(acc);
      if (aff.qualite == null || aff.iq == null) return;
      const Th = global.TEC.Theorie;
      if (!Th || !Th.pitchClass || !aff.fondamentale) return;
      const item = { pc: Th.pitchClass(aff.fondamentale), mineur: aff.qualite === 'min' };
      const last = figure[figure.length - 1];
      if (!last || last.pc !== item.pc || last.mineur !== item.mineur) figure.push(item);
    });
    P.publier({
      mode: 'morceau',
      enCours: true,
      morceauId: morceau ? morceau.id : '',
      titre: morceau ? morceau.titre : '',
      tonaliteId: (h.tonalite && h.tonalite.id) || (morceau && morceau.tonalite) || 'C',
      instrumentId: instrumentId(),
      mesure: mesureEnCours,
      tour: tourCourant,
      ligne: ligneCourante,
      tempo: tempoEffectif(),
      nbTours: nbTours(),
      tempoBarre: tempoBarre || tempoEffectif(),
      debutMesure: debutMesureStamp || Date.now(),
      accord: accordProjection(),
      paroleCourante: paroles.paroleCourante,
      paroleCouranteSuite: paroles.paroleCouranteSuite,
      paroleSuivante: paroles.paroleSuivante,
      figure: figure
    });
    } catch (err) { console.error(err); }
  }

  function surlignerMesure(n, tick, tour, suivreLecture) {
    mesureEnCours = n;
    if (enCours) { debutMesureStamp = Date.now(); tempoBarre = tempoEffectif(); }
    if (tour != null) tourCourant = tour;
    if (suivreLecture && enCours && entreeCourante) {
      /* Pendant la lecture, la ligne affichée suit les marques de paroles (avance) : on ne la recalcule pas d’après la mesure. */
    } else if (n != null) {
      entreeCourante = entreeAuPoint(n, tick == null ? 0 : tick, tourCourant);
      ligneCourante = entreeCourante ? entreeCourante.ligne : null;
    } else {
      entreeCourante = null;
    }
    rendreParoleCourante();
    rendreApercu();
    majTour();
    if (renduLive && renduLive.surligner) {
      renduLive.surligner(n == null ? null : n - 1, $('#live-portee-bandeau'));
    }
    publierProjection();
    annoncerAccordLive();
  }

  function appliquerParole(ev) {
    if (!ev) return;
    ligneCourante = ev.ligne;
    /* Avec l’avance, la parole peut appartenir au tour ou à la mesure suivants : en lecture, mesure et tour viennent de la lecture. */
    if (!enCours && ev.mesure != null) mesureEnCours = ev.mesure;
    if (!enCours && ev.tour != null) tourCourant = ev.tour;
    entreeCourante = ev;
    rendreParoleCourante();
    rendreApercu();
    majTour();
    publierProjection();
    annoncerAccordLive();
  }

  function boucle(now) {
    ram = 0;
    if (!enCours) return;
    const dt = (now - dernierHorloge) / 1000;
    dernierHorloge = now;
    temps = Math.min(duree, temps + dt);
    majChrono();
    if (temps >= duree) {
      arreter();
      return;
    }
    ram = requestAnimationFrame(boucle);
  }

  function majBoutonLancer() {
    const b = $('#rep-lancer');
    if (!b) return;
    b.textContent = enCours ? 'En cours' : 'Lancer';
    b.setAttribute('aria-pressed', enCours ? 'true' : 'false');
  }

  function lancer(depuisMesure, depuisTour) {
    const Lecture = global.TEC.LectureMorceau;
    const Audio = global.TEC.Audio;
    const debut = depuisMesure || mesureEnCours || 1;
    const tourDepart = Math.max(1, depuisTour || 1);
    if (enCours) {
      try { arreter(); } catch (err) { console.error(err); }
    }
    if (global.TEC.cederAudio) {
      try { global.TEC.cederAudio('repertoire'); } catch (err) { console.error(err); }
    }
    /* Réveiller l'AudioContext tout de suite, dans le geste utilisateur,
       et enchaîner Lecture.jouer avant tout rendu / MIDI / projection :
       une exception dans ces étapes ne doit plus empêcher de planifier le son. */
    const promesseAudio = (Audio && Audio.reveiller) ? Audio.reveiller() : Promise.resolve();
    const peutJouer = Lecture && Audio && Audio.disponible();
    if (peutJouer) {
      promesseAudio.then(function () {
        try {
          entreeCourante = entreeAuPoint(debut, 0, tourDepart);
          ligneCourante = entreeCourante ? entreeCourante.ligne : null;
          rendreParoleCourante();
        } catch (err) { console.error(err); }
        appliquerTempoLecture();
        return Lecture.jouer({
          id: morceau && morceau.id,
          mode: modeLecture,
          basse: avecBasse,
          clic: avecClic,
          depuisMesure: debut,
          depuisTour: tourDepart > 1 ? tourDepart : undefined,
          nbTours: nbTours(),
          tempo: tempoEffectif(),
          marquesParoles: marquesParolesDepuis(debut, tourDepart),
          parolesDepuis: function (mesure, tour) {
            return marquesParolesDepuis(mesure, tour);
          },
          onReplan: function (info) {
            try {
              const delai = (info && info.delaiBarre) || 0;
              duree = temps + delai + ((info && info.dureeRestante) || 0);
              majChrono();
            } catch (err) { console.error(err); }
          },
          onTour: function (t, n) {
            try { tourCourant = t; majTour(); } catch (err) { console.error(err); }
          },
          onMesure: function (m, tour) {
            try { surlignerMesure(m, 0, tour, true); } catch (err) { console.error(err); }
          },
          onNote: function (n) {
            try {
              if (n && n.tour) tourCourant = n.tour;
              if (renduLive && renduLive.surlignerNote) {
                renduLive.surlignerNote(n.mesure, n.tick);
              }
            } catch (err) { console.error(err); }
          },
          onParole: function (ev) {
            try { appliquerParole(ev); } catch (err) { console.error(err); }
          },
          onFin: function () {
            try { arreter(); } catch (err) { console.error(err); }
          }
        });
      }).catch(function (err) {
        console.error(err);
      });
    } else {
      console.warn('Lecture audio indisponible.');
    }
    try {
      tourCourant = tourDepart;
      duree = dureeLecture(1);
      const pT = partition();
      temps = pT ? tempsLocal(pT, Math.max(1, debut), 0, tourDepart) : 0;
      enCours = true;
      dernierHorloge = performance.now();
      majBoutonLancer();
      majTour();
      if (global.TEC.ProjectionEmission && global.TEC.ProjectionEmission.nouveauDepart) {
        global.TEC.ProjectionEmission.nouveauDepart();
      }
      surlignerMesure(debut, 0, tourDepart);
      if (ram) cancelAnimationFrame(ram);
      ram = requestAnimationFrame(boucle);
    } catch (err) { console.error(err); }
  }

  function arreter() {
    const etait = enCours;
    enCours = false;
    if (ram) cancelAnimationFrame(ram);
    ram = 0;
    if (global.TEC.LectureMorceau) global.TEC.LectureMorceau.arreter();
    if (renduLive && renduLive.surlignerNote) renduLive.surlignerNote(null);
    majBoutonLancer();
    majChrono();
    try {
      if (global.TEC.ProjectionEmission) global.TEC.ProjectionEmission.attente();
    } catch (err) { console.error(err); }
    try {
      if (global.TEC.Midi && global.TEC.Midi.annoncerAccord) global.TEC.Midi.annoncerAccord(null);
    } catch (err) { console.error(err); }
  }

  function onClavier(ev) {
    const panLive = document.querySelector('[data-panneau="repertoire"]');
    const panPlus = document.querySelector('[data-panneau="repertoire-plus"]');
    const liveVisible = panLive && !panLive.hidden;
    const plusVisible = panPlus && !panPlus.hidden;
    if (!liveVisible && !plusVisible) return;
    const tag = ev.target && ev.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'A') return;
    if (liveVisible) {
      if (ev.key === ' ') {
        ev.preventDefault();
        if (enCours) arreter(); else lancer();
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        const n = (mesureEnCours == null ? 1 : mesureEnCours + 1);
        const p = partition();
        const max = (p && p.nbMesures) || (harmo().accords || []).length || 1;
        surlignerMesure(Math.min(max, n));
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        const n = (mesureEnCours == null ? 1 : mesureEnCours - 1);
        surlignerMesure(Math.max(1, n));
      } else if (ev.key === 'Escape') {
        arreter();
        surlignerMesure(null);
        rendreParoleCourante();
      }
      return;
    }
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') {
      ev.preventDefault();
      allerA(null, ligneCourante + 1);
    } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') {
      ev.preventDefault();
      allerA(null, ligneCourante - 1);
    }
  }

  /* ----- Import TXT / ODT ----- */

  function lireU16(u, i) { return u[i] | (u[i + 1] << 8); }
  function lireU32(u, i) { return (u[i] | (u[i + 1] << 8) | (u[i + 2] << 16) | (u[i + 3] << 24)) >>> 0; }

  function trouverEOCD(u) {
    for (let i = u.length - 22; i >= 0; i--) {
      if (lireU32(u, i) === 0x06054b50) return i;
    }
    return -1;
  }

  function extraireEntreeZip(u, localOff, tailleComp, methode) {
    if (lireU32(u, localOff) !== 0x04034b50) throw new Error('en-tête ZIP invalide');
    const nlen = lireU16(u, localOff + 26);
    const elen = lireU16(u, localOff + 28);
    const start = localOff + 30 + nlen + elen;
    return u.slice(start, start + tailleComp);
  }

  async function decompressor(data) {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('DecompressionStream absent : import ODT indisponible, utilisez un .txt');
    }
    const flux = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(flux).arrayBuffer());
  }

  async function lireOdt(buf) {
    const u = new Uint8Array(buf);
    const eocd = trouverEOCD(u);
    if (eocd < 0) throw new Error('fichier ODT / ZIP illisible');
    const n = lireU16(u, eocd + 10);
    let off = lireU32(u, eocd + 16);
    let xml = null;
    for (let k = 0; k < n; k++) {
      if (lireU32(u, off) !== 0x02014b50) break;
      const methode = lireU16(u, off + 10);
      const comp = lireU32(u, off + 20);
      const nlen = lireU16(u, off + 28);
      const elen = lireU16(u, off + 30);
      const clen = lireU16(u, off + 32);
      const nom = new TextDecoder('utf-8').decode(u.slice(off + 46, off + 46 + nlen));
      const local = lireU32(u, off + 42);
      if (nom === 'content.xml') {
        const brut = extraireEntreeZip(u, local, comp, methode);
        const raw = methode === 0 ? brut : await decompressor(brut);
        xml = new TextDecoder('utf-8').decode(raw);
        break;
      }
      off += 46 + nlen + elen + clen;
    }
    if (!xml) throw new Error('content.xml introuvable dans l’ODT');
    return odtVersTexte(xml);
  }

  function odtVersTexte(xml) {
    return xml
      .replace(/<text:line-break\b[^>]*\/?>/g, '\n')
      .replace(/<text:tab\b[^>]*\/?>/g, '\t')
      .replace(/<text:s\b[^>]*\/?>/g, ' ')
      .replace(/<\/text:p>/g, '\n')
      .replace(/<\/text:h>/g, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim() + '\n';
  }

  function messageImport(texte, erreur) {
    const el = $('#rep-import-msg');
    if (!el) return;
    el.textContent = texte || '';
    el.classList.toggle('erreur', !!erreur);
  }

  function optionsScore(avecForme) {
    return {
      partition: partition(),
      cornetSib: instrumentId() === 'cornet-sib',
      reperesForme: !!avecForme,
      tempo: !!avecForme,
      accordPour: function (n) {
        const liste = harmo().accords || [];
        let acc = null;
        liste.forEach(function (a) { if (a.mesure === n) acc = a; });
        if (!acc || !acc.fondamentale) return null;
        const aff = accordAffiche(acc);
        const coul = couleurAccord(aff);
        return {
          symbole: aff.symbole,
          couleur: coul,
          encre: global.TEC.Couleurs.couleurTexteSur(coul),
          degre: aff.degre
        };
      }
    };
  }

  function dessinerPorteePlus() {
    const hote = $('#plus-portee');
    const UI = global.TEC.UIPartition;
    if (!hote || !UI || !UI.dessinerScore) return;
    const go = function () {
      const opts = optionsScore(true);
      UI.dessinerScore(hote, opts);
    };
    const Portee = global.TEC.Portee;
    if (Portee && Portee.attendrePolices) Portee.attendrePolices().then(go).catch(go);
    else go();
  }

  function nomTonalite(entree) {
    const p = global.TEC.PARTITIONS && entree && global.TEC.PARTITIONS[entree.id];
    const h = p && p.harmonisation;
    if (h && h.tonalite && h.tonalite.nom) return h.tonalite.nom;
    const id = (h && h.tonalite && h.tonalite.id) || (entree && entree.tonalite) || '';
    const Th = global.TEC.Theorie;
    if (id && Th && Th.getTonalite) {
      try {
        const t = Th.getTonalite(id);
        if (t && Th.nomCompletFr) return Th.nomCompletFr(t);
      } catch (e) { /* ignore */ }
    }
    return id;
  }

  function rendreSommaire() {
    const corps = $('#rep-table-corps');
    if (!corps) return;
    corps.innerHTML = catalogue.map(function (m) {
      const dur = dureeEntree(m);
      const tempo = m.tempo || ((global.TEC.PARTITIONS[m.id] && global.TEC.PARTITIONS[m.id].tempo) || {}).noire || '';
      return '<tr>' +
        '<td><a class="rep-lien-morceau" href="#repertoire/' + echapper(m.id) + '" data-morceau="' + echapper(m.id) + '">' +
          echapper(m.titre) + '</a></td>' +
        '<td>' + echapper(m.auteur || '') + '</td>' +
        '<td>' + echapper(nomTonalite(m)) + '</td>' +
        '<td>' + (tempo ? ('noire = ' + tempo) : '') + '</td>' +
        '<td>' + (dur ? formaterTemps(dur) : '—') + '</td>' +
        '</tr>';
    }).join('');
  }

  function chargerMorceau(id) {
    const brut = catalogue.filter(function (m) { return m.id === id; })[0];
    if (!brut) return false;
    if (global.TEC.LectureMorceau && global.TEC.LectureMorceau.setId) {
      global.TEC.LectureMorceau.setId(id);
    }
    morceau = JSON.parse(JSON.stringify(brut));
    const sauve = chargerStockage();
    tempoChoisi = null;
    if (sauve && typeof sauve.paroles === 'string' && sauve.paroles.trim()) {
      morceau.paroles = sauve.paroles;
    }
    if (sauve && bornesTempo(sauve.tempo) != null) {
      tempoChoisi = bornesTempo(sauve.tempo);
    }
    avanceChoisie = (sauve && bornesAvance(sauve.avance) != null) ? bornesAvance(sauve.avance) : null;
    majAvanceUI();
    appliquerTempoLecture();
    lignes = lignesDe(morceau.paroles || '');
    duree = dureeLecture(1);
    tourCourant = 1;
    ligneCourante = null;
    entreeCourante = null;
    mesureEnCours = null;
    const ta = $('#rep-paroles');
    if (ta) ta.value = morceau.paroles || '';
    return true;
  }

  function majModeUI() {
    document.querySelectorAll('[data-lecture-mode]').forEach(function (btn) {
      const actif = btn.getAttribute('data-lecture-mode') === modeLecture;
      btn.classList.toggle('actif', actif);
      btn.setAttribute('aria-checked', actif ? 'true' : 'false');
    });
    const b = $('#rep-opt-basse');
    const c = $('#rep-opt-clic');
    if (b) b.checked = !!avecBasse;
    if (c) c.checked = !!avecClic;
    const opts = $('#rep-opts-backtrack');
    if (opts) opts.hidden = modeLecture === 'melodie';
  }

  function choisirMode(mode) {
    if (mode !== 'melodie' && mode !== 'backtrack' && mode !== 'les-deux') return;
    modeLecture = mode;
    sauverOpts();
    majModeUI();
  }

  /**
   * @param {{page?:string, id?:string|null}} [opts]
   */
  function afficher(opts) {
    opts = opts || {};
    const nouvelle = opts.page || 'sommaire';
    const id = opts.id || null;
    const memePage = nouvelle === page && (nouvelle === 'sommaire' || !id || (morceau && morceau.id === id));
    if (enCours && memePage) {
      const som = $('#rep-sommaire');
      const live = $('#rep-page-morceau');
      if (som) som.hidden = page !== 'sommaire';
      if (live) live.hidden = page !== 'live';
      return;
    }
    if (nouvelle !== page || (id && morceau && morceau.id !== id) || (nouvelle !== 'sommaire' && id && !morceau)) {
      if (enCours) arreter();
    }
    page = nouvelle;
    if (page === 'sommaire') {
      morceau = null;
      tempoChoisi = null;
      if (global.TEC.LectureMorceau && global.TEC.LectureMorceau.setTempo) {
        global.TEC.LectureMorceau.setTempo(null);
      }
    } else if (id && (!morceau || morceau.id !== id)) {
      if (!chargerMorceau(id)) {
        page = 'sommaire';
        morceau = null;
      }
    } else if (page !== 'sommaire' && !morceau && catalogue[0]) {
      chargerMorceau(catalogue[0].id);
    }
    const som = $('#rep-sommaire');
    const live = $('#rep-page-morceau');
    if (som) som.hidden = page !== 'sommaire';
    if (live) live.hidden = page !== 'live';
    const lienPlus = $('#rep-lien-plus');
    if (lienPlus && morceau) lienPlus.setAttribute('href', '#repertoire/' + morceau.id + '/plus');
    const lienLive = $('#rep-lien-live');
    if (lienLive && morceau) lienLive.setAttribute('href', '#repertoire/' + morceau.id);
    rafraichir();
  }

  function rafraichir() {
    rendreSommaire();
    majModeUI();
    if (page === 'sommaire') return;
    if (!morceau) return;
    rendreEntete();
    majTempoUI();
    rendreParoleCourante();
    majTour();
    if (page === 'live') dessinerPorteeLive();
    if (page === 'plus') {
      dessinerPorteePlus();
      rendreApercu();
      rendreTimeline();
    }
    majChrono();
  }

  function majTempoUI() {
    const val = tempoEffectif();
    const range = $('#rep-tempo');
    const champ = $('#rep-tempo-champ');
    if (range && String(range.value) !== String(val)) range.value = String(val);
    if (champ && String(champ.value) !== String(val)) champ.value = String(val);
  }

  function onTempoChange(valeur) {
    const borne = bornesTempo(valeur);
    if (borne == null) {
      majTempoUI();
      return;
    }
    const precedent = tempoEffectif();
    tempoChoisi = borne;
    if (borne === precedent) {
      majTempoUI();
      return;
    }
    sauver();
    appliquerTempoLecture();
    majTempoUI();
    rendreEntete();
    if (!enCours) {
      duree = dureeLecture(1);
      if (temps > duree) temps = duree;
    }
    /* Si lecture en cours : onReplan recalcule duree (temps jusqu’à la prochaine barre + reste au nouveau tempo), sans recaler temps ni relancer. */
    majChrono();
    if (page === 'plus') rendreTimeline();
  }

  function init(opts) {
    opts = opts || {};
    if (opts.getEtat) getEtat = opts.getEtat;
    const data = global.TEC.RepertoireData;
    catalogue = (data && data.morceaux) ? data.morceaux.slice() : [];
    const optsLect = chargerOpts();
    if (optsLect) {
      if (optsLect.mode) modeLecture = optsLect.mode;
      avecBasse = !!optsLect.basse;
      avecClic = !!optsLect.clic;
    }
    page = 'sommaire';
    morceau = null;

    const ta = $('#rep-paroles');
    rafraichir();

    const lancerBtn = $('#rep-lancer');
    const arreterBtn = $('#rep-arreter');
    if (lancerBtn) lancerBtn.addEventListener('click', function () { lancer(); });
    if (arreterBtn) arreterBtn.addEventListener('click', function () {
      arreter();
      surlignerMesure(null);
      rendreParoleCourante();
    });

    /* Conducteur (fenêtre séparée) : commandes lancer / pause / aller à (mesure, tour). Canal dédié « tec-conducteur ». */
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const canalCond = new BroadcastChannel('tec-conducteur');
        canalCond.onmessage = function (ev) {
          const d = ev.data || {};
          try {
            if (d.type === 'demande-morceau') {
              canalCond.postMessage({ type: 'morceau', morceauId: morceau ? morceau.id : '', enCours: enCours });
              return;
            }
            if (d.type !== 'cmd') return;
            if (d.morceauId && (!morceau || morceau.id !== d.morceauId) && !enCours) chargerMorceau(d.morceauId);
            if (d.cmd === 'pause') { if (enCours) arreter(); }
            else if (d.cmd === 'lancer' || d.cmd === 'aller') {
              if (d.cmd === 'aller' && !enCours) { mesureEnCours = d.mesure || 1; tourCourant = d.tour || 1; publierProjection(); return; }
              lancer(d.mesure || mesureEnCours || 1, d.tour || 1);
            }
          } catch (err) { console.error(err); }
        };
      } catch (e) { /* canal indisponible */ }
    }

    let redimLive = 0;
    window.addEventListener('resize', function () {
      if (redimLive) clearTimeout(redimLive);
      redimLive = setTimeout(function () {
        const pan = document.querySelector('[data-panneau="repertoire"]');
        const plus = document.querySelector('[data-panneau="repertoire-plus"]');
        if (pan && !pan.hidden) dessinerPorteeLive();
        if (plus && !plus.hidden) dessinerPorteePlus();
      }, 200);
    });

    const lienPlus = $('#rep-lien-plus');
    if (lienPlus) {
      lienPlus.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (global.TEC.afficherVue) {
          global.TEC.afficherVue('repertoire-plus', { morceauId: morceau && morceau.id });
        }
      });
    }
    const lienLive = $('#rep-lien-live');
    if (lienLive) {
      lienLive.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (global.TEC.afficherVue) {
          global.TEC.afficherVue('repertoire', { morceauId: morceau && morceau.id });
        }
      });
    }
    document.querySelectorAll('[data-rep-sommaire]').forEach(function (lien) {
      lien.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (global.TEC.afficherVue) global.TEC.afficherVue('repertoire', { morceauId: null });
      });
    });
    const corps = $('#rep-table-corps');
    if (corps) {
      corps.addEventListener('click', function (ev) {
        const a = ev.target.closest('[data-morceau]');
        if (!a) return;
        ev.preventDefault();
        if (global.TEC.afficherVue) {
          global.TEC.afficherVue('repertoire', { morceauId: a.getAttribute('data-morceau') });
        }
      });
    }
    document.querySelectorAll('[data-lecture-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        choisirMode(btn.getAttribute('data-lecture-mode'));
      });
    });
    const b = $('#rep-opt-basse');
    const c = $('#rep-opt-clic');
    if (b) b.addEventListener('change', function () { avecBasse = !!b.checked; sauverOpts(); });
    if (c) c.addEventListener('change', function () { avecClic = !!c.checked; sauverOpts(); });
    const avanceChamp = $('#rep-avance');
    if (avanceChamp) {
      avanceChamp.addEventListener('input', function () { onAvanceChange(avanceChamp.value); });
      avanceChamp.addEventListener('change', function () { onAvanceChange(avanceChamp.value); majAvanceUI(); });
    }
    const tempoRange = $('#rep-tempo');
    const tempoChamp = $('#rep-tempo-champ');
    if (tempoRange) {
      tempoRange.addEventListener('input', function () { onTempoChange(tempoRange.value); });
    }
    if (tempoChamp) {
      tempoChamp.addEventListener('input', function () { onTempoChange(tempoChamp.value); });
      tempoChamp.addEventListener('change', function () { onTempoChange(tempoChamp.value); });
    }
    if (ta) {
      ta.addEventListener('input', function () {
        appliquerTexte(ta.value, false);
        sauver();
      });
    }

    const apercu = $('#rep-apercu');
    if (apercu) {
      apercu.addEventListener('click', function (ev) {
        const lig = ev.target.closest('[data-ligne]');
        if (lig) allerA(null, parseInt(lig.getAttribute('data-ligne'), 10));
      });
    }

    const piste = $('#rep-piste');
    if (piste) {
      piste.addEventListener('click', function (ev) {
        const jalon = ev.target.closest('.rep-jalon');
        if (jalon) {
          allerA(parseFloat(jalon.getAttribute('data-temps')));
          return;
        }
        const rect = piste.getBoundingClientRect();
        if (rect.width) allerA(((ev.clientX - rect.left) / rect.width) * dureeTotale(morceau.points, lignes.length));
      });
    }

    const liste = $('#rep-points');
    if (liste) {
      liste.addEventListener('change', function (ev) {
        const nom = ev.target.getAttribute('data-pt-nom');
        const tmp = ev.target.getAttribute('data-pt-temps');
        if (nom != null) morceau.points[parseInt(nom, 10)].nom = ev.target.value;
        if (tmp != null) {
          const brut = Math.max(0, parseFloat(ev.target.value) || 0);
          const fac = facteurTempo() || 1;
          morceau.points[parseInt(tmp, 10)].temps = brut / fac;
        }
        sauver();
        rendreTimeline();
      });
    }

    const btnImp = $('#rep-importer');
    const fich = $('#rep-fichier');
    if (btnImp && fich) {
      btnImp.addEventListener('click', function () { fich.click(); });
      fich.addEventListener('change', function () {
        const f = fich.files && fich.files[0];
        fich.value = '';
        if (!f) return;
        const nom = (f.name || '').toLowerCase();
        f.arrayBuffer().then(function (buf) {
          if (nom.endsWith('.odt')) return lireOdt(buf);
          return new TextDecoder('utf-8').decode(new Uint8Array(buf)).replace(/^\uFEFF/, '');
        }).then(function (texte) {
          appliquerTexte(texte, true);
          messageImport('Paroles importées depuis « ' + f.name + ' ».');
        }).catch(function (err) {
          messageImport(err.message || 'Import impossible', true);
        });
      });
    }

    document.addEventListener('keydown', onClavier);
  }


  function mesureDepuisTemps(tCible) {
    const p = partition();
    if (!p || !p.nbMesures) return 1;
    let meilleure = 1;
    for (let n = 1; n <= p.nbMesures; n++) {
      const t = tempsLocal(p, n, 0, tourCourant || 1);
      if (t <= tCible + 0.05) meilleure = n;
      else break;
    }
    return meilleure;
  }

  /* Boucle = jalon de structure du morceau (strophe, refrain, cadence…). */
  function allerABoucle(dir) {
    if (!morceau) return;
    const fac = facteurTempo() || 1;
    const pts = (morceau.points || []).map(function (p) {
      return { nom: p.nom, temps: (p.temps || 0) * fac, id: p.id };
    }).sort(function (a, b) { return a.temps - b.temps; });
    if (!pts.length) {
      const p = partition();
      const max = (p && p.nbMesures) || 1;
      const n = Math.max(1, Math.min(max, (mesureEnCours == null ? 1 : mesureEnCours) + dir));
      if (enCours) lancer(n);
      else surlignerMesure(n);
      return;
    }
    const maintenant = typeof temps === 'number' ? temps : 0;
    let cible = null;
    if (dir > 0) {
      for (let i = 0; i < pts.length; i++) {
        if (pts[i].temps > maintenant + 0.4) { cible = pts[i]; break; }
      }
      if (!cible) cible = pts[pts.length - 1];
    } else {
      for (let i = pts.length - 1; i >= 0; i--) {
        if (pts[i].temps < maintenant - 0.4) { cible = pts[i]; break; }
      }
      if (!cible) cible = pts[0];
    }
    allerA(cible.temps);
    const mes = mesureDepuisTemps(cible.temps);
    if (enCours) lancer(mes);
    else surlignerMesure(mes);
  }

  global.TEC = global.TEC || {};
  global.TEC.UIRepertoire = {
    init: init,
    arreter: arreter,
    rafraichir: rafraichir,
    afficher: afficher,
    lancer: function (n) { lancer(n); },
    estEnCours: function () { return enCours; },
    mode: function () { return modeLecture; },
    morceauId: function () { return morceau && morceau.id; },
    page: function () { return page; },
    tempo: function () { return tempoEffectif(); },
    setTempo: onTempoChange,
    allerABoucle: allerABoucle
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
