# MEIN TAL 1919
Maison Suzanna Bars — https://meintal1919.ru/

Static responsive landing page for the 24 March 2027 fashion show. GitHub Pages serves main/root.

## Content
Four public ticket categories: STANDARD 7 000 RUB; SEATED 14 000 RUB; FRONT ROW 25 000 RUB; VIP FRONT ROW 45 000 RUB. AFTERPARTY is a separate offer for existing ticket holders, not a public ticket category. The landing page does not manage seat inventory or collect payments.

## Integration
- All nine purchase CTAs use data-buy-ticket and the shared openTicketPurchase adapter in app.js.
- integrations.js is the configuration boundary. To connect an operator use its standard checkout URL (ticketUrl) or install its standard widget and expose window.MEINTAL_OPEN_TICKETS(trigger) before app.js. Do not invent a callback API; use the supplied vendor documentation.
- Until the operator is ready, intermediate links scroll to the purchase section and the final button truthfully reports sales are not open.
- Accreditation uses the existing Telegram bot deep link in integrations.js. accreditationReady remains false until the bot's handler and staff review workflow have passed an end-to-end test. Do not collect applicant data in this public repo or browser storage.
- No post-payment redirect is required; offers for ticket holders are handled outside the main checkout.
- Refund instructions are operator-neutral; organizer refund email is listed in FAQ.

## Files
index.html (content), styles.css (design), integrations.js (external services configuration), app.js (navigation, dialogs, motion, actions and FAQ). Run locally using python3 -m http.server 4173.

No changes to licensed font assets, CNAME or approved campaign imagery are needed when connecting the operator.
