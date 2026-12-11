/* Photo viewer for recipe pages: open, zoom (buttons, wheel, pinch), move, previous and next, close.
   No library. The large file is requested only when the viewer opens. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('a.zoom'));
  if (!links.length) return;
  var box, img, cap, index = 0, scale = 1, x = 0, y = 0, opener = null;
  var pointers = {}, start = null, moved = false, pinch = 0;

  function button(label, text, action, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.textContent = text;
    if (cls) b.className = cls;
    b.addEventListener('click', action);
    return b;
  }

  function apply() {
    img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
  }

  function zoom(next) {
    scale = Math.min(5, Math.max(1, next));
    if (scale === 1) { x = 0; y = 0; }
    apply();
  }

  function show(i) {
    index = (i + links.length) % links.length;
    var a = links[index];
    img.src = a.getAttribute('href');
    img.alt = a.querySelector('img').alt;
    cap.textContent = a.getAttribute('data-cap') + ' (' + (index + 1) + ' of ' + links.length + ')';
    zoom(1);
  }

  function close() {
    box.hidden = true;
    img.removeAttribute('src');
    document.body.style.overflow = '';
    if (opener) opener.focus();
  }

  function two() {
    var p = Object.keys(pointers).map(function (k) { return pointers[k]; });
    return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
  }

  function build() {
    box = document.createElement('div');
    box.className = 'viewer sans';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Photo viewer');
    var stage = document.createElement('div');
    stage.className = 'viewer-stage';
    img = document.createElement('img');
    stage.appendChild(img);
    var bar = document.createElement('div');
    bar.className = 'viewer-bar';
    cap = document.createElement('div');
    cap.className = 'viewer-cap';
    cap.setAttribute('aria-live', 'polite');
    bar.appendChild(cap);
    if (links.length > 1) bar.appendChild(button('Previous photo', '\u2039', function () { show(index - 1); }));
    bar.appendChild(button('Zoom out', '\u2212', function () { zoom(scale / 1.5); }));
    bar.appendChild(button('Zoom in', '+', function () { zoom(scale * 1.5); }));
    if (links.length > 1) bar.appendChild(button('Next photo', '\u203A', function () { show(index + 1); }));
    box.appendChild(button('Close', '\u00D7', close, 'viewer-close'));
    box.appendChild(stage);
    box.appendChild(bar);
    document.body.appendChild(box);

    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      zoom(scale * (e.deltaY < 0 ? 1.2 : 1 / 1.2));
    }, { passive: false });

    stage.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      stage.setPointerCapture(e.pointerId);
      if (Object.keys(pointers).length === 2) { pinch = two(); moved = true; }
      else { start = { x: e.clientX, y: e.clientY, ox: x, oy: y, onImage: e.target === img }; moved = false; }
    });

    stage.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pointers).length === 2) {
        var d = two();
        if (pinch) zoom(scale * d / pinch);
        pinch = d;
        return;
      }
      if (!start) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
      if (scale > 1) { x = start.ox + dx; y = start.oy + dy; apply(); }
    });

    function up(e) {
      if (!pointers[e.pointerId]) return;
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length) { start = null; pinch = 0; return; }
      pinch = 0;
      if (!start) return;
      var dx = e.clientX - start.x;
      if (e.type === 'pointerup') {
        if (scale === 1 && Math.abs(dx) > 60 && links.length > 1) show(index + (dx < 0 ? 1 : -1));
        else if (!moved && !start.onImage) close();
      }
      start = null;
    }
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);

    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(index + 1);
      else if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === '+' || e.key === '=') zoom(scale * 1.5);
      else if (e.key === '-') zoom(scale / 1.5);
      else if (e.key === 'Tab') {
        var f = Array.prototype.slice.call(box.querySelectorAll('button'));
        var at = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if (!box) build();
      opener = a;
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      show(i);
      box.querySelector('.viewer-close').focus();
    });
  });
}());
