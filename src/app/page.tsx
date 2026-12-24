import { ExperienceList } from "@/components/experience-list";
import { Hero } from "@/components/hero";
import { ProjectFeature } from "@/components/project-feature";
import { SmallBuilds } from "@/components/small-builds";
import { projects } from "@/content/projects";

export default function Home() {
  return (
    <>
      <Hero />
      <main id="main" className="mx-auto max-w-7xl px-3 sm:px-6">
        <section id="work" aria-labelledby="work-title" className="pt-24 sm:pt-32">
          <h2 id="work-title" className="reveal section-title px-2">
            Work
          </h2>
          <div className="mt-10">
            {projects.map((project, index) => (
              <ProjectFeature key={project.slug} project={project} index={index} />
            ))}
          </div>
        </section>
        <div className="px-2">
          <SmallBuilds />
          <ExperienceList />
        </div>
      </main>
    </>
  );
}
