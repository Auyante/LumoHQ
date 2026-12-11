/**
 * Copy for the Ularion homepage and shared editorial chrome (ES / EN).
 *
 * Core facts (prices, terms, days, promises, FAQ) come from src/components/lumo-home/copy.ts.
 * This file adds the Ularion voice, contact channels, demo catalog links, and redesigned diagnosis form copy.
 */
import { HOME_COPY } from '@/components/lumo-home/copy';

const BRAND_OLD = /Lumo HP|Lumo/g;
const rebrand = (s: string) => s.replace(BRAND_OLD, 'Ularion');

function build(locale: 'es' | 'en') {
  const base = HOME_COPY[locale];
  const es = locale === 'es';
  return {
    ...base,
    days: base.days.map((d) => ({ ...d, who: rebrand(d.who) })),

    skip: es ? 'Saltar al contenido' : 'Skip to content',
    nav: (es
      ? [
          ['/#servicio', 'Servicio'],
          ['/#metodo', 'Método'],
          ['/demos', 'Demos'],
          ['/#precio', 'Precio'],
          ['/#contacto-directo', 'Contacto'],
        ]
      : [
          ['/#servicio', 'Service'],
          ['/#metodo', 'Method'],
          ['/demos', 'Demos'],
          ['/#precio', 'Pricing'],
          ['/#contacto-directo', 'Contact'],
        ]) as [string, string][],
    navCta: es ? 'Diagnóstico gratis' : 'Free review',
    menu: es ? 'Menú' : 'Menu',
    close: es ? 'Cerrar' : 'Close',

    heroKicker: es ? 'Estudio tecnológico · Todo Texas' : 'Technology studio · All of Texas',
    heroPlace: es ? 'De El Paso a Houston · De Amarillo a McAllen' : 'El Paso to Houston · Amarillo to McAllen',
    heroA: es ? 'Tu negocio,' : 'Your business,',
    heroB: es ? 'conectado' : 'connected',
    heroLede: es
      ? 'Construimos la presencia digital de negocios en todo Texas. Unimos el tuyo con quien te busca: perfil de Google completo, página en inglés y español, y botones para que te llamen, te escriban o reserven. Listo en 5 días hábiles.'
      : 'We build the digital presence of businesses across Texas. We connect yours to the people looking for it: a complete Google profile, a page in English and Spanish, and buttons so customers call, text or book you. Ready in 5 business days.',
    heroCta: es ? 'Pide tu diagnóstico gratis' : 'Get your free review',
    heroSecondary: es ? 'Ver precios' : 'See pricing',
    heroFine: es ? 'Te buscan. Que te encuentren.' : 'They’re searching. Be found.',
    signetLabel: es
      ? 'El símbolo de Ularion en metal: una U con tres nodos y un nodo bermellón suelto. Gira solo; arrástralo para girarlo.'
      : 'The Ularion mark in metal: a U with three nodes and a loose vermilion node. It turns on its own; drag to turn it.',
    signetFinishes: es ? { black: 'Negro', polished: 'Cromo' } : { black: 'Black', polished: 'Chrome' },
    signetHint: es ? 'Arrastra para girar' : 'Drag to turn',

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
    casCatalogCta: es ? 'Explorar todos los demos' : 'Browse all demos',
    casCatalogNote: es
      ? 'Explora casos reales, demos interactivos y propuestas por sector.'
      : 'Explore full examples, interactive demos, and industry previews.',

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

    contactLabel: es ? '07 · Contacto' : '07 · Contact',
    contactTitleA: es ? 'Canales' : 'Direct',
    contactTitleB: es ? 'directos.' : 'channels.',
    contactLede: es
      ? 'Escríbenos directamente por correo o síguenos en redes para ver nuevos proyectos, casos reales y mejoras.'
      : 'Write to us directly by email or follow our social channels to see new builds, live cases, and updates.',
    contactEmailLabel: es ? 'Correo electrónico' : 'Email',
    contactEmailNote: es ? 'Consultas comerciales, propuestas y diagnósticos.' : 'Business inquiries, proposals, and diagnostics.',
    contactIgLabel: 'Instagram',
    contactIgNote: es ? 'Casos recientes, diseño web y presencia local.' : 'Recent builds, web design, and local presence.',
    contactTkLabel: 'TikTok',
    contactTkNote: es ? 'Videos breves sobre cómo captar más clientes.' : 'Short clips on getting found by more customers.',

    formLabel: es ? '08 · Diagnóstico' : '08 · Review',
    formHead: es ? 'Pide tu diagnóstico gratis.' : 'Get your free review.',
    formLede: es
      ? 'Analizamos tu presencia actual —tengas o no página web o ficha en Google— y en menos de 24 horas hábiles te enviamos un plan claro con las prioridades de mayor impacto.'
      : 'We review your current digital presence—whether or not you already have a website or Google listing—and within 24 business hours send you a clear priority plan.',
    formSheet: es ? 'Solicitud de diagnóstico' : 'Review request',
    formSheetNo: es ? 'Formulario D-01' : 'Form D-01',
    fmName: es ? 'Nombre de contacto *' : 'Contact name *',
    fmNamePh: es ? 'Ej. Carlos Mendoza' : 'e.g. Carlos Mendoza',
    fmEmail: es ? 'Correo electrónico *' : 'Email address *',
    fmEmailPh: es ? 'correo@tuempresa.com' : 'you@company.com',
    fmBiz: es ? 'Nombre de la empresa o proyecto *' : 'Company or project name *',
    fmBizPh: es ? 'Ej. Taller del Norte / Proyecto nuevo' : 'e.g. Northside Auto / New project',
    fmWebsite: es ? 'Sitio web o perfil de Google (opcional)' : 'Website or Google profile (optional)',
    fmWebsitePh: 'https://...',
    fmWebsiteHint: es
      ? 'Si aún no tienes sitio web ni perfil en Google, déjalo en blanco o coloca tu red social.'
      : 'If you don’t have a website or Google profile yet, leave it blank or add your social media link.',
    fmPhoneOpt: es ? 'Teléfono o WhatsApp (opcional)' : 'Phone or WhatsApp (optional)',
    fmPhonePh: '+1 (432) 555-0199',
    fmChannel: es ? 'Cómo prefieres recibir tu diagnóstico' : 'How you prefer to receive your review',
    chEmail: es ? 'Correo' : 'Email',
    chWhatsapp: 'WhatsApp',
    chSms: es ? 'Texto' : 'Text',
    chCall: es ? 'Llamada' : 'Call',
    fmNeeds: es ? 'Descripción breve de tu necesidad *' : 'Brief description of what you need *',
    fmNeedsPh: es
      ? 'Cuéntanos qué hace tu negocio o proyecto y qué te gustaría lograr (web nueva, más llamadas, reservas, rediseño...).'
      : 'Tell us what your business or project does and what you want to achieve (new site, more calls, bookings, redesign...).',
    consent: es
      ? 'Acepto recibir mi diagnóstico gratuito de Ularion por el canal seleccionado. Cero spam ni mensajes masivos.'
      : 'I agree to receive my free review from Ularion via the selected channel. Zero spam, no mass messages.',
    formSubmit: es ? 'Solicitar diagnóstico gratis' : 'Request free review',
    fmSending: es ? 'Enviando solicitud…' : 'Sending request…',
    fmAgain: es ? 'Enviar otra solicitud' : 'Send another request',
    sentTitle: es ? 'Solicitud recibida.' : 'Request received.',
    sentText: es
      ? 'Registramos tu proyecto y enviamos una copia a nuestro equipo (contact@ularion.com). Te responderemos en menos de 24 horas hábiles.'
      : 'We logged your project and notified our team (contact@ularion.com). We will reply within 24 business hours.',
    errName: es ? 'Escribe tu nombre de contacto (2 caracteres o más).' : 'Enter your contact name (at least 2 characters).',
    errEmail: es ? 'Ingresa un correo electrónico válido.' : 'Enter a valid email address.',
    errBiz: es ? 'Escribe el nombre de tu empresa o proyecto.' : 'Enter your company or project name.',
    errPhone: es ? 'Si agregas teléfono, escribe al menos 10 dígitos válidos.' : 'If you include a phone number, enter at least 10 valid digits.',
    errNeeds: es ? 'Cuéntanos brevemente lo que necesitas (mínimo 10 caracteres).' : 'Briefly describe what you need (at least 10 characters).',
    errConsent: es ? 'Marca la casilla de autorización para poder enviarte el diagnóstico.' : 'Check the consent box so we can send your review.',
    errRate: es ? 'Demasiadas solicitudes desde tu conexión. Espera unos minutos e inténtalo de nuevo.' : 'Too many requests from your connection. Wait a few minutes and try again.',
    errInvalid: es ? 'Revisa los campos marcados e inténtalo de nuevo.' : 'Check the highlighted fields and try again.',
    errNet: es ? 'No se pudo enviar la solicitud. Verifica tu conexión e inténtalo otra vez.' : 'Could not send the request. Check your connection and try again.',

    footTag: es ? 'Negocios de todo Texas, conectados.' : 'Texas businesses, connected.',
    footCopy: '© 2026 Ularion · Texas',
    footTop: es ? 'Volver arriba' : 'Back to top',
    footSectionsTitle: es ? 'Secciones' : 'Sections',
    footSections: (es
      ? [
          ['/#servicio', 'Servicio'],
          ['/#metodo', 'Método'],
          ['/#casos', 'Casos'],
          ['/demos', 'Catálogo de demos'],
          ['/#precio', 'Precio'],
          ['/#preguntas', 'Preguntas'],
          ['/#contacto-directo', 'Contacto'],
          ['/#contacto', 'Diagnóstico gratis'],
        ]
      : [
          ['/#servicio', 'Service'],
          ['/#metodo', 'Method'],
          ['/#casos', 'Work'],
          ['/demos', 'Demo catalog'],
          ['/#precio', 'Pricing'],
          ['/#preguntas', 'FAQ'],
          ['/#contacto-directo', 'Contact'],
          ['/#contacto', 'Free review'],
        ]) as [string, string][],
    footLinksTitle: es ? 'Ejemplos y herramientas' : 'Examples and tools',
    footLinks: (es
      ? [
          ['/demos', 'Todos los demos'],
          ['/ejemplos/casa-brasa.html', 'Ejemplo: Casa Brasa'],
          ['/ejemplos/kelvin.html', 'Ejemplo: Kelvin'],
          ['/demo/barberia', 'Demo: Barbería El Rey'],
          ['/demo/taqueria', 'Demo: Taquería Los Compadres'],
          ['/herramientas/resenas', 'Kit QR de reseñas'],
          ['/portal', 'Portal de clientes'],
        ]
      : [
          ['/demos', 'All demos'],
          ['/ejemplos/casa-brasa.html', 'Example: Casa Brasa'],
          ['/ejemplos/kelvin.html', 'Example: Kelvin'],
          ['/demo/barberia', 'Demo: El Rey Barbershop'],
          ['/demo/taqueria', 'Demo: Taquería Los Compadres'],
          ['/herramientas/resenas', 'Review QR kit'],
          ['/portal', 'Client portal'],
        ]) as [string, string][],
    footProposal: es ? 'contact@ularion.com' : 'contact@ularion.com',
  };
}

export const ULARION_COPY = { es: build('es'), en: build('en') };
export type UlarionCopy = ReturnType<typeof build>;
