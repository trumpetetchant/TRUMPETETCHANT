/**
 * Test de routage du module Web MIDI avec un faux MIDIAccess (aucun matériel).
 * Usage : node tests/midi-controle.js
 */
'use strict';
const assert = require('assert');
const path = require('path');
const mem = {};
global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
const M = require(path.join(__dirname, '..', 'js', 'midi-controle.js'));
const T = M._test;
const posts = [];
T.setCanal({ postMessage: m => posts.push(m) });
T.activer();
const now = { t: 1000 };
const realNow = Date.now; Date.now = () => (now.t += 200);

function envoyer(...o) { M.traiter(Uint8Array.from(o)); }
const dernier = () => T.journal[T.journal.length - 1];
let ok = 0;
function test(nom, fn) { T.journal.length = 0; posts.length = 0; fn(); ok++; console.log('ok -', nom); }

// Pads gravés : vert 44-51 = pads 1-8 ; rouge 36-43 = pads 1-8. Note On canal 10 (0x99).
const NA = [44, 45, 46, 47, 48, 49, 50, 51];
const NB = [36, 37, 38, 39, 40, 41, 42, 43];
const A = [['ouvrirRep'], ['backtrack'], ['boucle', -1], ['boucle', 1], ['playstop'], ['muet'], ['parcours', -1], ['parcours', 1]];
test('pads A (vert gravés 1-8) : notes 44-51', () => {
  for (let i = 0; i < 8; i++) {
    envoyer(0x99, NA[i], 100);
    assert.strictEqual(dernier().action, A[i][0], 'pad A' + (i + 1));
    if (A[i].length > 1) assert.strictEqual(dernier().valeur, A[i][1]);
  }
  assert.strictEqual(T.getBank(), 'A');
});
test('alias CC 28-35 canal 10 (vert, ordre des pads gravés)', () => {
  for (let i = 0; i < 8; i++) { envoyer(0xB9, 28 + i, 100); assert.strictEqual(dernier().action, A[i][0], 'alias A' + (i + 1)); }
});
test('relâchement Note On vel 0 ignoré', () => { envoyer(0x99, 44, 0); assert.strictEqual(T.journal.length, 0); });
test('pads B (rouge gravés 1-8) : notes 36-43 + bank B', () => {
  const B = ['ambiance', 'param', 'fenetre', 'fenetre', 'scene', 'param', 'fenetre', 'fenetre'];
  const vals = { 1: { nom: 'parLigne' }, 2: 3, 3: 4, 5: { nom: 'teinte' }, 6: 1, 7: 2 };
  for (let i = 0; i < 8; i++) {
    T.journal.length = 0; T.reset(); T.activer();
    if (i > 0) { /* reset remet bank A : un pad rouge précédent n'est pas nécessaire */ }
    envoyer(0x99, NB[i], 90);
    const j = T.journal[0];
    assert.strictEqual(j.action, B[i], 'pad B' + (i + 1));
    if (typeof vals[i] === 'number') assert.strictEqual(j.valeur, vals[i]);
    if (vals[i] && vals[i].nom) assert.strictEqual(j.valeur.nom, vals[i].nom);
  }
  assert.strictEqual(T.getBank(), 'B');
});
test('pad B5 (note 40) bascule ouvrir / fermer la scène (pas de 1er plan à la fermeture)', () => {
  T.reset(); T.activer();
  envoyer(0x99, 40, 90);
  assert.deepStrictEqual(T.journal.map(j => j.action), ['scene', 'premierPlan']);
  assert.strictEqual(T.journal[0].valeur, 'ouverte');
  assert.deepStrictEqual(posts.map(m => m.action), ['premierPlan']);
  assert.strictEqual(posts[0].valeur, 'tec-scene');
  T.journal.length = 0; posts.length = 0;
  envoyer(0x99, 40, 90);
  assert.deepStrictEqual(T.journal, [{ action: 'scene', valeur: 'fermee' }]);
  assert.strictEqual(posts.length, 0);
  T.journal.length = 0; posts.length = 0;
  envoyer(0x99, 40, 90);
  assert.strictEqual(T.journal[0].valeur, 'ouverte');
  assert.deepStrictEqual(T.journal.map(j => j.action), ['scene', 'premierPlan']);
  T.journal.length = 0; posts.length = 0; envoyer(0x99, 41, 90);
  assert.deepStrictEqual(dernier(), { action: 'param', valeur: { nom: 'teinte', v: 0 } });
});
test('pad A1 bascule Répertoire ↔ Parcours selon l’onglet', () => {
  assert.strictEqual(M.cibleBasculeOnglet('parcours'), 'repertoire');
  assert.strictEqual(M.cibleBasculeOnglet('justesse'), 'repertoire');
  assert.strictEqual(M.cibleBasculeOnglet('scene'), 'repertoire');
  assert.strictEqual(M.cibleBasculeOnglet('repertoire'), 'parcours');
  assert.strictEqual(M.cibleBasculeOnglet('repertoire-plus'), 'parcours');
});
test('basculerFenetre : le 2e appel ferme la même référence', () => {
  T.reset();
  assert.strictEqual(M.basculerFenetre('x.html', 'tec-x'), 'ouverte');
  assert.strictEqual(M.basculerFenetre('x.html', 'tec-x'), 'fermee');
  assert.strictEqual(M.basculerFenetre('x.html', 'tec-x'), 'ouverte');
});
test('zoom portée bascule 4 ↔ 2 mesures ; ambiance collection', () => {
  envoyer(0x99, 37, 90); assert.deepStrictEqual(dernier(), { action: 'param', valeur: { nom: 'parLigne', v: 4 } }); // déjà basculé à 2 par le test précédent
  envoyer(0x99, 37, 90); assert.strictEqual(dernier().valeur.v, 2);
  envoyer(0x99, 36, 90); const n1 = dernier().valeur; envoyer(0x99, 36, 90); assert.strictEqual(dernier().valeur, n1 + 1);
});
test('muet : bascule avec valeur booléenne', () => {
  envoyer(0x99, 49, 90); const m1 = dernier().valeur; envoyer(0x99, 49, 90);
  assert.strictEqual(dernier().action, 'muet'); assert.ok(typeof dernier().valeur === 'boolean');
  assert.ok(m1 === true);
});
test('diffusion BroadcastChannel', () => { envoyer(0x99, 46, 90); assert.strictEqual(posts.length, 1); assert.strictEqual(posts[0].action, 'boucle'); assert.strictEqual(posts[0].valeur, -1); assert.strictEqual(posts[0].tec, 'commande'); });
test('potards sans bank (CC 70-77 canal 1, même fonction après pad A ou B)', () => {
  const table = [
    ['tempo', 180], ['sens', 1], ['volume', 1], ['teinte', 180],
    ['glow', 1], ['ambiance', 1], ['persist', 1], ['eteint', 1]
  ];
  envoyer(0x99, 36, 90); // pad rouge, ne doit rien changer
  now.t += 500;
  table.forEach(function (att, i) {
    envoyer(0xb0, 70 + i, 127);
    assert.strictEqual(dernier().action, 'param', 'K' + (i + 1));
    assert.strictEqual(dernier().valeur.nom, att[0], 'K' + (i + 1));
    assert.strictEqual(dernier().valeur.v, att[1], 'K' + (i + 1));
  });
  envoyer(0x99, 48, 90); // pad vert
  now.t += 500;
  envoyer(0xb0, 70, 0); assert.deepStrictEqual(dernier(), { action: 'param', valeur: { nom: 'tempo', v: 60 } });
  envoyer(0xb0, 70, 64); assert.strictEqual(dernier().valeur.v, 120);
  envoyer(0xb0, 73, 64); assert.deepStrictEqual(dernier(), { action: 'param', valeur: { nom: 'teinte', v: 0 } });
  envoyer(0xb0, 73, 0); assert.strictEqual(dernier().valeur.v, -180);
});
test('K1 tempo relatif (crans Akai)', () => {
  T.setK1Relatif(true);
  T.params.tempo = 100;
  envoyer(0x99, 48, 90); // bank A
  now.t += 500;
  envoyer(0xb0, 70, 3); assert.strictEqual(dernier().valeur.v, 103);
  envoyer(0xb0, 70, 125); assert.strictEqual(dernier().valeur.v, 100); // 125 → -(128-125) = -3
  envoyer(0xb0, 70, 64); assert.strictEqual(dernier().valeur.v, 100); // centre : pas de changement
  T.params.tempo = 170;
  envoyer(0xb0, 70, 20); assert.strictEqual(dernier().valeur.v, 180); // borné
  T.params.tempo = 65;
  envoyer(0xb0, 70, 70); assert.strictEqual(dernier().valeur.v, 60); // 70 → -(128-70) = -58
  T.setK1Relatif(false);
});
test('pédale CC 80-83 (tout canal), 0 ignoré', () => {
  const att = ['mesure+', 'muet', 'mesure-', 'gel'];
  for (let i = 0; i < 4; i++) { envoyer(0xb2, 80 + i, 127); assert.strictEqual(dernier().action, att[i]); envoyer(0xb2, 80 + i, 0); }
  assert.strictEqual(T.journal.length, 4);
});
test('message non associé / canal 1 note clavier ignorée', () => { envoyer(0x90, 48, 100); assert.strictEqual(T.journal.length, 0); });  // même numéro mais canal 1 : ignoré
test('apprentissage pad + potard + pédale', () => {
  T.apprendre('pA1'); envoyer(0x90, 60, 100);       // note du clavier apprise sur pad A1
  assert.deepStrictEqual(T.getMapping().pA1, ['n:1:60']);
  envoyer(0x90, 60, 100); assert.strictEqual(dernier().action, 'ouvrirRep');
  T.journal.length = 0; envoyer(0xB9, 28, 100); assert.strictEqual(T.journal.length, 0); // ancienne note et alias CC remplacés
  T.apprendre('kA1'); envoyer(0xb0, 20, 5);
  assert.deepStrictEqual(T.getMapping().kA1, ['c:1:20']);
  T.apprendre('fs2'); envoyer(0xb1, 81, 0); assert.deepStrictEqual(T.getMapping().fs2, ['c:*:81']); // CC valeur 0 ignoré en apprentissage de bouton
  T.apprendre('fs2'); envoyer(0x90, 100, 50); assert.deepStrictEqual(T.getMapping().fs2, ['n:1:100']);
  envoyer(0x90, 100, 50); assert.strictEqual(dernier().action, 'muet');
  T.reset();
});
require(path.join(__dirname, '..', 'js', 'lecture-morceau.js'));
test('prochaineBarre : mesure suivante, jamais de saut arrière', () => {
  const pb = global.TEC.LectureMorceau.prochaineBarre;
  const marques = [];
  for (let i = 0; i < 8; i++) marques.push({ mesure: i + 1, t: i * 2, tour: 1 });
  assert.strictEqual(pb(marques, 0).mesure, 2);
  assert.strictEqual(pb(marques, 2.5).mesure, 3);
  assert.strictEqual(pb(marques, 2.5).t, 4);
  assert.strictEqual(pb(marques, 5).mesure, 4);
  assert.ok(pb(marques, 5).mesure > 2, 'ne revient pas 2-3 mesures en arrière');
  assert.strictEqual(pb(marques, 14), null);
  assert.strictEqual(pb([], 1), null);
});

require(path.join(__dirname, '..', 'js', 'couleurs.js'));
require(path.join(__dirname, '..', 'js', 'theorie.js'));
test('clavier → tonalité : même classe de hauteur, mode conservé, enharmonies', () => {
  const f = T.tonalitePourNote;
  assert.strictEqual(f(60, 'C').id, 'C');
  assert.strictEqual(f(72, 'G').id, 'C');          // autre octave
  assert.strictEqual(f(62, 'C').id, 'D');
  assert.strictEqual(f(63, 'C').id, 'Eb');         // Ré♯ n'existe pas en majeur : Mi♭
  assert.strictEqual(f(63, 'C').orthographeDifferente, true);
  assert.strictEqual(f(68, 'C').id, 'Ab');
  assert.strictEqual(f(70, 'C').id, 'Bb');
  assert.strictEqual(f(61, 'C').id, 'Db');         // enharmonie : orthographe principale de la roue (Ré♭)
  assert.strictEqual(f(61, 'Db').id, 'Db');        // … sauf si la tonalité courante est déjà en bémols
  assert.strictEqual(f(66, 'Gb').id, 'Gb');
  assert.strictEqual(f(71, 'Cb').id, 'Cb');
  assert.strictEqual(f(69, 'Am').id, 'Am');        // mineur conservé
  assert.strictEqual(f(60, 'Am').id, 'Cm');
  assert.strictEqual(f(63, 'Am').id, 'D#m');
  assert.strictEqual(f(63, 'Ebm').id, 'Ebm');
  assert.strictEqual(f(68, 'Abm').id, 'Abm');
  assert.strictEqual(f(66, 'F#m').id, 'F#m');
});
test('clavier hors page Parcours : aucune action nouvelle (note non associée)', () => {
  T.reset(); T.activer();
  envoyer(0x90, 60, 100);
  assert.strictEqual(T.journal.length, 0);
  envoyer(0x80, 60, 0); envoyer(0x90, 60, 0);
  assert.strictEqual(T.journal.length, 0);
});

Date.now = realNow;
console.log('MIDI : ' + ok + ' tests OK');
