import { BookOpen, Download, Pause, Play, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AudioTrack, Qari } from '../types';
import { getFullSurahMp3Url, getQariById, QARIS, SURAHS } from '../data/quranMeta';

interface AudioHubViewProps {
  selectedQariId: string;
  activeTrack: AudioTrack | null;
  isAudioPlaying: boolean;
  onSelectQari: (qariId: string) => void;
  onPlaySurah: (surahNumber: number, qariId: string) => void;
  onOpenSurah: (surahNumber: number) => void;
  onOpenStudio: () => void;
}

export function AudioHubView({
  selectedQariId,
  activeTrack,
  isAudioPlaying,
  onSelectQari,
  onPlaySurah,
  onOpenSurah,
  onOpenStudio,
}: AudioHubViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [domeImgError, setDomeImgError] = useState(false);

  const activeQari: Qari = getQariById(selectedQariId);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(q) ||
        String(s.number) === q
    );
  }, [searchQuery]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Acoustic Dome Hero Banner */}
      <div className="relative overflow-hidden rounded-lg bg-[#242B27]">
        {!domeImgError ? (
          <img
            src="/src/assets/images/audio_acoustic_dome_1797767940782.jpg"
            alt="Serene limestone geometric mosque dome lit softly by clerestory windows"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            onError={() => setDomeImgError(true)}
            className="h-64 w-full object-cover sm:h-72"
          />
        ) : (
          <div className="h-64 w-full bg-gradient-to-br from-[#14532D] to-[#0D1912] sm:h-72" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/30" />
        <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10">
          <p className="text-xs font-medium text-white/80">
            Complete MP3 Recitations · {QARIS.length} Renowned Qaris · 114 Surahs Each
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-white sm:text-5xl">
            Audio Recitation Library
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/85">
            Stream or download full-Surah MP3 recitations in crystal-clear quality. Choose your
            preferred Qari voice below and launch the immersive player with rotating Islamic scenes.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-2 rounded-md bg-[#34D399] px-4 py-2 text-xs font-semibold text-[#0A100D] transition-colors hover:bg-[#6EE7B7] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Open Immersive Player
            </button>
          </div>
        </div>
      </div>

      {/* Qari Voice Selector Grid */}
      <div className="mt-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
            Select Qari Voice
          </h2>
          <span className="text-xs text-[#57534E] dark:text-[#A3A096]">
            Active: {activeQari.name}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QARIS.map((qari) => {
            const isSelected = qari.id === selectedQariId;
            return (
              <button
                key={qari.id}
                type="button"
                onClick={() => onSelectQari(qari.id)}
                className={`flex flex-col items-start rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#14532D] bg-[#14532D]/[0.05] dark:border-[#34D399] dark:bg-[#34D399]/[0.08]'
                    : 'border-[#E4DFD5] bg-white hover:border-[#14532D]/40 dark:border-[#252D28] dark:bg-[#161C18] dark:hover:border-[#34D399]/40'
                }`}
              >
                <span className="font-arabic text-xl text-[#14532D] dark:text-[#34D399]">
                  {qari.arabicName}
                </span>
                <span className="mt-1 text-sm font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                  {qari.name}
                </span>
                <span className="mt-0.5 text-xs text-[#57534E] dark:text-[#A3A096]">
                  {qari.country} · {qari.style}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Surah MP3 Playlist */}
      <div className="mt-12">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              Surah MP3 Collection
            </h2>
            <p className="text-xs text-[#57534E] dark:text-[#A3A096]">
              Recited by {activeQari.name} ({activeQari.arabicName})
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter Surahs..."
              className="h-10 w-full rounded-md border border-[#E4DFD5] bg-white pl-10 pr-4 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#14532D] focus:outline-none dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#E4DFD5] bg-white dark:border-[#252D28] dark:bg-[#161C18]">
          <div className="divide-y divide-[#E4DFD5]/70 dark:divide-[#252D28]">
            {filteredSurahs.map((surah) => {
              const isCurrent =
                activeTrack?.mode === 'surah' &&
                activeTrack.surahNumber === surah.number &&
                activeTrack.qariId === selectedQariId;
              const isPlayingThis = isCurrent && isAudioPlaying;
              const mp3Url = getFullSurahMp3Url(activeQari, surah.number);

              return (
                <div
                  key={surah.number}
                  className={`flex items-center justify-between gap-4 px-4 py-3.5 transition-colors sm:px-6 ${
                    isCurrent
                      ? 'bg-[#14532D]/[0.05] dark:bg-[#34D399]/[0.07]'
                      : 'hover:bg-[#F8F6F1] dark:hover:bg-[#1B221E]'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onPlaySurah(surah.number, selectedQariId)}
                      aria-label={isPlayingThis ? `Pause ${surah.englishName}` : `Play ${surah.englishName}`}
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                        isPlayingThis
                          ? 'border-[#14532D] bg-[#14532D] text-white dark:border-[#34D399] dark:bg-[#34D399] dark:text-[#0B120E]'
                          : 'border-[#E4DFD5] text-[#1C1917] hover:border-[#14532D] hover:text-[#14532D] dark:border-[#2C352F] dark:text-[#F0ECE3] dark:hover:border-[#34D399] dark:hover:text-[#34D399]'
                      }`}
                    >
                      {isPlayingThis ? (
                        <Pause className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-[#78716C] tabular-nums w-7 shrink-0">
                          {String(surah.number).padStart(3, '0')}
                        </span>
                        <span className="truncate text-sm font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                          {surah.englishName}
                        </span>
                        <span className="hidden sm:inline text-xs text-[#57534E] dark:text-[#A3A096] truncate">
                          · {surah.englishNameTranslation}
                        </span>
                      </div>
                      <p className="ml-9 text-xs text-[#57534E] dark:text-[#A3A096] tabular-nums">
                        {surah.revelationType} · {surah.numberOfAyahs} Ayahs
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden md:inline font-arabic text-xl text-[#14532D] dark:text-[#34D399]">
                      {surah.name}
                    </span>

                    <button
                      type="button"
                      onClick={() => onOpenSurah(surah.number)}
                      title="Read Surah"
                      aria-label={`Read Surah ${surah.englishName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#57534E] hover:bg-[#EBE6DF] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:bg-[#252E28] dark:hover:text-[#F0ECE3] cursor-pointer"
                    >
                      <BookOpen className="h-4 w-4" />
                    </button>

                    <a
                      href={mp3Url}
                      download
                      rel="noopener noreferrer"
                      title="Download MP3"
                      aria-label={`Download Surah ${surah.englishName} MP3`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#57534E] hover:bg-[#EBE6DF] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:bg-[#252E28] dark:hover:text-[#F0ECE3]"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
