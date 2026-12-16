/* Ads and recipe cards beside the game. No ad is placed next to a game button. */
(function () {
  var CLIENT = 'ca-pub-6148321058276899';
  var SLOTS = { left: '1079483539', right: '8766401863', below: '6977697530' };   // AdSense units Games - left, right, below
  var TEST = /[?&]ads=test/.test(location.search);
  var wide = window.matchMedia('(min-width:1280px)').matches, big = window.matchMedia('(min-width:1500px)').matches, loaded = false;
  function size(k) { return k === 'below' ? [300, 250] : big ? [300, 600] : [160, 600]; }
  function place(k) {
    var box = document.querySelector('.ad[data-ad=' + k + ']');
    if (!box || (k === 'below') === wide || !(SLOTS[k] || TEST)) return;
    var s = size(k), l = document.createElement('p'); l.className = 'ad-l'; l.textContent = 'Advertisement'; box.appendChild(l);
    var a = document.createElement(TEST ? 'div' : 'ins');
    a.style.cssText = (TEST ? '' : 'display:inline-block;') + 'width:' + s[0] + 'px;height:' + s[1] + 'px';
    box.appendChild(a);
    if (TEST) { a.className = 'ad-test'; a.textContent = 'Ad ' + s[0] + ' x ' + s[1]; return; }
    a.className = 'adsbygoogle'; a.setAttribute('data-ad-client', CLIENT); a.setAttribute('data-ad-slot', SLOTS[k]);
    if (!loaded) { loaded = true; var j = document.createElement('script'); j.async = true; j.crossOrigin = 'anonymous'; j.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENT; document.head.appendChild(j); }
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }
  ['left', 'right', 'below'].forEach(place);
  if (!wide) return;
  var SITE = /(^|\.)allsnackrecipes\.com$/.test(location.hostname) ? '' : 'https://allsnackrecipes.com';
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function link(cls, path, txt) { var a = el('a', cls, txt); a.href = SITE + path; a.target = '_blank'; a.rel = 'noopener'; return a; }
  /* left: protein chart */
  var L = document.querySelector('#side-left .sidecards'), c = el('section', 'panel');
  c.appendChild(el('p', 'kick', 'Protein check')); c.appendChild(el('h2', null, 'One pick from each store'));
  c.appendChild(el('p', 'sub', 'Grams of protein in one serving'));
  STORE_PICKS.forEach(function (s) {
    var a = link('pb', '/store-guides/' + s[3] + '/'), top = el('span', 'pt'), bar = el('span', 'pbar'), f = el('i');
    top.appendChild(el('b', null, s[0])); top.appendChild(el('b', 'g', s[2] + ' g')); f.style.width = s[2] / 25 * 100 + '%'; bar.appendChild(f);
    a.appendChild(top); a.appendChild(bar); a.appendChild(el('span', 'pn', s[1])); c.appendChild(a);
  });
  c.appendChild(el('p', 'fine', 'From the labels on each store page, read Dec 15, 2026.'));
  c.appendChild(link('pbtn', '/store-guides/', 'See all store guides')); L.appendChild(c);
  /* right: one recipe, then three reads */
  var R = document.querySelector('#side-right .sidecards'), r = MORE_RECIPES[0], f = link('panel feat', '/recipes/' + r[0] + '/'), im = el('img');
  im.src = '/img/recipes/' + r[0] + '-800.webp'; im.alt = ''; f.appendChild(im);
  var b = el('div', 'fb'); b.appendChild(el('p', 'kick', 'Make it next')); b.appendChild(el('h2', null, r[1]));
  b.appendChild(el('p', 'sub', 'About ' + r[2] + ' g of protein ' + (r[3] || 'a serving'))); b.appendChild(el('span', 'pbtn', 'Get the recipe')); f.appendChild(b); R.appendChild(f);
  var m = el('section', 'panel'); m.appendChild(el('p', 'kick', 'Good to know'));
  [['/compare/cottage-cheese-vs-greek-yogurt/', 'Cottage cheese or Greek yogurt?'], ['/deals/', 'Snack deals this week'], ['/recipes/no-bake/', 'No bake snacks']].forEach(function (x) { m.appendChild(link('rd', x[0], x[1])); });
  R.appendChild(m);
})();
