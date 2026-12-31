#!/usr/bin/env node
// Builds the home page (index.html) and the ten solution pages (solutions/*.html)
// from content/solutions.js and scripts/partials. No dependencies. Run: node scripts/build-site.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const S = require('../content/solutions.js');
const SITE = 'https://www.autofyy.online';
const CAL = 'https://calendly.com/autoofy/30min';
const CSS_V = 35, STAGE_V = 4, REF_V = 14;
const top = fs.readFileSync(path.join(__dirname, 'partials/top.html'), 'utf8');
const bottom = fs.readFileSync(path.join(__dirname, 'partials/bottom.html'), 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = n => String(n).padStart(2, '0');
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const jsonld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const P = {
  shield: 'M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Zm-3 9 2.2 2.2L15.5 10',
  boxes: 'M3.5 8 12 3.5 20.5 8v8L12 20.5 3.5 16V8ZM3.5 8 12 12.5m0 0L20.5 8M12 12.5v8',
  shelf: 'M4 4v16M20 4v16M4 9h16M4 15h16M7.5 6h3M13 12h4M8 18h5',
  chart: 'M4 19V5m0 14h16M8 15l3.5-4 3 2.5L19 8',
  leaf: 'M5 19c0-8 4-13 14-14 0 9-4 14-12 14m-2 0c2-4 5-7 9-9',
  heat: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  scan: 'M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16',
  network: 'M12 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM5.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm13 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM11 8.5 7 15m6-6.5 4 6.5M8 17.5h8',
  bolt: 'M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z',
  cube: 'M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9'
};
const svg = n => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const SHORT = ['Theft', 'Inventory', 'Shelves', 'Forecast', 'Expiry', 'Behaviour', 'Checkout', 'Suppliers', 'Energy', 'Twin'];

function head({ title, desc, path: p, og, ld = [], preload = '', extraCss = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${p}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Autofy">
<meta property="og:url" content="${SITE}${p}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${og || SITE + '/assets/og.png'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/styles.css?v=${CSS_V}">
<link rel="stylesheet" href="/css/stage.css?v=${STAGE_V}">
<link rel="stylesheet" href="/css/refine.css?v=${REF_V}">
<script>document.documentElement.classList.add('js')</script>
<link rel="alternate" type="application/rss+xml" title="Autofy blog" href="/blog/feed.xml">
${preload}
${ld.map(jsonld).join('\n')}
</head>
<body>
`;
}
const CHIPS = {
  'ai-theft-loss-prevention': [['flag', 'r', 'Suspicious behaviour · Aisle 3'], ['cam', 'b', 'Camera 02 · live']],
  'ai-inventory-intelligence': [['gap', 'b', 'Reorder suggested'], ['flag', '', 'Overstock risk']],
  'smart-shelf-monitoring': [['gap', '', 'Empty facing · Bay 4'], ['flag', 'r', 'Misplaced item']],
  'ai-demand-forecasting': [['gap', 'g', 'Festival week · higher demand'], ['flag', 'b', 'Forecast vs actual']],
  'ai-expiry-food-waste-management': [['expiry', 'r', 'Expires in 2 days · mark down'], ['gap', 'g', 'Discount suggested']],
  'ai-customer-behaviour-analytics': [['gap', '', 'High dwell · Aisle 2'], ['flag', 'b', 'Anonymous traffic']],
  'intelligent-checkout-automation': [['gap', 'g', 'Items matched to bill'], ['queue', 'r', 'Mismatch · item not billed']],
  'ai-supplier-procurement-intelligence': [['gap', '', 'Delay risk · Supplier 4'], ['flag', 'g', 'Hub · stock arriving']],
  'ai-energy-optimisation': [['gap', 'r', 'Cabinet running hot'], ['flag', 'b', 'Energy anomaly']],
  'supermarket-digital-twin': [['gap', '', 'Empty shelf · Aisle 2'], ['flag', 'r', 'Alert · checkout'], ['cam', 'b', 'Camera live'], ['queue', 'g', 'Queue: 3']]
};
const stage = (mode, variant, poster, label, chips, eager) => `<figure class="d-stage" data-stage data-mode="${mode}" data-variant="${variant}" aria-label="${esc(label)}">
  <img class="d-stage__poster" src="${poster}" width="1200" height="800" alt="3D render: ${esc(label)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
  ${chips.map((c, i) => `<span class="d-chip d-chip--${c[1] || 'a'}${i > 1 ? ' d-chip--hide-m' : ''}" data-anchor="${c[0]}"><b>${esc(c[2])}</b></span>`).join('')}
  <i class="hud hud--tl" aria-hidden="true"></i><i class="hud hud--tr" aria-hidden="true"></i><i class="hud hud--bl" aria-hidden="true"></i><i class="hud hud--br" aria-hidden="true"></i>
  <figcaption class="d-stage__tag"><i aria-hidden="true"></i>3D model · concept data</figcaption>
</figure>`;
const bottomHome = bottom.replace('<script src="/js/page.js" defer></script>', '<script src="/js/main.js?v=3" defer></script>\n<script src="/js/enterprise.js?v=2" defer></script>\n<script src="/js/fx.js?v=2" defer></script>\n<script src="/js/ads.js?v=2" defer></script>\n<script src="/js/stage.js?v=' + STAGE_V + '" defer></script>');
const bottomPage = bottom.replace('<script src="/js/page.js" defer></script>', '<script src="/js/page.js" defer></script>\n<script src="/js/stage.js?v=' + STAGE_V + '" defer></script>');

const FAQ = [
  ['Do we need to buy new cameras?', 'Usually not. Most modern IP cameras can be read by our software. In discovery we check resolution, angle and lighting at each location, and we tell you plainly if a few cameras need to be moved or upgraded.'],
  ['Does our video leave the store?', 'By default it does not. Video is analysed on a small unit inside the store. Only alerts, short clips and summary data are sent on, in the way we agree with you in the contract.'],
  ['Do you use facial recognition?', 'Not by default. Our loss-prevention and analytics designs focus on behaviours, objects and anonymous movement. Any identity-related feature would need a clear legal basis in your country, signage, and your written decision.'],
  ['How long does a pilot take, and what does it prove?', 'A typical pilot runs for roughly 8 to 12 weeks after data and camera access are in place, in one or two stores, with one or two modules. It proves value against a baseline we agree in advance, so the rollout decision rests on your own numbers.'],
  ['How do you measure the return?', 'Before we start, we record your baseline for the relevant measure, for example shrink, availability, waste or energy per store. After go-live we compare the same measures and report them to you. We do not promise a percentage up front.'],
  ['Can it work with our POS, ERP and inventory systems?', 'In most cases yes, through an API, a database read, scheduled exports or event streams. The integration path depends on your vendor, and we confirm it during discovery before quoting a timeline.'],
  ['Will this replace our staff?', 'No. The systems point people to the few things that need attention, such as an empty shelf, a billing mismatch or an expiring batch. Staff stay in charge of every decision.'],
  ['How is it priced?', 'There is a one-time implementation fee for integration, setup and tuning, and a recurring subscription per store, camera or lane depending on the module. We quote after discovery, once we know the number of stores, cameras and systems involved.'],
  ['Who owns the data and the models trained on it?', 'Your business data remains yours. Ownership, reuse and exit terms are written into the agreement, and we can discuss options such as models trained only on your own data.']
];
const ENT = [
  ['Computer vision', 'Models that read camera feeds and shelf images.', ['Theft, scan-avoidance and loss events', 'Empty and misplaced shelf items', 'Product recognition at checkout']],
  ['Automation and alerts', 'The right person is told at the right moment, with the evidence.', ['Alerts with a short clip and a confidence level', 'Tasks sent to staff phones or handhelds', 'Staff feedback that tunes each store']],
  ['Edge deployment', 'A small unit in each store runs the video models.', ['Video stays on site by default', 'Works with your existing IP cameras', 'Remote updates and health monitoring']],
  ['Data and integration', 'One clean view built from the systems you already own.', ['POS, ERP, inventory and warehouse feeds', 'Read-only first, write-back after review', 'Product and supplier data matched and cleaned']],
  ['Forecasting and optimisation', 'Models trained on your own sales history.', ['Demand by product, store and season', 'Reorder, markdown and procurement suggestions', 'Accuracy reported every week']],
  ['Digital twin and simulation', 'A live 3D model of the store to test decisions before making them.', ['Layout, queue and staffing scenarios', 'Live status of shelves, cameras and traffic', 'Results compared with the forecast']],
  ['Monitoring, privacy and security', 'Built to be run, audited and trusted.', ['Role-based access and an audit trail', 'No facial recognition by default', 'Model monitoring and scheduled retraining']]
];

function home() {
  const jump = S.map((s, i) => `<a href="#svc${s.n}"><span aria-hidden="true">${svg(s.icon)}</span>${SHORT[i]}</a>`).join('');
  const cards = S.map(s => `      <article class="svc reveal" id="svc${s.n}">
        <a class="svc__img" href="/solutions/${s.slug}" tabindex="-1" aria-hidden="true"><img src="/assets/3d/posters/${s.slug}.webp" width="1200" height="800" alt="" loading="lazy" decoding="async"></a>
        <span class="svc__ic" aria-hidden="true">${svg(s.icon)}</span><span class="svc__no" aria-hidden="true">${pad(s.n)}</span>
        <h3><a href="/solutions/${s.slug}">${esc(s.name)}</a></h3>
        <p>${esc(s.short)}</p>
        <p class="svc__get"><b>Inputs</b>${esc(s.integrates.slice(0,3).join(" · "))}</p>
      </article>`).join('\n');
  const ent = ENT.map((e, i) => `      <article class="ent__card reveal" data-i="${i + 1}" style="--d:${60 * (i + 1)}ms">
        <div class="ent__top"><span class="ent__ico">${ENTI(i)}</span><span class="ent__n">${pad(i + 1)}</span></div>
        <h3>${e[0]}</h3>
        <p>${e[1]}</p>
        <button class="ent__more" type="button" aria-expanded="false" aria-controls="ent${i + 1}">What we build <i aria-hidden="true"></i></button>
        <ul class="ent__list" id="ent${i + 1}">${e[2].map(x => `<li>${x}</li>`).join('')}</ul>
      </article>`).join('\n');
  const faq = FAQ.map(f => `      <details class="reveal"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('\n');
  const ld = [{ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': SITE + '/#org', name: 'Autofy', url: SITE + '/', logo: SITE + '/assets/favicon.svg', email: 'info@autofyy.online', telephone: '+919366065001', description: 'AI and deep-tech engineering studio building computer vision, forecasting, automation and digital twins for retail.', address: { '@type': 'PostalAddress', addressRegion: 'Tripura', addressCountry: 'IN' }, knowsAbout: ['computer vision', 'retail analytics', 'demand forecasting', 'loss prevention', 'digital twin'] },
    { '@type': 'WebSite', url: SITE + '/', name: 'Autofy', publisher: { '@id': SITE + '/#org' } },
    { '@type': 'ItemList', name: 'Autofy retail AI solutions', itemListElement: S.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/solutions/${s.slug}`, name: s.name })) }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) }];
  return head({ title: 'Autofy | AI & Deep-Tech Engineering for Retail', desc: 'Autofy builds computer-vision, forecasting and automation systems for supermarkets and retail chains: loss prevention, smart shelves, inventory, expiry, energy and digital twins.', path: '/', ld, preload: '<link rel="preload" as="image" href="/assets/3d/posters/hero.webp" fetchpriority="high">' }) + top + `
<main id="main">

<!-- HERO -->
<section class="hero" data-anim>
  <div class="container hero__grid">
    <div class="hero__text">
      <h1>Deep-tech AI that sees, predicts and <span class="accent">protects.</span></h1>
      <p class="hero__lede">Autofy is an AI engineering studio in Tripura, India. We turn the cameras and sales data a store already has into clear alerts and forecasts, so teams know what to fix, what to order and what to protect.</p>
      <div class="hero__actions">
        <a class="btn btn--lg" href="${CAL}" target="_blank" rel="noopener">Book a 30-minute call</a>
        <a class="link" href="#services">See the 10 solutions <span aria-hidden="true">↓</span></a>
      </div>
    </div>
    <div class="hero__shots hero__orb">${stage('twin', 'twin', '/assets/3d/posters/hero.webp', 'Digital twin of a store with cameras, shelves and customers', CHIPS['supermarket-digital-twin'], true)}</div>
  </div>
</section>

<section class="plain" aria-label="What Autofy does in plain words"><div class="container">
  <p class="eyebrow"><b>00</b> In plain words</p>
  <ol class="plain__row">
    <li><i>01</i><h3>Connect</h3><p>We plug into what you already run: CCTV cameras, the POS, ERP and stock systems. No rip and replace.</p></li>
    <li><i>02</i><h3>Analyse</h3><p>Computer vision and forecasting models find lost stock, empty shelves, expiring goods and slow queues.</p></li>
    <li><i>03</i><h3>Act</h3><p>Staff get a short alert or task on their phone or WhatsApp, with the evidence, and decide what to do.</p></li>
  </ol>
</div></section>

<!-- EXPERIENCE -->
<section class="exp reveal" id="experience" aria-labelledby="expTitle" data-anim>
  <div class="container exp__in">
    <div class="exp__big" role="img" aria-label="3 years of experience">
      <span class="odo" aria-hidden="true"><span class="odo__col"><i>0</i><i>1</i><i>2</i><i>3</i></span></span>
      <span class="exp__yrs" aria-hidden="true">years<small>of experience</small></span>
    </div>
    <div class="exp__txt">
      <h2 id="expTitle">3 years of engineering software for clients around the world</h2>
      <p>Now focused on deep tech for retail: computer vision, forecasting and automation. The same engineering discipline goes into every pilot, from the first call to the day it runs in your stores.</p>
      <ol class="exp__track" aria-hidden="true"><li style="--i:0"><b></b><span>Y1</span></li><li style="--i:1"><b></b><span>Y2</span></li><li style="--i:2"><b></b><span>Y3</span></li></ol>
    </div>
  </div>
</section>

<!-- COUNTRIES -->
<section class="cty reveal" id="countries" aria-labelledby="ctyTitle" data-anim>
  <div class="container">
    <h2 id="ctyTitle">Countries we work with</h2>
    <p class="cty__lede">India, the USA, the UK, Germany, the UAE, Qatar and more. Our evening is your morning, so projects keep moving while you sleep.</p>
  </div>
  <div class="cty__rows" aria-hidden="true">
    <div class="cty__row"><div class="cty__track"><span>India</span><span>USA</span><span>UK</span><span>Germany</span><span>UAE</span><span>Qatar</span><span>India</span><span>USA</span><span>UK</span><span>Germany</span><span>UAE</span><span>Qatar</span></div></div>
    <div class="cty__row cty__row--rev"><div class="cty__track"><span>Vision</span><span>Forecasting</span><span>Automation</span><span>Analytics</span><span>Digital twins</span><span>Integration</span><span>Vision</span><span>Forecasting</span><span>Automation</span><span>Analytics</span><span>Digital twins</span><span>Integration</span></div></div>
  </div>
</section>

<!-- SOLUTIONS -->
<section class="section" id="services">
  <div class="container split">
    <header class="split__head reveal">
      <h2>What we build</h2>
      <p>Ten AI solutions for retail. Most clients start with the one that costs them the most and add the others later, on the same data and edge platform.</p>
    </header>
    <div class="split__body">
      <nav class="svc__jump" aria-label="Jump to a solution">${jump}</nav>
${cards}
    </div>
  </div>
</section>

<!-- PLATFORM -->
<section class="section section--dark" id="enterprise">
  <div class="container">
    <header class="ent__head reveal">
      <h2>One platform behind every solution</h2>
      <p>Data comes from the systems you already run. Video is analysed on a unit in the store. Results reach your people as alerts, tasks and dashboards. Seven building blocks, and they fit together.</p>
    </header>
    <ol class="ent__flow reveal" aria-label="How the seven building blocks connect">
      <span class="ent__line" aria-hidden="true"></span>
      <li data-i="1"><b>1</b><span>See</span></li><li data-i="2"><b>2</b><span>Alert</span></li><li data-i="3"><b>3</b><span>Edge</span></li><li data-i="4"><b>4</b><span>Connect</span></li><li data-i="5"><b>5</b><span>Predict</span></li><li data-i="6"><b>6</b><span>Simulate</span></li><li data-i="7"><b>7</b><span>Secure</span></li>
    </ol>
    <div class="ent__grid">
${ent}
    </div>
  </div>
</section>

<!-- INTEGRATIONS -->
<section class="section" id="integrations">
  <div class="container split">
    <header class="split__head reveal">
      <h2>Fits around your systems</h2>
      <p>We are vendor-neutral. The right integration path depends on the systems in each store, and we confirm it during discovery before we give you a timeline.</p>
    </header>
    <ul class="incl split__body reveal">
      <li><h3>POS and self-checkout</h3><p>Transactions, voids, refunds and item lines, through an API, a database read or scheduled exports.</p></li>
      <li><h3>ERP and purchasing</h3><p>Products, suppliers, purchase orders and goods receipts, from systems such as SAP, Oracle, Odoo or Tally.</p></li>
      <li><h3>CCTV and video systems</h3><p>Live streams from IP cameras and your NVR or video management system, over ONVIF or RTSP.</p></li>
      <li><h3>Inventory and warehouse</h3><p>Stock levels, batches, expiry dates and transfers between warehouse and stores.</p></li>
      <li><h3>Energy and building systems</h3><p>Meters, temperature sensors and refrigeration controllers, over Modbus, MQTT or your building management system.</p></li>
      <li><h3>Start read-only</h3><p>We first read data from your systems and only write back, for example a purchase suggestion or a task, once you have reviewed the results.</p></li>
    </ul>
  </div>
</section>

<!-- PRODUCTS -->
<section class="section section--grey" id="work">
  <div class="container">
    <header class="work__head reveal">
      <h2>Software we build and run ourselves</h2>
      <p>Live products and demo apps you can install on an Android phone today. We operate our own software, so we design for monitoring, updates and support, not only for the demo.</p>
    </header>

    <div class="work__grid">
      <article class="card reveal">
        <div class="poster poster--salon" aria-label="Screens from the salon app"><span class="poster__tag">Salon &amp; spa booking</span><div class="poster__ph"><img src="/assets/screens/home.webp" alt="Salon app: home" loading="lazy" width="480" height="1040"><img src="/assets/screens/explore.webp" alt="Salon app: lookbook" loading="lazy" width="480" height="1040"><img src="/assets/screens/bookings.webp" alt="Salon app: bookings" loading="lazy" width="480" height="1040"></div></div>
        <div class="card__body">
          <h3>Salon booking app</h3>
          <p>For salons and spas. Browse treatments, pick a stylist, book a slot, save favourites and manage a membership.</p>
          <p class="card__note"><b>No login needed.</b> Install it and it opens straight away. Android, 6.6&nbsp;MB.</p>
          <a class="btn btn--lg btn--block" href="/downloads/autofy-salon-demo.apk" download data-apk>Download for Android</a>
        </div>
      </article>

      <article class="card reveal">
        <div class="poster poster--billket"><img src="/assets/billket-feature.webp" alt="Billket: GST billing and inventory app for your shop, with invoices, barcode billing, stock tracking and reports" loading="lazy" width="1024" height="500"></div>
        <div class="card__body">
          <h3>Billing software</h3>
          <p>Invoices and billing for small businesses. Create bills, track what’s been paid and see the day’s sales at a glance.</p>
          <p class="card__note"><b>Now live on Google Play.</b> Android. Also on the web at <a href="https://billket.com" target="_blank" rel="noopener">billket.com</a>.</p>
          <a class="btn btn--lg btn--block" href="https://play.google.com/store/apps/details?id=com.billket.app" target="_blank" rel="noopener">Get it on Google Play</a>
        </div>
      </article>

      <article class="card card--wide reveal">
        <div class="poster poster--stock" aria-label="Screens from the stock investing app"><span class="poster__tag">Investing concept · simulated data</span><div class="poster__ph"><img src="/assets/screens/stock-home.webp" alt="Stock app: portfolio value and quick actions" loading="lazy" width="480" height="1040"><img src="/assets/screens/stock-markets.webp" alt="Stock app: market indices, breadth and sector heatmap" loading="lazy" width="480" height="1040"><img src="/assets/screens/stock-portfolio.webp" alt="Stock app: portfolio, baskets and health score" loading="lazy" width="480" height="1040"></div></div>
        <div class="card__body">
          <h3>Stock investing app</h3>
          <p>A concept investing app: portfolio value, theme baskets, a market heatmap, monthly SIPs and a portfolio health score.</p>
          <p class="card__note"><b>Demo login:</b> any 10-digit number and any code, then pick a 4-digit passcode. All data is simulated. Android, under 1&nbsp;MB.</p>
          <a class="btn btn--lg btn--block" href="/downloads/autofy-stock-demo.apk" download>Download for Android</a>
        </div>
      </article>
    </div>

    <details class="install reveal">
      <summary>How to install an APK on Android</summary>
      <ol>
        <li>Open this page on your Android phone and tap <b>Download</b>.</li>
        <li>Tap the downloaded file. If Android asks, allow <b>Install unknown apps</b> for your browser.</li>
        <li>Tap <b>Install</b>, then <b>Open</b>. These are demo builds, so Play Protect may show a warning once. Choose <b>Install anyway</b>.</li>
        <li>Using an iPhone? Message us and we’ll send you a TestFlight invite.</li>
      </ol>
    </details>

    <a class="live reveal" href="https://chatishai.com" target="_blank" rel="noopener">
      <span>
        <b>Also live: Chatish AI</b>
        <span>An AI support agent for websites. It learns your content, answers customers, and hands over to a human when needed.</span>
      </span>
      <span class="live__go">chatishai.com&nbsp;↗</span>
    </a>

    <a class="live reveal" href="https://billket.com" target="_blank" rel="noopener">
      <span>
        <b>Also live: Billket on the web</b>
        <span>Our second website: GST billing, stock and payments for Indian businesses, now on the web and on Google Play.</span>
      </span>
      <span class="live__go">billket.com&nbsp;↗</span>
    </a>
  </div>
</section>

<!-- AI VIDEO PROMO -->
<section class="section" id="ads">
  <div class="container">
    <header class="ads__head reveal">
      <h2>Product promos, made with AI video</h2>
      <p>Short ads for social and web, produced without a film crew. Watch the sample, then see how a promo goes from brief to delivery.</p>
    </header>
    <div class="adx">
      <figure class="adx__fig reveal">
        <div class="ads__frame" id="adsFrame">
          <video id="adsVideo" preload="none" playsinline poster="/assets/video/sample-ai-ad.webp" aria-label="Sample AI-generated fashion and jewellery ad">
            <source src="/assets/video/sample-ai-ad.mp4" type="video/mp4">
          </video>
          <button class="ads__play" id="adsPlay" type="button" aria-label="Play the sample ad">
            <span class="ads__ring"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>
            <span class="ads__lbl">Play sample promo <small>0:23 · sound on</small></span>
          </button>
          <span class="ads__tag">AI-generated sample</span>
        </div>
        <figcaption><i>Fig. 1</i> Fashion and jewellery concept made with AI video tools. A sample of style, not a client campaign.</figcaption>
      </figure>
      <ol class="adx__flow reveal" aria-label="How a promo is made">
        <li><i>01</i><div><h3>Brief</h3><p>Product, audience, platform and the one message the promo must land.</p></div></li>
        <li><i>02</i><div><h3>Concept and script</h3><p>A short storyboard and script for you to approve before anything is generated.</p></div></li>
        <li><i>03</i><div><h3>AI generation</h3><p>Scenes created with AI video tools, then picked and refined by a human editor.</p></div></li>
        <li><i>04</i><div><h3>Edit and sound</h3><p>Cuts, colour, music, captions and your logo and end card.</p></div></li>
        <li><i>05</i><div><h3>Delivery</h3><p>Exported for each place it will run.</p><p class="adx__fmt"><span>9:16 Reels, Shorts</span><span>1:1 Feed</span><span>16:9 Web</span></p></div></li>
      </ol>
    </div>
    <p class="ads__cta reveal"><a class="btn btn--lg" href="https://calendly.com/autoofy/30min" target="_blank" rel="noopener">Plan a promo for your brand</a></p>
  </div>
</section>

<!-- PROCESS -->
<section class="section" id="process">
  <div class="container split">
    <header class="split__head reveal">
      <h2>How a pilot goes</h2>
      <p>No long proposals and no jargon. Timelines are indicative and depend on data access, camera readiness and POS integration.</p>
    </header>
    <ol class="steps split__body">
      <li class="reveal"><span class="steps__when">Weeks 1–3</span><div><h3>Discover</h3><p>We audit your data, cameras and systems, choose the first use case, and agree the baseline and the success measures in writing.</p></div></li>
      <li class="reveal"><span class="steps__when">Next 8–12 weeks</span><div><h3>Pilot</h3><p>One or two modules in one or two stores. Staff feedback tunes thresholds and rules every week, and you see the numbers as they come in.</p></div></li>
      <li class="reveal"><span class="steps__when">Store by store</span><div><h3>Roll out</h3><p>Standard edge installation, dashboards and staff training, in waves, using what the pilot proved.</p></div></li>
      <li class="reveal"><span class="steps__when">Ongoing</span><div><h3>Operate</h3><p>Monitoring, model retraining, new modules, and a regular review of value against the baseline.</p></div></li>
    </ol>
  </div>
</section>

<!-- COMMERCIAL -->
<section class="section section--grey" id="pricing">
  <div class="container split">
    <header class="split__head reveal">
      <h2>How we work with you</h2>
      <p>Pricing depends on the number of stores, cameras, lanes and modules. We quote after discovery, so the numbers match your actual estate.</p>
    </header>
    <ul class="incl split__body reveal">
      <li><h3>One-time implementation</h3><p>Discovery, data and camera audit, integration with POS, ERP, CCTV and inventory, edge unit setup, model tuning on your range and stores, dashboards, and staff training.</p></li>
      <li><h3>Recurring subscription</h3><p>Platform access per store, camera or lane depending on the module, model monitoring and retraining, support with an agreed response time, and onboarding of new stores and modules.</p></li>
      <li><h3>Ways to start</h3><p>A pilot in one or two stores, a single module you grow from, a managed service where we operate the system, or a partner arrangement for POS vendors and CCTV integrators.</p></li>
      <li><h3>Who it is for</h3><p>Supermarket chains, hypermarkets, regional grocery groups, convenience and franchise operators, and cash-and-carry. Usually decided by the owner or CEO, the operations director, the head of IT and the CFO together.</p></li>
    </ul>
  </div>
</section>

<!-- HONEST -->
<section class="section" id="honest">
  <div class="container split">
    <header class="split__head reveal">
      <h2>What AI can realistically do</h2>
      <p>Everything here uses established techniques: computer vision, forecasting and optimisation. We tell you what to expect before you buy.</p>
    </header>
    <ul class="incl split__body reveal">
      <li><h3>It flags, people decide</h3><p>The systems point staff to the few things that need attention. They do not replace your staff or your security team.</p></li>
      <li><h3>Accuracy is measured, not promised</h3><p>Every model has errors. We show you the error rate in the pilot and improve it with your staff’s feedback.</p></li>
      <li><h3>No savings number before we see your data</h3><p>Value is judged against a baseline you approve, using your own measures.</p></li>
      <li><h3>Privacy by design</h3><p>Video is processed in the store, access is role-based, and facial recognition or customer profiling is not part of the default design.</p></li>
    </ul>
  </div>
</section>

<!-- TIME ZONES -->
<section class="section section--grey" id="timezones">
  <div class="container split">
    <header class="split__head reveal">
      <h2>Working across time zones</h2>
      <p>Tripura is 10½ hours ahead of New York in winter and 13½ ahead of California. In practice, our evening is your morning. We take calls at your 7 AM to noon, and your updates are waiting when you wake up.</p>
    </header>
    <div class="split__body reveal">
      <ul class="clocks" id="clocks" aria-label="Current local times">
        <li><span>Tripura, India</span><b data-tz="Asia/Kolkata">--:--</b></li>
        <li><span>New York</span><b data-tz="America/New_York">--:--</b></li>
        <li><span>Chicago</span><b data-tz="America/Chicago">--:--</b></li>
        <li><span>Los Angeles</span><b data-tz="America/Los_Angeles">--:--</b></li>
        <li><span>London</span><b data-tz="Europe/London">--:--</b></li>
      </ul>
      <p class="clocks__note">Local times right now. You pick your own time zone when you book.</p>
    </div>
  </div>
</section>

<!-- FAQ -->
<section class="section" id="faq">
  <div class="container split">
    <header class="split__head reveal">
      <h2>Questions people ask</h2>
    </header>
    <div class="split__body faq">
${faq}
    </div>
  </div>
</section>

<!-- BOOK -->
<section class="section section--dark" id="book">
  <div class="container">
    <header class="book__head reveal">
      <h2>Book a free 30-minute call</h2>
      <p>Tell us about your stores and systems. We’ll come prepared with which solution is worth piloting first, a rough timeline and what we would need from you. Choose any time that works for you.</p>
    </header>
    <div class="cal reveal" id="calFrame">
      <div class="calendly-inline-widget" data-url="https://calendly.com/autoofy/30min?hide_gdpr_banner=1&amp;primary_color=0071e3" style="min-width:300px;height:760px"></div>
      <div class="cal__fallback">
        <p>The calendar didn’t load. You can book on Calendly directly.</p>
        <a class="btn btn--lg" href="${CAL}" target="_blank" rel="noopener">Open booking page</a>
      </div>
    </div>
    <div class="reach reveal">
      <div><span>Email</span><a href="mailto:info@autofyy.online">info@autofyy.online</a></div>
      <div><span>Phone and WhatsApp</span><a href="tel:+919366065001">+91 93660 65001</a></div>
      <div><span>Studio</span><p>Tripura, India<br><small>It’s <b id="nowTripura">--:--</b> there right now</small></p></div>
      <a class="wa" href="https://wa.me/919366065001?text=Hi%20Autofy%2C%20I%27d%20like%20to%20talk%20about%20AI%20for%20my%20stores." target="_blank" rel="noopener">Message us on WhatsApp</a>
    </div>
  </div>
</section>
</main>
` + bottomHome;
}
function ENTI(i) { return ENT_ICONS[i]; }
const ENT_ICONS = ENT_ICONS_LOAD();
function ENT_ICONS_LOAD() { return JSON.parse(fs.readFileSync(path.join(__dirname, 'entIcons.json'), 'utf8')); }

function solution(s, i) {
  const others = S.filter(x => x.slug !== s.slug), rel = [S[(i + 1) % 10], S[(i + 2) % 10], S[(i + 3) % 10]];
  const incl = a => `<ul class="incl">${a.map(x => `<li><p>${esc(x)}</p></li>`).join('')}</ul>`;
  const tags = a => `<ul class="tagrow">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const steps = s.how.map((h, k) => `<li><span class="steps__when">Step ${k + 1}</span><div><p>${esc(h)}</p></div></li>`).join('');
  const desc = `${s.short} ${s.problem.split('. ')[0]}.`.slice(0, 300);
  const ld = [{ '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.title, description: s.short, provider: { '@type': 'Organization', name: 'Autofy', url: SITE + '/' }, audience: { '@type': 'BusinessAudience', audienceType: 'Retailers, supermarkets and grocery chains' }, url: `${SITE}/solutions/${s.slug}` },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Autofy', '/'], ['Solutions', '/#services'], [s.name, `/solutions/${s.slug}`]].map((x, k) => ({ '@type': 'ListItem', position: k + 1, name: x[0], item: SITE + x[1] })) }];
  return head({ title: `${s.title.charAt(0).toUpperCase() + s.title.slice(1)} | Autofy`, desc, path: `/solutions/${s.slug}`, og: `${SITE}/assets/3d/posters/${s.slug}.webp`, ld, preload: `<link rel="preload" as="image" href="/assets/3d/posters/${s.slug}.webp" fetchpriority="high">` }) + top + `
<main id="main">
<article>
<section class="phero phero--stage"><div class="container phero__row"><div>
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><i aria-hidden="true">/</i><a href="/#services">Solutions</a><i aria-hidden="true">/</i><span aria-current="page">${esc(s.name)}</span></nav>
<h1>${esc(s.name)}</h1><p class="phero__lede">${esc(s.short)}</p>
<div class="phero__actions"><a class="btn btn--lg" href="${CAL}" target="_blank" rel="noopener">Discuss this for your stores</a><a class="link" href="#how">How it works ↓</a></div>
</div>${stage(s.mode, s.variant, `/assets/3d/posters/${s.slug}.webp`, s.name + ' 3D concept', CHIPS[s.slug], true)}</div></section>

<section class="xs xs--lead"><div class="container xs__lead">
  <div><p class="eyebrow"><b>01</b> The problem</p><p class="xs__big">${esc(s.problem)}</p></div>
  <aside class="xs__facts" aria-label="At a glance">
    <div><h3>Who benefits</h3><ul>${s.buyers.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div><h3>Connects to</h3><ul>${s.integrates.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
  </aside>
</div></section>

<section class="xs"><div class="container">
  <p class="eyebrow"><b>02</b> What Autofy provides</p>
  <div class="xgrid">${s.tech.map((x, k) => `<div class="xcell"><i>${pad(k + 1)}</i><p>${esc(x)}</p></div>`).join('')}</div>
</div></section>

<section class="xs xs--dark" id="how"><div class="container">
  <p class="eyebrow"><b>03</b> How it works</p>
  <ol class="xflow">${s.how.map((h, k) => `<li><i>${pad(k + 1)}</i><p>${esc(h)}</p></li>`).join('')}</ol>
</div></section>

<section class="xs"><div class="container xs__two">
  <div><p class="eyebrow"><b>04</b> How it helps the business</p><ul class="xlist">${s.helps.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="xbox"><h3>Where the value comes from</h3>${tags(s.drivers)}<p class="xbox__m"><b>How we measure it.</b> ${esc(s.measure)} We agree the baseline with you before the pilot starts, so there is no argument afterwards about what changed.</p></div>
</div></section>

<section class="xs xs--tight"><div class="container"><div class="xreal"><p class="eyebrow"><b>05</b> What is realistic</p><p>${esc(s.realistic)}</p></div></div></section>

<section class="xs xs--grey"><div class="container">
  <p class="eyebrow"><b>06</b> Related solutions</p>
  <div class="related">${rel.map(r => `<a href="/solutions/${r.slug}"><b>${esc(r.name)}</b><span>${esc(r.short)}</span></a>`).join('')}</div>
</div></section>
<section class="cta"><div class="container"><h2>Is this worth piloting in your stores?</h2><p>A free 30-minute call. We will look at your systems, estimate what a pilot would involve, and tell you honestly if this is not the right first step.</p><div class="cta__btns"><a class="btn btn--lg" href="${CAL}" target="_blank" rel="noopener">Book a free call</a><a class="btn btn--lg btn--ghost-d" href="mailto:info@autofyy.online?subject=${encodeURIComponent(s.name)}">info@autofyy.online</a></div></div></section>
</article>
</main>
` + bottomPage;
}

const EYE = { experience: 'Track record', countries: 'Reach', services: 'Solutions', enterprise: 'Platform', integrations: 'Integration', work: 'Products', ads: 'Video promos', process: 'Approach', pricing: 'Commercial model', honest: 'Realistic scope', timezones: 'Delivery', faq: 'FAQ', book: 'Contact' };
function eyebrows(html) {
  let n = 0;
  return html.replace(/(<section[^>]*id="(\w+)"[^>]*>[\s\S]*?)(<h2)/g, (m, a, id, h) => EYE[id] ? (n++, a + `<p class="eyebrow"><b>${String(n).padStart(2, '0')}</b> ${EYE[id]}</p>` + h) : m);
}
fs.writeFileSync(path.join(ROOT, 'index.html'), eyebrows(home()));
fs.mkdirSync(path.join(ROOT, 'solutions'), { recursive: true });
S.forEach((s, i) => fs.writeFileSync(path.join(ROOT, 'solutions', s.slug + '.html'), solution(s, i)));
console.log('built home + ' + S.length + ' solution pages');
