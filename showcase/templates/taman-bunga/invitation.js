// Replace the sample details here before sharing an invitation.
const invitation = {
  bride: 'Alya',
  groom: 'Idris',
  date: '2027-06-19',
  startTime: '12:00',
  endTime: '16:00',
  timeLabel: '12.00 tengah hari – 4.00 petang',
  venue: 'The Gem Event Space Kulai',
  mapQuery: 'The Gem Event Space Kulai, Kulai, Johor',
  mapEmbedUrl: 'https://www.google.com/maps?q=The+Gem+Event+Space+Kulai&output=embed',
  wazeUrl: 'https://waze.com/ul/hw239kvb7y',
  rsvpFormUrl: '',
  youtubeVideoId: '',
  contacts: [], // Example: { name: 'Wakil keluarga', phone: '+60...' }
  programme: [
    ['12.00 tengah hari', 'Ketibaan tetamu'],
    ['1.00 petang', 'Ketibaan pengantin'],
    ['1.30 petang', 'Jamuan dan sesi bergambar'],
    ['4.00 petang', 'Majlis bersurai']
  ],
  dressColours: [
    { label: 'Sage', colour: '#a7b098' },
    { label: 'Dusty rose', colour: '#cda0a5' },
    { label: 'Ivory', colour: '#f4e8cf' }
  ],
  photos: [
    { src: 'assets/bunga1.webp', alt: 'Contoh galeri: bunga kosmos, kuntum ros dan pakis' },
    { src: 'assets/bunga2.webp', alt: 'Contoh galeri: kuntuman ungu' },
    { src: 'assets/bunga3.webp', alt: 'Contoh galeri: ros dan bunga kecil' }
  ],
  wishes: [
    { name: 'Contoh ucapan', message: 'Semoga berbahagia hingga ke syurga.' },
    { name: 'Contoh ucapan', message: 'Selamat pengantin baru! Semoga sentiasa dalam rahmat Allah.' }
  ]
};

const byId = id => document.getElementById(id);
const couple = invitation.bride + ' & ' + invitation.groom;
const start = new Date(invitation.date + 'T' + invitation.startTime + ':00+08:00');
const end = new Date(invitation.date + 'T' + invitation.endTime + ':00+08:00');
const dialog = byId('details');
const panels = [...dialog.querySelectorAll('[data-content]')];

document.title = couple + ' · Enchanted Flower Garden';
document.querySelectorAll('[data-couple]').forEach(item => { item.textContent = couple; });
document.querySelectorAll('[data-venue]').forEach(item => { item.textContent = invitation.venue; });
byId('date').dateTime = invitation.date;
byId('date').textContent = new Intl.DateTimeFormat('ms-MY', {
  dateStyle: 'long', timeZone: 'Asia/Kuala_Lumpur'
}).format(start);
byId('event-time').textContent = invitation.timeLabel;

function updateCountdown() {
  const seconds = Math.max(0, Math.floor((start.getTime() - Date.now()) / 1000));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  byId('countdown').textContent = seconds
    ? [days + ' hari', hours + ' jam', minutes + ' minit', seconds % 60 + ' saat'].join(' · ')
    : 'Hari majlis telah tiba.';
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

byId('maps').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(invitation.mapQuery);
byId('waze').href = invitation.wazeUrl;
if (invitation.rsvpFormUrl) {
  byId('rsvp').href = invitation.rsvpFormUrl;
  byId('rsvp').hidden = false;
  byId('rsvp-note').hidden = true;
}

function calendarStamp(date) {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, '');
}
function calendarText(text) {
  return text.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&');
}
const eventTitle = 'Walimatulurus ' + couple;
const calendarParams = new URLSearchParams({
  action: 'TEMPLATE', text: eventTitle, location: invitation.venue,
  dates: calendarStamp(start) + '/' + calendarStamp(end)
});
byId('google-calendar').href = 'https://calendar.google.com/calendar/render?' + calendarParams;
const calendar = [
  'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jemputan by Zu//Garden//MS', 'BEGIN:VEVENT',
  'UID:' + encodeURIComponent(couple) + '-' + calendarStamp(start) + '@jemputan.local',
  'DTSTAMP:' + calendarStamp(new Date()),
  'DTSTART:' + calendarStamp(start), 'DTEND:' + calendarStamp(end),
  'SUMMARY:' + calendarText(eventTitle), 'LOCATION:' + calendarText(invitation.venue),
  'END:VEVENT', 'END:VCALENDAR', ''
].join('\r\n');
byId('calendar-file').href = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }));

function create(tag, text) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  return element;
}

for (const [time, description] of invitation.programme) {
  byId('programme').append(create('dt', time), create('dd', description));
}
for (const { label, colour } of invitation.dressColours) {
  const swatch = create('li', label);
  swatch.style.setProperty('--swatch', colour);
  byId('dress-colours').append(swatch);
}
for (const { name, message } of invitation.wishes) {
  const entry = create('figure');
  entry.append(create('blockquote', message), create('figcaption', name));
  byId('wishes').append(entry);
}
for (const { name, phone } of invitation.contacts) {
  const number = phone.replace(/[^\d]/g, '');
  if (!number) continue;
  const row = create('div');
  const call = create('a', 'Panggil');
  call.className = 'action';
  call.href = 'tel:+' + number;
  const message = create('a', 'WhatsApp');
  message.className = 'action';
  message.href = 'https://wa.me/' + number;
  message.target = '_blank';
  message.rel = 'noopener noreferrer';
  row.append(create('p', name), call, message);
  byId('contacts').append(row);
}
if (!byId('contacts').children.length) {
  byId('contacts').append(create('p', 'Maklumat untuk dihubungi belum disediakan.'));
}

function showPanel(name) {
  const active = panels.find(panel => panel.dataset.content === name);
  if (!active) return;
  for (const panel of panels) panel.hidden = panel !== active;
  byId('panel-title').textContent = active.dataset.title;
  if (name === 'location' && invitation.mapEmbedUrl && !byId('venue-map').src) {
    byId('venue-map').src = invitation.mapEmbedUrl;
    byId('venue-map').hidden = false;
  }
  dialog.showModal();
}
document.querySelectorAll('[data-panel]').forEach(button => {
  button.addEventListener('click', () => showPanel(button.dataset.panel));
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

for (const photo of invitation.photos.slice(0, 3)) {
  const button = create('button');
  button.type = 'button';
  button.className = 'print';
  button.setAttribute('aria-label', 'Lihat foto: ' + photo.alt);
  const image = create('img');
  image.src = photo.src;
  image.alt = photo.alt;
  image.loading = 'lazy';
  button.append(image);
  button.addEventListener('click', () => {
    byId('full-photo').src = photo.src;
    byId('full-photo').alt = photo.alt;
    showPanel('photo');
  });
  byId('gallery').append(button);
}

let youtube;
const videoId = invitation.youtubeVideoId;
if (/^[\w-]{11}$/.test(videoId)) {
  byId('youtube-link').href = 'https://www.youtube.com/watch?v=' + videoId;
  window.onYouTubeIframeAPIReady = () => {
    new window.YT.Player('youtube-player', {
      videoId,
      playerVars: { playsinline: 1, loop: 1, playlist: videoId },
      events: {
        onReady(event) { youtube = event.target; },
        onAutoplayBlocked() { byId('music-note').hidden = false; },
        onStateChange(event) {
          if (event.data === window.YT.PlayerState.PLAYING) byId('music-note').hidden = true;
        }
      }
    });
  };
  const script = create('script');
  script.src = 'https://www.youtube.com/iframe_api';
  document.head.append(script);
} else {
  byId('youtube-link').hidden = true;
  byId('music-note').textContent = 'Video muzik belum ditetapkan.';
  byId('music-note').hidden = false;
}

const opener = byId('open-invitation');
const opening = byId('wax-opening');
const garden = byId('garden');
const quickNav = document.querySelector('.quick-nav');

opener.addEventListener('click', async () => {
  opener.disabled = true;
  opener.setAttribute('aria-expanded', 'true');
  if (youtube) youtube.playVideo();
  else if (videoId) byId('music-note').hidden = false;

  garden.inert = true;
  garden.hidden = false;
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const fade = opening.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 1400,
      easing: 'ease-in-out',
      fill: 'forwards'
    });
    await fade.finished.catch(() => {});
  }

  opening.hidden = true;
  document.body.classList.remove('invitation-locked');
  garden.inert = false;
  quickNav.hidden = false;
  byId('couple').focus({ preventScroll: true });
}, { once: true });
