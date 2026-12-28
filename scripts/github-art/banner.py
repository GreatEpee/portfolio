"""The headline over moving lines. An invisible mouse travels in a loop: lines bend and glow
around it and letters stretch, the same way they do on the site (line-field.ts, stretch.ts)."""

from math import cos, exp, hypot, pi, sin

WIDTH, HEIGHT = 1200, 520
SIZE, REST = 94, 110
NARROW, WIDE = 75, 125
SECONDS, KEYS = 16, 32

# direction of the line, then where each one sits
VERTICAL = [70, 168, 262, 420, 508, 655, 742, 890, 985, 1128]
HORIZONTAL = [38, 122, 236, 330, 448]
DIAGONAL = [180, 330, 470, 640, 790, 980, 1130, 1290, 1470]
LIGHTS = [1, 5, 8, 11, 14, 17, 20, 22]


def pointer(moment):
    turn = 2 * pi * moment
    return 640 + 480 * sin(turn), 235 + 150 * sin(2 * turn + 0.5)


def bend(x, y, px, py):
    """Where the site's shader would draw this point of a line when the mouse is at (px, py)."""
    bx, by = x, y
    for _ in range(14):
        push = 0.5 * exp(-((bx - px) ** 2 + (by - py) ** 2) / 26000)
        bx, by = x + (bx - px) * push, y + (by - py) * push
    return bx, by


def line_points():
    lines = [[(x, y) for y in range(-60, HEIGHT + 61, 64)] for x in VERTICAL]
    lines += [[(x, y) for x in range(-60, WIDTH + 61, 66)] for y in HORIZONTAL]
    lines += [[(c - y, y) for y in range(-60, HEIGHT + 61, 45)] for c in DIAGONAL]
    return lines


def smooth(points):
    """A curve through the middles of the segments, with the points as handles."""
    out = "M%d %d" % points[0]
    for a, b in zip(points[1:-1], points[2:]):
        out += "Q%d %d %d %d" % (*a, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    return out.replace(" -", "-")


def animate(attribute, values):
    """Repeats `values` for ever, leaving out keys in the middle of a pause."""
    keep = [i for i, v in enumerate(values)
            if i in (0, len(values) - 1) or not values[i - 1] == v == values[i + 1]]
    if len({values[i] for i in keep}) == 1:
        return ""
    times = ";".join(f"{i / (len(values) - 1):.3f}".rstrip("0").rstrip(".") for i in keep)
    return (f'<animate attributeName="{attribute}" dur="{SECONDS}s" repeatCount="indefinite" '
            f'keyTimes="{times}" values="{";".join(str(values[i]) for i in keep)}"/>')


def stretch_word(letters, px, py, reach):
    """Port of stretchWord in src/lib/stretch.ts."""
    pull = [exp(-((hypot(px - x, py - y) / reach) ** 2) * 2.5) for x, y, _ in letters]
    length = sum(size for *_, size in letters)
    average = sum(p * size for p, (*_, size) in zip(pull, letters)) / length
    return [min(WIDE, max(NARROW, REST + (p - average) * (WIDE - NARROW) * 1.1)) for p in pull]


def headline(type_, lines, moments, moving):
    out = []
    for row, line in enumerate(lines):
        x, y = 56, 196 + row * SIZE * 0.97
        for word in line.split():
            rest = []
            for letter in word:
                step = type_.advance(letter, SIZE)
                rest.append((x + sum(r[2] for r in rest) + step / 2, y - SIZE * 0.35, step))
            frames = [[] for _ in word]
            for moment in moments:
                # Even numbers, so a letter that barely moves gives the same outline twice.
                widths = [2 * round(w / 2) for w in stretch_word(rest, *pointer(moment), SIZE * 2.1)]
                total = sum(type_.advance(l, SIZE, width=w) for l, w in zip(word, widths))
                at = x + (sum(r[2] for r in rest) - total) / 2
                for i, (letter, width) in enumerate(zip(word, widths)):
                    frames[i].append(type_.letter(letter, at, y, SIZE, width=width, grid=0.25))
                    at += type_.advance(letter, SIZE, width=width)
            for values in frames:
                out.append(f'<path d="{values[0]}">{animate("d", values) if moving else ""}</path>')
            x += sum(r[2] for r in rest) + type_.advance(" ", SIZE)
    return f'<g fill="#f1f6f2" transform="scale(.25)">{"".join(out)}</g>'


def draw(type_, content, moving=True):
    moments = [i / KEYS for i in range(KEYS + 1)] if moving else [0.12]
    path = [tuple(round(v) for v in pointer(m)) for m in moments]

    lines = []
    for index, points in enumerate(line_points()):
        shapes = [smooth([bend(*p, *pointer(m)) for p in points]) for m in moments]
        lines.append(f'<path id="l{index}" d="{shapes[0]}">{animate("d", shapes) if moving else ""}</path>')

    lights = []
    if moving:
        for order, index in enumerate(LIGHTS):
            length = 660 if index < 10 else 1330 if index < 15 else 910
            time = length / (120 + order * 37 % 90)
            for tail, strength in ((170, 0.3), (50, 0.85)):
                lights.append(
                    f'<use href="#l{index}" class="light" stroke-opacity="{strength}" stroke-dasharray="{tail} 4000" '
                    f'style="--from:{tail};--to:{tail - length - 260};animation-duration:{time:.1f}s;'
                    f'animation-delay:-{order * 1.7:.1f}s"/>')

    def follow(axis):
        return animate(axis, [p[0 if axis == "cx" else 1] for p in path]) if moving else ""

    def glow(name, radius, stops):
        inside = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
        return (f'<radialGradient id="{name}" gradientUnits="userSpaceOnUse" r="{radius}" cx="{path[0][0]}" '
                f'cy="{path[0][1]}">{inside}{follow("cx")}{follow("cy")}</radialGradient>')

    label = content["url"].removeprefix("https://")
    pill = type_.measure(label, 25, weight=700, width=100, tracking=-0.01)
    words = type_.wrap(content["headline"], SIZE, 1100)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-labelledby="t">
<title id="t">{content["name"]}. {content["headline"]}</title>
<style>.light{{fill:none;stroke:#a5dcff;stroke-width:2;animation:run linear infinite}}@keyframes run{{from{{stroke-dashoffset:var(--from)}}to{{stroke-dashoffset:var(--to)}}}}</style>
<defs>
<clipPath id="card"><rect width="{WIDTH}" height="{HEIGHT}" rx="36"/></clipPath>
<radialGradient id="haze"><stop stop-color="#a5dcff" stop-opacity=".15"/><stop offset="1" stop-color="#a5dcff" stop-opacity="0"/></radialGradient>
{glow("line", 330, [(0, "#a5dcff", 1), (0.35, "#a5dcff", 0.72), (1, "#9ed6bd", 0.17)])}
</defs>
<g clip-path="url(#card)">
<rect width="{WIDTH}" height="{HEIGHT}" fill="#0c3b2e"/>
<circle r="260" fill="url(#haze)" cx="{path[0][0]}" cy="{path[0][1]}">{follow("cx")}{follow("cy")}</circle>
<g id="lines" fill="none" stroke-width="1.8" stroke="url(#line)">{"".join(lines)}</g>
{"".join(lights)}
{type_.text(content["name"], 58, 74, 27, weight=700, width=100, tracking=-0.01, attrs='fill="#f1f6f2"')}
{headline(type_, words, moments, moving)}
<rect x="58" y="424" width="{pill + 60:.0f}" height="58" rx="29" fill="#a5dcff"/>
{type_.text(label, 88, 461, 25, weight=700, width=100, tracking=-0.01, attrs='fill="#0c3b2e"')}
</g></svg>
"""
