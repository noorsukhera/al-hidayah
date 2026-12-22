import {
  Bell,
  BellOff,
  Clock,
  CloudSun,
  Loader2,
  LocateFixed,
  MapPin,
  Moon,
  MoonStar,
  Search,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface PrayerTimesMap {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

interface CitySuggestion {
  name: string;
  admin1?: string;
  country: string;
  latitude: number;
  longitude: number;
}

type LocationSource = 'gps' | 'coords' | 'network' | 'city';

interface LocationPrefs {
  city: string;
  country: string;
  lat: number;
  lon: number;
  accuracy?: number;
  label: string;
  source: LocationSource;
  method: number;
  school: number; // 1 = Hanafi, 0 = Shafi'i
}

const STORAGE_KEY = 'alhidayah_prayer_loc_v2';

const DEFAULT_LOC: LocationPrefs = {
  city: 'Lahore',
  country: 'Pakistan',
  lat: 31.5204,
  lon: 74.3587,
  label: 'Lahore, Pakistan',
  source: 'city',
  method: 1,
  school: 1,
};

const QUICK_CITIES = [
  { city: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lon: 39.8262 },
  { city: 'Madinah', country: 'Saudi Arabia', lat: 24.4672, lon: 39.6112 },
  { city: 'Lahore', country: 'Pakistan', lat: 31.5204, lon: 74.3587 },
  { city: 'Karachi', country: 'Pakistan', lat: 24.8607, lon: 67.0011 },
  { city: 'Islamabad', country: 'Pakistan', lat: 33.6844, lon: 73.0479 },
  { city: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708 },
  { city: 'London', country: 'United Kingdom', lat: 51.5072, lon: -0.1276 },
  { city: 'New York', country: 'United States', lat: 40.7128, lon: -74.006 },
  { city: 'Toronto', country: 'Canada', lat: 43.6532, lon: -79.3832 },
  { city: 'Istanbul', country: 'Turkey', lat: 41.0082, lon: 28.9784 },
];

const METHODS = [
  { id: 1, label: 'Karachi (Hanafi / Subcontinent)' },
  { id: 2, label: 'ISNA (North America)' },
  { id: 3, label: 'Muslim World League (MWL)' },
  { id: 4, label: 'Umm al-Qura (Makkah)' },
  { id: 5, label: 'Egyptian General Authority' },
];

const RAKAH_GUIDE = [
  { name: 'Fajr', arabic: 'الفجر', sunnahBefore: '2 Sunnah', fard: '2 Fard', after: '—', nafl: '—', witr: '—', total: '4' },
  { name: 'Dhuhr', arabic: 'الظهر', sunnahBefore: '4 Sunnah', fard: '4 Fard', after: '2 Sunnah', nafl: '2 Nafl', witr: '—', total: '12' },
  { name: 'Asr', arabic: 'العصر', sunnahBefore: '4 Ghair Mu’akkadah', fard: '4 Fard', after: '—', nafl: '—', witr: '—', total: '8' },
  { name: 'Maghrib', arabic: 'المغرب', sunnahBefore: '—', fard: '3 Fard', after: '2 Sunnah', nafl: '2 Nafl', witr: '—', total: '7' },
  { name: 'Isha', arabic: 'العشاء', sunnahBefore: '4 Ghair Mu’akkadah', fard: '4 Fard', after: '2 Sunnah', nafl: '2 Nafl + 2 Nafl', witr: '3 Witr', total: '17' },
  { name: 'Jumu’ah', arabic: 'الجمعة', sunnahBefore: '4 Sunnah', fard: '2 Fard', after: '4 + 2 Sunnah', nafl: '2 Nafl', witr: '—', total: '14' },
];

const OPTIONAL_NAWAFIL = [
  { name: 'Ishraq', rakah: '2–4', timing: '15–20 min after sunrise' },
  { name: 'Duha (Chasht)', rakah: '2–8', timing: 'Mid-morning before Zawal' },
  { name: 'Awwabin', rakah: '6', timing: 'After Maghrib Sunnah' },
  { name: 'Tahajjud', rakah: '2–8', timing: 'Last third of the night' },
];

function formatCoord(lat: number, lon: number, decimals = 4): string {
  return `${Math.abs(lat).toFixed(decimals)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(decimals)}° ${lon >= 0 ? 'E' : 'W'}`;
}

function cleanTime(raw: string): string {
  return (raw || '').split(' ')[0];
}

function parseTimeToDate(hhmm: string, base: Date): Date {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  const d = new Date(base);
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
}

function format12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  let h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr} ${suffix}`;
}

function formatDateHHMM(d: Date): string {
  return format12h(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
}

export function PrayerQiblaView() {
  const [loc, setLoc] = useState<LocationPrefs>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('alhidayah_prayer_loc_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Number.isFinite(Number(parsed.lat)) && Number.isFinite(Number(parsed.lon))) {
          return {
            ...DEFAULT_LOC,
            ...parsed,
            lat: Number(parsed.lat),
            lon: Number(parsed.lon),
            source: (parsed.source as LocationSource) || 'city',
          };
        }
      }
      return DEFAULT_LOC;
    } catch {
      return DEFAULT_LOC;
    }
  });

  const [searchText, setSearchText] = useState('');
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [searchingCity, setSearchingCity] = useState(false);

  const [timings, setTimings] = useState<PrayerTimesMap | null>(null);
  const [hijriLabel, setHijriLabel] = useState('');
  const [gregorianLabel, setGregorianLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [liveAccuracy, setLiveAccuracy] = useState<number | null>(null);
  const [showCoordInput, setShowCoordInput] = useState(false);
  const [coordDraft, setCoordDraft] = useState('');
  const [notice, setNotice] = useState<{ type: 'info' | 'warn'; text: string } | null>(null);
  const [now, setNow] = useState(() => new Date());

  const watchIdRef = useRef<number | null>(null);
  const refineTimerRef = useRef<number | null>(null);

  const [alertsOn, setAlertsOn] = useState(false);
  const lastAlertKeyRef = useRef<string>('');

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (refineTimerRef.current !== null) {
        window.clearTimeout(refineTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  }, [loc]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Debounced global city/town autocomplete via Open-Meteo
  useEffect(() => {
    const q = searchText.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setSearchingCity(false);
      return;
    }
    const timer = setTimeout(async () => {
      setSearchingCity(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`
        );
        const json = await res.json();
        if (Array.isArray(json?.results)) {
          setSuggestions(
            json.results.map((r: { name: string; admin1?: string; country?: string; latitude: number; longitude: number }) => ({
              name: r.name,
              admin1: r.admin1,
              country: r.country || '',
              latitude: Number(r.latitude),
              longitude: Number(r.longitude),
            }))
          );
        } else {
          setSuggestions([]);
        }
      } catch {
        setSuggestions([]);
      } finally {
        setSearchingCity(false);
      }
    }, 320);
    return () => clearTimeout(timer);
  }, [searchText]);

  const fetchByCoords = useCallback(async (target: LocationPrefs) => {
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const timingsRes = await fetch(
        `https://api.aladhan.com/v1/timings?latitude=${target.lat}&longitude=${target.lon}&method=${target.method}&school=${target.school}`,
        { signal: controller.signal }
      );

      if (timingsRes.ok) {
        const json = await timingsRes.json();
        const data = json?.data;
        if (data?.timings) {
          const t = data.timings;
          setTimings({
            Fajr: cleanTime(t.Fajr),
            Sunrise: cleanTime(t.Sunrise),
            Dhuhr: cleanTime(t.Dhuhr),
            Asr: cleanTime(t.Asr),
            Maghrib: cleanTime(t.Maghrib),
            Isha: cleanTime(t.Isha),
          });
        }
        const h = data?.date?.hijri;
        if (h) setHijriLabel(`${h.day} ${h.month?.en || ''} ${h.year} AH`);
        if (data?.date?.readable) setGregorianLabel(data.date.readable);
      } else {
        setNotice({ type: 'warn', text: 'Could not refresh prayer timings. Please try again.' });
      }
    } catch {
      setNotice({ type: 'warn', text: 'Network error while updating prayer times.' });
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchByCoords(loc);
  }, [loc.lat, loc.lon, loc.method, loc.school, fetchByCoords]);

  const detectByNetwork = useCallback(async (reason: string) => {
    try {
      const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
      if (!res.ok) throw new Error('ip lookup failed');
      const data = await res.json();
      const lat = Number(data.latitude);
      const lon = Number(data.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('invalid coords');
      const city = data.city || data.region || 'Detected Area';
      const country = data.country || '';
      setLoc((prev) => ({
        ...prev,
        city,
        country,
        lat,
        lon,
        accuracy: undefined,
        label: country ? `${city}, ${country}` : city,
        source: 'network',
      }));
      setNotice({
        type: 'warn',
        text: `${reason} Showing approximate area (${city}${country ? `, ${country}` : ''}). Search your city or allow Location access for local times.`,
      });
    } catch {
      setNotice({
        type: 'warn',
        text: `${reason} Please search your city or allow Location permission.`,
      });
    } finally {
      setLocating(false);
      setLiveAccuracy(null);
    }
  }, []);

  const reverseGeocodeExact = useCallback(async (lat: number, lon: number) => {
    let locality = 'Current Location';
    let country = '';
    let label = formatCoord(lat, lon, 4);
    try {
      const rev = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
      );
      if (rev.ok) {
        const j = await rev.json();
        const area = j.locality || j.city || j.principalSubdivision || 'Current Location';
        const parentCity = j.city && j.city !== area ? j.city : '';
        country = j.countryName || '';
        locality = area;
        label = [area, parentCity, country].filter(Boolean).join(', ');
      }
    } catch {
      // Keep coordinate label if reverse lookup fails
    }
    return { locality, country, label };
  }, []);

  const handleUseCurrentLocation = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (refineTimerRef.current !== null) {
      window.clearTimeout(refineTimerRef.current);
      refineTimerRef.current = null;
    }

    setLocating(true);
    setLiveAccuracy(null);
    setNotice(null);

    if (!navigator.geolocation) {
      detectByNetwork('This browser does not support location services.');
      return;
    }

    let bestPos: GeolocationPosition | null = null;
    let finalized = false;

    const finalize = async (pos: GeolocationPosition | null) => {
      if (finalized) return;
      finalized = true;
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      if (refineTimerRef.current !== null) {
        window.clearTimeout(refineTimerRef.current);
        refineTimerRef.current = null;
      }
      if (!pos) {
        detectByNetwork('Could not determine your location.');
        return;
      }
      const lat = Number(pos.coords.latitude.toFixed(6));
      const lon = Number(pos.coords.longitude.toFixed(6));
      const accuracy = Math.round(pos.coords.accuracy);
      const { locality, country, label } = await reverseGeocodeExact(lat, lon);

      setLoc((prev) => ({
        ...prev,
        city: locality,
        country,
        lat,
        lon,
        accuracy,
        label,
        source: 'gps',
      }));
      setLiveAccuracy(accuracy);
      setNotice({
        type: 'info',
        text: `Prayer schedule updated for ${label} (${formatCoord(lat, lon, 4)}).`,
      });
      setLocating(false);
    };

    refineTimerRef.current = window.setTimeout(() => {
      finalize(bestPos);
    }, 10000);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const acc = Math.round(pos.coords.accuracy);
        setLiveAccuracy(acc);
        if (!bestPos || pos.coords.accuracy < bestPos.coords.accuracy) {
          bestPos = pos;
        }
        if (pos.coords.accuracy <= 100) {
          finalize(pos);
        }
      },
      (err) => {
        if (bestPos) {
          finalize(bestPos);
          return;
        }
        if (refineTimerRef.current !== null) {
          window.clearTimeout(refineTimerRef.current);
          refineTimerRef.current = null;
        }
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
        finalized = true;
        if (err.code === err.PERMISSION_DENIED) {
          detectByNetwork('Location permission was denied.');
        } else {
          detectByNetwork('GPS signal unavailable.');
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }, [detectByNetwork, reverseGeocodeExact]);

  const handleApplyExactCoords = async (e: React.FormEvent) => {
    e.preventDefault();
    const parts = coordDraft
      .trim()
      .split(/[,\s]+/)
      .map((s) => Number(s));
    if (parts.length < 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1])) {
      setNotice({
        type: 'warn',
        text: 'Enter valid coordinates like "31.5204, 74.3587".',
      });
      return;
    }
    const [rawLat, rawLon] = parts;
    if (Math.abs(rawLat) > 90 || Math.abs(rawLon) > 180) {
      setNotice({
        type: 'warn',
        text: 'Latitude must be between -90 and 90, and longitude between -180 and 180.',
      });
      return;
    }
    const lat = Number(rawLat.toFixed(6));
    const lon = Number(rawLon.toFixed(6));
    const { locality, country, label } = await reverseGeocodeExact(lat, lon);
    setLoc((prev) => ({
      ...prev,
      city: locality,
      country,
      lat,
      lon,
      accuracy: 0,
      label,
      source: 'coords',
    }));
    setShowCoordInput(false);
    setCoordDraft('');
    setNotice({
      type: 'info',
      text: `Coordinates updated to ${formatCoord(lat, lon, 4)}.`,
    });
  };

  const handleSelectCity = (item: CitySuggestion) => {
    const label = [item.name, item.admin1, item.country].filter(Boolean).join(', ');
    setSearchText('');
    setSuggestions([]);
    setNotice(null);
    setLoc((prev) => ({
      ...prev,
      city: item.name,
      country: item.country,
      lat: item.latitude,
      lon: item.longitude,
      accuracy: undefined,
      label,
      source: 'city',
    }));
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelectCity(suggestions[0]);
      return;
    }
    const q = searchText.trim();
    if (q.length < 2) return;
    setSearchingCity(true);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`
      );
      const json = await res.json();
      if (json?.results?.[0]) {
        const r = json.results[0];
        handleSelectCity({
          name: r.name,
          admin1: r.admin1,
          country: r.country || '',
          latitude: Number(r.latitude),
          longitude: Number(r.longitude),
        });
      } else {
        setNotice({ type: 'warn', text: `City "${q}" not found. Try a nearby major town.` });
      }
    } catch {
      setNotice({ type: 'warn', text: 'Unable to search cities right now.' });
    } finally {
      setSearchingCity(false);
    }
  };

  const nextPrayerInfo = useMemo(() => {
    if (!timings) return null;
    const order: Array<{ name: keyof PrayerTimesMap; arabic: string; time: string }> = [
      { name: 'Fajr', arabic: 'الفجر', time: timings.Fajr },
      { name: 'Dhuhr', arabic: 'الظهر', time: timings.Dhuhr },
      { name: 'Asr', arabic: 'العصر', time: timings.Asr },
      { name: 'Maghrib', arabic: 'المغرب', time: timings.Maghrib },
      { name: 'Isha', arabic: 'العشاء', time: timings.Isha },
    ];

    for (let i = 0; i < order.length; i += 1) {
      const p = order[i];
      const dt = parseTimeToDate(p.time, now);
      if (dt.getTime() > now.getTime()) {
        const prev = i > 0 ? parseTimeToDate(order[i - 1].time, now) : parseTimeToDate(order[order.length - 1].time, new Date(now.getTime() - 86400000));
        const span = Math.max(1, dt.getTime() - prev.getTime());
        const elapsed = Math.min(span, Math.max(0, now.getTime() - prev.getTime()));
        return {
          ...p,
          diffMs: dt.getTime() - now.getTime(),
          progressPct: Math.round((elapsed / span) * 100),
          prevName: i > 0 ? order[i - 1].name : 'Isha',
        };
      }
    }

    const tomorrowFajr = parseTimeToDate(timings.Fajr, now);
    tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
    const todayIsha = parseTimeToDate(timings.Isha, now);
    const span = Math.max(1, tomorrowFajr.getTime() - todayIsha.getTime());
    const elapsed = Math.min(span, Math.max(0, now.getTime() - todayIsha.getTime()));
    return {
      name: 'Fajr' as const,
      arabic: 'الفجر',
      time: timings.Fajr,
      diffMs: tomorrowFajr.getTime() - now.getTime(),
      progressPct: Math.round((elapsed / span) * 100),
      prevName: 'Isha',
    };
  }, [timings, now]);

  // Derived sacred times: Ishraq (~15m after Sunrise), Islamic Midnight, Last Third of Night (Tahajjud)
  const spiritualTimes = useMemo(() => {
    if (!timings) return null;
    const sunriseDt = parseTimeToDate(timings.Sunrise, now);
    const ishraqDt = new Date(sunriseDt.getTime() + 15 * 60 * 1000);
    const maghribDt = parseTimeToDate(timings.Maghrib, now);
    const nextFajrDt = parseTimeToDate(timings.Fajr, now);
    nextFajrDt.setDate(nextFajrDt.getDate() + 1);
    const nightDurationMs = Math.max(1, nextFajrDt.getTime() - maghribDt.getTime());
    const midnightDt = new Date(maghribDt.getTime() + nightDurationMs / 2);
    const lastThirdDt = new Date(maghribDt.getTime() + (nightDurationMs * 2) / 3);
    const dhuhrDt = parseTimeToDate(timings.Dhuhr, now);
    const zawalStartDt = new Date(dhuhrDt.getTime() - 10 * 60 * 1000);

    return {
      suhoorEnds: format12h(timings.Fajr),
      ishraq: formatDateHHMM(ishraqDt),
      zawal: formatDateHHMM(zawalStartDt),
      iftar: format12h(timings.Maghrib),
      midnight: formatDateHHMM(midnightDt),
      lastThird: formatDateHHMM(lastThirdDt),
    };
  }, [timings, now]);

  useEffect(() => {
    if (!alertsOn || !timings) return;
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const key = `${now.toDateString()}-${hhmm}`;
    if (lastAlertKeyRef.current === key) return;
    const prayers: Array<[string, string]> = [
      ['Fajr', timings.Fajr],
      ['Dhuhr', timings.Dhuhr],
      ['Asr', timings.Asr],
      ['Maghrib', timings.Maghrib],
      ['Isha', timings.Isha],
    ];
    const hit = prayers.find(([, t]) => t === hhmm);
    if (hit) {
      lastAlertKeyRef.current = key;
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Prayer Time: ${hit[0]}`, {
          body: `It is now ${format12h(hit[1])} in ${loc.label}.`,
          icon: '/pwa-192x192.png',
        });
      }
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 528;
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      } catch {
        // Ignore blocked autoplay
      }
    }
  }, [alertsOn, timings, now, loc.label]);

  const handleToggleAlerts = async () => {
    if (alertsOn) {
      setAlertsOn(false);
      return;
    }
    if ('Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // Fall back to gentle audio chime
      }
    }
    setAlertsOn(true);
  };

  const formatCountdown = (ms: number) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const prayerCards = timings
    ? ([
        { name: 'Fajr', arabic: 'الفجر', time: timings.Fajr, subtitle: 'Dawn · 2S · 2F', Icon: Sunrise },
        { name: 'Sunrise', arabic: 'الشروق', time: timings.Sunrise, subtitle: 'Shuruq · End of Fajr', Icon: CloudSun },
        { name: 'Dhuhr', arabic: 'الظهر', time: timings.Dhuhr, subtitle: 'Noon · 4S · 4F · 2S · 2N', Icon: Sun },
        { name: 'Asr', arabic: 'العصر', time: timings.Asr, subtitle: loc.school === 1 ? 'Afternoon · 4S · 4F' : 'Afternoon · Shafi’i', Icon: Clock },
        { name: 'Maghrib', arabic: 'المغرب', time: timings.Maghrib, subtitle: 'Sunset · 3F · 2S · 2N', Icon: Sunset },
        { name: 'Isha', arabic: 'العشاء', time: timings.Isha, subtitle: 'Night · 4S · 4F · 2S · 2N · 3W · 2N', Icon: Moon },
      ] as const)
    : [];

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E3DCCF] pb-7 dark:border-[#242E28]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7432] dark:text-[#D4B06A]">
            Daily Salah Sanctuary · Live Timetable
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F2EFE7] sm:text-5xl">
            Prayer Times
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#57534E] dark:text-[#A6A398]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#1C1917] dark:text-[#F2EFE7]">
              <MapPin className="h-4 w-4 text-[#14532D] dark:text-[#34D399]" />
              {loc.label}
            </span>
            {hijriLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{hijriLabel}</span>
              </>
            )}
            {gregorianLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{gregorianLabel}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={locating}
            onClick={handleUseCurrentLocation}
            className="inline-flex items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#166534] disabled:opacity-60 dark:bg-[#34D399] dark:text-[#0B120E] dark:hover:bg-[#6EE7B7] cursor-pointer"
          >
            {locating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LocateFixed className="h-3.5 w-3.5" />}
            {locating
              ? liveAccuracy !== null
                ? `Locating (±${liveAccuracy}m)...`
                : 'Detecting Location...'
              : 'Use My Location'}
          </button>

          <button
            type="button"
            onClick={() => setShowCoordInput((v) => !v)}
            className="card-surface inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2.5 text-xs font-semibold text-[#57534E] transition-colors hover:text-[#14532D] dark:text-[#A6A398] dark:hover:text-[#34D399] cursor-pointer"
          >
            Coordinates
          </button>

          <button
            type="button"
            onClick={handleToggleAlerts}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              alertsOn
                ? 'border-[#14532D] bg-[#EEF4F0] text-[#14532D] dark:border-[#34D399] dark:bg-[#172820] dark:text-[#6EE7B7]'
                : 'border-[#E3DCCF] bg-[#FFFEFB] text-[#57534E] hover:text-[#1C1917] dark:border-[#242E28] dark:bg-[#141B17] dark:text-[#A6A398]'
            }`}
          >
            {alertsOn ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
            {alertsOn ? 'Alerts On' : 'Prayer Alerts'}
          </button>
        </div>
      </div>

      {showCoordInput && (
        <form
          onSubmit={handleApplyExactCoords}
          className="card-surface mt-5 flex flex-col gap-2.5 rounded-xl p-4 sm:flex-row sm:items-center"
        >
          <input
            type="text"
            value={coordDraft}
            onChange={(e) => setCoordDraft(e.target.value)}
            placeholder="Paste latitude, longitude (e.g. 31.5204, 74.3587)"
            className="h-10 flex-1 rounded-lg border border-[#E3DCCF] bg-[#F7F4EE] px-3.5 font-mono text-xs text-[#1C1917] focus:border-[#14532D] focus:outline-none dark:border-[#2B3630] dark:bg-[#0D120F] dark:text-[#F2EFE7]"
          />
          <button
            type="submit"
            className="h-10 rounded-lg bg-[#14532D] px-5 text-xs font-semibold text-white hover:bg-[#166534] dark:bg-[#34D399] dark:text-[#0B120E] cursor-pointer whitespace-nowrap"
          >
            Apply Coordinates
          </button>
        </form>
      )}

      {/* Refined City Search & Calculation Controls */}
      <form onSubmit={handleSearchSubmit} className="card-surface mt-6 rounded-2xl p-5">
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search any city or town worldwide..."
              className="h-11 w-full rounded-lg border border-[#E3DCCF] bg-[#F7F4EE] pl-10 pr-10 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#14532D] focus:outline-none dark:border-[#2B3630] dark:bg-[#0D120F] dark:text-[#F2EFE7]"
            />
            {searchingCity && (
              <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#14532D] dark:text-[#34D399]" />
            )}

            {suggestions.length > 0 && (
              <div className="card-surface absolute left-0 right-0 top-12 z-30 divide-y divide-[#E3DCCF]/70 overflow-hidden rounded-xl shadow-2xl dark:divide-[#242E28]">
                {suggestions.map((item, idx) => (
                  <button
                    key={`${item.name}-${item.latitude}-${idx}`}
                    type="button"
                    onClick={() => handleSelectCity(item)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs transition-colors hover:bg-[#F7F4EE] dark:hover:bg-[#1B241E] cursor-pointer"
                  >
                    <span className="font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                      {item.name}
                      {item.admin1 ? `, ${item.admin1}` : ''}
                      {item.country ? `, ${item.country}` : ''}
                    </span>
                    <span className="shrink-0 text-[11px] text-[#78716C] tabular-nums">
                      {formatCoord(item.latitude, item.longitude, 2)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <select
            aria-label="Calculation method"
            value={loc.method}
            onChange={(e) => setLoc((prev) => ({ ...prev, method: Number(e.target.value) }))}
            className="h-11 rounded-lg border border-[#E3DCCF] bg-[#F7F4EE] px-3 text-xs font-medium text-[#1C1917] focus:border-[#14532D] focus:outline-none md:col-span-3 dark:border-[#2B3630] dark:bg-[#0D120F] dark:text-[#F2EFE7]"
          >
            {METHODS.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>

          <select
            aria-label="Asr juristic school"
            value={loc.school}
            onChange={(e) => setLoc((prev) => ({ ...prev, school: Number(e.target.value) }))}
            className="h-11 rounded-lg border border-[#E3DCCF] bg-[#F7F4EE] px-3 text-xs font-medium text-[#1C1917] focus:border-[#14532D] focus:outline-none md:col-span-3 dark:border-[#2B3630] dark:bg-[#0D120F] dark:text-[#F2EFE7]"
          >
            <option value={1}>Hanafi Asr</option>
            <option value={0}>Shafi’i / Maliki / Hanbali Asr</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#E3DCCF]/70 pt-3.5 text-xs text-[#57534E] dark:border-[#242E28] dark:text-[#A6A398]">
          <span className="text-[11px] uppercase tracking-wider text-[#78716C]">Cities:</span>
          {QUICK_CITIES.map((c) => {
            const active = loc.city.toLowerCase() === c.city.toLowerCase();
            return (
              <button
                key={c.city}
                type="button"
                onClick={() => {
                  setNotice(null);
                  setLoc((prev) => ({
                    ...prev,
                    city: c.city,
                    country: c.country,
                    lat: c.lat,
                    lon: c.lon,
                    label: `${c.city}, ${c.country}`,
                    source: 'city',
                  }));
                }}
                className={`cursor-pointer transition-colors ${
                  active
                    ? 'font-semibold text-[#14532D] underline underline-offset-4 dark:text-[#34D399]'
                    : 'font-medium text-[#57534E] hover:text-[#1C1917] dark:text-[#A6A398] dark:hover:text-[#F2EFE7]'
                }`}
              >
                {c.city}
              </button>
            );
          })}
        </div>
      </form>

      {notice && (
        <div
          className={`mt-4 rounded-xl border px-4 py-3 text-xs ${
            notice.type === 'warn'
              ? 'border-amber-300/80 bg-amber-50/90 text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-200'
              : 'border-[#14532D]/20 bg-[#EEF4F0] text-[#14532D] dark:border-[#34D399]/25 dark:bg-[#14251C] dark:text-[#6EE7B7]'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Hero Row: Next Prayer Countdown + Sacred Day & Night Times */}
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="card-emerald relative overflow-hidden rounded-2xl p-7 text-white sm:p-8 lg:col-span-7">
          <div className="geometric-lattice pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="relative z-10 flex h-full flex-col justify-between gap-6">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E6CB8E]">
                  Upcoming Prayer
                </p>
                <div className="mt-2 flex items-baseline gap-4">
                  <h2 className="font-display text-5xl font-semibold tracking-tight sm:text-6xl">
                    {nextPrayerInfo ? nextPrayerInfo.name : '—'}
                  </h2>
                  {nextPrayerInfo && (
                    <span className="font-arabic text-3xl text-[#E6CB8E]/90 leading-none">
                      {nextPrayerInfo.arabic}
                    </span>
                  )}
                </div>
                {nextPrayerInfo && (
                  <p className="mt-1.5 text-sm font-medium text-white/80 tabular-nums">
                    Begins at <span className="font-semibold text-white">{format12h(nextPrayerInfo.time)}</span>
                  </p>
                )}
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
                  Time Remaining
                </p>
                <p className="mt-2 font-mono text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">
                  {nextPrayerInfo ? formatCountdown(nextPrayerInfo.diffMs) : '--:--:--'}
                </p>
                <p className="mt-1.5 text-xs text-white/70 tabular-nums">
                  Local clock · {now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}
                </p>
              </div>
            </div>

            {nextPrayerInfo && (
              <div>
                <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-white/75">
                  <span>Since {nextPrayerInfo.prevName}</span>
                  <span className="tabular-nums">{nextPrayerInfo.progressPct}% elapsed</span>
                  <span>{nextPrayerInfo.name}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D4B06A] to-[#F3DFB0] transition-all duration-500"
                    style={{ width: `${nextPrayerInfo.progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sacred Day & Night Benchmarks */}
        <div className="card-surface flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7432] dark:text-[#D4B06A]">
              Fasting & Night Benchmarks
            </p>
            <h3 className="mt-1 font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Day & Qiyam Windows
            </h3>
          </div>

          {spiritualTimes ? (
            <dl className="mt-5 divide-y divide-[#E3DCCF] text-sm dark:divide-[#242E28]">
              {[
                { label: 'Suhoor Ends (Fajr)', value: spiritualTimes.suhoorEnds, hint: 'Dawn fast start' },
                { label: 'Ishraq Window', value: spiritualTimes.ishraq, hint: '15 min after sunrise' },
                { label: 'Zawal (Midday)', value: spiritualTimes.zawal, hint: 'Pause before Dhuhr' },
                { label: 'Iftar (Maghrib)', value: spiritualTimes.iftar, hint: 'Break fast at sunset' },
                { label: 'Islamic Midnight', value: spiritualTimes.midnight, hint: 'Midpoint to Fajr' },
                { label: 'Last Third (Tahajjud)', value: spiritualTimes.lastThird, hint: 'Most blessed night hour' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 py-2.5">
                  <div>
                    <dt className="font-medium text-[#1C1917] dark:text-[#F2EFE7]">{row.label}</dt>
                    <dd className="text-[11px] text-[#78716C] dark:text-[#8E8B82]">{row.hint}</dd>
                  </div>
                  <dd className="font-mono text-sm font-semibold text-[#14532D] tabular-nums dark:text-[#34D399]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="flex flex-1 items-center justify-center py-10 text-xs text-[#78716C]">
              Loading benchmarks...
            </div>
          )}
        </div>
      </div>

      {/* 6-Card Architectural Prayer Schedule */}
      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
            Today’s Schedule
          </h2>
          <span className="text-xs text-[#78716C] tabular-nums">
            {formatCoord(loc.lat, loc.lon, 3)}
          </span>
        </div>

        {loading ? (
          <div className="card-surface flex items-center justify-center rounded-2xl p-14 text-sm text-[#57534E] dark:text-[#A6A398]">
            <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-[#14532D] dark:text-[#34D399]" />
            Refreshing prayer schedule...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {prayerCards.map(({ name, arabic, time, subtitle, Icon }) => {
              const isNext = nextPrayerInfo?.name === name;
              return (
                <article
                  key={name}
                  className={`relative overflow-hidden rounded-2xl p-6 transition-all ${
                    isNext ? 'card-emerald text-white' : 'card-interactive'
                  }`}
                >
                  {isNext && (
                    <div className="geometric-lattice pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />
                  )}
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                          isNext
                            ? 'bg-white/15 text-[#E6CB8E]'
                            : 'bg-[#F1ECE2] text-[#14532D] dark:bg-[#1C2620] dark:text-[#34D399]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p
                          className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${
                            isNext ? 'text-[#E6CB8E]' : 'text-[#78716C] dark:text-[#8E8B82]'
                          }`}
                        >
                          {isNext ? 'Next Prayer' : subtitle.split(' · ')[0]}
                        </p>
                        <h3
                          className={`font-display text-2xl font-semibold leading-tight ${
                            isNext ? 'text-white' : 'text-[#1C1917] dark:text-[#F2EFE7]'
                          }`}
                        >
                          {name}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`font-arabic text-2xl leading-none ${
                        isNext ? 'text-[#E6CB8E]/90' : 'text-[#9A7432] dark:text-[#D4B06A]'
                      }`}
                    >
                      {arabic}
                    </span>
                  </div>

                  <div className="relative z-10 mt-6 flex items-baseline justify-between gap-2 border-t pt-4 border-current/10">
                    <p
                      className={`font-mono text-2xl font-semibold tabular-nums ${
                        isNext ? 'text-white' : 'text-[#1C1917] dark:text-[#F2EFE7]'
                      }`}
                    >
                      {format12h(time)}
                    </p>
                    <p
                      className={`text-xs ${
                        isNext ? 'text-white/80' : 'text-[#78716C] dark:text-[#8E8B82]'
                      }`}
                    >
                      {subtitle.split(' · ')[1] || ''}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Editorial Rak'ah Reference Strip */}
      <div className="card-surface mt-8 overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3DCCF] px-6 py-5 dark:border-[#242E28]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7432] dark:text-[#D4B06A]">
              Quick Reference
            </p>
            <h3 className="mt-0.5 font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
              Daily Salah Rak’ah Summary
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#57534E] dark:text-[#A6A398]">
            <MoonStar className="h-3.5 w-3.5 text-[#9A7432] dark:text-[#D4B06A]" />
            Standard Hanafi & Sunnah units
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E3DCCF]/70 bg-[#F7F4EE]/60 text-[11px] uppercase tracking-[0.14em] text-[#78716C] dark:border-[#242E28] dark:bg-[#0D120F]/50 dark:text-[#8E8B82]">
                <th className="px-6 py-3 font-semibold">Prayer</th>
                <th className="px-3 py-3 font-semibold">Before Fard</th>
                <th className="px-3 py-3 font-semibold">Fard</th>
                <th className="px-3 py-3 font-semibold">Sunnah After</th>
                <th className="px-3 py-3 font-semibold">Nafl (Nawafil)</th>
                <th className="px-3 py-3 font-semibold">Witr</th>
                <th className="px-6 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3DCCF]/70 dark:divide-[#242E28]">
              {RAKAH_GUIDE.map((row) => (
                <tr key={row.name} className="transition-colors hover:bg-[#F7F4EE]/55 dark:hover:bg-[#1A221D]">
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    <span className="font-display text-lg font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                      {row.name}
                    </span>
                    <span className="ml-2.5 font-arabic text-base text-[#14532D] dark:text-[#34D399]">
                      {row.arabic}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 text-xs text-[#57534E] dark:text-[#A6A398]">{row.sunnahBefore}</td>
                  <td className="px-3 py-3.5 text-xs font-semibold text-[#14532D] dark:text-[#34D399]">{row.fard}</td>
                  <td className="px-3 py-3.5 text-xs text-[#57534E] dark:text-[#A6A398]">{row.after}</td>
                  <td className="px-3 py-3.5 text-xs font-medium text-[#9A7432] dark:text-[#D4B06A]">{row.nafl}</td>
                  <td className="px-3 py-3.5 text-xs text-[#57534E] dark:text-[#A6A398]">{row.witr}</td>
                  <td className="px-6 py-3.5 text-right font-mono text-xs font-semibold text-[#1C1917] tabular-nums dark:text-[#F2EFE7]">
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#E3DCCF] bg-[#F7F4EE]/55 px-6 py-4 dark:border-[#242E28] dark:bg-[#0D120F]/45">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7432] dark:text-[#D4B06A]">
            Optional Daily Nawafil
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {OPTIONAL_NAWAFIL.map((n) => (
              <div key={n.name} className="flex flex-col">
                <span className="font-semibold text-[#1C1917] dark:text-[#F2EFE7]">
                  {n.name} · <span className="text-[#14532D] dark:text-[#34D399] tabular-nums">{n.rakah} Rak’ah</span>
                </span>
                <span className="text-[11px] text-[#78716C] dark:text-[#8E8B82]">{n.timing}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-[#78716C] dark:text-[#8E8B82]">
            Note: In Isha, 2 Nafl are prayed after the 2 Sunnah Mu’akkadah and 2 optional Nafl after the 3 Witr. No Nafl is prayed between Fajr Fard and sunrise, or between Asr Fard and Maghrib.
          </p>
        </div>
      </div>
    </section>
  );
}
