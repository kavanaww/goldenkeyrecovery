// Golden Key Recovery site scripts. No tracking. The only outside request is the
// admissions form sending to Golden Key's own Google sheet.

(function () {
  // Background video: only loads when the hero is switched on and motion is allowed.
  var hero = document.querySelector('.hero');
  var video = document.querySelector('.hero-video');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && video && hero.getAttribute('data-video') === 'on' && !calm) {
    video.src = video.getAttribute('data-src');
    video.muted = true;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  // Inquiry form. Checks the fields, then sends the request to the Golden Key
  // Google Apps Script web app (form data-endpoint), which saves it to the
  // admissions sheet. The thank-you only shows after the sheet confirms the save.
  var form = document.getElementById('inquiry');
  var done = document.getElementById('done');
  var error = document.getElementById('form-error');
  var sendError = document.getElementById('send-error');
  if (!form || !done) return;

  var button = form.querySelector('button[type="submit"]');
  var buttonText = button ? button.textContent : '';
  var sending = false;

  function setSending(on) {
    sending = on;
    if (!button) return;
    button.disabled = on;
    button.textContent = on ? 'Sending\u2026' : buttonText;
  }

  function fail() {
    setSending(false);
    sendError.hidden = false;
    sendError.scrollIntoView({ block: 'center' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    sendError.hidden = true;
    var required = form.querySelectorAll('[required]');
    var firstBad = null;
    for (var i = 0; i < required.length; i++) {
      var el = required[i];
      var ok = el.value && el.value.trim() !== '';
      el.classList.toggle('invalid', !ok);
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !firstBad) firstBad = el;
    }
    if (firstBad) {
      error.hidden = false;
      firstBad.focus();
      return;
    }
    error.hidden = true;

    var endpoint = form.getAttribute('data-endpoint');
    if (!endpoint) { fail(); return; }

    var body = new URLSearchParams();
    var names = ['name', 'phone', 'email', 'who', 'substance', 'last_use', 'timing', 'message', 'website'];
    for (var n = 0; n < names.length; n++) {
      body.append(names[n], (form.elements[names[n]].value || '').trim());
    }
    body.append('sms_consent', form.elements.sms_consent.checked ? 'yes' : 'no');

    var first = form.elements.name.value.trim().split(/\s+/)[0];
    setSending(true);

    var timer = null;
    var options = { method: 'POST', body: body };
    if (window.AbortController) {
      var stop = new AbortController();
      options.signal = stop.signal;
      timer = setTimeout(function () { stop.abort(); }, 20000);
    }

    fetch(endpoint, options)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (timer) clearTimeout(timer);
        if (!data || data.ok !== true) { fail(); return; }
        setSending(false);
        document.getElementById('done-name').textContent = first ? ', ' + first : '';
        form.reset();
        form.hidden = true;
        done.hidden = false;
        done.focus();
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        fail();
      });
  });
})();
