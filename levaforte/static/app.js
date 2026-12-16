// Larger text: the choice is remembered on this device.
document.querySelectorAll('.textsize').forEach(function (btn) {
  var label = btn.querySelector('.textsize-label');
  var mark = btn.querySelector('.aa');
  function show() {
    var big = document.documentElement.classList.contains('big');
    label.textContent = big ? btn.dataset.normal : btn.dataset.bigger;
    mark.textContent = big ? 'A−' : 'A+';
    btn.setAttribute('aria-pressed', big ? 'true' : 'false');
    btn.setAttribute('aria-label', btn.dataset.bigger);
  }
  btn.addEventListener('click', function () {
    var big = document.documentElement.classList.toggle('big');
    try { localStorage.setItem('lf-text', big ? 'big' : 'normal'); } catch (e) {}
    show();
  });
  show();
});

document.querySelectorAll('.print').forEach(function (btn) {
  btn.addEventListener('click', function () { window.print(); });
});

// Signup form: while no email tool is connected (empty action), nothing is sent
// and the visitor is told that signups are not open yet.
document.querySelectorAll('form.signup').forEach(function (form) {
  if (form.getAttribute('action')) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = form.querySelector('.form-msg');
    msg.textContent = form.dataset.closed;
    msg.hidden = false;
  });
});
