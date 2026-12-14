/**
 * Analyse du MIDI de test s’il est présent hors dépôt public.
 * Usage : node tests/midi-fichier.js [chemin.mid]
 */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const M = require('../js/midi-fichier.js');
const chemin = process.argv[2] || '/workspace/TRUMPETETCHANT_p_midi/test1.mid';
if (!fs.existsSync(chemin)) {
  console.log('SKIP : fichier absent', chemin);
  process.exit(0);
}
const a = M.lire(fs.readFileSync(chemin));
assert.strictEqual(a.format, 1);
assert.strictEqual(a.ppq, 120);
assert.strictEqual(a.titre, 'NEW YORK, NEW YORK');
assert.strictEqual(a.tonalites[0].nom, 'D');
assert.strictEqual(a.signatures[0].num, 4);
assert.strictEqual(a.signatures[0].den, 4);
assert.ok(a.duree > 180 && a.duree < 195, 'durée ' + a.duree);
const nommees = a.pistes.filter(p => p.notes.length);
assert.strictEqual(nommees.length, 15);
const mel = a.pistes.find(p => p.nom === 'Melody');
assert.strictEqual(mel.programme, 11);
assert.strictEqual(mel.notes.length, 209);
const trp = a.pistes.find(p => p.nom === 'Trombone 1' ? false : p.nom === 'Trumpet 1');
assert.strictEqual(trp.programme, 56);
assert.ok(a.pistes.some(p => p.batterie && p.notes.length === 849));
assert.ok(a.paroles.length >= 10, 'paroles karaoke');
assert.ok(a.tempos[0].bpm > 108 && a.tempos[0].bpm < 110);
const mes = M.mesures(a);
assert.ok(mes.mesures.length >= 80);
assert.ok(mes.mesures.some(m => m.accord && m.accord.fondamentale === 'D'));
// simulation de planification : toutes les notes ont un temps croissant dans la durée
let prev = -1;
let n = 0;
a.pistes.forEach(tr => tr.notes.forEach(note => {
  assert.ok(note.t >= 0 && note.fin >= note.t);
  assert.ok(note.fin <= a.duree + 0.05);
  n++;
}));
assert.ok(n > 2000);
console.log('OK midi-fichier :', a.titre, a.pistes.length, 'pistes,', n, 'notes,', a.paroles.length, 'lignes,', mes.mesures.length, 'mesures');
