/**
 * midi-bibliotheque.js — « Bibliothèque GitHub privée » de l’onglet MIDI (conducteur.html?mode=midi)
 * Liste le dossier midi/ du dépôt privé trumpetetchant/TRUMPETETCHANT_p via l’API GitHub, avec un jeton
 * en lecture seule saisi par Mathieu et stocké uniquement dans localStorage (jamais publié, jamais journalisé).
 * Le fichier choisi est passé au chargeur MIDI existant (#cd-fichier → chargerFichier).
 */
(function (global) {
  'use strict';
  if (typeof document === 'undefined') return;
  const modeTab = /[?&]mode=midi/.test(location.search);
  const modePublic = /[?&]public=1/.test(location.search);
  if (!modeTab || modePublic) return;
  const DEPOT = 'trumpetetchant/TRUMPETETCHANT_p';
  const DOSSIER = 'midi';
  const CLE_JETON = 'tec-gh-midi-token';
  const API = 'https://api.github.com/repos/' + DEPOT + '/contents/' + DOSSIER;
  const $ = function (s) { return document.querySelector(s); };

  function jeton() { try { return localStorage.getItem(CLE_JETON) || ''; } catch (e) { return ''; } }
  function etat(txt) { const e = $('#cd-gh-etat'); if (e) e.textContent = txt; }
  function libelle(nom) { return nom.replace(/\.(kar\.)?(mid|midi|kar)$/i, '').replace(/_/g, ' ').trim(); }
  function erreurHttp(st) {
    if (st === 401) return 'Jeton invalide ou expiré (401)';
    if (st === 403) return 'Accès refusé : jeton sans droit de lecture sur ' + DEPOT + ' (403)';
    if (st === 404) return 'Dossier ' + DOSSIER + '/ introuvable ou jeton sans accès à ' + DEPOT + ' (404)';
    return 'Erreur GitHub (' + st + ')';
  }
  function entetes(accept) { return { Authorization: 'Bearer ' + jeton(), Accept: accept, 'X-GitHub-Api-Version': '2022-11-28' }; }

  function lister() {
    const sel = $('#cd-gh-liste');
    if (!jeton()) { sel.innerHTML = '<option value="">— Bibliothèque GitHub —</option>'; etat('Saisis ton jeton GitHub (lecture seule sur TRUMPETETCHANT_p) pour charger la liste'); return; }
    etat('Chargement de la liste…');
    fetch(API, { headers: entetes('application/vnd.github+json'), cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(erreurHttp(r.status));
      return r.json();
    }).then(function (liste) {
      const fichiers = (Array.isArray(liste) ? liste : []).filter(function (f) { return f.type === 'file' && /\.(mid|midi|kar)$/i.test(f.name); })
        .sort(function (a, b) { return libelle(a.name).localeCompare(libelle(b.name), 'fr', { sensitivity: 'base' }); });
      sel.innerHTML = '<option value="">— Choisir un titre —</option>' + fichiers.map(function (f) {
        const n = f.name.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
        return '<option value="' + n + '">' + libelle(f.name).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</option>';
      }).join('');
      etat(fichiers.length + ' fichier' + (fichiers.length > 1 ? 's' : '') + ' disponible' + (fichiers.length > 1 ? 's' : ''));
    }).catch(function (err) { etat(err && err.message && /^[A-ZÉ]/.test(err.message) ? err.message : 'Liste indisponible (réseau ?)'); });
  }

  function charger(nom) {
    if (!nom || !jeton()) return;
    etat('Chargement de ' + libelle(nom) + '…');
    fetch(API + '/' + encodeURIComponent(nom), { headers: entetes('application/vnd.github.raw+json'), cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(erreurHttp(r.status));
      return r.arrayBuffer();
    }).then(function (buf) {
      const entree = $('#cd-fichier');
      const dt = new DataTransfer();
      dt.items.add(new File([buf], nom, { type: 'audio/midi' }));
      entree.files = dt.files;
      entree.dispatchEvent(new Event('change'));
      etat('Chargé : ' + libelle(nom));
    }).catch(function (err) { etat('Échec du chargement : ' + (err && err.message ? err.message : 'réseau')); });
  }

  function init() {
    const bloc = $('#cd-gh-biblio');
    if (!bloc) return;
    bloc.hidden = false;
    const panneau = $('#cd-gh-jeton'), champ = $('#cd-gh-token');
    $('#cd-gh-btn-jeton').addEventListener('click', function () {
      panneau.hidden = !panneau.hidden;
      this.setAttribute('aria-expanded', String(!panneau.hidden));
      if (!panneau.hidden) champ.focus();
    });
    $('#cd-gh-enregistrer').addEventListener('click', function () {
      const v = champ.value.trim();
      if (!v) { etat('Colle d’abord ton jeton dans le champ'); return; }
      try { localStorage.setItem(CLE_JETON, v); } catch (e) { etat('Stockage local indisponible'); return; }
      champ.value = ''; panneau.hidden = true;
      $('#cd-gh-btn-jeton').setAttribute('aria-expanded', 'false');
      lister();
    });
    champ.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); $('#cd-gh-enregistrer').click(); } });
    $('#cd-gh-effacer').addEventListener('click', function () {
      try { localStorage.removeItem(CLE_JETON); } catch (e) { /* ignore */ }
      champ.value = '';
      lister();
      etat('Jeton effacé de ce navigateur');
    });
    $('#cd-gh-actualiser').addEventListener('click', lister);
    $('#cd-gh-liste').addEventListener('change', function (ev) { charger(ev.target.value); });
    if (!jeton()) { panneau.hidden = false; $('#cd-gh-btn-jeton').setAttribute('aria-expanded', 'true'); }
    lister();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof globalThis !== 'undefined' ? globalThis : this);
