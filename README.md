# Autofy website (autofyy.online)

Static site hosted on Vercel, deployed automatically from the `main` branch of this repo.

- `index.html`, `css/styles.css`, `js/main.js` are the whole site (no build step).
- Booking uses Calendly (https://calendly.com/autoofy/30min). The calendar is embedded and every "Book a call" button opens it. Calendly emails you each booking.
- `downloads/` holds the demo APKs. Add `autofy-billing-demo.apk` there. Until it exists, the billing button opens a WhatsApp request form.
- `api/lead.js` emails you the visitor's name and number from that form. It needs a `RESEND_API_KEY` environment variable in Vercel (optional `TO_EMAIL`, `FROM_EMAIL`). Without it the form falls back to FormSubmit.co.

## Posting to the blog
1. Add a file `content/blog/your-title.md` (the file name becomes the URL).
2. Start it with: `---` / `title:` / `description:` (150-160 chars) / `date: YYYY-MM-DD` / `tags: SEO, India` / `---`, then write in Markdown (`##` headings, lists, links, `![alt](/assets/x.webp)` images). Add `draft: true` to hide it.
3. Commit to `main` (GitHub web editor works). A GitHub Action runs `node scripts/build-blog.js` and commits the pages, sitemap and RSS feed; Vercel then deploys.
