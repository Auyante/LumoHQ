# Ularion — inventario de recursos del LAB

Recursos que se usaron, se evaluaron y se descartaron, y lo que no estuvo disponible.

## Usados (se ven en el resultado)

| Recurso | Para qué |
|---|---|
| Orquestador LUMO (`lumo_status`, `lumo_task_create` T004, `lumo_checkpoint`, `lumo_ask`) | Reparto de roles, delegación a Codex y continuidad |
| Codex (gpt-6.2-sol vía orquestador) | Inventario de arquitectura, reskin del CRM, renombrado de textos, Playwright, revisión cruzada |
| DeepSeek (`deepseek-flash`, 1 consulta) | Crítica independiente y puntuación de las 3 direcciones |
| Skill `impeccable` (hooks de diseño) | Marcó Instrument Sans e Instrument Serif como sobreusadas; se cambiaron por Anybody y Petrona (ver `DIRECCIONES.md`) |
| Playbook de diseño web + memoria de marca en Obsidian | Contexto de negocio, reglas de honestidad, textos y precios reales |
| Inventario del catálogo web (`design-3d-gallery`) | Lista de patrones **ya usados** para evitarlos: Velaris, Starfield, vidrio líquido, bento, ContainerScroll, CinematicFooter |
| fontTools (instanciación de fuentes variables, conversión de texto a trazos) | Logotipo SVG independiente de la fuente instalada; posición exacta del punto de la ı |
| resvg | Render de SVG a PNG: íconos, OG y revisión visual de la marca |
| Fontsource (npm) | Anybody, Petrona y JetBrains Mono con licencia OFL, servidas desde el propio sitio |
| Técnicas propias nuevas para el LAB | Nube 3D proyectada en canvas 2D que se ensambla en un logotipo con el scroll; HUD en vivo; regla de medición ligada al scroll; promesas tachadas que se dibujan solas; botón-tecla con placa |

## Evaluados y descartados

| Recurso | Motivo |
|---|---|
| three.js / WebGL (ya en `package.json`) | Para 150 puntos no hace falta; canvas 2D pesa menos en el móvil y no añade carga |
| Higgsfield (generación de imagen y vídeo) | La dirección "Trazado" es geométrica y vectorial; una imagen generada habría roto el sistema. No hay fotos de la empresa que mejorar |
| Componentes del catálogo (Velaris, Starfield, LiquidHero, bento) | Son la firma de Lumo; el brief pedía una ruptura radical |
| Propuesta de isotipo de DeepSeek | Se leía como flecha y no como U ni como conexión |

## No disponibles

| Recurso | Situación |
|---|---|
| Geniary | No aparece en el orquestador, la configuración ni el sistema; no se pudo verificar ninguna conexión |
| Navegador headless y servidor local | El sandbox bloquea abrir puertos y Chrome. Las capturas se generan con `scripts/ularion-capturas.sh` fuera del sandbox |
| MCP `serena` | No conectó en esta sesión |
