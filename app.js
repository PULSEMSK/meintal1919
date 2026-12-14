const infoDialog = document.querySelector('#information-dialog');
const navDialog = document.querySelector('#navigation-dialog');
const menuToggle = document.querySelector('#mobile-menu-toggle');
const dialogs = [navDialog, infoDialog];
const panelTitles = { tickets: 'Билеты', accreditation: 'Аккредитация' };
let savedScrollY = null;
let returnFocus = null;

function syncScrollLock() {
  const isOpen = dialogs.some(dialog => dialog.open);
  if (isOpen && savedScrollY === null) {
    savedScrollY = window.scrollY;
    document.body.style.top = `-${savedScrollY}px`;
    document.body.classList.add('dialog-open');
  } else if (!isOpen && savedScrollY !== null) {
    const scrollY = savedScrollY;
    savedScrollY = null;
    document.body.classList.remove('dialog-open');
    document.body.style.top = '';
    window.scrollTo({ top: scrollY, behavior: 'instant' });
  }
  menuToggle.setAttribute('aria-expanded', String(navDialog.open));
}
function openDialog(dialog, trigger) {
  returnFocus = navDialog.contains(trigger) ? menuToggle : trigger;
  // Open the new modal before closing the menu to keep scroll/focus contained.
  dialog.showModal();
  if (dialog !== navDialog && navDialog.open) navDialog.close();
  syncScrollLock();
}
const integrations = window.MEINTAL_INTEGRATIONS || {};
const accreditationUrl = configuredHttpsUrl(integrations.accreditationUrl);
const accreditationReady = integrations.accreditationReady === true && !!accreditationUrl;
const accreditationAvailable = accreditationReady;
function showInformation(section, trigger) {
  const isAccreditation = section === 'accreditation';
  const showTelegram = isAccreditation && accreditationAvailable;
  document.querySelector('#information-title').textContent = panelTitles[section] || 'MEIN TAL 1919';
  document.querySelector('#information-description').textContent = showTelegram
    ? 'Аккредитация проходит в Telegram. Пожалуйста, включите VPN перед переходом к анкете.'
    : isAccreditation ? 'Приём заявок через Telegram пока не открыт.' : 'Продажа билетов пока не открыта.';
  document.querySelector('#accreditation-actions').hidden = !showTelegram;
  document.querySelector('#information-dismiss-form').hidden = showTelegram;
  if (showTelegram) document.querySelector('#accreditation-vpn-confirm').href = accreditationUrl;
  openDialog(infoDialog, trigger);
}
menuToggle.addEventListener('click', () => openDialog(navDialog, menuToggle));
document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
// A real timed scroll rather than a browser-dependent scrollIntoView/focus race.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('#motion-toggle');
let motionChoice = null;
try { motionChoice = localStorage.getItem('meintal-motion-preference'); } catch (_) {}
let scrollFrame = 0;
const motionEnabled = () => motionChoice === 'on' || (motionChoice !== 'off' && !reducedMotion.matches);
function stopScroll() { if (scrollFrame) cancelAnimationFrame(scrollFrame); scrollFrame = 0; }
function syncMotion() {
  document.documentElement.classList.toggle('motion-off', !motionEnabled());
  document.documentElement.classList.toggle('motion-override', motionChoice === 'on');
  motionToggle.hidden = false;
  motionToggle.setAttribute('aria-pressed', String(motionEnabled()));
  motionToggle.textContent = motionEnabled() ? 'Анимация: вкл' : 'Анимация: выкл';
  motionToggle.title = reducedMotion.matches && motionChoice !== 'on' ? 'Уменьшенное движение включено в системе. Нажмите для явного включения эффектов.' : 'Переключить движение на сайте';
  if (!motionEnabled()) stopScroll();
}
motionToggle.addEventListener('click', () => {
  motionChoice = motionEnabled() ? 'off' : 'on';
  try { localStorage.setItem('meintal-motion-preference', motionChoice); } catch (_) {}
  syncMotion();
});
reducedMotion.addEventListener('change', syncMotion); syncMotion();
for (const kind of ['wheel', 'touchstart', 'pointerdown']) window.addEventListener(kind, stopScroll, {passive:true});
window.addEventListener('keydown', event => { if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)) stopScroll(); });
function animateTo(target, done = () => {}) {
  stopScroll();
  const from = window.scrollY;
  const to = Math.max(0, Math.min(from + target.getBoundingClientRect().top, document.documentElement.scrollHeight - innerHeight));
  if (!motionEnabled() || Math.abs(to - from) < 2) { window.scrollTo({top:to,behavior:'instant'}); done(); return; }
  const duration = Math.min(1450, Math.max(850, Math.abs(to - from) * .48));
  const begin = performance.now();
  function frame(now) {
    const t = Math.min(1,(now-begin)/duration);
    const eased = t < .5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
    window.scrollTo({top:from+(to-from)*eased,behavior:'instant'});
    scrollFrame = t < 1 ? requestAnimationFrame(frame) : 0;
    if (t === 1) done();
  }
  scrollFrame = requestAnimationFrame(frame);
}
// All purchase buttons share one adapter. While sales are closed, anchor CTAs
// lead to the main ticket chapter and its final button gives an honest status.
function configuredHttpsUrl(value) {
  try { const u = new URL(value); return u.protocol === 'https:' ? u.href : null; } catch (_) { return null; }
}
// UTM tags of the visit travel to the checkout (analytics.js; identity if it is removed).
const withUtm = url => (typeof window.MEINTAL_WITH_UTM === 'function' ? window.MEINTAL_WITH_UTM(url) : url);
function openTicketPurchase(trigger) {
  const configuredUrl = configuredHttpsUrl(integrations.ticketUrl);
  const url = configuredUrl && withUtm(configuredUrl);
  const goal = typeof window.MEINTAL_GOAL === 'function' ? window.MEINTAL_GOAL : (name, params, done) => { if (done) done(); };
  if (typeof window.MEINTAL_OPEN_TICKETS === 'function') {
    if (navDialog.open) { returnFocus = null; navDialog.close(); syncScrollLock(); }
    goal('ticket_checkout', { button: trigger.id, via: 'widget' });
    try { window.MEINTAL_OPEN_TICKETS(trigger, { utm: { ...(window.MEINTAL_UTM || {}) } }); } catch (error) {
      console.error('Ticket widget failed to open', error);
      if (url) location.assign(url); else showInformation('tickets', trigger);
    }
    return true;
  }
  if (url) { goal('ticket_checkout', { button: trigger.id, via: 'link' }, () => location.assign(url)); return true; }
  if (trigger.tagName === 'BUTTON') { goal('ticket_sales_closed', { button: trigger.id }); showInformation('tickets', trigger); return true; }
  return false;
}
// State the sales status next to the final button before the visitor has to click it.
const ticketsConfigured = typeof window.MEINTAL_OPEN_TICKETS === 'function' || !!configuredHttpsUrl(integrations.ticketUrl);
document.querySelector('#ticket-sales-notice').hidden = ticketsConfigured;
// With a checkout URL every purchase link is a real link (new tab, copy link) carrying the UTM tags.
if (configuredHttpsUrl(integrations.ticketUrl)) {
  document.querySelectorAll('a[data-buy-ticket]').forEach(link => { link.href = withUtm(configuredHttpsUrl(integrations.ticketUrl)); });
}
document.querySelectorAll('[data-buy-ticket]').forEach(trigger => {
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (openTicketPurchase(trigger)) event.preventDefault();
  });
});
// Internal navigation works for every hash link, including logo, skip link and footer.
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const hash = link.getAttribute('href');
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    event.preventDefault();
    returnFocus = null;
    if (navDialog.open) navDialog.close();
    syncScrollLock();
    if (location.hash !== hash) { try { history.pushState(null,'',hash); } catch (_) {} }
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex','-1');
    animateTo(target, () => target.focus({preventScroll:true}));
  });
});
// Never hide content before script execution; reveal effects are progressively enhanced.
if ('IntersectionObserver' in window) {
  const hero = document.querySelector('#hero');
  const heroObserver = new IntersectionObserver(([entry]) => hero.classList.toggle('out-of-view',!entry.isIntersecting));
  heroObserver.observe(hero);
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    if (motionEnabled()) entry.target.classList.add('reveal-active');
    reveal.unobserve(entry.target);
  }),{threshold:.12});
  document.querySelectorAll('.about-heading,.press-column-main,.press-column-quote,.categories-inner,.purchase-inner .display-title,.ticket-column,.venue-information,.visit-information,.accreditation-inner').forEach(el=>reveal.observe(el));
}
for (const dialog of dialogs) {
  // Native dialog handles Escape and makes the rest of the document inert.
  // Explicitly wrap Tab at both ends; otherwise Chrome can focus browser chrome.
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(element => element.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener('close', () => {
    syncScrollLock();
    if (!dialogs.some(item => item.open) && returnFocus?.isConnected) {
      returnFocus.focus({ preventScroll: true });
      returnFocus = null;
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, top, right, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
}
matchMedia('(min-width: 1100px)').addEventListener('change', event => {
  if (event.matches && navDialog.open) {
    returnFocus = document.querySelector('#header-brand');
    navDialog.close();
  }
});

// Always show the VPN notice before the Telegram hand-off.
// The confirmation button links to the public accreditation flow.
document.querySelectorAll('[data-information]').forEach(button => {
  button.addEventListener('click', () => showInformation(button.dataset.information, button));
});

// Native button activation, a short expand/collapse transition, accurate ARIA state.
const faqAnimations = new WeakMap();
document.querySelectorAll('.faq-trigger').forEach(button => {
  button.addEventListener('click', () => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    const opening = button.getAttribute('aria-expanded') !== 'true';
    const currentHeight = panel.hidden ? 0 : panel.getBoundingClientRect().height;
    const old = faqAnimations.get(panel); if (old) old.cancel();
    button.setAttribute('aria-expanded',String(opening));
    if (opening) { panel.hidden = false; panel.inert = false; }
    else { if (panel.contains(document.activeElement)) button.focus({preventScroll:true}); panel.inert = true; }
    if (!motionEnabled() || typeof panel.animate !== 'function') { panel.hidden = !opening; panel.inert = !opening; return; }
    const finalHeight = opening ? panel.getBoundingClientRect().height : 0;
    const anim = panel.animate([{height:currentHeight+'px',opacity:currentHeight?1:0,overflow:'hidden'},{height:finalHeight+'px',opacity:opening?1:0,overflow:'hidden'}],{duration:420,easing:'cubic-bezier(.22,.61,.36,1)'});
    faqAnimations.set(panel,anim);
    anim.onfinish = () => { if(faqAnimations.get(panel) !== anim) return; panel.hidden = !opening; panel.inert = !opening; faqAnimations.delete(panel); };
  });
});
