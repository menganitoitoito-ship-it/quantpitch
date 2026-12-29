import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ApiFootballProvider, ProviderConfigurationError, ProviderRequestError } from '@/core/providers/api-football.provider';
import { prisma } from '@/infrastructure/db/prisma';
import { syncFixtures } from '@/infrastructure/ingestion/sync-fixtures';

const syncSchema = z.object({
  leagueIds: z.array(z.string().regex(/^\d+$/)).min(1).max(10),
  seasonYear: z.number().int().min(1900).max(2200),
  fromDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  toDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  includeDetails: z.boolean().default(false),
}).refine((value) => !value.fromDate || !value.toDate || value.fromDate <= value.toDate, {
  message: 'fromDate must be on or before toDate.',
}).refine((value) => !value.includeDetails || (value.leagueIds.length === 1 && Boolean(value.fromDate) && Boolean(value.toDate)), {
  message: 'Detailed sync requires exactly one league and an explicit short date range.',
}).refine((value) => {
  if (!value.includeDetails || !value.fromDate || !value.toDate) return true;
  const start = Date.parse(`${value.fromDate}T00:00:00Z`);
  const end = Date.parse(`${value.toDate}T00:00:00Z`);
  return Number.isFinite(start) && Number.isFinite(end) && end - start <= 7 * 24 * 60 * 60 * 1000;
}, { message: 'Detailed sync date ranges cannot exceed seven days.' });

function hasValidSyncSecret(request: Request) {
  const expected = process.env.SYNC_SECRET;
  const authorization = request.headers.get('authorization');
  if (!expected || !authorization?.startsWith('Bearer ')) return false;
  const received = authorization.slice('Bearer '.length);
  const expectedHash = createHash('sha256').update(expected).digest();
  const receivedHash = createHash('sha256').update(received).digest();
  return timingSafeEqual(expectedHash, receivedHash);
}

export async function POST(request: Request) {
  if (!hasValidSyncSecret(request)) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: 'DATABASE_URL no está configurada en el servidor.' }, { status: 503 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'El cuerpo debe ser JSON válido.' }, { status: 400 });
  }
  const parsed = syncSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Parámetros de ingesta inválidos.', details: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  try {
    const result = await syncFixtures(prisma, new ApiFootballProvider(), parsed.data);
    return NextResponse.json(result, { status: result.warnings.length ? 207 : 200 });
  } catch (error) {
    if (error instanceof ProviderConfigurationError) {
      return NextResponse.json({ error: 'API_FOOTBALL_KEY no está configurada.' }, { status: 503 });
    }
    if (error instanceof ProviderRequestError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    return NextResponse.json({ error: 'La ingesta no pudo completarse.' }, { status: 500 });
  }
}
