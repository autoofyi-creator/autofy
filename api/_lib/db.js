// Reads published posts from Supabase (public, read-only via Row Level Security).
const { SUPABASE_URL, SUPABASE_KEY } = require('./config');
const shell = require('./shell');
const COLS = 'slug,title,description,body,tags,author,image,published_at,updated_at';
const row = r => ({ db: true, slug: r.slug, title: r.title, description: r.description, body: r.body, tags: r.tags, author: r.author, image: r.image,
  date: String(r.published_at).slice(0, 10), updated: String(r.updated_at || r.published_at).slice(0, 10) });
async function q(path) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/blog_posts?${path}`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } });
  if (!r.ok) throw new Error('db ' + r.status);
  return r.json();
}
exports.listPosts = async () => { try { return (await q(`published=eq.true&select=${COLS}&order=published_at.desc&limit=200`)).map(row); } catch { return []; } };
exports.getPost = async slug => { if (!/^[a-z0-9-]{3,80}$/.test(slug)) return null; try { const a = await q(`published=eq.true&slug=eq.${slug}&select=${COLS}&limit=1`); return a[0] ? row(a[0]) : null; } catch { return null; } };
exports.allSorted = async () => { const d = await exports.listPosts(); return [...d, ...shell.filePosts].sort((a, b) => b.date.localeCompare(a.date)); };
