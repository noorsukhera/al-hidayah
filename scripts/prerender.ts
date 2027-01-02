// Prerender top routes at build time (SEO stage 2).
// Runs after `vite build`: reads dist/index.html, and for each route writes
// dist/<route>.html with that route's real title/meta/canonical/OG/JSON-LD
// (from the same buildSeoForRoute the SPA uses) plus a noscript summary.
// Vercel cleanUrls serves /surah/36-ya-sin from dist/surah/36-ya-sin.html;
// the SPA then boots normally and applySeoPayload sets identical values.
// No new dependencies: tsx is already a devDependency.
import fs from 'node:fs';
import path from 'node:path';
import { buildSeoForRoute } from '../src/seo/seoManager';
import {
  INITIAL_ROUTE_STATE,
  getAbsoluteUrl,
  routeToPath,
  type RouteState,
} from '../src/seo/routes';

const DIST = path.resolve(process.cwd(), 'dist');
const TEMPLATE = path.join(DIST, 'index.html');
const OG_IMAGE = getAbsoluteUrl('/og-image.jpg');

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function replaceMeta(html: string, attr: 'name' | 'property', key: string, value: string): string {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`, 'i');
  if (re.test(html)) return html.replace(re, (_m, a, b) => `${a}${esc(value)}${b}`);
  const re2 = new RegExp(`(<meta\\s+${attr}="${key}"[^>]*?content=")[^"]*(")`, 'is');
  if (re2.test(html)) return html.replace(re2, (_m, a, b) => `${a}${esc(value)}${b}`);
  return html.replace('</head>', `    <meta ${attr}="${key}" content="${esc(value)}" />\n  </head>`);
}

const NAV = [
  ['/surah/36-ya-sin', 'Surah Yaseen'], ['/surah/67-al-mulk', 'Surah Al-Mulk'],
  ['/surah/18-al-kahf', 'Surah Al-Kahf'], ['/surah/55-ar-rahman', 'Surah Ar-Rahman'],
  ['/surah/2-al-baqarah', 'Surah Al-Baqarah'], ['/99-names', '99 Names of Allah'],
  ['/duas', 'Masnoon Duas'], ['/prayer-times', 'Prayer Times'],
  ['/audio', 'Quran MP3 Audio'], ['/hadith/books', 'Hadith Books'],
].map(([href, label]) => `<a href="${href}">${label}</a>`).join(' | ');

function renderRoute(template: string, state: RouteState): { route: string; html: string } {
  const seo = buildSeoForRoute(state);
  const route = routeToPath(state);
  const canonical = getAbsoluteUrl(seo.canonicalPath);
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${esc(seo.title)}</title>`);
  html = replaceMeta(html, 'name', 'description', seo.description);
  html = replaceMeta(html, 'name', 'keywords', seo.keywords);
  html = replaceMeta(html, 'name', 'robots', seo.robots);
  html = html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/is, (_m, a, b) => `${a}${canonical}${b}`);
  html = replaceMeta(html, 'property', 'og:type', seo.ogType);
  html = replaceMeta(html, 'property', 'og:title', seo.title);
  html = replaceMeta(html, 'property', 'og:description', seo.description);
  html = replaceMeta(html, 'property', 'og:url', canonical);
  html = replaceMeta(html, 'property', 'og:image', OG_IMAGE);
  html = replaceMeta(html, 'name', 'twitter:title', seo.title);
  html = replaceMeta(html, 'name', 'twitter:description', seo.description);
  html = replaceMeta(html, 'name', 'twitter:image', OG_IMAGE);
  const jsonLd = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
  html = html.replace(
    /(<script id="alhidayah-jsonld" type="application\/ld\+json">)[\s\S]*?(<\/script>)/i,
    (_m, a, b) => `${a}${jsonLd}${b}`,
  );
  const heading = seo.title.split('|')[0].trim();
  html = html.replace(
    /<noscript>\s*<h1>[\s\S]*?<\/noscript>/i,
    `<noscript>\n      <h1>${esc(heading)}</h1>\n      <p>${esc(seo.description)}</p>\n      <nav>${NAV}</nav>\n    </noscript>`,
  );
  return { route, html };
}

const base = INITIAL_ROUTE_STATE;
const states: RouteState[] = [
  { ...base, activeView: 'juz' },
  { ...base, activeView: 'topics' },
  { ...base, activeView: 'hadith', hadithTab: 'problems' },
  { ...base, activeView: 'hadith', hadithTab: 'books' },
  { ...base, activeView: 'essentials', essentialsTab: 'names' },
  { ...base, activeView: 'essentials', essentialsTab: 'duas' },
  { ...base, activeView: 'essentials', essentialsTab: 'duas', duaId: 'dua-qunoot' },
  { ...base, activeView: 'essentials', essentialsTab: 'duas', duaId: 'ayat-ul-kursi' },
  { ...base, activeView: 'essentials', essentialsTab: 'tasbih' },
  { ...base, activeView: 'prayer' },
  { ...base, activeView: 'calendar', calendarTab: 'calendar' },
  { ...base, activeView: 'calendar', calendarTab: 'khatam' },
  { ...base, activeView: 'calendar', calendarTab: 'tracker' },
  { ...base, activeView: 'audio' },
  ...(['zakat', 'ushr', 'fitrana', 'mirath', 'fidya'] as const).map(
    (calcTab): RouteState => ({ ...base, activeView: 'calculators', calcTab }),
  ),
  ...(['qaida', 'tajweed', 'words', 'tafsir'] as const).map(
    (learnTab): RouteState => ({ ...base, activeView: 'learn', learnTab }),
  ),
  // Most-searched surahs (extend this list to all 114 when verified live)
  ...[1, 2, 3, 18, 19, 32, 36, 37, 44, 48, 55, 56, 57, 59, 62, 64, 67, 73, 78, 87, 94, 97, 103, 108, 109, 110, 112, 113, 114].map(
    (readerTarget): RouteState => ({ ...base, activeView: 'reader', readerMode: 'surah', readerTarget }),
  ),
];

if (!fs.existsSync(TEMPLATE)) {
  console.error('[prerender] dist/index.html not found; run vite build first.');
  process.exit(1);
}
const template = fs.readFileSync(TEMPLATE, 'utf8');
let written = 0;
for (const state of states) {
  try {
    const { route, html } = renderRoute(template, state);
    const out = path.join(DIST, `${route.replace(/^\//, '')}.html`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
    written++;
  } catch (err) {
    console.error(`[prerender] skipped ${routeToPath(state)}:`, err);
  }
}
console.log(`[prerender] wrote ${written}/${states.length} route pages`);
if (written === 0) process.exit(1);
