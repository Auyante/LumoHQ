'use client';

/**
 * Ularion homepage ("Trazado" direction, proposal).
 * Hero: a sticky 3D point cloud that assembles into the isotype as you scroll (ConstellationField),
 * with a live HUD readout. Then: service plan, measuring-rule method, cases, spec-sheet pricing,
 * struck-through rules, FAQ, request sheet, footer with the oversized wordmark.
 */
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Menu, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { ULARION_COPY, type UlarionCopy } from './copy';
import { ConstellationField, PIN_QUERY, type FieldStats } from './ConstellationField';
import { Cases, Faq, Method, Pricing, Request, Rules, Service } from './sections';
import { Isotype, Lockup, Wordmark } from '@/components/ularion/Brand';

/* ---------------------------------------------------------------- header */

function LangToggle({ label }: { label: string }) {
  const { locale, setLocale } = useI18n();
  return (
    <div className="flex border border-ul-ink/20" role="group" aria-label={label}>
      {(['es', 'en'] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={locale === l}
          onClick={() => setLocale(l)}
          className={`ul-mono min-h-[44px] min-w-[44px] text-[12px] font-medium transition-colors ${locale === l ? 'bg-ul-ink text-ul-bone' : 'text-ul-lead hover:text-ul-ink'}`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function Header({ t }: { t: UlarionCopy }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus(); // focus was inside the menu that is about to hide
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-ul-line bg-ul-bone/90 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:bg-ul-ink focus:px-3 focus:py-2 focus:text-ul-bone">{t.skip}</a>
      <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-6 px-5 md:px-10">
        <a href="#top" className="min-h-[44px] content-center" aria-label="Ularion">
          <Lockup size={21} />
        </a>
        <nav className="ml-6 hidden lg:block" aria-label={t.menu}>
          <ul className="flex items-center gap-7">
            {t.nav.map(([href, label], i) => (
              <li key={href}>
                <a href={href} className="group flex min-h-[44px] items-center gap-1.5 text-[15px] text-ul-ink">
                  <span className="ul-mono text-[11px] text-ul-lead group-hover:text-ul-signal-ink">0{i + 1}</span>
                  <span className="ul-link">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden sm:block"><LangToggle label={t.langLabel} /></div>
          {/* Visibility lives on the wrapper: .ul-key sets display and would beat Tailwind's .hidden. */}
          <div className="hidden md:block"><a href="#contacto" className="ul-key min-h-[44px] px-4 text-[14px]">{t.navCta}</a></div>
          <button ref={toggleRef} type="button" className="grid size-11 place-items-center border border-ul-ink/20 lg:hidden" aria-expanded={open} aria-controls="ul-menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            <span className="sr-only">{open ? t.close : t.menu}</span>
          </button>
        </div>
      </div>
      <div id="ul-menu" hidden={!open} className="border-t border-ul-line bg-ul-bone lg:hidden">
          <ul className="mx-auto max-w-[1360px] px-5 py-4">
            {t.nav.map(([href, label], i) => (
              <li key={href} className="border-b border-ul-line last:border-0">
                <a href={href} onClick={() => setOpen(false)} className="flex min-h-[56px] items-center gap-4 font-display text-2xl font-semibold tracking-[-0.02em]">
                  <span className="ul-mono text-xs text-ul-lead">0{i + 1}</span>{label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 pb-6">
            <LangToggle label={t.langLabel} />
            <a href="#contacto" onClick={() => setOpen(false)} className="ul-key ul-key-signal px-4 text-[15px]">{t.navCta}</a>
          </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero({ t }: { t: UlarionCopy }) {
  const wrapRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<FieldStats>({ nodes: 0, links: 0, assembly: 0 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const lg = window.matchMedia(PIN_QUERY);
    let raf = 0;
    const read = () => {
      raf = 0;
      if (lg.matches) {
        // Desktop with room for the copy: the panel is pinned; progress = share of the sticky travel. Travel is measured from the
        // pinned panel (100svh − header), not window.innerHeight, which changes with browser chrome.
        const r = el.getBoundingClientRect();
        const span = r.height - ((stickyRef.current?.offsetHeight ?? window.innerHeight) + 64);
        progressRef.current = span > 0 ? Math.max(0, Math.min(1, -r.top / (span * 0.85))) : 0;
        return;
      }
      // Phones, tablets and short desktop windows: nothing is pinned. The stage assembles as it travels up the screen with native
      // scroll: 0 when its top enters at the bottom edge, 1 when its centre is just above the middle
      // (a long scrub: ~1 screen of travel, so the assembly reads as a reveal, not a flicker).
      const s = stageRef.current?.getBoundingClientRect();
      if (!s) return;
      const vh = document.documentElement.clientHeight; // layout viewport: stable while the URL bar moves
      const start = vh, end = vh * 0.45 - s.height / 2;
      progressRef.current = Math.max(0, Math.min(1, (start - s.top) / Math.max(1, start - end)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    lg.addEventListener('change', on);
    // Fonts, language or the menu can move the stage without a scroll/resize event.
    const ro = new ResizeObserver(on);
    ro.observe(el);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); lg.removeEventListener('change', on); ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={wrapRef} id="top" className="relative pin:h-[210vh]" aria-labelledby="hero-title">
      <div ref={stickyRef} className="relative flex flex-col pin:sticky pin:top-16 pin:h-[calc(100svh-4rem)] pin:overflow-hidden">
        <div aria-hidden className="ul-grid absolute inset-0 opacity-60" />
        {/* Desktop: full panel behind the copy. Phones/tablets: its own block under the copy, edges faded into the page. */}
        <div
          ref={stageRef}
          className="relative order-2 mt-4 h-[min(112vw,64vh)] w-full [mask-image:linear-gradient(to_bottom,transparent,#000_9%,#000_91%,transparent)] md:h-[min(80vw,62vh)] pin:absolute pin:inset-0 pin:order-none pin:mt-0 pin:h-auto pin:[mask-image:none]"
        >
          <ConstellationField progressRef={progressRef} onStats={setStats} label={t.heroCanvasLabel} safeRef={copyRef} className="absolute inset-0 h-full w-full" />
        </div>

        <div className="pointer-events-none relative order-1 mx-auto w-full max-w-[1360px] px-5 md:px-10">
          <div className="flex items-center justify-between gap-4 pt-6 md:pt-10">
            <p className="ul-label flex items-center gap-3 text-ul-lead">
              <span className="inline-block size-[7px] shrink-0 bg-ul-signal" aria-hidden />{t.heroKicker}
            </p>
            <p className="ul-label hidden text-ul-lead lg:block">{t.heroPlace}</p>
          </div>

          <div ref={copyRef} className="mt-8 max-w-[46rem] md:mt-12 lg:mt-[9vh]">
            <h1 id="hero-title" className="ul-display text-[clamp(3.7rem,11.5vw,10.6rem)] text-ul-ink">
              <span className="block">{t.heroA}</span>
              <span className="ul-serif block font-normal tracking-[-0.03em]">
                {t.heroB}.
                {/* Decorative node after the period, not text: vermilion stays off text on bone. */}
                <span aria-hidden className="ml-[0.06em] inline-block size-[0.13em] bg-ul-signal align-baseline" />
              </span>
            </h1>
            <p className="mt-7 max-w-[34rem] text-[17px] leading-relaxed text-ul-ink/80 md:text-lg">{t.heroLede}</p>
            <div className="pointer-events-auto mt-9 flex flex-wrap items-center gap-4">
              <a href="#contacto" className="ul-key ul-key-signal" style={{ ['--key-plate' as string]: 'rgb(var(--ul-ink))' }}>
                {t.heroCta}<ArrowRight className="size-4" aria-hidden />
              </a>
              <a href="#precio" className="ul-key ul-key-ghost">{t.heroSecondary}</a>
            </div>
            <p className="ul-mono mt-5 text-[12.5px] text-ul-lead">{t.heroFine}</p>
          </div>
        </div>

        {/* HUD: live readout of the field. Desktop: pinned to the bottom of the panel; phones: under the stage. */}
        <div className="pointer-events-none relative order-3 mx-auto w-full max-w-[1360px] px-5 md:px-10 pin:absolute pin:inset-x-0 pin:bottom-0">
          <div className="grid grid-cols-3 gap-4 border-t border-ul-ink/20 py-4 pin:grid-cols-[1fr_auto_auto_auto] pin:gap-10" aria-hidden>
            <p className="ul-label hidden items-center gap-2 text-ul-lead pin:flex">
              <span className="ul-blink inline-block size-1.5 rounded-full bg-ul-signal" />{t.hudHint}
            </p>
            <p className="ul-label text-ul-lead">{t.hudNodes} <span className="ul-mono ml-1 text-[13px] text-ul-ink">{String(stats.nodes).padStart(3, '0')}</span></p>
            <p className="ul-label text-ul-lead">{t.hudLinks} <span className="ul-mono ml-1 text-[13px] text-ul-ink">{String(stats.links).padStart(4, '0')}</span></p>
            <p className="ul-label flex items-center gap-2 text-ul-lead">
              {t.hudAssembly}
              <span className="ul-mono text-[13px] text-ul-ink">{String(stats.assembly).padStart(3, '0')}%</span>
              <ArrowDown className={`size-3.5 transition-opacity ${stats.assembly > 96 ? 'opacity-0' : 'opacity-100'}`} />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- footer */

function Footer({ t }: { t: UlarionCopy }) {
  return (
    <footer className="ul-dark relative overflow-hidden bg-ul-ink text-ul-bone">
      <div className="mx-auto max-w-[1360px] px-5 pt-20 md:px-10 md:pt-28">
        <div className="grid gap-12 border-t border-ul-graphite pt-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Isotype size={56} tone="bone" animated title="Ularion" />
            <p className="ul-display mt-6 max-w-sm text-[clamp(2rem,3.4vw,2.8rem)] text-ul-bone">{t.footTag}</p>
            <a href="#contacto" className="ul-key ul-key-signal mt-8">{t.footCta}<ArrowRight className="size-4" aria-hidden /></a>
          </div>
          <nav aria-label={t.footSectionsTitle}>
            <p className="ul-label text-ul-ash">{t.footSectionsTitle}</p>
            <ul className="mt-5 grid gap-1">
              {t.nav.map(([href, label]) => (
                <li key={href}><a href={href} className="ul-link inline-flex min-h-[44px] items-center text-[17px]">{label}</a></li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t.footLinksTitle}>
            <p className="ul-label text-ul-ash">{t.footLinksTitle}</p>
            <ul className="mt-5 grid gap-1">
              {t.footLinks.map(([href, label]) => (
                <li key={href}><a href={href} className="ul-link inline-flex min-h-[44px] items-center text-[17px]">{label}</a></li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-ul-graphite py-6 text-sm text-ul-ash">
          {/* The © line doubles as the team's quiet way into /login: no button, same look as text. */}
          <a href="/login" rel="nofollow" className="text-inherit no-underline">{t.footCopy}</a>
          <p className="ul-label">{t.footProposal}</p>
          <a href="#top" className="ul-link">{t.footTop}</a>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none -mb-[0.2em] select-none px-3 text-center leading-none">
        <Wordmark tone="bone" className="text-[clamp(5rem,24.5vw,25rem)] opacity-[0.96]" />
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ page */

export function UlarionHome() {
  const { locale } = useI18n();
  const t = ULARION_COPY[locale];
  const rootRef = useRef<HTMLDivElement>(null);

  // One observer for every [data-reveal] element: marks it data-in="true" once it enters.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      els.forEach((el) => (el.dataset.in = 'true'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { (en.target as HTMLElement).dataset.in = 'true'; io.unobserve(en.target); } }),
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [locale]);

  return (
    <div ref={rootRef} className="ul-root min-h-screen" lang={locale}>
      <Header t={t} />
      <main id="main">
        <Hero t={t} />
        <Service t={t} />
        <Method t={t} />
        <Cases t={t} />
        <Pricing t={t} />
        <Rules t={t} />
        <Faq t={t} />
        <Request t={t} />
      </main>
      <Footer t={t} />
    </div>
  );
}
