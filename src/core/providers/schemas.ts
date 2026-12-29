import { z } from 'zod';

export const nullableStatSchema = z.number().finite().nullable();

export const fixtureStatusSchema = z.enum([
  'SCHEDULED',
  'LIVE',
  'FINISHED',
  'POSTPONED',
  'CANCELLED',
  'UNKNOWN',
]);

export const canonicalTeamMatchStatsSchema = z.object({
  teamExternalId: z.string().min(1),
  isHome: z.boolean(),
  goals: nullableStatSchema,
  goalsConceded: nullableStatSchema,
  corners: nullableStatSchema,
  cornersAgainst: nullableStatSchema,
  foulsCommitted: nullableStatSchema,
  foulsDrawn: nullableStatSchema,
  yellowCards: nullableStatSchema,
  redCards: nullableStatSchema,
  shotsTotal: nullableStatSchema,
  shotsOnTarget: nullableStatSchema,
  shotsOffTarget: nullableStatSchema,
  shotsBlocked: nullableStatSchema,
  offsides: nullableStatSchema,
  possessionPct: nullableStatSchema,
  penaltiesScored: nullableStatSchema,
  penaltiesMissed: nullableStatSchema,
  goalkeeperSaves: nullableStatSchema,
  passesTotal: nullableStatSchema,
  passesAccurate: nullableStatSchema,
  crosses: nullableStatSchema,
  duelsWon: nullableStatSchema,
  throwIns: nullableStatSchema,
  clearances: nullableStatSchema,
  expectedGoals: nullableStatSchema,
});

export const canonicalPlayerMatchStatsSchema = z.object({
  playerExternalId: z.string().min(1),
  playerName: z.string().min(1),
  teamExternalId: z.string().min(1),
  minutesPlayed: nullableStatSchema,
  goals: nullableStatSchema,
  assists: nullableStatSchema,
  shotsTotal: nullableStatSchema,
  shotsOnTarget: nullableStatSchema,
  foulsCommitted: nullableStatSchema,
  foulsDrawn: nullableStatSchema,
  yellowCards: nullableStatSchema,
  redCards: nullableStatSchema,
  offsides: nullableStatSchema,
  passesTotal: nullableStatSchema,
  duelsWon: nullableStatSchema,
});

export const canonicalOddsQuoteSchema = z.object({
  fixtureExternalId: z.string().min(1),
  bookmaker: z.string().min(1),
  market: z.string().min(1),
  selection: z.string().min(1),
  line: z.number().finite().nullable(),
  odds: z.number().gt(1),
  fetchedAt: z.string().datetime(),
});
