# Matt Creates UGC portfolio

Static site, no build step. Open `index.html` through any local web server.

- **Add a video:** run `tools/add-video.sh clip.mov short-name`, then paste the line it prints into `videos.js`. The first line is the main video. If you change it, also update the "How that ad is put together" frames and times in `index.html`.
- **Permission:** Fiverr or client work goes up only with the buyer's written OK, including for brand names and results.
- **Inquiries:** `config.js` sends them to the email address through FormSubmit. The first live submission triggers an activation email that must be clicked once.
- **Tracking:** put the GoatCounter site code in `config.js`. Events: `inquiry-sent`, `inquiry-failed`, `play-*`, `click-*`, `ref-*`.
- **Pitch links:** add `?ref=brand-name` to see which pitch a visit or inquiry came from.

- **Learn page:** `/learn/` is the free UGC guide signup. It sends to Kit only on the host in `<body data-live="">`.

## Launch checklist
1. Address approved. If it isn't ugc.brightclimb.com, replace that host in `index.html` and `learn/index.html`.
2. Remove the `noindex` line in `index.html` and `learn/index.html`.
3. DNS record added, then a `CNAME` file with the host, then GitHub Pages on `main` with HTTPS enforced.
4. Set the tracking code. Send one test inquiry and click the activation email, then send a second and check it arrives.
5. Check link previews and video playback on a real iPhone and Android phone.
6. Swap the old portfolio link everywhere it appears.
