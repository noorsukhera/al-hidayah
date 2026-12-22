import {
  ArrowLeft,
  BookOpen,
  Check,
  Cookie,
  Copy,
  FileText,
  Info,
  Mail,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { LegalPageId } from '../types';

export const SITE_CONTACT_EMAIL = 'nmsukhera786@gmail.com';
export const LEGAL_EFFECTIVE_DATE = 'December 22, 2026';

interface LegalPagesViewProps {
  page: LegalPageId;
  onSelectPage: (page: LegalPageId) => void;
  onOpenCookieSettings: () => void;
  onBackHome: () => void;
}

const LEGAL_NAV: Array<{ id: LegalPageId; label: string; href: string }> = [
  { id: 'about', label: 'About Us', href: '/about' },
  { id: 'contact', label: 'Contact Us', href: '/contact' },
  { id: 'privacy', label: 'Privacy Policy', href: '/privacy-policy' },
  { id: 'terms', label: 'Terms of Service', href: '/terms' },
  { id: 'disclaimer', label: 'Disclaimer', href: '/disclaimer' },
  { id: 'cookies', label: 'Cookie Policy', href: '/cookie-policy' },
  { id: 'dmca', label: 'Editorial & DMCA', href: '/dmca' },
];

export function LegalPagesView({
  page,
  onSelectPage,
  onOpenCookieSettings,
  onBackHome,
}: LegalPagesViewProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact form state (client-side mailto handoff — honest, no fake server submission)
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formReady, setFormReady] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONTACT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = senderEmail.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setFormError('Please fill in your name, email address, and message.');
      setFormReady(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      setFormReady(false);
      return;
    }
    if (cleanMessage.length < 15) {
      setFormError('Please provide a little more detail (at least 15 characters).');
      setFormReady(false);
      return;
    }

    setFormError(null);
    const mailSubject = encodeURIComponent(`[Al-Hidayah] ${subject} — from ${cleanName}`);
    const mailBody = encodeURIComponent(
      `Name: ${cleanName}\nReply-To: ${cleanEmail}\nCategory: ${subject}\n\n${cleanMessage}`
    );
    window.location.href = `mailto:${SITE_CONTACT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;
    setFormReady(true);
  };

  const navigateTab = (id: LegalPageId, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onSelectPage(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#14532D] dark:text-[#A6A398] dark:hover:text-[#34D399] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Al-Hidayah
      </button>

      {/* Crawl-friendly horizontal anchor nav across all trust & legal pages */}
      <nav
        aria-label="Trust and legal pages"
        className="mt-6 flex flex-wrap gap-1.5 border-b border-[#E3DCCF] pb-4 dark:border-[#242E28]"
      >
        {LEGAL_NAV.map((item) => {
          const active = item.id === page;
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => navigateTab(item.id, e)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#14532D] text-white dark:bg-[#34D399] dark:text-[#0B120E]'
                  : 'bg-[#EFEAE0] text-[#57534E] hover:text-[#1C1917] dark:bg-[#1B241E] dark:text-[#A6A398] dark:hover:text-[#F2EFE7]'
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      {/* ABOUT US */}
      {page === 'about' && (
        <article className="mt-8 space-y-8 text-[15px] leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]">
          <header className="border-b border-[#E3DCCF] pb-6 dark:border-[#242E28]">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
              <Info className="h-3.5 w-3.5" />
              About Al-Hidayah
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE7] sm:text-5xl">
              About Us & Our Mission
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-[#57534E] dark:text-[#A6A398]">
              An accessible, distraction-free Islamic study sanctuary built to make authentic Quran,
              Hadith, daily supplications, and practical worship tools freely available worldwide.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[
              {
                title: 'Complete Quran Access',
                desc: 'All 114 Surahs and 30 Juz in Uthmani Arabic script with English and Urdu translations plus multi-Qari MP3 recitations.',
              },
              {
                title: 'Authentic Hadith Library',
                desc: 'Eight classical Hadith collections chapter-by-chapter with Urdu translations alongside 30 curated life problem solutions.',
              },
              {
                title: 'Everyday Worship Utilities',
                desc: 'Live Prayer Times, Rak’ah guide including Nawafil, 99 Names of Allah, Masnoon Duas, Digital Tasbih, and five Islamic calculators.',
              },
            ].map((card) => (
              <div key={card.title} className="card-surface rounded-2xl p-6">
                <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                  {card.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#57534E] dark:text-[#A6A398]">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Our Editorial & Authenticity Standards
            </h2>
            <p>
              Accuracy is the highest responsibility when presenting sacred scripture and prophetic
              traditions. Rather than inventing or rewriting religious texts, Al-Hidayah connects
              directly to widely recognized, publicly audited Islamic reference repositories:
            </p>
            <ul className="list-disc space-y-2 pl-6 text-sm text-[#44403C] dark:text-[#C7C2B7]">
              <li>
                <strong>Holy Quran Text & Translations:</strong> Served from AlQuran Cloud API
                (<code>api.alquran.cloud</code>), featuring Uthmani script (<code>quran-uthmani</code>),
                Sahih International (<code>en.sahih</code>), and Fateh Muhammad Jalandhry Urdu
                (<code>ur.jalandhry</code>), alongside additional selectable editions.
              </li>
              <li>
                <strong>Hadith Collections:</strong> Loaded on demand from the open-source{' '}
                <code>fawazahmed0/hadith-api</code> edition archive covering Sahih al-Bukhari,
                Sahih Muslim, Jami’ at-Tirmidhi, Sunan Abi Dawud, Sunan an-Nasa’i, Sunan Ibn Majah,
                Muwatta Malik, and Imam al-Nawawi’s Forty Hadith.
              </li>
              <li>
                <strong>Quran & Asma-ul-Husna Audio:</strong> Streamed directly from recognized
                public recitation archives including MP3Quran, QuranicAudio, and Islamic Network CDN.
              </li>
              <li>
                <strong>Prayer Times & Hijri Calendar:</strong> Calculated using the Aladhan API
                (<code>api.aladhan.com</code>) with selectable juristic calculation methods and
                city lookup via Open-Meteo Geocoding.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Privacy-First & Free to Use
            </h2>
            <p>
              We do not require account registration, passwords, or payment to read, listen, or use
              any tool on Al-Hidayah. Your bookmarks, reading progress, Tasbih counts, Khatam
              checklist, and worship tracker entries stay strictly in your own browser storage on
              your device. If you spot any typo, translation display issue, or broken audio link,
              please reach out through our{' '}
              <a
                href="/contact"
                onClick={(e) => navigateTab('contact', e)}
                className="font-semibold text-[#14532D] underline underline-offset-2 dark:text-[#34D399]"
              >
                Contact Us
              </a>{' '}
              page so we can investigate and fix it promptly.
            </p>
          </section>

          <section className="card-surface rounded-2xl p-6">
            <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Publisher & Contact
            </h2>
            <p className="mt-2 text-sm text-[#57534E] dark:text-[#A6A398]">
              Al-Hidayah is independently maintained for the global Muslim community and students of
              knowledge. For inquiries, corrections, or partnership questions, email us at{' '}
              <a
                href={`mailto:${SITE_CONTACT_EMAIL}`}
                className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
              >
                {SITE_CONTACT_EMAIL}
              </a>
              .
            </p>
          </section>
        </article>
      )}

      {/* CONTACT US */}
      {page === 'contact' && (
        <article className="mt-8 space-y-8 text-[15px] leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]">
          <header className="border-b border-[#E3DCCF] pb-6 dark:border-[#242E28]">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
              <Mail className="h-3.5 w-3.5" />
              Get in Touch
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE7] sm:text-5xl">
              Contact Us
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-[#57534E] dark:text-[#A6A398]">
              We welcome feedback, Quran or Hadith text corrections, audio reports, privacy
              requests, copyright notices, and general inquiries. We aim to respond within 2–3
              business days.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="card-surface rounded-2xl p-6">
                <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                  Direct Email
                </h2>
                <p className="mt-2 text-xs text-[#57534E] dark:text-[#A6A398]">
                  For fastest assistance, contact our team directly:
                </p>
                <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-[#E3DCCF] bg-[#F8F5EF] px-3 py-2.5 dark:border-[#2A342E] dark:bg-[#0E1411]">
                  <a
                    href={`mailto:${SITE_CONTACT_EMAIL}`}
                    className="truncate text-sm font-semibold text-[#14532D] hover:underline dark:text-[#34D399]"
                  >
                    {SITE_CONTACT_EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#57534E] hover:bg-[#EAE3D7] dark:text-[#A6A398] dark:hover:bg-[#1E2722] cursor-pointer"
                  >
                    {copiedEmail ? (
                      <Check className="h-4 w-4 text-[#14532D] dark:text-[#34D399]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="card-surface rounded-2xl p-6 text-xs text-[#57534E] dark:text-[#A6A398] space-y-2.5">
                <h2 className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                  How Can We Help?
                </h2>
                <p>
                  <strong className="text-[#1C1917] dark:text-[#F2EFE7]">Content Corrections:</strong>{' '}
                  Include the Surah/Ayah number or Hadith book and narration number.
                </p>
                <p>
                  <strong className="text-[#1C1917] dark:text-[#F2EFE7]">Privacy & GDPR/CCPA:</strong>{' '}
                  Ask about data handling, cookies, or advertising preferences.
                </p>
                <p>
                  <strong className="text-[#1C1917] dark:text-[#F2EFE7]">Copyright / DMCA:</strong>{' '}
                  Identify the exact URL and proof of ownership for swift review.
                </p>
                <p>
                  <strong className="text-[#1C1917] dark:text-[#F2EFE7]">Response Time:</strong>{' '}
                  Typically within 48–72 hours (Monday–Saturday).
                </p>
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="card-surface rounded-2xl p-6 sm:p-8 lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                Send a Message
              </h2>
              <p className="text-xs text-[#57534E] dark:text-[#A6A398]">
                Submitting this form prepares a pre-addressed email draft in your email app so your
                message goes directly to us without storing your personal data on any server.
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                  Your Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Muhammad Ahmed"
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#E3DCCF] bg-[#FFFEFB] px-3 text-sm font-normal text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2C3730] dark:bg-[#0E1411] dark:text-[#F2EFE7]"
                  />
                </label>
                <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                  Email Address
                  <input
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 h-10 w-full rounded-lg border border-[#E3DCCF] bg-[#FFFEFB] px-3 text-sm font-normal text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2C3730] dark:bg-[#0E1411] dark:text-[#F2EFE7]"
                  />
                </label>
              </div>

              <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                Topic
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#E3DCCF] bg-[#FFFEFB] px-3 text-sm font-normal text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2C3730] dark:bg-[#0E1411] dark:text-[#F2EFE7]"
                >
                  <option>General Feedback</option>
                  <option>Quran / Hadith / Translation Correction</option>
                  <option>Audio or Technical Issue</option>
                  <option>Privacy / Cookie / GDPR Request</option>
                  <option>Copyright / DMCA Notice</option>
                  <option>Advertising Inquiry</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                Message
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question, feedback, or exact verse/Hadith reference..."
                  className="mt-1.5 w-full rounded-lg border border-[#E3DCCF] bg-[#FFFEFB] p-3 text-sm font-normal text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2C3730] dark:bg-[#0E1411] dark:text-[#F2EFE7]"
                />
              </label>

              {formError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                  {formError}
                </p>
              )}

              {formReady && (
                <p className="rounded-lg border border-[#14532D]/25 bg-[#14532D]/10 px-3 py-2 text-xs text-[#14532D] dark:border-[#34D399]/30 dark:bg-[#34D399]/10 dark:text-[#34D399]">
                  Your email app should now open with your message addressed to {SITE_CONTACT_EMAIL}.
                  If it did not open, copy our email address on the left and send your note directly.
                </p>
              )}

              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#14532D] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] dark:hover:bg-[#6EE7B7] cursor-pointer"
              >
                <Mail className="h-4 w-4" />
                Open Email Draft
              </button>
            </form>
          </div>
        </article>
      )}

      {/* PRIVACY POLICY */}
      {page === 'privacy' && (
        <article className="mt-8 space-y-6 text-[15px] leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]">
          <header className="border-b border-[#E3DCCF] pb-6 dark:border-[#242E28]">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Last Updated: {LEGAL_EFFECTIVE_DATE}
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE7] sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-[#57534E] dark:text-[#A6A398]">
              Your privacy matters to us. This Privacy Policy explains what information is processed
              when you visit Al-Hidayah, how cookies and third-party advertising partners (including
              Google AdSense) work, and what rights you have.
            </p>
          </header>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              1. Information We Collect & Local-First Design
            </h2>
            <p>
              Al-Hidayah does <strong>not</strong> require user accounts, logins, credit cards, or
              personal profile submissions. We do not operate a backend database that collects your
              name, phone number, or reading history. Features such as bookmarks, last-read verse,
              completed Surahs, theme/font preferences, Digital Tasbih counts, 30-day Khatam checks,
              daily worship logs, and cookie consent choices are stored strictly inside your own
              browser’s <code>localStorage</code> and can be cleared anytime from your browser
              settings.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              2. Google AdSense & Third-Party Advertising Cookies
            </h2>
            <p>
              To help keep Al-Hidayah free for everyone, we may display advertisements served by
              third-party vendors, including <strong>Google AdSense</strong>.
            </p>
            <ul className="list-disc space-y-2 pl-6 text-sm text-[#44403C] dark:text-[#C7C2B7]">
              <li>
                Third-party vendors, including Google, use <strong>cookies</strong> (including the
                Google advertising cookie / DoubleClick cookie) to serve ads based on a user’s prior
                visits to this website or other websites on the Internet.
              </li>
              <li>
                Google’s use of advertising cookies enables it and its partners to serve ads to
                users based on their visit to Al-Hidayah and/or other sites on the Internet.
              </li>
              <li>
                Users may opt out of personalized advertising at any time by visiting{' '}
                <a
                  href="https://adssettings.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
                >
                  Google Ads Settings
                </a>
                . You may also opt out of third-party vendor cookies for personalized advertising by
                visiting{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
                >
                  www.aboutads.info/choices
                </a>
                .
              </li>
              <li>
                Where required by law (including the EEA, UK, and Switzerland), non-essential
                advertising cookies are only activated after you provide consent via our Cookie
                Consent banner. You can change or withdraw your choice anytime using{' '}
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="font-semibold text-[#14532D] underline dark:text-[#34D399] cursor-pointer"
                >
                  Cookie Preferences
                </button>
                .
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              3. Geolocation Data (Optional)
            </h2>
            <p>
              If you choose to click the location button in our Prayer Times tool, your browser
              requests permission to share your approximate latitude and longitude solely to fetch
              accurate local Salah timings from the Aladhan API. We never store your location on any
              server, track your movements, or share your coordinates with advertisers. You may also
              type any city manually without enabling geolocation.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              4. Third-Party Services & Log Files
            </h2>
            <p>
              Like most websites, our hosting infrastructure and external content APIs automatically
              receive standard technical request data (such as IP address, browser type, referring
              page, and timestamp) to deliver content securely and prevent abuse. External services
              used by Al-Hidayah include:
            </p>
            <ul className="list-disc space-y-1.5 pl-6 text-sm text-[#44403C] dark:text-[#C7C2B7]">
              <li>AlQuran Cloud API (Quran text & translations)</li>
              <li>jsDelivr CDN / fawazahmed0/hadith-api (Hadith chapters & translations)</li>
              <li>MP3Quran, QuranicAudio & Islamic Network CDN (Quran & Asma-ul-Husna audio)</li>
              <li>Aladhan API & Open-Meteo Geocoding (Prayer times, Hijri calendar & city lookup)</li>
              <li>Google Fonts (Typography)</li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              5. Your Privacy Rights (GDPR, UK GDPR & CCPA/CPRA)
            </h2>
            <p>
              Depending on your jurisdiction, you have the right to: access, correct, or delete
              personal information; object to or restrict processing; withdraw consent at any time;
              and opt out of the sale or sharing of personal information for cross-context
              behavioral advertising. Al-Hidayah does not sell personal information. For privacy
              inquiries or data requests, email us at{' '}
              <a
                href={`mailto:${SITE_CONTACT_EMAIL}`}
                className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
              >
                {SITE_CONTACT_EMAIL}
              </a>
              .
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              6. Children’s Privacy (COPPA)
            </h2>
            <p>
              Al-Hidayah is a family-friendly educational website and does not knowingly collect
              personal identifiable information from children under the age of 13. If a parent or
              guardian believes personal data has been provided via email correspondence, please
              contact us so we can delete it promptly.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              7. Changes to This Policy & Contact
            </h2>
            <p>
              We may update this Privacy Policy from time to time to reflect regulatory, technical,
              or advertising updates. Any changes will appear on this page with a revised “Last
              Updated” date. Questions? Contact{' '}
              <a
                href={`mailto:${SITE_CONTACT_EMAIL}`}
                className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
              >
                {SITE_CONTACT_EMAIL}
              </a>
              .
            </p>
          </section>
        </article>
      )}

      {/* TERMS OF SERVICE */}
      {page === 'terms' && (
        <article className="mt-8 space-y-6 text-[15px] leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]">
          <header className="border-b border-[#E3DCCF] pb-6 dark:border-[#242E28]">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
              <FileText className="h-3.5 w-3.5" />
              Last Updated: {LEGAL_EFFECTIVE_DATE}
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE7] sm:text-5xl">
              Terms of Service
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-[#57534E] dark:text-[#A6A398]">
              By accessing or using Al-Hidayah, you agree to these Terms of Service. Please read
              them carefully before using the site and its educational tools.
            </p>
          </header>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              1. Acceptable Use
            </h2>
            <p>
              Al-Hidayah is provided free of charge for personal study, worship, reflection, and
              educational purposes. You agree not to misuse the service, attempt unauthorized access,
              disrupt site availability, scrape audio or API resources aggressively, or use the site
              in any manner that violates applicable laws or disrespects sacred texts.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              2. Content, Translations & External Streams
            </h2>
            <p>
              While we make every effort to rely on established public Islamic APIs and recitations,
              translations, prayer calculations, and third-party audio streams are provided “as is”
              without warranty of uninterrupted availability. For details on limitations and
              religious rulings, see our{' '}
              <a
                href="/disclaimer"
                onClick={(e) => navigateTab('disclaimer', e)}
                className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
              >
                Disclaimer
              </a>
              .
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              3. Intellectual Property
            </h2>
            <p>
              The text of the Holy Quran and classical Hadith collections are part of humanity’s
              shared religious heritage. Translations, audio recordings, icons, and third-party
              datasets remain the property of their respective authors, publishers, or public
              archives. The original layout, UI design, interactive tools, and original summaries on
              Al-Hidayah are protected by applicable copyright law.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              4. Advertising & Third-Party Links
            </h2>
            <p>
              Al-Hidayah may display advertisements (such as Google AdSense) and include links to
              external websites or reference sources. We are not responsible for the content,
              accuracy, or privacy practices of external third-party websites.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              5. Limitation of Liability
            </h2>
            <p>
              To the maximum extent permitted by law, Al-Hidayah and its maintainers shall not be
              liable for any direct, indirect, incidental, or consequential damages resulting from
              use of the site, reliance on calculator estimates, prayer timing variances, or
              temporary service interruptions.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              6. Changes & Contact
            </h2>
            <p>
              We may revise these Terms periodically. Continued use of the site constitutes
              acceptance of the updated Terms. Questions may be sent to{' '}
              <a
                href={`mailto:${SITE_CONTACT_EMAIL}`}
                className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
              >
                {SITE_CONTACT_EMAIL}
              </a>
              .
            </p>
          </section>
        </article>
      )}

      {/* DISCLAIMER */}
      {page === 'disclaimer' && (
        <article className="mt-8 space-y-6 text-[15px] leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]">
          <header className="border-b border-[#E3DCCF] pb-6 dark:border-[#242E28]">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
              <ShieldAlert className="h-3.5 w-3.5" />
              Important Notice · {LEGAL_EFFECTIVE_DATE}
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE7] sm:text-5xl">
              Religious, Financial & Content Disclaimer
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-[#57534E] dark:text-[#A6A398]">
              Al-Hidayah provides educational Islamic references and practical calculation helpers.
              It does not replace qualified Islamic scholarship, legal counsel, or medical advice.
            </p>
          </header>

          <section className="card-surface rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Islamic Jurisprudence (Fiqh & Fatwa)
            </h2>
            <p className="text-sm text-[#44403C] dark:text-[#C7C2B7]">
              All Quran reflections, Hadith summaries, Rak’ah tables, and practical guidance on this
              site are intended solely for general educational awareness. Differences of scholarly
              opinion exist across recognized Sunni and wider Islamic schools of thought (madhhabs).
              Always consult a qualified local Imam, Mufti, or Darul Ifta for binding religious
              rulings regarding your personal circumstances.
            </p>
          </section>

          <section className="card-surface rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Zakat, Ushr, Fitrana, Mirath & Fidya Calculators
            </h2>
            <p className="text-sm text-[#44403C] dark:text-[#C7C2B7]">
              Calculator outputs are estimates based on standard formulas and indicative default
              Nisab or staple rates. Precious-metal prices, local wheat/date rates, currency values,
              complex estate heirs, and school-specific rules vary by region and date. Always verify
              gold/silver Nisab with current market rates and confirm final inheritance (Mirath) or
              complex Zakat/Ushr assessments with a qualified scholar or accountant.
            </p>
          </section>

          <section className="card-surface rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Prayer Times & Moon Sighting
            </h2>
            <p className="text-sm text-[#44403C] dark:text-[#C7C2B7]">
              Prayer timings and Hijri dates are astronomically computed via the Aladhan API and may
              differ by a few minutes from your local masjid’s timetable or by 1–2 days from local
              moon sighting announcements (Hilal). Please follow your local mosque and community
              authority for congregational prayers, Ramadan start, and Eid dates.
            </p>
          </section>

          <section className="card-surface rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Health & Well-Being
            </h2>
            <p className="text-sm text-[#44403C] dark:text-[#C7C2B7]">
              Hadith problem solutions covering anxiety, sadness, illness, or hardship offer
              spiritual comfort and prophetic wisdom—not medical, psychological, or financial
              treatment. Seek licensed professional care whenever needed alongside prayer and dua.
            </p>
          </section>
        </article>
      )}

      {/* COOKIE POLICY */}
      {page === 'cookies' && (
        <article className="mt-8 space-y-6 text-[15px] leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]">
          <header className="border-b border-[#E3DCCF] pb-6 dark:border-[#242E28]">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
              <Cookie className="h-3.5 w-3.5" />
              Last Updated: {LEGAL_EFFECTIVE_DATE}
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE7] sm:text-5xl">
              Cookie & Local Storage Policy
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-[#57534E] dark:text-[#A6A398]">
              This policy explains how Al-Hidayah uses browser local storage and how third-party
              advertising cookies may be used with your consent.
            </p>
          </header>

          <div className="overflow-x-auto rounded-2xl border border-[#E3DCCF] bg-[#FFFEFB] dark:border-[#242E28] dark:bg-[#131916]">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="border-b border-[#E3DCCF] bg-[#F4F0E7] text-[#1C1917] dark:border-[#242E28] dark:bg-[#1A221D] dark:text-[#F2EFE7]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Purpose</th>
                  <th className="px-4 py-3 font-semibold">Storage / Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3DCCF] dark:divide-[#242E28]">
                <tr>
                  <td className="px-4 py-3 font-semibold">Essential Local Storage</td>
                  <td className="px-4 py-3">
                    Remembers your theme, font size, preferred Qari, bookmarks, last-read verse,
                    Tasbih counts, Khatam progress, worship logs, and cookie consent choice.
                  </td>
                  <td className="px-4 py-3">Stored on device (<code>localStorage</code>). Always active.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold">Content Cache (PWA)</td>
                  <td className="px-4 py-3">
                    Service worker caches static assets and previously viewed Quran/Hadith pages for
                    faster loading and offline reading.
                  </td>
                  <td className="px-4 py-3">Browser Cache API. Clear anytime in browser settings.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold">Advertising Cookies (Google AdSense)</td>
                  <td className="px-4 py-3">
                    Used by Google and advertising partners to deliver ads, limit repetitive ads,
                    and measure ad performance based on consent.
                  </td>
                  <td className="px-4 py-3">Controlled via Cookie Preferences & Google Ads Settings.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <section className="card-surface flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                Manage Your Cookie Preferences
              </h2>
              <p className="mt-1 text-xs text-[#57534E] dark:text-[#A6A398]">
                Update or withdraw your consent for non-essential advertising cookies anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#14532D] px-5 text-xs font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer"
            >
              <Cookie className="h-4 w-4" />
              Open Cookie Preferences
            </button>
          </section>

          <section className="space-y-2.5 text-sm text-[#44403C] dark:text-[#C7C2B7]">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Browser-Level Controls
            </h2>
            <p>
              You can also block or delete cookies directly in Chrome, Safari, Firefox, Edge, or
              mobile browser settings. Disabling local storage will prevent bookmarks, Tasbih
              counts, and preferences from persisting between sessions.
            </p>
          </section>
        </article>
      )}

      {/* EDITORIAL STANDARDS & DMCA */}
      {page === 'dmca' && (
        <article className="mt-8 space-y-6 text-[15px] leading-relaxed text-[#332E2A] dark:text-[#DFDBD1]">
          <header className="border-b border-[#E3DCCF] pb-6 dark:border-[#242E28]">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
              <Scale className="h-3.5 w-3.5" />
              Transparency & Attribution
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE7] sm:text-5xl">
              Editorial Sources & Copyright / DMCA
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-[#57534E] dark:text-[#A6A398]">
              Full source attribution for the Quran, Hadith, audio, and prayer datasets used on
              Al-Hidayah, plus instructions for copyright or correction notices.
            </p>
          </header>

          <section className="card-surface rounded-2xl p-6 space-y-3 text-sm">
            <h2 className="inline-flex items-center gap-2 font-display text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              <BookOpen className="h-5 w-5 text-[#14532D] dark:text-[#34D399]" />
              Verified Upstream Sources
            </h2>
            <ul className="list-disc space-y-2 pl-6 text-[#44403C] dark:text-[#C7C2B7]">
              <li>Quranic Arabic & translations: <code>api.alquran.cloud/v1</code></li>
              <li>Hadith books & Urdu editions: <code>cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1</code></li>
              <li>Audio recitations: MP3Quran, QuranicAudio, and Islamic Network CDN</li>
              <li>Prayer times & Hijri calendar: <code>api.aladhan.com/v1</code></li>
              <li>City search autocomplete: <code>geocoding-api.open-meteo.com/v1</code></li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              DMCA & Copyright Takedown Procedure
            </h2>
            <p>
              We respect the intellectual property rights of authors, translators, reciters, and
              publishers. If you believe any material accessible through Al-Hidayah infringes your
              copyright, please send a written notice to{' '}
              <a
                href={`mailto:${SITE_CONTACT_EMAIL}`}
                className="font-semibold text-[#14532D] underline dark:text-[#34D399]"
              >
                {SITE_CONTACT_EMAIL}
              </a>{' '}
              containing:
            </p>
            <ol className="list-decimal space-y-1.5 pl-6 text-sm text-[#44403C] dark:text-[#C7C2B7]">
              <li>Identification of the copyrighted work claimed to have been infringed.</li>
              <li>The exact URL or page section on Al-Hidayah where the material appears.</li>
              <li>Your contact details (name, email, and organization if applicable).</li>
              <li>A good-faith statement that the use is not authorized by the copyright owner.</li>
            </ol>
            <p className="text-sm">
              Upon receiving a valid notice, we will promptly review the claim and remove or update
              the referenced content or external link as appropriate.
            </p>
          </section>
        </article>
      )}
    </section>
  );
}
