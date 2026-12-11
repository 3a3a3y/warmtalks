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
const sampleText = document.getElementById('sample-text');
const sampleBenefit = document.getElementById('sample-benefit');
const questions = [
  { id: 'first-time', text: sampleText.textContent, benefit: sampleBenefit.textContent },
  {
    id: 'favorite-toy',
    text: 'Какая игрушка или игра была твоей самой любимой в детстве?',
    benefit: 'Папа скажет, что больше всего любил играть с братом в настольный хоккей. Сын удивится: «Так дядя Миша же на восемь лет старше. Вы правда играли вместе?» В этом-то для папы и было всё удовольствие. У брата уже были своя компания и свои дела, а по вечерам он сам заглядывал к младшему в комнату: «Ну что, реванш?»'
  },
  {
    id: 'important-event',
    text: 'Если бы этого года не было, какого бы важного события не случилось в твоей жизни?',
    benefit: '«Я бы тебя так и не узнал взрослой», — может сказать дедушка своей дочери. В этом году они впервые вдвоём поехали в отпуск. Внукам сама мысль покажется странной: мама ведь давным-давно взрослая. А дедушка до сих пор вспоминает, как она за завтраком рассказывала ему про своих друзей. Раньше, когда собирались всей семьёй, они почему-то всегда говорили про детей.'
  }
];
let card = Math.max(0, questions.findIndex(question => question.id === params.get('card')));
function showCard() {
  sampleText.textContent = questions[card].text;
  sampleBenefit.textContent = questions[card].benefit;
  document.getElementById('sample-index').textContent = '#' + (card + 1);
}
showCard();
const sparks = [...document.querySelectorAll('.preview-sparks span')];
document.getElementById('next-card').addEventListener('click', () => {
  card = (card + 1) % questions.length;
  showCard();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const [index, spark] of sparks.entries()) {
      spark.getAnimations().forEach(animation => animation.cancel());
      spark.animate([
        { opacity: 0, transform: 'translateY(5px) scale(.45) rotate(-16deg)' },
        { opacity: .9, offset: .28 },
        { opacity: 0, transform: 'translateY(-12px) scale(1.15) rotate(12deg)' },
      ], { duration: 570, delay: index * 45, easing: 'ease-out' });
    }
  }
  recordEvent('sample_next', { sample: questions[card].id });
});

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
  if (href === 'https://warmtalks.ru/' || href === 'https://warmtalks.ru/vzroslye.html') {
    recordEvent('other_edition_open', { edition_target: href });
  }
});
const sampleObserver = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    recordEvent('sample_view', { sample: questions[card].id });
    sampleObserver.disconnect();
  }
}, { threshold: 0.5 });
sampleObserver.observe(document.querySelector('.preview-card'));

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
    import('./atelier/watercolor.js').catch(() => document.body.classList.add('static'));
  }
}, { rootMargin: '240px' });
document.querySelectorAll('.story-scenes .chapter').forEach(scene => sceneObserver.observe(scene));

const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paintings=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window&&!reduceMotion){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}})},{threshold:.14});paintings.forEach(p=>observer.observe(p));}else{paintings.forEach(p=>p.classList.add('is-visible'));}
