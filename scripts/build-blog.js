#!/usr/bin/env node
// Builds static blog pages from content/blog/*.md  ->  blog/*.html, blog/feed.xml, sitemap.xml
// Usage: node scripts/build-blog.js   (no dependencies)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const SITE = 'https://www.autofyy.online';
const SRC = path.join(ROOT, 'content/blog'), OUT = path.join(ROOT, 'blog');
const top = fs.readFileSync(path.join(__dirname, 'partials/top.html'), 'utf8');
const bottom = fs.readFileSync(path.join(__dirname, 'partials/bottom.html'), 'utf8');

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const jsonld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g,'\\u003c') + '</script>';

function inline(t) {
  t = esc(t);
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy" decoding="async">');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => {
    const ext = /^https?:/.test(u) && !u.startsWith(SITE);
    return `<a href="${u}"${ext ? ' rel="noopener" target="_blank"' : ''}>${a}</a>`;
  });
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*]+)\*/g, '$1<em>$2</em>');
  return t;
}
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function md(src) {
  const lines = src.replace(/\r/g, '').split('\n'); const out = []; const toc = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{2,3})\s+(.*)$/))) {
      const id = slugify(m[2]); if (m[1].length === 2) toc.push([id, m[2]]);
      out.push(`<h${m[1].length} id="${id}">${inline(m[2])}</h${m[1].length}>`); i++; continue;
    }
    if (/^---+$/.test(l.trim())) { out.push('<hr>'); i++; continue; }
    if (/^>\s?/.test(l)) { const b = []; while (i < lines.length && /^>\s?/.test(lines[i])) b.push(lines[i++].replace(/^>\s?/, '')); out.push(`<blockquote><p>${inline(b.join(' '))}</p></blockquote>`); continue; }
    if (/^[-*]\s+/.test(l)) { const b = []; while (i < lines.length && /^[-*]\s+/.test(lines[i])) b.push(`<li>${inline(lines[i++].replace(/^[-*]\s+/, ''))}</li>`); out.push(`<ul>${b.join('')}</ul>`); continue; }
    if (/^\d+\.\s+/.test(l)) { const b = []; while (i < lines.length && /^\d+\.\s+/.test(lines[i])) b.push(`<li>${inline(lines[i++].replace(/^\d+\.\s+/, ''))}</li>`); out.push(`<ol>${b.join('')}</ol>`); continue; }
    if (/^!\[/.test(l.trim()) && /\)$/.test(l.trim())) { out.push(`<p class="bl__img">${inline(l.trim())}</p>`); i++; continue; }
    const b = []; while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|[-*]\s|\d+\.\s|>|---)/.test(lines[i])) b.push(lines[i++]);
    out.push(`<p>${inline(b.join(' '))}</p>`);
  }
  return { html: out.join('\n'), toc };
}

function parse(file) {
  const raw = fs.readFileSync(path.join(SRC, file), 'utf8').replace(/^﻿/, '');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(file + ': missing frontmatter (--- title/description/date ---)');
  const meta = {}; m[1].split('\n').forEach(r => { const k = r.match(/^(\w+):\s*(.*)$/); if (k) meta[k[1]] = k[2].replace(/^["']|["']$/g, '').trim(); });
  for (const k of ['title', 'description', 'date']) if (!meta[k]) throw new Error(`${file}: frontmatter needs "${k}"`);
  if (meta.draft === 'true') return null;
  const body = m[2].trim(); const words = body.split(/\s+/).length;
  return { slug: file.replace(/\.md$/, ''), meta, body, mins: Math.max(1, Math.round(words / 200)),
    tags: (meta.tags || '').split(',').map(s => s.trim()).filter(Boolean), ...md(body) };
}
const fmt = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function page({ title, desc, path: p, og, type, ld, main }) {
  const url = SITE + p;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Autofy blog" href="/blog/feed.xml">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Autofy">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/styles.css">
<link rel="stylesheet" href="/css/blog.css?v=3">
<script>document.documentElement.classList.add('js')</script>
${ld.map(jsonld).join('\n')}
</head>
<body>
${top}<main id="main">
${main}
</main>
${bottom.replace(/<script src="\/js\/page.js" defer><\/script>/, '<script src="/js/page.js" defer></script>')}`;
}

const cta = `<aside class="bl__cta"><h2>Need a website that actually gets found?</h2><p>Tell us what you sell and who you sell to. We will reply with a plain-English plan, no jargon and no pressure.</p><a class="btn" href="https://calendly.com/autoofy/30min" target="_blank" rel="noopener">Book a free 30-minute call</a></aside>`;
const card = p => `<a class="bl__card" href="/blog/${p.slug}"><span class="bl__meta">${esc(p.tags[0] || 'Guide')} · ${p.mins} min read</span><h2>${esc(p.meta.title)}</h2><p>${esc(p.meta.description)}</p><span class="bl__more">Read article</span></a>`;

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(SRC, { recursive: true });
const posts = fs.readdirSync(SRC).filter(f => f.endsWith('.md') && !f.startsWith('_')).map(parse).filter(Boolean)
  .sort((a, b) => b.meta.date.localeCompare(a.meta.date));

// remove stale generated pages
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html') && f !== 'index.html' && f !== 'write.html' && !posts.find(p => p.slug + '.html' === f)) fs.unlinkSync(path.join(OUT, f));

const crumbs = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: SITE + x[1] })) });
const org = { '@type': 'Organization', name: 'Autofy', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/assets/favicon.svg' } };

for (const p of posts) {
  const img = p.meta.image ? (p.meta.image.startsWith('http') ? p.meta.image : SITE + p.meta.image) : SITE + '/assets/og.png';
  const related = posts.filter(x => x !== p).slice(0, 3);
  const toc = p.toc.length > 2 ? `<nav class="bl__toc" aria-label="On this page"><strong>On this page</strong>${p.toc.map(t => `<a href="#${t[0]}">${esc(t[1])}</a>`).join('')}</nav>` : '';
  const main = `<article class="bl" itemscope itemtype="https://schema.org/BlogPosting">
<header class="bl__head"><div class="container bl__narrow">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><i aria-hidden="true">/</i><a href="/blog">Blog</a><i aria-hidden="true">/</i><span aria-current="page">${esc(p.meta.title)}</span></nav>
<p class="bl__meta">${esc(p.tags[0] || 'Guide')}</p>
<h1 itemprop="headline">${esc(p.meta.title)}</h1>
<p class="bl__lede">${esc(p.meta.description)}</p>
<p class="bl__by">By ${esc(p.meta.author || 'The Autofy team')} · <time datetime="${p.meta.date}" itemprop="datePublished">${fmt(p.meta.date)}</time> · ${p.mins} min read</p>
</div></header>
<div class="container bl__narrow">${toc}<div class="bl__body" itemprop="articleBody">
${p.html}
</div>${cta}</div>
${related.length ? `<section class="psec psec--grey"><div class="container"><h2 class="bl__h">Keep reading</h2><div class="bl__grid">${related.map(card).join('')}</div></div></section>` : ''}
</article>`;
  fs.writeFileSync(path.join(OUT, p.slug + '.html'), page({
    title: `${p.meta.title} | Autofy`, desc: p.meta.description, path: '/blog/' + p.slug, og: img, type: 'article', main,
    ld: [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.meta.title, description: p.meta.description, image: img,
      datePublished: p.meta.date, dateModified: p.meta.updated || p.meta.date, mainEntityOfPage: SITE + '/blog/' + p.slug,
      author: { '@type': 'Organization', name: p.meta.author || 'Autofy' }, publisher: org, keywords: p.tags.join(', ') },
      crumbs([['Home', '/'], ['Blog', '/blog'], [p.meta.title, '/blog/' + p.slug]])]
  }));
}

const idx = `<section class="phero"><div class="container"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><i aria-hidden="true">/</i><span aria-current="page">Blog</span></nav>
<h1>Web development and SEO guides from Autofy</h1>
<p class="phero__lede">Plain-English advice on websites, apps, AI and getting found on Google, written by the team that builds them in India for clients around the world.</p></div></section>
<section class="psec"><div class="container">${posts.length ? `<div class="bl__grid">${posts.map(card).join('')}</div>` : '<p>First articles coming soon.</p>'}</div></section>
<section class="psec psec--grey"><div class="container bl__narrow"><h2 class="bl__h">Have something to share?</h2><p>Anyone can write for the Autofy blog. Send your article and, if it helps readers, we will publish it with your name.</p><p style="margin-top:18px"><a class="btn" href="/blog/write">Write a post</a></p></div></section>`;
fs.writeFileSync(path.join(OUT, 'index.html'), page({
  title: 'Blog: Web Development, SEO and App Guides | Autofy', path: '/blog', og: SITE + '/assets/og.png', type: 'website', main: idx,
  desc: 'Practical guides on website development, SEO, mobile apps and AI for businesses in India and abroad, from the Autofy team in Tripura.',
  ld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: 'Autofy blog', url: SITE + '/blog', publisher: org,
    blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.meta.title, url: SITE + '/blog/' + p.slug, datePublished: p.meta.date }))},
    crumbs([['Home', '/'], ['Blog', '/blog']])]
}));


// "Write for us" page (submissions are emailed for review, never auto-published)
const form = `<section class="phero"><div class="container"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><i aria-hidden="true">/</i><a href="/blog">Blog</a><i aria-hidden="true">/</i><span aria-current="page">Write for us</span></nav>
<h1>Write a post for the Autofy blog</h1>
<p class="phero__lede">Anyone can send an article about websites, apps, AI, SEO or running a business online. We read every submission and publish the helpful ones with your name on them.</p></div></section>
<section class="psec"><div class="container bl__narrow">
<form class="wf" id="wf" novalidate>
<label>Your name<input name="name" required maxlength="100" autocomplete="name"></label>
<label>Your email <small>(not published)</small><input name="email" type="email" required maxlength="150" autocomplete="email"></label>
<label>Article title<input name="title" required maxlength="140"></label>
<label>Short summary <small>(shown on Google, 30 to 160 characters)</small><input name="summary" required maxlength="200"></label>
<label>Topic tags <small>(comma separated, optional)</small><input name="tags" maxlength="80" placeholder="SEO, Web development"></label>
<label>Your article <small>(at least 150 words; use ## for headings and - for lists)</small><textarea name="body" required rows="14" maxlength="20000"></textarea></label>
<input class="wf__hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="wf__rules">By sending, you confirm the article is your own work and you allow us to publish it. We may edit for clarity, and we do not publish ads, spam or more than 5 links.</p>
<button class="btn btn--lg" type="submit">Send for review</button>
<p class="wf__msg" id="wfMsg" role="status" aria-live="polite"></p>
</form></div></section>
<script>
document.getElementById('wf').addEventListener('submit',async function(e){e.preventDefault();var f=this,m=document.getElementById('wfMsg'),b=f.querySelector('button');
if(!f.reportValidity())return;b.disabled=true;m.textContent='Sending...';m.className='wf__msg';
try{var r=await fetch('/api/blog-submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});var j=await r.json().catch(function(){return{}});
if(r.ok&&j.ok){f.reset();m.textContent='Thank you. Your article is with our team. If we publish it, it will appear on the blog.';m.className='wf__msg wf__msg--ok'}else{m.textContent=j.error||'Could not send. Please try again.';m.className='wf__msg wf__msg--err'}}catch(x){m.textContent='Network error. Please try again.';m.className='wf__msg wf__msg--err'}b.disabled=false});
</script>`;
fs.writeFileSync(path.join(OUT, 'write.html'), page({
  title: 'Write for Us: Submit a Blog Post | Autofy', path: '/blog/write', og: SITE + '/assets/og.png', type: 'website', main: form,
  desc: 'Share your knowledge on websites, apps, AI and SEO. Send an article to the Autofy blog and get published with your name.',
  ld: [crumbs([['Home', '/'], ['Blog', '/blog'], ['Write for us', '/blog/write']])]
}).replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">'));

const rfc = d => new Date(d + 'T00:00:00Z').toUTCString();
fs.writeFileSync(path.join(OUT, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Autofy blog</title><link>${SITE}/blog</link><description>Web development, SEO, apps and AI guides from Autofy.</description><language>en</language>
${posts.map(p => `<item><title>${esc(p.meta.title)}</title><link>${SITE}/blog/${p.slug}</link><guid>${SITE}/blog/${p.slug}</guid><pubDate>${rfc(p.meta.date)}</pubDate><description>${esc(p.meta.description)}</description></item>`).join('\n')}
</channel></rss>\n`);

// sitemap
const today = new Date().toISOString().slice(0, 10);
const stat = [['/', '1.0'], ['/services/website-development-seo', '0.9'], ['/services/mobile-app-development', '0.9'], ['/services/generative-ai-development', '0.9'],
  ['/services/digital-marketing', '0.9'], ['/services/email-marketing', '0.9'], ['/services/ui-ux-design', '0.9'], ['/billket', '0.8'], ['/blog', '0.8']];
const u = (loc, d, pr) => `  <url><loc>${SITE}${loc}</loc><lastmod>${d}</lastmod><priority>${pr}</priority></url>`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${stat.map(s => u(s[0], s[0] === '/blog' && posts[0] ? posts[0].meta.date : '2026-11-27', s[1])).concat(posts.map(p => u('/blog/' + p.slug, p.meta.updated || p.meta.date, '0.7'))).join('\n')}
</urlset>\n`);
console.log(`Built ${posts.length} post(s).`);
