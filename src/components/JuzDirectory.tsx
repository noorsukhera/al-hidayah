import { BookOpen, Headphones } from 'lucide-react';
import { getSurahMeta, JUZ_LIST } from '../data/quranMeta';
import { getPatternCardClass } from '../utils/cardTheme';

interface JuzDirectoryProps {
  onOpenJuz: (juzNumber: number) => void;
  onListenAndReadJuz: (juzNumber: number, startSurah: number, startAyah?: number) => void;
  onOpenSurah: (surahNumber: number, ayahNumber?: number) => void;
  onSwitchToSurahs?: () => void;
}

export function JuzDirectory({
  onOpenJuz,
  onListenAndReadJuz,
  onOpenSurah,
  onSwitchToSurahs,
}: JuzDirectoryProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col gap-4 border-b border-[#E4DFD5] pb-6 dark:border-[#252D28] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#57534E] dark:text-[#A3A096]">
            Chapter-wise Quran · 30 Juz (Paras)
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F0ECE3] sm:text-5xl">
            Browse by Juz (Para)
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#57534E] dark:text-[#A3A096]">
            Follow the traditional thirty-chapter division of the Holy Quran. Read silently or
            select Listen & Read to hear the recitation with synchronized verses.
          </p>
        </div>

        {onSwitchToSurahs && (
          <div className="inline-flex shrink-0 items-center rounded-md bg-[#EBE6DF] p-1 dark:bg-[#1B221E]">
            <button
              type="button"
              onClick={onSwitchToSurahs}
              className="rounded px-3.5 py-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:text-[#F0ECE3] cursor-pointer whitespace-nowrap"
            >
              114 Surahs
            </button>
            <button
              type="button"
              className="rounded bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] shadow-xs dark:bg-[#2A332D] dark:text-[#F0ECE3] whitespace-nowrap"
            >
              30 Juz (Paras)
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {JUZ_LIST.map((juz) => {
          const startMeta = getSurahMeta(juz.startSurah);
          const endMeta = getSurahMeta(juz.endSurah);
          return (
            <article
              key={juz.number}
              className={`${getPatternCardClass(juz.number - 1)} card-emerald-hover group flex flex-col justify-between rounded-2xl p-5 text-white sm:p-6`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 rotate-45 items-center justify-center rounded-[5px] border border-[#D4B06A]/45 bg-white/10 text-[#E6CB8E] transition-colors group-hover:border-[#E6CB8E] group-hover:bg-[#E6CB8E] group-hover:text-[#0A2B18]">
                      <span className="-rotate-45 text-xs font-semibold tabular-nums">
                        {String(juz.number).padStart(2, '0')}
                      </span>
                    </span>
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E6CB8E] tabular-nums">
                        Para {juz.number}
                      </span>
                      <h2 className="mt-0.5 font-display text-2xl font-semibold text-white group-hover:text-[#E6CB8E] transition-colors">
                        {juz.englishName}
                      </h2>
                    </div>
                  </div>
                  <span className="font-arabic text-2xl text-[#E6CB8E] leading-none pt-1">
                    {juz.arabicName}
                  </span>
                </div>

                <p className="mt-4 text-xs text-white/75 tabular-nums">
                  {startMeta.englishName} {juz.startSurah}:{juz.startAyah}{' '}
                  <span aria-hidden="true">–</span> {endMeta.englishName} {juz.endSurah}:{juz.endAyah}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3.5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenJuz(juz.number)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#E6CB8E] cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Read
                  </button>
                  <button
                    type="button"
                    onClick={() => onListenAndReadJuz(juz.number, juz.startSurah, juz.startAyah)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7B7] hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <Headphones className="h-3.5 w-3.5" />
                    Listen & Read
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenSurah(juz.startSurah, juz.startAyah)}
                  className="text-xs text-white/75 hover:text-white cursor-pointer whitespace-nowrap"
                >
                  Surah {juz.startSurah}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
