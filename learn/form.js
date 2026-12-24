/* Signup form. Sends to Kit only on the hosts listed in <body data-live="host1 host2">.
   Anywhere else it is a preview: nothing is sent, but the thank-you step still shows. */
(() => {
  const live = (document.body.dataset.live || '').split(/\s+/).includes(location.hostname);
  const q = new URLSearchParams(location.search);

  document.querySelectorAll('form.signup').forEach(form => {
    const input = form.querySelector('input[type=email]');
    const msg = form.querySelector('.msg');
    const btn = form.querySelector('button');
    const label = btn.textContent;
    const say = t => { msg.textContent = t; input.setAttribute('aria-invalid', t ? 'true' : 'false'); };
    input.addEventListener('input', () => say(''));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const email = input.value.trim();
      if (!email) { say('Enter your email so we know where to send it.'); input.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('That email looks incomplete. Check it and try again.'); input.focus(); return; }

      const bot = form.elements.website.value;
      const data = new FormData(form);
      data.delete('website');
      data.set('email_address', email);
      data.set('fields[source]', (q.get('utm_source') || 'direct').slice(0, 60));
      data.set('fields[campaign]', (q.get('utm_campaign') || '').slice(0, 60));

      btn.disabled = true; btn.textContent = 'Sending...';
      try {
        if (live && !bot) {
          const r = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          const j = await r.json().catch(() => ({}));
          // Kit holds some signups until the visitor passes its own bot check. Send them there to finish.
          if (j.status === 'quarantined' && /^https:\/\/app\.kit\.com\//.test(j.url || '')) { location.href = j.url; return; }
          if (!r.ok || j.status !== 'success') throw new Error('kit');
        }
        done(email);
      } catch (err) {
        say("That didn't go through. Check your connection and try again.");
        btn.disabled = false; btn.textContent = label;
      }
    });
  });

  function done(email) {
    const t = document.getElementById('thanks');
    t.querySelector('.to').textContent = email;
    t.showModal();
  }
})();
