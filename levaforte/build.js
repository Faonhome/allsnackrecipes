// Builds the static site into ./public from ./content and ./static.
// No dependencies: run `node build.js`.

const fs = require('fs');
const path = require('path');
const { site, ui } = require('./content/site.js');
const recipes = require('./content/recipes.js').concat(require('./content/recipes-feste.js'));
const art = require('./content/illustrations.js');
const logo = fs.readFileSync(path.join(__dirname, 'brand', 'logo.svg'), 'utf8').replace(/ width="\d+" height="\d+"/, '').trim();

const OUT = path.join(__dirname, 'public');
const STATIC = path.join(__dirname, 'static');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

for (const lang of site.languages) {
  if (!ui[lang]) throw new Error(`Language "${lang}" is listed in site.languages but has no block in ui`);
}

// A photo named after the recipe id (static/photos/<id>.jpg, .jpeg, .webp or .png) is picked up by itself.
for (const r of recipes) {
  if (r.photo) continue;
  const found = ['jpg', 'jpeg', 'webp', 'png'].find((ext) => fs.existsSync(path.join(__dirname, 'static', 'photos', `${r.id}.${ext}`)));
  if (found) r.photo = `${r.id}.${found}`;
}

// Stop on incomplete or clashing recipe texts instead of publishing a broken page.
for (const lang of site.languages) {
  const seen = new Set();
  for (const r of recipes) {
    const x = r.t[lang];
    if (!x) continue;
    for (const k of ['slug', 'title', 'intro', 'tip']) {
      if (!x[k]) throw new Error(`Recipe "${r.id}" (${lang}): "${k}" is missing`);
    }
    for (const k of ['ingredients', 'steps']) {
      if (!Array.isArray(x[k]) || !x[k].length) throw new Error(`Recipe "${r.id}" (${lang}): "${k}" is empty`);
    }
    if (!/^[a-z0-9-]+$/.test(x.slug)) throw new Error(`Recipe "${r.id}" (${lang}): slug "${x.slug}" must use only a-z, 0-9 and -`);
    if (seen.has(x.slug)) throw new Error(`Recipe "${r.id}" (${lang}): slug "${x.slug}" is used twice`);
    seen.add(x.slug);
  }
}

// A page is addressed by its key; segs(lang) gives its folder path in each language.
const pageSegs = {
  home: (l) => [l],
  recipes: (l) => [l, ui[l].slugs.recipes],
  series: (l) => [l, ui[l].slugs.series],
  guide: (l) => [l, ui[l].slugs.guide],
  about: (l) => [l, ui[l].slugs.about],
  privacy: (l) => [l, ui[l].slugs.privacy],
};
const recipeSegs = (r, l) => [l, ui[l].slugs.recipes, r.t[l].slug];
const recipesIn = (l) => recipes.filter((r) => r.t[l]);
const seriesIn = (l) => recipesIn(l).filter((r) => r.series).sort((a, b) => a.day - b.day);
const everydayIn = (l) => recipesIn(l).filter((r) => !r.series);

function write(segs, html) {
  const dir = path.join(OUT, ...segs);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// Link from one page to another, relative so the site works at a domain root or in a subfolder.
function rel(fromSegs, toSegs) {
  return '../'.repeat(fromSegs.length) + toSegs.map((s) => s + '/').join('');
}
const abs = (segs) => site.url + '/' + segs.map((s) => s + '/').join('');

function layout({ lang, segs, alternates, title, desc, body, jsonld, current, crumbs }) {
  const t = ui[lang];
  const root = '../'.repeat(segs.length);
  const link = (to) => rel(segs, to);
  const href = (to) => (site.url ? abs(to) : link(to));
  const altTags = Object.entries(alternates)
    .map(([l, s]) => `<link rel="alternate" hreflang="${l}" href="${href(s)}">`)
    .concat(alternates[site.defaultLang] ? [`<link rel="alternate" hreflang="x-default" href="${href(alternates[site.defaultLang])}">`] : [])
    .join('\n');
  const langLinks = site.languages
    .map((l) => {
      const target = alternates[l] || pageSegs.home(l);
      return l === lang
        ? `<span aria-current="true">${esc(ui[l].langName)}</span>`
        : `<a href="${link(target)}" lang="${l}" hreflang="${l}">${esc(ui[l].langName)}</a>`;
    })
    .join('');
  const navLink = (key, label, cls = '') =>
    `<a${cls ? ` class="${cls}"` : ''} href="${link(pageSegs[key](lang))}"${current === key ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  const crumbHtml = crumbs
    ? `<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="${link(pageSegs.home(lang))}">${esc(t.a11y.home)}</a>${crumbs
        .map(([label, to]) => ` <span aria-hidden="true">›</span> ${to ? `<a href="${link(to)}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}`)
        .join('')}</nav>`
    : '';
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>try{if(localStorage.getItem('lf-text')==='big')document.documentElement.classList.add('big')}catch(e){}</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${site.url ? `<link rel="canonical" href="${abs(segs)}">` : ''}
${altTags}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:locale" content="${t.locale.replace('-', '_')}">
<meta property="og:site_name" content="${esc(site.name)}">
${site.url ? `<meta property="og:image" content="${site.url}/og.png">\n<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="preload" href="${root}fraunces-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${root}style.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">${esc(t.a11y.skip)}</a>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="${link(pageSegs.home(lang))}">${logo}<span>${esc(t.tagline)}</span></a>
    <button class="textsize" type="button" data-bigger="${esc(t.a11y.bigger)}" data-normal="${esc(t.a11y.normal)}"><span class="aa" aria-hidden="true">A+</span><span class="textsize-label">${esc(t.a11y.bigger)}</span></button>
    <nav class="menu" aria-label="Menu">
      ${navLink('recipes', t.nav.recipes)}
      ${navLink('series', t.a11y.seriesNav)}
      ${navLink('about', t.nav.about)}
      ${navLink('guide', t.nav.guide, 'btn small')}
    </nav>
  </div>
</header>
${crumbHtml}
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap">
    <p>${esc(t.footer.disclaimer)}</p>
    <p class="foot-links">
      <a href="${link(pageSegs.about(lang))}">${esc(t.nav.about)}</a>
      <a href="${link(pageSegs.privacy(lang))}">${esc(t.footer.privacy)}</a>
    </p>
    <div class="langs" role="group" aria-label="${esc(t.langLabel)}">${langLinks}</div>
    <p class="copy">© ${new Date().getFullYear()} ${esc(site.name)}</p>
  </div>
</footer>
<script src="${root}app.js" defer></script>
</body>
</html>
`;
}

function alternatesFor(key) {
  return Object.fromEntries(site.languages.map((l) => [l, pageSegs[key](l)]));
}

// A recipe's own photo when it has one, else its drawing.
function picture(r, x, fromSegs) {
  return r.photo
    ? `<img src="${'../'.repeat(fromSegs.length)}photos/${r.photo}" alt="${esc(x.title)}" loading="lazy">`
    : art(r.id);
}

function card(r, lang, fromSegs) {
  const t = ui[lang];
  const x = r.t[lang];
  return `<a class="card" href="${rel(fromSegs, recipeSegs(r, lang))}" style="--accent:${r.color}">
  <span class="card-art">${picture(r, x, fromSegs)}</span>
  <span class="card-body">
    ${r.series ? `<span class="badge">${esc(t.series.day)} ${r.day}</span>` : ''}
    <strong>${esc(x.title)}</strong>
    <span class="meta">${r.time} ${esc(t.recipe.minutes)} · ${esc(t.recipe.approx)} ${r.protein} g ${esc(t.recipe.protein)}</span>
  </span>
</a>`;
}

function guideBand(lang, segs) {
  const t = ui[lang];
  return `<section class="band">
  <div class="wrap band-in">
    <div>
      <h2>${esc(t.guide.h1)}</h2>
      <p>${esc(t.guide.lead)}</p>
    </div>
    <a class="btn" href="${rel(segs, pageSegs.guide(lang))}">${esc(t.home.cta)}</a>
  </div>
</section>`;
}

let count = 0;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(STATIC, OUT, { recursive: true });

for (const lang of site.languages) {
  const t = ui[lang];
  const list = recipesIn(lang);

  // Home
  {
    const segs = pageSegs.home(lang);
    const body = `<section class="hero">
  <div class="wrap">
    <h1>${esc(t.home.h1)}</h1>
    <p class="lead">${esc(t.home.lead)}</p>
    <p class="actions">
      <a class="btn" href="${rel(segs, pageSegs.guide(lang))}">${esc(t.home.cta)}</a>
      <a class="btn ghost" href="${rel(segs, pageSegs.recipes(lang))}">${esc(t.home.ctaAlt)}</a>
    </p>
  </div>
</section>
<section class="wrap block">
  <h2>${esc(t.series.h1)}</h2>
  <p class="lead">${esc(t.series.lead)}</p>
  <div class="grid">
    ${seriesIn(lang).slice(0, 6).map((r) => card(r, lang, segs)).join('\n    ')}
  </div>
  <p class="more"><a class="btn ghost" href="${rel(segs, pageSegs.series(lang))}">${esc(t.series.all)}</a></p>
</section>
<section class="wrap block">
  <h2>${esc(t.home.pillarsTitle)}</h2>
  <div class="pillars">
    ${t.home.pillars.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('\n    ')}
  </div>
</section>
<section class="wrap block">
  <h2>${esc(t.home.latest)}</h2>
  <div class="grid">
    ${everydayIn(lang).map((r) => card(r, lang, segs)).join('\n    ')}
  </div>
</section>
${guideBand(lang, segs)}`;
    write(segs, layout({ lang, segs, alternates: alternatesFor('home'), title: t.home.title, desc: t.home.desc, body }));
    count++;
  }

  // Recipe list
  {
    const segs = pageSegs.recipes(lang);
    const body = `<section class="wrap block first">
  <h1>${esc(t.recipes.h1)}</h1>
  <p class="lead">${esc(t.recipes.lead)}</p>
  <div class="grid">
    ${list.map((r) => card(r, lang, segs)).join('\n    ')}
  </div>
</section>
${guideBand(lang, segs)}`;
    write(segs, layout({ lang, segs, alternates: alternatesFor('recipes'), title: `${t.recipes.title} | ${site.name}`, desc: t.recipes.desc, body, current: 'recipes', crumbs: [[t.recipes.h1]] }));
    count++;
  }

  // Holiday series
  {
    const segs = pageSegs.series(lang);
    const body = `<section class="wrap block first">
  <h1>${esc(t.series.h1)}</h1>
  <p class="lead">${esc(t.series.lead)}</p>
  <div class="grid">
    ${seriesIn(lang).map((r) => card(r, lang, segs)).join('\n    ')}
  </div>
  ${t.series.pdf ? `<p class="more"><a class="btn" href="${'../'.repeat(segs.length)}${t.series.pdfFile}">${esc(t.series.pdf)}</a></p>` : ''}
</section>
${guideBand(lang, segs)}`;
    write(segs, layout({ lang, segs, alternates: alternatesFor('series'), title: `${t.series.title} | ${site.name}`, desc: t.series.desc, body, current: 'series', crumbs: [[t.series.h1]] }));
    count++;
  }

  // Recipes
  for (const r of list) {
    const x = r.t[lang];
    const segs = recipeSegs(r, lang);
    const alternates = Object.fromEntries(site.languages.filter((l) => r.t[l]).map((l) => [l, recipeSegs(r, l)]));
    const pool = (r.series ? seriesIn(lang) : everydayIn(lang)).filter((o) => o !== r);
    const at = r.series ? pool.findIndex((o) => o.day > r.day) : 0;
    const others = pool.slice(Math.max(at, 0)).concat(pool).slice(0, 3);
    const body = `<article class="wrap block first recipe" style="--accent:${r.color}">
  <div class="recipe-head">
    <div>
      ${r.series ? `<p class="badge">${esc(t.series.h1)} · ${esc(t.series.day)} ${r.day}</p>` : ''}
      <h1>${esc(x.title)}</h1>
      <p class="lead">${esc(x.intro)}</p>
    </div>
    <div class="recipe-art">${picture(r, x, segs)}</div>
  </div>
  <ul class="facts">
    <li><strong>${r.time}</strong> ${esc(t.recipe.minutes)}</li>
    <li><strong>${r.servings}</strong> ${esc(t.recipe.servings)}</li>
    <li><strong>${esc(t.recipe.approx)} ${r.protein} g</strong> ${esc(t.recipe.protein)}</li>
  </ul>
  <div class="cols">
    <section>
      <h2>${esc(t.recipe.ingredients)}</h2>
      <ul class="ingredients">
        ${x.ingredients.map((i) => `<li><label><input type="checkbox"><span>${esc(i)}</span></label></li>`).join('\n        ')}
      </ul>
      <p class="hint">${esc(t.a11y.hint)}</p>
    </section>
    <section>
      <h2>${esc(t.recipe.method)}</h2>
      <ol class="steps">
        ${x.steps.map((s) => `<li>${esc(s)}</li>`).join('\n        ')}
      </ol>
      <p class="tip"><strong>${esc(t.recipe.tip)}.</strong> ${esc(x.tip)}</p>
      <p><button class="btn ghost print" type="button">${esc(t.a11y.print)}</button></p>
    </section>
  </div>
</article>
<section class="wrap block">
  <h2>${esc(t.recipe.more)}</h2>
  <div class="grid">
    ${others.map((o) => card(o, lang, segs)).join('\n    ')}
  </div>
</section>
${guideBand(lang, segs)}`;
    const jsonld = {
      '@context': 'https://schema.org',
      '@type': 'Recipe',
      name: x.title,
      description: x.intro,
      inLanguage: lang,
      totalTime: `PT${r.time}M`,
      recipeYield: `${r.servings}`,
      recipeIngredient: x.ingredients,
      recipeInstructions: x.steps.map((s) => ({ '@type': 'HowToStep', text: s })),
      nutrition: { '@type': 'NutritionInformation', proteinContent: `${r.protein} g` },
      author: { '@type': 'Organization', name: site.name },
    };
    if (r.photo && site.url) jsonld.image = `${site.url}/photos/${r.photo}`;
    write(segs, layout({ lang, segs, alternates, title: `${x.title} | ${site.name}`, desc: x.intro, body, jsonld, current: r.series ? 'series' : 'recipes', crumbs: [r.series ? [t.series.h1, pageSegs.series(lang)] : [t.recipes.h1, pageSegs.recipes(lang)], [x.title]] }));
    count++;
  }

  // Free guide
  {
    const segs = pageSegs.guide(lang);
    const g = t.guide;
    const body = `<section class="wrap block first guide">
  <div>
    <h1>${esc(g.h1)}</h1>
    <p class="lead">${esc(g.lead)}</p>
    <ul class="checks">
      ${g.points.map((p) => `<li>${esc(p)}</li>`).join('\n      ')}
    </ul>
  </div>
  <form class="signup" method="post" action="${esc(site.newsletterAction)}" data-closed="${esc(g.closed)}">
    <input type="hidden" name="lang" value="${lang}">
    <label>${esc(g.name)}<input type="text" name="name" autocomplete="given-name" required></label>
    <label>${esc(g.email)}<input type="email" name="email" autocomplete="email" required></label>
    <label class="consent"><input type="checkbox" name="consent" value="yes" required><span>${esc(g.consent)} <a href="${rel(segs, pageSegs.privacy(lang))}">${esc(g.privacyLink)}</a></span></label>
    <button class="btn" type="submit">${esc(g.submit)}</button>
    <p class="form-msg" role="status" hidden></p>
    <p class="note">${esc(g.note)}</p>
  </form>
</section>`;
    write(segs, layout({ lang, segs, alternates: alternatesFor('guide'), title: `${g.title} | ${site.name}`, desc: g.desc, body, current: 'guide', crumbs: [[t.nav.guide]] }));
    count++;
  }

  // About
  {
    const segs = pageSegs.about(lang);
    const a = t.about;
    const body = `<section class="wrap block first prose">
  <h1>${esc(a.h1)}</h1>
  ${a.body.map((p) => `<p>${esc(p)}</p>`).join('\n  ')}
  <h2>${esc(a.affiliateTitle)}</h2>
  <p>${esc(a.affiliate)}</p>
  ${site.contactEmail ? `<p>${esc(a.contact)} <a href="mailto:${site.contactEmail}">${site.contactEmail}</a></p>` : ''}
</section>`;
    write(segs, layout({ lang, segs, alternates: alternatesFor('about'), title: `${a.title} | ${site.name}`, desc: a.desc, body, current: 'about', crumbs: [[a.h1]] }));
    count++;
  }

  // Privacy
  {
    const segs = pageSegs.privacy(lang);
    const p = t.privacy;
    const body = `<section class="wrap block first prose">
  <h1>${esc(p.h1)}</h1>
  <p class="draft">${esc(p.draft)}</p>
  ${p.body.map(([h, x]) => `<h2>${esc(h)}</h2>\n  <p>${esc(x)}</p>`).join('\n  ')}
  ${site.privacyEmail ? `<p>${esc(p.contact)} <a href="mailto:${site.privacyEmail}">${site.privacyEmail}</a>.</p>` : ''}
</section>`;
    write(segs, layout({ lang, segs, alternates: alternatesFor('privacy'), title: `${p.title} | ${site.name}`, desc: p.desc, body, crumbs: [[p.h1]] }));
    count++;
  }
}

// Root page: sends the visitor to their browser language when the site has it, else to the default.
{
  const d = ui[site.defaultLang];
  const html = `<!doctype html>
<html lang="${site.defaultLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.home.title)}</title>
<meta name="description" content="${esc(d.home.desc)}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
<script>
(function () {
  var langs = ${JSON.stringify(site.languages)};
  var pick = ${JSON.stringify(site.defaultLang)};
  var prefs = navigator.languages || [navigator.language || ''];
  for (var i = 0; i < prefs.length; i++) {
    var code = String(prefs[i]).slice(0, 2).toLowerCase();
    if (langs.indexOf(code) !== -1) { pick = code; break; }
  }
  location.replace(pick + '/');
})();
</script>
</head>
<body>
<main class="wrap block first prose">
  <h1>${esc(site.name)}</h1>
  <ul class="lang-list">
    ${site.languages.map((l) => `<li><a href="${l}/" lang="${l}" hreflang="${l}">${esc(ui[l].langName)}</a></li>`).join('\n    ')}
  </ul>
</main>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  count++;
}

// 404
{
  const d = ui[site.defaultLang];
  fs.writeFileSync(
    path.join(OUT, '404.html'),
    `<!doctype html>
<html lang="${site.defaultLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(d.notFound.title)} | ${esc(site.name)}</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<main class="wrap block first prose">
  <h1>${esc(d.notFound.title)}</h1>
  <p>${esc(d.notFound.text)}</p>
  <p><a class="btn" href="/">${esc(d.notFound.home)}</a></p>
</main>
</body>
</html>
`
  );
  count++;
}

// Sitemap, only when the public address is known.
if (site.url) {
  const urls = [];
  for (const lang of site.languages) {
    for (const key of Object.keys(pageSegs)) urls.push(abs(pageSegs[key](lang)));
    for (const r of recipesIn(lang)) urls.push(abs(recipeSegs(r, lang)));
  }
  fs.writeFileSync(
    path.join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`
  );
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /*.pdf$\n\nSitemap: ${site.url}/sitemap.xml\n`);
}

console.log(`Built ${count} pages in ${site.languages.length} languages -> ${path.relative(process.cwd(), OUT) || '.'}`);
if (!site.url) console.log('Note: site.url is empty, so no sitemap and no canonical links were written.');
if (!site.newsletterAction) console.log('Note: site.newsletterAction is empty, so the signup form collects nothing yet.');
