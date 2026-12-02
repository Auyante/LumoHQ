#!/usr/bin/env python3
"""
Ularion brand asset generator (proposal identity, "Trazado").

Writes, from the isotype geometry and the self-hosted fonts:
  public/brand/*.svg              isotype + logo variants (text outlined, font-independent)
  public/favicon.svg, favicon.ico, apple-touch-icon.png
  public/icons/*                  favicon 16/32/48, apple 180, android 192, web 512, favicon.ico
  public/images/og-image.png      1200x630 social card
  public/brand/ularion-og.svg     source of the social card

Fonts: Anybody (wordmark, headlines), Petrona italic (accent), JetBrains Mono (labels).
Requirements (dev only, not app deps):  pip install fonttools brotli resvg-py pillow
Run from the repo root:                 python3 scripts/ularion-brand-assets.py
"""
import io
import os

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image
import resvg_py

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
BRAND = os.path.join(PUB, 'brand')
ICONS = os.path.join(PUB, 'icons')

INK, BONE, SIGNAL, LEAD, LINE = '#121314', '#EEEAE2', '#FF4A1C', '#5C5E5D', '#D3CEC4'
ISO_PATH = 'M16 12 V36 A16 16 0 0 0 48 36 V26'
ISO_NODES = [(16, 12), (32, 52), (48, 26)]
ISO_SIGNAL = (48, 11)


def iso_group(stroke, signal, transform=''):
    nodes = ''.join(f'<circle cx="{x}" cy="{y}" r="5.5" fill="{stroke}"/>' for x, y in ISO_NODES)
    return (f'<g transform="{transform}"><path d="{ISO_PATH}" fill="none" stroke="{stroke}" stroke-width="5" '
            f'stroke-linecap="square"/>{nodes}<circle cx="{ISO_SIGNAL[0]}" cy="{ISO_SIGNAL[1]}" r="5.5" fill="{signal}"/></g>')


def iso_svg(stroke, signal, bg=None, pad=0.0):
    """Isotype in a 64 box; pad shrinks the mark toward the center (for app icons)."""
    s = 1 - 2 * pad
    t = f'translate({32 - 32 * s} {32 - 32 * s}) scale({s})'
    b = f'<rect width="64" height="64" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{b}{iso_group(stroke, signal, t)}</svg>\n'


class Outliner:
    """Turns a string into SVG path data using a fixed instance of a variable font."""

    def __init__(self, path, axes):
        f = TTFont(path)
        if 'fvar' in f:
            f = instancer.instantiateVariableFont(f, axes)
        self.cmap = f.getBestCmap()
        self.gs = f.getGlyphSet()
        self.hmtx = f['hmtx']
        self.upm = f['head'].unitsPerEm

    def tittle(self, size):
        """(center_above_baseline_px, radius_px) for a round node replacing the dot of the i."""
        from fontTools.pens.boundsPen import BoundsPen

        def bounds(cp):
            bp = BoundsPen(self.gs)
            self.gs[self.cmap[cp]].draw(bp)
            return bp.bounds
        i_b, dl_b = bounds(ord('i')), bounds(0x131)
        k = size / self.upm
        stem = dl_b[2] - dl_b[0]
        center = (dl_b[3] + i_b[3]) / 2 + (i_b[3] - dl_b[3]) * 0.08
        return center * k, stem * 0.6 * k

    def run(self, text, size, x=0.0, y=0.0, tracking=0.0):
        """Returns (path_d, advance_px, centers) for text at `size` px with its baseline at y."""
        k = size / self.upm
        cmds, cur, centers = [], 0.0, []
        for ch in text:
            g = self.cmap.get(ord(ch))
            if g is None:
                cur += size * 0.3
                continue
            adv = self.hmtx[g][0]
            pen = SVGPathPen(self.gs)
            self.gs[g].draw(TransformPen(pen, (k, 0, 0, -k, x + cur, y)))
            cmds.append(pen.getCommands())
            centers.append((ch, x + cur + adv * k / 2))
            cur += adv * k + tracking * size
        return ' '.join(cmds), cur - tracking * size, centers


def main():
    os.makedirs(BRAND, exist_ok=True)
    os.makedirs(ICONS, exist_ok=True)
    sans = Outliner(os.path.join(PUB, 'fonts', 'anybody-latin-standard.woff2'), {'wght': 600, 'wdth': 100})
    cond = Outliner(os.path.join(PUB, 'fonts', 'anybody-latin-standard.woff2'), {'wght': 600, 'wdth': 75})
    serif = Outliner(os.path.join(PUB, 'fonts', 'petrona-latin-wght-italic.woff2'), {'wght': 300})
    mono = Outliner(os.path.join(PUB, 'fonts', 'jetbrains-mono-latin-500-normal.woff2'), {})

    # --- isotype variants
    files = {
        'ularion-isotipo.svg': iso_svg(INK, SIGNAL),
        'ularion-isotipo-sobre-tinta.svg': iso_svg(BONE, SIGNAL),
        'ularion-isotipo-mono-tinta.svg': iso_svg(INK, INK),
        'ularion-isotipo-mono-hueso.svg': iso_svg(BONE, BONE),
        'favicon.svg': iso_svg(BONE, SIGNAL, bg=INK, pad=0.04),
    }
    # --- logo lockups (font size 1000: cap height 720, x-height 510)
    word, wadv, centers = sans.run('ularıon', 1000, tracking=-0.03)
    tcy, tr = sans.tittle(1000)
    icx = next(c for ch, c in centers if ch == 'ı')
    iso_scale = 900 / 64
    gap = 200
    tx = 64 * iso_scale + gap

    def lockup(ink, sig):
        w = tx + wadv
        iso = iso_group(ink, sig, f'translate(0 {-780}) scale({iso_scale:.4f})')
        wm = (f'<g transform="translate({tx:.1f} 0)"><path d="{word}" fill="{ink}"/>'
              f'<circle cx="{icx:.1f}" cy="{-tcy:.1f}" r="{tr:.1f}" fill="{sig}"/></g>')
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -820 {w + 80:.0f} 1080" role="img" '
                f'aria-label="Ularion">{iso}{wm}</svg>\n')

    files['ularion-logo.svg'] = lockup(INK, SIGNAL)
    files['ularion-logo-sobre-tinta.svg'] = lockup(BONE, SIGNAL)
    files['ularion-logo-mono-tinta.svg'] = lockup(INK, INK)
    files['ularion-logo-mono-hueso.svg'] = lockup(BONE, BONE)
    files['ularion-wordmark.svg'] = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -800 {wadv + 40:.0f} 900" role="img" aria-label="Ularion">'
        f'<path d="{word}" fill="{INK}"/><circle cx="{icx:.1f}" cy="{-tcy:.1f}" r="{tr:.1f}" fill="{SIGNAL}"/></svg>\n')

    for name, svg in files.items():
        with open(os.path.join(BRAND, name), 'w') as fh:
            fh.write(svg)
    with open(os.path.join(PUB, 'favicon.svg'), 'w') as fh:
        fh.write(files['favicon.svg'])

    # --- raster icons
    def png(svg, size):
        data = bytes(resvg_py.svg_to_bytes(svg_string=svg.replace('viewBox="0 0 64 64"', f'width="{size}" height="{size}" viewBox="0 0 64 64"')))
        return Image.open(io.BytesIO(data)).convert('RGBA')

    fav = files['favicon.svg']
    app = iso_svg(BONE, SIGNAL, bg=INK, pad=0.2)  # safe zone for maskable / iOS rounding
    for size, name in [(16, 'favicon_16.png'), (32, 'favicon_32.png'), (48, 'favicon_48.png')]:
        png(fav, size).save(os.path.join(ICONS, name))
    png(app, 180).save(os.path.join(ICONS, 'apple-touch-icon_180.png'))
    png(app, 180).save(os.path.join(PUB, 'apple-touch-icon.png'))
    png(app, 192).save(os.path.join(ICONS, 'icono-android_192.png'))
    png(app, 512).save(os.path.join(ICONS, 'icono-web_512.png'))
    big = png(fav, 256)
    for target in (os.path.join(ICONS, 'favicon.ico'), os.path.join(PUB, 'favicon.ico')):
        big.save(target, sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

    # --- social card 1200x630
    W, H = 1200, 630
    grid = ''.join(f'<path d="M{x} 0 V{H}" stroke="{LINE}" stroke-width="1"/>' for x in range(0, W, 96))
    grid += ''.join(f'<path d="M0 {y} H{W}" stroke="{LINE}" stroke-width="1"/>' for y in range(0, H, 96))
    l1, _, _ = cond.run('Negocios locales,', 112, x=72, y=330, tracking=-0.03)
    l2, l2w, _ = serif.run('conectados', 112, x=72, y=446, tracking=-0.015)
    lab, _, _ = mono.run('MIDLAND–ODESSA, TX  ·  ES / EN', 20, x=72, y=560, tracking=0.12)
    head, hw, hcent = sans.run('ularıon', 46, x=134, y=118, tracking=-0.03)
    htcy, htr = sans.tittle(46)
    hi = next(c for ch, c in hcent if ch == 'ı')
    og = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
          f'<rect width="{W}" height="{H}" fill="{BONE}"/><g opacity="0.55">{grid}</g>'
          f'{iso_group(INK, SIGNAL, "translate(72 74) scale(0.82)")}'
          f'<path d="{head}" fill="{INK}"/><circle cx="{hi:.1f}" cy="{118 - htcy:.1f}" r="{htr:.1f}" fill="{SIGNAL}"/>'
          f'<path d="{l1}" fill="{INK}"/><path d="{l2}" fill="{INK}"/>'
          f'<rect x="{72 + l2w + 8:.0f}" y="424" width="22" height="22" fill="{SIGNAL}"/>'
          f'<path d="M72 520 H{W - 72}" stroke="{INK}" stroke-width="2"/>'
          f'<path d="{lab}" fill="{LEAD}"/>'
          f'{iso_group(INK, SIGNAL, f"translate({W - 72 - 300} 140) scale(4.6875)")}'
          f'</svg>\n')
    with open(os.path.join(BRAND, 'ularion-og.svg'), 'w') as fh:
        fh.write(og)
    Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=og)))).convert('RGB').save(
        os.path.join(PUB, 'images', 'og-image.png'), optimize=True)
    print('brand assets written')


if __name__ == '__main__':
    main()
