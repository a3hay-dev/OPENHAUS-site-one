import React, { useMemo, useState } from 'react';
import {
  Sun,
  CloudRain,
  Snowflake,
  Volume2,
  RotateCcw,
  Columns2,
  Square,
  Thermometer,
  Droplets,
  Zap,
  ArrowRight,
  IndianRupee,
} from 'lucide-react';
import {
  CITY_WEATHER_MATRIX,
  GLASS_SPECS,
  GlassSpec,
  GlassTypeId,
  INDIAN_CITIES,
  IndianCityId,
  OutdoorConditions,
  ROOM_SIZE_PRESETS,
  WEATHER_PRESETS,
  WeatherPresetId,
  estimateElectricitySavings,
  simulateRoomMetrics,
} from '../data/glassSimulatorData';
import { GlassSimulator3DViewport } from './GlassSimulator3DViewport';

interface WindowFinderProps {
  onCarryToEnquiry: (summaryText: string) => void;
}

const WEATHER_ICONS: Record<WeatherPresetId, React.ReactNode> = {
  summer: <Sun className="w-3.5 h-3.5" strokeWidth={1.7} />,
  monsoon: <CloudRain className="w-3.5 h-3.5" strokeWidth={1.7} />,
  winter: <Snowflake className="w-3.5 h-3.5" strokeWidth={1.7} />,
  traffic: <Volume2 className="w-3.5 h-3.5" strokeWidth={1.7} />,
};

function formatInr(value: number): string {
  return Math.round(value).toLocaleString('en-IN');
}

function ComfortBadge({ state, label }: { state: 'hot' | 'cold' | 'comfortable'; label: string }) {
  const styles =
    state === 'hot'
      ? 'bg-[#9B2028]/10 text-[#9B2028] border-[#9B2028]/30'
      : state === 'cold'
        ? 'bg-[#E5EDF2] text-[#252A26] border-[#B8CBD8]'
        : 'bg-[#DCE3DB] text-[#252A26] border-[#B9C7B7]';

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium tracking-[0.04em] border rounded-[2px] ${styles}`}
    >
      {label}
    </span>
  );
}

export const WindowFinder: React.FC<WindowFinderProps> = ({ onCarryToEnquiry }) => {
  const [compareMode, setCompareMode] = useState<boolean>(true);
  const [cityId, setCityId] = useState<IndianCityId>('delhi');
  const [weatherPreset, setWeatherPreset] = useState<WeatherPresetId>('summer');
  const [outdoor, setOutdoor] = useState<OutdoorConditions>(
    CITY_WEATHER_MATRIX.delhi.summer
  );

  const [glassAId, setGlassAId] = useState<GlassTypeId>('single-clear');
  const [glassBId, setGlassBId] = useState<GlassTypeId>('low-e-double');
  const [resetCameraSignal, setResetCameraSignal] = useState(0);

  // INR Electricity Savings Estimator Inputs
  const [roomSqFt, setRoomSqFt] = useState<number>(220);
  const [dailyHours, setDailyHours] = useState<number>(8);
  const [tariffInr, setTariffInr] = useState<number>(8);

  const handleCityChange = (nextCity: IndianCityId) => {
    setCityId(nextCity);
    setOutdoor(CITY_WEATHER_MATRIX[nextCity][weatherPreset]);
  };

  const handleWeatherChange = (nextWeather: WeatherPresetId) => {
    setWeatherPreset(nextWeather);
    setOutdoor(CITY_WEATHER_MATRIX[cityId][nextWeather]);
  };

  const cityInfo = useMemo(
    () => INDIAN_CITIES.find((c) => c.id === cityId) || INDIAN_CITIES[0],
    [cityId]
  );

  const glassA: GlassSpec = useMemo(
    () => GLASS_SPECS.find((g) => g.id === glassAId) || GLASS_SPECS[0],
    [glassAId]
  );

  const glassB: GlassSpec = useMemo(
    () => GLASS_SPECS.find((g) => g.id === glassBId) || GLASS_SPECS[3],
    [glassBId]
  );

  const metricsA = useMemo(
    () => simulateRoomMetrics(outdoor, glassA, weatherPreset),
    [outdoor, glassA, weatherPreset]
  );

  const metricsB = useMemo(
    () => simulateRoomMetrics(outdoor, glassB, weatherPreset),
    [outdoor, glassB, weatherPreset]
  );

  const billA = useMemo(
    () => estimateElectricitySavings(roomSqFt, dailyHours, tariffInr, outdoor.tempC, glassA),
    [roomSqFt, dailyHours, tariffInr, outdoor.tempC, glassA]
  );

  const billB = useMemo(
    () => estimateElectricitySavings(roomSqFt, dailyHours, tariffInr, outdoor.tempC, glassB),
    [roomSqFt, dailyHours, tariffInr, outdoor.tempC, glassB]
  );

  const betterGlass = useMemo(() => {
    if (!compareMode) return { spec: glassA, bill: billA, metrics: metricsA, label: 'Selected Glass' };
    if (billB.monthlySavingsInr >= billA.monthlySavingsInr) {
      return { spec: glassB, bill: billB, metrics: metricsB, label: 'Glass B' };
    }
    return { spec: glassA, bill: billA, metrics: metricsA, label: 'Glass A' };
  }, [compareMode, glassA, glassB, billA, billB, metricsA, metricsB]);

  const compareExtraMonthlyInr = Math.abs(billB.monthlySavingsInr - billA.monthlySavingsInr);
  const compareExtraAnnualInr = Math.abs(billB.annualSavingsInr - billA.annualSavingsInr);
  const compareWinnerLabel =
    billB.monthlySavingsInr >= billA.monthlySavingsInr ? glassB.name : glassA.name;
  const compareLoserLabel =
    billB.monthlySavingsInr >= billA.monthlySavingsInr ? glassA.name : glassB.name;

  const handleTransferToEnquiry = () => {
    const active = betterGlass;
    const summary = `3D Glass Simulator Specification — City: ${cityInfo.name} (${outdoor.tempC}°C, ${outdoor.humidityPct}% RH, ${outdoor.noiseDb} dB); Glazing: ${active.spec.name} (${active.spec.makeup}, U-Value ${active.spec.uValue} W/m²K, SHGC ${active.spec.shgc}); Simulated Indoor: ${active.metrics.indoorTempC}°C / ${active.metrics.indoorNoiseDb} dB; Estimated Savings: ₹${formatInr(active.bill.monthlySavingsInr)}/mo (Room ${roomSqFt} sq.ft., ${dailyHours}h/day @ ₹${tariffInr}/unit).`;
    onCarryToEnquiry(summary);
    const el = document.querySelector('#project-enquiry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="window-finder"
      className="bg-[#F5F5F2] py-20 md:py-28 border-b border-[#E3E5E1]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14">
        {/* Section Header + Mode Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="micro-label text-[#737A73] mb-3">
              INTERACTIVE 3D GLASS PERFORMANCE SIMULATOR
            </p>
            <h2 className="font-serif font-normal text-[#252A26] text-[clamp(2.1rem,3.8vw,3.25rem)] leading-[1.12] tracking-[-0.02em]">
              Test how glazing transforms your indoor climate.
            </h2>
            <p className="mt-3 text-[15.5px] text-[#737A73] max-w-[58ch]">
              Simulate Indian summer heat, coastal monsoons, winter chill, and arterial traffic noise in real time—complete with 360° room views and monthly electricity savings in INR.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Simulator View Mode"
              className="inline-flex bg-white border border-[#E3E5E1] rounded-[2px] p-1"
            >
              <button
                type="button"
                onClick={() => setCompareMode(false)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-[12.5px] font-medium rounded-[2px] transition-colors cursor-pointer ${
                  !compareMode
                    ? 'bg-[#252A26] text-white'
                    : 'text-[#737A73] hover:text-[#252A26]'
                }`}
              >
                <Square className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>Single View</span>
              </button>
              <button
                type="button"
                onClick={() => setCompareMode(true)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-[12.5px] font-medium rounded-[2px] transition-colors cursor-pointer ${
                  compareMode
                    ? 'bg-[#9B2028] text-white'
                    : 'text-[#737A73] hover:text-[#252A26]'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>Side-by-Side Compare</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Simulator Frame */}
        <div className="bg-white border border-[#E3E5E1] rounded-[3px] overflow-hidden">
          {/* 1. Interactive Controls Strip */}
          <div className="p-5 sm:p-7 border-b border-[#E3E5E1] bg-[#FFFFFF]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* City + Weather Presets */}
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                  <div className="sm:col-span-5">
                    <label
                      htmlFor="sim-city-select"
                      className="block micro-label text-[#737A73] mb-1.5"
                    >
                      INDIAN CITY PRESET
                    </label>
                    <select
                      id="sim-city-select"
                      value={cityId}
                      onChange={(e) => handleCityChange(e.target.value as IndianCityId)}
                      className="w-full h-10 px-3 text-[13.5px] font-medium text-[#252A26] bg-[#F5F5F2] border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26] cursor-pointer"
                    >
                      {INDIAN_CITIES.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-7">
                    <p className="text-[12px] text-[#737A73] pb-2.5 truncate">
                      {cityInfo.climateZone}
                    </p>
                  </div>
                </div>

                {/* Season / Weather Presets */}
                <div>
                  <p className="micro-label text-[#737A73] mb-2">
                    SEASON &amp; OUTDOOR CONDITION
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {WEATHER_PRESETS.map((preset) => {
                      const active = weatherPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleWeatherChange(preset.id)}
                          className={`flex items-center gap-2 px-3 py-2.5 text-left text-[12.5px] font-medium border rounded-[2px] transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#252A26] text-white border-[#252A26]'
                              : 'bg-[#F5F5F2]/70 text-[#252A26] border-[#E3E5E1] hover:border-[#737A73]'
                          }`}
                        >
                          <span className={active ? 'text-white' : 'text-[#9B2028]'}>
                            {WEATHER_ICONS[preset.id]}
                          </span>
                          <span className="truncate">{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Fine-Tune Outdoor Sliders */}
              <div className="lg:col-span-5 bg-[#F5F5F2] border border-[#E3E5E1] rounded-[2px] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="micro-label text-[#737A73]">OUTDOOR FINE-TUNING</p>
                  <span className="text-[11.5px] text-[#737A73]">Live conditions</span>
                </div>

                {/* Temp Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[12px]">
                    <label htmlFor="outdoor-temp" className="text-[#252A26] font-medium">
                      Outdoor Temperature
                    </label>
                    <span className="font-mono text-[#252A26] tabular-nums">
                      {outdoor.tempC}°C
                    </span>
                  </div>
                  <input
                    id="outdoor-temp"
                    type="range"
                    min={4}
                    max={48}
                    step={1}
                    value={outdoor.tempC}
                    onChange={(e) =>
                      setOutdoor((prev) => ({ ...prev, tempC: Number(e.target.value) }))
                    }
                    className="w-full accent-[#9B2028] cursor-pointer h-1.5"
                  />
                </div>

                {/* Humidity Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[12px]">
                    <label htmlFor="outdoor-humidity" className="text-[#252A26] font-medium">
                      Outdoor Humidity
                    </label>
                    <span className="font-mono text-[#252A26] tabular-nums">
                      {outdoor.humidityPct}%
                    </span>
                  </div>
                  <input
                    id="outdoor-humidity"
                    type="range"
                    min={15}
                    max={95}
                    step={1}
                    value={outdoor.humidityPct}
                    onChange={(e) =>
                      setOutdoor((prev) => ({
                        ...prev,
                        humidityPct: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#9B2028] cursor-pointer h-1.5"
                  />
                </div>

                {/* Noise Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[12px]">
                    <label htmlFor="outdoor-noise" className="text-[#252A26] font-medium">
                      Outdoor Street Noise
                    </label>
                    <span className="font-mono text-[#252A26] tabular-nums">
                      {outdoor.noiseDb} dB
                    </span>
                  </div>
                  <input
                    id="outdoor-noise"
                    type="range"
                    min={50}
                    max={95}
                    step={1}
                    value={outdoor.noiseDb}
                    onChange={(e) =>
                      setOutdoor((prev) => ({ ...prev, noiseDb: Number(e.target.value) }))
                    }
                    className="w-full accent-[#9B2028] cursor-pointer h-1.5"
                  />
                </div>
              </div>
            </div>

            {/* Glass Type Selector(s) */}
            <div
              className={`mt-5 pt-5 border-t border-[#E3E5E1] grid gap-4 ${
                compareMode ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="glass-a-select" className="micro-label text-[#737A73]">
                    {compareMode ? 'GLASS A (LEFT / TOP ROOM)' : 'SELECTED GLAZING'}
                  </label>
                  <span className="font-mono text-[11px] text-[#737A73] tabular-nums">
                    U {glassA.uValue} W/m²K · SHGC {glassA.shgc} · STC -{glassA.soundAttenuationDb} dB
                  </span>
                </div>
                <select
                  id="glass-a-select"
                  value={glassAId}
                  onChange={(e) => setGlassAId(e.target.value as GlassTypeId)}
                  className="w-full h-10 px-3 text-[13.5px] font-medium text-[#252A26] bg-[#F5F5F2] border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26] cursor-pointer"
                >
                  {GLASS_SPECS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} — {g.makeup}
                    </option>
                  ))}
                </select>
              </div>

              {compareMode && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="glass-b-select" className="micro-label text-[#9B2028]">
                      GLASS B (RIGHT / BOTTOM ROOM)
                    </label>
                    <span className="font-mono text-[11px] text-[#737A73] tabular-nums">
                      U {glassB.uValue} W/m²K · SHGC {glassB.shgc} · STC -{glassB.soundAttenuationDb} dB
                    </span>
                  </div>
                  <select
                    id="glass-b-select"
                    value={glassBId}
                    onChange={(e) => setGlassBId(e.target.value as GlassTypeId)}
                    className="w-full h-10 px-3 text-[13.5px] font-medium text-[#252A26] bg-[#DCE3DB]/45 border border-[#252A26]/35 rounded-[2px] focus:outline-none focus:border-[#9B2028] cursor-pointer"
                  >
                    {GLASS_SPECS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} — {g.makeup}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* 2. Unobstructed 3D Viewport with Above/Below Header & Footer Bars */}
          <div className="border-b border-[#E3E5E1]">
            {/* Room Status Header Strip ABOVE 3D canvas (zero overlay on the 3D rooms) */}
            <div
              className={`grid border-b border-[#E3E5E1] bg-[#F5F5F2]/80 ${
                compareMode ? 'grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E3E5E1]' : 'grid-cols-1'
              }`}
            >
              <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="micro-label text-[#737A73] mr-2">
                    {compareMode ? 'ROOM A' : 'SIMULATED ROOM'}
                  </span>
                  <span className="text-[14px] font-medium text-[#252A26]">
                    {glassA.name}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[13px] font-medium text-[#252A26] tabular-nums">
                    {metricsA.indoorTempC}°C indoor
                  </span>
                  <ComfortBadge state={metricsA.comfortState} label={metricsA.comfortLabel} />
                </div>
              </div>

              {compareMode && (
                <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="micro-label text-[#9B2028] mr-2">ROOM B</span>
                    <span className="text-[14px] font-medium text-[#252A26]">
                      {glassB.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[13px] font-medium text-[#252A26] tabular-nums">
                      {metricsB.indoorTempC}°C indoor
                    </span>
                    <ComfortBadge state={metricsB.comfortState} label={metricsB.comfortLabel} />
                  </div>
                </div>
              )}
            </div>

            {/* Clean 360° 3D Room Canvas */}
            <div className="h-[540px] sm:h-[580px] lg:h-[640px] w-full">
              <GlassSimulator3DViewport
                compareMode={compareMode}
                weatherPreset={weatherPreset}
                outdoor={outdoor}
                roomA={{ glass: glassA, metrics: metricsA }}
                roomB={{ glass: glassB, metrics: metricsB }}
                resetCameraSignal={resetCameraSignal}
              />
            </div>

            {/* Viewport Footer Instruction & Camera Reset BELOW 3D canvas */}
            <div className="px-5 py-2.5 bg-[#F5F5F2] border-t border-[#E3E5E1] flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] text-[#737A73]">
                Drag anywhere to orbit 360° · Scroll or pinch to zoom ·{' '}
                {compareMode
                  ? 'Camera stays synchronised across both rooms'
                  : 'Inspect multi-pane glass depth, solar bounce, rain, frost & sound rings'}
              </p>
              <button
                type="button"
                onClick={() => setResetCameraSignal((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#252A26] bg-white border border-[#E3E5E1] rounded-[2px] hover:border-[#252A26] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={1.7} />
                <span>Reset 360° View</span>
              </button>
            </div>
          </div>

          {/* 3. Live Performance Meters & INR Electricity Bill Savings Estimator */}
          <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Live Indoor vs Outdoor Meters */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E3E5E1] pb-3">
                <div>
                  <p className="micro-label text-[#737A73]">LIVE PERFORMANCE METERS</p>
                  <h3 className="font-serif text-[24px] text-[#252A26] leading-tight mt-0.5">
                    Inside vs. Outside Comparison
                  </h3>
                </div>
                <span className="font-mono text-[11.5px] text-[#737A73] tabular-nums">
                  OUT: {outdoor.tempC}°C · {outdoor.humidityPct}% · {outdoor.noiseDb} dB
                </span>
              </div>

              {/* Meter 1: Temperature */}
              <div className="p-4 border border-[#E3E5E1] rounded-[2px] bg-[#FFFFFF] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#252A26]">
                    <Thermometer className="w-4 h-4 text-[#9B2028]" strokeWidth={1.6} />
                    Indoor Temperature
                  </span>
                  <span className="font-mono text-[12px] text-[#737A73] tabular-nums">
                    Outdoor {outdoor.tempC}°C
                  </span>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-[12px] mb-1">
                      <span className="text-[#737A73]">
                        {compareMode ? `Glass A (${glassA.shortName})` : glassA.name}
                      </span>
                      <span className="font-mono font-medium text-[#252A26] tabular-nums">
                        {metricsA.indoorTempC}°C (
                        {metricsA.indoorTempC <= outdoor.tempC
                          ? `${(outdoor.tempC - metricsA.indoorTempC).toFixed(1)}°C cooler`
                          : `${(metricsA.indoorTempC - outdoor.tempC).toFixed(1)}°C warmer`}
                        )
                      </span>
                    </div>
                    <div className="h-2 bg-[#EEECE5] rounded-[1px] overflow-hidden">
                      <div
                        className="h-full bg-[#252A26] transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.max(8, (metricsA.indoorTempC / 48) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>

                  {compareMode && (
                    <div>
                      <div className="flex justify-between text-[12px] mb-1">
                        <span className="text-[#9B2028] font-medium">
                          Glass B ({glassB.shortName})
                        </span>
                        <span className="font-mono font-medium text-[#252A26] tabular-nums">
                          {metricsB.indoorTempC}°C (
                          {metricsB.indoorTempC <= outdoor.tempC
                            ? `${(outdoor.tempC - metricsB.indoorTempC).toFixed(1)}°C cooler`
                            : `${(metricsB.indoorTempC - outdoor.tempC).toFixed(1)}°C warmer`}
                          )
                        </span>
                      </div>
                      <div className="h-2 bg-[#EEECE5] rounded-[1px] overflow-hidden">
                        <div
                          className="h-full bg-[#9B2028] transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.max(8, (metricsB.indoorTempC / 48) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Meter 2: Humidity */}
              <div className="p-4 border border-[#E3E5E1] rounded-[2px] bg-[#FFFFFF] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#252A26]">
                    <Droplets className="w-4 h-4 text-[#737A73]" strokeWidth={1.6} />
                    Indoor Relative Humidity
                  </span>
                  <span className="font-mono text-[12px] text-[#737A73] tabular-nums">
                    Outdoor {outdoor.humidityPct}%
                  </span>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-[12px] mb-1">
                      <span className="text-[#737A73]">
                        {compareMode ? `Glass A (${glassA.shortName})` : glassA.name}
                      </span>
                      <span className="font-mono font-medium text-[#252A26] tabular-nums">
                        {metricsA.indoorHumidityPct}% RH
                      </span>
                    </div>
                    <div className="h-2 bg-[#EEECE5] rounded-[1px] overflow-hidden">
                      <div
                        className="h-full bg-[#737A73] transition-all duration-300"
                        style={{ width: `${metricsA.indoorHumidityPct}%` }}
                      />
                    </div>
                  </div>

                  {compareMode && (
                    <div>
                      <div className="flex justify-between text-[12px] mb-1">
                        <span className="text-[#9B2028] font-medium">
                          Glass B ({glassB.shortName})
                        </span>
                        <span className="font-mono font-medium text-[#252A26] tabular-nums">
                          {metricsB.indoorHumidityPct}% RH
                        </span>
                      </div>
                      <div className="h-2 bg-[#EEECE5] rounded-[1px] overflow-hidden">
                        <div
                          className="h-full bg-[#9B2028] transition-all duration-300"
                          style={{ width: `${metricsB.indoorHumidityPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Meter 3: AC & Heater Energy Saver (%) */}
              <div className="p-4 border border-[#E3E5E1] rounded-[2px] bg-[#FFFFFF] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#252A26]">
                    <Zap className="w-4 h-4 text-[#9B2028]" strokeWidth={1.6} />
                    Electricity / AC &amp; Heater Saver
                  </span>
                  <span className="font-mono text-[11.5px] text-[#737A73]">
                    vs. Single Clear
                  </span>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-[12px] mb-1">
                      <span className="text-[#737A73]">
                        {compareMode ? `Glass A (${glassA.shortName})` : glassA.name}
                      </span>
                      <span className="font-mono font-medium text-[#252A26] tabular-nums">
                        {metricsA.energySaverPct}% energy saved
                      </span>
                    </div>
                    <div className="h-2 bg-[#EEECE5] rounded-[1px] overflow-hidden">
                      <div
                        className="h-full bg-[#252A26] transition-all duration-300"
                        style={{ width: `${Math.max(4, metricsA.energySaverPct)}%` }}
                      />
                    </div>
                  </div>

                  {compareMode && (
                    <div>
                      <div className="flex justify-between text-[12px] mb-1">
                        <span className="text-[#9B2028] font-medium">
                          Glass B ({glassB.shortName})
                        </span>
                        <span className="font-mono font-medium text-[#252A26] tabular-nums">
                          {metricsB.energySaverPct}% energy saved
                        </span>
                      </div>
                      <div className="h-2 bg-[#EEECE5] rounded-[1px] overflow-hidden">
                        <div
                          className="h-full bg-[#9B2028] transition-all duration-300"
                          style={{ width: `${Math.max(4, metricsB.energySaverPct)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Meter 4: Sound Insulation */}
              <div className="p-4 border border-[#E3E5E1] rounded-[2px] bg-[#FFFFFF] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#252A26]">
                    <Volume2 className="w-4 h-4 text-[#737A73]" strokeWidth={1.6} />
                    Sound Insulation (Indoor Quietness)
                  </span>
                  <span className="font-mono text-[12px] text-[#737A73] tabular-nums">
                    Outdoor {outdoor.noiseDb} dB
                  </span>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-[12px] mb-1">
                      <span className="text-[#737A73]">
                        {compareMode ? `Glass A (${glassA.shortName})` : glassA.name}
                      </span>
                      <span className="font-mono font-medium text-[#252A26] tabular-nums">
                        {metricsA.indoorNoiseDb} dB indoors (-{outdoor.noiseDb - metricsA.indoorNoiseDb} dB)
                      </span>
                    </div>
                    <div className="h-2 bg-[#EEECE5] rounded-[1px] overflow-hidden">
                      <div
                        className="h-full bg-[#252A26] transition-all duration-300"
                        style={{ width: `${Math.min(100, (metricsA.indoorNoiseDb / 95) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {compareMode && (
                    <div>
                      <div className="flex justify-between text-[12px] mb-1">
                        <span className="text-[#9B2028] font-medium">
                          Glass B ({glassB.shortName})
                        </span>
                        <span className="font-mono font-medium text-[#252A26] tabular-nums">
                          {metricsB.indoorNoiseDb} dB indoors (-{outdoor.noiseDb - metricsB.indoorNoiseDb} dB)
                        </span>
                      </div>
                      <div className="h-2 bg-[#EEECE5] rounded-[1px] overflow-hidden">
                        <div
                          className="h-full bg-[#9B2028] transition-all duration-300"
                          style={{ width: `${Math.min(100, (metricsB.indoorNoiseDb / 95) * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Monthly Electricity Bill Savings Estimator (INR) */}
            <div className="lg:col-span-6 flex flex-col justify-between bg-[#F5F5F2] border border-[#E3E5E1] rounded-[2px] p-6 sm:p-7 space-y-6">
              <div>
                <div className="flex items-center justify-between border-b border-[#E3E5E1] pb-3 mb-5">
                  <div>
                    <p className="micro-label text-[#9B2028]">
                      ELECTRICITY BILL SAVINGS ESTIMATOR (INR ₹)
                    </p>
                    <h3 className="font-serif text-[24px] text-[#252A26] leading-tight mt-0.5">
                      Monthly &amp; Annual AC Savings
                    </h3>
                  </div>
                  <IndianRupee className="w-5 h-5 text-[#9B2028]" strokeWidth={1.6} />
                </div>

                {/* Calculator Sliders */}
                <div className="space-y-4">
                  {/* Room Size + Presets */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="sim-room-size" className="text-[13px] font-medium text-[#252A26]">
                        Room Size
                      </label>
                      <span className="font-mono text-[13px] font-medium text-[#252A26] tabular-nums">
                        {roomSqFt} sq. ft.
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {ROOM_SIZE_PRESETS.map((preset) => {
                        const active = roomSqFt === preset.sqFt;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => setRoomSqFt(preset.sqFt)}
                            className={`px-2.5 py-1 text-[11.5px] font-medium border rounded-[2px] transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#252A26] text-white border-[#252A26]'
                                : 'bg-white text-[#737A73] border-[#E3E5E1] hover:text-[#252A26]'
                            }`}
                          >
                            {preset.label} ({preset.sqFt})
                          </button>
                        );
                      })}
                    </div>
                    <input
                      id="sim-room-size"
                      type="range"
                      min={100}
                      max={500}
                      step={10}
                      value={roomSqFt}
                      onChange={(e) => setRoomSqFt(Number(e.target.value))}
                      className="w-full accent-[#9B2028] cursor-pointer h-1.5"
                    />
                  </div>

                  {/* Daily AC Usage */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="sim-ac-hours" className="text-[13px] font-medium text-[#252A26]">
                        Daily AC / Climate Control Usage
                      </label>
                      <span className="font-mono text-[13px] font-medium text-[#252A26] tabular-nums">
                        {dailyHours} hrs / day
                      </span>
                    </div>
                    <input
                      id="sim-ac-hours"
                      type="range"
                      min={2}
                      max={16}
                      step={1}
                      value={dailyHours}
                      onChange={(e) => setDailyHours(Number(e.target.value))}
                      className="w-full accent-[#9B2028] cursor-pointer h-1.5"
                    />
                  </div>

                  {/* Electricity Tariff */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="sim-tariff" className="text-[13px] font-medium text-[#252A26]">
                        Electricity Tariff
                      </label>
                      <span className="font-mono text-[13px] font-medium text-[#252A26] tabular-nums">
                        ₹{tariffInr} / kWh unit
                      </span>
                    </div>
                    <input
                      id="sim-tariff"
                      type="range"
                      min={4}
                      max={15}
                      step={0.5}
                      value={tariffInr}
                      onChange={(e) => setTariffInr(Number(e.target.value))}
                      className="w-full accent-[#9B2028] cursor-pointer h-1.5"
                    />
                  </div>
                </div>

                {/* Live Savings Outputs */}
                <div className="mt-6 space-y-3">
                  {compareMode ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Glass A Summary */}
                        <div className="bg-white border border-[#E3E5E1] rounded-[2px] p-4">
                          <p className="micro-label text-[#737A73] mb-1">
                            GLASS A · {glassA.shortName.toUpperCase()}
                          </p>
                          <p className="font-serif text-[26px] text-[#252A26] leading-tight tabular-nums">
                            ₹{formatInr(billA.monthlySavingsInr)}
                            <span className="text-[13px] font-sans text-[#737A73]"> / mo</span>
                          </p>
                          <p className="text-[12px] text-[#737A73] mt-1 tabular-nums">
                            ₹{formatInr(billA.annualSavingsInr)} / yr · {billA.unitsSavedPerMonth} kWh saved
                          </p>
                        </div>

                        {/* Glass B Summary */}
                        <div className="bg-white border border-[#252A26] rounded-[2px] p-4">
                          <p className="micro-label text-[#9B2028] mb-1">
                            GLASS B · {glassB.shortName.toUpperCase()}
                          </p>
                          <p className="font-serif text-[26px] text-[#252A26] leading-tight tabular-nums">
                            ₹{formatInr(billB.monthlySavingsInr)}
                            <span className="text-[13px] font-sans text-[#737A73]"> / mo</span>
                          </p>
                          <p className="text-[12px] text-[#737A73] mt-1 tabular-nums">
                            ₹{formatInr(billB.annualSavingsInr)} / yr · {billB.unitsSavedPerMonth} kWh saved
                          </p>
                        </div>
                      </div>

                      {/* Highlight Extra ₹ Saved in Compare Mode */}
                      <div className="bg-[#DCE3DB]/60 border border-[#B9C7B7] rounded-[2px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="micro-label text-[#252A26]">
                            EXTRA SAVINGS ADVANTAGE
                          </p>
                          <p className="text-[13px] text-[#252A26] mt-0.5">
                            Choosing <strong>{compareWinnerLabel}</strong> over{' '}
                            {compareLoserLabel} saves an extra:
                          </p>
                        </div>
                        <div className="sm:text-right shrink-0">
                          <p className="font-serif text-[24px] text-[#9B2028] leading-none tabular-nums">
                            +₹{formatInr(compareExtraMonthlyInr)}/mo
                          </p>
                          <p className="font-mono text-[11.5px] text-[#252A26] mt-1 tabular-nums">
                            +₹{formatInr(compareExtraAnnualInr)} / year
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bg-white border border-[#252A26] rounded-[2px] p-4">
                        <p className="micro-label text-[#9B2028] mb-1">MONTHLY SAVINGS</p>
                        <p className="font-serif text-[28px] text-[#252A26] leading-tight tabular-nums">
                          ₹{formatInr(billA.monthlySavingsInr)}
                        </p>
                        <p className="text-[11.5px] text-[#737A73] mt-1">per month vs. baseline</p>
                      </div>
                      <div className="bg-white border border-[#E3E5E1] rounded-[2px] p-4">
                        <p className="micro-label text-[#737A73] mb-1">ANNUAL SAVINGS</p>
                        <p className="font-serif text-[28px] text-[#252A26] leading-tight tabular-nums">
                          ₹{formatInr(billA.annualSavingsInr)}
                        </p>
                        <p className="text-[11.5px] text-[#737A73] mt-1">estimated per year</p>
                      </div>
                      <div className="bg-white border border-[#E3E5E1] rounded-[2px] p-4">
                        <p className="micro-label text-[#737A73] mb-1">UNITS SAVED</p>
                        <p className="font-serif text-[28px] text-[#252A26] leading-tight tabular-nums">
                          {billA.unitsSavedPerMonth}
                          <span className="text-[13px] font-sans text-[#737A73]"> kWh</span>
                        </p>
                        <p className="text-[11.5px] text-[#737A73] mt-1">
                          of {billA.baselineMonthlyUnits} baseline units
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Bridge Action to Project Enquiry */}
              <div className="pt-4 border-t border-[#E3E5E1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-[12px] text-[#737A73] max-w-[44ch]">
                  Estimates compare against standard 6 mm Single Clear Glass in{' '}
                  {cityInfo.name}. Share this glazing selection directly in your project brief.
                </p>
                <button
                  type="button"
                  onClick={handleTransferToEnquiry}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[13px] font-medium text-white bg-[#9B2028] hover:bg-[#821920] rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Use in Project Enquiry</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
