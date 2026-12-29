'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CircleDot,
  Database,
  Goal,
  Radar,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { FixtureBoard } from '@/components/fixtures/FixtureBoard';
import { API_FOOTBALL_LOCAL_KEY, API_FOOTBALL_LOCAL_KEY_UPDATED } from '@/core/providers/browser-api-key';

const metrics = [
  { label: 'Partidos analizados', value: '—', note: 'Conecta un proveedor para empezar', icon: Activity },
  { label: 'Señales detectadas', value: '—', note: 'Sin modelos activos todavía', icon: Radar },
  { label: 'Precisión del modelo', value: 'N/D', note: 'Necesita resultados históricos', icon: Goal },
  { label: 'Fuentes conectadas', value: '0 / 1', note: 'API-Football · pendiente', icon: Database },
];

const coverage = [
  { label: 'Córners', icon: CircleDot },
  { label: 'Tarjetas', icon: ShieldCheck },
  { label: 'Faltas', icon: Activity },
  { label: 'Tiros', icon: Goal },
];

export default function DashboardPage() {
  const [providerConfigured, setProviderConfigured] = useState(false);

  useEffect(() => {
    const refreshStatus = () => setProviderConfigured(Boolean(window.localStorage.getItem(API_FOOTBALL_LOCAL_KEY)));
    refreshStatus();
    window.addEventListener(API_FOOTBALL_LOCAL_KEY_UPDATED, refreshStatus);
    return () => window.removeEventListener(API_FOOTBALL_LOCAL_KEY_UPDATED, refreshStatus);
  }, []);

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <section className="relative isolate overflow-hidden rounded-2xl border border-emerald-500/20 bg-[radial-gradient(ellipse_at_75%_5%,rgba(16,185,129,0.15),transparent_38%),linear-gradient(125deg,#101820_0%,#10141c_62%,#111b1b_100%)] px-5 py-6 sm:px-7 sm:py-8">
        <div className="absolute -right-10 -top-20 -z-10 h-64 w-64 rounded-full border border-emerald-400/10" />
        <div className="absolute -right-2 -top-12 -z-10 h-48 w-48 rounded-full border border-emerald-400/10" />
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0 max-w-2xl flex-1">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Espacio de análisis
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              El partido empieza con los datos.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              Reúne estadísticas, compara mercados y encuentra patrones con un flujo cuantitativo y transparente.
            </p>
          </div>
          <Link
            href="/settings"
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-[#07120f] shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 sm:w-auto"
          >
            Conectar proveedor <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.07] pt-4 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-2">
            <span className={`h-1.5 w-1.5 rounded-full ${providerConfigured ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {providerConfigured ? 'API-Football conectada' : 'Conecta API-Football para ver partidos'}
          </span>
          <span className="hidden h-3 w-px bg-slate-700 sm:block" />
          <span>Las métricas aparecerán cuando haya datos reales disponibles</span>
        </div>
      </section>

      <section aria-label="Resumen de actividad" className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        {metrics.map(({ label, value, note, icon: Icon }, index) => (
          <article key={label} className="rounded-xl border border-slate-800/90 bg-[#11161f] p-4 transition hover:border-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-slate-500">{label}</span>
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${index === 3 && !providerConfigured ? 'bg-amber-400/10 text-amber-300' : 'bg-emerald-400/10 text-emerald-300'}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4 font-mono text-2xl font-semibold tracking-tight text-slate-100">{label === 'Fuentes conectadas' ? (providerConfigured ? '1 / 1' : value) : value}</div>
            <p className="mt-1 text-[11px] text-slate-500">{label === 'Fuentes conectadas' && providerConfigured ? 'API-Football · clave configurada' : note}</p>
          </article>
        ))}
      </section>

      <FixtureBoard compact />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <section className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#11161f]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-4 py-3.5 sm:px-5">
            <div>
              <div className="flex items-center gap-2">
                <Radar className="h-4 w-4 text-emerald-300" />
                <h2 className="text-sm font-semibold text-slate-100">Señales del día</h2>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">Oportunidades basadas en muestra y probabilidad estimada</p>
            </div>
            <Link href="/scanner" className="text-[11px] font-medium text-slate-400 transition hover:text-emerald-300">
              Abrir escáner <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="flex min-h-[245px] flex-col items-center justify-center px-6 py-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700/80 bg-slate-800/40 text-slate-400">
              <TriangleAlert className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-sm font-medium text-slate-200">Aún no hay señales para mostrar</h3>
            <p className="mt-1.5 max-w-sm text-xs leading-5 text-slate-500">
              El escáner se activa cuando tengamos partidos y estadísticas históricas. No se muestran cuotas ni estimaciones inventadas.
            </p>
            <Link href="/settings" className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 hover:text-emerald-200">
              Revisa la conexión <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800/90 bg-[#11161f]">
          <div className="border-b border-slate-800/80 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-blue-300" />
              <h2 className="text-sm font-semibold text-slate-100">Puesta en marcha</h2>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Tres pasos para preparar tu espacio</p>
          </div>
          <ol className="space-y-0 px-4 py-1 sm:px-5">
            <li className="relative flex gap-3 py-3.5">
              <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 font-mono text-[10px] text-emerald-300">01</span>
              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-medium text-slate-200">Configura PostgreSQL</p>
                <p className="mt-1 text-[11px] leading-4 text-slate-500">Guarda partidos e histórico en tu base de datos.</p>
              </div>
            </li>
            <li className="relative flex gap-3 border-t border-slate-800/60 py-3.5">
              <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-800/70 font-mono text-[10px] text-slate-400">02</span>
              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-medium text-slate-300">Añade una clave de API</p>
                <p className="mt-1 text-[11px] leading-4 text-slate-500">La clave permanece en variables de entorno del servidor.</p>
              </div>
            </li>
            <li className="relative flex gap-3 border-t border-slate-800/60 py-3.5">
              <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-slate-800/70 font-mono text-[10px] text-slate-400">03</span>
              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-medium text-slate-300">Carga datos y valida modelos</p>
                <p className="mt-1 text-[11px] leading-4 text-slate-500">Las estimaciones requieren histórico verificable.</p>
              </div>
            </li>
          </ol>
          <div className="border-t border-slate-800/80 p-4 sm:px-5">
            <Link href="/settings" className="flex items-center justify-between rounded-lg border border-slate-700/80 bg-[#0b1017] px-3 py-2.5 text-xs text-slate-300 transition hover:border-slate-600 hover:text-white">
              Ver configuración <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
            </Link>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-slate-800/90 bg-[#11161f]">
        <div className="flex flex-col gap-1 border-b border-slate-800/80 px-4 py-3.5 sm:px-5">
          <h2 className="text-sm font-semibold text-slate-100">Cobertura analítica</h2>
          <p className="text-[11px] text-slate-500">Mercados disponibles en el modelo de datos</p>
        </div>
        <div className="grid grid-cols-2 divide-x divide-y divide-slate-800/70 sm:grid-cols-4 sm:divide-y-0">
          {coverage.map(({ label, icon: Icon }) => (
            <div key={label} className="flex items-center gap-2.5 px-4 py-3.5 sm:px-5">
              <Icon className="h-4 w-4 text-slate-500" />
              <span className="text-xs text-slate-300">{label}</span>
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-slate-600" aria-label="Sin datos" />
            </div>
          ))}
        </div>
      </section>

      <footer className="flex flex-col gap-1 border-t border-slate-800/70 pb-2 pt-4 text-[10px] leading-4 text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <span>QuantPitch · análisis estadístico de fútbol</span>
        <span>Las estimaciones solo se habilitan con una muestra histórica suficiente.</span>
      </footer>
    </div>
  );
}
