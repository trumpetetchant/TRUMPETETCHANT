/**
 * midi.js — Point d'entrée prévu pour Web MIDI (MPK Mini MK3)
 * -----------------------------------------------------------
 * Non branché dans cette première version. Le fichier existe
 * pour poser l'API et éviter de tout recâbler plus tard.
 *
 * Idées de suite :
 *   - navigator.requestMIDIAccess() au choix de l'utilisateur
 *   - notes du clavier → surlignage sur la gamme / la roue
 *   - pédale (CC 64 sustain, ou interrupteur de tourne-page)
 *     à traiter dans un futur pedale.js, puis à relier ici
 *   - envoi MIDI sortant (gamme / accord vers un module)
 */
(function (global) {
  'use strict';

  const Midi = {
    etat: 'inactif',
    acces: null,

    /** La Web MIDI API est-elle proposée par le navigateur ? */
    disponible: function () {
      return typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';
    },

    /**
     * À brancher plus tard : demande l'accès MIDI et commence
     * à écouter les entrées (MPK Mini MK3, pédale, etc.).
     * @returns {Promise<void>}
     */
    initialiser: function () {
      return Promise.reject(new Error('Web MIDI n’est pas encore branché dans cette version.'));
    },

    fermer: function () {
      this.etat = 'inactif';
      this.acces = null;
    }
  };

  global.TEC = global.TEC || {};
  global.TEC.Midi = Midi;
})(typeof globalThis !== 'undefined' ? globalThis : this);
