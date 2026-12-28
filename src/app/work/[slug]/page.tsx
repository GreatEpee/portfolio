import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { NextProject } from "@/components/next-project";
import { ProjectLinks } from "@/components/project-links";
import { ProjectVisual } from "@/components/project-visual";
import { ChangeFigure, CodeFigure, ScoreFigure } from "@/components/section-extras";
import { SiteHeader } from "@/components/site-header";
import { StretchText } from "@/components/stretch-text";
import { projects } from "@/content/projects";
import { getNextProject, getProject } from "@/lib/projects";

const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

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
                  <h1 className="display w-fit text-[clamp(2.5rem,6.4vw,5.5rem)]">
                    <StretchText text={project.name} />
                  </h1>
                </ViewTransition>
                <p className="mt-6 max-w-[40ch] text-xl leading-snug sm:text-2xl">{project.summary}</p>
              </div>
              <ProjectVisual slug={project.slug} />
            </div>
          </div>
        </div>
      </ViewTransition>
      <main id="main" className={`${geistMono.variable} mx-auto max-w-7xl px-5 sm:px-8`}>
        <dl className="grid gap-x-16 gap-y-6 border-b border-line py-10 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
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
          <div>
            <dt className="text-sm text-muted">Links</dt>
            <dd className="max-w-[34ch]">
              <ProjectLinks links={project.links} note={project.note} />
            </dd>
          </div>
        </dl>
        {project.sections.map((section) => (
          <section
            key={section.heading}
            className="grid gap-x-16 gap-y-4 pt-16 sm:pt-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]"
          >
            <h2 className="case-heading text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {section.heading}
            </h2>
            <div>
              <div className="max-w-[62ch] space-y-5 text-lg sm:text-xl sm:leading-relaxed">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="reveal">
                    {paragraph}
                  </p>
                ))}
              </div>
              {section.change ? <ChangeFigure change={section.change} /> : null}
              {section.code ? <CodeFigure excerpt={section.code} /> : null}
              {section.scores ? <ScoreFigure scores={section.scores} /> : null}
            </div>
          </section>
        ))}
        <div className="-mx-2 mt-24 sm:mt-32">
          <NextProject project={next} />
        </div>
      </main>
    </>
  );
}
