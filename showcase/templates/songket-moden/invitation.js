// Replace these sample details when preparing a client invitation.
const invitation = {
  demo: true,
  bride: 'Alya',
  groom: 'Idris',
  date: '2027-06-19',
  city: 'Kulai',
  venue: 'The Gem Event Space Kulai',
  time: '12:00 tengah hari – 4:00 petang',
  mapQuery: 'The Gem Event Space Kulai, Kulai, Johor',
  venueLat: 1.65823,
  venueLng: 103.56874,
  startTime: '12:00', // Actual start time in Malaysia, in 24-hour format
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.147371459977!2d103.56646281744385!3d1.658279800000021!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31da79b7e8028c21%3A0xb6caa871af6d8893!2sThe%20Gem%20Event%20Space%20Kulai!5e0!3m2!1sen!2smy!4v1796450906719!5m2!1sen!2smy',
  wazeUrl: 'https://waze.com/ul/hw239kvb7y',
  rsvpFormUrl: 'https://www.lipsum.com/', // Paste your guest-facing Google Form link between the quotes.
};

const date = document.getElementById('date');
date.dateTime = invitation.date;
date.textContent = new Intl.DateTimeFormat('ms-MY', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Kuala_Lumpur',
}).format(new Date(invitation.date));

for (const field of ['bride', 'groom', 'venue', 'time']) {
  document.getElementById(field).textContent = invitation[field];
}

document.getElementById('cover-venue').textContent = invitation.venue;

for (const person of ['bride', 'groom']) {
  const [initial = ''] = invitation[person].trim().normalize();
  document.getElementById(person + '-initial').textContent = initial.toLocaleUpperCase('ms-MY');
}

document.title = invitation.bride + ' & ' + invitation.groom + ' · Walimatulurus';
const locationQuery = encodeURIComponent(invitation.mapQuery);
document.getElementById('maps').href = 'https://www.google.com/maps/search/?api=1&query=' + locationQuery;
document.getElementById('waze').href = invitation.wazeUrl ||
  `https://www.waze.com/ul?q=${locationQuery}&navigate=yes`;
const rsvp = document.getElementById('rsvp');
const rsvpNote = document.getElementById('demo-note');
const rsvpFormUrl = invitation.rsvpFormUrl.trim();

if (rsvpFormUrl) {
  rsvp.href = rsvpFormUrl;
  rsvp.target = '_blank';
  rsvp.rel = 'noopener noreferrer';
}

rsvpNote.hidden = Boolean(rsvpFormUrl);

const welcomeDate = document.getElementById('jemputan-date');
welcomeDate.dateTime = date.dateTime;
welcomeDate.textContent = date.textContent;

document.getElementById('jemputan-time').textContent = invitation.time;
document.getElementById('jemputan-venue').textContent = invitation.venue;

const countdown = document.getElementById('majlis-countdown');
const eventStart = Date.parse(
  `${invitation.date}T${invitation.startTime}:00+08:00`
);

if (countdown && Number.isFinite(eventStart)) {
  const tiles = countdown.querySelectorAll('[data-unit]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  countdown.hidden = false;

  function updateCountdown(animate = true) {
    const remaining = eventStart - Date.now();

    if (remaining <= 0) {
      countdown.classList.add('is-finished');
      countdown.textContent = 'Hari majlis telah tiba!';
      return;
    }

    const total = Math.ceil(remaining / 1000);
    const values = {
      days: Math.floor(total / 86400),
      hours: Math.floor((total % 86400) / 3600),
      minutes: Math.floor((total % 3600) / 60),
      seconds: total % 60
    };

    for (const tile of tiles) {
      const value = String(values[tile.dataset.unit]).padStart(2, '0');
      if (tile.textContent === value) continue;

      tile.textContent = value;

      if (animate && !reducedMotion.matches) {
        tile.animate(
          [
            { transform: 'perspective(240px) rotateX(-55deg)' },
            { transform: 'perspective(240px) rotateX(0deg)' }
          ],
          { duration: 320, easing: 'ease-out' }
        );
      }
    }

    window.setTimeout(updateCountdown, remaining % 1000 || 1000);
  }

  updateCountdown(false);
}

const mapPreview = document.getElementById('venue-map-preview');
const mapButtons = [...document.querySelectorAll('.songket-map-picker [data-map]')];

const hasVenuePin =
  Number.isFinite(invitation.venueLat) && Number.isFinite(invitation.venueLng);

const mapSources = {
  google: invitation.mapEmbedUrl?.trim() || '',
  waze: hasVenuePin
    ? `https://embed.waze.com/iframe?zoom=16&lat=${invitation.venueLat}&lon=${invitation.venueLng}&pin=1`
    : ''
};

function showVenueMap(provider) {
  const source = mapSources[provider];
  if (!mapPreview || !source) return;

  mapPreview.title = provider === 'google'
    ? 'Lokasi majlis dalam Google Maps'
    : 'Lokasi majlis dalam Waze';

  if (mapPreview.getAttribute('src') !== source) {
    mapPreview.src = source;
  }

  mapPreview.hidden = false;

  for (const button of mapButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.map === provider));
  }
}

for (const button of mapButtons) {
  button.disabled = !mapSources[button.dataset.map];
  button.addEventListener('click', () => showVenueMap(button.dataset.map));
}

showVenueMap(mapSources.google ? 'google' : 'waze');

(() => {
  const slide = document.getElementById('kehadiran');
  const stack = slide?.querySelector('.songket-wish-stack');
  if (!stack) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  let manuallyStopped = false;

  function syncWishScroll() {
    window.clearInterval(timer);

    if (slide.hidden || manuallyStopped || reducedMotion.matches) return;

    timer = window.setInterval(() => {
      const bottom = stack.scrollHeight - stack.clientHeight;

      if (stack.scrollTop >= bottom - 1) {
        window.clearInterval(timer);
        return;
      }

      stack.scrollTop += 1;
    }, 65);
  }

  function stopWishScroll() {
    manuallyStopped = true;
    window.clearInterval(timer);
  }

  stack.addEventListener('wheel', stopWishScroll, { passive: true });
  stack.addEventListener('pointerdown', stopWishScroll);
  stack.addEventListener('focusin', stopWishScroll);
  reducedMotion.addEventListener('change', syncWishScroll);

  new MutationObserver(syncWishScroll).observe(slide, {
    attributes: true,
    attributeFilter: ['hidden']
  });

  syncWishScroll();
})();

(() => {
  const flowers = document.querySelector('#pembuka .songket-flowers');
  if (!flowers || !window.matchMedia('(any-pointer: coarse)').matches) return;

  flowers.addEventListener('click', (event) => {
    const flower = event.target.closest('.songket-flower');

    if (
      !flower ||
      flowers.classList.contains('is-waiting') ||
      flowers.classList.contains('is-blooming') ||
      flower.classList.contains('is-tapped')
    ) {
      return;
    }

    flower.classList.add('is-tapped');
    window.setTimeout(() => flower.classList.remove('is-tapped'), 350);
  });
})();