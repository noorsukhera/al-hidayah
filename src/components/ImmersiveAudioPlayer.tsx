import {
  BookOpen,
  ChevronDown,
  Download,
  Image as ImageIcon,
  Loader2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AudioTrack, AyahData, ReaderSettings } from '../types';
import { getQariById, getSurahMeta, QARIS } from '../data/quranMeta';
import { fetchSurahAyahs } from '../services/quranApi';

const BACKGROUNDS = [
  {
    src: '/src/assets/images/player_bg_night_courtyard_1797771087573.jpg',
    caption: 'Twilight Courtyard & Reflecting Pool',
  },
  {
    src: '/src/assets/images/hero_quran_sanctuary_1797767938675.jpg',
    caption: 'Dawn Mashrabiya Sanctuary Library',
  },
  {
    src: '/src/assets/images/player_bg_crescent_arches_1797771086475.jpg',
    caption: 'Golden Sunset Horseshoe Colonnade',
  },
  {
    src: '/src/assets/images/audio_acoustic_dome_1797767940782.jpg',
    caption: 'Clerestory Limestone Acoustic Dome',
  },
  {
    src: '/src/assets/images/topic_worship_arch_1797767941079.jpg',
    caption: 'Morning Courtyard Stone Arches',
  },
  {
    src: '/src/assets/images/topic_knowledge_manuscript_1797767939743.jpg',
    caption: 'Classical Manuscript Study',
  },
];

interface ImmersiveAudioPlayerProps {
  isOpen: boolean;
  track: AudioTrack | null;
  settings: ReaderSettings;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  currentTime: number;
  duration: number;
  playbackRate: number;
  volume: number;
  isMuted: boolean;
  repeatMode: boolean;
  onClose: () => void;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onCycleSpeed: () => void;
  onToggleRepeat: () => void;
  onChangeQari: (qariId: string) => void;
  onPlayAyah: (ayah: AyahData, playlist: AyahData[]) => void;
  onPlayFullSurah?: (surahNumber: number) => void;
  onOpenFullReader: (surahNumber: number, ayahNumber?: number) => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function ImmersiveAudioPlayer({
  isOpen,
  track,
  settings,
  isPlaying,
  isLoading,
  error,
  currentTime,
  duration,
  playbackRate,
  volume,
  isMuted,
  repeatMode,
  onClose,
  onTogglePlay,
  onSeek,
  onNext,
  onPrev,
  onVolumeChange,
  onToggleMute,
  onCycleSpeed,
  onToggleRepeat,
  onChangeQari,
  onPlayAyah,
  onPlayFullSurah,
  onOpenFullReader,
}: ImmersiveAudioPlayerProps) {
  const [bgIndex, setBgIndex] = useState(0);
  const [autoRotateBg, setAutoRotateBg] = useState(true);
  const [showReadAlong, setShowReadAlong] = useState(true);
  const [surahAyahs, setSurahAyahs] = useState<AyahData[]>([]);
  const [loadingAyahs, setLoadingAyahs] = useState(false);

  // Automatic Islamic background rotation every 9 seconds
  useEffect(() => {
    if (!isOpen || !autoRotateBg) return;
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % BACKGROUNDS.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [isOpen, autoRotateBg]);

  // Lock body scroll while immersive player overlay is open
  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  // Fetch Surah verses for synchronized Listen & Read inside the player
  useEffect(() => {
    if (!isOpen || !track || !showReadAlong) return;
    let active = true;
    setSurahAyahs([]);
    setLoadingAyahs(true);
    fetchSurahAyahs(track.surahNumber, settings.englishEdition, settings.urduEdition)
      .then((data) => {
        if (!active) return;
        setSurahAyahs(data);
        setLoadingAyahs(false);
      })
      .catch(() => {
        if (active) setLoadingAyahs(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, track?.surahNumber, showReadAlong, settings.englishEdition, settings.urduEdition]);

  // Smoothly auto-scroll to active ayah inside the read-along pane
  useEffect(() => {
    if (!isOpen || !track?.globalAyahNumber) return;
    const el = document.getElementById(`studio-ayah-${track.globalAyahNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isOpen, track?.globalAyahNumber]);

  if (!isOpen || !track) return null;

  const qari = getQariById(track.qariId);
  const surahMeta = getSurahMeta(track.surahNumber);
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Immersive Quran Audio Player"
      className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-[#0A100D] text-white"
    >
      {/* Cross-fading automatic Islamic architectural backgrounds */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {BACKGROUNDS.map((bg, idx) => (
          <img
            key={bg.src}
            src={bg.src}
            alt={bg.caption}
            referrerPolicy="no-referrer"
            loading={idx === bgIndex ? 'eager' : 'lazy'}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ease-in-out ${
              idx === bgIndex ? 'opacity-100 animate-gentle-drift' : 'opacity-0'
            }`}
          />
        ))}
        {/* Measured high-contrast scrim ensuring WCAG AA readability over every scene */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-black/90" />
      </div>

      {/* Top Studio Bar */}
      <div className="relative z-10 flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-2 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20 cursor-pointer whitespace-nowrap"
        >
          <ChevronDown className="h-4 w-4" />
          Minimize Player
        </button>

        <div className="hidden md:flex items-center gap-2 text-xs text-white/75">
          <span>{BACKGROUNDS[bgIndex].caption}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setAutoRotateBg((p) => !p)}
            className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-white cursor-pointer"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            {autoRotateBg ? 'Auto-change On' : 'Auto-change Off'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowReadAlong((p) => !p)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap ${
              showReadAlong
                ? 'bg-[#34D399] text-[#0A100D]'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Listen & Read
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenFullReader(track.surahNumber, track.ayahNumberInSurah);
            }}
            className="hidden sm:inline-flex items-center rounded-md bg-white/10 px-3 py-2 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20 cursor-pointer whitespace-nowrap"
          >
            Full Reader
          </button>
        </div>
      </div>

      {/* Main Content Split: Artwork/Calligraphy + Optional Read-Along Verses */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 overflow-hidden px-4 py-2 sm:px-8 lg:flex-row lg:items-center lg:gap-10">
        {/* Left: Surah Identity & Animated Wave + Qari Switcher */}
        <div
          className={`flex flex-col justify-center ${
            showReadAlong ? 'lg:w-5/12' : 'mx-auto max-w-2xl text-center items-center'
          }`}
        >
          <p className="text-xs font-medium tracking-wider text-white/75 tabular-nums">
            Surah {surahMeta.number} · {surahMeta.revelationType} · {surahMeta.numberOfAyahs} Ayahs
            {track.mode === 'ayah' && track.ayahNumberInSurah
              ? ` · Ayah ${track.ayahNumberInSurah}`
              : ' · Full Surah MP3'}
          </p>

          <h2 className="mt-3 font-arabic text-5xl leading-tight text-[#ECFDF5] sm:text-6xl lg:text-7xl">
            {surahMeta.name}
          </h2>
          <h3 className="mt-2 font-display text-3xl font-semibold text-white sm:text-4xl">
            {surahMeta.englishName}
          </h3>
          <p className="mt-1 text-sm text-white/80">
            {surahMeta.englishNameTranslation}
          </p>

          {/* Animated Sound Wave Visualizer */}
          <div
            className={`mt-6 flex h-7 items-end gap-1 ${showReadAlong ? 'justify-start' : 'justify-center'}`}
            aria-hidden="true"
          >
            {[0.1, 0.25, 0.05, 0.35, 0.15, 0.4, 0.2, 0.3, 0.1, 0.22].map((delay, i) => (
              <span
                key={i}
                className={`w-1 rounded-full bg-[#34D399] ${
                  isPlaying ? 'h-full animate-eq-bar' : 'h-2 opacity-40'
                }`}
                style={{ animationDelay: `${delay}s` }}
              />
            ))}
          </div>

          {/* Active Qari Voice Switcher */}
          <div className={`mt-7 w-full ${showReadAlong ? 'text-left' : 'text-center'}`}>
            <div className="mb-2 flex items-center justify-between gap-2 text-xs text-white/75">
              <span>
                Reciter: <strong className="text-white">{qari.name}</strong>
              </span>
              <span className="font-arabic text-base text-[#6EE7B7]">{qari.arabicName}</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QARIS.map((q) => {
                const active = q.id === track.qariId;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onChangeQari(q.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#34D399] text-[#0A100D]'
                        : 'bg-white/10 text-white/85 backdrop-blur-sm hover:bg-white/20'
                    }`}
                  >
                    {q.name.split(' ').slice(-1)[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scene Rotation Selector Dots */}
          <div className="mt-6 flex items-center gap-2">
            {BACKGROUNDS.map((bg, idx) => (
              <button
                key={bg.src}
                type="button"
                aria-label={`Switch background to ${bg.caption}`}
                onClick={() => {
                  setBgIndex(idx);
                  setAutoRotateBg(false);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === bgIndex ? 'w-7 bg-[#34D399]' : 'w-2 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right: Synchronized Listen & Read Verses Panel */}
        {showReadAlong && (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-white/15 bg-black/45 backdrop-blur-md lg:h-[62vh] lg:w-7/12">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-5 py-3">
              <span className="truncate text-xs font-semibold text-white/90">
                Listen & Read · {surahMeta.englishName}
              </span>
              <div className="flex items-center gap-3 shrink-0">
                {track.mode === 'ayah' && onPlayFullSurah && (
                  <button
                    type="button"
                    onClick={() => onPlayFullSurah(track.surahNumber)}
                    className="rounded bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#6EE7B7] hover:bg-white/25 cursor-pointer whitespace-nowrap"
                  >
                    Play Full Surah
                  </button>
                )}
                <span className="hidden sm:inline text-xs text-white/65">Tap any ayah to play</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {loadingAyahs ? (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-white/75">
                  <Loader2 className="h-5 w-5 animate-spin text-[#34D399]" />
                  Loading verses...
                </div>
              ) : (
                surahAyahs.map((ayah) => {
                  const isActive = track.globalAyahNumber === ayah.number;
                  return (
                    <button
                      key={ayah.number}
                      id={`studio-ayah-${ayah.number}`}
                      type="button"
                      onClick={() => onPlayAyah(ayah, surahAyahs)}
                      className={`block w-full rounded-lg p-4 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#34D399]/20 border border-[#34D399]/50'
                          : 'border border-transparent hover:bg-white/8'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-white/65 tabular-nums">
                        <span>
                          Ayah {ayah.numberInSurah} of {surahMeta.numberOfAyahs}
                        </span>
                        <span className="text-[#6EE7B7]">
                          {isActive && isPlaying ? 'Playing' : 'Listen'}
                        </span>
                      </div>
                      <p className="mt-2 font-arabic text-right text-2xl leading-[2.1] text-white sm:text-3xl">
                        {ayah.arabic}
                      </p>
                      {settings.showEnglish && ayah.englishTranslation && (
                        <p className="mt-2 text-sm leading-relaxed text-white/85">
                          {ayah.englishTranslation}
                        </p>
                      )}
                      {settings.showUrdu && ayah.urduTranslation && (
                        <p className="mt-2 font-urdu text-right text-lg text-white/80">
                          {ayah.urduTranslation}
                        </p>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Studio Transport Controls */}
      <div className="relative z-10 border-t border-white/10 bg-black/55 px-4 py-5 backdrop-blur-md sm:px-8">
        <div className="mx-auto max-w-5xl">
          {error && (
            <p className="mb-2 text-center text-xs text-amber-300">{error}</p>
          )}

          {/* Scrubber Bar */}
          <div className="flex items-center gap-3">
            <span className="w-12 text-right text-xs text-white/75 tabular-nums">
              {formatTime(currentTime)}
            </span>
            <div className="relative flex-1 h-2 flex items-center">
              <div className="h-1 w-full rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full bg-[#34D399]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.1}
                value={currentTime}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Seek audio position"
                className="audio-scrubber absolute inset-0 h-full w-full opacity-0 hover:opacity-100"
              />
            </div>
            <span className="w-12 text-xs text-white/75 tabular-nums">
              {formatTime(duration)}
            </span>
          </div>

          {/* Control Buttons */}
          <div className="mt-4 flex items-center justify-between gap-4">
            {/* Left: Speed + Repeat */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCycleSpeed}
                className="h-9 min-w-[46px] rounded-md bg-white/10 px-2 text-xs font-medium text-white hover:bg-white/20 tabular-nums cursor-pointer"
              >
                {playbackRate}x
              </button>
              <button
                type="button"
                onClick={onToggleRepeat}
                aria-label="Toggle repeat"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-md cursor-pointer ${
                  repeatMode
                    ? 'bg-[#34D399]/25 text-[#6EE7B7]'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                <Repeat className="h-4 w-4" />
              </button>
            </div>

            {/* Center: Prev / Play / Next */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <SkipBack className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#34D399] text-[#0A100D] transition-transform hover:scale-105 cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-6 w-6 fill-current" />
                ) : (
                  <Play className="h-6 w-6 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <SkipForward className="h-5 w-5" />
              </button>
            </div>

            {/* Right: Volume + Download */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-white/85 hover:bg-white/20 cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="hidden sm:block w-20 accent-[#34D399] cursor-pointer"
              />
              <a
                href={track.url}
                download
                rel="noopener noreferrer"
                title="Download MP3"
                aria-label="Download Surah MP3"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-white/85 hover:bg-white/20"
              >
                <Download className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
