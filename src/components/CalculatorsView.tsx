import { Calculator, Info, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';

export type CalculatorTab = 'zakat' | 'ushr' | 'fitrana' | 'mirath' | 'fidya';

interface CalculatorsViewProps {
  initialTab?: CalculatorTab;
  onTabChange?: (tab: CalculatorTab) => void;
}

const CURRENCIES: Record<string, { symbol: string; silverNisab: number; goldNisab: number; fitrWheat: number; mealCost: number }> = {
  PKR: { symbol: 'Rs ', silverNisab: 155000, goldNisab: 2250000, fitrWheat: 300, mealCost: 350 },
  USD: { symbol: '$', silverNisab: 550, goldNisab: 7800, fitrWheat: 12, mealCost: 10 },
  GBP: { symbol: '£', silverNisab: 440, goldNisab: 6200, fitrWheat: 7, mealCost: 6 },
  EUR: { symbol: '€', silverNisab: 510, goldNisab: 7200, fitrWheat: 10, mealCost: 8 },
};

const USHR_RATES = [
  { id: 'rain', label: 'Rain-Fed / Natural (Ushr)', rate: 0.1, desc: 'Land irrigated naturally by rain, springs, or river flooding (10% — 1/10).' },
  { id: 'irrigated', label: 'Artificially Irrigated (Nisf Ushr)', rate: 0.05, desc: 'Tube-well, pump, canal fee, or purchased water irrigation (5% — 1/20).' },
  { id: 'mixed', label: 'Mixed Irrigation', rate: 0.075, desc: 'Roughly half rain-fed and half artificially irrigated (7.5%).' },
] as const;

const WEIGHT_UNITS = [
  { id: 'kg', label: 'Kilograms (kg)', toKg: 1 },
  { id: 'maund', label: 'Maunds (40 kg)', toKg: 40 },
  { id: 'ton', label: 'Metric Tons (1,000 kg)', toKg: 1000 },
] as const;

const FITR_STAPLES = [
  { id: 'wheat', label: 'Wheat / Flour (~2 kg)', multiplier: 1 },
  { id: 'barley', label: 'Barley (~3.5 kg)', multiplier: 1.75 },
  { id: 'dates', label: 'Dates (~3.5 kg)', multiplier: 4.5 },
  { id: 'raisins', label: 'Raisins (~3.5 kg)', multiplier: 6 },
] as const;

function num(v: string): number {
  const n = parseFloat(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function CalculatorsView({ initialTab = 'ushr', onTabChange }: CalculatorsViewProps) {
  const [activeTab, setActiveTab] = useState<CalculatorTab>(initialTab);
  const [currency, setCurrency] = useState<keyof typeof CURRENCIES>('PKR');
  const cur = CURRENCIES[currency];

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Zakat state
  const [zCash, setZCash] = useState('');
  const [zGold, setZGold] = useState('');
  const [zSilver, setZSilver] = useState('');
  const [zInv, setZInv] = useState('');
  const [zInvGoods, setZInvGoods] = useState('');
  const [zDebt, setZDebt] = useState('');
  const [nisabType, setNisabType] = useState<'silver' | 'gold'>('silver');

  const zAssets = num(zCash) + num(zGold) + num(zSilver) + num(zInv) + num(zInvGoods);
  const zNet = Math.max(0, zAssets - num(zDebt));
  const zThreshold = nisabType === 'silver' ? cur.silverNisab : cur.goldNisab;
  const zDue = zNet >= zThreshold ? zNet * 0.025 : 0;

  // Ushr state
  const [ushrType, setUshrType] = useState<(typeof USHR_RATES)[number]['id']>('irrigated');
  const [cropName, setCropName] = useState('Wheat');
  const [cropQty, setCropQty] = useState('');
  const [cropUnit, setCropUnit] = useState<(typeof WEIGHT_UNITS)[number]['id']>('maund');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [harvestCost, setHarvestCost] = useState('');
  const [deductExpenses, setDeductExpenses] = useState(false);
  const [applyUshrNisab, setApplyUshrNisab] = useState(true);

  const unitInfo = WEIGHT_UNITS.find((u) => u.id === cropUnit)!;
  const rateInfo = USHR_RATES.find((r) => r.id === ushrType)!;
  const qtyVal = num(cropQty);
  const totalKg = qtyVal * unitInfo.toKg;
  const grossCropValue = qtyVal * num(pricePerUnit);
  const netCropValue = deductExpenses ? Math.max(0, grossCropValue - num(harvestCost)) : grossCropValue;
  const ushrNisabKg = 653; // 5 Wasq approx
  const meetsUshrNisab = !applyUshrNisab || totalKg >= ushrNisabKg || (grossCropValue > 0 && qtyVal === 0);
  const ushrWeightDue = meetsUshrNisab ? qtyVal * rateInfo.rate : 0;
  const ushrWeightDueKg = meetsUshrNisab ? totalKg * rateInfo.rate : 0;
  const ushrCashDue = meetsUshrNisab ? netCropValue * rateInfo.rate : 0;

  // Fitrana state
  const [familyCount, setFamilyCount] = useState('4');
  const [stapleId, setStapleId] = useState<(typeof FITR_STAPLES)[number]['id']>('wheat');
  const [customFitrRate, setCustomFitrRate] = useState('');
  const staple = FITR_STAPLES.find((s) => s.id === stapleId)!;
  const effectiveFitrPerPerson = customFitrRate ? num(customFitrRate) : Math.round(cur.fitrWheat * staple.multiplier);
  const totalFitr = Math.max(0, Math.floor(num(familyCount))) * effectiveFitrPerPerson;

  // Fidya / Kaffarah state
  const [fidyaMode, setFidyaMode] = useState<'fidya' | 'kaffarah'>('fidya');
  const [missedDays, setMissedDays] = useState('1');
  const [mealCostInput, setMealCostInput] = useState('');
  const effectiveMealCost = mealCostInput ? num(mealCostInput) : cur.mealCost;
  const mealsPerDay = fidyaMode === 'fidya' ? 2 : 60;
  const totalMeals = Math.max(0, Math.floor(num(missedDays))) * mealsPerDay;
  const totalFidya = totalMeals * effectiveMealCost;

  // Mirath (Simplified Islamic Inheritance) state
  const [estateValue, setEstateValue] = useState('');
  const [burialCost, setBurialCost] = useState('');
  const [estateDebts, setEstateDebts] = useState('');
  const [wassiyah, setWassiyah] = useState('');
  const [spouse, setSpouse] = useState<'none' | 'husband' | 'wife'>('wife');
  const [hasFather, setHasFather] = useState(true);
  const [hasMother, setHasMother] = useState(true);
  const [sons, setSons] = useState('1');
  const [daughters, setDaughters] = useState('1');

  const nSons = Math.max(0, Math.floor(num(sons)));
  const nDaughters = Math.max(0, Math.floor(num(daughters)));
  const hasChildren = nSons + nDaughters > 0;
  const netBeforeWill = Math.max(0, num(estateValue) - num(burialCost) - num(estateDebts));
  const maxWill = netBeforeWill / 3;
  const rawWill = num(wassiyah);
  const validWill = Math.min(rawWill, maxWill);
  const distributable = Math.max(0, netBeforeWill - validWill);

  // Compute Faraid shares (common standard cases: Spouse, Father, Mother, Sons, Daughters)
  const shareRows: Array<{ label: string; count: number; frac: string; ratio: number }> = [];
  let fixedSum = 0;

  let spouseRatio = 0;
  let spouseFrac = '0';
  if (spouse === 'husband') {
    spouseRatio = hasChildren ? 1 / 4 : 1 / 2;
    spouseFrac = hasChildren ? '1/4' : '1/2';
  } else if (spouse === 'wife') {
    spouseRatio = hasChildren ? 1 / 8 : 1 / 4;
    spouseFrac = hasChildren ? '1/8' : '1/4';
  }
  if (spouseRatio > 0) fixedSum += spouseRatio;

  let motherRatio = 0;
  let motherFrac = '0';
  if (hasMother) {
    motherRatio = hasChildren ? 1 / 6 : spouse !== 'none' && hasFather ? (1 - spouseRatio) / 3 : 1 / 3;
    motherFrac = hasChildren ? '1/6' : spouse !== 'none' && hasFather ? '1/3 of remainder' : '1/3';
    fixedSum += motherRatio;
  }

  let fatherFixed = 0;
  let fatherAsabah = false;
  if (hasFather) {
    if (hasChildren) {
      fatherFixed = 1 / 6;
      fixedSum += fatherFixed;
    }
    if (nSons === 0) {
      fatherAsabah = true;
    }
  }

  let daughtersFixed = 0;
  if (nSons === 0 && nDaughters > 0) {
    daughtersFixed = nDaughters === 1 ? 1 / 2 : 2 / 3;
    fixedSum += daughtersFixed;
  }

  // Handle Awl proportional scaling when fixed shares exceed 1
  const awlScale = fixedSum > 1 ? 1 / fixedSum : 1;
  const remainder = Math.max(0, 1 - fixedSum * awlScale);

  let finalFatherRatio = fatherFixed * awlScale;
  let finalDaughterTotal = daughtersFixed * awlScale;
  let finalSonTotal = 0;

  if (nSons > 0) {
    const units = nSons * 2 + nDaughters;
    finalSonTotal = (remainder * (nSons * 2)) / units;
    finalDaughterTotal = (remainder * nDaughters) / units;
  } else if (fatherAsabah) {
    finalFatherRatio += remainder;
  }

  if (spouseRatio > 0) {
    shareRows.push({
      label: spouse === 'husband' ? 'Husband' : 'Wife',
      count: 1,
      frac: fixedSum > 1 ? `${spouseFrac} (Awl adjusted)` : spouseFrac,
      ratio: spouseRatio * awlScale,
    });
  }
  if (hasMother) {
    shareRows.push({
      label: 'Mother',
      count: 1,
      frac: fixedSum > 1 ? `${motherFrac} (Awl adjusted)` : motherFrac,
      ratio: motherRatio * awlScale,
    });
  }
  if (hasFather) {
    shareRows.push({
      label: 'Father',
      count: 1,
      frac: nSons > 0 ? '1/6' : fatherAsabah ? '1/6 + Residue' : '1/6',
      ratio: finalFatherRatio,
    });
  }
  if (nSons > 0) {
    shareRows.push({
      label: nSons === 1 ? 'Son' : 'Sons',
      count: nSons,
      frac: 'Residue (2 shares each)',
      ratio: finalSonTotal,
    });
  }
  if (nDaughters > 0) {
    shareRows.push({
      label: nDaughters === 1 ? 'Daughter' : 'Daughters',
      count: nDaughters,
      frac: nSons > 0 ? 'Residue (1 share each)' : nDaughters === 1 ? '1/2' : '2/3 shared',
      ratio: finalDaughterTotal,
    });
  }

  const TABS: Array<{ id: CalculatorTab; label: string }> = [
    { id: 'ushr', label: 'Ushr (Agriculture)' },
    { id: 'zakat', label: 'Zakat (2.5%)' },
    { id: 'fitrana', label: 'Fitrana' },
    { id: 'mirath', label: 'Mirath (Inheritance)' },
    { id: 'fidya', label: 'Fidya & Kaffarah' },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DFD5] pb-6 dark:border-[#252D28]">
        <div>
          <p className="text-xs font-medium text-[#14532D] dark:text-[#34D399]">
            Al-Hidayah Financial & Fiqh Suite
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#1C1917] dark:text-[#F0ECE3] sm:text-5xl">
            Islamic Calculators
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#57534E] dark:text-[#A3A096]">
            Calculate Ushr on agricultural harvests, annual Zakat, Sadaqah al-Fitr, Fidya & Kaffarah,
            and standard Mirath inheritance shares instantly.
          </p>
        </div>

        <label className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
          Currency
          <select
            value={currency}
            onChange={(e) => {
              setCurrency(e.target.value as keyof typeof CURRENCIES);
              setCustomFitrRate('');
              setMealCostInput('');
            }}
            className="ml-2 h-9 rounded-md border border-[#E4DFD5] bg-white px-3 text-xs font-semibold text-[#1C1917] dark:border-[#2C352F] dark:bg-[#161C18] dark:text-[#F0ECE3]"
          >
            {Object.keys(CURRENCIES).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-1 rounded-md bg-[#EBE6DF] p-1 dark:bg-[#1B221E] w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setActiveTab(t.id);
              onTabChange?.(t.id);
            }}
            className={`rounded px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === t.id
                ? 'bg-white text-[#1C1917] shadow-xs dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                : 'text-[#57534E] hover:text-[#1C1917] dark:text-[#A3A096] dark:hover:text-[#F0ECE3]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* USHR CALCULATOR */}
      {activeTab === 'ushr' && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              Ushr — Agricultural Harvest Details
            </h2>
            <p className="mt-1 text-xs text-[#57534E] dark:text-[#A3A096]">
              Obligatory tithe on crops such as wheat, rice, sugarcane, cotton, maize, fruits & vegetables.
            </p>

            {/* Irrigation Type */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {USHR_RATES.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setUshrType(opt.id)}
                  className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                    ushrType === opt.id
                      ? 'border-[#14532D] bg-[#EEF4F0] dark:border-[#34D399] dark:bg-[#172820]'
                      : 'border-[#E4DFD5] bg-[#F8F6F1] hover:border-[#14532D]/40 dark:border-[#252D28] dark:bg-[#1B221E]'
                  }`}
                >
                  <p className="text-lg font-bold text-[#14532D] dark:text-[#34D399] tabular-nums">
                    {(opt.rate * 100).toFixed(opt.rate === 0.075 ? 1 : 0)}%
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                    {opt.label.split('(')[0].trim()}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-[#57534E] dark:text-[#A3A096]">
                    {opt.desc}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Crop Name
                <input
                  type="text"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  placeholder="Wheat, Rice, Cotton..."
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm text-[#1C1917] dark:border-[#2C352F] dark:bg-[#1D2420] dark:text-[#F0ECE3]"
                />
              </label>

              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Measurement Unit
                <select
                  value={cropUnit}
                  onChange={(e) => setCropUnit(e.target.value as (typeof WEIGHT_UNITS)[number]['id'])}
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm text-[#1C1917] dark:border-[#2C352F] dark:bg-[#1D2420] dark:text-[#F0ECE3]"
                >
                  {WEIGHT_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Total Harvest Quantity ({cropUnit})
                <input
                  type="number"
                  min="0"
                  value={cropQty}
                  onChange={(e) => setCropQty(e.target.value)}
                  placeholder="e.g. 100"
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm text-[#1C1917] tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420] dark:text-[#F0ECE3]"
                />
              </label>

              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Market Price per {cropUnit} ({cur.symbol.trim()})
                <input
                  type="number"
                  min="0"
                  value={pricePerUnit}
                  onChange={(e) => setPricePerUnit(e.target.value)}
                  placeholder="e.g. 3900"
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm text-[#1C1917] tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420] dark:text-[#F0ECE3]"
                />
              </label>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-[#E4DFD5] pt-4 text-xs text-[#57534E] dark:border-[#252D28] dark:text-[#A3A096]">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={applyUshrNisab}
                  onChange={(e) => setApplyUshrNisab(e.target.checked)}
                  className="h-4 w-4 accent-[#14532D]"
                />
                <span>Apply Nisab threshold (5 Wasq ≈ 653 kg / 16.3 Maunds — uncheck for Hanafi view)</span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deductExpenses}
                  onChange={(e) => setDeductExpenses(e.target.checked)}
                  className="h-4 w-4 accent-[#14532D]"
                />
                <span>Deduct harvesting / transport costs before calculating cash Ushr</span>
              </label>

              {deductExpenses && (
                <label className="block max-w-xs pt-1 text-xs font-medium">
                  Harvest / Input Expenses ({cur.symbol.trim()})
                  <input
                    type="number"
                    min="0"
                    value={harvestCost}
                    onChange={(e) => setHarvestCost(e.target.value)}
                    placeholder="0"
                    className="mt-1 h-9 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm text-[#1C1917] tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420] dark:text-[#F0ECE3]"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Ushr Summary · {cropName || 'Crop'}
              </p>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#57534E] dark:text-[#A3A096]">Total Harvest Weight</dt>
                  <dd className="font-semibold text-[#1C1917] dark:text-[#F0ECE3] tabular-nums">
                    {totalKg.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#57534E] dark:text-[#A3A096]">Applicable Rate</dt>
                  <dd className="font-semibold text-[#14532D] dark:text-[#34D399] tabular-nums">
                    {(rateInfo.rate * 100).toFixed(rateInfo.rate === 0.075 ? 1 : 0)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#57534E] dark:text-[#A3A096]">Net Harvest Value</dt>
                  <dd className="font-semibold text-[#1C1917] dark:text-[#F0ECE3] tabular-nums">
                    {cur.symbol}
                    {netCropValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-[#E4DFD5] pb-3 dark:border-[#252D28]">
                  <dt className="text-[#57534E] dark:text-[#A3A096]">Ushr Due (in Crop)</dt>
                  <dd className="font-semibold text-[#1C1917] dark:text-[#F0ECE3] tabular-nums">
                    {ushrWeightDue.toLocaleString(undefined, { maximumFractionDigits: 2 })} {cropUnit} ({ushrWeightDueKg.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg)
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <p className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                  Estimated Cash Value Due
                </p>
                <p className="mt-1 font-display text-5xl font-semibold text-[#14532D] dark:text-[#34D399] tabular-nums">
                  {cur.symbol}
                  {ushrCashDue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#57534E] dark:text-[#A3A096]">
                  {meetsUshrNisab
                    ? 'Ushr is due upon harvest day rather than waiting a lunar year. Pay in crop or equivalent market value.'
                    : `Harvest is below ${ushrNisabKg} kg (5 Wasq). Uncheck Nisab above if following the Hanafi opinion where Ushr applies to all quantities.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCropQty('');
                setPricePerUnit('');
                setHarvestCost('');
              }}
              className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#E4DFD5] py-2 text-xs font-medium text-[#57534E] hover:bg-[#F8F6F1] dark:border-[#2C352F] dark:text-[#A3A096] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Ushr Calculator
            </button>
          </div>
        </div>
      )}

      {/* ZAKAT CALCULATOR */}
      {activeTab === 'zakat' && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DFD5] pb-4 dark:border-[#252D28]">
              <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                Annual Zakatable Assets
              </h2>
              <div className="inline-flex rounded-md bg-[#EBE6DF] p-0.5 dark:bg-[#1B221E]">
                {(['silver', 'gold'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNisabType(t)}
                    className={`rounded px-3 py-1 text-xs font-semibold capitalize cursor-pointer ${
                      nisabType === t
                        ? 'bg-white text-[#1C1917] dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                        : 'text-[#57534E] dark:text-[#A3A096]'
                    }`}
                  >
                    {t} Nisab
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  ['Cash & Bank Savings', zCash, setZCash],
                  ['Gold Value', zGold, setZGold],
                  ['Silver Value', zSilver, setZSilver],
                  ['Shares & Investments', zInv, setZInv],
                  ['Business Inventory', zInvGoods, setZInvGoods],
                  ['Short-Term Debts Owed', zDebt, setZDebt],
                ] as const
              ).map(([label, val, setter]) => (
                <label key={label} className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                  {label}
                  <div className="relative mt-1">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#78716C]">
                      {cur.symbol.trim()}
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={val}
                      onChange={(e) => setter(e.target.value)}
                      placeholder="0"
                      className="h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] pl-10 pr-3 text-sm text-[#1C1917] tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420] dark:text-[#F0ECE3]"
                    />
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-5">
            <div>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#57534E] dark:text-[#A3A096]">Total Assets</dt>
                  <dd className="font-semibold tabular-nums">{cur.symbol}{zAssets.toLocaleString()}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#57534E] dark:text-[#A3A096]">Net Zakatable Wealth</dt>
                  <dd className="font-semibold tabular-nums">{cur.symbol}{zNet.toLocaleString()}</dd>
                </div>
                <div className="flex justify-between border-b border-[#E4DFD5] pb-3 dark:border-[#252D28]">
                  <dt className="text-[#57534E] dark:text-[#A3A096]">Approx. {nisabType === 'silver' ? 'Silver' : 'Gold'} Nisab</dt>
                  <dd className="tabular-nums text-[#57534E] dark:text-[#A3A096]">{cur.symbol}{zThreshold.toLocaleString()}</dd>
                </div>
              </dl>
              <p className="mt-5 text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Annual Zakat Payable (2.5%)
              </p>
              <p className="mt-1 font-display text-5xl font-semibold text-[#14532D] dark:text-[#34D399] tabular-nums">
                {cur.symbol}{zDue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
              <p className="mt-2 text-xs text-[#57534E] dark:text-[#A3A096]">
                {zNet >= zThreshold
                  ? 'Meets approximate Nisab threshold. Verify current local gold/silver prices before paying.'
                  : 'Below the selected Nisab threshold; Zakat is not obligatory on this amount.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setZCash(''); setZGold(''); setZSilver(''); setZInv(''); setZInvGoods(''); setZDebt('');
              }}
              className="mt-6 w-full rounded-md border border-[#E4DFD5] py-2 text-xs font-medium text-[#57534E] hover:bg-[#F8F6F1] dark:border-[#2C352F] dark:text-[#A3A096] cursor-pointer"
            >
              Reset Zakat
            </button>
          </div>
        </div>
      )}

      {/* FITRANA CALCULATOR */}
      {activeTab === 'fitrana' && (
        <div className="mt-8 grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              Sadaqah al-Fitr (Fitrana)
            </h2>
            <p className="mt-1 text-xs text-[#57534E] dark:text-[#A3A096]">
              Obligatory charity before Eid al-Fitr prayer on behalf of every household member.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Number of Household Members
                <input
                  type="number"
                  min="1"
                  value={familyCount}
                  onChange={(e) => setFamilyCount(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]"
                />
              </label>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Staple Food Option
                <select
                  value={stapleId}
                  onChange={(e) => {
                    setStapleId(e.target.value as (typeof FITR_STAPLES)[number]['id']);
                    setCustomFitrRate('');
                  }}
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm dark:border-[#2C352F] dark:bg-[#1D2420]"
                >
                  {FITR_STAPLES.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096] sm:col-span-2">
                Custom Per-Person Rate (optional — overrides default {cur.symbol}{Math.round(cur.fitrWheat * staple.multiplier)})
                <input
                  type="number"
                  min="0"
                  value={customFitrRate}
                  onChange={(e) => setCustomFitrRate(e.target.value)}
                  placeholder={`${Math.round(cur.fitrWheat * staple.multiplier)}`}
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]"
                />
              </label>
            </div>
          </div>
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-5">
            <p className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">Total Household Fitrana</p>
            <p className="mt-2 font-display text-5xl font-semibold text-[#14532D] dark:text-[#34D399] tabular-nums">
              {cur.symbol}{totalFitr.toLocaleString()}
            </p>
            <p className="mt-3 text-xs text-[#57534E] dark:text-[#A3A096] tabular-nums">
              {Math.max(0, Math.floor(num(familyCount)))} person(s) × {cur.symbol}{effectiveFitrPerPerson.toLocaleString()} ({staple.label})
            </p>
          </div>
        </div>
      )}

      {/* MIRATH (INHERITANCE) CALCULATOR */}
      {activeTab === 'mirath' && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-6">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              Mirath — Estate & Heirs
            </h2>
            <p className="mt-1 text-xs text-[#57534E] dark:text-[#A3A096]">
              Applies standard Quranic Faraid shares (Surah An-Nisa 4:11–12) after funeral expenses, debts, and valid Wassiyah (max 1/3).
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Total Estate Value ({cur.symbol.trim()})
                <input type="number" min="0" value={estateValue} onChange={(e) => setEstateValue(e.target.value)} placeholder="e.g. 5000000" className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]" />
              </label>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Funeral / Burial Expenses
                <input type="number" min="0" value={burialCost} onChange={(e) => setBurialCost(e.target.value)} placeholder="0" className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]" />
              </label>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Debts Owed by Deceased
                <input type="number" min="0" value={estateDebts} onChange={(e) => setEstateDebts(e.target.value)} placeholder="0" className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]" />
              </label>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Wassiyah / Will (max 1/3)
                <input type="number" min="0" value={wassiyah} onChange={(e) => setWassiyah(e.target.value)} placeholder="0" className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]" />
              </label>

              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Surviving Spouse
                <select value={spouse} onChange={(e) => setSpouse(e.target.value as 'none' | 'husband' | 'wife')} className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm dark:border-[#2C352F] dark:bg-[#1D2420]">
                  <option value="wife">Wife</option>
                  <option value="husband">Husband</option>
                  <option value="none">None</option>
                </select>
              </label>
              <div className="flex items-end gap-4 pb-2 text-xs font-medium text-[#1C1917] dark:text-[#F0ECE3]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={hasFather} onChange={(e) => setHasFather(e.target.checked)} className="h-4 w-4 accent-[#14532D]" />
                  Father alive
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={hasMother} onChange={(e) => setHasMother(e.target.checked)} className="h-4 w-4 accent-[#14532D]" />
                  Mother alive
                </label>
              </div>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Number of Sons
                <input type="number" min="0" value={sons} onChange={(e) => setSons(e.target.value)} className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]" />
              </label>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Number of Daughters
                <input type="number" min="0" value={daughters} onChange={(e) => setDaughters(e.target.value)} className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]" />
              </label>
            </div>

            {rawWill > maxWill && maxWill > 0 && (
              <p className="mt-4 flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300">
                <Info className="h-4 w-4 shrink-0" />
                Wassiyah capped at 1/3 ({cur.symbol}{maxWill.toLocaleString(undefined, { maximumFractionDigits: 0 })}) per Islamic law unless all heirs consent.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-6">
            <div className="flex items-center justify-between gap-4 border-b border-[#E4DFD5] pb-4 dark:border-[#252D28]">
              <div>
                <p className="text-xs text-[#57534E] dark:text-[#A3A096]">Net Distributable Estate</p>
                <p className="font-display text-3xl font-semibold text-[#14532D] dark:text-[#34D399] tabular-nums">
                  {cur.symbol}{distributable.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <Calculator className="h-6 w-6 text-[#14532D] dark:text-[#34D399]" />
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E4DFD5] text-[#57534E] dark:border-[#252D28] dark:text-[#A3A096]">
                  <tr>
                    <th className="py-2 pr-2 font-semibold">Heir</th>
                    <th className="py-2 px-2 font-semibold">Share</th>
                    <th className="py-2 px-2 font-semibold text-right">%</th>
                    <th className="py-2 pl-2 font-semibold text-right">Each</th>
                    <th className="py-2 pl-2 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DFD5]/60 dark:divide-[#252D28] tabular-nums">
                  {shareRows.map((row) => {
                    const rowTotal = distributable * row.ratio;
                    const each = rowTotal / Math.max(1, row.count);
                    return (
                      <tr key={row.label}>
                        <td className="py-3 pr-2 font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
                          {row.label} {row.count > 1 ? `(${row.count})` : ''}
                        </td>
                        <td className="py-3 px-2 text-[#57534E] dark:text-[#A3A096]">{row.frac}</td>
                        <td className="py-3 px-2 text-right font-medium">
                          {(row.ratio * 100).toFixed(2)}%
                        </td>
                        <td className="py-3 pl-2 text-right">
                          {cur.symbol}{each.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </td>
                        <td className="py-3 pl-2 text-right font-semibold text-[#14532D] dark:text-[#34D399]">
                          {cur.symbol}{rowTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-[#57534E] dark:text-[#A3A096]">
              Note: Covers primary direct heirs (spouse, parents, sons, daughters). For cases involving siblings, grandparents, multiple wives, or complex exclusions, please consult a qualified Mufti / Darul Ifta.
            </p>
          </div>
        </div>
      )}

      {/* FIDYA & KAFFARAH */}
      {activeTab === 'fidya' && (
        <div className="mt-8 grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-7">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F0ECE3]">
              Fidya & Kaffarah for Missed Fasts
            </h2>
            <div className="mt-4 inline-flex rounded-md bg-[#EBE6DF] p-0.5 dark:bg-[#1B221E]">
              <button
                type="button"
                onClick={() => setFidyaMode('fidya')}
                className={`rounded px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                  fidyaMode === 'fidya'
                    ? 'bg-white text-[#1C1917] dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                    : 'text-[#57534E] dark:text-[#A3A096]'
                }`}
              >
                Fidya (2 meals/day)
              </button>
              <button
                type="button"
                onClick={() => setFidyaMode('kaffarah')}
                className={`rounded px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                  fidyaMode === 'kaffarah'
                    ? 'bg-white text-[#1C1917] dark:bg-[#2A332D] dark:text-[#F0ECE3]'
                    : 'text-[#57534E] dark:text-[#A3A096]'
                }`}
              >
                Kaffarah (60 meals/fast)
              </button>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Number of Missed Fasts
                <input
                  type="number"
                  min="1"
                  value={missedDays}
                  onChange={(e) => setMissedDays(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]"
                />
              </label>
              <label className="block text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
                Cost of One Average Meal ({cur.symbol.trim()})
                <input
                  type="number"
                  min="0"
                  value={mealCostInput}
                  onChange={(e) => setMealCostInput(e.target.value)}
                  placeholder={`${cur.mealCost}`}
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DFD5] bg-[#F8F6F1] px-3 text-sm tabular-nums dark:border-[#2C352F] dark:bg-[#1D2420]"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DFD5] bg-white p-6 dark:border-[#252D28] dark:bg-[#161C18] lg:col-span-5">
            <p className="text-xs font-medium text-[#57534E] dark:text-[#A3A096]">
              Estimated {fidyaMode === 'fidya' ? 'Fidya' : 'Kaffarah'} Total
            </p>
            <p className="mt-2 font-display text-5xl font-semibold text-[#14532D] dark:text-[#34D399] tabular-nums">
              {cur.symbol}{totalFidya.toLocaleString()}
            </p>
            <p className="mt-3 text-xs text-[#57534E] dark:text-[#A3A096] tabular-nums">
              {totalMeals.toLocaleString()} meals × {cur.symbol}{effectiveMealCost.toLocaleString()} per meal.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
