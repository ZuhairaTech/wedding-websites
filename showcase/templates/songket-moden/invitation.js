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
  whatsapp: '', // International format without +, e.g. 60 followed by the mobile number without its initial 0.
};

const date = document.getElementById('date');
date.dateTime = invitation.date;
date.textContent = new Intl.DateTimeFormat('ms-MY', {
  dateStyle: 'full',
  timeZone: 'Asia/Kuala_Lumpur',
}).format(new Date(invitation.date));

for (const field of ['bride', 'groom', 'city', 'venue', 'time']) {
  document.getElementById(field).textContent = invitation[field];
}

document.title = invitation.bride + ' & ' + invitation.groom + ' · Walimatulurus';
const locationQuery = encodeURIComponent(invitation.mapQuery);
document.getElementById('maps').href = 'https://www.google.com/maps/search/?api=1&query=' + locationQuery;
document.getElementById('waze').href = 'https://www.waze.com/ul?q=' + locationQuery + '&navigate=yes';
document.getElementById('demo-label').hidden = !invitation.demo;
document.getElementById('demo-note').hidden = !invitation.demo;

if (!invitation.demo && /^\d{8,15}$/.test(invitation.whatsapp)) {
  const rsvp = document.getElementById('rsvp');
  const message = 'Assalamualaikum, saya ingin sahkan kehadiran ke majlis ' +
    invitation.bride + ' & ' + invitation.groom + '.';
  rsvp.href = 'https://wa.me/' + invitation.whatsapp + '?text=' + encodeURIComponent(message);
  rsvp.hidden = false;
}
