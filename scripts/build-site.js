#!/usr/bin/env node
// Builds the deep-tech home page (index.html) and the ten solution pages (solutions/*.html)
// from content/solutions.js and scripts/partials. No dependencies. Run: node scripts/build-site.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const S = require('../content/solutions.js');
const SITE = 'https://www.autofyy.online';
const top = fs.readFileSync(path.join(__dirname, 'partials/top.html'), 'utf8');
const bottom = fs.readFileSync(path.join(__dirname, 'partials/bottom.html'), 'utf8');
const CAL = 'https://calendly.com/autoofy/30min';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const raw = s => String(s);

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
  cube: 'M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9',
  pos: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6',
  erp: 'M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3Zm8 0v5c0 1.7-3.6 3-8 3s-8-1.3-8-3V8m16 5v5c0 1.7-3.6 3-8 3s-8-1.3-8-3v-5',
  cctv: 'M3 8.5 15 5l1.6 5.2L4.6 13.7 3 8.5Zm13 1.5 5-1.5v5l-4.3 1.3M9.5 14.5 11 19h3m-3 0H8',
  sensor: 'M12 12.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM8 16a5.7 5.7 0 0 1 0-8m8 0a5.7 5.7 0 0 1 0 8M5 19a9.5 9.5 0 0 1 0-14m14 0a9.5 9.5 0 0 1 0 14',
  edge: 'M4 7h16v9H4zM8 20h8M12 16v4', cloud: 'M7 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .5 9H7Z',
  bell: 'M12 4a5 5 0 0 0-5 5v3l-1.5 3h13L17 12V9a5 5 0 0 0-5-5Zm-2 14a2 2 0 0 0 4 0', dash: 'M4 4h16v16H4zM8 16v-4m4 4V8m4 8v-6',
  tag: 'M3 12.5 11.5 4H20v8.5L11.5 21 3 12.5Zm13-5.5h.01', truck: 'M3 6h11v9H3zM14 9h4l3 3v3h-7M7 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', store: 'M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6', db: 'M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3Zm8 0v8c0 1.7-3.6 3-8 3s-8-1.3-8-3V8'
};
const ic = n => `<span class="d-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg></span>`;
const pad = n => String(n).padStart(2, '0');
const jsonld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

function head({ title, desc, path: p, og, ld = [], preload = '' }) {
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
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/styles.css?v=34">
<link rel="stylesheet" href="/css/dt.css?v=7">
<script>document.documentElement.classList.add('js')</script>
${preload}
${ld.map(jsonld).join('\n')}
</head>
<body class="dt">
`;
}
const foot = '<script src="/js/page.js" defer></script>\n<script src="/js/dt.js" defer></script>\n';
// the bottom partial ends with page.js + </body></html>; add dt.js before it
const bottomX = bottom.replace('<script src="/js/page.js" defer></script>', foot.trim());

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
const stage = (mode, variant, poster, label, chips) => `<figure class="d-stage" data-stage data-mode="${mode}" data-variant="${variant}" aria-label="${esc(label)}">
  <img class="d-stage__poster" src="${poster}" width="1200" height="800" alt="3D render: ${esc(label)}" fetchpriority="high" decoding="async">
  ${chips.map((c, i) => `<span class="d-chip d-chip--${c[1] || 'a'}${i > 1 ? ' d-chip--hide-m' : ''}" data-anchor="${c[0]}"><b>${esc(c[2])}</b></span>`).join('')}
  <figcaption class="d-stage__tag">Live 3D model · concept data</figcaption>
</figure>`;

/* ---------------- home ---------------- */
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
const WHY = [['store', 'Retail-first engineering', 'We build for supermarket problems such as shrink, availability, expiry and energy, not generic AI demos.'],
  ['network', 'Works with what you have', 'We read your existing CCTV, POS, ERP and inventory data. No rip-and-replace programme.'],
  ['chart', 'Pilot first, judged by your numbers', 'We start in one or two stores against a baseline you approve. As a focused team we take on a small number of pilots at a time.'],
  ['lock', 'Privacy by design', 'Video is processed in the store, access is role-based, and facial recognition is not part of the default design.'],
  ['cube', 'Engineers who ship and run software', 'We run our own live products, so we design for monitoring, updates and support, not only for the demo.']];

function home() {
  const sols = S.map((s, i) => `<a class="d-sol d-rv" href="/solutions/${s.slug}"><div class="d-sol__img"><img src="/assets/3d/posters/${s.slug}.webp" width="1200" height="800" alt="3D model for ${esc(s.name)}" loading="lazy" decoding="async"><span class="d-sol__n">${pad(s.n)}</span></div><div class="d-sol__b">${ic(s.icon)}<h3>${esc(s.name)}</h3><p>${esc(s.short)}</p><span class="d-sol__go">See how it works</span></div></a>`).join('\n');
  const leak = [['shield', 'Shrink and billing errors', 'Theft, scan avoidance and refund abuse take margin that never shows up as a single big loss.'], ['boxes', 'Stock-outs and overstock', 'Empty shelves lose sales today. Excess stock locks up cash and becomes waste tomorrow.'], ['leaf', 'Expiry and food waste', 'Fresh stock is discounted too late or thrown away before anyone acts.'], ['bolt', 'Energy and labour', 'Refrigeration faults, manual checks and slow queues add running cost every day.']]
    .map(c => `<div class="d-card d-leak d-rv">${ic(c[0])}<h3>${c[1]}</h3><p>${c[2]}</p></div>`).join('');
  const ints = [['pos', 'POS and self-checkout', 'Transactions, voids, refunds and item lines for billing checks and sales data.', ['API', 'Database read', 'Scheduled export']], ['erp', 'ERP and purchasing', 'Products, suppliers, purchase orders and goods receipts for ordering and procurement.', ['SAP', 'Oracle', 'Odoo', 'Tally', 'Custom']], ['cctv', 'CCTV and video systems', 'Live streams from IP cameras and your NVR or video management system.', ['ONVIF', 'RTSP', 'NVR / VMS']], ['boxes', 'Inventory and warehouse', 'Stock levels, batches, expiry dates and transfers between warehouse and stores.', ['WMS', 'Batch data', 'Stock counts']], ['sensor', 'Energy and building systems', 'Meters, temperature sensors and refrigeration controllers.', ['Modbus', 'MQTT', 'BMS / SCADA']], ['bell', 'People and tools', 'Alerts and tasks where your team already works.', ['WhatsApp', 'SMS', 'Email', 'Handhelds', 'Power BI']]]
    .map(c => `<div class="d-card d-rv">${ic(c[0])}<h3>${c[1]}</h3><p>${c[2]}</p><div class="d-tags">${c[3].map(t => `<span>${t}</span>`).join('')}</div></div>`).join('');
  const steps = [['Discover', 'We audit your data, cameras and systems, choose the first use case and agree the baseline and success measures.', '2 to 3 weeks'], ['Pilot', 'One or two modules in one or two stores. Staff feedback tunes thresholds and rules every week.', '8 to 12 weeks'], ['Roll out', 'Standard edge installation, dashboards and training, store by store in waves.', 'Per store wave'], ['Operate', 'Monitoring, model retraining, new modules and a regular value review against the baseline.', 'Ongoing']]
    .map(s => `<div class="d-step d-rv"><h3>${s[0]}</h3><p>${s[1]}</p><span class="d-time">${s[2]}</span></div>`).join('');
  const models = [['Pilot to rollout', 'The default path. Prove one use case in one or two stores, then expand with a fixed plan.'], ['Modular platform', 'Start with one solution and add others on the same data and edge platform.'], ['Managed service', 'We operate the system. Your team receives alerts, tasks and monthly reports.'], ['Partner or white-label', 'For POS vendors, CCTV integrators and retail consultants who want AI modules in their own offer.']]
    .map(m => `<div class="d-card d-rv"><h3>${m[0]}</h3><p>${m[1]}</p></div>`).join('');
  const faq = FAQ.map(f => `<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('');
  const why = WHY.map(w => `<div class="d-card d-rv">${ic(w[0])}<h3>${w[1]}</h3><p>${w[2]}</p></div>`).join('');
  const ld = [
    { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', '@id': SITE + '/#org', name: 'Autofy', url: SITE + '/', logo: SITE + '/assets/favicon.svg', email: 'info@autofyy.online', telephone: '+919366065001', description: 'AI and deep-tech engineering partner for supermarkets and retail: computer vision, forecasting, automation and digital twins.', address: { '@type': 'PostalAddress', addressRegion: 'Tripura', addressCountry: 'IN' }, knowsAbout: ['computer vision', 'retail analytics', 'demand forecasting', 'loss prevention', 'digital twin'] },
      { '@type': 'WebSite', url: SITE + '/', name: 'Autofy', publisher: { '@id': SITE + '/#org' } },
      { '@type': 'ItemList', name: 'Autofy retail AI solutions', itemListElement: S.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/solutions/${s.slug}`, name: s.name })) }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) }
  ];
  return head({ title: 'Autofy | AI & Deep-Tech Engineering for Retail', desc: 'Autofy builds computer-vision, forecasting and automation systems for supermarkets and grocery chains: loss prevention, smart shelves, inventory, expiry, energy and digital twins.', path: '/', ld, preload: '<link rel="preload" as="image" href="/assets/3d/posters/hero.webp" fetchpriority="high">' }) + top + `
<main id="main">
<section class="d-hero">
  <div class="container d-hero__in">
    <div class="d-hero__txt">
      <p class="d-eyebrow"><i></i>AI &amp; deep-tech engineering for retail</p>
      <h1>Deep-tech AI that <em>sees, predicts</em> and protects.</h1>
      <p class="d-lede">Autofy is an AI engineering partner for retail. We turn the cameras, POS and ERP you already run into systems that cut losses, reduce waste and automate daily operations.</p>
      <div class="d-actions"><a class="btn btn--lg" href="${CAL}" target="_blank" rel="noopener">Book a discovery call</a><a class="btn btn--lg btn--ghost" href="#solutions">Explore the 10 solutions</a></div>
      <ul class="d-proof"><li>Runs on your existing CCTV, POS and ERP</li><li>Video stays in the store by default</li><li>Pilot first, measured against your own baseline</li></ul>
    </div>
    ${stage('twin', 'twin', '/assets/3d/posters/hero.webp', 'Digital twin of a supermarket with cameras, shelves and customers', CHIPS['supermarket-digital-twin'])}
  </div>
</section>

<section class="d-sec d-sec--alt" id="problem"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">The problem</p><h2>Supermarket margins are thin, so small leaks add up.</h2><p>Most losses are not dramatic. They are many small events across many stores: a missed scan, an empty facing, a batch discounted a day too late, a freezer running hot overnight. People cannot watch all of it. Software can.</p></div>
  <div class="d-grid">${leak}</div>
</div></section>

<section class="d-sec" id="solutions"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">Ten solutions</p><h2>One platform, ten ways to protect margin.</h2><p>Start with the problem that costs you the most. Each module runs on the same data and edge platform, so the next one is faster to add.</p></div>
  <div class="d-sols">${sols}</div>
</div></section>

<section class="d-sec d-sec--dark" id="platform"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">The platform</p><h2>From your systems to a decision, without replacing them.</h2><p>Data comes from the systems you already own. Video is analysed on a unit in the store. The results reach your people as alerts, tasks and dashboards.</p></div>
  <div class="d-arch d-rv">
    <div class="d-col"><p class="d-col__h">Your systems</p>
      <div class="d-node">${ic('cctv')}<span>CCTV cameras<small>Live video, on site</small></span></div>
      <div class="d-node">${ic('pos')}<span>POS and checkout<small>Sales, voids, refunds</small></span></div>
      <div class="d-node">${ic('erp')}<span>ERP and purchasing<small>Products, suppliers, orders</small></span></div>
      <div class="d-node">${ic('boxes')}<span>Inventory and warehouse<small>Stock, batches, expiry</small></span></div>
      <div class="d-node">${ic('sensor')}<span>Meters and sensors<small>Energy and temperature</small></span></div>
    </div>
    <div class="d-flow" aria-hidden="true"></div><div class="d-link" aria-hidden="true"></div>
    <div class="d-core"><p class="d-col__h">Autofy platform</p><h3>Edge AI in the store, analytics in the cloud</h3>
      <ul><li>Computer vision runs on an on-site unit, so video stays in the store</li><li>Forecasting, anomaly and optimisation models use your own history</li><li>Rules and thresholds tuned per store with staff feedback</li><li>Role-based access, audit trail and monitoring</li></ul></div>
    <div class="d-flow" aria-hidden="true"></div><div class="d-link" aria-hidden="true"></div>
    <div class="d-col"><p class="d-col__h">What your team gets</p>
      <div class="d-node">${ic('bell')}<span>Alerts with clips<small>Phone, WhatsApp or screen</small></span></div>
      <div class="d-node">${ic('dash')}<span>Dashboards<small>Per store and across stores</small></span></div>
      <div class="d-node">${ic('truck')}<span>Purchase suggestions<small>Buyers approve each one</small></span></div>
      <div class="d-node">${ic('tag')}<span>Markdown suggestions<small>Within your margin rules</small></span></div>
      <div class="d-node">${ic('bolt')}<span>Energy actions<small>Reviewed before applied</small></span></div>
    </div>
  </div>
</div></section>

<section class="d-sec d-sec--tint" id="integrations"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">Integrations</p><h2>Built to fit around your existing systems.</h2><p>We are vendor-neutral. The right integration path depends on the systems in each store, and we confirm it during discovery before we give you a timeline.</p></div>
  <div class="d-int">${ints}</div>
  <p class="d-note d-rv">Start read-only. We first read data from your systems and only write back, for example a purchase suggestion or a task, once you have reviewed the results.</p>
</div></section>

<section class="d-sec" id="approach"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">Implementation</p><h2>A pilot you can judge on your own numbers.</h2><p>Timelines are indicative and depend on data access, camera readiness and POS integration.</p></div>
  <div class="d-steps">${steps}</div>
  <h3 class="d-rv" style="margin-top:12px">Ways to work together</h3>
  <div class="d-models">${models}</div>
</div></section>

<section class="d-sec d-sec--alt" id="commercial"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">Commercial model</p><h2>One-time setup, then a predictable subscription.</h2><p>Pricing depends on the number of stores, cameras, lanes and modules. We quote after discovery, so the numbers match your actual estate.</p></div>
  <div class="d-biz">
    <div class="d-card d-rv"><h3>${ic('cube')}One-time implementation</h3><ul><li>Discovery, data and camera audit</li><li>Integration with POS, ERP, CCTV and inventory</li><li>Edge unit specification and installation support</li><li>Model training and tuning on your range and stores</li><li>Dashboards, alert rules and staff training</li></ul></div>
    <div class="d-card d-rv"><h3>${ic('cloud')}Recurring subscription</h3><ul><li>Platform access per store, camera or lane, depending on the module</li><li>Model monitoring and scheduled retraining</li><li>Support with an agreed response time</li><li>Edge and cloud management, updates and security patches</li><li>New modules and onboarding of new stores</li></ul></div>
  </div>
</div></section>

<section class="d-sec d-sec--tint" id="who"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">Who it is for</p><h2>Built for retail operators and the teams who run them.</h2></div>
  <div class="d-who">
    <div class="d-card d-rv"><h3>Customers</h3><div class="d-tags"><span>Supermarket chains</span><span>Hypermarkets</span><span>Regional grocery groups</span><span>Convenience and franchise operators</span><span>Cash-and-carry and wholesale</span><span>POS vendors and CCTV integrators (as partners)</span></div></div>
    <div class="d-card d-rv"><h3>Who makes the decision</h3><div class="d-tags"><span>Owner or CEO: margin</span><span>CTO or head of IT: integration and security</span><span>Operations director: daily execution</span><span>CFO: measurable payback</span><span>Head of loss prevention</span></div></div>
  </div>
</div></section>

<section class="d-sec" id="why"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">Why Autofy</p><h2>A deep-tech partner, not an agency with an AI page.</h2></div>
  <div class="d-pill">${why}</div>
</div></section>

<section class="d-sec d-sec--alt" id="honest"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">Straight talk</p><h2>What AI can realistically do in a supermarket.</h2><p>Everything on this site uses established techniques: computer vision, forecasting and optimisation. We tell you what to expect before you buy.</p></div>
  <div class="d-honest">
    <div class="d-card yes d-rv"><h3>What we build</h3><ul><li>Systems that flag events for a person to review</li><li>Forecasts and suggestions that buyers and managers approve</li><li>Measured results against a baseline you agree in advance</li><li>Video processed in your store, with role-based access</li></ul></div>
    <div class="d-card no d-rv"><h3>What we do not promise</h3><ul><li>Perfect accuracy. Every model has errors, and we show you the error rate</li><li>Replacing your staff or your security team</li><li>A savings percentage before we have seen your data</li><li>Facial recognition or customer profiling by default</li></ul></div>
  </div>
</div></section>

<section class="d-sec d-sec--tint" id="products"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">We ship software</p><h2>Products we build and run ourselves.</h2></div>
  <div class="d-prod">
    <div class="d-card d-rv"><a href="/billket"><b>Billket</b><p>GST billing and inventory for small retailers, live on Google Play. Built and operated by Autofy.</p><span>Read more →</span></a></div>
    <div class="d-card d-rv"><a href="https://chatishai.com" target="_blank" rel="noopener"><b>Chatish AI</b><p>An AI support agent for websites that learns your content and hands over to a human when needed.</p><span>chatishai.com ↗</span></a></div>
  </div>
</div></section>

<section class="d-sec" id="faq"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">Questions</p><h2>What retail leaders ask us first.</h2></div>
  <div class="d-faq d-rv">${faq}</div>
</div></section>

<section class="d-sec d-sec--alt" id="book"><div class="container">
  <div class="d-cta d-rv"><p class="d-eyebrow">Next step</p><h2>Start with a free discovery call.</h2><p>Tell us about your stores. We will tell you which of the ten solutions is worth piloting first, and which are not worth your money yet.</p>
    <div class="d-actions"><a class="btn btn--lg" href="${CAL}" target="_blank" rel="noopener">Book a 30-minute call</a><a class="btn btn--lg btn--ghost" href="https://wa.me/919366065001?text=Hi%20Autofy%2C%20I%27d%20like%20to%20discuss%20AI%20for%20my%20stores." target="_blank" rel="noopener">Message on WhatsApp</a></div>
    <div class="d-contact"><div><small>Email</small><a href="mailto:info@autofyy.online">info@autofyy.online</a></div><div><small>Phone and WhatsApp</small><a href="tel:+919366065001">+91 93660 65001</a></div><div><small>Studio</small><span style="color:var(--d-head);font-weight:600">Tripura, India</span></div></div>
  </div>
</div></section>
</main>
` + bottomX;
}

/* ---------------- solution pages ---------------- */
function solution(s, i) {
  const prev = S[(i + S.length - 1) % S.length], next = S[(i + 1) % S.length];
  const list = a => `<ul class="d-list">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const steps = s.how.map(h => `<div class="d-step d-rv"><p style="margin-top:0;padding-top:9px;color:var(--d-soft);font-size:17px;line-height:1.45">${esc(h)}</p></div>`).join('');
  const desc = `${s.short} ${s.problem.split('. ')[0]}.`.slice(0, 300);
  const ld = [{ '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.title, description: s.short, provider: { '@type': 'Organization', name: 'Autofy', url: SITE + '/' }, audience: { '@type': 'BusinessAudience', audienceType: 'Supermarkets, grocery chains and retailers' }, url: `${SITE}/solutions/${s.slug}` },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Autofy', '/'], ['Solutions', '/#solutions'], [s.name, `/solutions/${s.slug}`]].map((x, k) => ({ '@type': 'ListItem', position: k + 1, name: x[0], item: SITE + x[1] })) }];
  return head({ title: `${s.title.charAt(0).toUpperCase() + s.title.slice(1)} | Autofy`, desc, path: `/solutions/${s.slug}`, og: `${SITE}/assets/3d/posters/${s.slug}.webp`, ld, preload: `<link rel="preload" as="image" href="/assets/3d/posters/${s.slug}.webp" fetchpriority="high">` }) + top + `
<main id="main">
<section class="d-hero">
  <div class="container d-hero__in">
    <div class="d-hero__txt">
      <p class="d-crumb"><a href="/">Autofy</a> / <a href="/#solutions">Solutions</a> / ${pad(s.n)}</p>
      <p class="d-eyebrow"><i></i>Solution ${pad(s.n)} of 10</p>
      <h1>${esc(s.name)}</h1>
      <p class="d-lede">${esc(s.short)}</p>
      <div class="d-actions"><a class="btn btn--lg" href="${CAL}" target="_blank" rel="noopener">Discuss this for your stores</a><a class="btn btn--lg btn--ghost" href="#how">How it works</a></div>
    </div>
    ${stage(s.mode, s.variant, `/assets/3d/posters/${s.slug}.webp`, s.name + ' 3D concept', CHIPS[s.slug])}
  </div>
  <div class="container"><div class="d-facts d-rv"><div><small>Best for</small><p>${esc(s.buyers.slice(0, 2).join(' · '))}</p></div><div><small>Connects to</small><p>${esc(s.integrates.slice(0, 3).join(' · '))}</p></div><div><small>How we prove it</small><p>${esc(s.measure.split(',')[0].replace(/^./, c => c.toUpperCase()))}</p></div></div></div>
</section>

<section class="d-sec"><div class="container"><p class="d-eyebrow">The problem</p><p class="d-prob d-rv">${esc(s.problem)}</p></div></section>

<section class="d-sec d-sec--alt"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">What Autofy provides</p><h2>The technology behind it.</h2></div>
  <div class="d-two"><div class="d-rv">${list(s.tech.slice(0, Math.ceil(s.tech.length / 2)))}</div><div class="d-rv">${list(s.tech.slice(Math.ceil(s.tech.length / 2)))}</div></div>
</div></section>

<section class="d-sec" id="how"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">How it works</p><h2>From camera or data feed to a decision.</h2></div>
  <div class="d-steps d-steps--v" style="grid-template-columns:1fr;max-width:46rem">${steps}</div>
</div></section>

<section class="d-sec d-sec--alt"><div class="container">
  <div class="d-head d-rv"><p class="d-eyebrow">What it means for the supermarket</p><h2>How it helps day to day.</h2></div>
  <div class="d-two"><div class="d-rv">${list(s.helps.slice(0, 2))}</div><div class="d-rv">${list(s.helps.slice(2))}</div></div>
  <div class="d-head d-rv" style="margin-top:56px"><p class="d-eyebrow">Where the value comes from</p></div>
  <div class="d-tags d-rv" style="margin-top:0">${s.drivers.map(d => `<span style="font-size:14px;padding:10px 14px">${esc(d)}</span>`).join('')}</div>
  <p class="d-measure d-rv"><b>How we measure it.</b> ${esc(s.measure)} We agree the baseline with you before the pilot starts, so there is no argument afterwards about what changed.</p>
</div></section>

<section class="d-sec"><div class="container">
  <div class="d-two">
    <div class="d-rv"><p class="d-eyebrow">Who benefits</p><div class="d-tags">${s.buyers.map(b => `<span style="font-size:14px;padding:10px 14px">${esc(b)}</span>`).join('')}</div></div>
    <div class="d-rv"><p class="d-eyebrow">Integrates with</p><div class="d-tags">${s.integrates.map(b => `<span style="font-size:14px;padding:10px 14px">${esc(b)}</span>`).join('')}</div></div>
  </div>
  <div class="d-callout d-rv"><h3>What is realistic</h3><p>${esc(s.realistic)}</p></div>
</div></section>

<section class="d-sec d-sec--alt"><div class="container">
  <div class="d-cta d-rv"><p class="d-eyebrow">Next step</p><h2>Is this worth piloting in your stores?</h2><p>Book a 30-minute call. We will look at your systems, estimate what a pilot would involve, and tell you honestly if this is not the right first step.</p>
    <div class="d-actions"><a class="btn btn--lg" href="${CAL}" target="_blank" rel="noopener">Book a discovery call</a><a class="btn btn--lg btn--ghost" href="mailto:info@autofyy.online?subject=${encodeURIComponent(s.name)}">Email us</a></div></div>
  <div class="d-nav"><a href="/solutions/${prev.slug}"><small>← Previous</small>${esc(prev.name)}</a><a href="/solutions/${next.slug}"><small>Next →</small>${esc(next.name)}</a></div>
  <div class="d-all">${S.map(x => `<a href="/solutions/${x.slug}"${x.slug === s.slug ? ' aria-current="page"' : ''}>${pad(x.n)} ${esc(x.name)}</a>`).join('')}</div>
</div></section>
</main>
` + bottomX;
}

fs.writeFileSync(path.join(ROOT, 'index.html'), home());
fs.mkdirSync(path.join(ROOT, 'solutions'), { recursive: true });
S.forEach((s, i) => fs.writeFileSync(path.join(ROOT, 'solutions', s.slug + '.html'), solution(s, i)));
console.log('built home + ' + S.length + ' solution pages');
