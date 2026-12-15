// Baut die Webseite für den Upload nach dist/.
// - CSS und JS minifiziert (esbuild)
// - CSS der Startseite inline: kein render-blockierender Request
// - Dateinamen mit Hash, damit der Server sie ein Jahr cachen darf
// - Schrift wird vorgeladen, sobald fonts/SchibstedGrotesk-Variable.woff2 existiert
// - Englische Startseite unter dist/en/ aus i18n/en.mjs, mit Prüfung auf
//   veraltete Übersetzungen und übrig gebliebene deutsche Texte
//
// Aufruf: npm run build

import { transform } from "esbuild";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile, access } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { pairs as enPairs, same as enSame } from "./i18n/en.mjs";
import { ogSvg } from "./og.mjs";

const OUT = "dist";
const FONT = "fonts/SchibstedGrotesk-Variable.woff2";
// Domain der Live-Seite (Sitemap, robots.txt, Vorschaubilder). Steht auch in index.html und i18n/en.mjs.
const SITE = "https://genz-dev.com";
// Angaben, die noch Platzhalter sind. Eintrag löschen, sobald erledigt.
const PLACEHOLDERS = [
];

const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 8);
const exists = (p) => access(p).then(() => true, () => false);

// Kommentare und Einrückung raus; <pre> gibt es nicht, Textarea-Inhalte sind leer
const minifyHtml = (html) =>
  html
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    .replace(/^\s+/gm, "")
    .replace(/\n{2,}/g, "\n");

// Sichtbare Texte und übersetzbare Attribute einer Seite
const texts = (html) => {
  const s = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, "");
  const out = new Set();
  for (const [, v] of s.matchAll(/>([^<]+)</g)) {
    const text = v.trim();
    if (/\p{L}{2,}/u.test(text)) out.add(text);
  }
  for (const [, v] of s.matchAll(/\s(?:alt|aria-label|placeholder|content|title)="([^"]*)"/g)) {
    if (/\p{L}{3,}/u.test(v)) out.add(v.trim());
  }
  return out;
};

// Übersetzt die deutsche Seite und legt sie eine Ebene tiefer (en/) ab
const translate = (html, pairs, same, lang) => {
  const missing = pairs.filter(([de]) => !html.includes(de)).map(([de]) => de);
  if (missing.length) {
    throw new Error(`Übersetzung ${lang}: diese deutschen Texte gibt es in index.html nicht mehr:\n  - ${missing.join("\n  - ")}`);
  }
  let out = html;
  for (const [de, tr] of [...pairs].sort((a, b) => b[0].length - a[0].length)) out = out.split(de).join(tr);

  const deTexts = texts(html);
  const leftover = [...texts(out)].filter((v) => deTexts.has(v) && !same.includes(v));
  if (leftover.length) {
    throw new Error(`Übersetzung ${lang}: noch nicht übersetzt:\n  - ${leftover.join("\n  - ")}`);
  }

  // relative Pfade eine Ebene hoch, externe Links, Anker und ./ bleiben
  return out
    .replace(/\s(src|href|poster|data-src)="(?!https?:|mailto:|#|\.\.?\/|data:)([^"]+)"/g, ' $1="../$2"')
    .replace(/\ssrcset="([^"]+)"/g, (_, set) => ` srcset="${set.replace(/(^|,\s*)(?!https?:|\.\.?\/)([^\s,]+)/g, "$1../$2")}"`)
    .replace(/url\("fonts\//g, 'url("../fonts/');
};

await rm(OUT, { recursive: true, force: true });
await mkdir(`${OUT}/en`, { recursive: true });

const hasFont = await exists(FONT);

// Ohne Schriftdatei die @font-face-Regel weglassen, sonst lädt der Browser ins Leere (404)
let cssSource = await readFile("styles.css", "utf8");
if (!hasFont) cssSource = cssSource.replace(/@font-face\s*\{[^}]*\}/, "");
const css = (await transform(cssSource, { loader: "css", minify: true, target: ["chrome100", "safari15", "firefox100"] })).code;
const js = (await transform(await readFile("main.js", "utf8"), { loader: "js", minify: true, target: ["es2020"] })).code;

const cssFile = `styles.${hash(css)}.css`;
const jsFile = `main.${hash(js)}.js`;
await writeFile(`${OUT}/${cssFile}`, css);
await writeFile(`${OUT}/${jsFile}`, js);

const preload = hasFont ? `<link rel="preload" href="${FONT}" as="font" type="font/woff2" crossorigin>` : "";

// Startseite (neues Design) kommt aus vorschau-neu/. Die englische Fassung baut vorschau-neu/mk-en.mjs.
// Die alte index.html, styles.css und main.js bleiben nur noch für Impressum, Datenschutz und 404 (styles.css).
execFileSync(process.execPath, ["mk-en.mjs"], { cwd: "vorschau-neu", stdio: "inherit" });
const NEU = "vorschau-neu";
const neuCss = (await transform(await readFile(`${NEU}/neu.css`, "utf8"), { loader: "css", minify: true, target: ["chrome100", "safari15", "firefox100"] })).code;
const neuJs = (await transform(await readFile(`${NEU}/neu.js`, "utf8"), { loader: "js", minify: true, target: ["es2020"] })).code;
const neuJsFile = `neu.${hash(neuJs)}.js`;
await writeFile(`${OUT}/${neuJsFile}`, neuJs);
const meta = (lang) => {
  const de = lang === "de";
  const url = de ? `${SITE}/` : `${SITE}/en/`;
  const desc = de
    ? "GenZ Dev aus München: Websites, Apps für iOS und Android und KI-Automatisierung. Schriftlicher Festpreis, ein fester Ansprechpartner."
    : "GenZ Dev from Munich: websites, iOS and Android apps and AI automation. Fixed price in writing, one personal contact.";
  return `<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="de" href="${SITE}/">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GenZ Dev">
<meta property="og:locale" content="${de ? "de_DE" : "en_US"}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${de ? "GenZ Dev – Websites, Apps und KI aus München" : "GenZ Dev – Websites, apps and AI from Munich"}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}/assets/og-image${de ? "" : "-en"}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`;
};
const page = (html, lang, up) =>
  html
    .replace('<meta name="robots" content="noindex">\n', "")
    .replace(/<title>(Vorschau|Preview) · /, "<title>")
    .replace("</title>\n", `</title>\n${meta(lang)}`)
    .replace(`<link rel="stylesheet" href="${up}neu.css">`, `<style>${neuCss}</style>`)
    .replace(`src="${up}neu.js"`, `src="${up}${neuJsFile}"`)
    .replace(/url\(fonts\//g, `url(${up}fonts/`)
    .replace(/"\.\.\/\.\.\/media\//g, '"../assets/')
    .replace(/"\.\.\/\.\.\//g, '"../')
    .replace(lang === "de" ? /"\.\.\/(?=favicon|impressum|datenschutz|stayincontact)/g : /^$/, '"');
await writeFile(`${OUT}/index.html`, minifyHtml(page(await readFile(`${NEU}/index.html`, "utf8"), "de", "")));
await writeFile(`${OUT}/en/index.html`, minifyHtml(page(await readFile(`${NEU}/en/index.html`, "utf8"), "en", "../")));
for (const dir of ["img", "fonts", "media"]) await cp(`${NEU}/${dir}`, `${OUT}/${dir}`, { recursive: true });
void enPairs; void enSame; void translate; // alte Übersetzung der früheren Startseite, nicht mehr benutzt

for (const page of ["impressum.html", "datenschutz.html", "stayincontact-datenschutz.html", "stayincontact-privacy.html"]) {
  const html = (await readFile(page, "utf8")).replace('href="styles.css"', `href="${cssFile}"`);
  await writeFile(`${OUT}/${page}`, minifyHtml(preload ? html.replace("<link rel=\"stylesheet\"", `${preload}<link rel="stylesheet"`) : html));
}

// 404-Seite: der Server liefert sie unter jeder Adresse aus, daher Pfade ab /
const notFound = (await readFile("404.html", "utf8")).replace('href="styles.css"', `href="/${cssFile}"`);
await writeFile(`${OUT}/404.html`, minifyHtml(preload ? notFound.replace("<link rel=\"stylesheet\"", preload.replace(`href="${FONT}"`, `href="/${FONT}"`) + "<link rel=\"stylesheet\"") : notFound));

await cp("assets", `${OUT}/assets`, { recursive: true });
await cp("media", `${OUT}/assets`, { recursive: true }); // Web-Videos und Vorschaubilder (npm run video)
await cp("favicon.svg", `${OUT}/favicon.svg`);
await cp(".htaccess", `${OUT}/.htaccess`); // Apache (z. B. Hostinger)
await cp("_headers", `${OUT}/_headers`); // Cloudflare
await writeFile(`${OUT}/.assetsignore`, ".htaccess\n"); // Cloudflare soll die Apache-Datei nicht ausliefern
await cp("googlec6613e0d40a72d6a.html", `${OUT}/googlec6613e0d40a72d6a.html`); // Bestätigung für die Google Search Console, nicht löschen
if (hasFont) await cp("fonts", `${OUT}/fonts`, { recursive: true });

// Porträt: aus images/portrait.jpg werden kleine WebP-Dateien in passenden Größen
// (ohne Metadaten), damit das Foto auch mobil schnell lädt
for (const size of [112, 320, 640, 960]) {
  await sharp("images/portrait.jpg").resize(size, size, { fit: "cover" }).webp({ quality: 80 }).toFile(`${OUT}/assets/portrait-${size}.webp`);
}

// Projektbilder: App-Screenshots (Hochformat)
for (const name of ["stayincontact-start", "stayincontact-detail"]) {
  for (const w of [240, 480]) {
    await sharp(`images/${name}.png`).resize({ width: w }).webp({ quality: 82 }).toFile(`${OUT}/assets/${name}-${w}.webp`);
  }
}

// Gerätebilder im Kopfbereich (durchsichtige Bildschirme bleiben erhalten)
for (const [name, sizes] of [["laptop", [900, 1774]], ["iphone", [240, 480]]]) {
  for (const w of sizes) {
    await sharp(`images/${name}.png`).resize({ width: w }).webp({ quality: 85, alphaQuality: 90 }).toFile(`${OUT}/assets/${name}-${w}.webp`);
  }
}

// Vorschaubilder fürs Teilen (LinkedIn, WhatsApp, …)
const logoSvg = await readFile("assets/logo-mark.svg", "utf8");
const fontFiles = hasFont ? [FONT] : [];
const host = new URL(SITE).host;
const ogImages = {
  "og-image.png": { lines: ["Apps und KI, die Ihrem", "Geschäft Arbeit abnehmen."], subtitle: "App-Entwicklung · KI-Beratung · Webseiten · München" },
  "og-image-en.png": { lines: ["Apps and AI that take", "work off your plate."], subtitle: "App development · AI consulting · Websites · Munich" },
};
for (const [file, text] of Object.entries(ogImages)) {
  const svg = ogSvg({ logoSvg, url: host, ...text });
  const png = new Resvg(svg, { font: { loadSystemFonts: true, fontFiles, defaultFontFamily: "Segoe UI" } }).render().asPng();
  await writeFile(`${OUT}/assets/${file}`, png);
}

// Für Suchmaschinen: beide Sprachen, mit Verweis auf die jeweils andere
const today = new Date().toISOString().slice(0, 10);
const alt = `<xhtml:link rel="alternate" hreflang="de" href="${SITE}/"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/>`;
await writeFile(`${OUT}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${SITE}/</loc><lastmod>${today}</lastmod>${alt}</url>
<url><loc>${SITE}/en/</loc><lastmod>${today}</lastmod>${alt}</url>
</urlset>
`);
await writeFile(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// Hinweis auf Platzhalter, die vor dem Livegang ersetzt werden müssen
const warnings = [];
for (const page of ["index.html", "en/index.html", "impressum.html", "datenschutz.html", "stayincontact-datenschutz.html", "stayincontact-privacy.html"]) {
  // nur sichtbarer Text; Platzhalter sind Wortgruppen in eckigen Klammern, z. B. [Name des Hosters]
  const html = (await readFile(`${OUT}/${page}`, "utf8")).replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, "");
  for (const [, v] of html.matchAll(/\[([^\]<>"]*\s[^\]<>"]*)\]/g)) warnings.push(`${page}: [${v}]`);
  if (html.includes('href="https://www.linkedin.com/"')) warnings.push(`${page}: LinkedIn-Link zeigt noch nicht auf dein Profil`);
}
for (const p of PLACEHOLDERS) warnings.push(`überall: ${p}`);

console.log(`dist/ fertig · DE + EN · ${cssFile} · ${jsFile}${hasFont ? " · Schrift vorgeladen" : " · ohne Schriftdatei (Systemschrift)"}`);
if (warnings.length) console.log(`\nVor dem Livegang noch offen (${warnings.length}):\n  - ${[...new Set(warnings)].join("\n  - ")}`);
