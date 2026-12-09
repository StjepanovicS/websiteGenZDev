// Englische Fassung der Startseite.
// Jede Zeile: [deutscher Text exakt wie in index.html, englischer Text].
// Der Build ersetzt längere Texte zuerst und bricht ab, wenn
// - ein deutscher Text hier nicht mehr in index.html vorkommt (Übersetzung veraltet) oder
// - auf der englischen Seite noch ein deutscher Text übrig ist, der nicht in `same` steht.

export const pairs = [
  // Kopf
  [`<html lang="de">`, `<html lang="en">`],
  [`<title>GenZ Dev – App-Entwicklung, KI-Beratung &amp; Webseiten aus München</title>`, `<title>GenZ Dev – App Development, AI Consulting &amp; Websites from Munich</title>`],
  [`<link rel="canonical" href="https://genz-dev.com/">`, `<link rel="canonical" href="https://genz-dev.com/en/">`],
  [`<meta property="og:locale" content="de_DE">`, `<meta property="og:locale" content="en_US">`],
  [`<meta property="og:url" content="https://genz-dev.com/">`, `<meta property="og:url" content="https://genz-dev.com/en/">`],
  [`GenZ Dev – Apps und KI, die Ihrem Geschäft Arbeit abnehmen`, `GenZ Dev – Apps and AI that take work off your plate`],
  [`Mobile Apps für iOS und Android, KI-Beratung und Webseiten mit Hosting. Ein Ansprechpartner aus München, Festpreis vor Projektstart.`, `Mobile apps for iOS and Android, AI consulting and websites with hosting. One point of contact in Munich, fixed price before we start.`],
  [`https://genz-dev.com/assets/og-image.png`, `https://genz-dev.com/assets/og-image-en.png`],
  [`GenZ Dev – Apps und KI aus München`, `GenZ Dev – apps and AI from Munich`],
  [`Zum Inhalt springen`, `Skip to content`],
  [`aria-label="GenZ Dev – zur Startseite"`, `aria-label="GenZ Dev – home"`],
  [`<div class="lang" role="group" aria-label="Sprache">
        <a href="./" hreflang="de" lang="de" aria-current="true">DE</a>
        <a href="en/" hreflang="en" lang="en">EN</a>
      </div>`, `<div class="lang" role="group" aria-label="Language">
        <a href="../" hreflang="de" lang="de">DE</a>
        <a href="./" hreflang="en" lang="en" aria-current="true">EN</a>
      </div>`],
  [`aria-label="Hauptnavigation"`, `aria-label="Main navigation"`],
  [`<span class="sr-only">Menü</span>`, `<span class="sr-only">Menu</span>`],
  [`>Leistungen<`, `>Services<`],
  [`>Rundum-Service<`, `>Full service<`],

  // Hero
  [`Leistungen ansehen`, `See services`],
  [`Festpreis vor Projektstart`, `Fixed price before we start`],

  // App-Showcase
  [`Hast du morgen Vormittag etwas frei?`, `Any free slots tomorrow morning?`],
  [`Termin bestätigt`, `Booking confirmed`],

  // Leistungen
  [`>KI-Beratung<`, `>AI consulting<`],
  [`>Webseiten<`, `>Websites<`],

  // Rundum-Service
  [`Sie führen Ihr Geschäft. Um die Technik kümmere ich mich.`, `You run your business. I take care of the tech.`],

  // Für wen
  [`Auftragsverarbeitungsvertrag (AVV) nach DSGVO`, `Data processing agreement (DPA) under GDPR`],

  // Über mich
  [`>Über mich<`, `>About me<`],
  [`B. Sc. Informatik (TU München) und Gründer von GenZ Dev`, `B. Sc. Computer Science (Technical University of Munich) and founder of GenZ Dev`],
  [`Porträt von Saša Stjepanović`, `Portrait of Saša Stjepanović`],

  // Hinter den Kulissen
  [`<span class="lab-label">KI-Assistent</span>`, `<span class="lab-label">AI assistant</span>`],
  [`<span class="lab-label">Sicherheit</span>`, `<span class="lab-label">Security</span>`],
  [`<span class="lab-label">Erreichbarkeit</span>`, `<span class="lab-label">Uptime</span>`],

  // Ablauf

  // Projekte
  [`>Projekte<`, `>Projects<`],
  [`Woran ich gerade arbeite.`, `What I am working on.`],
  [`Erste Kundenprojekte folgen.`, `First client projects coming soon.`],
  [`stayincontact-de-poster.webp`, `stayincontact-en-poster.webp`],
  [`stayincontact-de.mp4`, `stayincontact-en.mp4`],
  [`stayincontact-de.webm`, `stayincontact-en.webm`],
  [`Werbevideo: So funktioniert StayInContact`, `Promo video: how StayInContact works`],
  [`aria-label="Video anhalten"`, `aria-label="Pause video"`],
  [`<li>27 Sprachen</li>`, `<li>27 languages</li>`],
  [`<li>100&nbsp;% offline</li>`, `<li>100&nbsp;% offline</li>`],
  [`<a href="stayincontact-datenschutz.html">Datenschutz der App</a>`, `<a href="stayincontact-privacy.html">App privacy policy</a>`],

  // Preise

  // FAQ
  [`Häufige Fragen.`, `Frequently asked questions.`],
  [`Ihre Frage ist nicht dabei? <a href="#kontakt">Schreiben Sie mir.</a>`, `Question not listed? <a href="#kontakt">Get in touch.</a>`],
  [`Was kostet eine App?`, `How much does an app cost?`],
  [`Das hängt vom Umfang ab. Nach dem kostenlosen Erstgespräch bekommen Sie einen Festpreis. Oft starten wir mit einer schlanken ersten Version, die Sie schnell mit echten Nutzern testen können.`, `It depends on the scope. After the free initial call you get a fixed price. We often start with a lean first version that you can quickly test with real users.`],
  [`Wie lange dauert es, bis meine Webseite online ist?`, `How long until my website is live?`],
  [`Eine typische Unternehmensseite ist meist in 2 bis 4 Wochen fertig. Den genauen Zeitplan nenne ich Ihnen im Angebot.`, `A typical business website is usually ready in 2 to 4 weeks. The exact timeline is in your quote.`],
  [`Kann ich Texte und Bilder selbst ändern?`, `Can I edit text and images myself?`],
  [`Ja, wenn Sie möchten. Ich richte die Seite so ein, dass Sie Texte und Bilder selbst pflegen können, und zeige Ihnen, wie es geht. Oder Sie schicken mir eine kurze Nachricht und ich übernehme das im Rahmen der Pflege.`, `Yes, if you like. I set the site up so you can edit text and images yourself, and show you how. Or send me a short message and I'll take care of it as part of maintenance.`],
  [`Wo liegen meine Daten?`, `Where is my data stored?`],
  [`Auf Servern in Deutschland. Für Unternehmen schließe ich einen Auftragsverarbeitungsvertrag (AVV) nach DSGVO ab.`, `On servers in Germany. For businesses, I sign a data processing agreement (DPA) under GDPR.`],
  [`Was ist in der monatlichen Pauschale enthalten?`, `What does the monthly fee include?`],
  [`Hosting, SSL-Zertifikat, tägliche Backups, Sicherheitsupdates, Ihre E-Mail-Postfächer und ein festes Kontingent für kleine Änderungen. Monatlich kündbar.`, `Hosting, SSL certificate, daily backups, security updates, your email inboxes and a fixed allowance for small changes. Cancel any month.`],

  // Kontakt
  [`>Kontakt<`, `>Contact<`],
  [`Erzählen Sie mir von Ihrem Projekt.`, `Tell me about your project.`],
  [`B. Sc. Informatik (TU München), Gründer von GenZ Dev`, `B. Sc. Computer Science (TU Munich), founder of GenZ Dev`],
  [` (öffnet in neuem Tab)`, ` (opens in a new tab)`],
  [`?text=Hallo%20Sa%C5%A1a%2C%20ich%20interessiere%20mich%20f%C3%BCr%20ein%20Projekt.`, `?text=Hi%20Sa%C5%A1a%2C%20I%27m%20interested%20in%20a%20project.`],
  [`Per WhatsApp schreiben`, `Message me on WhatsApp`],
  [`<label for="firma">Firma <span class="optional">(optional)</span></label>`, `<label for="firma">Company <span class="optional">(optional)</span></label>`],
  [`<label for="email">E-Mail</label>`, `<label for="email">Email</label>`],
  [`Worum geht es?`, `What's it about?`],
  [`<option value="app">Mobile App</option>`, `<option value="app">Mobile app</option>`],
  [`<option value="web">Webseite</option>`, `<option value="web">Website</option>`],
  [`<option value="shop">Online-Shop oder Buchungssystem</option>`, `<option value="shop">Online shop or booking system</option>`],
  [`<option value="other">Etwas anderes</option>`, `<option value="other">Something else</option>`],
  [`<label for="nachricht">Nachricht</label>`, `<label for="nachricht">Message</label>`],
  [`Was haben Sie vor? Gibt es einen Zeitrahmen?`, `What are you planning? Is there a timeline?`],
  [`Ich habe die <a href="datenschutz.html">Datenschutzerklärung</a> gelesen und bin einverstanden, dass meine Angaben zur Beantwortung meiner Anfrage verwendet werden.`, `I have read the <a href="datenschutz.html">privacy policy</a> (in German) and agree that my details may be used to respond to my enquiry.`],
  [`Anfrage senden`, `Send enquiry`],

  // Footer
  [`aria-label="Rechtliches und Social Media"`, `aria-label="Legal and social media"`],
  [`>Impressum</a>`, `>Legal notice</a>`],
  [`>Datenschutz</a>`, `>Privacy</a>`],

  // Gekürzte Startseite
  [`So arbeiten wir zusammen`, `How we work together`],
  [`<strong>Gespräch</strong>`, `<strong>Talk</strong>`],
  [`<strong>Umsetzung</strong>`, `<strong>Delivery</strong>`],
  [`<strong>Betreuung</strong>`, `<strong>Support</strong>`],
  [`aria-label="Beispiel: Monatsbericht einer betreuten Webseite"`, `aria-label="Example: monthly report for a managed website"`],
  [`Monatsbericht Oktober`, `Monthly report, October`],
  [`Sie müssen nichts tun.`, `Nothing for you to do.`],
  [`Für Handwerksbetriebe, Startups und größere Firmen. Auf Wunsch mit AVV nach DSGVO und festen Reaktionszeiten.`, `For local businesses, startups and larger companies. With a GDPR data processing agreement and agreed response times if you need them.`],
  [`Erstgespräch buchen`, `Book a first call`],
  // Neue Startseite (dunkel, Laptop und Handy)
  [`GenZ Dev aus München: mobile Apps für iOS und Android, KI-Beratung, Webseiten inklusive Hosting und Pflege. Klare Preise, ein fester Ansprechpartner.`, `GenZ Dev from Munich: mobile apps for iOS and Android, AI consulting, websites including hosting and maintenance. Clear prices, one point of contact.`],
  [`data-word="0">Webseite.</span>`, `data-word="0">Website.</span>`],
  [`data-word="2">KI.</span>`, `data-word="2">AI.</span>`],
  [`<span class="hero-punch-2">Alles aus einer Hand.</span>`, `<span class="hero-punch-2">All from one hand.</span>`],
  [`Ich baue Webseiten und Apps für Unternehmen und automatisiere mit KI, was Sie im Alltag Zeit kostet.`, `I build websites and apps for businesses and use AI to automate what costs you time every day.`],
  [`<span>Ihr Ansprechpartner: <strong>Saša aus München</strong><small>Erstgespräch kostenlos · Festpreis</small></span>`, `<span>Your contact: <strong>Saša from Munich</strong><small>Free first call · fixed price</small></span>`],
  [`Termin buchen`, `Book now`],
  [`Friseur in München`, `Hair salon in Munich`],
  [`Schöne Haare.<br>Ohne Wartezeit.`, `Great hair.<br>No waiting.`],
  [`Webseite ist online`, `Website is live`],
  [`schnell · sicher · DSGVO`, `fast · secure · GDPR`],
  [`App · Termine`, `App · Bookings`],
  [`Ja! Welche Uhrzeit passt dir?`, `Sure! Which time works for you?`],
  [`</span> passt, danke!`, `</span> works, thanks!`],
  [`<small>Mi., <span data-time-out>9:30</span> Uhr · Haarschnitt</small>`, `<small>Wed, <span data-time-out>9:30</span> · Haircut</small>`],
  [`WhatsApp · KI-Assistent`, `WhatsApp · AI assistant`],
  [`Habt ihr Samstag offen?`, `Are you open on Saturday?`],
  [`Ja, 9 bis 14 Uhr. Soll ich dir 10:00 eintragen?`, `Yes, 9 am to 2 pm. Shall I book you in for 10:00?`],
  [`✦ automatisch von der KI`, `✦ answered by AI`],
  [`>Gerne!<`, `>Yes please!<`],
  [`3 Std. pro Woche`, `3 hrs a week`],
  [`gespart, auch nachts`, `saved, even at night`],
  [`aria-label="Demo wählen"`, `aria-label="Choose demo"`],
  [`data-caption="Ihre Webseite: Kunden finden Sie und buchen direkt online.">Webseite</button>`, `data-caption="Your website: customers find you and book online.">Website</button>`],
  [`data-caption="Ihre App: Termine per Tipp, ganz ohne Anruf.">App</button>`, `data-caption="Your app: bookings with one tap, no phone call.">App</button>`],
  [`data-caption="Ihre KI: beantwortet Anfragen sofort, auch nachts.">KI</button>`, `data-caption="Your AI: answers enquiries instantly, even at night.">AI</button>`],
  [`<p class="scene-caption" data-caption>Ihre App: Termine per Tipp, ganz ohne Anruf.</p>`, `<p class="scene-caption" data-caption>Your app: bookings with one tap, no phone call.</p>`],
  [`Das baue ich für Sie.`, `What I build for you.`],
  [`data-hint="Was soll Ihre Webseite können? Gibt es schon eine?">Anfragen<span class="sr-only">: Webseiten</span>`, `data-hint="What should your website do? Do you already have one?">Enquire<span class="sr-only">: websites</span>`],
  [`data-hint="Wofür soll die App da sein, und wer nutzt sie?">Anfragen<span class="sr-only">: Mobile Apps</span>`, `data-hint="What is the app for, and who will use it?">Enquire<span class="sr-only">: mobile apps</span>`],
  [`data-hint="Welcher Arbeitsschritt kostet Sie heute besonders viel Zeit?">Anfragen<span class="sr-only">: KI-Beratung</span>`, `data-hint="Which task costs you the most time today?">Enquire<span class="sr-only">: AI consulting</span>`],
  [`<span class="status-example">Beispielansicht</span>`, `<span class="status-example">Sample view</span>`],
  [`<div><dt>Webseite</dt><dd class="is-ok">erreichbar</dd></div>`, `<div><dt>Website</dt><dd class="is-ok">online</dd></div>`],
  [`<div><dt>Letzte Sicherung</dt><dd class="is-ok">heute, 03:10 Uhr</dd></div>`, `<div><dt>Last backup</dt><dd class="is-ok">today, 3:10 am</dd></div>`],
  [`<dd class="is-ok">aktuell</dd>`, `<dd class="is-ok">up to date</dd>`],
  [`<div><dt>Server</dt><dd>in Deutschland</dd></div>`, `<div><dt>Server</dt><dd>in Germany</dd></div>`],
  [`<span class="project-status">Im App Store und bei Google Play</span>`, `<span class="project-status">On the App Store and Google Play</span>`],
  [`Für alle, die im vollen Alltag Freunde und Familie aus den Augen verlieren. Sie legen fest, wie oft Sie sich bei wem melden möchten, und die App erinnert Sie rechtzeitig. Ein Tipp startet Anruf oder WhatsApp.`, `For anyone whose busy life makes it easy to lose touch with friends and family. You decide how often you want to check in with whom, and the app reminds you in time. One tap starts a call or WhatsApp.`],
  [`Kostenloses Erstgespräch. Danach ein schriftlicher Festpreis.`, `Free first call. Then a fixed price in writing.`],
  [`30 Minuten per Video, in München auch persönlich. Als Kleinunternehmer gemäß § 19 UStG ohne Umsatzsteuer.`, `30 minutes by video, in person in Munich. As a small business under § 19 UStG, no VAT is charged.`],
  [`Beim Senden öffnet sich Ihr E-Mail-Programm mit der fertigen Nachricht. Sie landet direkt bei mir, ich antworte innerhalb eines Werktags.`, `When you send, your email app opens with the finished message. It comes straight to me, and I reply within one working day.`],
  [`Webseiten, Apps und KI. Saša Stjepanović, München.`, `Websites, apps and AI. Saša Stjepanović, Munich.`],
  [`3 Projekte laufen · noch 2 Plätze im Januar`, `3 projects running · 2 slots left in January`],
  [`<!-- Kapazität: Monat und Zahl hier von Hand aktuell halten (auch unten bei Kontakt) -->`, `<!-- Capacity: keep month and number up to date by hand (also in the contact section) -->`],
];

// Texte, die in beiden Sprachen gleich sind (Namen, Fachbegriffe)
export const same = [
  "width=device-width, initial-scale=1", "website", "summary_large_image",
  "GenZ Dev", "DE", "EN", "FAQ", "LinkedIn", "Instagram","Name", "(optional)",
  "Mobile Apps", "Game Development", "Mobile App · iOS &amp; Android", "StayInContact", "React Native &amp; Expo", "100&nbsp;% offline",
  "Salon Lina", "salon-lina.de", "App.", "Server", "L", "9:41", "baeckerei-huber.de", "Online", "Updates",
  "Saša Stjepanović", "SS",
  "Code", "Tests", "App", "Launch", "Backups",
  "info@genz-dev.com", "© ",
];
