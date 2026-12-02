import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import './globals.css';
import '@/styles/ularion.css';
import { I18nProvider } from '@/lib/i18n';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { TopProgressBar } from '@/components/layout/TopProgressBar';

export const metadata: Metadata = {
  title: 'Ularion — Negocios locales, conectados | Midland–Odessa, Texas',
  description:
    'Perfil de Google completo, página en inglés y español y contacto de un toque para negocios locales en Midland–Odessa, TX. Listo en 5 días hábiles.',
  metadataBase: new URL('https://ularion.com'),
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/icons/favicon_16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icons/favicon_32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/favicon_48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: 'Ularion — Negocios locales, conectados',
    description:
      'Perfil de Google completo, página bilingüe y contacto de un toque para negocios locales en Midland–Odessa, TX.',
    url: 'https://ularion.com',
    siteName: 'Ularion',
    images: [
      {
        url: '/images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Ularion — Negocios locales, conectados',
      },
    ],
    locale: 'es_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ularion — Negocios locales, conectados',
    description:
      'Perfil de Google completo, página bilingüe y contacto de un toque para negocios locales.',
    images: ['/images/og-image.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#EEEAE2',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="scroll-smooth">
      <body className="min-h-screen bg-white text-lumo-noche antialiased selection:bg-lumo-ambar/30 selection:text-lumo-noche">
        <I18nProvider>
          <TopProgressBar />
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="grow">{children}</main>
            <Footer />
          </div>
        </I18nProvider>
      </body>
    </html>
  );
}

