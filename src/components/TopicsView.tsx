import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  Link2,
  Loader2,
  Pause,
  Play,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  AyahData,
  BookmarkItem,
  IslamicTopic,
  ReaderSettings,
  TopicCategoryId,
} from '../types';
import { ISLAMIC_TOPICS, TOPIC_CATEGORIES } from '../data/islamicTopics';
import { fetchTopicVerses } from '../services/quranApi';
import { copyPermalink, getTopicPath } from '../seo/routes';

interface TopicsViewProps {
  settings: ReaderSettings;
  bookmarks: BookmarkItem[];
  activeGlobalAyah: number | null;
  isAudioPlaying: boolean;
  initialTopicId?: string | null;
  onTopicChange?: (topicId: string | null) => void;
  onPlayAyah: (ayah: AyahData, playlist?: AyahData[]) => void;
  onToggleBookmark: (ayah: AyahData) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
}

export function TopicsView({
  settings,
  bookmarks,
  activeGlobalAyah,
  isAudioPlaying,
  initialTopicId = null,
  onTopicChange,
  onPlayAyah,
  onToggleBookmark,
  onOpenSurah,
}: TopicsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<TopicCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTopic, setActiveTopic] = useState<IslamicTopic | null>(() =>
    initialTopicId ? ISLAMIC_TOPICS.find((t) => t.id === initialTopicId) || null : null
  );
  const [topicVerses, setTopicVerses] = useState<AyahData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (initialTopicId) {
      setActiveTopic(ISLAMIC_TOPICS.find((t) => t.id === initialTopicId) || null);
    } else {
      setActiveTopic(null);
      setTopicVerses([]);
    }
  }, [initialTopicId]);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ISLAMIC_TOPICS.filter((topic) => {
      if (selectedCategory !== 'all' && topic.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.summary.toLowerCase().includes(q) ||
        topic.arabicTitle.includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    if (!activeTopic) return;
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchTopicVerses(activeTopic.references, settings.englishEdition, settings.urduEdition)
      .then((verses) => {
        if (!mounted) return;
        setTopicVerses(verses);
        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Unable to load topic verses.');
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeTopic, settings.englishEdition, settings.urduEdition]);

  const handleCopy = async (ayah: AyahData) => {
    const text = `${ayah.arabic}\n\n${ayah.englishTranslation || ''}${
      ayah.urduTranslation ? `\n\n${ayah.urduTranslation}` : ''
    }\n— Surah ${ayah.surahEnglishName} (${ayah.surahNumber}:${ayah.numberInSurah})`;
    try {
      await navigator.clipboard.writeText(text);
      const id = `${ayah.surahNumber}:${ayah.numberInSurah}`;
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  if (activeTopic) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveTopic(null);
              setTopicVerses([]);
              onTopicChange?.(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#14532D] dark:text-[#A3A096] dark:hover:text-[#34D399] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Islamic Topics
          </button>
          <button
            type="button"
            onClick={async () => {
              const ok = await copyPermalink(getTopicPath(activeTopic.id));
              if (ok) {
                setCopiedLink(true);
                setTimeout(() => setCopiedLink(false), 1800);
              }
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4DFD5] bg-white px-2.5 text-xs font-medium text-[#57534E] hover:border-[#14532D]/40 hover:text-[#14532D] dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#A3A096] cursor-pointer"
          >
            {copiedLink ? (
              <Check className="h-3.5 w-3.5 text-[#14532D] dark:text-[#34D399]" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
            {copiedLink ? 'Link Copied' : 'Share Topic'}
          </button>
        </div>

        <header className="mt-6 border-b border-[#E4DFD5] pb-6 dark:border-[#252D28]">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              {activeTopic.title}
            </h1>
            <span className="font-arabic text-3xl text-[#14532D] dark:text-[#34D399]">
              {activeTopic.arabicTitle}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#57534E] dark:text-[#A3A096]">
            {activeTopic.summary}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#57534E] dark:text-[#A3A096]">
            <span className="tabular-nums">{activeTopic.references.length} Quranic references</span>
            {topicVerses.length > 0 && (() => {
              const activeTopicVerse = activeGlobalAyah
                ? topicVerses.find((v) => v.number === activeGlobalAyah) ?? null
                : null;
              const isPlayingTopic = Boolean(activeTopicVerse && isAudioPlaying);
              return (
                <button
                  type="button"
                  onClick={() => onPlayAyah(activeTopicVerse || topicVerses[0], topicVerses)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#14532D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
                >
                  {isPlayingTopic ? (
                    <Pause className="h-3 w-3 fill-current" />
                  ) : (
                    <Play className="h-3 w-3 fill-current" />
                  )}
                  {isPlayingTopic
                    ? 'Pause Verses'
                    : activeTopicVerse
                      ? 'Resume Verses'
                      : 'Play All Verses'}
                </button>
              );
            })()}
          </div>
        </header>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#57534E] dark:text-[#A3A096]">
            <Loader2 className="h-5 w-5 animate-spin" />
            Fetching authentic verses from the Quran...
          </div>
        )}

        {error && !loading && (
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="divide-y divide-[#E4DFD5] dark:divide-[#252D28]">
            {topicVerses.map((ayah) => {
              const id = `${ayah.surahNumber}:${ayah.numberInSurah}`;
              const isBookmarked = bookmarks.some((b) => b.id === id);
              const isPlayingThis = activeGlobalAyah === ayah.number && isAudioPlaying;

              return (
                <article
                  key={id}
                  className={`py-8 transition-colors ${
                    activeGlobalAyah === ayah.number
                      ? 'rounded-lg bg-[#14532D]/[0.04] px-4 -mx-4 dark:bg-[#34D399]/[0.06]'
                      : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#14532D] dark:text-[#34D399] tabular-nums">
                      Surah {ayah.surahEnglishName} ({ayah.surahNumber}:{ayah.numberInSurah})
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onPlayAyah(ayah, topicVerses)}
                        aria-label={`Play ${id}`}
                        className="inline-flex h-8 items-center gap-1 rounded px-2 text-xs text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#14532D] dark:text-[#A3A096] dark:hover:bg-[#1E2521] dark:hover:text-[#34D399] cursor-pointer"
                      >
                        {isPlayingThis ? (
                          <Pause className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" />
                        )}
                        {isPlayingThis ? 'Pause' : 'Listen'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleBookmark(ayah)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark verse'}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded cursor-pointer ${
                          isBookmarked
                            ? 'text-[#14532D] dark:text-[#34D399]'
                            : 'text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#A3A096] dark:hover:bg-[#1E2521]'
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(ayah)}
                        aria-label="Copy verse"
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#A3A096] dark:hover:bg-[#1E2521] cursor-pointer"
                      >
                        {copiedId === id ? (
                          <Check className="h-4 w-4 text-[#14532D] dark:text-[#34D399]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenSurah(ayah.surahNumber, ayah.numberInSurah)}
                        className="inline-flex h-8 items-center gap-1 rounded px-2 text-xs text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:bg-[#1E2521] dark:hover:text-[#F0ECE3] cursor-pointer"
                      >
                        Full Surah
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {settings.showArabic && (
                    <p
                      className="mt-5 font-arabic text-right text-[#1C1917] dark:text-[#F0ECE3]"
                      style={{ fontSize: `${settings.arabicFontSize}px` }}
                    >
                      {ayah.arabic}
                    </p>
                  )}

                  {settings.showEnglish && ayah.englishTranslation && (
                    <p
                      className="mt-4 leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]"
                      style={{ fontSize: `${settings.translationFontSize}px` }}
                    >
                      {ayah.englishTranslation}
                    </p>
                  )}

                  {settings.showUrdu && ayah.urduTranslation && (
                    <p className="mt-4 font-urdu text-right text-lg text-[#44403C] dark:text-[#C7C2B7]">
                      {ayah.urduTranslation}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header with Paired Architectural Imagery */}
      <div className="grid grid-cols-1 items-stretch gap-8 border-b border-[#E4DFD5] pb-10 dark:border-[#252D28] lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-medium tracking-wider text-[#57534E] dark:text-[#A3A096]">
            Thematic Quran Index · {ISLAMIC_TOPICS.length} Curated Subjects
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F0ECE3] sm:text-5xl text-balance">
            Explore the Quran by Islamic Topic
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#57534E] dark:text-[#A3A096]">
            Organized in the spirit of topical Quran study—discover authentic verses covering faith,
            daily worship, ethics, family life, supplications, stories of the Prophets, and justice.
          </p>

          <div className="relative mt-6 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics (e.g. Patience, Parents, Dua, Rizq)..."
              className="h-10 w-full rounded-md border border-[#E4DFD5] bg-white pl-10 pr-4 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#14532D] focus:outline-none dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:col-span-6">
          <button
            type="button"
            onClick={() => setSelectedCategory('worship')}
            className="group relative h-52 overflow-hidden rounded-lg bg-[#27312B] text-left lg:h-full cursor-pointer"
          >
            <img
              src="/src/assets/images/topic_worship_arch_1797767941079.jpg"
              alt="Symmetrical stone mosque arches overlooking a tranquil courtyard"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <p className="text-xs text-white/80">Category</p>
              <p className="font-display text-xl font-semibold text-white">Worship & Pillars</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedCategory('duas')}
            className="group relative h-52 overflow-hidden rounded-lg bg-[#2B241E] text-left lg:h-full cursor-pointer"
          >
            <img
              src="/src/assets/images/topic_knowledge_manuscript_1797767939743.jpg"
              alt="Open aged cotton paper manuscript sheets and brass compass on walnut desk"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <p className="text-xs text-white/80">Category</p>
              <p className="font-display text-xl font-semibold text-white">Duas & Knowledge</p>
            </div>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-2">
        {TOPIC_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E]'
                  : 'bg-[#EBE6DF] text-[#57534E] hover:text-[#1C1917] dark:bg-[#1B221E] dark:text-[#A3A096] dark:hover:text-[#F0ECE3]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Topics Grid */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((topic) => {
          const categoryLabel =
            TOPIC_CATEGORIES.find((c) => c.id === topic.category)?.label ?? topic.category;
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => {
                setActiveTopic(topic);
                onTopicChange?.(topic.id);
              }}
              className="group flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-6 text-left transition-colors hover:border-[#14532D]/45 dark:border-[#252D28] dark:bg-[#161C18] dark:hover:border-[#34D399]/45 cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                    {categoryLabel}
                  </span>
                  <span className="font-arabic text-xl text-[#14532D] dark:text-[#34D399] leading-none">
                    {topic.arabicTitle}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F0ECE3] dark:group-hover:text-[#34D399]">
                  {topic.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#57534E] dark:text-[#A3A096]">
                  {topic.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E4DFD5]/70 pt-3.5 text-xs dark:border-[#252D28]">
                <span className="text-[#57534E] dark:text-[#A3A096] tabular-nums">
                  {topic.references.length} Ayahs
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#14532D] dark:text-[#34D399]">
                  Read Verses
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {filteredTopics.length === 0 && (
        <div className="mt-8 rounded-lg border border-[#E4DFD5] bg-white p-10 text-center dark:border-[#252D28] dark:bg-[#161C18]">
          <p className="text-sm text-[#57534E] dark:text-[#A3A096]">
            No topics matched “{searchQuery}”.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="mt-3 text-xs font-semibold text-[#14532D] hover:underline dark:text-[#34D399] cursor-pointer"
          >
            Show all topics
          </button>
        </div>
      )}
    </section>
  );
}
