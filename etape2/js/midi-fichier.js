/**
 * midi-fichier.js — Lecture d’un fichier MIDI standard (SMF type 0/1) dans le navigateur et sous Node.
 * Page de test TRU-25 : aucune dépendance. Ne modifie pas le moteur audio existant.
 */
(function (global) {
  'use strict';

  const GM = ['Piano','Piano brillant','Piano électrique','Honky-tonk','Piano électrique 1','Piano électrique 2','Clavecin','Clavinet',
    'Célesta','Glockenspiel','Boîte à musique','Vibraphone','Marimba','Xylophone','Cloches tubulaires','Dulcimer',
    'Orgue','Orgue percussif','Orgue rock','Orgue d’église','Harmonium','Accordéon','Harmonica','Bandoneon',
    'Guitare classique','Guitare folk','Guitare jazz','Guitare claire','Guitare étouffée','Guitare saturée','Guitare distordue','Harmoniques',
    'Basse acoustique','Basse doigt','Basse médiator','Basse fretless','Basse slap 1','Basse slap 2','Basse synthé 1','Basse synthé 2',
    'Violon','Alto','Violoncelle','Contrebasse','Cordes tremolo','Cordes pizzicato','Harpe','Timbales',
    'Cordes 1','Cordes 2','Cordes synthé 1','Cordes synthé 2','Chœur Aah','Voix Ooh','Voix synthé','Coup d’orchestre',
    'Trompette','Trombone','Tuba','Trompette bouchée','Cor','Section de cuivres','Cuivres synthé 1','Cuivres synthé 2',
    'Sax soprano','Sax alto','Sax ténor','Sax baryton','Hautbois','Cor anglais','Basson','Clarinette',
    'Piccolo','Flûte','Flûte à bec','Flûte de pan','Bouteille','Shakuhachi','Sifflet','Ocarina',
    'Lead carré','Lead dent de scie','Lead calliope','Lead chiff','Lead charang','Lead voix','Lead quintes','Lead basse+lead',
    'Pad new age','Pad chaud','Pad polysynthé','Pad chœur','Pad archet','Pad métallique','Pad halo','Pad balayage',
    'FX pluie','FX bande-son','FX cristal','FX atmosphère','FX brillance','FX gobelins','FX échos','FX science-fiction',
    'Sitar','Banjo','Shamisen','Koto','Kalimba','Cornemuse','Viole','Shanai',
    'Clochette','Agogo','Steel drum','Woodblock','Taiko','Tom mélodique','Cymbale synthé','Cloche inversée',
    'Frette','Souffle','Rivage','Oiseau','Téléphone','Hélicoptère','Applaudissements','Coup de feu'];

  function nomProgramme(p, batterie) {
    if (batterie) return 'Batterie (canal 10)';
    return (GM[p] || ('programme ' + p)) + ' (prog ' + p + ')';
  }

  function lire(buf) {
    const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    let p = 0;
    function u8() { return b[p++]; }
    function u16() { const v = (b[p] << 8) | b[p + 1]; p += 2; return v; }
    function u32() { const v = ((b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]) >>> 0; p += 4; return v; }
    function str(n) { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(b[p++]); try { return decodeURIComponent(escape(s)); } catch (e) { return s; } }
    function vlq() { let v = 0, c; do { c = u8(); v = (v << 7) | (c & 0x7f); } while (c & 0x80); return v; }
    if (str(4) !== 'MThd') throw new Error('Ce fichier n’est pas un MIDI standard.');
    const hlen = u32();
    const format = u16();
    const ntr = u16();
    const division = u16();
    p += hlen - 6;
    if (division & 0x8000) throw new Error('Division SMPTE non prise en charge.');
    const ppq = division;
    const tracks = [];
    for (let t = 0; t < ntr && p < b.length; t++) {
      if (str(4) !== 'MTrk') break;
      const len = u32();
      const end = p + len;
      let tick = 0;
      let running = 0;
      const ev = [];
      while (p < end) {
        tick += vlq();
        let st = b[p];
        if (st & 0x80) { p++; if (st < 0xf0) running = st; }
        else st = running;
        if (st === 0xff) {
          const type = u8();
          const l = vlq();
          const data = b.subarray(p, p + l);
          p += l;
          const meta = { tick: tick, meta: type };
          if (type === 0x03) meta.trackName = decodeText(data);
          else if (type === 0x01) meta.text = decodeText(data);
          else if (type === 0x05) meta.lyrics = decodeText(data);
          else if (type === 0x02) meta.copyright = decodeText(data);
          else if (type === 0x51) meta.tempo = (data[0] << 16) | (data[1] << 8) | data[2];
          else if (type === 0x58) { meta.num = data[0]; meta.den = 1 << data[1]; }
          else if (type === 0x59) { meta.sf = data[0] > 127 ? data[0] - 256 : data[0]; meta.minor = data[1] === 1; }
          ev.push(meta);
        } else if (st === 0xf0 || st === 0xf7) {
          const l = vlq();
          p += l;
        } else {
          const kind = st >> 4;
          const ch = st & 0x0f;
          const d1 = u8();
          const two = !(kind === 0xc || kind === 0xd);
          const d2 = two ? u8() : 0;
          ev.push({ tick: tick, status: kind, channel: ch, d1: d1, d2: d2 });
        }
      }
      p = end;
      tracks.push(ev);
    }
    return construire(format, ppq, tracks);
  }

  function decodeText(data) {
    let s = '';
    for (let i = 0; i < data.length; i++) s += String.fromCharCode(data[i]);
    try { return decodeURIComponent(escape(s)); } catch (e) { return s; }
  }

  const MAJ = ['Cb','Gb','Db','Ab','Eb','Bb','F','C','G','D','A','E','B','F#','C#'];
  const MIN = ['Ab','Eb','Bb','F','C','G','D','A','E','B','F#','C#','G#','D#','A#'];
  function nomTonalite(sf, minor) {
    const i = sf + 7;
    const base = minor ? MIN[i] : MAJ[i];
    if (!base) return (minor ? 'mineur' : 'majeur') + ' (' + sf + ')';
    return base + (minor ? 'm' : '');
  }

  function construire(format, ppq, raw) {
    const tempos = [];
    const signatures = [];
    const tonalites = [];
    const textes = [];
    raw.forEach(function (ev, ti) {
      ev.forEach(function (e) {
        if (e.tempo) tempos.push({ tick: e.tick, us: e.tempo, bpm: 60000000 / e.tempo });
        if (e.num) signatures.push({ tick: e.tick, num: e.num, den: e.den });
        if (e.sf != null) tonalites.push({ tick: e.tick, sf: e.sf, minor: e.minor, nom: nomTonalite(e.sf, e.minor) });
        if (e.text != null || e.lyrics != null) textes.push({ tick: e.tick, piste: ti, texte: e.lyrics != null ? e.lyrics : e.text, lyrics: e.lyrics != null });
      });
    });
    tempos.sort(function (a, b) { return a.tick - b.tick; });
    if (!tempos.length || tempos[0].tick > 0) tempos.unshift({ tick: 0, us: 500000, bpm: 120 });
    // collapse duplicate ticks
    const tmap = [];
    tempos.forEach(function (t) {
      if (tmap.length && tmap[tmap.length - 1].tick === t.tick) tmap[tmap.length - 1] = t;
      else tmap.push(t);
    });
    function secondes(tick) {
      let sec = 0;
      for (let i = 0; i < tmap.length; i++) {
        const a = tmap[i];
        const b = tmap[i + 1];
        const fin = b ? Math.min(tick, b.tick) : tick;
        if (fin > a.tick) sec += (fin - a.tick) * (a.us / 1e6) / ppq;
        if (!b || tick <= b.tick) break;
      }
      return sec;
    }

    const pistes = raw.map(function (ev, ti) {
      let nom = '';
      const progs = {};
      const canaux = {};
      const ouvertes = {};
      const notes = [];
      ev.forEach(function (e) {
        if (e.trackName) nom = e.trackName;
        if (e.status === 0xc) progs[e.channel] = e.d1;
        if (e.status === 0x9 && e.d2 > 0) {
          canaux[e.channel] = 1;
          const k = e.channel + ':' + e.d1;
          (ouvertes[k] = ouvertes[k] || []).push({ tick: e.tick, vel: e.d2, channel: e.channel, note: e.d1 });
        } else if (e.status === 0x8 || (e.status === 0x9 && e.d2 === 0)) {
          const k = e.channel + ':' + e.d1;
          const pile = ouvertes[k];
          if (pile && pile.length) {
            const n = pile.shift();
            notes.push({ tick: n.tick, duree: Math.max(1, e.tick - n.tick), note: n.note, vel: n.vel, channel: n.channel });
          }
        }
      });
      Object.keys(ouvertes).forEach(function (k) {
        ouvertes[k].forEach(function (n) {
          notes.push({ tick: n.tick, duree: ppq, note: n.note, vel: n.vel, channel: n.channel });
        });
      });
      notes.sort(function (a, b) { return a.tick - b.tick || a.note - b.note; });
      const chans = Object.keys(canaux).map(Number);
      const batterie = chans.length === 1 && chans[0] === 9;
      const prog = chans.length ? (progs[chans[0]] != null ? progs[chans[0]] : 0) : null;
      notes.forEach(function (n) {
        n.t = secondes(n.tick);
        n.fin = secondes(n.tick + n.duree);
      });
      return {
        index: ti,
        nom: nom || ('Piste ' + ti),
        canaux: chans,
        programme: prog,
        batterie: batterie,
        instrument: notes.length ? nomProgramme(prog || 0, batterie) : '',
        notes: notes
      };
    });

    let dernier = 0;
    pistes.forEach(function (tr) { tr.notes.forEach(function (n) { dernier = Math.max(dernier, n.tick + n.duree); }); });
    raw.forEach(function (ev) { ev.forEach(function (e) { dernier = Math.max(dernier, e.tick); }); });

    const paroles = parolesKaraoke(textes);
    const titre = titreDe(textes, pistes);
    return {
      format: format,
      ppq: ppq,
      pistes: pistes,
      tempos: tmap.map(function (t) { return { tick: t.tick, bpm: Math.round(t.bpm * 10) / 10, t: secondes(t.tick) }; }),
      signatures: signatures,
      tonalites: tonalites,
      paroles: paroles,
      titre: titre,
      duree: secondes(dernier),
      ticks: dernier,
      secondes: secondes
    };
  }

  function titreDe(textes, pistes) {
    for (let i = 0; i < textes.length; i++) {
      const s = textes[i].texte || '';
      if (s.indexOf('@T') === 0) return s.slice(2).trim();
    }
    for (let i = 0; i < pistes.length; i++) if (pistes[i].nom && pistes[i].nom !== 'Soft Karaoke') return '';
    return '';
  }

  /** Nettoie des paroles : retire les mentions de droits (copyright, « All rights reserved »…). */
  const DROITS = /(all rights reserved|tous droits r[ée]serv[ée]s|copyright|®|©|\(c\)\s*\d{4}|licen[cs]e[ds]?\s+(to|by)|unauthori[sz]ed)/i;
  function nettoyerParoles(texte) {
    let s = String(texte || '');
    s = s.replace(/\b(all rights reserved|tous droits r[ée]serv[ée]s)\.?/ig, ' ');
    s = s.replace(/©[^\n]{0,80}?(\d{4}[^\n]{0,40})?(?=\s[A-Z]|$)/g, ' ');
    s = s.replace(/\bcopyright\b[^\n]{0,80}?(\d{4})?/ig, ' ');
    return s.replace(/[ \t]+/g, ' ').trim();
  }
  function estMentionDroits(ligne) { return DROITS.test(ligne) && ligne.replace(DROITS, '').replace(/[\d\s.,;:()\-]/g, '').length < 25; }

  /**
   * Paroles pour l’affichage : { sync, lignes:[{tick, texte}], texte:[lignes] }.
   * sync = vrai si le fichier a des événements horodatés répartis dans le morceau (au moins 4 lignes à des instants distincts).
   * Sinon le texte complet est découpé en lignes lisibles (retours à la ligne, ponctuation, ou tranches de ~46 caractères).
   */
  function parolesAffichage(analyse) {
    const brutes = (analyse.paroles || []).map(function (l) { return { tick: l.tick, texte: nettoyerParoles(l.texte) }; })
      .filter(function (l) { return l.texte && !estMentionDroits(l.texte); });
    const ticks = {}; brutes.forEach(function (l) { ticks[l.tick] = 1; });
    const distincts = Object.keys(ticks).length;
    const sync = brutes.length >= 4 && distincts >= 4 && brutes.every(function (l) { return l.texte.length < 120; });
    let texte = [];
    if (sync) texte = brutes.map(function (l) { return l.texte; });
    else {
      brutes.forEach(function (l) {
        l.texte.split(/\r?\n|\s*\/\s*|\s*\\\s*/).forEach(function (morceau) {
          morceau = morceau.trim();
          if (!morceau) return;
          if (morceau.length <= 60) { texte.push(morceau); return; }
          /* phrases : après . ! ? puis tranches de mots */
          morceau.split(/(?<=[.!?])\s+/).forEach(function (ph) {
            const mots = ph.split(' '); let cur = '';
            mots.forEach(function (m) {
              if (cur && (cur + ' ' + m).length > 46) { texte.push(cur); cur = m; } else cur = cur ? cur + ' ' + m : m;
            });
            if (cur) texte.push(cur);
          });
        });
      });
    }
    texte = texte.filter(function (l) { return l.trim() && !estMentionDroits(l); });
    return { sync: sync, lignes: brutes, texte: texte };
  }

  /** Soft Karaoke : texte meta, « / » = nouvelle ligne, « \ » = nouvelle page, « @ » = en-tête. */
  function parolesKaraoke(textes) {
    const lignes = [];
    let courante = null;
    textes.forEach(function (tx) {
      let s = tx.texte || '';
      if (!s || s.charAt(0) === '@') return;
      let saut = false;
      if (s.charAt(0) === '/' || s.charAt(0) === '\\') { saut = true; s = s.slice(1); }
      if (saut || !courante) {
        courante = { tick: tx.tick, texte: '' };
        lignes.push(courante);
      }
      courante.texte += s;
    });
    return lignes.map(function (l) { return { tick: l.tick, texte: l.texte.replace(/^\s*Start\s*/i, '').replace(/^\s+/, '') }; })
      .filter(function (l) { return l.texte.trim(); });
  }

  const NOMS = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
  const GABARITS = [
    { q: '', pcs: [0, 4, 7] },
    { q: 'm', pcs: [0, 3, 7] },
    { q: '7', pcs: [0, 4, 7, 10] },
    { q: 'm7', pcs: [0, 3, 7, 10] },
    { q: 'maj7', pcs: [0, 4, 7, 11] },
    { q: 'dim', pcs: [0, 3, 6] }
  ];

  function mesures(analyse) {
    const sig = analyse.signatures[0] || { num: 4, den: 4 };
    const ticksMesure = analyse.ppq * sig.num * (4 / sig.den);
    const n = Math.max(1, Math.ceil(analyse.ticks / ticksMesure));
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = i * ticksMesure;
      const b = a + ticksMesure;
      const poids = new Array(12).fill(0);
      let basse = null;
      analyse.pistes.forEach(function (tr) {
        if (tr.batterie) return;
        tr.notes.forEach(function (note) {
          const deb = Math.max(note.tick, a);
          const fin = Math.min(note.tick + note.duree, b);
          if (fin <= deb) return;
          const w = fin - deb;
          poids[note.note % 12] += w;
          if (tr.canaux.indexOf(1) >= 0 || /bass/i.test(tr.nom)) {
            if (!basse || note.note < basse.note) basse = note;
          }
        });
      });
      const total = poids.reduce(function (s, x) { return s + x; }, 0);
      let best = null;
      if (total > 0) {
        for (let r = 0; r < 12; r++) {
          GABARITS.forEach(function (g) {
            let score = 0;
            for (let pc = 0; pc < 12; pc++) {
              const dedans = g.pcs.some(function (x) { return (r + x) % 12 === pc; });
              score += dedans ? poids[pc] : -0.6 * poids[pc];
            }
            if (g.pcs.indexOf(0) >= 0) score += 0.15 * poids[r];
            if (basse && (basse.note % 12) === r) score += 0.25 * total;
            if (!best || score > best.score) best = { score: score, fond: NOMS[r], qualite: g.q };
          });
        }
      }
      out.push({
        n: i + 1,
        tick: a,
        t: analyse.secondes(a),
        accord: best ? { fondamentale: best.fond, qualite: best.qualite, nom: best.fond + best.qualite } : null
      });
    }
    return { ticksMesure: ticksMesure, mesures: out, signature: sig };
  }

  const API = { lire: lire, parolesAffichage: parolesAffichage, nettoyerParoles: nettoyerParoles, mesures: mesures, nomProgramme: nomProgramme, GM: GM };
  global.TEC = global.TEC || {};
  global.TEC.MidiFichier = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
