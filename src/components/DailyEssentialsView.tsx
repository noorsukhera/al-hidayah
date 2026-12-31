import {
  Check,
  ChevronDown,
  Copy,
  Download,
  Languages,
  Link2,
  Loader2,
  Maximize2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ASMA_QARI_TRACKS,
  SYNCED_CONTINUOUS_TRACK_ID,
  findNameNumberAtTime,
  type AsmaQariTrack,
} from '../data/asmaAudio';
import {
  DHIKR_PRESETS,
  MASNOON_DUAS,
  NAMES_OF_ALLAH,
} from '../data/dailyEssentials';
import { copyPermalink, getAllahNamePath, getDuaPath } from '../seo/routes';
import { getCardMotifClass, getPatternCardClass } from '../utils/cardTheme';

const DUA_CATEGORY_CARD_TONE: Record<string, string> = {
  'Morning & Evening': 'card-amber',
  'Home & Travel': 'card-teal',
  'Distress & Healing': 'card-burgundy',
  'Food & Gratitude': 'card-emerald',
  'Forgiveness & Faith': 'card-sapphire',
};

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export type EssentialsTab = 'duas' | 'names' | 'tasbih' | 'zakat' | 'prayer';

interface DailyEssentialsViewProps {
  initialTab?: EssentialsTab;
  initialNameNumber?: number | null;
  initialDuaId?: string | null;
  onTabChange?: (tab: EssentialsTab) => void;
  onSelectName?: (nameNumber: number | null) => void;
  onSelectDua?: (duaId: string | null) => void;
}

const DUA_CATEGORIES = [
  'All',
  'Morning & Evening',
  'Home & Travel',
  'Distress & Healing',
  'Food & Gratitude',
  'Forgiveness & Faith',
] as const;

const PRAYER_TABLE = [
  { name: 'Fajr', arabic: 'الفجر', sunnahBefore: '2', fard: '2', sunnahAfter: '—', nafl: '—', witr: '—', total: '4' },
  { name: 'Dhuhr', arabic: 'الظهر', sunnahBefore: '4', fard: '4', sunnahAfter: '2', nafl: '2', witr: '—', total: '12' },
  { name: 'Asr', arabic: 'العصر', sunnahBefore: '4 (Ghair Mu.)', fard: '4', sunnahAfter: '—', nafl: '—', witr: '—', total: '8' },
  { name: 'Maghrib', arabic: 'المغرب', sunnahBefore: '—', fard: '3', sunnahAfter: '2', nafl: '2', witr: '—', total: '7' },
  { name: 'Isha', arabic: 'العشاء', sunnahBefore: '4 (Ghair Mu.)', fard: '4', sunnahAfter: '2', nafl: '2 + 2', witr: '3', total: '17' },
  { name: 'Jumu’ah', arabic: 'الجمعة', sunnahBefore: '4', fard: '2', sunnahAfter: '4 + 2', nafl: '2', witr: '—', total: '14' },
];

const WUDU_STEPS = [
  'Make sincere intention (Niyyah) and say Bismillah.',
  'Wash both hands thoroughly up to the wrists (3 times).',
  'Rinse the mouth completely (3 times).',
  'Sniff water gently into the nose and blow it out (3 times).',
  'Wash the entire face from hairline to chin, ear to ear (3 times).',
  'Wash both arms up to and including the elbows, right then left (3 times).',
  'Wipe over the head and ears with wet hands (once).',
  'Wash both feet up to and including the ankles, right then left (3 times).',
];

const CURRENCIES: Record<string, { symbol: string; silverNisab: number }> = {
  USD: { symbol: '$', silverNisab: 550 },
  PKR: { symbol: 'Rs ', silverNisab: 155000 },
  GBP: { symbol: '£', silverNisab: 440 },
  EUR: { symbol: '€', silverNisab: 510 },
};

export function DailyEssentialsView({
  initialTab = 'duas',
  initialNameNumber = null,
  initialDuaId = null,
  onTabChange,
  onSelectName,
  onSelectDua,
}: DailyEssentialsViewProps) {
  const [activeTab, setActiveTab] = useState<EssentialsTab>(initialTab);
  const [duaCategory, setDuaCategory] = useState<(typeof DUA_CATEGORIES)[number]>('All');
  const [duaQuery, setDuaQuery] = useState('');
  const [nameQuery, setNameQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [highlightedDuaId, setHighlightedDuaId] = useState<string | null>(initialDuaId);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setHighlightedDuaId(initialDuaId ?? null);
    if (initialTab === 'duas' && initialDuaId) {
      setDuaCategory('All');
      setTimeout(() => {
        document
          .getElementById(`dua-${initialDuaId}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    }
  }, [initialTab, initialDuaId]);

  useEffect(() => {
    if (initialTab === 'names' && initialNameNumber) {
      setPlayingNameNum(initialNameNumber);
      setTimeout(() => {
        document
          .getElementById(`allah-name-${initialNameNumber}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    }
  }, [initialTab, initialNameNumber]);

  // Digital Tasbih State (persisted locally)
  const [activeDhikrId, setActiveDhikrId] = useState(DHIKR_PRESETS[0].id);
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem('alnoor_tasbih_counts_v1');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [lifetimeTotal, setLifetimeTotal] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('alnoor_tasbih_total_v1') || '0');
    } catch {
      return 0;
    }
  });

  // 99 Names Continuous Real Qari MP3 Player — Exact Timestamp Sync
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gapTimerRef = useRef<number | null>(null);
  const sessionIdRef = useRef(0);
  const lastUrduNameRef = useRef<number | null>(null);

  const [selectedQariTrackId, setSelectedQariTrackId] = useState<string>(SYNCED_CONTINUOUS_TRACK_ID);
  const [isNamesPlaying, setIsNamesPlaying] = useState(false);
  const [isNamesLoading, setIsNamesLoading] = useState(false);
  const [isSpeakingUrdu, setIsSpeakingUrdu] = useState(false);
  const [isInIntro, setIsInIntro] = useState(false);
  const [namesError, setNamesError] = useState<string | null>(null);
  const [namesCurrentTime, setNamesCurrentTime] = useState(0);
  const [namesDuration, setNamesDuration] = useState(0);
  const [namesRate, setNamesRate] = useState(1);
  const [namesRepeatAll, setNamesRepeatAll] = useState(false);
  const [autoScrollNames, setAutoScrollNames] = useState(true);
  const [showUrduText, setShowUrduText] = useState(true);
  const [urduAudioEnabled, setUrduAudioEnabled] = useState(false);
  const [playingNameNum, setPlayingNameNum] = useState<number | null>(null);
  const [isNamesFullScreen, setIsNamesFullScreen] = useState(false);
  const [namesBgIndex, setNamesBgIndex] = useState(0);

  const NAMES_BACKGROUNDS = useMemo(
    () => [
      '/src/assets/images/player_bg_night_courtyard_1797771087573.jpg',
      '/src/assets/images/hero_quran_sanctuary_1797767938675.jpg',
      '/src/assets/images/player_bg_crescent_arches_1797771086475.jpg',
      '/src/assets/images/audio_acoustic_dome_1797767940782.jpg',
    ],
    []
  );

  const activeQariTrack =
    ASMA_QARI_TRACKS.find((t) => t.id === selectedQariTrackId) || ASMA_QARI_TRACKS[0];

  // Live refs so async audio / timer callbacks always read latest toggles
  const activeTrackRef = useRef(activeQariTrack);
  const playingNameNumRef = useRef<number | null>(playingNameNum);
  const urduAudioEnabledRef = useRef(urduAudioEnabled);
  const repeatAllRef = useRef(namesRepeatAll);
  const namesRateRef = useRef(namesRate);
  const isSpeakingUrduRef = useRef(isSpeakingUrdu);

  useEffect(() => { activeTrackRef.current = activeQariTrack; }, [activeQariTrack]);
  useEffect(() => { playingNameNumRef.current = playingNameNum; }, [playingNameNum]);
  useEffect(() => { urduAudioEnabledRef.current = urduAudioEnabled; }, [urduAudioEnabled]);
  useEffect(() => { repeatAllRef.current = namesRepeatAll; }, [namesRepeatAll]);
  useEffect(() => { namesRateRef.current = namesRate; }, [namesRate]);
  useEffect(() => { isSpeakingUrduRef.current = isSpeakingUrdu; }, [isSpeakingUrdu]);

  // Zakat Calculator State
  const [currency, setCurrency] = useState<keyof typeof CURRENCIES>('USD');
  const [cash, setCash] = useState('');
  const [gold, setGold] = useState('');
  const [silver, setSilver] = useState('');
  const [investments, setInvestments] = useState('');
  const [liabilities, setLiabilities] = useState('');

  useEffect(() => {
    localStorage.setItem('alnoor_tasbih_counts_v1', JSON.stringify(counts));
  }, [counts]);

  useEffect(() => {
    localStorage.setItem('alnoor_tasbih_total_v1', String(lifetimeTotal));
  }, [lifetimeTotal]);

  const clearPendingTimersAndSpeech = useCallback(() => {
    if (gapTimerRef.current !== null) {
      window.clearTimeout(gapTimerRef.current);
      gapTimerRef.current = null;
    }
    setIsSpeakingUrdu(false);
  }, []);

  const stopNamesAudio = useCallback(() => {
    sessionIdRef.current += 1;
    lastUrduNameRef.current = null;
    clearPendingTimersAndSpeech();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsNamesPlaying(false);
    setIsNamesLoading(false);
    setIsInIntro(false);
    setNamesCurrentTime(0);
    setPlayingNameNum(null);
  }, [clearPendingTimersAndSpeech]);

  // Pause cleanly when Quran audio claims playback
  useEffect(() => {
    const onClaim = (ev: Event) => {
      const owner = (ev as CustomEvent<{ owner?: string }>).detail?.owner;
      if (owner && owner !== 'names') {
        sessionIdRef.current += 1;
        clearPendingTimersAndSpeech();
        const audio = audioRef.current;
        if (audio && !audio.paused) audio.pause();
        setIsNamesPlaying(false);
        setIsNamesLoading(false);
      }
    };
    window.addEventListener('alhidayah:audio-claim', onClaim);
    return () => window.removeEventListener('alhidayah:audio-claim', onClaim);
  }, [clearPendingTimersAndSpeech]);

  // Pause cleanly when leaving 99 Names tab or unmounting
  useEffect(() => {
    if (activeTab !== 'names') {
      sessionIdRef.current += 1;
      clearPendingTimersAndSpeech();
      const audio = audioRef.current;
      if (audio) audio.pause();
      setIsNamesPlaying(false);
      setIsNamesLoading(false);
      setIsNamesFullScreen(false);
    }
  }, [activeTab, clearPendingTimersAndSpeech]);

  // Rotate Islamic backdrops when full-screen 99 Names player is open
  useEffect(() => {
    if (!isNamesFullScreen) return;
    const timer = window.setInterval(() => {
      setNamesBgIndex((i) => (i + 1) % NAMES_BACKGROUNDS.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [isNamesFullScreen, NAMES_BACKGROUNDS.length]);

  const togglePlayRef = useRef<() => void>(() => {});
  const skipControlRef = useRef<(dir: -1 | 1) => void>(() => {});

  // Sync lockscreen / browser MediaSession metadata + action handlers so 99 Names never displays Surah Al-Fatihah
  useEffect(() => {
    if (
      activeTab !== 'names' ||
      (!isNamesPlaying && playingNameNum === null && namesCurrentTime <= 0) ||
      typeof navigator === 'undefined' ||
      !('mediaSession' in navigator)
    ) {
      return;
    }
    const activeName = playingNameNum ? NAMES_OF_ALLAH[playingNameNum - 1] : null;
    const title = activeName
      ? `${activeName.number}. ${activeName.transliteration} — ${activeName.english}`
      : '99 Names of Allah (Asma-ul-Husna)';
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title,
        artist: activeQariTrack.label,
        album: 'Al-Hidayah — Asma-ul-Husna',
        artwork: [{ src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' }],
      });
      navigator.mediaSession.playbackState = isNamesPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => togglePlayRef.current());
      navigator.mediaSession.setActionHandler('pause', () => togglePlayRef.current());
      navigator.mediaSession.setActionHandler('previoustrack', () => skipControlRef.current(-1));
      navigator.mediaSession.setActionHandler('nexttrack', () => skipControlRef.current(1));
    } catch {
      // Ignore MediaSession errors in unsupported contexts
    }
  }, [activeTab, isNamesPlaying, playingNameNum, namesCurrentTime, activeQariTrack.label]);

  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      if (gapTimerRef.current !== null) {
        window.clearTimeout(gapTimerRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Sync playbackRate & loop settings
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = namesRate;
    }
  }, [namesRate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = namesRepeatAll;
    }
  }, [namesRepeatAll]);

  // Smoothly auto-scroll active Name card into view while playing
  useEffect(() => {
    if (!autoScrollNames || !isNamesPlaying || !playingNameNum || activeTab !== 'names') return;
    const el = document.getElementById(`allah-name-${playingNameNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [playingNameNum, isNamesPlaying, autoScrollNames, activeTab]);

  // Play a continuous or timestamp-synced track
  const startFullTrack = useCallback(
    (track: AsmaQariTrack, seekTimeSeconds?: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      window.dispatchEvent(new CustomEvent('alhidayah:audio-claim', { detail: { owner: 'names' } }));
      const mySession = ++sessionIdRef.current;
      lastUrduNameRef.current = null;
      clearPendingTimersAndSpeech();
      setNamesError(null);
      setIsNamesLoading(true);

      const isDifferentSrc = audio.getAttribute('data-track-id') !== track.id;
      if (isDifferentSrc) {
        audio.setAttribute('data-track-id', track.id);
        audio.src = track.url;
        setNamesCurrentTime(0);
        setNamesDuration(0);
      }
      audio.playbackRate = namesRateRef.current;
      audio.loop = repeatAllRef.current;

      const applySeekAndPlay = () => {
        if (sessionIdRef.current !== mySession) return;
        if (typeof seekTimeSeconds === 'number' && Number.isFinite(audio.duration) && audio.duration > 0) {
          const targetTime = Math.min(Math.max(0, audio.duration - 0.5), Math.max(0, seekTimeSeconds));
          audio.currentTime = targetTime;
          setNamesCurrentTime(targetTime);
          if (track.syncMode === 'timestamps' && track.startTimes) {
            const matched = findNameNumberAtTime(targetTime, track.startTimes);
            setPlayingNameNum(matched);
            setIsInIntro(matched === null);
          } else {
            setPlayingNameNum(null);
            setIsInIntro(false);
          }
        } else if (track.syncMode === 'continuous') {
          setPlayingNameNum(null);
          setIsInIntro(false);
        }
        audio
          .play()
          .then(() => {
            if (sessionIdRef.current !== mySession) return;
            setIsNamesPlaying(true);
            setIsNamesLoading(false);
          })
          .catch(() => {
            if (sessionIdRef.current !== mySession) return;
            setIsNamesLoading(false);
            setIsNamesPlaying(false);
            setNamesError('Unable to stream this recording right now. Try switching reciter below.');
          });
      };

      if (isDifferentSrc && typeof seekTimeSeconds === 'number') {
        const onMeta = () => {
          audio.removeEventListener('loadedmetadata', onMeta);
          applySeekAndPlay();
        };
        audio.addEventListener('loadedmetadata', onMeta);
        audio.load();
      } else {
        applySeekAndPlay();
      }
    },
    [clearPendingTimersAndSpeech]
  );

  // Calm 2.2s Urdu meaning reflection pause between Qari-recited Names (pure Qari audio, zero synthetic TTS)
  const triggerUrduPauseForName = useCallback(
    (completedNameNum: number, nextNameNum: number | null) => {
      const audio = audioRef.current;
      const nameObj = NAMES_OF_ALLAH[completedNameNum - 1];
      if (!audio || !nameObj) return;
      const mySession = sessionIdRef.current;
      lastUrduNameRef.current = completedNameNum;
      audio.pause();
      setIsSpeakingUrdu(true);

      const resumeContinuous = () => {
        if (sessionIdRef.current !== mySession) return;
        setIsSpeakingUrdu(false);
        if (nextNameNum !== null) {
          setPlayingNameNum(nextNameNum);
        }
        audio
          .play()
          .then(() => {
            if (sessionIdRef.current !== mySession) return;
            setIsNamesPlaying(true);
          })
          .catch(() => {
            if (sessionIdRef.current !== mySession) return;
            setIsNamesPlaying(false);
          });
      };

      gapTimerRef.current = window.setTimeout(resumeContinuous, 2200);
    },
    []
  );

  // Immediately stop Urdu translation and resume continuous Qari playback seamlessly
  const handleStopUrduTranslation = useCallback(() => {
    setUrduAudioEnabled(false);
    urduAudioEnabledRef.current = false;
    const wasSpeakingUrdu = isSpeakingUrduRef.current;
    clearPendingTimersAndSpeech();

    const audio = audioRef.current;
    if (wasSpeakingUrdu && audio && !audio.ended) {
      const mySession = sessionIdRef.current;
      audio
        .play()
        .then(() => {
          if (sessionIdRef.current !== mySession) return;
          setIsNamesPlaying(true);
        })
        .catch(() => {
          if (sessionIdRef.current !== mySession) return;
          setIsNamesPlaying(false);
        });
    }
  }, [clearPendingTimersAndSpeech]);

  const handleToggleUrduTranslation = useCallback(() => {
    if (urduAudioEnabled) {
      handleStopUrduTranslation();
      return;
    }
    setUrduAudioEnabled(true);
    setShowUrduText(true);
    urduAudioEnabledRef.current = true;
    lastUrduNameRef.current = null;
    // Urdu pause-after-each-Name requires the exact-timestamped continuous Qari track
    if (activeTrackRef.current.syncMode !== 'timestamps') {
      const syncedTrack =
        ASMA_QARI_TRACKS.find((t) => t.id === SYNCED_CONTINUOUS_TRACK_ID) || ASMA_QARI_TRACKS[0];
      setSelectedQariTrackId(syncedTrack.id);
      if (isNamesPlaying) {
        startFullTrack(syncedTrack, 0);
      }
    }
  }, [urduAudioEnabled, handleStopUrduTranslation, isNamesPlaying, startFullTrack]);

  const handleTogglePlayAllNames = () => {
    const audio = audioRef.current;
    if (isNamesPlaying) {
      sessionIdRef.current += 1;
      clearPendingTimersAndSpeech();
      if (audio) audio.pause();
      setIsNamesPlaying(false);
      setIsNamesLoading(false);
      return;
    }
    // Resume if already loaded on this track
    if (audio && audio.getAttribute('data-track-id') === activeQariTrack.id && audio.currentTime > 0 && !audio.ended) {
      window.dispatchEvent(new CustomEvent('alhidayah:audio-claim', { detail: { owner: 'names' } }));
      const mySession = ++sessionIdRef.current;
      audio
        .play()
        .then(() => {
          if (sessionIdRef.current !== mySession) return;
          setIsNamesPlaying(true);
          setIsNamesLoading(false);
        })
        .catch(() => {
          if (sessionIdRef.current !== mySession) return;
          setNamesError('Unable to resume playback. Try selecting the Qari again.');
        });
      return;
    }
    startFullTrack(activeQariTrack);
  };

  const handleSelectQariTrack = (track: AsmaQariTrack) => {
    setSelectedQariTrackId(track.id);
    if (track.syncMode !== 'timestamps' && urduAudioEnabled) {
      setUrduAudioEnabled(false);
      urduAudioEnabledRef.current = false;
    }
    startFullTrack(track);
  };

  const handleSkipControl = (direction: -1 | 1) => {
    if (activeQariTrack.syncMode === 'timestamps' && activeQariTrack.startTimes) {
      const current = playingNameNum ?? (direction === 1 ? 0 : 1);
      const target = Math.min(99, Math.max(1, current + direction));
      startFullTrack(activeQariTrack, activeQariTrack.startTimes[target - 1]);
      return;
    }
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) {
      startFullTrack(activeQariTrack);
      return;
    }
    const nextTime = Math.max(0, Math.min(audio.duration, audio.currentTime + direction * 10));
    audio.currentTime = nextTime;
    setNamesCurrentTime(nextTime);
  };

  togglePlayRef.current = handleTogglePlayAllNames;
  skipControlRef.current = handleSkipControl;

  const handleJumpToName = (nameNumber: number) => {
    onSelectName?.(nameNumber);
    if (activeQariTrack.syncMode === 'timestamps' && activeQariTrack.startTimes) {
      const exactTime = activeQariTrack.startTimes[nameNumber - 1];
      setPlayingNameNum(nameNumber);
      startFullTrack(activeQariTrack, exactTime);
      return;
    }
    // On continuous tracks without per-name timestamps, jump straight to the synced continuous Qari!
    const syncedTrack =
      ASMA_QARI_TRACKS.find((t) => t.id === SYNCED_CONTINUOUS_TRACK_ID) || ASMA_QARI_TRACKS[0];
    setSelectedQariTrackId(syncedTrack.id);
    const exactTime = syncedTrack.startTimes?.[nameNumber - 1] ?? 0;
    setPlayingNameNum(nameNumber);
    startFullTrack(syncedTrack, exactTime);
  };

  const activeDhikr = DHIKR_PRESETS.find((d) => d.id === activeDhikrId) || DHIKR_PRESETS[0];
  const currentCount = counts[activeDhikr.id] || 0;
  const targetPct = Math.min(100, Math.round((currentCount / activeDhikr.defaultTarget) * 100));

  const filteredDuas = useMemo(() => {
    const q = duaQuery.trim().toLowerCase();
    return MASNOON_DUAS.filter((d) => {
      if (duaCategory !== 'All' && d.category !== duaCategory) return false;
      if (!q) return true;
      return (
        d.occasion.toLowerCase().includes(q) ||
        d.english.toLowerCase().includes(q) ||
        d.urdu.includes(q) ||
        d.arabic.includes(q)
      );
    });
  }, [duaCategory, duaQuery]);

  const filteredNames = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    if (!q) return NAMES_OF_ALLAH;
    return NAMES_OF_ALLAH.filter(
      (n) =>
        n.transliteration.toLowerCase().includes(q) ||
        n.english.toLowerCase().includes(q) ||
        n.urdu.includes(q) ||
        n.arabic.includes(q) ||
        String(n.number) === q
    );
  }, [nameQuery]);

  // Zakat Calculations
  const totalAssets =
    (Number(cash) || 0) +
    (Number(gold) || 0) +
    (Number(silver) || 0) +
    (Number(investments) || 0);
  const netWealth = Math.max(0, totalAssets - (Number(liabilities) || 0));
  const nisabInfo = CURRENCIES[currency];
  const isEligible = netWealth >= nisabInfo.silverNisab;
  const zakatDue = isEligible ? netWealth * 0.025 : 0;

  const activePlayingNameObj = playingNameNum
    ? NAMES_OF_ALLAH.find((n) => n.number === playingNameNum)
    : null;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures cleanly
    }
  };

  const handleCopyLink = async (id: string, path: string) => {
    const ok = await copyPermalink(path);
    if (ok) {
      setCopiedLinkId(id);
      setTimeout(() => setCopiedLinkId(null), 1800);
    }
  };

  const hasStickyNamesBar =
    activeTab === 'names' &&
    (isNamesPlaying || playingNameNum !== null || namesCurrentTime > 0) &&
    !isNamesFullScreen;

  return (
    <section className={`mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 ${hasStickyNamesBar ? 'pb-28' : ''}`}>
      <header className="border-b border-[#E3DCCF] pb-8 dark:border-[#242E28]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7432] dark:text-[#D4B06A]">
          All-in-One Daily Islamic Toolkit · Arabic, English & Urdu
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F2EFE7] sm:text-5xl">
          Daily Essentials
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#57534E] dark:text-[#A6A398]">
          Everything needed every day in one click: 28 Masnoon Duas with Urdu, playable 99 Names of
          Allah, a saved Digital Tasbih counter, Zakat Calculator, and Prayer Guide.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-1 rounded-xl bg-[#EFEAE0] p-1 w-fit dark:bg-[#1B241E]">
          {(
            [
              ['duas', `Masnoon Duas (${MASNOON_DUAS.length})`],
              ['names', 'Play 99 Names'],
              ['tasbih', 'Digital Tasbih'],
              ['zakat', 'Zakat Calculator'],
              ['prayer', 'Prayer Guide'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                onTabChange?.(id);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === id
                  ? 'bg-[#FFFEFB] text-[#1C1917] shadow-xs dark:bg-[#28332C] dark:text-[#F2EFE7]'
                  : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#A6A398] dark:hover:text-[#F2EFE7]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Tab 1: Masnoon Duas */}
      {activeTab === 'duas' && (
        <div className="mt-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {DUA_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDuaCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    duaCategory === cat
                      ? 'bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E]'
                      : 'bg-[#EBE6DF] text-[#57534E] hover:text-[#1C1917] dark:bg-[#1B221E] dark:text-[#A3A096]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
              <input
                type="search"
                value={duaQuery}
                onChange={(e) => setDuaQuery(e.target.value)}
                placeholder="Search duas (English/Urdu)..."
                className="h-9 w-full rounded-md border border-[#E4DFD5] bg-white pl-9 pr-3 text-xs text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredDuas.map((dua, idx) => {
              const isHighlighted = highlightedDuaId === dua.id;
              const baseTone = DUA_CATEGORY_CARD_TONE[dua.category];
              const toneClass = baseTone
                ? `${baseTone} ${getCardMotifClass(idx)}`
                : getPatternCardClass(idx);
              return (
              <article
                key={dua.id}
                id={`dua-${dua.id}`}
                className={`${toneClass} card-emerald-hover flex flex-col justify-between rounded-2xl p-6 text-white sm:p-7 ${
                  isHighlighted ? 'ring-2 ring-[#34D399]' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#E6CB8E]">
                        {dua.category} · {dua.reference}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setHighlightedDuaId(dua.id);
                          onSelectDua?.(dua.id);
                        }}
                        className="mt-1 text-left font-display text-2xl font-semibold text-white hover:text-[#E6CB8E] cursor-pointer"
                      >
                        {dua.occasion}
                      </button>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyLink(`dua-l-${dua.id}`, getDuaPath(dua.id))}
                        aria-label={`Copy link to ${dua.occasion} dua`}
                        title="Copy direct link"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-white/75 hover:bg-white/15 hover:text-white cursor-pointer"
                      >
                        {copiedLinkId === `dua-l-${dua.id}` ? (
                          <Check className="h-4 w-4 text-[#34D399]" />
                        ) : (
                          <Link2 className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            dua.id,
                            `${dua.arabic}\n\n${dua.english}\n\n${dua.urdu}\n— ${dua.reference}`
                          )
                        }
                        aria-label={`Copy ${dua.occasion} dua`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-white/75 hover:bg-white/15 hover:text-white cursor-pointer"
                      >
                        {copiedId === dua.id ? (
                          <Check className="h-4 w-4 text-[#34D399]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="mt-5 font-arabic text-right text-2xl leading-[2.2] text-[#ECFDF5]">
                    {dua.arabic}
                  </p>
                  <p className="mt-3 text-xs italic text-white/75">
                    {dua.transliteration}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-white/90">
                    {dua.english}
                  </p>
                  <p className="mt-3 font-urdu text-right text-lg text-[#E6CB8E]">
                    {dua.urdu}
                  </p>
                </div>
              </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Exact-Synced Qari MP3 Player for 99 Names of Allah */}
      {activeTab === 'names' && (
        <div className="mt-8">
          <audio
            ref={audioRef}
            preload="metadata"
            onLoadedMetadata={(e) => {
              setNamesDuration(e.currentTarget.duration || 0);
              setIsNamesLoading(false);
            }}
            onWaiting={() => setIsNamesLoading(true)}
            onPlaying={() => {
              setIsNamesPlaying(true);
              setIsNamesLoading(false);
              setNamesError(null);
            }}
            onPause={() => {
              // Keep playing indicator true during Urdu meaning pause-and-readout
              if (!isSpeakingUrduRef.current && gapTimerRef.current === null) {
                setIsNamesPlaying(false);
              }
            }}
            onTimeUpdate={(e) => {
              const ct = e.currentTarget.currentTime;
              setNamesCurrentTime(ct);
              const track = activeTrackRef.current;
              if (track.syncMode === 'timestamps' && track.startTimes) {
                const matched = findNameNumberAtTime(ct, track.startTimes);
                const prev = playingNameNumRef.current;
                if (
                  urduAudioEnabledRef.current &&
                  !isSpeakingUrduRef.current &&
                  prev !== null &&
                  matched !== null &&
                  matched > prev &&
                  lastUrduNameRef.current !== prev
                ) {
                  triggerUrduPauseForName(prev, matched);
                  return;
                }
                setPlayingNameNum(matched);
                setIsInIntro(matched === null);
              }
            }}
            onEnded={() => {
              if (!repeatAllRef.current) {
                setIsNamesPlaying(false);
                setIsInIntro(false);
                if (activeTrackRef.current.syncMode === 'timestamps') {
                  setPlayingNameNum(null);
                }
              }
            }}
            onError={() => {
              setIsNamesLoading(false);
              setIsNamesPlaying(false);
              setNamesError('Audio stream unavailable for this reciter. Please pick another Qari recording below.');
            }}
          />

          {/* Interactive Real Qari Audio Studio */}
          <div className="card-emerald motif-girih relative mb-8 overflow-hidden rounded-2xl p-6 text-white sm:p-8">
            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6CB8E]">
                  {activeQariTrack.syncBadge} · {activeQariTrack.label}
                </p>
                {activePlayingNameObj ? (
                  <>
                    <div className="mt-2 flex flex-wrap items-baseline gap-4">
                      <span className="font-arabic text-5xl text-[#ECFDF5]">
                        {activePlayingNameObj.arabic}
                      </span>
                      <span className="font-display text-3xl font-semibold">
                        {activePlayingNameObj.number}. {activePlayingNameObj.transliteration}
                      </span>
                    </div>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/90">
                      <span>{activePlayingNameObj.english}</span>
                      {showUrduText && (
                        <>
                          <span className="opacity-50">·</span>
                          <span
                            className={`font-urdu text-lg transition-colors ${
                              isSpeakingUrdu ? 'text-[#6EE7B7] font-semibold' : 'text-white/95'
                            }`}
                          >
                            {activePlayingNameObj.urdu}
                          </span>
                        </>
                      )}
                      {isSpeakingUrdu && (
                        <span className="rounded bg-[#34D399]/20 px-2 py-0.5 text-[11px] font-medium text-[#A7F3D0]">
                          Urdu meaning pause...
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyLink(
                            `name-l-${activePlayingNameObj.number}`,
                            getAllahNamePath(activePlayingNameObj.number)
                          )
                        }
                        title="Copy direct link for this Name"
                        className="inline-flex items-center gap-1 rounded border border-white/20 bg-white/10 px-2 py-0.5 text-[11px] font-medium text-[#E6CB8E] hover:bg-white/20 cursor-pointer"
                      >
                        {copiedLinkId === `name-l-${activePlayingNameObj.number}` ? (
                          <>
                            <Check className="h-3 w-3" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Link2 className="h-3 w-3" />
                            Share Name
                          </>
                        )}
                      </button>
                    </p>
                  </>
                ) : isInIntro && isNamesPlaying ? (
                  <>
                    <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                      Opening Recitation (Intro)
                    </h2>
                    <p className="mt-1 text-sm text-white/80">
                      Waiting for #1 Ar-Rahman to begin at 0:16 — highlight will stay synced
                      automatically so it never jumps ahead.
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
                      Asma-ul-Husna — Real Qari Recitation
                    </h2>
                    <p className="mt-1 text-sm text-white/80">
                      {activeQariTrack.subtitle}. Tap any Name below to play it instantly in a
                      real Qari voice.
                    </p>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSkipControl(-1)}
                  aria-label={activeQariTrack.syncMode === 'continuous' ? 'Rewind 10 seconds' : 'Previous Name'}
                  title={activeQariTrack.syncMode === 'continuous' ? 'Rewind 10s' : 'Previous Name'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <SkipBack className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlayAllNames}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#34D399] px-5 text-sm font-semibold text-[#0A100D] transition-transform hover:scale-105 cursor-pointer whitespace-nowrap"
                >
                  {isNamesLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : isNamesPlaying ? (
                    <>
                      <Pause className="h-4 w-4 fill-current" />
                      Pause Qari
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" />
                      Play 99 Names
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSkipControl(1)}
                  aria-label={activeQariTrack.syncMode === 'continuous' ? 'Forward 10 seconds' : 'Next Name'}
                  title={activeQariTrack.syncMode === 'continuous' ? 'Forward 10s' : 'Next Name'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <SkipForward className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setNamesRepeatAll((r) => !r)}
                  aria-label="Toggle repeat all"
                  title="Repeat all 99 Names"
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full cursor-pointer ${
                    namesRepeatAll ? 'bg-[#34D399] text-[#0A100D]' : 'bg-white/15 hover:bg-white/25'
                  }`}
                >
                  <Repeat className="h-4 w-4" />
                </button>

                {(isNamesPlaying || playingNameNum !== null || namesCurrentTime > 0) && (
                  <button
                    type="button"
                    onClick={stopNamesAudio}
                    aria-label="Stop playback"
                    title="Stop"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </button>
                )}

                <select
                  aria-label="Recitation speed"
                  value={namesRate}
                  onChange={(e) => setNamesRate(Number(e.target.value))}
                  className="h-10 rounded-md bg-white/15 px-2.5 text-xs font-medium text-white focus:outline-none cursor-pointer"
                >
                  <option value={0.75} className="text-[#1C1917]">0.75x Slow</option>
                  <option value={1} className="text-[#1C1917]">1.0x Normal</option>
                  <option value={1.25} className="text-[#1C1917]">1.25x Faster</option>
                </select>

                <button
                  type="button"
                  onClick={() => setIsNamesFullScreen(true)}
                  aria-label="Open Full-Screen 99 Names Player"
                  title="Open Full-Screen Media Player"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer whitespace-nowrap"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Full Screen</span>
                </button>
              </div>
            </div>

            {/* Translation & Memorization Controls */}
            <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2 border-t border-white/15 pt-4">
              <button
                type="button"
                onClick={handleToggleUrduTranslation}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  urduAudioEnabled
                    ? 'bg-[#34D399] text-[#0A100D]'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <Languages className="h-3.5 w-3.5" />
                {urduAudioEnabled ? 'Urdu Pause: ON (after each Name)' : 'Pause for Urdu Meaning After Qari'}
              </button>

              {urduAudioEnabled && (
                <button
                  type="button"
                  onClick={handleStopUrduTranslation}
                  className="inline-flex items-center gap-1.5 rounded-md bg-rose-500/85 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  Stop Translation
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowUrduText((v) => !v)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  showUrduText
                    ? 'bg-white/15 text-white hover:bg-white/25'
                    : 'bg-white/5 text-white/70 hover:bg-white/15'
                }`}
              >
                {showUrduText ? 'Hide Urdu Text' : 'Show Urdu Text'}
              </button>

              {activeQariTrack.syncMode === 'timestamps' && (
                <button
                  type="button"
                  onClick={() => setAutoScrollNames((v) => !v)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    autoScrollNames
                      ? 'bg-white/15 text-white hover:bg-white/25'
                      : 'bg-white/5 text-white/70 hover:bg-white/15'
                  }`}
                >
                  {autoScrollNames ? 'Auto-Scroll: ON' : 'Auto-Scroll: OFF'}
                </button>
              )}
            </div>

            {urduAudioEnabled && (
              <p className="mt-2.5 text-[11px] text-[#A7F3D0]/90">
                Pure Qari voice only: after each recited Arabic Name, audio pauses calmly for 2.2 seconds with the Urdu meaning highlighted.
              </p>
            )}

            {/* Seekable Continuous Timeline */}
            <div className="relative z-10 mt-5">
              <input
                type="range"
                min={0}
                max={namesDuration > 0 ? namesDuration : 100}
                step={0.25}
                value={namesDuration > 0 ? namesCurrentTime : 0}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (audioRef.current && namesDuration > 0) {
                    lastUrduNameRef.current = null;
                    audioRef.current.currentTime = val;
                    setNamesCurrentTime(val);
                    if (activeQariTrack.syncMode === 'timestamps' && activeQariTrack.startTimes) {
                      const matched = findNameNumberAtTime(val, activeQariTrack.startTimes);
                      setPlayingNameNum(matched);
                      setIsInIntro(matched === null);
                    }
                  }
                }}
                aria-label="Seek 99 Names audio"
                className="w-full cursor-pointer accent-[#34D399]"
              />
              <div className="mt-1 flex items-center justify-between text-xs text-white/75 tabular-nums">
                <span>{formatAudioTime(namesCurrentTime)}</span>
                <a
                  href={activeQariTrack.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white underline underline-offset-4"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download MP3
                </a>
                <span>{namesDuration > 0 ? formatAudioTime(namesDuration) : activeQariTrack.durationHint}</span>
              </div>
            </div>

            {/* Continuous Reciter / Qari Selector */}
            <div className="relative z-10 mt-5 grid grid-cols-1 gap-2 border-t border-white/15 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              {ASMA_QARI_TRACKS.map((track) => {
                const selected = track.id === selectedQariTrackId;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectQariTrack(track)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#34D399] bg-white/15 text-white'
                        : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <p className="truncate text-xs font-semibold">{track.label}</p>
                    <p className="mt-0.5 text-[11px] opacity-80 tabular-nums">
                      {track.durationHint} · {track.syncBadge}
                    </p>
                  </button>
                );
              })}
            </div>

            {namesError && (
              <p className="mt-4 rounded-md bg-amber-500/20 px-3.5 py-2 text-xs text-amber-100">
                {namesError}
              </p>
            )}
          </div>

          <div className="relative mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
              <input
                type="search"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder="Search name in English, Urdu, or Arabic..."
                className="h-10 w-full rounded-md border border-[#E4DFD5] bg-white pl-10 pr-4 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]"
              />
            </div>
            {activeQariTrack.syncMode === 'continuous' && (
              <p className="text-xs text-[#57534E] dark:text-[#A3A096]">
                Full continuous track — tap any Name card to jump to that Name in the synced Qari track.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredNames.map((n) => {
              const isActive = playingNameNum === n.number;
              return (
                <button
                  key={n.number}
                  id={`allah-name-${n.number}`}
                  type="button"
                  onClick={() => handleJumpToName(n.number)}
                  className={`${
                    isActive ? 'card-emerald ring-2 ring-[#34D399]' : getPatternCardClass(n.number - 1)
                  } card-emerald-hover group flex items-center justify-between gap-4 rounded-2xl p-5 text-left text-white transition-all cursor-pointer`}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`flex h-8 w-8 shrink-0 rotate-45 items-center justify-center rounded-[5px] border transition-colors ${
                        isActive
                          ? 'border-[#34D399] bg-[#34D399] text-[#0A100D]'
                          : 'border-[#D4B06A]/45 bg-white/10 text-[#E6CB8E] group-hover:border-[#E6CB8E] group-hover:bg-[#E6CB8E] group-hover:text-[#0A2B18]'
                      }`}
                    >
                      <span className="-rotate-45 text-[11px] font-semibold tabular-nums">
                        {n.number}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-sans text-sm font-semibold text-white group-hover:text-[#E6CB8E] transition-colors">
                          {n.transliteration}
                        </p>
                        <Volume2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive
                              ? 'text-[#34D399]'
                              : 'text-[#E6CB8E] opacity-55 group-hover:opacity-100'
                          }`}
                        />
                      </div>
                      <p className="text-xs text-white/80">
                        {n.english}
                      </p>
                      {showUrduText && (
                        <p className="mt-1 font-urdu text-sm text-left text-[#E6CB8E]">
                          {n.urdu}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="font-arabic text-3xl shrink-0 text-[#E6CB8E]">
                    {n.arabic}
                  </span>
                </button>
              );
            })}
          </div>
          {/* Sticky Bottom Mini-Player while browsing 99 Names */}
          {(isNamesPlaying || playingNameNum !== null || namesCurrentTime > 0) && !isNamesFullScreen && (
            <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#E3DCCF] bg-[#FFFFFF]/98 backdrop-blur-md shadow-[0_-4px_24px_rgba(28,25,23,0.08)] dark:border-[#242E28] dark:bg-[#141A16]/98">
              <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
                <button
                  type="button"
                  onClick={() => setIsNamesFullScreen(true)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer group"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#14532D] text-[#E6CB8E] font-arabic text-base">
                    {activePlayingNameObj ? activePlayingNameObj.arabic : 'الله'}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F2EFE7] dark:group-hover:text-[#34D399]">
                      {activePlayingNameObj
                        ? `${activePlayingNameObj.number}. ${activePlayingNameObj.transliteration} — ${activePlayingNameObj.english}`
                        : '99 Names of Allah (Asma-ul-Husna)'}
                    </p>
                    <p className="truncate text-xs text-[#57534E] dark:text-[#A6A398]">
                      {activeQariTrack.label} · Tap to open Full-Screen Player
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSkipControl(-1)}
                    aria-label="Previous Name"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#A6A398] dark:hover:bg-[#1F2722] cursor-pointer"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePlayAllNames}
                    aria-label={isNamesPlaying ? 'Pause 99 Names' : 'Play 99 Names'}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
                  >
                    {isNamesPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSkipControl(1)}
                    aria-label="Next Name"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#A6A398] dark:hover:bg-[#1F2722] cursor-pointer"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsNamesFullScreen(true)}
                    aria-label="Expand 99 Names Full-Screen Player"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#14532D] hover:bg-[#14532D]/10 dark:text-[#34D399] cursor-pointer"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Full-Screen 99 Names Media Player Overlay */}
          {isNamesFullScreen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="99 Names of Allah Full-Screen Media Player"
              className="fixed inset-0 z-[60] flex flex-col justify-between overflow-y-auto bg-[#0A100D] text-white"
            >
              <div className="pointer-events-none fixed inset-0 overflow-hidden">
                {NAMES_BACKGROUNDS.map((src, idx) => (
                  <img
                    key={src}
                    src={src}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ${
                      idx === namesBgIndex ? 'opacity-100 animate-gentle-drift' : 'opacity-0'
                    }`}
                  />
                ))}
                <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/65 to-black/92" />
              </div>

              <div className="relative z-10 flex items-center justify-between px-4 py-4 sm:px-8">
                <button
                  type="button"
                  onClick={() => setIsNamesFullScreen(false)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-2 text-xs font-medium text-white backdrop-blur-md hover:bg-white/20 cursor-pointer"
                >
                  <ChevronDown className="h-4 w-4" />
                  Minimize Player
                </button>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E6CB8E]">
                  Asma-ul-Husna · 99 Names of Allah
                </span>
                <button
                  type="button"
                  onClick={handleToggleUrduTranslation}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold backdrop-blur-md cursor-pointer ${
                    urduAudioEnabled
                      ? 'bg-[#34D399] text-[#0A100D]'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {urduAudioEnabled ? 'Urdu Pause ON' : 'Urdu Pause'}
                </button>
              </div>

              <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-6 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E6CB8E]">
                  {activeQariTrack.label}
                </p>
                {activePlayingNameObj ? (
                  <>
                    <p className="mt-6 font-arabic text-7xl text-[#ECFDF5] sm:text-8xl">
                      {activePlayingNameObj.arabic}
                    </p>
                    <h2 className="mt-4 font-display text-4xl font-semibold text-white sm:text-5xl">
                      {activePlayingNameObj.number}. {activePlayingNameObj.transliteration}
                    </h2>
                    <p className="mt-2 text-lg text-white/85">{activePlayingNameObj.english}</p>
                    {showUrduText && (
                      <p className="mt-3 font-urdu text-2xl text-[#E6CB8E]">
                        {activePlayingNameObj.urdu}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="mt-6 font-arabic text-7xl text-[#E6CB8E]">أَسْمَاءُ اللَّهِ الْحُسْنَى</p>
                    <h2 className="mt-4 font-display text-4xl font-semibold text-white">
                      99 Names of Allah
                    </h2>
                    <p className="mt-2 text-sm text-white/80">{activeQariTrack.subtitle}</p>
                  </>
                )}

                <div className="mt-8 w-full">
                  <input
                    type="range"
                    min={0}
                    max={namesDuration > 0 ? namesDuration : 100}
                    step={0.25}
                    value={namesDuration > 0 ? namesCurrentTime : 0}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (audioRef.current && namesDuration > 0) {
                        lastUrduNameRef.current = null;
                        audioRef.current.currentTime = val;
                        setNamesCurrentTime(val);
                        if (activeQariTrack.syncMode === 'timestamps' && activeQariTrack.startTimes) {
                          const matched = findNameNumberAtTime(val, activeQariTrack.startTimes);
                          setPlayingNameNum(matched);
                          setIsInIntro(matched === null);
                        }
                      }
                    }}
                    aria-label="Seek 99 Names audio"
                    className="w-full cursor-pointer accent-[#34D399]"
                  />
                  <div className="mt-1.5 flex justify-between text-xs text-white/75 tabular-nums">
                    <span>{formatAudioTime(namesCurrentTime)}</span>
                    <span>
                      {namesDuration > 0 ? formatAudioTime(namesDuration) : activeQariTrack.durationHint}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleSkipControl(-1)}
                    aria-label="Previous Name"
                    className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                  >
                    <SkipBack className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleTogglePlayAllNames}
                    aria-label={isNamesPlaying ? 'Pause' : 'Play'}
                    className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#34D399] text-[#0A100D] shadow-lg hover:scale-105 transition-transform cursor-pointer"
                  >
                    {isNamesPlaying ? (
                      <Pause className="h-7 w-7 fill-current" />
                    ) : (
                      <Play className="h-7 w-7 fill-current ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSkipControl(1)}
                    aria-label="Next Name"
                    className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                  >
                    <SkipForward className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setNamesRepeatAll((r) => !r)}
                    aria-label="Toggle Repeat"
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full cursor-pointer ${
                      namesRepeatAll ? 'bg-[#34D399] text-[#0A100D]' : 'bg-white/15 hover:bg-white/25'
                    }`}
                  >
                    <Repeat className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopNamesAudio();
                      setIsNamesFullScreen(false);
                    }}
                    aria-label="Stop"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
                  >
                    <Square className="h-4 w-4 fill-current" />
                  </button>
                </div>
              </div>

              <div className="relative z-10 border-t border-white/10 bg-black/40 px-4 py-3 text-center text-xs text-white/70">
                Al-Hidayah Audio Studio · Pure Qari Recitation
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Digital Tasbih Counter */}
      {activeTab === 'tasbih' && (
        <div className="mx-auto mt-10 max-w-2xl">
          <div className="mb-6 flex flex-wrap justify-center gap-2">
            {DHIKR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setActiveDhikrId(preset.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  activeDhikrId === preset.id
                    ? 'bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E]'
                    : 'bg-[#EBE6DF] text-[#57534E] hover:text-[#1C1917] dark:bg-[#1B221E] dark:text-[#A3A096]'
                }`}
              >
                {preset.transliteration}
              </button>
            ))}
          </div>

          <div className="card-teal rounded-2xl p-8 text-center text-white">
            <p className="font-arabic text-5xl text-[#E6CB8E]">
              {activeDhikr.arabic}
            </p>
            <p className="mt-3 text-sm font-semibold text-white">
              {activeDhikr.english}
            </p>
            <p className="mt-1 font-urdu text-lg text-white/85">
              {activeDhikr.urdu}
            </p>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => {
                  setCounts((prev) => ({
                    ...prev,
                    [activeDhikr.id]: (prev[activeDhikr.id] || 0) + 1,
                  }));
                  setLifetimeTotal((t) => t + 1);
                  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
                    navigator.vibrate(15);
                  }
                }}
                className="mx-auto flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 border-[#E6CB8E]/45 bg-[#34D399] text-[#0A100D] shadow-lg transition-transform active:scale-95 hover:bg-[#6EE7B7] cursor-pointer select-none"
              >
                <span className="font-display text-6xl font-semibold tabular-nums leading-none">
                  {currentCount}
                </span>
                <span className="mt-2 text-xs font-medium opacity-85 tabular-nums">
                  Goal: {activeDhikr.defaultTarget}
                </span>
              </button>
            </div>

            <div className="mx-auto mt-6 max-w-xs">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full bg-[#E6CB8E] transition-all duration-200"
                  style={{ width: `${targetPct}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-white/80 tabular-nums">
                <span>Total saved: {lifetimeTotal}</span>
                <button
                  type="button"
                  onClick={() => setCounts((prev) => ({ ...prev, [activeDhikr.id]: 0 }))}
                  className="inline-flex items-center gap-1 font-medium text-[#E6CB8E] hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset counter
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Zakat Calculator */}
      {activeTab === 'zakat' && (
        <div className="mx-auto mt-8 grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="card-surface rounded-2xl p-6 sm:p-7 lg:col-span-7">
            <div className="flex items-center justify-between gap-4 border-b border-[#E3DCCF] pb-4 dark:border-[#242E28]">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                  Annual Assets & Liabilities
                </h2>
                <p className="text-xs text-[#57534E] dark:text-[#A3A096]">
                  Standard 2.5% calculation based on approximate silver Nisab.
                </p>
              </div>
              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as keyof typeof CURRENCIES)}
                className="h-9 rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-2.5 text-xs font-semibold text-[#1C1917] dark:border-[#2C352F] dark:bg-[#1E2521] dark:text-[#F0ECE3]"
              >
                {Object.keys(CURRENCIES).map((cur) => (
                  <option key={cur} value={cur}>
                    {cur}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  ['Cash & Bank Savings', cash, setCash],
                  ['Gold Value', gold, setGold],
                  ['Silver Value', silver, setSilver],
                  ['Investments / Shares', investments, setInvestments],
                  ['Short-Term Debts Owed', liabilities, setLiabilities],
                ] as const
              ).map(([label, val, setter]) => (
                <label key={label} className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                  {label}
                  <div className="relative mt-1">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#78716C]">
                      {nisabInfo.symbol}
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={val}
                      onChange={(e) => setter(e.target.value)}
                      placeholder="0"
                      className="h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] pl-8 pr-3 text-sm text-[#1C1917] tabular-nums focus:border-[#14532D] focus:outline-none dark:border-[#2C352F] dark:bg-[#1D2420] dark:text-[#F0ECE3]"
                    />
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="card-emerald motif-muqarnas relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-white sm:p-7 lg:col-span-5">
            <div className="relative z-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6CB8E]">
                Zakat Calculation Summary
              </p>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-white/75">Total Zakatable Assets</dt>
                  <dd className="font-semibold text-white tabular-nums">
                    {nisabInfo.symbol}
                    {totalAssets.toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-white/75">Net Wealth After Debts</dt>
                  <dd className="font-semibold text-white tabular-nums">
                    {nisabInfo.symbol}
                    {netWealth.toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-white/15 pb-3">
                  <dt className="text-white/75">Approx. Silver Nisab</dt>
                  <dd className="text-white/85 tabular-nums">
                    {nisabInfo.symbol}
                    {nisabInfo.silverNisab.toLocaleString()}
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <p className="text-xs font-medium text-[#E6CB8E]">
                  Estimated Annual Zakat Due (2.5%)
                </p>
                <p className="mt-1 font-display text-5xl font-semibold text-white tabular-nums">
                  {nisabInfo.symbol}
                  {zakatDue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
                <p className="mt-2 text-xs text-white/80">
                  {isEligible
                    ? 'Your net wealth meets or exceeds the approximate Nisab threshold.'
                    : 'Below approximate Nisab threshold; Zakat is not currently obligatory.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCash('');
                setGold('');
                setSilver('');
                setInvestments('');
                setLiabilities('');
              }}
              className="relative z-10 mt-6 w-full rounded-lg border border-white/20 bg-white/10 py-2.5 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              Reset Calculator
            </button>
          </div>
        </div>
      )}

      {/* Tab 5: Prayer & Wudu Guide */}
      {activeTab === 'prayer' && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              Daily Prayers (Rak’ah Guide)
            </h2>
            <p className="mt-1 text-xs text-[#57534E] dark:text-[#A3A096]">
              Quick reference for obligatory (Fard), Sunnah, Nafl (Nawafil), and Witr prayers.
            </p>

            <div className="card-surface mt-4 overflow-x-auto rounded-2xl">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead className="border-b border-[#E3DCCF] bg-[#F7F4EE]/70 text-[#57534E] dark:border-[#242E28] dark:bg-[#0D120F]/60 dark:text-[#A6A398]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Prayer</th>
                    <th className="px-3 py-3 font-semibold">Sunnah Before</th>
                    <th className="px-3 py-3 font-semibold">Fard</th>
                    <th className="px-3 py-3 font-semibold">Sunnah After</th>
                    <th className="px-3 py-3 font-semibold">Nafl</th>
                    <th className="px-3 py-3 font-semibold">Witr</th>
                    <th className="px-4 py-3 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3DCCF]/70 dark:divide-[#242E28] tabular-nums">
                  {PRAYER_TABLE.map((row) => (
                    <tr key={row.name}>
                      <td className="px-4 py-3.5 font-semibold text-[#1C1917] dark:text-[#F2EFE7] whitespace-nowrap">
                        {row.name}{' '}
                        <span className="ml-1 font-arabic text-base font-normal text-[#14532D] dark:text-[#34D399]">
                          {row.arabic}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-[#57534E] dark:text-[#A6A398]">{row.sunnahBefore}</td>
                      <td className="px-3 py-3.5 font-bold text-[#14532D] dark:text-[#34D399]">{row.fard}</td>
                      <td className="px-3 py-3.5 text-[#57534E] dark:text-[#A6A398]">{row.sunnahAfter}</td>
                      <td className="px-3 py-3.5 font-semibold text-[#9A7432] dark:text-[#D4B06A]">{row.nafl}</td>
                      <td className="px-3 py-3.5 text-[#57534E] dark:text-[#A6A398]">{row.witr}</td>
                      <td className="px-4 py-3.5 text-right font-semibold text-[#1C1917] dark:text-[#F2EFE7]">{row.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-[#E3DCCF]/70 bg-[#F7F4EE]/50 px-4 py-3 text-[11px] leading-relaxed text-[#57534E] dark:border-[#242E28] dark:bg-[#0D120F]/45 dark:text-[#A6A398]">
                <strong className="text-[#9A7432] dark:text-[#D4B06A]">Optional Daily Nawafil:</strong>{' '}
                Ishraq (2–4 after sunrise) · Duha/Chasht (2–8 mid-morning) · Awwabin (6 after Maghrib) · Tahajjud (2–8 last third of night).
                In Isha, 2 Nafl follow the 2 Sunnah and 2 optional Nafl follow Witr.
              </div>
            </div>
          </div>

          <div className="card-sapphire rounded-2xl p-6 text-white lg:col-span-5">
            <h2 className="font-display text-3xl font-semibold text-white">
              Steps of Wudu (Ablution)
            </h2>
            <ol className="mt-4 space-y-3">
              {WUDU_STEPS.map((step, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-xs leading-relaxed text-white/90"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#D4B06A]/40 bg-white/10 text-[11px] font-semibold text-[#E6CB8E] tabular-nums">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
