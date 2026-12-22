import { getSurahMeta } from '../data/quranMeta';
import { NAMES_OF_ALLAH, MASNOON_DUAS } from '../data/dailyEssentials';
import { HADITH_BOOKS, HADITH_PROBLEM_SOLUTIONS } from '../data/hadithData';
import { ISLAMIC_TOPICS } from '../data/islamicTopics';
import type { AppView, LegalPageId, ReaderMode } from '../types';
import type { EssentialsTab } from '../components/DailyEssentialsView';
import type { CalendarTrackerTab } from '../components/CalendarTrackerView';
import type { LearnTab } from '../components/LearnTafsirView';
import type { CalculatorTab } from '../components/CalculatorsView';

export const DEFAULT_SITE_URL =
  'https://ais-pre-j3iexcn4wijny3i663mt3k-1015258496005.asia-southeast1.run.app';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[’'`]/g, '')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface RouteState {
  activeView: AppView;
  readerMode: ReaderMode;
  readerTarget: number;
  scrollToAyah: number | null;
  topicId: string | null;
  hadithTab: 'solutions' | 'books';
  hadithProblemId: string | null;
  hadithBookId: string | null;
  hadithSectionNumber: string | null;
  hadithNumber: number | null;
  essentialsTab: EssentialsTab;
  nameNumber: number | null;
  duaId: string | null;
  calendarTab: CalendarTrackerTab;
  learnTab: LearnTab;
  calcTab: CalculatorTab;
  legalPage: LegalPageId;
}

export const INITIAL_ROUTE_STATE: RouteState = {
  activeView: 'quran',
  readerMode: 'surah',
  readerTarget: 1,
  scrollToAyah: null,
  topicId: null,
  hadithTab: 'solutions',
  hadithProblemId: null,
  hadithBookId: null,
  hadithSectionNumber: null,
  hadithNumber: null,
  essentialsTab: 'duas',
  nameNumber: null,
  duaId: null,
  calendarTab: 'tracker',
  learnTab: 'qaida',
  calcTab: 'ushr',
  legalPage: 'about',
};

const CALC_TABS = new Set<CalculatorTab>(['zakat', 'ushr', 'fitrana', 'mirath', 'fidya']);
const LEARN_TABS = new Set<LearnTab>(['qaida', 'tajweed', 'words', 'tafsir']);
const CAL_TABS = new Set<CalendarTrackerTab>(['calendar', 'khatam', 'tracker']);
const BOOK_IDS = new Set(HADITH_BOOKS.map((b) => b.id));
const PROBLEM_IDS = new Set(HADITH_PROBLEM_SOLUTIONS.map((p) => p.id));
const TOPIC_IDS = new Set(ISLAMIC_TOPICS.map((t) => t.id));
const DUA_IDS = new Set(MASNOON_DUAS.map((d) => d.id));

// ---------- Canonical Path Builders ----------

export function getSurahPath(surahNumber: number): string {
  const safeNum = Math.min(114, Math.max(1, Math.floor(surahNumber)));
  const meta = getSurahMeta(safeNum);
  return `/surah/${safeNum}-${slugify(meta.englishName)}`;
}

export function getAyahPath(surahNumber: number, ayahNumber: number): string {
  return `${getSurahPath(surahNumber)}/ayah/${Math.max(1, Math.floor(ayahNumber))}`;
}

export function getJuzPath(juzNumber: number): string {
  const safeNum = Math.min(30, Math.max(1, Math.floor(juzNumber)));
  return `/juz/${safeNum}`;
}

export function getTopicPath(topicId: string): string {
  return `/topics/${encodeURIComponent(topicId)}`;
}

export function getHadithProblemPath(problemId: string): string {
  return `/hadith/problem/${encodeURIComponent(problemId)}`;
}

export function getHadithBookPath(bookId: string): string {
  return `/hadith/book/${encodeURIComponent(bookId)}`;
}

export function getHadithChapterPath(bookId: string, sectionNumber: string): string {
  return `/hadith/book/${encodeURIComponent(bookId)}/chapter/${encodeURIComponent(sectionNumber)}`;
}

export function getHadithItemPath(bookId: string, hadithNumber: number): string {
  return `/hadith/book/${encodeURIComponent(bookId)}/hadith/${Math.max(1, Math.floor(hadithNumber))}`;
}

export function getAllahNamePath(nameNumber: number): string {
  const safeNum = Math.min(99, Math.max(1, Math.floor(nameNumber)));
  const item = NAMES_OF_ALLAH.find((n) => n.number === safeNum);
  const slug = item ? slugify(item.transliteration) : `name-${safeNum}`;
  return `/99-names/${safeNum}-${slug}`;
}

export function getDuaPath(duaId: string): string {
  return `/duas/${encodeURIComponent(duaId)}`;
}

export function getCalculatorPath(tab: CalculatorTab): string {
  return `/calculators/${tab}`;
}

export function getLearnPath(tab: LearnTab): string {
  return `/learn/${tab}`;
}

export function getCalendarPath(tab: CalendarTrackerTab): string {
  if (tab === 'calendar') return '/calendar';
  if (tab === 'khatam') return '/khatam-planner';
  return '/worship-tracker';
}

export function getLegalPath(page: LegalPageId): string {
  switch (page) {
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'privacy':
      return '/privacy-policy';
    case 'terms':
      return '/terms';
    case 'disclaimer':
      return '/disclaimer';
    case 'cookies':
      return '/cookie-policy';
    case 'dmca':
      return '/dmca';
  }
}

export function getEssentialsPath(tab: EssentialsTab): string {
  if (tab === 'names') return '/99-names';
  if (tab === 'tasbih') return '/tasbih';
  if (tab === 'zakat') return '/calculators/zakat';
  if (tab === 'prayer') return '/prayer-times';
  return '/duas';
}

export function routeToPath(state: RouteState): string {
  switch (state.activeView) {
    case 'quran':
      return '/';
    case 'reader':
      if (state.readerMode === 'juz') {
        return getJuzPath(state.readerTarget);
      }
      if (state.scrollToAyah && state.scrollToAyah > 1) {
        return getAyahPath(state.readerTarget, state.scrollToAyah);
      }
      return getSurahPath(state.readerTarget);
    case 'juz':
      return '/juz';
    case 'topics':
      return state.topicId ? getTopicPath(state.topicId) : '/topics';
    case 'hadith':
      if (state.hadithTab === 'books') {
        if (state.hadithBookId && BOOK_IDS.has(state.hadithBookId)) {
          if (state.hadithNumber && state.hadithNumber > 0) {
            return getHadithItemPath(state.hadithBookId, state.hadithNumber);
          }
          if (state.hadithSectionNumber) {
            return getHadithChapterPath(state.hadithBookId, state.hadithSectionNumber);
          }
          return getHadithBookPath(state.hadithBookId);
        }
        return '/hadith/books';
      }
      if (state.hadithProblemId && PROBLEM_IDS.has(state.hadithProblemId)) {
        return getHadithProblemPath(state.hadithProblemId);
      }
      return '/hadith/problems';
    case 'essentials':
      if (state.essentialsTab === 'names') {
        return state.nameNumber ? getAllahNamePath(state.nameNumber) : '/99-names';
      }
      if (state.essentialsTab === 'duas') {
        return state.duaId && DUA_IDS.has(state.duaId) ? getDuaPath(state.duaId) : '/duas';
      }
      return getEssentialsPath(state.essentialsTab);
    case 'calculators':
      return getCalculatorPath(state.calcTab);
    case 'prayer':
      return '/prayer-times';
    case 'calendar':
      return getCalendarPath(state.calendarTab);
    case 'learn':
      return getLearnPath(state.learnTab);
    case 'audio':
      return '/audio';
    case 'bookmarks':
      return '/bookmarks';
    case 'legal':
      return getLegalPath(state.legalPage);
    default:
      return '/';
  }
}

export function parsePathToRoute(rawPathname: string): RouteState {
  const path = rawPathname.replace(/\/+$/, '') || '/';
  const segments = path.split('/').filter(Boolean).map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });

  if (segments.length === 0 || (segments.length === 1 && segments[0] === 'quran')) {
    return { ...INITIAL_ROUTE_STATE, activeView: 'quran' };
  }

  const [first, second, third, fourth] = segments;

  // /surah/:number(-:slug)?(/ayah/:ayahNum)?  or /surah/2:255
  if (first === 'surah' && second) {
    const colonMatch = /^(\d{1,3}):(\d{1,3})$/.exec(second);
    if (colonMatch) {
      const sNum = Number(colonMatch[1]);
      const aNum = Number(colonMatch[2]);
      if (sNum >= 1 && sNum <= 114) {
        return {
          ...INITIAL_ROUTE_STATE,
          activeView: 'reader',
          readerMode: 'surah',
          readerTarget: sNum,
          scrollToAyah: aNum >= 1 ? aNum : null,
        };
      }
    }
    const numMatch = /^(\d{1,3})/.exec(second);
    if (numMatch) {
      const sNum = Number(numMatch[1]);
      if (sNum >= 1 && sNum <= 114) {
        const ayahNum = third === 'ayah' && fourth && /^\d+$/.test(fourth) ? Number(fourth) : null;
        return {
          ...INITIAL_ROUTE_STATE,
          activeView: 'reader',
          readerMode: 'surah',
          readerTarget: sNum,
          scrollToAyah: ayahNum && ayahNum >= 1 ? ayahNum : null,
        };
      }
    }
    return { ...INITIAL_ROUTE_STATE, activeView: 'quran' };
  }

  // /juz or /juz/:number
  if (first === 'juz') {
    if (second) {
      const jMatch = /^(\d{1,2})/.exec(second);
      const jNum = jMatch ? Number(jMatch[1]) : 0;
      if (jNum >= 1 && jNum <= 30) {
        return {
          ...INITIAL_ROUTE_STATE,
          activeView: 'reader',
          readerMode: 'juz',
          readerTarget: jNum,
          scrollToAyah: null,
        };
      }
    }
    return { ...INITIAL_ROUTE_STATE, activeView: 'juz' };
  }

  // /topics or /topics/:topicId
  if (first === 'topics') {
    if (second && TOPIC_IDS.has(second)) {
      return { ...INITIAL_ROUTE_STATE, activeView: 'topics', topicId: second };
    }
    return { ...INITIAL_ROUTE_STATE, activeView: 'topics', topicId: null };
  }

  // /hadith, /hadith/problems, /hadith/problem/:id, /hadith/books, /hadith/book/:id(/chapter/:sec|/hadith/:num)
  if (first === 'hadith') {
    if (second === 'problems') {
      return { ...INITIAL_ROUTE_STATE, activeView: 'hadith', hadithTab: 'solutions' };
    }
    if (second === 'problem' && third && PROBLEM_IDS.has(third)) {
      return {
        ...INITIAL_ROUTE_STATE,
        activeView: 'hadith',
        hadithTab: 'solutions',
        hadithProblemId: third,
      };
    }
    if (second === 'books') {
      return { ...INITIAL_ROUTE_STATE, activeView: 'hadith', hadithTab: 'books' };
    }
    if (second === 'book' && third && BOOK_IDS.has(third)) {
      if (fourth === 'chapter' && segments[4]) {
        return {
          ...INITIAL_ROUTE_STATE,
          activeView: 'hadith',
          hadithTab: 'books',
          hadithBookId: third,
          hadithSectionNumber: segments[4],
        };
      }
      if (fourth === 'hadith' && segments[4] && /^\d+$/.test(segments[4])) {
        return {
          ...INITIAL_ROUTE_STATE,
          activeView: 'hadith',
          hadithTab: 'books',
          hadithBookId: third,
          hadithNumber: Number(segments[4]),
        };
      }
      return {
        ...INITIAL_ROUTE_STATE,
        activeView: 'hadith',
        hadithTab: 'books',
        hadithBookId: third,
      };
    }
    return { ...INITIAL_ROUTE_STATE, activeView: 'hadith', hadithTab: 'solutions' };
  }

  // /99-names or /99-names/:number(-:slug)?
  if (first === '99-names' || first === 'asma-ul-husna') {
    let nameNum: number | null = null;
    if (second) {
      const m = /^(\d{1,2})/.exec(second);
      const parsed = m ? Number(m[1]) : 0;
      if (parsed >= 1 && parsed <= 99) {
        nameNum = parsed;
      }
    }
    return {
      ...INITIAL_ROUTE_STATE,
      activeView: 'essentials',
      essentialsTab: 'names',
      nameNumber: nameNum,
    };
  }

  // /duas or /duas/:duaId
  if (first === 'duas' || first === 'masnoon-duas') {
    return {
      ...INITIAL_ROUTE_STATE,
      activeView: 'essentials',
      essentialsTab: 'duas',
      duaId: second && DUA_IDS.has(second) ? second : null,
    };
  }

  // /tasbih
  if (first === 'tasbih') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'essentials', essentialsTab: 'tasbih' };
  }

  // /essentials alias
  if (first === 'essentials') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'essentials', essentialsTab: 'duas' };
  }

  // /calculators or /calculators/:tab
  if (first === 'calculators' || first === 'calculator') {
    const tab = second && CALC_TABS.has(second as CalculatorTab)
      ? (second as CalculatorTab)
      : 'ushr';
    return { ...INITIAL_ROUTE_STATE, activeView: 'calculators', calcTab: tab };
  }

  // Direct shortcut aliases for individual calculators
  if (CALC_TABS.has(first as CalculatorTab)) {
    return {
      ...INITIAL_ROUTE_STATE,
      activeView: 'calculators',
      calcTab: first as CalculatorTab,
    };
  }

  // /prayer-times
  if (first === 'prayer-times' || first === 'prayer' || first === 'salah') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'prayer' };
  }

  // /calendar, /khatam-planner, /worship-tracker
  if (first === 'calendar' || first === 'hijri-calendar') {
    const calTab =
      second && CAL_TABS.has(second as CalendarTrackerTab)
        ? (second as CalendarTrackerTab)
        : 'calendar';
    return { ...INITIAL_ROUTE_STATE, activeView: 'calendar', calendarTab: calTab };
  }
  if (first === 'khatam-planner' || first === 'khatam') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'calendar', calendarTab: 'khatam' };
  }
  if (first === 'worship-tracker' || first === 'tracker') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'calendar', calendarTab: 'tracker' };
  }

  // /learn or /learn/:tab
  if (first === 'learn' || first === 'academy') {
    const lTab = second && LEARN_TABS.has(second as LearnTab) ? (second as LearnTab) : 'qaida';
    return { ...INITIAL_ROUTE_STATE, activeView: 'learn', learnTab: lTab };
  }

  // /audio
  if (first === 'audio' || first === 'recitations' || first === 'qaris') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'audio' };
  }

  // /bookmarks
  if (first === 'bookmarks' || first === 'progress') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'bookmarks' };
  }

  // AdSense trust & legal pages
  if (first === 'about' || first === 'about-us') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'legal', legalPage: 'about' };
  }
  if (first === 'contact' || first === 'contact-us') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'legal', legalPage: 'contact' };
  }
  if (first === 'privacy-policy' || first === 'privacy') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'legal', legalPage: 'privacy' };
  }
  if (first === 'terms' || first === 'terms-of-service' || first === 'terms-and-conditions') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'legal', legalPage: 'terms' };
  }
  if (first === 'disclaimer') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'legal', legalPage: 'disclaimer' };
  }
  if (first === 'cookie-policy' || first === 'cookies') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'legal', legalPage: 'cookies' };
  }
  if (first === 'dmca' || first === 'copyright' || first === 'sources') {
    return { ...INITIAL_ROUTE_STATE, activeView: 'legal', legalPage: 'dmca' };
  }

  return { ...INITIAL_ROUTE_STATE, activeView: 'quran' };
}

export function getAbsoluteUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${cleanPath}`;
  }
  return `${DEFAULT_SITE_URL}${cleanPath}`;
}

export async function copyPermalink(path: string): Promise<boolean> {
  const fullUrl = getAbsoluteUrl(path);
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(fullUrl);
      return true;
    }
  } catch {
    // Clipboard unavailable
  }
  return false;
}
