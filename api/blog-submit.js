// POST /api/blog-submit : a reader sends an article for review. Nothing is published automatically.
// The owner receives it by email as a ready-to-save Markdown file (content/blog/<slug>.md).
// Env vars (same as /api/lead): RESEND_API_KEY, TO_EMAIL, FROM_EMAIL.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  if (!process.env.RESEND_API_KEY) return res.status(501).json({ ok: false, error: 'Submissions are not available right now. Please email info@autofyy.online.' });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } } b = b || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot
  const name = String(b.name || '').trim().slice(0, 100);
  const email = String(b.email || '').trim().slice(0, 150);
  const title = String(b.title || '').trim().slice(0, 140);
  const summary = String(b.summary || '').trim().slice(0, 200);
  const tags = String(b.tags || '').trim().slice(0, 80);
  const body = String(b.body || '').trim().slice(0, 20000);
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ ok: false, error: 'Please enter your name and a valid email.' });
  if (title.length < 8 || summary.length < 30 || body.split(/\s+/).length < 150) return res.status(400).json({ ok: false, error: 'Please add a title, a short summary (30+ characters) and an article of at least 150 words.' });
  if ((body.match(/https?:\/\//g) || []).length > 5) return res.status(400).json({ ok: false, error: 'Please keep to 5 links or fewer.' });
  const date = new Date().toISOString().slice(0, 10);
  const md = `---\ntitle: ${title}\ndescription: ${summary}\ndate: ${date}\ntags: ${tags || 'Guest post'}\nauthor: ${name}\n---\n${body}\n`;
  const to = process.env.TO_EMAIL || 'autoofyi@gmail.com';
  const from = process.env.FROM_EMAIL || 'Autofy Bookings <onboarding@resend.dev>';
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from, to: [to], reply_to: email, subject: `Blog submission: ${title}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:640px;padding:20px"><b style="color:#0071e3;letter-spacing:.1em;font-size:12px">NEW BLOG SUBMISSION (NOT PUBLISHED)</b><h2>${esc(title)}</h2><p>From <b>${esc(name)}</b> &lt;${esc(email)}&gt;</p><p>To publish: save the text below as <code>content/blog/${esc(slug(title))}.md</code> in the repo and commit. To decline, ignore this email.</p><pre style="white-space:pre-wrap;background:#f5f5f7;padding:14px;border-radius:10px;font-size:13px">${esc(md)}</pre></div>`,
    }),
  }).catch(() => null);
  if (!r || !r.ok) return res.status(502).json({ ok: false, error: 'Could not send right now. Please try again or email info@autofyy.online.' });
  return res.status(200).json({ ok: true });
};
