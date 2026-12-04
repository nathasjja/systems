/*
 * Guest data: bookings, points, credit and details.
 * Saved in this browser (localStorage), one slot per spa. When the app runs
 * inside another page (embed mode) it keeps everything in memory instead.
 * This is the seam where a real backend plugs in: replace get/update with
 * API calls and the views keep working unchanged.
 */
(function () {
  'use strict';
  var S = window.SPA_SETTINGS;
  var EMBED = /[?&]embed=1\b/.test(location.search);
  var KEY = 'spa.' + (S.business.id || 'default') + '.v1';

  function referralCode() {
    var chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    var s = '';
    for (var i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
    var prefix = (S.business.name || 'SPA').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'SPA';
    return prefix + '-' + s;
  }

  function fresh() {
    var welcome = S.features.rewards ? S.rewards.welcomePoints : 0;
    return {
      user: { name: '', email: '', phone: '' },
      bookings: [],
      points: welcome,
      lifetimePoints: welcome,
      credit: 0,
      membership: null,
      gifts: [],
      referralCode: referralCode(),
      pointsLog: welcome ? [{ label: 'Welcome gift', pts: welcome, at: Date.now() }] : [],
      created: Date.now(),
    };
  }

  var state;
  try {
    var saved = EMBED ? null : JSON.parse(localStorage.getItem(KEY));
    state = saved ? Object.assign(fresh(), saved) : fresh();
  } catch (e) {
    state = fresh();
  }

  var listeners = [];
  function save() {
    if (!EMBED) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
    }
    listeners.forEach(function (fn) { fn(state); });
  }

  window.SpaStore = {
    embedded: EMBED,
    get: function () { return state; },
    update: function (fn) { fn(state); save(); },
    reset: function () { state = fresh(); save(); },
    subscribe: function (fn) { listeners.push(fn); },
  };
})();
