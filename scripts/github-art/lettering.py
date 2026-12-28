"""Turns text into SVG outlines, so the pictures look the same with no font installed."""

from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont


class _Recorder(BasePen):
    """Collects a glyph as (command, points). The list has the same shape at every width."""

    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.steps = []

    def _moveTo(self, p):
        self.steps.append(("m", [p]))

    def _lineTo(self, p):
        self.steps.append(("l", [p]))

    def _qCurveToOne(self, c, p):
        self.steps.append(("q", [c, p]))

    def _closePath(self):
        self.steps.append(("z", []))


class Lettering:
    def __init__(self, font_file):
        self.font = TTFont(font_file)
        self.names = self.font.getBestCmap()
        self.em = self.font["head"].unitsPerEm
        self._sets = {}

    def _glyphs(self, weight, width):
        key = (weight, round(width))
        if key not in self._sets:
            self._sets[key] = self.font.getGlyphSet(location={"wght": key[0], "wdth": key[1]})
        return self._sets[key]

    def advance(self, letter, size, weight=800, width=110, tracking=-0.035):
        return (self._glyphs(weight, width)[self.names[ord(letter)]].width / self.em + tracking) * size

    def measure(self, text, size, **style):
        return sum(self.advance(letter, size, **style) for letter in text)

    def letter(self, letter, x, y, size, weight=800, width=110, grid=0.1):
        """One letter as relative path data, in steps of `grid` pixels."""
        glyphs = self._glyphs(weight, width)
        pen = _Recorder(glyphs)
        glyphs[self.names[ord(letter)]].draw(pen)
        scale, out, here, start = size / self.em / grid, [], (0, 0), (0, 0)
        for command, points in pen.steps:
            if command == "z":
                out.append("z")
                here = start
                continue
            spots = [(round(x / grid + px * scale), round(y / grid - py * scale)) for px, py in points]
            out.append(command + " ".join(f"{sx - here[0]} {sy - here[1]}" for sx, sy in spots))
            here = spots[-1]
            if command == "m":
                start = here
        return "".join(out).replace(" -", "-")

    def text(self, text, x, y, size, anchor="start", attrs="", **style):
        """A line of text as one <path>."""
        if anchor != "start":
            x -= self.measure(text, size, **style) * (0.5 if anchor == "middle" else 1)
        look = {k: v for k, v in style.items() if k != "tracking"}
        data = ""
        for letter in text:
            # Each letter starts from the origin, so move back there first.
            data += self._from_origin(self.letter(letter, x, y, size, **look))
            x += self.advance(letter, size, **style)
        return f'<path transform="scale(.1)" d="{data}"{" " + attrs if attrs else ""}/>'

    @staticmethod
    def _from_origin(data):
        return "M0 0" + data if data else ""

    def wrap(self, text, size, limit, **style):
        lines = [""]
        for word in text.split():
            trial = f"{lines[-1]} {word}".strip()
            if lines[-1] and self.measure(trial, size, **style) > limit:
                lines.append(word)
            else:
                lines[-1] = trial
        return lines

    def balance(self, text, size, limit, **style):
        """Like wrap, but with lines of similar length and no word left alone at the end."""
        lines = self.wrap(text, size, limit, **style)
        while len(tighter := self.wrap(text, size, limit - 8, **style)) == len(lines):
            lines, limit = tighter, limit - 8
            if len(lines) == 1:
                break
        return lines
