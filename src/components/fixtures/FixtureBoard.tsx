'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowUpRight, CalendarDays, CircleDashed, RefreshCw } from 'lucide-react';
import type { CanonicalFixture } from '@/core/domain/types';
import { ApiFootballProvider } from '@/core/providers/api-football.provider';
import { API_FOOTBALL_LOCAL_KEY, API_FOOTBALL_LOCAL_KEY_UPDATED } from '@/core/providers/browser-api-key';

interface FixturesResponse {
  data?: CanonicalFixture[];
  error?: string;
  message?: string;
}

function localDateValue() {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.valueOf() - offset).toISOString().slice(0, 10);
}

function statusLabel(status: CanonicalFixture['status']) {
  switch (status) {
    case 'LIVE': return 'En juego';
    case 'FINISHED': return 'Finalizado';
    case 'POSTPONED': return 'Aplazado';
    case 'CANCELLED': return 'Cancelado';
    case 'SCHEDULED': return 'Programado';
    default: return 'Estado no disponible';
  }
}

export function FixtureBoard({ compact = false }: { compact?: boolean }) {
  const staticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true';
  const [date, setDate] = useState(localDateValue);
  const [fixtures, setFixtures] = useState<CanonicalFixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFixtures = useCallback(async (fixtureDate: string, signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      if (staticExport) {
        const apiKey = window.localStorage.getItem(API_FOOTBALL_LOCAL_KEY);
        if (!apiKey) throw new Error('NEEDS_API_KEY');
        const provider = new ApiFootballProvider({ apiKey, baseUrl: 'https://v3.football.api-sports.io' });
        setFixtures(await provider.getFixtures({ date: fixtureDate }));
        return;
      }

      const response = await fetch(`/api/v1/fixtures?date=${encodeURIComponent(fixtureDate)}`, { signal });
      const body = await response.json() as FixturesResponse;
      if (!response.ok) throw new Error(body.message ?? body.error ?? 'No se pudieron cargar los partidos.');
      setFixtures(body.data ?? []);
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === 'AbortError') return;
      setError(staticExport
        ? caught instanceof Error && caught.message === 'NEEDS_API_KEY'
          ? 'Añade tu llave gratis de API-Football para ver partidos.'
          : 'No se pudieron cargar los partidos. Revisa la llave o inténtalo más tarde.'
        : caught instanceof Error ? caught.message : 'No se pudieron cargar los partidos.');
      setFixtures([]);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [staticExport]);

  useEffect(() => {
    const controller = new AbortController();
    void loadFixtures(date, controller.signal);
    return () => controller.abort();
  }, [date, loadFixtures]);

  useEffect(() => {
    const refreshFixtures = () => void loadFixtures(date);
    window.addEventListener(API_FOOTBALL_LOCAL_KEY_UPDATED, refreshFixtures);
    return () => window.removeEventListener(API_FOOTBALL_LOCAL_KEY_UPDATED, refreshFixtures);
  }, [date, loadFixtures]);

  const displayTime = (iso: string) => new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

  return (
    <section className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#11161f]">
      <div className="flex flex-col gap-3 border-b border-slate-800/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-emerald-300" /><h2 className="text-sm font-semibold text-slate-100">{compact ? 'Partidos de hoy' : 'Partidos'}</h2></div>
          <p className="mt-1 text-[11px] text-slate-500">Calendario de API-Football · hora local</p>
        </div>
        <div className="flex items-center gap-2">
          {!compact && <label className="sr-only" htmlFor="fixture-date">Fecha</label>}
          <input id={compact ? undefined : 'fixture-date'} aria-label="Fecha de partidos" type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-8 rounded-lg border border-slate-700/80 bg-[#0b1017] px-2.5 text-[11px] text-slate-300 [color-scheme:dark] focus:border-emerald-500 focus:outline-none" />
          <button type="button" onClick={() => void loadFixtures(date)} disabled={loading} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-[#0b1017] text-slate-400 transition hover:text-emerald-300 disabled:opacity-50" aria-label="Actualizar partidos"><RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /></button>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-36 items-center justify-center gap-2 text-xs text-slate-500"><CircleDashed className="h-4 w-4 animate-spin text-emerald-400" />Consultando calendario…</div>
      ) : error ? (
        <div className="flex min-h-40 flex-col items-center justify-center px-5 py-8 text-center">
          <AlertCircle className="h-5 w-5 text-amber-300" />
          <p className="mt-2 text-xs font-medium text-slate-300">{error}</p>
          <p className="mt-1 max-w-md text-[10px] leading-5 text-slate-500">{staticExport ? 'Ve a Configuración, pega la llave gratuita de API-Football y vuelve a probar. Si ya la añadiste, comprueba que la cuenta tenga consultas disponibles.' : error.includes('permisos') ? 'La consulta de datos públicos está desactivada. Revisa las condiciones de publicación y habilita el acceso en el servidor cuando tengas permiso.' : 'Configura la clave de API-Football en las variables de entorno del servidor para consultar el calendario real.'}</p>
          {staticExport ? <Link href="/settings" className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 hover:text-emerald-200">Conectar API-Football <ArrowUpRight className="h-3 w-3" /></Link> : <Link href="/settings" className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 hover:text-emerald-200">Abrir configuración <ArrowUpRight className="h-3 w-3" /></Link>}
        </div>
      ) : fixtures.length === 0 ? (
        <div className="flex min-h-32 flex-col items-center justify-center px-5 py-7 text-center">
          <CalendarDays className="h-4 w-4 text-slate-600" />
          <p className="mt-2 text-xs font-medium text-slate-400">No hay partidos disponibles para esta fecha</p>
          <p className="mt-1 text-[10px] text-slate-600">Elige otra fecha o revisa que API-Football tenga datos para esos partidos.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left">
            <thead><tr className="border-b border-slate-800/70 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-600"><th className="px-4 py-2.5 font-medium sm:px-5">Hora</th><th className="px-3 py-2.5 font-medium">Competición</th><th className="px-3 py-2.5 font-medium">Encuentro</th><th className="px-3 py-2.5 text-right font-medium">Marcador</th><th className="px-4 py-2.5 text-right font-medium sm:px-5">Estado</th></tr></thead>
            <tbody className="divide-y divide-slate-800/50">
              {fixtures.map((fixture) => <tr key={`${fixture.provider}-${fixture.externalId}`} className="transition hover:bg-white/[0.015]">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-400 sm:px-5">{displayTime(fixture.utcDate)}</td>
                <td className="px-3 py-3"><div className="max-w-[160px] truncate text-[11px] text-slate-300">{fixture.leagueName}</div><div className="mt-0.5 text-[9px] text-slate-600">{fixture.leagueCountry ?? `Temporada ${fixture.seasonYear}`}</div></td>
                <td className="px-3 py-3 text-[11px] font-medium text-slate-200"><span>{fixture.homeTeam.name}</span><span className="mx-2 text-slate-700">—</span><span>{fixture.awayTeam.name}</span></td>
                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-semibold text-slate-300">{fixture.homeScore === null || fixture.awayScore === null ? '—' : `${fixture.homeScore} – ${fixture.awayScore}`}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right sm:px-5"><span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[9px] ${fixture.status === 'LIVE' ? 'border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300' : 'border-slate-800 bg-slate-900/80 text-slate-500'}`}><span className={`h-1 w-1 rounded-full ${fixture.status === 'LIVE' ? 'bg-emerald-400' : 'bg-slate-600'}`} />{statusLabel(fixture.status)}</span></td>
              </tr>)}
            </tbody>
          </table>
          <div className="border-t border-slate-800/70 px-4 py-2 text-[10px] text-slate-600 sm:px-5">{fixtures.length} {fixtures.length === 1 ? 'partido' : 'partidos'} devueltos por el proveedor</div>
        </div>
      )}
    </section>
  );
}
