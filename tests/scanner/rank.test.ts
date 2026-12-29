import { describe, expect, it } from 'vitest';
import { rankOpportunities, type ScannerCandidate } from '../../src/core/scanner/rank';

const candidates: ScannerCandidate[] = [
  {
    fixtureId: 'fixture-a', fixtureLabel: 'A - B', competition: 'League A', market: 'Corners', line: 8.5, side: 'OVER',
    estimatedProbability: 0.72, decimalOdds: 1.8, historicalHits: 8, historicalSampleSize: 10,
  },
  {
    fixtureId: 'fixture-b', fixtureLabel: 'C - D', competition: 'League A', market: 'Corners', line: 8.5, side: 'OVER',
    estimatedProbability: 0.68, decimalOdds: 1.8, historicalHits: 65, historicalSampleSize: 100,
  },
  {
    fixtureId: 'fixture-c', fixtureLabel: 'E - F', competition: 'League B', market: 'Cards', line: 4.5, side: 'UNDER',
    estimatedProbability: 0.48, decimalOdds: 1.9, historicalHits: 8, historicalSampleSize: 10,
  },
];

describe('Opportunity ranking', () => {
  it('filters by evidence and ranks by edge with sample support', () => {
    const opportunities = rankOpportunities(candidates, { minimumSampleSize: 10, minimumExpectedValue: 0.1 });
    expect(opportunities).toHaveLength(2);
    expect(opportunities[0]?.fixtureId).toBe('fixture-b');
    expect(opportunities[0]?.expectedValuePerUnit).toBeCloseTo(0.224);
  });

  it('applies competition and market filters', () => {
    const opportunities = rankOpportunities(candidates, { competition: 'League B', market: 'Cards' });
    expect(opportunities).toHaveLength(0);
  });

  it('does not present a candidate without bookmaker odds or positive model edge', () => {
    const noOdds = { ...candidates[0]!, decimalOdds: null };
    const noEdge = { ...candidates[0]!, estimatedProbability: 0.4 };
    expect(rankOpportunities([noOdds, noEdge])).toEqual([]);
  });
});
