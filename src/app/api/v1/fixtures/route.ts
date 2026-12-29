import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { z } from 'zod';
import {
  ApiFootballProvider,
  ProviderConfigurationError,
  ProviderRequestError,
} from '@/core/providers/api-football.provider';

const querySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  league: z.string().regex(/^\d+$/).optional(),
  season: z.string().regex(/^\d{4}$/).optional(),
  live: z.enum(['true', 'false']).optional(),
});

const fetchCachedFixtures = unstable_cache(
  async (date: string, league: string, season: number, live: boolean) => {
    const provider = new ApiFootballProvider();
    return provider.getFixtures({
      date: live ? undefined : date,
      leagueExternalId: league || undefined,
      seasonYear: season > 0 ? season : undefined,
      liveOnly: live,
    });
  },
  ['api-football-fixtures-v1'],
  { revalidate: 60, tags: ['football-fixtures'] },
);

export async function GET(request: Request) {
  if (process.env.NODE_ENV === 'production' && process.env.PUBLIC_FIXTURE_API_ENABLED !== 'true') {
    return NextResponse.json({ error: 'La consulta pública está desactivada hasta configurar los permisos de uso de datos.' }, { status: 403 });
  }
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Parámetros inválidos. Usa date=AAAA-MM-DD y, opcionalmente, league y season.' }, { status: 400 });
  }

  try {
    const day = parsed.data.date ?? new Date().toISOString().slice(0, 10);
    const fixtures = await fetchCachedFixtures(
      day,
      parsed.data.league ?? '',
      parsed.data.season ? Number(parsed.data.season) : 0,
      parsed.data.live === 'true',
    );
    return NextResponse.json({ data: fixtures, provider: 'api-football', fetchedAt: new Date().toISOString() }, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
    });
  } catch (error) {
    if (error instanceof ProviderConfigurationError) {
      return NextResponse.json({ error: 'Proveedor sin configurar', message: 'Añade API_FOOTBALL_KEY a las variables de entorno del servidor.' }, { status: 503 });
    }
    if (error instanceof ProviderRequestError) {
      return NextResponse.json({ error: 'Error del proveedor', message: error.message }, { status: 502 });
    }
    return NextResponse.json({ error: 'No se pudieron cargar los partidos.' }, { status: 502 });
  }
}
