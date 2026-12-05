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

// Pads bank A (Note On canal 10 = 0x99)
const A = ['muet', 'figure', 'mesure+', 'mesure-', 'fenetre', 'fenetre', 'fenetre', 'fenetre'];
test('pads A CC 28-35', () => {
  for (let i = 0; i < 8; i++) {
    envoyer(0xB9, 28 + i, 100);
    assert.strictEqual(dernier().action, A[i]);
  }
  assert.deepStrictEqual(T.journal.filter(j => j.action === 'fenetre').map(j => j.valeur), [1, 2, 3, 4]);
  assert.strictEqual(T.getBank(), 'A');
});
test('relâchement Note On vel 0 ignoré', () => { envoyer(0x99, 40, 0); assert.strictEqual(T.journal.length, 0); });
test('pads B notes 40-47 + bank B', () => {
  const B = ['flash', 'gel', 'style', 'efface', 'ambiance', 'plein', 'parcours', 'parcours'];
  for (let i = 0; i < 8; i++) { envoyer(0x99, 40 + i, 90); assert.strictEqual(dernier().action, B[i]); }
  assert.strictEqual(T.getBank(), 'B');
  assert.strictEqual(T.journal[6].valeur, 1); assert.strictEqual(T.journal[7].valeur, -1);
});
test('toggles : gel, style, muet', () => {
  envoyer(0x99, 41, 90); assert.strictEqual(dernier().valeur, false);   // gel (déjà actif → dégelé)
  envoyer(0x99, 42, 90); const s1 = dernier().valeur; envoyer(0x99, 42, 90); assert.notStrictEqual(dernier().valeur, s1);
  envoyer(0xB9, 28, 90); const m1 = dernier().valeur; envoyer(0xB9, 28, 90); assert.strictEqual(dernier().action, 'muet'); assert.ok(typeof dernier().valeur === 'boolean');
  assert.ok(m1 === true);
});
test('diffusion BroadcastChannel', () => { envoyer(0xB9, 30, 90); assert.strictEqual(posts.length, 1); assert.strictEqual(posts[0].action, 'mesure+'); assert.strictEqual(posts[0].tec, 'commande'); });
test('potards bank B puis A (mêmes CC 70-77 canal 1)', () => {
  envoyer(0x99, 40, 90); // bank B
  envoyer(0xb0, 71, 127); assert.deepStrictEqual(dernier(), { action: 'param', valeur: { nom: 'halo', v: 1 } });
  envoyer(0xb0, 75, 0); assert.strictEqual(dernier().valeur.nom, 'teinte');
  envoyer(0xb0, 76, 127); assert.strictEqual(dernier().valeur.nom, 'zoom');
  envoyer(0xB9, 28, 90); // bank A
  now.t += 500;
  envoyer(0xb0, 70, 127); assert.strictEqual(dernier().valeur.nom, 'tempo');
  envoyer(0xb0, 77, 127); assert.strictEqual(dernier().valeur.nom, 'teinte');
  envoyer(0xb0, 74, 127); assert.strictEqual(dernier().valeur.nom, 'glow');
  envoyer(0xb0, 75, 127); assert.strictEqual(dernier().valeur.nom, 'eteint');
  envoyer(0xb0, 73, 127); assert.strictEqual(dernier().valeur.nom, 'persist');
});
test('pédale CC 80-83 (tout canal), 0 ignoré', () => {
  const att = ['mesure+', 'muet', 'mesure-', 'gel'];
  for (let i = 0; i < 4; i++) { envoyer(0xb2, 80 + i, 127); assert.strictEqual(dernier().action, att[i]); envoyer(0xb2, 80 + i, 0); }
  assert.strictEqual(T.journal.length, 4);
});
test('message non associé / canal 1 note clavier ignorée', () => { envoyer(0x90, 48, 100); assert.strictEqual(T.journal.length, 0); });
test('apprentissage pad + potard + pédale', () => {
  T.apprendre('pA1'); envoyer(0x90, 60, 100);       // note du clavier apprise sur pad A1
  assert.deepStrictEqual(T.getMapping().pA1, ['n:1:60']);
  envoyer(0x90, 60, 100); assert.strictEqual(dernier().action, 'muet');
  T.journal.length = 0; envoyer(0xB9, 28, 100); assert.strictEqual(T.journal.length, 0); // l'ancienne note n'est plus associée
  T.apprendre('kA1'); envoyer(0xb0, 20, 5);
  assert.deepStrictEqual(T.getMapping().kA1, ['c:1:20']); assert.deepStrictEqual(T.getMapping().kB1, ['c:1:20']);
  T.apprendre('fs2'); envoyer(0xb1, 81, 0); assert.deepStrictEqual(T.getMapping().fs2, ['c:*:81']); // CC valeur 0 ignoré en apprentissage de bouton
  T.apprendre('fs2'); envoyer(0x90, 100, 50); assert.deepStrictEqual(T.getMapping().fs2, ['n:1:100']);
  envoyer(0x90, 100, 50); assert.strictEqual(dernier().action, 'muet');
  T.reset();
});
Date.now = realNow;
console.log('MIDI : ' + ok + ' tests OK');
