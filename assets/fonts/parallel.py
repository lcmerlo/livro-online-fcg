# Gera parallel.woff2, a fonte com o desenho de \parallel e \nparallel no site: barras mais
# curtas e inclinadas que as do KaTeX (styles/page.scss a usa). Para mudar o desenho,
# troque os valores abaixo e rode, com os pacotes Python `fonttools` e `brotli`:
#   python3 assets/fonts/parallel.py
from math import cos, hypot, pi, radians, sin, tan
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

# Em milésimos de em e em graus.
LENGTH = 840  # a altura das barras; no KaTeX, 1000
SLANT = 12  # a inclinação das barras; no KaTeX, 0
CUT_LENGTH = 540  # o traço que corta as barras em \nparallel
CUT_ANGLE = 28  # no KaTeX, 45, que com as barras inclinadas se confunde com elas

# As do KaTeX, para o símbolo ocupar o mesmo lugar na linha.
WIDTH = 500
AXIS = 250  # a altura do centro
GAP = 195  # de uma barra à outra
HALF_STROKE = 20


def add_stroke(pen, x, half_x, half_y):
    """Um traço de pontas redondas, com o centro em (x, AXIS)."""
    length = hypot(half_x, half_y)
    ux, uy = half_x / length, half_y / length
    reach = length - HALF_STROKE

    def point(end, along, across):
        along = end * (reach + HALF_STROKE * along)
        across = end * HALF_STROKE * across
        return round(x + along * ux - across * uy), round(AXIS + along * uy + across * ux)

    k = tan(pi / 8)
    pen.moveTo(point(-1, 0, -1))
    for end in (1, -1):
        pen.lineTo(point(end, 0, 1))
        pen.qCurveTo(point(end, k, 1), point(end, 1, k), point(end, 1, 0))
        pen.qCurveTo(point(end, 1, -k), point(end, k, -1), point(end, 0, -1))
    pen.closePath()


def draw(cut):
    pen = TTGlyphPen(None)
    half = LENGTH / 2
    for side in (-1, 1):
        add_stroke(pen, WIDTH / 2 + side * GAP / 2, half * tan(radians(SLANT)), half)
    if cut:
        angle = radians(CUT_ANGLE)
        add_stroke(pen, WIDTH / 2, CUT_LENGTH / 2 * cos(angle), CUT_LENGTH / 2 * sin(angle))
    glyph = pen.glyph()
    glyph.flags[0] |= 0x40  # os traços se cruzam: sem isto, o cruzamento pode sair vazado
    return glyph


glyphs = {'.notdef': TTGlyphPen(None).glyph(), 'parallel': draw(cut=False), 'notparallel': draw(cut=True)}
font = FontBuilder(1000, isTTF=True)
font.setupGlyphOrder(list(glyphs))
font.setupCharacterMap({0x2225: 'parallel', 0x2226: 'notparallel'})
font.setupGlyf(glyphs)
font.setupHorizontalMetrics({name: (WIDTH, getattr(glyph, 'xMin', 0)) for name, glyph in glyphs.items()})
font.setupHorizontalHeader(ascent=903, descent=-272)
font.setupNameTable({'familyName': 'parallel', 'styleName': 'Regular'})
font.setupOS2(sTypoAscender=800, usWinAscent=903, usWinDescent=272)
font.setupPost()
font.updateHead(created=0, modified=0)  # o mesmo desenho dá sempre o mesmo arquivo
font.font.flavor = 'woff2'
font.save(Path(__file__).with_name('parallel.woff2'))
