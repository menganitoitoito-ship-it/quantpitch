import type { PrismaClient } from '@prisma/client';
import type { CanonicalFixture, CanonicalPlayerMatchStats, CanonicalTeamMatchStats } from '@/core/domain/types';
import type { FootballDataProvider } from '@/core/providers/provider.interface';

export interface FixtureSyncOptions {
  leagueIds: string[];
  seasonYear: number;
  fromDate?: string;
  toDate?: string;
  includeDetails?: boolean;
}

export interface FixtureSyncResult {
  fixturesFetched: number;
  fixturesStored: number;
  detailsStored: number;
  warnings: string[];
}

function detailForTeam(fixture: CanonicalFixture, stats: CanonicalTeamMatchStats, opponent: CanonicalTeamMatchStats | undefined) {
  const goals = stats.isHome ? fixture.homeScore : fixture.awayScore;
  const goalsConceded = stats.isHome ? fixture.awayScore : fixture.homeScore;
  return {
    ...stats,
    goals,
    goalsConceded,
    cornersAgainst: opponent?.corners ?? null,
  };
}

async function saveTeamStats(
  database: PrismaClient,
  fixtureId: string,
  fixture: CanonicalFixture,
  stats: CanonicalTeamMatchStats[],
  teamDatabaseIds: Map<string, string>,
) {
  for (const statsItem of stats) {
    const teamDatabaseId = teamDatabaseIds.get(statsItem.teamExternalId);
    if (!teamDatabaseId) continue;
    const opponent = stats.find((other) => other.teamExternalId !== statsItem.teamExternalId);
    const enriched = detailForTeam(fixture, statsItem, opponent);
    const { teamExternalId: _teamExternalId, ...data } = enriched;
    await database.teamMatchStats.upsert({
      where: { fixtureId_teamId: { fixtureId, teamId: teamDatabaseId } },
      create: { fixtureId, teamId: teamDatabaseId, ...data },
      update: data,
    });
  }
}

async function savePlayerStats(
  database: PrismaClient,
  fixtureId: string,
  stats: CanonicalPlayerMatchStats[],
  teamDatabaseIds: Map<string, string>,
) {
  for (const playerStats of stats) {
    const teamId = teamDatabaseIds.get(playerStats.teamExternalId);
    if (!teamId) continue;
    const player = await database.player.upsert({
      where: { provider_externalId: { provider: 'api-football', externalId: playerStats.playerExternalId } },
      create: { provider: 'api-football', externalId: playerStats.playerExternalId, name: playerStats.playerName },
      update: { name: playerStats.playerName },
      select: { id: true },
    });
    const { playerExternalId: _playerExternalId, playerName: _playerName, teamExternalId: _teamExternalId, ...data } = playerStats;
    await database.playerMatchStats.upsert({
      where: { fixtureId_playerId: { fixtureId, playerId: player.id } },
      create: { fixtureId, playerId: player.id, teamId, ...data },
      update: { teamId, ...data },
    });
  }
}

export async function syncFixtures(
  database: PrismaClient,
  provider: FootballDataProvider,
  options: FixtureSyncOptions,
): Promise<FixtureSyncResult> {
  const result: FixtureSyncResult = { fixturesFetched: 0, fixturesStored: 0, detailsStored: 0, warnings: [] };
  const job = await database.ingestionJobLog.create({
    data: { provider: provider.providerName, jobType: 'fixtures', status: 'RUNNING' },
    select: { id: true },
  });
  try {
    for (const leagueExternalId of options.leagueIds) {
    const fixtures = await provider.getFixtures({
      leagueExternalId,
      seasonYear: options.seasonYear,
      fromDate: options.fromDate,
      toDate: options.toDate,
    });
    result.fixturesFetched += fixtures.length;

    for (const fixture of fixtures) {
      try {
        const league = await database.league.upsert({
          where: { provider_externalId: { provider: fixture.provider, externalId: fixture.leagueExternalId } },
          create: {
            provider: fixture.provider,
            externalId: fixture.leagueExternalId,
            name: fixture.leagueName,
            country: fixture.leagueCountry ?? 'Desconocido',
            type: 'LEAGUE',
          },
          update: { name: fixture.leagueName, country: fixture.leagueCountry ?? 'Desconocido' },
          select: { id: true },
        });
        const season = await database.season.upsert({
          where: { leagueId_year: { leagueId: league.id, year: fixture.seasonYear } },
          create: { leagueId: league.id, year: fixture.seasonYear },
          update: {},
          select: { id: true },
        });
        const [homeTeam, awayTeam] = await Promise.all([
          database.team.upsert({
            where: { provider_externalId: { provider: fixture.homeTeam.provider, externalId: fixture.homeTeam.externalId } },
            create: fixture.homeTeam,
            update: { name: fixture.homeTeam.name, shortName: fixture.homeTeam.shortName, logoUrl: fixture.homeTeam.logoUrl },
            select: { id: true },
          }),
          database.team.upsert({
            where: { provider_externalId: { provider: fixture.awayTeam.provider, externalId: fixture.awayTeam.externalId } },
            create: fixture.awayTeam,
            update: { name: fixture.awayTeam.name, shortName: fixture.awayTeam.shortName, logoUrl: fixture.awayTeam.logoUrl },
            select: { id: true },
          }),
        ]);
        const teamDatabaseIds = new Map([
          [fixture.homeTeam.externalId, homeTeam.id],
          [fixture.awayTeam.externalId, awayTeam.id],
        ]);
        const referee = fixture.referee
          ? await database.referee.upsert({
              where: { normalizedKey: fixture.referee.normalizedKey },
              create: fixture.referee,
              update: { name: fixture.referee.name, country: fixture.referee.country },
              select: { id: true },
            })
          : null;
        const savedFixture = await database.fixture.upsert({
          where: { provider_externalId: { provider: fixture.provider, externalId: fixture.externalId } },
          create: {
            externalId: fixture.externalId,
            provider: fixture.provider,
            leagueId: league.id,
            seasonId: season.id,
            utcDate: new Date(fixture.utcDate),
            status: fixture.status,
            homeTeamId: homeTeam.id,
            awayTeamId: awayTeam.id,
            refereeId: referee?.id,
            homeScore: fixture.homeScore,
            awayScore: fixture.awayScore,
            homeScoreHalfTime: fixture.homeScoreHalfTime,
            awayScoreHalfTime: fixture.awayScoreHalfTime,
          },
          update: {
            leagueId: league.id,
            seasonId: season.id,
            utcDate: new Date(fixture.utcDate),
            status: fixture.status,
            homeTeamId: homeTeam.id,
            awayTeamId: awayTeam.id,
            refereeId: referee?.id,
            homeScore: fixture.homeScore,
            awayScore: fixture.awayScore,
            homeScoreHalfTime: fixture.homeScoreHalfTime,
            awayScoreHalfTime: fixture.awayScoreHalfTime,
          },
          select: { id: true },
        });
        result.fixturesStored += 1;

        if (!options.includeDetails || fixture.status !== 'FINISHED') continue;
        const [teamStats, playerStats, events, odds] = await Promise.all([
          provider.getFixtureTeamStats(fixture.externalId),
          provider.getFixturePlayerStats(fixture.externalId),
          provider.getFixtureEvents(fixture.externalId),
          provider.getFixtureOdds(fixture.externalId),
        ]);
        await saveTeamStats(database, savedFixture.id, fixture, teamStats, teamDatabaseIds);
        await savePlayerStats(database, savedFixture.id, playerStats, teamDatabaseIds);
        await database.matchEvent.deleteMany({ where: { fixtureId: savedFixture.id } });
        const eventRows = [];
        for (const event of events) {
          const teamId = teamDatabaseIds.get(event.teamExternalId);
          if (!teamId) continue;
          const player = event.playerExternalId
            ? await database.player.findUnique({
                where: { provider_externalId: { provider: fixture.provider, externalId: event.playerExternalId } },
                select: { id: true },
              })
            : null;
          eventRows.push({
            fixtureId: savedFixture.id,
            minute: event.minute,
            extraMinute: event.extraMinute,
            period: event.period,
            type: event.type,
            teamId,
            playerId: player?.id ?? null,
            detail: event.detail,
          });
        }
        if (eventRows.length) {
          await database.matchEvent.createMany({
            data: eventRows,
          });
        }
        if (odds.length) {
          await database.oddsSnapshot.createMany({
            data: odds.map((quote) => ({
              fixtureId: savedFixture.id,
              bookmaker: quote.bookmaker,
              market: quote.market,
              selection: quote.selection,
              line: quote.line,
              odds: quote.odds,
              fetchedAt: new Date(quote.fetchedAt),
            })),
          });
        }
        result.detailsStored += 1;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown ingestion error';
        result.warnings.push(`${fixture.externalId}: ${message}`);
      }
    }
    }
    await database.ingestionJobLog.update({
      where: { id: job.id },
      data: {
        status: result.warnings.length ? 'COMPLETED_WITH_WARNINGS' : 'COMPLETED',
        finishedAt: new Date(),
        recordsProcessed: result.fixturesStored,
        errorMessage: result.warnings.length ? result.warnings.slice(0, 20).join('\n') : null,
      },
    });
    return result;
  } catch (error) {
    await database.ingestionJobLog.update({
      where: { id: job.id },
      data: {
        status: 'FAILED',
        finishedAt: new Date(),
        recordsProcessed: result.fixturesStored,
        errorMessage: error instanceof Error ? error.message.slice(0, 2000) : 'Unknown ingestion error',
      },
    });
    throw error;
  }
}
