// Makes the PDFs offered to readers and the brand images, from the content files.
// Needs Playwright with Chromium: `node guide/make-pdfs.js`, then `node build.js`.
//   static/7-cene-leggere.pdf   free guide (content/guide.js)
//   static/feste-leggere.pdf    holiday booklet (content/recipes-feste.js, Italian)
//   static/og.png               image shown when a page is shared
//   brand/*.png                 avatar, covers and logo exports for social networks

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { site, ui } = require('../content/site.js');
const g = require('../content/guide.js');
const feste = require('../content/recipes-feste.js');

const ROOT = path.join(__dirname, '..');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const host = site.url.replace(/^https?:\/\//, '');
const b64 = (f) => fs.readFileSync(path.join(ROOT, f)).toString('base64');
const svg = (f) => fs.readFileSync(path.join(ROOT, 'brand', f), 'utf8').replace(/ width="\d+" height="\d+"/, '');
const fonts = [300, 600, 800]
  .map((w) => `@font-face{font-family:Fraunces;font-weight:${w};src:url(data:font/ttf;base64,${b64(`brand/type/fraunces-${w}.ttf`)}) format('truetype')}`)
  .join('');

const css = `
  ${fonts}
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #2b2420; font: 12pt/1.5 Helvetica, Arial, sans-serif; }
  h1, h2, h3, .day { font-family: Fraunces, Georgia, serif; font-weight: 600; }
  .page { width: 210mm; height: 297mm; padding: 17mm 19mm 22mm; position: relative; page-break-after: always; background: #fbf6ee; overflow: hidden; }
  .page:last-child { page-break-after: auto; }
  footer { position: absolute; left: 19mm; right: 19mm; bottom: 11mm; display: flex; justify-content: space-between; font-size: 9.5pt; color: #6a5d54; border-top: 1px solid #e6dccd; padding-top: 3mm; }
  .cover { background: #a8452a; color: #fff; display: flex; flex-direction: column; justify-content: space-between; padding: 26mm 24mm; }
  .cover svg { width: 70mm; display: block; }
  .cover h1 { font-size: 62pt; line-height: 1.02; margin: 0 0 10mm; }
  .cover p { font-size: 17pt; line-height: 1.4; max-width: 135mm; margin: 0; }
  .cover .tag { font-size: 13pt; border-top: 1px solid rgba(255,255,255,.5); padding-top: 6mm; }
  h2 { font-size: 18pt; line-height: 1.2; margin: 0 0 2.5mm; }
  h3 { font-size: 11.5pt; margin: 0 0 2mm; color: #5f6f3a; }
  p { margin: 0 0 3mm; }
  .rules { display: grid; gap: 3.5mm; margin: 4mm 0 8mm; }
  .rules div { background: #fff; border: 1px solid #e6dccd; border-left: 4mm solid #5f6f3a; border-radius: 3mm; padding: 3.5mm 6mm; }
  .rules strong { display: block; font-family: Fraunces, Georgia, serif; font-weight: 600; font-size: 12.5pt; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 2mm 0; border-bottom: 1px solid #e6dccd; vertical-align: top; }
  td:first-child { width: 34mm; font-weight: 700; color: #873520; }
  td:last-child { text-align: right; white-space: nowrap; color: #6a5d54; font-size: 10pt; }
  .recipe { background: #fff; border: 1px solid #e6dccd; border-radius: 4mm; padding: 6mm 8mm; margin-bottom: 6mm; }
  .day { margin: 0 0 1mm; color: #a8452a; font-size: 10.5pt; text-transform: uppercase; letter-spacing: .08em; }
  .facts { color: #6a5d54; font-size: 10pt; margin-bottom: 4mm; }
  .cols { display: grid; grid-template-columns: 1fr 1.25fr; gap: 9mm; }
  ul, ol { margin: 0; padding-left: 5mm; }
  li { margin-bottom: 1mm; }
  .tip { margin: 3mm 0 0; font-size: 10.5pt; color: #6a5d54; }
  .closing { background: #5f6f3a; color: #fff; border-radius: 4mm; padding: 8mm; }
  .closing p { font-size: 13pt; }
  .closing .url { font-family: Fraunces, Georgia, serif; font-weight: 600; font-size: 18pt; margin: 0; }
  .shop { columns: 2; column-gap: 8mm; margin-top: 4mm; }
  .shop section { break-inside: avoid; background: #fff; border: 1px solid #e6dccd; border-radius: 3mm; padding: 4mm 5mm; margin-bottom: 4mm; }
  .shop ul { list-style: none; padding: 0; }
  .shop li { padding-left: 7mm; position: relative; }
  .shop li::before { content: ''; position: absolute; left: 0; top: 1.3mm; width: 3.6mm; height: 3.6mm; border: 1.5px solid #6a5d54; border-radius: 1mm; }
  .small { font-size: 9.5pt; color: #6a5d54; line-height: 1.4; margin-top: 4mm; }
`;

const L = g.labels;
const recipe = (d) => `<article class="recipe">
  <p class="day">${esc(d.day)}</p>
  <h2>${esc(d.title)}</h2>
  <p class="facts">${d.time} ${esc(L.minutes)} · ${esc(L.approx)} ${d.protein} ${esc(L.protein)}</p>
  <div class="cols">
    <div><h3>${esc(L.ingredients)}</h3><ul>${d.ingredients.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>
    <div><h3>${esc(L.method)}</h3><ol>${d.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>${d.tip ? `<p class="tip">${esc(d.tip)}</p>` : ''}</div>
  </div>
</article>`;
const footer = `<footer><span>${esc(site.name)}</span><span>${esc(host)}</span></footer>`;
const page = (inner, cls = '') => `<section class="page ${cls}">${inner}${cls === 'cover' ? '' : footer}</section>`;
const cover = (title, subtitle) => page(`${svg('logo-white.svg')}<div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div><div class="tag">Pancia leggera, corpo forte.</div>`, 'cover');
const closing = `<div class="closing"><h2>${esc(g.closingTitle)}</h2><p>${esc(g.closing)}</p><p class="url">${esc(host)}</p></div>`;
const doc = (title, pages) => `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${esc(title)} | ${esc(site.name)}</title><style>${css}</style></head><body>${pages.join('\n')}</body></html>`;

// Two recipes per page; the closing note goes after the last recipe when it stands alone, else on its own page.
function recipePages(list) {
  const pages = [];
  for (let i = 0; i < list.length; i += 2) {
    const pair = list.slice(i, i + 2);
    pages.push(page(pair.map(recipe).join('') + (pair.length === 1 ? closing : '')));
  }
  if (list.length % 2 === 0) pages.push(page(closing + `<p class="small">${esc(g.disclaimer)}</p>`));
  return pages;
}

const guideDoc = doc(g.title, [
  cover(g.title, g.subtitle),
  page(`<h2>${esc(g.introTitle)}</h2>${g.intro.map((p) => `<p>${esc(p)}</p>`).join('')}
<h2 style="margin-top:8mm">${esc(g.rulesTitle)}</h2>
<div class="rules">${g.rules.map(([h, p]) => `<div><strong>${esc(h)}</strong>${esc(p)}</div>`).join('')}</div>
<h2>${esc(g.weekTitle)}</h2>
<table>${g.days.map((d) => `<tr><td>${esc(d.day)}</td><td>${esc(d.title)}</td><td>${d.time} ${esc(L.minutes)}</td></tr>`).join('')}</table>`),
  ...recipePages(g.days),
  page(`<h2>${esc(g.shoppingTitle)}</h2><p>${esc(g.shoppingNote)}</p>
<div class="shop">${g.shopping.map(([h, items]) => `<section><h3>${esc(h)}</h3><ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></section>`).join('')}</div>
<p class="small">${esc(g.disclaimer)}</p>`),
]);

const it = ui.it;
const festeDays = feste.slice().sort((a, b) => a.day - b.day).map((r) => ({ ...r.t.it, day: `${it.series.day} ${r.day}`, time: r.time, protein: r.protein }));
const festeDoc = doc(it.series.h1, [
  cover(it.series.h1, '15 ricette leggere e ricche di proteine, dalla settimana di Natale a Capodanno.'),
  page(`<h2>Quindici giorni, quindici ricette</h2>
<p>${esc(it.series.lead)}</p>
<p>Le dosi sono per due persone. Le proteine indicate sono una stima per porzione.</p>
<table style="margin-top:5mm">${festeDays.map((d) => `<tr><td>${esc(d.day)}</td><td>${esc(d.title)}</td><td>${d.time} ${esc(L.minutes)}</td></tr>`).join('')}</table>`),
  ...recipePages(festeDays),
]);

const T = '#a8452a', C = '#fbf6ee', O = '#5f6f3a', I = '#2b2420';
const banner = (w, h, inner) => ({ w, h, html: `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}*{box-sizing:border-box}body{margin:0;width:${w}px;height:${h}px;overflow:hidden;font-family:Helvetica,Arial,sans-serif}</style></head><body>${inner}</body></html>` });
// Wide covers keep everything in the middle band, because Facebook and YouTube crop the sides differently on phones.
const coverArt = (w, h, k) => banner(w, h, `<div style="width:100%;height:100%;background:${C};display:flex;align-items:center;justify-content:center;position:relative">
  <div style="position:absolute;left:0;right:0;bottom:0;height:${14 * k}px;background:${T}"></div>
  <div style="position:absolute;left:0;right:0;bottom:${14 * k}px;height:${6 * k}px;background:${O}"></div>
  <div style="text-align:center">
    <div style="width:${430 * k}px;margin:0 auto">${svg('logo.svg')}</div>
    <div style="font-family:Fraunces;font-weight:600;font-size:${46 * k}px;color:${I};margin-top:${26 * k}px;line-height:1.1">Pancia leggera, corpo forte.</div>
    <div style="font-size:${22 * k}px;color:#6a5d54;margin-top:${12 * k}px">Cucina per donne dopo i 50 · ${esc(host)}</div>
  </div></div>`);
const images = {
  'static/og.png': coverArt(1200, 630, 1.15),
  'brand/facebook-cover.png': coverArt(1640, 624, 1.25),
  'brand/youtube-banner.png': coverArt(2560, 1440, 1.9),
  'brand/avatar.png': banner(1080, 1080, svg('avatar.svg').replace('<svg ', '<svg width="1080" height="1080" ')),
  'brand/logo.png': banner(1600, 400, `<div style="width:1600px;height:400px;display:flex;align-items:center;justify-content:center"><div style="width:1400px">${svg('logo.svg')}</div></div>`),
  'brand/logo-white.png': banner(1600, 400, `<div style="width:1600px;height:400px;display:flex;align-items:center;justify-content:center"><div style="width:1400px">${svg('logo-white.svg')}</div></div>`),
};

(async () => {
  const browser = await chromium.launch();
  for (const [file, html] of [[g.file, guideDoc], ['feste-leggere.pdf', festeDoc]]) {
    const p = await browser.newPage();
    await p.setContent(html);
    await p.evaluate(() => document.fonts.ready);
    // Fail if any page's content is taller than the sheet, instead of cutting it silently.
    const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((s, i) => (s.scrollHeight > s.clientHeight + 1 ? i + 1 : 0)).filter(Boolean));
    if (over.length) { await browser.close(); throw new Error(`${file}: content overflows on page(s) ${over.join(', ')}`); }
    await p.pdf({ path: path.join(ROOT, 'static', file), format: 'A4', printBackground: true });
    await p.close();
    console.log('wrote static/' + file);
  }
  for (const [file, { w, h, html }] of Object.entries(images)) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(ROOT, file), omitBackground: file.includes('logo') });
    await p.close();
    console.log('wrote ' + file);
  }
  await browser.close();
})();
