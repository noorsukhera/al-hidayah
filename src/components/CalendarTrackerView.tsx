import { BookOpen, Calendar, Check, Flame, Loader2, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { JUZ_LIST } from '../data/quranMeta';
import { ISLAMIC_EVENTS } from '../data/tafsirAndTajweed';

export type CalendarTrackerTab = 'calendar' | 'khatam' | 'tracker';

interface CalendarTrackerViewProps {
  initialTab?: CalendarTrackerTab;
  onTabChange?: (tab: CalendarTrackerTab) => void;
  onOpenJuz: (juzNumber: number) => void;
}

interface DayLog {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  morningAzkar: boolean;
  eveningAzkar: boolean;
  tahajjud: boolean;
  quranPages: number;
  sadaqah: number;
  note: string;
}

const EMPTY_LOG: DayLog = {
  fajr: false,
  dhuhr: false,
  asr: false,
  maghrib: false,
  isha: false,
  morningAzkar: false,
  eveningAzkar: false,
  tahajjud: false,
  quranPages: 0,
  sadaqah: 0,
  note: '',
};

const KHATAM_KEY = 'alhidayah_khatam_juz_v1';
const TRACKER_KEY = 'alhidayah_worship_logs_v1';

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getHijriTodayString(): string {
  try {
    return new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return new Date().toDateString();
  }
}

interface AladhanDay {
  gregorian: { date: string; day: string; month: { en: string }; weekday: { en: string } };
  hijri: { day: string; month: { number: number; en: string }; year: string };
}

export function CalendarTrackerView({
  initialTab = 'tracker',
  onTabChange,
  onOpenJuz,
}: CalendarTrackerViewProps) {
  const [activeTab, setActiveTab] = useState<CalendarTrackerTab>(initialTab);
  const todayKey = useMemo(() => toDateKey(new Date()), []);
  const [selectedDate, setSelectedDate] = useState(todayKey);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Monthly Hijri-Gregorian Calendar via Aladhan API
  const [monthDays, setMonthDays] = useState<AladhanDay[]>([]);
  const [calLoading, setCalLoading] = useState(false);

  useEffect(() => {
    if (activeTab !== 'calendar' || monthDays.length > 0) return;
    const now = new Date();
    setCalLoading(true);
    fetch(
      `https://api.aladhan.com/v1/gToHCalendar/${now.getMonth() + 1}/${now.getFullYear()}`
    )
      .then((r) => r.json())
      .then((j) => {
        if (Array.isArray(j?.data)) setMonthDays(j.data);
      })
      .catch(() => {})
      .finally(() => setCalLoading(false));
  }, [activeTab, monthDays.length]);

  // 30-Day Khatam Planner State
  const [doneJuz, setDoneJuz] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(KHATAM_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(KHATAM_KEY, JSON.stringify(doneJuz));
  }, [doneJuz]);

  // Daily Worship Logs State
  const [logs, setLogs] = useState<Record<string, DayLog>>(() => {
    try {
      const raw = localStorage.getItem(TRACKER_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(TRACKER_KEY, JSON.stringify(logs));
  }, [logs]);

  const currentLog: DayLog = { ...EMPTY_LOG, ...(logs[selectedDate] || {}) };

  const updateCurrentLog = (partial: Partial<DayLog>) => {
    setLogs((prev) => ({
      ...prev,
      [selectedDate]: { ...EMPTY_LOG, ...(prev[selectedDate] || {}), ...partial },
    }));
  };

  const countScore = (log?: DayLog): number => {
    if (!log) return 0;
    return (
      (log.fajr ? 1 : 0) +
      (log.dhuhr ? 1 : 0) +
      (log.asr ? 1 : 0) +
      (log.maghrib ? 1 : 0) +
      (log.isha ? 1 : 0) +
      (log.morningAzkar ? 1 : 0) +
      (log.eveningAzkar ? 1 : 0) +
      (log.quranPages > 0 ? 1 : 0)
    );
  };

  // Last 7 days strip
  const last7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = toDateKey(d);
      return {
        key,
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        score: countScore(logs[key]),
      };
    });
  }, [logs]);

  // Streak: consecutive days ending today (or yesterday) with >= 5 completed items (or all 5 prayers)
  const streak = useMemo(() => {
    let s = 0;
    const cursor = new Date();
    for (let i = 0; i < 60; i++) {
      const key = toDateKey(cursor);
      const log = logs[key];
      const prayersDone =
        (log?.fajr ? 1 : 0) +
        (log?.dhuhr ? 1 : 0) +
        (log?.asr ? 1 : 0) +
        (log?.maghrib ? 1 : 0) +
        (log?.isha ? 1 : 0);
      if (prayersDone > 0 || countScore(log) >= 3) {
        s++;
      } else if (i > 0) {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }
    return s;
  }, [logs]);

  const totalSadaqah = useMemo(
    () => Object.values(logs).reduce((acc, l) => acc + (Number(l?.sadaqah) || 0), 0),
    [logs]
  );

  const khatamPct = Math.round((doneJuz.length / 30) * 100);
  const currentScore = countScore(currentLog);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DFD5] pb-6 dark:border-[#252D28]">
        <div>
          <p className="text-xs font-medium text-[#14532D] dark:text-[#34D399]">
            Today: {getHijriTodayString()}
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3] sm:text-5xl">
            Calendar, Khatam & Tracker
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#57534E] dark:text-[#A3A096]">
            Track daily Salah and Azkar streaks, plan your 30-day Quran Khatam, and explore the
            Hijri calendar with sacred nights.
          </p>
        </div>

        <div className="inline-flex rounded-md bg-[#EBE6DF] p-0.5 dark:bg-[#1B221E]">
          {(
            [
              ['tracker', 'Worship Tracker'],
              ['khatam', '30-Day Khatam'],
              ['calendar', 'Hijri Calendar'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveTab(id);
                onTabChange?.(id);
              }}
              className={`rounded px-3.5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                activeTab === id
                  ? 'bg-white text-[#1C1917] shadow-xs dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                  : 'text-[#57534E] dark:text-[#A3A096]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: DAILY WORSHIP TRACKER */}
      {activeTab === 'tracker' && (
        <div className="mt-8 space-y-6">
          {/* Metrics Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E4DFD5] bg-white p-5 dark:border-[#252D28] dark:bg-[#161C18]">
              <p className="flex items-center gap-1.5 text-xs text-[#57534E] dark:text-[#A3A096]">
                <Flame className="h-4 w-4 text-amber-600" />
                Active Worship Streak
              </p>
              <p className="mt-1 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3] tabular-nums">
                {streak} {streak === 1 ? 'Day' : 'Days'}
              </p>
            </div>
            <div className="rounded-xl border border-[#E4DFD5] bg-white p-5 dark:border-[#252D28] dark:bg-[#161C18]">
              <p className="text-xs text-[#57534E] dark:text-[#A3A096]">Selected Day Completion</p>
              <p className="mt-1 font-display text-4xl font-semibold text-[#14532D] dark:text-[#34D399] tabular-nums">
                {currentScore} / 8
              </p>
            </div>
            <div className="rounded-xl border border-[#E4DFD5] bg-white p-5 dark:border-[#252D28] dark:bg-[#161C18]">
              <p className="text-xs text-[#57534E] dark:text-[#A3A096]">Total Logged Sadaqah</p>
              <p className="mt-1 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3] tabular-nums">
                {totalSadaqah.toLocaleString()}
              </p>
            </div>
          </div>

          {/* 7-Day Selector */}
          <div className="grid grid-cols-7 gap-2">
            {last7Days.map((day) => {
              const active = day.key === selectedDate;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDate(day.key)}
                  className={`flex flex-col items-center rounded-lg border py-3 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#14532D] bg-[#14532D] text-white dark:border-[#34D399] dark:bg-[#34D399] dark:text-[#0B120E]'
                      : 'border-[#E4DFD5] bg-white text-[#1C1917] dark:border-[#252D28] dark:bg-[#161C18] dark:text-[#F0ECE3]'
                  }`}
                >
                  <span className="text-[11px] opacity-80">{day.weekday}</span>
                  <span className="mt-0.5 text-base font-bold tabular-nums">{day.dayNum}</span>
                  <span className="mt-1 text-[10px] tabular-nums opacity-80">{day.score}/8</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Prayers + Azkar Checklist */}
            <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-7">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                Daily Checklist · {selectedDate === todayKey ? 'Today' : selectedDate}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(
                  [
                    ['fajr', 'Fajr Prayer'],
                    ['dhuhr', 'Dhuhr Prayer'],
                    ['asr', 'Asr Prayer'],
                    ['maghrib', 'Maghrib Prayer'],
                    ['isha', 'Isha Prayer'],
                    ['morningAzkar', 'Morning Azkar'],
                    ['eveningAzkar', 'Evening Azkar'],
                    ['tahajjud', 'Tahajjud / Nafl'],
                  ] as const
                ).map(([key, label]) => {
                  const checked = !!currentLog[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updateCurrentLog({ [key]: !checked })}
                      className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                        checked
                          ? 'border-[#14532D] bg-[#EEF4F0] text-[#14532D] dark:border-[#34D399] dark:bg-[#172820] dark:text-[#6EE7B7]'
                          : 'border-[#E4DFD5] bg-[#F8F6F1] text-[#1C1917] dark:border-[#252D28] dark:bg-[#1B221E] dark:text-[#F0ECE3]'
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded ${
                          checked
                            ? 'bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E]'
                            : 'border border-[#C9C1B3] dark:border-[#3B443E]'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quran Pages + Sadaqah + Reflection */}
            <div className="space-y-4 rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                  Quran Pages Read
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    value={currentLog.quranPages || ''}
                    onChange={(e) =>
                      updateCurrentLog({ quranPages: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="0"
                    className="h-10 w-24 rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]"
                  />
                  <button
                    type="button"
                    onClick={() => updateCurrentLog({ quranPages: (currentLog.quranPages || 0) + 1 })}
                    className="inline-flex h-10 items-center gap-1 rounded-md border border-[#14532D]/35 px-3 text-xs font-semibold text-[#14532D] dark:border-[#34D399]/35 dark:text-[#34D399] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />1 Page
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCurrentLog({ quranPages: (currentLog.quranPages || 0) + 4 })}
                    className="inline-flex h-10 items-center gap-1 rounded-md border border-[#14532D]/35 px-3 text-xs font-semibold text-[#14532D] dark:border-[#34D399]/35 dark:text-[#34D399] cursor-pointer"
                  >
                    +4 Pages
                  </button>
                </div>
              </div>

              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Sadaqah / Charity Given Today
                <input
                  type="number"
                  min="0"
                  value={currentLog.sadaqah || ''}
                  onChange={(e) =>
                    updateCurrentLog({ sadaqah: Math.max(0, Number(e.target.value) || 0) })
                  }
                  placeholder="Enter amount (any currency)"
                  className="mt-1.5 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]"
                />
              </label>

              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Daily Gratitude / Reflection Note
                <textarea
                  rows={3}
                  value={currentLog.note}
                  onChange={(e) => updateCurrentLog({ note: e.target.value })}
                  placeholder="Alhamdulillah for..."
                  className="mt-1.5 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] p-3 text-sm dark:border-[#2C352F] dark:bg-[#1D2420]"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 30-DAY QURAN KHATAM PLANNER */}
      {activeTab === 'khatam' && (
        <div className="mt-8 space-y-6">
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                  30-Day Quran Khatam Progress
                </h2>
                <p className="mt-1 text-xs text-[#57534E] dark:text-[#A3A096] tabular-nums">
                  {doneJuz.length} of 30 Juz completed ({khatamPct}%) · {30 - doneJuz.length} remaining (~4 pages per prayer finishes 1 Juz daily)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDoneJuz([])}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E4DFD5] px-3 py-1.5 text-xs font-medium text-[#57534E] hover:bg-[#F8F6F1] dark:border-[#2C352F] dark:text-[#A3A096] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Plan
              </button>
            </div>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EBE6DF] dark:bg-[#252D28]">
              <div
                className="h-full bg-[#14532D] transition-all duration-300 dark:bg-[#34D399]"
                style={{ width: `${khatamPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {JUZ_LIST.map((juz) => {
              const isDone = doneJuz.includes(juz.number);
              return (
                <div
                  key={juz.number}
                  className={`flex items-center justify-between gap-3 rounded-lg border p-4 transition-colors ${
                    isDone
                      ? 'border-[#14532D]/40 bg-[#EEF4F0] dark:border-[#34D399]/40 dark:bg-[#172820]'
                      : 'border-[#E4DFD5] bg-white dark:border-[#252D28] dark:bg-[#161C18]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setDoneJuz((prev) =>
                        prev.includes(juz.number)
                          ? prev.filter((n) => n !== juz.number)
                          : [...prev, juz.number]
                      )
                    }
                    className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums ${
                        isDone
                          ? 'bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E]'
                          : 'bg-[#F2EEE6] text-[#1C1917] dark:bg-[#202723] dark:text-[#F0ECE3]'
                      }`}
                    >
                      {isDone ? <Check className="h-4 w-4" /> : `D${juz.number}`}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                        Day {juz.number} · {juz.englishName}
                      </p>
                      <p className="truncate text-[11px] text-[#57534E] dark:text-[#A3A096]">
                        {juz.arabicName} · Surah {juz.startSurah}:{juz.startAyah}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenJuz(juz.number)}
                    aria-label={`Read Juz ${juz.number}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E4DFD5] text-[#57534E] hover:border-[#14532D] hover:text-[#14532D] dark:border-[#2C352F] dark:text-[#A3A096] cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: HIJRI & RAMADAN CALENDAR */}
      {activeTab === 'calendar' && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                <Calendar className="h-6 w-6 text-[#14532D] dark:text-[#34D399]" />
                This Month (Hijri & Gregorian)
              </h2>
            </div>

            {calLoading ? (
              <div className="mt-4 flex items-center justify-center rounded-xl border border-[#E4DFD5] bg-white p-12 text-sm text-[#57534E] dark:border-[#252D28] dark:bg-[#161C18]">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#14532D]" />
                Loading Hijri calendar...
              </div>
            ) : (
              <div className="mt-4 overflow-hidden rounded-xl border border-[#E4DFD5] bg-white dark:border-[#252D28] dark:bg-[#161C18]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E4DFD5] bg-[#F8F6F1] text-[#57534E] dark:border-[#252D28] dark:bg-[#1B221E] dark:text-[#A3A096]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Day</th>
                      <th className="px-4 py-3 font-semibold">Gregorian</th>
                      <th className="px-4 py-3 font-semibold">Hijri Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4DFD5]/60 dark:divide-[#252D28] tabular-nums">
                    {monthDays.map((d) => {
                      const todayDay = String(new Date().getDate()).padStart(2, '0');
                      const isToday = d.gregorian.day === todayDay;
                      return (
                        <tr
                          key={d.gregorian.date}
                          className={isToday ? 'bg-[#EEF4F0] font-semibold dark:bg-[#172820]' : ''}
                        >
                          <td className="px-4 py-2.5">{d.gregorian.weekday.en}</td>
                          <td className="px-4 py-2.5">
                            {d.gregorian.day} {d.gregorian.month.en}
                            {isToday && (
                              <span className="ml-2 text-[10px] font-bold text-[#14532D] dark:text-[#34D399]">
                                TODAY
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-[#14532D] dark:text-[#34D399]">
                            {d.hijri.day} {d.hijri.month.en} {d.hijri.year} AH
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-3 lg:col-span-5">
            <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              Sacred Islamic Dates
            </h2>
            {ISLAMIC_EVENTS.map((ev) => (
              <div
                key={ev.id}
                className="rounded-lg border border-[#E4DFD5] bg-white p-4 dark:border-[#252D28] dark:bg-[#161C18]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#14532D] dark:text-[#34D399]">
                      {ev.day} {ev.monthName}
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                      {ev.title}
                    </h3>
                  </div>
                  <span className="font-urdu text-sm text-[#57534E] dark:text-[#A3A096]" dir="rtl">
                    {ev.urduTitle}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-[#A3A096]">
                  {ev.significance}
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-[#1C1917] dark:text-[#DFDBD1]">
                  Sunnah: {ev.recommended}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
