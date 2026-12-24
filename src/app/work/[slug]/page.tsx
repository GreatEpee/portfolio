import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
      <div className="bg-band text-band-ink">
        <div className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 sm:pb-20">
          <SiteHeader />
          <h1 className="mt-14 text-4xl font-bold tracking-tight sm:text-6xl">
            {project.name}
          </h1>
          <p className="mt-5 max-w-[52ch] text-xl leading-snug text-band-muted">
            {project.summary}
          </p>
        </div>
      </div>
      <main
        id="main"
        className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 px-5 pt-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <article className="max-w-[65ch] space-y-12">
          {project.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-2xl font-bold tracking-tight">{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mt-4">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
        <aside className="space-y-8">
          <ProjectVisual slug={project.slug} />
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
        <p className="border-t border-line pt-8 lg:col-span-2">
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
