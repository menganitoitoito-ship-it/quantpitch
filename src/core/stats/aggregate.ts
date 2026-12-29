export interface NumericSummary {
  sampleSize: number;
  missingCount: number;
  mean: number | null;
  median: number | null;
  standardDeviation: number | null;
  minimum: number | null;
  maximum: number | null;
}

export interface HistoricalRate {
  line: number;
  side: 'OVER' | 'UNDER';
  sampleSize: number;
  hits: number;
  pushes: number;
  hitRate: number | null;
  confidenceInterval95: { low: number; high: number } | null;
}

export function summarize(values: readonly (number | null | undefined)[]): NumericSummary {
  const known = values.filter((value): value is number => value !== null && value !== undefined && Number.isFinite(value));
  if (known.length === 0) {
    return { sampleSize: 0, missingCount: values.length, mean: null, median: null, standardDeviation: null, minimum: null, maximum: null };
  }
  const sorted = [...known].sort((a, b) => a - b);
  const mean = known.reduce((sum, value) => sum + value, 0) / known.length;
  const squaredDeviation = known.reduce((sum, value) => sum + (value - mean) ** 2, 0);
  const middle = Math.floor(sorted.length / 2);
  return {
    sampleSize: known.length,
    missingCount: values.length - known.length,
    mean,
    median: sorted.length % 2 === 0 ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2 : sorted[middle] ?? null,
    standardDeviation: known.length < 2 ? 0 : Math.sqrt(squaredDeviation / (known.length - 1)),
    minimum: sorted[0] ?? null,
    maximum: sorted[sorted.length - 1] ?? null,
  };
}

export function wilsonInterval(hits: number, sampleSize: number, z = 1.96): { low: number; high: number } | null {
  if (!Number.isInteger(hits) || !Number.isInteger(sampleSize) || sampleSize <= 0 || hits < 0 || hits > sampleSize || z <= 0) return null;
  const proportion = hits / sampleSize;
  const zSquared = z * z;
  const denominator = 1 + zSquared / sampleSize;
  const center = (proportion + zSquared / (2 * sampleSize)) / denominator;
  const margin = (z * Math.sqrt((proportion * (1 - proportion) + zSquared / (4 * sampleSize)) / sampleSize)) / denominator;
  return { low: Math.max(0, center - margin), high: Math.min(1, center + margin) };
}

export function historicalRate(
  values: readonly (number | null | undefined)[],
  line: number,
  side: 'OVER' | 'UNDER',
): HistoricalRate {
  if (!Number.isFinite(line)) throw new RangeError('The market line must be finite.');
  const known = values.filter((value): value is number => value !== null && value !== undefined && Number.isFinite(value));
  const hits = known.filter((value) => side === 'OVER' ? value > line : value < line).length;
  const pushes = known.filter((value) => value === line).length;
  const denominator = known.length - pushes;
  return {
    line,
    side,
    sampleSize: denominator,
    hits,
    pushes,
    hitRate: denominator === 0 ? null : hits / denominator,
    confidenceInterval95: wilsonInterval(hits, denominator),
  };
}
