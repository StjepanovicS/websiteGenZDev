document.addEventListener("DOMContentLoaded", () => {
  const hasIO = "IntersectionObserver" in window;

  // Header-Linie erst nach dem Scrollen. Schreibt nur bei Zustandswechsel,
  // nicht bei jedem Scroll-Event (spart Style-Neuberechnungen).
  const header = document.querySelector("[data-header]");
  let scrolled = null;
  const onScroll = () => {
    const next = window.scrollY > 8;
    if (next === scrolled) return;
    scrolled = next;
    header.setAttribute("data-scrolled", next);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Puls der Statuskarte nur, solange sie sichtbar ist
  const statusCard = document.querySelector(".status-card");
  if (statusCard && hasIO) {
    new IntersectionObserver(([entry]) => {
      statusCard.setAttribute("data-offscreen", !entry.isIntersecting);
    }).observe(statusCard);
  }

  // Hero mit Laptop und Handy: drei Szenen im Wechsel.
  // 0 Webseite (baut sich auf dem Laptop und mobil auf dem Handy auf),
  // 1 App (hier kann man selbst eine Uhrzeit antippen), 2 KI.
  // Das passende Wort in der Überschrift und der Knopf unter den Geräten leuchten mit.
  const showcase = document.querySelector("[data-showcase]");
  const stage = showcase && showcase.querySelector("[data-stage]");
  const chat = showcase && showcase.querySelector("[data-chat]");
  const chips = chat ? [...chat.querySelectorAll(".screen-chip")] : [];
  const scenes = showcase ? [...showcase.querySelectorAll("[data-scene]")] : [];
  const words = showcase ? [...showcase.querySelectorAll("[data-word]")] : [];
  const dots = showcase ? [...showcase.querySelectorAll("[data-goto]")] : [];
  const site = showcase && showcase.querySelector("[data-site]");
  const caption = showcase && showcase.querySelector(".scene-caption");
  const motion = document.documentElement.classList.contains("motion");
  let onPicked = () => {};
  let current = -1;

  const resetChat = () => {
    chat.classList.remove("is-picked");
    chips.forEach((c) => c.classList.remove("is-selected"));
  };
  const pick = (btn, byUser) => {
    if (chat.classList.contains("is-picked")) return;
    chips.forEach((c) => c.classList.toggle("is-selected", c === btn));
    chat.querySelectorAll("[data-time-out]").forEach((el) => { el.textContent = btn.dataset.time; });
    chat.classList.add("is-picked");
    stage.classList.remove("is-choosing");
    onPicked(byUser);
  };
  const show = (i) => {
    const prev = scenes[current];
    if (prev && current !== i) {
      // die alte Szene blendet als Ganzes aus, ihr Inhalt bleibt dabei stehen
      prev.classList.add("is-leaving");
      setTimeout(() => prev.classList.remove("is-leaving"), 450);
    }
    current = i;
    scenes.forEach((s, k) => {
      const on = k === i;
      s.classList.toggle("is-on", on);
      s.inert = !on;
      s.setAttribute("aria-hidden", String(!on));
    });
    words.forEach((w, k) => w.classList.toggle("is-active", k === i));
    dots.forEach((d, k) => d.setAttribute("aria-pressed", String(k === i)));
    if (caption && dots[i]) {
      // Erklärzeile zur Szene, kurz ausblenden und neu einblenden
      caption.classList.remove("is-in"); void caption.offsetWidth;
      caption.textContent = dots[i].dataset.caption; caption.classList.add("is-in");
    }
    stage.classList.remove("is-choosing");
    stage.dataset.focus = i === 0 ? "laptop" : "phone";
    if (site) {
      // Laptop-Webseite bei jeder Webseiten-Szene neu aufbauen, sonst fertig stehen lassen
      if (i === 0) { site.classList.remove("is-on"); void site.offsetWidth; site.classList.add("is-on", "is-built"); }
      else site.classList.remove("is-on");
    }
    if (i === 1) resetChat();
  };
  chips.forEach((c) => c.addEventListener("click", () => pick(c, true)));

  if (showcase && !motion) {
    // ohne Animation: App-Szene als fertiges Bild, Knöpfe wechseln die Szene
    show(1);
    stage.classList.add("is-choosing");
    dots.forEach((d) => d.addEventListener("click", () => {
      show(Number(d.dataset.goto));
      if (current === 1) stage.classList.add("is-choosing");
    }));
  }

  if (showcase && motion) {
    const INTRO = 1100;          // Geräte blenden ein, dann startet die erste Szene
    const DUR = [5600, 0, 6400]; // Webseite, (App läuft über Tippen), KI
    const CHIPS_AT = 1900;       // ab hier sind die Uhrzeiten sichtbar
    const WAIT = 3500;           // so lange auf einen Tipp warten, sonst tippt die Demo
    const HOLD = 2800;           // Bestätigung stehen lassen (nach eigenem Tipp doppelt)

    let started = false, t = 0, pickedAt = -1, hold = HOLD;
    words.forEach((w) => w.classList.remove("is-active"));
    dots.forEach((d) => d.setAttribute("aria-pressed", "false"));

    const go = (i) => { show(i); t = 0; pickedAt = -1; };
    onPicked = (byUser) => { pickedAt = t; hold = byUser ? HOLD * 2 : HOLD; };

    dots.forEach((d) => d.addEventListener("click", () => {
      started = true;
      go(Number(d.dataset.goto));
    }));

    let running = false, last = 0, raf = 0;
    const tick = (now) => {
      const dt = Math.min(now - last, 50);
      last = now;
      if (!started) {
        t += dt;
        if (t >= INTRO) { started = true; go(0); }
      } else {
        t += dt;
        if (current === 1) {
          if (pickedAt < 0) {
            if (t >= CHIPS_AT) stage.classList.add("is-choosing");
            if (t >= CHIPS_AT + WAIT) pick(chips[0], false);
          } else if (t - pickedAt >= hold) go(2);
        } else if (t >= DUR[current]) go((current + 1) % scenes.length);
      }
      raf = requestAnimationFrame(tick);
    };
    const setRunning = (on) => {
      if (on === running) return;
      running = on;
      if (on) { last = performance.now(); raf = requestAnimationFrame(tick); }
      else cancelAnimationFrame(raf);
    };

    let visible = false;
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      setRunning(visible && !document.hidden);
    }, { threshold: 0.3 }).observe(stage);
    document.addEventListener("visibilitychange", () => setRunning(visible && !document.hidden));
  }


  // Mobile Navigation
  const toggle = document.querySelector("[data-nav-toggle]");
  const list = document.querySelector("[data-nav-list]");
  const setNav = (open) => {
    toggle.setAttribute("aria-expanded", open);
    list.setAttribute("data-open", open);
  };
  toggle.addEventListener("click", () => setNav(toggle.getAttribute("aria-expanded") !== "true"));
  list.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setNav(false);
      toggle.focus();
    }
  });

  // Texte, die nur im Skript vorkommen. Alles andere steht im HTML der jeweiligen Sprache.
  const t = {
    de: {
      interest: (plan) => `Ich interessiere mich für „${plan}“.\n\n`,
      consent: "Bitte bestätigen Sie die Datenschutzhinweise.",
      missing: "Bitte füllen Sie Name, eine gültige E-Mail und Ihre Nachricht aus.",
      sent: "Danke! Ihr E-Mail-Programm öffnet sich mit der vorbereiteten Anfrage.",
      subject: "Projektanfrage",
      labels: ["Name", "Firma", "E-Mail", "Thema"],
      videoPlay: "Video abspielen",
      videoPause: "Video anhalten",
    },
    en: {
      interest: (plan) => `I'm interested in “${plan}”.\n\n`,
      consent: "Please confirm the privacy notice.",
      missing: "Please enter your name, a valid email address and your message.",
      sent: "Thank you! Your email app is opening with the prepared enquiry.",
      subject: "Project enquiry",
      labels: ["Name", "Company", "Email", "Topic"],
      videoPlay: "Play video",
      videoPause: "Pause video",
    },
  }[document.documentElement.lang === "en" ? "en" : "de"];

  // Paket-Buttons füllen das Formular vor
  const thema = document.getElementById("thema");
  const nachricht = document.getElementById("nachricht");
  document.querySelectorAll("[data-topic]").forEach((btn) => {
    btn.addEventListener("click", () => {
      thema.value = btn.dataset.topic;
      if (btn.dataset.hint) nachricht.placeholder = btn.dataset.hint; // passende Einstiegsfrage
      const plan = btn.closest(".plan")?.querySelector("h3")?.textContent;
      if (plan && !nachricht.value) nachricht.value = t.interest(plan);
    });
  });

  // Kontaktformular: Validierung, dann E-Mail-Programm öffnen.
  // TODO: Für Versand ohne E-Mail-Programm an einen eigenen Endpunkt (z. B. PHP-Mailer auf dem Server) anbinden.
  const form = document.querySelector("[data-contact-form]");
  const status = document.querySelector("[data-form-status]");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const invalid = [...form.elements].filter((f) => f.willValidate && !f.checkValidity());
    form.querySelectorAll("[aria-invalid]").forEach((f) => f.removeAttribute("aria-invalid"));
    if (invalid.length) {
      invalid.forEach((f) => f.setAttribute("aria-invalid", "true"));
      status.dataset.state = "error";
      status.textContent = invalid.some((f) => f.type === "checkbox") && invalid.length === 1 ? t.consent : t.missing;
      invalid[0].focus();
      return;
    }
    const d = new FormData(form);
    const topic = thema.selectedOptions[0].textContent;
    const [lName, lCompany, lEmail, lTopic] = t.labels;
    const body = `${lName}: ${d.get("name")}\n${lCompany}: ${d.get("firma") || "–"}\n${lEmail}: ${d.get("email")}\n${lTopic}: ${topic}\n\n${d.get("nachricht")}`;
    window.location.href = `mailto:info@genz-dev.com?subject=${encodeURIComponent(`${t.subject}: ${topic}`)}&body=${encodeURIComponent(body)}`;
    status.dataset.state = "ok";
    status.textContent = t.sent;
  });

  // Werbevideo in der Projektkarte: Datei lädt erst kurz bevor die Karte ins Bild
  // kommt, spielt nur, solange sie sichtbar ist, und lässt sich anhalten.
  // Bei reduzierter Bewegung startet es nicht von selbst.
  const video = document.querySelector("[data-autoplay-video]");
  if (video) {
    const toggle = video.parentElement.querySelector("[data-video-toggle]");
    let userPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    const load = () => {
      const sources = video.querySelectorAll("source[data-src]");
      if (!sources.length) return;
      sources.forEach((s) => { s.src = s.dataset.src; s.removeAttribute("data-src"); });
      video.load();
    };
    const play = () => video.play().catch(() => {});
    const setState = (paused) => {
      toggle.dataset.state = paused ? "paused" : "playing";
      toggle.setAttribute("aria-label", paused ? t.videoPlay : t.videoPause);
    };
    toggle.hidden = false;
    setState(true);
    toggle.addEventListener("click", () => {
      load();
      userPaused = !video.paused;
      if (userPaused) video.pause(); else play();
    });
    video.addEventListener("play", () => setState(false));
    video.addEventListener("pause", () => setState(true));
    if (hasIO) {
      new IntersectionObserver(([e]) => { if (e.isIntersecting) load(); }, { rootMargin: "400px 0px" }).observe(video);
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) load(); // falls der Lade-Beobachter noch nicht dran war
        if (visible && !userPaused) play();
        else if (!visible && !video.paused) video.pause();
      }, { threshold: 0.35 }).observe(video);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) video.pause();
        else if (visible && !userPaused) play();
      });
    }
  }

  // Leistungs-Grafiken bauen sich einmal auf, sobald die jeweilige Karte ins Bild kommt
  if (document.documentElement.classList.contains("motion")) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    }, { threshold: 0.35 });
    document.querySelectorAll("#leistungen .card").forEach((card) => io.observe(card));
  }

  // Kachel-Raster „Hinter den Kulissen“: läuft dauerhaft, wird aber außerhalb
  // des Bildes eingefroren, damit es beim Scrollen keine Rechenzeit kostet.
  const lab = document.querySelector("[data-lab]");
  if (lab && hasIO) {
    new IntersectionObserver(([e]) => lab.classList.toggle("is-offscreen", !e.isIntersecting)).observe(lab);
  }

  // Lichtband hinter den Geräten: 37 Linien, eine davon hell.
  // Läuft nur, solange es im Bild ist; bei reduzierter Bewegung steht es still.
  const wave = document.querySelector("[data-wave]");
  if (wave && wave.getContext) {
    const ctx = wave.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const TAU = Math.PI * 2, COUNT = 37, BRIGHT = 22;
    let t = 0, frame = 0, prev = 0, visible = false;
    const draw = () => {
      const w = wave.clientWidth, h = wave.clientHeight;
      if (!w || !h) return;
      const d = Math.min(devicePixelRatio || 1, 2);
      if (wave.width !== Math.round(w * d) || wave.height !== Math.round(h * d)) {
        wave.width = Math.round(w * d); wave.height = Math.round(h * d);
      }
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const y = (x, v) => h * (0.55 + 0.18 * Math.sin(TAU * x + t) + 0.065 * Math.sin(TAU * 2 * x - t * 0.7) + v * (0.045 + 0.035 * Math.cos(TAU * x - t)));
      for (let i = 0; i < COUNT; i++) {
        const v = (i * 2) / (COUNT - 1) - 1;
        ctx.lineWidth = i === BRIGHT ? 1.7 : Math.max(1.2, h / 205);
        const a = i === BRIGHT ? 0.67 : 0.028 + 0.12 * (1 - Math.abs(v)) ** 2;
        ctx.strokeStyle = `rgba(${Math.round(54 + 38 * (v + 1))},229,${Math.round(208 - 23 * v)},${a})`;
        ctx.beginPath();
        for (let s = 0; s <= 200; s++) {
          const x = s / 200;
          s ? ctx.lineTo(w * x, y(x, v)) : ctx.moveTo(0, y(0, v));
        }
        ctx.stroke();
      }
    };
    const tick = (now) => {
      if (prev) t += Math.min(now - prev, 80) * 0.00031;
      prev = now; draw();
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame); prev = 0; draw();
      if (!still && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; update(); }).observe(wave);
    document.addEventListener("visibilitychange", update);
    new ResizeObserver(draw).observe(wave);
  }

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
});
