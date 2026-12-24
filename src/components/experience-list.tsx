import { experience } from "@/content/experience";

export function ExperienceList() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="pt-24">
      <h2 id="experience-title" className="text-3xl font-bold tracking-tight">
        Experience
      </h2>
      <ol className="mt-8">
        {experience.map((job) => (
          <li
            key={job.company}
            className="grid gap-x-16 gap-y-3 border-t border-line py-8 md:grid-cols-[16rem_minmax(0,1fr)]"
          >
            <div>
              <h3 className="text-xl font-bold">{job.company}</h3>
              <p>{job.role}</p>
              <p className="text-muted">{job.dates}</p>
            </div>
            <ul className="max-w-[65ch] space-y-2">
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
