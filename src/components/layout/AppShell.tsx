'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BarChart3,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronRight,
  CircleHelp,
  Crosshair,
  Download,
  Flag,
  GitCompareArrows,
  History,
  LayoutDashboard,
  Menu,
  Radar,
  Settings2,
  Shield,
  Square,
  Users,
  X,
} from 'lucide-react';
import { API_FOOTBALL_LOCAL_KEY, API_FOOTBALL_LOCAL_KEY_UPDATED } from '@/core/providers/browser-api-key';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Partidos del día', href: '/matches', icon: CalendarDays },
  { label: 'Equipos', href: '/teams', icon: Shield },
  { label: 'Jugadores', href: '/players', icon: Users },
  { label: 'Árbitros', href: '/referees', icon: Flag },
  { label: 'Córners', href: '/corners', icon: ChartNoAxesCombined },
  { label: 'Tarjetas', href: '/cards', icon: Square },
  { label: 'Faltas', href: '/fouls', icon: Activity },
  { label: 'Tiros', href: '/shots', icon: Crosshair },
  { label: 'Comparador', href: '/compare', icon: GitCompareArrows },
  { label: 'Predicciones', href: '/predictions', icon: BarChart3 },
  { label: 'Escáner', href: '/scanner', icon: Radar },
  { label: 'Histórico', href: '/history', icon: History },
];

function PwaControls() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [notice, setNotice] = useState('');
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(navigator.onLine);
    const updateOnline = () => setOnline(navigator.onLine);
    const captureInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    window.addEventListener('beforeinstallprompt', captureInstallPrompt);

    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
      void navigator.serviceWorker.register(`${basePath}/sw.js`, { scope: `${basePath}/` }).catch(() => {
        setNotice('No se pudo activar el modo sin conexión.');
      });
    }

    return () => {
      window.removeEventListener('online', updateOnline);
      window.removeEventListener('offline', updateOnline);
      window.removeEventListener('beforeinstallprompt', captureInstallPrompt);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) {
      const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent);
      setNotice(appleMobile
        ? 'En iPhone o iPad: usa Compartir y elige “Añadir a pantalla de inicio”.'
        : 'Abre el menú del navegador y busca “Instalar QuantPitch” o “Añadir a pantalla de inicio”.');
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    setNotice(choice.outcome === 'accepted' ? 'QuantPitch se está instalando.' : 'Puedes instalarla cuando quieras desde el menú del navegador.');
  }

  return (
    <div className="relative flex items-center gap-2">
      <span className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] sm:inline-flex ${online ? 'border-slate-800 bg-slate-900/80 text-slate-400' : 'border-amber-500/25 bg-amber-500/10 text-amber-300'}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-emerald-400' : 'bg-amber-400'}`} />
        {online ? 'En línea' : 'Sin conexión'}
      </span>
      <button
        type="button"
        onClick={() => void installApp()}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 text-[11px] font-medium text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
        aria-label="Instalar QuantPitch"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Instalar app</span>
        <span className="sm:hidden">Instalar</span>
      </button>
      {notice && (
        <div role="status" className="absolute right-0 top-10 z-40 w-64 rounded-lg border border-slate-700 bg-[#151b24] p-3 text-[11px] leading-5 text-slate-300 shadow-xl">
          <div className="flex items-start gap-2">
            <span className="flex-1">{notice}</span>
            <button type="button" className="text-slate-500 hover:text-white" aria-label="Cerrar aviso" onClick={() => setNotice('')}><X className="h-3 w-3" /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppShell({ children, providerConfigured = false }: { children: React.ReactNode; providerConfigured?: boolean }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [browserProviderConfigured, setBrowserProviderConfigured] = useState(false);
  const providerIsConfigured = providerConfigured || browserProviderConfigured;
  const activeItem = NAV_ITEMS.find((item) => item.href === pathname);
  const sectionName = pathname === '/settings' ? 'Configuración' : activeItem?.label ?? 'QuantPitch';

  useEffect(() => {
    const refreshStatus = () => setBrowserProviderConfigured(Boolean(window.localStorage.getItem(API_FOOTBALL_LOCAL_KEY)));
    refreshStatus();
    window.addEventListener(API_FOOTBALL_LOCAL_KEY_UPDATED, refreshStatus);
    return () => window.removeEventListener(API_FOOTBALL_LOCAL_KEY_UPDATED, refreshStatus);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#090b0f] text-slate-200">
      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-slate-800/80 bg-[#0c1016] lg:flex">
        <Link href="/" className="flex h-[68px] items-center gap-3 border-b border-slate-800/80 px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
            <BarChart3 className="h-[18px] w-[18px]" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight text-white">QuantPitch</span>
            <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.17em] text-slate-500">Football intelligence</span>
          </span>
        </Link>

        <div className="px-4 pb-2 pt-5 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-600">Análisis</div>
        <nav aria-label="Navegación principal" className="flex-1 space-y-0.5 overflow-y-auto px-2.5 pb-3">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-[11px] font-medium transition ${active ? 'bg-emerald-400/[0.09] text-emerald-300 ring-1 ring-inset ring-emerald-400/15' : 'text-slate-500 hover:bg-slate-800/60 hover:text-slate-200'}`}>
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-300' : 'text-slate-600 group-hover:text-slate-300'}`} />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight className="h-3 w-3 text-emerald-400/60" />}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-0.5 border-t border-slate-800/80 px-2.5 py-2">
          <Link href="/settings" className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[11px] font-medium transition ${pathname === '/settings' ? 'bg-emerald-400/[0.09] text-emerald-300' : 'text-slate-500 hover:bg-slate-800/60 hover:text-slate-200'}`}>
            <Settings2 className="h-4 w-4" /> Configuración
          </Link>
          <Link href="/settings" className="flex items-center gap-3 rounded-lg px-3 py-2 text-[11px] font-medium text-slate-500 transition hover:bg-slate-800/60 hover:text-slate-200">
            <CircleHelp className="h-4 w-4" /> Ayuda y conexión
          </Link>
        </div>

        <div className="border-t border-slate-800/80 px-4 py-3.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-slate-500">Datos deportivos</span>
            <span className={`inline-flex items-center gap-1.5 ${providerIsConfigured ? 'text-emerald-300' : 'text-amber-300'}`}><span className={`h-1.5 w-1.5 rounded-full ${providerIsConfigured ? 'bg-emerald-400' : 'bg-amber-400'}`} />{providerIsConfigured ? 'API-Football' : 'Sin conectar'}</span>
          </div>
          <p className="mt-1.5 text-[10px] text-slate-600">Configura un proveedor para activar los análisis.</p>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button type="button" aria-label="Cerrar menú" className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-[280px] flex-col border-r border-slate-800 bg-[#0c1016] shadow-2xl">
            <div className="flex h-[68px] items-center justify-between border-b border-slate-800 px-4">
              <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 text-sm font-semibold text-white"><BarChart3 className="h-5 w-5 text-emerald-300" />QuantPitch</Link>
              <button type="button" onClick={() => setMobileOpen(false)} className="rounded-md p-2 text-slate-500 hover:bg-slate-800 hover:text-white" aria-label="Cerrar menú"><X className="h-4 w-4" /></button>
            </div>
            <nav aria-label="Navegación móvil" className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
              {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
                const active = pathname === href;
                return <Link key={href} href={href} onClick={() => setMobileOpen(false)} aria-current={active ? 'page' : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium ${active ? 'bg-emerald-400/10 text-emerald-300' : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'}`}><Icon className="h-4 w-4" />{label}</Link>;
              })}
              <Link href="/settings" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-slate-400 hover:bg-slate-800/60 hover:text-white"><Settings2 className="h-4 w-4" />Configuración</Link>
            </nav>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0c1016]/95 backdrop-blur-xl">
          <div className="flex h-[60px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:text-white lg:hidden" aria-label="Abrir menú"><Menu className="h-4 w-4" /></button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-600"><span className="hidden sm:inline">Workspace</span><ChevronRight className="hidden h-3 w-3 sm:inline" /><span className="truncate text-slate-300">{sectionName}</span></div>
                <p className="mt-0.5 text-[10px] text-slate-600">Workspace de análisis</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/settings" className="hidden h-8 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 text-[10px] text-slate-400 hover:text-slate-200 sm:inline-flex"><Bell className="h-3.5 w-3.5" /> Alertas <span className="rounded bg-slate-800 px-1 text-[9px]">0</span></Link>
              <PwaControls />
            </div>
          </div>
        </header>
        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 xl:px-8">{children}</main>
        <footer className="border-t border-slate-800/70 px-4 py-3 text-center text-[10px] text-slate-600 sm:px-6 lg:text-left">QuantPitch · datos transparentes, análisis verificable</footer>
      </div>
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}
