'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Lock } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { UlarionFooter, UlarionHeader } from '@/components/ularion/SiteChrome';

type CategoryKey = 'all' | 'local' | 'corporate' | 'health';

interface DemoItem {
  slug: string;
  num: string;
  category: Exclude<CategoryKey, 'all'>;
  group: 'featured' | 'interactive' | 'deployed';
  name: string;
  href: string;
  image: string;
  privateAccess?: boolean;
  es: {
    badge: string;
    sector: string;
    blurb: string;
    tags: string[];
    cta: string;
  };
  en: {
    badge: string;
    sector: string;
    blurb: string;
    tags: string[];
    cta: string;
  };
}

const DEMOS: DemoItem[] = [
  {
    slug: 'casa-brasa',
    num: '01',
    category: 'local',
    group: 'featured',
    name: 'Casa Brasa',
    href: '/ejemplos/casa-brasa.html',
    image: '/ejemplos/casa-brasa.webp',
    es: {
      badge: 'Caso con identidad propia',
      sector: 'Barbería de autor',
      blurb: 'Sitio editorial completo para barbería: lista de servicios con precio, presentación del equipo, galería y flujo de reservas en línea.',
      tags: ['Reservas', 'Galería', 'ES / EN'],
      cta: 'Abrir caso completo',
    },
    en: {
      badge: 'Signature showcase',
      sector: 'Signature barber shop',
      blurb: 'Full editorial website for a barber shop: priced service menu, team profiles, work gallery, and online booking flow.',
      tags: ['Booking', 'Gallery', 'EN / ES'],
      cta: 'Open full showcase',
    },
  },
  {
    slug: 'kelvin',
    num: '02',
    category: 'local',
    group: 'featured',
    name: 'Kelvin',
    href: '/ejemplos/kelvin.html',
    image: '/ejemplos/kelvin.webp',
    es: {
      badge: 'Caso con identidad propia',
      sector: 'Electricidad y aire acondicionado',
      blurb: 'Presencia técnica para contratistas de climatización y electricidad: diagramas interactivos de servicio y cotización guiada en 3 pasos.',
      tags: ['Cotización 3 pasos', 'Emergencias', 'ES / EN'],
      cta: 'Abrir caso completo',
    },
    en: {
      badge: 'Signature showcase',
      sector: 'Electrical & HVAC',
      blurb: 'Technical web presence for electrical and AC contractors: interactive service diagrams and a 3-step quote estimator.',
      tags: ['3-step quote', 'Emergencies', 'EN / ES'],
      cta: 'Open full showcase',
    },
  },
  {
    slug: 'barberia',
    num: '03',
    category: 'local',
    group: 'interactive',
    name: 'El Rey Barbershop & Shave Parlor',
    href: '/demo/barberia',
    image: '/images/demos/barberia.webp',
    es: {
      badge: 'Demo interactivo',
      sector: 'Barbería con agenda en vivo',
      blurb: 'Experiencia dual cliente/dueño: el cliente reserva cita con un toque y el propietario gestiona su agenda desde el panel en tiempo real.',
      tags: ['Agenda en vivo', 'Vista del dueño', 'ES / EN'],
      cta: 'Probar demo interactivo',
    },
    en: {
      badge: 'Interactive demo',
      sector: 'Barber shop with live booking',
      blurb: 'Dual customer/owner experience: clients book in one tap and the owner manages appointments in the live dashboard.',
      tags: ['Live booking', 'Owner view', 'EN / ES'],
      cta: 'Launch interactive demo',
    },
  },
  {
    slug: 'taqueria',
    num: '04',
    category: 'local',
    group: 'interactive',
    name: 'Taquería Los Compadres',
    href: '/demo/taqueria',
    image: '/images/demos/taqueria.webp',
    es: {
      badge: 'Demo interactivo',
      sector: 'Restaurante y menú digital',
      blurb: 'Menú digital bilingüe con carrito, pedidos directos por WhatsApp y tablero de comandas para cocina en la vista del dueño.',
      tags: ['Menú digital', 'Comandas', 'ES / EN'],
      cta: 'Probar demo interactivo',
    },
    en: {
      badge: 'Interactive demo',
      sector: 'Restaurant & digital menu',
      blurb: 'Bilingual digital menu with cart, direct WhatsApp ordering, and an active order board in the owner dashboard.',
      tags: ['Digital menu', 'Order board', 'EN / ES'],
      cta: 'Launch interactive demo',
    },
  },
  {
    slug: 'iamexsa',
    num: '05',
    category: 'corporate',
    group: 'deployed',
    name: 'Iamexsa',
    href: '/demos/iamexsa',
    image: '/images/demos/iamexsa-preview.webp',
    es: {
      badge: 'Propuesta web · Industria energética',
      sector: 'Web corporativa · Ductos e hidrocarburos',
      blurb: 'Sitio corporativo bilingüe (ES/EN) para inspección y mantenimiento de ductos desde 1996: expedientes de proyectos, equipos, galería y dossier.',
      tags: ['ES / EN', 'Dossier', 'Expedientes'],
      cta: 'Explorar Iamexsa',
    },
    en: {
      badge: 'Web proposal · Energy sector',
      sector: 'Corporate website · Pipelines & oilfield',
      blurb: 'Bilingual corporate website (ES/EN) for pipeline inspection and maintenance since 1996: project records, equipment sheets, gallery, and dossier.',
      tags: ['ES / EN', 'Dossier', 'Project records'],
      cta: 'Explore Iamexsa',
    },
  },
  {
    slug: 'cardiolandaeta-integral',
    num: '06',
    category: 'health',
    group: 'deployed',
    name: 'Cardiolandaeta — Plan Integral',
    href: '/demos/cardiolandaeta-integral',
    image: '/images/demos/cardiolandaeta-integral.webp',
    es: {
      badge: 'Demo comercial · ULARION',
      sector: 'Sector Salud · Plan Integral',
      blurb: 'Ecosistema completo de cardiología: landing clínica, agenda de citas, preconsulta digital, teleconsulta, asistente virtual y panel médico.',
      tags: ['Agenda', 'Preconsulta', 'Teleconsulta', 'Panel médico'],
      cta: 'Explorar Plan Integral',
    },
    en: {
      badge: 'Commercial demo · ULARION',
      sector: 'Healthcare · Integral Plan',
      blurb: 'Full cardiology ecosystem: clinical landing page, online booking, digital pre-consult, teleconsultation, assistant, and medical dashboard.',
      tags: ['Booking', 'Pre-consult', 'Telehealth', 'Clinic panel'],
      cta: 'Explore Integral Plan',
    },
  },
  {
    slug: 'cardiolandaeta-profesional',
    num: '07',
    category: 'health',
    group: 'deployed',
    name: 'Cardiolandaeta — Plan Profesional',
    href: '/demos/cardiolandaeta-profesional',
    image: '/images/demos/cardiolandaeta-profesional.webp',
    es: {
      badge: 'Demo comercial · ULARION',
      sector: 'Sector Salud · Plan Profesional',
      blurb: 'Plataforma médica intermedia: web de especialidad, sistema de citas en línea, preconsulta previa y flujo automatizado por WhatsApp.',
      tags: ['Citas', 'Preconsulta', 'WhatsApp', 'Panel'],
      cta: 'Explorar Plan Profesional',
    },
    en: {
      badge: 'Commercial demo · ULARION',
      sector: 'Healthcare · Professional Plan',
      blurb: 'Mid-tier medical platform: specialty website, online appointment booking, digital pre-consultation, and WhatsApp workflow.',
      tags: ['Appointments', 'Pre-consult', 'WhatsApp', 'Panel'],
      cta: 'Explore Professional Plan',
    },
  },
  {
    slug: 'cardiolandaeta-esencial',
    num: '08',
    category: 'health',
    group: 'deployed',
    name: 'Cardiolandaeta — Plan Esencial',
    href: '/demos/cardiolandaeta-esencial',
    image: '/images/demos/cardiolandaeta-esencial.webp',
    es: {
      badge: 'Demo comercial · ULARION',
      sector: 'Sector Salud · Plan Esencial',
      blurb: 'Solución clínica ágil de entrada: presencia médica clara, reserva de citas, contacto directo por WhatsApp y tablero esencial.',
      tags: ['Landing clínica', 'Citas', 'WhatsApp'],
      cta: 'Explorar Plan Esencial',
    },
    en: {
      badge: 'Commercial demo · ULARION',
      sector: 'Healthcare · Essential Plan',
      blurb: 'Streamlined clinical starter: clear medical landing page, appointment booking, direct WhatsApp contact, and essential dashboard.',
      tags: ['Clinical landing', 'Booking', 'WhatsApp'],
      cta: 'Explore Essential Plan',
    },
  },
  {
    slug: 'petro-uranium',
    num: '09',
    category: 'corporate',
    group: 'deployed',
    name: 'Petro Uranium R.L.',
    href: '/demos/petro-uranium',
    image: '/images/demos/petro-uranium.webp',
    es: {
      badge: 'Propuesta web · Industria Petrolera',
      sector: 'Web corporativa · Energía',
      blurb: 'Sitio corporativo para servicios petroleros en Monagas: 7 líneas operativas, panel simulado de telemetría Well Testing, galería en campo y contacto.',
      tags: ['Well Testing', 'Telemetría UI', 'Galería'],
      cta: 'Explorar Petro Uranium',
    },
    en: {
      badge: 'Web proposal · Oil & Gas Services',
      sector: 'Corporate website · Energy',
      blurb: 'Corporate showcase for oilfield services: 7 operational lines, simulated Well Testing telemetry panel, field gallery, and service request.',
      tags: ['Well Testing', 'Telemetry UI', 'Field gallery'],
      cta: 'Explore Petro Uranium',
    },
  },
];

const COPY = {
  es: {
    kicker: 'Archivo de proyectos y demos · Ularion',
    titleA: 'Demos en vivo,',
    titleB: 'listos para probar.',
    lede: 'Explora todos nuestros ejemplos con identidad propia, experiencias interactivas cliente/dueño y propuestas desplegadas por sector y nivel de plan.',
    filtersLabel: 'Filtrar demos por categoría',
    filters: [
      { key: 'all', label: 'Todos (9)' },
      { key: 'local', label: 'Negocios Locales (4)' },
      { key: 'corporate', label: 'Webs Corporativas (2)' },
      { key: 'health', label: 'Sector Salud / Planes (3)' },
    ] as { key: CategoryKey; label: string }[],
    groups: {
      featured: 'Casos con identidad propia',
      interactive: 'Demos interactivos cliente / dueño',
      deployed: 'Proyectos y planes comerciales desplegados',
    },
    ctaTitleA: '¿Quieres una web así',
    ctaTitleB: 'para tu negocio?',
    ctaDesc: 'Solicita un diagnóstico gratuito y te mostramos exactamente cómo conectar tu negocio con más clientes en menos de 24 horas hábiles.',
    ctaButton: 'Pedir diagnóstico gratis',
  },
  en: {
    kicker: 'Project & demo archive · Ularion',
    titleA: 'Live demos,',
    titleB: 'ready to test.',
    lede: 'Explore all our signature business showcases, interactive client/owner experiences, and deployed industry proposals.',
    filtersLabel: 'Filter demos by category',
    filters: [
      { key: 'all', label: 'All (9)' },
      { key: 'local', label: 'Local Businesses (4)' },
      { key: 'corporate', label: 'Corporate Sites (2)' },
      { key: 'health', label: 'Healthcare / Plans (3)' },
    ] as { key: CategoryKey; label: string }[],
    groups: {
      featured: 'Signature business showcases',
      interactive: 'Interactive client & owner demos',
      deployed: 'Deployed commercial demos & plans',
    },
    ctaTitleA: 'Want a website like this',
    ctaTitleB: 'for your business?',
    ctaDesc: 'Request a free review and we will show you exactly how to connect your business with more customers within 24 business hours.',
    ctaButton: 'Get your free review',
  },
};

export function DemosCatalog() {
  const { locale } = useI18n();
  const t = COPY[locale];
  const [filter, setFilter] = useState<CategoryKey>('all');

  const visible = filter === 'all' ? DEMOS : DEMOS.filter((d) => d.category === filter);

  return (
    <div id="top" className="ul-root min-h-screen" lang={locale}>
      <UlarionHeader />
      <main id="main">
        {/* Hero */}
        <section className="relative isolate border-b border-ul-line">
          <div aria-hidden className="ul-grid absolute inset-0 -z-10 opacity-60" />
          <div className="mx-auto max-w-[1360px] px-5 py-16 md:px-10 md:py-24">
            <p className="ul-label flex items-center gap-3 text-ul-lead">
              <span className="inline-block size-[7px] shrink-0 bg-ul-signal" aria-hidden />
              {t.kicker}
            </p>
            <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
              <h1 className="ul-display text-[clamp(3rem,7.5vw,6.4rem)] text-ul-ink">
                <span className="block">{t.titleA}</span>
                <span className="ul-serif block font-normal tracking-[-0.03em]">
                  {t.titleB}
                  <span aria-hidden className="ml-[0.06em] inline-block size-[0.13em] bg-ul-signal align-baseline" />
                </span>
              </h1>
              <p className="max-w-lg text-[17px] leading-relaxed text-ul-ink/80 md:text-lg lg:justify-self-end">{t.lede}</p>
            </div>

            {/* Category filter bar */}
            <div className="mt-12 flex flex-wrap gap-2 border-t border-ul-line pt-6" role="group" aria-label={t.filtersLabel}>
              {t.filters.map((f) => {
                const active = filter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(f.key)}
                    className={`ul-mono min-h-[44px] border px-4 py-2 text-[12px] uppercase tracking-[0.1em] transition-colors ${
                      active
                        ? 'border-ul-ink bg-ul-ink text-ul-bone'
                        : 'border-ul-ink/20 bg-ul-paper text-ul-ink hover:border-ul-ink'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Catalog Grid */}
        <section className="py-16 md:py-24" aria-label={t.kicker}>
          <div className="mx-auto max-w-[1360px] px-5 md:px-10">
            <div className="grid gap-12 md:grid-cols-2 lg:gap-x-10 lg:gap-y-16">
              {visible.map((demo, idx) => {
                const copy = demo[locale];
                const isFirst = idx === 0;
                return (
                  <article
                    key={demo.slug}
                    className="group flex flex-col justify-between border border-ul-ink/15 bg-ul-paper p-5 transition-colors hover:border-ul-ink md:p-7"
                  >
                    <div>
                      <a href={demo.href} className="block focus-visible:outline-none" aria-label={`${copy.cta}: ${demo.name}`}>
                        <div className="ul-crop relative text-ul-ink">
                          <div className="relative aspect-[16/10] overflow-hidden bg-ul-ink ring-1 ring-ul-ink/10">
                            <Image
                              src={demo.image}
                              alt={`${demo.name} — ${copy.sector}`}
                              width={1280}
                              height={800}
                              priority={isFirst}
                              fetchPriority={isFirst ? 'high' : 'auto'}
                              loading={isFirst ? 'eager' : 'lazy'}
                              decoding="async"
                              sizes="(min-width: 768px) 46vw, 100vw"
                              className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03]"
                            />
                            <span className="ul-label absolute left-3 top-3 inline-flex items-center gap-1.5 bg-ul-ink/90 px-2.5 py-1.5 text-ul-bone backdrop-blur">
                              {demo.privateAccess && <Lock className="size-3 text-ul-signal" aria-hidden />}
                              {copy.badge}
                            </span>
                          </div>
                        </div>
                      </a>

                      <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-ul-line pt-4">
                        <p className="ul-mono text-xs text-ul-lead">
                          {demo.num} — {copy.sector}
                        </p>
                        <p className="ul-label text-ul-signal-ink">{t.groups[demo.group]}</p>
                      </div>

                      <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.45rem)] font-semibold leading-[1.02] tracking-[-0.025em] text-ul-ink">
                        <a href={demo.href} className="ul-link">
                          {demo.name}
                        </a>
                      </h2>

                      <p className="mt-3 text-[15.5px] leading-relaxed text-ul-lead">{copy.blurb}</p>

                      <ul className="mt-5 flex flex-wrap gap-2">
                        {copy.tags.map((tag) => (
                          <li key={tag} className="ul-label border border-ul-line bg-ul-bone px-2.5 py-1.5 text-ul-ink">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7 border-t border-ul-line pt-5">
                      <a href={demo.href} className="ul-key w-full justify-between px-5 text-[15px]">
                        <span>{copy.cta}</span>
                        <ArrowUpRight className="size-4 shrink-0" aria-hidden />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-ul-line bg-ul-sand py-20 md:py-28">
          <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-end md:px-10">
            <div className="max-w-2xl">
              <h2 className="ul-display text-[clamp(2.2rem,5vw,4.2rem)] text-ul-ink">
                {t.ctaTitleA} <span className="ul-serif font-normal">{t.ctaTitleB}</span>
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ul-lead">{t.ctaDesc}</p>
            </div>
            <Link href="/#contacto" className="ul-key ul-key-signal shrink-0" style={{ ['--key-plate' as string]: 'rgb(var(--ul-ink))' }}>
              {t.ctaButton}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>
      <UlarionFooter />
    </div>
  );
}
