/* One integration boundary for all ticket and accreditation actions.
   No secrets or applicant data belong in this public static repository. */
window.MEINTAL_INTEGRATIONS = Object.freeze({
  ticketUrl: null,
  accreditationUrl: 'https://t.me/meintal_accreditation_bot?start=accreditation',
  accreditationReady: true,
  // Yandex Metrica counter number (digits only), e.g. 12345678. null = Metrica off.
  metrikaId: 115070056
});
/* For a standard embedded ticket widget, load the vendor snippet and set
   window.MEINTAL_OPEN_TICKETS = function(trigger) { ... };
   before app.js, after the widget has initialized.
   The function receives a second argument { utm } with the visit's UTM tags
   (also available as window.MEINTAL_UTM) to pass on to the widget.
   A URL may be used instead when the operator only provides a checkout link;
   the visit's UTM tags and yclid are appended to it automatically.
   Accreditation is handled by the independent Telegram bot. */
