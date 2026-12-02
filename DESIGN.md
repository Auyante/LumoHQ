---
name: Ularion
description: Presencia digital y software para negocios locales. Identidad "Trazado": un plano de levantamiento donde cada negocio es un punto conectado.
status: propuesta (pendiente de aprobación de la dirección)
colors:
  bone: "#EEEAE2"        # page background
  paper: "#F7F5F0"       # raised surface, form sheet
  sand: "#E3DED3"        # sunken surface
  line: "#D3CEC4"        # hairlines on bone
  ink: "#121314"         # text, dark sections
  ink-2: "#202224"       # raised surface on ink
  graphite: "#2E3032"    # hairlines on ink
  lead: "#5C5E5D"        # secondary text on bone (5.4:1)
  ash: "#9A9C98"         # secondary text on ink (6.7:1)
  signal: "#FF4A1C"      # vermilion: marks, fills, keys; text only on ink (5.5:1)
  signal-hi: "#FF6A40"   # hover on ink
  signal-ink: "#B8300B"  # vermilion for text on bone (5.0:1)
  ok: "#2F7A4F"
typography:
  display:
    fontFamily: "Anybody, ui-sans-serif, system-ui, sans-serif"
    fontStretch: "75%"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Anybody, ui-sans-serif, system-ui, sans-serif"
    fontStretch: "100%"
    fontWeight: 400
    fontSize: "17px"
    lineHeight: 1.55
  accent:
    fontFamily: "Petrona, Georgia, serif"
    fontStyle: italic
    fontWeight: 300
    use: "one or two words per headline, never body copy"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, Menlo, monospace"
    fontSize: "11px"
    letterSpacing: "0.14em"
    textTransform: uppercase
radius: 0          # square corners everywhere; circles only for nodes
# Fonts chosen to avoid the faces every AI-built landing now uses (Inter, Geist, Instrument Serif...).
---

# Ularion — sistema de diseño

Tokens en `src/styles/ularion.css` (variables `--ul-*` en tripletas RGB) y en Tailwind como `ul.*`
(`bg-ul-bone`, `text-ul-signal-ink`, `font-display`, `font-serif`, `font-mono`).

## Idea

Ularion conecta negocios con quienes los buscan. El lenguaje visual es el de un **plano de levantamiento**:
puntos medidos, líneas finas que los unen, anotaciones numeradas, marcas de corte. Nada de galaxias,
estrellas ni gradientes de IA. La "constelación" es geométrica y terrestre.

## Reglas

1. **Un solo color de señal.** Bermellón `#FF4A1C` marca lo importante: el nodo que falta, la tecla principal,
   el punto de la ı. En texto sobre hueso usar `signal-ink` `#B8300B`. Nunca degradados.
2. **Esquinas rectas.** Radio 0. Los únicos círculos son nodos.
3. **Líneas, no tarjetas.** Las secciones se separan con filetes de 1px y retículas de 96px, no con cajas con sombra.
   Una cuadrícula de tarjetas iguales está prohibida.
4. **Tipografía.** Titulares en Anybody condensada (wdth 75, peso 600) a gran tamaño; texto en Anybody a ancho 100;
   una o dos palabras en Petrona itálica 300 como acento; etiquetas y datos en JetBrains Mono en mayúsculas.
5. **Teclas.** El botón principal (`.ul-key`) es una tecla sobre una placa desplazada 5px; al pulsar se hunde.
6. **Movimiento con propósito.** Los filetes se dibujan al entrar (`.ul-draw`), los nodos se ensamblan en el
   isotipo con el scroll. Todo respeta `prefers-reduced-motion` mostrando el estado final.
7. **Contraste.** Texto ≥ 4.5:1. Objetivos táctiles ≥ 48px. Foco visible en bermellón.

## Logotipo

- **Isotipo**: una U trazada por tres nodos (arriba izquierda, fondo, brazo derecho más corto) y un cuarto nodo
  bermellón suelto sobre el brazo derecho: *el punto que falta conectar*. Archivo maestro `public/brand/ularion-isotipo.svg`.
- **Logotipo**: "ularıon" en minúsculas, Anybody 600 (ancho 100); el punto de la ı es el nodo bermellón del isotipo.
- Variantes en `public/brand/`: sobre hueso, sobre tinta, monocromo, favicon. Animación: `Isotype` con `animated`.

## Superficies

| Sección | Fondo | Texto | Acento |
|---|---|---|---|
| Clara (por defecto) | bone | ink / lead | signal-ink (texto), signal (marcas) |
| Hoja / formulario | paper | ink | signal |
| Oscura | ink | bone / ash | signal |

## CRM

El CRM (`/admin`) conserva sus clases `lumo-*`; sus valores se remapean a la paleta Ularion mediante variables
CSS (ver `docs/ularion/CAMBIOS-TECNICOS.md`). La lógica no cambia.

Sistema anterior archivado en `docs/legacy/DESIGN-lumo-hp.md`.
