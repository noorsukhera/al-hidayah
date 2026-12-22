import { AyahData, SearchMatch, TopicReference } from '../types';
import { getSurahMeta } from '../data/quranMeta';

const API_BASE = 'https://api.alquran.cloud/v1';
const CACHE_PREFIX = 'alnoor_api_v1_';
const REQUEST_TIMEOUT_MS = 12000;

// In-memory cache to avoid redundant API requests across views
const surahCache = new Map<string, AyahData[]>();
const juzCache = new Map<string, AyahData[]>();
const ayahCache = new Map<string, AyahData>();

function readLocalCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeLocalCache<T>(key: string, value: T): void {
  try {
    const serialized = JSON.stringify(value);
    // Keep individual cached entries under 300KB to respect browser storage limits
    if (serialized.length < 300_000) {
      localStorage.setItem(CACHE_PREFIX + key, serialized);
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}

async function fetchWithTimeout(url: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

interface ApiAyahRaw {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  page: number;
  surah?: {
    number: number;
    name: string;
    englishName: string;
  };
}

interface ApiEditionRaw {
  identifier: string;
  ayahs: ApiAyahRaw[];
}

export async function fetchSurahAyahs(
  surahNumber: number,
  englishEdition = 'en.sahih',
  urduEdition = 'ur.jalandhry'
): Promise<AyahData[]> {
  const key = `s_${surahNumber}_${englishEdition}_${urduEdition}`;
  const cached = surahCache.get(key) || readLocalCache<AyahData[]>(key);
  if (cached) {
    surahCache.set(key, cached);
    return cached;
  }

  const editions = ['quran-uthmani', englishEdition, urduEdition].join(',');
  const response = await fetchWithTimeout(`${API_BASE}/surah/${surahNumber}/editions/${editions}`);
  if (!response.ok) {
    throw new Error(`Unable to load Surah ${surahNumber}. Please check your internet connection.`);
  }

  const json = await response.json();
  if (!json.data || !Array.isArray(json.data) || json.data.length === 0) {
    throw new Error('Unexpected response format while loading Surah.');
  }

  const sets: ApiEditionRaw[] = json.data;
  const arabicSet = sets[0];
  const englishSet = sets[1];
  const urduSet = sets[2];
  const meta = getSurahMeta(surahNumber);

  const ayahs: AyahData[] = arabicSet.ayahs.map((raw, idx) => {
    let arabicText = raw.text;
    if (surahNumber !== 1 && surahNumber !== 9 && raw.numberInSurah === 1) {
      const stripped = arabicText
        .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, '')
        .replace(/^بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\s*/, '');
      if (stripped.length > 0) arabicText = stripped;
    }

    return {
      number: raw.number,
      numberInSurah: raw.numberInSurah,
      surahNumber,
      surahEnglishName: meta.englishName,
      surahArabicName: meta.name,
      juz: raw.juz,
      page: raw.page,
      arabic: arabicText,
      englishTranslation: englishSet?.ayahs[idx]?.text ?? '',
      urduTranslation: urduSet?.ayahs[idx]?.text ?? '',
    };
  });

  surahCache.set(key, ayahs);
  writeLocalCache(key, ayahs);
  return ayahs;
}

export async function fetchJuzAyahs(
  juzNumber: number,
  englishEdition = 'en.sahih',
  urduEdition = 'ur.jalandhry'
): Promise<AyahData[]> {
  const key = `j_${juzNumber}_${englishEdition}_${urduEdition}`;
  const cached = juzCache.get(key);
  if (cached) return cached;

  const [arRes, enRes, urRes] = await Promise.all([
    fetchWithTimeout(`${API_BASE}/juz/${juzNumber}/quran-uthmani`),
    fetchWithTimeout(`${API_BASE}/juz/${juzNumber}/${englishEdition}`),
    fetchWithTimeout(`${API_BASE}/juz/${juzNumber}/${urduEdition}`),
  ]);

  if (!arRes.ok) {
    throw new Error(`Unable to load Juz ${juzNumber}. Please check your connection.`);
  }

  const [arJson, enJson, urJson] = await Promise.all([
    arRes.json(),
    enRes.ok ? enRes.json() : Promise.resolve({ data: { ayahs: [] } }),
    urRes.ok ? urRes.json() : Promise.resolve({ data: { ayahs: [] } }),
  ]);

  const arabicAyahs: ApiAyahRaw[] = arJson.data?.ayahs || [];
  const englishAyahs: ApiAyahRaw[] = enJson.data?.ayahs || [];
  const urduAyahs: ApiAyahRaw[] = urJson.data?.ayahs || [];

  const ayahs: AyahData[] = arabicAyahs.map((raw, idx) => {
    const sNum = raw.surah?.number ?? 1;
    const meta = getSurahMeta(sNum);
    let arabicText = raw.text;
    if (sNum !== 1 && sNum !== 9 && raw.numberInSurah === 1) {
      const stripped = arabicText
        .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, '')
        .replace(/^بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\s*/, '');
      if (stripped.length > 0) arabicText = stripped;
    }

    return {
      number: raw.number,
      numberInSurah: raw.numberInSurah,
      surahNumber: sNum,
      surahEnglishName: raw.surah?.englishName ?? meta.englishName,
      surahArabicName: raw.surah?.name ?? meta.name,
      juz: raw.juz,
      page: raw.page,
      arabic: arabicText,
      englishTranslation: englishAyahs[idx]?.text ?? '',
      urduTranslation: urduAyahs[idx]?.text ?? '',
    };
  });

  juzCache.set(key, ayahs);
  return ayahs;
}

export async function fetchSingleAyah(
  surah: number,
  ayahInSurah: number,
  englishEdition = 'en.sahih',
  urduEdition = 'ur.jalandhry'
): Promise<AyahData> {
  const key = `a_${surah}_${ayahInSurah}_${englishEdition}_${urduEdition}`;
  const cached = ayahCache.get(key) || readLocalCache<AyahData>(key);
  if (cached) {
    ayahCache.set(key, cached);
    return cached;
  }

  const editions = ['quran-uthmani', englishEdition, urduEdition].join(',');
  const response = await fetchWithTimeout(`${API_BASE}/ayah/${surah}:${ayahInSurah}/editions/${editions}`);
  if (!response.ok) {
    throw new Error(`Unable to load ${surah}:${ayahInSurah}.`);
  }

  const json = await response.json();
  const sets = json.data;
  const ar = sets[0];
  const en = sets[1];
  const ur = sets[2];
  const meta = getSurahMeta(surah);

  const item: AyahData = {
    number: ar.number,
    numberInSurah: ar.numberInSurah,
    surahNumber: surah,
    surahEnglishName: meta.englishName,
    surahArabicName: meta.name,
    juz: ar.juz,
    page: ar.page,
    arabic: ar.text,
    englishTranslation: en?.text ?? '',
    urduTranslation: ur?.text ?? '',
  };

  ayahCache.set(key, item);
  writeLocalCache(key, item);
  return item;
}

export async function fetchTopicVerses(
  references: TopicReference[],
  englishEdition = 'en.sahih',
  urduEdition = 'ur.jalandhry'
): Promise<AyahData[]> {
  const expanded: Array<{ surah: number; ayah: number }> = [];
  for (const ref of references) {
    const end = ref.endAyah ?? ref.ayah;
    for (let a = ref.ayah; a <= end; a++) {
      expanded.push({ surah: ref.surah, ayah: a });
    }
  }

  const results = await Promise.all(
    expanded.map(({ surah, ayah }) =>
      fetchSingleAyah(surah, ayah, englishEdition, urduEdition).catch(() => null)
    )
  );

  return results.filter((item): item is AyahData => item !== null);
}

export async function searchQuranVerses(
  query: string,
  englishEdition = 'en.sahih'
): Promise<{ count: number; matches: SearchMatch[] }> {
  const clean = query.trim();
  if (clean.length < 2) return { count: 0, matches: [] };

  const encoded = encodeURIComponent(clean);
  const response = await fetchWithTimeout(`${API_BASE}/search/${encoded}/all/${englishEdition}`, 10000);
  if (!response.ok) {
    return { count: 0, matches: [] };
  }

  const json = await response.json();
  const data = json.data;
  if (!data || !Array.isArray(data.matches)) {
    return { count: 0, matches: [] };
  }

  const matches: SearchMatch[] = data.matches.slice(0, 30).map((m: any) => {
    const meta = getSurahMeta(m.surah?.number ?? 1);
    return {
      globalAyahNumber: m.number,
      surahNumber: m.surah?.number ?? 1,
      surahEnglishName: m.surah?.englishName ?? meta.englishName,
      surahArabicName: m.surah?.name ?? meta.name,
      ayahNumberInSurah: m.numberInSurah,
      text: m.text,
    };
  });

  return { count: data.count ?? matches.length, matches };
}
