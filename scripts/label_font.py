"""Builds src/fonts/label.woff2, the site's label font.

It starts from Courier Prime Sans, keeps only Latin characters, and adds our own glyphs.
The base font's licence doesn't let changed versions keep its name, hence "Site Label".

    pip install fonttools brotli
    curl -Lo base.ttf "https://github.com/quoteunquoteapps/CourierPrimeSans/raw/master/ttf/Courier%20Prime%20Sans.ttf"
    python3 scripts/label_font.py base.ttf
"""
import math
import sys
from pathlib import Path

from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

OUT = Path(__file__).parent.parent / 'src/fonts/label.woff2'
NAME = 'Site Label'
KEEP = (
    'U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2010-2015,U+2018-201E,U+2020-2022,U+2026,U+2030,'
    'U+2032-2033,U+2039-203A,U+20AC,U+2122,U+2212'
)

WIDTH = 1228  # every character
CAPS = 1187  # height of the capitals
STROKE = 144  # thickness of the horizontal strokes, e.g. in Z


def arc(pen, center, start, end):
    """A clockwise arc with the letters' stroke-end radius, continuing from its start point."""
    r, steps = STROKE / 2, round((start - end) / 45)
    for i in range(steps):
        middle, stop = math.radians(start - 45 * i - 22.5), math.radians(start - 45 * (i + 1))
        reach = r / math.cos(math.radians(22.5))
        pen.qCurveTo(
            (round(center[0] + reach * math.cos(middle)), round(center[1] + reach * math.sin(middle))),
            (round(center[0] + r * math.cos(stop)), round(center[1] + r * math.sin(stop))),
        )


def north_east_arrow(size=1020, head=796):
    """↗ in one outline, with the letters' stroke and round ends.

    Proportions follow Paper Mono, JetBrains Mono, Fragment Mono and others: a square centered on the
    capitals, filling about 85% of the character width, with a head about 3/4 as long as each side.
    """
    r = STROKE / 2
    left, bottom = (WIDTH - size) / 2 + r, (CAPS - size) / 2 + r
    right, top = left + size - STROKE, bottom + size - STROKE
    diagonal = r / math.sqrt(2)
    notch = r + r * math.sqrt(2)  # from the tip to where the shaft meets the head
    bar_left, bar_bottom = right - head + STROKE, top - head + STROKE

    pen = TTGlyphPen(None)
    p = lambda x, y: (round(x), round(y))
    pen.moveTo(p(bar_left, top + r))
    pen.lineTo(p(right, top + r))
    arc(pen, (right, top), 90, 0)
    pen.lineTo(p(right + r, bar_bottom))
    arc(pen, (right, bar_bottom), 0, -180)
    pen.lineTo(p(right - r, top - notch))
    pen.lineTo(p(left + diagonal, bottom - diagonal))
    arc(pen, (left, bottom), -45, -225)
    pen.lineTo(p(right - notch, top - r))
    pen.lineTo(p(bar_left, top - r))
    arc(pen, (bar_left, top), 270, 90)
    pen.closePath()
    return pen.glyph()


GLYPHS = {0x2197: ('arrowNorthEast', north_east_arrow)}


def main(base):
    options = subset.Options(name_IDs=['*'])
    font = subset.load_font(base, options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=subset.parse_unicodes(KEEP))
    subsetter.subset(font)

    for code, (name, draw) in GLYPHS.items():
        glyph = draw()
        glyph.recalcBounds(font['glyf'])
        font.setGlyphOrder(font.getGlyphOrder() + [name])
        font['glyf'].glyphs[name] = glyph
        font['hmtx'][name] = (WIDTH, glyph.xMin)
        for table in font['cmap'].tables:
            if table.isUnicode():
                table.cmap[code] = name

    names = font['name']
    names.names = [n for n in names.names if n.nameID != 18]
    for n in names.names:
        if n.nameID in (1, 4, 16):
            n.string = NAME
        elif n.nameID in (3, 6):
            n.string = NAME.replace(' ', '') + '-Regular'

    font.flavor = 'woff2'
    font.save(OUT)


if __name__ == '__main__':
    main(sys.argv[1])
