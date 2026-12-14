/**
 * construire-banque.js — Fabrique les fichiers etape2/sons/<instrument>.bin
 * à partir des soundfonts pré-rendues FluidR3_GM de gleitz/midi-js-soundfonts (CC BY 3.0).
 * Usage : node etape2/tools/construire-banque.js [instrument ...]   (ffmpeg requis)
 * Allège : une note sur trois (le moteur décale la hauteur par playbackRate), mono, 32 kHz, 2,6 s,
 * niveau égalisé. Format .bin : « TECB » + uint32 longueur JSON + JSON + données mp3 concaténées.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const cp = require('child_process');

const BASE = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/';
const SORTIE = path.join(__dirname, '..', 'sons');
const PAS = 3;
const DUREE = 2.6;
const CIBLE_DB = -18;
/* nom du fichier source → { prog GM, plage MIDI, soutenu (boucle) } */
const INSTRUMENTS = {
  trumpet: { prog: 56, min: 52, max: 90, soutenu: true },
  trombone: { prog: 57, min: 36, max: 78, soutenu: true },
  tuba: { prog: 58, min: 24, max: 66, soutenu: true },
  french_horn: { prog: 60, min: 40, max: 84, soutenu: true },
  baritone_sax: { prog: 67, min: 34, max: 80, soutenu: true },
  alto_sax: { prog: 65, min: 50, max: 90, soutenu: true },
  tenor_sax: { prog: 66, min: 42, max: 85, soutenu: true },
  acoustic_bass: { prog: 32, min: 28, max: 60, soutenu: false },
  electric_bass_finger: { prog: 33, min: 28, max: 60, soutenu: false },
  acoustic_grand_piano: { prog: 0, min: 36, max: 96, soutenu: false },
  string_ensemble_1: { prog: 48, min: 36, max: 96, soutenu: true },
  vibraphone: { prog: 11, min: 53, max: 89, soutenu: false }
};
const NOMS = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
function midiDe(nom) {
  const m = /^([A-G][b]?)(\d)$/.exec(nom);
  return (parseInt(m[2], 10) + 1) * 12 + NOMS[m[1]];
}

async function telecharger(nom) {
  const r = await fetch(BASE + nom + '-mp3.js');
  if (!r.ok) throw new Error(nom + ' : HTTP ' + r.status);
  return r.text();
}
function sh(args) { return cp.spawnSync('ffmpeg', ['-v', 'error', '-y'].concat(args), { encoding: 'utf8' }); }

async function construire(nom) {
  const cfg = INSTRUMENTS[nom];
  const src = await telecharger(nom);
  const tous = {};
  const re = /"([A-G]b?\d)"\s*:\s*"data:audio\/mp3;base64,([^"]+)"/g;
  let m;
  while ((m = re.exec(src))) tous[midiDe(m[1])] = Buffer.from(m[2], 'base64');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'banque-'));
  const notes = [];
  const blocs = [];
  let offset = 0;
  for (let n = cfg.min; n <= cfg.max; n += PAS) {
    let buf = tous[n];
    if (!buf) continue;
    const a = path.join(tmp, n + '.mp3');
    fs.writeFileSync(a, buf);
    const w = path.join(tmp, n + '.wav');
    let r = sh(['-i', a, '-ac', '1', '-ar', '32000', '-t', String(DUREE), w]);
    if (r.status) throw new Error(r.stderr);
    const vd = cp.spawnSync('ffmpeg', ['-hide_banner', '-i', w, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
    const mm = /mean_volume:\s*(-?[\d.]+) dB/.exec(vd.stderr || '');
    let gain = mm ? CIBLE_DB - parseFloat(mm[1]) : 0;
    gain = Math.max(-12, Math.min(18, gain));
    const out = path.join(tmp, n + '.out.mp3');
    r = sh(['-i', w, '-af', 'volume=' + gain.toFixed(2) + 'dB,alimiter=limit=0.95,afade=t=out:st=' + (DUREE - 0.3) + ':d=0.3', '-codec:a', 'libmp3lame', '-b:a', '40k', out]);
    if (r.status) throw new Error(r.stderr);
    const data = fs.readFileSync(out);
    notes.push([n, offset, data.length]);
    blocs.push(data);
    offset += data.length;
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  const meta = {
    nom: nom, prog: cfg.prog, duree: DUREE,
    boucle: cfg.soutenu ? [0.7, 1.9] : null,
    notes: notes
  };
  const json = Buffer.from(JSON.stringify(meta), 'utf8');
  const head = Buffer.alloc(8);
  head.write('TECB', 0, 'ascii');
  head.writeUInt32BE(json.length, 4);
  const fichier = path.join(SORTIE, nom + '.bin');
  fs.writeFileSync(fichier, Buffer.concat([head, json].concat(blocs)));
  return { nom: nom, notes: notes.length, octets: fs.statSync(fichier).size };
}

(async function () {
  const liste = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(INSTRUMENTS);
  fs.mkdirSync(SORTIE, { recursive: true });
  let total = 0;
  for (const nom of liste) {
    if (!INSTRUMENTS[nom]) { console.log('inconnu', nom); continue; }
    const r = await construire(nom);
    total += r.octets;
    console.log(r.nom, r.notes + ' notes', Math.round(r.octets / 1024) + ' Ko');
  }
  console.log('total', Math.round(total / 1024) + ' Ko');
})().catch(function (e) { console.error(e); process.exit(1); });
