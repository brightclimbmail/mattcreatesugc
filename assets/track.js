/* Visitor counts for the monthly Bright Climb Care report, through GoatCounter. No cookies, nothing that identifies a visitor.
   Counts only on the hosts in `live`, so preview visits never mix with real customer numbers.
   Counted on their own: visit, call-tap, text-tap, email-tap, directions-tap, booking-click, buy-click.
   Page scripts add more with window.bcTrack('form-sent').
   To leave your own visits out, open the site once with #toggle-goatcounter at the end of the address. */
(() => {
  const code = 'bc-mattcreatesugc', live = ['mattcreatesugc.com'];
  let ready = false;
  const queue = [];
  const send = name => { try { window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) {} };
  window.bcTrack = name => { if (!live.includes(location.hostname)) return; ready ? send(name) : queue.push(name); };
  if (!live.includes(location.hostname)) return;

  // One name per page: /about, /about.html and /about?utm_source=x all count as /about.
  window.goatcounter = { path: () => location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '') };
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${code}.goatcounter.com/count`;
  s.onload = () => { ready = true; queue.splice(0).forEach(send); };
  document.head.append(s);

  // GoatCounter counts each name once per visitor session, so "visit" is the number of visits, however many pages they open.
  window.bcTrack('visit');

  const kinds = [
    [/^tel:/i, 'call-tap'], [/^sms:/i, 'text-tap'], [/^mailto:/i, 'email-tap'],
    [/^https:\/\/(www\.google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|maps\.apple\.com)/i, 'directions-tap'],
    [/^https:\/\/calendar\.(google\.com\/calendar\/appointments|app\.google)/i, 'booking-click'],
    [/^https:\/\/(buy\.stripe\.com|payhip\.com)\//i, 'buy-click']
  ];
  const onClick = e => {
    if (e.type === 'auxclick' && e.button !== 1) return;
    const a = e.target.closest && e.target.closest('a[href]');
    const kind = a && kinds.find(([re]) => re.test(a.href));
    if (kind) window.bcTrack(kind[1]);
  };
  addEventListener('click', onClick, true);
  addEventListener('auxclick', onClick, true);
})();
