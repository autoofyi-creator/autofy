const { renderPost } = require('./_lib/render'); const { getPost, allSorted } = require('./_lib/db');
module.exports = async (req, res) => {
  const slug = String((req.query && req.query.slug) || '').toLowerCase();
  const p = await getPost(slug);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (!p) { res.setHeader('Cache-Control', 'public, s-maxage=30'); return res.status(404).send('<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Post not found</title><p style="font-family:sans-serif;padding:40px">Post not found. <a href="/blog">Back to the blog</a></p>'); }
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600');
  res.status(200).send(renderPost(p, await allSorted()));
};
