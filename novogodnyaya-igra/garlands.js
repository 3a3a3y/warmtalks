const colors = ['#ffd47d', '#e79175', '#b6cf9d', '#f6b66d', '#a8c9d9'];
const observer = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        target.classList.toggle('holiday-visible', isIntersecting);
      }
    })
  : null;

for (const section of document.querySelectorAll('[data-garland]')) {
  const canBurnOut = section.hasAttribute('data-garland-burnout');
  const garland = document.createElement(canBurnOut ? 'button' : 'div');
  garland.className = 'holiday-garland';
  if (canBurnOut) {
    garland.type = 'button';
    garland.setAttribute('aria-label', 'Гирлянда во дворе');
    let presses = 0;
    garland.addEventListener('click', () => {
      if (++presses !== 3) return;
      garland.classList.add('is-burned-out');
      garland.setAttribute('aria-label', 'Гирлянда погасла');
      garland.setAttribute('aria-disabled', 'true');
    });
  } else {
    garland.setAttribute('aria-hidden', 'true');
  }

  const count = section.dataset.garland === 'wide' ? 19 : 11;
  for (let index = 0; index < count; index++) {
    const position = (index + 1) / (count + 1);
    const curve = Math.sqrt(1 - (2 * position - 1) ** 2);
    const bulb = document.createElement('i');
    bulb.className = 'holiday-bulb';
    bulb.style.setProperty('--x', `${position * 100}%`);
    bulb.style.setProperty('--sag', curve.toFixed(4));
    bulb.style.setProperty('--tilt', `${(position - .5) * 38}deg`);
    bulb.style.setProperty('--color', colors[index % colors.length]);
    bulb.style.setProperty('--period', `${4.2 + (index % 5) * .43}s`);
    bulb.style.setProperty('--delay', `${-index * .79}s`);
    garland.append(bulb);
  }

  section.prepend(garland);
  if (observer) observer.observe(garland);
  else garland.classList.add('holiday-visible');
}

for (const section of document.querySelectorAll('[data-snowfall]')) {
  const snowfall = document.createElement('div');
  snowfall.className = 'holiday-snow';
  snowfall.setAttribute('aria-hidden', 'true');

  for (let index = 0; index < 36; index++) {
    const flake = document.createElement('i');
    flake.className = 'holiday-snowflake';
    flake.style.setProperty('--flake-x', `${3 + (index * 37 % 94)}%`);
    flake.style.setProperty('--flake-size', `${2 + (index * 7 % 11) / 4}px`);
    flake.style.setProperty('--flake-duration', `${10 + (index * 7 % 11)}s`);
    flake.style.setProperty('--flake-delay', `${-(index * 13 % 21)}s`);
    flake.style.setProperty('--flake-drift', `${(index * 13 % 47) - 23}px`);
    snowfall.append(flake);
  }

  section.prepend(snowfall);
  if (observer) observer.observe(snowfall);
  else snowfall.classList.add('holiday-visible');
}
