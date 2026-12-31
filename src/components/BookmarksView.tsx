import { ArrowUpRight, Bookmark, BookOpen, Play, Trash2 } from 'lucide-react';
import { BookmarkItem, LastReadState } from '../types';
import { getSurahMeta } from '../data/quranMeta';

interface BookmarksViewProps {
  bookmarks: BookmarkItem[];
  lastRead: LastReadState | null;
  completedSurahs: number[];
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  onPlayBookmarkAyah: (bookmark: BookmarkItem) => void;
  onRemoveBookmark: (id: string) => void;
  onClearCompleted: () => void;
}

export function BookmarksView({
  bookmarks,
  lastRead,
  completedSurahs,
  onOpenSurah,
  onPlayBookmarkAyah,
  onRemoveBookmark,
  onClearCompleted,
}: BookmarksViewProps) {
  const completionPct = Math.round((completedSurahs.length / 114) * 100);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="border-b border-[#E4DFD5] pb-6 dark:border-[#252D28]">
        <p className="text-xs font-medium tracking-wider text-[#57534E] dark:text-[#A3A096]">
          Saved Locally on This Device
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3] sm:text-5xl">
          Bookmarks & Reading Progress
        </h1>
      </header>

      {/* Progress Summary Row */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card-sapphire rounded-2xl p-6 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6CB8E]">Last Read Position</p>
          {lastRead ? (
            <>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <h2 className="font-display text-3xl font-semibold text-white">
                  {lastRead.surahEnglishName}
                </h2>
                <span className="font-arabic text-2xl text-[#E6CB8E]">
                  {lastRead.surahArabicName}
                </span>
              </div>
              <p className="mt-1 text-xs text-white/80 tabular-nums">
                Surah {lastRead.surahNumber} · Ayah {lastRead.ayahNumberInSurah}
              </p>
              <button
                type="button"
                onClick={() => onOpenSurah(lastRead.surahNumber, lastRead.ayahNumberInSurah)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7B7] hover:underline cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Resume Reading
              </button>
            </>
          ) : (
            <p className="mt-2 text-sm text-white/80">
              Open any Surah to start tracking your reading position automatically.
            </p>
          )}
        </div>

        <div className="card-emerald motif-girih relative overflow-hidden rounded-2xl p-6 text-white">
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6CB8E]">Surahs Completed</p>
              {completedSurahs.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCompleted}
                  className="text-xs text-white/75 hover:text-[#E6CB8E] cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            <p className="mt-2 font-display text-3xl font-semibold text-white tabular-nums">
              {completedSurahs.length} <span className="text-lg font-normal text-white/70">/ 114</span>
            </p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-[#34D399] transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-white/80 tabular-nums">
              {completionPct}% of Surahs marked complete
            </p>
            {completedSurahs.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#E6CB8E]">
                {completedSurahs.slice(0, 6).map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => onOpenSurah(num, 1)}
                    className="hover:underline cursor-pointer"
                  >
                    {getSurahMeta(num).englishName}
                  </button>
                ))}
                {completedSurahs.length > 6 && (
                  <span>+{completedSurahs.length - 6} more</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Saved Ayah Bookmarks List */}
      <div className="mt-12">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
            Saved Ayahs
          </h2>
          <span className="text-xs text-[#57534E] dark:text-[#A3A096] tabular-nums">
            {bookmarks.length} bookmarked
          </span>
        </div>

        {bookmarks.length === 0 ? (
          <div className="card-surface rounded-2xl p-12 text-center">
            <Bookmark className="mx-auto h-6 w-6 text-[#A8A29E]" />
            <p className="mt-3 text-sm font-medium text-[#1C1917] dark:text-[#F0ECE3]">
              No bookmarks saved yet
            </p>
            <p className="mt-1 text-xs text-[#57534E] dark:text-[#A3A096]">
              While reading any Surah or Islamic Topic, tap the bookmark icon on any verse to save
              it here for quick return.
            </p>
          </div>
        ) : (
          <div className="card-surface divide-y divide-[#E3DCCF] rounded-2xl dark:divide-[#242E28]">
            {bookmarks.map((bm) => (
              <article key={bm.id} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#14532D] dark:text-[#34D399] tabular-nums">
                    Surah {bm.surahEnglishName} ({bm.surahNumber}:{bm.ayahNumberInSurah})
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onPlayBookmarkAyah(bm)}
                      aria-label={`Play ${bm.id}`}
                      className="inline-flex h-8 items-center gap-1 rounded px-2 text-xs text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#14532D] dark:text-[#A3A096] dark:hover:bg-[#1E2521] dark:hover:text-[#34D399] cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Listen
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenSurah(bm.surahNumber, bm.ayahNumberInSurah)}
                      className="inline-flex h-8 items-center gap-1 rounded px-2 text-xs text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:bg-[#1E2521] dark:hover:text-[#F0ECE3] cursor-pointer"
                    >
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(bm.id)}
                      aria-label={`Remove bookmark ${bm.id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-[#57534E] hover:bg-red-50 hover:text-red-700 dark:text-[#A3A096] dark:hover:bg-red-950/40 dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-4 font-arabic text-2xl text-right text-[#1C1917] dark:text-[#F0ECE3]">
                  {bm.arabicSnippet}
                </p>
                {bm.translationSnippet && (
                  <p className="mt-3 text-sm leading-relaxed text-[#57534E] dark:text-[#A3A096]">
                    {bm.translationSnippet}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
