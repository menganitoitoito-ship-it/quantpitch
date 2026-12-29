import { describe, expect, it, vi } from 'vitest';
import { ApiFootballProvider, ProviderConfigurationError } from '../../src/core/providers/api-football.provider';

describe('API-Football adapter', () => {
  it('requires a server-side key before making a request', async () => {
    const provider = new ApiFootballProvider({ apiKey: '' });
    await expect(provider.getFixtures({ date: '2026-12-29' })).rejects.toBeInstanceOf(ProviderConfigurationError);
  });

  it('normalizes a real fixture response without inventing fields', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      errors: [],
      response: [{
        fixture: { id: 1001, date: '2026-12-29T18:00:00+00:00', referee: null, status: { short: 'NS' } },
        league: { id: 39, name: 'Premier League', country: 'England', season: 2026 },
        teams: { home: { id: 33, name: 'Home FC', code: 'HOM', logo: null }, away: { id: 34, name: 'Away FC', code: 'AWY', logo: null } },
        goals: { home: null, away: null },
        score: { halftime: { home: null, away: null } },
      }],
    }), { status: 200 }));
    const provider = new ApiFootballProvider({ apiKey: 'server-key', fetcher });
    const fixtures = await provider.getFixtures({ date: '2026-12-29' });
    expect(fixtures).toHaveLength(1);
    expect(fixtures[0]).toMatchObject({
      externalId: '1001',
      leagueName: 'Premier League',
      status: 'SCHEDULED',
      homeScore: null,
      awayScore: null,
      homeTeam: { name: 'Home FC', provider: 'api-football' },
    });
    expect(fetcher.mock.calls[0]?.[1]?.headers).toMatchObject({ 'x-apisports-key': 'server-key' });
  });

  it('caches identical provider requests briefly', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ errors: [], response: [] }), { status: 200 }));
    const provider = new ApiFootballProvider({ apiKey: 'server-key', fetcher });
    await provider.getFixtures({ date: '2026-12-29' });
    await provider.getFixtures({ date: '2026-12-29' });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});
