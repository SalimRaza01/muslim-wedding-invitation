(() => {
  "use strict";

  const C = window.WEDDING_CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"];
  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ───────────── Date helpers ───────────── */
  function parseMonth(m) {
    const s = String(m).trim().toLowerCase();
    if (/^\d{1,2}$/.test(s)) {
      const n = Number(s);
      return n >= 1 && n <= 12 ? n - 1 : -1;
    }
    if (!/^[a-z]{3,}$/.test(s)) return -1;
    return MONTHS.findIndex((name) => name.toLowerCase().startsWith(s));
  }

  const monthIndex = parseMonth(C.date.month);
  const year = /^\d{4}$/.test(String(C.date.year).trim()) ? Number(C.date.year) : NaN;
  const dateIsSet = monthIndex >= 0 && !Number.isNaN(year);
  const monthLabel = dateIsSet ? MONTHS[monthIndex] : String(C.date.month);
  const yearLabel = dateIsSet ? String(year) : String(C.date.year);

  if (!dateIsSet) console.warn("[Invitation] Set date.month and date.year in config.js.");

  function eventStart(ev) {
    if (!dateIsSet) return null;
    const [h, m] = ev.time ? ev.time.split(":").map(Number) : [0, 0];
    return new Date(`${year}-${pad(monthIndex + 1)}-${pad(ev.day)}T${pad(h)}:${pad(m)}:00${C.timezoneOffset}`);
  }

  function formatTime(t) {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`;
  }

  const weekdayOf = (day) => (dateIsSet ? WEEKDAYS[new Date(Date.UTC(year, monthIndex, day)).getUTCDay()] : "");
  const shortDate = (day) => `${day} ${monthLabel} ${yearLabel}`;
  const longDate = (day) => (dateIsSet ? `${weekdayOf(day)}, ${shortDate(day)}` : shortDate(day));

  const ev = C.events.find((e) => e.id === C.countdownEvent) || C.events[0];
  const initial = (name) => (String(name).trim()[0] || "").toUpperCase();

  /* ───────────── Bind config to the page ───────────── */
  const binds = {
    initials: `${initial(C.couple.groom)} & ${initial(C.couple.bride)}`,
    groom: C.couple.groom,
    bride: C.couple.bride,
    namesShort: `${C.couple.groom} & ${C.couple.bride}`,
    weekday: weekdayOf(ev.day),
    shortDate: shortDate(ev.day),
    longDate: longDate(ev.day),
    time: formatTime(ev.time),
    eventHeading: `The ${ev.title} Celebration`,
    eventArabic: ev.arabic,
    eventTitle: ev.title,
    eventSubtitle: ev.subtitle,
    venueName: C.venue.name,
    venueAddress: C.venue.address,
    verseArabic: C.verse.arabic,
    verseTranslation: `“${C.verse.translation}”`,
    verseReference: C.verse.reference,
    duaArabic: C.dua.arabic,
    duaTranslation: `“${C.dua.translation}”`,
    familyBlessing: C.familyBlessing ? `“${C.familyBlessing}”` : "",
    hosts: C.hosts,
    hashtag: C.hashtag,
  };
  $$("[data-bind]").forEach((el) => { el.textContent = binds[el.dataset.bind] ?? ""; });
  $$("[data-bind-src]").forEach((el) => { el.src = C[el.dataset.bindSrc]; });
  if (!ev.time) $$("[data-time-only]").forEach((el) => el.remove());
  /* ───────────── Family plaques ───────────── */
  const plaque = (side) => {
    const fam = C.families?.[side];
    if (!fam) return "";
    const groups = fam.groups.map((g) => `
      <div class="plaque__group">
        <p class="plaque__label">${esc(g.label)}</p>
        ${g.members.map((m) => `
          <p class="plaque__member">${esc(m.name)}${m.note ? `<span class="plaque__note">${esc(m.note)}</span>` : ""}</p>`).join("")}
      </div>`).join("");
    return `
      <article class="plaque">
        <span class="plaque__badge" aria-hidden="true"><svg><use href="#star8" /></svg></span>
        <p class="plaque__title">${esc(fam.title)}</p>
        <h3 class="plaque__name">${esc(C.couple[side])}</h3>
        <div class="plaque__rule" aria-hidden="true"><svg><use href="#diamond" /></svg></div>
        ${groups}
      </article>`;
  };

  if (C.families) {
    const cards = (C.familyOrder || ["groom", "bride"]).map(plaque).filter(Boolean);
    const joiner = '<div class="joiner" aria-hidden="true"><svg><use href="#crescent" /></svg></div>';
    $("#familyGrid").innerHTML = cards
      .map((html, i) => html.replace('class="plaque"', `class="plaque reveal" style="--i:${i * 2}"`))
      .join(joiner.replace('class="joiner"', 'class="joiner reveal" style="--i:1"'));
  } else {
    $("#family").remove();
  }

  /* ───────────── Maps ───────────── */
  const q = encodeURIComponent(C.venue.mapsQuery);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${q}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  $("#mapFrame").src = `https://www.google.com/maps?q=${q}&output=embed`;
  $("#mapsBtn").href = mapsUrl;
  $("#directionsBtn").href = directionsUrl;
  $("#eventDirectionsBtn").href = directionsUrl;

  /* ───────────── Calendar ───────────── */
  const toUTCStamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const toDateStamp = (day, offset = 0) => {
    const d = new Date(Date.UTC(year, monthIndex, day + offset));
    return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  };

  function calendarRange(e) {
    if (e.time) {
      const start = eventStart(e);
      const end = new Date(start.getTime() + (e.durationHours || 2) * 3600e3);
      return { allDay: false, start: toUTCStamp(start), end: toUTCStamp(end) };
    }
    return { allDay: true, start: toDateStamp(e.day), end: toDateStamp(e.day, 1) };
  }

  const calTitle = (e) => `${e.title} · ${C.couple.groom} & ${C.couple.bride}`;
  const venueLine = `${C.venue.name}, ${C.venue.address}`;

  function googleCalendarUrl(e) {
    const r = calendarRange(e);
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: calTitle(e),
      dates: `${r.start}/${r.end}`,
      details: `You are cordially invited. ${location.href.split("#")[0]}`,
      location: venueLine,
    });
    return `https://calendar.google.com/calendar/render?${params}`;
  }

  function downloadIcs(e) {
    const r = calendarRange(e);
    const icsEsc = (s) => s.replace(/[\\,;]/g, (c) => `\\${c}`);
    const dt = r.allDay
      ? [`DTSTART;VALUE=DATE:${r.start}`, `DTEND;VALUE=DATE:${r.end}`]
      : [`DTSTART:${r.start}`, `DTEND:${r.end}`];
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${e.id}-${r.start}@wedding-invitation`,
      `DTSTAMP:${toUTCStamp(new Date())}`,
      ...dt,
      `SUMMARY:${icsEsc(calTitle(e))}`,
      `LOCATION:${icsEsc(venueLine)}`,
      `DESCRIPTION:${icsEsc("You are cordially invited.")}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${e.id}.ics` });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  if (dateIsSet) {
    $("#gcalBtn").href = googleCalendarUrl(ev);
    $("#icsBtn").addEventListener("click", () => downloadIcs(ev));
  } else {
    $("#gcalBtn").remove();
    $("#icsBtn").remove();
  }

  /* ───────────── Countdown ───────────── */
  const targetDate = eventStart(ev);
  const nums = Object.fromEntries($$("[data-unit]").map((el) => [el.dataset.unit, el]));
  const note = $("#countdownNote");
  $("#countdownLabel").textContent = `Counting down to the ${ev.title}`;

  function setNum(el, value) {
    if (el.textContent === value) return;
    el.textContent = value;
    if (reduceMotion) return;
    el.classList.remove("is-tick");
    void el.offsetWidth;
    el.classList.add("is-tick");
  }

  function tick() {
    if (!targetDate) {
      note.textContent = "The date will be announced soon, In shaa Allah.";
      return false;
    }
    const diff = targetDate.getTime() - Date.now();
    if (diff <= 0) {
      Object.values(nums).forEach((el) => { el.textContent = "00"; });
      note.textContent = "Alhamdulillah — the celebration has begun.";
      return false;
    }
    const s = Math.floor(diff / 1000);
    setNum(nums.days, pad(Math.floor(s / 86400)));
    setNum(nums.hours, pad(Math.floor((s % 86400) / 3600)));
    setNum(nums.minutes, pad(Math.floor((s % 3600) / 60)));
    setNum(nums.seconds, pad(s % 60));
    return true;
  }
  if (tick()) {
    const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
  }

  /* ───────────── Mosaic + lightbox ───────────── */
  const mosaic = $("#mosaic");
  mosaic.innerHTML = C.gallery.map((p, i) => `
    <button class="tile reveal" type="button" data-index="${i}" style="--i:${i}" aria-label="View photo: ${esc(p.alt)}">
      <img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" decoding="async" />
    </button>`).join("");

  const lb = $("#lightbox");
  const lbImg = $(".lightbox__img", lb);
  let lbIndex = 0;
  let lastFocus = null;

  function showPhoto(i) {
    lbIndex = (i + C.gallery.length) % C.gallery.length;
    lbImg.src = C.gallery[lbIndex].src;
    lbImg.alt = C.gallery[lbIndex].alt;
  }
  function openLightbox(i) {
    lastFocus = document.activeElement;
    showPhoto(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $(".lightbox__close", lb).focus();
  }
  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = "";
    lastFocus?.focus();
  }

  mosaic.addEventListener("click", (e) => {
    const tile = e.target.closest(".tile");
    if (tile) openLightbox(Number(tile.dataset.index));
  });
  $(".lightbox__close", lb).addEventListener("click", closeLightbox);
  $(".lightbox__nav--prev", lb).addEventListener("click", () => showPhoto(lbIndex - 1));
  $(".lightbox__nav--next", lb).addEventListener("click", () => showPhoto(lbIndex + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPhoto(lbIndex - 1);
    if (e.key === "ArrowRight") showPhoto(lbIndex + 1);
  });

  let touchX = null;
  lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) showPhoto(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ───────────── Share ───────────── */
  const pageUrl = () => location.href.split("#")[0];
  function shareMessage() {
    return [
      "Assalamu Alaikum 🌙",
      "",
      `With the blessings of Allah, you are cordially invited to the ${ev.title} Reception of ${C.couple.groom} & ${C.couple.bride}.`,
      "",
      `📅 ${longDate(ev.day)}${ev.time ? `, ${formatTime(ev.time)}` : ""}`,
      `📍 ${C.venue.name}, Vijay Chowk, Gorakhpur`,
      "",
      `Open the invitation: ${pageUrl()}`,
    ].join("\n");
  }

  $("#whatsappBtn").addEventListener("click", (e) => {
    e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(shareMessage())}`;
  });

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-visible");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("is-visible"), 2200);
  }

  $("#copyBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pageUrl());
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value: pageUrl() });
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast("Invitation link copied");
  });

  /* ───────────── Scroll reveal ───────────── */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

  /* ───────────── Music ───────────── */
  const music = (() => {
    const btn = $("#musicBtn");
    const audio = new Audio();
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = C.music.volume;
    let fileOk = null;
    audio.addEventListener("canplay", () => { fileOk = true; }, { once: true });
    audio.addEventListener("error", () => { fileOk = false; }, { once: true });
    audio.src = C.music.src;

    let mode = null;
    let playing = false;
    let ambient = null;

    function setUi(on) {
      playing = on;
      btn.classList.toggle("is-playing", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", on ? "Pause music" : "Play music");
    }

    function startAmbient() {
      if (!C.music.ambientFallback || !ambient) return setUi(false);
      mode = "ambient";
      ambient.play();
      setUi(true);
    }

    function start() {
      // Created inside the click gesture so iOS allows audio.
      if (C.music.ambientFallback) ambient = createAmbient(C.music.volume);
      if (fileOk === false) return startAmbient();
      audio.play().then(() => {
        mode = "file";
        setUi(true);
        ambient?.close();
        ambient = null;
      }).catch(startAmbient);
    }

    function toggle() {
      if (!mode) return start();
      if (playing) {
        mode === "file" ? audio.pause() : ambient.pause();
        setUi(false);
      } else {
        mode === "file" ? audio.play() : ambient.play();
        setUi(true);
      }
    }

    let wasPlaying = false;
    document.addEventListener("visibilitychange", () => {
      if (!mode) return;
      if (document.hidden) {
        wasPlaying = playing;
        if (playing) toggle();
      } else if (wasPlaying && !playing) {
        toggle();
      }
    });

    btn.addEventListener("click", toggle);
    return { start, show: () => btn.classList.add("is-visible") };
  })();

  // Gentle generated pad + Hijaz-mode chimes, used only when no audio file is provided.
  function createAmbient(volume) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    ctx.resume();

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const reverb = ctx.createConvolver();
    const wet = ctx.createGain();
    const padFilter = ctx.createBiquadFilter();
    const padGain = ctx.createGain();
    let built = false;

    function build() {
      built = true;
      const len = ctx.sampleRate * 4.5;
      const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const data = impulse.getChannelData(c);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      }
      reverb.buffer = impulse;
      wet.gain.value = 0.7;
      reverb.connect(wet).connect(master);

      padFilter.type = "lowpass";
      padFilter.frequency.value = 700;
      padGain.gain.value = 0.05;
      padFilter.connect(padGain);
      padGain.connect(master);
      padGain.connect(reverb);

      [146.83, 220, 293.66].forEach((f, i) => {
        [-4, 4].forEach((detune) => {
          const o = ctx.createOscillator();
          o.type = i === 0 ? "sine" : "triangle";
          o.frequency.value = f;
          o.detune.value = detune;
          const g = ctx.createGain();
          g.gain.value = i === 0 ? 0.9 : 0.45;
          const lfo = ctx.createOscillator();
          lfo.frequency.value = 0.05 + i * 0.03;
          const lfoGain = ctx.createGain();
          lfoGain.gain.value = 0.25;
          lfo.connect(lfoGain).connect(g.gain);
          o.connect(g).connect(padFilter);
          o.start();
          lfo.start();
        });
      });
    }

    const scale = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25, 587.33];
    let idx = 4;
    let timer = null;

    function chime() {
      idx = Math.min(scale.length - 1, Math.max(0, idx + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
      const t = ctx.currentTime;
      [1, 2].forEach((mult, k) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = scale[idx] * mult;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(k ? 0.012 : 0.05, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
        o.connect(g);
        g.connect(reverb);
        g.connect(master);
        o.start(t);
        o.stop(t + 3.3);
      });
      timer = setTimeout(chime, 1300 + Math.random() * 1700);
    }

    let suspendTimer = null;

    return {
      play() {
        if (!built) build();
        clearTimeout(suspendTimer);
        ctx.resume();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(volume * 0.9, ctx.currentTime, 1.2);
        clearTimeout(timer);
        timer = setTimeout(chime, 900);
      },
      pause() {
        clearTimeout(timer);
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
        suspendTimer = setTimeout(() => ctx.suspend(), 900);
      },
      close() {
        clearTimeout(timer);
        ctx.close();
      },
    };
  }

  /* ───────────── Scroll cue ───────────── */
  function scrollCue() {
    const cue = $("#scrollCue");
    const hide = () => {
      if (scrollY < 60) return;
      cue.classList.add("is-gone");
      removeEventListener("scroll", hide);
      setTimeout(() => cue.remove(), 900);
    };
    setTimeout(() => {
      if (scrollY >= 60) return cue.remove();
      cue.classList.add("is-visible");
      addEventListener("scroll", hide, { passive: true });
    }, reduceMotion ? 0 : 2200);
  }

  /* ───────────── Opening: rosette whirl, then portal ───────────── */
  const opening = $("#opening");
  const main = $("#main");

  $("#openBtn").addEventListener("click", () => {
    music.start();
    const seal = $(".seal", opening).getBoundingClientRect();
    opening.style.setProperty("--cx", `${seal.left + seal.width / 2}px`);
    opening.style.setProperty("--cy", `${seal.top + seal.height / 2}px`);
    opening.classList.add("is-opening");

    const whirl = reduceMotion ? 50 : 1100;
    const portal = reduceMotion ? 50 : 1400;

    setTimeout(() => {
      window.scrollTo(0, 0);
      document.body.classList.remove("is-locked");
      document.body.classList.add("is-open");
      main.removeAttribute("aria-hidden");
      main.inert = false;
      opening.classList.add("is-portal");
      music.show();
      $$(".reveal").forEach((el) => io.observe(el));
      scrollCue();
    }, whirl);

    setTimeout(() => {
      opening.classList.add("is-done");
      setTimeout(() => opening.remove(), 400);
    }, whirl + portal);
  }, { once: true });

  /* ───────────── Lantern glow motes ───────────── */
  (function glow() {
    if (reduceMotion) return;
    const canvas = $("#glow");
    const ctx = canvas.getContext("2d");
    let w, h, dpr, list = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      const count = innerWidth < 640 ? 26 : 46;
      list = Array.from({ length: count }, () => spawn(true));
    }

    function spawn(anywhere) {
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : h + 20,
        r: (Math.random() * 1.8 + 0.6) * dpr,
        vy: -(Math.random() * 0.22 + 0.06) * dpr,
        vx: (Math.random() - 0.5) * 0.1 * dpr,
        a: Math.random() * 0.45 + 0.2,
        p: Math.random() * Math.PI * 2,
        f: Math.random() * 0.02 + 0.008,
      };
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        s.p += s.f;
        s.x += s.vx + Math.sin(s.p) * 0.22 * dpr;
        s.y += s.vy;
        if (s.y < -20) list[i] = spawn(false);
        const alpha = s.a * (0.45 + 0.55 * Math.abs(Math.sin(s.p * 1.7)));
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 5);
        g.addColorStop(0, `rgba(255, 236, 190, ${alpha})`);
        g.addColorStop(0.35, `rgba(245, 196, 107, ${alpha * 0.45})`);
        g.addColorStop(1, "rgba(212, 180, 119, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    resize();
    addEventListener("resize", resize);
    frame();
  })();
})();
