import { ExperienceList } from "@/components/experience-list";
import { Hero } from "@/components/hero";
import { ProjectFeature } from "@/components/project-feature";
import { SmallBuilds } from "@/components/small-builds";
import { ToolsSection } from "@/components/tools-section";
import { projects } from "@/content/projects";

export default function Home() {
  return (
    <>
      <Hero />
      <main id="main">
        <section
          id="work"
          aria-labelledby="work-title"
          className="mx-auto max-w-7xl px-3 pt-24 sm:px-6 sm:pt-32"
        >
          <h2 id="work-title" className="stretch-in section-title px-2">
            Work
          </h2>
          <div className="mt-10">
            {projects.map((project, index) => (
              <ProjectFeature key={project.slug} project={project} index={index} />
            ))}
          </div>
        </section>
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SmallBuilds />
        </div>
        <ToolsSection />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <ExperienceList />
        </div>
      </main>
    </>
  );
}
