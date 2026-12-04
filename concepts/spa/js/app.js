/*
 * Ready-made spa booking app, by KRIYĀ Systems.
 * Vanilla JS single-page app (no build step). Hash routing, view functions
 * that return HTML, one delegated event handler for all interactions.
 *
 * Everything about the spa comes from js/settings.js (window.SPA_SETTINGS).
 * Add ?embed=1 to the address to run it inside another page: it then keeps
 * data in memory and takes new settings live through postMessage
 * ({ type: 'spa:configure', settings: {...} }), and reports bookings back
 * ({ type: 'spa:bookings', bookings: [...] }).
 */
(function () {
  'use strict';

  var S = window.SPA_SETTINGS;
  var Store = window.SpaStore;
  var EMBED = Store.embedded;
  var view = document.getElementById('view');

  /* ------------------------------------------------------------------ *
   * Settings → the shape the views use
   * ------------------------------------------------------------------ */
  var D = {};
  function toMin(hhmm) { var p = String(hhmm).split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }
  function prep() {
    var b = S.business;
    D.spa = {
      id: b.id || 'spa', name: b.name || 'Spa', tagline: b.tagline || '', address: b.address || '', city: b.city || '',
      rating: b.rating, reviewCount: b.reviewCount || 0,
      open: toMin(S.hours.open), close: toMin(S.hours.close),
      currency: S.money.currency, locale: S.money.locale || 'en-US', unit: S.money.pointUnit || 1,
    };
    D.on = S.features;
    D.offers = S.offers;
    D.moods = S.moods;
    D.categories = S.categories;
    D.services = S.services.filter(function (s) { return !s.off; });
    D.addOns = S.addOns;
    D.therapists = S.therapists;
    D.club = S.membership.name;
    D.memberships = S.membership.plans;
    D.tiers = S.rewards.tiers;
    D.rewards = S.rewards.redeem.map(function (r) { return { id: r.id, pts: r.pts, credit: r.credit, label: money(r.credit) + ' credit' }; });
    D.reviews = S.reviews;
    DAYS_AHEAD = S.booking.daysAhead || 21;
    LAST_MINUTE_HOURS = S.offers.lastMinuteHours || 12;
  }
  /* Merges new settings in (arrays are replaced whole). */
  function merge(into, from) {
    Object.keys(from).forEach(function (k) {
      var v = from[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && into[k] && typeof into[k] === 'object' && !Array.isArray(into[k])) merge(into[k], v);
      else into[k] = v;
    });
  }

  /* ------------------------------------------------------------------ *
   * Icons (24px line set)
   * ------------------------------------------------------------------ */
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13"/><path d="M12 8C10 4 6 4 6 6.5S9 8 12 8c3 0 6-.5 6-1.5S14 4 12 8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    sparkle: '<path d="M12 3c.5 4.5 2 6 6.5 6.5-4.5.5-6 2-6.5 6.5-.5-4.5-2-6-6.5-6.5C10 9 11.5 7.5 12 3z"/><path d="M18.5 15c.2 1.8.8 2.4 2.5 2.5-1.7.2-2.3.8-2.5 2.5-.2-1.7-.8-2.3-2.5-2.5 1.7-.1 2.3-.7 2.5-2.5z"/>',
    leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19 13 11"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
    pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',
    share: '<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    crown: '<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4 1.5 4.5 4"/>',
    cake: '<path d="M4 21V13a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8M2 21h20"/><path d="M4 16c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0M12 11V7"/><path d="M12 3.5c.8.8.8 2 0 2.5-.8-.5-.8-1.7 0-2.5z"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    message: '<path d="M4 5h16v11H8l-4 4z"/>',
    wave: '<path d="M2 12c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1.5"/><path d="M2 17c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1.5"/><path d="M2 7c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1.5"/>',
  };
  function icon(name, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  var CAT_ICON = { Massage: 'wave', Facial: 'sparkle', Body: 'leaf', Thermal: 'drop', Mind: 'moon' };
  function catIcon(c) { return CAT_ICON[c] || 'sparkle'; }

  /* ------------------------------------------------------------------ *
   * Brand colour → the app's colour variables, for light and dark mode
   * ------------------------------------------------------------------ */
  function rgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    var n = parseInt(h, 16);
    return isNaN(n) ? [47, 74, 58] : [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function mixArr(a, b, t) { return a.map(function (v, i) { return Math.round(v * (1 - t) + b[i] * t); }); }
  function css(c) { return 'rgb(' + c.join(',') + ')'; }
  function lum(c) {
    var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  var darkMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  /* Any brand colour works: it is darkened (light mode) or lightened (dark mode)
     until text on it stays readable. */
  function applyTheme() {
    var c = rgb(S.look.brand), root = document.documentElement.style, guard = 0;
    if (darkMq && darkMq.matches) {
      while (lum(c) < 0.35 && guard++ < 20) c = mixArr(c, [238, 232, 222], 0.2);
      root.setProperty('--brand', css(c));
      root.setProperty('--brand-ink', '#13201A');
      root.setProperty('--brand-soft', css(mixArr(rgb(S.look.brand), [26, 35, 30], 0.68)));
    } else {
      while (lum(c) > 0.18 && guard++ < 20) c = c.map(function (v) { return Math.round(v * 0.85); });
      root.setProperty('--brand', css(c));
      root.setProperty('--brand-ink', '#FFFDF9');
      root.setProperty('--brand-soft', css(mixArr(rgb(S.look.brand), [246, 241, 234], 0.84)));
    }
  }
  if (darkMq && darkMq.addEventListener) darkMq.addEventListener('change', applyTheme);

  /* Name, navigation and title follow the settings. */
  function renderChrome() {
    var word = document.querySelector('.brand-word');
    if (word) word.textContent = D.spa.name.toLowerCase();
    var home = document.querySelector('.brand');
    if (home) home.setAttribute('aria-label', D.spa.name + ' home');
    var show = { rewards: D.on.rewards, gift: D.on.gifts };
    document.querySelectorAll('.topnav [data-nav]').forEach(function (a) {
      var k = a.getAttribute('data-nav');
      if (k in show) a.hidden = !show[k];
    });
    var apple = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (apple) apple.setAttribute('content', D.spa.name);
  }

  /* ------------------------------------------------------------------ *
   * Utilities
   * ------------------------------------------------------------------ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // cur: a booking keeps the currency it was made in.
  function money(n, cur) {
    var cents = Math.round(n * 100) % 100 !== 0;
    try {
      return new Intl.NumberFormat(D.spa.locale, {
        style: 'currency', currency: cur || D.spa.currency,
        minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0,
      }).format(n);
    } catch (e) { return (cur || D.spa.currency) + ' ' + Math.round(n).toLocaleString(); }
  }
  function moneyShort(n) {
    if (n < 10000) return money(n);
    try {
      return new Intl.NumberFormat(D.spa.locale, { style: 'currency', currency: D.spa.currency, notation: 'compact', maximumFractionDigits: 1 }).format(n);
    } catch (e) { return money(n); }
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(dateStr, n) { var d = parseYmd(dateStr); d.setDate(d.getDate() + n); return ymd(d); }
  function at(dateStr, min) { var d = parseYmd(dateStr); d.setMinutes(min); return d; }
  function today() { return ymd(new Date()); }
  function nowMin() { var n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
  function timeLabel(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return ((h + 11) % 12 + 1) + ':' + pad(m) + ' ' + (h < 12 ? 'AM' : 'PM');
  }
  function durLabel(m) {
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' hr' + (r ? ' ' + r + ' min' : '');
  }
  function dayLabel(dateStr, long) {
    if (dateStr === today()) return 'Today';
    if (dateStr === addDays(today(), 1)) return 'Tomorrow';
    return parseYmd(dateStr).toLocaleDateString('en-US', long
      ? { weekday: 'long', month: 'long', day: 'numeric' }
      : { weekday: 'short', month: 'short', day: 'numeric' });
  }
  function relative(dateStr, min) {
    var diff = at(dateStr, min) - new Date();
    var h = Math.round(diff / 36e5);
    if (h < 1) return 'starting soon';
    if (h < 24) return 'in ' + h + ' hour' + (h === 1 ? '' : 's');
    var d = Math.round(h / 24);
    return 'in ' + d + ' day' + (d === 1 ? '' : 's');
  }
  function initials(name) {
    return (name || '').trim().split(/\s+/).slice(0, 2).map(function (p) { return p[0]; }).join('').toUpperCase() || '✦';
  }
  function firstName() { return (Store.get().user.name || '').trim().split(/\s+/)[0]; }
  function artStyle(a) { return '--a:' + a[0] + ';--b:' + a[1] + ';--c:' + a[2]; }
  function hash(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  /* Lookups keep working for bookings whose session or team member was later removed. */
  var GONE_SVC = { id: 'gone', name: 'Session', category: '', duration: 60, price: 0, moods: [], pairs: [], benefits: [], short: '', description: '', art: ['#E5DED3', '#B8AE9F', '#5C554B'] };
  function svc(id) { return S.services.find(function (s) { return s.id === id; }) || (id ? Object.assign({}, GONE_SVC, { id: id }) : null); }
  function activeSvc(id) { return D.services.find(function (s) { return s.id === id; }); }
  function therapist(id) { return D.therapists.find(function (t) { return t.id === id; }) || { id: id, name: 'Your therapist', role: '', rating: '', skills: [], days: [], art: ['#DDD', '#999'] }; }
  function addOn(id) { return D.addOns.find(function (a) { return a.id === id; }) || { id: id, name: 'Extra', price: 0, duration: 0, note: '' }; }
  function avatar(t) {
    return '<span class="avatar" style="--a:' + t.art[0] + ';--b:' + t.art[1] + '">' + initials(t.name) + '</span>';
  }

  /* ------------------------------------------------------------------ *
   * Availability engine
   * Other clients' bookings are simulated deterministically so the
   * calendar looks real; swap synthBusy() for an API call in production.
   * ------------------------------------------------------------------ */
  function works(t, dateStr) { return t.days.indexOf(parseYmd(dateStr).getDay()) !== -1; }
  function busyRate(dateStr, min) {
    var dow = parseYmd(dateStr).getDay();
    var r = 0.3;
    if (dow === 0 || dow === 6) r += 0.18;
    if (dow === 5) r += 0.08;
    if (dow === 2 || dow === 3) r -= 0.08;
    if (min >= 17 * 60) r += 0.12;
    if (min < 11 * 60) r -= 0.06;
    return r;
  }
  function synthBusy(tid, dateStr, min) {
    return (hash(tid + '|' + dateStr + '|' + min) % 1000) / 1000 < busyRate(dateStr, min);
  }
  function activeBookings() {
    return Store.get().bookings.filter(function (b) { return b.status !== 'cancelled'; });
  }
  function guestBusy(dateStr, start, dur, ignoreId) {
    return activeBookings().some(function (b) {
      return b.id !== ignoreId && b.date === dateStr && start < b.min + b.duration && b.min < start + dur;
    });
  }
  function therapistsFor(s) { return D.therapists.filter(function (t) { return t.skills.indexOf(s.category) !== -1; }); }
  /* Specialists free for the whole visit, best rated first. */
  function freeTherapists(s, dateStr, start, pref, ignoreId, dur) {
    dur = dur || s.duration;
    if (start + dur > D.spa.close) return [];
    if (guestBusy(dateStr, start, dur, ignoreId)) return [];
    return therapistsFor(s).filter(function (t) {
      if (pref !== 'any' && t.id !== pref) return false;
      if (!works(t, dateStr)) return false;
      for (var m = start; m < start + dur; m += 30) if (synthBusy(t.id, dateStr, m)) return false;
      return true;
    }).sort(function (a, b) { return b.rating - a.rating; });
  }
  function slotsFor(s, dateStr, pref, ignoreId, dur) {
    dur = dur || s.duration;
    var out = [];
    if (dateStr < today()) return out;
    var cutoff = dateStr === today() ? nowMin() + 45 : -1;
    for (var m = D.spa.open; m + dur <= D.spa.close; m += 30) {
      if (m < cutoff) continue;
      var free = freeTherapists(s, dateStr, m, pref, ignoreId, dur);
      if (free.length) out.push({ min: m, therapists: free.map(function (t) { return t.id; }) });
    }
    return out;
  }
  var DAYS_AHEAD; // set from the settings in prep()
  /* The next few open times, spread across the day so there is a real choice. */
  function nextTimes(s, count, pref) {
    var out = [], seen = {};
    for (var i = 0; i < DAYS_AHEAD && out.length < count; i++) {
      var ds = addDays(today(), i);
      slotsFor(s, ds, pref || 'any').forEach(function (x) {
        var key = ds + (x.min < 720 ? 'am' : x.min < 1020 ? 'pm' : 'eve');
        if (seen[key] || out.length >= count) return;
        seen[key] = 1;
        out.push({ date: ds, min: x.min });
      });
    }
    return out;
  }
  function isLastMinute(dateStr, min) {
    if (!D.offers.lastMinute) return false;
    var diff = at(dateStr, min) - new Date();
    return diff > 0 && diff <= LAST_MINUTE_HOURS * 36e5;
  }
  var LAST_MINUTE_HOURS; // set from the settings in prep()
  /* A handful of empty slots in the next few hours, offered at a discount to fill the book. */
  function openings(limit) {
    var res = [];
    var days = [today(), addDays(today(), 1)];
    D.services.forEach(function (s) {
      days.forEach(function (day) {
        var slots = slotsFor(s, day, 'any').filter(function (x) { return isLastMinute(day, x.min); });
        if (!slots.length) return;
        var pick = slots[hash(s.id + day) % slots.length];
        res.push({ service: s, date: day, min: pick.min, therapistId: pick.therapists[0] });
      });
    });
    res.sort(function (a, b) { return at(a.date, a.min) - at(b.date, b.min); });
    var seen = {};
    return res.filter(function (o) {
      if (seen[o.service.id]) return false;
      seen[o.service.id] = 1;
      return true;
    }).slice(0, limit || 8);
  }

  /* ------------------------------------------------------------------ *
   * Pricing & rewards
   * ------------------------------------------------------------------ */
  function tierFor(lifetime) {
    var cur = D.tiers[0], next = null;
    D.tiers.forEach(function (t, i) { if (lifetime >= t.min) { cur = t; next = D.tiers[i + 1] || null; } });
    return { cur: cur, next: next };
  }
  function multiplier() {
    var st = Store.get();
    var m = tierFor(st.lifetimePoints).cur.boost || 1;
    return st.membership && D.on.membership ? m * 2 : m;
  }
  /* Reward points for an amount spent (none when rewards are switched off). */
  function pointsFor(amount) { return D.on.rewards ? Math.floor(amount / D.spa.unit * multiplier()) : 0; }
  function isMember() { return D.on.membership && !!Store.get().membership; }
  function priorBookings(ignoreId) {
    return activeBookings().filter(function (b) { return b.id !== ignoreId; }).length;
  }
  function quote(d) {
    var s = svc(d.serviceId);
    var extras = d.addOns.map(addOn);
    var extrasTotal = extras.reduce(function (a, x) { return a + x.price; }, 0);
    var offers = [];
    var old = d.replaces && Store.get().bookings.find(function (b) { return b.id === d.replaces; });
    // Moving a visit keeps its first-visit offer and any credit it used.
    var O = D.offers;
    if (O.firstVisit && (!priorBookings(d.replaces) || (old && old.offer === 'First-visit welcome'))) offers.push({ key: 'welcome', label: 'First-visit welcome', pct: O.firstVisit });
    if (d.min != null && d.date && isLastMinute(d.date, d.min)) offers.push({ key: 'lastminute', label: 'Last-minute opening', pct: O.lastMinute });
    if (isMember() && S.membership.discount) offers.push({ key: 'member', label: D.club + ' member', pct: S.membership.discount });
    if (d.rebook && O.rebook) offers.push({ key: 'rebook', label: 'Rebook reward', pct: O.rebook });
    var best = offers.reduce(function (a, o) { return !a || o.pct > a.pct ? o : a; }, null);
    var discount = best ? Math.round(s.price * best.pct) / 100 : 0;
    var subtotal = s.price + extrasTotal;
    var credit = Math.min(Store.get().credit + ((old && old.credit) || 0), subtotal - discount);
    var total = Math.max(0, subtotal - discount - credit);
    return {
      service: s, extras: extras, subtotal: subtotal, offer: best, discount: discount,
      credit: credit, total: total, points: pointsFor(total),
      duration: s.duration + extras.reduce(function (a, x) { return a + x.duration; }, 0),
    };
  }
  function bookingState(b) {
    if (b.status === 'cancelled') return 'cancelled';
    return at(b.date, b.min + b.duration) < new Date() ? 'completed' : 'upcoming';
  }

  /* ------------------------------------------------------------------ *
   * UI helpers: toast, sheet, confetti, calendar file, clipboard
   * ------------------------------------------------------------------ */
  function toast(msg, ic) {
    var wrap = document.getElementById('toasts');
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = icon(ic || 'sparkle') + '<span>' + esc(msg) + '</span>';
    wrap.appendChild(el);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 320); }, 2800);
  }
  var sheetRoot = document.getElementById('sheet');
  var sheetOpener = null;
  /* Lets us find the same control again after its HTML is re-rendered. */
  function controlKey(el) {
    if (!el || !el.dataset || !el.dataset.action) return null;
    return ['action', 'id', 'date', 'min', 'n'].filter(function (k) { return el.dataset[k] != null; })
      .map(function (k) { return '[data-' + k + '="' + el.dataset[k] + '"]'; }).join('');
  }
  function refocus(root, key) {
    var el = key && root.querySelector(key);
    if (el) el.focus({ preventScroll: true });
  }
  function setBackground(inert) {
    view.inert = inert;
    document.getElementById('topbar').inert = inert;
    document.body.classList.toggle('sheet-open', inert);
  }
  function openSheet(html, cls, label) {
    if (sheetRoot.hidden) sheetOpener = controlKey(document.activeElement);
    sheetRoot.innerHTML = '<div class="sheet-backdrop" data-action="close-sheet"></div><div class="sheet ' + (cls || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(label || 'Please confirm') + '" tabindex="-1">' + html + '</div>';
    sheetRoot.hidden = false;
    setBackground(true);
    sheetRoot.querySelector('.sheet').focus();
  }
  function hideSheet() {
    if (sheetRoot.hidden) return;
    sheetRoot.hidden = true;
    sheetRoot.innerHTML = '';
    draft = null;
    setBackground(false);
    refocus(view, sheetOpener);
  }
  /* The booking sheet adds a history entry, so the phone's Back button closes it. */
  function closeSheet() {
    var pop = draft && history.state && history.state.book;
    hideSheet();
    if (pop) history.back();
  }
  function confetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var colors = [S.look.brand, '#C0694A', '#E8C4A8', '#A88A4E', '#9DBFA8', '#F2A884'];
    var box = document.createElement('div');
    box.className = 'confetti';
    for (var i = 0; i < 70; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.5 + 's';
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3400);
  }
  function downloadIcs(b) {
    var s = svc(b.serviceId);
    var f = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KRIYA Systems//Spa booking//EN', 'BEGIN:VEVENT',
      'UID:' + b.id + '@' + D.spa.id, 'DTSTAMP:' + f(new Date()),
      'DTSTART:' + f(at(b.date, b.min)), 'DTEND:' + f(at(b.date, b.min + b.duration)),
      'SUMMARY:' + s.name + ' at ' + D.spa.name,
      'LOCATION:' + D.spa.address + '\\, ' + D.spa.city,
      'DESCRIPTION:With ' + therapist(b.therapistId).name + '. Arrive 15 minutes early to settle in.',
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Your session starts soon', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = D.spa.id + '-' + s.id + '.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('Calendar file ready to open', 'calendar');
  }
  function copy(text, msg) {
    var done = function () { toast(msg || 'Copied', 'copy'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, done);
    else {
      var t = document.createElement('textarea');
      t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      t.remove(); done();
    }
  }
  function buzz() { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(12); }

  /* ------------------------------------------------------------------ *
   * Shared components
   * ------------------------------------------------------------------ */
  function bookAttrs(s, slot, rebook) {
    return 'data-action="book" data-id="' + s.id + '"' + (slot ? ' data-date="' + slot.date + '" data-min="' + slot.min + '"' : '') + (rebook ? ' data-rebook="1"' : '');
  }
  function quoteAt(s, slot, rebook) {
    return quote({ serviceId: s.id, date: slot.date, min: slot.min, addOns: [], rebook: rebook });
  }
  /* short: compact prices for tight spots, e.g. Rp 520 rb instead of Rp 520.000 */
  function priceTag(q, short) {
    var f = short ? moneyShort : money;
    return (q.total < q.subtotal ? '<s>' + f(q.subtotal) + '</s> ' : '') + '<b>' + f(q.total) + '</b>';
  }
  function sectionHead(eyebrow, title, sub, link) {
    return '<div class="section-head"><div>' +
      (eyebrow ? '<span class="eyebrow">' + eyebrow + '</span>' : '') +
      '<h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' +
      (link ? '<a class="link" href="' + link[1] + '">' + link[0] + ' ' + icon('arrowRight', 'ico-sm') + '</a>' : '') + '</div>';
  }
  function footer() {
    var more = [];
    if (D.on.gifts) more.push('<p><a href="#/gift">Gift cards</a></p>');
    if (D.on.membership) more.push('<p><a href="#/membership">Membership</a></p>');
    if (D.on.rewards) more.push('<p><a href="#/rewards">Rewards</a></p>');
    if (D.on.ownerDashboard && !EMBED) more.push('<p><a href="#/studio">For spa owners</a></p>');
    return '<footer class="wrap"><div class="footer">' +
      '<div><span class="brand-word">' + esc(D.spa.name.toLowerCase()) + '</span><p style="margin-top:8px;max-width:320px">' + esc(D.spa.tagline) + '</p></div>' +
      '<div><h4>Visit</h4><p>' + esc(D.spa.address) + '</p><p>' + esc(D.spa.city) + '</p><p>Daily ' + timeLabel(D.spa.open) + ' – ' + timeLabel(D.spa.close) + '</p></div>' +
      (more.length ? '<div><h4>More</h4>' + more.join('') + '</div>' : '') +
      '</div></footer>';
  }

  /* ------------------------------------------------------------------ *
   * Views
   * ------------------------------------------------------------------ */
  function greeting() {
    var h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }
  function upcomingBookings() {
    return activeBookings().filter(function (b) { return bookingState(b) === 'upcoming'; })
      .sort(function (a, b) { return at(a.date, a.min) - at(b.date, b.min); });
  }
  function lastVisit() {
    return activeBookings().filter(function (b) { return bookingState(b) === 'completed'; })
      .sort(function (a, b) { return at(b.date, b.min) - at(a.date, a.min); })[0];
  }
  /* Sessions to suggest for a feeling, most loved first. */
  function moodServices(mood) {
    return D.services.filter(function (s) { return !s.special && (!mood || s.moods.indexOf(mood) !== -1); })
      .sort(function (a, b) { return (b.popular ? 1 : 0) - (a.popular ? 1 : 0); });
  }

  /* ---------------------- Home = the booking page --------------------- */
  var pick = null; // what the home card shows: { mood, serviceId }
  function currentPick() {
    if (pick && activeSvc(pick.serviceId)) return pick;
    var last = activeBookings().sort(function (a, b) { return b.createdAt - a.createdAt; })[0];
    var s = (last && activeSvc(last.serviceId)) || moodServices()[0] || D.services[0];
    return { mood: last ? null : s.moods[0], serviceId: s.id, usual: !!(last && activeSvc(last.serviceId)) };
  }
  /* Feelings that have at least one session to suggest. */
  function liveMoods() { return D.moods.filter(function (m) { return moodServices(m.id).length; }); }
  /* Guests coming back with nothing booked keep their rebook reward. */
  function rebookDeal(serviceId) {
    var last = lastVisit();
    return !!D.offers.rebook && !!last && last.serviceId === serviceId && !upcomingBookings().length;
  }

  function viewHome() {
    if (!D.services.length) {
      return '<section class="wrap"><div class="empty" style="margin-top:60px"><h4>The menu is being updated.</h4><p>Please check back soon, or call ' + esc(S.business.phone) + '.</p></div></section>';
    }
    var name = firstName();
    var p = currentPick();
    var s = svc(p.serviceId);
    var deal = rebookDeal(s.id);
    var times = nextTimes(s, 3);
    var quotes = times.map(function (t) { return quoteAt(s, t, deal); });
    var samePrice = quotes.every(function (q) { return q.total === quotes[0].total; });
    var q0 = quotes[0];
    var lowest = quotes.reduce(function (a, b) { return !a || b.total < a.total ? b : a; }, null);
    var next = upcomingBookings()[0];
    var first = !priorBookings();

    var h = '<section class="wrap start">';
    if (next) {
      h += '<a class="next-visit" href="#/me">' + icon('calendar') + '<span>Next visit: <b>' + esc(svc(next.serviceId).name) + '</b>, ' + dayLabel(next.date) + ' at ' + timeLabel(next.min) + '</span><span class="link">Manage</span></a>';
    }
    h += '<div class="start-grid"><div class="start-copy">' +
      '<span class="eyebrow">' + greeting() + (name ? ', ' + esc(name) : '') + '</span>' +
      '<h1>How do you want <em>to feel?</em></h1>' +
      '<p class="start-sub">Tap a time, then confirm. That’s it.</p>' +
      '<div class="feels" role="group" aria-label="How do you want to feel?">' + liveMoods().map(function (m) {
        return '<button class="feel art ' + (p.mood === m.id ? 'on' : '') + '" style="' + artStyle(m.art) + '" data-action="mood" data-id="' + m.id + '" aria-pressed="' + (p.mood === m.id) + '">' + icon(m.icon) + '<b>' + esc(m.label) + '</b><small>' + esc(m.line) + '</small></button>';
      }).join('') + '</div></div>';

    var welcome = first && D.offers.firstVisit;
    var label = welcome ? D.offers.firstVisit + '% off your first visit' : deal ? D.offers.rebook + '% off when you rebook' : p.usual ? 'Your usual' : s.popular ? 'Most loved' : '';
    h += '<article class="offer" id="offer"><div class="offer-art art" style="' + artStyle(s.art) + '">' + icon(catIcon(s.category), 'glyph') +
        '<div class="offer-top">' + (label ? '<span class="tag tag-glass">' + icon(welcome || deal ? 'gift' : 'star') + label + '</span>' : '<span></span>') +
          '<button class="swap" data-action="swap" aria-label="Show another session">' + icon('refresh', 'ico-sm') + 'Swap</button></div>' +
        '<div class="offer-title"><div><h2>' + esc(s.name) + '</h2><p>' + durLabel(s.duration) + ' · ' + icon('star', 'ico-sm') + ' ' + D.spa.rating + ' (' + D.spa.reviewCount.toLocaleString() + ')</p></div>' +
          (q0 ? '<span class="offer-price">' + (samePrice ? '' : '<small>from</small> ') + priceTag(lowest, true) + '</span>' : '') + '</div></div>' +
      '<div class="offer-body"><p class="offer-short">' + esc(s.short) + '</p>' +
        (times.length ? '<div class="times">' + times.map(function (t, i) {
          return '<button class="time ' + (i === 0 ? 'first' : '') + '" ' + bookAttrs(s, t, deal) + '><small>' + dayLabel(t.date) + '</small><b>' + timeLabel(t.min) + '</b>' + (samePrice ? '' : '<i>' + moneyShort(quotes[i].total) + '</i>') + '</button>';
        }).join('') + '</div>' : '<p class="offer-full">Fully booked for the next ' + DAYS_AHEAD + ' days. Try another session.</p>') +
        '<div class="offer-foot"><span>' + icon('check', 'ico-sm') + 'No card needed</span>' +
        (times.length ? '<button class="link" ' + bookAttrs(s, null, deal) + '>More times ' + icon('arrowRight', 'ico-sm') + '</button>' : '') + '</div></div></article>';
    h += '</div></section>';

    h += '<section class="wrap section">' + sectionHead(null, 'All sessions', 'Tap one to book its next open time.') +
      '<div class="rows">' + D.services.map(function (x) {
        var t = nextTimes(x, 1)[0];
        var d = rebookDeal(x.id);
        return '<button class="row" ' + bookAttrs(x, t, d) + (t ? '' : ' disabled') + '><span class="art" style="' + artStyle(x.art) + '"></span>' +
          '<span class="row-info"><b>' + esc(x.name) + '</b><small>' + durLabel(x.duration) + (t ? ' · <span class="row-price">' + priceTag(quoteAt(x, t, d), true) + '</span>' : '') + '</small></span>' +
          '<span class="row-time">' + (t ? '<small>' + dayLabel(t.date) + '</small><b>' + timeLabel(t.min) + '</b>' : 'Fully booked') + '</span></button>';
      }).join('') + '</div></section>';

    h += '<section class="wrap section">' + sectionHead(null, 'Guests keep coming back') +
      '<div class="rail reviews">' + D.reviews.map(function (r) {
        return '<figure class="review" style="margin:0"><div class="stars">' + [1, 2, 3, 4, 5].map(function () { return icon('star'); }).join('') + '</div>' +
          '<blockquote>“' + esc(r.text) + '”</blockquote><footer><b>' + esc(r.name) + '</b> · ' + esc(r.service) + '</footer></figure>';
      }).join('') + '</div></section>';

    h += footer();
    if (q0) {
      h += '<div class="bookbar" id="bookbar"><div><b>' + esc(s.name) + '</b><small>' + dayLabel(times[0].date) + ', ' + timeLabel(times[0].min) + '</small></div>' +
        '<button class="btn btn-primary" ' + bookAttrs(s, times[0], deal) + '>Book · ' + moneyShort(q0.total) + '</button></div>';
    }
    return h;
  }
  /* Keeps a Book button on screen once the main card scrolls away. */
  var offerWatcher = null;
  function watchOffer() {
    if (offerWatcher) offerWatcher.disconnect();
    var card = document.getElementById('offer'), bar = document.getElementById('bookbar');
    if (!card || !bar || !window.IntersectionObserver) return;
    bar.inert = true;
    offerWatcher = new IntersectionObserver(function (es) {
      var show = !es[es.length - 1].isIntersecting;
      bar.classList.toggle('show', show);
      bar.inert = !show;
    });
    offerWatcher.observe(card);
  }

  /* -------------------------- Booking sheet --------------------------- */
  var draft = null;
  function startDraft(serviceId, o) {
    var st = Store.get();
    draft = {
      serviceId: serviceId, therapistId: o.therapistId || 'any', date: o.date || null,
      min: o.min == null ? null : o.min, addOns: o.addOns || [], rebook: !!o.rebook, replaces: o.replaces || null,
      name: st.user.name, contact: st.user.phone || st.user.email, note: '',
    };
    draft.known = !!(draft.name && draft.contact);
    draft.picking = draft.min == null;
  }
  function draftDuration() {
    return svc(draft.serviceId).duration + draft.addOns.reduce(function (a, id) { return a + addOn(id).duration; }, 0);
  }
  function draftSlots(dateStr) {
    return slotsFor(svc(draft.serviceId), dateStr, draft.therapistId, draft.replaces, draftDuration());
  }
  function draftSlot() {
    return draft.min == null ? null : draftSlots(draft.date).find(function (x) { return x.min === draft.min; }) || null;
  }
  function firstOpenDay() {
    for (var i = 0; i < DAYS_AHEAD; i++) {
      var ds = addDays(today(), i);
      if (draftSlots(ds).length) return ds;
    }
    return null;
  }
  function askNewTime(msg) {
    draft.min = null;
    draft.picking = true;
    draft.note = msg;
    if (!draftSlots(draft.date).length) draft.date = firstOpenDay() || draft.date;
  }
  /* Opens the booking sheet. If the wanted specialist or time is gone, falls back gently. */
  function openBooking(serviceId, o) {
    startDraft(serviceId, o || {});
    if (draft.min != null) {
      if (!draftSlot()) draft.therapistId = 'any';
      if (!draftSlot()) askNewTime('That time is taken. Please pick another.');
    } else if (!draft.date || !draftSlots(draft.date).length) {
      draft.date = firstOpenDay();
      if (!draft.date) { draft.therapistId = 'any'; draft.date = firstOpenDay() || today(); }
    }
    openSheet(bookingHtml(), 'sheet-book', 'Book ' + svc(serviceId).name);
    showPickedDay();
    // Inside another page, don't add to that page's Back history.
    if (!EMBED && (!history.state || !history.state.book)) history.pushState({ book: 1 }, '');
    buzz();
  }
  function updateBooking() {
    var sheet = sheetRoot.querySelector('.sheet');
    if (!sheet) return;
    var key = controlKey(document.activeElement);
    var y = sheet.querySelector('.bk-body').scrollTop;
    sheet.innerHTML = bookingHtml();
    sheet.querySelector('.bk-body').scrollTop = y;
    showPickedDay();
    refocus(sheet, key);
    if (!sheet.contains(document.activeElement)) sheet.focus();
  }
  function showPickedDay() {
    var strip = sheetRoot.querySelector('.datestrip');
    var on = strip && strip.querySelector('.date.on');
    if (on) strip.scrollLeft = on.offsetLeft - strip.offsetLeft - 76;
  }
  function pickerHtml(s) {
    var count = Math.max(DAYS_AHEAD, Math.round((parseYmd(draft.date) - parseYmd(today())) / 864e5) + 8);
    var days = [];
    for (var j = 0; j < count; j++) { var ds = addDays(today(), j); days.push({ ds: ds, open: draftSlots(ds).length > 0 }); }
    var slots = draftSlots(draft.date);
    return '<div class="picker">' + (draft.note ? '<p class="bk-note" role="status">' + esc(draft.note) + '</p>' : '') +
      '<div class="datestrip">' + days.map(function (x) {
        var d = parseYmd(x.ds);
        return '<button type="button" class="date ' + (x.ds === draft.date ? 'on' : '') + '" data-action="pick-date" data-date="' + x.ds + '"' + (x.open ? '' : ' disabled') + ' aria-pressed="' + (x.ds === draft.date) + '" aria-label="' + dayLabel(x.ds, true) + (x.open ? '' : ', full') + '">' +
          '<small>' + (x.ds === today() ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' })) + '</small><b>' + d.getDate() + '</b><span>' + d.toLocaleDateString('en-US', { month: 'short' }) + '</span></button>';
      }).join('') + '</div>' +
      (slots.length ? '<div class="slots">' + slots.map(function (x) {
        return '<button type="button" class="slot ' + (x.min === draft.min ? 'on' : '') + '" data-action="pick-time" data-min="' + x.min + '">' + timeLabel(x.min) + (isLastMinute(draft.date, x.min) ? '<span class="deal">' + D.offers.lastMinute + '% off</span>' : '') + '</button>';
      }).join('') + '</div>' : '<p class="bk-note">No times left. Try another day' + (draft.therapistId === 'any' ? '.' : ' or specialist.') + '</p>') +
      '<div class="chips" role="group" aria-label="Specialist"><button type="button" class="chip ' + (draft.therapistId === 'any' ? 'on' : '') + '" data-action="pick-therapist" data-id="any">Anyone</button>' +
        therapistsFor(s).map(function (t) {
          return '<button type="button" class="chip ' + (draft.therapistId === t.id ? 'on' : '') + '" data-action="pick-therapist" data-id="' + t.id + '">' + avatar(t) + esc(t.name.split(' ')[0]) + ' ★ ' + t.rating + '</button>';
        }).join('') + '</div></div>';
  }
  function cancelPolicy(dateStr, min) {
    var hrs = S.booking.freeCancelHours || 24;
    var by = new Date(at(dateStr, min) - hrs * 36e5);
    return by > new Date()
      ? 'No card needed. Pay at the spa. Cancel free until ' + by.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + timeLabel(by.getHours() * 60 + by.getMinutes()) + '.'
      : 'No card needed. Pay at the spa. This is less than ' + hrs + ' hours away, so a late fee may apply if you cancel.';
  }
  function bookingHtml() {
    var s = svc(draft.serviceId);
    var slot = draftSlot();
    if (!slot) draft.min = null;
    var q = quote(draft);
    var t = slot ? therapist(slot.therapists[0]) : null;
    var off = q.discount ? q.offer.label + ', ' + q.offer.pct + '% off' : '';

    var when = slot
      ? '<button type="button" class="bk-when" data-action="toggle-picker" aria-expanded="' + draft.picking + '">' + avatar(t) +
        '<span><b>' + dayLabel(draft.date, true) + ', ' + timeLabel(draft.min) + '</b><small>with ' + esc(t.name) + ' ★ ' + t.rating + '</small></span><span class="link">' + (draft.picking ? 'Close' : 'Change') + '</span></button>'
      : '<h3 class="bk-pick">' + (draft.replaces ? 'Pick a new time' : 'Pick a time') + '</h3>';

    var who = draft.known
      ? '<p class="bk-who">' + icon('user', 'ico-sm') + '<span>Booking for <b>' + esc(draft.name) + '</b>, ' + esc(draft.contact) + '</span><button type="button" class="link" data-action="edit-details">Edit</button></p>'
      : '<div class="bk-fields"><div class="field"><label for="f-name">Your name</label><input class="input" id="f-name" data-input="draft" data-key="name" autocomplete="name" enterkeyhint="next" aria-describedby="bk-error" value="' + esc(draft.name) + '"></div>' +
        '<div class="field"><label for="f-contact">Mobile or email</label><input class="input" id="f-contact" data-input="draft" data-key="contact" autocomplete="email" autocapitalize="off" enterkeyhint="done" aria-describedby="bk-error" value="' + esc(draft.contact) + '"></div></div>' +
        '<p class="bk-error" id="bk-error" role="alert"></p>';

    return '<form class="bk" data-form="book" novalidate>' +
      '<div class="bk-art art" style="' + artStyle(s.art) + '">' + icon(catIcon(s.category), 'glyph') +
        '<button type="button" class="bk-x" data-action="close-sheet" aria-label="Close">' + icon('x') + '</button>' +
        '<div><h2>' + esc(s.name) + '</h2><p>' + durLabel(q.duration) + '</p></div></div>' +
      '<div class="bk-body">' + when + (draft.picking || !slot ? pickerHtml(s) : '') +
        (slot ? '<div class="bk-price"><span>' + (off ? '<b class="off">' + esc(off) + '</b>' : '<b>Total</b>') +
          '<small>' + (q.credit ? money(q.credit) + ' credit used. ' : '') + (q.points ? 'You earn ' + q.points + ' points.' : 'Pay at the spa.') + '</small></span><span class="bk-total">' + priceTag(q, true) + '</span></div>' + who : '') +
        '<details class="bk-about"><summary>About this session</summary><p>' + esc(s.description) + '</p><ul class="benefits">' + s.benefits.map(function (b) { return '<li>' + icon('check') + esc(b) + '</li>'; }).join('') + '</ul></details>' +
      '</div>' +
      (slot ? '<div class="bk-foot"><button type="submit" class="btn btn-primary btn-block">' + (draft.replaces ? 'Move my visit' : 'Confirm booking') + ' · ' + money(q.total) + '</button><p class="policy">' + cancelPolicy(draft.date, draft.min) + '</p></div>' : '') +
      '</form>';
  }

  function parseContact(v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return { email: v, phone: '' };
    if (/^[+()\d\s.-]+$/.test(v) && v.replace(/\D/g, '').length >= 7) return { phone: v, email: '' };
    return null;
  }
  function fieldError(id, msg) {
    var el = document.getElementById(id);
    document.getElementById('bk-error').textContent = msg;
    el.classList.add('invalid');
    el.setAttribute('aria-invalid', 'true');
    el.focus();
  }
  function confirmBooking() {
    if (!draft || draft.min == null) return;
    var s = svc(draft.serviceId);
    var name = (draft.name || '').trim();
    var contact = parseContact(draft.contact);
    if (draft.known && (name.length < 2 || !contact)) { draft.known = false; updateBooking(); }
    if (name.length < 2) return fieldError('f-name', 'Please add your name.');
    if (!contact) return fieldError('f-contact', 'Please add a mobile number or email.');

    var slot = draftSlot();
    if (!slot) {
      askNewTime('That time was just taken. Please pick another.');
      updateBooking();
      return;
    }
    var q = quote(draft);
    var id = 'b' + Date.now().toString(36);
    var d = draft;
    Store.update(function (st) {
      var old = d.replaces && st.bookings.find(function (b) { return b.id === d.replaces; });
      if (old && old.status !== 'cancelled') {
        old.status = 'cancelled';
        old.moved = true;
        st.points = Math.max(0, st.points - old.points);
        st.lifetimePoints = Math.max(0, st.lifetimePoints - old.points);
        st.credit += old.credit || 0;
        st.pointsLog.unshift({ label: 'Moved: ' + s.name, pts: -old.points, at: Date.now() });
      }
      st.user = { name: name, email: contact.email || st.user.email, phone: contact.phone };
      st.bookings.push({
        id: id, serviceId: s.id, therapistId: slot.therapists[0], date: d.date, min: d.min, duration: q.duration,
        addOns: d.addOns.slice(), subtotal: q.subtotal, discount: q.discount, offer: q.offer ? q.offer.label : null,
        rebook: d.rebook, credit: q.credit, total: q.total, currency: D.spa.currency, points: q.points, notes: old ? old.notes : '', status: 'upcoming', createdAt: Date.now(),
      });
      st.credit = Math.max(0, st.credit - q.credit);
      st.points += q.points;
      st.lifetimePoints += q.points;
      st.pointsLog.unshift({ label: s.name, pts: q.points, at: Date.now() });
    });
    pick = null;
    justBooked = id;
    hideSheet();
    buzz();
    location.replace('#/confirmed/' + id);
  }

  /* ------------------ Booked: extras come after, not before ----------- */
  var justBooked = null;
  function viewConfirmed(p) {
    var b = Store.get().bookings.find(function (x) { return x.id === p[1]; });
    if (!b) return notFound();
    var s = svc(b.serviceId), t = therapist(b.therapistId);
    var state = bookingState(b);
    var open = state === 'upcoming';
    var saved = b.discount + (b.credit || 0);
    var later = addDays(b.date, 28);
    if (justBooked === b.id) { justBooked = null; setTimeout(confetti, 250); }
    var extras = D.addOns.filter(function (a) { return s.pairs.indexOf(a.id) !== -1 || b.addOns.indexOf(a.id) !== -1; });
    var title = open ? 'You’re booked' + (firstName() ? ', ' + esc(firstName()) : '') + '.'
      : b.moved ? 'This visit was moved.' : state === 'cancelled' ? 'This visit was cancelled.' : 'Thanks for visiting.';
    return '<section class="wrap"><div class="confirm">' +
      '<div class="confirm-mark">' + icon(state === 'cancelled' ? 'x' : 'check') + '</div>' +
      '<h1>' + title + '</h1>' +
      (open ? '<p>Come 15 minutes early and settle in with tea.</p>' : '') +
      '<div class="ticket"><div class="art" style="' + artStyle(s.art) + '"></div><div class="ticket-body">' +
        '<div><small>Session</small><b>' + esc(s.name) + '</b></div>' +
        '<div><small>Specialist</small><b>' + esc(t.name) + '</b></div>' +
        '<div><small>When</small><b>' + dayLabel(b.date, true) + '<br>' + timeLabel(b.min) + ' · ' + durLabel(b.duration) + '</b></div>' +
        '<div><small>Pay at the spa</small><b>' + money(b.total, b.currency) + (saved ? ' <span class="muted" style="font-weight:500">(saved ' + money(saved, b.currency) + ')</span>' : '') + '</b></div>' +
      '</div>' + (state === 'cancelled' || !D.on.rewards ? '' : '<div class="ticket-earn"><span>' + icon('award', 'ico-sm') + '+' + b.points + ' points</span><span class="muted" style="font-weight:500">' + Store.get().points.toLocaleString() + ' total</span></div>') + '</div>' +
      (open ? '<div class="confirm-actions"><button class="btn btn-primary" data-action="ics" data-id="' + b.id + '">' + icon('calendar') + 'Add to calendar</button>' +
        '<a class="btn btn-ghost" href="#/me">My visits</a></div>' +
        (extras.length ? '<div class="after"><h3>Make it even better</h3>' + extras.map(function (a) {
          var on = b.addOns.indexOf(a.id) !== -1;
          return '<button class="addon ' + (on ? 'on' : '') + '" data-action="toggle-extra" data-id="' + a.id + '" data-n="' + b.id + '" aria-pressed="' + on + '"><span class="check">' + icon('check') + '</span>' +
            '<span class="addon-info"><b>' + esc(a.name) + '</b><small>' + esc(a.note) + (a.duration ? ', +' + a.duration + ' min' : '') + '</small></span><span class="addon-price">+' + money(a.price) + '</span></button>';
        }).join('') + '</div>' : '') +
        '<div class="after field"><label for="f-notes">Anything we should know? (optional)</label><textarea class="input" id="f-notes" data-input="note" data-key="' + b.id + '" placeholder="Injuries, allergies, pregnancy, pressure you like">' + esc(b.notes) + '</textarea><small class="muted" id="note-saved" role="status"></small></div>' +
        '<div class="nudge"><span class="ico-wrap">' + icon('refresh') + '</span><p><b>Same time on ' + dayLabel(later) + '?</b> Book it now' + (D.offers.rebook ? ' and save ' + D.offers.rebook + '%' : '') + '.</p>' +
        '<button class="btn btn-accent btn-sm" data-action="rebook-future" data-id="' + b.id + '">Book it</button></div>'
        : '<div class="confirm-actions"><a class="btn btn-primary" href="#/">Book a session</a></div>') +
      '</div></section>';
  }
  function toggleExtra(b, a) {
    var on = b.addOns.indexOf(a.id) !== -1;
    var dur = b.duration + (on ? -1 : 1) * a.duration;
    if (!on && !freeTherapists(svc(b.serviceId), b.date, b.min, b.therapistId, b.id, dur).length) {
      toast('There isn’t time for that in this slot', 'clock');
      return;
    }
    Store.update(function (st) {
      if (on) b.addOns.splice(b.addOns.indexOf(a.id), 1); else b.addOns.push(a.id);
      b.duration = dur;
      b.subtotal += (on ? -1 : 1) * a.price;
      b.total = Math.max(0, b.subtotal - b.discount - (b.credit || 0));
      var pts = pointsFor(b.total);
      var diff = pts - b.points;
      b.points = pts;
      st.points = Math.max(0, st.points + diff);
      st.lifetimePoints = Math.max(0, st.lifetimePoints + diff);
      if (diff) st.pointsLog.unshift({ label: (on ? 'Removed: ' : 'Added: ') + a.name, pts: diff, at: Date.now() });
    });
    buzz();
    toast(a.name + (on ? ' removed' : ' added'), on ? 'x' : 'check');
    render(true);
  }

  /* ------------------------------ Rewards ----------------------------- */
  function viewRewards() {
    var st = Store.get();
    var tier = tierFor(st.lifetimePoints);
    var span = tier.next ? tier.next.min - tier.cur.min : 1;
    var prog = tier.next ? (st.lifetimePoints - tier.cur.min) / span : 1;
    var C = 2 * Math.PI * 88;
    // ritual rhythm: last 6 months with a visit
    var months = [];
    var d0 = new Date();
    for (var i = 5; i >= 0; i--) {
      var d = new Date(d0.getFullYear(), d0.getMonth() - i, 1);
      var key = d.getFullYear() + '-' + pad(d.getMonth() + 1);
      var hit = activeBookings().some(function (b) { return b.date.slice(0, 7) === key; });
      months.push({ label: d.toLocaleDateString('en-US', { month: 'short' }), on: hit });
    }
    return '<section class="wrap page-head"><span class="eyebrow">' + esc(D.spa.name) + ' Rewards</span><h1>Every visit <em>gives back</em>.</h1>' +
      '<p>Earn points on every visit, unlock tiers, and turn points into credit that comes off your next booking.</p></section>' +
      '<section class="wrap"><div class="rewards-hero">' +
        '<div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:var(--brand)"/></linearGradient></defs>' +
          '<circle class="track" cx="100" cy="100" r="88"/><circle class="bar" cx="100" cy="100" r="88" stroke="url(#ringGrad)" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '" data-offset="' + (C * (1 - prog)) + '"/></svg>' +
          '<div class="ring-label"><div><b>' + st.points.toLocaleString() + '</b><small>points</small></div></div></div>' +
        '<div><span class="eyebrow">Your tier</span><h2 class="tier-name">' + tier.cur.name + '</h2>' +
          '<p class="tier-next">' + (tier.next ? '<b>' + (tier.next.min - st.lifetimePoints) + ' points</b> to ' + tier.next.name + ' — ' + esc(tier.next.perk.toLowerCase()) + '.' : 'You’ve reached our highest tier. ' + esc(tier.cur.perk) + '.') + '</p>' +
          '<div class="tier-track">' + D.tiers.map(function (t) {
            var cls = t.id === tier.cur.id ? 'current' : st.lifetimePoints >= t.min ? 'reached' : '';
            return '<span class="tier-chip ' + cls + '">' + t.name + ' · ' + t.min.toLocaleString() + '</span>';
          }).join('') + '</div>' +
          (st.credit ? '<div class="credit-line">' + icon('check', 'ico-sm') + money(st.credit) + ' credit ready for your next booking</div>' : '') +
          (isMember() ? '<div class="credit-line" style="color:var(--gold)">' + icon('crown', 'ico-sm') + esc(D.club) + ' member · earning double points</div>' : '') +
        '</div></div></section>' +

      '<section class="wrap section">' + sectionHead('Redeem', 'Turn points into credit', null, null) +
        '<div class="redeem">' + D.rewards.map(function (r) {
          var can = st.points >= r.pts;
          return '<div class="reward"><span class="amt">' + money(r.credit) + '</span><span>' + esc(r.label) + '</span>' +
            '<span class="cost">' + icon('award', 'ico-sm') + r.pts.toLocaleString() + ' points</span>' +
            '<div class="meter"><span style="width:' + Math.min(100, st.points / r.pts * 100) + '%"></span></div>' +
            '<button class="btn ' + (can ? 'btn-primary' : 'btn-ghost is-disabled') + ' btn-sm" data-action="redeem" data-id="' + r.id + '">' + (can ? 'Redeem' : (r.pts - st.points).toLocaleString() + ' to go') + '</button></div>';
        }).join('') + '</div></section>' +

      '<section class="wrap section">' + sectionHead('Earn', 'Ways to earn', null, null) +
        '<div class="earn-grid">' +
          earnCard('calendar', '1 point', 'For every ' + money(D.spa.unit) + ' you spend, more at higher tiers') +
          earnCard('users', '+' + S.rewards.referral.points, 'When a friend books their first visit') +
          earnCard('star', '+50', 'For rating a visit') +
          earnCard('cake', '+100', 'A birthday gift, every year') +
        '</div></section>' +

      '<section class="wrap section"><div class="split">' +
        '<div class="panel"><h3>Your visit rhythm</h3><p class="sub">Guests who visit monthly report better sleep and less stress. Keep the streak alive.</p>' +
          '<div class="rhythm">' + months.map(function (m) { return '<div><i class="' + (m.on ? 'on' : '') + '">' + (m.on ? icon('check', 'ico-sm') : '') + '</i>' + m.label + '</div>'; }).join('') + '</div></div>' +
        '<div class="panel"><h3>Give ' + money(S.rewards.referral.credit) + ', get ' + S.rewards.referral.points + ' points</h3><p class="sub">Friends get ' + money(S.rewards.referral.credit) + ' off their first visit. You get ' + S.rewards.referral.points + ' points when they come in.</p>' +
          '<div class="refer"><span class="code">' + esc(st.referralCode) + '</span><button class="btn btn-ghost btn-sm" data-action="copy-code">' + icon('copy', 'ico-sm') + 'Copy</button>' +
          '<button class="btn btn-primary btn-sm" data-action="share">' + icon('share', 'ico-sm') + 'Share</button></div></div>' +
      '</div></section>' +

      '<section class="wrap section">' + sectionHead('History', 'Points activity', null, null) +
        '<div class="panel"><table class="data"><thead><tr><th>Activity</th><th>Date</th><th class="num">Points</th></tr></thead><tbody>' +
        st.pointsLog.slice(0, 12).map(function (l) {
          return '<tr><td>' + esc(l.label) + '</td><td class="muted">' + new Date(l.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + '</td><td class="num" style="font-weight:700;color:' + (l.pts < 0 ? 'var(--accent)' : 'var(--good)') + '">' + (l.pts > 0 ? '+' : '') + l.pts + '</td></tr>';
        }).join('') + '</tbody></table></div></section>' + footer();
  }
  function earnCard(ic, big, small) {
    return '<div class="earn-card"><span class="ico-wrap">' + icon(ic) + '</span><b>' + big + '</b><small>' + small + '</small></div>';
  }

  /* -------------------------------- Me -------------------------------- */
  var meTab = 'upcoming';
  function viewMe() {
    var st = Store.get();
    var all = st.bookings.slice().sort(function (a, b) { return at(b.date, b.min) - at(a.date, a.min); });
    var upcoming = all.filter(function (b) { return bookingState(b) === 'upcoming'; }).reverse();
    var past = all.filter(function (b) { return bookingState(b) !== 'upcoming'; });
    var visits = all.filter(function (b) { return bookingState(b) === 'completed'; }).length;
    var spent = all.filter(function (b) { return b.status !== 'cancelled'; }).reduce(function (a, b) { return a + b.total; }, 0);
    var saved = all.filter(function (b) { return b.status !== 'cancelled'; }).reduce(function (a, b) { return a + b.discount + (b.credit || 0); }, 0);
    var tier = tierFor(st.lifetimePoints);
    var list = meTab === 'upcoming' ? upcoming : past;

    var rows = list.length ? list.map(bookingRow).join('') :
      '<div class="empty"><h4>' + (meTab === 'upcoming' ? 'Nothing booked yet' : 'No past visits yet') + '</h4><p>' + (meTab === 'upcoming' ? 'Your next session is two taps away.' : 'Your past visits will show up here.') + '</p><a class="btn btn-primary btn-sm" href="#/">Book a session</a></div>';

    return '<section class="wrap"><div class="profile">' +
        '<span class="avatar">' + initials(st.user.name) + '</span>' +
        '<div><span class="eyebrow">' + (D.on.rewards ? tier.cur.name + ' member' : 'Welcome back') + (isMember() ? ' · ' + esc(D.club) : '') + '</span><h1>' + (st.user.name ? esc(st.user.name) : 'Your visits') + '</h1></div></div>' +
      '<div class="stats">' +
        '<div class="stat"><small>Visits</small><b>' + visits + '</b><span class="delta">' + upcoming.length + ' upcoming</span></div>' +
        (D.on.rewards ? '<div class="stat"><small>Points</small><b>' + st.points.toLocaleString() + '</b><span class="delta">' + tier.cur.name + ' tier</span></div>' : '') +
        '<div class="stat"><small>Saved</small><b>' + money(saved) + '</b><span class="delta">offers & credit</span></div>' +
        '<div class="stat"><small>Invested in you</small><b>' + money(spent) + '</b><span class="delta">all time</span></div>' +
      '</div></section>' +
      '<section class="wrap section" style="margin-top:36px"><div class="tabs" role="tablist">' +
        ['upcoming', 'past'].map(function (t) {
          return '<button role="tab" aria-selected="' + (meTab === t) + '" class="' + (meTab === t ? 'on' : '') + '" data-action="me-tab" data-id="' + t + '">' + t[0].toUpperCase() + t.slice(1) + '</button>';
        }).join('') + '</div><div style="margin-top:16px">' + rows + '</div></section>' +
      '<section class="wrap section"><div class="menu">' +
        (D.on.membership ? menuItem('#/membership', 'crown', D.club + ' membership', isMember() ? 'You’re a member. Manage your plan' : 'A monthly session and ' + S.membership.discount + '% off') : '') +
        (D.on.gifts ? menuItem('#/gift', 'gift', 'Gift cards', st.gifts.length ? st.gifts.length + ' sent' : 'Send one in seconds') : '') +
        (D.on.rewards ? menuItem('#/rewards', 'award', 'Rewards and referrals', st.points + ' points · code ' + st.referralCode) : '') +
        '<button data-action="reset"><span class="ico-wrap">' + icon('trash') + '</span><span>Reset demo data<small>Start fresh as a new guest</small></span></button>' +
      '</div></section>' + footer();
  }
  function menuItem(href, ic, title, sub) {
    return '<a href="' + href + '"><span class="ico-wrap">' + icon(ic) + '</span><span>' + title + '<small>' + esc(sub) + '</small></span>' + icon('chevron', 'chev') + '</a>';
  }
  function bookingRow(b) {
    var s = svc(b.serviceId), t = therapist(b.therapistId), state = bookingState(b);
    var acts = '';
    if (state === 'upcoming') {
      acts = '<button class="btn btn-ghost btn-sm" data-action="ics" data-id="' + b.id + '" aria-label="Add to calendar">' + icon('calendar', 'ico-sm') + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-action="reschedule" data-id="' + b.id + '">Reschedule</button>' +
        '<button class="btn btn-quiet btn-sm" data-action="cancel" data-id="' + b.id + '">Cancel</button>';
    } else if (state === 'completed') {
      acts = (b.rating ? '' : '<div class="rate" aria-label="' + (D.on.rewards ? 'Rate this visit for +50 points' : 'Rate this visit') + '">' + [1, 2, 3, 4, 5].map(function (n) {
          return '<button data-action="rate" data-id="' + b.id + '" data-n="' + n + '" aria-label="' + n + ' stars">' + icon('star') + '</button>';
        }).join('') + '</div>') +
        (b.rating ? '<div class="rate">' + [1, 2, 3, 4, 5].map(function (n) { return '<button class="' + (n <= b.rating ? 'on' : '') + '" tabindex="-1">' + icon('star') + '</button>'; }).join('') + '</div>' : '') +
        '<button class="btn btn-primary btn-sm" data-action="rebook" data-id="' + b.id + '">' + icon('refresh', 'ico-sm') + 'Book again</button>';
    } else {
      acts = '<span class="tag tag-accent">' + (b.moved ? 'Moved' : 'Cancelled') + '</span>';
    }
    return '<div class="booking-row ' + state + '"><div class="art" style="' + artStyle(s.art) + '"></div>' +
      '<div><h4><a href="#/confirmed/' + b.id + '">' + esc(s.name) + '</a></h4><div class="meta">' + dayLabel(b.date) + ' · ' + timeLabel(b.min) + ' · ' + esc(t.name.split(' ')[0]) + ' · ' + money(b.total, b.currency) + '</div>' +
      (state === 'upcoming' ? '<div class="meta countdown" style="font-size:13px">' + relative(b.date, b.min) + '</div>' : '') + '</div>' +
      '<div class="acts">' + acts + '</div></div>';
  }

  /* ------------------------------ Gift ------------------------------- */
  var gift = { amount: null, design: 0, to: '', from: '', msg: '' };
  var GIFT_ART = [['#F6D1C0', '#D08C7A', '#6B3340'], ['#CFE3C9', '#7FA98A', '#22362A'], ['#D8D3EE', '#9C92C8', '#3D3566'], ['#FFE6CC', '#F4B48C', '#C0694A']];
  function giftCardPreview() {
    return '<div class="giftcard art" id="gc" style="' + artStyle(GIFT_ART[gift.design]) + '">' +
      '<div class="gc-top"><span class="gc-brand">' + esc(D.spa.name.toLowerCase()) + '</span>' + icon('gift', 'ico-lg') + '</div>' +
      '<div><div class="gc-amt">' + money(gift.amount) + '</div><div class="gc-to">For ' + (gift.to ? esc(gift.to) : 'someone special') + (gift.from ? ' · from ' + esc(gift.from) : '') + '</div>' +
      (gift.msg ? '<div class="gc-msg">“' + esc(gift.msg) + '”</div>' : '') + '</div></div>';
  }
  function viewGift() {
    if (S.gifts.amounts.indexOf(gift.amount) === -1) gift.amount = S.gifts.start || S.gifts.amounts[0];
    return '<section class="wrap page-head"><span class="eyebrow">Gift cards</span><h1>Give the gift of an <em>exhale</em>.</h1>' +
      '<p>Delivered instantly by email or text. Good for any session, and it never expires.</p></section>' +
      '<section class="wrap"><div class="gift"><div id="gc-wrap">' + giftCardPreview() + '</div><div>' +
        '<div class="block"><div class="block-title">Design</div><div class="designs">' + GIFT_ART.map(function (a, i) {
          return '<button class="design art ' + (gift.design === i ? 'on' : '') + '" style="' + artStyle(a) + '" data-action="gift-design" data-n="' + i + '" aria-label="Design ' + (i + 1) + '"></button>';
        }).join('') + '</div></div>' +
        '<div class="block"><div class="block-title">Amount</div><div class="chips">' + S.gifts.amounts.map(function (n) {
          return '<button class="chip ' + (gift.amount === n ? 'on' : '') + '" data-action="gift-amt" data-n="' + n + '">' + money(n) + '</button>';
        }).join('') + '</div>' +
        '<p class="muted" style="font-size:14px;margin-top:4px">' + giftHint(gift.amount) + '</p></div>' +
        '<div class="form-grid block">' +
          '<div class="field"><label for="g-to">To</label><input class="input" id="g-to" data-input="gift" data-key="to" value="' + esc(gift.to) + '" placeholder="Their name"></div>' +
          '<div class="field"><label for="g-from">From</label><input class="input" id="g-from" data-input="gift" data-key="from" value="' + esc(gift.from || Store.get().user.name) + '" placeholder="Your name"></div>' +
          '<div class="field full"><label for="g-msg">Message</label><textarea class="input" id="g-msg" data-input="gift" data-key="msg" maxlength="140" placeholder="You deserve a slow afternoon.">' + esc(gift.msg) + '</textarea></div>' +
        '</div>' +
        '<button class="btn btn-primary btn-block" data-action="send-gift">' + icon('gift') + 'Send ' + money(gift.amount) + ' gift card</button>' +
        '<p class="policy">Demo — no payment is taken.</p>' +
      '</div></div></section>' + footer();
  }
  function giftHint(n) {
    var fit = D.services.filter(function (s) { return s.price <= n; }).sort(function (a, b) { return b.price - a.price; })[0];
    var extra = D.addOns.reduce(function (a, x) { return Math.min(a, x.price); }, Infinity);
    return fit ? 'Covers a ' + fit.name + ' (' + money(fit.price) + ')' + (n - fit.price >= extra ? ' with room for an add-on.' : '.') : 'A lovely start toward any session.';
  }

  /* --------------------------- Membership ---------------------------- */
  function viewMembership() {
    var st = Store.get();
    var spent = activeBookings().reduce(function (a, b) { return a + b.subtotal; }, 0);
    return '<section class="wrap page-head"><span class="eyebrow">' + icon('crown', 'ico-sm') + esc(D.spa.name + ' ' + D.club) + '</span><h1>Your monthly <em>reset</em>, handled.</h1>' +
      '<p>A session every month, member prices on everything, and first pick of the calendar. Pause or cancel any time.</p></section>' +
      '<section class="wrap"><div class="plans">' + D.memberships.map(function (m) {
        var mine = isMember() && st.membership === m.id;
        return '<div class="plan ' + (m.popular ? 'featured' : '') + '">' + (m.popular ? '<span class="tag tag-accent">Most popular</span>' : '') +
          '<h3>' + esc(m.name) + '</h3><div class="price">' + money(m.price) + '<small> /month</small></div>' +
          '<ul>' + m.perks.map(function (p) { return '<li>' + icon('check') + esc(p) + '</li>'; }).join('') + '</ul>' +
          '<button class="btn ' + (mine ? 'btn-ghost' : 'btn-primary') + ' btn-block" data-action="' + (mine ? 'leave-circle' : 'join-circle') + '" data-id="' + m.id + '">' + (mine ? 'Current plan · Cancel' : 'Join ' + esc(m.name)) + '</button></div>';
      }).join('') + '</div>' +
      (spent ? '<div class="savings"><span class="ico-wrap">' + icon('sparkle') + '</span><p>You’ve booked <b>' + money(spent) + '</b> so far. As a ' + esc(D.club) + ' member you’d have saved about <b>' + money(Math.round(spent * S.membership.discount / 100)) + '</b>, plus a free session every month.</p></div>' : '') +
      '<p class="policy" style="text-align:left;margin-top:16px">Demo — joining doesn’t charge a card.</p></section>' + footer();
  }

  /* ------------------------------ Studio ----------------------------- */
  var CLIENTS = ['Olivia P.', 'Noah K.', 'Ava L.', 'Liam W.', 'Sophia G.', 'Mia R.', 'Ethan B.', 'Isla M.', 'Lucas F.', 'Zara H.', 'Jonah D.', 'Nina S.'];
  function dayStats(dateStr) {
    var total = 0, busy = 0;
    D.therapists.forEach(function (t) {
      if (!works(t, dateStr)) return;
      for (var m = D.spa.open; m < D.spa.close; m += 30) { total++; if (synthBusy(t.id, dateStr, m)) busy++; }
    });
    var own = activeBookings().filter(function (b) { return b.date === dateStr; });
    var ownBlocks = own.reduce(function (a, b) { return a + Math.ceil(b.duration / 30); }, 0);
    var revenue = busy * S.sample.revenuePerHalfHour + own.reduce(function (a, b) { return a + b.total; }, 0);
    return { total: total, busy: busy + ownBlocks, occ: total ? Math.min(1, (busy + ownBlocks) / total) : 0, revenue: revenue, own: own.length };
  }
  function scheduleFor(dateStr) {
    var appts = [];
    D.therapists.forEach(function (t) {
      if (!works(t, dateStr)) return;
      var options = D.services.filter(function (s) { return t.skills.indexOf(s.category) !== -1; });
      var m = D.spa.open;
      while (m < D.spa.close) {
        if (synthBusy(t.id, dateStr, m)) {
          var start = m, blocks = 0;
          while (m < D.spa.close && synthBusy(t.id, dateStr, m) && blocks < 3) { m += 30; blocks++; }
          var h = hash(t.id + dateStr + start);
          appts.push({ min: start, end: start + blocks * 30, t: t, s: options[h % options.length], client: CLIENTS[h % CLIENTS.length], app: false });
        } else m += 30;
      }
    });
    activeBookings().filter(function (b) { return b.date === dateStr; }).forEach(function (b) {
      appts.push({ min: b.min, end: b.min + b.duration, t: therapist(b.therapistId), s: svc(b.serviceId), client: Store.get().user.name || 'App guest', app: true });
    });
    return appts.sort(function (a, b) { return a.min - b.min; });
  }
  function viewStudio() {
    var td = today();
    var s0 = dayStats(td);
    var week = [];
    for (var i = 0; i < 7; i++) { var ds = addDays(td, i); week.push({ ds: ds, st: dayStats(ds) }); }
    var weekRev = week.reduce(function (a, w) { return a + w.st.revenue; }, 0);
    var low = week.slice(1).reduce(function (a, w) { return !a || w.st.occ < a.st.occ ? w : a; }, null);
    var sched = scheduleFor(td);
    var nm = nowMin();
    var opens = openings(20).filter(function (o) { return o.date === td; }).length;
    var maxPct = 100;
    var gifts = Store.get().gifts.reduce(function (a, g) { return a + g.amount; }, 0);

    return '<section class="wrap page-head"><span class="eyebrow">' + icon('chart', 'ico-sm') + 'Spa Studio</span><h1>Today at <em>a glance</em>.</h1>' +
      '<p>Your book, your revenue and what to do next. Sample data blended with bookings made in this app.</p></section>' +
      '<section class="wrap"><div class="kpis">' +
        '<div class="kpi"><small>Revenue today</small><b>' + money(Math.round(s0.revenue)) + '</b><span>' + money(Math.round(weekRev)) + ' booked next 7 days</span></div>' +
        '<div class="kpi"><small>Appointments</small><b>' + sched.length + '</b><span>' + (s0.own ? s0.own + ' booked in-app' : 'across ' + D.therapists.filter(function (t) { return works(t, td); }).length + ' specialists') + '</span></div>' +
        '<div class="kpi"><small>Occupancy</small><b>' + Math.round(s0.occ * 100) + '%</b><span>' + (s0.total - s0.busy) + ' half-hours still open</span></div>' +
        '<div class="kpi"><small>Rebook rate</small><b>64%</b><span>' + (gifts ? money(gifts) + ' gift cards sold' : 'guests rebooking within 6 weeks') + '</span></div>' +
      '</div>' +
      '<div class="studio-grid">' +
        '<div class="panel"><h3>Occupancy, next 7 days</h3><p class="sub">Share of specialist time booked each day.</p>' +
          '<div class="bars" role="img" aria-label="Occupancy by day for the next 7 days">' +
            [25, 50, 75].map(function (g) { return '<div class="gridline" style="bottom:' + g + '%"><span>' + g + '%</span></div>'; }).join('') +
            week.map(function (w) {
              var pct = Math.round(w.st.occ * 100);
              var isLow = low && w.ds === low.ds;
              return '<div class="bar-col" tabindex="0" style="--h:' + (pct / maxPct * 100) + '%">' +
                '<div class="bar" style="height:' + (pct / maxPct * 100) + '%"></div>' +
                (isLow ? '<span class="lbl">Lowest · ' + pct + '%</span>' : '') +
                '<span class="tip">' + dayLabel(w.ds) + ' · ' + pct + '% booked · ' + money(Math.round(w.st.revenue)) + '</span></div>';
            }).join('') + '</div>' +
          '<div class="bar-x">' + week.map(function (w) { return '<span>' + (w.ds === td ? 'Today' : parseYmd(w.ds).toLocaleDateString('en-US', { weekday: 'short' })) + '</span>'; }).join('') + '</div>' +
          '<details class="table-view"><summary>View as table</summary><table class="data"><thead><tr><th>Day</th><th class="num">Occupancy</th><th class="num">Revenue</th></tr></thead><tbody>' +
            week.map(function (w) { return '<tr><td>' + dayLabel(w.ds) + '</td><td class="num">' + Math.round(w.st.occ * 100) + '%</td><td class="num">' + money(Math.round(w.st.revenue)) + '</td></tr>'; }).join('') +
          '</tbody></table></details></div>' +
        '<div class="panel"><h3>Smart suggestions</h3><p class="sub">Small moves that fill the book.</p><div style="margin-top:16px">' +
          (low ? insight('bolt', '<b>' + dayLabel(low.ds) + ' is only ' + Math.round(low.st.occ * 100) + '% booked.</b> Send a midweek 15% offer to lapsed guests — it typically fills 6–8 slots.') : '') +
          (D.offers.lastMinute ? insight('sparkle', '<b>' + opens + ' last-minute openings</b> are live in the app right now at ' + D.offers.lastMinute + '% off, turning empty rooms into revenue.') : '') +
          insight('refresh', '<b>Rebook prompts</b> appear on every confirmation. Guests who rebook at checkout visit 2.3× more often.') +
          (D.on.membership ? insight('crown', '<b>' + esc(D.club) + ' members</b> are your steadiest revenue. Mention membership when guests check out this week.') : '') +
        '</div></div>' +
      '</div>' +
      '<div class="panel" style="margin-top:18px"><h3>Today’s schedule</h3><p class="sub">' + new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + '</p><div class="schedule">' +
        (sched.length ? sched.map(function (a) {
          return '<div class="appt ' + (a.end < nm ? 'past' : '') + '"><time>' + timeLabel(a.min) + '</time><span class="rail-c" style="--a:' + a.s.art[0] + ';--b:' + a.s.art[2] + '"></span>' +
            '<div><b>' + esc(a.client) + ' · ' + esc(a.s.name) + '</b><small>with ' + esc(a.t.name) + ' · until ' + timeLabel(a.end) + '</small></div>' +
            (a.app ? '<span class="tag tag-brand">App</span>' : '<span></span>') + '</div>';
        }).join('') : '<div class="empty"><h4>A quiet day</h4><p>No appointments scheduled.</p></div>') +
      '</div></div></section>' + footer();
  }
  function insight(ic, html) { return '<div class="insight"><span class="ico-wrap">' + icon(ic, 'ico-sm') + '</span><p>' + html + '</p></div>'; }

  function notFound() {
    return '<section class="wrap"><div class="empty" style="margin-top:60px"><h4>This page drifted away.</h4><p>Let’s get you back somewhere calm.</p><a class="btn btn-primary btn-sm" href="#/">Go home</a></div></section>';
  }

  /* ------------------------------------------------------------------ *
   * Router
   * ------------------------------------------------------------------ */
  // [path, view, nav tab, feature that must be on]
  var routes = [
    [/^\/$/, viewHome, 'home'],
    [/^\/confirmed\/([\w-]+)$/, viewConfirmed, 'me'],
    [/^\/rewards$/, viewRewards, 'rewards', 'rewards'],
    [/^\/me$/, viewMe, 'me'],
    [/^\/gift$/, viewGift, 'gift', 'gifts'],
    [/^\/membership$/, viewMembership, 'me', 'membership'],
    [/^\/studio$/, viewStudio, 'me', 'ownerDashboard'],
  ];
  function parseHash() {
    var raw = location.hash.replace(/^#/, '') || '/';
    var parts = raw.split('?');
    var q = {};
    (parts[1] || '').split('&').forEach(function (kv) {
      if (!kv) return;
      var p = kv.split('=');
      q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
    });
    return { path: parts[0] || '/', q: q };
  }
  /* Links to pages that no longer exist land on home with that session showing. */
  function oldLink(path) {
    var m = path.match(/^\/(?:explore|(?:book|service)(?:\/([\w-]+))?)$/);
    if (!m) return false;
    if (m[1] && svc(m[1])) pick = { mood: null, serviceId: m[1] };
    location.replace('#/');
    return true;
  }
  var lastPath = null;
  function render(inPlace) {
    var h = parseHash();
    if (oldLink(h.path)) return;
    if (!inPlace) hideSheet();
    var match = null, nav = '';
    for (var i = 0; i < routes.length; i++) {
      var m = h.path.match(routes[i][0]);
      if (m) {
        // A page for a switched-off feature goes home instead.
        if (routes[i][3] && !D.on[routes[i][3]]) { location.replace('#/'); return; }
        match = [routes[i][1], m]; nav = routes[i][2]; break;
      }
    }
    var samePage = h.path === lastPath;
    var keepScroll = inPlace || samePage;
    var y = window.scrollY;
    var apply = function () {
      var key = keepScroll ? controlKey(document.activeElement) : null;
      view.innerHTML = match ? match[0](match[1], h.q) : notFound();
      refocus(view, key);
      document.body.dataset.page = nav;
      watchOffer();
      view.classList.toggle('no-anim', !!keepScroll);
      hydrateIcons(document);
      document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === nav); });
      animateRing();
      if (keepScroll) window.scrollTo(0, y);
      else window.scrollTo(0, 0);
    };
    var animate = !keepScroll && lastPath !== null && document.startViewTransition &&
      document.visibilityState === 'visible' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animate) {
      // Render immediately if the transition can't start (e.g. throttled frame).
      var done = false;
      var once = function () { if (!done) { done = true; apply(); } };
      try {
        var vt = document.startViewTransition(once);
        // A skipped animation is fine; don't report it as an error.
        [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (p) { if (p) p.catch(function () {}); });
      } catch (e) { once(); }
      setTimeout(once, 400);
    } else apply();
    lastPath = h.path;
    var titles = { home: 'Book a session', rewards: 'Rewards', me: 'My visits', gift: 'Gift cards' };
    document.title = D.spa.name + ' — ' + (titles[nav] || 'Wellness');
  }
  function go(hash) {
    if (location.hash === hash) render();
    else if (EMBED) location.replace(hash);
    else location.hash = hash;
  }
  function hydrateIcons(root) {
    root.querySelectorAll('[data-icon]').forEach(function (el) { el.outerHTML = icon(el.getAttribute('data-icon')); });
  }
  function animateRing() {
    var bar = view.querySelector('.ring .bar');
    if (bar) setTimeout(function () { bar.style.strokeDashoffset = bar.getAttribute('data-offset'); }, 60);
  }

  /* ------------------------------------------------------------------ *
   * Interactions (one delegated handler)
   * ------------------------------------------------------------------ */
  var actions = {
    'close-sheet': closeSheet,
    mood: function (el) {
      var list = moodServices(el.dataset.id);
      if (!list.length) return;
      pick = { mood: el.dataset.id, serviceId: list[0].id };
      buzz(); render(true);
    },
    swap: function () {
      var p = currentPick();
      var list = moodServices(p.mood);
      var i = list.findIndex(function (s) { return s.id === p.serviceId; });
      pick = { mood: p.mood, serviceId: list[(i + 1) % list.length].id };
      buzz(); render(true);
    },
    book: function (el) {
      var d = el.dataset;
      openBooking(d.id, { date: d.date, min: d.min == null ? null : Number(d.min), rebook: !!d.rebook });
    },
    'toggle-picker': function () { draft.picking = !draft.picking; updateBooking(); },
    'edit-details': function () { draft.known = false; updateBooking(); document.getElementById('f-name').focus(); },
    'pick-therapist': function (el) { draft.therapistId = el.dataset.id; draft.note = ''; buzz(); updateBooking(); },
    'pick-date': function (el) { draft.date = el.dataset.date; draft.min = null; draft.note = ''; buzz(); updateBooking(); },
    'pick-time': function (el) {
      draft.min = Number(el.dataset.min); draft.picking = false; draft.note = '';
      buzz(); updateBooking();
      sheetRoot.querySelector('.bk-body').scrollTop = 0;
    },
    'toggle-extra': function (el) {
      var b = Store.get().bookings.find(function (x) { return x.id === el.dataset.n; });
      if (b && bookingState(b) === 'upcoming') toggleExtra(b, addOn(el.dataset.id));
    },
    ics: function (el) { var b = Store.get().bookings.find(function (x) { return x.id === el.dataset.id; }); if (b) downloadIcs(b); },
    rebook: function (el) {
      var b = Store.get().bookings.find(function (x) { return x.id === el.dataset.id; });
      var s = svc(b.serviceId);
      var t = nextTimes(s, 1, b.therapistId)[0] || nextTimes(s, 1)[0] || {};
      openBooking(s.id, { therapistId: b.therapistId, date: t.date, min: t.min, rebook: true });
    },
    'rebook-future': function (el) {
      var b = Store.get().bookings.find(function (x) { return x.id === el.dataset.id; });
      openBooking(b.serviceId, { therapistId: b.therapistId, date: addDays(b.date, 28), min: b.min, rebook: true });
    },
    reschedule: function (el) {
      var b = Store.get().bookings.find(function (x) { return x.id === el.dataset.id; });
      openBooking(b.serviceId, { therapistId: b.therapistId, date: b.date, replaces: b.id, addOns: b.addOns.slice(), rebook: !!b.rebook });
    },
    cancel: function (el) {
      var b = Store.get().bookings.find(function (x) { return x.id === el.dataset.id; });
      var s = svc(b.serviceId);
      var hrs = S.booking.freeCancelHours || 24;
      var late = at(b.date, b.min) - new Date() < hrs * 36e5;
      openSheet('<h3>Cancel this visit?</h3><p>' + esc(s.name) + ' on ' + dayLabel(b.date, true) + ' at ' + timeLabel(b.min) + '.' +
        (late ? ' This is within ' + hrs + ' hours, so a late-cancellation fee may apply.' : ' You can still cancel for free.') +
        ' Moving it is free.</p>' +
        '<div class="sheet-actions"><button class="btn btn-ghost" data-action="reschedule" data-id="' + b.id + '">Reschedule</button>' +
        '<button class="btn btn-accent" data-action="confirm-cancel" data-id="' + b.id + '">Cancel booking</button></div>');
    },
    'confirm-cancel': function (el) {
      Store.update(function (st) {
        var b = st.bookings.find(function (x) { return x.id === el.dataset.id; });
        if (!b || b.status === 'cancelled') return;
        b.status = 'cancelled';
        st.points = Math.max(0, st.points - b.points);
        st.lifetimePoints = Math.max(0, st.lifetimePoints - b.points);
        st.credit += b.credit || 0;
        st.pointsLog.unshift({ label: 'Cancelled: ' + svc(b.serviceId).name, pts: -b.points, at: Date.now() });
      });
      closeSheet();
      toast('Booking cancelled', 'x');
      render(true);
    },
    rate: function (el) {
      var n = Number(el.dataset.n);
      Store.update(function (st) {
        var b = st.bookings.find(function (x) { return x.id === el.dataset.id; });
        if (!b || b.rating) return;
        b.rating = n;
        if (D.on.rewards) {
          st.points += 50; st.lifetimePoints += 50;
          st.pointsLog.unshift({ label: 'Rated ' + svc(b.serviceId).name, pts: 50, at: Date.now() });
        }
      });
      toast(D.on.rewards ? 'Thank you! +50 points' : 'Thank you for rating', 'star');
      render(true);
    },
    'me-tab': function (el) { meTab = el.dataset.id; render(true); },
    redeem: function (el) {
      var r = D.rewards.find(function (x) { return x.id === el.dataset.id; });
      if (Store.get().points < r.pts) return;
      Store.update(function (st) {
        st.points -= r.pts; st.credit += r.credit;
        st.pointsLog.unshift({ label: 'Redeemed ' + r.label, pts: -r.pts, at: Date.now() });
      });
      confetti();
      toast(money(r.credit) + ' credit added. It comes off your next booking', 'award');
      render(true);
    },
    'copy-code': function () { copy(Store.get().referralCode, 'Referral code copied'); },
    share: function () {
      var text = 'I love ' + D.spa.name + '. Use my code ' + Store.get().referralCode + ' for ' + money(S.rewards.referral.credit) + ' off your first visit.';
      var url = location.href.split('#')[0];
      if (navigator.share) navigator.share({ title: D.spa.name, text: text, url: url }).catch(function () {});
      else copy(text + ' ' + url, 'Invite copied. Paste it anywhere');
    },
    'gift-design': function (el) { gift.design = Number(el.dataset.n); render(true); },
    'gift-amt': function (el) { gift.amount = Number(el.dataset.n); render(true); },
    'send-gift': function () {
      if (!gift.to.trim()) { var f = document.getElementById('g-to'); f.classList.add('invalid'); f.focus(); toast('Who is the lucky one?', 'gift'); return; }
      Store.update(function (st) {
        st.gifts.push({ amount: gift.amount, to: gift.to, from: gift.from, msg: gift.msg, at: Date.now() });
        var pts = D.on.rewards ? Math.floor(gift.amount / D.spa.unit * 0.5) : 0;
        st.points += pts; st.lifetimePoints += pts;
        if (pts) st.pointsLog.unshift({ label: 'Gift card for ' + gift.to, pts: pts, at: Date.now() });
      });
      confetti();
      toast('Gift card on its way to ' + gift.to + ' ✨', 'gift');
      gift = { amount: S.gifts.start, design: gift.design, to: '', from: gift.from, msg: '' };
      render(true);
    },
    'join-circle': function (el) {
      Store.update(function (st) {
        st.membership = el.dataset.id;
        if (D.on.rewards) {
          st.points += 200; st.lifetimePoints += 200;
          st.pointsLog.unshift({ label: 'Welcome to ' + D.club, pts: 200, at: Date.now() });
        }
      });
      confetti();
      toast('Welcome to ' + D.club + (D.on.rewards ? '. +200 points' : ''), 'crown');
      render(true);
    },
    'leave-circle': function () {
      openSheet('<h3>Leave ' + esc(D.club) + '?</h3><p>You’ll lose member prices' + (D.on.rewards ? ' and double points' : '') + '. This month’s session stays valid until the end of the month.</p>' +
        '<div class="sheet-actions"><button class="btn btn-primary" data-action="close-sheet">Stay</button><button class="btn btn-ghost" data-action="confirm-leave">Leave</button></div>');
    },
    'confirm-leave': function () { Store.update(function (st) { st.membership = null; }); closeSheet(); toast('Membership cancelled', 'x'); render(true); },
    reset: function () {
      openSheet('<h3>Reset demo data?</h3><p>This clears bookings, points and your details on this device.</p>' +
        '<div class="sheet-actions"><button class="btn btn-ghost" data-action="close-sheet">Keep</button><button class="btn btn-accent" data-action="confirm-reset">Reset</button></div>');
    },
    'confirm-reset': function () { Store.reset(); pick = null; closeSheet(); toast('Fresh start', 'leaf'); go('#/'); },
  };

  document.addEventListener('click', function (e) {
    // Inside another page, moving between screens replaces the address
    // instead of adding to the outer page's Back history.
    var link = EMBED && e.target.closest('a[href^="#"]');
    if (link) { e.preventDefault(); go(link.getAttribute('href')); return; }
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var fn = actions[el.dataset.action];
    if (!fn) return;
    if (el.tagName === 'BUTTON') e.preventDefault();
    fn(el, e);
  });

  document.addEventListener('submit', function (e) {
    if (e.target.getAttribute('data-form') !== 'book') return;
    e.preventDefault();
    confirmBooking();
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    var kind = el.getAttribute('data-input');
    if (kind === 'draft' && draft) {
      draft[el.dataset.key] = el.value;
      el.classList.remove('invalid');
      el.removeAttribute('aria-invalid');
      document.getElementById('bk-error').textContent = '';
    } else if (kind === 'note') {
      Store.update(function (st) {
        var b = st.bookings.find(function (x) { return x.id === el.dataset.key; });
        if (b) b.notes = el.value;
      });
      document.getElementById('note-saved').textContent = 'Saved';
    } else if (kind === 'gift') {
      gift[el.dataset.key] = el.value;
      el.classList.remove('invalid');
      var wrap = document.getElementById('gc-wrap');
      if (wrap) wrap.innerHTML = giftCardPreview();
    }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheetRoot.hidden) closeSheet(); });

  var topbar = document.getElementById('topbar');
  window.addEventListener('scroll', function () { topbar.classList.toggle('scrolled', window.scrollY > 8); }, { passive: true });
  window.addEventListener('hashchange', function () { render(false); });
  window.addEventListener('popstate', function () { if (draft) hideSheet(); });
  // Refresh open times when the guest comes back to the app.
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && sheetRoot.hidden && parseHash().path === '/') render(true);
  });

  /* ------------------------------------------------------------------ *
   * Embed mode: the outer page sends settings and hears about bookings
   * ------------------------------------------------------------------ */
  function summary(b) {
    var s = svc(b.serviceId), t = therapist(b.therapistId);
    return {
      id: b.id, status: b.status, moved: !!b.moved, createdAt: b.createdAt,
      date: b.date, min: b.min, duration: b.duration, total: b.total, currency: b.currency || D.spa.currency,
      service: s.name, therapist: t.name, guest: Store.get().user.name || 'Guest',
      time: timeLabel(b.min), day: dayLabel(b.date), price: money(b.total, b.currency),
    };
  }
  // Only talk to a page from the same site (or any page when opened from a file).
  var PEER = location.origin && location.origin !== 'null' ? location.origin : '*';
  function report() {
    if (!EMBED || window.parent === window) return;
    window.parent.postMessage({ type: 'spa:bookings', bookings: Store.get().bookings.map(summary) }, PEER);
  }
  /* New settings: rebuild everything, keep the guest's bookings. */
  function configure(patch) {
    merge(S, patch || {});
    prep();
    applyTheme();
    renderChrome();
    if (draft && !activeSvc(draft.serviceId)) hideSheet();
    if (draft) updateBooking(); else render(true);
    report();
  }
  window.SpaApp = { settings: S, configure: configure };

  var started = false;
  function start() {
    if (started) return;
    started = true;
    document.documentElement.classList.remove('booting');
    render(false);
    report();
  }

  prep();
  applyTheme();
  renderChrome();
  if (EMBED) {
    document.body.classList.add('embedded');
    Store.subscribe(report);
    window.addEventListener('message', function (e) {
      var m = e.data;
      if (!m || typeof m !== 'object' || e.source !== window.parent || (PEER !== '*' && e.origin !== PEER)) return;
      if (m.type === 'spa:configure') { if (started) configure(m.settings); else { merge(S, m.settings || {}); prep(); applyTheme(); renderChrome(); start(); } }
      if (m.type === 'spa:reset') { Store.reset(); pick = null; hideSheet(); go('#/'); }
    });
    // Ask for settings, and start with the defaults if none arrive.
    if (window.parent !== window) window.parent.postMessage({ type: 'spa:ready' }, PEER);
    setTimeout(start, 900);
  } else {
    start();
  }

  if (!EMBED && 'serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
