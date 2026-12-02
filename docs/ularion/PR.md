# Ularion: rebranding e identidad nueva (propuesta)

**Para:** Carlos · **Rama:** `feature/ularion-rebrand` → `main` · **No hacer merge sin aprobar la identidad.**
Restauración: etiqueta `pre-ularion-2026-12-01` (= `origin/main` `1f5be41`).

## Qué es

Lumo HP pasa a llamarse **Ularion**. Este PR cambia la identidad visual y la home, y alinea el CRM con la paleta
nueva **sin tocar backend, APIs, autenticación, datos ni lógica comercial**.

## Cambios

- **Home nueva** (`src/components/ularion-home/`). Dirección "Trazado": un plano de levantamiento donde cada negocio es un
  punto conectado.
  - Fondo hueso, tinta y un solo acento bermellón.
  - El hero es una nube 3D de puntos (canvas 2D, sin dependencias nuevas) que se ensambla en el isotipo con el scroll, y el cursor
    también es un nodo.
  - Servicio como plano interactivo, método como regla de medición, casos, precios como ficha técnica, reglas
    tachadas, preguntas y el formulario como hoja impresa. El formulario usa el mismo contrato de `/api/diagnosis`.
- **Sistema de diseño**:
  - `DESIGN.md` y `src/styles/ularion.css` (tokens `--ul-*`); clases Tailwind `ul.*`.
  - Fuentes OFL locales: Anybody, Petrona y JetBrains Mono.
- **Marca (propuesta)**:
  - Isotipo: una U de tres nodos más un nodo bermellón suelto. Logotipo "ularion", con el punto de la i en bermellón.
  - Variantes, favicon, íconos de app y OG en `public/brand` y `public/icons`, generados con `scripts/ularion-brand-assets.py`.
- **CRM y login.**
  - Las clases `lumo-*` ahora leen variables CSS; `.ul-crm` (admin y login) las remapea a Ularion.
  - Las páginas no migradas no cambian de aspecto.
- **Textos visibles** pasan a "Ularion". No se renombraron identificadores, cookies, correos, base de datos ni directorios
  (ver `docs/ularion/CAMBIOS-TECNICOS.md`).

## Pruebas

- tsc ✅ · eslint 0 avisos ✅ · vitest 78/78 ✅ · next build ✅
- Playwright actualizado, **no ejecutado**: falta `@playwright/test`.
- Revisión cruzada de Codex: 8 hallazgos, todos corregidos. Detalle en `docs/ularion/PRUEBAS.md`.

## Capturas

En `docs/ularion/capturas/`, generadas con `bash scripts/ularion-capturas.sh --antes`, que incluye la comparativa con Lumo HP.

## Antes de publicar (ver `docs/ularion/PENDIENTES.md`)

1. Aprobación de la identidad.
2. Registro del DBA "Ularion". La nota legal sigue diciendo Lumo HP a propósito.
3. Texto del consentimiento TCPA con el nombre del remitente legal.
4. Dominio y correos nuevos (`metadataBase`, `@lumohp.com`).

## Documentación

`docs/ularion/`: `DIRECCIONES.md` (3 direcciones y su evaluación), `CAMBIOS-TECNICOS.md`, `PRUEBAS.md`,
`PENDIENTES.md`, `LAB.md` (recursos usados), `AGENTES.md` (participación de Claude, Codex y DeepSeek; Geniary no disponible).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
