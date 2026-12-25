/* RacketHeads Kochi — shared script for index.html and gallery.html.
   Every block checks its elements exist, so each page only runs what it has. */
(() => {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuttle = '<svg aria-hidden="true"><use href="#shuttle"/></svg>';
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;
  const lockScroll = (on) => { document.body.style.overflow = on ? "hidden" : ""; if (lenis) on ? lenis.stop() : lenis.start(); };

  /* ---------- Links from content.js ---------- */
  $$("[data-link]").forEach((a) => { const url = S.links[a.dataset.link]; if (url) a.href = url; });
  /* ---------- Booking status (Book Now page + home card tag) ---------- */
  const bk = S.booking || { open: false };
  const fb = S.feedback || { open: false };
  const homeTag = $("#join .book__tag");
  const joinBookBtn = $("#joinBookBtn");
  function applyBooking(open, ev) {
    $$(".booking__state[data-state]").forEach((el) => { el.hidden = (el.dataset.state === "open") !== !!open; }); // booking blocks only, not the feedback page's
    if (homeTag) homeTag.textContent = open ? "Registration open" : "Ready to step on court?";
    // Join section: "Book a Session" only while sessions are open (the WhatsApp icon below covers the rest)
    if (joinBookBtn) joinBookBtn.hidden = !open;
    const info = $("#eventInfo");
    if (info && ev) {
      const when = ev.date ? new Date(ev.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "";
      const left = Math.max(0, (ev.maxSlots || 0) - (ev.count || 0));
      info.textContent = [ev.name, [when, ev.time].filter(Boolean).join(", "), ev.venue,
        ev.requiresPayment === false ? "Free" : (ev.amount ? "\u20B9" + ev.amount : ""),
        ev.isFull ? "Full: waitlist open" : (ev.maxSlots ? `${left} spots left` : "")].filter(Boolean).join(" \u00B7 ");
      info.hidden = false;
    }
  }
  function applyFeedback(open) { $$("[data-fb]").forEach((el) => { el.hidden = (el.dataset.fb === "open") !== !!open; }); }
  applyBooking(!!bk.open); applyFeedback(!!fb.open);
  const reg = $("#registerLink"); if (reg && bk.registerUrl) reg.href = bk.registerUrl;
  const fbl = $("#feedbackLink"); if (fbl && fb.formUrl) fbl.href = fb.formUrl;
  // Live data from the club's own server (Next.js app). On the static preview these calls simply fail and the defaults stay.
  const getJSON = (u, ms = 6000) => {
    const ac = "AbortController" in window ? new AbortController() : null;
    const t = ac && setTimeout(() => ac.abort(), ms);
    return fetch(u, { cache: "no-store", signal: ac && ac.signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null).finally(() => clearTimeout(t));
  };
  /* ---------- Home: Upcoming events (from the club's dashboard) ---------- */
  const evList = $("#eventsList"), evEmpty = $("#eventsEmpty"), evKicker = $("#eventsKicker");
  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>';
  const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  /* Session timing, in India time, read from the admin's free-text time ("6:00 AM - 9:00 AM", "6-9 AM", "17:00-19:00").
     upcoming -> live (between start and end) -> ended (30 minutes after the end) -> gone (off the site).
     Same rules as nextjs-app/lib/sessionTime.ts. */
  const readClock = (part) => {
    const m = part.trim().toLowerCase().replace(/\./g, ":").replace(/\s+/g, " ").match(/(\d{1,2})(?::(\d{2}))?\s*(a\s?m|p\s?m|noon)?/);
    if (!m) return null;
    const h = +m[1], min = m[2] ? +m[2] : 0; if (h > 23 || min > 59) return null;
    return { h, m: min, mer: m[3] ? (m[3][0] === "p" || m[3] === "noon" ? "pm" : "am") : null };
  };
  const to24 = (c, mer) => { let h = c.h; if (mer === "pm" && h < 12) h += 12; if (mer === "am" && h === 12) h = 0; return h * 60 + c.m; };
  function sessionWindow(date, time) {
    const day = String(date || "").slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    const dayStart = Date.parse(day + "T00:00:00+05:30");
    const parts = String(time || "").split(/\s*(?:-|\u2013|\u2014|\bto\b|\btill\b|\buntil\b)\s*/i).filter(Boolean);
    const a = parts[0] ? readClock(parts[0]) : null;
    if (!a) return { start: dayStart, end: dayStart + 24 * 3600e3 - 60e3 }; // no readable time: the whole day
    const b = parts[1] ? readClock(parts[1]) : null;
    let sm = a.mer, em = b ? b.mer : null;
    if (!sm && em) { sm = em; if (to24(a, sm) >= to24(b, em)) sm = em === "pm" ? "am" : "pm"; }
    if (!em && sm && b) em = to24(b, sm) > to24(a, sm) ? sm : (sm === "am" ? "pm" : "am");
    const st = to24(a, sm); let en = b ? to24(b, em) : st + 180; if (en <= st) en += 24 * 60;
    return { start: dayStart + st * 60e3, end: dayStart + en * 60e3 };
  }
  const phaseOf = (ev, now = Date.now()) => {
    const w = sessionWindow(ev.date, ev.time); if (!w) return "upcoming";
    return now < w.start ? "upcoming" : now < w.end ? "live" : now < w.end + 30 * 60e3 ? "ended" : "gone";
  };
  // Sessions still worth showing (not yet 30 minutes past their end), soonest first
  const upcoming = (events) => events
    .filter((e) => e && e.date && phaseOf(e) !== "gone")
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || (sessionWindow(a.date, a.time) || {}).start - (sessionWindow(b.date, b.time) || {}).start);
  // one shape for both data sources: /api/events (all events) and /api/registration-status (open ones only)
  const fromAllEvents = (e) => ({
    id: e.id, name: e.name, date: e.date, time: e.time, venue: e.venue, eventType: e.eventType || "community",
    requiresPayment: e.requiresPayment, amount: e.amount, open: !!e.isActive,
    maxSlots: e.participantLimit, count: e.confirmedCount || 0,
    isFull: typeof e.participantLimit === "number" && (e.confirmedCount || 0) >= e.participantLimit,
  });
  const fromOpenEvents = (e) => Object.assign({}, e, { open: true });
  let eventsReq = null; // fetched once, shared by the home cards, Book Now and Feedback
  const allEvents = () => (eventsReq = eventsReq || getJSON("/api/events"));
  const whenText = (ev) => {
    const d = ev.date ? new Date(String(ev.date).slice(0, 10) + "T00:00:00") : null;
    const when = d && !isNaN(d) ? d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : "";
    return [when, ev.time].filter(Boolean).join(", ");
  };

  function renderEvents(list) {
    if (!evList) return;
    const regUrl = bk.registerUrl || S.links.book || "book.html";
    const withEvent = (id) => regUrl + (regUrl.includes("?") ? "&" : "?") + "event=" + encodeURIComponent(id);
    lastEvents = list;
    // only events with registration open: closing one in the dashboard takes it off the home page,
    // and opening it (or adding a new open one) brings it back. With none open, the "Between sessions" card shows.
    list = list.filter((ev) => ev.open && phaseOf(ev) !== "gone");
    const anyOpen = list.some((ev) => ev.open && phaseOf(ev) === "upcoming");
    if (evKicker) evKicker.textContent = anyOpen ? "Pick a weekend slot and lock in your spot." : "Weekend slots drop ahead of each session.";
    if (!list.length) { evList.innerHTML = ""; if (evEmpty) evEmpty.hidden = false; return; }
    if (evEmpty) evEmpty.hidden = true;
    evList.innerHTML = list.map((ev) => {
      const d = ev.date ? new Date(String(ev.date).slice(0, 10) + "T00:00:00") : null;
      const ok = d && !isNaN(d);
      const day = ok ? d.getDate() : "", mon = ok ? d.toLocaleDateString("en-IN", { month: "short" }) : "";
      const wk = ok ? d.toLocaleDateString("en-IN", { weekday: "long" }) : "";
      const left = Math.max(0, (ev.maxSlots || 0) - (ev.count || 0));
      const doublesFull = ev.eventType === "doubles" && ev.isFull;
      const phase = phaseOf(ev);
      const status = phase === "live" ? '<i class="ev__dot" aria-hidden="true"></i>Happening now'
        : phase === "ended" ? "Session ended"
        : !ev.open ? "Registration closed"
        : doublesFull ? "Session full" : ev.isFull ? "Waitlist open" : ev.maxSlots ? `${left} spot${left === 1 ? "" : "s"} left` : "Open";
      const price = ev.requiresPayment === false ? "Free" : "₹" + (ev.amount ?? 150);
      const maps = ev.venue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue)}` : "";
      const action = phase === "live" ? `<span class="ev__note">Session in progress. Booking has closed.</span>`
        : phase === "ended" ? `<span class="ev__note">Thanks for playing! See you next time.</span>`
        : !ev.open
        ? `<span class="ev__note">The session is on. See you on court!</span>`
        : doublesFull ? `<span class="book__btn ev__btn is-off" aria-disabled="true">Registrations closed</span>`
        : `<a class="book__btn ev__btn" href="${withEvent(ev.id)}">${ev.isFull ? "Join waitlist" : "Book this session"}</a>`;
      const stateCls = phase === "live" ? " ev--live" : phase === "ended" ? " ev--ended" : ev.open ? "" : " ev--closed";
      return `<article class="ev reveal is-in${stateCls}">
        <div class="ev__date"${ok ? "" : " hidden"}><b>${day}</b><span>${esc(mon)}</span></div>
        <div class="ev__body">
          <span class="ev__tag">${esc(ev.eventType === "doubles" ? "Doubles match-up" : "Community session")}${wk ? " · " + esc(wk) : ""}</span>
          <h3>${esc(ev.name || "Weekend session")}</h3>
          <ul class="ev__facts">
            ${ev.time ? `<li>${CLOCK}<span>${esc(ev.time)}</span></li>` : ""}
            ${ev.venue ? `<li>${PIN}<span>${esc(ev.venue)}<a href="${maps}" target="_blank" rel="noopener">Open in Google Maps</a></span></li>` : ""}
          </ul>
        </div>
        <div class="ev__side">
          <b class="ev__price">${price}</b>
          <span class="ev__status${phase === "live" ? " is-live" : phase === "ended" ? " is-ended" : !ev.open ? " is-closed" : ev.isFull ? " is-full" : ""}">${status}</span>
          ${action}
        </div>
      </article>`;
    }).join("");
  }
  let lastEvents = [];
  if (evList) setInterval(() => { if (lastEvents.length) renderEvents(lastEvents); }, 60e3);
  if (evList) {
    renderEvents([]); // calm default until (or unless) the club's data arrives
    // the club's upcoming events; renderEvents keeps the ones with registration open
    allEvents().then((d) => {
      if (d && d.success && Array.isArray(d.events)) return renderEvents(upcoming(d.events).map(fromAllEvents));
      return getJSON("/api/registration-status").then((r) => {
        if (r && r.success && Array.isArray(r.events)) renderEvents(upcoming(r.events).map(fromOpenEvents));
      });
    });
  }

  // Book Now page: when nothing is open but a session is still coming up, say registration closed (not "no sessions")
  function applyClosedUpcoming(ev) {
    const box = $('.booking__state[data-state="closed"]'); if (!box || !ev) return;
    const tag = $(".book__tag", box), h = $("h2", box), texts = $$(".book__text", box);
    if (phaseOf(ev) === "live") {
      if (tag) tag.textContent = "Happening now";
      if (h) h.textContent = "Session in progress.";
      if (texts[0]) texts[0].innerHTML = `<strong>${esc(ev.name || "Today's session")}</strong> is on right now${ev.venue ? ` at ${esc(ev.venue)}` : ""} (${esc(ev.time || "")}). Booking has closed for this one.`;
      if (texts[1]) texts[1].textContent = "Join our WhatsApp broadcast to hear first when the next slots open.";
      return;
    }
    if (tag) tag.textContent = "Registration closed";
    if (h) h.textContent = "Registration closed.";
    if (texts[0]) texts[0].innerHTML = `Registration for <strong>${esc(ev.name || "the next session")}</strong> on <strong>${esc(whenText(ev))}</strong>${ev.venue ? ` at ${esc(ev.venue)}` : ""} has closed. The session is still on. See you on court!`;
    if (texts[1]) texts[1].textContent = "Missed this one? Join our WhatsApp broadcast to hear first when the next slots open.";
  }
  if ($(".booking__state") || homeTag) getJSON("/api/registration-status").then((d) => {
    if (!(d && d.success && Array.isArray(d.events))) return;
    const bookable = d.events.filter((e) => phaseOf(e) === "upcoming");
    applyBooking(bookable.length > 0, bookable[0]);
    if (!bookable.length && $(".booking__state")) allEvents().then((all) => {
      if (all && all.success && Array.isArray(all.events)) {
        const soon = upcoming(all.events).filter((e) => phaseOf(e) !== "ended");
        applyClosedUpcoming(soon.find((e) => phaseOf(e) === "live") || soon.find((e) => !e.isActive));
      }
    });
  });
  if ($("[data-fb]")) allEvents().then((d) => {
    if (d && d.success && Array.isArray(d.events)) applyFeedback(d.events.some((e) => e.isFeedbackOpen));
  });
  // The app's own React pages (inside .rh-shell) are counted by its Tracker component already
  if (!$("[data-rh-page]")) fetch("/api/track", { method: "POST" }).catch(() => {});
  const yearEl = $("#year"); if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Home page content ---------- */
  const aboutText = $("#aboutText");
  if (aboutText) aboutText.innerHTML =
    S.about.paragraphs.map((p, i) => `<p class="reveal" style="--d:${i * 0.1}s">${esc(p)}</p>`).join("");

  const statsEl = null; // stats row removed
  if (statsEl) statsEl.innerHTML = S.stats
    .map((s, i) => `<div class="stat reveal" style="--d:${i * 0.08}s"><b data-count="${s.value}" data-suffix="${esc(s.suffix)}">0${esc(s.suffix)}</b><span>${esc(s.label)}</span></div>`)
    .join("");

  const timelineEl = $("#timeline");
  if (timelineEl) timelineEl.innerHTML = S.journey
    .map((j) => `<li class="timeline__item reveal"><span class="timeline__dot"></span>${j.date ? `<span class="timeline__date">${esc(j.date)}</span>` : ""}<h3>${esc(j.title)}</h3><p>${esc(j.text)}</p></li>`)
    .join("");

  const stepsEl = $("#steps");
  if (stepsEl) stepsEl.innerHTML = S.session
    .map((s, i) => `<article class="step reveal" style="--d:${(i % 3) * 0.08}s"><span class="step__num">0${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`)
    .join("");
  const incEl = $("#inclusions");
  if (incEl) incEl.innerHTML = S.inclusions.map((x) => `<li>${esc(x)}</li>`).join("");

  /* ---------- Likes: shared count online (/api/likes on Vercel), your like remembered here ---------- */
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.6-9.2C.9 7.9 3 4.5 6.4 4.5c2.1 0 3.6 1.2 4.4 2.5h2.4c.8-1.3 2.3-2.5 4.4-2.5 3.4 0 5.5 3.4 4 6.8-2.1 4.6-9.6 9.2-9.6 9.2z"/></svg>';
  const likeId = (it) => (it.id || String(it.src || "").split("/").pop().replace(/\.[^.]+$/, "")).toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 40);
  const likeCounts = {};
  let liked = new Set();
  try { liked = new Set(JSON.parse(localStorage.getItem("rh-liked") || "[]")); } catch (e) {}
  const saveLiked = () => { try { localStorage.setItem("rh-liked", JSON.stringify([...liked])); } catch (e) {} };
  let likesOnline = true;
  const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n));
  function paintLike(id) {
    const on = liked.has(id), n = Math.max(likeCounts[id] || 0, on ? 1 : 0);
    $$(`[data-like="${id}"]`).forEach((b) => {
      b.classList.toggle("is-liked", on); b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-label", (on ? "Unlike" : "Like") + ` (${n} likes)`);
      $(".like__n", b).textContent = fmt(n);
    });
  }
  async function loadLikes(ids) {
    ids.forEach((id) => paintLike(id));
    try {
      const r = await fetch("/api/likes?ids=" + encodeURIComponent(ids.join(",")), { cache: "no-store" });
      if (!r.ok) throw 0;
      Object.assign(likeCounts, await r.json());
    } catch (e) { likesOnline = false; }
    ids.forEach((id) => paintLike(id));
  }
  async function toggleLike(id) {
    if (!id) return;
    const on = !liked.has(id);
    on ? liked.add(id) : liked.delete(id); saveLiked();
    likeCounts[id] = Math.max(0, (likeCounts[id] || 0) + (on ? 1 : -1));
    paintLike(id);
    $$(`[data-like="${id}"]`).forEach((b) => { b.classList.remove("pop"); void b.offsetWidth; if (on) b.classList.add("pop"); });
    if (!likesOnline) return;
    try {
      const r = await fetch("/api/likes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action: on ? "like" : "unlike" }) });
      if (r.ok) { const d = await r.json(); if (typeof d.count === "number") { likeCounts[id] = d.count; paintLike(id); } }
    } catch (e) {}
  }

  /* ---------- Preview window (Mac Quick Look style) ---------- */
  const lb = $("#lightbox"), stage = $("#lbStage");
  let items = [], cur = 0, visible = () => [];
  let vol = 1, muted = false;
  const volBox = $("#lbVol"), volRange = $("#lbVolume"), muteBtn = $("#lbMute");
  const applyVol = () => {
    const v = $("video", stage);
    if (v) { v.volume = vol; v.muted = muted || vol === 0; }
    if (muteBtn) muteBtn.classList.toggle("is-muted", muted || vol === 0);
    if (volRange) volRange.style.setProperty("--fill", (muted ? 0 : vol) * 100 + "%");
  };
  function show(i) {
    if (items[i] && items[i].link) { window.open(items[i].link, "_blank", "noopener"); return; }
    cur = i; const it = items[i];
    const v = visible(), k = v.indexOf(i);
    stage.innerHTML = it.type === "video"
      ? `<video src="${esc(it.src)}" ${it.poster ? `poster="${esc(it.posterFull || it.poster)}"` : ""} controls autoplay playsinline></video>`
      : `<img src="${esc(it.thumb || it.src)}" alt="${esc(it.caption || "")}" decoding="async" />`;
    if (it.type !== "video" && it.thumb && it.thumb !== it.src) {
      const full = new Image(); full.decoding = "async"; full.src = it.src;
      const swap = () => { const im = $("img", stage); if (im && cur === i) im.src = it.src; };
      (full.decode ? full.decode() : Promise.reject()).then(swap, () => { full.onload = swap; });
    }
    [k + 1, k - 1].forEach((n) => { const o = items[v[(n + v.length) % v.length]]; if (o && o.type !== "video" && o.src) { const pre = new Image(); pre.decoding = "async"; pre.src = o.src; } });
    $("#lbTitle").textContent = it.caption || (it.type === "video" ? "Video" : "Photo");
    const lbLike = $("#lbLike"); if (lbLike) { lbLike.dataset.like = likeId(it); paintLike(lbLike.dataset.like); }
    $("#lbCount").textContent = k >= 0 ? `${k + 1} of ${v.length}` : "";
    if (volBox) volBox.hidden = it.type !== "video";
    applyVol();
    const vid = $("video", stage);
    if (vid) vid.addEventListener("volumechange", () => {
      vol = vid.volume; muted = vid.muted;
      if (volRange) volRange.value = vid.muted ? 0 : vid.volume;
      if (muteBtn) muteBtn.classList.toggle("is-muted", vid.muted || vid.volume === 0);
      if (volRange) volRange.style.setProperty("--fill", (vid.muted ? 0 : vid.volume) * 100 + "%");
    });
    lb.hidden = false; lockScroll(true);
  }
  function close() {
    const v = $("video", stage); if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
    lb.hidden = true; stage.innerHTML = ""; lockScroll(false);
  }
  function step(d) { const v = visible(); if (!v.length) return; const k = v.indexOf(cur); show(v[(k + d + v.length) % v.length]); }
  if (lb) {
    $("#lbClose").onclick = close; $("#lbPrev").onclick = () => step(-1); $("#lbNext").onclick = () => step(1);
    const lbLikeBtn = $("#lbLike"); if (lbLikeBtn) lbLikeBtn.addEventListener("click", () => toggleLike(lbLikeBtn.dataset.like));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    if (volRange) volRange.addEventListener("input", () => { vol = +volRange.value; muted = vol === 0; applyVol(); });
    if (muteBtn) muteBtn.addEventListener("click", () => { muted = !muted; if (!muted && vol === 0) { vol = .6; volRange.value = vol; } applyVol(); });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") close(); if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1);
    });
  }

  /* ---------- Gallery page ---------- */
  const grid = $("#grid");
  const igIdOf = (u) => { const m = String(u).match(/(?:instagram\.com|instagr\.am)\/(?:reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i); return m ? m[1] : null; };
  const ytIdOf = (u) => { const m = String(u).match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/i); return m ? m[1] : null; };
  function fromDashboard(x) {
    const url = String(x.url || ""); if (!url) return null;
    const caption = x.alt && x.alt !== "Gallery Media" ? x.alt : "";
    const id = String(x.id || url.split("/").pop());
    // one of the design's own files: keep its cover picture and small version
    const own = (S.gallery || []).find((g) => g.src.replace(/^\//, "") === url.replace(/^\//, ""));
    if (own) return Object.assign({}, own, { id, caption: caption || own.caption });
    const ig = igIdOf(url), yt = ytIdOf(url);
    if (ig) return { id, type: "video", src: `/api/gallery/ig-thumb?id=${ig}`, link: url, ratio: 1.7778, caption };
    if (yt) return { id, type: "video", src: `https://img.youtube.com/vi/${yt}/hqdefault.jpg`, link: url, ratio: 0.5625, caption };
    // photos come with a small preview for the grid; the full photo opens in the viewer
    // videos kept in the site's /media folder come with a cover picture of the same name (.jpg)
    // the grid uses a small cover (/media/thumbs/NAME.webp); the full cover (.jpg) is the fallback and the player's poster
    if (x.type === "video") return /^\/media\/[^?#]+\.mp4$/i.test(url) ? { id, type: "video", src: url, poster: url.replace(/^\/media\/([^/?#]+)\.mp4$/i, "/media/thumbs/$1.webp"), posterFull: url.replace(/\.mp4$/i, ".jpg"), caption } : { id, type: "video", src: url, caption };
    return x.type === "video" ? { id, type: "video", src: url, caption } : { id, type: "photo", src: url, thumb: x.thumb || url, caption };
  }
  // Check a dashboard item really loads (and learn its shape) before it goes in the grid,
  // so missing files never show up as empty, misaligned tiles.
  function probe(it) {
    if (it.ratio) return Promise.resolve(it);
    return new Promise((done) => {
      let settled = false;
      const finish = (ok, w, h) => { if (settled) return; settled = true; done(ok ? Object.assign(it, w && h ? { ratio: h / w } : {}) : null); };
      // a slow file (weak mobile data) still goes in, with a standard shape; only files that fail are left out
      setTimeout(() => finish(true, it.type === "video" ? 9 : 4, it.type === "video" ? 16 : 3), 2500);
      if (it.type === "video" && it.poster) {
        // the cover picture has the video's shape and is far smaller than the video
        const img = new Image();
        img.onload = () => finish(true, img.naturalWidth, img.naturalHeight);
        // no small cover for this video yet: use its full cover picture instead
        img.onerror = () => { if (it.posterFull && it.poster !== it.posterFull) { it.poster = it.posterFull; img.src = it.poster; } else finish(false); };
        img.src = it.poster;
      } else if (it.type === "video") {
        const v = document.createElement("video");
        v.preload = "metadata"; v.muted = true;
        v.onloadedmetadata = () => finish(true, v.videoWidth, v.videoHeight);
        v.onerror = () => finish(false);
        v.src = it.src;
      } else {
        const img = new Image();
        img.onload = () => finish(true, img.naturalWidth, img.naturalHeight);
        img.onerror = () => finish(false);
        img.src = it.thumb || it.src;
      }
    });
  }
  if (grid) {
    getJSON("/api/gallery").then((d) => {
      // only what is uploaded in the dashboard; with nothing there yet, the "Coming soon" tiles show
      const live = d && d.success && Array.isArray(d.items) ? d.items.map(fromDashboard).filter(Boolean) : [];
      if (!live.length) return buildGallery([]);
      // show the gallery as soon as the first 12 tiles (the first screen) are checked; the rest are
      // checked in the background, so the page never waits for every picture to download
      const FIRST = 12, rest = live.slice(FIRST);
      rest.forEach((it) => { it.pending = true; });
      Promise.all(live.slice(0, FIRST).map(probe)).then((checked) => {
        buildGallery(checked.filter(Boolean).concat(rest));
        rest.forEach((it) => probe(it).then((ok) => { it.pending = false; if (setShape) setShape(it, !!ok); }));
      });
    });
  }
  let setShape = null;
  function buildGallery(list) {
    const isPlaceholder = !list.length;
    items = isPlaceholder
      ? [260, 340, 220, 300, 380, 240].map((h, i) => ({ type: i % 3 === 1 ? "video" : "photo", ph: true, h, caption: "Coming soon" }))
      : list;
    grid.innerHTML = items.map((it, i) => {
      const badge = "";
      const cap = ""; // no name labels on the tiles (names stay as alt text for screen readers)
      if (it.ph) return `<div class="tile tile--ph reveal" data-type="${it.type}" style="height:${it.h}px"><div>${shuttle}<p>${esc(it.caption)}</p></div>${badge}</div>`;
      const media = it.type === "video" && !it.link
        ? (it.poster
            ? `<video src="${esc(it.src)}" poster="${esc(it.poster)}" muted loop playsinline preload="none"></video>`
            // no cover picture (dashboard uploads): load just enough to show the first frame
            : `<video src="${esc(it.src)}#t=0.1" muted loop playsinline preload="metadata"></video>`)
        : `<img src="${esc(it.thumb || it.src)}" alt="${esc(it.caption || "RacketHeads Kochi moment")}" loading="lazy" decoding="async" />`;
      const id = likeId(it);
      return `<div class="tile reveal" role="button" tabindex="0" data-type="${it.type}" data-i="${i}"${it.link ? ' data-link="1"' : ""} data-id="${id}" data-ratio="${it.ratio || ""}" aria-label="Open ${esc(it.caption || it.type)}">${media}${badge}${cap}<button class="like" type="button" data-like="${id}" aria-pressed="false" aria-label="Like">${HEART}<span class="like__n">0</span></button></div>`;
    }).join("");

    const countEl = $("#galleryCount");
    if (countEl && !isPlaceholder) {
      const v = items.filter((x) => x.type === "video").length;
      countEl.textContent = `${items.length - v} photos · ${v} videos`;
    }

    $$(".tile video", grid).forEach((v) => {
      const t = v.closest(".tile");
      t.addEventListener("mouseenter", () => v.play().catch(() => {}));
      t.addEventListener("mouseleave", () => { v.pause(); v.currentTime = 0; });
    });
    const PAGE = 24;
    let filter = "all", shown = PAGE;
    const moreBtn = $("#moreBtn");
    const applyView = () => {
      let n = 0;
      $$(".tile", grid).forEach((t) => {
        const match = filter === "all" || t.dataset.type === filter;
        if (match) n++;
        t.classList.toggle("is-hidden", !match || n > shown);
      });
      if (moreBtn) moreBtn.hidden = n <= shown;
      layoutGrid();
    };
    /* Row-first layout: 3 across on computers, 2 on phones. Each next item goes into the
       shortest column, so upright and landscape photos/videos stack neatly with no gaps. */
    const allTiles = $$(".tile", grid).sort((a, b) => a.dataset.i - b.dataset.i);
    const ratioOf = (t) => {
      const r = parseFloat(t.dataset.ratio);
      if (r > 0) return r;
      const m = t.querySelector("img, video");
      const w = m && (m.naturalWidth || m.videoWidth), h = m && (m.naturalHeight || m.videoHeight);
      return w && h ? h / w : 1;
    };
    let lastCols = 0;
    /* Bento layout (content.js: galleryLayout "bento"): an even grid where the first item is a large
       feature tile, upright photos/reels get tall tiles, landscape shots sometimes get wide ones.
       Set galleryLayout to "masonry" to go back to the Pinterest-style columns below. */
    const bentoCols = () => (innerWidth >= 1024 ? 4 : innerWidth > 640 ? 3 : 2); // same steps as the CSS
    const SPAN = { "b-feature": [2, 2], "b-tall": [1, 2], "b-wide": [2, 1], sq: [1, 1] };
    // Lay tiles out the way CSS grid "dense" packing does; returns the number of empty cells above the last row
    function packHoles(kinds, cols) {
      const rows = [];
      const free = (r, c) => !(rows[r] && rows[r][c]);
      const take = (r, c) => { (rows[r] = rows[r] || [])[c] = 1; };
      for (const k of kinds) {
        const [w, h] = SPAN[k];
        let placed = false;
        for (let r = 0; !placed; r++) {
          for (let c = 0; c + w <= cols && !placed; c++) {
            let ok = true;
            for (let dr = 0; dr < h && ok; dr++) for (let dc = 0; dc < w && ok; dc++) ok = free(r + dr, c + dc);
            if (ok) { for (let dr = 0; dr < h; dr++) for (let dc = 0; dc < w; dc++) take(r + dr, c + dc); placed = true; }
          }
        }
      }
      let holes = 0;
      for (let r = 0; r < rows.length; r++) for (let c = 0; c < cols; c++) if (free(r, c)) holes++;
      return holes;
    }
    function layoutBento() {
      grid.classList.add("grid--bento");
      const shown = allTiles.filter((t) => !t.classList.contains("is-hidden"));
      let wideTurn = 0;
      const kinds = shown.map((t, n) => {
        const r = ratioOf(t); // height / width
        if (n === 0) return "b-feature";
        if (r >= 1.25) return "b-tall";
        if (r <= 0.7 && wideTurn++ % 2 === 0) return "b-wide";
        return "sq";
      });
      // finish with a full last row: try other sizes for the last few tiles and keep the best fit
      const cols = bentoCols();
      if (packHoles(kinds, cols)) {
        const k = Math.min(5, kinds.length - 1), base = kinds.slice(), opts = ["sq", "b-tall", "b-wide"];
        let best = { holes: packHoles(base, cols), changes: 0, kinds: base };
        for (let m = 0; m < Math.pow(3, k); m++) {
          const trial = base.slice(); let x = m, changes = 0;
          for (let j = 0; j < k; j++) { const i = base.length - k + j; trial[i] = opts[x % 3]; x = Math.floor(x / 3); if (trial[i] !== base[i]) changes++; }
          const holes = packHoles(trial, cols);
          if (holes < best.holes || (holes === best.holes && changes < best.changes)) best = { holes, changes, kinds: trial };
        }
        kinds.splice(0, kinds.length, ...best.kinds);
      }
      allTiles.forEach((t) => t.classList.remove("b-feature", "b-tall", "b-wide"));
      shown.forEach((t, i) => { if (kinds[i] !== "sq") t.classList.add(kinds[i]); });
      lastCols = cols;
      grid.replaceChildren(...allTiles);
    }
    function layoutGrid() {
      if ((S.galleryLayout || "bento") === "bento") return layoutBento();
      grid.classList.remove("grid--bento");
      const cols = innerWidth >= 1024 ? 3 : innerWidth > 330 ? 2 : 1;
      lastCols = cols;
      const colEls = Array.from({ length: cols }, () => { const d = document.createElement("div"); d.className = "gcol"; return d; });
      const heights = new Array(cols).fill(0);
      const hold = document.createDocumentFragment();
      allTiles.forEach((t) => {
        if (t.classList.contains("is-hidden")) { hold.appendChild(t); return; }
        const k = heights.indexOf(Math.min(...heights));
        colEls[k].appendChild(t); heights[k] += ratioOf(t);
      });
      grid.replaceChildren(...colEls, hold);
    }
    let gt; addEventListener("resize", () => { clearTimeout(gt); gt = setTimeout(() => { const c = (S.galleryLayout || "bento") === "bento" ? bentoCols() : innerWidth >= 1024 ? 3 : innerWidth > 330 ? 2 : 1; if (c !== lastCols) layoutGrid(); }, 150); });
    // a tile checked in the background: record its shape, or take it out if its file does not load
    let st;
    setShape = (it, ok) => {
      const t = allTiles.find((x) => items[+x.dataset.i] === it); if (!t) return;
      if (!ok) { allTiles.splice(allTiles.indexOf(t), 1); t.remove(); }
      else t.dataset.ratio = it.ratio || "";
      clearTimeout(st); st = setTimeout(applyView, 120);
    };
    // items without a recorded shape: re-arrange once their real size is known
    allTiles.filter((t) => !(parseFloat(t.dataset.ratio) > 0) && !(items[+t.dataset.i] || {}).pending).forEach((t) => {
      const m = t.querySelector("img, video"); if (!m) return;
      m.addEventListener(m.tagName === "IMG" ? "load" : "loadedmetadata", () => layoutGrid(), { once: true });
      if (m.tagName === "VIDEO") m.preload = "metadata";
    });
    $$(".filter").forEach((btn) => btn.addEventListener("click", () => {
      $$(".filter").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", b === btn); });
      filter = btn.dataset.filter; shown = PAGE; applyView();
    }));
    if (moreBtn) moreBtn.addEventListener("click", () => { shown += PAGE; applyView(); });
    applyView();
    visible = () => $$(".tile:not(.is-hidden):not(.tile--ph):not([data-link])", grid).map((t) => +t.dataset.i).sort((a, b) => a - b);
    if (!isPlaceholder && lb) {
      grid.addEventListener("click", (e) => {
        const lk = e.target.closest(".like");
        if (lk) { e.stopPropagation(); toggleLike(lk.dataset.like); return; }
        const t = e.target.closest(".tile"); if (t) show(+t.dataset.i);
      });
      grid.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("tile")) { e.preventDefault(); show(+e.target.dataset.i); }
      });
      loadLikes(items.map(likeId));
    }
    // tiles arrive after the page's fade-in watcher started, so register them with it
    $$(".reveal", grid).forEach((el) => (typeof io !== "undefined" ? io.observe(el) : el.classList.add("is-in")));
  }

  /* ---------- Hero background video ---------- */
  const hv = $("#heroVideo");
  if (hv) {
    const saveData = navigator.connection && navigator.connection.saveData;
    if (!(reduce || saveData)) {
      hv.src = matchMedia("(max-width: 760px)").matches ? hv.dataset.srcMobile : hv.dataset.srcDesktop;
      hv.addEventListener("canplay", () => hv.classList.add("is-ready"), { once: true });
      hv.play().catch(() => {});
    }
  }

  /* ---------- Share ---------- */
  const toast = $("#toast"), shareBtn = $("#shareBtn");
  if (shareBtn) shareBtn.addEventListener("click", async () => {
    const data = { title: "RacketHeads Kochi", text: "A Badminton Community — Play, Compete, Connect.", url: location.href.split("#")[0] };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(data.url);
      toast.textContent = "Link copied!";
    } catch (e) { if (e && e.name === "AbortError") return; toast.textContent = "Copy the link from the address bar"; }
    toast.classList.add("is-on"); setTimeout(() => toast.classList.toggle("is-on", false), 1800);
  });

  /* ---------- Scroll reveal + counters ---------- */
  function count(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix, t0 = performance.now(), dur = 1400;
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(end * e) + suf; if (p < 1) requestAnimationFrame(tick); };
    reduce ? (el.textContent = end + suf) : requestAnimationFrame(tick);
  }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("is-in");
    const c = en.target.querySelector("[data-count]"); if (c) count(c);
    io.unobserve(en.target);
  }), { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Smooth vertical scrolling (Lenis) ---------- */
  // Only for a mouse / trackpad on a wide screen. Phones, tablets and the browser's phone view use
  // native scrolling. Re-checked live, so switching screen size (or DevTools device mode) swaps it.
  const wantsLenis = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)");
  let lenisRaf = 0;
  const lenisLoop = (t) => { if (!lenis) return; lenis.raf(t); lenisRaf = requestAnimationFrame(lenisLoop); };
  const setLenis = () => {
    const on = !!window.Lenis && !reduce && wantsLenis.matches;
    if (on && !lenis) {
      // light and quick: follows the wheel closely instead of gliding on for a long time
      lenis = new Lenis({ lerp: 0.14, smoothWheel: true, wheelMultiplier: 1 });
      lenisRaf = requestAnimationFrame(lenisLoop);
    } else if (!on && lenis) {
      cancelAnimationFrame(lenisRaf); lenis.destroy(); lenis = null;
      document.documentElement.classList.remove("lenis", "lenis-smooth", "lenis-stopped", "lenis-scrolling");
    }
  };
  setLenis();
  (wantsLenis.addEventListener ? wantsLenis.addEventListener("change", setLenis) : wantsLenis.addListener(setLenis));
  const nav = $("#nav");
  // the bar only covers content when it is pinned (fixed); now it scrolls away, so no offset
  const navH = () => (getComputedStyle(nav).position === "fixed" ? nav.offsetHeight : 0);
  const smoothTo = (target, instant) => {
    const off = target === 0 ? 0 : -navH() + 1;
    if (lenis) lenis.scrollTo(target, { offset: off, duration: instant ? 0 : 1.4, immediate: !!instant });
    else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + scrollY + off, behavior: reduce || instant ? "auto" : "smooth" });
  };
  // Links to this same page (e.g. "index.html#about" while on index.html) glide instead of reloading
  const pageKey = (path) => path.replace(/index\.html$/, "");
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank") return;
    const url = new URL(a.getAttribute("href"), location.href);
    if (url.origin !== location.origin || pageKey(url.pathname) !== pageKey(location.pathname)) return;
    const target = !url.hash || url.hash === "#top" ? 0 : document.querySelector(url.hash);
    if (target === null) return;
    e.preventDefault();
    smoothTo(target);
    // keep the address clean (no #section), so a refresh starts at the top
  });
  // A refresh always starts at the top of the page (no jumping back to where you were)
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const cleanUrl = () => history.replaceState(null, "", location.pathname + location.search);
  // Arriving from the other page with a #section (e.g. Gallery → Itinerary): land there once,
  // then drop the #section from the address so refreshing doesn't jump back to it
  const arrival = location.hash && location.hash.length > 1 ? document.querySelector(location.hash) : null;
  if (arrival) {
    const land = () => {
      const top = Math.max(0, arrival.getBoundingClientRect().top + scrollY - navH() + 1);
      window.scrollTo({ top, behavior: "instant" });
      if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
    };
    requestAnimationFrame(land);
    addEventListener("load", () => setTimeout(() => { land(); cleanUrl(); }, 80));
  } else {
    if (location.hash) cleanUrl();
    window.scrollTo(0, 0);
  }

  /* ---------- Nav: glass after the hero ---------- */
  const heroEl = $("#hero");
  const navState = () => nav.classList.toggle("is-scrolled", scrollY > (heroEl ? heroEl.offsetHeight - nav.offsetHeight - 10 : 10));
  addEventListener("scroll", navState, { passive: true }); navState();

  /* ---------- Nav: highlight where you are ---------- */
  const navLinks = $$(".nav__links a");
  // compare by page name only ("gallery.html", "/gallery" -> "gallery"), so nested pages like /feedback/form still match
  const norm = (h) => { try { const u = new URL(h, location.href); const name = u.pathname.split("/").filter(Boolean).pop() || ""; return name.replace(/^index\.html$/, "").replace(/\.html$/, "") + u.hash; } catch (e) { return ""; } };
  const setCurrent = (href) => navLinks.forEach((a) => {
    const on = !!href && norm(a.getAttribute("href")) === norm(href);
    a.classList.toggle("is-current", on);
    if (on) a.setAttribute("aria-current", "page"); else a.toggleAttribute("aria-current", false);
  });
  // page type: <body data-page> on the static pages, or a [data-rh-page] wrapper inside the club app
  const pageType = document.body.dataset.page || ($("[data-rh-page]") || { dataset: {} }).dataset.rhPage || "";
  if (pageType === "feedback") setCurrent("feedback.html");
  else if (pageType === "legal" || pageType === "book") setCurrent("");
  else if ($("#grid")) setCurrent("gallery.html");
  else {
    const watch = [["#session", "index.html#session"], ["#events", "index.html#events"]]
      .map(([sel, href]) => [$(sel), href]).filter(([el]) => el);
    const pickCurrent = () => {
      const line = navH() + innerHeight * 0.35;
      let href = "index.html";
      watch.forEach(([el, h]) => { const r = el.getBoundingClientRect(); if (r.top <= line && r.bottom > line) href = h; });
      setCurrent(href);
    };
    addEventListener("scroll", pickCurrent, { passive: true }); pickCurrent();
  }

  /* ---------- Session phases: scrolling down slides the cards sideways ----------
     When the four cards don't fit across the screen, the section pins in place and the
     page's vertical scroll moves the cards left; after the last card the page carries on.
     Wide screens (all cards fit) and reduced-motion users keep the plain row / swipe. */
  const hs = $("#hscroll");
  if (hs) {
    const pin = $("#hpin"), hview = $("#hview"), track = $("#steps");
    const hbar = $("#hbar"), prev = $("#hPrev"), next = $("#hNext");
    let max = 0, pinned = false;
    const stepW = () => { const c = $(".step", hview); return c ? c.getBoundingClientRect().width + 18 : 300; };
    const progress = () => {
      if (!pinned) return max > 0 ? hview.scrollLeft / max : 1;
      const top = parseFloat(pin.style.top) || 0;
      return Math.min(1, Math.max(0, (top - hs.getBoundingClientRect().top) / max));
    };
    const render = () => {
      const p = progress();
      if (pinned) track.style.transform = `translate3d(${-p * max}px, 0, 0)`;
      hbar.style.transform = `scaleX(${max > 0 ? p : 1})`;
      prev.disabled = p <= 0.005;
      next.disabled = p >= 0.995;
    };
    const measure = () => {
      hs.style.setProperty("--vw", document.documentElement.clientWidth + "px");
      track.style.transform = "";
      hs.style.height = ""; pin.style.top = "";
      hs.classList.remove("is-pinned", "is-static"); // measure the natural row, not the previous layout
      max = Math.max(0, hview.scrollWidth - hview.clientWidth);
      hs.classList.toggle("is-static", max <= 2);
      pinned = max > 2 && !reduce;
      if (pinned) {
        hs.classList.add("is-pinned");
        hview.scrollLeft = 0;
        const ph = pin.offsetHeight, vh = innerHeight;
        // keep the block centred on screen while it is pinned (or its bottom in view if it is taller than the screen)
        pin.style.top = (ph <= vh ? Math.round((vh - ph) / 2) : vh - ph - 12) + "px";
        hs.style.height = ph + max + "px"; // one pixel of scrolling = one pixel of sideways travel
      }
      render();
    };
    // Prev / Next: move one card (by scrolling the page while pinned, or the strip otherwise)
    const nudge = (dir) => {
      if (!pinned) return hview.scrollBy({ left: dir * stepW(), behavior: reduce ? "auto" : "smooth" });
      const target = scrollY + dir * stepW();
      if (lenis) lenis.scrollTo(target, { duration: 0.8 }); else window.scrollTo({ top: target, behavior: "smooth" });
    };
    prev.addEventListener("click", () => nudge(-1));
    next.addEventListener("click", () => nudge(1));

    // Sideways swipes / trackpad swipes move the cards too. Swiping just scrolls the page by the same
    // distance (1 px of page scroll = 1 px of card travel), so up-down scrolling, swiping and the
    // Prev / Next buttons always agree, and after the fourth card the page simply carries on.
    const pageTo = (y, smooth) => {
      if (lenis) lenis.scrollTo(y, smooth ? { duration: 0.55, force: true } : { immediate: true, force: true });
      else window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
    };
    const startY = () => scrollY + hs.getBoundingClientRect().top - (parseFloat(pin.style.top) || 0); // where the cards start moving
    let sw = null;
    hview.addEventListener("touchstart", (e) => {
      if (!pinned || e.touches.length !== 1) return (sw = null);
      const t = e.touches[0];
      sw = { x: t.clientX, y: t.clientY, top: scrollY, dir: "", lastX: t.clientX, lastT: e.timeStamp, v: 0 };
    }, { passive: true });
    hview.addEventListener("touchmove", (e) => {
      if (!sw || !pinned) return;
      const t = e.touches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y;
      if (!sw.dir) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; sw.dir = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; }
      if (sw.dir !== "x") return;           // up-down swipe: the page scrolls as usual
      e.preventDefault();
      const s0 = startY(), lo = Math.min(sw.top, s0), hi = Math.max(sw.top, s0 + max);
      pageTo(Math.min(hi, Math.max(lo, sw.top - dx)), false);
      const dt = Math.max(1, e.timeStamp - sw.lastT);
      sw.v = (t.clientX - sw.lastX) / dt; sw.lastX = t.clientX; sw.lastT = e.timeStamp;
    }, { passive: false });
    const endSwipe = () => {
      if (!sw || sw.dir !== "x" || !pinned) return (sw = null);
      // settle on a whole card: a quick flick goes to the next / previous card, a slow drag to the nearest one
      const s0 = startY(), w = stepW(), travel = scrollY - s0, moved = (scrollY - sw.top) / w;
      let i = travel / w;
      // a quick flick, or a drag of a quarter card or more, moves to the next / previous card
      i = sw.v < -0.35 || moved > 0.25 ? Math.ceil(i - 0.05) : sw.v > 0.35 || moved < -0.25 ? Math.floor(i + 0.05) : Math.round(i);
      sw = null;
      if (travel < 0 || travel > max) return;  // swiped from outside the moving part: leave the page where it is
      pageTo(s0 + Math.min(max, Math.max(0, i * w)), true);
    };
    hview.addEventListener("touchend", endSwipe, { passive: true });
    hview.addEventListener("touchcancel", endSwipe, { passive: true });
    // trackpad / mouse sideways scrolling over the cards
    hview.addEventListener("wheel", (e) => {
      if (!pinned || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const s0 = startY();
      pageTo(Math.min(Math.max(scrollY, s0 + max), Math.max(Math.min(scrollY, s0), scrollY + e.deltaX)), false);
    }, { passive: false });
    hview.addEventListener("scroll", () => { if (!pinned) render(); }, { passive: true });
    addEventListener("scroll", () => { if (pinned) render(); }, { passive: true });
    let mt; addEventListener("resize", () => { clearTimeout(mt); mt = setTimeout(measure, 120); });
    measure();
    if (document.fonts) document.fonts.ready.then(measure);
    addEventListener("load", measure);
  }

  /* ---------- "About us": shuttlecocks served one after another, like a high serve ---------- */
  const aboutBtn = $('.hero .play[href="#about"]');
  if (aboutBtn && !reduce && "animate" in Element.prototype) {
    const CORK = new Image(); CORK.src = "assets/cork-fly.webp?v=2"; // warm the cache
    const rand = (a, b) => a + Math.random() * (b - a);
    const COUNT = 5, FLIGHT = 1500;           // each serve takes ~1.5 s to cross the screen
    let serving = false;
    function serve(i) {
      const W = innerWidth, H = innerHeight;
      const size = Math.round(Math.min(84, Math.max(42, W * 0.06))); // small, like a real shuttle in flight
      const fromLeft = i % 2 === 0;           // alternate: bottom-left, bottom-right, ...
      const dir = fromLeft ? 1 : -1;
      const img = document.createElement("img");
      img.src = CORK.src; img.alt = ""; img.className = "cork-fly";
      img.style.width = size + "px";
      img.style[fromLeft ? "left" : "right"] = rand(W * 0.02, W * 0.12) + "px";
      document.body.appendChild(img);
      const dx = dir * rand(W * 0.5, W * 0.8);  // drifts across towards the opposite top corner
      const dy = -(H + size * 1.3);             // rises all the way up and out of view
      const tilt = dir * rand(18, 32);          // leans the way it travels, no wild spinning
      const s = rand(0.85, 1.1);
      // a high serve: climbs fast, then eases off as it floats across near the top
      const f = img.animate([
        { transform: `translate(0, 0) rotate(${-tilt * 0.4}deg) scale(${s * 0.8})`, opacity: 0 },
        { transform: `translate(${dx * 0.12}px, ${dy * 0.3}px) rotate(${tilt * 0.1}deg) scale(${s})`, opacity: 1, offset: 0.18 },
        { transform: `translate(${dx * 0.4}px, ${dy * 0.68}px) rotate(${tilt * 0.6}deg) scale(${s})`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx * 0.72}px, ${dy * 0.9}px) rotate(${tilt}deg) scale(${s * 0.96})`, opacity: 1, offset: 0.8 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${tilt * 1.2}deg) scale(${s * 0.9})`, opacity: 0 },
      ], { duration: FLIGHT, easing: "cubic-bezier(.3,.55,.4,1)", fill: "both" });
      f.finished.then(() => img.remove(), () => img.remove());
      return f;
    }
    aboutBtn.addEventListener("click", () => {
      if (serving) return;                    // one wave at a time
      serving = true;
      // the next shuttle is served when the previous one is halfway up the screen
      for (let i = 0; i < COUNT; i++) setTimeout(() => serve(i), i * FLIGHT / 2);
      setTimeout(() => { serving = false; }, (COUNT - 1) * FLIGHT / 2 + FLIGHT);
    });
  }
})();

/* Home Moments: "depth field" — club photos drift out of the depth towards the viewer
   through a slowly turning 3D tunnel, with the title in the middle. Plain JS, no libraries. */
(function () {
  const root = document.querySelector("[data-depth]");
  if (!root) return;
  const stage = root.querySelector(".depth__stage");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the club's photos from the dashboard gallery (Instagram / YouTube items use their cover picture)
  fetch("/api/gallery").then((r) => r.json()).then((d) => {
    const pics = (d && Array.isArray(d.items) ? d.items : []).map((x) => {
      const u = String(x.url || ""), ig = u.match(/instagram\.com\/(?:reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i), yt = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/i);
      if (ig) return `/api/gallery/ig-thumb?id=${ig[1]}`;
      if (yt) return `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg`;
      if (x.type === "video") return /^\/media\/[^?#]+\.mp4$/i.test(u) ? u.replace(/\.mp4$/i, ".jpg") : ""; // club videos: their cover picture
      return x.thumb || u;
    }).filter(Boolean);
    if (pics.length) build([...new Set(pics)]); // no photos uploaded yet: the section shows just its title
  }).catch(() => {});

  function build(IMAGES) {
  // settings (same ideas as the reference: count, depth, spread, speed, entry burst, scroll boost, rotation)
  // As many cards as there are different photos (up to 40 on phones, 44 on computers), so the same
  // photo is never on screen twice; with very few photos some repeat rather than leave the tunnel empty.
  const COUNT = Math.min(innerWidth < 700 ? 40 : 44, Math.max(IMAGES.length, 18));
  const DEPTH = 2200;          // how far back the tunnel goes (px)
  const NEAR = 520;           // cards fade out as they pass this point
  const SPEED = 150;          // px per second at rest
  const ENTRY_BURST = 7;      // speed multiplier when the section first appears
  const ENTRY_TIME = 2.6;     // seconds for the burst to settle
  const SCROLL_BOOST = 6;     // extra speed from scrolling
  const ROTATION = -5;        // degrees per second (counter-clockwise)

  const rand = (a, b) => a + Math.random() * (b - a);
  // Photos wait in a shuffled queue: a card takes the next one, and gives its old one back to the end of the
  // queue when it flies past. Nothing on screen is ever the same photo twice, and every photo gets its turn.
  const queue = IMAGES.slice();
  for (let i = queue.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [queue[i], queue[j]] = [queue[j], queue[i]]; }
  const nextPic = (old) => { if (old) queue.push(old); return queue.shift(); };
  // Even spacing so there are no clumps or holes: the cards are spread evenly along the tunnel's length,
  // and each new card comes in a "golden angle" round from the one before, which fills the ring evenly.
  const LOOP = DEPTH + NEAR + 120, GOLD = Math.PI * (3 - Math.sqrt(5));
  let spawn = Math.floor(Math.random() * 1000);
  const aim = (c) => { spawn++; c.angle = spawn * GOLD + rand(-0.12, 0.12); c.radius = 0.75 + 0.8 * ((spawn * 0.6180339887) % 1); } // radius reaches the corners;
  const cards = [];
  for (let i = 0; i < COUNT; i++) {
    const el = document.createElement("figure");
    el.className = "depth__card";
    const img = new Image();
    img.alt = ""; img.decoding = "async";
    img.src = nextPic();
    el.appendChild(img);
    stage.appendChild(el);
    const c = { el, img, z: NEAR + 120 - LOOP * (i + rand(0.3, 0.7)) / COUNT, tilt: rand(-8, 8) };
    aim(c); cards.push(c);
  }
  // load every photo once ahead of time, so a card never shows up empty while its picture loads
  const warm = [];
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { queue.forEach((u) => { const im = new Image(); im.src = u; warm.push(im); }); o.disconnect(); } }, { rootMargin: "1500px 0px" }).observe(root);

  let w = 0, h = 0;
  const size = () => { const r = root.getBoundingClientRect(); w = r.width; h = r.height; };
  size(); addEventListener("resize", size);

  let visible = false, startedAt = 0, rot = 0, last = performance.now(), boost = 0, lastY = scrollY;
  addEventListener("scroll", () => { boost = Math.min(boost + Math.abs(scrollY - lastY) * 0.02, SCROLL_BOOST); lastY = scrollY; }, { passive: true });
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !startedAt) startedAt = performance.now();
    if (visible) { last = performance.now(); requestAnimationFrame(tick); }
  }, { threshold: 0.05 }).observe(root);

  function place(c) {
    const spreadX = w * 0.5, spreadY = h * (h > w ? 0.7 : 0.5); // tall phone screens: reach the top and bottom too
    // the ring turns inside the screen's own shape (instead of turning the whole stage), so on a tall phone
    // the photos keep filling the top and bottom rather than drifting off the sides as it turns
    const a = c.angle + rot * Math.PI / 180;
    const x = Math.cos(a) * c.radius * spreadX;
    const y = Math.sin(a) * c.radius * spreadY;
    // fade in from the far end, fade out as it comes past the viewer
    const far = Math.min(1, Math.max(0, (c.z + DEPTH - 500) / 1100)); // far-away photos (near the middle) stay faint
    const near = Math.min(1, Math.max(0, (NEAR - c.z) / 260));
    c.el.style.opacity = (far * near).toFixed(3);
    c.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${c.z.toFixed(1)}px) rotate(${c.tilt}deg)`; // photos stay upright (just a slight tilt) while the ring swirls
  }

  function tick(now) {
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = (now - startedAt) / 1000;
    const burst = t < ENTRY_TIME ? 1 + (ENTRY_BURST - 1) * Math.pow(1 - t / ENTRY_TIME, 2) : 1;
    boost *= 0.92;
    const v = SPEED * (burst + boost);
    rot += ROTATION * dt;
    for (const c of cards) {
      c.z += v * dt;
      if (c.z > NEAR + 120) { c.z -= LOOP; aim(c); c.img.src = nextPic(c.img.getAttribute("src")); }
      place(c);
    }
    requestAnimationFrame(tick);
  }

  if (reduce) { size(); cards.forEach(place); } // still picture for reduced motion
  else cards.forEach(place);
  }
})();

/* ==== Gallery "All": Drift Wall ==== */
(function () {
  const wall = document.getElementById("driftWall");
  const grid = document.getElementById("grid");
  if (!wall || !grid) return;
  const section = document.getElementById("gallery");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // settings (same names and ideas as the component)
  const cfg = () => {
    // Fill the wall's whole width at any window size, zoom or browser: work out how many columns of about
    // 260px fit, then stretch the tiles so the columns use all the space (no empty strips at the sides).
    const phone = innerWidth < 700, W = wall.clientWidth || innerWidth;
    const gap = phone ? 12 : 18, side = phone ? 12 : Math.round(W * 0.05);
    const room = W - side * 2;
    const columns = phone ? 2 : Math.min(6, Math.max(3, Math.round((room + gap) / (260 + gap))));
    const tileWidth = Math.floor((room + gap) / columns - gap);
    return {
      columns, tileWidth, tileHeight: Math.round(tileWidth * 0.66), gap,
      tilt: 0, turn: 0, roll: 0, depth: 0, speed: 42, variance: 0.45, parallax: 0,
    };
  };
  const columnFactor = (i, v) => 1 + v * ((((i * 0.6180339887 + 0.35) % 1) * 2) - 1);

  let plane, tracks = [], meta = [], offsets = [], velocities = [], base = [];
  let builtFor = 0; // the wall height the tiles were built for
  let hoveredCol = -1, pointer = { x: 0, y: 0 }, damped = { x: 0, y: 0 }, last = null, running = false, C;

  function collectItems() {
    // one entry per gallery tile: its picture (photo, or video cover) and its index for the preview
    return [...grid.querySelectorAll(".tile:not(.tile--ph)")]
      .sort((a, b) => a.dataset.i - b.dataset.i)
      .map((t) => {
        const img = t.querySelector("img"), vid = t.querySelector("video");
        const src = img ? img.currentSrc || img.src : vid && (vid.getAttribute("poster") || "");
        return src ? { src, i: t.dataset.i, type: t.dataset.type } : null;
      })
      .filter(Boolean);
  }

  function build() {
    const items = collectItems();
    if (!items.length) return;
    C = cfg();
    wall.style.setProperty("--dw-tile-w", C.tileWidth + "px");
    wall.style.setProperty("--dw-tile-h", C.tileHeight + "px");
    wall.style.setProperty("--dw-gap", C.gap + "px");
    // Mix the photos: a fresh random order on every visit, dealt across the columns with a step that never
    // lands on the same photo twice in a column (or next to itself when the column loops back to its start).
    // Every column gets the same number of tiles: the columns are centred together, so a shorter column
    // would start too high and run out, leaving an empty space.
    const mixed = items.slice();
    for (let i = mixed.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [mixed[i], mixed[j]] = [mixed[j], mixed[i]]; }
    const n = mixed.length, gcd = (a, b) => (b ? gcd(b, a % b) : a);
    let step = C.columns; while (n > 1 && gcd(step, n) !== 1) step++;
    const perCol = Math.max(4, Math.ceil(n / C.columns));
    const cols = Array.from({ length: C.columns }, (_, c) => Array.from({ length: perCol }, (_, j) => mixed[(c + j * step) % n]));
    const unit = C.tileHeight + C.gap, H = Math.max(wall.clientHeight, 640);
    builtFor = Math.max(builtFor, wall.clientHeight);
    plane = document.createElement("div");
    plane.className = "drift-wall__plane";
    tracks = []; meta = [];
    cols.forEach((col, c) => {
      const colEl = document.createElement("div"); colEl.className = "drift-wall__col";
      const track = document.createElement("div"); track.className = "drift-wall__track";
      const copyHeight = Math.max(unit, col.length * unit);
      // enough repeats to fill the wall at any point of the loop: two loops plus the wall's height, and one spare
      const copies = 3 + Math.ceil(H / copyHeight);
      for (let k = 0; k < copies; k++) col.forEach((it) => {
        const tile = document.createElement("button");
        tile.type = "button"; tile.className = "drift-wall__tile"; tile.dataset.col = c; tile.dataset.i = it.i;
        tile.setAttribute("aria-label", it.type === "video" ? "Open video" : "Open photo");
        tile.innerHTML = `<span class="drift-wall__inner"><img src="${it.src}" alt="" loading="lazy" decoding="async" draggable="false"></span>`;
        track.appendChild(tile);
      });
      colEl.appendChild(track); plane.appendChild(colEl); tracks.push(track); meta.push({ copyHeight });
    });
    wall.replaceChildren(plane);
    offsets = meta.map((m, c) => m.copyHeight * ((c * 0.37) % 1));
    velocities = meta.map(() => 0);
    base = meta.map((_, c) => C.speed * columnFactor(c, C.variance) * (c % 2 === 0 ? 1 : -1));
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function tick(ts) {
    if (last === null) last = ts;
    const dt = Math.min(0.05, Math.max(0, ts - last) / 1000); last = ts;
    if (plane) {
      const maxTilt = C.parallax * 8, damp = 1 - Math.exp(-dt / 0.12);
      damped.x += (pointer.x * maxTilt - damped.x) * damp;
      damped.y += (-pointer.y * maxTilt - damped.y) * damp;
      plane.style.transform = "translate(-50%, -50%)";
      if (!reduce) tracks.forEach((el, c) => {
        const target = hoveredCol === c ? 0 : base[c];
        const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
        velocities[c] += (target - velocities[c]) * ease;
        let next = offsets[c] + velocities[c] * dt;
        next = ((next % meta[c].copyHeight) + meta[c].copyHeight) % meta[c].copyHeight;
        offsets[c] = next;
        el.style.transform = `translate3d(0, ${-next}px, 0)`;
      });
      else tracks.forEach((el, c) => { el.style.transform = `translate3d(0, ${-offsets[c]}px, 0)`; });
    }
    if (wallLive()) requestAnimationFrame(tick); else { running = false; last = null; }
  }
  // pause when the wall is off screen, hidden (Photos / Videos) or the tab is in the background
  let onScreen = true;
  const wallLive = () => onScreen && !document.hidden && section.classList.contains("is-drift");
  const wake = () => { if (plane && !running && wallLive()) { running = true; requestAnimationFrame(tick); } };
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; wake(); }, { rootMargin: "200px 0px" }).observe(wall);
  document.addEventListener("visibilitychange", wake);

  // pointer: lean the wall, pause the column under the pointer and lift its tile
  let active = null;
  wall.addEventListener("pointermove", (e) => {
    const r = wall.getBoundingClientRect();
    if (!reduce) pointer = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const tile = hit && hit.closest ? hit.closest(".drift-wall__tile") : null;
    if (tile === active) return;
    if (active) active.classList.remove("is-active");
    active = tile; hoveredCol = tile ? +tile.dataset.col : -1;
    if (tile) tile.classList.add("is-active");
  });
  wall.addEventListener("pointerleave", () => { pointer = { x: 0, y: 0 }; hoveredCol = -1; if (active) active.classList.remove("is-active"); active = null; });
  // open the same preview window the grid uses
  wall.addEventListener("click", (e) => {
    const tile = e.target.closest(".drift-wall__tile"); if (!tile) return;
    const g = grid.querySelector(`.tile[data-i="${tile.dataset.i}"]`); if (g) g.click();
  });

  // "All" shows the wall, "Photos" / "Videos" show the normal grid
  const setMode = (filter) => { section.classList.toggle("is-drift", filter === "all"); wake(); };
  document.querySelectorAll(".filter").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.filter)));
  setMode((document.querySelector(".filter.is-active") || {}).dataset?.filter || "all");

  // the gallery grid is filled by the page script; build once its tiles are there
  const waitForTiles = new MutationObserver(() => { if (grid.querySelector(".tile:not(.tile--ph)")) { waitForTiles.disconnect(); setTimeout(build, 300); } });
  waitForTiles.observe(grid, { childList: true, subtree: true });
  if (grid.querySelector(".tile:not(.tile--ph)")) build();
  // the wall's height changes with the window (and is 0 while hidden): rebuild when it grows past what was built for
  new ResizeObserver(() => { const h = wall.clientHeight; if (plane && h > builtFor + 40) { builtFor = h; build(); } }).observe(wall);
  let rt, lastCols = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { const k = cfg().columns + ":" + cfg().tileWidth; if (k !== lastCols) { lastCols = k; build(); } }, 200); });
})();
