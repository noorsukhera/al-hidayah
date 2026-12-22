import {
  BookOpen,
  Download,
  Loader2,
  Maximize2,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AudioTrack, Qari } from '../types';
import { getQariById, QARIS } from '../data/quranMeta';

interface AudioPlayerBarProps {
  track: AudioTrack | null;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  currentTime: number;
  duration: number;
  playbackRate: number;
  isMuted: boolean;
  repeatMode: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onToggleMute: () => void;
  onCycleSpeed: () => void;
  onToggleRepeat: () => void;
  onChangeQari: (qariId: string) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  onExpandPlayer: () => void;
  onClose: () => void;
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

export function AudioPlayerBar({
  track,
  isPlaying,
  isLoading,
  error,
  currentTime,
  duration,
  playbackRate,
  isMuted,
  repeatMode,
  onTogglePlay,
  onSeek,
  onNext,
  onPrev,
  onToggleMute,
  onCycleSpeed,
  onToggleRepeat,
  onChangeQari,
  onOpenSurah,
  onExpandPlayer,
  onClose,
}: AudioPlayerBarProps) {
  if (!track) return null;

  const qari: Qari = getQariById(track.qariId);
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      role="region"
      aria-label="Quran Audio Player"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#E4DFD5] bg-[#FFFFFF]/98 backdrop-blur-md shadow-[0_-4px_24px_rgba(28,25,23,0.06)] dark:border-[#252D28] dark:bg-[#141A16]/98 dark:shadow-[0_-4px_24px_rgba(0,0,0,0.4)]"
    >
      {/* Thin full-width scrub progress bar along top edge */}
      <div className="relative h-1 w-full bg-[#EBE6DF] dark:bg-[#252D28]">
        <div
          className="absolute inset-y-0 left-0 bg-[#14532D] transition-all duration-150 dark:bg-[#34D399]"
          style={{ width: `${progressPercent}%` }}
        />
        <input
          type="range"
          min={0}
          max={duration || 100}
          step={0.1}
          value={currentTime}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Seek audio position"
          className="audio-scrubber absolute inset-x-0 -top-2 h-5 w-full opacity-0 hover:opacity-100 focus-visible:opacity-100"
        />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2.5 sm:px-6 lg:px-8">
        {/* Track Info — click opens Immersive Studio Player */}
        <div className="min-w-0 flex-1 max-w-xs">
          <button
            type="button"
            onClick={onExpandPlayer}
            className="flex flex-col text-left cursor-pointer group w-full"
            title="Open Full Audio Studio with rotating Islamic backgrounds"
          >
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F0ECE3] dark:group-hover:text-[#34D399] truncate">
              <span className="tabular-nums">{track.surahNumber}.</span>
              <span className="truncate">{track.surahEnglishName}</span>
              {track.mode === 'ayah' && track.ayahNumberInSurah && (
                <span className="text-xs font-normal text-[#57534E] dark:text-[#A3A096] tabular-nums">
                  · {track.ayahNumberInSurah}
                </span>
              )}
            </div>
            <span className="truncate text-xs text-[#57534E] dark:text-[#A3A096]">
              {error ? error : `${qari.name} · Tap to expand`}
            </span>
          </button>
        </div>

        {/* Center Playback Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous"
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:bg-[#1F2722] dark:hover:text-[#F0ECE3] cursor-pointer"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#14532D] text-white transition-transform hover:scale-105 hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] dark:hover:bg-[#6EE7B7] cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next"
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:bg-[#1F2722] dark:hover:text-[#F0ECE3] cursor-pointer"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <div className="hidden lg:flex items-center gap-1.5 ml-2 text-xs text-[#57534E] dark:text-[#A3A096] tabular-nums whitespace-nowrap">
            <span>{formatTime(currentTime)}</span>
            <span aria-hidden="true">/</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right Controls: Qari switch (always accessible!), Listen & Read, Expand, Close */}
        <div className="flex items-center justify-end gap-1 sm:gap-1.5 flex-1 max-w-md">
          <select
            aria-label="Change Qari voice"
            value={track.qariId}
            onChange={(e) => onChangeQari(e.target.value)}
            className="h-8 max-w-[110px] sm:max-w-[165px] truncate rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-1.5 sm:px-2 text-xs text-[#1C1917] focus:outline-none focus:ring-1 focus:ring-[#14532D] dark:border-[#2C352F] dark:bg-[#1A211C] dark:text-[#F0ECE3]"
          >
            {QARIS.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onOpenSurah(track.surahNumber, track.ayahNumberInSurah)}
            title="Listen & Read in Reader"
            aria-label="Open Surah to read along"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#14532D] dark:text-[#A3A096] dark:hover:bg-[#1F2722] dark:hover:text-[#34D399] cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onCycleSpeed}
            title="Playback speed"
            className="hidden md:inline-flex h-8 min-w-[40px] items-center justify-center rounded-md px-1 text-xs font-medium text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:bg-[#1F2722] tabular-nums cursor-pointer"
          >
            {playbackRate}x
          </button>

          <button
            type="button"
            onClick={onToggleRepeat}
            title={repeatMode ? 'Repeat enabled' : 'Repeat disabled'}
            aria-label="Toggle repeat"
            className={`hidden md:inline-flex h-8 w-8 items-center justify-center rounded-md cursor-pointer ${
              repeatMode
                ? 'text-[#14532D] bg-[#14532D]/10 dark:text-[#34D399] dark:bg-[#34D399]/15'
                : 'text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#A3A096] dark:hover:bg-[#1F2722]'
            }`}
          >
            <Repeat className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-md text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#A3A096] dark:hover:bg-[#1F2722] cursor-pointer"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <a
            href={track.url}
            download
            rel="noopener noreferrer"
            aria-label="Download MP3"
            title="Download MP3"
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-md text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:bg-[#1F2722] dark:hover:text-[#F0ECE3]"
          >
            <Download className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onExpandPlayer}
            title="Expand Audio Studio"
            aria-label="Expand Audio Studio"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#14532D] hover:bg-[#14532D]/10 dark:text-[#34D399] dark:hover:bg-[#34D399]/15 cursor-pointer"
          >
            <Maximize2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close audio player"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:bg-[#1F2722] dark:hover:text-[#F0ECE3] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
