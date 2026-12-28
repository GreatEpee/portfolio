import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { ProjectLinks } from "@/components/project-links";
import { EmotionVisual } from "@/components/visuals/emotion-visual";
import { MazeVisual } from "@/components/visuals/maze-visual";
import { smallBuilds } from "@/content/projects";
import clientOnboarding from "@/images/client-onboarding.png";
import fileOrganizer from "@/images/file-organizer.png";

function Screenshot({ src, alt }: { src: StaticImageData; alt: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      sizes="(min-width: 640px) 50vw, 100vw"
      className="zoom h-full w-full object-cover object-top"
    />
  );
}

const visuals: Record<string, ReactNode> = {
  "Client onboarding generator": (
    <Screenshot
      src={clientOnboarding}
      alt="The generator's preview tab, showing a welcome pack for a sample dental clinic"
    />
  ),
  "File organizer": (
    <Screenshot
      src={fileOrganizer}
      alt="A folder report with counts of duplicates, oversized and badly named files"
    />
  ),
  "Emotion classifier": <EmotionVisual />,
  "Maze solver": <MazeVisual />,
};

export function SmallBuilds() {
  return (
    <section aria-labelledby="small-builds-title" className="pt-28 sm:pt-40">
      <h2 id="small-builds-title" className="stretch-in section-title">
        Smaller builds
      </h2>
      <ul className="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2">
        {smallBuilds.map((build) => (
          <li key={build.name} className="build">
            <div className="unfold mb-5 aspect-video overflow-hidden rounded-2xl border border-line">
              {visuals[build.name]}
            </div>
            <h3 className="text-2xl font-bold tracking-tight">{build.name}</h3>
            <p className="mt-2 max-w-[48ch]">{build.summary}</p>
            <div className="mt-2">
              <ProjectLinks links={build.links} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
