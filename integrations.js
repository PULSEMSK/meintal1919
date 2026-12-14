/* One integration boundary for all ticket and accreditation actions.
   No secrets or applicant data belong in this public static repository. */
window.MEINTAL_INTEGRATIONS = Object.freeze({
  // Direct Ticketscloud widget page: real link target of the purchase CTAs and the
  // fallback when the popup cannot open. The popup itself is set up in ticketscloud.js.
  ticketUrl: 'https://ticketscloud.com/v1/widgets/common?event=6b1fba4606cdd2a688a479a1&token=eyJhbGciOiJIUzI1NiIsImlzcyI6InRpY2tldHNjbG91ZC5ydSIsInR5cCI6IkpXVCJ9.eyJwIjoiNmIwZmY3YWExNjY2MmM0YTBhNDQzZDBjIn0.G4YkBvNfScftKOSQKTagCyULdVikiIFTz5wkKEmvZjc',
  accreditationUrl: 'https://t.me/meintal_accreditation_bot?start=accreditation',
  accreditationReady: true,
  // Yandex Metrica counter number (digits only), e.g. 12345678. null = Metrica off.
  metrikaId: 115070056,
  // Ticketscloud widget (public button code from the organizer account; not a secret).
  // null = widget off. Wiring and the payment goal live in ticketscloud.js.
  ticketscloud: {
    event: '6b1fba4606cdd2a688a479a1',
    token: 'eyJhbGciOiJIUzI1NiIsImlzcyI6InRpY2tldHNjbG91ZC5ydSIsInR5cCI6IkpXVCJ9.eyJwIjoiNmIwZmY3YWExNjY2MmM0YTBhNDQzZDBjIn0.G4YkBvNfScftKOSQKTagCyULdVikiIFTz5wkKEmvZjc'
  }
});
/* For a standard embedded ticket widget, load the vendor snippet and set
   window.MEINTAL_OPEN_TICKETS = function(trigger) { ... };
   before app.js, after the widget has initialized.
   The function receives a second argument { utm } with the visit's UTM tags
   (also available as window.MEINTAL_UTM) to pass on to the widget.
   A URL may be used instead when the operator only provides a checkout link;
   the visit's UTM tags and yclid are appended to it automatically.
   Accreditation is handled by the independent Telegram bot. */
