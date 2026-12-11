import type { Metadata, Viewport } from 'next';
import './globals.css';
import '@/styles/ularion.css';
import { I18nProvider } from '@/lib/i18n';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { TopProgressBar } from '@/components/layout/TopProgressBar';

export const metadata: Metadata = {
  title: 'Ularion — Webs Bilingües y Presencia en Google | Texas',
  description:
    'Creamos tu web bilingüe, optimizamos tu perfil de Google y conectamos llamadas, WhatsApp y reservas para negocios en Texas. Listo en 5 días hábiles.',
  metadataBase: new URL('https://ularion.com'),
  alternates: {
    canonical: '/',
  },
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
    title: 'Ularion — Negocios conectados en todo Texas',
    description:
      'Perfil de Google completo, página bilingüe y contacto de un toque para negocios en todo Texas.',
    url: 'https://ularion.com',
    siteName: 'Ularion',
    images: [
      {
        url: '/images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Ularion — Negocios conectados en todo Texas',
      },
    ],
    locale: 'es_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ularion — Negocios conectados en todo Texas',
    description:
      'Perfil de Google completo, página bilingüe y contacto de un toque para negocios en todo Texas.',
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
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PCW6578H" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());`,
          }}
        />
        <link rel="preload" href="/fonts/anybody-latin-standard.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/petrona-latin-wght-italic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/jetbrains-mono-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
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

