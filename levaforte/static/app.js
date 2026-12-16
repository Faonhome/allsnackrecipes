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
