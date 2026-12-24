import { ExperienceList } from "@/components/experience-list";
import { Hero } from "@/components/hero";
import { ProjectFeature } from "@/components/project-feature";
import { SmallBuilds } from "@/components/small-builds";
import { projects } from "@/content/projects";

export default function Home() {
  return (
    <>
      <Hero />
      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8">
        <section id="work" aria-labelledby="work-title" className="pt-20 sm:pt-28">
          <h2 id="work-title" className="text-3xl font-bold tracking-tight">
            Work
          </h2>
          {projects.map((project) => (
            <ProjectFeature key={project.slug} project={project} />
          ))}
        </section>
        <SmallBuilds />
        <ExperienceList />
      </main>
    </>
  );
}
