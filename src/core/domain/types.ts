export type NullableStat = number | null;

export type FixtureStatus =
  | 'SCHEDULED'
  | 'LIVE'
  | 'FINISHED'
  | 'POSTPONED'
  | 'CANCELLED'
  | 'UNKNOWN';

export type VenueFilter = 'ALL' | 'HOME' | 'AWAY';

export type MatchPeriod = 'FULL_TIME' | 'FIRST_HALF' | 'SECOND_HALF';

export interface CanonicalLeague {
  externalId: string;
  provider: string;
  name: string;
  country: string;
  type: 'LEAGUE' | 'CUP';
  logoUrl: string | null;
}

export interface CanonicalSeason {
  leagueExternalId: string;
  year: number;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
}

export interface CanonicalTeam {
  externalId: string;
  provider: string;
  name: string;
  shortName: string | null;
  country: string | null;
  logoUrl: string | null;
}

export interface CanonicalReferee {
  externalId: string | null;
  normalizedKey: string;
  name: string;
  country: string | null;
}

export interface CanonicalPlayer {
  externalId: string;
  provider: string;
  name: string;
  position: string | null;
  nationality: string | null;
}

export interface CanonicalTeamMatchStats {
  teamExternalId: string;
  isHome: boolean;
  goals: NullableStat;
  goalsConceded: NullableStat;
  corners: NullableStat;
  cornersAgainst: NullableStat;
  foulsCommitted: NullableStat;
  foulsDrawn: NullableStat;
  yellowCards: NullableStat;
  redCards: NullableStat;
  shotsTotal: NullableStat;
  shotsOnTarget: NullableStat;
  shotsOffTarget: NullableStat;
  shotsBlocked: NullableStat;
  offsides: NullableStat;
  possessionPct: NullableStat;
  penaltiesScored: NullableStat;
  penaltiesMissed: NullableStat;
  goalkeeperSaves: NullableStat;
  passesTotal: NullableStat;
  passesAccurate: NullableStat;
  crosses: NullableStat;
  duelsWon: NullableStat;
  throwIns: NullableStat;
  clearances: NullableStat;
  expectedGoals: NullableStat;
}

export interface CanonicalPlayerMatchStats {
  playerExternalId: string;
  playerName: string;
  teamExternalId: string;
  minutesPlayed: NullableStat;
  goals: NullableStat;
  assists: NullableStat;
  shotsTotal: NullableStat;
  shotsOnTarget: NullableStat;
  foulsCommitted: NullableStat;
  foulsDrawn: NullableStat;
  yellowCards: NullableStat;
  redCards: NullableStat;
  offsides: NullableStat;
  passesTotal: NullableStat;
  duelsWon: NullableStat;
}

export type MatchEventType =
  | 'GOAL'
  | 'OWN_GOAL'
  | 'PENALTY_GOAL'
  | 'PENALTY_MISSED'
  | 'YELLOW_CARD'
  | 'SECOND_YELLOW_CARD'
  | 'RED_CARD'
  | 'CORNER'
  | 'SUBSTITUTION'
  | 'OTHER';

export interface CanonicalMatchEvent {
  minute: number;
  extraMinute: number | null;
  period: MatchPeriod;
  type: MatchEventType;
  teamExternalId: string;
  playerExternalId: string | null;
  playerName: string | null;
  detail: string | null;
}

export interface CanonicalFixture {
  externalId: string;
  provider: string;
  leagueExternalId: string;
  leagueName: string;
  leagueCountry: string | null;
  seasonYear: number;
  utcDate: string;
  status: FixtureStatus;
  homeTeam: CanonicalTeam;
  awayTeam: CanonicalTeam;
  homeScore: NullableStat;
  awayScore: NullableStat;
  homeScoreHalfTime: NullableStat;
  awayScoreHalfTime: NullableStat;
  referee: CanonicalReferee | null;
}

export interface CanonicalOddsQuote {
  fixtureExternalId: string;
  bookmaker: string;
  market: string;
  selection: string;
  line: number | null;
  odds: number;
  fetchedAt: string;
}
