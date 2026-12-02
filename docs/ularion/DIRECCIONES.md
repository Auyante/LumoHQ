# Ularion — exploración de direcciones

Fecha: 2026-12-01 · Dirección artística: Claude · Crítica independiente: DeepSeek (deepseek-flash)

El brief pedía romper con Lumo HP: azul noche `#1B2130` + ámbar `#F2A33A`, Bricolage Grotesque,
fondos oscuros con gradiente vivo (Velaris), estrellas, vidrio líquido y bento de tarjetas.
También prohibía lo espacial literal y los gradientes morado-azul de IA.

## Las tres direcciones

| | A · Trazado (elegida) | B · Basalto y señal | C · Mineral |
|---|---|---|---|
| Idea | Plano de levantamiento: cada negocio es un punto medido; Ularion traza las líneas que lo conectan | Instrumentación: paneles HUD, red de partículas | Materia: prisma de vidrio que refracta la luz |
| Paleta | Hueso `#EEEAE2`, tinta `#121314`, bermellón `#FF4A1C` | Casi negro `#0D0F0E`, grafito, lima ácido `#C8F04A`, titanio | Vino `#2A0F14`, hueso, verdín `#5FA98F`, cobre |
| Tipos | Anybody (ancho variable), Petrona itálica, JetBrains Mono | Grotesca técnica + mono | Serif editorial + grotesca |
| Firma | Nube 3D de puntos que se ordena en el isotipo al bajar | Partículas + HUD | Prisma 3D refractivo |

## Evaluación (1–10)

DeepSeek puntuó; Claude coincide salvo donde se indica.

| Criterio | A | B | C |
|---|---|---|---|
| Originalidad frente a plantillas 2025-26 | **8** | 5 | 7 |
| Identidad memorable | **7** | 6 | 7 |
| Potencial comercial (negocios locales + software) | 6,5 | 5 | **7** |
| Viabilidad técnica / móvil | 5 → **8** tras el ajuste | 6 | 4 |
| Contraste accesible | **7,5** | 6,5 | 7 |

**Por qué A:** es la única que rompe del todo con Lumo, que era oscuro con ámbar. Pasa a un fondo claro con
un acento frío-caliente distinto, y la metáfora de conexión sale del oficio (topografía, medición), no del espacio.

**Por qué no B:** negro con lima es el uniforme de las herramientas para desarrolladores y del cripto. Para el dueño
de una barbería se siente frío.

**Por qué no C:** el prisma 3D pesa demasiado en el celular, y el cobre se parece al ámbar de Lumo, que justo había que dejar atrás.

## Ajustes a la dirección A tras la crítica

1. **Riesgo de "galería de arte".** El copy sigue el lenguaje directo de Lumo (precios a la vista, reglas,
   días). El tono editorial está en la forma, no en el texto.
2. **Bermellón con contraste 2,8:1 sobre hueso.** Se usa solo en marcas, rellenos y teclas con texto tinta. Para texto
   sobre fondo claro se usa `signal-ink` `#B8300B` (5,0:1).
3. **Peso del 3D.** La nube se dibuja en canvas 2D con proyección propia, sin WebGL ni three.js. Son 150 puntos en escritorio y
   78 en móvil, y se pausa fuera de pantalla. Con `prefers-reduced-motion` se dibuja una sola vez, ya ensamblada.
4. **Isotipo.** Se descartó la propuesta de DeepSeek (triángulo con muesca): se leía como flecha. Se eligió la U de
   tres nodos con un cuarto nodo bermellón suelto, que rima con el punto de la ı del logotipo.

## Patrones de Lumo y del LAB que se evitaron a propósito

Velaris (gradiente vivo), Starfield, vidrio líquido, ContainerScroll, bento de tarjetas, Pricing con
confeti, CinematicFooter con cortina, cuadrículas de tarjetas iguales, esquinas redondeadas. Ninguno aparece en la home de Ularion.

## Cambio de tipografía durante la construcción

La primera versión usaba Instrument Sans + Instrument Serif. El chequeo de diseño (impeccable) las marcó
como sobreusadas, y es cierto: Instrument Serif es una de las caras más repetidas en las landings hechas
con IA en 2025-26. Se compararon tres pares en una muestra renderizada y se eligió **Anybody** (ancho
variable 50–150, poco vista) a ancho 75 / peso 600 para titulares, y **Petrona** itálica 300 como acento.
