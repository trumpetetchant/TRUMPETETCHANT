/**
 * portee.js — Rendu de la portée (VexFlow, vendorisé)
 * ---------------------------------------------------
 * Clé de sol, armure de la tonalité ÉCRITE, triade en blanche
 * puis arpège en croches, dans la tessiture trompette.
 * Les têtes de notes reprennent la couleur de la fondamentale
 * sur la roue des quintes.
 */
(function (global) {
  'use strict';

  function VF() {
    return global.VexFlow;
  }

  function vexKey(nom, octave) {
    const m = String(nom).match(/^([A-G])(bb|b|#|x)?$/);
    if (!m) throw new Error('Note VexFlow inconnue : ' + nom);
    const alter = m[2] === 'x' ? '##' : (m[2] || '');
    return m[1].toLowerCase() + alter + '/' + octave;
  }

  function specArmure(tonalite) {
    // VexFlow est le plus fiable avec une armure majeure
    // (même altérations que le relatif).
    if (tonalite.mode === 'majeur') return tonalite.id;
    return tonalite.relative || tonalite.id;
  }

  function attendrePolices() {
    if (document.fonts && document.fonts.ready) {
      return document.fonts.ready;
    }
    return Promise.resolve();
  }

  /**
   * @param {HTMLElement} hote
   * @param {object} realisation  résultat de Parcours.realiser()
   * @param {{couleurPourIndex: Function}} options
   */
  function dessiner(hote, realisation, options) {
    const Vex = VF();
    if (!Vex) {
      hote.innerHTML = '<p class="fiche-aide">La bibliothèque de notation (VexFlow) est introuvable.</p>';
      return { surligner: function () {}, mesures: [] };
    }
    options = options || {};
    const etapes = realisation.etapes;
    const armure = specArmure(realisation.tonaliteEcrite);
    const nbAlter = realisation.tonaliteEcrite.armure ? realisation.tonaliteEcrite.armure.n : 0;

    hote.innerHTML = '';
    const largeur = Math.max(720, Math.floor(hote.clientWidth || hote.parentElement.clientWidth || 900));
    const parLigne = (global.TEC && global.TEC.params && global.TEC.params.parLigne) || 4;
    const lignes = Math.ceil(etapes.length / parLigne);
    const margeG = 8;
    const hautSysteme = 150;
    const hauteur = 16 + lignes * hautSysteme;

    const renderer = new Vex.Renderer(hote, Vex.Renderer.Backends.SVG);
    renderer.resize(largeur, hauteur);
    const ctx = renderer.getContext();
    ctx.setBackgroundFillStyle('transparent');

    const mesures = [];
    const largeurUtile = largeur - margeG * 2;

    for (let ligne = 0; ligne < lignes; ligne++) {
      const y = 10 + ligne * hautSysteme;
      const debut = ligne * parLigne;
      const nb = Math.min(parLigne, etapes.length - debut);
      const extraClef = 72 + nbAlter * 8 + (ligne === 0 ? 28 : 0);
      const largeurMesure = (largeurUtile - extraClef) / parLigne;
      let x = margeG;

      for (let j = 0; j < nb; j++) {
        const i = debut + j;
        const e = etapes[i];
        const estPremier = j === 0;
        const w = largeurMesure + (estPremier ? extraClef : 0);
        const stave = new Vex.Stave(x, y, w);
        if (estPremier) {
          stave.addClef('treble');
          stave.addKeySignature(armure);
          if (ligne === 0) stave.addTimeSignature('4/4');
        }
        if (i === etapes.length - 1) {
          const finBarre = (Vex.BarlineType && Vex.BarlineType.END)
            || (Vex.Barline && Vex.Barline.type && Vex.Barline.type.END)
            || 3;
          if (stave.setEndBarType) stave.setEndBarType(finBarre);
        }
        stave.setContext(ctx).draw();

        const couleur = options.couleurPourIndex
          ? options.couleurPourIndex(e.couleurIndex, e.accordReel.qualite)
          : '#c9a36a';
        const style = { fillStyle: couleur, strokeStyle: couleur };

        const keysTriade = e.triade.map(function (n) { return vexKey(n.nom, n.octave); });
        const blanche = new Vex.StaveNote({ clef: 'treble', keys: keysTriade, duration: 'h' });
        keysTriade.forEach(function (_, k) { blanche.setKeyStyle(k, style); });

        const libelle = e.accordEcrit.degre + '  ' + e.symboleEcrit;
        const ann = new Vex.Annotation(libelle);
        if (Vex.Annotation.VerticalJustify) {
          ann.setVerticalJustification(Vex.Annotation.VerticalJustify.TOP);
        }
        blanche.addModifier(ann, 0);

        const croches = e.arpege.map(function (n) {
          const note = new Vex.StaveNote({
            clef: 'treble',
            keys: [vexKey(n.nom, n.octave)],
            duration: '8'
          });
          note.setKeyStyle(0, style);
          return note;
        });

        const voice = new Vex.Voice({ numBeats: 4, beatValue: 4 });
        if (voice.setMode && Vex.Voice.Mode) {
          voice.setMode(Vex.Voice.Mode.SOFT);
        }
        voice.addTickables([blanche].concat(croches));
        Vex.Accidental.applyAccidentals([voice], armure);
        const beams = Vex.Beam.generateBeams(croches);
        new Vex.Formatter().joinVoices([voice]).formatToStave([voice], stave);
        voice.draw(ctx, stave);
        beams.forEach(function (b) { b.setContext(ctx).draw(); });

        const bb = stave.getBoundingBox ? stave.getBoundingBox() : null;
        mesures.push({
          index: i,
          x: x,
          y: y,
          w: w,
          h: stave.getHeight ? stave.getHeight() : 120,
          stave: stave
        });
        x += w;
      }
    }

    const svg = hote.querySelector('svg');
    if (svg) {
      svg.setAttribute('class', 'portee-svg');
      const ns = 'http://www.w3.org/2000/svg';
      const fond = document.createElementNS(ns, 'rect');
      fond.setAttribute('class', 'portee-surligneur');
      fond.setAttribute('rx', '8');
      fond.setAttribute('ry', '8');
      fond.setAttribute('fill', 'rgba(201, 163, 106, 0.18)');
      fond.setAttribute('stroke', 'rgba(201, 163, 106, 0.85)');
      fond.setAttribute('stroke-width', '2');
      fond.setAttribute('visibility', 'hidden');
      svg.insertBefore(fond, svg.firstChild);

      function surligner(index) {
        if (index == null || !mesures[index]) {
          fond.setAttribute('visibility', 'hidden');
          return;
        }
        const m = mesures[index];
        fond.setAttribute('x', String(m.x + 2));
        fond.setAttribute('y', String(m.y + 8));
        fond.setAttribute('width', String(Math.max(m.w - 4, 10)));
        fond.setAttribute('height', String(120));
        fond.setAttribute('visibility', 'visible');
      }

      return { surligner: surligner, mesures: mesures, svg: svg };
    }

    return { surligner: function () {}, mesures: mesures };
  }

  const Portee = {
    dessiner: dessiner,
    attendrePolices: attendrePolices,
    disponible: function () { return !!VF(); },
    vexKey: vexKey
  };

  global.TEC = global.TEC || {};
  global.TEC.Portee = Portee;
})(typeof globalThis !== 'undefined' ? globalThis : this);
