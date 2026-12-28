// Shared page rendering for the blog (used by the build script and by the serverless functions).
const { SITE } = require('./config');
const { md, esc } = require('./md');
const shell = require('./shell');

const jsonld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const fmt = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const crumbs = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: SITE + x[1] })) });
const org = { '@type': 'Organization', name: 'Autofy', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/assets/favicon.svg' } };

function page({ title, desc, path, og, type, ld, main, noindex, extraHead = '' }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}">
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
<link rel="stylesheet" href="/css/blog.css?v=5">
<link rel="stylesheet" href="/css/dt.css?v=7">
<script>document.documentElement.classList.add('js')</script>
${extraHead}
${(ld || []).map(jsonld).join('\n')}
</head>
<body>
${shell.top}<main id="main">
${main}
</main>
${shell.bottom}`;
}

const cta = `<aside class="bl__cta"><h2>Need a website that actually gets found?</h2><p>Tell us what you sell and who you sell to. We will reply with a plain-English plan, no jargon and no pressure.</p><a class="btn" href="https://calendly.com/autoofy/30min" target="_blank" rel="noopener">Book a free 30-minute call</a></aside>`;
const mins = body => Math.max(1, Math.round(String(body).split(/\s+/).length / 200));
const tagsOf = p => (Array.isArray(p.tags) ? p.tags : String(p.tags || '').split(',')).map(s => s.trim()).filter(Boolean);
const urlOf = p => (p.db ? '/blog/p/' : '/blog/') + p.slug;
const card = p => `<a class="bl__card" href="${urlOf(p)}"><span class="bl__meta">${esc(tagsOf(p)[0] || 'Guide')} · ${p.mins || mins(p.body)} min read</span><h2>${esc(p.title)}</h2><p>${esc(p.description)}</p><span class="bl__more">Read article</span></a>`;

function renderPost(p, all) {
  const url = urlOf(p), tags = tagsOf(p), img = p.image ? (p.image.startsWith('http') ? p.image : SITE + p.image) : SITE + '/assets/og.png';
  const { html, toc } = md(p.body); const m = p.mins || mins(p.body);
  const related = all.filter(x => x.slug !== p.slug).slice(0, 3);
  const tocH = toc.length > 2 ? `<nav class="bl__toc" aria-label="On this page"><strong>On this page</strong>${toc.map(t => `<a href="#${t[0]}">${esc(t[1])}</a>`).join('')}</nav>` : '';
  const main = `<article class="bl" itemscope itemtype="https://schema.org/BlogPosting">
<header class="bl__head"><div class="container bl__narrow">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><i aria-hidden="true">/</i><a href="/blog">Blog</a><i aria-hidden="true">/</i><span aria-current="page">${esc(p.title)}</span></nav>
<p class="bl__meta">${esc(tags[0] || 'Guide')}</p>
<h1 itemprop="headline">${esc(p.title)}</h1>
<p class="bl__lede">${esc(p.description)}</p>
<p class="bl__by">By ${esc(p.author || 'The Autofy team')} · <time datetime="${p.date}" itemprop="datePublished">${fmt(p.date)}</time> · ${m} min read</p>
</div></header>
<div class="container bl__narrow">${tocH}<div class="bl__body" itemprop="articleBody">
${html}
</div>${cta}</div>
${related.length ? `<section class="psec psec--grey"><div class="container"><h2 class="bl__h">Keep reading</h2><div class="bl__grid">${related.map(card).join('')}</div></div></section>` : ''}
</article>`;
  return page({ title: `${p.title} | Autofy`, desc: p.description, path: url, og: img, type: 'article', main,
    ld: [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, image: img, datePublished: p.date, dateModified: p.updated || p.date,
      mainEntityOfPage: SITE + url, author: { '@type': 'Organization', name: p.author || 'Autofy' }, publisher: org, keywords: tags.join(', ') },
      crumbs([['Home', '/'], ['Blog', '/blog'], [p.title, url]])] });
}

function renderIndex(posts) {
  const main = `<section class="phero"><div class="container"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><i aria-hidden="true">/</i><span aria-current="page">Blog</span></nav>
<h1>Web development and SEO guides from Autofy</h1>
<p class="phero__lede">Plain-English advice on websites, apps, AI and getting found on Google, written by the team that builds them in India for clients around the world.</p><p class="bl__adm"><a class="ad__btn ad__btn--ghost" href="/blog/admin">Admin login: write or delete posts</a></p></div></section>
<section class="psec"><div class="container">${posts.length ? `<div class="bl__grid">${posts.map(card).join('')}</div>` : '<p>First articles coming soon.</p>'}</div></section>`;
  return page({ title: 'Blog: Web Development, SEO and App Guides | Autofy', path: '/blog', og: SITE + '/assets/og.png', type: 'website', main,
    desc: 'Practical guides on website development, SEO, mobile apps and AI for businesses in India and abroad, from the Autofy team in Tripura.',
    ld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: 'Autofy blog', url: SITE + '/blog', publisher: org,
      blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: SITE + urlOf(p), datePublished: p.date })) },
      crumbs([['Home', '/'], ['Blog', '/blog']])] });
}

function renderSitemap(posts) {
  const u = (loc, d, pr) => `  <url><loc>${SITE}${loc}</loc><lastmod>${d}</lastmod><priority>${pr}</priority></url>`;
  const newest = posts[0] ? posts[0].date : shell.lastmod;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${shell.staticUrls.map(s => u(s[0], s[0] === '/blog' ? newest : shell.lastmod, s[1])).concat(posts.map(p => u(urlOf(p), p.updated || p.date, '0.7'))).join('\n')}
</urlset>\n`;
}
module.exports = { page, renderPost, renderIndex, renderSitemap, card, crumbs, esc, urlOf, mins };
