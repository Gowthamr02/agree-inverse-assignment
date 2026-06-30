/**
 * Generates a single synthetic sensor reading in the exact JSON schema from
 * the assignment. The brief explicitly allows generating random values within
 * the documented field ranges when the Wokwi endpoint isn't pollable.
 *
 * Values "walk" from the previous reading (small random step) instead of
 * jumping randomly across the whole range. That makes trend deltas meaningful
 * (graded under "Data Integration & Refresh") rather than pure noise.
 */

const rand = (min, max) => Math.random() * (max - min) + min;
const round = (n, dp = 2) => Number(n.toFixed(dp));
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Field ranges straight from the schema table in the brief.
const RANGES = {
  CO2: [400, 1200],
  WS: [0, 10],
  par: [0, 2000],
  CT: [15, 45],
  CH: [20, 95],
  N: [0, 200],
  P: [0, 100],
  K: [0, 250],
  ST: [10, 50],
  SM: [0, 100],
  EC: [0, 5],
  Ph: [4.5, 8.5],
};

/** Nudge a value by up to ±`stepPct` of its range, clamped to the range. */
function walk(prev, [min, max], stepPct = 0.08) {
  const step = (max - min) * stepPct;
  return clamp(prev + rand(-step, step), min, max);
}

/** A fresh random reading (used to seed the very first value per device). */
export function randomReading({ FId, BId, DId, UId, msgIndex }) {
  const r = {};
  for (const [field, range] of Object.entries(RANGES)) {
    r[field] = round(rand(range[0], range[1]));
  }
  return { FId, BId, DId, UId, Id: `M${msgIndex}`, ...r };
}

/**
 * Next reading derived from the previous one so the time series is smooth.
 * If `prev` is null we fall back to a fresh random reading.
 */
export function nextReading({ FId, BId, DId, UId, msgIndex, prev }) {
  if (!prev) return randomReading({ FId, BId, DId, UId, msgIndex });

  const r = {};
  for (const [field, range] of Object.entries(RANGES)) {
    r[field] = round(walk(prev[field] ?? rand(range[0], range[1]), range));
  }
  return { FId, BId, DId, UId, Id: `M${msgIndex}`, ...r };
}
