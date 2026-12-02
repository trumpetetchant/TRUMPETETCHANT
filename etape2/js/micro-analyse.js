/**
 * micro-analyse.js — Micro + analyse du son de la trompette, partagé par « Roue néon »
 * ------------------------------------------------------------------------------------
 * Même principe que l’onglet Ambiance (ambiance.js) :
 *  - volume (RMS) lissé  → S.niveau (0–1), avec attaque vive et relâchement doux ;
 *  - attaque             → onAttaque(force) (l’enveloppe rapide dépasse la lente) ;
 *  - hauteur (YIN de justesse.js) → S.note { pc, midi, cents } et S.faux (0 juste → 1 faux) ;
 *  - entrée au choix (Silent Brass…), sans traitement (écho, bruit, gain auto coupés).
 * Rien n’est envoyé : tout reste dans le navigateur.
 */
(function (global) {
  'use strict';

  const TEC = global.TEC = global.TEC || {};
  const PAS_HAUTEUR_MS = 35;
  const TOL_JUSTE = 10, TOL_FAUX = 40;
  const clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  const mediane = function (v) {
    const s = v.slice().sort(function (a, b) { return a - b; });
    return s[Math.floor(s.length / 2)];
  };
  function fauxDe(cents) { return clamp((Math.abs(cents) - TOL_JUSTE) / (TOL_FAUX - TOL_JUSTE), 0, 1); }

  /**
   * @param {{onAttaque?:function(number), onRepli?:function()}} opts
   */
  function creer(opts) {
    opts = opts || {};
    let ctx = null, flux = null, source = null, analyseur = null, tampon = null;
    let deviceId = '', sensibilite = 50, tPas = 0;
    const S = {
      niveau: 0, lent: 0, rmsBrut: 0,
      note: null, histo: [], vuLe: 0, stable: 0, pcStable: -1,
      faux: 0, derniereAttaque: -1e9
    };

    function contraintes() {
      const audio = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
      if (deviceId) audio.deviceId = { exact: deviceId };
      return { audio: audio };
    }
    function relacher() {
      if (flux) flux.getTracks().forEach(function (t) { t.stop(); });
      flux = null;
      if (source) { try { source.disconnect(); } catch (e) { /* ignore */ } }
      source = null; analyseur = null;
    }
    function reinitialiser() {
      S.histo = []; S.note = null; S.stable = 0; S.pcStable = -1; S.faux = 0;
    }

    function lister() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return Promise.resolve([]);
      return navigator.mediaDevices.enumerateDevices().then(function (devs) {
        return devs.filter(function (d) { return d.kind === 'audioinput'; }).map(function (d, i) {
          return { id: d.deviceId, label: d.label || ('Entrée ' + (i + 1)) };
        });
      }).catch(function () { return []; });
    }

    function demarrer() {
      if (flux) return Promise.resolve();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return Promise.reject(new Error('getUserMedia indisponible'));
      }
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!ctx) ctx = new AC();
      const reveil = ctx.state === 'suspended' ? ctx.resume() : Promise.resolve();
      return reveil.then(function () {
        return navigator.mediaDevices.getUserMedia(contraintes());
      }).catch(function (err) {
        if (deviceId) {
          deviceId = '';
          if (opts.onRepli) opts.onRepli();
          return navigator.mediaDevices.getUserMedia(contraintes());
        }
        throw err;
      }).then(function (s) {
        flux = s;
        source = ctx.createMediaStreamSource(s);
        analyseur = ctx.createAnalyser();
        analyseur.fftSize = 2048;
        analyseur.smoothingTimeConstant = 0;
        tampon = new Float32Array(analyseur.fftSize);
        source.connect(analyseur);
      });
    }
    function arreter() { relacher(); reinitialiser(); S.niveau = 0; S.lent = 0; }

    /** À appeler à chaque image : met à jour S. t en ms, dt en s. */
    function analyser(t, dt) {
      const Justesse = TEC.UIJustesse;
      let rms = 0;
      if (analyseur) {
        analyseur.getFloatTimeDomainData(tampon);
        let s = 0;
        for (let i = 0; i < tampon.length; i++) s += tampon[i] * tampon[i];
        rms = Math.sqrt(s / tampon.length);
      }
      const gain = 5 * Math.pow(10, (sensibilite - 50) / 50);
      const seuilRms = 0.01 * Math.pow(10, -(sensibilite - 50) / 50);
      const cible = clamp(Math.pow(rms * gain, 0.75), 0, 1);
      const k = cible > S.niveau ? 1 - Math.exp(-dt * 30) : 1 - Math.exp(-dt * 5);
      S.niveau += (cible - S.niveau) * k;
      S.rmsBrut = rms;
      S.lent += (cible - S.lent) * (1 - Math.exp(-dt * 4));
      if (analyseur && cible > 0.12 && cible > S.lent * 1.7 + 0.05 && t - S.derniereAttaque > 140) {
        S.derniereAttaque = t;
        if (opts.onAttaque) opts.onAttaque(clamp(0.4 + cible * 0.8, 0.4, 1));
      }
      if (analyseur && Justesse && t - tPas >= PAS_HAUTEUR_MS) {
        tPas = t;
        const r = Justesse.detecterHauteur(tampon, ctx.sampleRate, { rmsMin: seuilRms });
        if (r && r.clarte > 0.8) {
          const nt = Justesse.noteDe(r.freq, 440);
          S.histo.push({ midi: nt.midi, cents: nt.cents });
          if (S.histo.length > 5) S.histo.shift();
          S.vuLe = t;
        } else if (S.histo.length) {
          S.histo.shift();
        }
        if (S.histo.length >= 3) {
          const midi = mediane(S.histo.map(function (h) { return h.midi; }));
          const cents = mediane(S.histo.filter(function (h) { return h.midi === midi; }).map(function (h) { return h.cents; }));
          const pc = ((midi % 12) + 12) % 12;
          if (pc === S.pcStable) S.stable++;
          else {
            const premiere = S.pcStable < 0;
            S.pcStable = pc; S.stable = 1;
            if (!premiere && t - S.derniereAttaque > 140 && S.niveau > 0.08) {
              S.derniereAttaque = t;
              if (opts.onAttaque) opts.onAttaque(0.5);
            }
          }
          S.note = { pc: pc, midi: midi, cents: cents };
        } else if (!S.histo.length) {
          S.note = null; S.pcStable = -1; S.stable = 0;
        }
      }
      const fauxCible = (S.note && S.niveau > 0.02) ? fauxDe(S.note.cents) : 0;
      S.faux += (fauxCible - S.faux) * (1 - Math.exp(-dt * 6));
    }

    return {
      S: S, lister: lister, demarrer: demarrer, arreter: arreter, analyser: analyser,
      actif: function () { return !!flux; },
      getDevice: function () { return deviceId; },
      setDevice: function (id) { deviceId = id || ''; },
      setSensibilite: function (v) { sensibilite = clamp(+v || 0, 0, 100); }
    };
  }

  TEC.MicroAnalyse = { creer: creer, fauxDe: fauxDe };
  if (typeof module !== 'undefined' && module.exports) module.exports = TEC.MicroAnalyse;
})(typeof globalThis !== 'undefined' ? globalThis : this);
