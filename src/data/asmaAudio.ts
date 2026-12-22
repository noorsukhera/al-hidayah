export type AsmaSyncMode = 'timestamps' | 'continuous';
export type AsmaStyleCategory = 'vocal' | 'rhythmic';

export interface AsmaQariTrack {
  id: string;
  label: string;
  subtitle: string;
  durationHint: string;
  syncMode: AsmaSyncMode;
  category: AsmaStyleCategory;
  syncBadge: string;
  /** Full-length continuous MP3 URL */
  url: string;
  /** Exact verified start times (in seconds) for Names 1..99 (timestamps mode only) */
  startTimes?: number[];
}

/**
 * Verified per-name start timestamps (in seconds) for the QuranClick continuous
 * Asma-ul-Husna MP3 (includes a 16.11s opening recitation before #1 Ar-Rahman).
 */
export const QURANCLICK_START_TIMES: number[] = [
  16.11, 19.18, 20.8, 22.23, 23.81, 25.53, 27.05, 28.76, 30.51, 31.78,
  33.75, 35.44, 37.33, 39.09, 40.82, 42.44, 43.95, 45.72, 47.23, 49.31,
  50.99, 52.88, 54.42, 56.19, 56.89, 57.78, 59.53, 61.29, 62.13, 62.93,
  63.8, 66.03, 67.18, 69.11, 69.97, 71.71, 72.82, 73.97, 75.18, 76.98,
  78.01, 79.75, 80.82, 82.57, 84.27, 85.71, 86.94, 87.95, 89.98, 91.91,
  93.21, 93.91, 95.4, 96.53, 98.57, 99.69, 101.16, 101.86, 103.11, 104.93,
  105.73, 107.18, 107.96, 109.8, 111.39, 113.06, 114.7, 115.1, 116.25, 117.3,
  118.92, 120.48, 121.97, 122.72, 124.6, 126.12, 127.69, 129.1, 130.44, 130.95,
  132.86, 134.44, 135.76, 137.06, 138.81, 143.3, 144.19, 145.46, 146.9, 147.64,
  150.03, 154.26, 155.71, 156.94, 158.24, 159.52, 161.52, 162.97, 164.81,
];

/**
 * Returns the 1-based Name number for a given playback time using exact timestamps.
 * Returns null during the opening recitation before #1 starts.
 */
export function findNameNumberAtTime(currentTime: number, startTimes: number[]): number | null {
  if (!startTimes.length || currentTime < startTimes[0]) return null;
  let lo = 0;
  let hi = startTimes.length - 1;
  let found = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (startTimes[mid] <= currentTime) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found + 1;
}

export const SYNCED_CONTINUOUS_TRACK_ID = 'quranclick-synced';

export const ASMA_QARI_TRACKS: AsmaQariTrack[] = [
  // Primary Default: Smooth Continuous Qari with Exact Per-Name Timestamps
  {
    id: 'quranclick-synced',
    label: 'Classic Continuous Qari (Synced)',
    subtitle: 'Smooth continuous vocal recitation with exact per-Name timestamps & Urdu meaning pause option',
    durationHint: '02:54',
    syncMode: 'timestamps',
    category: 'vocal',
    syncBadge: 'Exact Timestamps · Urdu Toggle',
    url: 'https://cdn.jsdelivr.net/gh/codexahmar/Asma-Ul-Husna@master/assets/audio/names.mp3',
    startTimes: QURANCLICK_START_TIMES,
  },
  // Pure Vocal / Traditional Continuous Qari Tracks
  {
    id: 'ozcan',
    label: 'Qari Mustafa Özcan Güneşdoğdu',
    subtitle: 'Renowned slow, moving traditional continuous Qari recitation',
    durationHint: '10:06',
    syncMode: 'continuous',
    category: 'vocal',
    syncBadge: 'Full Continuous Qari',
    url: 'https://archive.org/download/asmaul-husna-99-names-of-allah-official-video-original-hd-mustafa-ozcan-gunesdogdu-esmaul-husna/Asmaul%20Husna%2099%20Names%20of%20Allah%20(Official%20Video%20Original%20HD)%20Mustafa%20%C3%96zcan%20G%C3%BCne%C5%9Fdo%C4%9Fdu%20-Esma%C3%BCl%20H%C3%BCsna.mp3',
  },
  {
    id: 'traditional',
    label: 'Traditional Arabic Recitation',
    subtitle: 'Complete steady continuous vocal recitation of all 99 Names',
    durationHint: '05:24',
    syncMode: 'continuous',
    category: 'vocal',
    syncBadge: 'Full Continuous Qari',
    url: 'https://archive.org/download/AsmaUlHusna99NamesofALLAH_201808/Asma-ul-Husna-99Nam-Download-From-YTPak.com.mp3',
  },
  // Melodic, Rhythmic & Soft Music Continuous Tracks
  {
    id: 'sami-yusuf',
    label: 'Sami Yusuf — Asma Allah',
    subtitle: 'Soulful rhythmic recitation with gentle orchestral & soft percussion backing',
    durationHint: '05:00',
    syncMode: 'continuous',
    category: 'rhythmic',
    syncBadge: 'Rhythm & Soft Music',
    url: 'https://archive.org/download/SamiYusuf_asmaAllah/01-samiYusuf_asmaAllah.mp3',
  },
  {
    id: 'atif-aslam',
    label: 'Atif Aslam — Asma-ul-Husna',
    subtitle: 'Beloved melodic Pakistani rendition of the 99 Names with soft background music',
    durationHint: '03:24',
    syncMode: 'continuous',
    category: 'rhythmic',
    syncBadge: 'Rhythm & Soft Music',
    url: 'https://archive.org/download/lawaih-naat-atif-aslam/asma-ul-husna-99-naames-0d5ead33.mp3',
  },
  {
    id: 'maher-zain',
    label: 'Maher Zain — Asma Allah Al-Husna',
    subtitle: 'Uplifting melodic nasheed with light rhythm and soothing harmony',
    durationHint: '02:41',
    syncMode: 'continuous',
    category: 'rhythmic',
    syncBadge: 'Rhythm & Soft Music',
    url: 'https://archive.org/download/maher-zain-asma-allah-alhusna/maher-zain-asma-allah-alhusna.mp3',
  },
  {
    id: 'kamal-uddin',
    label: 'Kamal Uddin — 99 Names',
    subtitle: 'Classic flowing British-Pakistani melodic recitation with gentle rhythm',
    durationHint: '05:25',
    syncMode: 'continuous',
    category: 'rhythmic',
    syncBadge: 'Rhythm & Melody',
    url: 'https://archive.org/download/kamal-uddin-99-names-of-allah/Kamal%20Uddin%20-%2099%20Names%20Of%20Allah.mp3',
  },
  {
    id: 'hijjaz',
    label: 'Hijjaz — Asmaul Husna',
    subtitle: 'Warm choral nasheed rhythm with soft instrumental accompaniment',
    durationHint: '03:43',
    syncMode: 'continuous',
    category: 'rhythmic',
    syncBadge: 'Rhythm & Soft Music',
    url: 'https://archive.org/download/asmaulhusnamaghfirohmhussein/Asmaul%20Husna%20-%20Hijjaz.mp3',
  },
];
