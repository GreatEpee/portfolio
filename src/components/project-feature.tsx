import Link from "next/link";
import { ProjectLinks } from "@/components/project-links";
import { ProjectVisual } from "@/components/project-visual";
import type { Project } from "@/content/projects";

export function ProjectFeature({ project }: { project: Project }) {
  return (
    <article className="mt-10 grid items-center gap-x-16 gap-y-8 border-t border-line pt-10 md:grid-cols-2">
      <div>
        <h3 className="text-3xl font-bold tracking-tight sm:text-4xl">
          <Link href={`/work/${project.slug}`} className="hover:text-accent">
            {project.name}
          </Link>
        </h3>
        <p className="mt-4 max-w-[48ch] text-lg">{project.summary}</p>
        <p className="mt-4 max-w-[48ch] text-muted">
          {project.context}. {project.stack.join(", ")}.
        </p>
        <Link
          href={`/work/${project.slug}`}
          className="mt-6 inline-block rounded-md bg-ink px-4 py-2 font-medium text-ground hover:bg-accent"
        >
          How it works
          <span className="sr-only">: {project.name}</span>
        </Link>
        <div className="mt-4">
          <ProjectLinks links={project.links} note={project.note} />
        </div>
      </div>
      <ProjectVisual slug={project.slug} />
    </article>
  );
}
