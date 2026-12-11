'use client';

/**
 * Ularion homepage ("Trazado" direction).
 * Uses shared UlarionHeader and UlarionFooter with root-absolute paths so navigation works identically across /, /demos, and /404.
 */
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { ULARION_COPY, type UlarionCopy } from './copy';
import { MetalSignet } from './MetalSignet';
import { Cases, ContactSection, Faq, Method, Pricing, Request, Rules, Service } from './sections';
import { UlarionFooter, UlarionHeader } from '@/components/ularion/SiteChrome';

function Hero({ t }: { t: UlarionCopy }) {
  return (
    <section className="relative isolate overflow-x-clip" aria-labelledby="hero-title">
      <div aria-hidden className="ul-grid absolute inset-0 -z-10 opacity-60" />
      <div className="relative mx-auto flex max-w-[1360px] flex-col px-5 pb-14 md:px-10 lg:min-h-[calc(100svh-4rem)] lg:pb-12">
        <div className="flex items-center justify-between gap-4 pt-6 md:pt-10">
          <p className="ul-label flex items-center gap-3 text-ul-lead">
            <span className="inline-block size-[7px] shrink-0 bg-ul-signal" aria-hidden />
            {t.heroKicker}
          </p>
          <p className="ul-label hidden text-ul-lead lg:block">{t.heroPlace}</p>
        </div>

        <div className="grid flex-1 items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-6">
          <div className="mt-8 max-w-[46rem] md:mt-12 lg:mt-0">
            <h1
              id="hero-title"
              className="ul-display text-[clamp(3.7rem,min(11.5vw,15vh),10.6rem)] text-ul-ink lg:text-[clamp(3.7rem,min(8.6vw,15vh),10.6rem)]"
            >
              <span className="block">{t.heroA}</span>
              <span className="ul-serif block font-normal tracking-[-0.03em]">
                {t.heroB}.
                <span aria-hidden className="ml-[0.06em] inline-block size-[0.13em] bg-ul-signal align-baseline" />
              </span>
            </h1>
            <p className="mt-7 max-w-[34rem] text-[17px] leading-relaxed text-ul-ink/80 md:text-lg">{t.heroLede}</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/#contacto"
                className="ul-key ul-key-signal"
                style={{ ['--key-plate' as string]: 'rgb(var(--ul-ink))' }}
              >
                {t.heroCta}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/#precio" className="ul-key ul-key-ghost">
                {t.heroSecondary}
              </Link>
            </div>
            <p className="ul-mono mt-5 text-[12.5px] text-ul-lead">{t.heroFine}</p>
          </div>

          <MetalSignet label={t.signetLabel} finishes={t.signetFinishes} hint={t.signetHint} />
        </div>
      </div>
    </section>
  );
}

export function UlarionHome() {
  const { locale } = useI18n();
  const t = ULARION_COPY[locale];
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      els.forEach((el) => (el.dataset.in = 'true'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            (en.target as HTMLElement).dataset.in = 'true';
            io.unobserve(en.target);
          }
        }),
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [locale]);

  return (
    <div id="top" ref={rootRef} className="ul-root min-h-screen" lang={locale}>
      <UlarionHeader t={t} />
      <main id="main">
        <Hero t={t} />
        <Service t={t} />
        <Method t={t} />
        <Cases t={t} />
        <Pricing t={t} />
        <Rules t={t} />
        <Faq t={t} />
        <ContactSection t={t} />
        <Request t={t} />
      </main>
      <UlarionFooter t={t} />
    </div>
  );
}
