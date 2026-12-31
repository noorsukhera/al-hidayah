import { ArrowRight, BookOpen, Loader2, Square, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getAyahMp3Url, getQariById, QARIS } from '../data/quranMeta';
import {
  NOORANI_LETTERS,
  POPULAR_TAFSIR,
  SHORT_SURAH_LESSONS,
  TAJWEED_RULES,
  WBW_AUDIO_BASE,
} from '../data/tafsirAndTajweed';
import { getCardMotifClass, getPatternCardClass } from '../utils/cardTheme';

const TAJWEED_CAT_TONE: Record<string, string> = {
  'Noon Sakinah': 'card-emerald',
  'Meem Sakinah': 'card-sapphire',
  'Madd (Elongation)': 'card-amber',
  'Qalqalah & Heavy Letters': 'card-burgundy',
  'Lam & Stopping Rules': 'card-teal',
};

export type LearnTab = 'qaida' | 'tajweed' | 'words' | 'tafsir';

interface LearnTafsirViewProps {
  initialTab?: LearnTab;
  onTabChange?: (tab: LearnTab) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

const TAJWEED_QARI_IDS = ['husary', 'alafasy', 'minshawi', 'maher', 'abdulbasit'] as const;

export function LearnTafsirView({ initialTab = 'qaida', onTabChange, onOpenSurah }: LearnTafsirViewProps) {
  const [activeTab, setActiveTab] = useState<LearnTab>(initialTab);
  const [selectedLetterId, setSelectedLetterId] = useState<number>(1);
  const [selectedSurahLesson, setSelectedSurahLesson] = useState<number>(1);
  const [selectedTajweedQariId, setSelectedTajweedQariId] = useState<string>('husary');
  const [showUrduTafsir, setShowUrduTafsir] = useState(true);

  // Real Qari / Human MP3 Playback State (Zero synthetic/AI voices)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sessionIdRef = useRef(0);
  const queueRef = useRef<string[]>([]);
  const queueIdxRef = useRef(0);

  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const selectedTajweedQari = getQariById(selectedTajweedQariId);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const stopAudio = useCallback(() => {
    sessionIdRef.current += 1;
    queueRef.current = [];
    queueIdxRef.current = 0;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setPlayingKey(null);
    setLoadingKey(null);
  }, []);

  // Coordinate exclusively with Surah & 99 Names players so two voices never overlap
  useEffect(() => {
    const onClaim = (ev: Event) => {
      const owner = (ev as CustomEvent<{ owner?: string }>).detail?.owner;
      if (owner && owner !== 'learn') {
        stopAudio();
      }
    };
    window.addEventListener('alhidayah:audio-claim', onClaim);
    return () => {
      window.removeEventListener('alhidayah:audio-claim', onClaim);
      stopAudio();
    };
  }, [stopAudio]);

  const playUrlSequence = useCallback(
    (urls: string[], key: string) => {
      const audio = audioRef.current;
      if (!audio || urls.length === 0) return;

      // Clicking the active item toggles playback off cleanly
      if (playingKey === key || loadingKey === key) {
        stopAudio();
        return;
      }

      window.dispatchEvent(new CustomEvent('alhidayah:audio-claim', { detail: { owner: 'learn' } }));
      const mySession = ++sessionIdRef.current;
      queueRef.current = urls;
      queueIdxRef.current = 0;

      setAudioError(null);
      setLoadingKey(key);
      setPlayingKey(null);

      const startIndex = (idx: number) => {
        if (sessionIdRef.current !== mySession) return;
        const url = queueRef.current[idx];
        if (!url) {
          setPlayingKey(null);
          setLoadingKey(null);
          return;
        }
        audio.src = url;
        audio
          .play()
          .then(() => {
            if (sessionIdRef.current !== mySession) return;
            setLoadingKey(null);
            setPlayingKey(key);
            if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
              try {
                navigator.mediaSession.metadata = new MediaMetadata({
                  title: key.startsWith('tajweed-')
                    ? `Tajweed Practice · ${selectedTajweedQari.name}`
                    : key.startsWith('word-')
                      ? 'Quran Word-by-Word Recitation'
                      : 'Noorani Qaida Pronunciation',
                  artist: key.startsWith('tajweed-') ? selectedTajweedQari.name : 'Al-Hidayah Academy',
                  album: 'Al-Hidayah — Learn Quran & Tajweed',
                  artwork: [{ src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' }],
                });
                navigator.mediaSession.playbackState = 'playing';
              } catch {
                // Ignore MediaSession errors
              }
            }
          })
          .catch(() => {
            if (sessionIdRef.current !== mySession) return;
            setLoadingKey(null);
            setPlayingKey(null);
            setAudioError('Unable to stream Qari audio right now. Please check your connection or switch Qari.');
          });
      };

      audio.onended = () => {
        if (sessionIdRef.current !== mySession) return;
        const nextIdx = queueIdxRef.current + 1;
        if (nextIdx < queueRef.current.length) {
          queueIdxRef.current = nextIdx;
          startIndex(nextIdx);
        } else {
          setPlayingKey(null);
          setLoadingKey(null);
        }
      };

      audio.onerror = () => {
        if (sessionIdRef.current !== mySession) return;
        setLoadingKey(null);
        setPlayingKey(null);
        setAudioError('Audio track unavailable for this selection. Please try another Qari.');
      };

      startIndex(0);
    },
    [loadingKey, playingKey, stopAudio]
  );

  const activeLetter = NOORANI_LETTERS.find((l) => l.id === selectedLetterId) || NOORANI_LETTERS[0];
  const activeLesson =
    SHORT_SURAH_LESSONS.find((s) => s.surahNumber === selectedSurahLesson) || SHORT_SURAH_LESSONS[0];
  const availableTajweedQaris = TAJWEED_QARI_IDS.map((id) =>
    QARIS.find((q) => q.id === id)
  ).filter((q): q is NonNullable<typeof q> => Boolean(q));

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <audio ref={audioRef} preload="none" />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DFD5] pb-6 dark:border-[#252D28]">
        <div>
          <p className="text-xs font-medium text-[#14532D] dark:text-[#34D399]">
            Al-Hidayah Academy · Authentic Reciter Audio
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3] sm:text-5xl">
            Learn Quran, Tajweed & Tafsir
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#57534E] dark:text-[#A3A096]">
            Master Arabic letters with Makharij, hear real Qari Tajweed examples from the Quran,
            practice word-by-word Qari recitation, and read short Surah Tafsir in English & Urdu.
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
                stopAudio();
                setAudioError(null);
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

      {audioError && (
        <div className="mt-4 rounded-lg border border-amber-300/60 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-200">
          {audioError}
        </div>
      )}

      {/* TAB 1: NOORANI QAIDA */}
      {activeTab === 'qaida' && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="mb-3 text-xs text-[#57534E] dark:text-[#A3A096]">
              Tap any Arabic letter to hear authentic recorded Arabic pronunciation and view its Makhraj (articulation point).
            </p>
            <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6" dir="rtl">
              {NOORANI_LETTERS.map((letter, idx) => {
                const isActive = letter.id === selectedLetterId;
                const key = `letter-${letter.id}`;
                const isPlaying = playingKey === key;
                return (
                  <button
                    key={letter.id}
                    type="button"
                    onClick={() => {
                      setSelectedLetterId(letter.id);
                      playUrlSequence([letter.audioUrl], key);
                    }}
                    className={`${
                      isActive ? 'card-emerald ring-2 ring-[#34D399]' : getPatternCardClass(idx)
                    } card-emerald-hover relative flex flex-col items-center justify-center rounded-2xl py-4 text-white transition-all cursor-pointer`}
                  >
                    {isPlaying && (
                      <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#E6CB8E] animate-ping" />
                    )}
                    <span className="font-arabic text-4xl leading-none text-[#E6CB8E]">
                      {letter.arabic}
                    </span>
                    <span className="mt-2 text-[11px] font-semibold text-white/90" dir="ltr">
                      {letter.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card-sapphire rounded-2xl p-6 text-center text-white lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6CB8E]">
              Articulation Group · {activeLetter.group}
            </p>
            <p className="mt-4 font-arabic text-8xl leading-none text-[#ECFDF5]">
              {activeLetter.arabic}
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold text-white">
              {activeLetter.name}
            </h2>
            <p className="mt-1 font-urdu text-xl text-[#E6CB8E]" dir="rtl">
              {activeLetter.urduName}
            </p>
            <p className="mt-2 text-xs font-semibold text-white/80">
              Sound: /{activeLetter.sound}/
            </p>
            <p className="mt-4 border-t border-white/15 pt-4 text-left text-xs leading-relaxed text-white/85">
              <strong className="text-[#E6CB8E]">Makhraj:</strong> {activeLetter.makhraj}
            </p>
            <button
              type="button"
              onClick={() => playUrlSequence([activeLetter.audioUrl], `letter-${activeLetter.id}`)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#34D399] py-2.5 text-xs font-semibold text-[#0A100D] hover:bg-[#6EE7B7] cursor-pointer"
            >
              {loadingKey === `letter-${activeLetter.id}` ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : playingKey === `letter-${activeLetter.id}` ? (
                <Square className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
              {playingKey === `letter-${activeLetter.id}`
                ? 'Stop Pronunciation'
                : 'Listen to Human Recitation'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: TAJWEED RULES */}
      {activeTab === 'tajweed' && (
        <div className="mt-8 space-y-5">
          <div className="card-emerald motif-kufic relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl p-5 text-white">
            <div className="relative z-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6CB8E]">
                100% Real Qari Tajweed Recitation
              </p>
              <p className="mt-1 text-xs text-white/85">
                Each Tajweed rule plays the exact Quranic verse in your selected Qari’s voice so you hear the connected rule accurately.
              </p>
            </div>
            <div className="relative z-10 flex items-center gap-2">
              <label
                htmlFor="tajweed-qari-select"
                className="text-xs font-medium text-[#E6CB8E]"
              >
                Qari Voice:
              </label>
              <select
                id="tajweed-qari-select"
                value={selectedTajweedQariId}
                onChange={(e) => {
                  stopAudio();
                  setSelectedTajweedQariId(e.target.value);
                }}
                className="h-9 rounded-lg border border-white/25 bg-black/25 px-3 text-xs font-semibold text-white focus:border-[#34D399] focus:outline-none cursor-pointer"
              >
                {availableTajweedQaris.map((q) => (
                  <option key={q.id} value={q.id} className="text-[#1C1917]">
                    {q.name}
                    {q.id === 'husary' ? ' (Tajweed Teacher)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {TAJWEED_RULES.map((rule, idx) => {
              const key = `tajweed-${rule.id}`;
              const isPlaying = playingKey === key;
              const isLoading = loadingKey === key;
              const ayahAudioUrl = getAyahMp3Url(selectedTajweedQari, rule.globalAyahNumber);
              const baseTone = TAJWEED_CAT_TONE[rule.category];
              const toneClass = baseTone
                ? `${baseTone} ${getCardMotifClass(idx)}`
                : getPatternCardClass(idx);

              return (
                <article
                  key={rule.id}
                  className={`${toneClass} card-emerald-hover flex flex-col justify-between rounded-2xl p-6 text-white`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span
                          className="inline-block h-1.5 w-10 rounded-full"
                          style={{ backgroundColor: rule.accentColor }}
                        />
                        <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-[#E6CB8E]">
                          {rule.category} · {rule.verseRefLabel}
                        </p>
                        <h2 className="mt-0.5 font-display text-2xl font-semibold text-white">
                          {rule.name}
                        </h2>
                        <p className="font-urdu text-sm text-[#6EE7B7]" dir="rtl">
                          {rule.urduName}
                        </p>
                      </div>
                      <span className="font-arabic text-2xl text-[#E6CB8E]">
                        {rule.arabicName}
                      </span>
                    </div>

                    <p className="mt-3 text-xs font-medium text-white/80">
                      Letters:{' '}
                      <span className="font-arabic text-lg text-[#ECFDF5]">
                        {rule.letters}
                      </span>
                    </p>

                    <p className="mt-2 text-sm leading-relaxed text-white/85">
                      {rule.explanation}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/25 px-4 py-3">
                      <div>
                        <p className="font-arabic text-3xl text-[#ECFDF5]" dir="rtl">
                          {rule.exampleArabic}
                        </p>
                        <p className="text-xs italic text-white/75">
                          {rule.exampleTranslit}
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-[#E6CB8E]">
                          {isPlaying
                            ? `Reciting by ${selectedTajweedQari.name}...`
                            : `Qari Ayah Audio · ${rule.verseRefLabel}`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => playUrlSequence([ayahAudioUrl], key)}
                          aria-label={
                            isPlaying
                              ? `Stop Qari recitation for ${rule.name}`
                              : `Play Qari recitation for ${rule.name}`
                          }
                          title={`Listen to ${selectedTajweedQari.name} recite ${rule.verseRefLabel}`}
                          className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                            isPlaying
                              ? 'bg-[#34D399] text-[#0A100D]'
                              : 'border border-[#D4B06A]/45 bg-white/10 text-[#E6CB8E] hover:bg-[#34D399] hover:text-[#0A100D] hover:border-[#34D399]'
                          }`}
                        >
                          {isLoading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : isPlaying ? (
                            <Square className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                          <span>{isPlaying ? 'Stop' : 'Qari'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
                    <p>
                      <strong className="text-[#E6CB8E]">Practice tip:</strong> {rule.tip}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenSurah(rule.surahNumber, rule.ayahNumber)}
                      className="inline-flex items-center gap-1 font-semibold text-[#6EE7B7] hover:underline cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Open {rule.surahNumber}:{rule.ayahNumber}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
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
                onClick={() => {
                  stopAudio();
                  setSelectedSurahLesson(s.surahNumber);
                }}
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

          <div className="card-emerald motif-trellis relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl p-6 text-white">
            <div className="relative z-10">
              <p className="font-arabic text-2xl text-[#E6CB8E]">
                {activeLesson.arabicTitle}
              </p>
              <h2 className="font-display text-3xl font-semibold text-white">
                {activeLesson.title}
              </h2>
              <p className="mt-1 text-xs text-white/80">
                {activeLesson.revelation} · {activeLesson.summary} · Tap any word to hear Qari word-by-word audio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenSurah(activeLesson.surahNumber, 1)}
              className="relative z-10 inline-flex items-center gap-1.5 rounded-lg bg-[#34D399] px-4 py-2.5 text-xs font-semibold text-[#0B120E] hover:bg-[#6EE7B7] cursor-pointer"
            >
              Read Full Surah
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4" dir="rtl">
            {activeLesson.words.map((w, i) => {
              const key = `word-${activeLesson.surahNumber}-${i}`;
              const isPlaying = playingKey === key;
              const isLoading = loadingKey === key;
              const wordUrls = w.audioPaths.map((p) => `${WBW_AUDIO_BASE}${p}`);

              return (
                <button
                  key={`${w.arabic}-${i}`}
                  type="button"
                  onClick={() => playUrlSequence(wordUrls, key)}
                  className={`${
                    isPlaying ? 'card-emerald ring-2 ring-[#34D399]' : getPatternCardClass(i)
                  } card-emerald-hover relative flex flex-col items-center rounded-2xl p-4 text-center text-white transition-all cursor-pointer`}
                >
                  <span className={`absolute left-3 top-3 ${isPlaying ? 'text-[#34D399]' : 'text-[#E6CB8E]'}`}>
                    {isLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : isPlaying ? (
                      <Square className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 opacity-75" />
                    )}
                  </span>
                  <span className="font-arabic text-3xl text-[#ECFDF5]">
                    {w.arabic}
                  </span>
                  <span className="mt-2 text-xs font-semibold italic text-[#6EE7B7]" dir="ltr">
                    {w.transliteration}
                  </span>
                  <span className="mt-1 text-xs text-white/90" dir="ltr">
                    {w.english}
                  </span>
                  <span className="mt-1 font-urdu text-sm text-[#E6CB8E]">
                    {w.urdu}
                  </span>
                </button>
              );
            })}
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
            {POPULAR_TAFSIR.map((t, idx) => (
              <article
                key={t.id}
                className={`${getPatternCardClass(idx + 2)} card-emerald-hover flex flex-col justify-between rounded-2xl p-6 text-white`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#E6CB8E]">
                        Surah {t.surahNumber}
                        {t.ayahRange ? `:${t.ayahRange}` : ''}
                      </p>
                      <h2 className="mt-0.5 font-display text-2xl font-semibold text-white">
                        {t.title}
                      </h2>
                    </div>
                    <span className="font-arabic text-xl text-[#E6CB8E]">
                      {t.arabicTitle}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-white/85">
                    {t.englishContext}
                  </p>

                  <ul className="mt-3 space-y-1.5 text-xs text-white/80">
                    {t.englishLessons.map((lesson, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#34D399]" />
                        <span>{lesson}</span>
                      </li>
                    ))}
                  </ul>

                  {showUrduTafsir && (
                    <div className="mt-4 border-t border-white/15 pt-3" dir="rtl">
                      <p className="font-urdu text-sm font-semibold text-[#6EE7B7]">
                        {t.urduTitle}
                      </p>
                      <p className="mt-1 font-urdu text-base leading-[2.1] text-[#E6CB8E]">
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
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7B7] hover:underline cursor-pointer"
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
