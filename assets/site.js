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

  // ---- videos: short silent loops on the page, the full video with sound in a player ----
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const player = $("player"), pv = player.querySelector("video"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const seen = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (!e.isIntersecting) return v.pause();
    if (!v.src) v.src = v.dataset.src;
    v.play().catch(() => {});
  }), { threshold: 0.35 });
  function card(v) {
    const b = el("button", "clip"), f = el("span", "frame"), vid = el("video");
    b.type = "button"; b.setAttribute("aria-label", `Watch with sound: ${v.title}. ${v.type}`);
    vid.muted = vid.loop = vid.playsInline = true; vid.preload = "none"; vid.poster = v.poster; vid.tabIndex = -1; vid.setAttribute("aria-hidden", "true");
    if (v.loop && !calm) { vid.dataset.src = v.loop; seen.observe(vid); }
    f.append(vid, el("span", "sound", "Watch"));
    b.append(f, el("b", "", v.title), el("span", "what", v.client ? `Ad for ${v.client}` : v.type.split(",")[0]));
    b.onclick = () => {
      $("pt").textContent = v.title;
      $("pd").textContent = [v.type + ".", v.client && `Client: ${v.client}.`, v.note].filter(Boolean).join(" ");
      pv.poster = v.poster; pv.src = v.src; player.showModal(); pv.play().catch(() => {});
      track("play-" + v.src.split("/").pop().replace(/\.\w+$/, ""));
    };
    return b;
  }
  V.slice(0, 3).forEach(v => $("wall").append(card(v)));
  V.slice(3).forEach(v => $("more").append(card(v)));
  $("samples").hidden = V.length < 4;
  player.addEventListener("close", () => { pv.pause(); pv.removeAttribute("src"); pv.load(); });
  player.addEventListener("click", e => { if (e.target === player || e.target.closest(".x, a")) player.close(); });

  // ---- order buttons fill in the form ----
  document.querySelectorAll("[data-need]").forEach(a => a.addEventListener("click", () => { const f = $("form"); if (f) f.elements.need.value = a.dataset.need; track("order-" + a.dataset.need.split(" ")[0]); }));

  // ---- phone button bar: hidden at the top, on the form and in the creator section ----
  const near = new Map(), bar = $("bar");
  const io = new IntersectionObserver(es => { es.forEach(e => near.set(e.target, e.isIntersecting)); bar.classList.toggle("on", ![...near.values()].some(Boolean)); });
  [document.querySelector(".hero .btn"), $("inquire"), $("learn"), document.querySelector("footer")].forEach(n => io.observe(n));

  // ---- shop: a product without a checkout link is hidden on the live site ----
  const live = location.hostname === S.host;
  const go = (a, url) => { a.href = url; if (!url.startsWith("/")) { a.target = "_blank"; a.rel = "noopener"; } };
  document.querySelectorAll("[data-product]").forEach(li => {
    const url = S.shop[li.dataset.product], a = li.querySelector("a");
    a.textContent += `, ${a.dataset.price}`;
    if (url) { go(a, url); a.addEventListener("click", () => track("buy-" + li.dataset.product)); }
    else if (live) li.remove();
    else a.after(el("span", "soon", "Preview only: suggested price, not on sale yet"));
  });
  document.querySelectorAll("[data-product-link]").forEach(a => { go(a, S.shop[a.dataset.productLink]); });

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
      const p = el("p", "done", `Thanks, ${d.name.trim().split(/\s+/)[0]}. I’ll send your three hook ideas and a quote to ${d.email.trim()}.` + (live ? "" : " (Preview: nothing was sent.)"));
      p.tabIndex = -1; p.setAttribute("role", "status"); form.replaceWith(p); p.focus();
    };
    if (d._honey || !live) return finish();
    btn.disabled = true; btn.textContent = "Sending"; msg.className = "msg"; msg.textContent = "";
    try {
      const r = await fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: S.formKey, subject: `UGC inquiry from ${d.name}`, from_name: "mattcreatesugc.com", ...Object.fromEntries(Object.entries(d).filter(([k, v]) => k !== "_honey" && v)), came_from: ref || document.referrer || "direct" }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== "true") throw new Error("not sent");
      track("inquiry-sent"); finish();
    } catch (err) {
      track("inquiry-failed");
      const body = `Name: ${d.name}\nEmail: ${d.email}\nProduct: ${d.product}\nNeed: ${d.need}\n\n${d.message}`;
      const a = el("a", "", "email me the same details"); a.href = `mailto:${S.email}?subject=${encodeURIComponent("UGC inquiry")}&body=${encodeURIComponent(body)}`;
      msg.className = "msg bad"; msg.replaceChildren("That didn’t send. Please try again, or ", a, ".");
      btn.disabled = false; btn.textContent = "Send me 3 free hook ideas";
    }
  });
  $("yr").textContent = new Date().getFullYear();
})();
