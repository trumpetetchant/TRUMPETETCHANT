/**
 * roue.js — Roue des quintes en SVG
 * ---------------------------------
 * Construit et met à jour le cercle interactif (majeures à
 * l'extérieur, relatives mineures à l'intérieur, armure sur
 * chaque secteur). Le clic sur un secteur notifie l'application
 * via le callback `onSelection`.
 */
(function (global) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const CX = 300;
  const CY = 300;
  const R_EXT = 292;
  const R_MAJ_INT = 198;
  const R_MIN_EXT = 196;
  const R_MIN_INT = 118;
  const R_MOYEU = 112;
  const ECART = 0.018; // radians, interstice entre secteurs
  const ANGLE0 = -Math.PI / 2; // Do au sommet
  const TRANCHE = (Math.PI * 2) / 12;

  function svgEl(nom, attrs) {
    const el = document.createElementNS(NS, nom);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, attrs[k]);
      });
    }
    return el;
  }

  function point(r, a) {
    return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
  }

  /**
   * Secteur d'anneau (sens horaire, y vers le bas).
   */
  function cheminAnneau(rExt, rInt, a0, a1) {
    const large = (a1 - a0) > Math.PI ? 1 : 0;
    const p0 = point(rExt, a0);
    const p1 = point(rExt, a1);
    const p2 = point(rInt, a1);
    const p3 = point(rInt, a0);
    return [
      'M', p0.x, p0.y,
      'A', rExt, rExt, 0, large, 1, p1.x, p1.y,
      'L', p2.x, p2.y,
      'A', rInt, rInt, 0, large, 0, p3.x, p3.y,
      'Z'
    ].join(' ');
  }

  function angles(index) {
    const debut = ANGLE0 + index * TRANCHE + ECART;
    const fin = ANGLE0 + (index + 1) * TRANCHE - ECART;
    const milieu = (debut + fin) / 2;
    return { debut: debut, fin: fin, milieu: milieu };
  }

  function etiquette(r, angle, lignes, opts) {
    opts = opts || {};
    const p = point(r, angle);
    const g = svgEl('g', {
      class: opts.className || 'etiquette',
      transform: 'translate(' + p.x.toFixed(2) + ' ' + p.y.toFixed(2) + ')',
      'pointer-events': opts.pointerEvents || 'none'
    });
    const interligne = opts.interligne || 15;
    const debutY = -((lignes.length - 1) * interligne) / 2;
    lignes.forEach(function (ligne, i) {
      const t = svgEl('text', {
        x: 0,
        y: debutY + i * interligne,
        'text-anchor': 'middle',
        'dominant-baseline': 'middle',
        fill: opts.fill || '#f7f3ea',
        'font-size': ligne.taille || opts.taille || 16,
        'font-weight': ligne.poids || opts.poids || 600,
        'font-family': 'var(--font-sans, system-ui, sans-serif)',
        class: ligne.classe || ''
      });
      t.textContent = ligne.texte;
      g.appendChild(t);
    });
    return g;
  }

  /**
   * @param {HTMLElement} hote
   * @param {{onSelection: Function}} options
   */
  function creer(hote, options) {
    const Theorie = global.TEC.Theorie;
    const Couleurs = global.TEC.Couleurs;
    const onSelection = options && options.onSelection;

    const svg = svgEl('svg', {
      viewBox: '0 0 600 600',
      role: 'img',
      'aria-label': 'Roue des quintes : cliquez une tonalité majeure (cercle extérieur) ou mineure (cercle intérieur).',
      class: 'roue-svg'
    });

    const fond = svgEl('circle', {
      cx: CX, cy: CY, r: R_EXT + 4,
      class: 'roue-fond'
    });
    svg.appendChild(fond);

    const calqueMaj = svgEl('g', { class: 'couronne-majeure' });
    const calqueMin = svgEl('g', { class: 'couronne-mineure' });
    const calqueEtq = svgEl('g', { class: 'etiquettes', 'pointer-events': 'none' });
    svg.appendChild(calqueMaj);
    svg.appendChild(calqueMin);

    const anneauOr = svgEl('circle', {
      cx: CX, cy: CY, r: (R_MAJ_INT + R_MIN_EXT) / 2,
      class: 'roue-jointure'
    });
    svg.appendChild(anneauOr);
    svg.appendChild(calqueEtq);

    const moyeu = svgEl('g', { class: 'moyeu' });
    const moyeuDisque = svgEl('circle', {
      cx: CX, cy: CY, r: R_MOYEU,
      class: 'moyeu-disque'
    });
    const moyeuNom = svgEl('text', {
      x: CX, y: CY - 10,
      'text-anchor': 'middle',
      'dominant-baseline': 'middle',
      class: 'moyeu-nom'
    });
    const moyeuMode = svgEl('text', {
      x: CX, y: CY + 18,
      'text-anchor': 'middle',
      'dominant-baseline': 'middle',
      class: 'moyeu-mode'
    });
    const moyeuArmure = svgEl('text', {
      x: CX, y: CY + 42,
      'text-anchor': 'middle',
      'dominant-baseline': 'middle',
      class: 'moyeu-armure'
    });
    moyeu.appendChild(moyeuDisque);
    moyeu.appendChild(moyeuNom);
    moyeu.appendChild(moyeuMode);
    moyeu.appendChild(moyeuArmure);
    svg.appendChild(moyeu);

    const secteurs = [];

    function libelleCourt(id, estMineur) {
      const t = Theorie.getTonalite(id);
      const nom = Theorie.nomFr(t.tonique, true);
      return estMineur ? nom + ' m' : nom;
    }

    function construire() {
      Theorie.EMPLACEMENTS_ROUE.forEach(function (emp) {
        const a = angles(emp.index);

        function ajouterSecteur(couronne, id, altId, rExt, rInt, variante) {
          const couleur = Couleurs.couleurTonalite(emp.index, variante, id);
          const path = svgEl('path', {
            d: cheminAnneau(rExt, rInt, a.debut, a.fin),
            fill: couleur,
            class: 'secteur',
            'data-id': id,
            tabindex: '0',
            role: 'button'
          });
          const tonalite = Theorie.getTonalite(id);
          path.setAttribute('aria-label', Theorie.nomCompletFr(tonalite) + ', armure : ' + Theorie.libelleArmure(tonalite.armure, true));
          path.addEventListener('click', function () {
            if (typeof onSelection === 'function') onSelection(id);
          });
          path.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              if (typeof onSelection === 'function') onSelection(id);
            }
          });
          couronne.appendChild(path);
          secteurs.push({ id: id, altId: altId, el: path, index: emp.index, variante: variante });
        }

        ajouterSecteur(calqueMaj, emp.majeur, emp.altMajeur, R_EXT, R_MAJ_INT, 'majeur');
        ajouterSecteur(calqueMin, emp.mineur, emp.altMineur, R_MIN_EXT, R_MIN_INT, 'mineur');

        const couleurMaj = Couleurs.couleurTonalite(emp.index, 'majeur', emp.majeur);
        const couleurMin = Couleurs.couleurTonalite(emp.index, 'mineur', emp.mineur);
        const texteMaj = Couleurs.couleurTexteSur(couleurMaj);
        const texteMin = Couleurs.couleurTexteSur(couleurMin);
        const rMajTexte = (R_EXT + R_MAJ_INT) / 2;
        const rMinTexte = (R_MIN_EXT + R_MIN_INT) / 2;
        const tMaj = Theorie.getTonalite(emp.majeur);
        const lignesMaj = [
          { texte: libelleCourt(emp.majeur, false), taille: 17, poids: 700 }
        ];
        if (emp.altMajeur && (emp.index === 6 || emp.index === 7)) {
          lignesMaj[0].texte = libelleCourt(emp.majeur, false) + ' / ' + libelleCourt(emp.altMajeur, false);
          lignesMaj[0].taille = 13;
        }
        lignesMaj.push({
          texte: Theorie.libelleArmure(tMaj.armure, false),
          taille: 11,
          poids: 500,
          classe: 'armure-secteur'
        });
        calqueEtq.appendChild(etiquette(rMajTexte, a.milieu, lignesMaj, { fill: texteMaj, interligne: 16 }));

        const lignesMin = [{ texte: libelleCourt(emp.mineur, true), taille: 12, poids: 600 }];
        if (emp.altMineur && (emp.index === 6 || emp.index === 7)) {
          lignesMin[0].texte = libelleCourt(emp.mineur, true);
          lignesMin[0].taille = 10;
          lignesMin.push({ texte: libelleCourt(emp.altMineur, true), taille: 10, poids: 600 });
        }
        calqueEtq.appendChild(etiquette(rMinTexte, a.milieu, lignesMin, { fill: texteMin, interligne: 12 }));
      });
    }

    function majSelection(id) {
      const t = Theorie.getTonalite(id);
      secteurs.forEach(function (s) {
        const actif = s.id === id || s.altId === id;
        s.el.classList.toggle('secteur-actif', actif);
        s.el.setAttribute('aria-pressed', actif ? 'true' : 'false');
      });
      const couleur = Couleurs.couleurTonalite(t.indexQuinte, 'centre', t.id);
      moyeuDisque.setAttribute('fill', couleur);
      const texte = Couleurs.couleurTexteSur(couleur);
      moyeuNom.setAttribute('fill', texte);
      moyeuMode.setAttribute('fill', texte);
      moyeuArmure.setAttribute('fill', texte);
      moyeuNom.textContent = Theorie.nomFr(t.tonique, true);
      moyeuMode.textContent = t.mode;
      moyeuArmure.textContent = Theorie.libelleArmure(t.armure, false);
    }

    construire();
    hote.innerHTML = '';
    hote.appendChild(svg);

    /**
     * Surlignage temporaire de la fondamentale en cours dans un parcours
     * (index sur le cycle des quintes, ou null pour effacer).
     */
    function majAccordEnCours(indexQuinte, mineur) {
      /* Un seul secteur : l'anneau (majeur/mineur) de l'accord joué ; la relative reste discrète. */
      const variante = mineur ? 'mineur' : 'majeur';
      secteurs.forEach(function (s) {
        const meme = indexQuinte != null && s.index === indexQuinte;
        s.el.classList.toggle('secteur-parcours', meme && s.variante === variante);
        s.el.classList.toggle('secteur-relative', meme && s.variante !== variante);
      });
    }

    /** Grise et désactive les secteurs hors de la liste. */
    function activerTous() {
      secteurs.forEach(function (s) {
        s.el.classList.remove('secteur-inactif');
      });
    }

    function desactiverSauf(ids) {
      secteurs.forEach(function (s) {
        const ok = ids.indexOf(s.id) >= 0 || (s.altId && ids.indexOf(s.altId) >= 0);
        s.el.classList.toggle('secteur-inactif', !ok);
        if (!ok) s.el.setAttribute('tabindex', '-1');
      });
    }

    return {
      svg: svg,
      majSelection: majSelection,
      activerTous: activerTous,
      desactiverSauf: desactiverSauf,
      majAccordEnCours: majAccordEnCours
    };
  }

  global.TEC = global.TEC || {};
  global.TEC.Roue = { creer: creer };
})(typeof globalThis !== 'undefined' ? globalThis : this);
