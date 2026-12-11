'use client';

/**
 * Ularion homepage sections. Visual language: survey plan (hairlines, numbered annotations,
 * nodes joined by lines). No card grids: services are a diagram, the method is a measuring rule,
 * prices are a spec sheet, the rules are struck-through promises.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Mail, MessageCircle, MessageSquareText, Phone, Plus } from 'lucide-react';
import type { UlarionCopy } from './copy';

type T = { t: UlarionCopy };

/* ---------------------------------------------------------------- shared */

export function SectionLabel({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`ul-label flex items-center gap-3 ${dark ? 'text-ul-ash' : 'text-ul-lead'}`}>
      <span className="inline-block size-[7px] bg-ul-signal" aria-hidden />
      {children}
    </p>
  );
}

function Title({ a, b, id, dark, className }: { a: string; b: string; id?: string; dark?: boolean; className?: string }) {
  return (
    <h2 id={id} className={`ul-display text-balance text-[clamp(2.6rem,7vw,6rem)] ${dark ? 'text-ul-bone' : 'text-ul-ink'} ${className ?? ''}`}>
      {a} <span className="ul-serif font-normal tracking-[-0.02em]">{b}</span>
    </h2>
  );
}

/** 0→1 as the element travels through the viewport (top hits 80% → bottom hits 40%). */
function useTravel<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(1); return; }
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.8, end = vh * 0.4 - r.height;
      setV(Math.max(0, Math.min(1, (start - r.top) / (start - end))));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return [ref, v] as const;
}

/* --------------------------------------------------------------- service */

const NODE_POS: [number, number][] = [[118, 128], [446, 104], [470, 414], [112, 448]];

export function Service({ t }: T) {
  const [active, setActive] = useState(0);
  const unit = t.units[active];
  return (
    <section id="servicio" className="relative border-t border-ul-line py-24 md:py-36" aria-labelledby="svc-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="ul-reveal grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-end" data-reveal>
          <div>
            <SectionLabel>{t.svcLabel}</SectionLabel>
            <Title id="svc-title" a={t.svcTitleA} b={t.svcTitleB} className="mt-6" />
          </div>
          <p className="max-w-xl text-lg leading-relaxed text-ul-lead md:justify-self-end">{t.svcLede}</p>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          <ol className="border-t border-ul-ink" aria-label={t.svcTitleA}>
            {t.units.map((u, i) => {
              const on = i === active;
              return (
                <li key={u.title} className="border-b border-ul-line">
                  <button
                    type="button"
                    id={`svc-tab-${i}`}
                    aria-expanded={on}
                    aria-controls={`svc-panel-${i}`}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group grid min-h-[72px] w-full grid-cols-[3.2rem_1fr_auto] items-center gap-4 py-5 text-left"
                  >
                    <span className={`ul-mono text-sm ${on ? 'text-ul-signal-ink' : 'text-ul-lead'}`}>0{i + 1}</span>
                    <span className={`font-display text-[clamp(1.35rem,2.4vw,1.9rem)] font-semibold leading-tight tracking-[-0.02em] transition-colors ${on ? 'text-ul-ink' : 'text-ul-ink/55 group-hover:text-ul-ink'}`} style={{ fontStretch: '82%' }}>
                      {u.title}
                    </span>
                    <span aria-hidden className={`grid size-9 place-items-center border transition-all duration-300 ${on ? 'border-ul-ink bg-ul-ink text-ul-bone' : 'border-ul-line text-ul-lead'}`}>
                      <ArrowRight className={`size-4 transition-transform duration-300 ${on ? '' : '-rotate-45'}`} />
                    </span>
                  </button>
                  <div id={`svc-panel-${i}`} role="region" aria-labelledby={`svc-tab-${i}`} aria-hidden={!on} inert={!on} className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <div className="overflow-hidden">
                      <div className="grid gap-4 pb-7 pl-[4.2rem] pr-2">
                        <p className="max-w-lg text-[17px] leading-relaxed text-ul-lead">{u.text}</p>
                        <ul className="flex flex-wrap gap-2">
                          {u.items.map((it) => (
                            <li key={it} className="ul-label border border-ul-line px-2.5 py-1.5 text-ul-ink">{it}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* The plan: the business at the center, four connections around it. */}
          <figure className="ul-crop relative mx-auto aspect-square w-full max-w-[560px] text-ul-ink lg:sticky lg:top-28">
            <svg viewBox="0 0 560 560" className="h-full w-full" role="img" aria-label={`${t.svcCenter}: ${t.svcNodeLabels.join(', ')}`}>
              <defs>
                <pattern id="ul-dots" width="28" height="28" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="rgb(var(--ul-line))" />
                </pattern>
              </defs>
              <rect width="560" height="560" fill="url(#ul-dots)" />
              <circle cx="280" cy="280" r="200" fill="none" stroke="rgb(var(--ul-line))" strokeDasharray="2 6" />
              <circle cx="280" cy="280" r="120" fill="none" stroke="rgb(var(--ul-line))" strokeDasharray="2 6" />
              <path d="M280 40 V520 M40 280 H520" stroke="rgb(var(--ul-line))" />
              {NODE_POS.map(([x, y], i) => {
                const on = i === active;
                return (
                  <g key={i}>
                    <line x1="280" y1="280" x2={x} y2={y} stroke={on ? 'rgb(var(--ul-signal))' : 'rgb(var(--ul-ink) / 0.28)'} strokeWidth={on ? 2.5 : 1.2} strokeDasharray={on ? undefined : '4 5'} />
                    {on && <line key={`a${active}`} x1="280" y1="280" x2={x} y2={y} stroke="rgb(var(--ul-signal))" strokeWidth={2.5} pathLength={1} className="ul-svc-run" />}
                    {on && <circle cx={x} cy={y} r="11" fill="rgb(var(--ul-signal))" className="ul-pulse" />}
                    <circle cx={x} cy={y} r={on ? 11 : 7} fill={on ? 'rgb(var(--ul-signal))' : 'rgb(var(--ul-paper))'} stroke="rgb(var(--ul-ink))" strokeWidth={on ? 0 : 1.5} style={{ transition: 'r .3s' }} />
                    <text x={x} y={y + (y < 280 ? -24 : 34)} textAnchor="middle" className="ul-mono" fontSize="12" letterSpacing="1.6" fill="rgb(var(--ul-ink))">
                      {`0${i + 1} ${t.svcNodeLabels[i].toUpperCase()}`}
                    </text>
                  </g>
                );
              })}
              <rect x="262" y="262" width="36" height="36" fill="rgb(var(--ul-ink))" />
              <rect x="272" y="272" width="16" height="16" fill="rgb(var(--ul-bone))" />
              <text x="280" y="326" textAnchor="middle" className="ul-mono" fontSize="11" letterSpacing="2" fill="rgb(var(--ul-lead))">{t.svcCenter.toUpperCase()}</text>
            </svg>
            <figcaption className="sr-only" aria-live="polite">{unit.title}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- method */

export function Method({ t }: T) {
  const [ref, v] = useTravel<HTMLOListElement>();
  const n = t.days.length;
  const reached = Math.round(v * (n - 1) + 0.15);
  return (
    <section id="metodo" className="ul-grid relative border-t border-ul-line bg-ul-paper py-24 md:py-36" aria-labelledby="met-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="ul-reveal max-w-3xl" data-reveal>
          <SectionLabel>{t.metLabel}</SectionLabel>
          <Title id="met-title" a={t.metTitleA} b={t.metTitleB} className="mt-6" />
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ul-lead">{t.daysLede}</p>
        </div>

        {/* A measuring rule: the vermilion run fills as you scroll; each day is a tick. */}
        <ol ref={ref} className="relative mt-16 grid gap-0 md:mt-24 md:grid-cols-6" style={{ '--fill': v } as CSSProperties}>
          <span aria-hidden className="absolute left-[11px] top-0 h-full w-px bg-ul-ink/25 md:left-0 md:top-[11px] md:h-px md:w-full" />
          <span aria-hidden className="absolute left-[11px] top-0 h-[calc(var(--fill)*100%)] w-[3px] -translate-x-px bg-ul-signal md:left-0 md:top-[10px] md:h-[3px] md:w-[calc(var(--fill)*100%)]" />
          {t.days.map((d, i) => {
            const on = i <= reached;
            return (
              <li key={d.n} className="relative grid grid-cols-[24px_1fr] gap-x-5 pb-10 md:block md:pb-0 md:pr-6">
                <span aria-hidden className={`relative z-10 mt-0.5 block size-6 border-2 transition-colors duration-300 md:mt-0 ${on ? 'border-ul-signal bg-ul-signal' : 'border-ul-ink bg-ul-paper'}`} />
                <div className="md:mt-8">
                  <p className="ul-mono text-sm text-ul-lead">
                    {t.dayWord} <span className="text-ul-ink">{d.n}</span>
                    <span className="mx-2 text-ul-line">/</span>
                    <span className={d.who === t.days[0].who ? 'text-ul-signal-ink' : ''}>{d.who}</span>
                  </p>
                  <p className="mt-3 font-display text-[1.45rem] font-semibold leading-[1.08] tracking-[-0.02em]" style={{ fontStretch: '82%' }}>{d.t}</p>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-ul-lead">{d.d}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-12 max-w-2xl border-l-2 border-ul-signal pl-4 text-[15.5px] text-ul-lead">{t.pause}</p>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- cases */

export function Cases({ t }: T) {
  return (
    <section id="casos" className="ul-dark relative overflow-hidden bg-ul-ink py-24 text-ul-bone md:py-36" aria-labelledby="cas-title">
      <div aria-hidden className="ul-grid-dark absolute inset-0" />
      <div className="relative mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="ul-reveal grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end" data-reveal>
          <div>
            <SectionLabel dark>{t.casLabel}</SectionLabel>
            <Title id="cas-title" a={t.casTitleA} b={t.casTitleB} dark className="mt-6" />
          </div>
          <p className="max-w-lg text-lg leading-relaxed text-ul-ash md:justify-self-end">{t.casLede}</p>
        </div>

        <div className="mt-16 grid gap-16 md:mt-24 md:grid-cols-12 md:gap-8">
          {t.examples.map((ex, i) => (
            <article
              key={ex.slug}
              className={`ul-reveal group ${i === 0 ? 'md:col-span-7' : 'md:col-span-5 md:col-start-8 md:mt-40'}`}
              data-reveal
              style={{ '--d': `${i * 120}ms` } as CSSProperties}
            >
              <a href={ex.href} className="block focus-visible:outline-none" aria-label={`${t.exCta}: ${ex.name}`}>
                <div className="ul-crop relative text-ul-ash">
                  <div className="relative aspect-[16/10] overflow-hidden bg-ul-ink-2 ring-1 ring-white/10">
                    <Image
                      src={ex.image}
                      alt={ex.alt}
                      width={1440}
                      height={900}
                      loading="lazy"
                      decoding="async"
                      sizes="(min-width: 768px) 58vw, 100vw"
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03]"
                    />
                    <span className="ul-label absolute left-3 top-3 bg-ul-ink/85 px-2.5 py-1.5 text-ul-bone backdrop-blur">{t.exNote}</span>
                  </div>
                </div>
                <div className="mt-6 flex items-start justify-between gap-6 border-t border-ul-graphite pt-5">
                  <div>
                    <p className="ul-mono text-sm text-ul-ash">0{i + 1} — {ex.trade}</p>
                    <h3 className="mt-2 ul-display text-[clamp(2rem,4vw,3.2rem)] text-ul-bone">{ex.name}</h3>
                    <p className="mt-3 max-w-md text-[15.5px] leading-relaxed text-ul-ash">{ex.blurb}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {ex.tags.map((tg) => <li key={tg} className="ul-label border border-ul-graphite px-2.5 py-1.5 text-ul-bone">{tg}</li>)}
                    </ul>
                  </div>
                  <span aria-hidden className="grid size-12 shrink-0 place-items-center border border-ul-graphite transition-colors group-hover:border-ul-signal group-hover:bg-ul-signal group-hover:text-ul-ink">
                    <ArrowUpRight className="size-5" />
                  </span>
                </div>
              </a>
            </article>
          ))}
        </div>

        <div className="ul-reveal mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-ul-graphite pt-10 md:mt-24" data-reveal>
          <p className="max-w-lg text-[16px] leading-relaxed text-ul-ash">{t.casCatalogNote}</p>
          <a href="/demos" className="ul-key ul-key-signal">
            {t.casCatalogCta}
            <ArrowRight className="size-4" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- pricing */

export function Pricing({ t }: T) {
  const plans = [
    { key: 'f', name: t.preFounder, tag: t.preSpots, setup: '$250', setupNote: t.setupFounder, monthly: '$100', forWho: t.preFounderFor, rows: t.baseRows, cta: t.founderGo, popular: false },
    { key: 'b', name: t.base, tag: t.prePopular, setup: '$500', setupNote: t.setupNormal, monthly: '$100', forWho: t.baseFor, rows: t.baseRows, cta: t.baseGo, popular: true },
    { key: 'p', name: t.prem, tag: '', setup: t.premSetup, setupNote: '', monthly: t.premMonthly, forWho: t.premFor, rows: t.premRows, cta: t.premGo, popular: false },
  ];
  return (
    <section id="precio" className="relative border-t border-ul-line py-24 md:py-36" aria-labelledby="pre-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="ul-reveal grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end" data-reveal>
          <div>
            <SectionLabel>{t.preLabel}</SectionLabel>
            <Title id="pre-title" a={t.preTitleA} b={t.preTitleB} className="mt-6" />
          </div>
          <p className="max-w-lg text-lg leading-relaxed text-ul-lead md:justify-self-end">{t.priceLede}</p>
        </div>

        {/* A spec sheet, not a row of cards: one table, three columns, shared row labels. */}
        <div className="mt-16 border-y border-ul-ink md:mt-20">
          <div className="grid md:grid-cols-3">
            {plans.map((p, i) => (
              <div
                key={p.key}
                className={`ul-reveal relative border-ul-line py-8 md:px-7 ${i > 0 ? 'border-t md:border-l md:border-t-0' : ''} ${p.popular ? 'bg-ul-paper' : ''}`}
                data-reveal
                style={{ '--d': `${i * 90}ms` } as CSSProperties}
              >
                {p.popular && <span aria-hidden className="absolute inset-x-0 top-0 h-[5px] bg-ul-signal" />}
                <div className="flex items-baseline justify-between gap-3 px-1 md:px-0">
                  <h3 className="ul-display text-[2.6rem]">{p.name}</h3>
                  {p.tag && <span className={`ul-label px-2 py-1 ${p.popular ? 'bg-ul-ink text-ul-bone' : 'border border-ul-line text-ul-lead'}`}>{p.tag}</span>}
                </div>

                <dl className="mt-6 grid gap-0 px-1 md:px-0">
                  <div className="grid grid-cols-[7rem_1fr] gap-3 border-t border-ul-line py-4 md:block">
                    <dt className="ul-label text-ul-lead md:mb-2">{t.setup}</dt>
                    <dd>
                      <span className="ul-mono text-[2rem] font-medium leading-none tracking-[-0.03em] text-ul-ink">{p.setup}</span>
                      {p.setupNote && <span className="mt-2 block text-[14px] leading-snug text-ul-lead">{p.setupNote}</span>}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[7rem_1fr] gap-3 border-t border-ul-line py-4 md:block">
                    <dt className="ul-label text-ul-lead md:mb-2">{t.monthly}</dt>
                    <dd><span className="ul-mono text-xl text-ul-ink">{p.monthly}</span><span className="text-ul-lead">{t.perMonth}</span></dd>
                  </div>
                  <div className="grid grid-cols-[7rem_1fr] gap-3 border-t border-ul-line py-4 md:block md:min-h-[6.5rem]">
                    <dt className="ul-label text-ul-lead md:mb-2">{t.preFor}</dt>
                    <dd className="text-[15.5px] leading-snug text-ul-ink">{p.forWho}</dd>
                  </div>
                  <div className="grid grid-cols-[7rem_1fr] gap-3 border-t border-ul-line py-4 md:block md:min-h-[12rem]">
                    <dt className="ul-label text-ul-lead md:mb-2">{t.preIncludes}</dt>
                    <dd>
                      <ul className="grid gap-2.5">
                        {p.rows.map((r) => (
                          <li key={r} className="grid grid-cols-[14px_1fr] gap-3 text-[15.5px] leading-snug">
                            <span aria-hidden className="mt-[0.45em] block size-[7px] rounded-full bg-ul-ink" />{r}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>
                <a href="#contacto" className={`ul-key mt-6 w-full ${p.popular ? 'ul-key-signal' : ''}`}>
                  {p.cta}<ArrowRight className="size-4" aria-hidden />
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-[11rem_1fr]">
          <p className="ul-label pt-1 text-ul-lead">{t.coversTitle}</p>
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.covers.map(([a, b]) => (
              <div key={a} className="border-t border-ul-line pt-4">
                <dt className="font-semibold text-ul-ink">{a}</dt>
                <dd className="mt-1 text-ul-lead">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-8 max-w-3xl text-sm text-ul-lead md:ml-[calc(11rem+2rem)]">{t.taxNote}</p>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- rules */

export function Rules({ t }: T) {
  return (
    <section id="reglas" className="relative border-t border-ul-line bg-ul-sand py-24 md:py-36" aria-labelledby="rul-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="ul-reveal" data-reveal>
          <SectionLabel>{t.rulLabel}</SectionLabel>
          <h2 id="rul-title" className="ul-display mt-6 max-w-4xl text-balance text-[clamp(2.6rem,7vw,6rem)]">{t.rulTitle}</h2>
        </div>
        <ol className="mt-16 border-t border-ul-ink">
          {t.rules.map(([q, a], i) => (
            <li key={q} className="ul-reveal grid gap-3 border-b border-ul-ink/15 py-8 md:grid-cols-[4rem_1.25fr_1fr] md:items-baseline md:gap-8" data-reveal style={{ '--d': `${i * 60}ms` } as CSSProperties}>
              <span className="ul-mono text-sm text-ul-lead">{String(i + 1).padStart(2, '0')}</span>
              <p className="relative w-fit font-display text-[clamp(1.6rem,3.2vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-ul-ink/[0.66]" style={{ fontStretch: '82%' }}>
                {q}
                {/* The strike draws across the false promise when the row enters. */}
                <svg aria-hidden className="pointer-events-none absolute left-[-2%] top-1/2 h-[0.5em] w-[104%] -translate-y-1/2 overflow-visible" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 6 L100 4" stroke="rgb(var(--ul-signal))" strokeWidth="3.2" vectorEffect="non-scaling-stroke" pathLength={1} className="ul-draw" style={{ '--d': `${200 + i * 60}ms` } as CSSProperties} />
                </svg>
              </p>
              <p className="text-[17px] leading-relaxed text-ul-ink">{a}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 max-w-3xl text-[15px] leading-relaxed text-ul-lead"><span className="font-semibold text-ul-ink">{t.ftcTitle}.</span> {t.ftc}</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- faq */

export function Faq({ t }: T) {
  return (
    <section id="preguntas" className="border-t border-ul-line py-24 md:py-36" aria-labelledby="faq-title">
      <div className="mx-auto grid max-w-[1360px] gap-12 px-5 md:grid-cols-[1fr_1.35fr] md:px-10">
        <div className="md:sticky md:top-28 md:self-start">
          <SectionLabel>{t.faqLabel}</SectionLabel>
          <h2 id="faq-title" className="ul-display mt-6 text-balance text-[clamp(2.4rem,5vw,4.4rem)]">{t.faqTitle}</h2>
          <p className="mt-6 max-w-sm text-lg text-ul-lead">{t.faqDesc}</p>
        </div>
        <div className="border-t border-ul-ink">
          {t.faq.map(([q, a]) => (
            <details key={q} name="ul-faq" className="group border-b border-ul-line">
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-left font-display text-[1.3rem] font-semibold tracking-[-0.015em] [&::-webkit-details-marker]:hidden">
                {q}
                <span aria-hidden className="grid size-9 shrink-0 place-items-center border border-ul-line transition-all duration-300 group-open:rotate-45 group-open:border-ul-ink group-open:bg-ul-ink group-open:text-ul-bone">
                  <Plus className="size-4" />
                </span>
              </summary>
              <p className="max-w-2xl pb-7 pr-12 text-[17px] leading-relaxed text-ul-lead">{a}</p>
            </details>
          ))}
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) }}
      />
    </section>
  );
}

/* --------------------------------------------------------- direct contact */

export function ContactSection({ t }: T) {
  const channels = [
    {
      num: '01',
      label: t.contactEmailLabel,
      value: 'contact@ularion.com',
      note: t.contactEmailNote,
      href: 'mailto:contact@ularion.com',
      external: false,
    },
    {
      num: '02',
      label: t.contactIgLabel,
      value: '@ularionservices',
      note: t.contactIgNote,
      href: 'https://www.instagram.com/ularionservices',
      external: true,
    },
    {
      num: '03',
      label: t.contactTkLabel,
      value: '@ularionservices',
      note: t.contactTkNote,
      href: 'https://www.tiktok.com/@ularionservices',
      external: true,
    },
  ];

  return (
    <section id="contacto-directo" className="relative border-t border-ul-line bg-ul-paper py-20 md:py-28" aria-labelledby="contact-direct-title">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="ul-reveal grid gap-6 md:grid-cols-[1.15fr_1fr] md:items-end" data-reveal>
          <div>
            <SectionLabel>{t.contactLabel}</SectionLabel>
            <Title id="contact-direct-title" a={t.contactTitleA} b={t.contactTitleB} className="mt-6" />
          </div>
          <p className="max-w-lg text-lg leading-relaxed text-ul-lead md:justify-self-end">{t.contactLede}</p>
        </div>

        <ul className="mt-14 grid border-t border-ul-ink md:grid-cols-3">
          {channels.map((ch, idx) => (
            <li
              key={ch.num}
              className={`border-b border-ul-line md:border-b-0 ${idx > 0 ? 'md:border-l md:border-ul-line' : ''}`}
            >
              <a
                href={ch.href}
                target={ch.external ? '_blank' : undefined}
                rel={ch.external ? 'noopener noreferrer' : undefined}
                className="group flex h-full flex-col justify-between gap-6 py-8 transition-colors hover:bg-ul-bone/70 md:px-7"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="ul-mono text-xs text-ul-lead">{ch.num} · {ch.label.toUpperCase()}</span>
                  <span aria-hidden className="grid size-9 place-items-center border border-ul-line transition-colors group-hover:border-ul-ink group-hover:bg-ul-ink group-hover:text-ul-bone">
                    {ch.external ? <ArrowUpRight className="size-4" /> : <Mail className="size-4" />}
                  </span>
                </div>
                <div>
                  <p className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold tracking-[-0.02em] text-ul-ink group-hover:text-ul-signal-ink">
                    {ch.value}
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-ul-lead">{ch.note}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- request form */

type Channel = 'email' | 'whatsapp' | 'sms' | 'call';

export function Request({ t }: T) {
  const [f, setF] = useState({
    ownerName: '',
    email: '',
    businessName: '',
    websiteOrProfile: '',
    phone: '',
    preferredChannel: 'email' as Channel,
    needs: '',
    tcpaConsent: false,
    website: '',
  });
  const formStartedAtRef = useRef<number>(Date.now());

  type ErrKey =
    | 'errName'
    | 'errEmail'
    | 'errBiz'
    | 'errPhone'
    | 'errNeeds'
    | 'errConsent'
    | 'errNet'
    | 'errRate'
    | 'errInvalid';
  const [err, setErr] = useState<{ field?: string; key: ErrKey } | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    if (err?.field === k) setErr(null);
  };

  const chLabel: Record<Channel, string> = {
    email: t.chEmail,
    whatsapp: t.chWhatsapp,
    sms: t.chSms,
    call: t.chCall,
  };
  const chIcon: Record<Channel, typeof Mail> = {
    email: Mail,
    whatsapp: MessageCircle,
    sms: MessageSquareText,
    call: Phone,
  };

  const resetForm = () => {
    setF({
      ownerName: '',
      email: '',
      businessName: '',
      websiteOrProfile: '',
      phone: '',
      preferredChannel: 'email',
      needs: '',
      tcpaConsent: false,
      website: '',
    });
    formStartedAtRef.current = Date.now();
    setErr(null);
    setState('idle');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailTrim = f.email.trim();
    const phoneDigits = f.phone.replace(/\D/g, '');
    if (f.ownerName.trim().length < 2) return setErr({ field: 'ownerName', key: 'errName' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) return setErr({ field: 'email', key: 'errEmail' });
    if (f.businessName.trim().length < 2) return setErr({ field: 'businessName', key: 'errBiz' });
    if (f.phone.trim() !== '' && phoneDigits.length < 10) return setErr({ field: 'phone', key: 'errPhone' });
    if (f.needs.trim().length < 10) return setErr({ field: 'needs', key: 'errNeeds' });
    if (!f.tcpaConsent) return setErr({ field: 'tcpaConsent', key: 'errConsent' });

    setState('sending');
    setErr(null);
    try {
      const res = await fetch('/api/diagnosis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...f,
          email: emailTrim,
          formStartedAt: formStartedAtRef.current,
        }),
      });
      if (!res.ok) {
        setState('idle');
        return setErr({
          key: res.status === 429 ? 'errRate' : res.status === 400 ? 'errInvalid' : 'errNet',
        });
      }
      setState('sent');
    } catch {
      setState('idle');
      setErr({ key: 'errNet' });
    }
  };

  const field =
    'min-h-[52px] w-full border-0 border-b-2 bg-transparent px-0 text-[17px] text-ul-ink placeholder:text-ul-lead/65 focus:border-ul-signal focus:outline-none focus:ring-0';
  const bd = (k: string) => (err?.field === k ? 'border-ul-signal-ink' : 'border-ul-ink/25 hover:border-ul-ink/50');
  const label = 'ul-label mb-1 block text-ul-lead';

  return (
    <section id="contacto" className="ul-dark relative overflow-hidden bg-ul-ink py-24 text-ul-bone md:py-36" aria-labelledby="form-title">
      <div aria-hidden className="ul-grid-dark absolute inset-0" />
      <div className="relative mx-auto grid max-w-[1360px] gap-14 px-5 md:px-10 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <SectionLabel dark>{t.formLabel}</SectionLabel>
          <h2 id="form-title" className="ul-display mt-6 text-balance text-[clamp(2.6rem,6.5vw,5.6rem)] text-ul-bone">{t.formHead}</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ul-ash">{t.formLede}</p>
          <ul className="mt-10 grid gap-0 border-t border-ul-graphite">
            {t.units.map((x, i) => (
              <li key={x.title} className="flex items-center gap-4 border-b border-ul-graphite py-3.5">
                <span className="ul-mono text-xs text-ul-signal">0{i + 1}</span>{x.title}
              </li>
            ))}
          </ul>
          {state === 'sent' && (
            <div className="mt-8 border-l-4 border-ul-signal bg-ul-ink-2 p-6" role="status">
              <p className="font-display text-xl font-semibold text-ul-bone">{t.sentTitle}</p>
              <p className="mt-1 text-ul-ash">{t.sentText}</p>
              <button type="button" onClick={resetForm} className="ul-key ul-key-ghost mt-5 min-h-[44px] px-4 text-sm text-ul-bone">
                {t.fmAgain}
              </button>
            </div>
          )}
        </div>

        {/* The request sheet: paper on the dark desk, with a form number like a printed slip. */}
        <form onSubmit={submit} noValidate className="ul-crop relative bg-ul-paper p-6 text-ul-ink shadow-[12px_12px_0_0_rgb(var(--ul-signal))] md:p-10">
          <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-ul-ink pb-4">
            <p className="font-display text-xl font-semibold tracking-[-0.01em]">{t.formSheet}</p>
            <p className="ul-label text-ul-lead">{t.formSheetNo}</p>
          </div>
          <div className="grid gap-7">
            <div className="grid gap-7 md:grid-cols-2">
              <div>
                <label htmlFor="f-name" className={label}>{t.fmName}</label>
                <input
                  id="f-name"
                  required
                  autoComplete="name"
                  maxLength={80}
                  placeholder={t.fmNamePh}
                  value={f.ownerName}
                  onChange={(e) => set('ownerName', e.target.value)}
                  aria-invalid={err?.field === 'ownerName'}
                  className={`${field} ${bd('ownerName')}`}
                />
              </div>
              <div>
                <label htmlFor="f-email" className={label}>{t.fmEmail}</label>
                <input
                  id="f-email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={120}
                  placeholder={t.fmEmailPh}
                  value={f.email}
                  onChange={(e) => set('email', e.target.value)}
                  aria-invalid={err?.field === 'email'}
                  className={`${field} ${bd('email')}`}
                />
              </div>
            </div>

            <div className="grid gap-7 md:grid-cols-2">
              <div>
                <label htmlFor="f-biz" className={label}>{t.fmBiz}</label>
                <input
                  id="f-biz"
                  required
                  autoComplete="organization"
                  maxLength={100}
                  placeholder={t.fmBizPh}
                  value={f.businessName}
                  onChange={(e) => set('businessName', e.target.value)}
                  aria-invalid={err?.field === 'businessName'}
                  className={`${field} ${bd('businessName')}`}
                />
              </div>
              <div>
                <label htmlFor="f-phone" className={label}>{t.fmPhoneOpt}</label>
                <input
                  id="f-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  placeholder={t.fmPhonePh}
                  value={f.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  aria-invalid={err?.field === 'phone'}
                  className={`${field} ${bd('phone')}`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="f-profile" className={label}>{t.fmWebsite}</label>
              <input
                id="f-profile"
                type="url"
                maxLength={200}
                placeholder={t.fmWebsitePh}
                value={f.websiteOrProfile}
                onChange={(e) => set('websiteOrProfile', e.target.value)}
                aria-describedby="f-profile-hint"
                className={`${field} ${bd('websiteOrProfile')}`}
              />
              <p id="f-profile-hint" className="mt-2 text-[13.5px] leading-snug text-ul-lead">
                {t.fmWebsiteHint}
              </p>
            </div>

            <div>
              <span id="ch-label" className={label}>{t.fmChannel}</span>
              <div className="mt-2 grid grid-cols-2 border border-ul-ink sm:grid-cols-4" role="group" aria-labelledby="ch-label">
                {(['email', 'whatsapp', 'sms', 'call'] as Channel[]).map((k, i) => {
                  const I = chIcon[k];
                  const on = f.preferredChannel === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set('preferredChannel', k)}
                      className={`inline-flex min-h-[52px] items-center justify-center gap-2 text-[14px] font-semibold transition-colors ${i > 0 ? 'border-t border-ul-ink sm:border-l sm:border-t-0' : ''} ${on ? 'bg-ul-ink text-ul-bone' : 'text-ul-ink hover:bg-ul-sand'}`}
                    >
                      <I className={`size-4 ${on ? 'text-ul-signal' : ''}`} aria-hidden />
                      {chLabel[k]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="f-needs" className={label}>{t.fmNeeds}</label>
              <textarea
                id="f-needs"
                required
                rows={3}
                maxLength={1000}
                placeholder={t.fmNeedsPh}
                value={f.needs}
                onChange={(e) => set('needs', e.target.value)}
                aria-invalid={err?.field === 'needs'}
                className={`w-full resize-y border-0 border-b-2 bg-transparent py-2.5 text-[16px] leading-relaxed text-ul-ink placeholder:text-ul-lead/65 focus:border-ul-signal focus:outline-none focus:ring-0 ${bd('needs')}`}
              />
            </div>

            {/* Honeypot: hidden from people, bots fill it; the API blocks and drops those requests. */}
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="f-hp-website">Website</label>
              <input
                id="f-hp-website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={f.website}
                onChange={(e) => set('website', e.target.value)}
              />
            </div>

            <label className="grid cursor-pointer grid-cols-[24px_1fr] gap-3 text-[15px] leading-snug text-ul-lead">
              <input
                type="checkbox"
                required
                checked={f.tcpaConsent}
                onChange={(e) => set('tcpaConsent', e.target.checked)}
                className="mt-0.5 size-[22px] accent-[rgb(var(--ul-ink))]"
              />
              <span className={err?.field === 'tcpaConsent' ? 'text-ul-signal-ink' : ''}>{t.consent}</span>
            </label>

            {err && (
              <p className="font-semibold text-ul-signal-ink" role="alert">
                {t[err.key]}
              </p>
            )}

            <button type="submit" disabled={state !== 'idle'} className="ul-key w-full text-[17px]">
              {state === 'sending' ? t.fmSending : t.formSubmit}
              <ArrowRight className="size-5" aria-hidden />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
