import type { Metadata } from 'next';
import type { Viewport } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const metadata: Metadata = {
  applicationName: 'QuantPitch',
  title: {
    default: 'QuantPitch — Análisis de fútbol',
    template: '%s · QuantPitch',
  },
  description: 'Plataforma cuantitativa para analizar estadísticas de fútbol con datos trazables y modelos verificables.',
  manifest: `${basePath}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'QuantPitch',
  },
  icons: {
    icon: [
      { url: `${basePath}/icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { url: `${basePath}/icons/icon-512.png`, sizes: '512x512', type: 'image/png' },
    ],
    apple: `${basePath}/icons/apple-touch-icon.png`,
  },
};

export const viewport: Viewport = {
  themeColor: '#0c1016',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen bg-[#090b0f] text-slate-200 antialiased">
        <AppShell providerConfigured={Boolean(process.env.API_FOOTBALL_KEY)}>{children}</AppShell>
      </body>
    </html>
  );
}
