"""One moving panel per project, matching the scenes on the site."""

import base64
import io
from math import pi, sin
from pathlib import Path

import numpy as np
from PIL import Image

WIDTH, HEIGHT = 1200, 400
TITLE = dict(weight=800, width=110, tracking=-0.035)
PLAIN = dict(weight=450, width=100, tracking=-0.005)
BOLD = dict(weight=700, width=100, tracking=-0.01)
SCREEN = Path(__file__).resolve().parents[2] / "src" / "images" / "demura-screen.jpg"


def fade(name, shown, total, ease=0.35):
    """Keyframes for something visible between two times (in seconds) of a loop."""
    start, end = shown
    spot = lambda time: f"{max(0, min(100, time / total * 100)):.2f}%"
    return (f"@keyframes {name}{{0%,{spot(start)}{{opacity:0}}{spot(start + ease)},{spot(end)}{{opacity:1}}"
            f"{spot(end + ease)},100%{{opacity:0}}}}")


def denoise(progress, picture, rng):
    """Port of src/lib/denoise.ts: a finished picture blended with noise."""
    width, height = picture.size
    detail = max(4, round(width * progress**1.6))
    small = picture.resize((detail, max(4, round(detail * height / width))), Image.BILINEAR)
    base = np.asarray(small.resize((width, height), Image.BICUBIC), dtype=float)
    keep = progress**1.3
    mixed = base * keep + rng.integers(0, 256, base.shape) * (1 - keep)
    return Image.fromarray(mixed.astype(np.uint8))


def as_data(picture, quality):
    buffer = io.BytesIO()
    picture.save(buffer, "WEBP", quality=quality, method=6)
    return "data:image/webp;base64," + base64.b64encode(buffer.getvalue()).decode()


def demura(type_, content, colour):
    screen = Image.open(SCREEN).convert("RGB")
    width, height = screen.size
    photo = screen.crop((0, round(height * 0.172), width, round(height * 0.784)))
    small = photo.resize((190, round(190 * photo.height / photo.width)), Image.LANCZOS)
    rng = np.random.default_rng(7)
    steps, step_time, total = 10, 0.27, 8
    box = 'x="0" y="0" width="256" height="342" preserveAspectRatio="xMidYMid slice"'
    frames, css = "", ""
    for step in range(steps):
        start, end = step * step_time / total * 100, (step + 1) * step_time / total * 100
        before = f"0%,{start - 0.01:.2f}%{{opacity:0}}" if step else ""
        css += f"@keyframes s{step}{{{before}{start:.2f}%,{end:.2f}%{{opacity:1}}{end + 0.01:.2f}%,100%{{opacity:0}}}}"
        frames += (f'<image {box} href="{as_data(denoise(step / steps, small, rng), 45)}" class="loop" opacity="0" '
                   f'style="animation-name:s{step}"/>')
    art = (f'<g transform="translate(806 58) rotate(5)"><rect x="-9" y="-58" width="274" height="520" rx="42" fill="#0b0f14"/>'
           f'<rect x="78" y="-38" width="100" height="22" rx="11" fill="#1d242c"/>'
           f'<image {box} href="{as_data(photo, 82)}"/>{frames}</g>')
    return art, css, total


def rag(type_, content, colour):
    ink, ground, accent, line = (colour[k] for k in ("ink", "ground", "accent", "line"))
    total = 9
    routes = [
        ("What is the policy on vacations?", "Pinecone", "82 handbook chunks", 800, "M930 214C930 262 786 246 786 292", "M814 292C814 256 954 262 954 214"),
        ("What's the weather in Lahore?", "Tavily", "live web search", 1056, "M982 214C982 262 1042 246 1042 292", "M1070 292C1070 246 1004 262 1004 214"),
    ]
    css = "@keyframes go{from{stroke-dashoffset:.3}to{stroke-dashoffset:-1.05}}"
    art = "".join(f'<path d="{d}" fill="none" stroke="{line}" stroke-width="2.5"/>' for r in routes for d in r[4:])
    for index, (question, tool, detail, x, call, reply) in enumerate(routes):
        start = index * total / 2
        css += fade(f"r{index}", (start, start + total / 2 - 0.4), total)
        # each light crosses once, in its own short part of the loop
        for part, delay in (("c", 0.7), ("b", 2.2)):
            a, b = (start + delay) / total * 100, (start + delay + 1.1) / total * 100
            css += (f"@keyframes {part}{index}{{0%,{a:.1f}%{{stroke-dashoffset:.3;opacity:0}}{a + 0.1:.1f}%{{opacity:1}}"
                    f"{b:.1f}%{{stroke-dashoffset:-1;opacity:1}}{b + 0.1:.1f}%,100%{{stroke-dashoffset:-1;opacity:0}}}}")
        box = f'<rect x="{x - 116}" y="292" width="232" height="76" rx="20"'
        label = lambda fill: (type_.text(tool, x, 325, 24, "middle", f'fill="{fill}"', **BOLD)
                              + type_.text(detail, x, 352, 18, "middle", f'fill="{fill}"', **PLAIN))
        art += f'{box} fill="{ground}" stroke="{line}" stroke-width="2.5"/>{label(ink)}'
        art += (f'<g class="loop" opacity="{1 - index}" style="animation-name:r{index}">{box} fill="{accent}"/>{label(ground)}'
                f'<rect x="684" y="34" width="488" height="66" rx="18" fill="{accent}"/>'
                f'{type_.text(question, 928, 75, 24, "middle", f"fill={chr(34)}{ground}{chr(34)}", **BOLD)}</g>')
        for part, d in (("c", call), ("b", reply)):
            art += (f'<path d="{d}" pathLength="1" class="loop" opacity="0" fill="none" stroke="{accent}" stroke-width="6" stroke-linecap="round" '
                    f'stroke-dasharray=".3 3" style="animation-name:{part}{index}"/>')
    art += (f'<rect x="798" y="134" width="260" height="80" rx="20" fill="{ink}"/>'
            + type_.text("LangGraph agent", 928, 169, 24, "middle", f'fill="{ground}"', **BOLD)
            + type_.text("GPT-OSS 20B", 928, 196, 18, "middle", f'fill="{ground}"', **PLAIN))
    return art, css, total


def urdu(type_, content, colour):
    """Two chat bubbles. Each chunk of words flies to where its meaning sits in the other language."""
    ink, ground, surface = (colour[k] for k in ("ink", "ground", "surface"))
    size, total, limit = 25, 9, 398
    css, art = "", ""
    by_id = {phrase["id"]: phrase for phrase in content["phrases"]}
    for order, (name, left, top) in enumerate((("deadline", 676, 42), ("brick-wall", 710, 190))):
        placed, tallest = {}, 0
        for language in ("urdu", "english"):
            x, y, spots = 0, 0, []
            for token in by_id[name][language]:
                wide = type_.measure(token["text"], size, **BOLD)
                if x and x + wide > limit:
                    x, y = 0, y + 38
                spots.append((token.get("link"), token["text"], x, y))
                x += wide + 8
            tallest = max(tallest, y)
            placed[language] = spots
        out, back = (1.6 + order * 1.1) / total * 100, (7.2 + order * 0.7) / total * 100
        css += (f"@keyframes u{order}{{0%,{out:.1f}%{{transform:none;opacity:1}}{out + 9:.1f}%,{back:.1f}%{{transform:var(--away);opacity:0}}{back + 9:.1f}%,100%{{transform:none;opacity:1}}}}"
                f"@keyframes e{order}{{0%,{out:.1f}%{{transform:var(--away);opacity:0}}{out + 9:.1f}%,{back:.1f}%{{transform:none;opacity:1}}{back + 9:.1f}%,100%{{transform:var(--away);opacity:0}}}}"
                f"@keyframes b{order}{{0%,{out:.1f}%{{opacity:0}}{out + 9:.1f}%,{back:.1f}%{{opacity:1}}{back + 9:.1f}%,100%{{opacity:0}}}}")
        box = f'<rect x="{left}" y="{top}" width="452" height="{tallest + 86}" rx="34"'
        art += f'{box} fill="{surface}"/>{box} fill="{ink}" class="loop" opacity="0" style="animation-name:b{order}"/>'
        for language, other, key, fill in (("urdu", "english", "u", ink), ("english", "urdu", "e", ground)):
            partners = {link: (x, y) for link, _, x, y in placed[other] if link}
            for link, text, x, y in placed[language]:
                px, py = partners.get(link, (x, y + 24))
                art += (f'<g class="loop" opacity="{int(key == "u")}" style="--away:translate({px - x:.0f}px,{py - y:.0f}px);animation-name:{key}{order}">'
                        + type_.text(text, left + 28, top + 54, size, attrs=f'fill="{fill}" ', **BOLD).replace(
                            'transform="scale(.1)"', f'transform="translate({x:.1f} {y}) scale(.1)"') + "</g>")
    return art, css, total


def voice(type_, content, colour):
    ink, ground, surface, muted, accent = (colour[k] for k in ("ink", "ground", "surface", "muted", "accent"))
    total, bars = 11, 38
    # Same lines as src/components/visuals/call-visual.tsx
    lines = [("Caller", "Actually, my last name is spelled D-A-V-I-S."), ("Agent", "Got it, D-A-V-I-S."),
             ("Caller", "Yes, that's all correct.")]
    css = "@keyframes speak{from{transform:scaleY(.2)}to{transform:scaleY(1)}}"
    art = f'<rect x="664" y="36" width="488" height="328" rx="32" fill="{surface}"/>'
    for i in range(bars):
        tall = 78 * (0.35 + 0.65 * sin(pi * (i + 1) / (bars + 1)) * (0.6 + 0.4 * sin(i * 2.4)))
        art += (f'<rect x="{696 + i * 11.3:.1f}" y="{-tall / 2:.1f}" width="6.5" height="{tall:.1f}" rx="3.2" fill="{accent if i % 3 else ink}" class="bar" '
                f'style="animation-duration:{420 + i * 137 % 380}ms;animation-delay:-{i * 211 % 700}ms"/>')
    art = art.replace('class="bar"', 'transform-origin="0 0" class="bar"')
    head, tail = art.split("/>", 1)
    art = f'{head}/><g transform="translate(0 94)">{tail}</g>'
    y = 178
    for i, (who, words) in enumerate(lines):
        css += fade(f"v{i}", (0.6 + i * 1.9, total - 0.7), total)
        said = ""
        for part in type_.balance(words, 23, 350, **PLAIN):
            said += type_.text(part, 778, y, 23, attrs=f'fill="{ink}"', **PLAIN)
            y += 29
        who_y = y - 29 * len(type_.balance(words, 23, 350, **PLAIN))
        art += (f'<g class="loop" style="animation-name:v{i}">'
                f'{type_.text(who, 696, who_y, 20, attrs=f"fill={chr(34)}{muted}{chr(34)}", **PLAIN)}{said}</g>')
        y += 9
    css += fade("v9", (6.4, total - 0.7), total)
    done = "Patient record saved"
    wide = type_.measure(done, 22, **BOLD)
    art += (f'<g class="loop" style="animation-name:v9"><rect x="696" y="304" width="{wide + 40:.0f}" height="44" rx="22" fill="{accent}"/>'
            f'{type_.text(done, 716, 334, 22, attrs=f"fill={chr(34)}{ground}{chr(34)}", **BOLD)}</g>')
    return art, css, total


ART = {"demura": demura, "agentic-rag": rag, "roman-urdu-translator": urdu, "voice-intake": voice}


def draw(type_, content, project):
    colour = content["colours"][project["slug"]]
    art, css, total = ART[project["slug"]](type_, content, colour)
    summary = project["summary"].split(". ")[0].rstrip(".") + "."
    name = type_.balance(project["name"], 66, 560, **TITLE)
    about = type_.balance(summary, 27, 540, **PLAIN)
    y = (HEIGHT - (len(name) * 65 + len(about) * 36 + 74)) / 2 + 50
    words = ""
    for line in name:
        words += type_.text(line, 60, y, 66, attrs=f'fill="{colour["ink"]}"', **TITLE)
        y += 65
    y -= 14
    for line in about:
        words += type_.text(line, 62, y, 27, attrs=f'fill="{colour["ink"]}"', **PLAIN)
        y += 36
    more = "See how it works"
    words += type_.text(more, 62, y + 26, 24, attrs=f'fill="{colour["accent"]}"', **BOLD)
    words += f'<rect x="62" y="{y + 34:.0f}" width="{type_.measure(more, 24, **BOLD):.0f}" height="2" fill="{colour["accent"]}"/>'
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-labelledby="t">
<title id="t">{project["name"]}. {summary}</title>
<style>@media (prefers-reduced-motion:no-preference){{.loop{{animation:{total}s infinite both}}.bar{{animation:speak .6s ease-in-out infinite alternate}}}}{css}</style>
<clipPath id="card"><rect width="{WIDTH}" height="{HEIGHT}" rx="36"/></clipPath>
<g clip-path="url(#card)"><rect width="{WIDTH}" height="{HEIGHT}" fill="{colour["ground"]}"/>
{words}
{art}
</g></svg>
"""
