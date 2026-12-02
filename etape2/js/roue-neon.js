/**
 * roue-neon.js — Onglet / fenêtre « Roue néon »
 * ------------------------------------------------------------
 * La roue des quintes (12 majeurs à l’extérieur, 12 relatives mineures à l’intérieur,
 * palette du site) en néon sur fond presque noir.
 *
 *  - la case de l’accord en cours s’allume à pleine intensité et sa lumière déborde ;
 *    les autres restent à ~15 % ; allumage et extinction en fondu, grésillement optionnel ;
 *  - à chaque changement d’accord, un trait relie l’ancienne case à la nouvelle, dans la
 *    COULEUR DE LA TONALITÉ du parcours / du morceau : les liens dessinent des figures
 *    (cycle des quintes, triangles I-IV-V, rayons majeur ↔ relative mineure) ;
 *  - le trait suit le son : épaisseur et halo = volume, scintillement = note fausse,
 *    pulsation = attaque ; sans micro, valeur de base ;
 *  - persistance : les traits s’effacent lentement (réglage en secondes) ; un lien repris
 *    est plus lumineux.
 *
 * Source : état diffusé par Parcours / Répertoire (BroadcastChannel « tec-projection »,
 * lecture seule) ou tonalité manuelle. Micro : micro-analyse.js. Aucun envoi réseau.
 */
(function (global) {
  'use strict';

  const TEC = global.TEC = global.TEC || {};
  const NOM_CANAL = 'tec-projection';
  const STOCK = 'tec-roue-neon';
  const STOCK_AMBIANCE = 'tec-ambiance';
  const STOCK_JUSTESSE = 'tec-justesse';
  const NOMS = ['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const LUM_ETEINT = 0.15;
  const MAX_LIENS = 60;
  const clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };

  /* ---------- Fonctions pures (testables sous Node) ---------- */

  function indexQuinteDePc(pc) {
    const p = ((pc % 12) + 12) % 12;
    for (let i = 0; i < 12; i++) if ((7 * i) % 12 === p) return i;
    return 0;
  }

  /**
   * Case de la roue d’un accord : anneau 0 = majeurs (extérieur), 1 = mineurs (intérieur).
   * Une mineure se place sous sa relative majeure (même armure) : pc + 3.
   * Renvoie un numéro 0–23 (anneau * 12 + position sur la roue).
   */
  function caseDeAccord(pc, mineur) {
    return mineur ? 12 + indexQuinteDePc(pc + 3) : indexQuinteDePc(pc);
  }

  /** Angle central (radians, 0 = droite, sens horaire) de la position k de la roue. */
  function angleDePosition(k) {
    return (-90 + 30 * k) * Math.PI / 180;
  }

  /** Énergie d’un lien à l’instant t (ms) : décroît linéairement jusqu’à 0 en `persistMs`. */
  function energieLien(lien, t, persistMs) {
    return lien.e0 - (t - lien.t0) / Math.max(200, persistMs);
  }

  /**
   * Ajoute ou renforce le lien a ↔ b (non orienté). Un lien repris repart de son énergie
   * restante + 1, plafonnée à 3. Retourne le lien. `liens` est un tableau modifié sur place.
   */
  function ajouterLien(liens, a, b, t, persistMs, teinte) {
    if (a === b || a == null || b == null) return null;
    const cle = a < b ? a + '-' + b : b + '-' + a;
    let l = null;
    for (let i = 0; i < liens.length; i++) if (liens[i].cle === cle) { l = liens[i]; break; }
    if (l) {
      l.e0 = Math.min(3, Math.max(0, energieLien(l, t, persistMs)) + 1);
      l.t0 = t; l.n++; l.teinte = teinte; l.a = a; l.b = b;
    } else {
      l = { cle: cle, a: a, b: b, e0: 1, t0: t, n: 1, teinte: teinte, phase: Math.random() * 6.28 };
      liens.push(l);
    }
    if (liens.length > MAX_LIENS) {
      let pire = 0, eMin = 1e9;
      for (let i = 0; i < liens.length; i++) {
        const e = energieLien(liens[i], t, persistMs);
        if (liens[i] !== l && e < eMin) { eMin = e; pire = i; }
      }
      liens.splice(pire, 1);
    }
    return l;
  }

  const RoueNeon = {
    caseDeAccord: caseDeAccord, angleDePosition: angleDePosition,
    energieLien: energieLien, ajouterLien: ajouterLien, indexQuinteDePc: indexQuinteDePc
  };
  TEC.RoueNeon = RoueNeon;
  if (typeof document === 'undefined' || !document.getElementById('rn-scene')) {
    if (typeof module !== 'undefined' && module.exports) module.exports = RoueNeon;
    return;
  }

  /* ---------- Interface (navigateur uniquement) ---------- */

  const $ = function (s) { return document.querySelector(s); };
  const Couleurs = TEC.Couleurs, Th = TEC.Theorie, Amb = TEC.Ambiance;
  const embed = /[?&]embed=1/.test(location.search);
  const scene = $('#rn-scene');
  const canvas = $('#rn-canvas');
  const g = canvas.getContext('2d');
  const ui = $('#amb-ui');

  let sourceMode = 'suivre', suit = 'accord', persistS = 8, gresil = true, sensibilite = 50;
  let dernierEtat = null;
  let tonalite = { pc: 0, mineur: false };
  let accord = null;          /* { pc, mineur, symbole } ou null */
  let caseAvant = null;       /* case de l’accord précédent (pendant une lecture) */
  let enPause = false, microVoulu = false, ram = 0, tPrec = 0;
  let largeur = 0, hauteur = 0, geo = null;
  let timerUi = 0;
  const lum = new Array(24).fill(LUM_ETEINT);
  const allumeA = new Array(24).fill(-1e9);
  let liens = [];
  let pulsation = 0;

  const micro = TEC.MicroAnalyse.creer({
    onAttaque: function (force) { pulsation = Math.max(pulsation, force); },
    onRepli: function () {
      alerte('Entrée choisie indisponible, repli sur l’entrée par défaut.');
      $('#rn-entree').value = ''; sauver();
    }
  });
  const S = micro.S;

  /* ----- Préférences ----- */
  function charger() {
    try {
      let s = JSON.parse(localStorage.getItem(STOCK) || 'null');
      if (s) {
        if (typeof s.deviceId === 'string') micro.setDevice(s.deviceId);
        if (s.sensibilite >= 0 && s.sensibilite <= 100) sensibilite = s.sensibilite;
        if (typeof s.source === 'string') sourceMode = s.source;
        if (s.suit === 'tonalite' || s.suit === 'accord') suit = s.suit;
        if (s.persistance >= 1 && s.persistance <= 30) persistS = s.persistance;
        if (typeof s.gresil === 'boolean') gresil = s.gresil;
        return;
      }
      /* Première ouverture : on reprend l’entrée et la sensibilité de l’Ambiance, sinon de Justesse. */
      s = JSON.parse(localStorage.getItem(STOCK_AMBIANCE) || 'null');
      if (s) {
        if (typeof s.deviceId === 'string') micro.setDevice(s.deviceId);
        if (s.sensibilite >= 0 && s.sensibilite <= 100) sensibilite = s.sensibilite;
        if (s.suit === 'tonalite' || s.suit === 'accord') suit = s.suit;
        return;
      }
      s = JSON.parse(localStorage.getItem(STOCK_JUSTESSE) || 'null');
      if (s && typeof s.deviceId === 'string') micro.setDevice(s.deviceId);
    } catch (e) { /* stockage indisponible */ }
  }
  function sauver() {
    try {
      localStorage.setItem(STOCK, JSON.stringify({
        deviceId: micro.getDevice(), sensibilite: sensibilite, source: sourceMode, suit: suit,
        persistance: persistS, gresil: gresil
      }));
    } catch (e) { /* ignore */ }
  }
  function alerte(msg) {
    const el = $('#rn-alerte');
    el.textContent = msg || ''; el.hidden = !msg;
    majHauteurUi();
  }

  /* ----- Géométrie ----- */
  function dimensionner() {
    const r = scene.getBoundingClientRect();
    const echelle = Math.min(1, 1280 / Math.max(1, r.width));
    const w = Math.max(2, Math.round(r.width * echelle));
    const h = Math.max(2, Math.round(r.height * echelle));
    if (w === largeur && h === hauteur && geo) return;
    largeur = w; hauteur = h;
    canvas.width = w; canvas.height = h;
    const R = Math.min(w, h) * 0.46;
    geo = { cx: w / 2, cy: h / 2, R: R, chemins: [], centres: [] };
    const rayons = [[R * 0.64, R], [R * 0.30, R * 0.61]]; /* [intérieur, extérieur] par anneau */
    for (let ring = 0; ring < 2; ring++) {
      for (let k = 0; k < 12; k++) {
        const a = angleDePosition(k);
        const demi = (15 - (ring ? 1.4 : 1.2)) * Math.PI / 180;
        const r0 = rayons[ring][0], r1 = rayons[ring][1];
        const p = new Path2D();
        p.arc(geo.cx, geo.cy, r1, a - demi, a + demi);
        p.arc(geo.cx, geo.cy, r0, a + demi, a - demi, true);
        p.closePath();
        geo.chemins[ring * 12 + k] = p;
        const rm = (r0 + r1) / 2;
        geo.centres[ring * 12 + k] = { x: geo.cx + Math.cos(a) * rm, y: geo.cy + Math.sin(a) * rm, rm: rm, a: a };
      }
    }
  }

  function teinteCase(c) { return Couleurs.teinte(c % 12); }   /* palette de la roue du site */
  function nomCase(c) {
    const emp = Th.EMPLACEMENTS_ROUE[c % 12];
    const id = c < 12 ? emp.majeur : emp.mineur;
    const t = Th.getTonalite(id);
    const nom = Th.nomFr(t.tonique, true);
    return c < 12 ? nom : nom + ' m';
  }
  function teinteTonalite() {
    return Couleurs.teinte(indexQuinteDePc(tonalite.pc));
  }

  /* ----- Source : tonalité et accord ----- */
  function caseTonique() { return caseDeAccord(tonalite.pc, tonalite.mineur); }

  function changerAccord(nouveau, depuisLecture) {
    const c = nouveau ? caseDeAccord(nouveau.pc, nouveau.mineur) : null;
    if (c != null && caseAvant != null && c !== caseAvant) {
      ajouterLien(liens, caseAvant, c, performance.now(), persistS * 1000, teinteTonalite());
    }
    if (c != null) caseAvant = c;
    accord = nouveau;
    majEtat();
  }

  function recalculer() {
    if (sourceMode !== 'suivre') {
      const m = sourceMode.match(/^(maj|min)(\d+)$/);
      if (m) {
        const nv = { pc: +m[2], mineur: m[1] === 'min' };
        if (nv.pc !== tonalite.pc || nv.mineur !== tonalite.mineur || !accord) {
          tonalite = nv;
          caseAvant = null; /* changement de tonalité manuel : pas de lien parasite */
          accord = { pc: nv.pc, mineur: nv.mineur, symbole: '' };
          caseAvant = caseDeAccord(nv.pc, nv.mineur);
        }
      }
    }
    majEtat();
  }

  function surEtat(d) {
    dernierEtat = d;
    if (sourceMode !== 'suivre') return;
    const joue = d.enCours && d.mode !== 'attente';
    if (!joue) {
      /* Lecture arrêtée : on éteint, et le prochain accord ne sera pas relié à l’ancien. */
      caseAvant = null; accord = null; majEtat(); return;
    }
    const t = Amb.tonaliteDepuisEtat(d, Th);
    if (t) tonalite = t;
    const a = Amb.accordDepuisEtat(d, Couleurs, Th);
    if (a) {
      a.symbole = (d.accord && (d.accord.symboleReel || d.accord.symbole)) || '';
      changerAccord(a, true);
    } else majEtat();
  }

  function caseAllumee() {
    if (suit === 'tonalite') {
      if (sourceMode === 'suivre' && !(dernierEtat && dernierEtat.enCours && dernierEtat.mode !== 'attente')) return null;
      return caseTonique();
    }
    return accord ? caseDeAccord(accord.pc, accord.mineur) : null;
  }

  function majEtat(note) {
    const parts = [];
    if (sourceMode === 'suivre') {
      if (dernierEtat && dernierEtat.enCours && dernierEtat.mode !== 'attente') {
        parts.push('Lecture : ' + (dernierEtat.mode === 'morceau' ? (dernierEtat.titre || 'morceau') : 'parcours'));
        parts.push('tonalité ' + NOMS[tonalite.pc] + (tonalite.mineur ? ' mineur' : ' majeur'));
        if (accord) parts.push('accord ' + NOMS[accord.pc] + (accord.mineur ? ' m' : ''));
      } else parts.push('En attente de la lecture');
    } else {
      parts.push('Tonalité manuelle ' + NOMS[tonalite.pc] + (tonalite.mineur ? ' mineur' : ' majeur') + ' (cliquer un pétale)');
    }
    if (note) parts.push(note);
    $('#rn-etat').textContent = parts.join(' · ');
    $('#rn-attente').classList.toggle('cache', !!caseAllumee() || liens.length > 0);
  }

  /* ----- Canal (réception seule) ----- */
  function ouvrirCanal() {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      const canal = new BroadcastChannel(NOM_CANAL);
      canal.onmessage = function (ev) {
        const d = ev.data || {};
        if (d.type === 'etat') surEtat(d);
      };
      canal.postMessage({ type: 'demande' });
    } catch (e) { /* le mode manuel reste utilisable */ }
  }

  /* ----- Dessin ----- */
  function hsla(h, s, l, a) { return 'hsla(' + (Math.round(h) % 360) + ',' + s + '%,' + l + '%,' + clamp(a, 0, 1).toFixed(3) + ')'; }

  function dessiner(t, dt) {
    dimensionner();
    const W = largeur, H = hauteur, m = Math.min(W, H);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = hsla(teinteTonalite(), 35, 3.5, 1);
    g.fillRect(0, 0, W, H);

    /* Intensités animées */
    const allumee = caseAllumee();
    for (let c = 0; c < 24; c++) {
      const cible = c === allumee ? 1 : LUM_ETEINT;
      const tau = cible > lum[c] ? 0.07 : 0.3;
      if (cible === 1 && lum[c] < 0.3 && allumeA[c] < t - 1000) allumeA[c] = t;
      lum[c] += (cible - lum[c]) * (1 - Math.exp(-dt / tau));
    }
    pulsation *= Math.exp(-dt * 4);

    g.globalCompositeOperation = 'lighter';

    /* Lumière qui déborde de la case allumée */
    for (let c = 0; c < 24; c++) {
      const v = (lum[c] - LUM_ETEINT) / (1 - LUM_ETEINT);
      if (v < 0.03) continue;
      const p = geo.centres[c], h = teinteCase(c);
      const r = geo.R * (0.95 + 0.25 * v);
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      gr.addColorStop(0, hsla(h, 95, 55, 0.34 * v));
      gr.addColorStop(0.5, hsla(h, 95, 50, 0.12 * v));
      gr.addColorStop(1, hsla(h, 95, 50, 0));
      g.fillStyle = gr;
      g.fillRect(geo.cx - geo.R * 1.4, geo.cy - geo.R * 1.4, geo.R * 2.8, geo.R * 2.8);
    }

    /* Pétales */
    g.lineJoin = 'round';
    for (let c = 0; c < 24; c++) {
      let v = lum[c];
      if (gresil && c === allumee && t - allumeA[c] < 450) {
        /* grésillement : quelques extinctions brèves à l’allumage */
        const q = (t - allumeA[c]) / 450;
        if (Math.random() < 0.45 * (1 - q)) v *= 0.25 + 0.4 * Math.random();
      }
      const h = teinteCase(c), min = c >= 12;
      const l = (min ? 52 : 58) + 12 * v;
      g.fillStyle = hsla(h, 90, l, 0.03 + 0.30 * v * v);
      g.fill(geo.chemins[c]);
      if (v > 0.35) {
        g.strokeStyle = hsla(h, 95, l, 0.10 * v);
        g.lineWidth = m * 0.016;
        g.stroke(geo.chemins[c]);
        g.strokeStyle = hsla(h, 95, l, 0.24 * v);
        g.lineWidth = m * 0.007;
        g.stroke(geo.chemins[c]);
      }
      g.strokeStyle = hsla(h, 95, l + 8 * v, 0.28 + 0.72 * v);
      g.lineWidth = Math.max(1.2, m * (0.0028 + 0.0025 * v));
      g.stroke(geo.chemins[c]);
    }

    /* Noms des cases */
    g.globalCompositeOperation = 'source-over';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let c = 0; c < 24; c++) {
      const p = geo.centres[c], h = teinteCase(c), v = lum[c];
      g.font = (c < 12 ? '600 ' : '500 ') + Math.round(m * (c < 12 ? 0.034 : 0.027)) + 'px "Segoe UI", system-ui, sans-serif';
      g.fillStyle = hsla(h, 70, 78 + 14 * v, 0.35 + 0.65 * v);
      g.fillText(nomCase(c), p.x, p.y);
    }

    /* Liens lumineux (traces persistantes) */
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    const persistMs = persistS * 1000;
    const nv = micro.actif() ? S.niveau : 0.35;       /* sans micro : valeur de base */
    const f = 0.6 + 1.1 * nv + 0.9 * pulsation;
    const baseLw = Math.max(1.5, m * 0.0045);
    liens = liens.filter(function (l) { return energieLien(l, t, persistMs) > 0; });
    for (let i = 0; i < liens.length; i++) {
      const l = liens[i];
      const e = energieLien(l, t, persistMs);
      const vis = Math.pow(clamp(e, 0, 1), 1.2);
      const surplus = clamp(e - 1, 0, 2);               /* lien repris : plus brillant, plus épais */
      let a = clamp(vis * (0.8 + 0.25 * surplus), 0, 1.2);
      if (S.faux > 0.05 && micro.actif()) {
        const scint = 0.5 + 0.5 * Math.sin(t / 21 + l.phase * 5) * Math.sin(t / 47 + l.phase);
        a *= 1 - S.faux * 0.65 * (1 - scint);
      }
      const p0 = geo.centres[l.a], p1 = geo.centres[l.b];
      const w = baseLw * f * (0.8 + 0.35 * surplus) * (0.6 + 0.4 * vis);
      g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y);
      g.strokeStyle = hsla(l.teinte, 95, 60, 0.10 * a); g.lineWidth = w * 6.5; g.stroke();
      g.strokeStyle = hsla(l.teinte, 95, 62, 0.24 * a); g.lineWidth = w * 3; g.stroke();
      g.strokeStyle = hsla(l.teinte, 80, 82, 0.95 * a); g.lineWidth = w; g.stroke();
    }

    /* Moyeu : accord en cours */
    g.globalCompositeOperation = 'source-over';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const hT = teinteTonalite();
    g.fillStyle = hsla(hT, 60, 70, 0.8);
    g.font = '600 ' + Math.round(m * 0.05) + 'px "Segoe UI", system-ui, sans-serif';
    g.fillText(accord && accord.symbole ? accord.symbole : (accord ? NOMS[accord.pc] + (accord.mineur ? ' m' : '') : ''), geo.cx, geo.cy - m * 0.012);
    g.fillStyle = hsla(hT, 40, 70, 0.5);
    g.font = Math.round(m * 0.022) + 'px "Segoe UI", system-ui, sans-serif';
    g.fillText(NOMS[tonalite.pc] + (tonalite.mineur ? ' mineur' : ' majeur'), geo.cx, geo.cy + m * 0.04);
  }

  function image(t) {
    ram = requestAnimationFrame(image);
    const dt = tPrec ? Math.min(0.05, (t - tPrec) / 1000) : 0.016;
    tPrec = t;
    try {
      micro.setSensibilite(sensibilite);
      micro.analyser(t, dt);
      dessiner(t, dt);
      if (micro.actif() && S.note && S.niveau > 0.02) {
        const c = Math.round(S.note.cents);
        majEtat(NOMS[S.note.pc] + ' ' + (c > 0 ? '+' : '') + c + ' ¢');
      }
    } catch (err) { console.error(err); }
  }
  function lancerBoucle() { if (!ram && !enPause) { tPrec = 0; ram = requestAnimationFrame(image); } }
  function stopperBoucle() { if (ram) cancelAnimationFrame(ram); ram = 0; }

  /* ----- Micro, commandes ----- */
  function remplirEntrees() {
    return micro.lister().then(function (liste) {
      const sel = $('#rn-entree');
      sel.innerHTML = '';
      const o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Entrée par défaut'; sel.appendChild(o0);
      liste.forEach(function (d) {
        const o = document.createElement('option'); o.value = d.id; o.textContent = d.label; sel.appendChild(o);
      });
      const cur = micro.getDevice();
      if (cur && liste.some(function (d) { return d.id === cur; })) sel.value = cur;
      else { sel.value = ''; if (cur) { micro.setDevice(''); sauver(); } }
    });
  }
  function demarrerMicro() {
    return micro.demarrer().then(function () {
      microVoulu = true; alerte('');
      const b = $('#rn-micro'); b.textContent = 'Arrêter le micro'; b.setAttribute('aria-pressed', 'true');
      remplirEntrees();
      lancerBoucle();
    }).catch(function (err) {
      alerte(/indisponible/.test(String(err && err.message)) ?
        'Micro indisponible : ouvrez la page en https (ou http://localhost) dans Chrome ou Edge.' :
        'Accès au micro refusé ou impossible (' + (err && err.name || err) + '). Autorisez le micro pour ce site.');
      throw err;
    });
  }
  function arreterMicro(garder) {
    micro.arreter();
    if (!garder) microVoulu = false;
    const b = $('#rn-micro'); b.textContent = 'Démarrer le micro'; b.setAttribute('aria-pressed', 'false');
  }

  function pleinEcran() {
    const el = document.documentElement;
    if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); }
    else if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
  }
  function montrerUi() {
    document.body.classList.remove('ui-cachee');
    window.clearTimeout(timerUi);
    if (embed && !document.fullscreenElement) return;
    timerUi = window.setTimeout(function () {
      if (ui.contains(document.activeElement) && document.activeElement.tagName === 'SELECT') return;
      document.body.classList.add('ui-cachee');
    }, 4500);
  }
  function majHauteurUi() {
    if (!embed || document.fullscreenElement) { document.documentElement.style.setProperty('--amb-ui-h', '0px'); return; }
    document.documentElement.style.setProperty('--amb-ui-h', ui.offsetHeight + 'px');
  }

  function mettreEnPause() {
    if (enPause) return;
    enPause = true; stopperBoucle();
    if (micro.actif()) arreterMicro(true);
  }
  function reprendre() {
    if (!enPause) return;
    enPause = false;
    if (microVoulu) demarrerMicro().catch(function () {}); else lancerBoucle();
  }

  function caseSousPointeur(ev) {
    const r = canvas.getBoundingClientRect();
    const x = (ev.clientX - r.left) * (largeur / r.width), y = (ev.clientY - r.top) * (hauteur / r.height);
    for (let c = 0; c < 24; c++) if (g.isPointInPath(geo.chemins[c], x, y)) return c;
    return null;
  }

  function init() {
    charger();
    const sel = $('#rn-source');
    [['maj', 'majeure'], ['min', 'mineure']].forEach(function (grp) {
      const og = document.createElement('optgroup'); og.label = 'Tonalités ' + grp[1] + 's';
      for (let k = 0; k < 12; k++) {
        const pc = (7 * k) % 12;
        const o = document.createElement('option'); o.value = grp[0] + pc;
        o.textContent = NOMS[pc] + ' ' + (grp[0] === 'maj' ? 'majeur' : 'mineur');
        og.appendChild(o);
      }
      sel.appendChild(og);
    });
    sel.value = sourceMode;
    if (sel.value !== sourceMode) { sourceMode = 'suivre'; sel.value = 'suivre'; }
    $('#rn-suit').value = suit;
    $('#rn-sens').value = String(sensibilite);
    $('#rn-persist').value = String(persistS);
    $('#rn-persist-val').textContent = persistS + ' s';
    $('#rn-gresil').checked = gresil;

    $('#rn-micro').addEventListener('click', function () {
      if (micro.actif()) arreterMicro(false); else demarrerMicro().catch(function () {});
    });
    $('#rn-entree').addEventListener('change', function (ev) {
      micro.setDevice(ev.target.value); sauver();
      if (micro.actif()) { micro.arreter(); demarrerMicro().catch(function () {}); }
    });
    $('#rn-sens').addEventListener('input', function (ev) { sensibilite = +ev.target.value; sauver(); });
    sel.addEventListener('change', function (ev) {
      sourceMode = ev.target.value; sauver();
      if (sourceMode === 'suivre') { caseAvant = null; accord = null; if (dernierEtat) surEtat(dernierEtat); else majEtat(); }
      else recalculer();
    });
    $('#rn-suit').addEventListener('change', function (ev) { suit = ev.target.value; sauver(); majEtat(); });
    $('#rn-persist').addEventListener('input', function (ev) {
      persistS = +ev.target.value; $('#rn-persist-val').textContent = persistS + ' s'; sauver();
    });
    $('#rn-gresil').addEventListener('change', function (ev) { gresil = ev.target.checked; sauver(); });
    $('#rn-plein').addEventListener('click', pleinEcran);
    canvas.addEventListener('click', function (ev) {
      if (sourceMode === 'suivre' || !geo) return;
      const c = caseSousPointeur(ev);
      if (c == null) return;
      const pos = c % 12;
      const pc = c < 12 ? (7 * pos) % 12 : (7 * pos + 9) % 12;
      changerAccord({ pc: pc, mineur: c >= 12, symbole: '' }, false);
    });
    document.addEventListener('keydown', function (ev) {
      const tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
      const k = ev.key.toLowerCase();
      if (k === 'f') { ev.preventDefault(); pleinEcran(); }
      else if (k === 'm') { ev.preventDefault(); $('#rn-micro').click(); }
      else if (k === 'x') { ev.preventDefault(); liens = []; }
      else if (k === 'c') { ev.preventDefault(); document.body.classList.toggle('ui-cachee'); window.clearTimeout(timerUi); }
    });
    ['mousemove', 'pointerdown', 'touchstart'].forEach(function (n) { document.addEventListener(n, montrerUi, { passive: true }); });
    document.addEventListener('fullscreenchange', function () {
      if (embed) document.documentElement.classList.toggle('amb-embed', !document.fullscreenElement);
      majHauteurUi(); montrerUi();
    });
    window.addEventListener('resize', majHauteurUi);
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
      navigator.mediaDevices.addEventListener('devicechange', function () { remplirEntrees(); });
    }
    window.addEventListener('message', function (ev) {
      if (ev.origin !== location.origin || ev.source !== window.parent) return;
      const d = ev.data || {};
      if (d.tec !== 'roue-neon') return;
      if (d.action === 'pause') mettreEnPause(); else if (d.action === 'reprendre') reprendre();
    });

    remplirEntrees();
    ouvrirCanal();
    recalculer();
    dimensionner();
    lancerBoucle();
    majHauteurUi();
    montrerUi();
    if (!TEC.UIJustesse || !TEC.UIJustesse.detecterHauteur) alerte('Détection de hauteur indisponible (justesse.js non chargé).');
    TEC.RoueNeonUI = {
      etat: function () {
        return {
          micro: micro.actif(), niveau: S.niveau, faux: S.faux, tonalite: tonalite, accord: accord,
          allumee: caseAllumee(), liens: liens.length, enPause: enPause, source: sourceMode, suit: suit,
          lum: lum.slice(), persistance: persistS,
          vis: liens.map(function (l) { return { cle: l.cle, n: l.n, e: +energieLien(l, performance.now(), persistS * 1000).toFixed(2) }; })
        };
      },
      pause: mettreEnPause, reprendre: reprendre
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
