import { HadithBookMeta, HadithEntry, HadithSectionMeta } from '../data/hadithData';

const CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
const CACHE_PREFIX = 'alnoor_hadith_v1_';
const TIMEOUT_MS = 12000;

const sectionsCache = new Map<string, HadithSectionMeta[]>();
const chapterCache = new Map<string, HadithEntry[]>();

function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, value: T): void {
  try {
    const serialized = JSON.stringify(value);
    if (serialized.length < 300_000) {
      localStorage.setItem(CACHE_PREFIX + key, serialized);
    }
  } catch {
    // Ignore quota errors cleanly
  }
}

async function fetchJsonWithTimeout(url: string): Promise<any> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Unable to fetch Hadith data (${res.status}).`);
    }
    return await res.json();
  } finally {
    clearTimeout(id);
  }
}

/**
 * Fetches lightweight metadata list of all chapters/sections in a Hadith book.
 * Example: https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-bukhari/info.json
 */
export async function fetchHadithBookSections(
  book: HadithBookMeta
): Promise<HadithSectionMeta[]> {
  const cacheKey = `sections_${book.id}`;
  const mem = sectionsCache.get(cacheKey) || readCache<HadithSectionMeta[]>(cacheKey);
  if (mem && mem.length > 0) {
    sectionsCache.set(cacheKey, mem);
    return mem;
  }

  // Fallback for Nawawi 40 which is small enough to load directly as one chapter
  if (book.id === 'nawawi') {
    const single: HadithSectionMeta[] = [
      { number: '1', name: 'All 42 Prophetic Traditions', hadithFirst: 1, hadithLast: 42 },
    ];
    sectionsCache.set(cacheKey, single);
    return single;
  }

  try {
    const info = await fetchJsonWithTimeout(`${CDN_BASE}/${book.engEdition}/info.json`);
    const meta = info?.metadata;
    const sectionsObj: Record<string, string> = meta?.sections || {};
    const detailsObj: Record<string, { hadithnumber_first?: number; hadithnumber_last?: number }> =
      meta?.section_details || {};

    const list: HadithSectionMeta[] = Object.entries(sectionsObj)
      .filter(([num, name]) => num !== '0' && name && name.trim().length > 0)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([num, name]) => ({
        number: num,
        name: name.trim(),
        hadithFirst: detailsObj[num]?.hadithnumber_first,
        hadithLast: detailsObj[num]?.hadithnumber_last,
      }));

    if (list.length > 0) {
      sectionsCache.set(cacheKey, list);
      writeCache(cacheKey, list);
      return list;
    }
  } catch {
    // Fallback to querying section 1..15 manually via alternative info URL
  }

  // Secondary fallback URL for metadata from the main info.json
  const infoAll = await fetchJsonWithTimeout(
    'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/info.json'
  );
  const bookInfo = infoAll?.[book.id];
  const meta = bookInfo?.metadata;
  const sectionsObj: Record<string, string> = meta?.sections || {};
  const detailsObj: Record<string, { hadithnumber_first?: number; hadithnumber_last?: number }> =
    meta?.section_details || {};

  const list: HadithSectionMeta[] = Object.entries(sectionsObj)
    .filter(([num, name]) => num !== '0' && name && name.trim().length > 0)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([num, name]) => ({
      number: num,
      name: name.trim(),
      hadithFirst: detailsObj[num]?.hadithnumber_first,
      hadithLast: detailsObj[num]?.hadithnumber_last,
    }));

  if (list.length > 0) {
    sectionsCache.set(cacheKey, list);
    writeCache(cacheKey, list);
  }
  return list;
}

/**
 * Fetches Arabic + English Hadiths for a single chapter/section on demand.
 */
export async function fetchHadithChapter(
  book: HadithBookMeta,
  sectionNumber: string
): Promise<HadithEntry[]> {
  const cacheKey = `ch_${book.id}_${sectionNumber}`;
  const mem = chapterCache.get(cacheKey) || readCache<HadithEntry[]>(cacheKey);
  if (mem && mem.length > 0) {
    chapterCache.set(cacheKey, mem);
    return mem;
  }

  const engUrl =
    book.id === 'nawawi'
      ? `${CDN_BASE}/${book.engEdition}.json`
      : `${CDN_BASE}/${book.engEdition}/sections/${sectionNumber}.json`;
  const araUrl =
    book.id === 'nawawi'
      ? `${CDN_BASE}/${book.araEdition}.json`
      : `${CDN_BASE}/${book.araEdition}/sections/${sectionNumber}.json`;
  const urdUrl =
    book.urdEdition
      ? book.id === 'nawawi'
        ? `${CDN_BASE}/${book.urdEdition}.json`
        : `${CDN_BASE}/${book.urdEdition}/sections/${sectionNumber}.json`
      : null;

  const [engData, araData, urdData] = await Promise.all([
    fetchJsonWithTimeout(engUrl),
    fetchJsonWithTimeout(araUrl).catch(() => null),
    urdUrl ? fetchJsonWithTimeout(urdUrl).catch(() => null) : Promise.resolve(null),
  ]);

  const engHadiths: any[] = engData?.hadiths || [];
  const araMap = new Map<number, any>();
  if (araData?.hadiths && Array.isArray(araData.hadiths)) {
    for (const h of araData.hadiths) {
      araMap.set(Number(h.hadithnumber), h);
    }
  }
  const urdMap = new Map<number, any>();
  if (urdData?.hadiths && Array.isArray(urdData.hadiths)) {
    for (const h of urdData.hadiths) {
      urdMap.set(Number(h.hadithnumber), h);
    }
  }

  const entries: HadithEntry[] = engHadiths
    .filter(
      (h) =>
        h &&
        (h.text ||
          araMap.get(Number(h.hadithnumber))?.text ||
          urdMap.get(Number(h.hadithnumber))?.text)
    )
    .map((h) => {
      const num = Number(h.hadithnumber);
      const araMatch = araMap.get(num);
      const urdMatch = urdMap.get(num);
      return {
        hadithNumber: num,
        arabicNumber: h.arabicnumber ? Number(h.arabicnumber) : undefined,
        arabicText: araMatch?.text || '',
        englishText: h.text || '',
        urduText: urdMatch?.text || '',
        grades: Array.isArray(h.grades) ? h.grades : [],
        section: sectionNumber,
      };
    });

  chapterCache.set(cacheKey, entries);
  writeCache(cacheKey, entries);
  return entries;
}
