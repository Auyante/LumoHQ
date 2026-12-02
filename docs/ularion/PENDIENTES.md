# Ularion — pendientes reales

## Decisiones del dueño o de asesoría legal

1. **Aprobar la identidad.** Logo, paleta y tipografía son una propuesta (`DESIGN.md`, `public/brand/`).
2. **Registrar el DBA "Ularion"** en el condado de Midland. Hasta entonces, la nota legal
   (`src/messages/*.json` → `rights`) sigue diciendo que *Lumo HP* opera bajo DBA. Es correcto que lo diga y **no se cambió**.
3. **Consentimiento TCPA.** El texto del formulario ahora dice "…por mensaje o WhatsApp de **Ularion**". Si el remitente
   legal sigue siendo Lumo HP, puede convenir decir "Ularion (Lumo HP)" hasta registrar el DBA. Que lo confirme quien lleve
   la parte legal antes de publicar.
4. **Contratos y guiones generados en el backend** todavía dicen "Lumo HP". Viven en la lógica comercial y en las plantillas
   del servidor, y no se tocaron porque el encargo excluía el backend.

## Técnicos (para Carlos)

5. **Dominio y correos.** `metadataBase` (`https://lumohp.com`), los correos `@lumohp.com`, los enlaces canónicos y la OG absoluta.
   Hay que cambiarlos cuando exista el dominio de Ularion.
6. **Identificadores internos** con "lumo":
   - la cookie `lumohp_locale` (renombrarla hace perder la preferencia de idioma guardada);
   - la cabecera `x-lumo-test-webhook`;
   - el paquete `lumohp` y los nombres docker y de base de datos;
   - las clases `lumo-*` y los directorios `lumo-home`/`lumo`.
   Se pueden renombrar en un PR aparte. La cookie necesita migración.
7. **Playwright** (`tests/responsive.spec.ts`): está actualizado pero no se ejecutó. Falta `@playwright/test` en
   devDependencies y el sandbox de desarrollo no abre puertos.
8. **Capturas y revisión visual en navegador.** Están pendientes de correr `scripts/ularion-capturas.sh` fuera del sandbox.
   Sin ellas no se ha comprobado:
   - el render real de la home en navegador;
   - el comportamiento a 390, 820 y 1440 px;
   - el rendimiento del canvas en un móvil real.
9. **Páginas no migradas visualmente:** `/talonario`, `/demo/*`, `/checkout`, `/portal`, `/propuesta/[id]`,
   `/diagnostico/[id]` y `/herramientas/resenas`. Ya dicen Ularion, pero conservan la paleta Lumo. Para migrar una basta con envolverla en
   `.ul-crm` (o en `.ul-root` con componentes nuevos) y revisarla.
10. **Código heredado sin uso:** `src/components/lumo-home/*` y los componentes de `ui/` que solo usaba la home anterior.
    Se puede borrar tras la aprobación. `lumo-home/copy.ts` **no**, porque es la fuente de los textos.
11. **Geniary:** no hay integración verificable (no figura en el orquestador ni en el sistema). No participó.
