// Replace these sample details when preparing a client invitation.
const invitation = {
  demo: true,
  bride: 'Alya',
  groom: 'Idris',
  brideFull: 'Alya binti Abu',
  groomFull: 'Idris bin Ahmad',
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
  rsvpFormUrl: 'https://www.lipsum.com/', 
  endTime: '16:00',
  youtubeVideoId: 'UZfw4XOmWcA', // For youtube.com/watch?v=VIDEO_ID, paste VIDEO_ID here
  contacts: [
    { name: 'Haironnine', phone: '+60111111111' },
    { name: 'Maznida', phone: '+60111111112' },
    { name: 'Mahathir', phone: '+60111111113' },
  ],
};

document.querySelectorAll('[data-bride-full]').forEach(node => {
  node.textContent = invitation.brideFull || invitation.bride;
});

document.querySelectorAll('[data-groom-full]').forEach(node => {
  node.textContent = invitation.groomFull || invitation.groom;
});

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

(() => {
  const nav = document.querySelector('.songket-quick-nav');
  const dialog = document.querySelector('.songket-quick-dialog');
  const title = document.getElementById('quick-title');
  const panels = dialog.querySelectorAll('[id^="quick-"][hidden]:scope > *');
  const player = document.getElementById('quick-player');
  const musicNote = document.getElementById('quick-music-note');
  const videoId = (invitation.youtubeVideoId || '').trim();  const openButton = document.getElementById('songket-open');
  const musicButton = nav.querySelector('[data-panel="quick-music"]');
  const main = player.closest('main');
  let youtubePlayer;

  if (/^[\w-]{11}$/.test(videoId)) {
    const params = new URLSearchParams({
      enablejsapi: '1',
      origin: window.location.origin,
      playsinline: '1',
      loop: '1',
      playlist: videoId
    });

    player.src = `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
    player.hidden = false;
    musicNote.hidden = true;

    openButton.addEventListener('click', () => {
      main.hidden = false;

      // Use the existing Muzik button handler to reveal the player.
      musicButton.click();

      // Request playback during the original Jemput Masuk tap.
      youtubePlayer?.playVideo();
    }, { capture: true, once: true });

    window.onYouTubeIframeAPIReady = () => {
      new YT.Player('quick-player', {
        events: {
          onReady(event) {
            youtubePlayer = event.target;
          },
          onStateChange(event) {
            if (
              event.data === YT.PlayerState.PLAYING &&
              musicButton.getAttribute('aria-expanded') === 'true'
            ) {
              musicButton.click();
            }
          }
        }
      });
    };

    const youtubeApi = document.createElement('script');
    youtubeApi.src = 'https://www.youtube.com/iframe_api';
    document.head.append(youtubeApi);
  }

  const panelButtons = nav.querySelectorAll('[data-panel]');
let activeButton = null;

function closeQuickPanel() {
  if (!activeButton) return;

  activeButton.setAttribute('aria-expanded', 'false');
  dialog.classList.remove('is-open');
  activeButton = null;
}

for (const button of panelButtons) {
  button.addEventListener('click', () => {
    const wasOpen = activeButton === button;
    closeQuickPanel();
    if (wasOpen) return;

    for (const panel of dialog.querySelectorAll(':scope > div')) {
      panel.hidden = panel.id !== button.dataset.panel;
    }

    title.textContent = button.textContent.trim();
    button.setAttribute('aria-expanded', 'true');
    dialog.classList.add('is-open');
    activeButton = button;
  });
}

document.addEventListener('click', (event) => {
  if (activeButton && !dialog.contains(event.target) && !nav.contains(event.target)) {
    closeQuickPanel();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activeButton) {
    activeButton.focus();
    closeQuickPanel();
  }
});

  document.getElementById('quick-venue').textContent = invitation.venue;

const contactButton = document.getElementById('quick-contact');
const contactList = document.getElementById('quick-contact-list');

for (const { name, phone } of invitation.contacts) {
  const number = phone.replace(/\D/g, '');
  if (!number) continue;

  const row = document.createElement('li');
  const label = document.createElement('span');
  label.textContent = name;

  const whatsapp = document.createElement('a');
  whatsapp.className = 'songket-map-button';
  whatsapp.href = `https://wa.me/${number}`;
  whatsapp.target = '_blank';
  whatsapp.rel = 'noopener noreferrer';
  whatsapp.textContent = 'WhatsApp';
  whatsapp.setAttribute('aria-label', `WhatsApp ${name}`);

  const call = document.createElement('a');
  call.className = 'songket-map-button';
  call.href = `tel:+${number}`;
  call.textContent = 'Telefon';
  call.setAttribute('aria-label', `Telefon ${name}`);

  row.append(label, whatsapp, call);
  contactList.append(row);
}

contactButton.hidden = contactList.children.length === 0;

  const quickRsvp = document.getElementById('quick-rsvp');
  if (rsvpFormUrl) {
    quickRsvp.href = rsvpFormUrl;
    quickRsvp.target = '_blank';
    quickRsvp.rel = 'noopener noreferrer';
    quickRsvp.hidden = false;
  }

  function calendarTimestamp(value) {
    return new Date(value).toISOString().replace(/[-:]|\.\d{3}/g, '');
  }

  const eventTitle = `Walimatulurus ${invitation.bride} & ${invitation.groom}`;
  const start = calendarTimestamp(`${invitation.date}T${invitation.startTime}:00+08:00`);
  const end = calendarTimestamp(`${invitation.date}T${invitation.endTime}:00+08:00`);

  const calendarParams = new URLSearchParams({
    action: 'TEMPLATE',
    text: eventTitle,
    dates: `${start}/${end}`,
    location: invitation.venue,
    ctz: 'Asia/Kuala_Lumpur'
  });
  document.getElementById('quick-google-calendar').href =
    `https://calendar.google.com/calendar/render?${calendarParams}`;

  function escapeCalendarText(value) {
    return value.replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/[,;]/g, '\\$&');
  }

  const calendarFile = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Jemputan by Zu//Songket Moden//MS',
    'BEGIN:VEVENT',
    `UID:${encodeURIComponent(eventTitle)}-${start}@jemputan-by-zu`,
    `DTSTAMP:${calendarTimestamp(Date.now())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeCalendarText(eventTitle)}`,
    `LOCATION:${escapeCalendarText(invitation.venue)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    ''
  ].join('\r\n');

  document.getElementById('quick-calendar-file').href = URL.createObjectURL(
    new Blob([calendarFile], { type: 'text/calendar;charset=utf-8' })
  );
})();

const buttonIcons = [
  ['#maps', 'fa-map-marker'],
  ['#waze', 'fa-location-arrow'],
  ['#quick-contact-list a[href^="https://wa.me/"]', 'fa-whatsapp'],
  ['#quick-contact-list a[href^="tel:"]', 'fa-phone'],
  ['#quick-calendar-file', 'fa-apple'],
  ['#quick-google-calendar', 'fa-calendar'],
];

for (const [selector, iconClass] of buttonIcons) {
  for (const link of document.querySelectorAll(selector)) {
    link.insertAdjacentHTML(
      'afterbegin',
      `<i class="fa ${iconClass} songket-action-icon" aria-hidden="true"></i>`
    );
  }
}