<a href="https://rayyan-hussain.vercel.app">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset=".github/art/banner-still.svg">
    <img src=".github/art/banner.svg" width="100%" alt="Rayyan Hussain. Applied AI engineer working on agents, RAG, voice and vision. Open rayyan-hussain.vercel.app">
  </picture>
</a>

# Rayyan Hussain's portfolio

**[rayyan-hussain.vercel.app](https://rayyan-hussain.vercel.app)**, built with Next.js, React, TypeScript and
Tailwind CSS.

The site uses no animation library. The lines are a WebGL shader, the headline stretches a variable font letter by
letter, and the [translator page](https://rayyan-hussain.vercel.app/work/roman-urdu-translator) sends what you type to
the real model.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000.

## Change the content

All the text is in `src/content`. No page code needs to change.

| File | What it holds |
| --- | --- |
| `site.ts` | Headline, intro, email, profile links |
| `projects.ts` | Featured projects and smaller builds |
| `experience.ts` | Jobs |
| `phrases.ts` | Roman Urdu sentences, with matching words linked to their English |
| `tools.ts` | Tools, and the projects or jobs each one was used in |

A new featured project also needs two things:

- a visual in `src/components/visuals`, listed in `src/components/project-visual.tsx`
- its colours in `src/app/globals.css`, under `[data-scene="your-slug"]`

## Movement

The moving lines are a small WebGL shader in `src/lib/line-field.ts`, and
most other movement is CSS in `src/app/globals.css`. It all stops for visitors who have asked their device
for reduced motion. The bright colour used on green is `--glow` in `globals.css`.

## The pictures on GitHub

The banner above and the ones on [my profile](https://github.com/GreatEpee) are SVGs in `.github/art`. They are drawn
from the same content files and colours as the site, so after changing those, draw them again:

```
python scripts/github-art/make.py path/to/MonaSans.ttf
```

This needs the Python packages `fonttools`, `numpy` and `pillow`, and the free
[Mona Sans](https://github.com/google/fonts/tree/main/ofl/monasans) font file.

## Check it

```
npm test
npm run lint
npm run build
```
