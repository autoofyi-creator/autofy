# Autofy website (autofyy.online)

Static site hosted on Vercel, deployed automatically from the `main` branch of this repo.

- `index.html`, `css/styles.css`, `js/main.js` are the whole site (no build step).
- Booking uses Calendly (https://calendly.com/autoofy/30min). The calendar is embedded and every "Book a call" button opens it. Calendly emails you each booking.
- `downloads/` holds the demo APKs. Add `autofy-billing-demo.apk` there. Until it exists, the billing button opens a WhatsApp request form.
- `api/lead.js` emails you the visitor's name and number from that form. It needs a `RESEND_API_KEY` environment variable in Vercel (optional `TO_EMAIL`, `FROM_EMAIL`). Without it the form falls back to FormSubmit.co.

## Posting to the blog
**Easiest:** go to https://www.autofyy.online/blog/admin and sign in with the owner account (autoofyi@gmail.com). Write, edit, unpublish or delete posts there. Posts are stored in Supabase (table `blog_posts`) and appear on /blog and in the sitemap within about a minute. Only that account can write or delete (Row Level Security in the database); everyone else can only read published posts.

**Alternative:** add `content/blog/your-title.md` with frontmatter (`title`, `description`, `date`, `tags`) and commit to `main`; a GitHub Action builds the page.

## Deep-tech retail AI site

- `content/solutions.js` is the source for the ten solutions. Edit it, then run `node scripts/build-site.js` to regenerate `index.html` and `solutions/*.html`.
- 3D scenes: `assets/3d/scene.v1.js` (three.js, loaded only when a scene scrolls into view, paused off-screen). Posters in `assets/3d/posters/` are 3D renders used as the first paint and as the fallback when WebGL is unavailable.
- Theme: `css/stage.css` holds the 3D panel and small additions; everything else uses the original `css/styles.css`. Bump `STAGE_V` in `scripts/build-site.js` when stage.css or stage.js changes.
