'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { UlarionFooter, UlarionHeader } from '@/components/ularion/SiteChrome';

const COPY = {
  es: {
    code: 'Error 404 · Ruta no encontrada',
    titleA: 'Esta página no',
    titleB: 'está en el plano.',
    desc: 'El enlace que abriste no existe, cambió de dirección o fue retirado. Puedes volver al inicio o explorar nuestro catálogo completo de demos y casos reales.',
    homeCta: 'Volver al inicio',
    demosCta: 'Ver catálogo de demos',
    linksTitle: 'Rutas principales',
    links: [
      ['/', 'Inicio · Ularion'],
      ['/demos', 'Catálogo de demos y casos'],
      ['/#servicio', '01 · Servicio'],
      ['/#precio', '04 · Precios'],
      ['/#contacto-directo', '07 · Contacto directo'],
      ['/#contacto', '08 · Solicitar diagnóstico'],
    ] as [string, string][],
  },
  en: {
    code: 'Error 404 · Route not found',
    titleA: 'This page is not',
    titleB: 'on the map.',
    desc: 'The link you opened does not exist, moved to a new address, or was removed. You can return home or browse our full catalog of demos and live cases.',
    homeCta: 'Back to home',
    demosCta: 'Browse demo catalog',
    linksTitle: 'Main routes',
    links: [
      ['/', 'Home · Ularion'],
      ['/demos', 'Demos & work catalog'],
      ['/#servicio', '01 · Service'],
      ['/#precio', '04 · Pricing'],
      ['/#contacto-directo', '07 · Direct contact'],
      ['/#contacto', '08 · Request free review'],
    ] as [string, string][],
  },
};

export default function NotFound() {
  const { locale } = useI18n();
  const t = COPY[locale];

  return (
    <div id="top" className="ul-root min-h-screen" lang={locale}>
      <UlarionHeader />
      <main id="main" className="relative isolate overflow-hidden">
        <div aria-hidden className="ul-grid absolute inset-0 -z-10 opacity-60" />
        <section className="mx-auto max-w-[1360px] px-5 py-20 md:px-10 md:py-32" aria-labelledby="nf-title">
          <div className="grid gap-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="ul-label flex items-center gap-3 text-ul-lead">
                <span className="inline-block size-[7px] shrink-0 bg-ul-signal" aria-hidden />
                {t.code}
              </p>
              <h1 id="nf-title" className="ul-display mt-6 text-[clamp(3rem,8vw,6.8rem)] text-ul-ink">
                <span className="block">{t.titleA}</span>
                <span className="ul-serif block font-normal tracking-[-0.03em]">
                  {t.titleB}
                  <span aria-hidden className="ml-[0.06em] inline-block size-[0.13em] bg-ul-signal align-baseline" />
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-[17px] leading-relaxed text-ul-ink/80 md:text-lg">{t.desc}</p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link href="/" className="ul-key ul-key-signal" style={{ ['--key-plate' as string]: 'rgb(var(--ul-ink))' }}>
                  <ArrowLeft className="size-4" aria-hidden />
                  {t.homeCta}
                </Link>
                <Link href="/demos" className="ul-key ul-key-ghost">
                  {t.demosCta}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>

            <nav aria-label={t.linksTitle} className="ul-crop border border-ul-ink bg-ul-paper p-6 md:p-8">
              <p className="ul-label border-b border-ul-line pb-3 text-ul-lead">{t.linksTitle}</p>
              <ul className="mt-2 divide-y divide-ul-line">
                {t.links.map(([href, label]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="flex min-h-[48px] items-center justify-between gap-4 py-2 text-[15.5px] font-medium text-ul-ink transition-colors hover:text-ul-signal-ink"
                    >
                      <span>{label}</span>
                      <ArrowRight className="size-4 shrink-0 text-ul-lead" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>
      </main>
      <UlarionFooter />
    </div>
  );
}
