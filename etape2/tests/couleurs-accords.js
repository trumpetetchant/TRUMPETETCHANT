/**
 * Compare la couleur d’un accord (grille, portée) à celle de la roue néon.
 * Convention roue : un mineur prend la case de sa relative majeure (pc + 3).
 * Usage : node tests/couleurs-accords.js
 */
'use strict';
const path = require('path');
const js = path.join(__dirname, '..', 'js');
const Th = require(path.join(js, 'theorie.js'));
const Couleurs = require(path.join(js, 'couleurs.js'));
const fs = require('fs');

function indexRoue(fond, qualite) {
  const a = Th.fondEtQualite(fond, qualite);
  const pc = Th.pitchClass(a.fond);
  const mineur = Th.estQualiteMineure(a.qualite);
  /* Même formule que caseDeAccord dans roue-neon.js (sans le +12 de l’anneau). */
  return mineur ? Th.indexQuinteDePc(pc + 3) : Th.indexQuinteDePc(pc);
}

function couleurRoue(fond, qualite) {
  const a = Th.fondEtQualite(fond, qualite);
  const iq = indexRoue(a.fond, a.qualite);
  return Couleurs.couleurTonalite(iq, Th.estQualiteMineure(a.qualite) ? 'mineur' : 'majeur');
}

function couleurPartagee(fond, qualite) {
  /* Grille (couleurDe) et portée (accordPourMesure / couleurIndex / couleurAccord). */
  const a = Th.fondEtQualite(fond, qualite);
  const iq = Th.indexQuinteAccord(a.fond, a.qualite);
  return Couleurs.couleurTonalite(iq, Th.estQualiteMineure(a.qualite) ? 'mineur' : 'majeur');
}

const TON_MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
const TON_MIN = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'Ebm', 'A#m', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm', 'Abm'];
const VARIANTES = ['C#m', 'Dbm', 'G#m', 'Abm', 'D#m', 'Ebm', 'A#m', 'Bbm', 'F#', 'Gb', 'C#7', 'G#°', 'Bbm', 'Db', 'C♯m', 'Sol#m', 'G♯m'];

const cas = [];
TON_MAJ.forEach(function (id) { cas.push([id, 'maj']); });
TON_MIN.forEach(function (id) { cas.push([id, null]); });
VARIANTES.forEach(function (id) { cas.push([id, null]); });

/* Dbm n’est pas une tonalité du catalogue : on passe la fondamentale + qualité. */
function normaliserCas(nom, qualite) {
  if (nom === 'Dbm') return ['Db', 'min'];
  if (nom === 'Sol#m') return ['G#', 'min']; /* alias informel, on teste G#m à part */
  return [nom, qualite];
}

let echecs = [];
const vus = new Set();
cas.forEach(function (pair) {
  let nom = pair[0], q = pair[1];
  if (nom === 'Sol#m') {
    /* pas un symbole anglais ; on s’assure juste que G#m est déjà couvert */
    return;
  }
  const key = nom + '|' + (q || '');
  if (vus.has(key)) return;
  vus.add(key);
  try {
    const nq = normaliserCas(nom, q);
    const roue = couleurRoue(nq[0], nq[1]);
    const grille = couleurPartagee(nq[0], nq[1]);
    const portee = couleurPartagee(nq[0], nq[1]); /* même fonction partagée */
    if (grille !== roue || portee !== roue) {
      echecs.push({ nom: nom, roue: roue, grille: grille, portee: portee, iq: Th.indexQuinteAccord(nq[0], nq[1]) });
    }
  } catch (e) {
    echecs.push({ nom: nom, erreur: e.message });
  }
});

/* Les 24 cases de la roue : la mineure d’un secteur a l’index du majeur (relative). */
Th.EMPLACEMENTS_ROUE.forEach(function (emp) {
  const iqMaj = Th.indexQuinteAccord(emp.majeur, 'maj');
  const iqMin = Th.indexQuinteAccord(emp.mineur);
  if (iqMaj !== emp.index || iqMin !== emp.index) {
    echecs.push({ nom: 'secteur ' + emp.index, attendu: emp.index, maj: iqMaj, min: iqMin, mineur: emp.mineur, majeur: emp.majeur });
  }
  if (emp.altMineur) {
    const iqAlt = Th.indexQuinteAccord(emp.altMineur);
    if (iqAlt !== emp.index) echecs.push({ nom: emp.altMineur, attendu: emp.index, obtenu: iqAlt });
  }
  if (emp.altMajeur) {
    const iqAlt = Th.indexQuinteAccord(emp.altMajeur, 'maj');
    if (iqAlt !== emp.index) echecs.push({ nom: emp.altMajeur, attendu: emp.index, obtenu: iqAlt });
  }
});

/* Les fichiers grille / portée / parcours / répertoire doivent appeler la fonction partagée. */
['js/grille.js', 'js/projection.js', 'js/parcours.js', 'js/repertoire.js', 'js/ui-parcours.js'].forEach(function (f) {
  const src = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  if (!src.includes('indexQuinteAccord')) {
    echecs.push({ nom: 'source ' + f, erreur: 'n’utilise pas indexQuinteAccord' });
  }
});

if (echecs.length) {
  console.error('ÉCHECS', echecs.length);
  echecs.forEach(function (e) { console.error(e); });
  process.exit(1);
}
console.log('OK', vus.size, 'accords + 12 secteurs de la roue : grille et portée = roue.');
/* Aperçu des cas signalés */
['C#m', 'G#m', 'Dbm', 'Abm', 'Am', 'C', 'F#', 'Gb'].forEach(function (n) {
  const q = /m$/.test(n) && n !== 'Am' || n.slice(-1) === 'm' ? null : (n === 'Am' ? null : 'maj');
  const a = n.endsWith('m') && n !== 'Am' || ['Am', 'C#m', 'G#m', 'Dbm', 'Abm'].indexOf(n) >= 0 ? [n, n.endsWith('m') ? null : 'maj'] : [n, 'maj'];
  try {
    console.log(n, Th.indexQuinteAccord(a[0], a[1]), couleurPartagee(a[0], a[1]));
  } catch (e) { console.log(n, e.message); }
});
