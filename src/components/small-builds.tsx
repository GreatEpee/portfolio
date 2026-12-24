import Image, { type StaticImageData } from "next/image";
import { ProjectLinks } from "@/components/project-links";
import { smallBuilds } from "@/content/projects";
import clientOnboarding from "@/images/client-onboarding.png";
import fileOrganizer from "@/images/file-organizer.png";

const screenshots: Record<string, { src: StaticImageData; alt: string }> = {
  "Client onboarding generator": {
    src: clientOnboarding,
    alt: "The generator's preview tab, showing a welcome pack for a sample dental clinic",
  },
  "File organizer": {
    src: fileOrganizer,
    alt: "A folder report with counts of duplicates, oversized and badly named files",
  },
};

export function SmallBuilds() {
  return (
    <section aria-labelledby="small-builds-title" className="pt-24">
      <h2 id="small-builds-title" className="text-3xl font-bold tracking-tight">
        Smaller builds
      </h2>
      <ul className="mt-8 grid gap-x-16 gap-y-12 sm:grid-cols-2">
        {smallBuilds.map((build) => {
          const screenshot = screenshots[build.name];
          return (
            <li key={build.name}>
              {screenshot ? (
                <Image
                  src={screenshot.src}
                  alt={screenshot.alt}
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="mb-5 aspect-video w-full rounded-lg border border-line object-cover object-top"
                />
              ) : null}
              <h3 className="text-xl font-bold">{build.name}</h3>
              <p className="mt-2 max-w-[48ch]">{build.summary}</p>
              <div className="mt-2">
                <ProjectLinks links={build.links} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
