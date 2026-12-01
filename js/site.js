// OperaCore Tech site script: menu, copy address, contact form.
// The site is static: the form never claims a message was sent. It prepares an
// e-mail in the visitor's own mail app; sending happens only there.
(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }

  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy address'; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { selectText(b); });
      } else { selectText(b); }
    });
  });
  function selectText(b) {
    var target = document.getElementById(b.getAttribute('aria-controls'));
    if (!target) return;
    var r = document.createRange(); r.selectNodeContents(target);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  var form = document.getElementById('contact-form');
  if (!form) return;
  var msg = document.getElementById('form-msg');
  var params = new URLSearchParams(location.search);
  if (location.hash === '#demo') { var t = form.querySelector('#inquiry'); if (t) t.value = 'Product demonstration'; }
  var prod = params.get('product');
  if (prod) { var m = form.querySelector('#message'); if (m && !m.value) m.value = 'Product of interest: ' + prod.slice(0, 60) + '\n\n'; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.website && form.website.value) return; // honeypot
    var errors = [];
    var get = function (id) { var el = form.querySelector('#' + id); return el ? el.value.trim() : ''; };
    var name = get('name'), org = get('organization'), email = get('email'), country = get('country'),
      industry = get('industry'), inquiry = get('inquiry'), text = get('message');
    if (!name) errors.push('your name');
    if (!org) errors.push('your organization');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.push('a valid work email');
    if (!inquiry) errors.push('the inquiry type');
    if (text.length < 10) errors.push('a message of at least 10 characters');
    if (!form.querySelector('#consent').checked) errors.push('your consent to the Privacy Policy');
    if (errors.length) {
      msg.hidden = false; msg.dataset.kind = 'error';
      msg.textContent = 'Please add ' + errors.join(', ') + '.';
      msg.focus();
      return;
    }
    var subject = inquiry + ' | ' + org;
    var lines = [
      'Name: ' + name, 'Organization: ' + org, 'Work email: ' + email,
      'Country: ' + (country || '-'), 'Industry: ' + (industry || '-'), 'Inquiry type: ' + inquiry, '', text,
    ];
    var to = form.getAttribute('data-to');
    var href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject.slice(0, 160)) + '&body=' + encodeURIComponent(lines.join('\n').slice(0, 1800));
    msg.hidden = false; msg.dataset.kind = 'info';
    msg.textContent = 'Your email app should now open with the message prepared for ' + to + '. It is sent only when you press Send there. If nothing opened, write to ' + to + ' directly.';
    msg.focus();
    window.location.href = href;
  });
})();
