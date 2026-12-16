"""Draws the Levaforte logo files as SVG, with the letters converted to outlines
so the files look the same everywhere. Needs fonttools: python3 tools/make-logo.py"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen

HERE = Path(__file__).resolve().parent.parent
TERRA, OLIVE, CREAM, INK = '#a8452a', '#5f6f3a', '#fbf6ee', '#2b2420'


def outline(font_file, text, x=0):
    font = TTFont(HERE / 'type' / font_file)
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    parts = []
    for ch in text:
        name = cmap[ord(ch)]
        pen = SVGPathPen(glyphs)
        glyphs[name].draw(pen)
        parts.append(f'<path transform="translate({x} 0)" d="{pen.getCommands()}"/>')
        x += glyphs[name].width
    return ''.join(parts), x, font['OS/2'].sCapHeight


LEVA, SPLIT, CAP = outline('fraunces-300.ttf', 'Leva')
FORTE, WIDTH, _ = outline('fraunces-800.ttf', 'forte', SPLIT)


def wordmark(x, baseline, cap_px, leva_fill, forte_fill):
    s = cap_px / CAP
    return (f'<g transform="translate({x} {baseline}) scale({s:.5f} {-s:.5f})">'
            f'<g fill="{leva_fill}">{LEVA}</g><g fill="{forte_fill}">{FORTE}</g></g>'), WIDTH * s


def symbol(x, y, size, disc, fg):
    """A bowl with two leaves rising from it, in a disc. Drawn on a 100x100 grid."""
    k = size / 100
    disc_el = f'<circle cx="50" cy="50" r="50" fill="{disc}"/>' if disc else ''
    return (f'<g transform="translate({x} {y}) scale({k:.4f})">{disc_el}'
            f'<path fill="{fg}" d="M22 55h56a28 28 0 0 1-56 0z"/>'
            f'<g transform="rotate(24 50 52)"><path fill="{fg}" d="M50 52C39 45 39 28 50 16c11 12 11 29 0 36z"/>'
            f'<path fill="none" stroke="{disc or CREAM}" stroke-width="2.2" stroke-linecap="round" d="M50 48V30"/></g>'
            f'<g transform="rotate(-34 50 52)"><path fill="{fg}" d="M50 52C42 47 42 36 50 28c8 8 8 19 0 24z"/>'
            f'<path fill="none" stroke="{disc or CREAM}" stroke-width="2" stroke-linecap="round" d="M50 49V38"/></g>'
            f'</g>')


def svg(w, h, body, bg=None):
    rect = f'<rect width="{w:.0f}" height="{h:.0f}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" '
            f'role="img" aria-label="Levaforte">{rect}{body}</svg>\n')


def horizontal(leva, forte, disc, fg):
    wm, ww = wordmark(124, 68, 46, leva, forte)
    return svg(124 + ww + 8, 100, symbol(0, 0, 100, disc, fg) + wm)


files = {
    'logo.svg': horizontal(INK, TERRA, TERRA, CREAM),
    'logo-white.svg': horizontal(CREAM, CREAM, CREAM, TERRA),
    'symbol.svg': svg(100, 100, symbol(0, 0, 100, TERRA, CREAM)),
    'symbol-olive.svg': svg(100, 100, symbol(0, 0, 100, OLIVE, CREAM)),
}
wm, ww = wordmark(0, 50, 46, INK, TERRA)
files['wordmark.svg'] = svg(ww, 66, wm)
# Square avatar for Instagram, TikTok, Facebook: the mark sits inside the circle those apps crop to.
files['avatar.svg'] = svg(1000, 1000, symbol(200, 200, 600, None, CREAM).replace(f'stroke="{CREAM}"', f'stroke="{TERRA}"'), bg=TERRA)

for name, content in files.items():
    (HERE / name).write_text(content)
    print('wrote', name)
