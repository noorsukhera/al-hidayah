import fs from 'node:fs';
import path from 'node:path';
import { JUZ_LIST, SURAHS } from '../src/data/quranMeta';
import { ISLAMIC_TOPICS } from '../src/data/islamicTopics';
import { HADITH_BOOKS, HADITH_PROBLEM_SOLUTIONS } from '../src/data/hadithData';
import { MASNOON_DUAS, NAMES_OF_ALLAH } from '../src/data/dailyEssentials';
import {
  DEFAULT_SITE_URL,
  getAllahNamePath,
  getCalculatorPath,
  getDuaPath,
  getHadithBookPath,
  getHadithProblemPath,
  getJuzPath,
  getLearnPath,
  getLegalPath,
  getSurahPath,
  getTopicPath,
} from '../src/seo/routes';

const SITE_URL = (process.env.VITE_SITE_URL || process.env.APP_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
const TODAY = new Date().toISOString().slice(0, 10);

interface SitemapEntry {
  loc: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

const entries: SitemapEntry[] = [
  // Core hub routes
  { loc: '/', changefreq: 'daily', priority: '1.0' },
  { loc: '/juz', changefreq: 'weekly', priority: '0.9' },
  { loc: '/topics', changefreq: 'weekly', priority: '0.9' },
  { loc: '/hadith/problems', changefreq: 'weekly', priority: '0.95' },
  { loc: '/hadith/books', changefreq: 'weekly', priority: '0.95' },
  { loc: '/99-names', changefreq: 'weekly', priority: '0.9' },
  { loc: '/duas', changefreq: 'weekly', priority: '0.9' },
  { loc: '/tasbih', changefreq: 'monthly', priority: '0.75' },
  { loc: '/prayer-times', changefreq: 'daily', priority: '0.9' },
  { loc: '/calendar', changefreq: 'daily', priority: '0.85' },
  { loc: '/khatam-planner', changefreq: 'weekly', priority: '0.8' },
  { loc: '/worship-tracker', changefreq: 'weekly', priority: '0.8' },
  { loc: '/audio', changefreq: 'weekly', priority: '0.9' },
];

// Calculators
for (const tab of ['ushr', 'zakat', 'fitrana', 'mirath', 'fidya'] as const) {
  entries.push({ loc: getCalculatorPath(tab), changefreq: 'monthly', priority: '0.85' });
}

// Learn Quran Academy
for (const tab of ['qaida', 'tajweed', 'words', 'tafsir'] as const) {
  entries.push({ loc: getLearnPath(tab), changefreq: 'monthly', priority: '0.85' });
}

// All 114 Surahs
for (const s of SURAHS) {
  entries.push({ loc: getSurahPath(s.number), changefreq: 'weekly', priority: '0.9' });
}

// All 30 Juz
for (const j of JUZ_LIST) {
  entries.push({ loc: getJuzPath(j.number), changefreq: 'weekly', priority: '0.8' });
}

// All Islamic Topics
for (const t of ISLAMIC_TOPICS) {
  entries.push({ loc: getTopicPath(t.id), changefreq: 'monthly', priority: '0.8' });
}

// All Hadith Problem Solutions
for (const p of HADITH_PROBLEM_SOLUTIONS) {
  entries.push({ loc: getHadithProblemPath(p.id), changefreq: 'monthly', priority: '0.85' });
}

// All 8 Hadith Books
for (const b of HADITH_BOOKS) {
  entries.push({ loc: getHadithBookPath(b.id), changefreq: 'weekly', priority: '0.85' });
}

// All 99 Names of Allah
for (const n of NAMES_OF_ALLAH) {
  entries.push({ loc: getAllahNamePath(n.number), changefreq: 'monthly', priority: '0.75' });
}

// All 28 Masnoon Duas
for (const d of MASNOON_DUAS) {
  entries.push({ loc: getDuaPath(d.id), changefreq: 'monthly', priority: '0.8' });
}

// AdSense Trust & Legal Pages
for (const legal of ['about', 'contact', 'privacy', 'terms', 'disclaimer', 'cookies', 'dmca'] as const) {
  entries.push({ loc: getLegalPath(legal), changefreq: 'monthly', priority: '0.7' });
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries.map(
    (e) =>
      `  <url>\n    <loc>${SITE_URL}${e.loc}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
  ),
  '</urlset>',
  '',
].join('\n');

const outPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
fs.writeFileSync(outPath, xml, 'utf-8');
console.log(`Generated sitemap.xml with ${entries.length} URLs at ${outPath}`);
