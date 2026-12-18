export type IndianCityId =
  | 'delhi'
  | 'mumbai'
  | 'bengaluru'
  | 'chennai'
  | 'jaipur'
  | 'kolkata';

export type WeatherPresetId =
  | 'summer'
  | 'monsoon'
  | 'winter'
  | 'traffic';

export type GlassTypeId =
  | 'single-clear'
  | 'tinted-reflective'
  | 'double-igu'
  | 'low-e-double'
  | 'triple-glazed'
  | 'acoustic-laminated';

export interface CityInfo {
  id: IndianCityId;
  name: string;
  climateZone: string;
}

export interface WeatherPreset {
  id: WeatherPresetId;
  label: string;
  shortDesc: string;
}

export interface GlassSpec {
  id: GlassTypeId;
  name: string;
  shortName: string;
  makeup: string;
  uValue: number; // W/m²K
  shgc: number; // 0-1
  vltPct: number; // %
  soundAttenuationDb: number; // dB reduction
  energySaverPct: number; // % AC/heater savings vs Single Clear baseline
  thermalIsolationFactor: number; // 0-1 insulation effectiveness
  humiditySealFactor: number; // 0-1 infiltration resistance
  tintHex: string;
  reflectivity: number; // 0-1 for 3D sun bounce & reflection
  paneCount: 1 | 2 | 3;
}

export interface OutdoorConditions {
  tempC: number;
  humidityPct: number;
  noiseDb: number;
}

export interface SimulatedRoomMetrics {
  indoorTempC: number;
  indoorHumidityPct: number;
  indoorNoiseDb: number;
  energySaverPct: number;
  comfortState: 'hot' | 'cold' | 'comfortable';
  comfortLabel: string;
}

export const INDIAN_CITIES: CityInfo[] = [
  { id: 'delhi', name: 'Delhi NCR', climateZone: 'Composite · Extreme Summers & Winters' },
  { id: 'mumbai', name: 'Mumbai', climateZone: 'Warm Humid · Heavy Coastal Monsoon' },
  { id: 'bengaluru', name: 'Bengaluru', climateZone: 'Temperate · Mild Summers & Cool Nights' },
  { id: 'chennai', name: 'Chennai', climateZone: 'Hot Humid · Intense Coastal Solar Gain' },
  { id: 'jaipur', name: 'Jaipur', climateZone: 'Hot Dry · Arid Heat & Cold Desert Nights' },
  { id: 'kolkata', name: 'Kolkata', climateZone: 'Warm Humid · Monsoon & Urban Density' },
];

export const WEATHER_PRESETS: WeatherPreset[] = [
  { id: 'summer', label: 'Scorching Summer', shortDesc: 'Intense solar radiation & peak heat' },
  { id: 'monsoon', label: 'Monsoon / Heavy Rain', shortDesc: 'High humidity, wind-driven rain' },
  { id: 'winter', label: 'Winter', shortDesc: 'Cold outdoor air & conductive heat loss' },
  { id: 'traffic', label: 'Peak Traffic Noise', shortDesc: 'Heavy arterial street & horn noise' },
];

export const CITY_WEATHER_MATRIX: Record<
  IndianCityId,
  Record<WeatherPresetId, OutdoorConditions>
> = {
  delhi: {
    summer: { tempC: 44, humidityPct: 25, noiseDb: 70 },
    monsoon: { tempC: 33, humidityPct: 82, noiseDb: 72 },
    winter: { tempC: 6, humidityPct: 65, noiseDb: 68 },
    traffic: { tempC: 36, humidityPct: 42, noiseDb: 86 },
  },
  mumbai: {
    summer: { tempC: 36, humidityPct: 68, noiseDb: 74 },
    monsoon: { tempC: 29, humidityPct: 90, noiseDb: 75 },
    winter: { tempC: 20, humidityPct: 58, noiseDb: 73 },
    traffic: { tempC: 32, humidityPct: 74, noiseDb: 85 },
  },
  bengaluru: {
    summer: { tempC: 35, humidityPct: 38, noiseDb: 68 },
    monsoon: { tempC: 24, humidityPct: 84, noiseDb: 67 },
    winter: { tempC: 14, humidityPct: 55, noiseDb: 65 },
    traffic: { tempC: 29, humidityPct: 54, noiseDb: 83 },
  },
  chennai: {
    summer: { tempC: 41, humidityPct: 62, noiseDb: 72 },
    monsoon: { tempC: 30, humidityPct: 85, noiseDb: 72 },
    winter: { tempC: 23, humidityPct: 68, noiseDb: 69 },
    traffic: { tempC: 35, humidityPct: 66, noiseDb: 84 },
  },
  jaipur: {
    summer: { tempC: 46, humidityPct: 20, noiseDb: 66 },
    monsoon: { tempC: 32, humidityPct: 78, noiseDb: 67 },
    winter: { tempC: 7, humidityPct: 48, noiseDb: 64 },
    traffic: { tempC: 38, humidityPct: 35, noiseDb: 82 },
  },
  kolkata: {
    summer: { tempC: 39, humidityPct: 60, noiseDb: 73 },
    monsoon: { tempC: 31, humidityPct: 88, noiseDb: 74 },
    winter: { tempC: 13, humidityPct: 62, noiseDb: 70 },
    traffic: { tempC: 34, humidityPct: 70, noiseDb: 85 },
  },
};

export const GLASS_SPECS: GlassSpec[] = [
  {
    id: 'single-clear',
    name: 'Single Clear Glass',
    shortName: 'Single Clear',
    makeup: '6 mm Clear Float (Baseline)',
    uValue: 5.7,
    shgc: 0.81,
    vltPct: 88,
    soundAttenuationDb: 22,
    energySaverPct: 0,
    thermalIsolationFactor: 0.22,
    humiditySealFactor: 0.25,
    tintHex: '#dce8e2',
    reflectivity: 0.14,
    paneCount: 1,
  },
  {
    id: 'tinted-reflective',
    name: 'Tinted / Heat-Reflective Glass',
    shortName: 'Tinted / Reflective',
    makeup: '6 mm Hard-Coat Reflective Float',
    uValue: 5.1,
    shgc: 0.46,
    vltPct: 52,
    soundAttenuationDb: 24,
    energySaverPct: 19,
    thermalIsolationFactor: 0.42,
    humiditySealFactor: 0.35,
    tintHex: '#7d9b93',
    reflectivity: 0.58,
    paneCount: 1,
  },
  {
    id: 'double-igu',
    name: 'Double Glazed (IGU)',
    shortName: 'Double Glazed',
    makeup: '6 / 12 Air / 6 Clear IGU',
    uValue: 2.7,
    shgc: 0.66,
    vltPct: 76,
    soundAttenuationDb: 31,
    energySaverPct: 31,
    thermalIsolationFactor: 0.64,
    humiditySealFactor: 0.72,
    tintHex: '#c6ddd4',
    reflectivity: 0.28,
    paneCount: 2,
  },
  {
    id: 'low-e-double',
    name: 'Low-E Double Glazed',
    shortName: 'Low-E Double',
    makeup: '6 Solar Low-E / 16 Ar / 6 Clear',
    uValue: 1.2,
    shgc: 0.32,
    vltPct: 65,
    soundAttenuationDb: 34,
    energySaverPct: 48,
    thermalIsolationFactor: 0.87,
    humiditySealFactor: 0.85,
    tintHex: '#b2d2c5',
    reflectivity: 0.76,
    paneCount: 2,
  },
  {
    id: 'triple-glazed',
    name: 'Triple Glazed',
    shortName: 'Triple Glazed',
    makeup: '6 Low-E / 14 Ar / 6 / 14 Ar / 6',
    uValue: 0.7,
    shgc: 0.28,
    vltPct: 56,
    soundAttenuationDb: 38,
    energySaverPct: 58,
    thermalIsolationFactor: 0.96,
    humiditySealFactor: 0.94,
    tintHex: '#9ec4b7',
    reflectivity: 0.7,
    paneCount: 3,
  },
  {
    id: 'acoustic-laminated',
    name: 'Acoustic Laminated Glass',
    shortName: 'Acoustic Laminated',
    makeup: '8.76 Acoustic PVB / 14 Ar / 6 Low-E',
    uValue: 1.3,
    shgc: 0.35,
    vltPct: 63,
    soundAttenuationDb: 44,
    energySaverPct: 45,
    thermalIsolationFactor: 0.84,
    humiditySealFactor: 0.88,
    tintHex: '#bad3cb',
    reflectivity: 0.52,
    paneCount: 2,
  },
];

export const ROOM_SIZE_PRESETS = [
  { label: 'Small Bedroom', sqFt: 120 },
  { label: 'Master Bedroom', sqFt: 220 },
  { label: 'Living Room', sqFt: 380 },
];

export function simulateRoomMetrics(
  outdoor: OutdoorConditions,
  glass: GlassSpec,
  weatherPreset: WeatherPresetId
): SimulatedRoomMetrics {
  const neutralIndoorTemp = 24.0;
  const solarRadiationBoost =
    weatherPreset === 'summer' ? 4.2 : weatherPreset === 'traffic' ? 2.4 : 0.6;

  // Higher SHGC lets more outdoor solar radiation heat the room above ambient
  const solarHeatDelta = solarRadiationBoost * glass.shgc;

  // Conductive + radiative drift toward outdoor temperature
  const ambientDrift =
    (outdoor.tempC - neutralIndoorTemp) * (1 - glass.thermalIsolationFactor * 0.88);

  let indoorTempC = neutralIndoorTemp + ambientDrift + (outdoor.tempC >= 24 ? solarHeatDelta : 0);
  indoorTempC = Math.round(Math.max(5, Math.min(45, indoorTempC)) * 10) / 10;

  // Indoor humidity moves from ideal 50% toward outdoor humidity based on air-tightness & condensation resistance
  const targetIndoorHumidity = 50;
  const humidityLeak = (outdoor.humidityPct - targetIndoorHumidity) * (1 - glass.humiditySealFactor * 0.82);
  const indoorHumidityPct = Math.round(Math.max(25, Math.min(92, targetIndoorHumidity + humidityLeak)));

  // Sound attenuation (dB) with realistic indoor ambient floor of 30 dB
  const indoorNoiseDb = Math.round(Math.max(30, outdoor.noiseDb - glass.soundAttenuationDb));

  // Comfort zone classification for character & pet reactions
  let comfortState: SimulatedRoomMetrics['comfortState'] = 'comfortable';
  let comfortLabel = 'Comfortable Indoors';
  if (indoorTempC > 30) {
    comfortState = 'hot';
    comfortLabel = 'Overheated Indoors';
  } else if (indoorTempC < 16) {
    comfortState = 'cold';
    comfortLabel = 'Chilly Indoors';
  } else if (indoorTempC >= 22 && indoorTempC <= 26) {
    comfortState = 'comfortable';
    comfortLabel = 'Optimal Comfort (22–26°C)';
  } else {
    comfortState = 'comfortable';
    comfortLabel = indoorTempC > 26 ? 'Mildly Warm' : 'Cool & Bearable';
  }

  return {
    indoorTempC,
    indoorHumidityPct,
    indoorNoiseDb,
    energySaverPct: glass.energySaverPct,
    comfortState,
    comfortLabel,
  };
}

export interface BillSavingsEstimate {
  baselineMonthlyUnits: number;
  unitsSavedPerMonth: number;
  monthlySavingsInr: number;
  annualSavingsInr: number;
}

export function estimateElectricitySavings(
  roomSqFt: number,
  dailyHours: number,
  tariffInr: number,
  outdoorTempC: number,
  glass: GlassSpec
): BillSavingsEstimate {
  // Approximate thermal HVAC load in kW for Indian residential rooms with baseline single glazing
  const climateStressFactor = Math.max(
    0.55,
    Math.min(1.5, Math.abs(outdoorTempC - 24) / 14 + 0.45)
  );
  const roomKwLoad = (0.75 + (roomSqFt / 220) * 0.95) * climateStressFactor;
  const baselineMonthlyUnits = Math.round(roomKwLoad * dailyHours * 30);

  const unitsSavedPerMonth = Math.round(
    baselineMonthlyUnits * (glass.energySaverPct / 100)
  );
  const monthlySavingsInr = Math.round(unitsSavedPerMonth * tariffInr);
  const annualSavingsInr = monthlySavingsInr * 12;

  return {
    baselineMonthlyUnits,
    unitsSavedPerMonth,
    monthlySavingsInr,
    annualSavingsInr,
  };
}
