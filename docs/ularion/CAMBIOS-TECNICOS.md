# Ularion — cambios técnicos

Rama: `feature/ularion-rebrand`, creada desde `origin/main` `1f5be41`.
Punto de restauración: la etiqueta `pre-ularion-2026-12-01`, sobre ese mismo commit.

## Qué NO se tocó

Backend, APIs (`src/app/api/**`), microservicios, `middleware.ts`, `route-policy`, autenticación, sesiones,
Prisma, `data/`, Stripe, webhooks, el contrato de `/api/diagnosis` y la lógica del CRM. No hay migraciones.

## Home

- `src/app/page.tsx` ahora monta `UlarionHome` (`src/components/ularion-home/`).
- `copy.ts` **reutiliza** `HOME_COPY` de `src/components/lumo-home/copy.ts`, que sigue siendo la fuente de verdad de precios,
  días, reglas, FAQ y campos del formulario. Solo añade la voz de Ularion y cambia el nombre.
- `ConstellationField.tsx` dibuja la nube de puntos en canvas 2D con proyección 3D propia. No usa WebGL ni dependencias nuevas.
  - Tiene 150 nodos en escritorio y 78 en móvil.
  - Se pausa fuera de pantalla y con la pestaña oculta.
  - Con `prefers-reduced-motion` se dibuja una sola vez, ya ensamblada.
- El formulario (`sections.tsx` → `Request`) envía **los mismos campos** a `/api/diagnosis`: honeypot `website`, consentimiento TCPA,
  validación cliente idéntica.
- La home anterior (`src/components/lumo-home/*`, `src/components/ui/{velaris,starfield,...}`) queda en el repo sin uso.
  Se puede borrar cuando se apruebe Ularion.

## Tokens y tipografía

- `src/styles/ularion.css` define las variables `--ul-*` en tripletas RGB, las fuentes y las utilidades
  (`.ul-display`, `.ul-key`, `.ul-reveal`, `.ul-draw`, ...). Se importa en `src/app/layout.tsx`.
- `tailwind.config.ts` define:
  - `colors.ul.*`, que apuntan a las variables `--ul-*`;
  - `fontFamily.display` = Anybody, `serif` = Petrona, `mono` = JetBrains Mono;
  - `colors.lumo.*`, que ahora leen `rgb(var(--lumo-*) / <alpha-value>)`.
- Fuentes OFL en `public/fonts/`, cada una con su licencia `*-OFL.txt`:
  - `anybody-latin-standard.woff2`
  - `petrona-latin-wght-italic.woff2`
  - `jetbrains-mono-latin-{400,500}-normal.woff2`

## Reskin del CRM y del login (Codex)

- `src/app/globals.css`:
  - `:root` define `--lumo-*` con los valores Lumo de siempre, así las páginas no migradas no cambian.
  - `.ul-crm` los remapea a Ularion: `noche→ink`, `ambar→signal`, `brillo→signal-hi`, `arena→bone`, `pizarra→lead`,
    `niebla→line`. También pone la fuente del CRM en `--ul-font-sans`.
- `.ul-crm` envuelve `src/app/admin/layout.tsx` y `src/app/login/page.tsx`.
- `AdminNav.tsx`: el logo pasa a `<Lockup tone="bone" />` y la sombra fija `#F2A33A` pasa a usar el token.
- Hay 393 usos de clases `lumo-*` en el CRM. Ninguno se reescribió; todos siguen funcionando por las variables.

## Marca

- `public/brand/*.svg` contiene las versiones maestras, con el texto convertido a trazos para que no dependan de la fuente instalada.
- `public/favicon.svg` y `favicon.ico`, y en `public/icons/*` los favicon de 16/32/48, apple 180, android 192 y web 512.
  Los íconos de app dejan un margen de seguridad del 20%.
- `public/images/og-image.png` tiene 1200×630; su fuente es `public/brand/ularion-og.svg`.
- Se regeneran todos con `scripts/ularion-brand-assets.py`.
- `layout.tsx` (metadata, OG, Twitter, themeColor) y `site.webmanifest` quedaron como Ularion.

## Textos visibles renombrados (Codex)

- `src/messages/{es,en}.json`
- `talonario/{copy.ts,Landing.tsx,talonario.css}`
- `LumoBento.tsx`, `DemoBadge.tsx`, `MasterTemplateView.tsx`
- Metadata de `demo/*`, más `diagnostico/[id]`, `propuesta/[id]`, `checkout` y `portal`
- `Navbar`/`Footer` (logo → `Lockup`)
- Créditos de `public/ejemplos/{casa-brasa,kelvin}.html`
- `tests/responsive.spec.ts` actualizado a la home nueva

## Identificadores que conservan "lumo" a propósito

Directorios (`lumo-home`, `lumo`), clases y tokens `lumo-*`, la cookie `lumohp_locale`, la cabecera `x-lumo-test-webhook`,
los correos `@lumohp.com`, `metadataBase` `https://lumohp.com`, los nombres de base de datos y docker y el paquete npm `lumohp`.
Renombrarlos rompe sesiones, enlaces o datos. Ver `PENDIENTES.md`.
