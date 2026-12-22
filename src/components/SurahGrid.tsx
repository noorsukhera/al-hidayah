import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Calculator,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Headphones,
  HeartHandshake,
  Library,
  Loader2,
  Moon,
  Pause,
  Play,
  RotateCw,
  ScrollText,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  LastReadState,
  ReaderSettings,
  SearchMatch,
  SurahMeta,
} from '../types';
import { DAILY_VERSES, getQariById, QARIS, SURAHS } from '../data/quranMeta';
import { HADITH_PROBLEM_SOLUTIONS } from '../data/hadithData';
import { MASNOON_DUAS } from '../data/dailyEssentials';
import { ISLAMIC_TOPICS } from '../data/islamicTopics';
import { searchQuranVerses } from '../services/quranApi';
import type { EssentialsTab } from './DailyEssentialsView';
import type { CalendarTrackerTab } from './CalendarTrackerView';
import type { LearnTab } from './LearnTafsirView';
import type { CalculatorTab } from './CalculatorsView';
import { PWAInstallButton } from './PWAInstallButton';

interface SurahGridProps {
  settings: ReaderSettings;
  lastRead: LastReadState | null;
  completedSurahs: number[];
  activeAudioSurah: number | null;
  isAudioPlaying: boolean;
  onUpdateSettings: (partial: Partial<ReaderSettings>) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  onListenAndReadSurah: (surahNumber: number) => void;
  onPlaySurah: (surahNumber: number, qariId?: string) => void;
  onTogglePlay: () => void;
  onOpenJuzDirectory: () => void;
  onOpenTopics: () => void;
  onOpenHadith: () => void;
  onOpenHadithBooks: () => void;
  onOpenEssentialsTab: (tab: EssentialsTab) => void;
  onOpenAudioHub: () => void;
  onOpenQuickFinder: () => void;
  onOpenPrayer: () => void;
  onOpenCalendarTab: (tab: CalendarTrackerTab) => void;
  onOpenLearnTab: (tab: LearnTab) => void;
  onOpenCalcTab: (tab: CalculatorTab) => void;
}

const POPULAR_SURAHS = [1, 36, 55, 56, 67, 18, 112];

export function SurahGrid({
  settings,
  lastRead,
  completedSurahs,
  activeAudioSurah,
  isAudioPlaying,
  onUpdateSettings,
  onOpenSurah,
  onListenAndReadSurah,
  onPlaySurah,
  onTogglePlay,
  onOpenJuzDirectory,
  onOpenTopics,
  onOpenHadith,
  onOpenHadithBooks,
  onOpenEssentialsTab,
  onOpenAudioHub,
  onOpenQuickFinder,
  onOpenPrayer,
  onOpenCalendarTab,
  onOpenLearnTab,
  onOpenCalcTab,
}: SurahGridProps) {
  const [query, setQuery] = useState('');
  const [revelationFilter, setRevelationFilter] = useState<'all' | 'Meccan' | 'Medinan'>('all');
  const [verseSearchResults, setVerseSearchResults] = useState<SearchMatch[]>([]);
  const [verseSearchCount, setVerseSearchCount] = useState(0);
  const [searchingVerses, setSearchingVerses] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const dayIndex = new Date().getDate() % DAILY_VERSES.length;
  const dailyRef = DAILY_VERSES[dayIndex];
  const activeQari = getQariById(settings.qariId);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3 || /^\d+$/.test(trimmed)) {
      setVerseSearchResults([]);
      setVerseSearchCount(0);
      setSearchingVerses(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchingVerses(true);
      try {
        const res = await searchQuranVerses(trimmed, settings.englishEdition);
        setVerseSearchResults(res.matches);
        setVerseSearchCount(res.count);
      } catch {
        setVerseSearchResults([]);
        setVerseSearchCount(0);
      } finally {
        setSearchingVerses(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, settings.englishEdition]);

  const filteredSurahs: SurahMeta[] = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return SURAHS.filter((s) => {
      if (revelationFilter !== 'all' && s.revelationType !== revelationFilter) {
        return false;
      }
      if (!trimmed) return true;
      return (
        s.englishName.toLowerCase().includes(trimmed) ||
        s.englishNameTranslation.toLowerCase().includes(trimmed) ||
        s.name.includes(trimmed) ||
        String(s.number) === trimmed
      );
    });
  }, [query, revelationFilter]);

  const dailyTools = [
    {
      id: 'duas',
      kicker: `${MASNOON_DUAS.length} Supplications`,
      title: 'Masnoon Duas',
      desc: 'Authentic prayers for morning, distress, healing, travel & peace.',
      Icon: BookMarked,
      action: () => onOpenEssentialsTab('duas'),
    },
    {
      id: 'prayer',
      kicker: 'Live Timetable',
      title: 'Prayer Times',
      desc: 'City or GPS Salah schedule, countdown, Suhoor, Iftar & alerts.',
      Icon: Clock,
      action: onOpenPrayer,
    },
    {
      id: 'tasbih',
      kicker: 'Saved Progress',
      title: 'Digital Tasbih',
      desc: 'Count daily dhikr presets with goal tracking and vibration.',
      Icon: RotateCw,
      action: () => onOpenEssentialsTab('tasbih'),
    },
    {
      id: 'calculators',
      kicker: 'Ushr · Zakat · Mirath',
      title: 'Islamic Calculators',
      desc: 'Ushr (5% / 7.5% / 10%), Zakat (2.5%), Fitrana, Mirath & Fidya.',
      Icon: Calculator,
      action: () => onOpenCalcTab('ushr'),
    },
    {
      id: 'tracker',
      kicker: 'Streaks & Sadaqah',
      title: 'Worship Tracker',
      desc: 'Daily Salah log, Azkar checklist, Quran pages & streak summary.',
      Icon: CheckCircle2,
      action: () => onOpenCalendarTab('tracker'),
    },
    {
      id: 'khatam',
      kicker: 'Hijri & 30-Day Plan',
      title: 'Ramadan & Khatam',
      desc: 'Monthly Hijri dates, sacred nights & 30-day Quran planner.',
      Icon: CalendarDays,
      action: () => onOpenCalendarTab('khatam'),
    },
    {
      id: 'learn',
      kicker: 'Qaida · Tajweed · Words',
      title: 'Learn & Tajweed',
      desc: 'Noorani Qaida audio letters, Makharij rules & word-by-word.',
      Icon: GraduationCap,
      action: () => onOpenLearnTab('qaida'),
    },
    {
      id: 'tafsir',
      kicker: 'English & Urdu',
      title: 'Short Tafsir',
      desc: 'Context & lessons from Al-Fatihah, Ayat al-Kursi, Kahf & Ya-Sin.',
      Icon: ScrollText,
      action: () => onOpenLearnTab('tafsir'),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8 sm:pt-10">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7432] dark:text-[#D4B06A]">
              114 Surahs · 30 Juz · 8 Qari Voices · English & Urdu
            </p>

            <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.06] tracking-tight text-[#1C1917] dark:text-[#F2EFE7] sm:text-6xl lg:text-[64px] text-balance">
              Read, Listen, and Reflect on the Holy Quran
            </h1>

            <p className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-[#57534E] dark:text-[#A6A398]">
              Complete Uthmani script reading paired with English and Urdu translations, full-Surah
              and ayah-by-ayah MP3 recitations, and authentic daily Islamic guidance.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  lastRead
                    ? onOpenSurah(lastRead.surahNumber, lastRead.ayahNumberInSurah)
                    : onOpenSurah(1, 1)
                }
                className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#166534] hover:shadow-md dark:bg-[#34D399] dark:text-[#0B120E] dark:hover:bg-[#6EE7B7] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4" />
                {lastRead
                  ? `Resume ${lastRead.surahEnglishName} (${lastRead.surahNumber}:${lastRead.ayahNumberInSurah})`
                  : 'Read Surah Al-Fatihah'}
              </button>

              <button
                type="button"
                onClick={onOpenTopics}
                className="card-surface inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-medium text-[#1C1917] transition-all hover:border-[#14532D]/40 hover:text-[#14532D] dark:text-[#F2EFE7] dark:hover:border-[#34D399]/45 dark:hover:text-[#34D399] cursor-pointer whitespace-nowrap"
              >
                {ISLAMIC_TOPICS.length} Islamic Topics
                <ArrowRight className="h-4 w-4" />
              </button>

              <PWAInstallButton variant="hero" />
            </div>

            <button
              type="button"
              onClick={onOpenQuickFinder}
              className="card-surface mt-4 flex w-full max-w-xl items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm text-[#57534E] transition-all hover:border-[#14532D]/45 hover:text-[#1C1917] dark:text-[#A6A398] dark:hover:border-[#34D399]/45 dark:hover:text-[#F2EFE7] cursor-pointer"
            >
              <span className="flex items-center gap-3 truncate">
                <Search className="h-4 w-4 shrink-0 text-[#14532D] dark:text-[#34D399]" />
                <span className="truncate">Find anything instantly: Surah, problem, Dua, Zakat...</span>
              </span>
              <span className="hidden sm:inline-flex shrink-0 items-center rounded-md border border-[#E3DCCF] bg-[#F7F4EE] px-2 py-0.5 text-[11px] font-medium text-[#57534E] dark:border-[#2B3630] dark:bg-[#0D120F] dark:text-[#A6A398]">
                Ctrl K
              </span>
            </button>
          </div>

          {/* Daily Reflection Editorial Plate */}
          <div className="mt-9 border-t border-[#E3DCCF] pt-6 dark:border-[#242E28]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C] dark:text-[#8E8B82]">
                Daily Reflection · <span className="text-[#9A7432] dark:text-[#D4B06A]">{dailyRef.theme}</span> · {dailyRef.surahEnglishName}{' '}
                <span className="tabular-nums">({dailyRef.surah}:{dailyRef.ayah})</span>
              </span>
              <button
                type="button"
                onClick={() => onOpenSurah(dailyRef.surah, dailyRef.ayah)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline dark:text-[#34D399] cursor-pointer whitespace-nowrap"
              >
                Open Ayah
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-3 font-arabic text-2xl sm:text-[27px] text-[#1C1917] dark:text-[#F2EFE7] text-right">
              {dailyRef.arabic}
            </p>
            <p className="mt-2 font-display text-lg italic leading-relaxed text-[#57534E] dark:text-[#B8B4A9]">
              “{dailyRef.english}”
            </p>
          </div>
        </div>

        {/* Hero Sanctuary Photograph with Glass Active Reciter Plate */}
        <div className="lg:col-span-5">
          <div className="card-surface relative h-80 w-full overflow-hidden rounded-2xl bg-[#27312B] p-0 lg:h-full min-h-[360px]">
            {!heroImgError ? (
              <img
                src="/src/assets/images/hero_quran_sanctuary_1797767938675.jpg"
                alt="Sunlit sanctuary library with carved mashrabiya lattice and open manuscript on a wooden rehal"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                onError={() => setHeroImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="geometric-lattice flex h-full w-full items-center justify-center bg-gradient-to-br from-[#14532D] to-[#0A2B18] p-8 text-center">
                <p className="font-arabic text-4xl text-[#F2EFE7]">وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A170F]/88 via-[#0A170F]/25 to-transparent" />

            <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-white/15 bg-black/35 p-4 backdrop-blur-md sm:bottom-5 sm:left-5 sm:right-5 sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6CB8E]">
                Active Reciter · {activeQari.country}
              </p>
              <div className="mt-1.5 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate font-display text-2xl font-semibold text-white">
                    {activeQari.name}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAudioHub}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-white/85 underline underline-offset-4 transition-colors hover:text-[#E6CB8E] cursor-pointer"
                  >
                    Switch Qari or browse archive
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const heroSurah = lastRead?.surahNumber ?? 1;
                    if (activeAudioSurah === heroSurah && isAudioPlaying) {
                      onTogglePlay();
                    } else {
                      onPlaySurah(heroSurah, settings.qariId);
                    }
                  }}
                  aria-label={
                    activeAudioSurah === (lastRead?.surahNumber ?? 1) && isAudioPlaying
                      ? `Pause Surah ${lastRead?.surahNumber ?? 1}`
                      : `Play Surah ${lastRead?.surahNumber ?? 1} by ${activeQari.name}`
                  }
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#14532D] shadow-lg transition-transform hover:scale-105 cursor-pointer"
                >
                  {activeAudioSurah === (lastRead?.surahNumber ?? 1) && isAudioPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="h-4 w-4 fill-current ml-0.5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tier 1: Curated Spotlight Collections (Asymmetric editorial emphasis) */}
      <section className="mt-12">
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7432] dark:text-[#D4B06A]">
            Featured Collections
          </p>
          <div className="brass-rule hidden flex-1 max-w-xs sm:block" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          {/* Primary Emerald Spotlight */}
          <button
            type="button"
            onClick={onOpenHadith}
            className="card-emerald card-emerald-hover group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl p-6 text-left text-white lg:col-span-5 cursor-pointer"
          >
            <div className="geometric-lattice pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
            <div className="relative z-10 flex w-full items-start justify-between gap-4">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4B06A]/30 bg-white/10 text-[#E6CB8E]">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <span className="font-arabic text-2xl leading-none text-[#E6CB8E]/90">
                شِفَاءٌ وَهُدًى
              </span>
            </div>

            <div className="relative z-10 mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6CB8E]">
                Arabic · English · Urdu
              </p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-white">
                  Problem Solutions
                </h2>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-[#E6CB8E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-white/80 tabular-nums">
                {HADITH_PROBLEM_SOLUTIONS.length} daily struggles answered with authentic Hadiths & prophetic remedies.
              </p>
            </div>
          </button>

          {/* 3 Refined Ivory/Obsidian Spotlight Cards */}
          <button
            type="button"
            onClick={onOpenHadithBooks}
            className="card-interactive group flex min-h-[210px] flex-col justify-between rounded-2xl p-6 text-left lg:col-span-3 cursor-pointer"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1ECE2] text-[#14532D] transition-colors group-hover:bg-[#14532D] group-hover:text-white dark:bg-[#1C2620] dark:text-[#34D399] dark:group-hover:bg-[#34D399] dark:group-hover:text-[#0B120E]">
                <Library className="h-5 w-5" />
              </span>
              <span className="font-arabic text-xl leading-none text-[#9A7432] dark:text-[#D4B06A]">
                الحديث
              </span>
            </div>
            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C] dark:text-[#8E8B82]">
                8 Major Books
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F2EFE7] dark:group-hover:text-[#34D399]">
                  Hadith Books
                </h2>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9A948A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#14532D] dark:group-hover:text-[#34D399]" />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-[#A6A398]">
                Bukhari, Muslim, Tirmidhi, Abu Dawud & more with Urdu.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenEssentialsTab('names')}
            className="card-interactive group flex min-h-[210px] flex-col justify-between rounded-2xl p-6 text-left lg:col-span-2 cursor-pointer"
          >
            <div className="flex w-full items-start justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1ECE2] text-[#9A7432] transition-colors group-hover:bg-[#9A7432] group-hover:text-white dark:bg-[#232018] dark:text-[#D4B06A]">
                <Sparkles className="h-5 w-5" />
              </span>
            </div>
            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C] dark:text-[#8E8B82]">
                Synced Audio
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold leading-tight text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F2EFE7] dark:group-hover:text-[#34D399]">
                99 Names
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-[#A6A398]">
                Continuous Qari tracks with Urdu meaning pause.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenAudioHub}
            className="card-interactive group flex min-h-[210px] flex-col justify-between rounded-2xl p-6 text-left lg:col-span-2 cursor-pointer"
          >
            <div className="flex w-full items-start justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1ECE2] text-[#14532D] transition-colors group-hover:bg-[#14532D] group-hover:text-white dark:bg-[#1C2620] dark:text-[#34D399] dark:group-hover:bg-[#34D399] dark:group-hover:text-[#0B120E]">
                <Headphones className="h-5 w-5" />
              </span>
            </div>
            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C] dark:text-[#8E8B82]">
                8 Reciters
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold leading-tight text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F2EFE7] dark:group-hover:text-[#34D399]">
                Audio Studio
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-[#A6A398]">
                Full-Surah MP3 recitations & calm listening mode.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Tier 2: Daily Worship & Utility Suite */}
      <section className="mt-8">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {dailyTools.map(({ id, kicker, title, desc, Icon, action }) => (
            <button
              key={id}
              type="button"
              onClick={action}
              className="card-interactive group flex flex-col justify-between rounded-2xl p-5 text-left cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F1ECE2] text-[#14532D] transition-colors group-hover:bg-[#14532D] group-hover:text-white dark:bg-[#1C2620] dark:text-[#34D399] dark:group-hover:bg-[#34D399] dark:group-hover:text-[#0B120E]">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#B0AA9F] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#14532D] dark:text-[#57615A] dark:group-hover:text-[#34D399]" />
              </div>

              <div className="mt-5">
                <p className="text-[11px] font-medium text-[#78716C] dark:text-[#8E8B82] tabular-nums">
                  {kicker}
                </p>
                <h2 className="mt-0.5 font-display text-[23px] font-semibold leading-snug text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F2EFE7] dark:group-hover:text-[#34D399]">
                  {title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#57534E] dark:text-[#A6A398]">
                  {desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Workspace Utility Toolbar */}
      <section className="card-surface mt-12 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Surah name, number, or any keyword in Quran..."
              aria-label="Search Surahs and Quran verses"
              className="h-10 w-full rounded-lg border border-[#E3DCCF] bg-[#F7F4EE] pl-10 pr-4 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#14532D] focus:outline-none focus:ring-1 focus:ring-[#14532D] dark:border-[#2B3630] dark:bg-[#0D120F] dark:text-[#F2EFE7] dark:placeholder:text-[#7D7A70]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center rounded-lg bg-[#EFEAE0] p-1 dark:bg-[#1B241E]">
              {(['all', 'Meccan', 'Medinan'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setRevelationFilter(type)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                    revelationFilter === type
                      ? 'bg-[#FFFEFB] text-[#1C1917] shadow-xs dark:bg-[#28332C] dark:text-[#F2EFE7]'
                      : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#A6A398] dark:hover:text-[#F2EFE7]'
                  }`}
                >
                  {type === 'all' ? 'All 114' : type}
                </button>
              ))}
            </div>

            <select
              aria-label="Default Qari reciter"
              value={settings.qariId}
              onChange={(e) => onUpdateSettings({ qariId: e.target.value })}
              className="h-10 rounded-lg border border-[#E3DCCF] bg-[#F7F4EE] px-3 text-xs font-medium text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2B3630] dark:bg-[#0D120F] dark:text-[#F2EFE7]"
            >
              {QARIS.map((q) => (
                <option key={q.id} value={q.id}>
                  Qari: {q.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
              }
              aria-label={settings.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E3DCCF] bg-[#F7F4EE] text-[#57534E] transition-colors hover:border-[#14532D]/40 hover:text-[#1C1917] dark:border-[#2B3630] dark:bg-[#0D120F] dark:text-[#A6A398] dark:hover:text-[#F2EFE7] cursor-pointer"
            >
              {settings.theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {!query && (
          <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#E3DCCF]/70 pt-3 text-xs text-[#57534E] dark:border-[#242E28] dark:text-[#A6A398]">
            <span className="text-[11px] uppercase tracking-wider text-[#78716C]">Frequently recited:</span>
            {POPULAR_SURAHS.map((num) => {
              const s = SURAHS[num - 1];
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onOpenSurah(num, 1)}
                  className="font-medium text-[#1C1917] hover:text-[#14532D] hover:underline underline-offset-4 dark:text-[#F2EFE7] dark:hover:text-[#34D399] cursor-pointer whitespace-nowrap"
                >
                  {s.englishName}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Live Verse Search Matches */}
      {query.trim().length >= 3 && !/^\d+$/.test(query.trim()) && (
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Matching Verses
            </h2>
            <span className="text-xs text-[#57534E] dark:text-[#A6A398] tabular-nums">
              {searchingVerses ? 'Searching...' : `${verseSearchCount} results`}
            </span>
          </div>

          {searchingVerses ? (
            <div className="flex items-center gap-2 py-6 text-sm text-[#57534E] dark:text-[#A6A398]">
              <Loader2 className="h-4 w-4 animate-spin text-[#14532D] dark:text-[#34D399]" />
              Searching across 6,236 Quranic verses...
            </div>
          ) : verseSearchResults.length > 0 ? (
            <div className="card-surface divide-y divide-[#E3DCCF] overflow-hidden rounded-2xl dark:divide-[#242E28]">
              {verseSearchResults.slice(0, 8).map((match) => (
                <button
                  key={`${match.surahNumber}:${match.ayahNumberInSurah}`}
                  type="button"
                  onClick={() => onOpenSurah(match.surahNumber, match.ayahNumberInSurah)}
                  className="flex w-full flex-col gap-1.5 px-5 py-4 text-left transition-colors hover:bg-[#F7F4EE]/75 dark:hover:bg-[#1B241E] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-[#A6A398]">
                    <span className="font-semibold text-[#14532D] dark:text-[#34D399]">
                      Surah {match.surahEnglishName} ({match.surahNumber}:{match.ayahNumberInSurah})
                    </span>
                    <span className="font-arabic text-base">{match.surahArabicName}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#1C1917] dark:text-[#F2EFE7] line-clamp-2">
                    {match.text}
                  </p>
                </button>
              ))}
            </div>
          ) : null}
        </section>
      )}

      {/* Chapters Directory Grid */}
      <section className="mt-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Chapters
            </h2>
            <div className="inline-flex items-center rounded-lg bg-[#EFEAE0] p-1 dark:bg-[#1B241E]">
              <button
                type="button"
                className="rounded-md bg-[#FFFEFB] px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] shadow-xs dark:bg-[#28332C] dark:text-[#F2EFE7] whitespace-nowrap"
              >
                114 Surahs
              </button>
              <button
                type="button"
                onClick={onOpenJuzDirectory}
                className="rounded-md px-3.5 py-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] dark:text-[#A6A398] dark:hover:text-[#F2EFE7] cursor-pointer whitespace-nowrap"
              >
                30 Juz (Paras)
              </button>
            </div>
          </div>
          <span className="text-xs font-medium text-[#78716C] dark:text-[#8E8B82] tabular-nums">
            Showing {filteredSurahs.length} of 114
          </span>
        </div>

        {filteredSurahs.length === 0 ? (
          <div className="card-surface rounded-2xl p-12 text-center">
            <p className="text-sm text-[#57534E] dark:text-[#A6A398]">
              No Surahs matched “{query}”. Try searching by Surah number or English transliteration.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRevelationFilter('all');
              }}
              className="mt-3 text-xs font-semibold text-[#14532D] hover:underline dark:text-[#34D399] cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSurahs.map((surah) => {
              const isPlayingThis = activeAudioSurah === surah.number && isAudioPlaying;
              const isCompleted = completedSurahs.includes(surah.number);

              return (
                <article
                  key={surah.number}
                  className={`group flex items-center justify-between gap-4 rounded-2xl px-5 py-4 ${
                    isPlayingThis
                      ? 'card-emerald text-white'
                      : 'card-interactive'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenSurah(surah.number, 1)}
                    className="flex min-w-0 flex-1 items-center gap-4 text-left cursor-pointer"
                  >
                    {/* Geometric Islamic Diamond Medallion */}
                    <span
                      className={`relative flex h-9 w-9 shrink-0 rotate-45 items-center justify-center rounded-[5px] border transition-colors ${
                        isPlayingThis
                          ? 'border-[#E6CB8E]/60 bg-white/15 text-[#E6CB8E]'
                          : isCompleted
                            ? 'border-[#14532D] bg-[#14532D] text-white dark:border-[#34D399] dark:bg-[#34D399] dark:text-[#0B120E]'
                            : 'border-[#E3DCCF] bg-[#F5F1E8] text-[#1C1917] group-hover:border-[#14532D] group-hover:bg-[#14532D] group-hover:text-white dark:border-[#2C3730] dark:bg-[#1B241E] dark:text-[#F2EFE7] dark:group-hover:border-[#34D399] dark:group-hover:bg-[#34D399] dark:group-hover:text-[#0B120E]'
                      }`}
                    >
                      <span className="-rotate-45 text-xs font-semibold tabular-nums">
                        {isCompleted ? <Check className="h-3.5 w-3.5" /> : surah.number}
                      </span>
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={`truncate font-sans text-[14.5px] font-semibold transition-colors ${
                            isPlayingThis
                              ? 'text-white'
                              : 'text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F2EFE7] dark:group-hover:text-[#34D399]'
                          }`}
                        >
                          {surah.englishName}
                        </h3>
                        <span
                          className={`font-arabic text-[22px] leading-none shrink-0 ${
                            isPlayingThis
                              ? 'text-[#E6CB8E]'
                              : 'text-[#14532D] dark:text-[#34D399]'
                          }`}
                        >
                          {surah.name}
                        </span>
                      </div>
                      <p
                        className={`mt-1 truncate text-xs tabular-nums ${
                          isPlayingThis
                            ? 'text-white/75'
                            : 'text-[#78716C] dark:text-[#8E8B82]'
                        }`}
                      >
                        {surah.englishNameTranslation} · {surah.revelationType} ·{' '}
                        {surah.numberOfAyahs} Ayahs
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      isPlayingThis
                        ? onTogglePlay()
                        : onListenAndReadSurah(surah.number)
                    }
                    aria-label={
                      isPlayingThis
                        ? `Pause Surah ${surah.englishName}`
                        : `Listen and read Surah ${surah.englishName}`
                    }
                    title={isPlayingThis ? 'Pause' : `Listen & Read (${activeQari.name})`}
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer ${
                      isPlayingThis
                        ? 'border-[#E6CB8E]/60 bg-white text-[#14532D]'
                        : 'border-[#E3DCCF] text-[#57534E] hover:border-[#14532D] hover:bg-[#14532D] hover:text-white dark:border-[#2C3730] dark:text-[#A6A398] dark:hover:border-[#34D399] dark:hover:bg-[#34D399] dark:hover:text-[#0B120E]'
                    }`}
                  >
                    {isPlayingThis ? (
                      <Pause className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
