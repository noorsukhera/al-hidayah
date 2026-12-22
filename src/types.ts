export type AppView =
  | 'quran'
  | 'juz'
  | 'topics'
  | 'hadith'
  | 'essentials'
  | 'audio'
  | 'bookmarks'
  | 'reader'
  | 'prayer'
  | 'calendar'
  | 'learn'
  | 'calculators'
  | 'legal';

export type LegalPageId =
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'cookies'
  | 'dmca';

export type ReaderMode = 'surah' | 'juz';

export interface SurahMeta {
  number: number;
  name: string; // Arabic name
  englishName: string; // Transliteration
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface JuzMeta {
  number: number;
  arabicName: string;
  englishName: string;
  startSurah: number;
  startAyah: number;
  endSurah: number;
  endAyah: number;
}

export interface AyahData {
  number: number; // Global ayah number (1 - 6236)
  numberInSurah: number;
  surahNumber: number;
  surahEnglishName?: string;
  surahArabicName?: string;
  juz: number;
  page: number;
  arabic: string;
  englishTranslation?: string;
  urduTranslation?: string;
  audioUrl?: string;
}

export interface Qari {
  id: string;
  name: string;
  arabicName: string;
  country: string;
  style: string;
  /** Base URL for full surah MP3s (appends 001.mp3 - 114.mp3) */
  surahAudioBase: string;
  /** AlQuran Cloud edition identifier for per-ayah MP3 fallback/sync */
  ayahAudioEdition: string;
  /** Alternative ayah CDN edition when primary lacks per-ayah */
  fallbackSurahBase?: string;
}

export interface TranslationEdition {
  id: string;
  label: string;
  language: 'en' | 'ur';
  author: string;
}

export interface TopicReference {
  surah: number;
  ayah: number;
  endAyah?: number;
}

export interface IslamicTopic {
  id: string;
  title: string;
  arabicTitle: string;
  category: TopicCategoryId;
  summary: string;
  references: TopicReference[];
}

export type TopicCategoryId =
  | 'all'
  | 'faith'
  | 'worship'
  | 'character'
  | 'family'
  | 'duas'
  | 'prophets'
  | 'provision';

export interface TopicCategory {
  id: TopicCategoryId;
  label: string;
  description: string;
}

export interface BookmarkItem {
  id: string; // e.g. "2:255"
  surahNumber: number;
  surahEnglishName: string;
  surahArabicName: string;
  ayahNumberInSurah: number;
  globalAyahNumber: number;
  arabicSnippet: string;
  translationSnippet: string;
  createdAt: number;
}

export interface LastReadState {
  mode: ReaderMode;
  surahNumber: number;
  surahEnglishName: string;
  surahArabicName: string;
  ayahNumberInSurah: number;
  juzNumber?: number;
  updatedAt: number;
}

export interface ReaderSettings {
  theme: 'light' | 'dark';
  showArabic: boolean;
  showEnglish: boolean;
  showUrdu: boolean;
  englishEdition: string;
  urduEdition: string;
  arabicFontSize: number; // px
  translationFontSize: number; // px
  qariId: string;
}

export type AudioPlaybackMode = 'surah' | 'ayah';

export interface AudioTrack {
  mode: AudioPlaybackMode;
  surahNumber: number;
  surahEnglishName: string;
  surahArabicName: string;
  ayahNumberInSurah?: number;
  globalAyahNumber?: number;
  qariId: string;
  url: string;
  fallbackUrl?: string;
}

export interface SearchMatch {
  globalAyahNumber: number;
  surahNumber: number;
  surahEnglishName: string;
  surahArabicName: string;
  ayahNumberInSurah: number;
  text: string;
}
