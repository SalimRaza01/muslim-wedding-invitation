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

  const ev = C.events.find((e) => e.id === C.countdownEvent) || C.events[0];

  function eventStart(e) {
    if (!dateIsSet) return null;
    const [h, m] = e.time ? e.time.split(":").map(Number) : [0, 0];
    return new Date(`${year}-${pad(monthIndex + 1)}-${pad(e.day)}T${pad(h)}:${pad(m)}:00${C.timezoneOffset}`);
  }

  function formatTime(t) {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`;
  }

  const weekday = dateIsSet ? WEEKDAYS[new Date(Date.UTC(year, monthIndex, ev.day)).getUTCDay()] : "";
  const ordinal = (n) => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
  const longDate = `${weekday ? `${weekday}, ` : ""}${ev.day} ${monthLabel} ${yearLabel}`;
  const timeLabel = formatTime(ev.time);
  const names = `${C.couple.bride} & ${C.couple.groom}`;
  const initial = (s) => (String(s).trim()[0] || "").toUpperCase();

  /* ───────────── Bind config ───────────── */
  const binds = {
    bride: C.couple.bride,
    groom: C.couple.groom,
    namesShort: names,
    initials: `${initial(C.couple.bride)} & ${initial(C.couple.groom)}`,
    weekday: weekday || "Date",
    day: ev.day,
    monthYear: dateIsSet ? `${monthLabel.slice(0, 3)} ${yearLabel}` : `${monthLabel} ${yearLabel}`,
    time: timeLabel,
    longDate,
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

  if (!timeLabel) {
    $("#timeTile").remove();
  }

  $("#letterText").innerHTML =
    `With the blessings of Allah&nbsp;ﷻ, we request the honour of your presence and duas at the Nikah of ` +
    `<b>${esc(C.couple.bride)}</b> &amp; <b>${esc(C.couple.groom)}</b>` +
    (dateIsSet ? ` on ${esc(weekday)}, the ${ordinal(ev.day)} of ${esc(monthLabel)} ${esc(yearLabel)}` : "") +
    (timeLabel ? ` at ${esc(timeLabel)}` : "") +
    `, at ${esc(C.venue.name)}, Gorakhpur.`;

  /* ───────────── Families ───────────── */
  const familyCard = (side, i) => {
    const fam = C.families?.[side];
    if (!fam) return "";
    const groups = fam.groups.map((g) => `
      <div class="fam__group">
        <p class="fam__label">${esc(g.label)}</p>
        ${g.members.map((m) => `
          <p class="fam__member">${esc(m.name)}${m.note ? `<span class="fam__note">${esc(m.note)}</span>` : ""}</p>`).join("")}
      </div>`).join(`<svg class="fam__sep" aria-hidden="true"><use href="#orn" /></svg>`);
    return `
      <article class="fam reveal" style="--i:${i}">
        <div class="fam__head">
          <div class="band__lattice" aria-hidden="true"></div>
          <svg class="fam__crescent" aria-hidden="true"><use href="#crescent" /></svg>
          <p class="fam__title">${esc(fam.title)}</p>
          <h3 class="fam__name">${esc(C.couple[side])}</h3>
        </div>
        <div class="fam__body">${groups}</div>
      </article>`;
  };
  if (C.families) {
    $("#familyGrid").innerHTML = (C.familyOrder || ["bride", "groom"]).map(familyCard).join("");
  } else {
    $("#family").remove();
  }

  /* ───────────── Maps ───────────── */
  const q = encodeURIComponent(C.venue.mapsQuery);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  $("#mapFrame").src = `https://www.google.com/maps?q=${q}&output=embed`;
  $("#mapsBtn").href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  $("#directionsBtn").href = directionsUrl;

  /* ───────────── Calendar ───────────── */
  const pageUrl = () => location.href.split("#")[0];
  const toUTCStamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const toDateStamp = (day, offset = 0) => {
    const d = new Date(Date.UTC(year, monthIndex, day + offset));
    return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  };
  const venueLine = `${C.venue.name}, ${C.venue.address}`;
  const calTitle = `${ev.title} · ${names}`;

  function calendarRange() {
    if (ev.time) {
      const start = eventStart(ev);
      const end = new Date(start.getTime() + (ev.durationHours || 2) * 3600e3);
      return { allDay: false, start: toUTCStamp(start), end: toUTCStamp(end) };
    }
    return { allDay: true, start: toDateStamp(ev.day), end: toDateStamp(ev.day, 1) };
  }

  if (dateIsSet) {
    const r = calendarRange();
    $("#gcalBtn").href = `https://calendar.google.com/calendar/render?${new URLSearchParams({
      action: "TEMPLATE", text: calTitle, dates: `${r.start}/${r.end}`,
      details: `You are cordially invited. ${pageUrl()}`, location: venueLine,
    })}`;

    $("#icsBtn").addEventListener("click", () => {
      const e = (s) => s.replace(/[\\,;]/g, (c) => `\\${c}`);
      const dt = r.allDay
        ? [`DTSTART;VALUE=DATE:${r.start}`, `DTEND;VALUE=DATE:${r.end}`]
        : [`DTSTART:${r.start}`, `DTEND:${r.end}`];
      const ics = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nikah Invitation//EN", "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT", `UID:${ev.id}-${r.start}@nikah-invitation`, `DTSTAMP:${toUTCStamp(new Date())}`,
        ...dt, `SUMMARY:${e(calTitle)}`, `LOCATION:${e(venueLine)}`, "DESCRIPTION:You are cordially invited.",
        "END:VEVENT", "END:VCALENDAR",
      ].join("\r\n");
      const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: `${ev.id}.ics` });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    });
  } else {
    $("#calendarActions").remove();
  }

  /* ───────────── Countdown rings ───────────── */
  const CIRC = 282.74;
  const rings = Object.fromEntries($$(".ring").map((el) => [el.dataset.unit, {
    num: $("strong", el), bar: $(".ring__bar", el),
  }]));
  const target = eventStart(ev);
  $("#countdownLabel").textContent = "Counting the moments";
  $(".countdown .title").textContent = `Until the ${ev.title}`;

  function setRing(unit, value, max) {
    rings[unit].num.textContent = pad(value);
    rings[unit].bar.style.strokeDashoffset = CIRC * (1 - Math.min(value, max) / max);
  }

  function tick() {
    if (!target) {
      $("#countdownNote").textContent = "The date will be announced soon, In shaa Allah.";
      return false;
    }
    const diff = target.getTime() - Date.now();
    if (diff <= 0) {
      ["days", "hours", "minutes", "seconds"].forEach((u) => setRing(u, 0, 1));
      $("#countdownNote").textContent = "Alhamdulillah — the Nikah has begun.";
      return false;
    }
    const s = Math.floor(diff / 1000);
    setRing("days", Math.floor(s / 86400), 30);
    setRing("hours", Math.floor((s % 86400) / 3600), 24);
    setRing("minutes", Math.floor((s % 3600) / 60), 60);
    setRing("seconds", s % 60, 60);
    return true;
  }
  if (tick()) {
    const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
  }

  /* ───────────── Carousel + lightbox ───────────── */
  const carousel = $("#carousel");
  const dots = $("#dots");
  carousel.innerHTML = C.gallery.map((p, i) => `
    <button class="slide" type="button" data-index="${i}" aria-label="View photo: ${esc(p.alt)}">
      <span class="slide__img"><img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" decoding="async" /></span>
      <svg class="slide__line" aria-hidden="true"><use href="#arch-line" /></svg>
    </button>`).join("");
  dots.innerHTML = C.gallery.map(() => "<i></i>").join("");

  const slides = $$(".slide", carousel);
  function setActive(i) {
    slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
    $$("i", dots).forEach((d, k) => d.classList.toggle("is-active", k === i));
  }
  setActive(0);
  let scrollRaf = 0;
  carousel.addEventListener("scroll", () => {
    cancelAnimationFrame(scrollRaf);
    scrollRaf = requestAnimationFrame(() => {
      const mid = carousel.scrollLeft + carousel.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      slides.forEach((s, k) => {
        const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
        if (d < bestDist) { bestDist = d; best = k; }
      });
      setActive(best);
    });
  }, { passive: true });

  const lb = $("#lightbox");
  const lbImg = $(".lightbox__img", lb);
  let lbIndex = 0;
  let lastFocus = null;
  const showPhoto = (i) => {
    lbIndex = (i + C.gallery.length) % C.gallery.length;
    lbImg.src = C.gallery[lbIndex].src;
    lbImg.alt = C.gallery[lbIndex].alt;
  };
  const closeLightbox = () => {
    lb.hidden = true;
    document.body.style.overflow = "";
    lastFocus?.focus();
  };

  carousel.addEventListener("click", (e) => {
    const slide = e.target.closest(".slide");
    if (!slide) return;
    const i = Number(slide.dataset.index);
    if (!slide.classList.contains("is-active")) {
      slide.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      return;
    }
    lastFocus = document.activeElement;
    showPhoto(i);
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $(".lightbox__close", lb).focus();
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
  $("#whatsappBtn").addEventListener("click", (e) => {
    const msg = [
      "Assalamu Alaikum 🌙",
      "",
      `With the blessings of Allah, you are cordially invited to the Nikah of ${names}.`,
      "",
      `• ${ev.title}: ${longDate}${timeLabel ? `, ${timeLabel}` : ""}`,
      `📍 ${C.venue.name}, Vijay Chowk, Gorakhpur`,
      "",
      `Open the invitation: ${pageUrl()}`,
    ].join("\n");
    e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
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
    const label = $(".music__label", btn);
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
      label.textContent = on ? "Music on" : "Music off";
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
      const wet = ctx.createGain();
      wet.gain.value = 0.7;
      reverb.connect(wet).connect(master);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 700;
      const padGain = ctx.createGain();
      padGain.gain.value = 0.05;
      filter.connect(padGain);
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
          o.connect(g).connect(filter);
          o.start();
          lfo.start();
        });
      });
    }

    const scale = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25, 587.33];
    let idx = 4;
    let timer = null;
    let suspendTimer = null;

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
    }, reduceMotion ? 0 : 1600);
  }

  /* ───────────── Opening: the doors ───────────── */
  const gate = $("#gate");
  const main = $("#main");

  $("#openBtn").addEventListener("click", () => {
    music.start();
    gate.classList.add("is-opening");
    const wait = reduceMotion ? 200 : 2700;

    setTimeout(() => {
      document.body.classList.remove("is-locked");
      document.body.classList.add("is-open");
      main.removeAttribute("aria-hidden");
      main.inert = false;
      gate.classList.add("is-done");
      music.show();
      window.scrollTo(0, 0);
      $$(".reveal").forEach((el) => io.observe(el));
      scrollCue();
    }, wait);

    setTimeout(() => gate.remove(), wait + 1100);
  }, { once: true });

  /* ───────────── Falling rose petals ───────────── */
  (function petals() {
    if (reduceMotion) return;
    const canvas = $("#petals");
    const ctx = canvas.getContext("2d");
    const COLORS = ["201, 140, 122", "235, 195, 179", "158, 95, 80", "246, 220, 207"];
    let w, h, dpr, list = [];

    function spawn(anywhere) {
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -20 * dpr,
        size: (Math.random() * 5 + 5) * dpr,
        vy: (Math.random() * 0.35 + 0.25) * dpr,
        sway: Math.random() * 0.8 + 0.3,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.02,
        p: Math.random() * Math.PI * 2,
        flip: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        a: Math.random() * 0.35 + 0.4,
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      list = Array.from({ length: innerWidth < 640 ? 14 : 24 }, () => spawn(true));
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        s.p += 0.012;
        s.flip += 0.03;
        s.x += Math.sin(s.p) * s.sway * dpr;
        s.y += s.vy;
        s.rot += s.vr;
        if (s.y > h + 20 * dpr) list[i] = spawn(false);
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.scale(1, Math.abs(Math.cos(s.flip)) * 0.7 + 0.3);
        ctx.fillStyle = `rgba(${s.color}, ${s.a})`;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.bezierCurveTo(s.size * 0.9, -s.size * 0.6, s.size * 0.7, s.size * 0.7, 0, s.size);
        ctx.bezierCurveTo(-s.size * 0.7, s.size * 0.7, -s.size * 0.9, -s.size * 0.6, 0, -s.size);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(frame);
    }

    resize();
    addEventListener("resize", resize);
    frame();
  })();
})();
