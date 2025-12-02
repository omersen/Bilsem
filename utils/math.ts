/**
 * Standard Normal variate using Box-Muller transform.
 * Returns a number roughly between -3 and 3 following a bell curve.
 */
export const randomNormal = (mean: number, stdDev: number): number => {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return z * stdDev + mean;
};

/**
 * Inverse Error Function approximation (if needed) or simple Z-score lookup.
 * For this simulation, we simulate data first, then find percentiles by sorting,
 * which is more robust for small/discrete populations than pure formulaic cutoffs.
 */
