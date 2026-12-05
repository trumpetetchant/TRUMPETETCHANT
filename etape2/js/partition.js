/**
 * partition.js — Onglet Partition
 * Affiche la partition régénérée (VexFlow) : numéros de mesure,
 * repères de forme (levée, retour au début), curseur de lecture
 * par mesure au tempo. Transposition cornet Sib si l’instrument
 * d’en-tête est choisi. Synchronisable plus tard avec le karaoké
 * via onMesure / getMesureEnCours.
 */
(function (global) {
  'use strict';

  const ID = 'la-the-nana';
  const PLUS_TON = {
    C: { nom: 'D', dOct: 0 },
    D: { nom: 'E', dOct: 0 },
    E: { nom: 'F#', dOct: 0 },
    F: { nom: 'G', dOct: 0 },
    G: { nom: 'A', dOct: 0 },
    A: { nom: 'B', dOct: 0 },
    B: { nom: 'C#', dOct: 1 }
  };

  let getEtat = function () { return { instrumentId: 'trompette-c' }; };
  let rendu = null;
  let mesureEnCours = null;
  let lectureTimer = 0;
  let enLecture = false;
  let redimTimer = 0;

  const $ = function (s) { return document.querySelector(s); };

  function partition() {
    return global.TEC.PARTITIONS && global.TEC.PARTITIONS[ID];
  }

  function estCornetSib() {
    const etat = getEtat() || {};
    return etat.instrumentId === 'cornet-sib';
  }

  function transposer(ev, cornet) {
    if (ev.type !== 'note') return ev;
    if (!cornet) {
      return { nom: ev.nom, octave: ev.octave, midi: ev.midi };
    }
    const base = ev.nom.charAt(0);
    const info = PLUS_TON[base];
    if (!info) return { nom: ev.nom, octave: ev.octave, midi: ev.midi + 2 };
    return { nom: info.nom, octave: ev.octave + info.dOct, midi: ev.midi + 2 };
  }

  function vexKey(nom, octave) {
    if (global.TEC.Portee && global.TEC.Portee.vexKey) {
      return global.TEC.Portee.vexKey(nom, octave);
    }
    const m = String(nom).match(/^([A-G])(bb|b|#|x)?$/);
    const alter = m[2] === 'x' ? '##' : (m[2] || '');
    return m[1].toLowerCase() + alter + '/' + octave;
  }

  function dureeVex(ev) {
    const d = ev.dur || 'q';
    return ev.type === 'rest' ? d + 'r' : d;
  }

  function appliquerPoints(note, ev) {
    const deja = /d+$/.test(String(ev.dur || ''));
    if (deja || !ev.dots) return;
    let n = ev.dots;
    while (n-- > 0) {
      if (typeof note.addDotToAll === 'function') note.addDotToAll();
      else if (typeof note.addDot === 'function') note.addDot();
    }
  }

  function creerTickable(Vex, ev, cornet) {
    if (ev.type === 'rest') {
      const rest = new Vex.StaveNote({
        clef: 'treble',
        keys: ['b/4'],
        duration: dureeVex(ev)
      });
      appliquerPoints(rest, ev);
      return rest;
    }
    const n = transposer(ev, cornet);
    const note = new Vex.StaveNote({
      clef: 'treble',
      keys: [vexKey(n.nom, n.octave)],
      duration: dureeVex(ev)
    });
    appliquerPoints(note, ev);
    return note;
  }

  function beamsPour(Vex, tickables, evs) {
    const beams = [];
    let groupe = [];
    let lastCle = null;
    function vider() {
      if (groupe.length >= 2) beams.push(new Vex.Beam(groupe));
      groupe = [];
    }
    evs.forEach(function (ev, i) {
      const courte = ev.type === 'note' && (ev.dur === '16' || ev.dur === '8' || ev.dur === '8d' || ev.dur === '32');
      const tup = ev.tuplet && ev.tuplet.id;
      if (courte) {
        const cle = tup != null ? ('t' + tup) : ('b' + Math.floor(ev.tick / 480));
        if (lastCle !== null && cle !== lastCle) vider();
        groupe.push(tickables[i]);
        lastCle = cle;
      } else {
        vider();
        lastCle = null;
      }
    });
    vider();
    return beams;
  }

  function tupletsPour(Vex, tickables, evs) {
    if (!Vex.Tuplet) return [];
    const groupes = {};
    const ordre = [];
    evs.forEach(function (ev, i) {
      if (!ev.tuplet || ev.tuplet.id == null) return;
      const id = ev.tuplet.id;
      if (!groupes[id]) {
        groupes[id] = { evs: [], tks: [], actual: ev.tuplet.actual, normal: ev.tuplet.normal };
        ordre.push(id);
      }
      groupes[id].tks.push(tickables[i]);
    });
    return ordre.map(function (id) {
      const g = groupes[id];
      if (g.tks.length < 2) return null;
      try {
        return new Vex.Tuplet(g.tks, {
          num_notes: g.actual || 3,
          notes_occupied: g.normal || 2,
          ratioed: false
        });
      } catch (e) {
        try { return new Vex.Tuplet(g.tks); } catch (e2) { return null; }
      }
    }).filter(Boolean);
  }

  function metriqueMesure(p, mes) {
    if (mes && mes.metrique && mes.metrique.n) {
      return { n: mes.metrique.n, d: mes.metrique.d || 4 };
    }
    return { n: (p.metrique && p.metrique.n) || 4, d: (p.metrique && p.metrique.d) || 4 };
  }

  function echapper(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function remplirMeta(p) {
    const meta = $('#part-meta');
    const ton = $('#part-ton');
    const forme = $('#part-forme');
    if (meta) {
      meta.textContent = 'Clé de sol · aucune armure · 4/4 · noire = ' +
        p.tempo.noire + ' · ' + p.nbMesures + ' mesures · ' +
        'pas de paroles ni d’accords dans le fichier · instrument déclaré : ' +
        p.source.instrumentFichier + ' (mélodie monodique).';
    }
    if (ton) {
      ton.textContent = estCornetSib()
        ? 'Écrit cornet Sib (armure 2♯, + 1 ton)'
        : 'Son réel';
    }
    if (forme) {
      forme.textContent = p.forme.description + ' ' + p.forme.ecartsAvecFichier;
    }
  }



  function tonalitePartition(p) {
    if (p && p.harmonisation && p.harmonisation.tonalite && p.harmonisation.tonalite.id) {
      return p.harmonisation.tonalite.id;
    }
    if (p && p.armure && typeof p.armure.quintes === 'number') {
      const q = p.armure.quintes;
      const maj = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
      /* quintes de -6 à +6 → index 6+q dans un cycle centré sur C=0 */
      const cycle = { 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F#',
                      '-1': 'F', '-2': 'Bb', '-3': 'Eb', '-4': 'Ab', '-5': 'Db', '-6': 'Gb' };
      return cycle[String(q)] || 'C';
    }
    return 'C';
  }

  function armureVex(p, transpo) {
    let id = tonalitePartition(p);
    const Th = global.TEC.Theorie;
    if (transpo && Th && Th.tonaliteEcrite) {
      try { id = Th.tonaliteEcrite(id, 'cornet-sib').id; } catch (e) { id = 'D'; }
    }
    return id;
  }

  function nbAlterArmure(p, transpo) {
    const Th = global.TEC.Theorie;
    const id = armureVex(p, transpo);
    if (Th && Th.getTonalite) {
      try {
        const t = Th.getTonalite(id);
        return (t && t.n) ? t.n : 0;
      } catch (e) { return 0; }
    }
    return 0;
  }

  /**
   * Dessine la partition dans un hôte (onglet Partition ou vue Live).
   * @param {HTMLElement} portee
   * @param {{cornetSib?:boolean, reperesForme?:boolean, tempo?:boolean,
   *          accordPour?:Function, onClicMesure?:Function, measureHighlight?:boolean}} [opts]
   *   accordPour(n) → {symbole, couleur, encre, degre} ou null
   * @returns {{surligner:Function, surlignerNote:Function, boites:Array, svg:Element|null}}
   */
  function dessinerScore(portee, opts) {
    opts = opts || {};
    const p = opts.partition || partition();
    const Vex = global.VexFlow;
    if (!portee) return { surligner: function () {}, surlignerNote: function () {}, boites: [], svg: null };
    if (!p || !Vex) {
      portee.innerHTML = '<p class="fiche-aide">Partition ou VexFlow introuvable.</p>';
      return { surligner: function () {}, surlignerNote: function () {}, boites: [], svg: null };
    }

    const transpo = opts.cornetSib != null ? !!opts.cornetSib : estCornetSib();
    const montrerForme = opts.reperesForme !== false;
    const montrerTempo = opts.tempo !== false;
    const accordPour = typeof opts.accordPour === 'function' ? opts.accordPour : null;
    const avecAccords = !!accordPour;

    portee.innerHTML = '';
    const largeurHote = Math.floor(portee.clientWidth || (portee.parentElement && portee.parentElement.clientWidth) || 1100);
    const largeur = Math.max(1180, largeurHote);
    const parLigne = (global.TEC && global.TEC.params && global.TEC.params.parLigne) || 4;
    const nLignes = Math.ceil(p.mesures.length / parLigne);
    const margeG = 16;
    const hautSysteme = avecAccords ? 200 : 175;
    const yDecal = avecAccords ? 28 : 18;
    const hauteur = 8 + nLignes * hautSysteme + 36;

    const renderer = new Vex.Renderer(portee, Vex.Renderer.Backends.SVG);
    renderer.resize(largeur, hauteur);
    const ctx = renderer.getContext();
    ctx.setBackgroundFillStyle('transparent');
    ctx.setFillStyle('#1a1612');
    ctx.setStrokeStyle('#1a1612');

    const armureId = armureVex(p, transpo);
    const nAlter = nbAlterArmure(p, transpo);
    const metriqueN = (p.metrique && p.metrique.n) || 4;
    const metriqueD = (p.metrique && p.metrique.d) || 4;
    const largeurUtile = largeur - margeG * 2;
    const boites = [];
    const notesDessin = [];
    const liaisons = [];
    let liaisonOuverte = null;
    const notesLevee = [];
    let noteRetour = null;

    try {
      for (let ligne = 0; ligne < nLignes; ligne++) {
        const y = yDecal + ligne * hautSysteme;
        const debut = ligne * parLigne;
        const nb = Math.min(parLigne, p.mesures.length - debut);
        const extraClef = 62 + (transpo ? 18 : 0) + (ligne === 0 ? 28 : 0);
        const largeurMesure = (largeurUtile - extraClef) / parLigne;
        let x = margeG;

        let metriqueCourante = { n: metriqueN, d: metriqueD };
        /* Reprendre la métrique de la mesure précédente (changement 4/4 → 3/4, etc.). */
        if (debut > 0) metriqueCourante = metriqueMesure(p, p.mesures[debut - 1]);
        for (let j = 0; j < nb; j++) {
          const mes = p.mesures[debut + j];
          const estPremier = j === 0;
          const met = metriqueMesure(p, mes);
          const changeMesure = (met.n !== metriqueCourante.n || met.d !== metriqueCourante.d);
          const afficherMesure = estPremier ? (ligne === 0 || changeMesure) : changeMesure;
          const extraMesure = afficherMesure ? 28 : 0;
          const w = largeurMesure + (estPremier ? extraClef : 0) + extraMesure;
          const stave = new Vex.Stave(x, y, w);
          stave.setMeasure(mes.n);
          if (estPremier) {
            stave.addClef('treble');
            if (nAlter || transpo) stave.addKeySignature(armureId);
          }
          if (afficherMesure) stave.addTimeSignature(met.n + '/' + met.d);
          metriqueCourante = met;
          if (mes.n === p.mesures.length) {
            const finBarre = (Vex.BarlineType && Vex.BarlineType.END) ||
              (Vex.Barline && Vex.Barline.type && Vex.Barline.type.END) || 3;
            if (stave.setEndBarType) stave.setEndBarType(finBarre);
          }
          stave.setContext(ctx).draw();

          if (montrerTempo && ligne === 0 && j === 0) {
            try {
              ctx.setFont('serif', 13, 'normal');
              const ty = stave.getYForTopText(2) - 2;
              ctx.fillText('\u2669 = ' + p.tempo.noire, stave.getNoteStartX() + 4, ty);
            } catch (e) { /* police / API */ }
          }

          const tickables = mes.evenements.map(function (ev) {
            return creerTickable(Vex, ev, transpo);
          });
          const voice = new Vex.Voice({ numBeats: met.n, beatValue: met.d });
          if (voice.setMode && Vex.Voice.Mode) {
            voice.setMode(Vex.Voice.Mode.SOFT);
          }
          voice.addTickables(tickables);
          if (Vex.Accidental && Vex.Accidental.applyAccidentals) {
            Vex.Accidental.applyAccidentals([voice], armureId);
          }
          const beams = beamsPour(Vex, tickables, mes.evenements);
          const tuplets = tupletsPour(Vex, tickables, mes.evenements);
          new Vex.Formatter().joinVoices([voice]).formatToStave([voice], stave);
          voice.draw(ctx, stave);
          beams.forEach(function (b) { b.setContext(ctx).draw(); });
          tuplets.forEach(function (tp) { tp.setContext(ctx).draw(); });

          mes.evenements.forEach(function (ev, i) {
            const tk = tickables[i];
            if (ev.type === 'note') {
              notesDessin.push({ mesure: mes.n, tick: ev.tick, tickable: tk });
            }
            if (ev.liaison === 'debut') liaisonOuverte = tk;
            if ((ev.liaison === 'tenue' || ev.liaison === 'fin') && liaisonOuverte) {
              liaisons.push(new Vex.StaveTie({
                firstNote: liaisonOuverte,
                lastNote: tk,
                firstIndexes: [0],
                lastIndexes: [0]
              }));
              liaisonOuverte = (ev.liaison === 'tenue') ? tk : null;
            }
            if (p.forme && p.forme.leveeStrophe2 &&
                mes.n === p.forme.leveeStrophe2.mesure && ev.type === 'note' &&
                ev.tick >= p.forme.leveeStrophe2.tick) {
              notesLevee.push(tk);
            }
            if (mes.n === 11 && ev.liaison === 'fin') noteRetour = tk;
          });

          boites.push({
            index: mes.n - 1,
            n: mes.n,
            x: x,
            y: y,
            w: w,
            h: avecAccords ? 150 : 130,
            stave: stave
          });
          x += w;
        }
      }

      liaisons.forEach(function (tie) { tie.setContext(ctx).draw(); });
    } catch (err) {
      const msg = (err && err.message) ? err.message : String(err);
      const aide = document.createElement('p');
      aide.className = 'fiche-aide';
      aide.textContent = 'Erreur de rendu : ' + msg;
      portee.appendChild(aide);
      console.error(err);
      return { surligner: function () {}, surlignerNote: function () {}, boites: boites, svg: null };
    }

    const svg = portee.querySelector('svg');
    if (!svg) {
      return { surligner: function () {}, surlignerNote: function () {}, boites: boites, svg: null };
    }
    svg.setAttribute('class', 'portee-svg part-svg');
    const ns = 'http://www.w3.org/2000/svg';

    const fond = document.createElementNS(ns, 'rect');
    fond.setAttribute('class', 'part-curseur');
    fond.setAttribute('rx', '8');
    fond.setAttribute('ry', '8');
    fond.setAttribute('fill', 'rgba(201, 163, 106, 0.28)');
    fond.setAttribute('stroke', 'rgba(153, 110, 40, 0.85)');
    fond.setAttribute('stroke-width', '2');
    fond.setAttribute('visibility', 'hidden');
    svg.insertBefore(fond, svg.firstChild);

    const noteFond = document.createElementNS(ns, 'rect');
    noteFond.setAttribute('class', 'part-note-curseur');
    noteFond.setAttribute('rx', '4');
    noteFond.setAttribute('ry', '4');
    noteFond.setAttribute('fill', 'rgba(201, 163, 106, 0.55)');
    noteFond.setAttribute('stroke', 'rgba(153, 110, 40, 0.95)');
    noteFond.setAttribute('stroke-width', '1.5');
    noteFond.setAttribute('visibility', 'hidden');
    svg.insertBefore(noteFond, fond.nextSibling);

    function texteSvg(x, y, libelle, classe, anchor) {
      const el = document.createElementNS(ns, 'text');
      el.setAttribute('x', String(x));
      el.setAttribute('y', String(y));
      el.setAttribute('class', classe);
      el.setAttribute('text-anchor', anchor || 'start');
      el.textContent = libelle;
      svg.appendChild(el);
      return el;
    }

    if (accordPour) {
      boites.forEach(function (b) {
        const aff = accordPour(b.n);
        if (!aff || !aff.symbole) return;
        const cw = Math.max(36, Math.min(64, b.w * 0.42));
        const ch = 26;
        const cx = b.x + b.w * 0.55 - cw / 2;
        const cy = b.y + 4;
        const g = document.createElementNS(ns, 'g');
        g.setAttribute('class', 'live-accord-chip');
        g.setAttribute('data-mesure', String(b.n));
        const r = document.createElementNS(ns, 'rect');
        r.setAttribute('x', String(cx));
        r.setAttribute('y', String(cy));
        r.setAttribute('width', String(cw));
        r.setAttribute('height', String(ch));
        r.setAttribute('rx', '6');
        r.setAttribute('ry', '6');
        r.setAttribute('fill', aff.couleur || '#c9a36a');
        g.appendChild(r);
        const tx = document.createElementNS(ns, 'text');
        tx.setAttribute('x', String(cx + cw / 2));
        tx.setAttribute('y', String(cy + 18));
        tx.setAttribute('text-anchor', 'middle');
        tx.setAttribute('class', 'live-accord-nom');
        tx.setAttribute('fill', aff.encre || '#1a1612');
        tx.textContent = aff.symbole;
        g.appendChild(tx);
        svg.appendChild(g);
      });
    }

    if (montrerForme) {
      const b1 = boites[0];
      if (b1) {
        const xRepere = b1.stave.getNoteStartX ? b1.stave.getNoteStartX() + 72 : b1.x + 150;
        texteSvg(xRepere, b1.y + 16, 'Strophe 1', 'part-repere part-repere-strophe', 'start');
      }
      const b7 = boites[6];
      if (b7) {
        texteSvg(b7.x + 8, b7.y + 18, 'Strophe 2', 'part-repere part-repere-strophe', 'start');
      }
      if (notesLevee.length) {
        const xs = notesLevee.map(function (n) { return n.getAbsoluteX(); });
        const x1 = Math.min.apply(null, xs) - 6;
        const x2 = Math.max.apply(null, xs) + 14;
        const yStaff = notesLevee[0].getStave().getBottomLineY
          ? notesLevee[0].getStave().getBottomLineY()
          : (notesLevee[0].getStave().getYForLine(4));
        const y0 = yStaff + 18;
        const bracket = document.createElementNS(ns, 'path');
        bracket.setAttribute('d',
          'M ' + x1 + ' ' + (y0 - 6) + ' L ' + x1 + ' ' + y0 +
          ' L ' + x2 + ' ' + y0 + ' L ' + x2 + ' ' + (y0 - 6));
        bracket.setAttribute('class', 'part-levee-crochet');
        svg.appendChild(bracket);
        texteSvg((x1 + x2) / 2, y0 + 16, 'Levée — strophe 2', 'part-repere part-repere-levee', 'middle');
      }
      const bFin = boites[10] || boites[boites.length - 1];
      if (bFin) {
        const xr = noteRetour && noteRetour.getAbsoluteX
          ? noteRetour.getAbsoluteX() + 20
          : bFin.x + bFin.w - 12;
        texteSvg(Math.min(xr, bFin.x + bFin.w - 8), bFin.y + 18,
          '\u2190 Retour au début', 'part-repere part-repere-retour', 'end');
      }
    }

    function surligner(index, hoteScroll) {
      if (index == null || !boites[index]) {
        fond.setAttribute('visibility', 'hidden');
        return;
      }
      const m = boites[index];
      fond.setAttribute('x', String(m.x + 2));
      fond.setAttribute('y', String(m.y + (avecAccords ? 32 : 8)));
      fond.setAttribute('width', String(Math.max(m.w - 4, 10)));
      fond.setAttribute('height', String(avecAccords ? 118 : 140));
      fond.setAttribute('visibility', 'visible');
      const scroller = hoteScroll || portee.parentElement || portee;
      if (scroller && typeof scroller.scrollTo === 'function' && scroller.scrollHeight > scroller.clientHeight + 8) {
        const top = Math.max(0, m.y - 12);
        try { scroller.scrollTo({ top: top, behavior: 'smooth' }); }
        catch (e) { scroller.scrollTop = top; }
      }
    }

    function surlignerNote(mesure, tick) {
      if (mesure == null) {
        noteFond.setAttribute('visibility', 'hidden');
        return;
      }
      let cible = null;
      let best = 1e9;
      notesDessin.forEach(function (n) {
        if (n.mesure !== mesure) return;
        const d = tick == null ? 0 : Math.abs(n.tick - tick);
        if (d < best) { best = d; cible = n; }
      });
      if (!cible || !cible.tickable || !cible.tickable.getAbsoluteX) {
        noteFond.setAttribute('visibility', 'hidden');
        return;
      }
      const tk = cible.tickable;
      const nx = tk.getAbsoluteX();
      let ny = 0;
      let nh = 22;
      try {
        if (tk.getYs && tk.getYs()[0] != null) {
          ny = tk.getYs()[0] - 10;
        } else if (tk.getStave) {
          ny = tk.getStave().getYForLine(2);
        }
      } catch (e) { ny = 0; }
      if (!ny) {
        noteFond.setAttribute('visibility', 'hidden');
        return;
      }
      noteFond.setAttribute('x', String(nx - 8));
      noteFond.setAttribute('y', String(ny - 4));
      noteFond.setAttribute('width', '18');
      noteFond.setAttribute('height', String(nh));
      noteFond.setAttribute('visibility', 'visible');
    }

    if (typeof opts.onClicMesure === 'function') {
      svg.style.pointerEvents = 'auto';
      svg.style.cursor = 'pointer';
      svg.addEventListener('click', function (ev) {
        const rect = svg.getBoundingClientRect();
        const sx = (ev.clientX - rect.left) * (largeur / Math.max(rect.width, 1));
        const sy = (ev.clientY - rect.top) * (hauteur / Math.max(rect.height, 1));
        let trouve = null;
        boites.forEach(function (b) {
          if (sx >= b.x && sx <= b.x + b.w && sy >= b.y && sy <= b.y + b.h + 20) {
            trouve = b.n;
          }
        });
        if (trouve != null) opts.onClicMesure(trouve);
      });
    }

    return {
      surligner: surligner,
      surlignerNote: surlignerNote,
      boites: boites,
      svg: svg,
      notes: notesDessin
    };
  }

  function dessiner() {
    const p = partition();
    const hote = $('#part-score');
    const Vex = global.VexFlow;
    if (!hote) return;
    if (!p || !Vex) {
      hote.innerHTML = '<p class="fiche-aide">Partition ou VexFlow introuvable.</p>';
      rendu = null;
      return;
    }

    remplirMeta(p);
    hote.innerHTML =
      '<div class="part-titre-bloc">' +
        '<h3>' + echapper(p.titre) + '</h3>' +
        '<p>' + echapper(p.compositeur) + '</p>' +
      '</div>' +
      '<div class="part-portee" id="part-portee"></div>';

    const portee = $('#part-portee');
    rendu = dessinerScore(portee, {
      partition: p,
      cornetSib: estCornetSib(),
      reperesForme: true,
      tempo: true
    });
    if (mesureEnCours != null && rendu && rendu.surligner) rendu.surligner(mesureEnCours);
    majLibelleMesure();
  }

  function majLibelleMesure() {
    const el = $('#part-mesure-en-cours');
    if (!el) return;
    if (mesureEnCours == null) el.textContent = 'Mesure —';
    else el.textContent = 'Mesure ' + (mesureEnCours + 1);
  }

  function allerAMesure(index) {
    const p = partition();
    const max = p ? p.mesures.length - 1 : 0;
    if (index == null || index < 0 || index > max) {
      mesureEnCours = null;
    } else {
      mesureEnCours = index;
    }
    if (rendu && rendu.surligner) rendu.surligner(mesureEnCours);
    majLibelleMesure();
    if (typeof UIPartition.onMesure === 'function') {
      UIPartition.onMesure(mesureEnCours == null ? null : mesureEnCours + 1);
    }
  }

  function dureeMesureMs() {
    const p = partition();
    const bpm = (p && p.tempo && p.tempo.noire) || 80;
    const beats = (p && p.metrique && p.metrique.n) || 4;
    return (beats * 60 * 1000) / bpm;
  }

  function arreter() {
    enLecture = false;
    if (lectureTimer) {
      clearTimeout(lectureTimer);
      lectureTimer = 0;
    }
    if (global.TEC.LectureMorceau) global.TEC.LectureMorceau.arreter();
    const b = $('#part-lecture');
    if (b) {
      b.textContent = 'Lecture';
      b.setAttribute('aria-pressed', 'false');
    }
  }

  function pasSuivant() {
    const p = partition();
    if (!enLecture || !p) return;
    const suivant = (mesureEnCours == null ? 0 : mesureEnCours + 1);
    if (suivant >= p.mesures.length) {
      arreter();
      return;
    }
    allerAMesure(suivant);
    lectureTimer = setTimeout(pasSuivant, dureeMesureMs());
  }

  function lecture() {
    const p = partition();
    if (!p) return;
    if (enLecture) {
      arreter();
      return;
    }
    const debut = (mesureEnCours == null || mesureEnCours >= p.mesures.length - 1)
      ? 1
      : (mesureEnCours + 1);
    enLecture = true;
    const b = $('#part-lecture');
    if (b) {
      b.textContent = 'En cours';
      b.setAttribute('aria-pressed', 'true');
    }
    allerAMesure(debut - 1);
    const Lecture = global.TEC.LectureMorceau;
    const Audio = global.TEC.Audio;
    if (Lecture && Audio && Audio.disponible()) {
      Audio.reveiller().then(function () {
        return Lecture.jouer({
          depuisMesure: debut,
          onMesure: function (m) { allerAMesure(m - 1); },
          onFin: function () { arreter(); }
        });
      }).catch(function (err) { console.error(err); arreter(); });
    } else {
      lectureTimer = setTimeout(pasSuivant, dureeMesureMs());
    }
  }

  function rafraichir() {
    const etait = enLecture;
    const mes = mesureEnCours;
    arreter();
    dessiner();
    if (mes != null) allerAMesure(mes);
    if (etait) lecture();
  }

  function onClavier(ev) {
    const pan = document.querySelector('[data-panneau="partition"]');
    if (!pan || pan.hidden) return;
    const tag = ev.target && ev.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    if (ev.key === ' ') {
      ev.preventDefault();
      lecture();
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      allerAMesure((mesureEnCours == null ? -1 : mesureEnCours) + 1);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      allerAMesure((mesureEnCours == null ? 1 : mesureEnCours) - 1);
    } else if (ev.key === 'Escape') {
      arreter();
      allerAMesure(null);
    }
  }

  function init(opts) {
    opts = opts || {};
    if (opts.getEtat) getEtat = opts.getEtat;
    const btnL = $('#part-lecture');
    const btnS = $('#part-stop');
    if (btnL) btnL.addEventListener('click', lecture);
    if (btnS) btnS.addEventListener('click', function () {
      arreter();
      allerAMesure(null);
    });
    document.addEventListener('keydown', onClavier);
    window.addEventListener('resize', function () {
      if (redimTimer) clearTimeout(redimTimer);
      redimTimer = setTimeout(function () {
        const pan = document.querySelector('[data-panneau="partition"]');
        if (pan && !pan.hidden) rafraichir();
      }, 200);
    });
  }

  const UIPartition = {
    init: init,
    arreter: arreter,
    rafraichir: rafraichir,
    dessinerScore: dessinerScore,
    allerAMesure: function (n) { allerAMesure(n == null ? null : n - 1); },
    getMesureEnCours: function () {
      return mesureEnCours == null ? null : mesureEnCours + 1;
    },
    onMesure: null
  };

  global.TEC = global.TEC || {};
  global.TEC.UIPartition = UIPartition;
})(typeof globalThis !== 'undefined' ? globalThis : this);
