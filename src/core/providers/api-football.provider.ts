import { z } from 'zod';
import {
  canonicalOddsQuoteSchema,
  canonicalPlayerMatchStatsSchema,
  canonicalTeamMatchStatsSchema,
} from './schemas';
import type {
  CanonicalFixture,
  CanonicalLeague,
  CanonicalMatchEvent,
  CanonicalOddsQuote,
  CanonicalPlayerMatchStats,
  CanonicalSeason,
  CanonicalTeamMatchStats,
  NullableStat,
} from '../domain/types';
import type { FixtureQueryParams, FootballDataProvider } from './provider.interface';

const providerName = 'api-football';
const defaultBaseUrl = 'https://v3.football.api-sports.io';
const responseEnvelopeSchema = z.object({
  errors: z.union([z.array(z.unknown()), z.record(z.string(), z.unknown())]).optional(),
  response: z.array(z.unknown()),
});

type ApiRecord = Record<string, unknown>;

export class ProviderConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProviderConfigurationError';
  }
}

export class ProviderRequestError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ProviderRequestError';
    this.status = status;
  }
}

export interface ApiFootballProviderOptions {
  apiKey?: string;
  baseUrl?: string;
  fetcher?: typeof fetch;
}

function record(value: unknown): ApiRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as ApiRecord : {};
}

function at(value: unknown, ...path: string[]): unknown {
  return path.reduce<unknown>((current, key) => record(current)[key], value);
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function identifier(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value.trim();
  return typeof value === 'number' && Number.isInteger(value) ? String(value) : null;
}

function number(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value !== 'string' || value.trim() === '') return null;
  const parsed = Number(value.replace('%', '').trim());
  return Number.isFinite(parsed) ? parsed : null;
}

function integer(value: unknown): number | null {
  const parsed = number(value);
  return parsed === null ? null : Math.trunc(parsed);
}

function dateOnly(value: unknown): string | null {
  const parsed = text(value);
  if (!parsed) return null;
  const date = new Date(parsed);
  return Number.isNaN(date.valueOf()) ? null : date.toISOString().slice(0, 10);
}

function normalizedKey(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function fixtureStatus(short: string | null): CanonicalFixture['status'] {
  if (short && ['FT', 'AET', 'PEN'].includes(short)) return 'FINISHED';
  if (short && ['1H', '2H', 'HT', 'ET', 'BT', 'P', 'LIVE', 'INT'].includes(short)) return 'LIVE';
  if (short === 'PST') return 'POSTPONED';
  if (short && ['CANC', 'ABD', 'AWD', 'WO'].includes(short)) return 'CANCELLED';
  if (short && ['NS', 'TBD'].includes(short)) return 'SCHEDULED';
  return 'UNKNOWN';
}

function team(value: unknown) {
  const teamRecord = record(value);
  const externalId = identifier(teamRecord.id);
  const name = text(teamRecord.name);
  if (!externalId || !name) return null;
  return {
    externalId,
    provider: providerName,
    name,
    shortName: text(teamRecord.code),
    country: null,
    logoUrl: text(teamRecord.logo),
  };
}

function mapFixture(value: unknown): CanonicalFixture | null {
  const homeTeam = team(at(value, 'teams', 'home'));
  const awayTeam = team(at(value, 'teams', 'away'));
  const leagueId = identifier(at(value, 'league', 'id'));
  const leagueName = text(at(value, 'league', 'name'));
  const fixtureId = identifier(at(value, 'fixture', 'id'));
  const utcDate = text(at(value, 'fixture', 'date'));
  const seasonYear = integer(at(value, 'league', 'season'));
  if (!homeTeam || !awayTeam || !leagueId || !leagueName || !fixtureId || !utcDate || seasonYear === null) return null;

  const refereeName = text(at(value, 'fixture', 'referee'));
  const referee = refereeName
    ? { externalId: null, normalizedKey: normalizedKey(refereeName), name: refereeName, country: null }
    : null;

  return {
    externalId: fixtureId,
    provider: providerName,
    leagueExternalId: leagueId,
    leagueName,
    leagueCountry: text(at(value, 'league', 'country')),
    seasonYear,
    utcDate,
    status: fixtureStatus(text(at(value, 'fixture', 'status', 'short'))),
    homeTeam,
    awayTeam,
    homeScore: integer(at(value, 'goals', 'home')),
    awayScore: integer(at(value, 'goals', 'away')),
    homeScoreHalfTime: integer(at(value, 'score', 'halftime', 'home')),
    awayScoreHalfTime: integer(at(value, 'score', 'halftime', 'away')),
    referee,
  };
}

const teamStatNames: Record<string, keyof Omit<CanonicalTeamMatchStats, 'teamExternalId' | 'isHome'>> = {
  'Total Shots': 'shotsTotal',
  'Shots on Goal': 'shotsOnTarget',
  'Shots off Goal': 'shotsOffTarget',
  'Blocked Shots': 'shotsBlocked',
  Fouls: 'foulsCommitted',
  'Corner Kicks': 'corners',
  Offsides: 'offsides',
  'Ball Possession': 'possessionPct',
  'Yellow Cards': 'yellowCards',
  'Red Cards': 'redCards',
  'Goalkeeper Saves': 'goalkeeperSaves',
  'Total passes': 'passesTotal',
  'Passes accurate': 'passesAccurate',
  Crosses: 'crosses',
  'Duels won': 'duelsWon',
  'Throw-ins': 'throwIns',
  Clearances: 'clearances',
  'Expected Goals': 'expectedGoals',
  expected_goals: 'expectedGoals',
};

const allTeamStatKeys: Array<keyof Omit<CanonicalTeamMatchStats, 'teamExternalId' | 'isHome'>> = [
  'goals', 'goalsConceded', 'corners', 'cornersAgainst', 'foulsCommitted', 'foulsDrawn',
  'yellowCards', 'redCards', 'shotsTotal', 'shotsOnTarget', 'shotsOffTarget', 'shotsBlocked',
  'offsides', 'possessionPct', 'penaltiesScored', 'penaltiesMissed', 'goalkeeperSaves',
  'passesTotal', 'passesAccurate', 'crosses', 'duelsWon', 'throwIns', 'clearances', 'expectedGoals',
];

function mapTeamStats(value: unknown, homeTeamId: string): CanonicalTeamMatchStats | null {
  const externalId = identifier(at(value, 'team', 'id'));
  if (!externalId) return null;
  const stats = Array.isArray(record(value).statistics) ? record(value).statistics as unknown[] : [];
  const mapped: Record<string, NullableStat | string | boolean> = {
    teamExternalId: externalId,
    isHome: externalId === homeTeamId,
  };
  for (const key of allTeamStatKeys) mapped[key] = null;
  for (const item of stats) {
    const name = text(at(item, 'type'));
    const property = name ? teamStatNames[name] : undefined;
    if (property) mapped[property] = number(at(item, 'value'));
  }
  return canonicalTeamMatchStatsSchema.parse(mapped);
}

function mapPlayerStats(value: unknown): CanonicalPlayerMatchStats[] {
  const results: CanonicalPlayerMatchStats[] = [];
  for (const teamGroup of Array.isArray(value) ? value : []) {
    const teamId = identifier(at(teamGroup, 'team', 'id'));
    const players = Array.isArray(record(teamGroup).players) ? record(teamGroup).players as unknown[] : [];
    if (!teamId) continue;
    for (const player of players) {
      const playerId = identifier(at(player, 'player', 'id'));
      const playerName = text(at(player, 'player', 'name'));
      const stats = Array.isArray(record(player).statistics) ? (record(player).statistics as unknown[])[0] : null;
      if (!playerId || !playerName || !stats) continue;
      const mapped = {
        playerExternalId: playerId,
        playerName,
        teamExternalId: teamId,
        minutesPlayed: integer(at(stats, 'games', 'minutes')),
        goals: integer(at(stats, 'goals', 'total')),
        assists: integer(at(stats, 'goals', 'assists')),
        shotsTotal: integer(at(stats, 'shots', 'total')),
        shotsOnTarget: integer(at(stats, 'shots', 'on')),
        foulsCommitted: integer(at(stats, 'fouls', 'committed')),
        foulsDrawn: integer(at(stats, 'fouls', 'drawn')),
        yellowCards: integer(at(stats, 'cards', 'yellow')),
        redCards: integer(at(stats, 'cards', 'red')),
        offsides: integer(at(stats, 'offsides')),
        passesTotal: integer(at(stats, 'passes', 'total')),
        duelsWon: integer(at(stats, 'duels', 'won')),
      };
      results.push(canonicalPlayerMatchStatsSchema.parse(mapped));
    }
  }
  return results;
}

function mapEvent(value: unknown): CanonicalMatchEvent | null {
  const eventType = text(at(value, 'type'));
  const detail = text(at(value, 'detail'));
  const teamId = identifier(at(value, 'team', 'id'));
  const minute = integer(at(value, 'time', 'elapsed'));
  if (!eventType || !teamId || minute === null) return null;
  let type: CanonicalMatchEvent['type'] = 'OTHER';
  if (eventType === 'Goal') {
    if (detail === 'Own Goal') type = 'OWN_GOAL';
    else if (detail === 'Penalty') type = 'PENALTY_GOAL';
    else type = 'GOAL';
  } else if (eventType === 'Card') {
    if (detail === 'Yellow Card') type = 'YELLOW_CARD';
    else if (detail === 'Second Yellow card') type = 'SECOND_YELLOW_CARD';
    else if (detail === 'Red Card') type = 'RED_CARD';
  } else if (eventType === 'subst' || eventType === 'Subst') {
    type = 'SUBSTITUTION';
  }
  const extraMinute = integer(at(value, 'time', 'extra'));
  return {
    minute,
    extraMinute,
    period: minute <= 45 ? 'FIRST_HALF' : 'SECOND_HALF',
    type,
    teamExternalId: teamId,
    playerExternalId: identifier(at(value, 'player', 'id')),
    playerName: text(at(value, 'player', 'name')),
    detail,
  };
}

function mapOdds(value: unknown): CanonicalOddsQuote[] {
  const fixtureId = identifier(at(value, 'fixture', 'id'));
  if (!fixtureId) return [];
  const fetchedAt = new Date().toISOString();
  const quotes: CanonicalOddsQuote[] = [];
  const bookmakers = Array.isArray(record(value).bookmakers) ? record(value).bookmakers as unknown[] : [];
  for (const bookmaker of bookmakers) {
    const bookmakerName = text(at(bookmaker, 'name'));
    const bets = Array.isArray(record(bookmaker).bets) ? record(bookmaker).bets as unknown[] : [];
    if (!bookmakerName) continue;
    for (const bet of bets) {
      const market = text(at(bet, 'name'));
      const selections = Array.isArray(record(bet).values) ? record(bet).values as unknown[] : [];
      if (!market) continue;
      for (const selection of selections) {
        const selectionName = text(at(selection, 'value'));
        const odds = number(at(selection, 'odd'));
        if (!selectionName || odds === null || odds <= 1) continue;
        const lineMatch = selectionName.match(/(?:over|under)\s*([0-9]+(?:\.[0-9]+)?)/i);
        quotes.push(canonicalOddsQuoteSchema.parse({
          fixtureExternalId: fixtureId,
          bookmaker: bookmakerName,
          market,
          selection: selectionName,
          line: lineMatch ? Number(lineMatch[1]) : null,
          odds,
          fetchedAt,
        }));
      }
    }
  }
  return quotes;
}

function errorText(errors: unknown): string | null {
  if (Array.isArray(errors) && errors.length) return errors.map(String).join('; ');
  if (errors && typeof errors === 'object' && Object.keys(errors).length) return Object.entries(errors).map(([key, value]) => `${key}: ${String(value)}`).join('; ');
  return null;
}

export class ApiFootballProvider implements FootballDataProvider {
  readonly providerName = providerName;
  readonly capabilities = {
    hasExpectedGoals: true,
    hasRefereeIds: false,
    hasPlayerFoulsDrawn: true,
    hasCornerEventsByMinute: false,
    hasOdds: true,
  } as const;

  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly fetcher: typeof fetch;
  private readonly responseCache = new Map<string, { expiresAt: number; value: unknown[] }>();
  private readonly fixtureHomeTeamIds = new Map<string, string>();

  constructor(options: ApiFootballProviderOptions = {}) {
    this.apiKey = options.apiKey ?? process.env.API_FOOTBALL_KEY ?? '';
    this.baseUrl = (options.baseUrl ?? process.env.API_FOOTBALL_BASE_URL ?? defaultBaseUrl).replace(/\/$/, '');
    this.fetcher = options.fetcher ?? fetch;
  }

  private async request(path: string, params: Record<string, string>, ttlMs = 60_000): Promise<unknown[]> {
    if (!this.apiKey) {
      throw new ProviderConfigurationError('API_FOOTBALL_KEY is not configured on the server.');
    }
    const url = new URL(`${this.baseUrl}/${path.replace(/^\//, '')}`);
    for (const [key, value] of Object.entries(params)) if (value) url.searchParams.set(key, value);
    const cacheKey = url.toString();
    const cached = this.responseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return cached.value;

    const response = await this.fetcher(url, {
      method: 'GET',
      headers: { 'x-apisports-key': this.apiKey, accept: 'application/json' },
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) {
      throw new ProviderRequestError(`API-Football returned HTTP ${response.status}.`, response.status);
    }
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new ProviderRequestError('API-Football returned invalid JSON.');
    }
    const parsed = responseEnvelopeSchema.safeParse(payload);
    if (!parsed.success) throw new ProviderRequestError('API-Football response did not match the expected envelope.');
    const providerError = errorText(parsed.data.errors);
    if (providerError) throw new ProviderRequestError(`API-Football: ${providerError}`);
    this.responseCache.set(cacheKey, { expiresAt: Date.now() + ttlMs, value: parsed.data.response });
    if (this.responseCache.size > 200) {
      for (const [key, entry] of this.responseCache) if (entry.expiresAt <= Date.now()) this.responseCache.delete(key);
      if (this.responseCache.size > 200) this.responseCache.delete(this.responseCache.keys().next().value as string);
    }
    return parsed.data.response;
  }

  async getLeagues(): Promise<CanonicalLeague[]> {
    const entries = await this.request('leagues', {}, 6 * 60 * 60 * 1000);
    const leagues: CanonicalLeague[] = [];
    for (const entry of entries) {
      const id = identifier(at(entry, 'league', 'id'));
      const name = text(at(entry, 'league', 'name'));
      if (!id || !name) continue;
      leagues.push({
        externalId: id,
        provider: providerName,
        name,
        country: text(at(entry, 'country', 'name')) ?? 'Desconocido',
        type: text(at(entry, 'league', 'type')) === 'Cup' ? 'CUP' : 'LEAGUE',
        logoUrl: text(at(entry, 'league', 'logo')),
      });
    }
    return leagues;
  }

  async getSeasons(leagueExternalId: string): Promise<CanonicalSeason[]> {
    const entries = await this.request('leagues', { id: leagueExternalId }, 6 * 60 * 60 * 1000);
    const seasons = Array.isArray(at(entries[0], 'seasons')) ? at(entries[0], 'seasons') as unknown[] : [];
    return seasons.flatMap((season) => {
      const year = integer(at(season, 'year'));
      if (year === null) return [];
      return [{
        leagueExternalId,
        year,
        startDate: dateOnly(at(season, 'start')),
        endDate: dateOnly(at(season, 'end')),
        isCurrent: at(season, 'current') === true,
      }];
    });
  }

  async getFixtures(params: FixtureQueryParams): Promise<CanonicalFixture[]> {
    const query: Record<string, string> = {};
    if (params.leagueExternalId) query.league = params.leagueExternalId;
    if (params.seasonYear) query.season = String(params.seasonYear);
    if (params.liveOnly) query.live = 'all';
    else if (params.date) query.date = params.date;
    else if (params.fromDate) query.from = params.fromDate;
    if (params.toDate) query.to = params.toDate;
    if (!Object.keys(query).length) query.date = new Date().toISOString().slice(0, 10);
    const entries = await this.request('fixtures', query);
    return entries.flatMap((entry) => {
      const fixture = mapFixture(entry);
      if (fixture) this.fixtureHomeTeamIds.set(fixture.externalId, fixture.homeTeam.externalId);
      return fixture ? [fixture] : [];
    });
  }

  async getFixtureTeamStats(fixtureExternalId: string): Promise<CanonicalTeamMatchStats[]> {
    const statsResponse = await this.request('fixtures/statistics', { fixture: fixtureExternalId });
    let homeTeamId = this.fixtureHomeTeamIds.get(fixtureExternalId);
    if (!homeTeamId) {
      const fixtureResponse = await this.request('fixtures', { id: fixtureExternalId });
      const fixture = mapFixture(fixtureResponse[0]);
      if (!fixture) return [];
      homeTeamId = fixture.homeTeam.externalId;
      this.fixtureHomeTeamIds.set(fixtureExternalId, homeTeamId);
    }
    return statsResponse.flatMap((entry) => {
      const stats = mapTeamStats(entry, homeTeamId);
      return stats ? [stats] : [];
    });
  }

  async getFixturePlayerStats(fixtureExternalId: string): Promise<CanonicalPlayerMatchStats[]> {
    const response = await this.request('fixtures/players', { fixture: fixtureExternalId });
    return mapPlayerStats(response);
  }

  async getFixtureEvents(fixtureExternalId: string): Promise<CanonicalMatchEvent[]> {
    const response = await this.request('fixtures/events', { fixture: fixtureExternalId });
    return response.flatMap((entry) => {
      const event = mapEvent(entry);
      return event ? [event] : [];
    });
  }

  async getFixtureOdds(fixtureExternalId: string): Promise<CanonicalOddsQuote[]> {
    const response = await this.request('odds', { fixture: fixtureExternalId });
    return response.flatMap((entry) => mapOdds(entry));
  }
}
