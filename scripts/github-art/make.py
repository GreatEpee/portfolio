"""Draws the moving pictures used on GitHub, from the same content files as the site.

    python scripts/github-art/make.py path/to/MonaSans.ttf

Needs Node, plus the Python packages fonttools, numpy and pillow. The font is free:
https://github.com/google/fonts/tree/main/ofl/monasans
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import banner
import panels
import tools_map
from lettering import Lettering

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / ".github" / "art"

READ_CONTENT = """
import { site } from "./src/content/site.ts";
import { projects } from "./src/content/projects.ts";
import { places, tools } from "./src/content/tools.ts";
import { phrases } from "./src/content/phrases.ts";
console.log(JSON.stringify({ ...site, projects, places, tools, phrases }));
"""


def scene_colours():
    """The colours of each project's scene, straight from the site's stylesheet."""
    css = (ROOT / "src" / "app" / "globals.css").read_text(encoding="utf-8")
    css = css.replace("var(--glow)", re.search(r"--glow: (#\w{6})", css)[1])
    return {slug: dict(re.findall(r"--(\w+): (#\w{6})", body))
            for slug, body in re.findall(r'\[data-scene="([\w-]+)"\] \{([^}]*)\}', css)}


def main(font_file):
    result = subprocess.run(["node", "--input-type=module", "-e", READ_CONTENT],
                            cwd=ROOT, capture_output=True, check=True, encoding="utf-8")
    content = json.loads(result.stdout)
    content["colours"] = scene_colours()
    type_ = Lettering(font_file)
    pictures = {
        "banner": banner.draw(type_, content),
        "banner-still": banner.draw(type_, content, moving=False),
        "tools": tools_map.draw(type_, content),
        **{project["slug"]: panels.draw(type_, content, project) for project in content["projects"]},
    }
    OUT.mkdir(parents=True, exist_ok=True)
    for name, svg in pictures.items():
        (OUT / f"{name}.svg").write_text(svg, encoding="utf-8", newline="\n")
        print(f"{name}.svg {len(svg) // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
