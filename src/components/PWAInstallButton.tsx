import { Check, Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'hero' | 'compact' | 'menu' | 'footer';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [platformTab, setPlatformTab] = useState<'android' | 'iphone'>('android');
  const [justInstalled, setJustInstalled] = useState(false);

  useEffect(() => {
    if (isIOS) {
      setPlatformTab('iphone');
    } else {
      setPlatformTab('android');
    }
  }, [isIOS]);

  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuide]);

  // Hide automatically when running inside an already-installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        setJustInstalled(true);
        return;
      }
    }
    setShowGuide(true);
  };

  const buttonLabel = isInstallable
    ? 'Install App'
    : isIOS
      ? 'Install on iPhone'
      : isAndroid
        ? 'Install on Android'
        : 'Install App (Mobile)';

  return (
    <>
      {variant === 'hero' && (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 rounded-md border border-[#14532D]/30 bg-[#EEF4F0] px-4 py-2.5 text-sm font-semibold text-[#14532D] transition-colors hover:bg-[#E1ECE5] dark:border-[#34D399]/35 dark:bg-[#172820] dark:text-[#6EE7B7] dark:hover:bg-[#1D3328] cursor-pointer whitespace-nowrap"
        >
          {justInstalled ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
          <span>{justInstalled ? 'Installed' : buttonLabel}</span>
        </button>
      )}

      {variant === 'compact' && (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Install Al-Hidayah on Android or iPhone"
          className="inline-flex items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#14532D] transition-colors hover:border-[#14532D] dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#34D399] dark:hover:border-[#34D399] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Install</span>
        </button>
      )}

      {variant === 'menu' && (
        <button
          type="button"
          onClick={handleClick}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-md border border-[#14532D]/30 bg-[#EEF4F0] px-4 py-2.5 text-sm font-semibold text-[#14532D] dark:border-[#34D399]/35 dark:bg-[#172820] dark:text-[#6EE7B7] cursor-pointer"
        >
          <Smartphone className="h-4 w-4" />
          <span>{buttonLabel}</span>
        </button>
      )}

      {variant === 'footer' && (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 font-medium text-[#14532D] hover:underline dark:text-[#34D399] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Install on Mobile</span>
        </button>
      )}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install Al-Hidayah on Android and iPhone"
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-xl border border-[#E4DFD5] bg-white shadow-2xl dark:border-[#2C352F] dark:bg-[#141A16]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E4DFD5] px-5 py-4 dark:border-[#252D28]">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                  Install Al-Hidayah
                </h2>
                <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#A3A096]">
                  Add to your home screen for full-screen reading & offline access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#57534E] hover:bg-[#F2EEE6] dark:text-[#A3A096] dark:hover:bg-[#1E2521] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5">
              {/* Platform Tabs */}
              <div className="inline-flex w-full rounded-md bg-[#EBE6DF] p-0.5 dark:bg-[#1B221E]">
                <button
                  type="button"
                  onClick={() => setPlatformTab('android')}
                  className={`flex-1 rounded py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    platformTab === 'android'
                      ? 'bg-white text-[#1C1917] shadow-xs dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                      : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#A3A096]'
                  }`}
                >
                  Android (Chrome)
                </button>
                <button
                  type="button"
                  onClick={() => setPlatformTab('iphone')}
                  className={`flex-1 rounded py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    platformTab === 'iphone'
                      ? 'bg-white text-[#1C1917] shadow-xs dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                      : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#A3A096]'
                  }`}
                >
                  iPhone / iPad (Safari)
                </button>
              </div>

              {platformTab === 'android' ? (
                <ol className="mt-5 space-y-3.5 text-sm text-[#1C1917] dark:text-[#F0ECE3]">
                  <li className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#14532D] text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#0B120E]">
                      1
                    </span>
                    <span className="leading-snug">
                      Open this link directly in <strong>Google Chrome</strong> (or Edge / Samsung
                      Internet).
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#14532D] text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#0B120E]">
                      2
                    </span>
                    <span className="leading-snug">
                      Tap the menu icon{' '}
                      <MoreVertical className="inline h-4 w-4 align-text-bottom text-[#14532D] dark:text-[#34D399]" />{' '}
                      in the top-right corner of your browser.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#14532D] text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#0B120E]">
                      3
                    </span>
                    <span className="leading-snug">
                      Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>, then
                      confirm.
                    </span>
                  </li>
                </ol>
              ) : (
                <ol className="mt-5 space-y-3.5 text-sm text-[#1C1917] dark:text-[#F0ECE3]">
                  <li className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#14532D] text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#0B120E]">
                      1
                    </span>
                    <span className="leading-snug">
                      Open this link in <strong>Safari</strong> on your iPhone or iPad.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#14532D] text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#0B120E]">
                      2
                    </span>
                    <span className="leading-snug">
                      Tap the <strong>Share</strong> button{' '}
                      <Share className="inline h-4 w-4 align-text-bottom text-[#14532D] dark:text-[#34D399]" />{' '}
                      at the bottom of Safari.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#14532D] text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#0B120E]">
                      3
                    </span>
                    <span className="leading-snug">
                      Scroll down and tap <strong>Add to Home Screen</strong>{' '}
                      <PlusSquare className="inline h-4 w-4 align-text-bottom text-[#14532D] dark:text-[#34D399]" />
                      , then tap <strong>Add</strong>.
                    </span>
                  </li>
                </ol>
              )}

              {isInstallable && (
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await install();
                    if (ok) {
                      setJustInstalled(true);
                      setShowGuide(false);
                    }
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[#14532D] py-2.5 text-sm font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Install Now
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-4 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#EBE6DF] dark:border-[#2C352F] dark:bg-[#1B221E] dark:text-[#F0ECE3] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
