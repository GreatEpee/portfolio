import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import { ProjectLinks } from "@/components/project-links";
import { ProjectVisual } from "@/components/project-visual";
import type { Project } from "@/content/projects";

/** One project as a full-colour scene. On large screens the scenes stack as you scroll. */
export function ProjectFeature({ project, index }: { project: Project; index: number }) {
  return (
    <ViewTransition name={`scene-${project.slug}`} share="grow" default="none">
      <article
        data-scene={project.slug}
        style={{ "--index": index } as CSSProperties}
        className="scene-card relative mt-6 rounded-[2rem] bg-ground px-5 py-12 sm:px-10 lg:px-16 lg:py-14"
      >
        <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <div>
            <ViewTransition name={`title-${project.slug}`} share="travel" default="none">
              <h3 className="reveal w-fit text-[clamp(2.5rem,6.2vw,5.25rem)] font-extrabold leading-[0.98] tracking-tight">
                {project.name}
              </h3>
            </ViewTransition>
            <p className="reveal mt-6 max-w-[36ch] text-xl leading-snug sm:text-2xl">{project.summary}</p>
            <p className="reveal mt-5 max-w-[48ch] text-muted">
              {project.context}. {project.stack.join(", ")}.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link
                href={`/work/${project.slug}`}
                className="sweep inline-block rounded-full bg-ink px-6 py-3 font-bold text-ground"
              >
                How it works
                <span className="sr-only">: {project.name}</span>
              </Link>
              <ProjectLinks links={project.links} />
            </div>
            {project.note ? <p className="mt-4 text-sm text-muted">{project.note}</p> : null}
          </div>
          <ProjectVisual slug={project.slug} />
        </div>
      </article>
    </ViewTransition>
  );
}
