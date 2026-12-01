// Mobile menu, and sending the enquiry form without leaving the page.
(function () {
  var btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }

  var form = document.querySelector('form.form');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = form.querySelector('.form-msg'), send = form.querySelector('button[type=submit]');
    var picked = form.querySelectorAll('input[name="interest[]"]:checked');
    if (!picked.length) { msg.hidden = false; msg.textContent = 'Please tick at least one product.'; return; }
    send.disabled = true; send.textContent = 'Sending…'; msg.hidden = true;
    var data = new FormData(form);
    data.set('interest', Array.prototype.map.call(picked, function (x) { return x.value; }).join(', '));
    data.delete('interest[]');
    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        msg.hidden = false;
        if (j.success) { form.reset(); msg.textContent = 'Thank you. We’ll be in touch soon.'; }
        else { msg.textContent = 'Sorry, that didn’t send. Please WhatsApp or email us instead.'; }
      })
      .catch(function () { msg.hidden = false; msg.textContent = 'Sorry, that didn’t send. Please WhatsApp or email us instead.'; })
      .finally(function () { send.disabled = false; send.textContent = 'Send my enquiry'; });
  });
})();
