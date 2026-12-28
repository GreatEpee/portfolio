import { experience } from "@/content/experience";

export function ExperienceList() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="pt-28 sm:pt-40">
      <h2 id="experience-title" className="stretch-in section-title">
        Experience
      </h2>
      <ol className="relative mt-12 pl-8 sm:pl-14">
        <li aria-hidden="true" className="timeline-track" />
        {experience.map((job) => (
          <li
            key={job.company}
            className="job reveal relative grid gap-x-16 gap-y-3 py-9 md:grid-cols-[18rem_minmax(0,1fr)]"
          >
            <div>
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{job.company}</h3>
              <p className="mt-1">{job.role}</p>
              <p className="text-muted">{job.dates}</p>
            </div>
            <ul className="max-w-[60ch] space-y-2 text-lg">
              {job.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
