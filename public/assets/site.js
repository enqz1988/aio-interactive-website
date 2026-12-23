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
  var send = form.querySelector('button[type=submit]'), msg = form.querySelector('.form-msg');
  var boxes = form.querySelectorAll('input[name="interest[]"]');
  var forLine = form.querySelector('.form-for');
  var names = { crm: 'AIO CRM', software: 'AIO Software' }, plans = { '10-users': '10 Users', 'unlimited': 'Unlimited Users' };

  // Buttons on the product pages link here with ?product=…&plan=…&request=… so the form keeps the buyer's choices.
  var q = new URLSearchParams(location.search), product = q.get('product'), plan = q.get('plan'), request = q.get('request');
  var applyChoice = function () {
    if (names[product]) boxes.forEach(function (b) { b.checked = b.value === names[product]; });
    var isQuote = request === 'quote';
    form.elements.request.value = isQuote ? 'Quotation' : 'Demo';
    form.elements.plan.value = plans[plan] ? (names[product] ? names[product] + ', ' : '') + plans[plan] : '';
    if (names[product]) {
      forLine.hidden = false;
      forLine.innerHTML = (isQuote ? 'Quotation for ' : 'Demo of ') + names[product] + (plans[plan] ? ', ' + plans[plan] : '') +
        '<span>Change the ticks below if you\u2019re interested in both.</span>';
      form.elements.subject.value = (isQuote ? 'Quotation request: ' : 'Demo request: ') + names[product] + (plans[plan] ? ', ' + plans[plan] : '');
    }
    send.textContent = isQuote ? (product === 'software' ? 'Get my HR quote' : product === 'crm' ? 'Get my CRM quote' : 'Get my quote') : 'Send my enquiry';
  };
  applyChoice();

  var fail = function (text, el) { msg.hidden = false; msg.className = 'form-msg err'; msg.textContent = text; if (el) { el.classList.add('bad'); el.focus(); } };
  form.addEventListener('input', function (e) { e.target.classList && e.target.classList.remove('bad'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.hidden = true; msg.className = 'form-msg';
    var f = form.elements;
    if (!f.name.value.trim()) return fail('Please tell us your name.', f.name);
    if (!f.company.value.trim()) return fail('Please tell us your company.', f.company);
    var email = f.email.value.trim(), phone = f.phone.value.trim();
    if (!email && !phone) return fail('Please give us an email or a mobile number so we can reply.', f.email);
    if (email && !f.email.checkValidity()) return fail('That email address doesn\u2019t look right.', f.email);
    if (phone && phone.replace(/\D/g, '').length < 8) return fail('That mobile number looks too short.', f.phone);
    var picked = form.querySelectorAll('input[name="interest[]"]:checked');
    if (!picked.length) return fail('Please tick at least one product.');
    var label = send.textContent;
    send.disabled = true; send.textContent = 'Sending\u2026';
    var data = new FormData(form);
    data.set('interest', Array.prototype.map.call(picked, function (x) { return x.value; }).join(', '));
    data.delete('interest[]');
    if (!data.get('plan')) data.delete('plan');
    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        msg.hidden = false;
        if (j.success) { form.reset(); applyChoice(); msg.textContent = 'Thank you. We\u2019ll be in touch soon, usually within one working day.'; }
        else { fail('Sorry, that didn\u2019t send. Please WhatsApp or email us instead.'); }
      })
      .catch(function () { fail('Sorry, that didn\u2019t send. Please WhatsApp or email us instead.'); })
      .finally(function () { send.disabled = false; send.textContent = label; });
  });

  // Hide the floating WhatsApp button while the form is on screen, so it never covers a field.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { document.body.classList.toggle('form-in-view', es[0].isIntersecting); }, { threshold: 0.05 }).observe(form);
  }
})();

// Product pages: the step tabs (Hire, Sign, Manage, Pay) and the screen switcher inside each step.
// Without the script every step shows in turn with its first screen, so nothing is lost.
(function () {
  var list = document.querySelector('.journey-tabs[role=tablist]');
  if (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role=tab]'));
    var show = function (t, focus) {
      tabs.forEach(function (b) {
        var on = b === t; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
        var p = document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      if (focus) t.focus();
      var r = t.getBoundingClientRect(); if (r.left < 0 || r.right > window.innerWidth) list.scrollTo({ left: t.offsetLeft - 20, behavior: 'smooth' });
    };
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { show(b); });
      b.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { e.preventDefault(); show(tabs[(i + k + tabs.length) % tabs.length], true); }
      });
    });
    show(tabs[0]);
  }
  document.querySelectorAll('.stage').forEach(function (stage) {
    var btns = stage.querySelectorAll('.views button');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        stage.querySelectorAll('.stage-screen img[data-v]').forEach(function (img) { img.hidden = img.getAttribute('data-v') !== b.getAttribute('data-img'); });
      });
    });
  });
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
