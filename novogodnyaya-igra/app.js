const header=document.querySelector('header');
const menuButton = header.querySelector('.site-menu-button');
const mobileMenu = document.getElementById('site-mobile-menu');

function setMenuOpen(open) {
  mobileMenu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

menuButton.addEventListener('click', () => setMenuOpen(mobileMenu.hidden));
mobileMenu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !mobileMenu.hidden) {
    setMenuOpen(false);
    menuButton.focus();
  }
});
for (const letter of document.querySelectorAll('.letter-scroll')) {
  function updateFade() {
    const line = parseFloat(getComputedStyle(letter).lineHeight);
    const remaining = letter.scrollHeight - letter.clientHeight - letter.scrollTop;
    letter.style.setProperty('--fade-top', Math.min(line, Math.max(0, letter.scrollTop)) + 'px');
    letter.style.setProperty('--fade-bottom', (remaining < 1 ? 0 : Math.min(2 * line, remaining)) + 'px');
  }
  letter.addEventListener('scroll', updateFade, { passive: true });
  new ResizeObserver(updateFade).observe(letter);
  document.fonts.ready.then(updateFade);
  updateFade();
}
const bundleOptions = document.getElementById('bundle-options');
const bundleAddons = document.getElementById('bundle-addons');
const bundleChoiceNote = document.getElementById('bundle-choice-note');
const bundleTotal = document.getElementById('bundle-total');
const bundleItems = document.querySelectorAll('.bundle-items [data-edition]');

function updateBundle() {
  const selection = bundleOptions.querySelector('input[name="bundle"]:checked');
  const isDuo = selection.value === 'duo';
  const extraEdition = bundleAddons.querySelector('input:checked')?.value;

  bundleAddons.hidden = !isDuo;
  bundleChoiceNote.hidden = !isDuo || Boolean(extraEdition);
  for (const item of bundleItems) {
    item.hidden = selection.value !== 'all' && !(isDuo && item.dataset.edition === extraEdition);
  }
  bundleTotal.textContent = selection.closest('label').querySelector('.bundle-price').textContent;
}

bundleOptions.addEventListener('change', updateBundle);
window.addEventListener('pageshow', updateBundle);
updateBundle();
const params = new URLSearchParams(location.search);
const source = {};
for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
  if (params.has(key)) source[key] = params.get(key);
}
function recordEvent(event, details = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, edition: 'new-year', ...source, ...details });
}
recordEvent('edition_visit');
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  const href = link.getAttribute('href');
  if (href === '#inside') recordEvent('sample_open');
  if (href === '#buy') recordEvent('offer_open');
  if (href === 'https://warmtalks.ru/deti/' || href === 'https://warmtalks.ru/vzroslye.html') {
    recordEvent('other_edition_open', { edition_target: href });
  }
});
const cover = document.querySelector('.winter-cover');
cover.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = cover.getBoundingClientRect();
  cover.style.setProperty('--glow-x', (event.clientX - rect.left) / rect.width * 100 + '%');
  cover.style.setProperty('--glow-y', (event.clientY - rect.top) / rect.height * 100 + '%');
}, { passive: true });

const sceneObserver = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    sceneObserver.disconnect();
    import('./watercolor-room.js?v=room1').catch(window.wtFallback);
  }
}, { rootMargin: '240px' });
document.querySelectorAll('.story-scenes .chapter').forEach(scene => sceneObserver.observe(scene));

const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paintings=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window&&!reduceMotion){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}})},{threshold:.14});paintings.forEach(p=>observer.observe(p));}else{paintings.forEach(p=>p.classList.add('is-visible'));}
