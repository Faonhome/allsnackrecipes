(function () {
'use strict';
var D = window.GAME_DATA, DISH = window.DISHES, Q = new URLSearchParams(location.search);
var $ = function (s) { return document.querySelector(s); };
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var SITE = /(^|\.)allsnackrecipes\.com$/.test(location.hostname) ? '' : 'https://allsnackrecipes.com';
var SHARE_URL = 'https://allsnackrecipes.com/holiday-games/';
/* Free recipe PDFs shown directly after a score of 60% or better. No email is collected. */
var CONFIG = { pdfs: [['High-protein snacks', 'recipes-pdf/high-protein-christmas-snacks.pdf'], ['Gluten-free snacks', 'recipes-pdf/gluten-free-christmas-snacks.pdf'], ['Kids and toddler snacks', 'recipes-pdf/kids-christmas-snacks.pdf']] };

/* ---- date and theme ---- */
function today() { var p = Q.get('date'); if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) return p; var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
var TODAY = today();
function themeFor(iso) { var m = +iso.slice(5, 7), d = +iso.slice(8, 10); return ((m === 12 && d >= 27) || (m === 1 && d <= 10)) ? 'newyear' : 'xmas'; }
var THEME = Q.get('theme') === 'newyear' || Q.get('theme') === 'xmas' ? Q.get('theme') : themeFor(TODAY);
document.body.className = THEME;
$('#title').textContent = THEME === 'xmas' ? 'Christmas Snack Games' : 'New Year Snack Games';
$('#lead').textContent = THEME === 'xmas' ? 'Real prices, real dishes, real fun. Pick a game.' : 'Ring in the new year with real prices and real dishes. Pick a game.';

/* ---- data (recipes not yet released stay hidden) ---- */
MORE_RECIPES.sort(function () { return Math.random() - .5; });
var RECIPES = D.recipes.filter(function (r) { return r.release <= TODAY; });
var SNACKS = D.snacks.filter(function (s) { return s.photo; });
$('#notes').textContent = 'Recipe prices checked ' + D.recipes.map(function (r) { return r.checked; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' and ') + ' at traderjoes.com. Store snack prices checked Dec 15, 2026 on each store\'s page. Snack photos show the ingredient, not the exact product.';

(function () { var det = document.createElement('details'); det.className = 'credits'; var sm = document.createElement('summary'); sm.textContent = 'Photo credits'; det.appendChild(sm); var ul = document.createElement('ul');
  DISH.dishes.concat(DISH.soups).forEach(function (d) { var li = document.createElement('li'); var a = document.createElement('a'); a.href = d.creditUrl; a.textContent = d.name; a.target = '_blank'; a.rel = 'noopener'; li.appendChild(a); li.appendChild(document.createTextNode(': ' + d.credit)); if (d.licUrl) { var l = document.createElement('a'); l.href = d.licUrl; l.textContent = ' (licence)'; l.target = '_blank'; l.rel = 'noopener'; li.appendChild(l); } li.appendChild(document.createTextNode('. Photo from Wikimedia Commons.')); ul.appendChild(li); });
  det.appendChild(ul); var n = document.getElementById('notes'); n.parentNode.insertBefore(det, n.nextSibling); })();
/* ---- helpers ---- */
function frameImg(im) { var f = document.createElement('div'); f.className = 'pframe'; f.appendChild(im); return f; }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rnd(n) { return Math.floor(Math.random() * n); }
function shuffle(a, r) { r = r || Math.random; a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function money(v) { return '$' + v.toFixed(2); }
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function say(t) { $('#live').textContent = t; }
var G = $('#game');

/* ---- sound (off by default) ---- */
var soundOn = false, ac = null;
$('#sound').addEventListener('click', function () { soundOn = !soundOn; this.setAttribute('aria-pressed', soundOn); this.textContent = 'Sound: ' + (soundOn ? 'on' : 'off'); if (soundOn) tone(660, .12); });
function tone(f, d, type) { if (!soundOn) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) {} }
function ding() { tone(880, .25); setTimeout(function () { tone(1320, .35); }, 110); }
function buzz() { tone(150, .35, 'square'); }

/* ---- decoration: garland lights, snow or confetti ---- */
(function () {
  var g = $('#garland'), cols = THEME === 'xmas' ? ['#E8553A', '#F4B740', '#3E8E5E', '#4D8BE0'] : ['#F4B740', '#FFF1B8', '#7E8BD9', '#E8553A'];
  var n = Math.max(8, Math.floor(innerWidth / 44));
  for (var i = 0; i < n; i++) { var b = document.createElement('i'); b.style.setProperty('--c', cols[i % cols.length]); b.style.setProperty('--d', (i % 5) * .3 + 's'); g.appendChild(b); }
})();
var cv = $('#fx'), cx = cv.getContext('2d'), parts = [], burst = [], raf = null, W = 0, H = 0;
function size() { var r = devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); cx.clearRect(0, 0, W, H); }
addEventListener('resize', size);
var CONF = ['#E8553A', '#F4B740', '#3E8E5E', '#4D8BE0', '#FFFFFF', '#C98BD9'];
function newPart(anywhere) {
  if (THEME === 'xmas') return { x: Math.random() * W, y: anywhere ? Math.random() * H : -10, r: 1.5 + Math.random() * 3, vy: .4 + Math.random() * .8, vx: (Math.random() - .5) * .4, ph: Math.random() * 6, c: '#fff', s: 1 };
  return { x: Math.random() * W, y: anywhere ? Math.random() * H : -10, r: 3 + Math.random() * 3, vy: .6 + Math.random() * 1, vx: (Math.random() - .5) * .8, ph: Math.random() * 6, rot: Math.random() * 6, c: CONF[rnd(CONF.length)], s: 0 };
}
function seedAmbient() { parts = []; var n = reduce ? 0 : 38; for (var i = 0; i < n; i++) parts.push(newPart(true)); }
function frame() {
  cx.clearRect(0, 0, W, H);
  parts.forEach(function (p) {
    p.y += p.vy; p.ph += .02; p.x += p.vx + Math.sin(p.ph) * .3; p.rot = (p.rot || 0) + .05;
    if (p.y > H + 10) Object.assign(p, newPart(false));
    cx.globalAlpha = .55; cx.fillStyle = p.c;
    if (p.s) { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); cx.strokeStyle = '#C9D4DC'; cx.lineWidth = .5; cx.stroke(); } else { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore(); }
  });
  burst = burst.filter(function (b) { return b.life > 0; });
  burst.forEach(function (b) { b.x += b.vx; b.y += b.vy; b.vy += .18; b.life--; b.rot += .2; cx.globalAlpha = Math.min(1, b.life / 20); cx.fillStyle = b.c; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.rot); cx.fillRect(-4, -2, 8, 4); cx.restore(); });
  cx.globalAlpha = 1;
  raf = requestAnimationFrame(frame);
}
function celebrate(node) {
  if (reduce || !node) return;
  var r = node.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (var i = 0; i < 46; i++) { var a = Math.random() * 6.28, s = 3 + Math.random() * 6; burst.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4, life: 50 + rnd(30), rot: Math.random() * 6, c: CONF[rnd(CONF.length)] }); }
}
size(); seedAmbient();
if (!reduce) raf = requestAnimationFrame(frame);
document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = null; } else if (!reduce && !raf) raf = requestAnimationFrame(frame); });

/* ---- sharing ---- */
function share(text, btn) {
  var full = text + ' ' + SHARE_URL;
  if (navigator.share) { navigator.share({ text: text, url: SHARE_URL }).catch(function () {}); return; }
  var done = function () { btn.textContent = 'Copied! Paste it to a friend'; say('Copied to clipboard'); setTimeout(function () { btn.textContent = 'Challenge a friend'; }, 2500); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full).then(done, function () { fallbackCopy(full, done); }); else fallbackCopy(full, done);
}
function fallbackCopy(t, done) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = 0; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(a); }
function overScreen(label, big, msg, again, shareText, pct, againLabel) {
  G.textContent = '';
  var o = el('div', 'over'); o.appendChild(el('p', null, label)); o.appendChild(el('p', 'score', big)); o.appendChild(el('p', null, msg));
  var row = el('div', 'row'), pa = el('button', 'btn', againLabel || 'Try again'), sh = el('button', 'btn alt', 'Challenge a friend');
  pa.type = sh.type = 'button'; pa.addEventListener('click', again); sh.addEventListener('click', function () { share(shareText, sh); });
  var rr = shuffle(RECIPES)[0], sr = el('a', 'btn alt', 'See a recipe'); sr.href = SITE + rr.url; sr.target = '_blank'; sr.rel = 'noopener'; sr.setAttribute('aria-label', 'See a recipe: ' + rr.title);
  row.appendChild(pa); row.appendChild(sr); row.appendChild(sh); o.appendChild(row);
  if (pct != null && pct >= .6) emailOffer(o, pct);
  G.appendChild(o); pa.focus(); say(label + ' ' + big + '. ' + msg);
}

/* ---- keep the visitor cooking: recipe cards ---- */
var STRIP_LAST = [];
function full(x) { return x.name.indexOf(x.store) === 0 ? x.name : x.store + ' ' + x.name; }
function recipeStrip(title) {
  var box = el('div', 'strip'); box.appendChild(el('p', 'strip-h', title || 'Hungry now? Cook one of these'));
  var row = el('div', 'strip-row'), pool = MORE_RECIPES.slice(1); /* the first one is shown beside the game */
  var fresh = pool.filter(function (r) { return STRIP_LAST.indexOf(r[0]) < 0; }); pool = shuffle(fresh).slice(0, 3); STRIP_LAST = pool.map(function (r) { return r[0]; });
  pool.forEach(function (r) { var a = el('a', 'rcard'); a.href = SITE + '/recipes/' + r[0] + '/'; a.target = '_blank'; a.rel = 'noopener'; var im = el('img'); im.src = '/img/recipes/' + r[0] + '-480.webp'; im.alt = ''; a.appendChild(im); a.appendChild(el('span', null, r[1])); a.appendChild(el('small', null, 'About ' + r[2] + ' g of protein ' + (r[3] || 'a serving'))); row.appendChild(a); });
  box.appendChild(row); return box;
}
/* ---- free recipe PDFs shown directly (60% or better), no email asked ---- */
function emailOffer(parent, pct) {
  var box = el('div', 'offer'); box.appendChild(el('p', 'offer-h', 'You got ' + Math.round(pct * 100) + '%. Nice! Here are our free Christmas snack recipe PDFs.'));
  box.appendChild(el('p', 'small', 'Three PDFs: high-protein, gluten-free and kids snacks, each with real store prices and the date we checked them.'));
  CONFIG.pdfs.forEach(function (x, k) { var a = el('a', k ? 'btn alt' : 'btn', x[0] + ' (PDF)'); a.href = x[1]; a.download = ''; a.style.display = 'block'; a.style.margin = '8px 0'; box.appendChild(a); });
  parent.appendChild(box);
}

/* ---- game 1: which one wins ---- */
var W1 = null;
function pairs(kind) {
  var list = kind === 'recipe' ? RECIPES : SNACKS, out = [];
  var val = kind === 'recipe' ? function (x) { return x.per; } : function (x) { return x.perDollar; };
  for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
    var a = val(list[i]), b = val(list[j]), hi = Math.max(a, b), lo = Math.min(a, b);
    if (kind === 'snack' && list[i].photo === list[j].photo) continue;
    if (hi / lo >= 1.25 && (kind === 'recipe' ? hi - lo >= .2 : hi - lo >= 2)) out.push([list[i], list[j]]);
  }
  return out;
}
var PAIRS = { recipe: pairs('recipe'), snack: pairs('snack') };
function startWin() { W1 = { streak: 0, lives: 3, used: {}, busy: false }; nextWin(); }
function pickPair() {
  var kind = Math.random() < .55 ? 'recipe' : 'snack', pool = PAIRS[kind].filter(function (p) { return !W1.used[p[0].name || p[0].slug] || !W1.used[p[1].name || p[1].slug]; });
  if (!pool.length) { W1.used = {}; pool = PAIRS[kind]; }
  var p = shuffle(pool[rnd(pool.length)]);
  p.forEach(function (x) { W1.used[x.name || x.slug] = 1; });
  return { kind: kind, pair: p };
}
function nextWin() {
  var r = pickPair(); W1.cur = r; W1.busy = false;
  G.textContent = '';
  var hud = el('div', 'hud'); hud.appendChild(el('span', null, 'Which one wins?')); var st = el('span', 'streak', 'Streak: ' + W1.streak + ', tries: ' + W1.lives); st.id = 'streak'; hud.appendChild(st); G.appendChild(hud);
  G.appendChild(el('p', 'q', r.kind === 'recipe' ? 'Which snack costs LESS per serving?' : 'Which gives MORE protein for $1?'));
  var duel = el('div', 'duel');
  var vals = r.pair.map(function (x) { return r.kind === 'recipe' ? x.per : x.perDollar; });
  r.winIdx = vals[0] > vals[1] ? (r.kind === 'recipe' ? 1 : 0) : (r.kind === 'recipe' ? 0 : 1);
  r.pair.forEach(function (x, i) {
    var b = el('button', 'card'); b.type = 'button'; b.setAttribute('aria-label', r.kind === 'recipe' ? x.title : full(x));
    var inn = el('span', 'in'), f = el('span', 'face front'), back = el('span', 'face back');
    var im = el('img'); im.alt = '';
    if (r.kind === 'recipe') { im.src = x.img; f.appendChild(im); f.appendChild(el('span', 'cap', x.title)); }
    else { f.classList.add('ing'); im.src = 'img/ing/' + x.photo + '.webp'; f.appendChild(im); var c = el('span', 'cap', full(x)); c.appendChild(el('small', null, x.size)); f.appendChild(c); }
    back.appendChild(el('span', 'fine nm', r.kind === 'recipe' ? x.title : full(x)));
    if (r.kind === 'recipe') { back.appendChild(el('span', 'big', money(x.per))); back.appendChild(el('span', 'unit', 'per serving')); back.appendChild(el('span', 'fine', 'makes ' + x.yield_ + ', checked ' + x.checked)); }
    else { back.appendChild(el('span', 'big', x.perDollar.toFixed(1) + ' g')); back.appendChild(el('span', 'unit', 'protein per $1')); back.appendChild(el('span', 'fine', money(x.price) + ', ' + x.servings + ' servings, ' + x.protein + ' g each, checked ' + x.checked)); }
    back.setAttribute('aria-hidden', 'true'); inn.appendChild(f); inn.appendChild(back); b.appendChild(inn);
    b.addEventListener('click', function () { answerWin(i, b); });
    duel.appendChild(b);
  });
  G.appendChild(duel);
  var msg = el('p', 'msg', 'Touch the one you think wins.'); msg.id = 'msg'; G.appendChild(msg);
  var row = el('div', 'row'); row.id = 'row'; G.appendChild(row);
}
function recipeLink(row, r) { if (r.kind !== 'recipe') return; var w = r.pair[r.winIdx], a = el('a', 'btn alt', 'See the recipe'); a.href = SITE + w.url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'See the recipe: ' + w.title); row.appendChild(a); }
function answerWin(i, btn) {
  if (W1.busy) return; W1.busy = true;
  var r = W1.cur, ok = i === r.winIdx, cards = G.querySelectorAll('.card'), msg = $('#msg'), row = $('#row');
  cards.forEach(function (c, k) { c.querySelector('.back').removeAttribute('aria-hidden'); c.classList.add('flip'); c.classList.add(k === r.winIdx ? 'right' : 'wrong'); c.disabled = true; });
  var w = r.pair[r.winIdx], wn = r.kind === 'recipe' ? w.title : full(w);
  if (ok) {
    W1.streak++; $('#streak').textContent = 'Streak: ' + W1.streak + ', tries: ' + W1.lives; $('#streak').classList.add('pop');
    msg.textContent = 'Yes! ' + wn + (r.kind === 'recipe' ? ' costs less.' : ' gives more protein per dollar.'); msg.className = 'msg ok'; ding(); celebrate(btn); say(msg.textContent);
    var nb = el('button', 'btn', 'Next'); nb.type = 'button'; nb.addEventListener('click', nextWin); recipeLink(row, r); row.appendChild(nb); nb.focus();
  } else {
    W1.lives--; $('#streak').textContent = 'Streak: ' + W1.streak + ', tries: ' + W1.lives;
    msg.textContent = 'Not this time. ' + wn + (r.kind === 'recipe' ? ' costs less.' : ' gives more protein per dollar.') + (W1.lives > 0 ? ' ' + W1.lives + (W1.lives === 1 ? ' try left.' : ' tries left.') : ' No tries left.'); msg.className = 'msg bad'; buzz(); say(msg.textContent);
    var ov = el('button', 'btn', W1.lives > 0 ? 'Next' : 'See my score'); ov.type = 'button'; ov.addEventListener('click', W1.lives > 0 ? nextWin : overWin); recipeLink(row, r); row.appendChild(ov); ov.focus();
  }
}
function overWin() { var s = W1.streak; overScreen('Your streak', String(s), s === 0 ? 'Tough one. Try again?' : s < 4 ? 'Nice start.' : s < 8 ? 'Sharp. You know your snack prices.' : 'Wow. Price expert!', startWin, 'I got a streak of ' + s + ' on Which one wins? Can you beat me?'); }

/* ---- game 2: guess the cost ---- */
var G2 = null, ROUNDS = 5;
function startGuess() { G2 = { n: 0, lives: 3, score: 0, order: shuffle(RECIPES) }; nextGuess(); }
function options(r) {
  var others = RECIPES.filter(function (x) { return x !== r && Math.abs(x.per - r.per) >= .2 && (Math.max(x.per, r.per) / Math.min(x.per, r.per)) >= 1.25; });
  others.sort(function (a, b) { return Math.abs(a.per - r.per) - Math.abs(b.per - r.per); });
  var picks = [], pool = shuffle(others.slice(0, 6));
  pool.forEach(function (x) { if (picks.length < 2 && picks.every(function (p) { return Math.max(p, x.per) / Math.min(p, x.per) >= 1.25 && Math.abs(p - x.per) >= .2; })) picks.push(x.per); });
  if (picks.length < 2) return null;
  return shuffle([r.per].concat(picks));
}
function nextGuess() {
  if (G2.n >= ROUNDS || G2.lives <= 0) return overGuess();
  var r = G2.order[G2.n % G2.order.length], opts = options(r);
  if (!opts) { G2.order.splice(G2.n % G2.order.length, 1); return nextGuess(); }
  G2.cur = r; G.textContent = '';
  var hud = el('div', 'hud'); hud.appendChild(el('span', null, 'Guess the cost')); hud.appendChild(el('span', 'streak', 'Round ' + (G2.n + 1) + ' of ' + ROUNDS + ', score ' + G2.score + ', tries ' + G2.lives)); G.appendChild(hud);
  var im = el('img', 'guessimg'); im.src = r.img; im.alt = r.title; var la = el('a'); la.target = '_blank'; la.rel = 'noopener'; G2.link = la; la.appendChild(im); G.appendChild(frameImg(la));
  G.appendChild(el('p', 'q', r.title + ': what does one serving cost?'));
  var box = el('div', 'opts');
  opts.forEach(function (v) { var b = el('button', 'opt', money(v)); b.type = 'button'; b.dataset.v = v; b.addEventListener('click', function () { answerGuess(v, box); }); box.appendChild(b); });
  G.appendChild(box);
  var msg = el('p', 'msg', 'Pick a price per serving.'); msg.id = 'msg'; G.appendChild(msg);
  var row = el('div', 'row'); row.id = 'row'; G.appendChild(row);
}
function answerGuess(v, box) {
  var r = G2.cur, ok = v === r.per, msg = $('#msg'), row = $('#row');
  box.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; var bv = +b.dataset.v; if (bv === r.per) b.classList.add('right'); else if (bv === v) b.classList.add('wrong'); });
  if (ok) { G2.score++; ding(); celebrate(box.querySelector('.right')); } else { buzz(); G2.lives--; }
  G2.link.href = SITE + r.url; G2.link.setAttribute('aria-label', 'See the recipe: ' + r.title);
  msg.textContent = (ok ? 'Right! ' : 'Not quite. ') + r.title + ' costs ' + money(r.per) + ' a serving (makes ' + r.yield_ + ', prices checked ' + r.checked + ').'; msg.className = 'msg ' + (ok ? 'ok' : 'bad'); say(msg.textContent);
  var a = el('a', 'btn alt', 'See the recipe'); a.href = SITE + r.url; a.target = '_blank'; a.rel = 'noopener';
  var nb = el('button', 'btn', (G2.n + 1 >= ROUNDS || G2.lives <= 0) ? 'See my score' : 'Next'); nb.type = 'button'; nb.addEventListener('click', function () { G2.n++; nextGuess(); });
  row.appendChild(a); row.appendChild(nb); nb.focus();
}
function overGuess() { var s = G2.score; overScreen('Your score', s + ' / ' + ROUNDS, s <= 1 ? 'Snack prices are tricky. Try again!' : s < 5 ? 'Nice guessing.' : 'Perfect. You read the aisle like a pro.', startGuess, 'I scored ' + s + ' out of ' + ROUNDS + ' on Guess the cost. Can you beat me?', s / ROUNDS); }

/* ---- game 3: where is it from (new set every week) ---- */
var REGIONS = ['Northeast', 'Midwest', 'South', 'West'], G3 = null, ROUNDS3 = 10;
function weekIndex(iso) { var d = Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)); return Math.floor((d - Date.UTC(2026, 0, 5)) / 604800000); }
function weeklyDishes() { var w = weekIndex(TODAY); return shuffle(DISH.dishes, rng(w * 7919 + 13)).slice(0, ROUNDS3); }
function startWhere() { G3 = { n: 0, lives: 3, score: 0, order: weeklyDishes() }; nextWhere(); }
function nextWhere() {
  if (G3.n >= ROUNDS3 || G3.lives <= 0) return overWhere();
  var d = G3.order[G3.n]; G3.cur = d; G.textContent = '';
  var hud = el('div', 'hud'); hud.appendChild(el('span', null, 'Where\'s it from?')); hud.appendChild(el('span', 'streak', 'Dish ' + (G3.n + 1) + ' of ' + ROUNDS3 + ', score ' + G3.score + ', tries ' + G3.lives)); G.appendChild(hud);
  G.appendChild(el('p', 'q', 'Which part of the U.S. is this dish from?'));
  var wi = el('img', 'dishimg'); wi.src = d.photo; wi.alt = d.name; G.appendChild(frameImg(wi));
  G.appendChild(el('p', 'dishname', d.name));
  var box = el('div', 'regions');
  REGIONS.forEach(function (r) { var b = el('button', 'opt', r); b.type = 'button'; b.dataset.r = r; b.addEventListener('click', function () { answerWhere(r, box); }); box.appendChild(b); });
  G.appendChild(box);
  G.appendChild(el('p', 'srcline', 'New dishes every week. Regions: U.S. Census Bureau. Origins: Wikipedia, checked ' + DISH.checked + '.'));
  var msg = el('p', 'msg', 'Pick a region.'); msg.id = 'msg'; G.appendChild(msg);
  var row = el('div', 'row'); row.id = 'row'; G.appendChild(row);
}
function answerWhere(r, box) {
  var d = G3.cur, ok = r === d.region, msg = $('#msg'), row = $('#row');
  box.querySelectorAll('.opt').forEach(function (b) { b.disabled = true; if (b.dataset.r === d.region) b.classList.add('right'); else if (b.dataset.r === r) b.classList.add('wrong'); });
  if (ok) { G3.score++; ding(); celebrate(box.querySelector('.right')); } else { buzz(); G3.lives--; }
  msg.textContent = (ok ? 'Right! ' : 'Not quite. ') + d.name + ' is from ' + d.where + ' (' + d.region + ').'; msg.className = 'msg ' + (ok ? 'ok' : 'bad'); say(msg.textContent);
  var a = el('a', 'btn alt', 'Read about it'); a.href = d.url; a.target = '_blank'; a.rel = 'noopener';
  var nb = el('button', 'btn', (G3.n + 1 >= ROUNDS3 || G3.lives <= 0) ? 'See my score' : 'Next'); nb.type = 'button'; nb.addEventListener('click', function () { G3.n++; nextWhere(); });
  row.appendChild(a); row.appendChild(nb); nb.focus();
}
function overWhere() { var s = G3.score; overScreen('Your score', s + ' / ' + ROUNDS3, s <= 3 ? 'Time for a food road trip. Try again!' : s < ROUNDS3 ? 'Nice. You know your American food.' : 'Perfect. A true food geographer!', startWhere, 'I scored ' + s + ' out of ' + ROUNDS3 + ' on Where’s it from? Can you beat me?', s / ROUNDS3); }

/* ---- game 4: find the pot ---- */
var FOODS = [['Clam chowder', '#F3E9D2', 'clam_chowder'], ['Chicken noodle soup', '#F1D27A', 'chicken_noodle'], ['Tomato soup', '#EE7B5E', 'tomato_soup'], ['Gumbo', '#C98B5A', 'gumbo'], ['Chili', '#D9654A', 'chili'], ['Maryland crab soup', '#E0794E', 'maryland_crab_soup'], ['Split pea soup', '#A9C06A', 'pea_soup']];
/* mark: 'all' = the gold pot stays gold the whole shuffle, 'fade' = gold until the first move ends, 'none' = gold only while it is shown. ramp = start slow, speed up every 3 seconds. */
var LEVELS = [
  { cols: 3, ms: 1100, steps: 5, par: 2, mark: 'fade' }, { cols: 3, ms: 950, steps: 6, par: 3, mark: 'fade' }, { cols: 4, ms: 1000, steps: 6, par: 3, mark: 'fade' },
  { cols: 4, ms: 900, steps: 7, par: 4, mark: 'fade' }, { cols: 4, ms: 820, steps: 7, par: 4, mark: 'none' }, { cols: 4, ms: 760, steps: 8, par: 5, mark: 'none' },
  { cols: 5, ms: 900, steps: 8, par: 6, mark: 'none' }, { cols: 5, ms: 800, steps: 9, par: 7, mark: 'none' }, { cols: 5, ms: 720, steps: 9, par: 8, mark: 'none' },
  { cols: 5, ms: 1000, par: 12, mark: 'none', ramp: 15000 }];
var G4 = null, token = 0;
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function levelCfg(n) {
  var c = Object.assign({}, LEVELS[Math.min(n, LEVELS.length - 1)]);
  if (n >= LEVELS.length) { c.ms = Math.max(700, 1000 - 40 * (n - LEVELS.length + 1)); c.ramp += 3000 * (n - LEVELS.length + 1); }
  if (reduce) { c.ms = Math.max(c.ms, 600); c.par = Math.max(1, Math.ceil(c.par / 2)); if (c.steps) c.steps = Math.ceil(c.steps * .7); if (c.ramp) c.ramp = Math.round(c.ramp * .6); }
  return c;
}
function startPot() { G4 = { level: 0, lives: 3, foods: shuffle(FOODS) }; playPot(); }
async function playPot() {
  var my = ++token, cfg = levelCfg(G4.level), food = G4.foods[G4.level % G4.foods.length], n = cfg.cols * cfg.cols;
  G.textContent = '';
  var hud = el('div', 'hud'); hud.appendChild(el('span', null, 'Find the pot')); hud.appendChild(el('span', 'streak', 'Level ' + (G4.level + 1) + ', ' + n + ' pots, tries left: ' + G4.lives)); G.appendChild(hud);
  var q = el('p', 'q', 'Remember the gold pot. It hides the ' + food[0] + '.'); var fi = el('img', 'foodimg'); fi.src = 'img/dish/' + food[2] + '.jpg'; fi.alt = food[0]; G.appendChild(frameImg(fi)); G.appendChild(q);
  var Wd = Math.min(G.clientWidth, 420), cell = Wd / cfg.cols, board = el('div', 'board'); board.style.width = Wd + 'px'; board.style.height = Wd + 'px';
  var pots = [], slot = [];
  function place(p, s) { p.style.transform = 'translate(' + ((s % cfg.cols) * cell + cell * .03) + 'px,' + (Math.floor(s / cfg.cols) * cell + cell * .03) + 'px)'; }
  for (var i = 0; i < n; i++) { (function (i) {
    var p = el('button', 'pot'); p.type = 'button'; p.style.width = p.style.height = (cell * .94) + 'px'; p.setAttribute('aria-label', 'Pot ' + (i + 1)); p.disabled = true;
    p.appendChild(el('span', 'lid')); p.appendChild(el('span', 'bodyp')); var f = el('span', 'food'); f.style.background = food[1]; p.appendChild(f);
    slot[i] = i; place(p, i); board.appendChild(p); pots.push(p); p.addEventListener('click', function () { pick(i); });
  })(i); }
  G.appendChild(board);
  var msg = el('p', 'msg', ''); msg.id = 'msg'; G.appendChild(msg); var row = el('div', 'row'); row.id = 'row'; G.appendChild(row);
  say('Level ' + (G4.level + 1) + '. Remember the gold pot. It hides the ' + food[0] + '.');
  var target = rnd(n); pots[target].classList.add('up', 'mark');
  await sleep(2200); if (my !== token) return; pots[target].classList.remove('up'); await sleep(700); if (my !== token) return;
  if (cfg.mark === 'fade') q.textContent = 'Follow the gold pot. It turns red after the first move.'; else { pots[target].classList.remove('mark'); q.textContent = 'Watch the pots.'; }
  async function step(ms) {
    var idx = shuffle(pots.map(function (_, k) { return k; })), moves = [], par = Math.min(cfg.par, Math.floor(n / 2));
    for (var m = 0; m < par; m++) moves.push([idx[2 * m], idx[2 * m + 1]]);
    pots.forEach(function (p) { p.style.transitionDuration = ms + 'ms'; });
    moves.forEach(function (mv) { var t = slot[mv[0]]; slot[mv[0]] = slot[mv[1]]; slot[mv[1]] = t; place(pots[mv[0]], slot[mv[0]]); place(pots[mv[1]], slot[mv[1]]); });
    await sleep(ms + 60);
  }
  if (cfg.ramp) {
    var t0 = Date.now(), ms = cfg.ms; q.textContent = 'Slow at first. Every 3 seconds it gets faster.'; var lastTier = 0;
    pots[target].classList.remove('mark');
    while (Date.now() - t0 < cfg.ramp) { var tier = Math.floor((Date.now() - t0) / 3000); if (tier !== lastTier) { lastTier = tier; ms = Math.max(170, ms * .8); } await step(ms); if (my !== token) return; }
  } else {
    for (var k = 0; k < cfg.steps; k++) { await step(cfg.ms); if (my !== token) return; if (k === 0 && cfg.mark === 'fade') pots[target].classList.remove('mark'); }
  }
  q.textContent = 'Which pot hides the ' + food[0] + '? Tap it.'; say(q.textContent);
  pots.forEach(function (p) { p.disabled = false; }); G4.phase = 'pick';
  function pick(i) {
    if (G4.phase !== 'pick') return; G4.phase = 'done'; pots.forEach(function (p) { p.disabled = true; });
    var ok = i === target; pots[target].classList.add('up'); pots[i].classList.add(ok ? 'right' : 'wrong');
    if (ok) { ding(); celebrate(pots[i]); msg.textContent = 'Yes! Level ' + (G4.level + 1) + ' cleared. Next one is harder.'; msg.className = 'msg ok'; var nb = el('button', 'btn', 'Next level'); nb.type = 'button'; nb.addEventListener('click', function () { G4.level++; playPot(); }); row.appendChild(nb); nb.focus(); }
    else { buzz(); G4.lives--; msg.className = 'msg bad'; if (G4.lives > 0) { msg.textContent = 'Not that one. The ' + food[0] + ' was in the open pot. ' + G4.lives + (G4.lives === 1 ? ' try left.' : ' tries left.'); var rt = el('button', 'btn', 'Try this level again'); rt.type = 'button'; rt.addEventListener('click', playPot); row.appendChild(rt); rt.focus(); } else { msg.textContent = 'Not that one. The ' + food[0] + ' was in the open pot. No tries left.'; var ov = el('button', 'btn', 'See my score'); ov.type = 'button'; ov.addEventListener('click', overPot); row.appendChild(ov); ov.focus(); } }
    say(msg.textContent);
  }
}
function overPot() { token++; var s = G4.level; overScreen('Levels cleared', String(s), s === 0 ? 'Keep your eyes on the pot. Try again!' : s < 3 ? 'Good eyes.' : s < 6 ? 'Sharp! Hard to fool.' : 'Unreal focus!', startPot, 'I cleared ' + s + ' levels of Find the pot. Can you beat me?'); }

/* ---- game 5: holiday match (12, then 16, then 20 cards) ---- */
var G5 = null, MATCH_PAIRS = [6, 8, 10];
function startMatch(lv) {
  lv = lv || 0; var np = Math.min(MATCH_PAIRS[lv], RECIPES.length), picks = shuffle(RECIPES).slice(0, np), deck = shuffle(picks.concat(picks));
  G5 = { deck: deck, first: null, lock: false, moves: 0, found: 0, np: np, lv: lv };
  G.textContent = '';
  var hud = el('div', 'hud'); hud.appendChild(el('span', null, 'Holiday match: ' + deck.length + ' cards')); var st = el('span', 'streak', 'Moves: 0'); st.id = 'moves'; hud.appendChild(st); G.appendChild(hud);
  var sz = el('div', 'modes'); MATCH_PAIRS.forEach(function (n2, i2) { var bb = el('button', 'mode', (n2 * 2) + ' cards'); bb.type = 'button'; bb.setAttribute('aria-pressed', i2 === lv); bb.addEventListener('click', function () { startMatch(i2); }); sz.appendChild(bb); }); G.appendChild(sz);
  G.appendChild(el('p', 'q', 'Find the ' + np + ' matching pairs.'));
  var grid = el('div', 'mgrid'); grid.style.gridTemplateColumns = 'repeat(' + (deck.length === 20 ? 5 : 4) + ',1fr)';
  deck.forEach(function (r, i) {
    var b = el('button', 'mc'); b.type = 'button'; b.setAttribute('aria-label', 'Card ' + (i + 1)); var in1 = el('span', 'min'), fr = el('span', 'mface mfront', '\u2605'), bk = el('span', 'mface mback'); var im = el('img'); im.src = r.img; im.alt = ''; bk.appendChild(im);
    in1.appendChild(fr); in1.appendChild(bk); b.appendChild(in1); b.addEventListener('click', function () { flip(b, i); }); grid.appendChild(b);
  });
  G.appendChild(grid); var msg = el('p', 'msg', 'Touch a card.'); msg.id = 'msg'; G.appendChild(msg);
}
function flip(b, i) {
  if (G5.lock || b.classList.contains('open') || b.classList.contains('done')) return;
  b.classList.add('open'); b.setAttribute('aria-label', G5.deck[i].title); var g = G5;
  if (G5.first === null) { G5.first = [b, i]; return; }
  var a = G5.first; G5.first = null; G5.moves++; $('#moves').textContent = 'Moves: ' + G5.moves;
  if (G5.deck[a[1]].slug === G5.deck[i].slug) {
    a[0].classList.add('done'); b.classList.add('done'); G5.found++; ding(); celebrate(b); $('#msg').textContent = 'Match! ' + G5.deck[i].title; say('Match, ' + G5.deck[i].title);
    if (G5.found === G5.np) setTimeout(function () {
      var m = g.moves, nx = Math.min(g.lv + 1, MATCH_PAIRS.length - 1), more = g.lv < MATCH_PAIRS.length - 1;
      overScreen(g.deck.length + ' cards done in', m + ' moves', more ? 'Great! Tap the button for the next board.' : 'All boards cleared. Amazing memory!', function () { startMatch(nx); }, 'I cleared a ' + g.deck.length + '-card holiday memory board in ' + m + ' moves. Can you beat me?', null, more ? 'Next board: ' + (MATCH_PAIRS[nx] * 2) + ' cards' : 'Play again');
    }, 900);
  } else {
    G5.lock = true; buzz(); setTimeout(function () { [a[0], b].forEach(function (x) { x.classList.remove('open'); x.setAttribute('aria-label', 'Card'); }); g.lock = false; }, reduce ? 1400 : 900);
  }
}

/* ---- games 6 to 8: build the dish, left or right, origin story (new set every week) ---- */
function weeklyN(salt, n) { return shuffle(DISH.dishes, rng(weekIndex(TODAY) * 7919 + salt)).slice(0, n); }
function chipText(a) { return a; }
var G6 = null, ROUNDS6 = 8;
function startBuild() { G6 = { n: 0, lives: 3, score: 0, order: weeklyN(31, ROUNDS6) }; nextBuild(); }
function nextBuild() {
  if (G6.n >= ROUNDS6 || G6.lives <= 0) return overBuild();
  var d = G6.order[G6.n]; G6.cur = d; G6.sel = {}; G.textContent = '';
  var hud = el('div', 'hud'); hud.appendChild(el('span', null, 'Build the dish')); hud.appendChild(el('span', 'streak', 'Dish ' + (G6.n + 1) + ' of ' + ROUNDS6 + ', score ' + G6.score + ', tries ' + G6.lives)); G.appendChild(hud);
  var im = el('img', 'dishimg'); im.src = d.photo; im.alt = d.name; G.appendChild(frameImg(im));
  G.appendChild(el('p', 'q', 'What goes in: ' + d.name + '?'));
  G.appendChild(el('p', 'small', 'Tap the ingredients that belong. Tap again to remove one.'));
  var chips = shuffle(d.ingr.concat(shuffle(d.decoys).slice(0, 3))), box = el('div', 'chips');
  chips.forEach(function (c) { var b = el('button', 'chip', c); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { var on = !G6.sel[c]; G6.sel[c] = on; b.setAttribute('aria-pressed', on); b.classList.toggle('sel', on); }); box.appendChild(b); });
  G.appendChild(box);
  var msg = el('p', 'msg', ''); msg.id = 'msg'; G.appendChild(msg); var row = el('div', 'row'); row.id = 'row';
  var ck = el('button', 'btn', 'Check my plate'); ck.type = 'button'; ck.addEventListener('click', function () {
    var good = 0, bad = 0; box.querySelectorAll('.chip').forEach(function (b) { b.disabled = true; var c = b.textContent, inn = d.ingr.indexOf(c) >= 0, sel = !!G6.sel[c]; if (inn && sel) { good++; b.classList.add('right'); } else if (inn) b.classList.add('missed'); else if (sel) { bad++; b.classList.add('wrong'); } else b.classList.add('fake'); });
    var ok = good === d.ingr.length && bad === 0; if (ok) { G6.score++; ding(); celebrate(ck); } else { buzz(); G6.lives--; }
    msg.textContent = ok ? 'Perfect plate! All ' + d.ingr.length + ' ingredients.' : 'You found ' + good + ' of ' + d.ingr.length + (bad ? ' and added ' + bad + ' that do not belong.' : '.') + ' Green is right, dashed means you missed it, red does not belong.'; msg.className = 'msg ' + (ok ? 'ok' : 'bad'); say(msg.textContent);
    row.textContent = ''; var nb = el('button', 'btn', (G6.n + 1 >= ROUNDS6 || G6.lives <= 0) ? 'See my score' : 'Next'); nb.type = 'button'; nb.addEventListener('click', function () { G6.n++; nextBuild(); }); row.appendChild(nb); nb.focus();
  }); row.appendChild(ck); G.appendChild(row);
}
function overBuild() { var s = G6.score; overScreen('Your score', s + ' / ' + ROUNDS6, s <= 2 ? 'Time to peek in the kitchen. Try again!' : s < ROUNDS6 ? 'Nice. You know what goes in a plate.' : 'Perfect. Head chef!', startBuild, 'I scored ' + s + ' out of ' + ROUNDS6 + ' on Build the dish. Can you beat me?', s / ROUNDS6); }

var G7 = null, ROUNDS7 = 8;
function startLR() { G7 = { n: 0, lives: 3, score: 0, order: weeklyN(57, ROUNDS7) }; nextLR(); }
function nextLR() {
  if (G7.n >= ROUNDS7 || G7.lives <= 0) return overLR();
  var d = G7.order[G7.n]; G7.cur = d; G.textContent = '';
  var hud = el('div', 'hud'); hud.appendChild(el('span', null, 'Left or right?')); hud.appendChild(el('span', 'streak', 'Dish ' + (G7.n + 1) + ' of ' + ROUNDS7 + ', score ' + G7.score + ', tries ' + G7.lives)); G.appendChild(hud);
  var im = el('img', 'dishimg'); im.src = d.photo; im.alt = d.name; G.appendChild(frameImg(im));
  G.appendChild(el('p', 'q', 'Which list is exactly ' + d.name + '?'));
  var swaps = Math.min(2, d.decoys.length, d.ingr.length - 1), bad = d.ingr.slice(), dec = shuffle(d.decoys);
  shuffle(bad.map(function (_, i) { return i; })).slice(0, swaps).forEach(function (i, k) { bad[i] = dec[k]; });
  var lists = shuffle([{ list: d.ingr, ok: true }, { list: shuffle(bad), ok: false }]), box = el('div', 'lr');
  lists.forEach(function (L, i) {
    var b = el('button', 'listbtn'); b.type = 'button'; b.appendChild(el('span', 'lhead', i ? 'Right' : 'Left')); var ul = el('ul'); shuffle(L.list).forEach(function (x) { ul.appendChild(el('li', null, x)); }); b.appendChild(ul); b.dataset.ok = L.ok ? '1' : '0';
    b.addEventListener('click', function () { answerLR(b, box, d); }); box.appendChild(b);
  });
  G.appendChild(box); var msg = el('p', 'msg', 'Tap the list you trust.'); msg.id = 'msg'; G.appendChild(msg); var row = el('div', 'row'); row.id = 'row'; G.appendChild(row);
}
function answerLR(b, box, d) {
  var ok = b.dataset.ok === '1', msg = $('#msg'), row = $('#row');
  box.querySelectorAll('.listbtn').forEach(function (x) { x.disabled = true; if (x.dataset.ok === '1') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
  if (ok) { G7.score++; ding(); celebrate(b); } else { buzz(); G7.lives--; }
  msg.textContent = (ok ? 'Right! ' : 'Not quite. ') + 'The classic list for ' + d.name + ' is the green one.'; msg.className = 'msg ' + (ok ? 'ok' : 'bad'); say(msg.textContent);
  var nb = el('button', 'btn', (G7.n + 1 >= ROUNDS7 || G7.lives <= 0) ? 'See my score' : 'Next'); nb.type = 'button'; nb.addEventListener('click', function () { G7.n++; nextLR(); }); row.appendChild(nb); nb.focus();
}
function overLR() { var s = G7.score; overScreen('Your score', s + ' / ' + ROUNDS7, s <= 2 ? 'Tricky lists! Try again.' : s < ROUNDS7 ? 'Sharp eyes.' : 'Perfect. Nothing gets past you!', startLR, 'I scored ' + s + ' out of ' + ROUNDS7 + ' on Left or right? Can you beat me?', s / ROUNDS7); }

var G8 = null, ROUNDS8 = 8, MODE8 = 6;
function startOrigin() { G8 = { n: 0, lives: 3, score: 0, order: weeklyN(83, ROUNDS8) }; nextOrigin(); }
function showStory(d, parent) {
  var b = el('div', 'story'); b.appendChild(el('p', 'where', d.where + ' (' + d.region + ')')); b.appendChild(el('p', null, d.story)); var a = el('a', 'btn alt', 'Read about it'); a.href = d.url; a.target = '_blank'; a.rel = 'noopener'; b.appendChild(a); parent.appendChild(b);
}
function nextOrigin() {
  if (G8.n >= ROUNDS8 || G8.lives <= 0) return overOrigin();
  var d = G8.order[G8.n]; G8.cur = d; G.textContent = '';
  var hud = el('div', 'hud'); hud.appendChild(el('span', null, 'Origin story')); hud.appendChild(el('span', 'streak', 'Dish ' + (G8.n + 1) + ' of ' + ROUNDS8 + ', points ' + G8.score + ', tries ' + G8.lives)); G.appendChild(hud);
  var mode = el('div', 'modes'); 
  var im = el('img', 'dishimg'); im.src = d.photo; im.alt = d.name; G.appendChild(frameImg(im));
  G.appendChild(el('p', 'q', 'Where was ' + d.name + ' born?'));
  var mode = el('div', 'modes'); [6, 4, 2].forEach(function (m) { var b = el('button', 'mode', m + ' choices, ' + (m === 6 ? 3 : m === 4 ? 2 : 1) + ' pt' + (m === 2 ? '' : 's')); b.type = 'button'; b.setAttribute('aria-pressed', MODE8 === m); b.addEventListener('click', function () { MODE8 = m; nextOrigin(); }); mode.appendChild(b); }); G.appendChild(mode);
  var msg = el('p', 'msg', ''); msg.id = 'msg'; var row = el('div', 'row'), st = el('div', 'storybox'); row.id = 'row'; st.id = 'story';
  var pts = MODE8 === 6 ? 3 : MODE8 === 4 ? 2 : 1;
  function finish(ok) { if (ok) { G8.score += pts; ding(); } else { buzz(); G8.lives--; } msg.textContent = ok ? 'Yes! +' + pts + (pts === 1 ? ' point' : ' points') : 'Not this time. 0 points.'; msg.className = 'msg ' + (ok ? 'ok' : 'bad'); say(msg.textContent + ' ' + d.where); showStory(d, st); row.textContent = ''; var nb = el('button', 'btn', (G8.n + 1 >= ROUNDS8 || G8.lives <= 0) ? 'See my score' : 'Next'); nb.type = 'button'; nb.addEventListener('click', function () { G8.n++; nextOrigin(); }); row.appendChild(nb); nb.focus(); }
  {
    var others = shuffle(DISH.dishes.filter(function (x) { return x.where !== d.where; })), seen = {}, opts = [d.where]; seen[d.where] = 1;
    others.forEach(function (x) { if (opts.length < MODE8 && !seen[x.where]) { seen[x.where] = 1; opts.push(x.where); } });
    var box = el('div', 'regions'); shuffle(opts).forEach(function (o) { var b = el('button', 'opt', o); b.type = 'button'; b.dataset.o = o; b.addEventListener('click', function () { box.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; if (x.dataset.o === d.where) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); }); finish(o === d.where); }); box.appendChild(b); }); G.appendChild(box);
  }
  G.appendChild(st); G.appendChild(msg); G.appendChild(row);
}
function overOrigin() { var s = G8.score, mx = ROUNDS8 * 3; overScreen('Your points', s + ' / ' + mx, s <= 6 ? 'Now you know a few food stories. Try again!' : s < mx ? 'Nice. You know where food comes from.' : 'Perfect. A food historian!', startOrigin, 'I scored ' + s + ' out of ' + mx + ' points on Origin story. Can you beat me?', s / mx); }

/* ---- game 9: stop the star (Christmas Tree Veggie Tray). The photo is grey until the star lands on top. ---- */
var G9 = null, STAR9 = { x: 49.67, y: 16, r: 34, w: 21.67 }, LIGHTS9 = [[54.6, 34.8], [42.1, 38.2], [58.2, 46.9], [34.4, 51.8], [47.6, 57.5], [72.1, 65.1], [32.8, 67.4], [58.6, 67.6]];
function startStar() { G9 = { level: 0, lives: 3, a: 150, run: false, tk: token }; drawStar(); }
function starPos(st, a) { var r = a * Math.PI / 180; st.style.left = (50 + STAR9.r * Math.sin(r) - STAR9.w / 2) + '%'; st.style.top = (50 - STAR9.r * Math.cos(r) - STAR9.w / 2) + '%'; st.style.transform = 'rotate(' + (a * 2) + 'deg)'; }
function drawStar() {
  var g = G9; G.textContent = '';
  var hud = el('div', 'hud'); hud.appendChild(el('span', null, 'Stop the star')); var sc = el('span', 'streak', 'Trees lit: ' + g.level + ', tries ' + g.lives); hud.appendChild(sc); G.appendChild(hud);
  G.appendChild(el('p', 'q', 'Stop the star on top of the tree to light it up.'));
  var stage = el('div', 'starstage'), base = el('img', 'sbase'), slot = el('div', 'sslot'), st = el('img', 'sstar');
  base.src = 'img/star/tree-base.webp'; base.alt = 'A Christmas tree made of broccoli and cherry tomatoes on a dark board, in black and white'; st.src = 'img/star/star.webp'; st.alt = '';
  slot.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,6 61,38 95,38 67,58 78,91 50,71 22,91 33,58 5,38 39,38" /></svg>';
  slot.style.left = (STAR9.x - STAR9.w / 2) + '%'; slot.style.top = (STAR9.y - STAR9.w / 2) + '%';
  stage.appendChild(base); LIGHTS9.forEach(function (p, i) { var l = el('span', 'slight'); l.style.left = p[0] + '%'; l.style.top = p[1] + '%'; l.style.animationDelay = (i * .13) + 's'; stage.appendChild(l); });
  stage.appendChild(slot); stage.appendChild(st); G.appendChild(stage);
  var row = el('div', 'row'), stop = el('button', 'btn sstop', 'Stop the star'); stop.type = 'button'; row.appendChild(stop); G.appendChild(row);
  var msg = el('p', 'msg', 'Tap the button or the picture when the star is on top.'); msg.id = 'msg'; G.appendChild(msg);
  var mk = el('p', 'smake'), a = el('a', null, 'Make this tree: Christmas Tree Veggie Tray With Yogurt Ranch'); a.href = SITE + '/recipes/christmas-tree-veggie-tray-yogurt-ranch/'; a.target = '_blank'; a.rel = 'noopener'; mk.appendChild(a); G.appendChild(mk);
  var speed = (reduce ? 70 : 120) + g.level * (reduce ? 12 : 28), dir = g.level % 2 ? -1 : 1, tol = Math.max(7, 13 - g.level), last = null;
  g.a = 150 + rnd(120); g.run = true; starPos(st, g.a);
  function tick(t) {
    if (G9 !== g || g.tk !== token || !g.run || !document.body.contains(st)) return;
    if (last != null) g.a = (g.a + dir * speed * Math.min(.05, (t - last) / 1000) + 360) % 360;
    last = t; starPos(st, g.a); requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function halt() {
    if (!g.run || G9 !== g) return; g.run = false; stop.disabled = true;
    var d = g.a > 180 ? g.a - 360 : g.a;
    if (Math.abs(d) <= tol) {
      g.level++; st.style.transition = 'left .25s,top .25s,transform .25s'; starPos(st, 0); stage.classList.add('lit'); ding(); celebrate(stage);
      sc.textContent = 'Trees lit: ' + g.level + ', tries ' + g.lives; msg.className = 'msg ok'; msg.textContent = 'The tree lights up! Next one is faster.'; say('The tree lights up. Trees lit: ' + g.level);
      setTimeout(function () { if (G9 === g && g.tk === token) drawStar(); }, reduce ? 2600 : 2000);
    } else {
      g.lives--; buzz(); sc.textContent = 'Trees lit: ' + g.level + ', tries ' + g.lives; msg.className = 'msg bad';
      msg.textContent = (d > 0 === (dir > 0) ? 'Too late.' : 'Too early.') + (g.lives > 0 ? ' Try again.' : ''); say(msg.textContent);
      setTimeout(function () { if (G9 !== g || g.tk !== token) return; if (g.lives <= 0) return overStar(); drawStar(); }, 1100);
    }
  }
  stop.addEventListener('click', halt); stage.addEventListener('click', halt); stop.focus();
}
function overStar() { var s = G9.level; overScreen('Trees lit', String(s), s === 0 ? 'So close. Try again?' : s < 4 ? 'Nice timing.' : s < 8 ? 'Sharp eyes and quick hands.' : 'Star of the party!', startStar, 'I lit ' + s + ' Christmas tree' + (s === 1 ? '' : 's') + ' in the Stop the star game. Can you beat me?'); }

var CUR = 'win';
var bottom = el('div', 'bottomstrip'); bottom.id = 'bottomstrip'; G.parentNode.insertBefore(bottom, $('#notes'));
function refreshStrip() { bottom.textContent = ''; bottom.appendChild(recipeStrip('Hungry? Make one of these')); }
/* ---- tabs ---- */
var KEYS = ['win', 'guess', 'where', 'pot', 'match', 'build', 'lr', 'origin', 'star'], tabs = {}, STARTS = { star: startStar, win: startWin, guess: startGuess, where: startWhere, pot: startPot, match: startMatch, build: startBuild, lr: startLR, origin: startOrigin };
KEYS.forEach(function (k) { tabs[k] = $('#tab-' + k); });
function select(k, focus) { token++; CUR = k; refreshStrip(); KEYS.forEach(function (t) { tabs[t].setAttribute('aria-selected', t === k); tabs[t].tabIndex = t === k ? 0 : -1; }); STARTS[k](); if (focus) tabs[k].focus(); }
KEYS.forEach(function (k, i) {
  tabs[k].addEventListener('click', function () { select(k); });
  tabs[k].addEventListener('keydown', function (e) { var L = KEYS.length; if (e.key === 'ArrowRight') select(KEYS[(i + 1) % L], true); else if (e.key === 'ArrowLeft') select(KEYS[(i + L - 1) % L], true); });
});
select(KEYS.indexOf(Q.get('game')) >= 0 ? Q.get('game') : 'win');
window.__games = { startMatch: startMatch, startWin: startWin, RECIPES: RECIPES, SNACKS: SNACKS, state: function () { return { W1: W1, G2: G2, G3: G3, G4: G4, G5: G5, G6: G6, G7: G7, G8: G8 }; }, weekly: weeklyDishes };
})();
