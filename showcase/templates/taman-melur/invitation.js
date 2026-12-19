const invitation = {
  bride: 'Alya',
  groom: 'Idris',
  brideFull: 'Alya binti Abu',
  groomFull: 'Idris bin Ahmad',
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
  rsvpFormUrl: 'https://www.lipsum.com/',
  wishesFormUrl: '',
  musicVideoId: 'UZfw4XOmWcA',
  contacts: [
    { name: 'Ahmad bin Hassan', phone: '+60123456789' },
    { name: 'Noraini binti Ismail', phone: '+60198765432' }
  ], // Example: { name: 'Wakil keluarga', phone: '+60...' }0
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

document.querySelectorAll('[data-bride-full]').forEach(node => {
  node.textContent = invitation.brideFull || invitation.bride;
});

document.querySelectorAll('[data-groom-full]').forEach(node => {
  node.textContent = invitation.groomFull || invitation.groom;
});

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

if (rsvpUrl) {
  rsvp.href = rsvpUrl;
  rsvp.hidden = false;
  rsvpNote.hidden = true;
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

const quickPanel = byId('quick-panel');
const quickTitle = byId('quick-title');
const quickNav = document.querySelector('.quick-tools .quick-nav');
const quickButtons = quickNav.querySelectorAll('button[data-quick]');
const quickClose = quickPanel.querySelector('.quick-close');

const quickSections = {
  music: byId('quick-music'),
  calendar: byId('quick-calendar'),
  location: byId('quick-location'),
  contact: byId('quick-contact')
};

const quickPlayer = byId('quick-player');
const musicVideoId = (invitation.musicVideoId || '').trim();
const hasMusic = /^[A-Za-z0-9_-]{11}$/.test(musicVideoId);
let youtubePlayer = null;

quickPlayer.hidden = !hasMusic;
byId('quick-music-note').hidden = hasMusic;

if (hasMusic) {
  const params = new URLSearchParams({
    enablejsapi: '1',
    origin: window.location.origin,
    playsinline: '1',
    loop: '1',
    playlist: musicVideoId
  });

  window.onYouTubeIframeAPIReady = () => {
    new window.YT.Player('quick-player', {
      events: {
        onReady(event) {
          youtubePlayer = event.target;
        }
      }
    });
  };

  quickPlayer.src =
    `https://www.youtube-nocookie.com/embed/${musicVideoId}?${params}`;

  const youtubeApi = document.createElement('script');
  youtubeApi.src = 'https://www.youtube.com/iframe_api';
  document.head.append(youtubeApi);
}

byId('quick-google-calendar').href = byId('calendar').href;
byId('quick-calendar-file').href = URL.createObjectURL(
  new Blob([calendar], { type: 'text/calendar;charset=utf-8' })
);

byId('quick-venue').textContent = invitation.venue;
byId('quick-maps').href = 'https://www.google.com/maps/search/?'
  + new URLSearchParams({ api: '1', query: invitation.mapQuery });
byId('quick-waze').href = invitation.wazeUrl;

function makeQuickAction(label, iconClass) {
  const link = document.createElement('a');
  link.className = 'action quick-action';

  const icon = document.createElement('i');
  icon.className = 'fa ' + iconClass;
  icon.setAttribute('aria-hidden', 'true');

  link.append(icon, makeElement('span', label));
  return link;
}

const quickContacts = byId('quick-contact-list');

for (const { name, phone } of invitation.contacts) {
  const number = phone.replace(/\D/g, '');
  if (!number) continue;

  const item = document.createElement('li');
  item.className = 'quick-contact-row';

  const contactName = makeElement('span', name);
  contactName.className = 'quick-contact-name';

  const actions = document.createElement('div');
  actions.className = 'quick-contact-actions';

    const whatsapp = makeQuickAction('WhatsApp', 'fa-whatsapp');
    whatsapp.href = 'https://wa.me/' + number;
    whatsapp.target = '_blank';
    whatsapp.rel = 'noopener noreferrer';
    whatsapp.setAttribute('aria-label', `WhatsApp ${name}`);

    const call = makeQuickAction('Telefon', 'fa-phone');
    call.href = 'tel:+' + number;
    call.setAttribute('aria-label', `Telefon ${name}`);

  actions.append(whatsapp, call);
  item.append(contactName, actions);
  quickContacts.append(item);
}

byId('quick-contact-note').hidden = quickContacts.children.length > 0;

let activeQuickButton = null;

function closeQuickPanel(restoreFocus = false) {
  if (!activeQuickButton) return;

  const previousButton = activeQuickButton;
  previousButton.setAttribute('aria-expanded', 'false');
  quickPanel.hidden = true;
  activeQuickButton = null;

  if (restoreFocus) previousButton.focus();
}

for (const button of quickButtons) {
  button.addEventListener('click', () => {
    if (activeQuickButton === button) {
      closeQuickPanel();
      return;
    }

    closeQuickPanel();

    const sectionName = button.dataset.quick;
    for (const [name, section] of Object.entries(quickSections)) {
      section.hidden = name !== sectionName;
    }

    quickTitle.textContent = button.textContent.trim();
    activeQuickButton = button;
    button.setAttribute('aria-expanded', 'true');
    quickPanel.hidden = false;
    quickClose.focus({ preventScroll: true });
  });
}

quickClose.addEventListener('click', () => closeQuickPanel(true));
quickNav.querySelector('a[href="#kehadiran"]').addEventListener('click', () => {
  closeQuickPanel();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && activeQuickButton) {
    closeQuickPanel(true);
  }
});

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
const nav = document.querySelector('.quick-tools');

opener.addEventListener('click', async () => {
  youtubePlayer?.playVideo();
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

const buttonIcons = [
  ['.quick-nav [data-quick="music"]', 'fa-play-circle-o'],
  ['.quick-nav [data-quick="calendar"]', 'fa-calendar'],
  ['.quick-nav [data-quick="location"]', 'fa-map-marker'],
  ['.quick-nav [data-quick="contact"]', 'fa-address-book-o'],
  ['.quick-nav a[href="#kehadiran"]', 'fa-envelope-o']
];

for (const [selector, iconClass] of buttonIcons) {
  const button = document.querySelector(selector);
  if (!button) continue;

  const icon = document.createElement('i');
  icon.className = `fa ${iconClass} quick-nav-icon`;
  icon.setAttribute('aria-hidden', 'true');
  button.prepend(icon);
}

(() => {
  const stack = document.querySelector('#kehadiran .wish-stack');
  if (!stack || !('IntersectionObserver' in window)) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  let stopped = false;

  function stopScrolling() {
    stopped = true;
    window.clearInterval(timer);
    observer.disconnect();
  }

  const observer = new IntersectionObserver(([entry]) => {
    window.clearInterval(timer);
    if (stopped || entry.intersectionRatio < 0.5 || reducedMotion.matches) return;

    timer = window.setInterval(() => {
      if (reducedMotion.matches) {
        window.clearInterval(timer);
        return;
      }

      const bottom = stack.scrollHeight - stack.clientHeight;

      if (stack.scrollTop >= bottom - 1) {
        window.clearInterval(timer);
        return;
      }

      stack.scrollTop += 1;
    }, 65);
  }, { threshold: 0.5 });

  stack.addEventListener('wheel', stopScrolling, { passive: true });
  stack.addEventListener('pointerdown', stopScrolling);
  stack.addEventListener('focusin', stopScrolling);

  observer.observe(stack);
})();