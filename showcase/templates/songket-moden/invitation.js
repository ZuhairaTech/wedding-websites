// Replace these sample details when preparing a client invitation.
const invitation = {
  demo: true,
  bride: 'Alya',
  groom: 'Idris',
  date: '2027-06-19',
  city: 'Johor Bahru',
  venue: 'Johor Bahru, Johor',
  time: '12:00 tengah hari – 4:00 petang',
  mapQuery: 'Johor Bahru, Johor',
  startTime: '12:00', // Actual start time in Malaysia, in 24-hour format
  mapEmbedUrl: '',    // Paste your map iframe's src URL here, if you want a preview
  whatsapp: '', // International format without +, e.g. 60 followed by the mobile number without its initial 0.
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

for (const field of ['bride', 'groom', 'city', 'venue', 'time']) {
  document.getElementById(field).textContent = invitation[field];
}

for (const person of ['bride', 'groom']) {
  const [initial = ''] = invitation[person].trim().normalize();
  document.getElementById(person + '-initial').textContent = initial.toLocaleUpperCase('ms-MY');
}

document.title = invitation.bride + ' & ' + invitation.groom + ' · Walimatulurus';
const locationQuery = encodeURIComponent(invitation.mapQuery);
document.getElementById('maps').href = 'https://www.google.com/maps/search/?api=1&query=' + locationQuery;
document.getElementById('waze').href = 'https://www.waze.com/ul?q=' + locationQuery + '&navigate=yes';
document.getElementById('demo-note').hidden = !invitation.demo;

if (!invitation.demo && /^\d{8,15}$/.test(invitation.whatsapp)) {
  const rsvp = document.getElementById('rsvp');
  const message = 'Assalamualaikum, saya ingin sahkan kehadiran ke majlis ' +
    invitation.bride + ' & ' + invitation.groom + '.';
  rsvp.href = 'https://wa.me/' + invitation.whatsapp + '?text=' + encodeURIComponent(message);
  rsvp.hidden = false;
}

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

if (mapPreview && invitation.mapEmbedUrl) {
  mapPreview.src = invitation.mapEmbedUrl;
  mapPreview.hidden = false;
}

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
  const opening = document.getElementById('pembuka');
  if (!opening) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  opening.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'touch' || reducedMotion.matches) return;

    const flower = event.target.closest('.songket-flower');
    if (!flower || flower.classList.contains('is-swaying')) return;

    flower.classList.add('is-swaying');
    window.setTimeout(() => flower.classList.remove('is-swaying'), 700);
  });
})();