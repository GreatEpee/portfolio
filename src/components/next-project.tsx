import Link from "next/link";
import { ViewTransition } from "react";
import type { Project } from "@/content/projects";

/** The way on to the next project, in that project's own colours. */
export function NextProject({ project }: { project: Project }) {
  return (
    <ViewTransition name={`scene-${project.slug}`} share="grow" default="none">
      <Link
        href={`/work/${project.slug}`}
        data-scene={project.slug}
        className="next-project block rounded-[2rem] bg-ground px-6 py-14 sm:px-12 sm:py-20"
      >
        <span className="text-lg text-muted">Next project</span>
        <ViewTransition name={`title-${project.slug}`} share="travel" default="none">
          <span className="next-name mt-3 block w-fit text-[clamp(2.25rem,7vw,6rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
            {project.name}
          </span>
        </ViewTransition>
      </Link>
    </ViewTransition>
  );
}
