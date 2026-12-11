'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { ULARION_COPY, type UlarionCopy } from '@/components/ularion-home/copy';
import { Isotype, Lockup, Wordmark } from '@/components/ularion/Brand';

export function LangToggle({ label }: { label: string }) {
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

export function UlarionHeader({ t: propT }: { t?: UlarionCopy }) {
  const { locale } = useI18n();
  const t = propT ?? ULARION_COPY[locale];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-ul-line bg-ul-bone/90 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:bg-ul-ink focus:px-3 focus:py-2 focus:text-ul-bone"
      >
        {t.skip}
      </a>
      <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-6 px-5 md:px-10">
        <Link href="/" className="min-h-[44px] content-center" aria-label="Ularion">
          <Lockup size={21} />
        </Link>
        <nav className="ml-6 hidden lg:block" aria-label={t.menu}>
          <ul className="flex items-center gap-7">
            {t.nav.map(([href, label], i) => {
              const active = href === '/demos' && pathname === '/demos';
              return (
                <li key={href}>
                  <Link
                    href={href}
                    className={`group flex min-h-[44px] items-center gap-1.5 text-[15px] ${active ? 'font-semibold text-ul-signal-ink' : 'text-ul-ink'}`}
                  >
                    <span className={`ul-mono text-[11px] ${active ? 'text-ul-signal-ink' : 'text-ul-lead group-hover:text-ul-signal-ink'}`}>
                      0{i + 1}
                    </span>
                    <span className="ul-link">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden sm:block">
            <LangToggle label={t.langLabel} />
          </div>
          <div className="hidden md:block">
            <Link href="/#contacto" className="ul-key min-h-[44px] px-4 text-[14px]">
              {t.navCta}
            </Link>
          </div>
          <button
            ref={toggleRef}
            type="button"
            className="grid size-11 place-items-center border border-ul-ink/20 lg:hidden"
            aria-expanded={open}
            aria-controls="ul-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            <span className="sr-only">{open ? t.close : t.menu}</span>
          </button>
        </div>
      </div>
      <div id="ul-menu" hidden={!open} className="border-t border-ul-line bg-ul-bone lg:hidden">
        <ul className="mx-auto max-w-[1360px] px-5 py-4">
          {t.nav.map(([href, label], i) => (
            <li key={href} className="border-b border-ul-line last:border-0">
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className="flex min-h-[56px] items-center gap-4 font-display text-2xl font-semibold tracking-[-0.02em]"
              >
                <span className="ul-mono text-xs text-ul-lead">0{i + 1}</span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 pb-6">
          <LangToggle label={t.langLabel} />
          <Link href="/#contacto" onClick={() => setOpen(false)} className="ul-key ul-key-signal px-4 text-[15px]">
            {t.navCta}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function UlarionFooter({ t: propT }: { t?: UlarionCopy }) {
  const { locale } = useI18n();
  const t = propT ?? ULARION_COPY[locale];

  return (
    <footer className="ul-dark relative overflow-hidden bg-ul-ink text-ul-bone">
      <div className="mx-auto max-w-[1360px] px-5 pt-20 md:px-10 md:pt-28">
        <div className="grid gap-12 border-t border-ul-graphite pt-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Isotype size={56} tone="bone" animated title="Ularion" />
            <p className="ul-display mt-6 max-w-sm text-[clamp(2rem,3.4vw,2.8rem)] text-ul-bone">{t.footTag}</p>
            <Link href="/#contacto" className="ul-key ul-key-signal mt-8">
              {t.footCta}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <nav aria-label={t.footSectionsTitle}>
            <p className="ul-label text-ul-ash">{t.footSectionsTitle}</p>
            <ul className="mt-5 grid gap-1">
              {t.footSections.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="ul-link inline-flex min-h-[44px] items-center text-[17px]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t.footLinksTitle}>
            <p className="ul-label text-ul-ash">{t.footLinksTitle}</p>
            <ul className="mt-5 grid gap-1">
              {t.footLinks.map(([href, label]) => (
                <li key={href}>
                  {href.endsWith('.html') ? (
                    <a href={href} className="ul-link inline-flex min-h-[44px] items-center text-[17px]">
                      {label}
                    </a>
                  ) : (
                    <Link href={href} className="ul-link inline-flex min-h-[44px] items-center text-[17px]">
                      {label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-ul-graphite py-6 text-sm text-ul-ash">
          {/* The © line doubles as the team's quiet way into /login: no button, same look as text. */}
          <a href="/login" rel="nofollow" className="text-inherit no-underline">
            {t.footCopy}
          </a>
          <a href="mailto:contact@ularion.com" className="ul-label ul-link text-ul-ash hover:text-ul-bone">
            {t.footProposal}
          </a>
          <a href="#top" className="ul-link">
            {t.footTop}
          </a>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none -mb-[0.2em] select-none px-3 text-center leading-none">
        <Wordmark tone="bone" className="text-[clamp(5rem,24.5vw,25rem)] opacity-[0.96]" />
      </div>
    </footer>
  );
}
