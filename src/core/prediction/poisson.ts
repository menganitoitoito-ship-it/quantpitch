import { summarize } from '../stats/aggregate';

export type MarketSide = 'OVER' | 'UNDER';

export interface PoissonEstimate {
  method: 'POISSON_BASELINE';
  side: MarketSide;
  line: number;
  sampleSize: number;
  mean: number;
  estimatedProbability: number;
  fairOdds: number | null;
  confidenceInterval95: { low: number; high: number };
  confidenceLevel: 'LOW' | 'MODERATE';
}

function poissonMass(lambda: number, upTo: number): number[] {
  const probabilities = [Math.exp(-lambda)];
  for (let count = 1; count <= upTo; count += 1) {
    probabilities[count] = (probabilities[count - 1] ?? 0) * lambda / count;
  }
  return probabilities;
}

export function poissonMarketProbability(lambda: number, line: number, side: MarketSide): number {
  if (!Number.isFinite(lambda) || lambda < 0 || lambda > 700) throw new RangeError('Expected count must be between 0 and 700.');
  if (!Number.isFinite(line) || line < 0 || line > 10_000) throw new RangeError('Market line must be between 0 and 10000.');
  const maxCount = Math.min(10_050, Math.max(Math.ceil(lambda + 12 * Math.sqrt(lambda + 1)), Math.ceil(line) + 1, 50));
  const probabilities = poissonMass(lambda, maxCount);
  let probability = 0;
  for (let count = 0; count <= maxCount; count += 1) {
    if (side === 'OVER' ? count > line : count < line) probability += probabilities[count] ?? 0;
  }
  return Math.min(1, Math.max(0, probability));
}

export function estimatePoissonMarket(
  observations: readonly (number | null | undefined)[],
  line: number,
  side: MarketSide,
  minimumSampleSize = 10,
): PoissonEstimate | null {
  if (!Number.isInteger(minimumSampleSize) || minimumSampleSize < 2) throw new RangeError('Minimum sample size must be an integer of at least two.');
  const summary = summarize(observations);
  if (summary.sampleSize < minimumSampleSize || summary.mean === null || summary.standardDeviation === null) return null;
  const mean = summary.mean;
  const standardError = summary.standardDeviation / Math.sqrt(summary.sampleSize);
  const lowMean = Math.max(0, mean - 1.96 * standardError);
  const highMean = Math.min(700, mean + 1.96 * standardError);
  const estimatedProbability = poissonMarketProbability(mean, line, side);
  const firstEndpoint = poissonMarketProbability(lowMean, line, side);
  const secondEndpoint = poissonMarketProbability(highMean, line, side);
  return {
    method: 'POISSON_BASELINE',
    side,
    line,
    sampleSize: summary.sampleSize,
    mean,
    estimatedProbability,
    fairOdds: estimatedProbability === 0 ? null : 1 / estimatedProbability,
    confidenceInterval95: { low: Math.min(firstEndpoint, secondEndpoint), high: Math.max(firstEndpoint, secondEndpoint) },
    confidenceLevel: summary.sampleSize >= 30 ? 'MODERATE' : 'LOW',
  };
}
