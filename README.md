# Rayyan Hussain's portfolio

Built with Next.js, React, TypeScript and Tailwind CSS.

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

A new featured project also needs two things:

- a visual in `src/components/visuals`, listed in `src/components/project-visual.tsx`
- its colours in `src/app/globals.css`, under `[data-scene="your-slug"]`

## Movement

No animation library is used. The lattice is a small WebGL shader in `src/lib/jaali.ts`, and most other
movement is CSS in `src/app/globals.css`. It all stops when a visitor presses pause in the header or has
asked their device for reduced motion.

## Check it

```
npm test
npm run lint
npm run build
```
