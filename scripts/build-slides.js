#!/usr/bin/env node
/*
 * Sinh lưới mẫu + JSON-LD cho slide-cuoi.html từ assets/data/slides.json
 * (slides.json do templexa-ops/scripts/slide/import-agy.js sinh).
 *   node scripts/build-slides.js     (npm run build:slides)
 * Vùng được ghi đè: <!-- SLIDES-GRID:START/END -->, <!-- SLIDES-LD:START/END -->, <!-- SLIDES-N -->n<!-- /SLIDES-N -->
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PAGE = path.join(ROOT, 'slide-cuoi.html');
const SITE = 'https://templexa.vn/';
const { groups, items } = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/slides.json'), 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';

// Cưới trước, rồi sinh nhật bé, sinh nhật người lớn; trong nhóm giữ thứ tự selection
const rank = (it) => (it.kind === 'wedding' ? 0 : it.group === 'be' ? 1 : 2);
const list = items.filter((it) => fs.existsSync(path.join(ROOT, it.cover))).sort((a, b) => rank(a) - rank(b));
const missing = items.length - list.length;
if (missing) console.warn('⚠ ' + missing + ' mẫu chưa có ảnh cover — bỏ khỏi lưới (chạy templexa-ops/scripts/slide/shoot.js)');

const cards = list.map((it, i) => {
  const eager = i < 6 ? ' loading="eager"' : ' loading="lazy"';
  const label = it.kind === 'wedding' ? 'Slide cưới' : 'Slide sinh nhật';
  return `<article class="sl-card" data-kind="${it.kind}" data-group="${it.group}" data-slug="${it.slug}">
    <button type="button" class="sl-card-media" data-open aria-label="Xem slide ${esc(it.name)}">
        <img class="sl-img-cover" src="${it.cover}" alt="${esc(label + ' ' + it.name)}" width="960" height="540"${eager} decoding="async">
        <img class="sl-img-photo" src="${it.photo}" alt="" width="960" height="540" loading="lazy" decoding="async">
        <span class="sl-play">${PLAY}</span>
    </button>
    <div class="sl-card-body">
        <span class="sl-tag">${esc(groups[it.group] || label)}</span>
        <h3><a href="${it.url}" target="_blank" rel="noopener" data-open>${esc(it.name)}</a></h3>
        <p>${esc(it.desc)}</p>
    </div>
</article>`;
}).join('\n');

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'CollectionPage', '@id': SITE + 'slide-cuoi', url: SITE + 'slide-cuoi', name: 'Slide & Video ảnh cưới, sinh nhật', inLanguage: 'vi-VN',
      isPartOf: { '@type': 'WebSite', name: 'Templexa', url: SITE }, mainEntity: { '@id': SITE + 'slide-cuoi#list' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Slide & Video', item: SITE + 'slide-cuoi' }] },
    { '@type': 'ItemList', '@id': SITE + 'slide-cuoi#list', numberOfItems: list.length,
      itemListElement: list.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: (it.kind === 'wedding' ? 'Slide cưới ' : 'Slide sinh nhật ') + it.name,
        url: SITE + it.url, image: SITE + it.cover })) },
  ],
};

let html = fs.readFileSync(PAGE, 'utf8');
const put = (name, body) => {
  const re = new RegExp(`(<!-- ${name}:START -->)[\\s\\S]*?(<!-- ${name}:END -->)`);
  if (!re.test(html)) throw new Error('thiếu marker ' + name);
  html = html.replace(re, `$1\n${body}\n$2`);
};
put('SLIDES-GRID', cards);
put('SLIDES-LD', '    <script type="application/ld+json">\n' + JSON.stringify(ld, null, 1) + '\n    </script>');
html = html.replace(/<!-- SLIDES-N -->\d+<!-- \/SLIDES-N -->/g, `<!-- SLIDES-N -->${list.length}<!-- /SLIDES-N -->`);
html = html.replace(/(<title>[^<]*— )\d+( Mẫu)/, `$1${list.length}$2`);
fs.writeFileSync(PAGE, html);
console.log('slide-cuoi.html: ' + list.length + ' mẫu');
