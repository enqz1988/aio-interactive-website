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

// Product pages: underline the feature you're reading in the menu at the top.
(function () {
  var links = document.querySelectorAll('.modnav a[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('on'); });
      var a = map[e.target.id]; if (a) { a.classList.add('on'); var ul = a.closest('ul'); ul.scrollTo({ left: a.parentNode.offsetLeft - 24, behavior: 'smooth' }); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();

// AIO CRM page: the dock switches what's on the screen above it.
(function () {
  var dock = document.querySelector('.dock[role=tablist]');
  if (!dock) return;
  document.documentElement.classList.add('js');
  var tabs = [].slice.call(dock.querySelectorAll('[role=tab]'));
  function show(t, focus) {
    tabs.forEach(function (b) {
      var on = b === t; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
      var p = document.getElementById(b.getAttribute('aria-controls')); if (p) p.classList.toggle('on', on);
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(b); });
    b.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { e.preventDefault(); show(tabs[(i + k + tabs.length) % tabs.length], true); }
    });
  });
  show(tabs[0]);
  var sec = document.getElementById('dock');
  if (sec && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { document.body.classList.toggle('dock-on', es[0].isIntersecting); }, { threshold: 0.15 }).observe(sec);
  }
})();
