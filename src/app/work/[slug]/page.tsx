import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { ProjectLinks } from "@/components/project-links";
import { ProjectVisual } from "@/components/project-visual";
import { SiteHeader } from "@/components/site-header";
import { projects } from "@/content/projects";
import { getNextProject, getProject } from "@/lib/projects";

// Build every project page ahead of time, so unknown addresses return a real 404.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project ? { title: project.name, description: project.summary } : {};
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const next = getNextProject(project.slug);

  return (
    <>
      <ViewTransition name={`scene-${project.slug}`} share="grow" default="none">
        <div data-scene={project.slug} className="bg-ground">
          <div className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 sm:pb-20">
            <SiteHeader />
            <div className="mt-14 grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
              <div>
                <ViewTransition name={`title-${project.slug}`} share="travel" default="none">
                  <h1 className="w-fit text-[clamp(2.75rem,8vw,6.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
                    {project.name}
                  </h1>
                </ViewTransition>
                <p className="mt-6 max-w-[40ch] text-xl leading-snug sm:text-2xl">{project.summary}</p>
              </div>
              <ProjectVisual slug={project.slug} />
            </div>
          </div>
        </div>
      </ViewTransition>
      <main
        id="main"
        className="mx-auto grid max-w-7xl gap-x-16 gap-y-12 px-5 pt-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <article className="max-w-[62ch] space-y-14 text-lg">
          {project.sections.map((section) => (
            <section key={section.heading} className="reveal">
              <h2 className="text-3xl font-bold tracking-tight">{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mt-4">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
        <aside className="space-y-8">
          <dl className="space-y-4">
            <div>
              <dt className="text-sm text-muted">Context</dt>
              <dd>
                {project.context}, {project.year}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Built with</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
          </dl>
          <ProjectLinks links={project.links} note={project.note} />
        </aside>
        <p className="border-t border-line pt-8 text-xl lg:col-span-2">
          Next project:{" "}
          <Link
            href={`/work/${next.slug}`}
            className="font-bold text-accent underline underline-offset-4"
          >
            {next.name}
          </Link>
        </p>
      </main>
    </>
  );
}
