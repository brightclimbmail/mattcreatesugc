(() => {
  const S = window.SITE, V = window.VIDEOS || [], $ = id => document.getElementById(id);

  // ---- tracking: page visits plus named events, no cookies ----
  const track = name => { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) {} };
  if (S.goatcounter && location.hostname !== "localhost") {
    const s = document.createElement("script");
    s.async = true; s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = `https://${S.goatcounter}.goatcounter.com/count`;
    document.head.append(s);
  }
  document.querySelectorAll("[data-out]").forEach(a => a.addEventListener("click", () => track("click-" + a.dataset.out)));

  // Where the visitor came from: ?ref=brand-name on a pitch link, or utm_source
  const q = new URLSearchParams(location.search);
  const ref = (q.get("ref") || q.get("utm_source") || "").slice(0, 60);
  if (ref) track("ref-" + ref.replace(/[^\w-]/g, "-"));

  // ---- videos: nothing but the poster loads until someone taps play ----
  const players = [];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  function card(v) {
    const fig = el("figure", "vid"), frame = el("div", "frame"), vid = el("video"), btn = el("button", "play"), cap = el("figcaption");
    vid.playsInline = true; vid.setAttribute("aria-label", v.title);
    vid.preload = v.poster ? "none" : "metadata";
    if (v.poster) vid.poster = v.poster;
    vid.src = v.poster ? v.src : v.src + "#t=0.1";
    btn.type = "button"; btn.setAttribute("aria-label", "Play video: " + v.title); btn.append(el("span", "", "Play with sound"));
    let counted = false;
    fig.playAt = t => {
      const go = () => { vid.currentTime = t; };
      if (t != null) vid.readyState ? go() : vid.addEventListener("loadedmetadata", go, { once: true });
      const p = vid.play(); if (p) p.catch(() => {});
    };
    btn.onclick = () => { fig.playAt(v.poster ? null : 0); vid.focus(); };
    vid.addEventListener("play", () => {
      players.forEach(o => o !== vid && o.pause());
      frame.classList.add("playing"); vid.controls = true;
      if (!counted) { counted = true; track("play-" + v.src.split("/").pop().replace(/\.\w+$/, "")); }
    });
    vid.addEventListener("ended", () => { frame.classList.remove("playing"); vid.controls = false; vid.load(); });
    vid.addEventListener("error", () => { btn.firstChild.textContent = "Video didn’t load. Try again"; frame.classList.remove("playing"); });
    players.push(vid);
    frame.append(vid, btn);
    cap.append(el("b", "", v.title), el("span", "", v.type));
    if (v.client) cap.append(el("span", "", "Client: " + v.client));
    if (v.result) cap.append(el("span", "", "Result: " + v.result));
    if (v.note) cap.append(el("span", "note", v.note));
    fig.append(frame, cap);
    return fig;
  }
  if (V[0]) $("hero-video").append(card(V[0]));
  V.slice(1).forEach(v => $("more").append(card(v)));
  if (V.length < 2) $("samples").hidden = true;
  $("beats").addEventListener("click", e => {
    const b = e.target.closest("button"), hero = document.querySelector("#hero-video .vid");
    if (!b || !hero) return;
    hero.playAt(+b.dataset.t);
    hero.scrollIntoView({ block: "center" });
  });

  // ---- inquiry form ----
  const form = $("form"), msg = $("msg");
  const setErr = (input, text) => {
    let e = input.parentNode.querySelector(".err");
    if (!text) { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); if (e) e.remove(); return; }
    if (!e) { e = el("span", "err"); e.id = "err-" + input.name; input.after(e); }
    e.textContent = text; input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", e.id);
  };
  const check = i => {
    const v = i.value.trim();
    const t = i.name === "name" && !v ? "Please add your name." : i.name === "email" && !/^\S+@\S+\.\S+$/.test(v) ? "Please add an email I can reply to." : "";
    setErr(i, t); return !t;
  };
  form.addEventListener("input", e => { if (e.target.getAttribute("aria-invalid")) check(e.target); });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const req = [form.elements.name, form.elements.email], bad = req.filter(i => !check(i));
    if (bad.length) { bad[0].focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    const btn = form.querySelector("button"), finish = () => {
      const p = el("p", "done", `Thanks, ${d.name.trim().split(/\s+/)[0]}. I got it and I’ll reply to ${d.email.trim()}.`);
      p.tabIndex = -1; p.setAttribute("role", "status"); form.replaceWith(p); p.focus();
    };
    if (d._honey) return finish();
    btn.disabled = true; btn.textContent = "Sending"; msg.className = "msg"; msg.textContent = "";
    try {
      const r = await fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...d, came_from: ref || document.referrer || "direct", _subject: `UGC inquiry from ${d.name}`, _template: "table" }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === "false") throw new Error("not sent");
      track("inquiry-sent"); finish();
    } catch (err) {
      track("inquiry-failed");
      const body = `Name: ${d.name}\nEmail: ${d.email}\nProduct: ${d.product}\nNeed: ${d.need}\n\n${d.message}`;
      const a = el("a", "", "email me the same details"); a.href = `mailto:${S.email}?subject=${encodeURIComponent("UGC inquiry")}&body=${encodeURIComponent(body)}`;
      msg.className = "msg bad"; msg.replaceChildren("That didn’t send. Please try again, or ", a, ".");
      btn.disabled = false; btn.textContent = "Send inquiry";
    }
  });
  $("yr").textContent = new Date().getFullYear();
})();
