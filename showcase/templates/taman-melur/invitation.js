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
  rsvpFormUrl: '',
  wishesFormUrl: '',
  contacts: [], // Example: { name: 'Wakil keluarga', phone: '+60...' }
  dressCode: 'Sage, dusty rose dan ivory',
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
byId('hosts').textContent = invitation.hosts.join(' & ');
byId('time').textContent = invitation.timeLabel;
byId('venue').textContent = invitation.venue;
byId('dress-code').textContent = invitation.dressCode;
byId('maps').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(invitation.mapQuery);
byId('waze').href = invitation.wazeUrl;

function makeElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

for (const [time, description] of invitation.programme) {
  byId('programme').append(makeElement('dt', time), makeElement('dd', description));
}

for (const { name, phone } of invitation.contacts) {
  const number = phone.replace(/\D/g, '');
  if (!number) continue;
  const entry = makeElement('li', '');
  const link = makeElement('a', name + ' · WhatsApp');
  link.href = 'https://wa.me/' + number;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  entry.append(link);
  byId('contacts').append(entry);
}
byId('contact-note').hidden = byId('contacts').children.length > 0;

for (const [id, url] of [['rsvp', invitation.rsvpFormUrl], ['wishes', invitation.wishesFormUrl]]) {
  if (!url) continue;
  byId(id).href = url;
  byId(id).hidden = false;
}
byId('rsvp-note').hidden = Boolean(invitation.rsvpFormUrl);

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
byId('calendar-file').href = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }));

function updateCountdown() {
  const minutes = Math.floor((start.getTime() - Date.now()) / 60000);
  if (minutes < 0) {
    byId('countdown').textContent = 'Tarikh majlis telah tiba.';
    return;
  }
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  byId('countdown').textContent = days + ' hari · ' + hours + ' jam · ' + (minutes % 60) + ' minit';
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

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
