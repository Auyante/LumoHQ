/**
 * Copy for the Ularion homepage (ES / EN).
 *
 * Facts (prices, terms, days, promises, FAQ, form fields) are NOT duplicated here: they come from
 * the existing source of truth in src/components/lumo-home/copy.ts, which mirrors PRODUCT.md and
 * the talonario copy. This file only adds the Ularion voice and replaces the brand name.
 */
import { HOME_COPY } from '@/components/lumo-home/copy';

const BRAND_OLD = /Lumo HP|Lumo/g;
const rebrand = (s: string) => s.replace(BRAND_OLD, 'Ularion');

function build(locale: 'es' | 'en') {
  const base = HOME_COPY[locale];
  const es = locale === 'es';
  return {
    ...base,
    consent: rebrand(base.consent),
    days: base.days.map((d) => ({ ...d, who: rebrand(d.who) })),

    skip: es ? 'Saltar al contenido' : 'Skip to content',
    nav: (es
      ? [['#servicio', 'Servicio'], ['#metodo', 'Método'], ['#casos', 'Casos'], ['#precio', 'Precio'], ['#preguntas', 'Preguntas']]
      : [['#servicio', 'Service'], ['#metodo', 'Method'], ['#casos', 'Work'], ['#precio', 'Pricing'], ['#preguntas', 'FAQ']]) as [string, string][],
    navCta: es ? 'Diagnóstico gratis' : 'Free review',
    menu: es ? 'Menú' : 'Menu',
    close: es ? 'Cerrar' : 'Close',

    heroKicker: es ? 'Conectamos negocios en todo Texas' : 'Connecting businesses across Texas',
    heroPlace: es ? 'Desde Midland–Odessa, para todo Texas' : 'From Midland–Odessa, serving all of Texas',
    heroA: es ? 'Tu negocio,' : 'Your business,',
    heroB: es ? 'conectado' : 'connected',
    heroLede: es
      ? 'Cada negocio es un punto en el mapa. Unimos el tuyo con quien te busca: perfil de Google completo, página en inglés y español, y botones para que te llamen, te escriban o reserven. Listo en 5 días hábiles.'
      : 'Every business is a point on the map. We connect yours to the people looking for it: a complete Google profile, a page in English and Spanish, and buttons so customers call, text or book you. Ready in 5 business days.',
    heroCta: es ? 'Pide tu diagnóstico gratis' : 'Get your free review',
    heroSecondary: es ? 'Ver precios' : 'See pricing',
    heroFine: base.heroFine,
    hudNodes: es ? 'Nodos' : 'Nodes',
    hudLinks: es ? 'Enlaces' : 'Links',
    hudAssembly: es ? 'Ensamble' : 'Assembly',
    hudHint: es ? 'Mueve el cursor: tú también eres un punto' : 'Move your cursor: you are a point too',
    heroCanvasLabel: es
      ? 'Una nube de puntos unidos por líneas que, al bajar, se ordena y forma el símbolo de Ularion.'
      : 'A cloud of points joined by lines that, as you scroll, falls into order and forms the Ularion mark.',

    svcLabel: es ? '01 · Servicio' : '01 · Service',
    svcTitleA: es ? 'Cuatro conexiones' : 'Four connections',
    svcTitleB: es ? 'que tus clientes ya buscan.' : 'your customers already look for.',
    svcLede: es
      ? 'Esto es lo que conectamos con el paquete Base. Tú nos mandas fotos y horario; nosotros hacemos lo demás.'
      : 'This is what we connect with the Base package. You send photos and hours; we do the rest.',
    svcCenter: es ? 'Tu negocio' : 'Your business',
    svcNodeLabels: es ? ['Google', 'Página', 'Contacto', 'Reseñas'] : ['Google', 'Page', 'Contact', 'Reviews'],

    metLabel: es ? '02 · Método' : '02 · Method',
    metTitleA: es ? 'Cinco días hábiles.' : 'Five business days.',
    metTitleB: es ? 'Una conexión más cada día.' : 'One more connection each day.',
    dayWord: es ? 'Día' : 'Day',

    casLabel: es ? '03 · Casos' : '03 · Work',
    casTitleA: es ? 'Páginas con' : 'Pages with',
    casTitleB: es ? 'identidad propia.' : 'an identity of their own.',
    casLede: base.exLede,

    preLabel: es ? '04 · Precio' : '04 · Pricing',
    preTitleA: es ? 'Precios a la vista,' : 'Prices in plain sight,',
    preTitleB: es ? 'sin letra chica.' : 'no fine print.',
    preFor: es ? 'Para' : 'For',
    preIncludes: es ? 'Incluye' : 'Includes',
    prePopular: es ? 'Más elegido' : 'Most chosen',
    preSpots: es ? '2 cupos' : '2 spots',
    preFounder: es ? 'Fundador' : 'Founder',
    preFounderFor: es ? 'Los dos primeros negocios' : 'The first two businesses',

    rulLabel: es ? '05 · Reglas' : '05 · Rules',
    rulTitle: base.rulesLede,

    faqLabel: es ? '06 · Preguntas' : '06 · FAQ',

    formLabel: es ? '07 · Contacto' : '07 · Contact',
    formHead: es ? 'Pide tu diagnóstico gratis.' : 'Get your free review.',
    formSheet: es ? 'Solicitud de diagnóstico' : 'Review request',
    formSheetNo: es ? 'Formulario D-01' : 'Form D-01',
    formSubmit: es ? 'Mandar solicitud' : 'Send request',
    sentTitle: es ? 'Recibido. Ya estás en el mapa.' : 'Received. You’re on the map.',

    footTag: es ? 'Negocios de todo Texas, conectados.' : 'Texas businesses, connected.',
    footCopy: es ? '© 2026 Ularion · Midland–Odessa, Texas' : '© 2026 Ularion · Midland–Odessa, Texas',
    footTop: es ? 'Volver arriba' : 'Back to top',
    footLinksTitle: es ? 'Ejemplos y herramientas' : 'Examples and tools',
    footSectionsTitle: es ? 'Secciones' : 'Sections',
    errRate: es ? 'Demasiadas solicitudes. Espera unos minutos e inténtalo otra vez.' : 'Too many requests. Wait a few minutes and try again.',
    errInvalid: es ? 'Revisa los datos del formulario e inténtalo otra vez.' : 'Check the form details and try again.',
    footProposal: es ? 'Identidad Ularion · propuesta en revisión' : 'Ularion identity · proposal under review',
  };
}

export const ULARION_COPY = { es: build('es'), en: build('en') };
export type UlarionCopy = ReturnType<typeof build>;
