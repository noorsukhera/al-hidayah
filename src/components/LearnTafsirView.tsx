import { ArrowRight, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  NOORANI_LETTERS,
  POPULAR_TAFSIR,
  SHORT_SURAH_LESSONS,
  TAJWEED_RULES,
} from '../data/tafsirAndTajweed';

export type LearnTab = 'qaida' | 'tajweed' | 'words' | 'tafsir';

interface LearnTafsirViewProps {
  initialTab?: LearnTab;
  onTabChange?: (tab: LearnTab) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

function speakArabic(text: string, fallbackText?: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const voices = window.speechSynthesis.getVoices();
  const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
  const utter = new SpeechSynthesisUtterance(arVoice ? text : fallbackText || text);
  utter.lang = arVoice ? 'ar-SA' : 'en-US';
  if (arVoice) utter.voice = arVoice;
  utter.rate = 0.8;
  window.speechSynthesis.speak(utter);
}

export function LearnTafsirView({ initialTab = 'qaida', onTabChange, onOpenSurah }: LearnTafsirViewProps) {
  const [activeTab, setActiveTab] = useState<LearnTab>(initialTab);
  const [selectedLetterId, setSelectedLetterId] = useState<number>(1);
  const [selectedSurahLesson, setSelectedSurahLesson] = useState<number>(1);
  const [showUrduTafsir, setShowUrduTafsir] = useState(true);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const activeLetter = NOORANI_LETTERS.find((l) => l.id === selectedLetterId) || NOORANI_LETTERS[0];
  const activeLesson =
    SHORT_SURAH_LESSONS.find((s) => s.surahNumber === selectedSurahLesson) || SHORT_SURAH_LESSONS[0];

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DFD5] pb-6 dark:border-[#252D28]">
        <div>
          <p className="text-xs font-medium text-[#14532D] dark:text-[#34D399]">
            Al-Hidayah Academy
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3] sm:text-5xl">
            Learn Quran, Tajweed & Tafsir
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#57534E] dark:text-[#A3A096]">
            Master Arabic letters with Makharij, learn color-coded Tajweed rules, practice
            word-by-word meanings, and read short Surah Tafsir in English & Urdu.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-md bg-[#EBE6DF] p-1 dark:bg-[#1B221E]">
          {(
            [
              ['qaida', 'Noorani Qaida'],
              ['tajweed', 'Tajweed Rules'],
              ['words', 'Word by Word'],
              ['tafsir', 'Short Tafsir'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                onTabChange?.(id);
              }}
              className={`rounded px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                activeTab === id
                  ? 'bg-white text-[#1C1917] shadow-xs dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                  : 'text-[#57534E] dark:text-[#A3A096]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: NOORANI QAIDA */}
      {activeTab === 'qaida' && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="mb-3 text-xs text-[#57534E] dark:text-[#A3A096]">
              Tap any Arabic letter to hear its pronunciation and view its Makhraj (articulation point).
            </p>
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6" dir="rtl">
              {NOORANI_LETTERS.map((letter) => {
                const isActive = letter.id === selectedLetterId;
                return (
                  <button
                    key={letter.id}
                    type="button"
                    onClick={() => {
                      setSelectedLetterId(letter.id);
                      speakArabic(letter.arabic, letter.name);
                    }}
                    className={`flex flex-col items-center justify-center rounded-lg border py-4 transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#14532D] bg-[#14532D] text-white dark:border-[#34D399] dark:bg-[#34D399] dark:text-[#0B120E]'
                        : 'border-[#E4DFD5] bg-white text-[#1C1917] hover:border-[#14532D]/50 dark:border-[#252D28] dark:bg-[#161C18] dark:text-[#F0ECE3]'
                    }`}
                  >
                    <span className="font-arabic text-4xl leading-none">{letter.arabic}</span>
                    <span className="mt-2 text-[11px] font-medium opacity-85" dir="ltr">
                      {letter.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 text-center dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <p className="text-xs font-medium text-[#14532D] dark:text-[#34D399]">
              Articulation Group · {activeLetter.group}
            </p>
            <p className="mt-4 font-arabic text-8xl leading-none text-[#1C1917] dark:text-[#F0ECE3]">
              {activeLetter.arabic}
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              {activeLetter.name}
            </h2>
            <p className="mt-1 font-urdu text-xl text-[#14532D] dark:text-[#34D399]" dir="rtl">
              {activeLetter.urduName}
            </p>
            <p className="mt-2 text-xs font-semibold text-[#57534E] dark:text-[#A3A096]">
              Sound: /{activeLetter.sound}/
            </p>
            <p className="mt-4 border-t border-[#E4DFD5] pt-4 text-left text-xs leading-relaxed text-[#332E2A] dark:border-[#252D28] dark:text-[#DFDBD1]">
              <strong>Makhraj:</strong> {activeLetter.makhraj}
            </p>
            <button
              type="button"
              onClick={() => speakArabic(activeLetter.arabic, activeLetter.name)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#14532D] py-2.5 text-xs font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              Listen to Pronunciation
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: TAJWEED RULES */}
      {activeTab === 'tajweed' && (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {TAJWEED_RULES.map((rule) => (
            <article
              key={rule.id}
              className="flex flex-col justify-between rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className="inline-block h-1.5 w-10 rounded-full"
                      style={{ backgroundColor: rule.accentColor }}
                    />
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-[#57534E] dark:text-[#A3A096]">
                      {rule.category}
                    </p>
                    <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                      {rule.name}
                    </h2>
                    <p className="font-urdu text-sm text-[#14532D] dark:text-[#34D399]" dir="rtl">
                      {rule.urduName}
                    </p>
                  </div>
                  <span className="font-arabic text-2xl text-[#14532D] dark:text-[#34D399]">
                    {rule.arabicName}
                  </span>
                </div>

                <p className="mt-3 text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                  Letters: <span className="font-arabic text-lg text-[#1C1917] dark:text-[#F0ECE3]">{rule.letters}</span>
                </p>

                <p className="mt-2 text-sm leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]">
                  {rule.explanation}
                </p>

                <div className="mt-4 flex items-center justify-between rounded-lg bg-[#F8F6F1] px-4 py-3 dark:bg-[#1B221E]">
                  <div>
                    <p className="font-arabic text-3xl text-[#1C1917] dark:text-[#F0ECE3]" dir="rtl">
                      {rule.exampleArabic}
                    </p>
                    <p className="text-xs italic text-[#57534E] dark:text-[#A3A096]">
                      {rule.exampleTranslit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakArabic(rule.exampleArabic, rule.exampleTranslit)}
                    aria-label={`Play example for ${rule.name}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#14532D]/35 text-[#14532D] hover:bg-[#14532D] hover:text-white dark:border-[#34D399]/35 dark:text-[#34D399] cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-xs text-[#57534E] dark:text-[#A3A096]">
                <strong>Practice tip:</strong> {rule.tip}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* TAB 3: WORD BY WORD */}
      {activeTab === 'words' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap gap-2">
            {SHORT_SURAH_LESSONS.map((s) => (
              <button
                key={s.surahNumber}
                type="button"
                onClick={() => setSelectedSurahLesson(s.surahNumber)}
                className={`rounded-md border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  s.surahNumber === selectedSurahLesson
                    ? 'border-[#14532D] bg-[#14532D] text-white dark:border-[#34D399] dark:bg-[#34D399] dark:text-[#0B120E]'
                    : 'border-[#E4DFD5] bg-white text-[#1C1917] dark:border-[#252D28] dark:bg-[#161C18] dark:text-[#F0ECE3]'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4DFD5] bg-white p-5 dark:border-[#252D28] dark:bg-[#161C18]">
            <div>
              <p className="font-arabic text-2xl text-[#14532D] dark:text-[#34D399]">
                {activeLesson.arabicTitle}
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                {activeLesson.title}
              </h2>
              <p className="mt-1 text-xs text-[#57534E] dark:text-[#A3A096]">
                {activeLesson.revelation} · {activeLesson.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenSurah(activeLesson.surahNumber, 1)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
            >
              Read Full Surah
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" dir="rtl">
            {activeLesson.words.map((w, i) => (
              <button
                key={`${w.arabic}-${i}`}
                type="button"
                onClick={() => speakArabic(w.arabic, w.transliteration)}
                className="flex flex-col items-center rounded-xl border border-[#E4DFD5] bg-white p-4 text-center transition-colors hover:border-[#14532D]/50 dark:border-[#252D28] dark:bg-[#161C18] cursor-pointer"
              >
                <span className="font-arabic text-3xl text-[#1C1917] dark:text-[#F0ECE3]">
                  {w.arabic}
                </span>
                <span className="mt-2 text-xs font-semibold italic text-[#14532D] dark:text-[#34D399]" dir="ltr">
                  {w.transliteration}
                </span>
                <span className="mt-1 text-xs text-[#332E2A] dark:text-[#DFDBD1]" dir="ltr">
                  {w.english}
                </span>
                <span className="mt-1 font-urdu text-sm text-[#57534E] dark:text-[#A3A096]">
                  {w.urdu}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SHORT TAFSIR */}
      {activeTab === 'tafsir' && (
        <div className="mt-8 space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#57534E] dark:text-[#A3A096]">
              Concise thematic context and practical lessons from beloved Surahs and verses.
            </p>
            <button
              type="button"
              onClick={() => setShowUrduTafsir((prev) => !prev)}
              className="rounded-md border border-[#E4DFD5] bg-white px-3 py-1.5 text-xs font-semibold text-[#14532D] dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#34D399] cursor-pointer"
            >
              {showUrduTafsir ? 'Hide Urdu Summary' : 'Show Urdu Summary'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {POPULAR_TAFSIR.map((t) => (
              <article
                key={t.id}
                className="flex flex-col justify-between rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#14532D] dark:text-[#34D399]">
                        Surah {t.surahNumber}
                        {t.ayahRange ? `:${t.ayahRange}` : ''}
                      </p>
                      <h2 className="mt-0.5 font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                        {t.title}
                      </h2>
                    </div>
                    <span className="font-arabic text-xl text-[#14532D] dark:text-[#34D399]">
                      {t.arabicTitle}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]">
                    {t.englishContext}
                  </p>

                  <ul className="mt-3 space-y-1.5 text-xs text-[#57534E] dark:text-[#A3A096]">
                    {t.englishLessons.map((lesson, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14532D] dark:bg-[#34D399]" />
                        <span>{lesson}</span>
                      </li>
                    ))}
                  </ul>

                  {showUrduTafsir && (
                    <div className="mt-4 border-t border-[#E4DFD5] pt-3 dark:border-[#252D28]" dir="rtl">
                      <p className="font-urdu text-sm font-semibold text-[#14532D] dark:text-[#34D399]">
                        {t.urduTitle}
                      </p>
                      <p className="mt-1 font-urdu text-base leading-[2.1] text-[#1C1917] dark:text-[#F0ECE3]">
                        {t.urduSummary}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenSurah(t.surahNumber, t.ayahRange ? Number(t.ayahRange) : 1)
                  }
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:underline dark:text-[#34D399] cursor-pointer"
                >
                  Open in Quran Reader
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
