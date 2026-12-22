import { Cookie, Settings2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LegalPageId } from '../types';

const CONSENT_KEY = 'alhidayah_cookie_consent_v1';

export interface CookieConsentState {
  essential: true;
  advertising: boolean;
  decidedAt: number;
}

interface CookieConsentBannerProps {
  onOpenLegalPage: (page: LegalPageId) => void;
}

function readConsent(): CookieConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (typeof parsed.advertising !== 'boolean') return null;
    return {
      essential: true,
      advertising: parsed.advertising,
      decidedAt: typeof parsed.decidedAt === 'number' ? parsed.decidedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function CookieConsentBanner({ onOpenLegalPage }: CookieConsentBannerProps) {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [advertising, setAdvertising] = useState(true);

  useEffect(() => {
    const saved = readConsent();
    if (!saved) {
      setVisible(true);
    } else {
      setAdvertising(saved.advertising);
    }

    const onOpen = () => {
      const current = readConsent();
      if (current) setAdvertising(current.advertising);
      setShowCustomize(true);
      setVisible(true);
    };
    window.addEventListener('alhidayah:open-cookie-settings', onOpen);
    return () => window.removeEventListener('alhidayah:open-cookie-settings', onOpen);
  }, []);

  const saveConsent = (allowAdvertising: boolean) => {
    const payload: CookieConsentState = {
      essential: true,
      advertising: allowAdvertising,
      decidedAt: Date.now(),
    };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
    window.dispatchEvent(new CustomEvent('alhidayah:cookie-consent-updated', { detail: payload }));
    setAdvertising(allowAdvertising);
    setShowCustomize(false);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and privacy preferences"
      className="fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-3xl rounded-2xl border border-[#DDD4C4] bg-[#FFFEFB]/98 p-5 shadow-2xl backdrop-blur-md dark:border-[#2B3730] dark:bg-[#121915]/98 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#14532D]/10 text-[#14532D] dark:bg-[#34D399]/15 dark:text-[#34D399]">
            <Cookie className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold leading-tight text-[#1C1917] dark:text-[#F2EFE7]">
              Privacy & Cookie Preferences
            </h2>
            <p className="text-[11px] text-[#78716C] dark:text-[#8E8B82]">
              Essential storage keeps your bookmarks & Tasbih saved privately on your device.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Close cookie banner"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#78716C] hover:bg-[#F2EEE6] dark:hover:bg-[#1E2722] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#57534E] dark:text-[#A6A398]">
        We use essential browser storage to run Al-Hidayah and, with your consent, third-party
        advertising cookies (such as Google AdSense) to support free access. Read our{' '}
        <a
          href="/privacy-policy"
          onClick={(e) => {
            e.preventDefault();
            setVisible(false);
            onOpenLegalPage('privacy');
          }}
          className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
        >
          Privacy Policy
        </a>{' '}
        and{' '}
        <a
          href="/cookie-policy"
          onClick={(e) => {
            e.preventDefault();
            setVisible(false);
            onOpenLegalPage('cookies');
          }}
          className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
        >
          Cookie Policy
        </a>
        .
      </p>

      {showCustomize && (
        <div className="mt-4 space-y-2.5 rounded-xl border border-[#E3DCCF] bg-[#F8F5EF] p-4 text-xs dark:border-[#242E28] dark:bg-[#0D1310]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE7]">Essential Storage</p>
              <p className="text-[11px] text-[#57534E] dark:text-[#A6A398]">
                Theme, Qari voice, bookmarks, Tasbih counts, and consent choice.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#14532D] dark:text-[#34D399]">
              Always On
            </span>
          </div>

          <label className="flex items-center justify-between gap-4 border-t border-[#E3DCCF] pt-2.5 dark:border-[#242E28] cursor-pointer">
            <div>
              <p className="font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                Advertising & Personalization Cookies
              </p>
              <p className="text-[11px] text-[#57534E] dark:text-[#A6A398]">
                Allows Google AdSense to serve relevant ads and measure ad delivery.
              </p>
            </div>
            <input
              type="checkbox"
              checked={advertising}
              onChange={(e) => setAdvertising(e.target.checked)}
              className="h-4 w-4 accent-[#14532D] dark:accent-[#34D399]"
            />
          </label>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        {showCustomize ? (
          <button
            type="button"
            onClick={() => saveConsent(advertising)}
            className="inline-flex h-9 items-center rounded-lg bg-[#14532D] px-4 text-xs font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
          >
            Save Preferences
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowCustomize(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDD4C4] px-3.5 text-xs font-medium text-[#57534E] hover:border-[#14532D]/40 hover:text-[#1C1917] dark:border-[#2C3730] dark:text-[#A6A398] dark:hover:text-[#F2EFE7] cursor-pointer"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Customize
          </button>
        )}

        <button
          type="button"
          onClick={() => saveConsent(false)}
          className="inline-flex h-9 items-center rounded-lg border border-[#DDD4C4] bg-white px-4 text-xs font-semibold text-[#1C1917] hover:bg-[#F4F0E7] dark:border-[#2C3730] dark:bg-[#1A221D] dark:text-[#F2EFE7] dark:hover:bg-[#222D27] cursor-pointer"
        >
          Reject Non-Essential
        </button>

        <button
          type="button"
          onClick={() => saveConsent(true)}
          className="inline-flex h-9 items-center rounded-lg bg-[#14532D] px-4 text-xs font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
