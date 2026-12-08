/* ==========================================================================
   LANDSKROON — prototype motion + behaviour kit
   One global script (Webflow: Site settings > Custom code > Footer, after GSAP).
   Everything is attribute-driven so Webflow designers can apply it per element:

   data-palette="morning" data-hour="08:00"  section sets the day (page colour + nav clock)
   data-split="lines|chars"                  masked line reveal / blur-in letters
   data-scroll-reveal                        words brighten as you read (scrubbed)
   data-reveal                               fade up on enter
   data-parallax                             image drifts inside its frame
   data-hero-arch                            home hero: arch opens to full bleed
   data-day-sequence                         pinned image stack driven by [data-day-step]
   data-tabs                                 accessible tabs (menus, enquiry forms)
   data-cursor="View"                        cursor label on hover (fine pointers)
   data-enquiry-form                         validation + success summary
   data-gallery                              prev/next for a native scroll-snap track
   ========================================================================== */
{
  const root = document.documentElement;
  const body = document.body;
  window.__lk = true; // tells the head failsafe that the kit loaded

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const motion = hasGSAP && !reduceMotion;
  if (!motion) root.classList.remove("js-motion");
  if (hasGSAP) gsap.registerPlugin(...[window.ScrollTrigger, window.SplitText, window.DrawSVGPlugin].filter(Boolean));

  /* ------------------------------------------------------------------
     1. Smooth scroll (Lenis) — off for reduced motion
     ------------------------------------------------------------------ */
  let lenis = null;
  if (motion && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -80 });
    else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ------------------------------------------------------------------
     2. The day — page colour follows the hour (signature interaction)
     Text colour flips at the luminance crossover, so contrast with the
     ground never drops below 4.5:1 while colours are tweening.
     ------------------------------------------------------------------ */
  const PALETTES = {
    dawn: { bg: "#efeae1", accent: "#4e5a3a" },
    morning: { bg: "#f4eee4", accent: "#4e5a3a" },
    noon: { bg: "#efe4cc", accent: "#4e5a3a" },
    afternoon: { bg: "#e6cfa2", accent: "#4e5a3a" },
    golden: { bg: "#d9b477", accent: "#3f2a1c" },
    dusk: { bg: "#43222b", accent: "#d9b477" },
    night: { bg: "#191514", accent: "#d9b477" },
  };
  const INK_DARK = "#1e1a17";
  const INK_LIGHT = "#f6efe4";
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const lum = (c) => {
    const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const dayState = { bg: hex(PALETTES[body.dataset.palette || "morning"].bg), accent: hex(PALETTES[body.dataset.palette || "morning"].accent) };
  let dayTween = null;
  let currentPalette = body.dataset.palette || "morning";

  function paintDay() {
    const ink = lum(dayState.bg) > 0.179 ? INK_DARK : INK_LIGHT;
    body.style.setProperty("--day-bg", toHex(dayState.bg));
    body.style.setProperty("--day-ink", ink);
    body.style.setProperty("--day-accent", toHex(dayState.accent));
    root.style.setProperty("--picker-filter", ink === INK_LIGHT ? "invert(1)" : "none");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = toHex(dayState.bg);
  }

  function setPalette(name, instant) {
    if (!PALETTES[name] || name === currentPalette) return;
    currentPalette = name;
    body.dataset.palette = name;
    const from = { bg: [...dayState.bg], accent: [...dayState.accent] };
    const to = { bg: hex(PALETTES[name].bg), accent: hex(PALETTES[name].accent) };
    if (dayTween) dayTween.kill();
    if (instant || !hasGSAP || reduceMotion) {
      dayState.bg = to.bg; dayState.accent = to.accent; paintDay(); return;
    }
    const p = { t: 0 };
    dayTween = gsap.to(p, {
      t: 1, duration: 1.1, ease: "power2.inOut",
      onUpdate() {
        dayState.bg = from.bg.map((v, i) => v + (to.bg[i] - v) * p.t);
        dayState.accent = from.accent.map((v, i) => v + (to.accent[i] - v) * p.t);
        paintDay();
      },
    });
  }

  /* Nav clock + sun dial */
  const clockEls = document.querySelectorAll("[data-clock-time]");
  const sunEls = document.querySelectorAll("[data-clock-sun]");
  const clockState = { m: toMinutes(body.dataset.hour || "08:00") };
  function toMinutes(s) { const [h, m] = s.split(":").map(Number); return h * 60 + (m || 0); }
  function paintClock() {
    const m = Math.round(clockState.m) % 1440;
    const label = String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    clockEls.forEach((el) => (el.textContent = label));
    // Sun travels a half-circle from 06:00 (left) to 20:00 (right); below the horizon at night
    const t = Math.min(Math.max((m - 360) / 840, -0.15), 1.15);
    const a = Math.PI * (1 - t);
    sunEls.forEach((el) => {
      el.setAttribute("cx", (17 + 14 * Math.cos(a)).toFixed(2));
      el.setAttribute("cy", (17 - 14 * Math.sin(a)).toFixed(2));
      el.style.opacity = t < 0 || t > 1 ? 0.35 : 1;
    });
  }
  function setHour(hhmm, instant) {
    let target = toMinutes(hhmm);
    if (instant || !hasGSAP || reduceMotion) { clockState.m = target; paintClock(); return; }
    gsap.to(clockState, { m: target, duration: 1.1, ease: "power2.inOut", onUpdate: paintClock });
  }
  paintDay();
  paintClock();

  /* Live Paarl time (Enquire page: the page lives at "now") */
  function paletteForHour(h) {
    if (h >= 5 && h < 8) return "dawn";
    if (h < 11 && h >= 8) return "morning";
    if (h < 14 && h >= 11) return "noon";
    if (h < 17 && h >= 14) return "afternoon";
    if (h < 19 && h >= 17) return "golden";
    if (h < 21 && h >= 19) return "dusk";
    return "night";
  }
  if (body.hasAttribute("data-live-time")) {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Johannesburg", hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = (first) => {
      const now = fmt.format(new Date());
      setHour(now, first);
      setPalette(paletteForHour(parseInt(now, 10)), first);
      document.querySelectorAll("[data-live-line]").forEach((el) => (el.textContent = now));
    };
    tick(true);
    setInterval(() => tick(false), 30000);
  }

  /* Sections that set the hour as they cross the middle of the screen */
  if (hasGSAP && window.ScrollTrigger) {
    const paletteSecs = [...document.querySelectorAll("[data-palette-section]")];
    const lastSec = paletteSecs[paletteSecs.length - 1];
    const footerEl = document.querySelector(".footer_component");
    // Short final sections may never reach the trigger line: let the footer finish the day
    if (lastSec && footerEl) {
      ScrollTrigger.create({ trigger: footerEl, start: "top 85%",
        onEnter: () => { setPalette(lastSec.dataset.palette); if (lastSec.dataset.hour) setHour(lastSec.dataset.hour); } });
    }
    paletteSecs.forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec, start: "top 55%", end: "bottom 55%",
        onToggle: (self) => {
          if (!self.isActive) return;
          setPalette(sec.dataset.palette);
          if (sec.dataset.hour) setHour(sec.dataset.hour);
        },
      });
    });
  }

  /* ------------------------------------------------------------------
     3. Nav: condensed on scroll, hides going down, mobile menu
     ------------------------------------------------------------------ */
  const nav = document.querySelector(".nav_component");
  const menu = document.querySelector(".menu_component");
  const toggle = document.querySelector(".nav_toggle");
  const heroHome = document.querySelector(".section_hero-home");
  const heroSplit = document.querySelector(".section_hero-split");
  const phone = matchMedia("(max-width: 767px)");
  // The nav floats light over a full-bleed photo: always on home, on phones for split heroes
  const getHero = () => heroHome || (heroSplit && phone.matches ? heroSplit : null);
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    if (!nav) return;
    const heroEl = getHero();
    const overHero = heroEl ? y < heroEl.offsetHeight - nav.offsetHeight : false;
    nav.classList.toggle("is-past-hero", !overHero);
    nav.classList.toggle("is-scrolled", y > 40 && !overHero);
    const menuOpen = menu && menu.classList.contains("is-open");
    nav.classList.toggle("is-hidden", !menuOpen && y > 400 && y > lastY + 2);
    if (y < lastY - 2) nav.classList.remove("is-hidden");
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    if (!menu || !toggle) return;
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.inert = !open;
    if (lenis) open ? lenis.stop() : lenis.start();
    body.style.overflow = open ? "hidden" : "";
    if (open) menu.querySelector("a")?.focus();
  }
  if (menu) menu.inert = true;
  toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu?.classList.contains("is-open")) { setMenu(false); toggle.focus(); } });

  /* ------------------------------------------------------------------
     4. Text + reveal motion (after fonts, so lines split correctly)
     ------------------------------------------------------------------ */
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(() => {
    if (!motion) return;

    if (window.SplitText) {
      document.querySelectorAll('[data-split="chars"]').forEach((el) => {
        const s = SplitText.create(el, { type: "chars", charsClass: "split-char" });
        gsap.set(el, { visibility: "visible" });
        gsap.from(s.chars, { opacity: 0, yPercent: 35, filter: "blur(14px)", duration: 1.6, ease: "expo.out", stagger: 0.055, delay: 0.15 });
      });

      document.querySelectorAll('[data-split="lines"]').forEach((el) => {
        const s = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line", autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, { yPercent: 110, duration: 1.25, ease: "expo.out", stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 88%", once: true } });
          } });
        gsap.set(el, { visibility: "visible" });
      });

      document.querySelectorAll("[data-scroll-reveal]").forEach((el) => {
        const s = SplitText.create(el, { type: "words", wordsClass: "word" });
        gsap.to(s.words, { opacity: 1, ease: "none", stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 50%", scrub: true } });
      });
    } else {
      gsap.set("[data-split]", { visibility: "visible" });
    }

    ScrollTrigger.batch("[data-reveal]", {
      start: "top 90%", once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: 0.1 }),
    });

    document.querySelectorAll("[data-parallax]").forEach((frame) => {
      const img = frame.querySelector("img");
      if (!img) return;
      gsap.fromTo(img, { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: "none",
        scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });
    });

    ScrollTrigger.refresh();
  });

  /* ------------------------------------------------------------------
     5. Home hero — "first light"
     Load: the photograph opens from a thin horizon line, settles from 1.22x
     scale while a dark veil lifts (sunrise), then the estate wordmark rises
     letter by letter and the meta rule draws out from the centre.
     Scroll: the photograph drifts slower than the page; content lifts away.
     ------------------------------------------------------------------ */
  const hero = document.querySelector("[data-hero]");
  if (hero && motion) {
    const fig = hero.querySelector(".hero_figure");
    const img = fig.querySelector("img");
    const word = hero.querySelector("[data-hero-word]");
    const meta = hero.querySelector(".hero_meta");
    const metaItems = hero.querySelectorAll(".hero_meta-item");
    const play = () => {
      const chars = window.SplitText
        ? SplitText.create(word, { type: "chars", charsClass: "split-char", mask: "chars" }).chars
        : [word];
      gsap.set([word, ...metaItems], { visibility: "visible" });
      gsap.timeline({ delay: 0.15 })
        .fromTo(fig, { clipPath: "inset(49.6% 0% 49.6% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.9, ease: "expo.inOut" }, 0)
        .fromTo(img, { scale: 1.22 }, { scale: 1, duration: 2.8, ease: "expo.out" }, 0.25)
        .fromTo(".hero_dawn", { opacity: 0.85 }, { opacity: 0, duration: 2.6, ease: "power2.out" }, 0.3)
        .from(chars, { yPercent: 125, autoAlpha: 0, duration: 1.5, ease: "expo.out", stagger: 0.045 }, 1.05)
        .to(meta, { "--rule": 1, duration: 1.5, ease: "expo.inOut" }, 1.35)
        .from(metaItems, { opacity: 0, y: 14, duration: 1.1, ease: "expo.out", stagger: 0.1 }, 1.7)
        .from(nav, { opacity: 0, y: -12, duration: 1.1, ease: "expo.out" }, 1.7);
    };
    ready.then(play);

    gsap.to(hero.querySelector(".hero_media"), { yPercent: 16, ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(hero.querySelector(".hero_content"), { yPercent: -18, opacity: 0, ease: "none",
      scrollTrigger: { trigger: hero, start: "35% top", end: "bottom top", scrub: true } });
  }

  /* ------------------------------------------------------------------
     5b. Inner-page split hero
     Load: the photograph wipes up from the bottom edge and settles from
     1.15x; the title rises line by line; supporting copy follows; the rule
     draws left to right and the two facts fade in.
     Scroll: the photograph drifts inside its panel.
     ------------------------------------------------------------------ */
  const split = document.querySelector("[data-hero-split]");
  if (split && motion) {
    const fig = split.querySelector(".hero-split_media .media");
    const img = fig.querySelector("img");
    const title = split.querySelector("[data-hero-title]");
    const fades = split.querySelectorAll(".hero-split_fade");
    const meta = split.querySelector(".hero-split_meta");
    ready.then(() => {
      const lines = window.SplitText
        ? SplitText.create(title, { type: "lines", mask: "lines", linesClass: "split-line" }).lines
        : [title];
      gsap.set([title, ...fades], { visibility: "visible" });
      gsap.timeline({ delay: 0.1 })
        .fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0)
        .fromTo(img, { scale: 1.15 }, { scale: 1, duration: 2.4, ease: "expo.out" }, 0.2)
        .from(lines, { yPercent: 115, autoAlpha: 0, duration: 1.4, ease: "expo.out", stagger: 0.1 }, 0.45)
        .from(fades, { autoAlpha: 0, y: 16, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.75)
        .to(meta, { "--rule": 1, duration: 1.3, ease: "expo.inOut" }, 0.95)
        .to(split.querySelectorAll(".hero-split_meta-item"), { opacity: 1, duration: 0.9, ease: "power2.out", stagger: 0.08 }, 1.4);
    });
    gsap.fromTo(fig, { yPercent: 0 }, { yPercent: 7, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: split, start: "top top", end: "bottom top", scrub: true } });
  }

  /* ------------------------------------------------------------------
     6. A day on the farm: pinned image stack follows the hours
     ------------------------------------------------------------------ */
  document.querySelectorAll("[data-day-sequence]").forEach((seq) => {
    const frames = seq.querySelectorAll(".day_stack .media");
    seq.querySelectorAll("[data-day-step]").forEach((step, i) => {
      if (!window.ScrollTrigger) return;
      ScrollTrigger.create({
        trigger: step, start: "top 60%", end: "bottom 60%",
        onToggle: (self) => { if (self.isActive) frames.forEach((f, j) => f.classList.toggle("is-active", j === i)); },
      });
    });
  });

  /* ------------------------------------------------------------------
     7. Tabs — WAI-ARIA pattern, with #hash support
     ------------------------------------------------------------------ */
  document.querySelectorAll("[data-tabs]").forEach((wrap) => {
    const tabs = [...wrap.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
      if (wrap.hasAttribute("data-tabs-hash") && tab.dataset.hash) history.replaceState(null, "", "#" + tab.dataset.hash);
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
        if (e.key === "Home") { e.preventDefault(); select(tabs[0], true); }
        if (e.key === "End") { e.preventDefault(); select(tabs[tabs.length - 1], true); }
      });
    });
    const fromHash = () => {
      const h = location.hash.slice(1);
      const t = h && tabs.find((x) => x.dataset.hash === h);
      if (t) select(t);
    };
    if (wrap.hasAttribute("data-tabs-hash")) { fromHash(); addEventListener("hashchange", fromHash); }
  });

  /* ------------------------------------------------------------------
     8. Gallery prev / next
     ------------------------------------------------------------------ */
  document.querySelectorAll("[data-gallery]").forEach((g) => {
    const track = g.querySelector(".gallery_track");
    const step = (dir) => {
      const item = track.querySelector(".gallery_item");
      track.scrollBy({ left: dir * (item ? item.getBoundingClientRect().width + 16 : 400), behavior: reduceMotion ? "auto" : "smooth" });
    };
    g.querySelector("[data-gallery-prev]")?.addEventListener("click", () => step(-1));
    g.querySelector("[data-gallery-next]")?.addEventListener("click", () => step(1));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
  });

  /* ------------------------------------------------------------------
     9. Cursor label
     ------------------------------------------------------------------ */
  const cursor = document.querySelector(".cursor_component");
  if (cursor && motion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const xTo = gsap.quickTo(cursor, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.5, ease: "power3" });
    addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.querySelectorAll("[data-cursor]").forEach((el) => {
      el.addEventListener("pointerenter", () => { cursor.textContent = el.dataset.cursor; gsap.to(cursor, { scale: 1, opacity: 1, duration: 0.5, ease: "expo.out" }); });
      el.addEventListener("pointerleave", () => gsap.to(cursor, { scale: 0, opacity: 0, duration: 0.4, ease: "expo.out" }));
    });
  }

  /* ------------------------------------------------------------------
     10. Footer ridge draws itself
     ------------------------------------------------------------------ */
  const ridge = document.querySelector(".footer_ridge path");
  if (ridge && motion && window.DrawSVGPlugin) {
    gsap.from(ridge, { drawSVG: "0%", ease: "none",
      scrollTrigger: { trigger: ".footer_component", start: "top bottom", end: "top 35%", scrub: true } });
  }

  /* ------------------------------------------------------------------
     11. Enquiry forms (Webflow: native form + this validation layer)
     ------------------------------------------------------------------ */
  const today = new Date();
  const isoLocal = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  document.querySelectorAll('input[type="date"]').forEach((d) => (d.min = isoLocal));

  document.querySelectorAll(".stepper").forEach((st) => {
    const input = st.querySelector("input");
    st.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      const v = Math.min(Math.max((parseInt(input.value, 10) || 0) + Number(b.dataset.step), Number(input.min)), Number(input.max));
      input.value = v;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }));
  });

  const MESSAGES = {
    valueMissing: "Please fill this in.",
    typeMismatch: "That doesn't look like a valid email address.",
    rangeUnderflow: "Please choose a later date or a larger number.",
    rangeOverflow: "For larger groups, choose “Plan an event” instead.",
    patternMismatch: "Please check the format.",
  };
  function fieldError(el) {
    const v = el.validity;
    if (v.valid) return "";
    for (const k in MESSAGES) if (v[k]) return el.dataset[k] || MESSAGES[k];
    return "Please check this field.";
  }
  function showError(el) {
    const msg = fieldError(el);
    const box = document.getElementById(el.getAttribute("aria-describedby")?.split(" ").find((id) => id.endsWith("-error")));
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    if (box) box.textContent = msg;
    return !msg;
  }

  document.querySelectorAll("[data-enquiry-form]").forEach((form) => {
    form.noValidate = true;
    form.querySelectorAll("input, select, textarea").forEach((el) => {
      el.addEventListener("blur", () => { if (el.value) showError(el); });
      el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") showError(el); });
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fields = [...form.querySelectorAll("input[required], select[required], textarea[required], input[type=email]")];
      const bad = fields.filter((f) => !showError(f));
      if (bad.length) { bad[0].focus(); return; }

      // Prototype: no backend. In Webflow the native form posts; this builds the confirmation.
      const data = new FormData(form);
      const success = document.getElementById(form.dataset.success);
      const list = success.querySelector(".form_summary");
      list.innerHTML = "";
      form.querySelectorAll("[data-summary]").forEach((el) => {
        const val = el.type === "radio" ? data.get(el.name) : el.value;
        if (!val || (el.type === "radio" && !el.checked)) return;
        const row = document.createElement("div");
        row.className = "info_row";
        const dt = document.createElement("dt"); dt.textContent = el.dataset.summary;
        const dd = document.createElement("dd"); dd.textContent = val;
        row.append(dt, dd); list.append(row);
      });
      const nameField = form.querySelector('[name="name"]');
      success.querySelector("[data-success-name]").textContent = nameField ? nameField.value.split(" ")[0] : "";
      form.hidden = true;
      success.hidden = false;
      success.focus();
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });
  document.querySelectorAll("[data-form-reset]").forEach((b) => b.addEventListener("click", () => {
    const success = b.closest(".form_success");
    const form = document.querySelector(`[data-success="${success.id}"]`);
    form.reset(); form.hidden = false; success.hidden = true;
    form.querySelector("input, select")?.focus();
  }));

  /* Newsletter (footer) */
  document.querySelectorAll("[data-newsletter]").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = f.querySelector("input");
    const out = f.parentElement.querySelector("[data-newsletter-msg]");
    if (!input.validity.valid || !input.value) { out.textContent = "Please enter a valid email address."; input.focus(); return; }
    out.textContent = "Thank you. Seasonal letters only, a few times a year.";
    f.reset();
  }));

  /* ------------------------------------------------------------------
     12. Presentation helpers
     ------------------------------------------------------------------ */
  const tagBtn = document.querySelector("[data-toggle-tags]");
  const applyTags = (hidden) => {
    root.classList.toggle("hide-shot-tags", hidden);
    if (tagBtn) { tagBtn.setAttribute("aria-pressed", String(!hidden)); tagBtn.textContent = hidden ? "Show placeholder notes" : "Hide placeholder notes"; }
  };
  let tagsHidden = false;
  try { tagsHidden = localStorage.getItem("lk-hide-tags") === "1"; } catch (_) {}
  applyTags(tagsHidden);
  tagBtn?.addEventListener("click", () => {
    tagsHidden = !tagsHidden; applyTags(tagsHidden);
    try { localStorage.setItem("lk-hide-tags", tagsHidden ? "1" : "0"); } catch (_) {}
  });

  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
}
