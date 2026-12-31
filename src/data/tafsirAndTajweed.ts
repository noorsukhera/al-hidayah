export interface NooraniLetter {
  id: number;
  arabic: string;
  name: string;
  urduName: string;
  sound: string;
  group: 'Throat' | 'Tongue' | 'Lips' | 'Nasal' | 'Empty Space';
  makhraj: string;
  audioUrl: string;
}

export interface TajweedRule {
  id: string;
  name: string;
  arabicName: string;
  urduName: string;
  category: string;
  accentColor: string;
  letters: string;
  exampleArabic: string;
  exampleTranslit: string;
  explanation: string;
  tip: string;
  surahNumber: number;
  ayahNumber: number;
  globalAyahNumber: number;
  verseRefLabel: string;
}

export interface WordItem {
  arabic: string;
  transliteration: string;
  english: string;
  urdu: string;
  audioPaths: string[];
}

export interface ShortSurahLesson {
  surahNumber: number;
  title: string;
  arabicTitle: string;
  revelation: string;
  summary: string;
  words: WordItem[];
}

export interface TafsirEntry {
  id: string;
  surahNumber: number;
  ayahRange?: string;
  title: string;
  arabicTitle: string;
  urduTitle: string;
  englishContext: string;
  englishLessons: string[];
  urduSummary: string;
}

export interface IslamicEvent {
  id: string;
  month: number;
  monthName: string;
  day: number;
  title: string;
  urduTitle: string;
  significance: string;
  recommended: string;
}

const QAIDA_AUDIO_BASE = 'https://cdn.jsdelivr.net/gh/adnan/Arabic-Alphabet@master/sounds/';
export const WBW_AUDIO_BASE = 'https://audio.qurancdn.com/';

export const NOORANI_LETTERS: NooraniLetter[] = [
  { id: 1, arabic: 'ا', name: 'Alif', urduName: 'الف', sound: 'a / ā', group: 'Empty Space', makhraj: 'Elongated sound originating from the empty space of the mouth and throat.', audioUrl: `${QAIDA_AUDIO_BASE}1_alif.mp3` },
  { id: 2, arabic: 'ب', name: 'Ba', urduName: 'بے', sound: 'b', group: 'Lips', makhraj: 'Both lips pressed softly together at the wet inner edge.', audioUrl: `${QAIDA_AUDIO_BASE}2_baa.mp3` },
  { id: 3, arabic: 'ت', name: 'Ta', urduName: 'تے', sound: 't', group: 'Tongue', makhraj: 'Tip of the tongue touching the roots of the upper front teeth.', audioUrl: `${QAIDA_AUDIO_BASE}3_taa.mp3` },
  { id: 4, arabic: 'ث', name: 'Tha', urduName: 'ثے', sound: 'th', group: 'Tongue', makhraj: 'Tip of the tongue gently touching the edge of the upper front teeth.', audioUrl: `${QAIDA_AUDIO_BASE}4_thaa.mp3` },
  { id: 5, arabic: 'ج', name: 'Jeem', urduName: 'جیم', sound: 'j', group: 'Tongue', makhraj: 'Middle of the tongue meeting the middle of the hard palate.', audioUrl: `${QAIDA_AUDIO_BASE}5_jeem.mp3` },
  { id: 6, arabic: 'ح', name: 'Haa', urduName: 'حے', sound: 'ḥ', group: 'Throat', makhraj: 'Middle of the throat, smooth and breathy without friction.', audioUrl: `${QAIDA_AUDIO_BASE}6_haa.mp3` },
  { id: 7, arabic: 'خ', name: 'Kha', urduName: 'خے', sound: 'kh', group: 'Throat', makhraj: 'Upper part of the throat near the soft palate (heavy letter).', audioUrl: `${QAIDA_AUDIO_BASE}7_khaa.mp3` },
  { id: 8, arabic: 'د', name: 'Dal', urduName: 'دال', sound: 'd', group: 'Tongue', makhraj: 'Tip of the tongue firmly touching the gum line of upper front teeth.', audioUrl: `${QAIDA_AUDIO_BASE}8_daal.mp3` },
  { id: 9, arabic: 'ذ', name: 'Dhal', urduName: 'ذال', sound: 'dh', group: 'Tongue', makhraj: 'Tip of the tongue lightly against the lower edge of upper incisors.', audioUrl: `${QAIDA_AUDIO_BASE}9_zaal.mp3` },
  { id: 10, arabic: 'ر', name: 'Ra', urduName: 'رے', sound: 'r', group: 'Tongue', makhraj: 'Edge and top of the tongue tip tapping the upper gum ridge.', audioUrl: `${QAIDA_AUDIO_BASE}10_raa.mp3` },
  { id: 11, arabic: 'ز', name: 'Zay', urduName: 'زے', sound: 'z', group: 'Tongue', makhraj: 'Tip of the tongue behind lower incisors with a whistling buzz.', audioUrl: `${QAIDA_AUDIO_BASE}11_zaa.mp3` },
  { id: 12, arabic: 'س', name: 'Seen', urduName: 'سین', sound: 's', group: 'Tongue', makhraj: 'Tip of the tongue close to lower front teeth (sharp whistle).', audioUrl: `${QAIDA_AUDIO_BASE}12_seen.mp3` },
  { id: 13, arabic: 'ش', name: 'Sheen', urduName: 'شین', sound: 'sh', group: 'Tongue', makhraj: 'Middle of the tongue raised toward the upper palate with spreading air.', audioUrl: `${QAIDA_AUDIO_BASE}13_sheen.mp3` },
  { id: 14, arabic: 'ص', name: 'Saad', urduName: 'صاد', sound: 'ṣ', group: 'Tongue', makhraj: 'Heavy whistling sound with the back of the tongue raised.', audioUrl: `${QAIDA_AUDIO_BASE}14_saad.mp3` },
  { id: 15, arabic: 'ض', name: 'Daad', urduName: 'ضاد', sound: 'ḍ', group: 'Tongue', makhraj: 'Side edge of the tongue pressing against the upper molar teeth (heavy).', audioUrl: `${QAIDA_AUDIO_BASE}15_daad.mp3` },
  { id: 16, arabic: 'ط', name: 'Taa', urduName: 'طوئے', sound: 'ṭ', group: 'Tongue', makhraj: 'Tip of the tongue at upper teeth roots with back tongue elevated (heavy).', audioUrl: `${QAIDA_AUDIO_BASE}16_taah.mp3` },
  { id: 17, arabic: 'ظ', name: 'Dhaa', urduName: 'ظوئے', sound: 'ẓ', group: 'Tongue', makhraj: 'Tongue tip at edge of upper incisors with deep heavy resonance.', audioUrl: `${QAIDA_AUDIO_BASE}17_zhaa.mp3` },
  { id: 18, arabic: 'ع', name: 'Ain', urduName: 'عین', sound: '‘', group: 'Throat', makhraj: 'Middle of the throat, deeper and crisper than a vowel.', audioUrl: `${QAIDA_AUDIO_BASE}18_ain.mp3` },
  { id: 19, arabic: 'غ', name: 'Ghain', urduName: 'غین', sound: 'gh', group: 'Throat', makhraj: 'Top of the throat closest to the mouth, heavy gargled resonance.', audioUrl: `${QAIDA_AUDIO_BASE}19_ghain.mp3` },
  { id: 20, arabic: 'ف', name: 'Fa', urduName: 'فے', sound: 'f', group: 'Lips', makhraj: 'Edge of the upper front teeth lightly resting on the inner lower lip.', audioUrl: `${QAIDA_AUDIO_BASE}20_faa.mp3` },
  { id: 21, arabic: 'ق', name: 'Qaf', urduName: 'قاف', sound: 'q', group: 'Tongue', makhraj: 'Deepest back of the tongue hitting the soft palate (heavy).', audioUrl: `${QAIDA_AUDIO_BASE}21_qaaf.mp3` },
  { id: 22, arabic: 'ك', name: 'Kaf', urduName: 'کاف', sound: 'k', group: 'Tongue', makhraj: 'Back of the tongue just forward of Qaf against the hard/soft palate.', audioUrl: `${QAIDA_AUDIO_BASE}22_kaaf.mp3` },
  { id: 23, arabic: 'ل', name: 'Lam', urduName: 'لام', sound: 'l', group: 'Tongue', makhraj: 'Front edge of the tongue touching the upper gums behind front teeth.', audioUrl: `${QAIDA_AUDIO_BASE}23_laam.mp3` },
  { id: 24, arabic: 'م', name: 'Meem', urduName: 'میم', sound: 'm', group: 'Lips', makhraj: 'Dry outer edges of both lips closing with resonance through the nose.', audioUrl: `${QAIDA_AUDIO_BASE}24_meem.mp3` },
  { id: 25, arabic: 'ن', name: 'Noon', urduName: 'نون', sound: 'n', group: 'Nasal', makhraj: 'Tip of the tongue against upper gums paired with nasal passage sound.', audioUrl: `${QAIDA_AUDIO_BASE}25_noon.mp3` },
  { id: 26, arabic: 'و', name: 'Waw', urduName: 'واؤ', sound: 'w / ū', group: 'Lips', makhraj: 'Rounding both lips forward without fully sealing them.', audioUrl: `${QAIDA_AUDIO_BASE}27_waw.mp3` },
  { id: 27, arabic: 'ه', name: 'Ha', urduName: 'ہے', sound: 'h', group: 'Throat', makhraj: 'Deepest bottom of the throat near the chest (soft breath).', audioUrl: `${QAIDA_AUDIO_BASE}26_haah.mp3` },
  { id: 28, arabic: 'ء', name: 'Hamzah', urduName: 'ہمزہ', sound: '’', group: 'Throat', makhraj: 'Crisp glottal stop from the deepest point of the throat.', audioUrl: `${QAIDA_AUDIO_BASE}28_hamzah.mp3` },
  { id: 29, arabic: 'ي', name: 'Ya', urduName: 'یے', sound: 'y / ī', group: 'Tongue', makhraj: 'Middle of the tongue raised lightly toward the palate without touching.', audioUrl: `${QAIDA_AUDIO_BASE}30_yaa.mp3` },
];

export const TAJWEED_RULES: TajweedRule[] = [
  {
    id: 'izhar',
    name: 'Izhar (Clear Pronunciation)',
    arabicName: 'إظهار',
    urduName: 'اظہار (واضح پڑھنا)',
    category: 'Noon Sakinah & Tanween',
    accentColor: '#14532D',
    letters: 'ء ه ع ح غ خ',
    exampleArabic: 'مِنْ خَوْفٍ',
    exampleTranslit: 'Min khawfin',
    explanation: 'When Noon Sakinah (نْ) or Tanween is followed by any of the 6 throat letters, pronounce the "n" sound clearly without extra nasal hold.',
    tip: 'Keep the tongue touching briefly and move cleanly into the throat letter.',
    surahNumber: 106,
    ayahNumber: 4,
    globalAyahNumber: 6197,
    verseRefLabel: 'Surah Quraysh 106:4',
  },
  {
    id: 'idgham',
    name: 'Idgham (Merging)',
    arabicName: 'إدغام',
    urduName: 'ادغام (ملا کر پڑھنا)',
    category: 'Noon Sakinah & Tanween',
    accentColor: '#0F766E',
    letters: 'ي ر م ل و ن (يَرْمَلُونَ)',
    exampleArabic: 'مَن يَقُولُ',
    exampleTranslit: 'May-yaqūlu',
    explanation: 'Merge Noon Sakinah or Tanween into the following letter. With ي ن م و hold nasalization (Ghunnah) for 2 counts; with ل ر merge without Ghunnah.',
    tip: 'Remember the word يَرْمَلُونَ (Yarmaloon) for all 6 merging letters.',
    surahNumber: 2,
    ayahNumber: 8,
    globalAyahNumber: 15,
    verseRefLabel: 'Surah Al-Baqarah 2:8',
  },
  {
    id: 'iqlab',
    name: 'Iqlab (Conversion to Meem)',
    arabicName: 'إقلاب',
    urduName: 'اقلاب (میم میں بدلنا)',
    category: 'Noon Sakinah & Tanween',
    accentColor: '#B45309',
    letters: 'ب',
    exampleArabic: 'مِنۢ بَعْدِ',
    exampleTranslit: 'Mim-ba‘di',
    explanation: 'Whenever Noon Sakinah or Tanween is followed by Ba (ب), convert the "n" sound into a soft hidden Meem (م) with a 2-count Ghunnah.',
    tip: 'Close lips very lightly without pressing hard while keeping the nasal hum.',
    surahNumber: 98,
    ayahNumber: 4,
    globalAyahNumber: 6134,
    verseRefLabel: 'Surah Al-Bayyinah 98:4',
  },
  {
    id: 'ikhfa',
    name: 'Ikhfa (Concealment)',
    arabicName: 'إخفاء',
    urduName: 'اخفاء (چھپا کر پڑھنا)',
    category: 'Noon Sakinah & Tanween',
    accentColor: '#1D4ED8',
    letters: '15 remaining letters (ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك)',
    exampleArabic: 'مِن قَبْلِكَ',
    exampleTranslit: 'Min-qablika',
    explanation: 'Hide the Noon sound between clear pronunciation and merging, holding a gentle nasal Ghunnah for 2 counts before the next letter.',
    tip: 'Prepare your tongue near the articulation point of the upcoming letter.',
    surahNumber: 2,
    ayahNumber: 4,
    globalAyahNumber: 11,
    verseRefLabel: 'Surah Al-Baqarah 2:4',
  },
  {
    id: 'qalqalah',
    name: 'Qalqalah (Echoing Bounce)',
    arabicName: 'قلقلة',
    urduName: 'قلقلہ (آواز کا گونجنا)',
    category: 'Echoing Letters',
    accentColor: '#7C2D12',
    letters: 'ق ط ب ج د (قُطْبُ جَدّ)',
    exampleArabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
    exampleTranslit: 'Qul huwa Allāhu aḥad',
    explanation: 'When any of the 5 letters carry a Sukoon (or at a stopping point), release it with a slight natural echoing bounce without turning it into a vowel.',
    tip: 'Remember قُطْبُ جَدٍّ — strongest at the end of a verse when stopping.',
    surahNumber: 112,
    ayahNumber: 1,
    globalAyahNumber: 6222,
    verseRefLabel: 'Surah Al-Ikhlas 112:1',
  },
  {
    id: 'ghunnah',
    name: 'Ghunnah (Nasal Resonance)',
    arabicName: 'غنة',
    urduName: 'غنہ (ناک میں آواز)',
    category: 'Noon & Meem Mushaddadah',
    accentColor: '#6D28D9',
    letters: 'نّ مّ',
    exampleArabic: 'إِنَّا أَعْطَيْنَاكَ',
    exampleTranslit: 'Innā a‘ṭaynāka',
    explanation: 'Whenever Noon or Meem carries a Shaddah (ّ), hold its resonant sound cleanly through the nasal passage for 2 counts (harakaat).',
    tip: 'You can verify a proper Ghunnah by feeling slight vibration along the nose bridge.',
    surahNumber: 108,
    ayahNumber: 1,
    globalAyahNumber: 6205,
    verseRefLabel: 'Surah Al-Kawthar 108:1',
  },
  {
    id: 'madd',
    name: 'Madd (Elongation)',
    arabicName: 'مد',
    urduName: 'مد (آواز کھینچنا)',
    category: 'Vowel Length',
    accentColor: '#155E75',
    letters: 'ا و ي',
    exampleArabic: 'وَلَا الضَّالِّينَ',
    exampleTranslit: 'Wa laḍ-ḍāllīn',
    explanation: 'Natural Madd (Asli) is stretched for 2 counts. Secondary Madd before Hamzah or Shaddah is stretched 4 to 6 counts smoothly.',
    tip: 'Maintain steady volume and pitch throughout the elongation.',
    surahNumber: 1,
    ayahNumber: 7,
    globalAyahNumber: 7,
    verseRefLabel: 'Surah Al-Fatihah 1:7',
  },
  {
    id: 'meem-sakinah',
    name: 'Meem Sakinah Rules',
    arabicName: 'الميم الساكنة',
    urduName: 'میم ساکن کے قواعد',
    category: 'Labial Control',
    accentColor: '#065F46',
    letters: 'م (followed by ب, م, or other)',
    exampleArabic: 'عَلَيْهِمْ وَلَا',
    exampleTranslit: '‘Alayhim wa lā',
    explanation: 'Before ب: Ikhfa Shafawi (hidden with Ghunnah). Before م: Idgham Shafawi (merge with Ghunnah). Before all other letters: clear Izhar Shafawi.',
    tip: 'Be careful not to hide Meem before Waw (و) or Fa (ف).',
    surahNumber: 1,
    ayahNumber: 7,
    globalAyahNumber: 7,
    verseRefLabel: 'Surah Al-Fatihah 1:7',
  },
];

export const SHORT_SURAH_LESSONS: ShortSurahLesson[] = [
  {
    surahNumber: 1,
    title: 'Surah Al-Fatihah',
    arabicTitle: 'سُورَةُ الْفَاتِحَة',
    revelation: 'Meccan · 7 Ayahs',
    summary: 'The Opening prayer recited in every unit of Salah.',
    words: [
      { arabic: 'بِسْمِ', transliteration: 'Bismi', english: 'In the name', urdu: 'نام سے', audioPaths: ['wbw/001_001_001.mp3'] },
      { arabic: 'اللَّهِ', transliteration: 'Allāhi', english: 'of Allah', urdu: 'اللہ کے', audioPaths: ['wbw/001_001_002.mp3'] },
      { arabic: 'الرَّحْمَٰنِ', transliteration: 'Ar-Raḥmāni', english: 'the Most Merciful', urdu: 'نہایت مہربان', audioPaths: ['wbw/001_001_003.mp3'] },
      { arabic: 'الرَّحِيمِ', transliteration: 'Ar-Raḥīmi', english: 'the Especially Merciful', urdu: 'رحم فرمانے والا', audioPaths: ['wbw/001_001_004.mp3'] },
      { arabic: 'الْحَمْدُ', transliteration: 'Al-ḥamdu', english: 'All praise', urdu: 'تمام تعریفیں', audioPaths: ['wbw/001_002_001.mp3'] },
      { arabic: 'لِلَّهِ', transliteration: 'Lillāhi', english: 'is for Allah', urdu: 'اللہ کے لیے', audioPaths: ['wbw/001_002_002.mp3'] },
      { arabic: 'رَبِّ', transliteration: 'Rabbi', english: 'Lord', urdu: 'رب', audioPaths: ['wbw/001_002_003.mp3'] },
      { arabic: 'الْعَالَمِينَ', transliteration: 'Al-‘ālamīn', english: 'of the worlds', urdu: 'تمام جہانوں کا', audioPaths: ['wbw/001_002_004.mp3'] },
      { arabic: 'مَالِكِ', transliteration: 'Māliki', english: 'Master', urdu: 'مالک', audioPaths: ['wbw/001_004_001.mp3'] },
      { arabic: 'يَوْمِ', transliteration: 'Yawmi', english: 'of the Day', urdu: 'دن کا', audioPaths: ['wbw/001_004_002.mp3'] },
      { arabic: 'الدِّينِ', transliteration: 'Ad-dīn', english: 'of Recompense', urdu: 'جزا کے', audioPaths: ['wbw/001_004_003.mp3'] },
      { arabic: 'إِيَّاكَ', transliteration: 'Iyyāka', english: 'You alone', urdu: 'صرف تیری ہی', audioPaths: ['wbw/001_005_001.mp3'] },
      { arabic: 'نَعْبُدُ', transliteration: 'Na‘budu', english: 'we worship', urdu: 'ہم عبادت کرتے ہیں', audioPaths: ['wbw/001_005_002.mp3'] },
      { arabic: 'وَإِيَّاكَ', transliteration: 'Wa iyyāka', english: 'and You alone', urdu: 'اور صرف تجھی سے', audioPaths: ['wbw/001_005_003.mp3'] },
      { arabic: 'نَسْتَعِينُ', transliteration: 'Nasta‘īn', english: 'we ask for help', urdu: 'مدد مانگتے ہیں', audioPaths: ['wbw/001_005_004.mp3'] },
      { arabic: 'اهْدِنَا', transliteration: 'Ihdinā', english: 'Guide us', urdu: 'ہمیں ہدایت دے', audioPaths: ['wbw/001_006_001.mp3'] },
      { arabic: 'الصِّرَاطَ', transliteration: 'Aṣ-ṣirāṭa', english: 'to the path', urdu: 'راستے کی', audioPaths: ['wbw/001_006_002.mp3'] },
      { arabic: 'الْمُسْتَقِيمَ', transliteration: 'Al-mustaqīm', english: 'the straight', urdu: 'سیدھے', audioPaths: ['wbw/001_006_003.mp3'] },
    ],
  },
  {
    surahNumber: 112,
    title: 'Surah Al-Ikhlas',
    arabicTitle: 'سُورَةُ الإِخْلَاص',
    revelation: 'Meccan · 4 Ayahs',
    summary: 'Pure declaration of Tawhid (Oneness of Allah). Equal in reward to a third of the Quran.',
    words: [
      { arabic: 'قُلْ', transliteration: 'Qul', english: 'Say', urdu: 'کہہ دو', audioPaths: ['wbw/112_001_001.mp3'] },
      { arabic: 'هُوَ', transliteration: 'Huwa', english: 'He', urdu: 'وہ', audioPaths: ['wbw/112_001_002.mp3'] },
      { arabic: 'اللَّهُ', transliteration: 'Allāhu', english: 'is Allah', urdu: 'اللہ', audioPaths: ['wbw/112_001_003.mp3'] },
      { arabic: 'أَحَدٌ', transliteration: 'Aḥad', english: 'the One', urdu: 'ایک ہے', audioPaths: ['wbw/112_001_004.mp3'] },
      { arabic: 'اللَّهُ', transliteration: 'Allāhu', english: 'Allah', urdu: 'اللہ', audioPaths: ['wbw/112_002_001.mp3'] },
      { arabic: 'الصَّمَدُ', transliteration: 'Aṣ-Ṣamad', english: 'the Eternal Refuge', urdu: 'بے نیاز ہے', audioPaths: ['wbw/112_002_002.mp3'] },
      { arabic: 'لَمْ يَلِدْ', transliteration: 'Lam yalid', english: 'He neither begets', urdu: 'نہ اس کی کوئی اولاد ہے', audioPaths: ['wbw/112_003_001.mp3', 'wbw/112_003_002.mp3'] },
      { arabic: 'وَلَمْ يُولَدْ', transliteration: 'Wa lam yūlad', english: 'nor is born', urdu: 'اور نہ وہ پیدا ہوا', audioPaths: ['wbw/112_003_003.mp3', 'wbw/112_003_004.mp3'] },
      { arabic: 'وَلَمْ يَكُن', transliteration: 'Wa lam yakun', english: 'Nor is there', urdu: 'اور نہ ہے', audioPaths: ['wbw/112_004_001.mp3', 'wbw/112_004_002.mp3'] },
      { arabic: 'لَّهُ', transliteration: 'Lahu', english: 'to Him', urdu: 'اس کے', audioPaths: ['wbw/112_004_003.mp3'] },
      { arabic: 'كُفُوًا', transliteration: 'Kufuwan', english: 'equivalent', urdu: 'برابر / ہمسر', audioPaths: ['wbw/112_004_004.mp3'] },
      { arabic: 'أَحَدٌ', transliteration: 'Aḥad', english: 'anyone', urdu: 'کوئی', audioPaths: ['wbw/112_004_005.mp3'] },
    ],
  },
  {
    surahNumber: 103,
    title: 'Surah Al-Asr',
    arabicTitle: 'سُورَةُ الْعَصْر',
    revelation: 'Meccan · 3 Ayahs',
    summary: 'A complete blueprint for human success: faith, righteous deeds, truth, and patience.',
    words: [
      { arabic: 'وَالْعَصْرِ', transliteration: 'Wal-‘aṣr', english: 'By time', urdu: 'زمانے کی قسم', audioPaths: ['wbw/103_001_001.mp3'] },
      { arabic: 'إِنَّ', transliteration: 'Inna', english: 'Indeed', urdu: 'بے شک', audioPaths: ['wbw/103_002_001.mp3'] },
      { arabic: 'الْإِنسَانَ', transliteration: 'Al-insāna', english: 'mankind', urdu: 'انسان', audioPaths: ['wbw/103_002_002.mp3'] },
      { arabic: 'لَفِي', transliteration: 'Lafī', english: 'is in', urdu: 'یقیناً میں ہے', audioPaths: ['wbw/103_002_003.mp3'] },
      { arabic: 'خُسْرٍ', transliteration: 'Khusr', english: 'loss', urdu: 'خسارے', audioPaths: ['wbw/103_002_004.mp3'] },
      { arabic: 'إِلَّا الَّذِينَ', transliteration: 'Illā alladhīna', english: 'Except those who', urdu: 'سوائے ان کے جو', audioPaths: ['wbw/103_003_001.mp3', 'wbw/103_003_002.mp3'] },
      { arabic: 'آمَنُوا', transliteration: 'Āmanū', english: 'believe', urdu: 'ایمان لائے', audioPaths: ['wbw/103_003_003.mp3'] },
      { arabic: 'وَعَمِلُوا', transliteration: 'Wa ‘amilū', english: 'and do', urdu: 'اور کیے', audioPaths: ['wbw/103_003_004.mp3'] },
      { arabic: 'الصَّالِحَاتِ', transliteration: 'Aṣ-ṣāliḥāti', english: 'righteous deeds', urdu: 'نیک اعمال', audioPaths: ['wbw/103_003_005.mp3'] },
      { arabic: 'وَتَوَاصَوْا', transliteration: 'Wa tawāṣaw', english: 'and advise each other', urdu: 'اور وصیت کی', audioPaths: ['wbw/103_003_006.mp3'] },
      { arabic: 'بِالْحَقِّ', transliteration: 'Bil-ḥaqqi', english: 'to truth', urdu: 'حق کی', audioPaths: ['wbw/103_003_007.mp3'] },
      { arabic: 'وَتَوَاصَوْا بِالصَّبْرِ', transliteration: 'Wa tawāṣaw biṣ-ṣabr', english: 'and to patience', urdu: 'اور صبر کی', audioPaths: ['wbw/103_003_008.mp3', 'wbw/103_003_009.mp3'] },
    ],
  },
  {
    surahNumber: 108,
    title: 'Surah Al-Kawthar',
    arabicTitle: 'سُورَةُ الْكَوْثَر',
    revelation: 'Meccan · 3 Ayahs',
    summary: 'Divine comfort to the Prophet ﷺ promising abundant good and the river Al-Kawthar.',
    words: [
      { arabic: 'إِنَّا', transliteration: 'Innā', english: 'Indeed We', urdu: 'بے شک ہم نے', audioPaths: ['wbw/108_001_001.mp3'] },
      { arabic: 'أَعْطَيْنَاكَ', transliteration: 'A‘ṭaynāka', english: 'have granted you', urdu: 'آپ کو عطا کیا', audioPaths: ['wbw/108_001_002.mp3'] },
      { arabic: 'الْكَوْثَرَ', transliteration: 'Al-Kawthar', english: 'abundance (Al-Kawthar)', urdu: 'کوثر (خیرِ کثیر)', audioPaths: ['wbw/108_001_003.mp3'] },
      { arabic: 'فَصَلِّ', transliteration: 'Faṣalli', english: 'So pray', urdu: 'پس نماز پڑھیں', audioPaths: ['wbw/108_002_001.mp3'] },
      { arabic: 'لِرَبِّكَ', transliteration: 'Li-rabbika', english: 'to your Lord', urdu: 'اپنے رب کے لیے', audioPaths: ['wbw/108_002_002.mp3'] },
      { arabic: 'وَانْحَرْ', transliteration: 'Wanḥar', english: 'and sacrifice', urdu: 'اور قربانی کریں', audioPaths: ['wbw/108_002_003.mp3'] },
      { arabic: 'إِنَّ شَانِئَكَ', transliteration: 'Inna shāni’aka', english: 'Indeed your enemy', urdu: 'بے شک آپ کا دشمن', audioPaths: ['wbw/108_003_001.mp3', 'wbw/108_003_002.mp3'] },
      { arabic: 'هُوَ الْأَبْتَرُ', transliteration: 'Huwa al-abtar', english: 'is the one cut off', urdu: 'وہی نامراد / بے نام ہے', audioPaths: ['wbw/108_003_003.mp3', 'wbw/108_003_004.mp3'] },
    ],
  },
  {
    surahNumber: 113,
    title: 'Surah Al-Falaq',
    arabicTitle: 'سُورَةُ الْفَلَق',
    revelation: 'Meccan · 5 Ayahs',
    summary: 'Protective supplication seeking refuge in the Lord of Daybreak from all outward harms.',
    words: [
      { arabic: 'قُلْ أَعُوذُ', transliteration: 'Qul a‘ūdhu', english: 'Say: I seek refuge', urdu: 'کہو میں پناہ مانگتا ہوں', audioPaths: ['wbw/113_001_001.mp3', 'wbw/113_001_002.mp3'] },
      { arabic: 'بِرَبِّ', transliteration: 'Bi-rabbi', english: 'in the Lord', urdu: 'رب کی', audioPaths: ['wbw/113_001_003.mp3'] },
      { arabic: 'الْفَلَقِ', transliteration: 'Al-falaq', english: 'of daybreak', urdu: 'صبح کے', audioPaths: ['wbw/113_001_004.mp3'] },
      { arabic: 'مِن شَرِّ', transliteration: 'Min sharri', english: 'from the evil', urdu: 'شر سے', audioPaths: ['wbw/113_002_001.mp3', 'wbw/113_002_002.mp3'] },
      { arabic: 'مَا خَلَقَ', transliteration: 'Mā khalaq', english: 'of what He created', urdu: 'جو اس نے پیدا کیا', audioPaths: ['wbw/113_002_003.mp3', 'wbw/113_002_004.mp3'] },
      { arabic: 'وَمِن شَرِّ', transliteration: 'Wa min sharri', english: 'and from the evil', urdu: 'اور شر سے', audioPaths: ['wbw/113_003_001.mp3', 'wbw/113_003_002.mp3'] },
      { arabic: 'غَاسِقٍ', transliteration: 'Ghāsiqin', english: 'of darkness', urdu: 'اندھیری رات کے', audioPaths: ['wbw/113_003_003.mp3'] },
      { arabic: 'إِذَا وَقَبَ', transliteration: 'Idhā waqab', english: 'when it settles', urdu: 'جب چھا جائے', audioPaths: ['wbw/113_003_004.mp3', 'wbw/113_003_005.mp3'] },
      { arabic: 'حَاسِدٍ', transliteration: 'Ḥāsidin', english: 'of an envier', urdu: 'حسد کرنے والے کے', audioPaths: ['wbw/113_005_003.mp3'] },
      { arabic: 'إِذَا حَسَدَ', transliteration: 'Idhā ḥasad', english: 'when he envies', urdu: 'جب وہ حسد کرے', audioPaths: ['wbw/113_005_004.mp3', 'wbw/113_005_005.mp3'] },
    ],
  },
  {
    surahNumber: 114,
    title: 'Surah An-Nas',
    arabicTitle: 'سُورَةُ النَّاس',
    revelation: 'Meccan · 6 Ayahs',
    summary: 'Seeking refuge in the Lord, King, and God of mankind from hidden whispers.',
    words: [
      { arabic: 'قُلْ أَعُوذُ', transliteration: 'Qul a‘ūdhu', english: 'Say: I seek refuge', urdu: 'کہو میں پناہ مانگتا ہوں', audioPaths: ['wbw/114_001_001.mp3', 'wbw/114_001_002.mp3'] },
      { arabic: 'بِرَبِّ النَّاسِ', transliteration: 'Bi-rabbi an-nās', english: 'in the Lord of mankind', urdu: 'لوگوں کے رب کی', audioPaths: ['wbw/114_001_003.mp3', 'wbw/114_001_004.mp3'] },
      { arabic: 'مَلِكِ النَّاسِ', transliteration: 'Maliki an-nās', english: 'the Sovereign of mankind', urdu: 'لوگوں کے بادشاہ کی', audioPaths: ['wbw/114_002_001.mp3', 'wbw/114_002_002.mp3'] },
      { arabic: 'إِلَٰهِ النَّاسِ', transliteration: 'Ilāhi an-nās', english: 'the God of mankind', urdu: 'لوگوں کے معبود کی', audioPaths: ['wbw/114_003_001.mp3', 'wbw/114_003_002.mp3'] },
      { arabic: 'الْوَسْوَاسِ', transliteration: 'Al-waswās', english: 'the whisperer', urdu: 'وسوسہ ڈالنے والے کے', audioPaths: ['wbw/114_004_003.mp3'] },
      { arabic: 'الْخَنَّاسِ', transliteration: 'Al-khannās', english: 'who withdraws', urdu: 'پیچھے ہٹ جانے والے', audioPaths: ['wbw/114_004_004.mp3'] },
      { arabic: 'فِي صُدُورِ', transliteration: 'Fī ṣudūri', english: 'into the breasts', urdu: 'سینوں میں', audioPaths: ['wbw/114_005_003.mp3', 'wbw/114_005_004.mp3'] },
      { arabic: 'مِنَ الْجِنَّةِ وَالنَّاسِ', transliteration: 'Mina al-jinnati wan-nās', english: 'from jinn and mankind', urdu: 'جنوں اور انسانوں میں سے', audioPaths: ['wbw/114_006_001.mp3', 'wbw/114_006_002.mp3', 'wbw/114_006_003.mp3'] },
    ],
  },
];

export const POPULAR_TAFSIR: TafsirEntry[] = [
  {
    id: 'fatihah',
    surahNumber: 1,
    title: 'Surah Al-Fatihah — The Opening',
    arabicTitle: 'تفسير سورة الفاتحة',
    urduTitle: 'سورۃ الفاتحہ کا مختصر تفسیر و خلاصہ',
    englishContext: 'Known as Umm al-Kitab (Mother of the Book), Al-Fatihah teaches the etiquette of speaking to Allah: begin with gratitude and praise, acknowledge His mercy and ultimate justice, pledge exclusive devotion, and only then ask for guidance.',
    englishLessons: [
      'A balanced believer lives between hope (Ar-Rahman, Ar-Rahim) and accountability (Master of the Day of Judgment).',
      'Saying "guide us" in plural reminds us we pray for the entire Ummah, not only ourselves.',
      'True guidance is a path already walked by prophets, truthful ones, martyrs, and the righteous.',
    ],
    urduSummary: 'سورۃ الفاتحہ کو امّ الکتاب کہا جاتا ہے۔ یہ دعا کا بہترین آداب سکھاتی ہے: پہلے اللہ کی حمد اور رحمت کا اعتراف، پھر آخرت کی جواب دہی کا استحضار، اس کے بعد خالص عبادت اور مدد کا عہد اور آخر میں صراطِ مستقیم کی دعا۔',
  },
  {
    id: 'kursi',
    surahNumber: 2,
    ayahRange: '255',
    title: 'Ayat al-Kursi — Verse of the Throne',
    arabicTitle: 'تفسير آية الكرسي',
    urduTitle: 'آیت الکرسی کی عظمت اور مفہوم',
    englishContext: 'The greatest verse in the Quran (Sahih Muslim). It compresses the entire creed of Islamic monotheism into 50 sublime Arabic words—affirming Allah’s absolute life, self-sustenance, knowledge, sovereignty, and effortless protection of the heavens and earth.',
    englishLessons: [
      'Neither drowsiness nor sleep overtakes Him—so no heart trusting Him is ever unwatched.',
      'Reciting Ayat al-Kursi after every obligatory prayer and before sleep is a proven prophetic shield.',
      'His Chair/Footstool encompasses the entire universe without fatiguing Him.',
    ],
    urduSummary: 'یہ قرآن کریم کی سب سے عظمت والی آیت ہے۔ اس میں اللہ تعالیٰ کی حیات، قیومیت، بے عیب علم اور کائنات پر مکمل اختیار کا بیان ہے۔ فرض نماز کے بعد اور سونے سے پہلے اس کی تلاوت حفاظت اور برکت کا ذریعہ ہے۔',
  },
  {
    id: 'kahf',
    surahNumber: 18,
    title: 'Surah Al-Kahf — The Cave (Trials of Life)',
    arabicTitle: 'تفسير سورة الكهف',
    urduTitle: 'سورۃ الکہف اور چار آزمائشیں',
    englishContext: 'Recommended every Friday, Surah Al-Kahf presents four timeless stories illustrating the four major tests a believer faces: trial of faith (Youths of the Cave), trial of wealth (Owner of Two Gardens), trial of knowledge (Musa & Khidr), and trial of power (Dhul-Qarnayn).',
    englishLessons: [
      'Protect your faith with righteous company and sincere dua when society drifts.',
      'Always say "In sha Allah" and recognize all wealth as a temporary trust.',
      'Humility is the crown of knowledge; apparent hardship often hides divine wisdom.',
    ],
    urduSummary: 'جمعہ کے دن تلاوت کی جانے والی یہ سورت چار بڑے فتنوں کا علاج پیش کرتی ہے: ایمان کی آزمائش (اصحابِ کہف)، مال کی آزمائش (دو باغوں والا)، علم کی آزمائش (موسیٰؑ و خضرؑ) اور اقتدار کی آزمائش (ذوالقرنین)۔',
  },
  {
    id: 'yasin',
    surahNumber: 36,
    title: 'Surah Ya-Sin — Heart of the Quran',
    arabicTitle: 'تفسير سورة يس',
    urduTitle: 'سورۃ یٰسین کے مرکزی مضامین',
    englishContext: 'Surah Ya-Sin restores certainty in the Prophethood of Muhammad ﷺ, Tawhid, and the certainty of Resurrection. Through the story of the truthful town believer and signs in nature—dead earth revived by rain, day and night, sun and moon—it awakens dormant hearts.',
    englishLessons: [
      'When Allah decrees a matter, He merely says "Be," and it is—no obstacle is too large for Him.',
      'Sincere concern for others’ guidance outlasts hostility and earns Paradise.',
      'Gratitude for everyday blessings (food, water, daylight) softens the heart.',
    ],
    urduSummary: 'سورۃ یٰسین توحید، رسالت اور آخرت پر یقین تازہ کرتی ہے۔ کائنات کی نشانیاں، بارش سے زمین کی حیات، اور مردانِ حق کے واقعات انسان کو یاد دلاتے ہیں کہ اللہ کی قدرت لامحدود اور اس کا وعدہ سچا ہے۔',
  },
  {
    id: 'rahman',
    surahNumber: 55,
    title: 'Surah Ar-Rahman — The Most Merciful',
    arabicTitle: 'تفسير سورة الرحمن',
    urduTitle: 'سورۃ الرحمٰن اور نعمتوں کا شکر',
    englishContext: 'Structured as a serene rhythmic reminder, Allah repeats the question "Which of the favors of your Lord will you deny?" 31 times—pairing physical blessings like the Quran, sun, fruits, and oceans with spiritual justice and eternal Gardens.',
    englishLessons: [
      'The very first favor named is teaching the Quran—guidance precedes material comfort.',
      'Gratitude is not only words; it is honoring balance and fairness (Mizan) in daily life.',
      'Every earthly thing fades; only the majestic Face of your Lord remains.',
    ],
    urduSummary: 'سورۃ الرحمٰن اللہ کی لا تعداد نعمتوں کا دلنشین تذکرہ ہے۔ "فبای آلاء ربکما تکذبان" کی تکرار انسان کو شکر گزاری، انصاف اور آخرت کی تیاری کی طرف متوجہ کرتی ہے۔',
  },
  {
    id: 'mulk',
    surahNumber: 67,
    title: 'Surah Al-Mulk — The Sovereignty',
    arabicTitle: 'تفسير سورة الملك',
    urduTitle: 'سورۃ الملک کا پیغام اور فضیلت',
    englishContext: 'The Prophet ﷺ encouraged reciting Surah Al-Mulk every night. It opens by reminding humanity that life and death were created to test who is best in deeds—not merely most in quantity—and invites us to observe the flawless sky.',
    englishLessons: [
      'Quality, sincerity, and excellence (Ihsan) outweigh hurried volume of deeds.',
      'True Taqwa is revering Allah in private when no human eye watches.',
      'Sustenance comes from Allah alone; walk the earth diligently with reliance on Him.',
    ],
    urduSummary: 'رات کو سونے سے قبل سورۃ الملک پڑھنے کی بڑی فضیلت ہے۔ یہ سورت واضح کرتی ہے کہ زندگی اور موت کی تخلیق بہترین عمل کی آزمائش کے لیے ہے اور تنہائی میں اللہ کا خوف حقیقی ایمان کی نشانی ہے۔',
  },
];

export const ISLAMIC_EVENTS: IslamicEvent[] = [
  { id: 'muharram-1', month: 1, monthName: 'Muharram', day: 1, title: 'Islamic New Year (1st Muharram)', urduTitle: 'اسلامی نیا سال', significance: 'Marks the blessed Hijrah of the Prophet ﷺ from Makkah to Madinah.', recommended: 'Reflect on intentions, renew repentance, and increase voluntary fasts.' },
  { id: 'ashura', month: 1, monthName: 'Muharram', day: 10, title: 'Day of Ashura (10th Muharram)', urduTitle: 'یومِ عاشورہ', significance: 'Allah saved Musa (AS) and his people; fasting expiates the previous year’s minor sins (Sahih Muslim).', recommended: 'Fast on the 9th & 10th (or 10th & 11th), make dua, and give charity.' },
  { id: 'rabi-12', month: 3, monthName: 'Rabi’ al-Awwal', day: 12, title: 'Month of the Seerah', urduTitle: 'ماہِ ربیع الاول', significance: 'The blessed month remembering the birth, character, and mercy of Prophet Muhammad ﷺ.', recommended: 'Send abundant Salawat (Durood), study the Seerah, and revive Sunnah habits.' },
  { id: 'rajab-27', month: 7, monthName: 'Rajab', day: 27, title: 'Al-Isra wal-Mi’raj', urduTitle: 'شبِ معراج', significance: 'The Night Journey and Ascension during which the 5 daily prayers were gifted to the Ummah.', recommended: 'Guard the 5 daily Salah with excellence and reflect on Surat Al-Isra.' },
  { id: 'shaban-15', month: 8, monthName: 'Sha’ban', day: 15, title: 'Mid-Sha’ban', urduTitle: 'نصف شعبان / شبِ برات', significance: 'A time to prepare the heart for Ramadan through forgiveness and resolving grudges.', recommended: 'Clear enmity from the heart, seek Istighfar, and plan Ramadan goals.' },
  { id: 'ramadan-1', month: 9, monthName: 'Ramadan', day: 1, title: 'Start of Ramadan', urduTitle: 'آغازِ رمضان المبارک', significance: 'The sacred month of fasting, mercy, forgiveness, and the revelation of the Quran.', recommended: 'Begin 30-day Khatam plan, Tarawih, Suhoor/Iftar duas, and generous Sadaqah.' },
  { id: 'qadr', month: 9, monthName: 'Ramadan', day: 27, title: 'Laylatul Qadr (Last 10 Odd Nights)', urduTitle: 'شبِ قدر (آخری عشرہ کی طاق راتیں)', significance: 'The Night of Decree, better than a thousand months of worship (97:3).', recommended: 'Seek it in odd nights (21, 23, 25, 27, 29) reciting "Allahumma innaka afuwwun..."' },
  { id: 'eid-fitr', month: 10, monthName: 'Shawwal', day: 1, title: 'Eid al-Fitr', urduTitle: 'عید الفطر', significance: 'Celebration of gratitude upon completing Ramadan fasting.', recommended: 'Pay Fitrana before Eid prayer, wear clean clothes, recite Takbeer, and visit loved ones.' },
  { id: 'arafah', month: 12, monthName: 'Dhul-Hijjah', day: 9, title: 'Day of Arafah', urduTitle: 'یومِ عرفہ', significance: 'The greatest day of Hajj; fasting expiates the past and coming year’s minor sins.', recommended: 'Fast (for non-pilgrims), make heartfelt duas, and recite Takbeer.' },
  { id: 'eid-adha', month: 12, monthName: 'Dhul-Hijjah', day: 10, title: 'Eid al-Adha', urduTitle: 'عید الاضحیٰ', significance: 'Honoring the obedience and sacrifice of Prophet Ibrahim (AS) and Ismail (AS).', recommended: 'Perform Eid prayer, Qurbani (if eligible), share meat with those in need, and Takbeer.' },
];
