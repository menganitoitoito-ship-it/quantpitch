import type {
  CanonicalFixture,
  CanonicalLeague,
  CanonicalMatchEvent,
  CanonicalOddsQuote,
  CanonicalPlayerMatchStats,
  CanonicalSeason,
  CanonicalTeamMatchStats,
} from '../domain/types';

export interface ProviderCapabilities {
  hasExpectedGoals: boolean;
  hasRefereeIds: boolean;
  hasPlayerFoulsDrawn: boolean;
  hasCornerEventsByMinute: boolean;
  hasOdds: boolean;
}

export interface FixtureQueryParams {
  leagueExternalId?: string;
  seasonYear?: number;
  date?: string;
  fromDate?: string;
  toDate?: string;
  liveOnly?: boolean;
}

export interface FootballDataProvider {
  readonly providerName: string;
  readonly capabilities: ProviderCapabilities;

  getLeagues(): Promise<CanonicalLeague[]>;
  getSeasons(leagueExternalId: string): Promise<CanonicalSeason[]>;
  getFixtures(params: FixtureQueryParams): Promise<CanonicalFixture[]>;
  getFixtureTeamStats(fixtureExternalId: string): Promise<CanonicalTeamMatchStats[]>;
  getFixturePlayerStats(fixtureExternalId: string): Promise<CanonicalPlayerMatchStats[]>;
  getFixtureEvents(fixtureExternalId: string): Promise<CanonicalMatchEvent[]>;
  getFixtureOdds(fixtureExternalId: string): Promise<CanonicalOddsQuote[]>;
}

export class ProviderRegistry {
  private readonly providers = new Map<string, FootballDataProvider>();

  register(provider: FootballDataProvider): void {
    this.providers.set(provider.providerName, provider);
  }

  get(providerName: string): FootballDataProvider {
    const provider = this.providers.get(providerName);
    if (!provider) {
      throw new Error(`Provider "${providerName}" is not registered.`);
    }
    return provider;
  }

  list(): string[] {
    return Array.from(this.providers.keys());
  }
}
