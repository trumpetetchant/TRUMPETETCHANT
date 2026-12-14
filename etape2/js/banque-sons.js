/**
 * banque-sons.js — Banque d'instruments (échantillons General MIDI, FluidR3_GM, CC BY 3.0).
 * Fichiers etape2/sons/<id>.bin (voir tools/construire-banque.js et sons/LICENCE.md).
 * Chargement à la demande, décodage une fois (AudioBuffer), lecture par AudioBufferSourceNode
 * (playbackRate pour les notes absentes de l'échantillonnage), enveloppe courte.
 * Utilisable dans le navigateur (TEC.Banque) et sous Node (analyse du format, tests).
 */
(function (global) {
  'use strict';

  const VERSION = 'e26sons1';
  const STOCK = 'tec-instruments';

  /* mode : 'accord' = toutes les notes de l'accord ; 'basse' = fondamentale seule, repliée dans [lo, hi] (MIDI). */
  const CATALOGUE = [
    { id: 'synthe', nom: 'Synthé d’origine (léger)', melodie: true, backtrack: true, mode: 'accord' },
    { id: 'trumpet', nom: 'Trompette (GM 56)', prog: 56, melodie: true, famille: 'cuivre', soutenu: true, rel: 0.1 },
    { id: 'cornet', nom: 'Cornet (≈ trompette, adouci)', base: 'trumpet', melodie: true, filtre: 3000, gain: 0.95 },
    { id: 'trombone', nom: 'Trombone (GM 57)', prog: 57, melodie: true, backtrack: true, mode: 'basse', lo: 40, hi: 60, soutenu: true, rel: 0.12 },
    { id: 'tuba', nom: 'Tuba (GM 58)', prog: 58, backtrack: true, mode: 'basse', lo: 31, hi: 50, soutenu: true, rel: 0.14 },
    { id: 'baritone_sax', nom: 'Sax baryton (GM 67)', prog: 67, melodie: true, backtrack: true, mode: 'basse', lo: 38, hi: 57, soutenu: true, rel: 0.12 },
    { id: 'acoustic_bass', nom: 'Basse acoustique (GM 32)', prog: 32, backtrack: true, mode: 'basse', lo: 33, hi: 52, soutenu: false, rel: 0.18 },
    { id: 'electric_bass_finger', nom: 'Basse électrique (GM 33)', prog: 33, backtrack: true, mode: 'basse', lo: 33, hi: 52, soutenu: false, rel: 0.15 },
    { id: 'french_horn', nom: 'Cor (GM 60)', prog: 60, melodie: true, backtrack: true, mode: 'accord', soutenu: true, rel: 0.14 },
    { id: 'alto_sax', nom: 'Sax alto (GM 65)', prog: 65, melodie: true, soutenu: true, rel: 0.1 },
    { id: 'tenor_sax', nom: 'Sax ténor (GM 66)', prog: 66, melodie: true, soutenu: true, rel: 0.1 },
    { id: 'acoustic_grand_piano', nom: 'Piano (GM 0)', prog: 0, melodie: true, backtrack: true, mode: 'accord', soutenu: false, rel: 0.3 },
    { id: 'string_ensemble_1', nom: 'Cordes (GM 48)', prog: 48, backtrack: true, mode: 'accord', soutenu: true, rel: 0.25 },
    { id: 'vibraphone', nom: 'Vibraphone (GM 11)', prog: 11, melodie: true, soutenu: false, rel: 0.4 }
  ];
  const PAR_ID = {};
  CATALOGUE.forEach(function (c) { PAR_ID[c.id] = c; });

  /* Programme GM → instrument hébergé le plus proche (null = synthé). */
  function instrumentPourProgramme(p) {
    if (p == null) return null;
    if (p <= 7) return 'acoustic_grand_piano';
    if (p >= 8 && p <= 15) return 'vibraphone';
    if (p >= 32 && p <= 33) return p === 32 ? 'acoustic_bass' : 'electric_bass_finger';
    if (p >= 34 && p <= 39) return 'electric_bass_finger';
    if (p >= 40 && p <= 55) return 'string_ensemble_1';
    if (p === 56 || p === 59 || (p >= 61 && p <= 63)) return 'trumpet';
    if (p === 57) return 'trombone';
    if (p === 58) return 'tuba';
    if (p === 60) return 'french_horn';
    if (p === 65) return 'alto_sax';
    if (p === 66) return 'tenor_sax';
    if (p === 64 || p === 67) return p === 67 ? 'baritone_sax' : 'alto_sax';
    return null;
  }

  let liaison = { contexte: null, base: '' };
  const donnees = {};          // id → { meta, tampons: [{midi, buf}] }
  const promesses = {};
  const abonnes = [];
  let etat = { total: 0, fait: 0, erreurs: 0 };
  let choix = { melodie: 'trumpet', backtrack: 'baritone_sax' };

  function lireChoix() {
    try {
      const j = JSON.parse(global.localStorage.getItem(STOCK));
      if (j && PAR_ID[j.melodie] && PAR_ID[j.melodie].melodie) choix.melodie = j.melodie;
      if (j && PAR_ID[j.backtrack] && PAR_ID[j.backtrack].backtrack) choix.backtrack = j.backtrack;
    } catch (e) { /* ignore */ }
  }
  function ecrireChoix() {
    try { global.localStorage.setItem(STOCK, JSON.stringify(choix)); } catch (e) { /* ignore */ }
  }
  lireChoix();

  function notifier() { abonnes.slice().forEach(function (f) { try { f(etat); } catch (e) { /* ignore */ } }); }

  function baseDe(id) { const c = PAR_ID[id]; return c && c.base ? c.base : id; }

  /** Découpe un fichier .bin : { meta, blocs:[{midi, octets}] } */
  function analyserBin(buf) {
    const u8 = new Uint8Array(buf);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (String.fromCharCode(u8[0], u8[1], u8[2], u8[3]) !== 'TECB') throw new Error('format de banque inconnu');
    const n = dv.getUint32(4);
    let txt = '';
    for (let i = 0; i < n; i++) txt += String.fromCharCode(u8[8 + i]);
    const meta = JSON.parse(decodeURIComponent(escape(txt)));
    const debut = 8 + n;
    const blocs = meta.notes.map(function (x) {
      return { midi: x[0], octets: u8.slice(debut + x[1], debut + x[1] + x[2]) };
    });
    return { meta: meta, blocs: blocs };
  }

  function url(id) {
    const base = liaison.base || (typeof document !== 'undefined' ? document.baseURI : '');
    return new URL('sons/' + id + '.bin?v=' + VERSION, base).href;
  }

  function charger(id) {
    id = baseDe(id);
    if (id === 'synthe' || !PAR_ID[id]) return Promise.resolve(false);
    if (donnees[id]) return Promise.resolve(true);
    if (promesses[id]) return promesses[id];
    if (!liaison.contexte) return Promise.resolve(false);
    etat.total += 1;
    notifier();
    promesses[id] = fetch(url(id)).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    }).then(function (buf) {
      const a = analyserBin(buf);
      const ctx = liaison.contexte();
      return Promise.all(a.blocs.map(function (b) {
        return new Promise(function (ok, ko) {
          const ab = b.octets.buffer.slice(b.octets.byteOffset, b.octets.byteOffset + b.octets.byteLength);
          const p = ctx.decodeAudioData(ab, ok, ko);
          if (p && p.catch) p.catch(ko);
        }).then(function (tampon) { return { midi: b.midi, buf: tampon }; });
      })).then(function (tampons) {
        tampons.sort(function (x, y) { return x.midi - y.midi; });
        donnees[id] = { meta: a.meta, tampons: tampons };
        etat.fait += 1;
        notifier();
        return true;
      });
    }).catch(function (e) {
      etat.erreurs += 1;
      etat.fait += 1;
      delete promesses[id];
      if (global.console) console.warn('[Banque] ' + id + ' : ' + (e && e.message));
      notifier();
      return false;
    });
    return promesses[id];
  }

  function prete(id) { return !!donnees[baseDe(id)]; }

  function plusProche(d, midi) {
    let best = d.tampons[0];
    for (let i = 1; i < d.tampons.length; i++) {
      if (Math.abs(d.tampons[i].midi - midi) < Math.abs(best.midi - midi)) best = d.tampons[i];
    }
    return best;
  }

  function midiDeFreq(f) { return Math.round(69 + 12 * Math.log(f / 440) / Math.LN2); }

  /**
   * Programme une note échantillonnée. Retourne la liste des sources créées (ou null si l'instrument n'est pas prêt).
   * @param {{ctx:AudioContext, dest:AudioNode, id:string, midi:number, quand:number, duree:number, amp:number}} o
   */
  function jouer(o) {
    const cat = PAR_ID[o.id];
    const d = donnees[baseDe(o.id)];
    if (!cat || !d) return null;
    const c = o.ctx;
    const ech = plusProche(d, o.midi);
    const rate = Math.pow(2, (o.midi - ech.midi) / 12);
    const src = c.createBufferSource();
    src.buffer = ech.buf;
    src.playbackRate.value = rate;
    const b = d.meta.boucle;
    const soutenu = !!b && (PAR_ID[baseDe(o.id)].soutenu !== false);
    const rel = (PAR_ID[baseDe(o.id)] || cat).rel || 0.12;
    const total = o.duree + rel;
    const dureeEch = (ech.buf.duration - 0.35) / rate;
    if (soutenu && total > dureeEch) {
      src.loop = true; src.loopStart = b[0]; src.loopEnd = b[1];
    }
    const g = c.createGain();
    const pic = Math.max(0.0001, o.amp * (cat.gain || 1));
    const att = 0.012;
    g.gain.setValueAtTime(0.0001, o.quand);
    g.gain.linearRampToValueAtTime(pic, o.quand + att);
    const finNote = o.quand + Math.max(att + 0.01, o.duree);
    g.gain.setValueAtTime(pic, finNote);
    g.gain.linearRampToValueAtTime(0.0001, finNote + rel);
    let sortie = g;
    src.connect(g);
    if (cat.filtre) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = cat.filtre; f.Q.value = 0.5;
      g.connect(f);
      sortie = f;
    }
    sortie.connect(o.dest);
    src.start(o.quand);
    src.stop(finNote + rel + 0.02);
    src._debut = o.quand;
    return [src];
  }

  /** Replie la fondamentale la plus grave d'une liste de fréquences dans [lo, hi]. */
  function noteBasse(freqs, lo, hi) {
    let m = Infinity;
    freqs.forEach(function (f) { m = Math.min(m, midiDeFreq(f)); });
    if (!isFinite(m)) return null;
    while (m > hi) m -= 12;
    while (m < lo) m += 12;
    return m;
  }

  const Banque = {
    VERSION: VERSION,
    CATALOGUE: CATALOGUE,
    info: function (id) { return PAR_ID[id] || null; },
    instrumentPourProgramme: instrumentPourProgramme,
    lier: function (opts) { liaison.contexte = opts.contexte; if (opts.base) liaison.base = opts.base; },
    charger: charger,
    prete: prete,
    jouer: jouer,
    midiDeFreq: midiDeFreq,
    noteBasse: noteBasse,
    analyserBin: analyserBin,
    etat: function () { return { total: etat.total, fait: etat.fait, erreurs: etat.erreurs }; },
    surEtat: function (f) { abonnes.push(f); },
    choix: function () { return { melodie: choix.melodie, backtrack: choix.backtrack }; },
    relire: lireChoix,
    choisir: function (role, id) {
      if (!PAR_ID[id] || !PAR_ID[id][role]) return false;
      choix[role] = id;
      ecrireChoix();
      return true;
    },
    /** Précharge les instruments du choix courant (+ basse acoustique pour l'option Basse). */
    precharger: function () {
      const ids = [choix.melodie, choix.backtrack, 'acoustic_bass'];
      return Promise.all(ids.map(charger));
    },
    /** Attente bornée (jamais bloquante) : résout quand le choix courant est chargé ou après `ms`. */
    attendre: function (ms) {
      const p = Banque.precharger();
      return Promise.race([p, new Promise(function (ok) { setTimeout(ok, ms || 4000); })]);
    },
    _donnees: donnees
  };

  global.TEC = global.TEC || {};
  global.TEC.Banque = Banque;
  if (typeof module !== 'undefined' && module.exports) module.exports = Banque;
})(typeof globalThis !== 'undefined' ? globalThis : this);
