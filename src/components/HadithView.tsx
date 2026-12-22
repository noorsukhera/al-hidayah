import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Link2,
  Loader2,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  HADITH_BOOKS,
  HADITH_PROBLEM_SOLUTIONS,
  HadithBookMeta,
  HadithEntry,
  HadithProblemSolution,
  HadithSectionMeta,
} from '../data/hadithData';
import { fetchHadithBookSections, fetchHadithChapter } from '../services/hadithApi';
import {
  copyPermalink,
  getHadithBookPath,
  getHadithChapterPath,
  getHadithItemPath,
  getHadithProblemPath,
} from '../seo/routes';
import type { DynamicSeoContext } from '../seo/seoManager';

type HadithTab = 'solutions' | 'books';

const PROBLEM_CATEGORIES = [
  'All',
  'Heart & Mind',
  'Relationships',
  'Provision & Work',
  'Worship & Habits',
  'Protection & Tawbah',
] as const;

interface HadithViewProps {
  initialTab?: HadithTab;
  initialProblemId?: string | null;
  initialBookId?: string | null;
  initialSectionNumber?: string | null;
  initialHadithNumber?: number | null;
  onTabChange?: (tab: HadithTab) => void;
  onSelectProblem?: (problemId: string | null) => void;
  onSelectBook?: (bookId: string | null) => void;
  onSelectSection?: (bookId: string, sectionNumber: string | null) => void;
  onSelectHadith?: (bookId: string, sectionNumber: string | null, hadithNumber: number | null) => void;
  onSeoContextChange?: (ctx: DynamicSeoContext) => void;
}

export function HadithView({
  initialTab = 'solutions',
  initialProblemId = null,
  initialBookId = null,
  initialSectionNumber = null,
  initialHadithNumber = null,
  onTabChange,
  onSelectProblem,
  onSelectBook,
  onSelectSection,
  onSelectHadith,
  onSeoContextChange,
}: HadithViewProps) {
  const [activeTab, setActiveTab] = useState<HadithTab>(initialTab);
  const [problemCategory, setProblemCategory] =
    useState<(typeof PROBLEM_CATEGORIES)[number]>('All');
  const [problemQuery, setProblemQuery] = useState('');
  const [selectedProblem, setSelectedProblem] = useState<HadithProblemSolution | null>(() =>
    initialProblemId
      ? HADITH_PROBLEM_SOLUTIONS.find((p) => p.id === initialProblemId) || null
      : null
  );

  // Language toggles shared across Solutions and Book Chapters
  const [showArabic, setShowArabic] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showUrdu, setShowUrdu] = useState(true);

  // Book-by-book browser state
  const [selectedBook, setSelectedBook] = useState<HadithBookMeta | null>(() =>
    initialBookId ? HADITH_BOOKS.find((b) => b.id === initialBookId) || null : null
  );
  const [sections, setSections] = useState<HadithSectionMeta[]>([]);
  const [loadingSections, setLoadingSections] = useState(false);
  const [sectionError, setSectionError] = useState<string | null>(null);
  const [chapterQuery, setChapterQuery] = useState('');

  const [selectedSection, setSelectedSection] = useState<HadithSectionMeta | null>(null);
  const [highlightedHadith, setHighlightedHadith] = useState<number | null>(initialHadithNumber);
  const [hadiths, setHadiths] = useState<HadithEntry[]>([]);
  const [loadingHadiths, setLoadingHadiths] = useState(false);
  const [hadithError, setHadithError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  // Sync external URL navigation (popstate / QuickFinder / direct links)
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialProblemId) {
      setSelectedProblem(
        HADITH_PROBLEM_SOLUTIONS.find((p) => p.id === initialProblemId) || null
      );
    } else if (initialTab === 'solutions') {
      setSelectedProblem(null);
    }
  }, [initialProblemId, initialTab]);

  useEffect(() => {
    const nextBook = initialBookId
      ? HADITH_BOOKS.find((b) => b.id === initialBookId) || null
      : null;
    if (nextBook?.id !== selectedBook?.id) {
      setSelectedBook(nextBook);
      setSelectedSection(null);
      setHadiths([]);
    }
  }, [initialBookId]);

  useEffect(() => {
    setHighlightedHadith(initialHadithNumber ?? null);
  }, [initialHadithNumber]);

  const handleCopyLink = async (id: string, path: string) => {
    const ok = await copyPermalink(path);
    if (ok) {
      setCopiedLinkId(id);
      setTimeout(() => setCopiedLinkId(null), 1800);
    }
  };

  const filteredProblems = useMemo(() => {
    const q = problemQuery.trim().toLowerCase();
    return HADITH_PROBLEM_SOLUTIONS.filter((item) => {
      if (problemCategory !== 'All' && item.category !== problemCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.arabicLabel.includes(q) ||
        item.urduTitle.includes(q)
      );
    });
  }, [problemCategory, problemQuery]);

  const filteredSections = useMemo(() => {
    const q = chapterQuery.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter((sec) => sec.name.toLowerCase().includes(q) || sec.number === q);
  }, [sections, chapterQuery]);

  useEffect(() => {
    if (!selectedBook) return;
    let mounted = true;
    setLoadingSections(true);
    setSectionError(null);
    setSelectedSection(null);
    setHadiths([]);

    fetchHadithBookSections(selectedBook)
      .then((list) => {
        if (!mounted) return;
        setSections(list);
        setLoadingSections(false);

        // Auto-select chapter from URL (/hadith/book/:id/chapter/:sec or /hadith/:num)
        if (initialSectionNumber) {
          const found = list.find((s) => s.number === initialSectionNumber);
          if (found) {
            setSelectedSection(found);
            onSeoContextChange?.({ chapterTitle: found.name, hadithSectionNumber: found.number });
            return;
          }
        }
        if (initialHadithNumber && initialHadithNumber > 0) {
          const matched = list.find(
            (s) =>
              s.hadithFirst !== undefined &&
              s.hadithLast !== undefined &&
              initialHadithNumber >= s.hadithFirst &&
              initialHadithNumber <= s.hadithLast
          ) || list[0];
          if (matched) {
            setSelectedSection(matched);
            onSeoContextChange?.({ chapterTitle: matched.name, hadithSectionNumber: matched.number });
          }
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setSectionError(err instanceof Error ? err.message : 'Unable to load book chapters.');
        setLoadingSections(false);
      });

    return () => {
      mounted = false;
    };
  }, [selectedBook, initialSectionNumber, initialHadithNumber]);

  // If sections are already loaded and URL changes chapter/hadith
  useEffect(() => {
    if (!selectedBook || sections.length === 0) return;
    if (initialSectionNumber && selectedSection?.number !== initialSectionNumber) {
      const found = sections.find((s) => s.number === initialSectionNumber);
      if (found) {
        setSelectedSection(found);
        onSeoContextChange?.({ chapterTitle: found.name, hadithSectionNumber: found.number });
      }
    } else if (!initialSectionNumber && !initialHadithNumber && selectedSection) {
      setSelectedSection(null);
      setHadiths([]);
    }
  }, [initialSectionNumber, initialHadithNumber, sections, selectedBook]);

  useEffect(() => {
    if (!selectedBook || !selectedSection) return;
    let mounted = true;
    setLoadingHadiths(true);
    setHadithError(null);

    fetchHadithChapter(selectedBook, selectedSection.number)
      .then((entries) => {
        if (!mounted) return;
        setHadiths(entries);
        setLoadingHadiths(false);
        const hTarget = highlightedHadith
          ? entries.find((e) => e.hadithNumber === highlightedHadith)
          : null;
        onSeoContextChange?.({
          chapterTitle: selectedSection.name,
          hadithSectionNumber: selectedSection.number,
          hadithSnippet: hTarget?.englishText || entries[0]?.englishText?.slice(0, 140),
        });
        if (highlightedHadith) {
          setTimeout(() => {
            document
              .getElementById(`hadith-${selectedBook.id}-${highlightedHadith}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 150);
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setHadithError(
          err instanceof Error ? err.message : 'Unable to load Hadiths for this chapter.'
        );
        setLoadingHadiths(false);
      });

    return () => {
      mounted = false;
    };
  }, [selectedBook, selectedSection]);

  const handleCopy = async (
    id: string,
    arabic: string,
    english: string,
    urdu: string,
    refLabel: string
  ) => {
    const text = [arabic, english, urdu, `— ${refLabel}`].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures cleanly
    }
  };

  const renderLanguageToggles = () => (
    <div className="flex items-center gap-1.5">
      {(
        [
          ['Arabic', showArabic, () => setShowArabic((v) => !v)],
          ['English', showEnglish, () => setShowEnglish((v) => !v)],
          ['Urdu', showUrdu, () => setShowUrdu((v) => !v)],
        ] as const
      ).map(([label, active, toggle]) => (
        <button
          key={label}
          type="button"
          onClick={toggle}
          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            active
              ? 'bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E]'
              : 'bg-[#EBE6DF] text-[#57534E] dark:bg-[#1B221E] dark:text-[#A3A096]'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  // Detail View: Specific Problem Solution (Arabic + English + Urdu)
  if (activeTab === 'solutions' && selectedProblem) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedProblem(null);
              onSelectProblem?.(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#14532D] dark:text-[#A3A096] dark:hover:text-[#34D399] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Problem Solutions
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopyLink(`prob-${selectedProblem.id}`, getHadithProblemPath(selectedProblem.id))}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4DFD5] bg-white px-2.5 text-xs font-medium text-[#57534E] hover:border-[#14532D]/40 hover:text-[#14532D] dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#A3A096] cursor-pointer"
            >
              {copiedLinkId === `prob-${selectedProblem.id}` ? (
                <Check className="h-3.5 w-3.5 text-[#14532D] dark:text-[#34D399]" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
              {copiedLinkId === `prob-${selectedProblem.id}` ? 'Link Copied' : 'Share'}
            </button>
            {renderLanguageToggles()}
          </div>
        </div>

        <header className="mt-6 border-b border-[#E4DFD5] pb-6 dark:border-[#252D28]">
          <p className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
            {selectedProblem.category} · Prophetic Guidance
          </p>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              {selectedProblem.title}
            </h1>
            <span className="font-arabic text-3xl text-[#14532D] dark:text-[#34D399]">
              {selectedProblem.arabicLabel}
            </span>
          </div>
          <p className="mt-2 font-urdu text-right text-xl text-[#44403C] dark:text-[#C7C2B7]">
            {selectedProblem.urduTitle}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#57534E] dark:text-[#A3A096]">
            {selectedProblem.summary}
          </p>
        </header>

        {/* Practical Steps */}
        <div className="mt-8 rounded-lg border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18]">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
            Practical Steps from the Sunnah
          </h2>
          <ol className="mt-4 space-y-3">
            {selectedProblem.practicalSteps.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#14532D]/10 text-xs font-semibold text-[#14532D] dark:bg-[#34D399]/15 dark:text-[#34D399] tabular-nums">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Authentic Hadith Evidence with Urdu */}
        <div className="mt-8 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
            Authentic Hadiths (Arabic, English & Urdu)
          </h2>
          {selectedProblem.hadiths.map((h, i) => {
            const copyKey = `${selectedProblem.id}-${i}`;
            return (
              <article
                key={copyKey}
                className="rounded-lg border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18]"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-[#14532D] dark:text-[#34D399]">
                    {h.reference} · {h.grade}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(copyKey, h.arabic, h.english, h.urdu, h.reference)}
                    aria-label="Copy Hadith"
                    className="inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#A3A096] dark:hover:bg-[#1F2722] cursor-pointer"
                  >
                    {copiedId === copyKey ? (
                      <Check className="h-4 w-4 text-[#14532D] dark:text-[#34D399]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {showArabic && (
                  <p className="mt-4 font-arabic text-right text-2xl leading-[2.2] text-[#1C1917] dark:text-[#F0ECE3]">
                    {h.arabic}
                  </p>
                )}

                {showEnglish && (
                  <p className="mt-4 text-sm leading-relaxed text-[#2D2926] dark:text-[#E2DDD3]">
                    “{h.english}”
                  </p>
                )}

                {showUrdu && h.urdu && (
                  <p className="mt-4 font-urdu text-right text-xl leading-[2.4] text-[#44403C] dark:text-[#CAC5BA]">
                    {h.urdu}
                  </p>
                )}

                <p className="mt-4 border-t border-[#E4DFD5]/70 pt-3 text-xs text-[#57534E] dark:border-[#252D28] dark:text-[#A3A096]">
                  Key lesson: {h.takeaway}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  // Detail View: Specific Chapter inside a Hadith Book (Arabic + English + Urdu)
  if (activeTab === 'books' && selectedBook && selectedSection) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedSection(null);
              setHighlightedHadith(null);
              setHadiths([]);
              onSelectSection?.(selectedBook.id, null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#14532D] dark:text-[#A3A096] dark:hover:text-[#34D399] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {selectedBook.title} Chapters
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                handleCopyLink(
                  `ch-${selectedBook.id}-${selectedSection.number}`,
                  getHadithChapterPath(selectedBook.id, selectedSection.number)
                )
              }
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4DFD5] bg-white px-2.5 text-xs font-medium text-[#57534E] hover:border-[#14532D]/40 hover:text-[#14532D] dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#A3A096] cursor-pointer"
            >
              {copiedLinkId === `ch-${selectedBook.id}-${selectedSection.number}` ? (
                <Check className="h-3.5 w-3.5 text-[#14532D] dark:text-[#34D399]" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
              {copiedLinkId === `ch-${selectedBook.id}-${selectedSection.number}` ? 'Copied' : 'Copy Link'}
            </button>
            {renderLanguageToggles()}
          </div>
        </div>

        <header className="mt-6 border-b border-[#E4DFD5] pb-6 dark:border-[#252D28]">
          <p className="text-xs font-medium text-[#57534E] dark:text-[#A3A096] tabular-nums">
            {selectedBook.title} · Chapter {selectedSection.number}
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
            {selectedSection.name}
          </h1>
          <p className="mt-1 font-arabic text-2xl text-[#14532D] dark:text-[#34D399]">
            {selectedBook.arabicTitle}
          </p>
        </header>

        {loadingHadiths && (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-[#57534E] dark:text-[#A3A096]">
            <Loader2 className="h-5 w-5 animate-spin text-[#14532D] dark:text-[#34D399]" />
            Loading Arabic, English & Urdu Hadiths from {selectedBook.title}...
          </div>
        )}

        {hadithError && !loadingHadiths && (
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {hadithError}
          </div>
        )}

        {!loadingHadiths && !hadithError && (
          <div className="divide-y divide-[#E4DFD5] dark:divide-[#252D28]">
            {hadiths.slice(0, 80).map((h) => {
              const id = `${selectedBook.id}-${h.hadithNumber}`;
              const gradeText =
                h.grades && h.grades.length > 0 ? h.grades[0].grade : undefined;
              const isHighlighted = highlightedHadith === h.hadithNumber;
              return (
                <article
                  key={id}
                  id={`hadith-${selectedBook.id}-${h.hadithNumber}`}
                  className={`py-8 transition-colors ${
                    isHighlighted
                      ? 'rounded-lg bg-[#14532D]/[0.05] px-4 -mx-4 dark:bg-[#34D399]/[0.07]'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setHighlightedHadith(h.hadithNumber);
                        onSeoContextChange?.({
                          chapterTitle: selectedSection.name,
                          hadithSectionNumber: selectedSection.number,
                          hadithSnippet: h.englishText?.slice(0, 140),
                        });
                        onSelectHadith?.(selectedBook.id, selectedSection.number, h.hadithNumber);
                      }}
                      title="Open direct SEO link for this Hadith"
                      className="text-xs font-semibold text-[#14532D] hover:underline dark:text-[#34D399] tabular-nums cursor-pointer text-left"
                    >
                      {selectedBook.title} · Hadith #{h.hadithNumber}
                      {gradeText ? ` · ${gradeText}` : ''}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyLink(
                            `hl-${id}`,
                            getHadithItemPath(selectedBook.id, h.hadithNumber)
                          )
                        }
                        aria-label={`Copy link to ${selectedBook.title} Hadith ${h.hadithNumber}`}
                        title="Copy direct link"
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#A3A096] dark:hover:bg-[#1E2521] cursor-pointer"
                      >
                        {copiedLinkId === `hl-${id}` ? (
                          <Check className="h-4 w-4 text-[#14532D] dark:text-[#34D399]" />
                        ) : (
                          <Link2 className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            id,
                            h.arabicText,
                            h.englishText,
                            h.urduText,
                            `${selectedBook.title} ${h.hadithNumber}`
                          )
                        }
                        aria-label="Copy Hadith"
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-[#EBE6DF] dark:text-[#A3A096] dark:hover:bg-[#1E2521] cursor-pointer"
                      >
                        {copiedId === id ? (
                          <Check className="h-4 w-4 text-[#14532D] dark:text-[#34D399]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {showArabic && h.arabicText && (
                    <p className="mt-4 font-arabic text-right text-2xl leading-[2.2] text-[#1C1917] dark:text-[#F0ECE3]">
                      {h.arabicText}
                    </p>
                  )}

                  {showEnglish && h.englishText && (
                    <p className="mt-4 text-sm leading-relaxed text-[#2D2926] dark:text-[#E2DDD3]">
                      {h.englishText}
                    </p>
                  )}

                  {showUrdu && h.urduText && (
                    <p className="mt-4 font-urdu text-right text-xl leading-[2.4] text-[#44403C] dark:text-[#CAC5BA]">
                      {h.urduText}
                    </p>
                  )}
                </article>
              );
            })}
            {hadiths.length > 80 && (
              <p className="py-6 text-center text-xs text-[#57534E] dark:text-[#A3A096]">
                Showing first 80 narrations in this chapter for fast reading ({hadiths.length} total).
              </p>
            )}
          </div>
        )}
      </section>
    );
  }

  // Detail View: Chapters list inside a selected Hadith Book
  if (activeTab === 'books' && selectedBook) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedBook(null);
              setSections([]);
              setChapterQuery('');
              onSelectBook?.(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#14532D] dark:text-[#A3A096] dark:hover:text-[#34D399] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            All Hadith Books
          </button>
          <button
            type="button"
            onClick={() =>
              handleCopyLink(`bk-${selectedBook.id}`, getHadithBookPath(selectedBook.id))
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4DFD5] bg-white px-2.5 text-xs font-medium text-[#57534E] hover:border-[#14532D]/40 hover:text-[#14532D] dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#A3A096] cursor-pointer"
          >
            {copiedLinkId === `bk-${selectedBook.id}` ? (
              <Check className="h-3.5 w-3.5 text-[#14532D] dark:text-[#34D399]" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
            {copiedLinkId === `bk-${selectedBook.id}` ? 'Link Copied' : 'Share Book'}
          </button>
        </div>

        <header className="mt-6 flex flex-col gap-4 border-b border-[#E4DFD5] pb-6 dark:border-[#252D28] sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
              {selectedBook.compiler} · {selectedBook.era} · ~{selectedBook.approxHadiths} Hadiths
              {selectedBook.urdEdition ? ' · Arabic, English & Urdu' : ' · Arabic & English'}
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              {selectedBook.title}
            </h1>
            <p className="mt-1 font-arabic text-2xl text-[#14532D] dark:text-[#34D399]">
              {selectedBook.arabicTitle}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
            <input
              type="search"
              value={chapterQuery}
              onChange={(e) => setChapterQuery(e.target.value)}
              placeholder="Search chapters..."
              className="h-10 w-full rounded-md border border-[#E4DFD5] bg-white pl-10 pr-4 text-sm text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]"
            />
          </div>
        </header>

        {loadingSections && (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-[#57534E] dark:text-[#A3A096]">
            <Loader2 className="h-5 w-5 animate-spin text-[#14532D] dark:text-[#34D399]" />
            Loading chapters for {selectedBook.title}...
          </div>
        )}

        {sectionError && !loadingSections && (
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            {sectionError}
          </div>
        )}

        {!loadingSections && !sectionError && (
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSections.map((sec) => (
              <button
                key={sec.number}
                type="button"
                onClick={() => {
                  setSelectedSection(sec);
                  setHighlightedHadith(null);
                  onSeoContextChange?.({
                    chapterTitle: sec.name,
                    hadithSectionNumber: sec.number,
                  });
                  onSelectSection?.(selectedBook.id, sec.number);
                }}
                className="group flex items-start justify-between gap-3 rounded-lg border border-[#E4DFD5] bg-white p-4 text-left transition-colors hover:border-[#14532D]/45 dark:border-[#252D28] dark:bg-[#161C18] dark:hover:border-[#34D399]/45 cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="text-xs font-medium text-[#78716C] tabular-nums">
                    Chapter {sec.number}
                  </span>
                  <h2 className="mt-1 text-sm font-semibold text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F0ECE3] dark:group-hover:text-[#34D399]">
                    {sec.name}
                  </h2>
                  {sec.hadithFirst && sec.hadithLast && (
                    <p className="mt-1 text-xs text-[#57534E] dark:text-[#A3A096] tabular-nums">
                      Hadiths {sec.hadithFirst}–{sec.hadithLast}
                    </p>
                  )}
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#78716C] group-hover:text-[#14532D] dark:group-hover:text-[#34D399]" />
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="border-b border-[#E4DFD5] pb-8 dark:border-[#252D28]">
        <p className="text-xs font-medium tracking-wider text-[#57534E] dark:text-[#A3A096]">
          Arabic, English & Urdu · Kutub al-Sittah & Life Guidance
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F0ECE3] sm:text-5xl">
          Hadith Library & Life Solutions
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#57534E] dark:text-[#A3A096]">
          Explore {HADITH_PROBLEM_SOLUTIONS.length} everyday life problems solved through authentic
          Hadiths in Arabic, English, and Urdu—or read all major Hadith books chapter by chapter.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center rounded-md bg-[#EBE6DF] p-1 dark:bg-[#1B221E]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('solutions');
                onTabChange?.('solutions');
              }}
              className={`rounded px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'solutions'
                  ? 'bg-white text-[#1C1917] shadow-xs dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                  : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:text-[#F0ECE3]'
              }`}
            >
              Solutions to Problems ({HADITH_PROBLEM_SOLUTIONS.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('books');
                onTabChange?.('books');
              }}
              className={`rounded px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'books'
                  ? 'bg-white text-[#1C1917] shadow-xs dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                  : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:text-[#F0ECE3]'
              }`}
            >
              All Hadith Books ({HADITH_BOOKS.length})
            </button>
          </div>

          {renderLanguageToggles()}
        </div>
      </header>

      {/* Tab 1: Solutions to Problems According to Hadith */}
      {activeTab === 'solutions' && (
        <div className="mt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {PROBLEM_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setProblemCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    problemCategory === cat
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
                value={problemQuery}
                onChange={(e) => setProblemQuery(e.target.value)}
                placeholder="Search any problem (English/Urdu)..."
                className="h-9 w-full rounded-md border border-[#E4DFD5] bg-white pl-9 pr-3 text-xs text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]"
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProblems.map((prob) => (
              <button
                key={prob.id}
                type="button"
                onClick={() => {
                  setSelectedProblem(prob);
                  onSelectProblem?.(prob.id);
                }}
                className="group flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-6 text-left transition-colors hover:border-[#14532D]/45 dark:border-[#252D28] dark:bg-[#161C18] dark:hover:border-[#34D399]/45 cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                      {prob.category}
                    </span>
                    <span className="font-arabic text-xl text-[#14532D] dark:text-[#34D399] leading-none">
                      {prob.arabicLabel}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F0ECE3] dark:group-hover:text-[#34D399]">
                    {prob.title}
                  </h2>
                  {showUrdu && (
                    <p className="mt-1 font-urdu text-right text-base text-[#44403C] dark:text-[#C7C2B7]">
                      {prob.urduTitle}
                    </p>
                  )}
                  <p className="mt-2 text-xs leading-relaxed text-[#57534E] dark:text-[#A3A096]">
                    {prob.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E4DFD5]/70 pt-3.5 text-xs dark:border-[#252D28]">
                  <span className="text-[#57534E] dark:text-[#A3A096] tabular-nums">
                    {prob.hadiths.length} Hadiths · {prob.practicalSteps.length} Steps
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#14532D] dark:text-[#34D399]">
                    View Solution
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: All Hadith Books (Book-by-Book Directory) */}
      {activeTab === 'books' && (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HADITH_BOOKS.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => {
                setSelectedBook(book);
                setSelectedSection(null);
                setHighlightedHadith(null);
                onSelectBook?.(book.id);
              }}
              className="group flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-6 text-left transition-colors hover:border-[#14532D]/45 dark:border-[#252D28] dark:bg-[#161C18] dark:hover:border-[#34D399]/45 cursor-pointer"
            >
              <div>
                <p className="font-arabic text-2xl text-[#14532D] dark:text-[#34D399]">
                  {book.arabicTitle}
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#1C1917] group-hover:text-[#14532D] dark:text-[#F0ECE3] dark:group-hover:text-[#34D399]">
                  {book.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#78716C] dark:text-[#A3A096]">
                  {book.compiler}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#57534E] dark:text-[#A3A096]">
                  {book.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E4DFD5]/70 pt-3.5 text-xs dark:border-[#252D28]">
                <span className="text-[#57534E] dark:text-[#A3A096] tabular-nums">
                  {book.urdEdition ? 'AR · EN · UR' : 'AR · EN'}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#14532D] dark:text-[#34D399]">
                  <BookOpen className="h-3.5 w-3.5" />
                  Chapters
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
