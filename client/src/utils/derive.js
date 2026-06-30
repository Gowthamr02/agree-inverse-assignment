/**
 * All derived-value math lives here, in one place, mirroring the UI Field
 * Mapping table in the assignment. Raw readings come from the API; this module
 * turns them into the numbers the dashboard renders. Keeping it pure (no React,
 * no fetch) makes every formula trivially testable.
 */

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/** Signed % change of `cur` vs `prev`. Returns 0 when prev is missing/zero. */
export function pctChange(cur, prev) {
  if (prev === null || prev === undefined || prev === 0) return 0;
  return ((cur - prev) / Math.abs(prev)) * 100;
}

// --- Single-reading derived values -----------------------------------------

// VPD = 0.6108 × exp(17.27·CT / (CT + 237.3)) × (1 − CH/100)
export function vpd(r) {
  return 0.6108 * Math.exp((17.27 * r.CT) / (r.CT + 237.3)) * (1 - r.CH / 100);
}

// Stomatal conductance = (1 − VPD/3) × 100, clamped 0–100
export function stomatalConductance(r) {
  return clamp((1 - vpd(r) / 3) * 100, 0, 100);
}

// NPK absorption as a percentage of each nutrient's max range
export const nitrogenAbsorption = (r) => (r.N / 200) * 100;
export const phosphorousAbsorption = (r) => (r.P / 100) * 100;
export const potassiumAbsorption = (r) => (r.K / 250) * 100;

// Stress tiles
export const waterStress = (r) => 100 - r.SM; // high moisture = low stress
export const temperatureStress = (r) => clamp((r.ST - 20) / 20, 0, 1) * 100;
export const nutrientStress = (r) => clamp((2 - r.EC) / 2, 0, 1) * 100; // low EC = high stress
export const lightStress = (r) => clamp((400 - r.par) / 400, 0, 1) * 100; // low PAR = high stress

// Active Growth Duration = average of SM, N%, P%, K%
export function activeGrowthDuration(r) {
  return (r.SM + nitrogenAbsorption(r) + phosphorousAbsorption(r) + potassiumAbsorption(r)) / 4;
}

/**
 * Evapotranspiration (simple Penman proxy):
 *   0.0023 × (CT + 17.8) × sqrt(CT_max − CT_min)
 * using CT max/min from the supplied window (last ≤10 readings) and the CT of
 * the window's most recent reading.
 */
export function evapotranspiration(window) {
  if (!window || window.length === 0) return 0;
  const cts = window.map((r) => r.CT);
  const ctMax = Math.max(...cts);
  const ctMin = Math.min(...cts);
  const ct = window[window.length - 1].CT;
  return 0.0023 * (ct + 17.8) * Math.sqrt(Math.max(0, ctMax - ctMin));
}

// --- Whole-dashboard builder -----------------------------------------------

/** Build one metric row: current value + signed % delta vs the previous one. */
function row(key, label, unit, curVal, prevVal) {
  const delta = pctChange(curVal, prevVal);
  return {
    key,
    label,
    unit,
    value: curVal,
    delta, // signed %
    direction: delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat',
  };
}

/**
 * Turns a chronological history array (oldest → newest) into everything the
 * dashboard needs. Trends compare the latest reading to the one before it.
 */
export function buildDashboard(history) {
  if (!history || history.length === 0) return null;

  const latest = history[history.length - 1];
  const prev = history.length > 1 ? history[history.length - 2] : null;

  // Windows of the last 10 readings ending at latest / at prev, for ET trend.
  const win = history.slice(-10);
  const winPrev = history.length > 1 ? history.slice(-11, -1) : win;

  const plantParameters = [
    row(
      'stomatalConductance',
      'Stomatal Conductance',
      '%',
      stomatalConductance(latest),
      prev && stomatalConductance(prev)
    ),
    row('nitrogenAbsorption', 'Nitrogen Absorption', '%', nitrogenAbsorption(latest), prev && nitrogenAbsorption(prev)),
    row('phosphorousAbsorption', 'Phosphorous Absorption', '%', phosphorousAbsorption(latest), prev && phosphorousAbsorption(prev)),
    row('potassiumAbsorption', 'Potassium Absorption', '%', potassiumAbsorption(latest), prev && potassiumAbsorption(prev)),
    row('evapotranspiration', 'Evapotranspiration', 'mm/day', evapotranspiration(win), evapotranspiration(winPrev)),
  ];

  const environmentFactors = [
    row('co2', 'CO2 Trend', 'ppm', latest.CO2, prev && prev.CO2),
    row('temperature', 'Temperature', '°C', latest.CT, prev && prev.CT),
    row('humidity', 'Humidity', '%', latest.CH, prev && prev.CH),
    row('vpd', 'VPD', 'kPa', vpd(latest), prev && vpd(prev)),
    row('par', 'Photosynthetically Active Radiation', 'µmol/m²/s', latest.par, prev && prev.par),
    row('windSpeed', 'Wind Speed', 'm/s', latest.WS, prev && prev.WS),
  ];

  const stress = {
    water: waterStress(latest),
    temperature: temperatureStress(latest),
    nutrient: nutrientStress(latest),
    light: lightStress(latest),
  };

  const npk = {
    nitrogen: nitrogenAbsorption(latest),
    phosphorous: phosphorousAbsorption(latest),
    potassium: potassiumAbsorption(latest),
  };

  return {
    latest,
    growthDuration: activeGrowthDuration(latest),
    npk,
    stress,
    plantParameters,
    environmentFactors,
  };
}
