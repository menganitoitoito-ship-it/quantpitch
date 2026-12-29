import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  CircleHelp,
  CloudCog,
  Database,
  GitCompareArrows,
  History,
  KeyRound,
  Radar,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { FixtureBoard } from '@/components/fixtures/FixtureBoard';
import { ApiFootballKeyForm } from '@/components/settings/ApiFootballKeyForm';

const sections = {
  matches: {
    title: 'Partidos del día',
    eyebrow: 'Agenda',
    description: 'Consulta encuentros programados, estado de juego y cobertura estadística por competición.',
    capabilities: ['Horario y competición', 'Marcador y estado', 'Cobertura de estadísticas'],
    icon: CalendarDays,
  },
  teams: {
    title: 'Equipos',
    eyebrow: 'Rendimiento',
    description: 'Explora forma reciente, rendimiento local y visitante, y medias por mercado.',
    capabilities: ['Goles, córners y tarjetas', 'Filtros de últimos 5, 10, 15 o 20', 'Tendencias por localía'],
    icon: ShieldCheck,
  },
  players: {
    title: 'Jugadores',
    eyebrow: 'Rendimiento individual',
    description: 'Compara minutos, tiros, faltas, tarjetas y participación ofensiva con datos por partido.',
    capabilities: ['Minutos y apariciones', 'Tiros, goles y asistencias', 'Faltas y tarjetas'],
    icon: Activity,
  },
  referees: {
    title: 'Árbitros',
    eyebrow: 'Contexto del partido',
    description: 'Analiza tarjetas, faltas y penaltis señalados cuando el proveedor tenga cobertura.',
    capabilities: ['Historial por competición', 'Media de tarjetas y faltas', 'Cobertura y tamaño de muestra'],
    icon: ShieldCheck,
  },
  corners: {
    title: 'Córners',
    eyebrow: 'Mercado estadístico',
    description: 'Distribuciones por partido, equipo y periodo; frecuencias históricas separadas de estimaciones.',
    capabilities: ['Over / Under por línea', 'Primera y segunda parte', 'Frecuencia por minutos'],
    icon: BarChart3,
  },
  cards: {
    title: 'Tarjetas',
    eyebrow: 'Mercado estadístico',
    description: 'Revisa tarjetas por equipo, jugador y árbitro, con cortes por tiempo y condición de localía.',
    capabilities: ['Amarillas y rojas', 'Frecuencias por línea', 'Contexto del árbitro'],
    icon: ShieldCheck,
  },
  fouls: {
    title: 'Faltas',
    eyebrow: 'Mercado estadístico',
    description: 'Estudia faltas cometidas y recibidas por equipos y jugadores cuando estén disponibles.',
    capabilities: ['Faltas por equipo y jugador', 'Últimos 5, 10, 15 o 20 partidos', 'Separación por periodos'],
    icon: Activity,
  },
  shots: {
    title: 'Tiros',
    eyebrow: 'Mercado estadístico',
    description: 'Compara volumen de tiros, tiros a puerta y evolución de producción ofensiva.',
    capabilities: ['Tiros totales y a puerta', 'Tiros fuera y bloqueados', 'xG si el proveedor lo ofrece'],
    icon: Radar,
  },
  compare: {
    title: 'Comparador',
    eyebrow: 'Análisis cruzado',
    description: 'Pone dos equipos frente a frente con tendencias, forma y estadísticas de enfrentamientos.',
    capabilities: ['Local y visitante', 'Medias y diferencias', 'Historial directo'],
    icon: GitCompareArrows,
  },
  predictions: {
    title: 'Predicciones',
    eyebrow: 'Modelos estadísticos',
    description: 'Muestra probabilidad, cuota justa e incertidumbre solo cuando exista muestra suficiente.',
    capabilities: ['Modelos de conteo por mercado', 'Cuota justa e intervalo', 'Backtesting y Brier Score'],
    icon: BarChart3,
  },
  scanner: {
    title: 'Escáner de oportunidades',
    eyebrow: 'Búsqueda de patrones',
    description: 'Ordena señales por soporte estadístico, tamaño de muestra y diferencia contra la cuota disponible.',
    capabilities: ['Competición, fecha y mercado', 'Porcentaje y muestra mínima', 'Relevancia estadística'],
    icon: Radar,
  },
  history: {
    title: 'Histórico y validación',
    eyebrow: 'Control del modelo',
    description: 'Registra predicciones y resultados para medir el rendimiento por mercado y competición.',
    capabilities: ['Aciertos y fallos liquidados', 'Brier Score', 'Evolución y calibración'],
    icon: History,
  },
} as const;

export function generateStaticParams() {
  return [...Object.keys(sections), 'settings'].map((section) => ({ section }));
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;

  if (section === 'settings') {
    return <SettingsPage />;
  }

  if (section === 'matches') {
    return <div className="mx-auto max-w-[1250px] space-y-5"><div><div className="text-[10px] font-semibold uppercase tracking-[0.17em] text-emerald-300">Agenda</div><h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">Partidos del día</h1><p className="mt-2 text-sm text-slate-400">Elige una fecha para consultar el calendario del proveedor.</p></div><FixtureBoard /></div>;
  }

  if (!(section in sections)) {
    notFound();
  }

  const content = sections[section as keyof typeof sections];
  const Icon = content.icon;

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-[0.17em] text-emerald-300">{content.eyebrow}</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">{content.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{content.description}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <section className="rounded-xl border border-slate-800/90 bg-[#11161f]">
          <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300"><Icon className="h-4 w-4" /></span>
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Cobertura del módulo</h2>
              <p className="mt-0.5 text-[10px] text-slate-500">Campos definidos en el modelo de datos</p>
            </div>
          </div>
          <ul className="divide-y divide-slate-800/70 px-5">
            {content.capabilities.map((capability) => <li key={capability} className="flex items-center gap-2.5 py-3 text-xs text-slate-400"><CheckCircle2 className="h-3.5 w-3.5 text-slate-600" />{capability}</li>)}
          </ul>
          <div className="m-4 flex gap-3 rounded-lg border border-amber-500/15 bg-amber-500/[0.05] p-3.5">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div><p className="text-xs font-medium text-amber-200">Datos aún no disponibles</p><p className="mt-1 text-[11px] leading-5 text-slate-500">Conecta una API y una base de datos. El módulo no usa ejemplos simulados para rellenar resultados.</p></div>
          </div>
        </section>

        <aside className="rounded-xl border border-slate-800/90 bg-[#11161f] p-5">
          <div className="flex items-center gap-2"><CloudCog className="h-4 w-4 text-blue-300" /><h2 className="text-sm font-semibold text-slate-100">Siguiente paso</h2></div>
          <p className="mt-2 text-xs leading-5 text-slate-500">Configura PostgreSQL y el proveedor deportivo para cargar datos reales y habilitar este módulo.</p>
          <Link href="/settings" className="mt-4 inline-flex w-full items-center justify-between rounded-lg border border-slate-700/80 bg-[#0b1017] px-3 py-2.5 text-xs font-medium text-slate-300 transition hover:border-emerald-500/30 hover:text-emerald-200">Abrir configuración <ArrowUpRight className="h-3.5 w-3.5" /></Link>
          <div className="mt-4 border-t border-slate-800/80 pt-4 text-[10px] leading-5 text-slate-600">Los porcentajes observados y las probabilidades del modelo se mostrarán como métricas distintas.</div>
        </aside>
      </div>
    </div>
  );
}

function SettingsPage() {
  const staticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true';
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  if (staticExport) {
    return (
      <div className="mx-auto max-w-[760px] space-y-5">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.17em] text-emerald-300">Un paso sencillo</div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">Conectar API-Football</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Para ver partidos, necesitas una cuenta gratuita en API-Football. Después pega aquí la llave que te dan.</p>
        </div>

        <section className="rounded-xl border border-slate-800/90 bg-[#11161f] p-5 sm:p-6">
          <ol className="mb-5 space-y-3 text-xs leading-5 text-slate-300">
            <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 font-mono text-[10px] text-emerald-300">1</span><span>Crea tu cuenta gratuita en <a href="https://dashboard.api-football.com/" target="_blank" rel="noreferrer" className="font-medium text-emerald-300 underline underline-offset-2">API-Football</a>.</span></li>
            <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 font-mono text-[10px] text-emerald-300">2</span><span>En API-Football, copia la llave de tu cuenta.</span></li>
            <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 font-mono text-[10px] text-emerald-300">3</span><span>Pégala aquí y pulsa «Guardar y comprobar».</span></li>
          </ol>
          <ApiFootballKeyForm />
          <p className="mt-4 text-[10px] leading-5 text-slate-600">La cuenta gratuita tiene un límite diario de consultas. La llave queda guardada en este navegador y puedes quitarla cuando quieras.</p>
        </section>
        <a href={`${basePath}/downloads/guia-rapida-quantpitch.pdf`} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 underline underline-offset-2 hover:text-white">Ver guía sencilla</a>
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"><ArrowUpRight className="h-3.5 w-3.5" />Volver a QuantPitch</Link>
      </div>
    );
  }
  const databaseConfigured = Boolean(process.env.DATABASE_URL);
  const footballKeyConfigured = Boolean(process.env.API_FOOTBALL_KEY);
  const publicFixturesEnabled = process.env.PUBLIC_FIXTURE_API_ENABLED === 'true';
  const rows = [
    { label: 'Base de datos PostgreSQL', value: databaseConfigured ? 'Variable definida' : 'Pendiente', ready: databaseConfigured, icon: Database },
    { label: 'API-Football', value: footballKeyConfigured ? 'Clave definida' : 'Pendiente', ready: footballKeyConfigured, icon: KeyRound },
    { label: 'Consulta pública en producción', value: publicFixturesEnabled ? 'Habilitada' : 'Desactivada por seguridad', ready: publicFixturesEnabled, icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-[1000px] space-y-6">
      <div>
        <div className="text-[10px] font-semibold uppercase tracking-[0.17em] text-emerald-300">Workspace</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">Configuración</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Conecta servicios desde el servidor. Las credenciales no se solicitan ni se guardan en el navegador.</p>
      </div>

      {staticExport && <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.05] p-4 text-xs leading-5 text-blue-100"><p className="font-medium">¿Por qué no hay un campo para la clave?</p><p className="mt-1 text-blue-100/70">Esta web está en GitHub Pages, que solo publica la interfaz. La clave de API-Football se añade al servidor; pegarla aquí la expondría. Para probarla ahora en tu ordenador, guárdala en `.env.local` y ejecuta la app localmente.</p><a href={`${basePath}/downloads/guia-quantpitch-api-football.pdf`} className="mt-3 inline-flex items-center gap-1.5 font-medium text-blue-200 underline decoration-blue-200/50 underline-offset-2 hover:text-white">Descargar guía de configuración <ArrowUpRight className="h-3 w-3" /></a></div>}

      <section className="rounded-xl border border-slate-800/90 bg-[#11161f]">
        <div className="border-b border-slate-800/80 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-100">Estado de conexiones</h2>
          <p className="mt-1 text-[11px] text-slate-500">Se comprueba si las variables del servidor están definidas; sus valores nunca se muestran.</p>
        </div>
        <div className="divide-y divide-slate-800/70">
          {rows.map(({ label, value, ready, icon: Icon }) => <div key={label} className="flex items-center gap-3 px-5 py-4"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800/60 text-slate-400"><Icon className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="text-xs font-medium text-slate-200">{label}</p><p className="mt-1 text-[10px] text-slate-500">{value}</p></div><span className={`rounded-full border px-2.5 py-1 text-[10px] ${ready ? 'border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300' : 'border-amber-500/20 bg-amber-500/[0.06] text-amber-300'}`}>{ready ? 'Configurada' : 'Sin configurar'}</span></div>)}
        </div>
      </section>

      <section className="rounded-xl border border-slate-800/90 bg-[#11161f]">
        <div className="border-b border-slate-800/80 px-5 py-4"><h2 className="text-sm font-semibold text-slate-100">Configuración local</h2><p className="mt-1 text-[11px] text-slate-500">Para una prueba local, añade la clave a `.env.local` en la carpeta principal del proyecto. Esta página pública no puede leer ese archivo.</p></div>
        <div className="space-y-3 p-5">
          <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#090d13] p-4 font-mono text-[11px] leading-6 text-slate-400"><code>{'DATABASE_URL="postgresql://usuario:clave@localhost:5432/quantpitch?schema=public"\nAPI_FOOTBALL_KEY="tu-clave-del-panel-api-football"\nAPI_FOOTBALL_BASE_URL="https://v3.football.api-sports.io"'}</code></pre>
          <div className="flex gap-2 text-[10px] leading-5 text-slate-500"><CircleHelp className="mt-0.5 h-3.5 w-3.5 shrink-0" /><p>Usa `.env.example` como referencia y nunca subas `.env` a GitHub. La cuota gratuita de API-Football tiene un límite diario y la cobertura cambia por competición.</p></div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-slate-800/80 px-5 py-3.5">
          <a href="https://dashboard.api-football.com/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3 py-2 text-[10px] font-medium text-slate-300 transition hover:border-slate-600 hover:text-white">Panel de API-Football <ArrowUpRight className="h-3 w-3" /></a>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-3 py-2 text-[10px] text-slate-500 transition hover:text-slate-300">Volver al dashboard <ArrowUpRight className="h-3 w-3" /></Link>
        </div>
      </section>
      <section className="rounded-xl border border-slate-800/90 bg-[#11161f]">
        <div className="border-b border-slate-800/80 px-5 py-4"><h2 className="text-sm font-semibold text-slate-100">Ingesta manual protegida</h2><p className="mt-1 text-[11px] text-slate-500">Guarda fixtures e histórico en PostgreSQL con una solicitud autenticada desde tu terminal.</p></div>
        <div className="space-y-3 p-5">
          <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#090d13] p-4 font-mono text-[10px] leading-5 text-slate-400"><code>{`curl -X POST http://localhost:3000/api/v1/admin/sync \\
  -H "Authorization: Bearer $SYNC_SECRET" \\
  -H "Content-Type: application/json" \\
  -d '{"leagueIds":["39"],"seasonYear":2026,"fromDate":"2026-08-01","toDate":"2026-08-07","includeDetails":false}'`}</code></pre>
          <p className="text-[10px] leading-5 text-slate-500">Limita fechas y ligas. `includeDetails: true` hace varias solicitudes por partido finalizado y puede consumir rápidamente la cuota diaria del proveedor.</p>
        </div>
      </section>
      <div className="flex gap-2 rounded-lg border border-blue-500/15 bg-blue-500/[0.04] p-3.5 text-[10px] leading-5 text-slate-500"><CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" /><p>La ingesta manual y el modelo de base de datos están disponibles. Los informes agregados y el backtesting todavía necesitan una conexión configurada y consultas de análisis.</p></div>
    </div>
  );
}
