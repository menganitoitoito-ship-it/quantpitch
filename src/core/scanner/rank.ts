import { wilsonInterval } from '../stats/aggregate';
import type { MarketSide } from '../prediction/poisson';

export interface ScannerCandidate {
  fixtureId: string;
  fixtureLabel: string;
  competition: string;
  market: string;
  line: number;
  side: MarketSide;
  estimatedProbability: number;
  decimalOdds: number | null;
  historicalHits: number;
  historicalSampleSize: number;
}

export interface ScannerFilters {
  minimumSampleSize?: number;
  minimumHistoricalRate?: number;
  minimumEstimatedProbability?: number;
  minimumExpectedValue?: number;
  competition?: string;
  market?: string;
}

export interface RankedOpportunity extends ScannerCandidate {
  impliedProbability: number;
  expectedValuePerUnit: number;
  estimatedEdge: number;
  historicalRate: number;
  historicalConfidenceLow: number;
  relevanceScore: number;
}

export function rankOpportunities(
  candidates: readonly ScannerCandidate[],
  filters: ScannerFilters = {},
): RankedOpportunity[] {
  const minimumSampleSize = filters.minimumSampleSize ?? 5;
  const minimumHistoricalRate = filters.minimumHistoricalRate ?? 0;
  const minimumEstimatedProbability = filters.minimumEstimatedProbability ?? 0;
  const minimumExpectedValue = filters.minimumExpectedValue ?? 0;
  const ranked: RankedOpportunity[] = [];

  for (const candidate of candidates) {
    const { estimatedProbability, decimalOdds, historicalHits, historicalSampleSize } = candidate;
    if (!candidate.fixtureId || !candidate.market || !Number.isFinite(candidate.line)) continue;
    if (!Number.isFinite(estimatedProbability) || estimatedProbability < 0 || estimatedProbability > 1) continue;
    if (!Number.isInteger(historicalSampleSize) || historicalSampleSize < minimumSampleSize) continue;
    if (!Number.isInteger(historicalHits) || historicalHits < 0 || historicalHits > historicalSampleSize) continue;
    if (decimalOdds === null || !Number.isFinite(decimalOdds) || decimalOdds <= 1) continue;
    if (filters.competition && candidate.competition !== filters.competition) continue;
    if (filters.market && candidate.market !== filters.market) continue;
    if (estimatedProbability < minimumEstimatedProbability) continue;

    const historicalRate = historicalHits / historicalSampleSize;
    const interval = wilsonInterval(historicalHits, historicalSampleSize);
    if (!interval || historicalRate < minimumHistoricalRate) continue;
    const impliedProbability = 1 / decimalOdds;
    const expectedValuePerUnit = estimatedProbability * decimalOdds - 1;
    if (expectedValuePerUnit < minimumExpectedValue) continue;
    const estimatedEdge = estimatedProbability - impliedProbability;
    if (estimatedEdge <= 0) continue;

    // Weight model edge by sample support and the conservative Wilson lower bound.
    const sampleWeight = Math.sqrt(historicalSampleSize / (historicalSampleSize + 20));
    const conservativeSupport = Math.max(0, interval.low - impliedProbability);
    const relevanceScore = 100 * (estimatedEdge * sampleWeight + conservativeSupport);
    ranked.push({
      ...candidate,
      impliedProbability,
      expectedValuePerUnit,
      estimatedEdge,
      historicalRate,
      historicalConfidenceLow: interval.low,
      relevanceScore,
    });
  }

  return ranked.sort((left, right) => right.relevanceScore - left.relevanceScore || right.historicalSampleSize - left.historicalSampleSize);
}
