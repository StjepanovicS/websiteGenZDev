// Erzeugt en/index.html aus der deutschen Vorschau (index.html).
// Nach jeder Änderung an index.html neu starten:  node mk-en.mjs
// Bricht ab, wenn ein deutscher Text nicht mehr gefunden wird.
import fs from "fs";

let h = fs.readFileSync("index.html", "utf8");
const figuresEn = fs.readFileSync("figuren-en.svg", "utf8").trim();

const swap = (de, en, all = false) => {
  if (!h.includes(de)) throw new Error("Nicht gefunden: " + de);
  h = all ? h.split(de).join(en) : h.replace(de, en);
};

// Pfade: die englische Seite liegt eine Ebene tiefer
h = h.replace(/(href|src|srcset|poster|data-src)="([^"]+)"/g, (all, attr, v) =>
  /^(https?:|mailto:|#)/.test(v) ? all : `${attr}="${v.split(", ").map((u) => ("../" + u).replace("/./", "/")).join(", ")}"`);

// Sprachwahl
swap('<html lang="de">', '<html lang="en">');
swap('<a href="../" hreflang="de" lang="de" aria-current="true">DE</a><a href="../en/" hreflang="en" lang="en">EN</a>',
  '<a href="../" hreflang="de" lang="de">DE</a><a href="./" hreflang="en" lang="en" aria-current="true">EN</a>', true);
swap('aria-label="Sprache"', 'aria-label="Language"', true);
swap('<a href="../en/" lang="en" hreflang="en">English</a>', '<a href="../" lang="de" hreflang="de">Deutsch</a>');

// Figuren mit englischen Beschriftungen
h = h.replace(/<svg[^>]*id="art"[\s\S]*?<\/svg>/, figuresEn);
swap("Figuren: Webseite, App und KI. Schauen dem Mauszeiger nach, winken beim Antippen", "Figures: website, app and AI. They follow the pointer and wave when tapped");

const pairs = [
  ["Vorschau · GenZ Dev – Websites, Apps und KI aus München", "Preview · GenZ Dev – Websites, apps and AI from Munich"],
  ["Zum Inhalt springen", "Skip to content"],
  ['aria-label="Hauptnavigation"', 'aria-label="Main navigation"'],
  [">Leistungen</a>", ">Services</a>"],
  [">Projekte</a>", ">Projects</a>"],
  [">Über mich</a>", ">About</a>"],
  ['aria-label="Erstgespräch buchen">Erstgespräch<span>buchen</span>', 'aria-label="Book a free call">Book<span>a call</span>'],
  ['aria-label="Menü öffnen"', 'aria-label="Open menu"'],
  ["Websites, Apps<br>und <em>KI.</em>", "Websites, apps<br>and <em>AI.</em>"],
  ["Ich entwickle Websites und Apps für Unternehmen und automatisiere mit KI, was Sie im Alltag Zeit kostet.", "I build websites and apps for businesses and use AI to automate the tasks that eat up your day."],
  [">Kostenloses Erstgespräch</a>", ">Free intro call</a>"],
  ["Demo ansehen</a>", "See the demo</a>"],
  ["3 Projekte laufen · noch 2 Plätze im Januar", "3 projects running · 2 slots left in January", true],
  ["Persönlicher Ansprechpartner", "One personal contact"],
  ["Schriftlicher Festpreis", "Fixed price in writing"],
  ["Betreuung nach dem Launch", "Support after launch"],
  ["Interaktive Demo", "Interactive demo"],
  ["Probieren Sie es aus.", "Try it yourself."],
  [">KI-Automatisierung</button>", ">AI automation</button>"],
  ["Kunden buchen auch nach Feierabend.", "Customers book even after hours."],
  ["Wählen Sie im fiktiven Salon Lina einen freien Termin. Die Buchung bleibt eine Simulation.", "Pick a free slot at the fictional Salon Lina. The booking is only a simulation."],
  ["Einmal wischen. Erledigt.", "One swipe. Done."],
  ["Das ist StayInContact, meine eigene App. Wischen Sie Max nach rechts oder rufen Sie ihn an. Oben rechts wechseln Sie den Stil der App.", "This is StayInContact, my own app. Swipe Max to the right or give him a call. Switch the app's style at the top right."],
  ["Die KI bereitet vor, Sie geben frei.", "The AI prepares, you approve."],
  ["Drei Anfragen liegen im Postfach. Sehen Sie zu, wie die KI sie versteht, Daten nachschlägt und eine Antwort schreibt. Verschickt wird erst, wenn Sie zustimmen.", "Three requests are waiting in the inbox. Watch the AI understand them, look up the details and write a reply. Nothing goes out until you approve it."],
  ['id="reset" hidden>Neu starten', 'id="reset" hidden>Start over'],
  ["<small>MÜNCHEN</small>", "<small>MUNICH</small>"],
  [">Termin buchen</button>", ">Book now</button>"],
  ['alt="Frisur mit langen Wellen"', 'alt="Long wavy hairstyle"'],
  ["<b>Haarschnitt · Freitag</b><p>Wann passt es Ihnen?</p>", "<b>Haircut · Friday</b><p>What time suits you?</p>"],
  ['data-time>14:30</button><button type="button" data-time>17:00', 'data-time>2:30 pm</button><button type="button" data-time>5:00 pm'],
  ['data-time>10:00</button>', 'data-time>10:00 am</button>'],
  ["<b>Ihr Beispieltermin steht.</b><p>Haarschnitt, Freitag um <span id=\"time\">10:00</span> Uhr</p>", "<b>Your sample booking is set.</b><p>Haircut, Friday at <span id=\"time\">10:00 am</span></p>"],
  ['aria-label="Stil der App wechseln"', 'aria-label="Change the app style"'],
  ['aria-label="Max anrufen"', 'aria-label="Call Max"'],
  ['aria-label="Max per WhatsApp schreiben"', 'aria-label="Message Max on WhatsApp"'],
  ['aria-label="Mama anrufen"', 'aria-label="Call Mum"'],
  ['aria-label="Mama per WhatsApp schreiben"', 'aria-label="Message Mum on WhatsApp"'],
  ["<b>Mama</b>", "<b>Mum</b>"],
  ['aria-label="Lena anrufen"', 'aria-label="Call Lena"'],
  ['aria-label="Lena per WhatsApp schreiben"', 'aria-label="Message Lena on WhatsApp"'],
  ['id="hang">Fertig', 'id="hang">Done'],
  ["<b>Posteingang</b><span id=\"open\">3 offen</span>", "<b>Inbox</b><span id=\"open\">3 open</span>"],
  ["<span>Termin am Freitag?</span>", "<span>Appointment on Friday?</span>"],
  ["<span>Rechnung noch einmal</span>", "<span>Invoice again, please</span>"],
  ["<span>Preis für Strähnen</span>", "<span>Price for highlights</span>"],
  ['<div class="tag">Leistungen</div>', '<div class="tag">Services</div>'],
  ["Was möchten Sie erreichen?", "What would you like to achieve?"],
  ["Websites &amp; Shops", "Websites &amp; shops"],
  ["Kunden finden Ihr Angebot, buchen Termine oder bestellen direkt bei Ihnen. Ich übernehme Design, Entwicklung und Hosting.", "Customers find what you offer, book appointments or order straight from you. I handle design, development and hosting."],
  [">Website anfragen</a>", ">Ask about a website</a>"],
  ["Mobile Apps</h3>", "Mobile apps</h3>"],
  ["Von der ersten Skizze bis zur Veröffentlichung für iOS und Android begleite ich Sie bei jedem Schritt.", "From the first sketch to the release on iOS and Android, I'm with you every step of the way."],
  [">App besprechen</a>", ">Talk about an app</a>"],
  ["KI &amp; Automatisierung", "AI &amp; automation"],
  ["Ich prüfe mit Ihnen, welche Aufgaben sich automatisieren lassen, und integriere die Lösung in Ihre bestehenden Abläufe.", "Together we find out which tasks can be automated, and I build the solution into the way you already work."],
  [">KI-Projekt planen</a>", ">Plan an AI project</a>"],
  ['alt="StayInContact im Stil Klassisch: Startseite mit Favoriten"', 'alt="StayInContact in the Classic style: home screen with favourites"'],
  ['alt="Dieselbe Startseite im Stil Gen Z"', 'alt="The same home screen in the Gen Z style"'],
  ["Werbevideo: lädt erst, wenn der Abschnitt ins Bild kommt, läuft stumm in Schleife", "Promo video: loads only when the section comes into view, loops without sound"],
  ["../media/stayincontact-de-720-poster.webp\" width=\"720\" height=\"1530\"", "../../media/stayincontact-en-poster.webp\" width=\"360\" height=\"774\""],
  ["../media/stayincontact-de-720.mp4", "../../media/stayincontact-en.mp4"],
  ["../media/stayincontact-de-720.webm", "../../media/stayincontact-en.webm"],
  ['aria-label="Werbevideo: So funktioniert StayInContact"', 'aria-label="Promo video: how StayInContact works"'],
  ['aria-label="Video abspielen"', 'aria-label="Play video"'],
  ["Eigenes Projekt · iOS &amp; Android", "My own project · iOS &amp; Android"],
  ["Wann haben Sie zuletzt Ihren besten Freund angerufen? In StayInContact legen Sie fest, wie oft Sie sich melden möchten. Die App erinnert Sie rechtzeitig und startet mit einem Tipp den Anruf oder WhatsApp.", "When did you last call your best friend? In StayInContact you decide how often you want to get in touch. The app reminds you in time and starts the call or WhatsApp with one tap."],
  ["<small>Sprachen</small>", "<small>languages</small>"],
  ["<small>Stile</small>", "<small>styles</small>"],
  ["<small>offline nutzbar</small>", "<small>works offline</small>"],
  ["https://apps.apple.com/de/app/stayincontact-app/id6834536464", "https://apps.apple.com/app/stayincontact-app/id6834536464"],
  [">Im App Store ansehen</a>", ">View on the App Store</a>"],
  [">Selbst ausprobieren</a>", ">Try it yourself</a>"],
  ['stayincontact-datenschutz.html">Datenschutz der App</a>', 'stayincontact-privacy.html">App privacy policy</a>'],
  ['<div class="tag">Zusammenarbeit</div>', '<div class="tag">How we work</div>'],
  ["Von der Idee zum Betrieb.", "From idea to launch and beyond."],
  ["<h3>Erstgespräch</h3>", "<h3>Intro call</h3>"],
  ["Wir klären in 30 Minuten, was Sie brauchen. Danach erhalten Sie ein schriftliches Angebot zum Festpreis.", "In 30 minutes we work out what you need. Afterwards you get a written offer at a fixed price."],
  ["<h3>Design &amp; Entwicklung</h3>", "<h3>Design &amp; development</h3>"],
  ["Sie testen früh eine erste Version. Ihr Feedback fließt direkt in die Umsetzung ein, bevor wir gemeinsam starten.", "You test an early first version. Your feedback goes straight into the build before we launch together."],
  ["<h3>Laufende Betreuung</h3>", "<h3>Ongoing support</h3>"],
  ["Auf Wunsch kümmere ich mich um Hosting, Updates, Backups und Erreichbarkeit. Sie erhalten einen monatlichen Überblick.", "If you like, I take care of hosting, updates, backups and uptime. You get a monthly overview."],
  ['alt="Saša Stjepanović, Gründer von GenZ Dev"', 'alt="Saša Stjepanović, founder of GenZ Dev"'],
  ['<div class="tag">Über mich</div>', '<div class="tag">About me</div>'],
  ["Hi, ich bin <em>Saša.</em>", "Hi, I'm <em>Saša.</em>"],
  ["B. Sc. Informatik · TU München", "B.Sc. Computer Science · TU Munich"],
  ["Ich habe GenZ Dev in München gegründet. Wenn wir über Ihr Projekt sprechen, sitzen Sie direkt dem Entwickler gegenüber, der es auch umsetzt. Und wenn sich nach dem Start etwas ändern soll, wissen Sie genau, wen Sie anrufen können.", "I founded GenZ Dev in Munich. When we talk about your project, you're talking to the developer who will actually build it. And if something needs to change after launch, you know exactly who to call."],
  [">Mein LinkedIn-Profil</a>", ">My LinkedIn profile</a>"],
  ["<h2>Häufige Fragen</h2>", "<h2>Frequently asked questions</h2>"],
  ["Was kostet mein Projekt?</summary><p>Das hängt vom Umfang ab. Nach dem kostenlosen Erstgespräch bekommen Sie einen schriftlichen Festpreis.", "What will my project cost?</summary><p>That depends on the scope. After the free intro call you get a fixed price in writing."],
  ["Wie lange dauert die Umsetzung?</summary><p>Eine typische Unternehmensseite ist meist in 2 bis 4 Wochen fertig. Eine App braucht länger. Den genauen Zeitplan nenne ich Ihnen im Angebot.", "How long does it take?</summary><p>A typical business website is usually ready in 2 to 4 weeks. An app takes longer. You'll find the exact timeline in my offer."],
  ["Kann ich Inhalte selbst bearbeiten?</summary><p>Ja, wenn Sie möchten. Ich richte die Seite so ein, dass Sie Texte und Bilder selbst pflegen können, und zeige Ihnen, wie es geht. Oder Sie schicken mir eine kurze Nachricht und ich übernehme das im Rahmen der Pflege.", "Can I edit the content myself?</summary><p>Yes, if you like. I set up the site so you can update text and images yourself, and I show you how. Or just send me a short message and I'll take care of it as part of the maintenance."],
  ["Wo liegen meine Daten?</summary><p>Auf Servern in Deutschland. Für Unternehmen schließe ich einen Auftragsverarbeitungsvertrag (AVV) nach DSGVO ab. Bei KI-Diensten besprechen wir vorab, welche Daten verarbeitet werden.", "Where is my data stored?</summary><p>On servers in Germany. For businesses I sign a data processing agreement (DPA) under the GDPR. For AI services we agree in advance which data is processed."],
  ["Was ist in der monatlichen Pauschale enthalten?</summary><p>Hosting, SSL-Zertifikat, tägliche Backups, Sicherheitsupdates, Ihre E-Mail-Postfächer und ein festes Kontingent für kleine Änderungen. Monatlich kündbar.", "What does the monthly fee include?</summary><p>Hosting, SSL certificate, daily backups, security updates, your email inboxes and a fixed allowance for small changes. Cancel any month."],
  ['<div class="tag">Kontakt</div>', '<div class="tag">Contact</div>'],
  ["Was haben Sie <em>vor?</em>", "What are you <em>planning?</em>"],
  ["Erzählen Sie mir in einem kostenlosen Erstgespräch von Ihrer Idee. 30 Minuten per Video oder persönlich in München.", "Tell me about your idea in a free intro call. 30 minutes by video or in person in Munich."],
  [">Kostenloses Erstgespräch buchen</a>", ">Book a free intro call</a>"],
  ["?text=Hallo%20Sa%C5%A1a%2C%20ich%20interessiere%20mich%20f%C3%BCr%20ein%20Projekt.", "?text=Hi%20Sa%C5%A1a%2C%20I%27m%20interested%20in%20a%20project."],
  [">Per WhatsApp schreiben</a>", ">Message on WhatsApp</a>"],
  ["Oder per E-Mail:", "Or by email:"],
  ["Als Kleinunternehmer gemäß § 19 UStG ohne Umsatzsteuer.", "As a small business under § 19 UStG (German VAT Act), no VAT is charged."],
  [">Impressum</a>", ">Legal notice</a>"],
  [">Datenschutz</a>", ">Privacy</a>"],
  ["Kapazität: Zahlen hier und unten bei Kontakt von Hand aktuell halten", "Capacity: keep the numbers here and in the contact section up to date by hand"],
  ["Demo 1: Website", "Demo 1: website"],
  ["Demo 2: StayInContact, nachgebaut nach der echten App", "Demo 2: StayInContact, rebuilt from the real app"],
  ["Demo 3: KI-Automatisierung", "Demo 3: AI automation"],
];
for (const [de, en, all] of pairs) swap(de, en, all);

fs.mkdirSync("en", { recursive: true });
fs.writeFileSync("en/index.html", h);

// Übrig gebliebene deutsche Wörter melden
const text = h.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ");
const left = text.match(/\b(und|oder|Sie|Ihr\w*|ich|wir|nicht|für|mit|Uhr|der|die|das)\b/g);
console.log("en/index.html geschrieben.", left ? "Prüfen: " + [...new Set(left)].join(", ") : "Keine deutschen Reste gefunden.");
