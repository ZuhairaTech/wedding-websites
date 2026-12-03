# Jemputan by Zu

Open the showcase through a local static server. In this folder run
`python -m http.server 8000`, then visit `http://localhost:8000`.

## Deploy

Import the wedding-websites repository as a separate Vercel project. Set Root
Directory to `showcase`, Framework Preset to Other, and leave the build
command empty. Vercel Hobby is limited to personal, non-commercial use.
Use a commercial-eligible hosting plan before publishing the sales showcase.

## Prepare an order

1. Copy `templates/songket-moden` to `clients/<couple-slug>`. Keep the same
   folder depth so the shared stylesheet path still works.
2. Edit `invitation.js` with the approved names, date (YYYY-MM-DD), location,
   time and WhatsApp number. Set `demo` to false.
3. Remove the branded demo header and collection link in the client's HTML if
   the couple wants a standalone invitation.
4. Preview on a phone and confirm both map buttons and WhatsApp before
   sharing `/clients/<couple-slug>/`. A client invitation URL can be forwarded.
   In a public repository, committed details are also visible in Git history.

For a paid wishes add-on, a Google Form can collect messages into a private
response Sheet. A public wishes wall would require a separate way to approve
and display selected messages. Video and extra pages can be quoted and added
per order.
