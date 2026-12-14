# MEIN TAL 1919
Maison Suzanna Bars — https://meintal1919.ru/

Static responsive landing page for the 24 March 2027 fashion show. GitHub Pages serves main/root.

## Content
Four public ticket categories: STANDARD 7 000 RUB; SEATED 14 000 RUB; FRONT ROW 25 000 RUB; VIP FRONT ROW 45 000 RUB. AFTERPARTY is a separate offer for existing ticket holders, not a public ticket category. The landing page does not manage seat inventory or collect payments.

## Integration
- All nine purchase CTAs use data-buy-ticket and the shared openTicketPurchase adapter in app.js.
- integrations.js is the configuration boundary. To connect an operator use its standard checkout URL (ticketUrl) or install its standard widget and expose window.MEINTAL_OPEN_TICKETS(trigger) before app.js. Do not invent a callback API; use the supplied vendor documentation.
- Until the operator is ready, intermediate links scroll to the purchase section and the final button truthfully reports sales are not open.
- Accreditation uses the Telegram bot deep link in integrations.js (accreditationUrl, accreditationReady: true since 07.5). Set accreditationReady to false to show "приём заявок пока не открыт" instead. Do not collect applicant data in this public repo or browser storage.
- While no ticket operator is configured, the final ticket section shows "Онлайн-продажа билетов пока не открыта"; the notice disappears automatically once ticketUrl or MEINTAL_OPEN_TICKETS is set.
- No post-payment redirect is required; offers for ticket holders are handled outside the main checkout.
- Refund instructions are operator-neutral; organizer refund email is listed in FAQ.

## Files
index.html (content), styles.css (design), integrations.js (external services configuration), app.js (navigation, dialogs, motion, actions and FAQ). Run locally using python3 -m http.server 4173.

No changes to licensed font assets, CNAME or approved campaign imagery are needed when connecting the operator.

## Link previews and SEO
assets/og-image.jpg (1200x630) is the preview for Telegram, VK, WhatsApp and search. Event JSON-LD in index.html must be updated if date, venue or prices change. apple-touch-icon.png is generated from favicon.svg.

## Design review 08 — rollback
Every change of the 08 review is a separate commit on top of 07.5 (38641cc). To undo one, revert its commit:

| Commit | Change |
|---|---|
| 08.0 | CSS section headers only — keep; not meant to be reverted alone |
| 08.1 | Em dashes and non-breaking spaces in the press text |
| 08.2 | og:image, Twitter card, Event JSON-LD, apple-touch-icon |
| 08.3 | Sales status under the final button, organizer email in the tickets dialog |
| 08.4 | Maison logo in the mobile/tablet hero; landscape phone layout |
| 08.5 | Empty band removed in "Место встречи" on mobile/tablet; centred tablet CTAs |

Find the commit with `git log --oneline` and run `git revert <commit>` (each was checked to revert cleanly on its own); then raise the ?v= number of styles.css/app.js in index.html so browsers refetch. Full rollback: `git revert 38641cc..HEAD`.
