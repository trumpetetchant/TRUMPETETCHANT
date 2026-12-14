/**
 * midi-test.js — Page d’essai : charger un .mid local, pistes, lecture, accords estimés.
 */
(function () {
  'use strict';
  const $ = function (s) { return document.querySelector(s); };
  const zone = $('#zone');
  let analyse = null;
  let grille = null;
  let ctx = null;
  let maitre = null;
  let sources = [];
  let joue = false;
  let departCtx = 0;
  let departMusical = 0;
  let vitesse = 1;
  let raf = 0;
  let file = [];
  let curseurFile = 0;
  let pompe = 0;
  let bruit = null;
  let dernierDessin = 0;
  const etatPistes = [];

  function volumeSite() {
    // Page de test : seul le curseur de la page compte (pré-réglé sur le volume du site),
    // le muet du site est ignoré ici pour éviter une page silencieuse.
    const curseur = Number($('#volume').value) / 100;
    return 0.6 * curseur;
  }

  function audio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      maitre = ctx.createGain();
      maitre.gain.value = volumeSite();
      const comp = ctx.createDynamicsCompressor();   // limiteur : évite la saturation quand tout joue
      comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 8;
      comp.attack.value = 0.005; comp.release.value = 0.15;
      maitre.connect(comp);
      comp.connect(ctx.destination);
      // bruit de batterie calculé une seule fois
      const nb = Math.floor(ctx.sampleRate * 0.05);
      bruit = ctx.createBuffer(1, nb, ctx.sampleRate);
      const dd = bruit.getChannelData(0);
      for (let i = 0; i < nb; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / nb);
    }
    if (ctx.state === 'suspended') ctx.resume();
    maitre.gain.value = volumeSite();
    return ctx;
  }

  function audible(i) {
    const e = etatPistes[i];
    if (!e) return false;
    const solo = etatPistes.some(function (x) { return x.solo; });
    if (solo) return e.solo && !e.muet;
    return !e.muet;
  }

  function formeOsc(piste) {
    if (piste.batterie) return 'batterie';
    const p = piste.programme || 0;
    if (p >= 32 && p <= 39) return 'sine';
    if (p >= 56 && p <= 63) return 'sawtooth';
    if (p >= 64 && p <= 71) return 'square';
    return 'triangle';
  }
  /* Retourne { type, banque } : banque = identifiant d'instrument échantillonné (ou null = oscillateur). */
  function forme(choix, piste) {
    const B = window.TEC && TEC.Banque;
    if (choix && choix.indexOf('banque:') === 0) return { type: formeOsc(piste), banque: choix.slice(7) };
    if (choix && choix !== 'auto') return { type: choix, banque: null };
    if (piste.batterie) return { type: 'batterie', banque: null };
    return { type: formeOsc(piste), banque: B ? B.instrumentPourProgramme(piste.programme) : null };
  }

  function majEtatSons() {
    const B = window.TEC && TEC.Banque;
    const el = $('#sons-etat');
    if (!B || !el) return;
    const e = B.etat();
    el.textContent = e.total - e.fait > 0 ? 'Chargement des sons… (' + e.fait + '/' + e.total + ')'
      : (e.erreurs ? 'Certains sons indisponibles : oscillateurs utilisés' : (e.total ? 'Sons prêts' : ''));
  }
  function precharger(ids) {
    const B = window.TEC && TEC.Banque;
    if (!B) return Promise.resolve();
    B.lier({ contexte: audio });
    const uniques = ids.filter(function (x, i) { return x && ids.indexOf(x) === i; });
    return Promise.all(uniques.map(function (id) { return B.charger(id); }));
  }
  function precharge_pistes() {
    if (!analyse) return Promise.resolve();
    const ids = [];
    analyse.pistes.forEach(function (tr, i) {
      if (!tr.notes.length || !etatPistes[i]) return;
      const f = forme(etatPistes[i].son, tr);
      if (f.banque) ids.push(f.banque);
    });
    return precharger(ids);
  }

  function noteOn(freq, quand, duree, type, vel, banque, midi) {
    const c = audio();
    const B = window.TEC && TEC.Banque;
    if (banque && B && B.prete(banque)) {
      const srcs = B.jouer({ ctx: c, dest: maitre, id: banque, midi: midi, quand: quand, duree: duree, amp: 0.9 * Math.max(0.2, vel / 127) });
      if (srcs) {
        srcs.forEach(function (src) {
          sources.push(src);
          src.onended = function () { const k = sources.indexOf(src); if (k >= 0) sources.splice(k, 1); };
        });
        return;
      }
    }
    const g = c.createGain();
    const amp = 0.07 * Math.max(0.15, vel / 127);
    g.gain.setValueAtTime(0.0001, quand);
    g.gain.exponentialRampToValueAtTime(amp, quand + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, quand + Math.max(0.04, duree));
    g.connect(maitre);
    if (type === 'batterie') {
      const src = c.createBufferSource();
      src.buffer = bruit;
      src.connect(g);
      src.start(quand);
      sources.push(src);
      return;
    }
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, quand);
    if (type === 'sawtooth' || type === 'square') {   // adoucit les timbres brillants
      const f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = Math.min(4000, freq * 4); f.Q.value = 0.7;
      osc.connect(f); f.connect(g);
    } else osc.connect(g);
    osc.start(quand);
    osc.stop(quand + Math.max(0.05, duree) + 0.02);
    osc.onended = function () { const k = sources.indexOf(osc); if (k >= 0) sources.splice(k, 1); try { g.disconnect(); } catch (e) {} };
    sources.push(osc);
  }

  function stopSources() {
    sources.forEach(function (s) { try { s.stop(); } catch (e) {} });
    sources = [];
  }

  function position() {
    if (!joue || !ctx) return departMusical;
    return departMusical + (ctx.currentTime - departCtx) * vitesse;
  }

  // Planification au fil de l'eau : seulement ~1,5 s d'avance, toutes les 100 ms
  // (préparer les 2 600 notes d'un coup peut étouffer le moteur audio de Chrome).
  function planifier(depuis) {
    stopSources();
    clearInterval(pompe);
    const c = audio();
    departCtx = c.currentTime + 0.1;
    departMusical = depuis;
    file = [];
    analyse.pistes.forEach(function (tr, i) {
      if (!audible(i)) return;
      const type = forme(etatPistes[i].son, tr);
      tr.notes.forEach(function (n) {
        if (n.fin <= depuis + 0.001) return;
        file.push({ t0: Math.max(n.t, depuis), fin: n.fin, note: n.note, vel: n.vel, type: type.type, banque: type.banque });
      });
    });
    file.sort(function (a, b) { return a.t0 - b.t0; });
    curseurFile = 0;
    pomper();
    pompe = setInterval(pomper, 100);
  }

  function pomper() {
    if (!joue || !ctx) return;
    const limite = ctx.currentTime + 1.5;
    while (curseurFile < file.length) {
      const n = file[curseurFile];
      const quand = departCtx + (n.t0 - departMusical) / vitesse;
      if (quand > limite) break;
      curseurFile++;
      if (quand < ctx.currentTime) continue;
      const duree = Math.max(0.03, (n.fin - n.t0) / vitesse);
      noteOn(440 * Math.pow(2, (n.note - 69) / 12), quand, duree, n.type, n.vel, n.banque, n.note);
    }
  }

  function lecture() {
    if (!analyse) return;
    const c = audio();
    const depuis = joue ? position() : departMusical;
    const demarrer = function () {
      majEtatSons();
      joue = true;
      planifier(Math.min(depuis, analyse.duree));
      $('#lecture').textContent = 'Reprendre / relancer';
      boucle();
    };
    const go = function () {
      // attend (au plus 4 s) le chargement des instruments ; sinon oscillateurs en repli
      Promise.race([precharge_pistes(), new Promise(function (ok) { setTimeout(ok, 4000); })]).then(demarrer, demarrer);
    };
    if (c.state !== 'running') { c.resume().then(go, go); return; }
    go();
  }

  function arret() {
    if (joue) departMusical = position();
    joue = false;
    clearInterval(pompe);
    stopSources();
    $('#lecture').textContent = 'Lecture';
    dessiner();
  }

  function boucle() {
    cancelAnimationFrame(raf);
    if (!joue) return;
    if (position() >= analyse.duree) { departMusical = 0; arret(); return; }
    const now = performance.now();
    if (now - dernierDessin > 66) { dernierDessin = now; dessiner(); }   // ~15 images/s
    raf = requestAnimationFrame(boucle);
  }

  function couleurAccord(acc) {
    if (!acc || !globalThis.TEC || !TEC.Theorie || !TEC.Couleurs) return '#333';
    const iq = TEC.Theorie.indexQuinteAccord(acc.fondamentale, acc.qualite);
    const mineur = acc.qualite === 'm' || acc.qualite === 'm7' || acc.qualite === 'dim';
    return TEC.Couleurs.couleurTonalite(iq, mineur ? 'mineur' : 'majeur');
  }

  function rendre() {
    const tb = $('#pistes');
    tb.innerHTML = '';
    etatPistes.length = 0;
    analyse.pistes.forEach(function (tr, i) {
      const e = { muet: false, solo: false, son: 'auto' };
      etatPistes.push(e);
      if (!tr.notes.length && !tr.nom) return;
      const row = document.createElement('tr');
      row.innerHTML = '<td></td><td></td><td></td><td></td><td><input type="checkbox" data-muet></td><td><input type="checkbox" data-solo></td><td></td>';
      row.children[0].textContent = tr.nom;
      row.children[1].textContent = tr.instrument || '—';
      row.children[2].textContent = tr.canaux.map(function (c) { return c + 1; }).join(', ') || '—';
      row.children[3].textContent = String(tr.notes.length);
      const sel = document.createElement('select');
      const options = [['auto', 'Selon le programme GM']];
      const BQ = window.TEC && TEC.Banque;
      if (BQ) BQ.CATALOGUE.forEach(function (c) { if (c.id !== 'synthe' && c.id !== 'cornet') options.push(['banque:' + c.id, c.nom]); });
      options.push(['sawtooth', 'Synthé : cuivre'], ['triangle', 'Synthé : doux'], ['sine', 'Synthé : sinus'], ['square', 'Synthé : carré'], ['batterie', 'Percussion (bruit)']);
      options.forEach(function (o) {
        const op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; sel.appendChild(op);
      });
      sel.value = e.son;
      sel.addEventListener('change', function () {
        e.son = sel.value;
        majEtatSons();
        precharge_pistes().then(function () { majEtatSons(); if (joue) planifier(position()); });
      });
      row.children[6].appendChild(sel);
      row.querySelector('[data-muet]').addEventListener('change', function (ev) { e.muet = ev.target.checked; if (joue) planifier(position()); });
      row.querySelector('[data-solo]').addEventListener('change', function (ev) { e.solo = ev.target.checked; if (joue) planifier(position()); });
      tb.appendChild(row);
    });

    grille = TEC.MidiFichier.mesures(analyse);
    const box = $('#mesures');
    box.innerHTML = '';
    grille.mesures.forEach(function (m) {
      const d = document.createElement('div');
      d.className = 'mes';
      d.dataset.n = m.n;
      d.style.background = couleurAccord(m.accord);
      d.textContent = m.n + ' · ' + (m.accord ? m.accord.nom : '—');
      box.appendChild(d);
    });

    const par = $('#paroles');
    par.innerHTML = '';
    if (!analyse.paroles.length) par.textContent = 'Pas de paroles dans ce fichier.';
    else analyse.paroles.forEach(function (l, i) {
      const d = document.createElement('div');
      d.dataset.i = i;
      d.textContent = l.texte;
      par.appendChild(d);
    });
    dessiner();
  }

  function dessiner() {
    if (!analyse) return;
    const cv = $('#roll');
    const g = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    g.fillStyle = '#08090b';
    g.fillRect(0, 0, W, H);
    let min = 127, max = 0;
    analyse.pistes.forEach(function (tr) { tr.notes.forEach(function (n) { min = Math.min(min, n.note); max = Math.max(max, n.note); }); });
    if (max < min) { min = 48; max = 72; }
    const span = Math.max(1, max - min + 1);
    const couleurs = ['#e0a15a','#7ec8e3','#c9a0dc','#8fbc8f','#f08080','#f0e68c','#87cefa','#dda0dd'];
    analyse.pistes.forEach(function (tr, i) {
      if (!tr.notes.length) return;
      g.fillStyle = couleurs[i % couleurs.length];
      tr.notes.forEach(function (n) {
        const x = (n.t / analyse.duree) * W;
        const w = Math.max(1, ((n.fin - n.t) / analyse.duree) * W);
        const y = H - ((n.note - min + 1) / span) * H;
        g.globalAlpha = audible(i) ? 0.85 : 0.18;
        g.fillRect(x, y, w, Math.max(1.5, H / span - 0.4));
      });
    });
    g.globalAlpha = 1;
    const t = position();
    const x = (t / Math.max(0.001, analyse.duree)) * W;
    g.strokeStyle = '#fff';
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();

    if (grille) {
      let courante = 1;
      grille.mesures.forEach(function (m) { if (t >= m.t) courante = m.n; });
      document.querySelectorAll('.mes').forEach(function (el) { el.classList.toggle('encours', Number(el.dataset.n) === courante); });
    }
    if (analyse.paroles.length) {
      let idx = -1;
      analyse.paroles.forEach(function (l, i) {
        if (analyse.secondes(l.tick) <= t) idx = i;
      });
      document.querySelectorAll('#paroles div').forEach(function (el) { el.classList.toggle('on', Number(el.dataset.i) === idx); });
    }
  }

  function charger(file) {
    if (!file) return;
    file.arrayBuffer().then(function (buf) {
      arret();
      departMusical = 0;
      analyse = TEC.MidiFichier.lire(buf);
      const tempos = analyse.tempos.map(function (t) { return t.bpm; });
      const tmin = Math.min.apply(null, tempos), tmax = Math.max.apply(null, tempos);
      const sig = analyse.signatures[0];
      const ton = analyse.tonalites[0];
      $('#resume').textContent = (analyse.titre || file.name) + ' — ' + analyse.pistes.length + ' pistes, '
        + analyse.pistes.reduce(function (s, p) { return s + p.notes.length; }, 0) + ' notes, '
        + (sig ? sig.num + '/' + sig.den : 'signature ?') + ', tonalité '
        + (ton ? ton.nom : 'non indiquée') + ', tempo '
        + (tmin === tmax ? tempos[0] : tmin + '–' + tmax) + ' BPM, durée '
        + Math.round(analyse.duree) + ' s, paroles : ' + (analyse.paroles.length ? analyse.paroles.length + ' lignes' : 'aucune');
      rendre();
      precharge_pistes().then(majEtatSons);
    }).catch(function (err) {
      $('#resume').textContent = 'Lecture impossible : ' + err.message;
    });
  }

  if (window.TEC && TEC.Banque) TEC.Banque.surEtat(majEtatSons);
  $('#fichier').addEventListener('change', function (ev) { charger(ev.target.files[0]); });
  ['dragenter', 'dragover'].forEach(function (n) { zone.addEventListener(n, function (ev) { ev.preventDefault(); zone.classList.add('survol'); }); });
  ['dragleave', 'drop'].forEach(function (n) { zone.addEventListener(n, function (ev) { ev.preventDefault(); zone.classList.remove('survol'); }); });
  zone.addEventListener('drop', function (ev) { charger(ev.dataTransfer.files[0]); });
  $('#bip').addEventListener('click', function () {
    const c = audio();
    const go = function () {
      noteOn(880, c.currentTime + 0.05, 0.5, 'sine', 127);
      $('#etat-audio').textContent = 'Son du navigateur : ' + c.state + ', volume ' + $('#volume').value + ' %';
    };
    if (c.state !== 'running') c.resume().then(go, go); else go();
  });
  $('#lecture').addEventListener('click', lecture);
  $('#arret').addEventListener('click', function () { departMusical = 0; arret(); });
  $('#vitesse').addEventListener('input', function () {
    const pos = position();
    vitesse = Number($('#vitesse').value) / 100;
    $('#vitesse-val').textContent = $('#vitesse').value + ' %';
    if (joue) { departMusical = pos; planifier(pos); }
  });
  $('#volume').addEventListener('input', function () { if (maitre) maitre.gain.value = volumeSite(); });
})();
