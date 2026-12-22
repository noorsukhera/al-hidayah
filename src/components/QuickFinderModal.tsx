import {
  ArrowRight,
  BookOpen,
  Headphones,
  Heart,
  Library,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SURAHS, JUZ_LIST } from '../data/quranMeta';
import { ISLAMIC_TOPICS } from '../data/islamicTopics';
import { HADITH_BOOKS, HADITH_PROBLEM_SOLUTIONS } from '../data/hadithData';
import { MASNOON_DUAS, NAMES_OF_ALLAH } from '../data/dailyEssentials';

import type { CalendarTrackerTab } from './CalendarTrackerView';
import type { LearnTab } from './LearnTafsirView';
import type { CalculatorTab } from './CalculatorsView';

interface QuickFinderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSurah: (surahNumber: number) => void;
  onOpenJuz: (juzNumber: number) => void;
  onOpenTopics: () => void;
  onOpenHadithSolutions: () => void;
  onOpenHadithBooks: () => void;
  onOpenEssentialsTab: (tab: 'duas' | 'names' | 'tasbih' | 'zakat' | 'prayer') => void;
  onOpenAudioHub: () => void;
  onOpenPrayer: () => void;
  onOpenCalendarTab: (tab: CalendarTrackerTab) => void;
  onOpenLearnTab: (tab: LearnTab) => void;
  onOpenCalcTab: (tab: CalculatorTab) => void;
}

interface SearchItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  arabic?: string;
  action: () => void;
}

export function QuickFinderModal({
  isOpen,
  onClose,
  onOpenSurah,
  onOpenJuz,
  onOpenTopics,
  onOpenHadithSolutions,
  onOpenHadithBooks,
  onOpenEssentialsTab,
  onOpenAudioHub,
  onOpenPrayer,
  onOpenCalendarTab,
  onOpenLearnTab,
  onOpenCalcTab,
}: QuickFinderModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const allItems: SearchItem[] = useMemo(() => {
    const list: SearchItem[] = [
      {
        id: 'tool-duas',
        group: 'Quick Tool',
        title: 'Masnoon Duas (28 Authentic Prayers)',
        subtitle: 'Arabic, English & Urdu daily supplications',
        action: () => {
          onOpenEssentialsTab('duas');
          onClose();
        },
      },
      {
        id: 'tool-names',
        group: 'Quick Tool',
        title: 'Play 99 Names of Allah (Asma-ul-Husna)',
        subtitle: 'Listen sequentially or tap any single Name',
        action: () => {
          onOpenEssentialsTab('names');
          onClose();
        },
      },
      {
        id: 'tool-tasbih',
        group: 'Quick Tool',
        title: 'Digital Tasbih (Dhikr Counter)',
        subtitle: 'Count SubhanAllah, Alhamdulillah, Durood & more',
        action: () => {
          onOpenEssentialsTab('tasbih');
          onClose();
        },
      },
      {
        id: 'tool-prayer-live',
        group: 'Quick Tool',
        title: 'Live Prayer Times',
        subtitle: 'Salah timings by city or GPS with countdown, Suhoor, Iftar & alerts',
        action: () => {
          onOpenPrayer();
          onClose();
        },
      },
      {
        id: 'tool-ushr',
        group: 'Quick Tool',
        title: 'Ushr Calculator (Agricultural Zakat 5% / 10%)',
        subtitle: 'Rain-fed, tube-well/canal, mixed irrigation crop weight & cash due',
        action: () => {
          onOpenCalcTab('ushr');
          onClose();
        },
      },
      {
        id: 'tool-zakat',
        group: 'Quick Tool',
        title: 'Zakat Calculator (2.5%)',
        subtitle: 'Silver & Gold Nisab check across cash, gold, silver, shares & debts',
        action: () => {
          onOpenCalcTab('zakat');
          onClose();
        },
      },
      {
        id: 'tool-fitrana',
        group: 'Quick Tool',
        title: 'Sadaqah al-Fitr (Fitrana) Calculator',
        subtitle: 'Household total across wheat, barley, dates, or raisins',
        action: () => {
          onOpenCalcTab('fitrana');
          onClose();
        },
      },
      {
        id: 'tool-mirath',
        group: 'Quick Tool',
        title: 'Mirath (Islamic Inheritance) Calculator',
        subtitle: 'Standard Faraid shares for spouse, parents, sons & daughters',
        action: () => {
          onOpenCalcTab('mirath');
          onClose();
        },
      },
      {
        id: 'tool-fidya',
        group: 'Quick Tool',
        title: 'Fidya & Kaffarah Calculator',
        subtitle: 'Calculate missed fast compensation (2 or 60 meals per day)',
        action: () => {
          onOpenCalcTab('fidya');
          onClose();
        },
      },
      {
        id: 'tool-tracker',
        group: 'Quick Tool',
        title: 'Daily Worship Tracker & Streaks',
        subtitle: 'Log 5 daily prayers, Azkar, Quran pages & Sadaqah',
        action: () => {
          onOpenCalendarTab('tracker');
          onClose();
        },
      },
      {
        id: 'tool-khatam',
        group: 'Quick Tool',
        title: '30-Day Quran Khatam Planner',
        subtitle: 'Track Juz 1–30 daily progress for Ramadan or any month',
        action: () => {
          onOpenCalendarTab('khatam');
          onClose();
        },
      },
      {
        id: 'tool-calendar',
        group: 'Quick Tool',
        title: 'Hijri & Ramadan Calendar',
        subtitle: 'Monthly Islamic dates, Laylatul Qadr, Eids & sacred nights',
        action: () => {
          onOpenCalendarTab('calendar');
          onClose();
        },
      },
      {
        id: 'tool-qaida',
        group: 'Quick Tool',
        title: 'Noorani Qaida & Arabic Letters (Audio)',
        subtitle: '29 letters with Makharij articulation & tap-to-hear pronunciation',
        action: () => {
          onOpenLearnTab('qaida');
          onClose();
        },
      },
      {
        id: 'tool-tajweed',
        group: 'Quick Tool',
        title: 'Tajweed Rules Guide',
        subtitle: 'Izhar, Idgham, Iqlab, Ikhfa, Qalqalah, Ghunnah, Madd & Meem Sakinah',
        action: () => {
          onOpenLearnTab('tajweed');
          onClose();
        },
      },
      {
        id: 'tool-words',
        group: 'Quick Tool',
        title: 'Word-by-Word Quran Learning',
        subtitle: 'Tap every word of Al-Fatihah, Ikhlas, Asr, Kawthar & Quls',
        action: () => {
          onOpenLearnTab('words');
          onClose();
        },
      },
      {
        id: 'tool-tafsir',
        group: 'Quick Tool',
        title: 'Short Tafsir (English & Urdu)',
        subtitle: 'Context & lessons from Al-Fatihah, Ayat al-Kursi, Kahf, Ya-Sin & Mulk',
        action: () => {
          onOpenLearnTab('tafsir');
          onClose();
        },
      },
      {
        id: 'tool-audio',
        group: 'Quick Tool',
        title: 'Immersive Quran MP3 Audio Studio',
        subtitle: '8 Qari voices with auto-rotating Islamic scenes',
        action: () => {
          onOpenAudioHub();
          onClose();
        },
      },
    ];

    for (const p of HADITH_PROBLEM_SOLUTIONS) {
      list.push({
        id: `prob-${p.id}`,
        group: 'Problem Solution',
        title: p.title,
        subtitle: `${p.urduTitle} · ${p.category}`,
        arabic: p.arabicLabel,
        action: () => {
          onOpenHadithSolutions();
          onClose();
        },
      });
    }

    for (const b of HADITH_BOOKS) {
      list.push({
        id: `book-${b.id}`,
        group: 'Hadith Book',
        title: b.title,
        subtitle: `${b.compiler} · ${b.urdEdition ? 'Arabic, English & Urdu' : 'Arabic & English'}`,
        arabic: b.arabicTitle,
        action: () => {
          onOpenHadithBooks();
          onClose();
        },
      });
    }

    for (const s of SURAHS) {
      list.push({
        id: `surah-${s.number}`,
        group: 'Surah',
        title: `${s.number}. ${s.englishName} (${s.englishNameTranslation})`,
        subtitle: `${s.revelationType} · ${s.numberOfAyahs} Ayahs`,
        arabic: s.name,
        action: () => {
          onOpenSurah(s.number);
          onClose();
        },
      });
    }

    for (const j of JUZ_LIST) {
      list.push({
        id: `juz-${j.number}`,
        group: 'Juz / Para',
        title: `Juz ${j.number}: ${j.englishName}`,
        subtitle: `Starts at Surah ${j.startSurah}:${j.startAyah}`,
        arabic: j.arabicName,
        action: () => {
          onOpenJuz(j.number);
          onClose();
        },
      });
    }

    for (const t of ISLAMIC_TOPICS) {
      list.push({
        id: `topic-${t.id}`,
        group: 'Islamic Topic',
        title: t.title,
        subtitle: t.summary,
        arabic: t.arabicTitle,
        action: () => {
          onOpenTopics();
          onClose();
        },
      });
    }

    for (const d of MASNOON_DUAS) {
      list.push({
        id: `dua-${d.id}`,
        group: 'Dua',
        title: d.occasion,
        subtitle: `${d.english} · ${d.reference}`,
        arabic: d.arabic.slice(0, 38),
        action: () => {
          onOpenEssentialsTab('duas');
          onClose();
        },
      });
    }

    for (const n of NAMES_OF_ALLAH) {
      list.push({
        id: `name-${n.number}`,
        group: '99 Names',
        title: `${n.number}. ${n.transliteration} — ${n.english}`,
        subtitle: n.urdu,
        arabic: n.arabic,
        action: () => {
          onOpenEssentialsTab('names');
          onClose();
        },
      });
    }

    return list;
  }, [
    onClose,
    onOpenAudioHub,
    onOpenCalcTab,
    onOpenCalendarTab,
    onOpenEssentialsTab,
    onOpenHadithBooks,
    onOpenHadithSolutions,
    onOpenJuz,
    onOpenLearnTab,
    onOpenPrayer,
    onOpenSurah,
    onOpenTopics,
  ]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.slice(0, 12);
    }
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          (item.arabic && item.arabic.includes(q))
      )
      .slice(0, 18);
  }, [allItems, query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Find anything in Al-Hidayah"
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/55 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      onClick={onClose}
    >
      <div
        className="card-surface w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#E4DFD5] px-4 py-3.5 dark:border-[#252D28]">
          <Search className="h-5 w-5 shrink-0 text-[#14532D] dark:text-[#34D399]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find any problem, Surah, Juz, Hadith book, Dua, Zakat, or Name of Allah..."
            className="w-full bg-transparent text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none dark:text-[#F0ECE3] dark:placeholder:text-[#8E8B82]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick finder"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#A3A096] dark:hover:bg-[#1E2521] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#E4DFD5]/60 dark:divide-[#252D28]">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#57534E] dark:text-[#A3A096]">
              No matches found for “{query}”. Try searching for anxiety, debt, Yasin, Bukhari, dua, or Zakat.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[#F8F6F1] dark:hover:bg-[#1C231E] cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-medium text-[#14532D] dark:text-[#34D399]">
                    {item.group === 'Problem Solution' ? (
                      <Heart className="h-3 w-3" />
                    ) : item.group === 'Quick Tool' ? (
                      <Sparkles className="h-3 w-3" />
                    ) : item.group === 'Surah' || item.group === 'Juz / Para' ? (
                      <BookOpen className="h-3 w-3" />
                    ) : item.group === 'Hadith Book' ? (
                      <Library className="h-3 w-3" />
                    ) : (
                      <Headphones className="h-3 w-3" />
                    )}
                    <span>{item.group}</span>
                  </div>
                  <p className="mt-0.5 truncate text-sm font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                    {item.title}
                  </p>
                  <p className="truncate text-xs text-[#57534E] dark:text-[#A3A096]">
                    {item.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.arabic && (
                    <span className="hidden sm:inline font-arabic text-lg text-[#14532D] dark:text-[#34D399]">
                      {item.arabic}
                    </span>
                  )}
                  <ArrowRight className="h-4 w-4 text-[#A8A29E]" />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E4DFD5] bg-[#F8F6F1] px-4 py-2 text-[11px] text-[#57534E] dark:border-[#252D28] dark:bg-[#101412] dark:text-[#A3A096]">
          <span>Single-click access across Quran, Hadith, Duas & Daily Tools</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
