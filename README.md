# MEIN TAL 1919
Maison Suzanna Bars — https://meintal1919.ru/

Static responsive landing page for the 24 March 2027 fashion show. GitHub Pages serves main/root.

## Content
Four public ticket categories: STANDARD 7 000 RUB; SEATED 14 000 RUB; FRONT ROW 25 000 RUB; VIP FRONT ROW 45 000 RUB. AFTERPARTY is included in every ticket. VIP package is +20 000 RUB: in the widget it is the VIP UPGRADE tariff offered next to "Стандартный" for the chosen zone or seat (27 000 / 34 000 / 45 000 RUB); VIP FRONT ROW already includes it. The landing page does not manage seat inventory or collect payments.

## Integration
- All nine purchase CTAs use data-buy-ticket and the shared openTicketPurchase adapter in app.js.
- integrations.js is the configuration boundary. The ticket operator is Ticketscloud: `ticketscloud.event` / `ticketscloud.token` hold the public button code from the organizer account. ticketscloud.js puts one hidden `data-tc-event` trigger on the page and exposes window.MEINTAL_OPEN_TICKETS, so every purchase CTA opens the vendor popup (tcwidget.js, loaded from ticketscloud.com before app.js). If tcwidget.js does not load, the direct widget page https://ticketscloud.com/v1/widgets/common?event=…&token=… opens instead.
- To switch the popup off set `ticketscloud: null`; the buttons then lead to ticketUrl.
- Accreditation uses the Telegram bot deep link in integrations.js (accreditationUrl, accreditationReady: true since 07.5). Set accreditationReady to false to show "приём заявок пока не открыт" instead. Do not collect applicant data in this public repo or browser storage.
- Ticket sales are open (Ticketscloud, since 09). The "sales not open" notice and the ticket_sales_closed state were removed in 09.3; ticketUrl is the direct widget page.
- No post-payment redirect is required; offers for ticket holders are handled outside the main checkout.
- Refund instructions are operator-neutral; organizer refund email is listed in FAQ.

## Files
index.html (content), styles.css (design), integrations.js (external services configuration), analytics.js (Yandex Metrica goals, UTM pass-through), ticketscloud.js (ticket widget and the payment goal), ticketscloud.css (widget theme, set as CSS URL in the event's widget settings), app.js (navigation, dialogs, motion, actions and FAQ). Run locally using python3 -m http.server 4173.

No changes to licensed font assets, CNAME or approved campaign imagery are needed when connecting the operator.

## Private prices by promo code (BARS PASS, since 10)
- A private link carries the Ticketscloud promo code: `https://meintal1919.ru/?promocode=<CODE>&utm_...`. The code itself is never stored in this repository and must not be published in it.
- analytics.js keeps the code for the browser session (sessionStorage `meintal-promocode`) and removes `promocode` from the address bar before Metrica records the page, so the code is not in Metrica URLs and is not copied on with the page address. UTM tags stay in the URL.
- ticketscloud.js puts the code on the hidden widget trigger as the vendor attribute `promocode` and the UTM tags as `data-tc-utm_source|medium|campaign|content|term`; tcwidget.js passes them to the widget as `promocode=` and `utm_*=`. Ticketscloud validates the code and computes the discount; the site never changes prices. An unknown or expired code is ignored by Ticketscloud: nominal prices, no message.
- The code is never written into the buttons' href (Metrica trackLinks would report it); it is added only when the direct widget page is opened as a fallback.
- Visitors from an ordinary link get nothing extra: no code, no notice. The widget's own "Есть промокод?" field is shown by Ticketscloud to everyone while the event has active codes.
- Which tariffs a code discounts (e.g. VIP UPGRADE), its limits and dates are set in the Ticketscloud account (Продвижение → Промокоды), not here.

## Link previews and SEO
robots.txt and sitemap.xml are in the root; update `lastmod` in sitemap.xml when content changes. Title/description target searches for the designer and the show (Сюзанна Барс, Maison Suzanna Bars, Mein Tal 1919). JSON-LD: Event (four ticket offers, performer, organizer) and FAQPage built from the visible FAQ; keep them identical to the page text. 404.html is a branded noindex page.
Verification codes for Yandex Webmaster / Google Search Console go into index.html as `<meta name="yandex-verification">` and `<meta name="google-site-verification">`.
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
| 08.7 | Organizer email moved from the tickets dialog to the footer |
| 08.8 | Yandex Metrica goals and UTM pass-through to ticket purchase (analytics.js) |
| 08.5 | Empty band removed in "Место встречи" on mobile/tablet; centred tablet CTAs |

Find the commit with `git log --oneline` and run `git revert <commit>` (each was checked to revert cleanly on its own); then raise the ?v= number of styles.css/app.js in index.html so browsers refetch. Full rollback: `git revert 38641cc..HEAD`.

## Yandex Metrica
Set `metrikaId` in integrations.js to the counter number (digits only). Without it Metrica is not loaded. Counter options: clickmap, trackLinks, accurateTrackBounce, webvisor.

Goals: in Metrica, Goals → Add goal → type "JavaScript event", identifier exactly as below.

| Identifier | When it fires |
|---|---|
| `ticket_click` | Any "Купить билет" button (param `button` = button id) |
| `ticket_checkout` | Ticketscloud widget opened (params `via`: widget, or link without the widget; `private_price`: opened with a private-link promo code) |
| `ticket_paid` | Order paid: the buyer is back on the site with `tc_order_success` after payment (params `order`, `event`, `private_price`); once per order. Ticketscloud does not return the order amount to the page, so the goal carries no revenue |
| `view_ticket_categories` | Ticket price list scrolled into view |
| `view_ticket_purchase` | Final ticket section scrolled into view |
| `accreditation_click` | Any "Аккредитация" button or menu item |
| `accreditation_telegram` | "VPN включён" pressed, Telegram bot opened |
| `venue_site` | RODINA MOSKVA website opened |
| `route_map` | Yandex Maps route opened from FAQ |
| `email_click` | Organizer email clicked |
| `faq_open` | FAQ question opened (param `question`) |
| `menu_open` | Mobile menu opened |

Ticketscloud sends no payment event to the page; after payment it returns the buyer to this page with `?tcordersuccess=1&tc_order_success=<order id>&tc_event=<event id>` and shows its success screen. ticketscloud.js turns that return into `ticket_paid`. The widget iframe itself reports only to Ticketscloud's own Metrica counter, not to ours.

## UTM pass-through
analytics.js keeps utm_source, utm_medium, utm_campaign, utm_content, utm_term and yclid of the visit for the browser session (sessionStorage; tags in the current URL win). With `ticketUrl` they are appended to the checkout link (existing parameters of the link are not overwritten) and all purchase links become real links. With a widget, `MEINTAL_OPEN_TICKETS(trigger, { utm })` receives them and ticketscloud.js hands them to the widget (`data-tc-utm_*`), so they reach Ticketscloud even after the tags have left the address bar; they are also in `window.MEINTAL_UTM`.
