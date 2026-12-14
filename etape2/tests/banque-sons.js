/**
 * Test de la banque d'instruments : format des .bin, correspondance GM, repli des basses,
 * et planification simulée (faux AudioContext) sans navigateur.
 * Usage : node tests/banque-sons.js
 */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const B = require(path.join(__dirname, '..', 'js', 'banque-sons.js'));

const dossier = path.join(__dirname, '..', 'sons');
let total = 0;
B.CATALOGUE.filter(c => !c.base && c.id !== 'synthe').forEach(c => {
  const f = path.join(dossier, c.id + '.bin');
  assert.ok(fs.existsSync(f), 'fichier manquant ' + c.id);
  const buf = fs.readFileSync(f);
  total += buf.length;
  const a = B.analyserBin(buf);
  assert.strictEqual(a.meta.nom, c.id);
  assert.strictEqual(a.meta.prog, c.prog, 'programme GM ' + c.id);
  assert.ok(a.blocs.length >= 10, 'notes ' + c.id);
  a.blocs.forEach(b => assert.ok(b.octets.length > 2000 && b.octets[0] === 0xff || b.octets[0] === 0x49, 'mp3 ' + c.id));  // 0xFF sync ou ID3
  assert.ok(buf.length < 300 * 1024, c.id + ' trop lourd : ' + buf.length);
});
assert.ok(total < 2.6 * 1024 * 1024, 'banque trop lourde : ' + total);

assert.strictEqual(B.instrumentPourProgramme(56), 'trumpet');
assert.strictEqual(B.instrumentPourProgramme(57), 'trombone');
assert.strictEqual(B.instrumentPourProgramme(0), 'acoustic_grand_piano');
assert.strictEqual(B.instrumentPourProgramme(67), 'baritone_sax');
assert.strictEqual(B.instrumentPourProgramme(100), null);

// basse repliée : fondamentale la plus grave dans la plage de l'instrument
const tuba = B.info('tuba');
const m = B.noteBasse([261.63, 329.63, 392], tuba.lo, tuba.hi);   // Do4 Mi4 Sol4 → Do dans 31-50
assert.strictEqual(m % 12, 0);
assert.ok(m >= tuba.lo && m <= tuba.hi, 'Do replié : ' + m);
const sax = B.info('baritone_sax');
const m2 = B.noteBasse([220, 277.18, 329.63], sax.lo, sax.hi);    // La3 → La dans 38-57
assert.strictEqual(m2 % 12, 9);

// choix : seuls les instruments marqués pour le rôle sont acceptés
assert.strictEqual(B.choisir('backtrack', 'trumpet'), false);
assert.strictEqual(B.choisir('melodie', 'trumpet'), true);
assert.strictEqual(B.choisir('backtrack', 'tuba'), true);
assert.strictEqual(B.choisir('melodie', 'tuba'), false);

// planification simulée avec un faux contexte : tampon le plus proche + playbackRate
const faux = (() => {
  const noeuds = [];
  const param = () => ({ value: 1, setValueAtTime() {}, linearRampToValueAtTime() {} });
  const noeud = (type) => { const n = { type, connect() {}, start(t) { n.t = t; }, stop(t) { n.fin = t; }, playbackRate: param(), gain: param(), frequency: param(), Q: param() }; noeuds.push(n); return n; };
  return {
    noeuds,
    ctx: { createBufferSource: () => noeud('src'), createGain: () => noeud('gain'), createBiquadFilter: () => noeud('filtre') }
  };
})();
B._donnees.trumpet = { meta: { boucle: [0.7, 1.9] }, tampons: [{ midi: 60, buf: { duration: 2.6 } }, { midi: 63, buf: { duration: 2.6 } }, { midi: 66, buf: { duration: 2.6 } }] };
const out = B.jouer({ ctx: faux.ctx, dest: {}, id: 'trumpet', midi: 64, quand: 1, duree: 0.5, amp: 1 });
assert.strictEqual(out.length, 1);
const src = faux.noeuds.find(n => n.type === 'src');
assert.ok(Math.abs(src.playbackRate.value - Math.pow(2, 1 / 12)) < 1e-9, 'décalage d\'un demi-ton');
assert.strictEqual(src.loop, undefined, 'note courte : pas de boucle');
assert.strictEqual(src.t, 1);
const out2 = B.jouer({ ctx: faux.ctx, dest: {}, id: 'cornet', midi: 60, quand: 2, duree: 6, amp: 1 });
const src2 = faux.noeuds.filter(n => n.type === 'src')[1];
assert.strictEqual(src2.loop, true, 'note longue d\'un instrument tenu : boucle');
assert.ok(src2.fin > 8);
assert.strictEqual(B.jouer({ ctx: faux.ctx, dest: {}, id: 'tuba', midi: 40, quand: 0, duree: 1, amp: 1 }), null, 'instrument non chargé : repli');
console.log('OK banque-sons : ' + (B.CATALOGUE.length - 2) + ' instruments, ' + Math.round(total / 1024) + ' Ko au total');
