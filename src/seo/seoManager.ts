import {
  getFullSurahMp3Url,
  getQariById,
  getSurahMeta,
  JUZ_LIST,
} from '../data/quranMeta';
import { HADITH_BOOKS, HADITH_PROBLEM_SOLUTIONS } from '../data/hadithData';
import { ISLAMIC_TOPICS } from '../data/islamicTopics';
import { MASNOON_DUAS, NAMES_OF_ALLAH } from '../data/dailyEssentials';
import {
  getAbsoluteUrl,
  getAyahPath,
  getCalculatorPath,
  getCalendarPath,
  getDuaPath,
  getHadithBookPath,
  getHadithChapterPath,
  getHadithItemPath,
  getHadithProblemPath,
  getJuzPath,
  getLearnPath,
  getLegalPath,
  getSurahPath,
  getTopicPath,
  getAllahNamePath,
  routeToPath,
  type RouteState,
} from './routes';

export interface DynamicSeoContext {
  chapterTitle?: string;
  hadithSnippet?: string;
  hadithArabic?: string;
  hadithSectionNumber?: string;
  ayahSnippet?: string;
  qariId?: string;
}

export interface SeoPayload {
  title: string;
  description: string;
  keywords: string;
  canonicalPath: string;
  ogType: 'website' | 'article' | 'book';
  robots: string;
  jsonLd: Record<string, unknown>;
}

const SITE_NAME = 'Al-Hidayah';
const OG_IMAGE_PATH = '/og-image.jpg';

// Common spellings people actually search (global: English, Roman Urdu, Urdu intent)
const SURAH_SEARCH_ALIASES: Record<number, string> = {
  1: 'surah fatiha, alhamdu',
  2: 'surah baqarah, ayatul kursi, last 2 ayat of surah baqarah',
  18: 'surah kahaf, surah al kahf friday, surah al kahf read online urdu translation, surah kahf urdu tarjuma',
  19: 'surah maryam',
  36: 'surah yaseen, yaseen sharif, surah yasin, surah yaseen mp3, surah yaseen pdf',
  55: 'surah rahman, surah rehman, surah ar rahman mp3',
  56: 'surah waqiah, surah waqia',
  67: 'surah mulk mp3, surah al mulk before sleeping, surah al mulk read online urdu translation, surah mulk mp3 download, surah mulk urdu tarjuma',
  73: 'surah muzammil',
  78: 'surah naba, amma yatasa aloon',
  112: 'surah ikhlas, qul huwallah',
  113: 'surah falaq',
  114: 'surah naas, surah an nas',
};

function trimDesc(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const sliced = clean.slice(0, max - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function makeBreadcrumbs(items: Array<{ name: string; path: string }>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: getAbsoluteUrl(item.path),
    })),
  };
}

function makeOrgNode() {
  return {
    '@type': 'Organization',
    name: SITE_NAME,
    url: getAbsoluteUrl('/'),
    logo: getAbsoluteUrl('/pwa-512x512.png'),
  };
}

const CALCULATOR_SEO: Record<
  RouteState['calcTab'],
  { title: string; desc: string; keywords: string; heading: string; faq: Array<[string, string]> }
> = {
  ushr: {
    title: 'Ushr Calculator — Agricultural Zakat (10%, 5%, 7.5%) | Al-Hidayah',
    desc: 'Free Islamic Ushr calculator for rain-fed (10%), irrigated (5%), and mixed (7.5%) crops in kg, maunds, or tons with PKR, USD, GBP, and EUR support.',
    keywords: 'ushr calculator, islamic agricultural zakat, nisf ushr 5 percent, rain fed 10 percent ushr, pakistan crop zakat',
    heading: 'Ushr (Agricultural Zakat) Calculator',
    faq: [
      ['What is the Ushr rate for rain-fed land?', 'Land irrigated naturally by rainfall, springs, or river flooding pays 10% (one-tenth) as Ushr.'],
      ['What is Nisf Ushr rate for tube-well or irrigated land?', 'Land irrigated by artificial means such as tube-wells, pumps, or purchased water pays 5% (one-twentieth).'],
    ],
  },
  zakat: {
    title: 'Zakat Calculator (2.5%) — Gold, Silver & Nisab | Al-Hidayah',
    desc: 'Calculate your annual 2.5% Zakat accurately across cash, gold, silver, investments, business goods, and debts using Silver or Gold Nisab thresholds.',
    keywords: 'zakat calculator, 2.5 percent zakat, nisab gold silver, online zakat calculator pkr usd',
    heading: 'Zakat Calculator (2.5%)',
    faq: [
      ['What percentage is Zakat on wealth?', 'Zakat is 2.5% of net zakatable wealth held above the Nisab threshold for one lunar year (Hawl).'],
      ['Which Nisab should I use: silver or gold?', 'Hanafi scholars commonly recommend the Silver Nisab (52.5 tola / 612.36 g) so more wealth benefits the poor, while others permit the Gold Nisab (7.5 tola / 87.48 g).'],
    ],
  },
  fitrana: {
    title: 'Fitrana (Sadaqah al-Fitr) Calculator | Al-Hidayah',
    desc: 'Calculate Sadaqah al-Fitr (Fitrana) per family member based on wheat, barley, dates, or raisins before Eid al-Fitr prayer in multiple currencies.',
    keywords: 'fitrana calculator, sadaqah al fitr, eid charity calculator, fitrana wheat dates barley',
    heading: 'Fitrana (Sadaqah al-Fitr) Calculator',
    faq: [
      ['When must Fitrana be paid?', 'Sadaqah al-Fitr is obligatory for every financially able Muslim and must be paid before the Eid al-Fitr prayer.'],
    ],
  },
  mirath: {
    title: 'Mirath (Islamic Inheritance / Faraid) Calculator | Al-Hidayah',
    desc: 'Estimate Quranic Mirath inheritance shares for spouse, father, mother, sons, and daughters after debts and valid Wassiyah (up to one-third).',
    keywords: 'mirath calculator, islamic inheritance calculator, faraid shares, quran inheritance distribution',
    heading: 'Mirath (Islamic Inheritance) Calculator',
    faq: [
      ['What is deducted before dividing an Islamic estate?', 'Burial expenses, outstanding debts, and any valid bequest (Wassiyah up to one-third to non-heirs) are deducted before Faraid distribution.'],
    ],
  },
  fidya: {
    title: 'Fidya & Kaffarah Calculator — Missed Fasts | Al-Hidayah',
    desc: 'Compute Fidya for missed Ramadan fasts due to illness or old age, and Kaffarah compensation for deliberately broken fasts with local meal pricing.',
    keywords: 'fidya calculator, kaffarah calculator, missed ramadan fasts compensation',
    heading: 'Fidya & Kaffarah Calculator',
    faq: [
      ['What is the difference between Fidya and Kaffarah?', 'Fidya applies to those genuinely unable to fast (chronic illness/old age) at one meal or Sadaqah amount per day. Kaffarah applies to deliberately broken Ramadan fasts.'],
    ],
  },
};

const LEARN_SEO: Record<
  RouteState['learnTab'],
  { title: string; desc: string; heading: string; keywords: string }
> = {
  qaida: {
    title: 'Noorani Qaida — Arabic Alphabet & Makharij Audio | Al-Hidayah',
    desc: 'Learn all 28 Arabic letters with articulation points (Makharij) and spoken pronunciation inside our free interactive Noorani Qaida academy.',
    heading: 'Noorani Qaida & Makharij',
    keywords: 'noorani qaida online, arabic alphabet makharij, learn quran for beginners',
  },
  tajweed: {
    title: 'Tajweed Rules Guide — Examples & Pronunciation | Al-Hidayah',
    desc: 'Master essential Quranic Tajweed rules including Noon Sakinah, Idgham, Ikhfa, Iqlab, Qalqalah, Madd, and Ghunnah with clear Quranic examples.',
    heading: 'Essential Tajweed Rules',
    keywords: 'tajweed rules, learn tajweed online, qalqalah idgham ikhfa madd ghunnah',
  },
  words: {
    title: 'Word-by-Word Quran Meanings — Short Surahs | Al-Hidayah',
    desc: 'Understand every Arabic word of popular short Surahs with English and Urdu meanings to build prayer focus (Khushu) and Quran vocabulary.',
    heading: 'Word-by-Word Quran Vocabulary',
    keywords: 'word by word quran, quran vocabulary english urdu, understand salah',
  },
  tafsir: {
    title: 'Short Surah Tafsir in English & Urdu | Al-Hidayah',
    desc: 'Read clear, accessible Tafsir summaries and practical reflections for Surah Al-Fatihah, Ayat al-Kursi, and short Surahs in English and Urdu.',
    heading: 'Short Surah Tafsir (English & Urdu)',
    keywords: 'short surah tafsir, tafsir in urdu and english, quran explanation',
  },
};

export function buildSeoForRoute(
  state: RouteState,
  ctx: DynamicSeoContext = {}
): SeoPayload {
  const canonicalPath = routeToPath(state);

  // 1. HOME / QURAN DIRECTORY
  if (state.activeView === 'quran') {
    return {
      title: 'Al-Hidayah — Quran, Hadith, Duas, 99 Names & Islamic Guide',
      description:
        'Read the Holy Quran online — all 114 Surahs & 30 Juz in Arabic with English & Urdu translation (tarjuma), listen to MP3 recitation by 8 Qaris, plus Hadith, Duas & 99 Names.',
      keywords:
        'quran read online, surah yaseen, surah yaseen mp3, surah mulk, surah kahf, quran with urdu translation, quran english translation, quran mp3, sahih bukhari urdu, 99 names of allah, masnoon duas, dua qunoot, zakat calculator, prayer times',
      canonicalPath: '/',
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeOrgNode(),
          {
            '@type': 'WebSite',
            name: SITE_NAME,
            url: getAbsoluteUrl('/'),
            inLanguage: ['en', 'ar', 'ur'],
            potentialAction: {
              '@type': 'SearchAction',
              target: `${getAbsoluteUrl('/')}?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
          {
            '@type': 'WebApplication',
            name: 'Al-Hidayah Islamic Companion',
            applicationCategory: 'LifestyleApplication',
            operatingSystem: 'All',
            url: getAbsoluteUrl('/'),
            description:
              'Complete Quran reading and multi-Qari MP3 audio, authentic Hadith library with Urdu translations, Masnoon Duas, 99 Names of Allah, and Islamic calculators.',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
        ],
      },
    };
  }

  // 2. SURAH & AYAH READER
  if (state.activeView === 'reader' && state.readerMode === 'surah') {
    const surah = getSurahMeta(state.readerTarget);
    const qari = getQariById(ctx.qariId || 'alafasy');
    const surahUrl = getAbsoluteUrl(getSurahPath(surah.number));
    const audioUrl = getFullSurahMp3Url(qari, surah.number);

    if (state.scrollToAyah && state.scrollToAyah > 1) {
      const ayahNum = state.scrollToAyah;
      const ayahPath = getAyahPath(surah.number, ayahNum);
      const desc = ctx.ayahSnippet
        ? trimDesc(`Surah ${surah.englishName} (${surah.number}:${ayahNum}) — "${ctx.ayahSnippet}" Read Arabic Uthmani, English & Urdu translations with audio.`)
        : trimDesc(`Read Surah ${surah.englishName} (${surah.name}), Ayah ${ayahNum} with Uthmani Arabic, Sahih International English & Urdu translations plus Qari MP3 recitation.`);
      return {
        title: `Surah ${surah.englishName} ${surah.number}:${ayahNum} — Arabic, English & Urdu | Al-Hidayah`,
        description: desc,
        keywords: `surah ${surah.englishName.toLowerCase()} ${surah.number}:${ayahNum}, ${surah.name}, ayah ${ayahNum} translation, urdu translation, ${surah.englishNameTranslation.toLowerCase()}`,
        canonicalPath: ayahPath,
        ogType: 'article',
        robots: 'index, follow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            makeBreadcrumbs([
              { name: 'Home', path: '/' },
              { name: `Surah ${surah.englishName}`, path: getSurahPath(surah.number) },
              { name: `Ayah ${ayahNum}`, path: ayahPath },
            ]),
            {
              '@type': 'Article',
              headline: `Surah ${surah.englishName} (${surah.number}:${ayahNum})`,
              alternativeHeadline: surah.name,
              inLanguage: ['ar', 'en', 'ur'],
              description: desc,
              url: getAbsoluteUrl(ayahPath),
              isPartOf: { '@type': 'Book', name: 'The Holy Quran', url: getAbsoluteUrl('/') },
              publisher: makeOrgNode(),
            },
          ],
        },
      };
    }

    const desc = trimDesc(
      `Read Surah ${surah.englishName} (${surah.name}) online with English & Urdu translation (tarjuma) and listen to MP3 recitation — ${surah.numberOfAyahs} ayahs, ${surah.revelationType} surah (${surah.englishNameTranslation}).`
    );
    return {
      title: `Surah ${surah.englishName} Read Online with Urdu Translation & MP3 | Al-Hidayah`,
      description: desc,
      keywords: `surah ${surah.englishName.toLowerCase()}, surah ${surah.englishName.toLowerCase()} read online, surah ${surah.englishName.toLowerCase()} mp3, surah ${surah.englishName.toLowerCase()} with translation, surah ${surah.englishName.toLowerCase()} urdu tarjuma, surah ${surah.number}, ${surah.name}${SURAH_SEARCH_ALIASES[surah.number] ? `, ${SURAH_SEARCH_ALIASES[surah.number]}` : ''}`,
      canonicalPath: getSurahPath(surah.number),
      ogType: 'article',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: `Surah ${surah.englishName}`, path: getSurahPath(surah.number) },
          ]),
          {
            '@type': 'Chapter',
            name: `Surah ${surah.englishName} (${surah.englishNameTranslation})`,
            alternateName: surah.name,
            position: surah.number,
            inLanguage: ['ar', 'en', 'ur'],
            description: desc,
            url: surahUrl,
            isPartOf: { '@type': 'Book', name: 'The Holy Quran', url: getAbsoluteUrl('/') },
          },
          {
            '@type': 'AudioObject',
            name: `Surah ${surah.englishName} MP3 Recitation by ${qari.name}`,
            description: `Full recitation of Surah ${surah.englishName} (${surah.numberOfAyahs} verses) by ${qari.name}.`,
            contentUrl: audioUrl,
            encodingFormat: 'audio/mpeg',
            inLanguage: 'ar',
          },
        ],
      },
    };
  }

  // 3. JUZ (PARA) READER
  if (state.activeView === 'reader' && state.readerMode === 'juz') {
    const juz = JUZ_LIST[Math.min(29, Math.max(0, state.readerTarget - 1))];
    const startSurah = getSurahMeta(juz.startSurah);
    const endSurah = getSurahMeta(juz.endSurah);
    const desc = trimDesc(
      `Read and listen to Juz (Para) ${juz.number} — ${juz.englishName} (${juz.arabicName}), from Surah ${startSurah.englishName} ${juz.startSurah}:${juz.startAyah} to ${endSurah.englishName} ${juz.endSurah}:${juz.endAyah} in Arabic, English & Urdu.`
    );
    return {
      title: `Juz ${juz.number} (Para ${juz.number}) ${juz.englishName} — Read Online & Translation | Al-Hidayah`,
      description: desc,
      keywords: `juz ${juz.number}, para ${juz.number}, ${juz.englishName.toLowerCase()}, ${juz.arabicName}, quran para ${juz.number} read online urdu`,
      canonicalPath: getJuzPath(juz.number),
      ogType: 'article',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Juz Directory', path: '/juz' },
            { name: `Juz ${juz.number} — ${juz.englishName}`, path: getJuzPath(juz.number) },
          ]),
          {
            '@type': 'Chapter',
            name: `Juz ${juz.number} — ${juz.englishName}`,
            alternateName: juz.arabicName,
            position: juz.number,
            inLanguage: ['ar', 'en', 'ur'],
            description: desc,
            url: getAbsoluteUrl(getJuzPath(juz.number)),
            isPartOf: { '@type': 'Book', name: 'The Holy Quran', url: getAbsoluteUrl('/') },
          },
        ],
      },
    };
  }

  // 4. JUZ DIRECTORY
  if (state.activeView === 'juz') {
    const desc =
      'Browse all 30 Juz (Paras) of the Holy Quran from Para 1 Alif Lam Meem to Para 30 Amma. Read with Arabic, English & Urdu translations and synchronized audio.';
    return {
      title: 'All 30 Juz (Paras) of the Holy Quran — Read & Listen | Al-Hidayah',
      description: desc,
      keywords: '30 juz quran, all paras of quran, juz directory, quran para index english urdu',
      canonicalPath: '/juz',
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: '30 Juz Directory', path: '/juz' },
          ]),
          {
            '@type': 'ItemList',
            name: '30 Juz (Paras) of the Holy Quran',
            numberOfItems: 30,
            itemListElement: JUZ_LIST.map((j) => ({
              '@type': 'ListItem',
              position: j.number,
              name: `Juz ${j.number} — ${j.englishName}`,
              url: getAbsoluteUrl(getJuzPath(j.number)),
            })),
          },
        ],
      },
    };
  }

  // 5. ISLAMIC TOPICS & INDIVIDUAL TOPIC
  if (state.activeView === 'topics') {
    const topic = state.topicId ? ISLAMIC_TOPICS.find((t) => t.id === state.topicId) : null;
    if (topic) {
      const desc = trimDesc(
        `${topic.summary} Read ${topic.references.length} authentic Quran verses on ${topic.title} (${topic.arabicTitle}) with Arabic, English & Urdu translations and audio.`
      );
      return {
        title: `${topic.title} — Quran Verses & Translation | Al-Hidayah`,
        description: desc,
        keywords: `${topic.title.toLowerCase()}, quran verses on ${topic.title.toLowerCase()}, ${topic.arabicTitle}, islamic guidance`,
        canonicalPath: getTopicPath(topic.id),
        ogType: 'article',
        robots: 'index, follow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            makeBreadcrumbs([
              { name: 'Home', path: '/' },
              { name: 'Islamic Topics', path: '/topics' },
              { name: topic.title, path: getTopicPath(topic.id) },
            ]),
            {
              '@type': 'Article',
              headline: `${topic.title} in the Holy Quran`,
              alternativeHeadline: topic.arabicTitle,
              description: desc,
              inLanguage: ['ar', 'en', 'ur'],
              url: getAbsoluteUrl(getTopicPath(topic.id)),
              publisher: makeOrgNode(),
            },
          ],
        },
      };
    }

    return {
      title: `${ISLAMIC_TOPICS.length} Islamic Topics in the Quran — Thematic Index | Al-Hidayah`,
      description:
        'Explore curated Quranic verses by topic: Tawheed, Salah, Patience (Sabr), Parents, Marriage, Rizq, Tawakkul, Forgiveness, Healing, and Duas in English & Urdu.',
      keywords: 'quran topics index, islamic topics in quran, verses on patience rizq marriage parents dua',
      canonicalPath: '/topics',
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Islamic Topics', path: '/topics' },
          ]),
          {
            '@type': 'ItemList',
            name: 'Islamic Topics in the Holy Quran',
            numberOfItems: ISLAMIC_TOPICS.length,
            itemListElement: ISLAMIC_TOPICS.map((t, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: t.title,
              url: getAbsoluteUrl(getTopicPath(t.id)),
            })),
          },
        ],
      },
    };
  }

  // 6. HADITH (Problems, Books, Chapters, Individual Hadith)
  if (state.activeView === 'hadith') {
    if (state.hadithTab === 'solutions' && state.hadithProblemId) {
      const prob = HADITH_PROBLEM_SOLUTIONS.find((p) => p.id === state.hadithProblemId);
      if (prob) {
        const desc = trimDesc(
          `${prob.title} (${prob.urduTitle}): ${prob.summary} Includes ${prob.hadiths.length} authentic Hadiths in Arabic, English & Urdu with ${prob.practicalSteps.length} practical Sunnah steps.`
        );
        return {
          title: `${prob.title} — Authentic Hadith Solution | Al-Hidayah`,
          description: desc,
          keywords: `${prob.title.toLowerCase()}, islamic solution for ${prob.title.toLowerCase()}, hadith on ${prob.title.toLowerCase()}, ${prob.urduTitle}, ${prob.category.toLowerCase()}`,
          canonicalPath: getHadithProblemPath(prob.id),
          ogType: 'article',
          robots: 'index, follow',
          jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
              makeBreadcrumbs([
                { name: 'Home', path: '/' },
                { name: 'Hadith Solutions', path: '/hadith/problems' },
                { name: prob.title, path: getHadithProblemPath(prob.id) },
              ]),
              {
                '@type': 'HowTo',
                name: `Prophetic Solution for ${prob.title}`,
                description: prob.summary,
                step: prob.practicalSteps.map((text, idx) => ({
                  '@type': 'HowToStep',
                  position: idx + 1,
                  text,
                })),
              },
              {
                '@type': 'FAQPage',
                mainEntity: [
                  {
                    '@type': 'Question',
                    name: `What does Islam and Hadith say about ${prob.title}?`,
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: `${prob.summary} ${prob.hadiths[0]?.reference ? `(${prob.hadiths[0].reference}: ${prob.hadiths[0].takeaway})` : ''}`.trim(),
                    },
                  },
                ],
              },
            ],
          },
        };
      }
    }

    if (state.hadithTab === 'books' && state.hadithBookId) {
      const book = HADITH_BOOKS.find((b) => b.id === state.hadithBookId);
      if (book) {
        // Individual Hadith view
        if (state.hadithNumber && state.hadithNumber > 0) {
          const hPath = getHadithItemPath(book.id, state.hadithNumber);
          const desc = ctx.hadithSnippet
            ? trimDesc(`${book.title} Hadith #${state.hadithNumber}: "${ctx.hadithSnippet}" Read in Arabic, English & Urdu.`)
            : trimDesc(`Read ${book.title} Hadith #${state.hadithNumber} in Arabic, English & Urdu translations from ${book.compiler} on Al-Hidayah.`);
          return {
            title: `${book.title} Hadith #${state.hadithNumber} — Arabic, English & Urdu | Al-Hidayah`,
            description: desc,
            keywords: `${book.title.toLowerCase()} ${state.hadithNumber}, hadith ${state.hadithNumber}, ${book.arabicTitle}, hadith urdu translation`,
            canonicalPath: hPath,
            ogType: 'article',
            robots: 'index, follow',
            jsonLd: {
              '@context': 'https://schema.org',
              '@graph': [
                makeBreadcrumbs([
                  { name: 'Home', path: '/' },
                  { name: 'Hadith Books', path: '/hadith/books' },
                  { name: book.title, path: getHadithBookPath(book.id) },
                  ...(ctx.hadithSectionNumber
                    ? [
                        {
                          name: ctx.chapterTitle || `Chapter ${ctx.hadithSectionNumber}`,
                          path: getHadithChapterPath(book.id, ctx.hadithSectionNumber),
                        },
                      ]
                    : []),
                  { name: `Hadith #${state.hadithNumber}`, path: hPath },
                ]),
                {
                  '@type': 'Article',
                  headline: `${book.title} — Hadith #${state.hadithNumber}`,
                  description: desc,
                  inLanguage: book.urdEdition ? ['ar', 'en', 'ur'] : ['ar', 'en'],
                  url: getAbsoluteUrl(hPath),
                  isPartOf: { '@type': 'Book', name: book.title, author: { '@type': 'Person', name: book.compiler } },
                  publisher: makeOrgNode(),
                },
              ],
            },
          };
        }

        // Chapter view
        if (state.hadithSectionNumber) {
          const chPath = getHadithChapterPath(book.id, state.hadithSectionNumber);
          const chName = ctx.chapterTitle || `Chapter ${state.hadithSectionNumber}`;
          const desc = trimDesc(
            `Read ${chName} from ${book.title} (${book.arabicTitle}) by ${book.compiler}. Authentic Hadiths in ${book.urdEdition ? 'Arabic, English & Urdu' : 'Arabic & English'}.`
          );
          return {
            title: `${chName} — ${book.title} Chapter ${state.hadithSectionNumber} | Al-Hidayah`,
            description: desc,
            keywords: `${book.title.toLowerCase()} chapter ${state.hadithSectionNumber}, ${chName.toLowerCase()}, ${book.arabicTitle}, hadith urdu`,
            canonicalPath: chPath,
            ogType: 'article',
            robots: 'index, follow',
            jsonLd: {
              '@context': 'https://schema.org',
              '@graph': [
                makeBreadcrumbs([
                  { name: 'Home', path: '/' },
                  { name: 'Hadith Books', path: '/hadith/books' },
                  { name: book.title, path: getHadithBookPath(book.id) },
                  { name: chName, path: chPath },
                ]),
                {
                  '@type': 'CollectionPage',
                  name: `${book.title} — ${chName}`,
                  description: desc,
                  inLanguage: book.urdEdition ? ['ar', 'en', 'ur'] : ['ar', 'en'],
                  url: getAbsoluteUrl(chPath),
                  isPartOf: { '@type': 'Book', name: book.title, author: { '@type': 'Person', name: book.compiler } },
                },
              ],
            },
          };
        }

        // Hadith Book directory view
        const desc = trimDesc(
          `Browse all chapters of ${book.title} (${book.arabicTitle}) compiled by ${book.compiler} (${book.era}) — approx. ${book.approxHadiths} Hadiths with ${book.urdEdition ? 'Arabic, English & Urdu' : 'Arabic & English'}.`
        );
        return {
          title: `${book.title} (${book.arabicTitle}) — All Chapters & Urdu | Al-Hidayah`,
          description: desc,
          keywords: `${book.title.toLowerCase()}, ${book.arabicTitle}, ${book.compiler.toLowerCase()}, ${book.title.toLowerCase()} urdu pdf online chapters`,
          canonicalPath: getHadithBookPath(book.id),
          ogType: 'book',
          robots: 'index, follow',
          jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
              makeBreadcrumbs([
                { name: 'Home', path: '/' },
                { name: 'Hadith Books', path: '/hadith/books' },
                { name: book.title, path: getHadithBookPath(book.id) },
              ]),
              {
                '@type': 'Book',
                name: book.title,
                alternateName: book.arabicTitle,
                author: { '@type': 'Person', name: book.compiler },
                description: desc,
                inLanguage: book.urdEdition ? ['ar', 'en', 'ur'] : ['ar', 'en'],
                url: getAbsoluteUrl(getHadithBookPath(book.id)),
              },
            ],
          },
        };
      }
    }

    if (state.hadithTab === 'books') {
      return {
        title: `8 Authentic Hadith Books — Arabic, English & Urdu | Al-Hidayah`,
        description:
          'Read Sahih al-Bukhari, Sahih Muslim, Jami at-Tirmidhi, Sunan Abi Dawud, an-Nasai, Ibn Majah, Muwatta Malik & Nawawi 40 chapter by chapter in Arabic, English & Urdu.',
        keywords: 'hadith books online, sahih bukhari, sahih muslim, tirmidhi, abu dawud, nasai, ibn majah, kutub al sittah urdu',
        canonicalPath: '/hadith/books',
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            makeBreadcrumbs([
              { name: 'Home', path: '/' },
              { name: 'Hadith Books', path: '/hadith/books' },
            ]),
            {
              '@type': 'ItemList',
              name: 'Authentic Hadith Books',
              numberOfItems: HADITH_BOOKS.length,
              itemListElement: HADITH_BOOKS.map((b, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: b.title,
                url: getAbsoluteUrl(getHadithBookPath(b.id)),
              })),
            },
          ],
        },
      };
    }

    return {
      title: `${HADITH_PROBLEM_SOLUTIONS.length} Life Problem Solutions from Hadith — English & Urdu | Al-Hidayah`,
      description:
        'Find authentic prophetic solutions from Hadith for anxiety, debt, anger, marriage, parenting, illness, depression, halal rizq, and tawbah in Arabic, English & Urdu.',
      keywords: 'islamic solutions to life problems, hadith solutions anxiety debt anger marriage depression urdu',
      canonicalPath: '/hadith/problems',
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Hadith Problem Solutions', path: '/hadith/problems' },
          ]),
          {
            '@type': 'ItemList',
            name: 'Life Problems Solved by Authentic Hadith',
            numberOfItems: HADITH_PROBLEM_SOLUTIONS.length,
            itemListElement: HADITH_PROBLEM_SOLUTIONS.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: p.title,
              url: getAbsoluteUrl(getHadithProblemPath(p.id)),
            })),
          },
        ],
      },
    };
  }

  // 7. DAILY ESSENTIALS: 99 NAMES, MASNOON DUAS, TASBIH
  if (state.activeView === 'essentials') {
    if (state.essentialsTab === 'names') {
      if (state.nameNumber) {
        const nameObj = NAMES_OF_ALLAH.find((n) => n.number === state.nameNumber);
        if (nameObj) {
          const path = getAllahNamePath(nameObj.number);
          const desc = trimDesc(
            `Name #${nameObj.number} of Allah: ${nameObj.transliteration} (${nameObj.arabic}) — Meaning: "${nameObj.english}" (${nameObj.urdu}). Listen in real Qari recitation.`
          );
          return {
            title: `${nameObj.transliteration} (${nameObj.arabic}) — Name #${nameObj.number} of Allah | Al-Hidayah`,
            description: desc,
            keywords: `${nameObj.transliteration.toLowerCase()}, ${nameObj.arabic}, 99 names of allah, asma ul husna meaning urdu, ${nameObj.english.toLowerCase()}`,
            canonicalPath: path,
            ogType: 'article',
            robots: 'index, follow',
            jsonLd: {
              '@context': 'https://schema.org',
              '@graph': [
                makeBreadcrumbs([
                  { name: 'Home', path: '/' },
                  { name: '99 Names of Allah', path: '/99-names' },
                  { name: `#${nameObj.number} ${nameObj.transliteration}`, path },
                ]),
                {
                  '@type': 'DefinedTerm',
                  name: `${nameObj.transliteration} (${nameObj.arabic})`,
                  description: `${nameObj.english} — ${nameObj.urdu}`,
                  termCode: String(nameObj.number),
                  inDefinedTermSet: getAbsoluteUrl('/99-names'),
                },
              ],
            },
          };
        }
      }

      return {
        title: '99 Names of Allah with Meaning in Urdu — اللہ کے 99 نام | Al-Hidayah',
        description:
          'Read all 99 Names of Allah (Asma ul Husna) with meaning in Urdu and English — اللہ کے 99 نام اردو معنی کے ساتھ — with Arabic calligraphy and Qari MP3 recitation.',
        keywords: '99 names of allah, 99 names of allah with meaning, asma ul husna, 99 names of allah urdu, 99 names of allah mp3, ar rahman ar raheem, 99 names of allah with meaning in urdu, اللہ کے 99 نام اردو معنی کے ساتھ, allah ke 99 naam urdu meaning',
        canonicalPath: '/99-names',
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            makeBreadcrumbs([
              { name: 'Home', path: '/' },
              { name: '99 Names of Allah', path: '/99-names' },
            ]),
            {
              '@type': 'DefinedTermSet',
              name: '99 Names of Allah (Asma-ul-Husna)',
              description: 'All 99 Names of Allah with Arabic text, transliteration, English and Urdu meanings, and synchronized Qari audio.',
              url: getAbsoluteUrl('/99-names'),
              hasDefinedTerm: NAMES_OF_ALLAH.slice(0, 99).map((n) => ({
                '@type': 'DefinedTerm',
                termCode: String(n.number),
                name: `${n.transliteration} (${n.arabic})`,
                description: n.english,
                url: getAbsoluteUrl(getAllahNamePath(n.number)),
              })),
            },
          ],
        },
      };
    }

    if (state.essentialsTab === 'tasbih') {
      return {
        title: 'Digital Tasbih Counter — SubhanAllah, Alhamdulillah & Durood | Al-Hidayah',
        description:
          'Use our distraction-free online Digital Tasbih counter with presets for SubhanAllah, Alhamdulillah, Allahu Akbar, Istighfar & Durood—saved privately on your device.',
        keywords: 'digital tasbih counter online, dhikr counter, subhanallah tasbeeh, islamic zikr tracker',
        canonicalPath: '/tasbih',
        ogType: 'website',
        robots: 'index, follow',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            makeBreadcrumbs([
              { name: 'Home', path: '/' },
              { name: 'Digital Tasbih', path: '/tasbih' },
            ]),
            {
              '@type': 'WebApplication',
              name: 'Digital Tasbih Counter',
              applicationCategory: 'LifestyleApplication',
              operatingSystem: 'All',
              url: getAbsoluteUrl('/tasbih'),
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            },
          ],
        },
      };
    }

    // Masnoon Duas (individual or directory)
    if (state.duaId) {
      const dua = MASNOON_DUAS.find((d) => d.id === state.duaId);
      if (dua) {
        const dPath = getDuaPath(dua.id);
        const desc = trimDesc(
          `Dua ${dua.occasion} (${dua.reference}): "${dua.english}" — Arabic, transliteration, English & Urdu translation.`
        );
        return {
          title: dua.id === 'ayat-ul-kursi' ? 'Ayat ul Kursi with Urdu Translation — Read Online (Surah Al-Baqarah 2:255) | Al-Hidayah' : dua.id === 'dua-qunoot' ? 'Dua Qunoot — Witr Ki Dua with Urdu Translation & Roman | Al-Hidayah' : `Dua ${dua.occasion} — Arabic, English & Urdu (${dua.reference}) | Al-Hidayah`,
          description: desc,
          keywords: `dua ${dua.occasion.toLowerCase()}, masnoon dua ${dua.occasion.toLowerCase()}, ${dua.reference.toLowerCase()}, islamic dua urdu${dua.id === 'dua-qunoot' ? ', dua e qunoot, dua qunoot urdu translation, dua e qunoot roman, witr ki dua, allahumma inna nasta inuka' : dua.id === 'ayat-ul-kursi' ? ', ayat ul kursi, ayatul kursi urdu translation, ayat ul kursi in roman urdu, ayat al kursi read online, آیت الکرسی اردو ترجمہ' : ''}`,
          canonicalPath: dPath,
          ogType: 'article',
          robots: 'index, follow',
          jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
              makeBreadcrumbs([
                { name: 'Home', path: '/' },
                { name: 'Masnoon Duas', path: '/duas' },
                { name: dua.occasion, path: dPath },
              ]),
              {
                '@type': 'Article',
                headline: `Dua ${dua.occasion}`,
                description: desc,
                inLanguage: ['ar', 'en', 'ur'],
                url: getAbsoluteUrl(dPath),
                publisher: makeOrgNode(),
              },
            ],
          },
        };
      }
    }

    return {
      title: `Masnoon Duas — Arabic, Roman, English & Urdu Translation | Al-Hidayah`,
      description:
        'Read authentic daily Masnoon Duas with Hadith & Quran references in Arabic, transliteration, English, and Urdu: waking up, sleeping, travel, healing, debt & forgiveness.',
      keywords: 'masnoon duas, daily islamic duas urdu english, sayyidul istighfar, dua yunus, dua for anxiety healing travel',
      canonicalPath: '/duas',
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Masnoon Duas', path: '/duas' },
          ]),
          {
            '@type': 'ItemList',
            name: 'Authentic Masnoon Duas',
            numberOfItems: MASNOON_DUAS.length,
            itemListElement: MASNOON_DUAS.map((d, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: d.occasion,
              url: getAbsoluteUrl(getDuaPath(d.id)),
            })),
          },
        ],
      },
    };
  }

  // 8. ISLAMIC CALCULATORS
  if (state.activeView === 'calculators') {
    const c = CALCULATOR_SEO[state.calcTab];
    const path = getCalculatorPath(state.calcTab);
    return {
      title: c.title,
      description: trimDesc(c.desc),
      keywords: c.keywords,
      canonicalPath: path,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Islamic Calculators', path: '/calculators/ushr' },
            { name: c.heading, path },
          ]),
          {
            '@type': 'WebApplication',
            name: c.heading,
            applicationCategory: 'FinanceApplication',
            operatingSystem: 'All',
            description: c.desc,
            url: getAbsoluteUrl(path),
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
          {
            '@type': 'FAQPage',
            mainEntity: c.faq.map(([q, a]) => ({
              '@type': 'Question',
              name: q,
              acceptedAnswer: { '@type': 'Answer', text: a },
            })),
          },
        ],
      },
    };
  }

  // 9. PRAYER TIMES & RAK'AH GUIDE
  if (state.activeView === 'prayer') {
    return {
      title: 'Prayer Times Today — Namaz Timings & Salah Rak’ah Chart | Al-Hidayah',
      description:
        'Check accurate Fajr, Dhuhr, Asr, Maghrib & Isha prayer times for any city worldwide, plus the complete Salah Rak’ah chart including Sunnah, Fard, Nafl (Nawafil) & Witr.',
      keywords: 'prayer times today, namaz timings, salah rakah chart with nawafil, fajr dhuhr asr maghrib isha witr rakats',
      canonicalPath: '/prayer-times',
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Prayer Times & Rak’ah Guide', path: '/prayer-times' },
          ]),
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'How many total Rak’ahs are in the 5 daily prayers including Nawafil and Witr?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Fajr has 4 (2 Sunnah, 2 Fard), Dhuhr has 12 (4 Sunnah, 4 Fard, 2 Sunnah, 2 Nafl), Asr has 8 (4 Sunnah Ghair Mu., 4 Fard), Maghrib has 7 (3 Fard, 2 Sunnah, 2 Nafl), and Isha has 17 (4 Sunnah Ghair Mu., 4 Fard, 2 Sunnah, 2 Nafl, 3 Witr, 2 Nafl).',
                },
              },
            ],
          },
        ],
      },
    };
  }

  // 10. CALENDAR / KHATAM PLANNER / WORSHIP TRACKER
  if (state.activeView === 'calendar') {
    const map = {
      calendar: {
        title: 'Hijri & Ramadan Islamic Calendar — Sacred Nights & Dates | Al-Hidayah',
        desc: 'View today’s Hijri date, full Islamic lunar calendar, Ramadan dates, Eid ul-Fitr, Eid ul-Adha, Laylatul Qadr, Ashura, and major Islamic occasions.',
        name: 'Hijri & Ramadan Calendar',
      },
      khatam: {
        title: '30-Day Quran Khatam Planner — Complete Quran in a Month | Al-Hidayah',
        desc: 'Plan and track your 30-day Quran Khatam by Juz (Para), ideal for Ramadan and daily consistency, saved privately on your device.',
        name: '30-Day Quran Khatam Planner',
      },
      tracker: {
        title: 'Daily Worship Tracker — Salah, Azkar & Streak Log | Al-Hidayah',
        desc: 'Log daily 5 prayers, morning & evening Azkar, Tahajjud, Quran pages, and Sadaqah with automatic streaks saved privately on your device.',
        name: 'Daily Worship Tracker',
      },
    };
    const item = map[state.calendarTab];
    const path = getCalendarPath(state.calendarTab);
    return {
      title: item.title,
      description: trimDesc(item.desc),
      keywords: `${item.name.toLowerCase()}, hijri calendar, ramadan khatam planner, muslim prayer habit tracker`,
      canonicalPath: path,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: item.name, path },
          ]),
          {
            '@type': 'WebApplication',
            name: item.name,
            applicationCategory: 'LifestyleApplication',
            operatingSystem: 'All',
            description: item.desc,
            url: getAbsoluteUrl(path),
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
        ],
      },
    };
  }

  // 11. LEARN QURAN ACADEMY
  if (state.activeView === 'learn') {
    const l = LEARN_SEO[state.learnTab];
    const path = getLearnPath(state.learnTab);
    return {
      title: l.title,
      description: trimDesc(l.desc),
      keywords: l.keywords,
      canonicalPath: path,
      ogType: 'article',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Learn Quran Academy', path: '/learn/qaida' },
            { name: l.heading, path },
          ]),
          {
            '@type': 'Course',
            name: l.heading,
            description: l.desc,
            provider: makeOrgNode(),
            isAccessibleForFree: true,
          },
        ],
      },
    };
  }

  // 12. AUDIO HUB
  if (state.activeView === 'audio') {
    return {
      title: 'Quran MP3 — Listen to All 114 Surahs Online (8 Qaris) | Al-Hidayah',
      description:
        'Stream full Surah MP3 recitations of all 114 Surahs by Mishary Alafasy, Abdul Basit, Sudais, Shuraim, Husary, Minshawi, Maher Al-Muaiqly, and Saad Al-Ghamdi.',
      keywords: 'quran mp3 download, qari mishary alafasy, abdul basit, sudais, complete 114 surah audio',
      canonicalPath: '/audio',
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Quran Audio Hub', path: '/audio' },
          ]),
          {
            '@type': 'CollectionPage',
            name: 'Holy Quran MP3 Audio Hub',
            description: 'Stream all 114 Surahs recited by 8 renowned Qaris.',
            url: getAbsoluteUrl('/audio'),
          },
        ],
      },
    };
  }

  // 13. LEGAL, TRUST & CONTACT PAGES (AdSense Compliance)
  if (state.activeView === 'legal') {
    const legalMeta: Record<
      RouteState['legalPage'],
      { title: string; desc: string; name: string; type: string; keywords: string }
    > = {
      about: {
        title: 'About Us — Mission & Authentic Sources | Al-Hidayah',
        desc: 'Learn about Al-Hidayah, our editorial standards, and the verified Quran, Hadith, audio, and prayer-time sources powering this free Islamic sanctuary.',
        name: 'About Us',
        type: 'AboutPage',
        keywords: 'about al-hidayah, islamic platform, verified quran hadith sources',
      },
      contact: {
        title: 'Contact Us — Feedback, Corrections & Support | Al-Hidayah',
        desc: 'Contact Al-Hidayah for Quran or Hadith corrections, technical help, privacy requests, DMCA notices, or general feedback at nmsukhera786@gmail.com.',
        name: 'Contact Us',
        type: 'ContactPage',
        keywords: 'contact al-hidayah, report quran typo, islamic website support',
      },
      privacy: {
        title: 'Privacy Policy — Cookies, Google AdSense & Data Rights | Al-Hidayah',
        desc: 'Read Al-Hidayah’s Privacy Policy covering local-first device storage, optional geolocation, Google AdSense cookies, GDPR, UK GDPR, CCPA, and COPPA rights.',
        name: 'Privacy Policy',
        type: 'WebPage',
        keywords: 'privacy policy, google adsense cookies, gdpr, ccpa, al-hidayah privacy',
      },
      terms: {
        title: 'Terms of Service — Acceptable Use & Attribution | Al-Hidayah',
        desc: 'Review Al-Hidayah’s Terms of Service covering educational use, external audio streams, intellectual property, advertising, and limitation of liability.',
        name: 'Terms of Service',
        type: 'WebPage',
        keywords: 'terms of service, al-hidayah terms, islamic website terms',
      },
      disclaimer: {
        title: 'Disclaimer — Religious, Calculator & Prayer Notice | Al-Hidayah',
        desc: 'Read our religious, fiqh, Zakat/Ushr/Mirath calculator, prayer timing, and wellness disclaimer before relying on educational references.',
        name: 'Disclaimer',
        type: 'WebPage',
        keywords: 'islamic disclaimer, zakat calculator disclaimer, fiqh educational notice',
      },
      cookies: {
        title: 'Cookie & Local Storage Policy | Al-Hidayah',
        desc: 'Understand how Al-Hidayah uses essential local storage for bookmarks and Tasbih, plus consent-based advertising cookies from Google AdSense.',
        name: 'Cookie Policy',
        type: 'WebPage',
        keywords: 'cookie policy, local storage, adsense consent preferences',
      },
      dmca: {
        title: 'Editorial Sources & Copyright / DMCA Notice | Al-Hidayah',
        desc: 'Full source attribution for Quran, Hadith, audio, and prayer-time APIs plus instructions for copyright and DMCA takedown requests.',
        name: 'Editorial & DMCA',
        type: 'WebPage',
        keywords: 'dmca notice, copyright policy, quran hadith api attribution',
      },
    };
    const meta = legalMeta[state.legalPage];
    const path = getLegalPath(state.legalPage);
    return {
      title: meta.title,
      description: trimDesc(meta.desc),
      keywords: meta.keywords,
      canonicalPath: path,
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          makeBreadcrumbs([
            { name: 'Home', path: '/' },
            { name: meta.name, path },
          ]),
          {
            '@type': meta.type,
            name: meta.name,
            description: meta.desc,
            url: getAbsoluteUrl(path),
            isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: getAbsoluteUrl('/') },
            ...(state.legalPage === 'contact'
              ? {
                  mainEntity: {
                    '@type': 'Organization',
                    name: SITE_NAME,
                    email: 'nmsukhera786@gmail.com',
                    url: getAbsoluteUrl('/'),
                  },
                }
              : {}),
          },
        ],
      },
    };
  }

  // 14. BOOKMARKS (private local user state => noindex)
  return {
    title: 'My Bookmarks & Reading Progress | Al-Hidayah',
    description: 'View your privately saved Quran bookmarks, last-read position, and completed Surahs stored on your device.',
    keywords: 'quran bookmarks, reading progress',
    canonicalPath: '/bookmarks',
    ogType: 'website',
    robots: 'noindex, follow',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        makeBreadcrumbs([
          { name: 'Home', path: '/' },
          { name: 'Bookmarks', path: '/bookmarks' },
        ]),
      ],
    },
  };
}

function setMetaByName(name: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('name', name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setMetaByProperty(property: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute('property', property);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setJsonLd(data: Record<string, unknown>) {
  let el = document.getElementById('alhidayah-jsonld') as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.id = 'alhidayah-jsonld';
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export function applySeoPayload(payload: SeoPayload): void {
  if (typeof document === 'undefined') return;
  const canonicalUrl = getAbsoluteUrl(payload.canonicalPath);
  const ogImageUrl = getAbsoluteUrl(OG_IMAGE_PATH);

  document.title = payload.title;
  setMetaByName('description', payload.description);
  setMetaByName('keywords', payload.keywords);
  setMetaByName('robots', payload.robots);

  setCanonicalLink(canonicalUrl);

  setMetaByProperty('og:type', payload.ogType);
  setMetaByProperty('og:site_name', SITE_NAME);
  setMetaByProperty('og:title', payload.title);
  setMetaByProperty('og:description', payload.description);
  setMetaByProperty('og:url', canonicalUrl);
  setMetaByProperty('og:image', ogImageUrl);
  setMetaByProperty('og:locale', 'en_US');

  setMetaByName('twitter:card', 'summary_large_image');
  setMetaByName('twitter:title', payload.title);
  setMetaByName('twitter:description', payload.description);
  setMetaByName('twitter:image', ogImageUrl);

  setJsonLd(payload.jsonLd);
}
