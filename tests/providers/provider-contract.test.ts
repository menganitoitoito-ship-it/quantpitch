import { describe, expect, it } from 'vitest';
import {
  canonicalOddsQuoteSchema,
  canonicalPlayerMatchStatsSchema,
  canonicalTeamMatchStatsSchema,
} from '../../src/core/providers/schemas';
import {
  ProviderRegistry,
  type FootballDataProvider,
} from '../../src/core/providers/provider.interface';

describe('Provider Contracts & Data Integrity', () => {
  it('accepts explicit null for unavailable statistics without inventing defaults', () => {
    const parsed = canonicalTeamMatchStatsSchema.parse({
      teamExternalId: '33',
      isHome: true,
      goals: 2,
      goalsConceded: 1,
      corners: 6,
      cornersAgainst: 3,
      foulsCommitted: 11,
      foulsDrawn: null,
      yellowCards: 2,
      redCards: 0,
      shotsTotal: 14,
      shotsOnTarget: 5,
      shotsOffTarget: 6,
      shotsBlocked: 3,
      offsides: 2,
      possessionPct: 58,
      penaltiesScored: null,
      penaltiesMissed: null,
      goalkeeperSaves: 3,
      passesTotal: 512,
      passesAccurate: 440,
      crosses: null,
      duelsWon: null,
      throwIns: null,
      clearances: null,
      expectedGoals: null,
    });

    expect(parsed.expectedGoals).toBeNull();
    expect(parsed.foulsDrawn).toBeNull();
    expect(parsed.corners).toBe(6);
  });

  it('rejects invalid odds <= 1.0', () => {
    const result = canonicalOddsQuoteSchema.safeParse({
      fixtureExternalId: '1001',
      bookmaker: 'Bet365',
      market: 'CORNERS_OU',
      selection: 'OVER',
      line: 9.5,
      odds: 0.95,
      fetchedAt: '2026-11-29T08:00:00.000Z',
    });

    expect(result.success).toBe(false);
  });

  it('validates player stats with nullable fields', () => {
    const parsed = canonicalPlayerMatchStatsSchema.parse({
      playerExternalId: 'p-10',
      playerName: 'Test Player',
      teamExternalId: '33',
      minutesPlayed: 90,
      goals: 1,
      assists: 0,
      shotsTotal: 4,
      shotsOnTarget: 2,
      foulsCommitted: 2,
      foulsDrawn: null,
      yellowCards: 1,
      redCards: 0,
      offsides: null,
      passesTotal: 45,
      duelsWon: null,
    });

    expect(parsed.foulsDrawn).toBeNull();
    expect(parsed.shotsOnTarget).toBe(2);
  });

  it('registers and resolves providers by name', () => {
    const registry = new ProviderRegistry();
    const dummyProvider: FootballDataProvider = {
      providerName: 'api-football',
      capabilities: {
        hasExpectedGoals: false,
        hasRefereeIds: false,
        hasPlayerFoulsDrawn: false,
        hasCornerEventsByMinute: false,
        hasOdds: true,
      },
      getLeagues: async () => [],
      getSeasons: async () => [],
      getFixtures: async () => [],
      getFixtureTeamStats: async () => [],
      getFixturePlayerStats: async () => [],
      getFixtureEvents: async () => [],
      getFixtureOdds: async () => [],
    };

    registry.register(dummyProvider);
    expect(registry.list()).toEqual(['api-football']);
    expect(registry.get('api-football').providerName).toBe('api-football');
    expect(() => registry.get('sportmonks')).toThrowError(
      'Provider "sportmonks" is not registered.'
    );
  });
});
