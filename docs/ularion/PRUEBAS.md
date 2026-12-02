# Ularion — informe de pruebas

Fecha: 2026-12-01. Las pruebas se corrieron en la máquina de desarrollo, dentro del sandbox de Claude Code.
**Solo figura lo que se ejecutó de verdad.**

## Automáticas (ejecutadas, después de todos los cambios)

| Comando | Resultado |
|---|---|
| `npx tsc --noEmit` | ✅ sin errores |
| `npx eslint . --max-warnings=0` | ✅ 0 errores, 0 avisos |
| `npx vitest run` | ✅ 78/78 pruebas, 6 archivos: seguridad, sprint1, motor del CRM, libro y domingo, microservicios, fase 5 |
| `npx next build` | ✅ compila; `/` es estática con 21.8 kB y 138 kB de First Load JS |
| Búsqueda de "Lumo" en el HTML generado (`.next/server/app/*.html`) | ✅ la home no contiene ninguno. El que queda en login, checkout, portal, talonario y 404 es **solo** la nota legal del DBA, a propósito (ver `PENDIENTES.md`) |

Codex corrió el mismo conjunto en su turno (tsc, lint, 78 tests y build) y también pasó.

## No ejecutadas (con motivo)

| Prueba | Motivo |
|---|---|
| Playwright (`tests/responsive.spec.ts`) | Falta `@playwright/test` en devDependencies y el sandbox no abre puertos (`EPERM`). El spec ya está actualizado a la home nueva |
| Capturas y revisión visual en navegador (390, 820 y 1440 px) | El sandbox bloquea Chrome y los puertos. Se corren con `bash scripts/ularion-capturas.sh --antes` |
| Envío real del formulario y alta en el CRM | Necesita servidor. El contrato se verificó por revisión estática (ver abajo) |
| Rendimiento en un móvil real | Necesita un dispositivo |

## Revisión estática y visual (ejecutada)

- **Contrato del formulario.** Codex comparó el formulario nuevo con el anterior y con `src/app/api/diagnosis/route.ts`.
  El POST, los 8 campos, el honeypot `website`, el consentimiento TCPA y el manejo de la respuesta coinciden.
- **Hidratación.** No se encontraron valores que difieran entre servidor y cliente.
- **Copy EN.** Las 114 claves que usa la home tienen valor en inglés.
- **Marca.** Logo, isotipo, favicon, ícono de app y OG se renderizaron a PNG y se revisaron como imagen.
- **Contraste.** Se calcularon las relaciones de contraste de la paleta:

| Par | Relación |
|---|---|
| tinta / hueso | 15.5:1 |
| lead / hueso | 5.45:1 |
| signal-ink / hueso | 5.05:1 |
| bermellón / tinta | 5.53:1 |
| ash / tinta | 6.72:1 |
| tachado de Reglas (tinta al 66 % / arena) | ≈4.9:1 |

## Revisión cruzada de Codex sobre la home: hallazgos y estado

| Severidad | Hallazgo | Estado |
|---|---|---|
| Alta | El hero perdía el `sticky` porque `html`/`body` tenían `overflow-x: hidden` | ✅ Cambiado a `overflow-x: clip` en ambos `globals.css`. Recorta igual pero no crea contenedor de scroll |
| Media | Al cambiar de idioma, los selects guardaban el texto del otro idioma | ✅ Ahora guardan el índice y el texto localizado se resuelve al enviar. La API recibe los mismos campos. El fallo venía del formulario anterior |
| Media | El canvas se reanudaba fuera de pantalla al volver a la pestaña; con movimiento reducido no se repintaba al redimensionar | ✅ `inView` y `pageVisible` van por separado; el modo estático se repinta en cada resize |
| Media | Escape en el menú perdía el foco; los paneles de Servicio cerrados seguían expuestos al lector de pantalla | ✅ El foco vuelve al botón; el menú queda montado con `hidden`; los paneles usan `aria-expanded`, `aria-controls`, `aria-hidden` e `inert` |
| Media | Contraste: el punto bermellón del H1 (2.8:1) y las promesas tachadas (2.83:1) | ✅ El punto del H1 es ahora un nodo decorativo `aria-hidden` y el texto termina en un punto tinta. El tachado sube a tinta al 66 % (≈4.9:1) |
| Baja | Trabajo de más en el canvas | ✅ Los buffers se reutilizan, los puntos solo se reconstruyen al cambiar entre móvil y escritorio, el puntero se ignora fuera de pantalla y el radio de enlace en móvil baja de 74 a 58 px |
| Baja | El CTA de escritorio aparecía en móvil (`.ul-key` le ganaba a `.hidden`); había objetivos táctiles de 40 px | ✅ La visibilidad pasó a un wrapper; los objetivos táctiles quedan en 44 px |
| Baja | En inglés se mostraban los errores de la API en español | ✅ Los errores se guardan como claves y se traducen al mostrar (429, 400 y error de red) |

Tras aplicar las correcciones se volvieron a correr tsc, lint, vitest y build: ✅ todo pasa.
