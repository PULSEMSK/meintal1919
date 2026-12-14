/* Yandex Metrica goals and UTM pass-through for ticket purchase buttons.
   Configuration lives in integrations.js (metrikaId). Without an ID nothing is
   loaded and no goals are sent; UTM pass-through works either way.
   No personal data is collected or stored: only campaign tags of the visit. */
(function () {
  'use strict';
  var config = window.MEINTAL_INTEGRATIONS || {};
  var counterId = Number(config.metrikaId) || 0;

  /* ---------- UTM: remember the campaign tags of this visit ---------- */
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'];
  var STORAGE_KEY = 'meintal-utm';
  function readUtm() {
    var fromUrl = {};
    var params = new URLSearchParams(location.search);
    UTM_KEYS.forEach(function (key) {
      var value = params.get(key);
      if (value) fromUrl[key] = value.slice(0, 200);
    });
    var stored = null;
    try { stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null'); } catch (_) {}
    // Tags in the current URL win (last click); otherwise keep tags seen earlier in this session.
    if (Object.keys(fromUrl).length) {
      try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fromUrl)); } catch (_) {}
      return fromUrl;
    }
    return stored && typeof stored === 'object' ? stored : {};
  }
  var utm = Object.freeze(readUtm());
  window.MEINTAL_UTM = utm;
  // Adds the visit's UTM tags (and the private-link promo code, if any) to an external
  // checkout URL without overwriting its own parameters.
  window.MEINTAL_WITH_UTM = function (href) {
    try {
      var url = new URL(href, location.href);
      Object.keys(utm).forEach(function (key) {
        if (!url.searchParams.has(key)) url.searchParams.set(key, utm[key]);
      });
      if (window.MEINTAL_PROMOCODE && !url.searchParams.has('promocode')) url.searchParams.set('promocode', window.MEINTAL_PROMOCODE);
      return url.href;
    } catch (_) { return href; }
  };

  /* ---------- Promo code of a private link (e.g. BARS PASS mailing) ---------- */
  // The code exists only in the link a guest received (?promocode=...); it is never
  // stored in this repository. It is kept for the browser session (sessionStorage),
  // handed to the Ticketscloud widget, which validates it and computes the discount,
  // and removed from the address bar so it is not copied on or sent to Metrica as page URL.
  var PROMO_KEY = 'meintal-promocode';
  function readPromocode() {
    var params = new URLSearchParams(location.search);
    var fromUrl = (params.get('promocode') || '').trim();
    if (params.has('promocode')) {
      params.delete('promocode');
      try {
        var query = params.toString();
        history.replaceState(history.state, '', location.pathname + (query ? '?' + query : '') + location.hash);
      } catch (_) {}
    }
    // Same alphabet Ticketscloud allows for codes: letters and digits, at least 3.
    if (/^[0-9A-Za-zА-Яа-яЁё]{3,40}$/.test(fromUrl)) {
      try { sessionStorage.setItem(PROMO_KEY, fromUrl); } catch (_) {}
      return fromUrl;
    }
    var stored = '';
    try { stored = sessionStorage.getItem(PROMO_KEY) || ''; } catch (_) {}
    return stored;
  }
  window.MEINTAL_PROMOCODE = readPromocode();

  /* ---------- Yandex Metrica ---------- */
  if (counterId) {
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      for (var j = 0; j < e.scripts.length; j++) { if (e.scripts[j].src === r) return; }
      k = e.createElement(t); a = e.getElementsByTagName(t)[0];
      k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(counterId, 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true
    });
  }
  // One entry point for goals; safe to call when Metrica is not configured.
  // `done` runs once the goal is sent (or after 300 ms), so a page change does not lose it.
  function goal(name, params, done) {
    var finished = false;
    function finish() { if (!finished && done) { finished = true; done(); } }
    if (!counterId || typeof window.ym !== 'function') { finish(); return; }
    if (done) setTimeout(finish, 300);
    try { window.ym(counterId, 'reachGoal', name, params || {}, finish); } catch (_) { finish(); }
  }
  window.MEINTAL_GOAL = goal;

  /* ---------- Goals (JavaScript events; identifiers listed in README) ---------- */
  document.addEventListener('click', function (event) {
    var el = event.target.closest && event.target.closest('a, button');
    if (!el) return;
    var id = el.id || '';
    if (el.hasAttribute('data-buy-ticket')) goal('ticket_click', { button: id });
    else if (id === 'accreditation-button' || id === 'primary-accreditation' || id === 'nav-accreditation' || id === 'menu-accreditation') goal('accreditation_click', { button: id });
    else if (id === 'accreditation-vpn-confirm') goal('accreditation_telegram');
    else if (id === 'mobile-menu-toggle') goal('menu_open');
    else if (id === 'faq-venue-link') goal('route_map');
    else if (/rodinamoskva\.com/.test(el.getAttribute('href') || '')) goal('venue_site', { button: id });
    else if (/^mailto:/.test(el.getAttribute('href') || '')) goal('email_click', { button: id });
    else if (el.classList.contains('faq-trigger') && el.getAttribute('aria-expanded') === 'true') goal('faq_open', { question: id.replace(/-trigger$/, '') });
  });

  // Reaching the ticket price list and the final ticket section, once per page view.
  if ('IntersectionObserver' in window) {
    var seen = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || seen[entry.target.id]) return;
        seen[entry.target.id] = true;
        goal(entry.target.id === 'tickets' ? 'view_ticket_categories' : 'view_ticket_purchase');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.35 });
    ['tickets', 'ticket-purchase'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }
})();
