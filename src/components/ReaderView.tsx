import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Link2,
  Loader2,
  Moon,
  Pause,
  Play,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AyahData,
  BookmarkItem,
  ReaderMode,
  ReaderSettings,
} from '../types';
import {
  getQariById,
  getSurahMeta,
  JUZ_LIST,
  QARIS,
  TRANSLATION_EDITIONS,
} from '../data/quranMeta';
import { fetchJuzAyahs, fetchSurahAyahs } from '../services/quranApi';
import { copyPermalink, getAyahPath } from '../seo/routes';

interface ReaderViewProps {
  mode: ReaderMode;
  targetNumber: number; // Surah 1-114 or Juz 1-30
  scrollToAyah?: number | null;
  settings: ReaderSettings;
  bookmarks: BookmarkItem[];
  completedSurahs: number[];
  activeGlobalAyah: number | null;
  activeAudioSurah: number | null;
  isSurahAudioMode: boolean;
  isAudioPlaying: boolean;
  onUpdateSettings: (partial: Partial<ReaderSettings>) => void;
  onBack: () => void;
  onNavigateSurah: (surahNumber: number, ayahNumber?: number) => void;
  onNavigateJuz: (juzNumber: number) => void;
  onPlayFullSurah: (surahNumber: number, qariId: string) => void;
  onPlayAyah: (ayah: AyahData, playlist: AyahData[]) => void;
  onToggleBookmark: (ayah: AyahData) => void;
  onToggleCompleted: (surahNumber: number) => void;
  onSaveLastRead: (ayah: AyahData) => void;
  onAyahSeoContext?: (snippet: string) => void;
}

export function ReaderView({
  mode,
  targetNumber,
  scrollToAyah,
  settings,
  bookmarks,
  completedSurahs,
  activeGlobalAyah,
  activeAudioSurah,
  isSurahAudioMode,
  isAudioPlaying,
  onUpdateSettings,
  onBack,
  onNavigateSurah,
  onNavigateJuz,
  onPlayFullSurah,
  onPlayAyah,
  onToggleBookmark,
  onToggleCompleted,
  onSaveLastRead,
  onAyahSeoContext,
}: ReaderViewProps) {
  const [ayahs, setAyahs] = useState<AyahData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPreferences, setShowPreferences] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  const surahMeta = mode === 'surah' ? getSurahMeta(targetNumber) : null;
  const juzMeta = mode === 'juz' ? JUZ_LIST[targetNumber - 1] : null;
  const activeQari = getQariById(settings.qariId);
  const englishEditions = TRANSLATION_EDITIONS.filter((e) => e.language === 'en');
  const urduEditions = TRANSLATION_EDITIONS.filter((e) => e.language === 'ur');

  const isCompleted = mode === 'surah' && completedSurahs.includes(targetNumber);
  const fullSurahTarget = mode === 'surah' ? targetNumber : juzMeta?.startSurah ?? 1;
  const isPlayingFullThisSurah =
    isSurahAudioMode &&
    activeAudioSurah === fullSurahTarget &&
    isAudioPlaying;

  const activeViewAyah =
    !isSurahAudioMode && activeGlobalAyah
      ? ayahs.find((a) => a.number === activeGlobalAyah) ?? null
      : null;
  const isPlayingViewAyahs = Boolean(activeViewAyah && isAudioPlaying);

  const handleListenAndReadClick = () => {
    if (ayahs.length === 0) return;
    if (activeViewAyah) {
      onPlayAyah(activeViewAyah, ayahs);
      return;
    }
    const startTarget = scrollToAyah
      ? ayahs.find((a) => a.numberInSurah === scrollToAyah) || ayahs[0]
      : ayahs[0];
    onPlayAyah(startTarget, ayahs);
  };

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);

    const promise =
      mode === 'surah'
        ? fetchSurahAyahs(targetNumber, settings.englishEdition, settings.urduEdition)
        : fetchJuzAyahs(targetNumber, settings.englishEdition, settings.urduEdition);

    promise
      .then((data) => {
        if (!mounted) return;
        setAyahs(data);
        setLoading(false);
        if (data.length > 0) {
          const target = scrollToAyah
            ? data.find((a) => a.numberInSurah === scrollToAyah) || data[0]
            : data[0];
          onSaveLastRead(target);
          if (scrollToAyah && target.englishTranslation) {
            onAyahSeoContext?.(target.englishTranslation);
          }
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Unable to load Quran text.');
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [mode, targetNumber, settings.englishEdition, settings.urduEdition]);

  // Scroll cleanly to requested ayah or currently playing ayah
  useEffect(() => {
    if (loading || ayahs.length === 0) return;
    if (scrollToAyah) {
      const el = document.getElementById(`ayah-${targetNumber}-${scrollToAyah}`);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      }
    }
  }, [loading, scrollToAyah, targetNumber, ayahs.length]);

  useEffect(() => {
    if (!activeGlobalAyah) return;
    const el = document.querySelector(`[data-global-ayah="${activeGlobalAyah}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeGlobalAyah]);

  const handleCopy = async (ayah: AyahData) => {
    const content = [
      ayah.arabic,
      settings.showEnglish ? ayah.englishTranslation : '',
      settings.showUrdu ? ayah.urduTranslation : '',
      `— Surah ${ayah.surahEnglishName} (${ayah.surahNumber}:${ayah.numberInSurah})`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      await navigator.clipboard.writeText(content);
      const id = `${ayah.surahNumber}:${ayah.numberInSurah}`;
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
      {/* Top Reader Navigation & Controls Bar */}
      <div className="sticky top-16 z-30 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DFD5] bg-[#F8F6F1]/95 px-4 py-3 backdrop-blur-sm dark:border-[#252D28] dark:bg-[#101412]/95 sm:-mx-6 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#14532D] dark:text-[#A3A096] dark:hover:text-[#34D399] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Qari Voice Selector right while reading/listening */}
          <select
            aria-label="Change Qari voice"
            value={settings.qariId}
            onChange={(e) => onUpdateSettings({ qariId: e.target.value })}
            className="h-9 max-w-[140px] sm:max-w-[180px] truncate rounded-md border border-[#E4DFD5] bg-white px-2 text-xs font-medium text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]"
          >
            {QARIS.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onPlayFullSurah(fullSurahTarget, settings.qariId)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#14532D] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] dark:hover:bg-[#6EE7B7] cursor-pointer whitespace-nowrap"
          >
            {isPlayingFullThisSurah ? (
              <Pause className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            {isPlayingFullThisSurah ? 'Pause Surah' : 'Play Full Surah'}
          </button>

          {ayahs.length > 0 && (
            <button
              type="button"
              onClick={handleListenAndReadClick}
              className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isPlayingViewAyahs
                  ? 'border-[#14532D] bg-[#14532D]/15 text-[#14532D] dark:border-[#34D399] dark:bg-[#34D399]/20 dark:text-[#34D399]'
                  : 'border-[#14532D]/40 bg-[#14532D]/8 text-[#14532D] hover:bg-[#14532D]/15 dark:border-[#34D399]/40 dark:bg-[#34D399]/10 dark:text-[#34D399]'
              }`}
            >
              {isPlayingViewAyahs ? (
                <Pause className="h-3 w-3 fill-current" />
              ) : (
                <Play className="h-3 w-3 fill-current" />
              )}
              {isPlayingViewAyahs
                ? `Pause Ayah ${activeViewAyah?.numberInSurah ?? ''}`
                : activeViewAyah
                  ? `Resume Ayah ${activeViewAyah.numberInSurah}`
                  : 'Listen & Read'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowPreferences((p) => !p)}
            aria-expanded={showPreferences}
            className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              showPreferences
                ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D] dark:border-[#34D399] dark:bg-[#34D399]/15 dark:text-[#34D399]'
                : 'border-[#E4DFD5] bg-white text-[#1C1917] hover:border-[#14532D]/40 dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Display
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
            }
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E4DFD5] bg-white text-[#57534E] hover:text-[#1C1917] dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#A3A096] dark:hover:text-[#F0ECE3] cursor-pointer"
          >
            {settings.theme === 'light' ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Reading Preferences Drawer */}
      {showPreferences && (
        <div className="mt-4 rounded-lg border border-[#E4DFD5] bg-white p-5 dark:border-[#252D28] dark:bg-[#161C18]">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Language Visibility */}
            <div>
              <p className="mb-2 text-xs font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                Visible Text
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['showArabic', 'Arabic'],
                    ['showEnglish', 'English'],
                    ['showUrdu', 'Urdu'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onUpdateSettings({ [key]: !settings[key] })}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      settings[key]
                        ? 'bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E]'
                        : 'bg-[#F2EEE6] text-[#57534E] dark:bg-[#212924] dark:text-[#A3A096]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Translation Selectors */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                English Translation
                <select
                  value={settings.englishEdition}
                  onChange={(e) => onUpdateSettings({ englishEdition: e.target.value })}
                  className="mt-1 block h-9 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-2.5 text-xs font-normal text-[#1C1917] dark:border-[#2C352F] dark:bg-[#1E2521] dark:text-[#F0ECE3]"
                >
                  {englishEditions.map((ed) => (
                    <option key={ed.id} value={ed.id}>
                      {ed.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                Urdu Translation
                <select
                  value={settings.urduEdition}
                  onChange={(e) => onUpdateSettings({ urduEdition: e.target.value })}
                  className="mt-1 block h-9 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-2.5 text-xs font-normal text-[#1C1917] dark:border-[#2C352F] dark:bg-[#1E2521] dark:text-[#F0ECE3]"
                >
                  {urduEditions.map((ed) => (
                    <option key={ed.id} value={ed.id}>
                      {ed.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Qari & Font Size */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                Qari Voice
                <select
                  value={settings.qariId}
                  onChange={(e) => onUpdateSettings({ qariId: e.target.value })}
                  className="mt-1 block h-9 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-2.5 text-xs font-normal text-[#1C1917] dark:border-[#2C352F] dark:bg-[#1E2521] dark:text-[#F0ECE3]"
                >
                  {QARIS.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.name}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <div className="flex items-center justify-between text-xs text-[#57534E] dark:text-[#A3A096]">
                  <span>Arabic Font Size</span>
                  <span className="tabular-nums">{settings.arabicFontSize}px</span>
                </div>
                <input
                  type="range"
                  min={24}
                  max={52}
                  step={2}
                  value={settings.arabicFontSize}
                  onChange={(e) => onUpdateSettings({ arabicFontSize: Number(e.target.value) })}
                  className="mt-1.5 w-full accent-[#14532D] dark:accent-[#34D399]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Surah / Juz Title Header */}
      <header className="mt-10 border-b border-[#E4DFD5] pb-8 text-center dark:border-[#252D28]">
        {mode === 'surah' && surahMeta ? (
          <>
            <p className="text-xs font-medium tracking-wider text-[#57534E] dark:text-[#A3A096] tabular-nums">
              Surah {surahMeta.number} · {surahMeta.revelationType} · {surahMeta.numberOfAyahs} Ayahs
            </p>
            <h1 className="mt-3 font-arabic text-5xl text-[#14532D] dark:text-[#34D399] sm:text-6xl">
              {surahMeta.name}
            </h1>
            <h2 className="mt-3 font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              {surahMeta.englishName}
            </h2>
            <p className="mt-1 text-sm text-[#57534E] dark:text-[#A3A096]">
              {surahMeta.englishNameTranslation} · Reciter: {activeQari.name}
            </p>

            {/* Bismillah Header (except Surah 1 & Surah 9) */}
            {surahMeta.number !== 1 && surahMeta.number !== 9 && (
              <p className="mt-8 font-arabic text-3xl text-[#1C1917] dark:text-[#F0ECE3] sm:text-4xl">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </p>
            )}
          </>
        ) : juzMeta ? (
          <>
            <p className="text-xs font-medium tracking-wider text-[#57534E] dark:text-[#A3A096] tabular-nums">
              Juz {juzMeta.number} of 30
            </p>
            <h1 className="mt-3 font-arabic text-5xl text-[#14532D] dark:text-[#34D399]">
              {juzMeta.arabicName}
            </h1>
            <h2 className="mt-3 font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              {juzMeta.englishName}
            </h2>
          </>
        ) : null}
      </header>

      {/* Loading / Error States */}
      {loading && (
        <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-[#57534E] dark:text-[#A3A096]">
          <Loader2 className="h-6 w-6 animate-spin text-[#14532D] dark:text-[#34D399]" />
          <span>Loading Arabic Uthmani script and translations...</span>
        </div>
      )}

      {error && !loading && (
        <div className="mt-10 rounded-lg border border-red-200 bg-red-50 p-8 text-center dark:border-red-900/50 dark:bg-red-950/30">
          <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-md bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Ayah List */}
      {!loading && !error && (
        <div className="divide-y divide-[#E4DFD5] dark:divide-[#252D28]">
          {ayahs.map((ayah, index) => {
            const id = `${ayah.surahNumber}:${ayah.numberInSurah}`;
            const isBookmarked = bookmarks.some((b) => b.id === id);
            const isActiveAyah = activeGlobalAyah === ayah.number;
            const isPlayingThis = isActiveAyah && isAudioPlaying;
            const prevSurah = index > 0 ? ayahs[index - 1].surahNumber : null;
            const showSurahBanner = mode === 'juz' && prevSurah !== ayah.surahNumber;

            return (
              <div key={`${ayah.number}-${id}`}>
                {showSurahBanner && (
                  <div className="my-6 border-y border-[#E4DFD5] bg-[#F2EEE6]/70 py-5 text-center dark:border-[#252D28] dark:bg-[#161C18]">
                    <p className="text-xs font-medium text-[#57534E] dark:text-[#A3A096] tabular-nums">
                      Surah {ayah.surahNumber} · {ayah.surahEnglishName}
                    </p>
                    <p className="mt-1 font-arabic text-3xl text-[#14532D] dark:text-[#34D399]">
                      {ayah.surahArabicName}
                    </p>
                    {ayah.surahNumber !== 1 && ayah.surahNumber !== 9 && ayah.numberInSurah === 1 && (
                      <p className="mt-3 font-arabic text-2xl text-[#1C1917] dark:text-[#F0ECE3]">
                        بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                      </p>
                    )}
                  </div>
                )}

                <article
                  id={`ayah-${ayah.surahNumber}-${ayah.numberInSurah}`}
                  data-global-ayah={ayah.number}
                  className={`py-8 transition-colors ${
                    isActiveAyah
                      ? 'rounded-lg bg-[#14532D]/[0.05] px-4 -mx-4 dark:bg-[#34D399]/[0.07]'
                      : ''
                  }`}
                >
                  {/* Ayah Meta & Action Row */}
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onSaveLastRead(ayah)}
                      title="Save as last read position"
                      className="text-xs font-semibold text-[#14532D] hover:underline dark:text-[#34D399] tabular-nums cursor-pointer"
                    >
                      {ayah.surahNumber}:{ayah.numberInSurah}
                      <span className="ml-2 font-normal text-[#78716C] dark:text-[#8E8B82]">
                        · Juz {ayah.juz} · Page {ayah.page}
                      </span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onPlayAyah(ayah, ayahs)}
                        aria-label={isPlayingThis ? `Pause ayah ${id}` : `Play ayah ${id}`}
                        className={`inline-flex h-8 items-center gap-1 rounded px-2 text-xs font-medium transition-colors cursor-pointer ${
                          isPlayingThis
                            ? 'bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E]'
                            : 'text-[#57534E] hover:bg-[#EBE6DF] hover:text-[#14532D] dark:text-[#A3A096] dark:hover:bg-[#1E2521] dark:hover:text-[#34D399]'
                        }`}
                      >
                        {isPlayingThis ? (
                          <Pause className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" />
                        )}
                        <span className="hidden sm:inline">
                          {isPlayingThis ? 'Pause' : 'Listen'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleBookmark(ayah)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark ayah'}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded transition-colors cursor-pointer ${
                          isBookmarked
                            ? 'text-[#14532D] dark:text-[#34D399]'
                            : 'text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#A3A096] dark:hover:bg-[#1E2521]'
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await copyPermalink(
                            getAyahPath(ayah.surahNumber, ayah.numberInSurah)
                          );
                          if (ok) {
                            setCopiedLinkId(id);
                            setTimeout(() => setCopiedLinkId(null), 1800);
                          }
                        }}
                        aria-label={`Copy direct link to ayah ${id}`}
                        title="Copy direct link"
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#A3A096] dark:hover:bg-[#1E2521] cursor-pointer"
                      >
                        {copiedLinkId === id ? (
                          <Check className="h-4 w-4 text-[#14532D] dark:text-[#34D399]" />
                        ) : (
                          <Link2 className="h-4 w-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(ayah)}
                        aria-label="Copy ayah"
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#A3A096] dark:hover:bg-[#1E2521] cursor-pointer"
                      >
                        {copiedId === id ? (
                          <Check className="h-4 w-4 text-[#14532D] dark:text-[#34D399]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Arabic Uthmani Text */}
                  {settings.showArabic && (
                    <p
                      className="mt-6 font-arabic text-right text-[#1C1917] dark:text-[#F0ECE3]"
                      style={{ fontSize: `${settings.arabicFontSize}px` }}
                    >
                      {ayah.arabic}{' '}
                      <span className="inline-block text-[0.72em] text-[#92400E] dark:text-[#F59E0B] mr-1">
                        ﴿{ayah.numberInSurah.toLocaleString('ar-EG')}﴾
                      </span>
                    </p>
                  )}

                  {/* English Translation */}
                  {settings.showEnglish && ayah.englishTranslation && (
                    <p
                      className="mt-5 max-w-3xl leading-relaxed text-[#2D2926] dark:text-[#E2DDD3]"
                      style={{ fontSize: `${settings.translationFontSize}px` }}
                    >
                      {ayah.englishTranslation}
                    </p>
                  )}

                  {/* Urdu Translation (Nastaliq) */}
                  {settings.showUrdu && ayah.urduTranslation && (
                    <p className="mt-5 font-urdu text-right text-xl text-[#44403C] dark:text-[#CAC5BA]">
                      {ayah.urduTranslation}
                    </p>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Mark Read & Prev/Next Controls */}
      {!loading && !error && (
        <div className="mt-12 flex flex-col gap-4 border-t border-[#E4DFD5] pt-8 dark:border-[#252D28] sm:flex-row sm:items-center sm:justify-between">
          <div>
            {mode === 'surah' && targetNumber > 1 && (
              <button
                type="button"
                onClick={() => onNavigateSurah(targetNumber - 1, 1)}
                className="inline-flex items-center gap-2 rounded-md border border-[#E4DFD5] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:border-[#14532D]/40 dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                {getSurahMeta(targetNumber - 1).englishName}
              </button>
            )}
            {mode === 'juz' && targetNumber > 1 && (
              <button
                type="button"
                onClick={() => onNavigateJuz(targetNumber - 1)}
                className="inline-flex items-center gap-2 rounded-md border border-[#E4DFD5] bg-white px-4 py-2.5 text-sm font-medium text-[#1C1917] hover:border-[#14532D]/40 dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous Juz ({targetNumber - 1})
              </button>
            )}
          </div>

          {mode === 'surah' && (
            <button
              type="button"
              onClick={() => onToggleCompleted(targetNumber)}
              className={`inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-[#14532D]/12 text-[#14532D] dark:bg-[#34D399]/18 dark:text-[#34D399]'
                  : 'border border-[#D6CEBE] bg-white text-[#1C1917] hover:border-[#14532D] dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Completed' : 'Mark Surah Complete'}
            </button>
          )}

          <div>
            {mode === 'surah' && targetNumber < 114 && (
              <button
                type="button"
                onClick={() => onNavigateSurah(targetNumber + 1, 1)}
                className="inline-flex items-center gap-2 rounded-md bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
              >
                {getSurahMeta(targetNumber + 1).englishName}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            {mode === 'juz' && targetNumber < 30 && (
              <button
                type="button"
                onClick={() => onNavigateJuz(targetNumber + 1)}
                className="inline-flex items-center gap-2 rounded-md bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
              >
                Next Juz ({targetNumber + 1})
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
