/*
 * Configuration for the offline edition of Break Room Blitz.
 *
 * This module defines application defaults and exposes a global APP
 * object.  It intentionally disables any remote persistence so the
 * application can run purely from a local filesystem or simple web
 * server.  Administrators can override the owner passcode by setting
 * the ADMIN_PASSCODE global before loading this script.
 */

(function(){
  const APP = {
    // A passcode used to unlock the admin panel.  In production this
    // should be a strong, random value.  You can override it at run
    // time by defining a global `ADMIN_PASSCODE` in a script tag prior
    // to loading this file.
    OWNER_PASSCODE: window.ADMIN_PASSCODE || 'dwight-rules-1982',
    DEFAULTS: {
      BASE_CORRECT: 100,
      SPEED_MAX: 50,
      FIRST_CORRECT: 100,
      TIME_PER_Q: 25,
      SHUFFLE_Q: true,
      SHUFFLE_A: true,
      SOLO_RETENTION_DAYS: 7
    },
    /**
     * Derive the list of enabled question sets from the global PACKS array.
     * Each pack descriptor becomes a simple object with id, title and
     * path.  Administrators can disable packs via the admin panel, which
     * stores an array of disabled packIds in localStorage.
     */
    get QUESTION_SETS() {
      const packs = window.PACKS || [];
      let disabled = [];
      try {
        disabled = JSON.parse(localStorage.getItem('ct_disabled_packs') || '[]');
      } catch {
        disabled = [];
      }
      return packs.filter(p => !disabled.includes(p.packId)).map(p => ({
        id: p.packId,
        title: p.title,
        path: p.path
      }));
    }
  };

  // Stub object for Firebase.  The original version relied on Firestore
  // for persistence.  This rebuild disables Firebase entirely.  Should
  // remote persistence be desired again in the future, set `enabled`
  // to true and provide valid config values.
  const FB = {
    enabled: false,
    config: {},
    paths: {
      soloScores: 'soloScores',
      matches: 'matches'
    }
  };

  // Expose globally
  window.APP = APP;
  window.FB = FB;
})();