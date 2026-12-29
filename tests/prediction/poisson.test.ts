import { describe, expect, it } from 'vitest';
import { estimatePoissonMarket, poissonMarketProbability } from '../../src/core/prediction/poisson';

describe('Poisson baseline', () => {
  it('computes Over and Under probabilities on a half line', () => {
    const over = poissonMarketProbability(2, 1.5, 'OVER');
    const under = poissonMarketProbability(2, 1.5, 'UNDER');
    expect(over).toBeCloseTo(1 - Math.exp(-2) * 3, 10);
    expect(under).toBeCloseTo(Math.exp(-2) * 3, 10);
  });

  it('treats a whole-number line as a push at the exact count', () => {
    const over = poissonMarketProbability(2, 2, 'OVER');
    const under = poissonMarketProbability(2, 2, 'UNDER');
    expect(over + under).toBeLessThan(1);
  });

  it('does not estimate from a sample below the configured minimum', () => {
    expect(estimatePoissonMarket([2, 3, 4, 5], 3.5, 'OVER', 5)).toBeNull();
  });

  it('returns sample size, model probability and an uncertainty interval', () => {
    const estimate = estimatePoissonMarket([4, 5, 6, 4, 5, 7, 3, 5, 6, 4], 4.5, 'OVER', 10);
    expect(estimate?.method).toBe('POISSON_BASELINE');
    expect(estimate?.sampleSize).toBe(10);
    expect(estimate?.estimatedProbability).toBeGreaterThan(0);
    expect(estimate?.estimatedProbability).toBeLessThan(1);
    expect(estimate?.confidenceInterval95.low).toBeLessThanOrEqual(estimate?.confidenceInterval95.high ?? 0);
  });
});
