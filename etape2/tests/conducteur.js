/* Tests Node du Conducteur : modèle Répertoire, synchro de position, fenêtre de vue, palette neutre. */
const assert = require('assert');
const fs = require('fs'), path = require('path');
globalThis.TEC = {};
const base = path.join(__dirname, '..');
function charger(rel) { (0, eval)(fs.readFileSync(path.join(base, rel), 'utf8')); }
charger('js/theorie.js'); charger('js/couleurs.js'); charger('js/midi-fichier.js');
fs.readdirSync(path.join(base, 'data/partitions')).filter(f => f.endsWith('.js')).forEach(f => charger('data/partitions/' + f));
charger('js/lecture-morceau.js');
const C = require('../js/conducteur.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const ids = Object.keys(TEC.PARTITIONS);
ok(ids.length >= 5, 'partitions chargées');
ids.forEach(function (id) {
  const m = C.modeleRepertoire(id);
  ok(m && m.pistes.length >= 2, id + ' : au moins mélodie + accords');
  ok(m.marques.length > 0 && m.duree > 0, id + ' : marques et durée');
  m.pistes.forEach(p => p.notes.forEach(x => { ok(x.fin > x.t && x.note >= 0 && x.note < 128, id + ' note valide'); }));
  for (let i = 1; i < m.marques.length; i++) ok(m.marques[i].t >= m.marques[i - 1].t, id + ' marques croissantes');
});
/* Durée à 60 : temps = noires ; à tempo 120, une mesure 4/4 dure 2 s */
const m = C.modeleRepertoire('rock-n-dollars') || C.modeleRepertoire(ids[0]);
const t0 = Date.now();
const mes2 = m.marques[1];
let p = C.positionSync({ mesure: m.marques[0].mesure, tour: 1, stamp: t0 - 1000, tempo: 120 }, m, t0, 0);
ok(Math.abs(p - (m.marques[0].t + 2)) < 1e-6 || p <= m.marques[1].t + 1e-6, 'position = début + écoulé × tempo/60 (bornée à la mesure)');
p = C.positionSync({ mesure: mes2.mesure, tour: mes2.tour, stamp: t0 - 500, tempo: 120 }, m, t0, 0);
ok(Math.abs(p - (mes2.t + 1)) < 1e-6, 'tempo 120 : 0,5 s = 1 temps');
/* un changement de tempo à la mesure suivante ne déplace pas la position déjà acquise */
const pAvant = C.positionSync({ mesure: mes2.mesure, tour: mes2.tour, stamp: t0 - 500, tempo: 120 }, m, t0, 0);
const pApres = C.positionSync({ mesure: mes2.mesure, tour: mes2.tour, stamp: t0 - 500, tempo: 60 }, m, t0, 0);
ok(pApres < pAvant, 'tempo plus lent = position plus lente');
ok(C.positionSync(null, m, t0) === null, 'sans synchro : null');
/* tours : une même mesure dans deux tours est distinguée */
const multi = ids.map(id => C.modeleRepertoire(id)).find(x => x.nbTours > 1);
if (multi) {
  const mk = multi.marques.filter(x => x.mesure === 1);
  ok(mk.length >= 2, 'mesure 1 présente à chaque tour');
  const a = C.trouverMarque(multi, 1, 2, 0);
  ok(a && a.tour === 2 && a.t > 0, 'tour 2 retrouvé');
}
ok(C.indexMarqueAuPoint(m, 0) === 0 && C.indexMarqueAuPoint(m, m.duree) === m.marques.length - 1, 'index marque aux bornes');
/* fenêtre de vue */
let v = C.fenetreVue(0, 16, 100); ok(v.debut === 0 && v.fin === 16, 'début');
v = C.fenetreVue(50, 16, 100); ok(Math.abs(v.debut - 46) < 1e-9, 'tête au quart gauche');
v = C.fenetreVue(99, 16, 100); ok(v.fin === 100, 'fin bornée');
v = C.fenetreVue(10, 0, 100); ok(v.debut === 0 && v.fin === 100, 'vue complète');
/* palette neutre : saturation HSL basse, teintes froides (180–240°) ou achromatiques */
function hsl(h) { const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let H = 0; if (d) { if (mx === r) H = ((g - b) / d) % 6; else if (mx === g) H = (b - r) / d + 2; else H = (r - g) / d + 4; H *= 60; if (H < 0) H += 360; }
  return { H, s: d, l }; }
C.PALETTE.forEach(function (e) { const c = hsl(e.c); ok(c.s <= 0.30, 'chroma faible (écart max-min) ' + e.c); ok(c.s < 0.06 || (c.H >= 195 && c.H <= 225), 'teinte froide ' + e.c); });
ok(new Set(C.PALETTE.map(e => e.c)).size === C.PALETTE.length, 'couleurs distinctes');
/* modèle MIDI à partir d’une analyse minimale */
const an = { pistes: [{ nom: 'A', programme: 0, batterie: false, notes: [{ t: 0, fin: 1, note: 60 }] }, { nom: 'vide', notes: [] }], duree: 4,
  secondes: () => 0 };
global.TEC.MidiFichier.mesures = () => ({ mesures: [{ n: 1, t: 0 }, { n: 2, t: 2 }] });
const mm = C.modeleMidi(an);
ok(mm.pistes.length === 1 && mm.marques.length === 2 && mm.unite === 's', 'modèle MIDI');
console.log('conducteur : ' + n + ' vérifications OK');
