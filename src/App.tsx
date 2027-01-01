import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppView,
  AudioTrack,
  AyahData,
  BookmarkItem,
  LastReadState,
  LegalPageId,
  ReaderMode,
  ReaderSettings,
} from './types';
import {
  getAyahMp3Url,
  getFullSurahFallbackUrl,
  getFullSurahMp3Url,
  getQariById,
  getSurahMeta,
} from './data/quranMeta';
import { Header } from './components/Header';
import { SurahGrid } from './components/SurahGrid';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { QuickFinderModal } from './components/QuickFinderModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { JuzDirectory } from './components/JuzDirectory';
import { TopicsView } from './components/TopicsView';
import { HadithView } from './components/HadithView';
import { DailyEssentialsView, type EssentialsTab } from './components/DailyEssentialsView';
import { AudioHubView } from './components/AudioHubView';
import { ReaderView } from './components/ReaderView';
import { BookmarksView } from './components/BookmarksView';
import { ImmersiveAudioPlayer } from './components/ImmersiveAudioPlayer';
import { PrayerQiblaView } from './components/PrayerQiblaView';
import { CalendarTrackerView, type CalendarTrackerTab } from './components/CalendarTrackerView';
import { LearnTafsirView, type LearnTab } from './components/LearnTafsirView';
import { CalculatorsView, type CalculatorTab } from './components/CalculatorsView';
import { LegalPagesView } from './components/LegalPagesView';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { getLegalPath, parsePathToRoute, routeToPath, type RouteState } from './seo/routes';
import { applySeoPayload, buildSeoForRoute, type DynamicSeoContext } from './seo/seoManager';

const STORAGE_KEYS = {
  settings: 'alnoor_reader_settings_v1',
  bookmarks: 'alnoor_bookmarks_v1',
  lastRead: 'alnoor_last_read_v1',
  completed: 'alnoor_completed_surahs_v1',
};

const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'light',
  showArabic: true,
  showEnglish: true,
  showUrdu: true,
  englishEdition: 'en.sahih',
  urduEdition: 'ur.jalandhry',
  arabicFontSize: 34,
  translationFontSize: 16,
  qariId: 'alafasy',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

export default function App() {
  const [initialRoute] = useState<RouteState>(() =>
    typeof window !== 'undefined'
      ? parsePathToRoute(window.location.pathname)
      : parsePathToRoute('/')
  );

  const [activeView, setActiveView] = useState<AppView>(initialRoute.activeView);
  const [readerMode, setReaderMode] = useState<ReaderMode>(initialRoute.readerMode);
  const [readerTarget, setReaderTarget] = useState<number>(initialRoute.readerTarget);
  const [scrollToAyah, setScrollToAyah] = useState<number | null>(initialRoute.scrollToAyah);
  const [topicId, setTopicId] = useState<string | null>(initialRoute.topicId);
  const [hadithTab, setHadithTab] = useState<'solutions' | 'books'>(initialRoute.hadithTab);
  const [hadithProblemId, setHadithProblemId] = useState<string | null>(initialRoute.hadithProblemId);
  const [hadithBookId, setHadithBookId] = useState<string | null>(initialRoute.hadithBookId);
  const [hadithSectionNumber, setHadithSectionNumber] = useState<string | null>(
    initialRoute.hadithSectionNumber
  );
  const [hadithNumber, setHadithNumber] = useState<number | null>(initialRoute.hadithNumber);
  const [essentialsTab, setEssentialsTab] = useState<EssentialsTab>(initialRoute.essentialsTab);
  const [nameNumber, setNameNumber] = useState<number | null>(initialRoute.nameNumber);
  const [duaId, setDuaId] = useState<string | null>(initialRoute.duaId);
  const [calendarTab, setCalendarTab] = useState<CalendarTrackerTab>(initialRoute.calendarTab);
  const [learnTab, setLearnTab] = useState<LearnTab>(initialRoute.learnTab);
  const [calcTab, setCalcTab] = useState<CalculatorTab>(initialRoute.calcTab);
  const [legalPage, setLegalPage] = useState<LegalPageId>(initialRoute.legalPage);
  const [seoContext, setSeoContext] = useState<DynamicSeoContext>({});
  const [finderOpen, setFinderOpen] = useState(false);
  const [playerExpanded, setPlayerExpanded] = useState(false);
  const isPopStateRef = useRef(false);

  const [settings, setSettings] = useState<ReaderSettings>(() =>
    readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() =>
    readStorage(STORAGE_KEYS.bookmarks, [])
  );
  const [lastRead, setLastRead] = useState<LastReadState | null>(() =>
    readStorage(STORAGE_KEYS.lastRead, null)
  );
  const [completedSurahs, setCompletedSurahs] = useState<number[]>(() =>
    readStorage(STORAGE_KEYS.completed, [])
  );

  // Unified HTML5 Audio Player state & live refs (eliminates stale closures & race conditions)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const triedFallbackRef = useRef<boolean>(false);
  const playSessionRef = useRef<number>(0);
  const isSwitchingTrackRef = useRef<boolean>(false);

  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [ayahPlaylist, setAyahPlaylist] = useState<AyahData[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [repeatMode, setRepeatMode] = useState(false);

  const trackRef = useRef<AudioTrack | null>(track);
  const ayahPlaylistRef = useRef<AyahData[]>(ayahPlaylist);
  const playbackRateRef = useRef(playbackRate);
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);
  const repeatModeRef = useRef(repeatMode);
  const settingsRef = useRef(settings);

  useEffect(() => { trackRef.current = track; }, [track]);
  useEffect(() => { ayahPlaylistRef.current = ayahPlaylist; }, [ayahPlaylist]);
  useEffect(() => { playbackRateRef.current = playbackRate; }, [playbackRate]);
  useEffect(() => { volumeRef.current = volume; }, [volume]);
  useEffect(() => { isMutedRef.current = isMuted; }, [isMuted]);
  useEffect(() => { repeatModeRef.current = repeatMode; }, [repeatMode]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  // Listen for browser Back/Forward navigation
  useEffect(() => {
    const onPopState = () => {
      isPopStateRef.current = true;
      const next = parsePathToRoute(window.location.pathname);
      setActiveView(next.activeView);
      setReaderMode(next.readerMode);
      setReaderTarget(next.readerTarget);
      setScrollToAyah(next.scrollToAyah);
      setTopicId(next.topicId);
      setHadithTab(next.hadithTab);
      setHadithProblemId(next.hadithProblemId);
      setHadithBookId(next.hadithBookId);
      setHadithSectionNumber(next.hadithSectionNumber);
      setHadithNumber(next.hadithNumber);
      setEssentialsTab(next.essentialsTab);
      setNameNumber(next.nameNumber);
      setDuaId(next.duaId);
      setCalendarTab(next.calendarTab);
      setLearnTab(next.learnTab);
      setCalcTab(next.calcTab);
      setLegalPage(next.legalPage);
      setSeoContext({});
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Push clean SEO URL & dynamically update <title>, meta description, OG/Twitter tags & JSON-LD
  useEffect(() => {
    const currentRoute: RouteState = {
      activeView,
      readerMode,
      readerTarget,
      scrollToAyah,
      topicId,
      hadithTab,
      hadithProblemId,
      hadithBookId,
      hadithSectionNumber,
      hadithNumber,
      essentialsTab,
      nameNumber,
      duaId,
      calendarTab,
      learnTab,
      calcTab,
      legalPage,
    };
    const nextPath = routeToPath(currentRoute);
    if (typeof window !== 'undefined') {
      if (isPopStateRef.current) {
        isPopStateRef.current = false;
      } else if (window.location.pathname !== nextPath) {
        window.history.pushState(null, '', nextPath);
      }
    }
    const payload = buildSeoForRoute(currentRoute, {
      ...seoContext,
      qariId: settings.qariId,
    });
    applySeoPayload(payload);
  }, [
    activeView,
    readerMode,
    readerTarget,
    scrollToAyah,
    topicId,
    hadithTab,
    hadithProblemId,
    hadithBookId,
    hadithSectionNumber,
    hadithNumber,
    essentialsTab,
    nameNumber,
    duaId,
    calendarTab,
    learnTab,
    calcTab,
    legalPage,
    seoContext,
    settings.qariId,
  ]);

  // Global Ctrl+K / Cmd+K shortcut for single-click Quick Finder
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFinderOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Persist user preferences & history
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    if (lastRead) {
      localStorage.setItem(STORAGE_KEYS.lastRead, JSON.stringify(lastRead));
    }
  }, [lastRead]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(completedSurahs));
  }, [completedSurahs]);

  const claimQuranAudio = useCallback(() => {
    window.dispatchEvent(new CustomEvent('alhidayah:audio-claim', { detail: { owner: 'quran' } }));
  }, []);

  // Clear Quran player & close studio cleanly if another player (e.g., 99 Names or Tajweed) starts
  useEffect(() => {
    const onClaim = (ev: Event) => {
      const owner = (ev as CustomEvent<{ owner?: string }>).detail?.owner;
      if (owner && owner !== 'quran') {
        playSessionRef.current += 1;
        isSwitchingTrackRef.current = false;
        const audio = audioRef.current;
        if (audio) {
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
        }
        trackRef.current = null;
        ayahPlaylistRef.current = [];
        setTrack(null);
        setAyahPlaylist([]);
        setPlayerExpanded(false);
        setIsPlaying(false);
        setIsLoadingAudio(false);
        setAudioError(null);
        setCurrentTime(0);
        setDuration(0);
      }
    };
    window.addEventListener('alhidayah:audio-claim', onClaim);
    return () => window.removeEventListener('alhidayah:audio-claim', onClaim);
  }, []);

  const attemptFallbackUrl = useCallback((failedTrack: AudioTrack, sessionId: number) => {
    const audio = audioRef.current;
    if (!audio || !failedTrack.fallbackUrl || triedFallbackRef.current) return false;
    if (playSessionRef.current !== sessionId) return false;
    triedFallbackRef.current = true;
    isSwitchingTrackRef.current = true;
    audio.src = failedTrack.fallbackUrl;
    audio.load();
    audio.playbackRate = playbackRateRef.current;
    audio.volume = volumeRef.current;
    audio.muted = isMutedRef.current;
    audio
      .play()
      .then(() => {
        if (playSessionRef.current !== sessionId) return;
        isSwitchingTrackRef.current = false;
        setIsPlaying(true);
        setIsLoadingAudio(false);
        setAudioError(null);
      })
      .catch((err: unknown) => {
        if (playSessionRef.current !== sessionId) return;
        if ((err as { name?: string })?.name === 'AbortError') return;
        isSwitchingTrackRef.current = false;
        setAudioError('Audio stream unavailable. Try another Qari.');
        setIsLoadingAudio(false);
        setIsPlaying(false);
      });
    return true;
  }, []);

  const loadAndPlayTrack = useCallback(
    (nextTrack: AudioTrack) => {
      const audio = audioRef.current;
      if (!audio) return;

      claimQuranAudio();
      const mySession = ++playSessionRef.current;
      triedFallbackRef.current = false;
      isSwitchingTrackRef.current = true;

      // Immediately halt any previous Surah/Ayah stream before switching source
      audio.pause();
      setAudioError(null);
      trackRef.current = nextTrack;
      setTrack(nextTrack);
      setCurrentTime(0);
      setDuration(0);
      setIsLoadingAudio(true);
      setIsPlaying(false);

      audio.src = nextTrack.url;
      audio.currentTime = 0;
      audio.load();
      audio.playbackRate = playbackRateRef.current;
      audio.volume = volumeRef.current;
      audio.muted = isMutedRef.current;

      audio
        .play()
        .then(() => {
          if (playSessionRef.current !== mySession) return;
          isSwitchingTrackRef.current = false;
          setIsPlaying(true);
          setIsLoadingAudio(false);
        })
        .catch((err: unknown) => {
          if (playSessionRef.current !== mySession) return;
          if ((err as { name?: string })?.name === 'AbortError') return;
          if (attemptFallbackUrl(nextTrack, mySession)) return;
          isSwitchingTrackRef.current = false;
          setIsLoadingAudio(false);
          setIsPlaying(false);
          setAudioError('Unable to start audio stream. Try switching Qari.');
        });
    },
    [claimQuranAudio, attemptFallbackUrl]
  );

  const handleTogglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    const current = trackRef.current;
    if (!audio || !current) return;

    if (!audio.paused) {
      playSessionRef.current += 1;
      isSwitchingTrackRef.current = false;
      audio.pause();
      setIsPlaying(false);
      setIsLoadingAudio(false);
      return;
    }

    claimQuranAudio();
    const mySession = ++playSessionRef.current;
    setAudioError(null);
    setIsLoadingAudio(true);
    audio
      .play()
      .then(() => {
        if (playSessionRef.current !== mySession) return;
        setIsPlaying(true);
        setIsLoadingAudio(false);
      })
      .catch((err: unknown) => {
        if (playSessionRef.current !== mySession) return;
        if ((err as { name?: string })?.name === 'AbortError') return;
        if (attemptFallbackUrl(current, mySession)) return;
        setIsLoadingAudio(false);
        setIsPlaying(false);
        setAudioError('Unable to resume audio. Try switching Qari.');
      });
  }, [claimQuranAudio, attemptFallbackUrl]);

  // Switch Qari cleanly without side effects inside React state updaters
  const handleChangeQariEverywhere = useCallback(
    (newQariId: string) => {
      setSettings((prev) => ({ ...prev, qariId: newQariId }));
      const currentTrack = trackRef.current;
      if (!currentTrack) return;

      const qari = getQariById(newQariId);
      const updatedTrack: AudioTrack =
        currentTrack.mode === 'ayah' && currentTrack.globalAyahNumber
          ? {
              ...currentTrack,
              qariId: qari.id,
              url: getAyahMp3Url(qari, currentTrack.globalAyahNumber),
              fallbackUrl: undefined,
            }
          : {
              ...currentTrack,
              qariId: qari.id,
              url: getFullSurahMp3Url(qari, currentTrack.surahNumber),
              fallbackUrl: getFullSurahFallbackUrl(qari, currentTrack.surahNumber),
            };

      loadAndPlayTrack(updatedTrack);
    },
    [loadAndPlayTrack]
  );

  const updateSettings = useCallback(
    (partial: Partial<ReaderSettings>) => {
      if (partial.qariId) {
        handleChangeQariEverywhere(partial.qariId);
        const { qariId: _ignored, ...rest } = partial;
        if (Object.keys(rest).length > 0) {
          setSettings((prev) => ({ ...prev, ...rest }));
        }
        return;
      }
      setSettings((prev) => ({ ...prev, ...partial }));
    },
    [handleChangeQariEverywhere]
  );

  const handlePlayFullSurah = useCallback(
    (surahNumber: number, qariId?: string, opts?: { forcePlay?: boolean }) => {
      const targetQariId = qariId || settingsRef.current.qariId;
      const qari = getQariById(targetQariId);
      const current = trackRef.current;
      const audio = audioRef.current;

      if (
        current &&
        current.mode === 'surah' &&
        current.surahNumber === surahNumber &&
        current.qariId === qari.id
      ) {
        if (opts?.forcePlay) {
          if (audio && audio.paused) {
            handleTogglePlayPause();
          }
          return;
        }
        handleTogglePlayPause();
        return;
      }

      const meta = getSurahMeta(surahNumber);
      ayahPlaylistRef.current = [];
      setAyahPlaylist([]);
      loadAndPlayTrack({
        mode: 'surah',
        surahNumber,
        surahEnglishName: meta.englishName,
        surahArabicName: meta.name,
        qariId: qari.id,
        url: getFullSurahMp3Url(qari, surahNumber),
        fallbackUrl: getFullSurahFallbackUrl(qari, surahNumber),
      });
    },
    [handleTogglePlayPause, loadAndPlayTrack]
  );

  const handlePlayAyah = useCallback(
    (ayah: AyahData, playlist?: AyahData[], opts?: { forcePlay?: boolean }) => {
      const qari = getQariById(settingsRef.current.qariId);
      const current = trackRef.current;
      const audio = audioRef.current;

      if (
        current &&
        current.mode === 'ayah' &&
        current.globalAyahNumber === ayah.number &&
        current.qariId === qari.id
      ) {
        if (opts?.forcePlay) {
          if (audio && audio.paused) {
            handleTogglePlayPause();
          }
          return;
        }
        handleTogglePlayPause();
        return;
      }

      const meta = getSurahMeta(ayah.surahNumber);
      const nextPlaylist = playlist && playlist.length > 0 ? playlist : [ayah];
      ayahPlaylistRef.current = nextPlaylist;
      setAyahPlaylist(nextPlaylist);

      loadAndPlayTrack({
        mode: 'ayah',
        surahNumber: ayah.surahNumber,
        surahEnglishName: ayah.surahEnglishName || meta.englishName,
        surahArabicName: ayah.surahArabicName || meta.name,
        ayahNumberInSurah: ayah.numberInSurah,
        globalAyahNumber: ayah.number,
        qariId: qari.id,
        url: getAyahMp3Url(qari, ayah.number),
      });
    },
    [handleTogglePlayPause, loadAndPlayTrack]
  );

  const handleListenAndReadSurah = useCallback(
    (surahNumber: number) => {
      handlePlayFullSurah(surahNumber, settingsRef.current.qariId, { forcePlay: true });
      setPlayerExpanded(true);
    },
    [handlePlayFullSurah]
  );

  const handleListenAndReadJuz = useCallback(
    (juzNumber: number, startSurah: number, startAyah?: number) => {
      setReaderMode('juz');
      setReaderTarget(juzNumber);
      setScrollToAyah(startAyah ?? null);
      setActiveView('reader');
      handlePlayFullSurah(startSurah, settingsRef.current.qariId, { forcePlay: true });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handlePlayFullSurah]
  );

  const handlePlayBookmarkAyah = useCallback(
    (bm: BookmarkItem) => {
      const qari = getQariById(settingsRef.current.qariId);
      const current = trackRef.current;
      if (
        current &&
        current.mode === 'ayah' &&
        current.globalAyahNumber === bm.globalAyahNumber &&
        current.qariId === qari.id
      ) {
        handleTogglePlayPause();
        return;
      }
      ayahPlaylistRef.current = [];
      setAyahPlaylist([]);
      loadAndPlayTrack({
        mode: 'ayah',
        surahNumber: bm.surahNumber,
        surahEnglishName: bm.surahEnglishName,
        surahArabicName: bm.surahArabicName,
        ayahNumberInSurah: bm.ayahNumberInSurah,
        globalAyahNumber: bm.globalAyahNumber,
        qariId: qari.id,
        url: getAyahMp3Url(qari, bm.globalAyahNumber),
      });
    },
    [handleTogglePlayPause, loadAndPlayTrack]
  );

  const handleNext = useCallback(() => {
    const current = trackRef.current;
    if (!current) return;
    const list = ayahPlaylistRef.current;
    if (current.mode === 'ayah' && list.length > 1) {
      const idx = list.findIndex((a) => a.number === current.globalAyahNumber);
      if (idx >= 0 && idx < list.length - 1) {
        handlePlayAyah(list[idx + 1], list, { forcePlay: true });
        return;
      }
    }
    const nextSurah = current.surahNumber < 114 ? current.surahNumber + 1 : 1;
    handlePlayFullSurah(nextSurah, current.qariId, { forcePlay: true });
  }, [handlePlayAyah, handlePlayFullSurah]);

  const handlePrev = useCallback(() => {
    const current = trackRef.current;
    if (!current) return;
    const list = ayahPlaylistRef.current;
    if (current.mode === 'ayah' && list.length > 1) {
      const idx = list.findIndex((a) => a.number === current.globalAyahNumber);
      if (idx > 0) {
        handlePlayAyah(list[idx - 1], list, { forcePlay: true });
        return;
      }
    }
    const prevSurah = current.surahNumber > 1 ? current.surahNumber - 1 : 114;
    handlePlayFullSurah(prevSurah, current.qariId, { forcePlay: true });
  }, [handlePlayAyah, handlePlayFullSurah]);

  const handleNextRef = useRef(handleNext);
  const handlePrevRef = useRef(handlePrev);
  const handleTogglePlayRef = useRef(handleTogglePlayPause);
  useEffect(() => { handleNextRef.current = handleNext; }, [handleNext]);
  useEffect(() => { handlePrevRef.current = handlePrev; }, [handlePrev]);
  useEffect(() => { handleTogglePlayRef.current = handleTogglePlayPause; }, [handleTogglePlayPause]);

  // Sync OS/Browser lockscreen MediaSession metadata when Quran audio is active
  useEffect(() => {
    if (!track || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const qari = getQariById(track.qariId);
    const title =
      track.mode === 'ayah' && track.ayahNumberInSurah
        ? `Surah ${track.surahEnglishName} (${track.surahNumber}:${track.ayahNumberInSurah})`
        : `${track.surahNumber}. Surah ${track.surahEnglishName}`;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist: qari.name,
        album: 'Al-Hidayah — Holy Quran',
        artwork: [{ src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' }],
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => handleTogglePlayRef.current());
      navigator.mediaSession.setActionHandler('pause', () => handleTogglePlayRef.current());
      navigator.mediaSession.setActionHandler('previoustrack', () => handlePrevRef.current());
      navigator.mediaSession.setActionHandler('nexttrack', () => handleNextRef.current());
    } catch {
      // Ignore MediaSession unsupported action errors
    }
  }, [track, isPlaying]);

  const handleOpenStudio = useCallback(() => {
    if (!trackRef.current) {
      handlePlayFullSurah(lastRead?.surahNumber ?? 1, settingsRef.current.qariId, { forcePlay: true });
    }
    setPlayerExpanded(true);
  }, [lastRead, handlePlayFullSurah]);

  // Stable single-mount audio element event bindings (never dropped mid-switch)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => {
      setDuration(audio.duration || 0);
      setIsLoadingAudio(false);
    };
    const onWaiting = () => {
      if (!audio.paused) setIsLoadingAudio(true);
    };
    const onPlaying = () => {
      isSwitchingTrackRef.current = false;
      setIsPlaying(true);
      setIsLoadingAudio(false);
      setAudioError(null);
    };
    const onPause = () => {
      if (isSwitchingTrackRef.current) return;
      setIsPlaying(false);
    };
    const onEnded = () => {
      if (repeatModeRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      handleNextRef.current();
    };
    const onError = () => {
      const active = trackRef.current;
      if (!active) return;
      const mySession = playSessionRef.current;
      if (attemptFallbackUrl(active, mySession)) return;
      isSwitchingTrackRef.current = false;
      setAudioError('Audio unavailable for this selection. Please switch Qari.');
      setIsLoadingAudio(false);
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [attemptFallbackUrl]);

  const handleOpenSurah = useCallback((surahNumber: number, ayahNumber?: number) => {
    setSeoContext({});
    setReaderMode('surah');
    setReaderTarget(surahNumber);
    setScrollToAyah(ayahNumber ?? null);
    setActiveView('reader');
    if (!ayahNumber || ayahNumber === 1) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenJuz = useCallback((juzNumber: number) => {
    setSeoContext({});
    setReaderMode('juz');
    setReaderTarget(juzNumber);
    setScrollToAyah(null);
    setActiveView('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigate = useCallback((view: AppView) => {
    setSeoContext({});
    if (view === 'topics') setTopicId(null);
    if (view === 'hadith') {
      setHadithProblemId(null);
      setHadithBookId(null);
      setHadithSectionNumber(null);
      setHadithNumber(null);
    }
    if (view === 'essentials') {
      setNameNumber(null);
      setDuaId(null);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenLegalPage = useCallback((page: LegalPageId) => {
    setSeoContext({});
    setLegalPage(page);
    setActiveView('legal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCookieSettings = useCallback(() => {
    window.dispatchEvent(new CustomEvent('alhidayah:open-cookie-settings'));
  }, []);

  const handleToggleBookmark = useCallback((ayah: AyahData) => {
    const id = `${ayah.surahNumber}:${ayah.numberInSurah}`;
    const meta = getSurahMeta(ayah.surahNumber);
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === id)) {
        return prev.filter((b) => b.id !== id);
      }
      const next: BookmarkItem = {
        id,
        surahNumber: ayah.surahNumber,
        surahEnglishName: ayah.surahEnglishName || meta.englishName,
        surahArabicName: ayah.surahArabicName || meta.name,
        ayahNumberInSurah: ayah.numberInSurah,
        globalAyahNumber: ayah.number,
        arabicSnippet: ayah.arabic,
        translationSnippet: ayah.englishTranslation || '',
        createdAt: Date.now(),
      };
      return [next, ...prev];
    });
  }, []);

  const handleToggleCompleted = useCallback((surahNumber: number) => {
    setCompletedSurahs((prev) =>
      prev.includes(surahNumber) ? prev.filter((n) => n !== surahNumber) : [...prev, surahNumber]
    );
  }, []);

  const handleSaveLastRead = useCallback((ayah: AyahData) => {
    const meta = getSurahMeta(ayah.surahNumber);
    setLastRead({
      mode: 'surah',
      surahNumber: ayah.surahNumber,
      surahEnglishName: ayah.surahEnglishName || meta.englishName,
      surahArabicName: ayah.surahArabicName || meta.name,
      ayahNumberInSurah: ayah.numberInSurah,
      updatedAt: Date.now(),
    });
  }, []);

  return (
    <div className="sanctuary-backdrop min-h-screen flex flex-col text-[#1C1917] dark:text-[#F2EFE7] transition-colors">
      <audio ref={audioRef} preload="none" />

      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        lastRead={lastRead}
        onResumeReading={() =>
          lastRead
            ? handleOpenSurah(lastRead.surahNumber, lastRead.ayahNumberInSurah)
            : handleOpenSurah(1, 1)
        }
      />

      <main className={`flex-1 ${track ? 'pb-20' : ''}`}>
        {activeView === 'quran' && (
          <SurahGrid
            settings={settings}
            lastRead={lastRead}
            completedSurahs={completedSurahs}
            activeAudioSurah={track?.surahNumber ?? null}
            isAudioPlaying={isPlaying}
            onUpdateSettings={updateSettings}
            onOpenSurah={handleOpenSurah}
            onListenAndReadSurah={handleListenAndReadSurah}
            onPlaySurah={handlePlayFullSurah}
            onTogglePlay={handleTogglePlayPause}
            onOpenJuzDirectory={() => handleNavigate('juz')}
            onOpenTopics={() => handleNavigate('topics')}
            onOpenHadith={() => {
              setHadithTab('solutions');
              handleNavigate('hadith');
            }}
            onOpenHadithBooks={() => {
              setHadithTab('books');
              handleNavigate('hadith');
            }}
            onOpenEssentialsTab={(tab) => {
              setEssentialsTab(tab);
              handleNavigate('essentials');
            }}
            onOpenAudioHub={() => handleNavigate('audio')}
            onOpenQuickFinder={() => setFinderOpen(true)}
            onOpenPrayer={() => handleNavigate('prayer')}
            onOpenCalendarTab={(tab) => {
              setCalendarTab(tab);
              handleNavigate('calendar');
            }}
            onOpenLearnTab={(tab) => {
              setLearnTab(tab);
              handleNavigate('learn');
            }}
            onOpenCalcTab={(tab) => {
              setCalcTab(tab);
              handleNavigate('calculators');
            }}
          />
        )}

        {activeView === 'juz' && (
            <JuzDirectory
              onOpenJuz={handleOpenJuz}
              onListenAndReadJuz={handleListenAndReadJuz}
              onOpenSurah={handleOpenSurah}
              onSwitchToSurahs={() => handleNavigate('quran')}
            />
          )}

          {activeView === 'topics' && (
            <TopicsView
              settings={settings}
              bookmarks={bookmarks}
              activeGlobalAyah={track?.mode === 'ayah' ? track.globalAyahNumber ?? null : null}
              isAudioPlaying={isPlaying}
              initialTopicId={topicId}
              onTopicChange={(id) => setTopicId(id)}
              onPlayAyah={handlePlayAyah}
              onToggleBookmark={handleToggleBookmark}
              onOpenSurah={handleOpenSurah}
            />
          )}

          {activeView === 'hadith' && (
            <HadithView
              initialTab={hadithTab}
              initialProblemId={hadithProblemId}
              initialBookId={hadithBookId}
              initialSectionNumber={hadithSectionNumber}
              initialHadithNumber={hadithNumber}
              onTabChange={(tab) => {
                setHadithTab(tab);
                setHadithProblemId(null);
                setHadithBookId(null);
                setHadithSectionNumber(null);
                setHadithNumber(null);
                setSeoContext({});
              }}
              onSelectProblem={(id) => {
                setHadithTab('solutions');
                setHadithProblemId(id);
              }}
              onSelectBook={(id) => {
                setHadithTab('books');
                setHadithBookId(id);
                setHadithSectionNumber(null);
                setHadithNumber(null);
                setSeoContext({});
              }}
              onSelectSection={(bookId, secNum) => {
                setHadithTab('books');
                setHadithBookId(bookId);
                setHadithSectionNumber(secNum);
                setHadithNumber(null);
              }}
              onSelectHadith={(bookId, secNum, hNum) => {
                setHadithTab('books');
                setHadithBookId(bookId);
                setHadithSectionNumber(secNum);
                setHadithNumber(hNum);
              }}
              onSeoContextChange={(ctx) => setSeoContext((prev) => ({ ...prev, ...ctx }))}
            />
          )}

          {activeView === 'essentials' && (
            <DailyEssentialsView
              initialTab={essentialsTab}
              initialNameNumber={nameNumber}
              initialDuaId={duaId}
              onTabChange={(tab) => {
                setEssentialsTab(tab);
                setNameNumber(null);
                setDuaId(null);
              }}
              onSelectName={(num) => {
                setEssentialsTab('names');
                setNameNumber(num);
              }}
              onSelectDua={(id) => {
                setEssentialsTab('duas');
                setDuaId(id);
              }}
            />
          )}

          {activeView === 'prayer' && <PrayerQiblaView />}

          {activeView === 'calendar' && (
            <CalendarTrackerView
              initialTab={calendarTab}
              onTabChange={(tab) => setCalendarTab(tab)}
              onOpenJuz={handleOpenJuz}
            />
          )}

          {activeView === 'learn' && (
            <LearnTafsirView
              initialTab={learnTab}
              onTabChange={(tab) => setLearnTab(tab)}
              onOpenSurah={handleOpenSurah}
            />
          )}

          {activeView === 'calculators' && (
            <CalculatorsView
              initialTab={calcTab}
              onTabChange={(tab) => setCalcTab(tab)}
            />
          )}

          {activeView === 'audio' && (
            <AudioHubView
              selectedQariId={settings.qariId}
              activeTrack={track}
              isAudioPlaying={isPlaying}
              onSelectQari={handleChangeQariEverywhere}
              onPlaySurah={handlePlayFullSurah}
              onOpenSurah={(num) => handleOpenSurah(num, 1)}
              onOpenStudio={handleOpenStudio}
            />
          )}

          {activeView === 'bookmarks' && (
            <BookmarksView
              bookmarks={bookmarks}
              lastRead={lastRead}
              completedSurahs={completedSurahs}
              onOpenSurah={handleOpenSurah}
              onPlayBookmarkAyah={handlePlayBookmarkAyah}
              onRemoveBookmark={(id) => setBookmarks((prev) => prev.filter((b) => b.id !== id))}
              onClearCompleted={() => setCompletedSurahs([])}
            />
          )}

          {activeView === 'reader' && (
            <ReaderView
              mode={readerMode}
              targetNumber={readerTarget}
              scrollToAyah={scrollToAyah}
              settings={settings}
              bookmarks={bookmarks}
              completedSurahs={completedSurahs}
              activeGlobalAyah={track?.mode === 'ayah' ? track.globalAyahNumber ?? null : null}
              activeAudioSurah={track?.surahNumber ?? null}
              isSurahAudioMode={track?.mode === 'surah'}
              isAudioPlaying={isPlaying}
              onUpdateSettings={updateSettings}
              onBack={() => handleNavigate(readerMode === 'juz' ? 'juz' : 'quran')}
              onNavigateSurah={handleOpenSurah}
              onNavigateJuz={handleOpenJuz}
              onPlayFullSurah={handlePlayFullSurah}
              onPlayAyah={handlePlayAyah}
              onToggleBookmark={handleToggleBookmark}
              onToggleCompleted={handleToggleCompleted}
              onSaveLastRead={handleSaveLastRead}
              onAyahSeoContext={(ayahSnippet) =>
                setSeoContext((prev) => ({ ...prev, ayahSnippet }))
              }
            />
          )}

          {activeView === 'legal' && (
            <LegalPagesView
              page={legalPage}
              onSelectPage={handleOpenLegalPage}
              onOpenCookieSettings={handleOpenCookieSettings}
              onBackHome={() => handleNavigate('quran')}
            />
          )}
      </main>

      <footer className="mt-8 border-t border-[#E3DCCF] bg-[#F2EDE3]/70 py-12 dark:border-[#242E28] dark:bg-[#0A0F0C]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-[#14532D] text-[#E6CB8E] dark:bg-[#193A27] dark:border dark:border-[#D4B06A]/35"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <polygon points="12,2.5 15,9 21.5,12 15,15 12,21.5 9,15 2.5,12 9,9" />
                  </svg>
                </span>
                <span className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                  Al-Hidayah
                </span>
              </div>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#57534E] dark:text-[#A6A398]">
                A serene sanctuary for the Holy Quran, authentic Hadith with Urdu translations,
                Masnoon Duas, 99 Names recitation, live prayer times, and daily Islamic calculators.
              </p>
              <div className="mt-4">
                <PWAInstallButton variant="footer" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:col-span-8 text-xs">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
                  Scripture & Study
                </p>
                <ul className="mt-3 space-y-2.5 text-[#57534E] dark:text-[#A6A398]">
                  <li>
                    <a href="/" onClick={(e) => { e.preventDefault(); handleNavigate('quran'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      114 Surahs
                    </a>
                  </li>
                  {([
                    [36, 'Surah Yaseen', '/surah/36-ya-sin'],
                    [67, 'Surah Al-Mulk', '/surah/67-al-mulk'],
                    [18, 'Surah Al-Kahf', '/surah/18-al-kahf'],
                    [55, 'Surah Ar-Rahman', '/surah/55-ar-rahman'],
                  ] as const).map(([num, label, href]) => (
                    <li key={num}>
                      <a href={href} onClick={(e) => { e.preventDefault(); handleOpenSurah(num, 1); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                        {label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="/juz" onClick={(e) => { e.preventDefault(); handleNavigate('juz'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      30 Juz (Paras)
                    </a>
                  </li>
                  <li>
                    <a href="/topics" onClick={(e) => { e.preventDefault(); handleNavigate('topics'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Islamic Topics
                    </a>
                  </li>
                  <li>
                    <a href="/hadith/problems" onClick={(e) => { e.preventDefault(); handleNavigate('hadith'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Hadith & Urdu
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
                  Daily Worship
                </p>
                <ul className="mt-3 space-y-2.5 text-[#57534E] dark:text-[#A6A398]">
                  <li>
                    <a href="/prayer-times" onClick={(e) => { e.preventDefault(); handleNavigate('prayer'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Prayer Times
                    </a>
                  </li>
                  <li>
                    <a href="/duas" onClick={(e) => { e.preventDefault(); setEssentialsTab('duas'); handleNavigate('essentials'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Duas & 99 Names
                    </a>
                  </li>
                  <li>
                    <a href="/audio" onClick={(e) => { e.preventDefault(); handleNavigate('audio'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Audio Studio
                    </a>
                  </li>
                  <li>
                    <a href="/worship-tracker" onClick={(e) => { e.preventDefault(); setCalendarTab('tracker'); handleNavigate('calendar'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Worship Tracker
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
                  Learning & Tools
                </p>
                <ul className="mt-3 space-y-2.5 text-[#57534E] dark:text-[#A6A398]">
                  <li>
                    <a href="/learn/qaida" onClick={(e) => { e.preventDefault(); setLearnTab('qaida'); handleNavigate('learn'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Learn & Tajweed
                    </a>
                  </li>
                  <li>
                    <a href="/learn/tafsir" onClick={(e) => { e.preventDefault(); setLearnTab('tafsir'); handleNavigate('learn'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Short Tafsir
                    </a>
                  </li>
                  <li>
                    <a href="/calculators/ushr" onClick={(e) => { e.preventDefault(); setCalcTab('ushr'); handleNavigate('calculators'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Ushr & Zakat
                    </a>
                  </li>
                  <li>
                    <a href="/khatam-planner" onClick={(e) => { e.preventDefault(); setCalendarTab('khatam'); handleNavigate('calendar'); }} className="hover:text-[#14532D] dark:hover:text-[#34D399]">
                      Khatam Planner
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
                  Trust & Legal
                </p>
                <ul className="mt-3 space-y-2.5 text-[#57534E] dark:text-[#A6A398]">
                  {(
                    [
                      ['about', 'About Us'],
                      ['contact', 'Contact Us'],
                      ['privacy', 'Privacy Policy'],
                      ['terms', 'Terms of Service'],
                      ['disclaimer', 'Disclaimer'],
                      ['cookies', 'Cookie Policy'],
                      ['dmca', 'Editorial & DMCA'],
                    ] as const
                  ).map(([id, label]) => (
                    <li key={id}>
                      <a
                        href={getLegalPath(id)}
                        onClick={(e) => {
                          e.preventDefault();
                          handleOpenLegalPage(id);
                        }}
                        className="hover:text-[#14532D] dark:hover:text-[#34D399]"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={handleOpenCookieSettings}
                      className="hover:text-[#14532D] dark:hover:text-[#34D399] cursor-pointer text-left"
                    >
                      Cookie Preferences
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="brass-rule mt-10" aria-hidden="true" />
          <div className="mt-5 flex flex-col items-center justify-between gap-2 text-center text-[11px] text-[#78716C] dark:text-[#7D7A70] sm:flex-row sm:text-left">
            <p>© {new Date().getFullYear()} Al-Hidayah. All rights reserved.</p>
            <p>
              All preferences, bookmarks, streaks, and Tasbih counts are saved privately on your device.
            </p>
          </div>
        </div>
      </footer>

      <AudioPlayerBar
        track={track}
        isPlaying={isPlaying}
        isLoading={isLoadingAudio}
        error={audioError}
        currentTime={currentTime}
        duration={duration}
        playbackRate={playbackRate}
        isMuted={isMuted}
        repeatMode={repeatMode}
        onTogglePlay={handleTogglePlayPause}
        onSeek={(time) => {
          const audio = audioRef.current;
          if (!audio) return;
          audio.currentTime = time;
          setCurrentTime(time);
        }}
        onNext={handleNext}
        onPrev={handlePrev}
        onToggleMute={() => {
          const audio = audioRef.current;
          const next = !isMuted;
          setIsMuted(next);
          if (audio) audio.muted = next;
        }}
        onCycleSpeed={() => {
          const idx = SPEED_OPTIONS.indexOf(playbackRate);
          const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
          setPlaybackRate(next);
          if (audioRef.current) audioRef.current.playbackRate = next;
        }}
        onToggleRepeat={() => setRepeatMode((r) => !r)}
        onChangeQari={handleChangeQariEverywhere}
        onOpenSurah={handleOpenSurah}
        onExpandPlayer={() => setPlayerExpanded(true)}
        onClose={() => {
          playSessionRef.current += 1;
          isSwitchingTrackRef.current = false;
          const audio = audioRef.current;
          if (audio) {
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
          }
          setIsPlaying(false);
          setIsLoadingAudio(false);
          setAudioError(null);
          setCurrentTime(0);
          setDuration(0);
          setPlayerExpanded(false);
          trackRef.current = null;
          ayahPlaylistRef.current = [];
          setTrack(null);
          setAyahPlaylist([]);
        }}
      />

      {playerExpanded && (
          <ImmersiveAudioPlayer
            isOpen={playerExpanded}
            track={track}
            settings={settings}
            isPlaying={isPlaying}
            isLoading={isLoadingAudio}
            error={audioError}
            currentTime={currentTime}
            duration={duration}
            playbackRate={playbackRate}
            volume={volume}
            isMuted={isMuted}
            repeatMode={repeatMode}
            onClose={() => setPlayerExpanded(false)}
            onTogglePlay={handleTogglePlayPause}
            onSeek={(time) => {
              const audio = audioRef.current;
              if (!audio) return;
              audio.currentTime = time;
              setCurrentTime(time);
            }}
            onNext={handleNext}
            onPrev={handlePrev}
            onVolumeChange={(val) => {
              setVolume(val);
              setIsMuted(val === 0);
              if (audioRef.current) {
                audioRef.current.volume = val;
                audioRef.current.muted = val === 0;
              }
            }}
            onToggleMute={() => {
              const audio = audioRef.current;
              const next = !isMuted;
              setIsMuted(next);
              if (audio) audio.muted = next;
            }}
            onCycleSpeed={() => {
              const idx = SPEED_OPTIONS.indexOf(playbackRate);
              const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
              setPlaybackRate(next);
              if (audioRef.current) audioRef.current.playbackRate = next;
            }}
            onToggleRepeat={() => setRepeatMode((r) => !r)}
            onChangeQari={handleChangeQariEverywhere}
            onPlayAyah={handlePlayAyah}
            onPlayFullSurah={(num) => handlePlayFullSurah(num, settingsRef.current.qariId, { forcePlay: true })}
            onOpenFullReader={handleOpenSurah}
          />
      )}

      <QuickFinderModal
        isOpen={finderOpen}
        onClose={() => setFinderOpen(false)}
        onOpenSurah={(surahNum) => handleOpenSurah(surahNum, 1)}
        onOpenJuz={handleOpenJuz}
        onOpenTopics={() => handleNavigate('topics')}
        onOpenHadithSolutions={() => {
          setHadithTab('solutions');
          handleNavigate('hadith');
        }}
        onOpenHadithBooks={() => {
          setHadithTab('books');
          handleNavigate('hadith');
        }}
        onOpenEssentialsTab={(tab) => {
          setEssentialsTab(tab);
          handleNavigate('essentials');
        }}
        onOpenAudioHub={() => handleNavigate('audio')}
        onOpenPrayer={() => handleNavigate('prayer')}
        onOpenCalendarTab={(tab) => {
          setCalendarTab(tab);
          handleNavigate('calendar');
        }}
        onOpenLearnTab={(tab) => {
          setLearnTab(tab);
          handleNavigate('learn');
        }}
        onOpenCalcTab={(tab) => {
          setCalcTab(tab);
          handleNavigate('calculators');
        }}
      />

      <CookieConsentBanner onOpenLegalPage={handleOpenLegalPage} />
      <OfflineIndicator />
    </div>
  );
}
