const $ = (q) => document.querySelector(q);
const $$ = (q) => [...document.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const EN = document.documentElement.lang === "en";
const t = (de, en) => (EN ? en : de); // Texte für die deutsche und die englische Seite

/* ---------- Figuren oben: schauen dem Mauszeiger nach, reagieren beim Antippen ---------- */
const art = $("#art");
if (art) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const faces = [0, 1, 2].map((i) => ({ body: $(".bob" + i), tilt: $(".lean" + i), look: $(".look" + i), eye: $(".eye" + i + "R") }));
  const move = (el, frames, duration) => { if (!reduced.matches) el.animate(frames, { duration, easing: "ease-in-out" }); };
  const wave = () => move($(".wave"), [-25, 27, -11, 32, -10, 28, -25].map((a) => ({ transform: `translateY(${-0.65 * (a + 25)}px) rotate(${a}deg)` })), 1500);
  const greet = (i) => {
    const f = faces[i];
    move(f.tilt, [0, 1, -17, 2, 0].map((y) => ({ transform: `translateY(${y}px) rotate(${y * 0.27}deg)` })), 540);
    move(f.eye, [1, 0.1, 0.1, 1].map((y) => ({ transform: `scaleY(${y})` })), 450);
    if (i === 2) wave();
    if (i === 1) move($(".ping"), [0, 1.2, 1, 1, 1, 0].map((v) => ({ transform: `scale(${v})` })), 1700);
    if (reduced.matches) f.body.animate([{ opacity: 0.55 }, { opacity: 1 }], 280);
  };
  faces.forEach(({ body }, i) => {
    body.addEventListener("click", () => greet(i));
    body.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) greet(i); }
    });
  });
  // Die Augen folgen dem Zeiger; nach kurzer Ruhe schauen die Figuren wieder geradeaus
  let raf = 0, back, x, y;
  const rest = () => { cancelAnimationFrame(raf); raf = 0; faces.forEach((f) => { f.look.style.transform = ""; }); };
  const follow = (e) => {
    if (reduced.matches) return;
    x = e.clientX; y = e.clientY;
    clearTimeout(back);
    back = setTimeout(rest, e.pointerType === "touch" ? 950 : 2600);
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (art.getBoundingClientRect().bottom < 0) return; // nicht rechnen, wenn die Figuren weggescrollt sind
      faces.forEach(({ look }, i) => {
        const p = new DOMPoint(x, y).matrixTransform(look.parentNode.getScreenCTM().inverse());
        const d = Math.hypot(p.x, p.y, 92);
        look.style.transform = `translate(${(p.x / d) * [11, 6, 8][i]}px, ${(p.y / d) * 6}px)`;
      });
    });
  };
  addEventListener("pointermove", follow, { passive: true });
  addEventListener("pointerdown", follow, { passive: true });
  document.documentElement.addEventListener("pointerleave", rest);
  addEventListener("blur", rest);
  reduced.addEventListener("change", () => { rest(); if (reduced.matches) art.getAnimations({ subtree: true }).forEach((a) => a.cancel()); });
  wave();
}

// Menü auf dem Handy
const nav = $("nav");
const menuBtn = $("#menu");
const setMenu = (open) => {
  nav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? t("Menü schließen", "Close menu") : t("Menü öffnen", "Open menu"));
  menuBtn.textContent = open ? "×" : "☰";
};
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
$("header").addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
});

/* ---------- Demos: reine Simulation, es wird nichts gebucht, angerufen oder verschickt ---------- */
const NAMES = ["Salon Lina", "StayInContact", t("KI-Assistent", "AI assistant")];
const tabs = $$(".tabs button");
const stage = $("#screen");
const reset = $("#reset");
const say = (text) => { $("#say").textContent = text; }; // Ansage für Screenreader
let current = 0;
const used = [false, false, false]; // „Neu starten“ erst zeigen, wenn in der Demo etwas passiert ist
const touch = (n, on = true) => { used[n] = on; reset.hidden = !used[current]; };

const show = (n) => {
  current = n;
  tabs.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
  $$("#copy > div").forEach((d, i) => { d.hidden = i !== n; });
  $$("[data-panel]").forEach((d, i) => { d.hidden = i !== n; });
  stage.classList.toggle("is-app", n === 1);
  $("#stage-name").textContent = "Simulation · " + NAMES[n];
  reset.hidden = !used[n];
  if (n === 1) nudge();
};
tabs.forEach((b, i) => b.addEventListener("click", () => show(i)));
$("[data-app-demo]").addEventListener("click", () => show(1));
reset.addEventListener("click", () => {
  [resetSite, resetApp, resetAi][current]();
  touch(current, false);
  tabs[current].focus({ preventScroll: true });
});

/* ---------- 1 · Website ---------- */
const view = (name) => $$("[data-view]").forEach((v) => { v.hidden = v.dataset.view !== name; });
const resetSite = () => view("start");
$("[data-go]").addEventListener("click", () => {
  view("times");
  touch(0);
  $("[data-time]").focus({ preventScroll: true });
});
$$("[data-time]").forEach((b) => b.addEventListener("click", () => {
  $("#time").textContent = b.textContent;
  view("ok");
  say(t("Ihr Beispieltermin steht: Freitag um " + b.textContent + " Uhr.", "Your sample booking is set: Friday at " + b.textContent + "."));
  reset.focus({ preventScroll: true });
}));

/* ---------- 2 · App: Texte und Stile wie in der echten StayInContact-App ---------- */
const STYLES = EN ? {
  klassisch: {
    title: "Home", pill: "Classic", hello: "Hello Jonas 👋", due: "Due", soon: "Coming up",
    wait: ["All done 🎉", "1 person is waiting to hear from you", "2 people are waiting to hear from you"],
    info: { max: "14 days overdue", mama: "Due today · every 7 days" },
    later: (d) => `Due in ${d} days`,
  },
  millennial: {
    title: "Feed", pill: "🥑 Millennial", hello: "Hey Jonas ✌️", due: "To-do 📝", soon: "Later 🗓️",
    wait: ["All done. Adulting! 🎉", "1 person is waiting on you. Same 😅", "2 people are waiting on you. Same, I know 😅"],
    info: { max: "No pressure, but 14 days over 😅", mama: "Today's the day, you got this 💪" },
    later: (d) => `In ${d} days, all chill ☕`,
  },
  genz: {
    title: "Home", pill: "💀 GenZ", hello: "Yo Jonas, we good? 🤙", due: "Ghosting alert 🚨", soon: "Still chillin 😎",
    wait: ["All good. Stable 🔥", "1 homie is waiting on you. Not a vibe 💀", "2 homies are waiting on you. Not a vibe 💀"],
    info: { max: "Bro, 14 days of ghosting 💀", mama: "Today's the day, no cap 🧢" },
    later: (d) => `${d} more days of aura farming ✨`,
  },
  edel: {
    title: "Salon", pill: "🎩 Noble", hello: "Good day, Jonas 🎩", due: "Pending greetings", soon: "Coming up",
    wait: ["All greetings delivered", "1 distinguished guest awaits your message", "2 distinguished guests await your message"],
    info: { max: "Pending for 14 days", mama: "A greeting would be fitting today" },
    later: (d) => `In ${d} days, no hurry at all`,
  },
} : {
  klassisch: {
    title: "Start", pill: "Klassisch", hello: "Hallo Jonas 👋", due: "Fällig", soon: "Demnächst",
    wait: ["Alles erledigt 🎉", "1 Person wartet auf eine Nachricht", "2 Leute warten auf eine Nachricht"],
    info: { max: "Seit 14 Tagen überfällig", mama: "Heute fällig · alle 7 Tage" },
    later: (d) => `Fällig in ${d} Tagen`,
  },
  millennial: {
    title: "Feed", pill: "🥑 Millennial", hello: "Hey Jonas ✌️", due: "To-do 📝", soon: "Später 🗓️",
    wait: ["Alles erledigt. Adulting! 🎉", "1 Person wartet auf dich. Same 😅", "2 Leute warten auf dich. Same, ich weiß 😅"],
    info: { max: "No Front, aber 14 Tage drüber 😅", mama: "Heute dran, du schaffst das 💪" },
    later: (d) => `In ${d} Tagen, alles entspannt ☕`,
  },
  genz: {
    title: "Home", pill: "💀 GenZ", hello: "Digga Jonas, alles auf Lock? 🤙", due: "Ghosting-Alarm 🚨", soon: "Chillt noch 😎",
    wait: ["Alles safe. Stabil 🔥", "1 Homie wartet auf dich. Bodenlos 💀", "2 Homies warten auf dich. Bodenlos 💀"],
    info: { max: "Digga, 14 Tage ghostest du schon 💀", mama: "Heute ist der Tag, no cap 🧢" },
    later: (d) => `Noch ${d} Tage Aura farmen ✨`,
  },
  edel: {
    title: "Salon", pill: "🎩 Edel", hello: "Guten Tag, Jonas 🎩", due: "Ausstehende Grüße", soon: "Demnächst",
    wait: ["Alle Grüße sind überbracht", "1 Persönlichkeit erwartet Ihre Nachricht", "2 Persönlichkeiten erwarten Ihre Nachricht"],
    info: { max: "Seit 14 Tagen ausstehend", mama: "Heute wäre ein Gruß angemessen" },
    later: (d) => `In ${d} Tagen, ganz ohne Eile`,
  },
};
const DAYS = { max: 30, mama: 7, lena: 9 }; // Tage bis zur nächsten Erinnerung
const MESSAGES = EN ? {
  max: "Hey Max, long time no talk! Coffee on Saturday? ☕",
  mama: "Hi Mum, I'll come by on Sunday 🙂",
  lena: "Hi Lena, how did the move go?",
} : {
  max: "Hey Max, lange nichts gehört! Kaffee am Samstag? ☕",
  mama: "Hallo Mama, ich komme am Sonntag vorbei 🙂",
  lena: "Hi Lena, wie war dein Umzug?",
};
const app = $(".app");
const dueList = $("#due");
const soonList = $("#soon");
const contacts = $$(".person");
const start = { due: [...dueList.children], soon: [...soonList.children] };
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const slide = (el, frames, ms) => el.animate(frames, { duration: calm ? 0 : ms, easing: EASE });

const paint = () => {
  const s = STYLES[app.dataset.style];
  $$("[data-t]").forEach((e) => { e.textContent = s[e.dataset.t]; });
  const open = dueList.children.length;
  $("#count").textContent = open;
  $("#count").hidden = !open;
  $("#wait").textContent = s.wait[open];
  app.style.setProperty("--p", [100, 70, 40][open] + "%");
  contacts.forEach((c) => {
    c.querySelector("[data-info]").textContent = c.dataset.due === "1" ? s.info[c.dataset.id] : s.later(DAYS[c.dataset.id]);
  });
};
const resetApp = () => {
  app.dataset.style = "klassisch";
  $("#call").hidden = true;
  start.due.forEach((c) => { c.dataset.due = "1"; dueList.append(c); });
  start.soon.forEach((c) => soonList.append(c));
  paint();
};
$("#style").addEventListener("click", () => {
  const keys = Object.keys(STYLES);
  app.dataset.style = keys[(keys.indexOf(app.dataset.style) + 1) % keys.length];
  paint();
  touch(1);
  say(t("Stil der App: ", "App style: ") + STYLES[app.dataset.style].pill);
});

// Erledigt: Karte gleitet hinaus, landet unter „Demnächst“, der Rest rückt weich nach
const done = async (c, from = 0) => {
  if (c.dataset.due !== "1" || c.busy) return;
  c.busy = true;
  touch(1);
  const card = c.querySelector(".card");
  c.classList.add("moved");
  const out = card.animate(
    [{ transform: `translateX(${from}px)` }, { transform: "translateX(105%)" }],
    { duration: calm ? 0 : 240, easing: "ease-out", fill: "forwards" },
  );
  card.style.transform = "";
  await out.finished;
  const before = new Map(contacts.map((x) => [x, x.offsetTop]));
  const heads = $$(".list-head").map((h) => [h, h.offsetTop]);
  c.dataset.due = "0";
  const next = [...soonList.children].find((x) => DAYS[x.dataset.id] > DAYS[c.dataset.id]);
  soonList.insertBefore(c, next || null);
  c.classList.remove("moved");
  out.cancel();
  paint();
  const shift = (el, old) => { const d = old - el.offsetTop; if (d) slide(el, [{ transform: `translateY(${d}px)` }, { transform: "none" }], 380); };
  contacts.forEach((x) => { if (x !== c) shift(x, before.get(x)); });
  heads.forEach(([h, old]) => shift(h, old));
  slide(c, [{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], 320);
  c.busy = false;
  say(t(c.querySelector("b").textContent + " ist erledigt. Nächste Erinnerung in " + DAYS[c.dataset.id] + " Tagen.", c.querySelector("b").textContent + " is done. Next reminder in " + DAYS[c.dataset.id] + " days."));
};

// Wischen mit Finger oder Maus
contacts.forEach((c) => {
  const card = c.querySelector(".card");
  let x0 = null;
  let dx = 0;
  card.addEventListener("pointerdown", (e) => {
    if (c.dataset.due !== "1" || c.busy || e.target.closest("button")) return;
    x0 = e.clientX;
    dx = 0;
    card.getAnimations().forEach((a) => a.cancel());
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener("pointermove", (e) => {
    if (x0 === null) return;
    dx = Math.max(0, e.clientX - x0);
    c.classList.toggle("moved", dx > 4);
    card.style.transform = `translateX(${dx}px)`;
  });
  const end = (e) => {
    if (x0 === null) return;
    x0 = null;
    if (e.type === "pointerup" && dx > 70) { done(c, dx); return; }
    slide(card, [{ transform: `translateX(${dx}px)` }, { transform: "none" }], 260);
    card.style.transform = "";
    c.classList.remove("moved");
  };
  card.addEventListener("pointerup", end);
  card.addEventListener("pointercancel", end);
});

// Kleiner Schubs beim Öffnen: zeigt, dass man wischen kann
const nudge = () => {
  const c = dueList.firstElementChild;
  if (!c || calm || used[1]) return;
  c.classList.add("moved");
  c.querySelector(".card")
    .animate([{ transform: "none" }, { transform: "translateX(44px)", offset: 0.45 }, { transform: "none" }], { duration: 900, delay: 500, easing: "ease-in-out" })
    .finished.catch(() => {})
    .then(() => { if (!c.busy) c.classList.remove("moved"); });
};

// Anruf und WhatsApp
let talking = null;
const talk = (c, chat) => {
  talking = c;
  touch(1);
  const name = c.querySelector("b").textContent;
  $("#call").classList.toggle("chat", chat);
  $("#call img").src = c.querySelector("img").src;
  $("#call-name").textContent = name;
  $("#call-state").textContent = chat ? "WhatsApp" : t("Anruf läuft …", "Calling …");
  $("#bubble").textContent = chat ? MESSAGES[c.dataset.id] : t(`Hallo ${name}! Schön, dich zu hören.`, `Hi ${name}! Great to hear from you.`);
  $("#call").hidden = false;
  $("#hang").focus({ preventScroll: true });
};
$$("[data-call]").forEach((b) => b.addEventListener("click", () => talk(b.closest(".person"), false)));
$$("[data-wa]").forEach((b) => b.addEventListener("click", () => talk(b.closest(".person"), true)));
$("#hang").addEventListener("click", () => {
  $("#call").hidden = true;
  talking.querySelector("[data-call]").focus({ preventScroll: true });
  done(talking);
});
paint();

/* ---------- 3 · KI-Automatisierung ---------- */
const MAILS = EN ? [
  {
    quote: "“Hi, do you have anything free on Friday for a haircut?”",
    steps: ["Request recognised: appointment", "Calendar checked: Friday, 2:30 pm is free", "Reply written"],
    draft: "Hi Julia, sure! There's still a slot on Friday at 2:30 pm. Shall I book it for you?",
  },
  {
    quote: "“Could you send me the invoice from October again?”",
    steps: ["Request recognised: invoice", "Files searched: invoice 1042 found", "Reply with attachment written"],
    draft: "Hi Thomas, of course. You'll find invoice 1042 from October attached.",
  },
  {
    quote: "“How much are highlights for shoulder-length hair?”",
    steps: ["Request recognised: price question", "Price list checked: highlights from 85 euros", "Reply written"],
    draft: "Hi Sabine, highlights start at 85 euros. We'll give you the exact price after a short consultation.",
  },
] : [
  {
    quote: "„Hallo, haben Sie am Freitag noch etwas frei für einen Haarschnitt?“",
    steps: ["Anliegen erkannt: Terminwunsch", "Kalender geprüft: Freitag, 14:30 Uhr ist frei", "Antwort geschrieben"],
    draft: "Hallo Julia, gerne! Am Freitag um 14:30 Uhr ist noch ein Platz frei. Soll ich ihn für Sie eintragen?",
  },
  {
    quote: "„Können Sie mir die Rechnung vom Oktober noch einmal schicken?“",
    steps: ["Anliegen erkannt: Rechnung", "Ablage durchsucht: Rechnung 1042 gefunden", "Antwort mit Anhang geschrieben"],
    draft: "Hallo Thomas, natürlich. Die Rechnung 1042 vom Oktober finden Sie im Anhang.",
  },
  {
    quote: "„Was kosten Strähnen bei schulterlangem Haar?“",
    steps: ["Anliegen erkannt: Preisfrage", "Preisliste geprüft: Strähnen ab 85 Euro", "Antwort geschrieben"],
    draft: "Hallo Sabine, Strähnen gibt es bei uns ab 85 Euro. Den genauen Preis nennen wir Ihnen nach einer kurzen Beratung.",
  },
];
const BUSY = EN ? ["Reading the email …", "Looking up the details …", "Writing the reply …"] : ["Mail wird gelesen …", "Daten werden nachgeschlagen …", "Antwort wird geschrieben …"];
const rows = $$("[data-mail]");
const steps = $$("#steps li");
const go = $("#ai-go");
const sent = new Set();
let mail = 0;
let phase = "idle";
let run = 0; // jede neue Auswahl bricht einen laufenden Ablauf ab
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const button = (text, on = true) => { go.textContent = text; go.disabled = !on; };

const pick = (i) => {
  run++;
  mail = i;
  const m = MAILS[i];
  phase = sent.has(i) ? "sent" : "idle";
  rows.forEach((r, n) => r.setAttribute("aria-pressed", String(n === i)));
  $("#quote").textContent = m.quote;
  steps.forEach((li, n) => {
    li.className = phase === "sent" ? "on ok" : "";
    li.textContent = phase === "sent" ? m.steps[n] : "";
  });
  $("#draft").hidden = phase !== "sent";
  $("#draft small").textContent = t("Gesendet", "Sent");
  $("#typed").textContent = phase === "sent" ? m.draft : "";
  $("#rest").textContent = "";
  const left = rows.length - sent.size;
  $("#open").textContent = left ? left + t(" offen", " open") : t("Alles erledigt", "All done");
  button(phase === "idle" ? t("KI antworten lassen", "Let the AI reply") : left ? t("Nächste Mail", "Next email") : t("Neu starten", "Start over"));
};

const work = async () => {
  const id = ++run;
  const m = MAILS[mail];
  phase = "busy";
  touch(2);
  button(t("KI arbeitet …", "AI is working …"), false);
  for (let n = 0; n < 3; n++) {
    steps[n].textContent = BUSY[n];
    steps[n].className = "on";
    await wait(n < 2 ? 750 : 250);
    if (id !== run) return;
    if (n === 2) {
      $("#draft small").textContent = t("Entwurf", "Draft");
      $("#draft").hidden = false;
      // Der ganze Text steht von Anfang an unsichtbar da, damit beim Tippen nichts springt
      for (let k = calm ? m.draft.length : 0; k < m.draft.length; k += 2) {
        $("#typed").textContent = m.draft.slice(0, k);
        $("#rest").textContent = m.draft.slice(k);
        await wait(22);
        if (id !== run) return;
      }
      $("#typed").textContent = m.draft;
      $("#rest").textContent = "";
    }
    steps[n].textContent = m.steps[n];
    steps[n].classList.add("ok");
  }
  phase = "ready";
  button(t("Freigeben und senden", "Approve and send"));
  say(t("Entwurf fertig: ", "Draft ready: ") + m.draft);
};

const resetAi = () => {
  sent.clear();
  rows.forEach((r) => r.classList.remove("sent"));
  pick(0);
};
rows.forEach((r, i) => r.addEventListener("click", () => pick(i)));
go.addEventListener("click", () => {
  if (phase === "idle") work();
  else if (phase === "ready") {
    sent.add(mail);
    rows[mail].classList.add("sent");
    say(t("Freigegeben. Das ist eine Simulation, es wurde nichts verschickt.", "Approved. This is a simulation, nothing was sent."));
    pick(mail);
  } else if (phase === "sent") {
    const next = rows.findIndex((_, i) => !sent.has(i));
    if (next < 0) { resetAi(); touch(2, false); } else pick(next);
  }
});
pick(0);

/* ---------- Werbevideo: lädt erst, wenn es ins Bild kommt, pausiert außerhalb ---------- */
const video = $(".film video");
const film = $("#film");
let stopped = calm; // bei „weniger Bewegung“ startet es nicht von selbst
const play = () => {
  const sources = video.querySelectorAll("source[data-src]");
  if (sources.length) {
    sources.forEach((s) => { s.src = s.dataset.src; s.removeAttribute("data-src"); });
    video.load();
  }
  video.play().catch(() => {});
};
const label = () => {
  film.classList.toggle("paused", video.paused);
  film.setAttribute("aria-label", video.paused ? t("Video abspielen", "Play video") : t("Video anhalten", "Pause video"));
};
video.addEventListener("play", label);
video.addEventListener("pause", label);
film.addEventListener("click", () => {
  stopped = !video.paused;
  if (stopped) video.pause(); else play();
});
label();
new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) video.pause();
  else if (!stopped) play();
}, { threshold: 0.35 }).observe(video);
