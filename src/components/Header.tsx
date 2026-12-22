import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppView, LastReadState } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  lastRead: LastReadState | null;
  onResumeReading: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'quran', label: 'Quran' },
  { id: 'topics', label: 'Topics' },
  { id: 'hadith', label: 'Hadith' },
  { id: 'audio', label: 'Audio' },
  { id: 'bookmarks', label: 'Bookmarks' },
];

export function Header({ activeView, onNavigate, lastRead, onResumeReading }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3DCCF]/90 bg-[#F7F4EE]/92 backdrop-blur-md dark:border-[#242E28] dark:bg-[#0D120F]/92">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark with delicate geometric mark */}
        <button
          type="button"
          onClick={() => handleNav('quran')}
          className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#34D399] rounded-sm"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#14532D] text-[#E6CB8E] shadow-xs transition-transform duration-200 group-hover:scale-105 dark:bg-[#193A27] dark:border dark:border-[#D4B06A]/35"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
              <polygon points="12,2.5 15,9 21.5,12 15,15 12,21.5 9,15 2.5,12 9,9" />
            </svg>
          </span>
          <span className="font-display text-[26px] font-semibold tracking-tight text-[#1C1917] dark:text-[#F2EFE7]">
            Al-Hidayah
          </span>
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-8 text-[13.5px] font-medium">
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeView === item.id ||
              ((activeView === 'reader' || activeView === 'juz') && item.id === 'quran');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#34D399] rounded-sm ${
                  isActive
                    ? 'text-[#14532D] dark:text-[#34D399] font-semibold'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#A6A398] dark:hover:text-[#F2EFE7]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] rounded-full bg-gradient-to-r from-[#14532D] to-[#9A7432] dark:from-[#34D399] dark:to-[#D4B06A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onResumeReading}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-sm transition-all hover:bg-[#166534] hover:shadow-md dark:bg-[#34D399] dark:text-[#0B120E] dark:hover:bg-[#6EE7B7] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D]"
          >
            {lastRead ? 'Continue Reading' : 'Start Reading'}
          </button>

          <div className="sm:hidden">
            <PWAInstallButton variant="compact" />
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden items-center justify-center h-10 w-10 rounded-lg text-[#1C1917] hover:bg-[#EBE6DF] dark:text-[#F2EFE7] dark:hover:bg-[#1D2420] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E3DCCF] bg-[#FFFEFB] px-4 pb-5 pt-2 shadow-xl dark:border-[#242E28] dark:bg-[#111814]">
          <nav className="flex flex-col divide-y divide-[#E3DCCF]/65 dark:divide-[#242E28]">
            {NAV_ITEMS.map((item) => {
              const isActive =
                activeView === item.id || (activeView === 'reader' && item.id === 'quran');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#14532D] dark:text-[#34D399] font-semibold'
                      : 'text-[#57534E] dark:text-[#A6A398]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {(
              [
                ['prayer', 'Prayer Times'],
                ['calendar', 'Calendar, Khatam & Tracker'],
                ['learn', 'Learn Quran, Tajweed & Tafsir'],
                ['calculators', 'Ushr, Zakat & Mirath Calculators'],
                ['essentials', 'Duas, 99 Names & Tasbih'],
              ] as const
            ).map(([viewId, label]) => (
              <button
                key={viewId}
                type="button"
                onClick={() => handleNav(viewId)}
                className={`py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                  activeView === viewId
                    ? 'text-[#14532D] dark:text-[#34D399] font-semibold'
                    : 'text-[#57534E] dark:text-[#A6A398]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onResumeReading();
            }}
            className="mt-4 w-full rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white dark:bg-[#34D399] dark:text-[#0B120E]"
          >
            {lastRead ? `Continue · ${lastRead.surahEnglishName}` : 'Start Reading'}
          </button>
          <PWAInstallButton variant="menu" />
        </div>
      )}
    </header>
  );
}
