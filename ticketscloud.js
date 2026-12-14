/* Ticketscloud ticket widget: opening from the site's own purchase buttons and
   the Yandex Metrica goal for a paid order.
   Loaded after integrations.js and analytics.js, before tcwidget.js and app.js.

   How the vendor widget works (tcwidget.js, checked 14.12.2026):
   - it opens its popup for any element with data-tc-event and data-tc-token,
     through one delegated listener: "click" on desktop, "touchend" on touch devices;
   - after payment the buyer returns to this page with
     ?tcordersuccess=1&tc_order_success=<order id>&tc_event=<event id>
     and the widget shows its "order paid" screen. It sends no payment event to the
     page otherwise, so the return parameters are what marks a paid order. */
(function () {
  'use strict';
  var config = (window.MEINTAL_INTEGRATIONS || {}).ticketscloud;
  if (!config || !config.event || !config.token) return;
  var goal = typeof window.MEINTAL_GOAL === 'function' ? window.MEINTAL_GOAL : function () {};

  /* ---------- Paid order → goal ticket_paid, once per order ---------- */
  var params = new URLSearchParams(location.search);
  var orderId = params.get('tc_order_success');
  if (orderId && /^[\w-]{1,64}$/.test(orderId)) {
    var key = 'meintal-paid-' + orderId;
    var counted = false;
    try { counted = localStorage.getItem(key) === '1'; } catch (_) {}
    if (!counted) {
      goal('ticket_paid', { order: orderId, event: params.get('tc_event') || config.event });
      try { localStorage.setItem(key, '1'); } catch (_) {}
    }
  }

  /* ---------- One hidden vendor trigger for all purchase buttons ---------- */
  // The site's own buttons keep their design and goals (app.js, analytics.js);
  // they open the widget through this trigger instead of carrying vendor attributes.
  var trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = 'tc-widget-trigger';
  trigger.hidden = true;
  trigger.tabIndex = -1;
  trigger.setAttribute('aria-hidden', 'true');
  trigger.setAttribute('data-tc-event', config.event);
  trigger.setAttribute('data-tc-token', config.token);
  document.body.appendChild(trigger);

  // Direct widget page: used only if tcwidget.js did not load (blocked or offline).
  var fallbackUrl = 'https://ticketscloud.com/v1/widgets/common?event=' + encodeURIComponent(config.event) +
    '&token=' + encodeURIComponent(config.token);

  window.MEINTAL_OPEN_TICKETS = function (_trigger, options) {
    if (!window.ticketsCloudWidget) {
      var url = fallbackUrl;
      var utm = (options && options.utm) || {};
      Object.keys(utm).forEach(function (k) { if (/^utm_/.test(k)) url += '&' + k + '=' + encodeURIComponent(utm[k]); });
      location.assign(url);
      return;
    }
    // Same event type the vendor listens for on this device.
    if ('ontouchend' in window) trigger.dispatchEvent(new Event('touchend', { bubbles: true, cancelable: true }));
    else trigger.click();
  };
})();
