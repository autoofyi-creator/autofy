// Tiny Markdown converter (headings, lists, links, images, quotes, bold/italic, code). No dependencies.
const { SITE } = require('./config');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const safeUrl = u => (/^(https?:|\/|#|mailto:)/i.test(u) ? u : '#');
function inline(t) {
  t = esc(t);
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, a, u) => `<img src="${safeUrl(u)}" alt="${a}" loading="lazy" decoding="async">`);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => {
    const ext = /^https?:/.test(u) && !u.startsWith(SITE);
    return `<a href="${safeUrl(u)}"${ext ? ' rel="noopener nofollow" target="_blank"' : ''}>${a}</a>`;
  });
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*]+)\*/g, '$1<em>$2</em>');
  return t;
}
function md(src) {
  const lines = String(src).replace(/\r/g, '').split('\n'); const out = []; const toc = [];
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
module.exports = { md, inline, esc, slugify };
