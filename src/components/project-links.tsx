import type { ProjectLink } from "@/content/projects";

export function ProjectLinks({
  links,
  note,
}: {
  links: readonly ProjectLink[];
  note?: string;
}) {
  return (
    <div>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="inline-block py-1 font-medium text-accent underline underline-offset-4 hover:decoration-2"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      {note ? <p className="mt-1 text-sm text-muted">{note}</p> : null}
    </div>
  );
}
