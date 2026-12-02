# Ularion — participación de los agentes

Tarea del orquestador: **T004**. El estado de cuotas al empezar (`lumo_status`) daba los tres agentes como disponibles, modo de
colaboración completa con auditoría cruzada.

| Agente | Rol en T004 | Qué hizo |
|---|---|---|
| **Claude Code** (Opus 5.5) | Dirección artística, diseño, home, marca, integración, documentación | Exploró las 3 direcciones. Hizo los tokens, el `DESIGN.md`, el isotipo y el logotipo con el generador de recursos, la home completa (nube 3D, secciones, formulario) y el cambio de tipografía tras el aviso de impeccable. Revisó el diff de Codex y corrigió la fuente del CRM. Integró todo y lo verificó; escribió la documentación |
| **Codex** (gpt-6.2-sol) | Implementación técnica e inventario | 1) Inventarió la arquitectura (solo lectura, 169 s). 2) Hizo el reskin del CRM y del login con variables CSS, renombró los textos visibles en 28 archivos, actualizó Playwright y verificó tsc, lint, vitest y build (496 s). 3) Revisó en cruzado el código de Claude (ver abajo) |
| **DeepSeek** (deepseek-flash) | Crítica conceptual | Puntuó las 3 direcciones, eligió la A y propuso ajustes de contraste y peso. Su isotipo se descartó. Fue 1 consulta; el presupuesto fijo no se amplió |
| **Geniary** | — | No disponible ni verificable. No participó |

## Revisiones cruzadas

- **Claude → Codex.** Revisó el diff del CRM: las variables quedan acotadas a `.ul-crm` y las páginas no migradas no cambian.
  Corrigió una cosa: Codex había añadido Instrument Sans para el CRM, que el chequeo de diseño ya había descartado. Se cambió a `--ul-font-sans` (Anybody).
- **Codex → Claude.** Revisión del código de la home; los hallazgos y su resolución están en `PRUEBAS.md`.
- **DeepSeek → dirección.** Su crítica cambió dos decisiones: el bermellón no se usa en texto sobre fondo claro, y el 3D se hizo ligero sin WebGL.

## Conflictos de edición

Se evitaron repartiendo archivos. Codex no tocó `ularion-home/`, `ularion/`, `ularion.css`, `page.tsx`, `layout.tsx` ni
`public/brand`/`public/icons`. La única superposición fue `tailwind.config.ts`, donde los cambios se hicieron en bloques distintos sin pisarse.
