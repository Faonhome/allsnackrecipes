// Makes the free guide PDF from content/guide.js into static/, from where build.js publishes it.
// Needs Playwright with Chromium: `node guide/make-pdf.js`, then `node build.js`.

const path = require('path');
const { chromium } = require('playwright');
const { site } = require('../content/site.js');
const g = require('../content/guide.js');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const host = site.url.replace(/^https?:\/\//, '');

const recipe = (d) => `<article class="recipe">
  <p class="day">${esc(d.day)}</p>
  <h2>${esc(d.title)}</h2>
  <p class="facts">${d.time} ${esc(g.labels.minutes)} · ${esc(g.labels.approx)} ${d.protein} ${esc(g.labels.protein)}</p>
  <div class="cols">
    <div><h3>${esc(g.labels.ingredients)}</h3><ul>${d.ingredients.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>
    <div><h3>${esc(g.labels.method)}</h3><ol>${d.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
  </div>
</article>`;

const footer = `<footer><span>${esc(site.name)}</span><span>${esc(host)}</span></footer>`;
const page = (inner, cls = '') => `<section class="page ${cls}">${inner}${cls === 'cover' ? '' : footer}</section>`;

const recipePages = [];
for (let i = 0; i < g.days.length; i += 2) recipePages.push(page(g.days.slice(i, i + 2).map(recipe).join('')));
// The last recipe page holds one recipe: the closing note fills the rest.
recipePages[recipePages.length - 1] = page(
  recipe(g.days[g.days.length - 1]) + `<div class="closing"><h2>${esc(g.closingTitle)}</h2><p>${esc(g.closing)}</p><p class="url">${esc(host)}</p></div>`
);

const html = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<title>${esc(g.title)} | ${esc(site.name)}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #2b2420; font: 12pt/1.5 Helvetica, Arial, sans-serif; }
  h1, h2, h3, .day, .brand { font-family: Georgia, 'Times New Roman', serif; }
  .page { width: 210mm; height: 297mm; padding: 17mm 19mm 22mm; position: relative; page-break-after: always; background: #fbf6ee; overflow: hidden; }
  .page:last-child { page-break-after: auto; }
  footer { position: absolute; left: 20mm; right: 20mm; bottom: 11mm; display: flex; justify-content: space-between; font-size: 9.5pt; color: #6a5d54; border-top: 1px solid #e6dccd; padding-top: 3mm; }
  .cover { background: #a8452a; color: #fff; display: flex; flex-direction: column; justify-content: space-between; padding: 28mm 24mm; }
  .cover .brand { font-size: 20pt; font-weight: 700; }
  .cover h1 { font-size: 64pt; line-height: 1.02; margin: 0 0 10mm; }
  .cover p { font-size: 17pt; line-height: 1.4; max-width: 135mm; margin: 0; }
  .cover .tag { font-size: 13pt; border-top: 1px solid rgba(255,255,255,.5); padding-top: 6mm; }
  h2 { font-size: 18pt; line-height: 1.2; margin: 0 0 2.5mm; }
  h3 { font-size: 11.5pt; margin: 0 0 2mm; color: #5f6f3a; }
  p { margin: 0 0 3mm; }
  .rules { display: grid; gap: 3.5mm; margin: 4mm 0 8mm; }
  .rules div { background: #fff; border: 1px solid #e6dccd; border-left: 4mm solid #5f6f3a; border-radius: 3mm; padding: 3.5mm 6mm; }
  .rules strong { display: block; font-family: Georgia, serif; font-size: 12.5pt; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 2mm 0; border-bottom: 1px solid #e6dccd; vertical-align: top; }
  td:first-child { width: 32mm; font-weight: 700; color: #873520; }
  td:last-child { text-align: right; white-space: nowrap; color: #6a5d54; font-size: 10pt; }
  .recipe { background: #fff; border: 1px solid #e6dccd; border-radius: 4mm; padding: 6mm 8mm; margin-bottom: 6mm; }
  .day { margin: 0 0 1mm; color: #a8452a; font-weight: 700; font-size: 10.5pt; text-transform: uppercase; letter-spacing: .08em; }
  .facts { color: #6a5d54; font-size: 10pt; margin-bottom: 4mm; }
  .cols { display: grid; grid-template-columns: 1fr 1.25fr; gap: 9mm; }
  ul, ol { margin: 0; padding-left: 5mm; }
  li { margin-bottom: 1mm; }
  .closing { background: #5f6f3a; color: #fff; border-radius: 4mm; padding: 8mm; }
  .closing p { font-size: 13pt; }
  .closing .url { font-family: Georgia, serif; font-size: 18pt; font-weight: 700; margin: 0; }
  .shop { columns: 2; column-gap: 8mm; margin-top: 4mm; }
  .shop section { break-inside: avoid; background: #fff; border: 1px solid #e6dccd; border-radius: 3mm; padding: 4mm 5mm; margin-bottom: 4mm; }
  .shop ul { list-style: none; padding: 0; }
  .shop li { padding-left: 7mm; position: relative; }
  .shop li::before { content: ''; position: absolute; left: 0; top: 1.3mm; width: 3.6mm; height: 3.6mm; border: 1.5px solid #6a5d54; border-radius: 1mm; }
  .small { font-size: 9.5pt; color: #6a5d54; line-height: 1.4; margin-top: 4mm; }
</style>
</head>
<body>
${page(`<div class="brand">${esc(site.name)}</div><div><h1>${esc(g.title)}</h1><p>${esc(g.subtitle)}</p></div><div class="tag">Pancia leggera, corpo forte.</div>`, 'cover')}
${page(`<h2>${esc(g.introTitle)}</h2>${g.intro.map((p) => `<p>${esc(p)}</p>`).join('')}
<h2 style="margin-top:8mm">${esc(g.rulesTitle)}</h2>
<div class="rules">${g.rules.map(([h, p]) => `<div><strong>${esc(h)}</strong>${esc(p)}</div>`).join('')}</div>
<h2>${esc(g.weekTitle)}</h2>
<table>${g.days.map((d) => `<tr><td>${esc(d.day)}</td><td>${esc(d.title)}</td><td>${d.time} ${esc(g.labels.minutes)}</td></tr>`).join('')}</table>`)}
${recipePages.join('\n')}
${page(`<h2>${esc(g.shoppingTitle)}</h2><p>${esc(g.shoppingNote)}</p>
<div class="shop">${g.shopping.map(([h, items]) => `<section><h3>${esc(h)}</h3><ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></section>`).join('')}</div>
<p class="small">${esc(g.disclaimer)}</p>`)}
</body>
</html>`;

(async () => {
  const out = path.join(__dirname, '..', 'static', g.file);
  const browser = await chromium.launch();
  const p = await browser.newPage();
  await p.setContent(html);
  // Fail if any page's content is taller than the sheet, instead of cutting it silently.
  const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((s, i) => (s.scrollHeight > s.clientHeight + 1 ? i + 1 : 0)).filter(Boolean));
  if (over.length) { await browser.close(); throw new Error(`Content overflows on page(s) ${over.join(', ')}`); }
  await p.pdf({ path: out, format: 'A4', printBackground: true });
  await browser.close();
  console.log(`Guide written to ${path.relative(process.cwd(), out)}`);
})();
