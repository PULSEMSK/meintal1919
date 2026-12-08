/* One integration boundary for all ticket and accreditation actions.
   No secrets or applicant data belong in this public static repository. */
window.MEINTAL_INTEGRATIONS = Object.freeze({
  ticketUrl: null,
  accreditationUrl: 'https://t.me/meintal_accreditation_bot?start=accreditation',
  accreditationReady: false,
  accreditationPreview: true
});
/* For a standard embedded ticket widget, load the vendor snippet and set
   window.MEINTAL_OPEN_TICKETS = function(trigger) { ... };
   before app.js, after the widget has initialized.
   A URL may be used instead when the operator only provides a checkout link.
   Enable accreditationReady only after the bot handles the deep link end-to-end. */
