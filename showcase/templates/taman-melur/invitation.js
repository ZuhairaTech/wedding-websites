const invitation = {
  bride: 'Alya',
  groom: 'Idris',
  hosts: ['Ahmad bin Hassan', 'Noraini binti Ismail'],
  date: '2027-06-19',
  startTime: '12:00',
  endTime: '16:00',
  timeLabel: '12:00 tengah hari – 4:00 petang',
  venue: 'The Gem Event Space Kulai',
  mapQuery: 'The Gem Event Space Kulai, Kulai, Johor',
  wazeUrl: 'https://waze.com/ul/hw239kvb7y',
  venueLat: 1.65823,
  venueLng: 103.56874,
  rsvpFormUrl: '',
  wishesFormUrl: '',
  contacts: [], // Example: { name: 'Wakil keluarga', phone: '+60...' }
  dressCode: [
    { name: 'Sage', color: '#929B78' },
    { name: 'Dusty rose', color: '#C49A9E' },
    { name: 'Ivory', color: '#F4E8CF' }
  ],
  programme: [
    ['12:00 tengah hari', 'Ketibaan tetamu'],
    ['1:00 petang', 'Ketibaan pengantin'],
    ['1:30 petang', 'Jamuan dan sesi bergambar'],
    ['4:00 petang', 'Majlis bersurai']
  ]
};

const byId = id => document.getElementById(id);
const couple = invitation.bride + ' & ' + invitation.groom;
const start = new Date(invitation.date + 'T' + invitation.startTime + ':00+08:00');
const end = new Date(invitation.date + 'T' + invitation.endTime + ':00+08:00');
const dateLabel = new Intl.DateTimeFormat('ms-MY', {
  dateStyle: 'full',
  timeZone: 'Asia/Kuala_Lumpur'
}).format(start);

document.title = couple + ' · Taman Melur';
document.querySelectorAll('[data-bride]').forEach(node => { node.textContent = invitation.bride; });
document.querySelectorAll('[data-groom]').forEach(node => { node.textContent = invitation.groom; });
document.querySelectorAll('[data-date]').forEach(node => {
  node.dateTime = invitation.date;
  node.textContent = dateLabel;
});
const hostNames = byId('hosts');

invitation.hosts.forEach((name, index) => {
  if (index > 0) {
    const ampersand = document.createElement('span');
    ampersand.className = 'hosts-ampersand';
    ampersand.textContent = '&';
    hostNames.append(ampersand);
  }

  const host = document.createElement('span');
  host.textContent = name;
  hostNames.append(host);
});
byId('time').textContent = invitation.timeLabel;
byId('venue').textContent = invitation.venue;
const dressCode = byId('dress-code');

if (dressCode) {
  for (const { name, color } of invitation.dressCode) {
    const swatch = document.createElement('li');
    swatch.style.setProperty('--swatch-color', color);
    swatch.setAttribute('aria-label', name);
    swatch.title = name;
    dressCode.append(swatch);
  }
}

const mapsLink = byId('maps');
const wazeLink = byId('waze');

const mapVenue = byId('map-venue');
if (mapVenue) mapVenue.textContent = invitation.venue;
let venueMap = byId('venue-map');
const mapButtons = document.querySelectorAll('.map-picker [data-map]');

if (venueMap && mapButtons.length) {
  const mapSources = {
    google: {
      url: invitation.mapEmbedUrl ||
        'https://www.google.com/maps?q='
        + encodeURIComponent(invitation.mapQuery)
        + '&output=embed',
      title: 'Lokasi majlis dalam Google Maps'
    },            
    waze: {
      url: 'https://embed.waze.com/iframe?' + new URLSearchParams({
        zoom: '16',
        lat: invitation.venueLat,
        lon: invitation.venueLng,
        pin: '1'
      }),
      title: 'Lokasi majlis dalam Waze'
    }
  };

  function showVenueMap(provider) {
    const source = mapSources[provider];
    if (!source) return;

    if (venueMap.getAttribute('src') !== source.url) {
      const nextMap = venueMap.cloneNode(false);
      nextMap.removeAttribute('src');
      nextMap.removeAttribute('loading');
      nextMap.width = String(venueMap.clientWidth);
      nextMap.height = String(venueMap.clientHeight);
      nextMap.title = source.title;

      venueMap.replaceWith(nextMap);
      venueMap = nextMap;
      venueMap.src = source.url;
    }

    for (const button of mapButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.map === provider));
    }
  }

  for (const button of mapButtons) {
    button.addEventListener('click', () => showVenueMap(button.dataset.map));
  }

  document.addEventListener('invitation:opened', () => {
    showVenueMap('google');
  }, { once: true });
}

function makeElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

for (const [time, description] of invitation.programme) {
  byId('programme').append(makeElement('dt', time), makeElement('dd', description));
}

const rsvp = byId('rsvp');
const rsvpNote = byId('rsvp-note');
const rsvpUrl = invitation.rsvpFormUrl.trim();

if (rsvp && rsvpUrl) {
  rsvp.href = rsvpUrl;
  rsvp.hidden = false;
  if (rsvpNote) rsvpNote.hidden = true;
}

function calendarStamp(date) {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, '');
}

function calendarText(text) {
  return text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&');
}

const eventTitle = 'Walimatulurus ' + couple;
const calendarParams = new URLSearchParams({
  action: 'TEMPLATE',
  text: eventTitle,
  dates: calendarStamp(start) + '/' + calendarStamp(end),
  location: invitation.venue
});
byId('calendar').href = 'https://calendar.google.com/calendar/render?' + calendarParams;
const calendar = [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jemputan by Zu//Taman Melur//MS',
  'BEGIN:VEVENT', 'UID:' + calendarStamp(start) + '-' + encodeURIComponent(couple) + '@jemputan.local',
  'DTSTAMP:' + calendarStamp(new Date()), 'DTSTART:' + calendarStamp(start), 'DTEND:' + calendarStamp(end),
  'SUMMARY:' + calendarText(eventTitle), 'LOCATION:' + calendarText(invitation.venue),
  'END:VEVENT', 'END:VCALENDAR', ''
].join('\r\n');

const countdown = byId('countdown');

if (countdown) {
  const digits = countdown.querySelectorAll('[data-unit]');
  const finished = byId('countdown-finished');

  function updateCountdown() {
    const remaining = Math.max(0, start.getTime() - Date.now());
    const total = Math.ceil(remaining / 1000);

    const units = {
      days: Math.floor(total / 86400),
      hours: Math.floor(total / 3600) % 24,
      minutes: Math.floor(total / 60) % 60,
      seconds: total % 60
    };

    for (const digit of digits) {
      digit.textContent = String(units[digit.dataset.unit]).padStart(2, '0');
    }

    if (finished) finished.hidden = total > 0;
    return total > 0;
  }

  if (updateCountdown()) {
    const timer = window.setInterval(() => {
      if (!updateCountdown()) window.clearInterval(timer);
    }, 1000);
  }
}

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('[data-reveal]').forEach(section => observer.observe(section));
}

const opening = byId('paper-opening');
const opener = byId('open-invitation');
const main = document.querySelector('.invitation');
const nav = document.querySelector('.quick-nav');

byId('paper-initials').textContent = [invitation.bride, invitation.groom]
  .map(name => Array.from(name.trim())[0] || '')
  .join(' · ');

opener.addEventListener('click', async () => {
  opener.disabled = true;
  window.scrollTo({ top: 0, behavior: 'instant' });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && typeof opener.animate === 'function') {
    const left = opening.querySelector('.paper-panel--left');
    const right = opening.querySelector('.paper-panel--right');
    const seal = opening.querySelector('.paper-seal');
    const timing = { duration: 1200, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' };
    const animations = [
      left.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-101%)' }], timing),
      right.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(101%)' }], timing),
      seal.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' })
    ];
    await Promise.allSettled(animations.map(animation => animation.finished));
  }

  opening.hidden = true;
  document.body.classList.remove('opening-locked');
  requestAnimationFrame(() => {
    document.dispatchEvent(new Event('invitation:opened'));
  });
  main.inert = false;
  nav.inert = false;
  main.classList.add('is-open');
  byId('cover-names').focus({ preventScroll: true });
}, { once: true });


const bookTurn = document.getElementById('book-turn');
const bookHint = document.getElementById('book-hint');

if (bookTurn) {
  bookTurn.addEventListener('click', () => {
    const isOpen = bookTurn.getAttribute('aria-expanded') === 'true';

    bookTurn.setAttribute('aria-expanded', String(!isOpen));
    bookTurn.setAttribute(
      'aria-label',
      isOpen ? 'Buka album foto' : 'Tutup album foto'
    );

    if (bookHint) {
      bookHint.textContent = isOpen
        ? 'Tekan untuk buka album'
        : 'Tekan untuk tutup album';
    }
  });
}