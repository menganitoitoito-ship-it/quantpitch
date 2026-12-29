import { describe, expect, it } from 'vitest';
import { historicalRate, summarize, wilsonInterval } from '../../src/core/stats/aggregate';

describe('Statistical summaries', () => {
  it('keeps missing values out of the denominator and reports their count', () => {
    expect(summarize([2, null, 4, undefined, 6])).toEqual({
      sampleSize: 3,
      missingCount: 2,
      mean: 4,
      median: 4,
      standardDeviation: 2,
      minimum: 2,
      maximum: 6,
    });
  });

  it('returns no invented summary for an empty sample', () => {
    expect(summarize([null, undefined])).toMatchObject({ sampleSize: 0, mean: null, median: null });
  });

  it('excludes pushes from an Over/Under hit-rate denominator', () => {
    expect(historicalRate([8, 9, 10, null], 8, 'OVER')).toMatchObject({
      line: 8,
      side: 'OVER',
      sampleSize: 2,
      hits: 2,
      pushes: 1,
      hitRate: 1,
    });
  });

  it('returns a bounded Wilson interval', () => {
    const interval = wilsonInterval(9, 10);
    expect(interval?.low).toBeGreaterThan(0);
    expect(interval?.high).toBeLessThan(1);
    expect(interval?.low).toBeLessThan(interval?.high ?? 0);
  });
});
