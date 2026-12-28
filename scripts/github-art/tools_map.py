"""Lines from each tool to the places it was used. Each place lights up in turn."""

from panels import BOLD, PLAIN, TITLE

WIDTH, ROW, TOP = 1200, 43, 64
LEFT, RIGHT = 668, 936
TURN = 2.4


def draw(type_, content):
    tools, places = content["tools"], content["places"]
    height = TOP * 2 + ROW * len(tools)
    total = TURN * len(places)
    band, ink, muted, glow = "#0c3b2e", "#f1f6f2", "#bdd4c9", "#a5dcff"
    tool_y = {tool["name"]: TOP + (i + 0.5) * ROW for i, tool in enumerate(tools)}
    place_y = {place["id"]: TOP + (i + 0.5) * ROW * len(tools) / len(places) for i, place in enumerate(places)}

    defs, base, lit = "", "", ""
    for i, tool in enumerate(tools):
        defs += type_.text(tool["name"], LEFT - 18, tool_y[tool["name"]] + 9, 27, "end", f'id="t{i}"', **PLAIN)
        base += f'<use href="#t{i}" fill="{muted}"/>'
    for i, place in enumerate(places):
        defs += type_.text(place["label"], RIGHT + 18, place_y[place["id"]] + 9, 27, attrs=f'id="p{i}"', **BOLD)
        base += f'<use href="#p{i}" fill="{muted}"/>'
        paths = ""
        lights = f'<use href="#p{i}"/>'
        for j, tool in enumerate(tools):
            if place["id"] not in tool["usedIn"]:
                continue
            a, b = tool_y[tool["name"]], place_y[place["id"]]
            mid = (LEFT + RIGHT) / 2
            defs += f'<path id="l{j}-{i}" d="M{LEFT} {a:.1f}C{mid} {a:.1f} {mid} {b:.1f} {RIGHT} {b:.1f}" pathLength="1" fill="none"/>'
            base += f'<use href="#l{j}-{i}" stroke="{muted}" stroke-opacity=".26" stroke-width="1.6"/>'
            paths += f'<use href="#l{j}-{i}"/>'
            lights += f'<use href="#t{j}"/>'
        lit += (f'<g class="turn" opacity="{int(i == 0)}" style="animation-delay:{i * TURN - total:.1f}s"><g fill="{glow}">{lights}</g>'
                f'<g stroke="{glow}" stroke-opacity=".8" stroke-width="2.6">{paths}</g>'
                f'<g class="run" stroke="{glow}" stroke-opacity=".3" stroke-width="11">{paths}</g>'
                f'<g class="run" stroke="#e9f7ff" stroke-width="4">{paths}</g></g>')

    share = 100 / len(places)
    words = type_.text("Tools", 58, TOP + 74, 92, attrs=f'fill="{ink}"', **TITLE)
    for i, line in enumerate(type_.wrap("What I've used, and where I used it.", 27, 300, **PLAIN)):
        words += type_.text(line, 62, TOP + 128 + i * 36, 27, attrs=f'fill="{muted}"', **PLAIN)
    listed = "; ".join(f'{t["name"]}: {", ".join(p["label"] for p in places if p["id"] in t["usedIn"])}' for t in tools)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {height}" role="img" aria-labelledby="t d">
<title id="t">Tools I've used, and where</title><desc id="d">{listed}</desc>
<style>.run{{stroke-linecap:round;stroke-dasharray:.09 3;stroke-dashoffset:.09;opacity:0}}
@media (prefers-reduced-motion:no-preference){{.turn{{animation:turn {total:.1f}s infinite both}}.run{{opacity:1;animation:run 1.2s cubic-bezier(.45,0,.55,1) infinite}}}}
@keyframes turn{{0%{{opacity:0}}{share * 0.12:.2f}%,{share * 0.92:.2f}%{{opacity:1}}{share * 1.04:.2f}%,100%{{opacity:0}}}}
@keyframes run{{to{{stroke-dashoffset:-1.05}}}}</style>
<defs>{defs}</defs>
<rect width="{WIDTH}" height="{height}" rx="36" fill="{band}"/>
{words}{base}{lit}
</svg>
"""
