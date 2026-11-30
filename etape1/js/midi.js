/**
 * midi.js — Point d'entrée prévu pour Web MIDI (MPK Mini MK3)
 *           et pour une liaison visuelle avec HeavyM.
 * -----------------------------------------------------------
 * Cette version n'envoie pas encore de MIDI réel. Elle expose
 * un événement « changement d'accord » (callback) que le
 * parcours déclenche à chaque nouvel accord : plus tard, on
 * pourra y brancher l'émission d'une note ou d'un CC vers HeavyM.
 *
 * Idées de suite :
 *   - navigator.requestMIDIAccess() au choix de l'utilisateur
 *   - notes du clavier → surlignage sur la gamme / la roue
 *   - pédale (CC 64, ou interrupteur de tourne-page)
 *   - annoncerAccord() → note / CC / couleur vers HeavyM
 */
(function (global) {
  'use strict';

  const ecouteursAccord = [];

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
    },

    /**
     * Enregistre un callback appelé à chaque changement d'accord
     * du parcours (et, plus tard, d'autres séquences).
     * @param {function(object):void} callback
     * @returns {function():void} fonction de désinscription
     */
    onChangementAccord: function (callback) {
      if (typeof callback !== 'function') return function () {};
      ecouteursAccord.push(callback);
      return function () {
        const i = ecouteursAccord.indexOf(callback);
        if (i >= 0) ecouteursAccord.splice(i, 1);
      };
    },

    /**
     * Notifie les écouteurs. Ne transmet rien en MIDI pour l'instant.
     * `info` typique : { etape, symbole, symboleEcrit, couleur, indexQuinte, accord }.
     * Point d'accroche HeavyM : y envoyer plus tard une note ou un CC.
     */
    annoncerAccord: function (info) {
      ecouteursAccord.slice().forEach(function (cb) {
        try { cb(info); } catch (err) { console.error(err); }
      });
    }
  };

  global.TEC = global.TEC || {};
  global.TEC.Midi = Midi;
})(typeof globalThis !== 'undefined' ? globalThis : this);
