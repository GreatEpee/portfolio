import { profileLinks, site } from "@/content/site";

const links = [...profileLinks, { label: "Resume (PDF)", href: site.resume }];

export function SiteFooter() {
  return (
    <footer id="contact" className="mt-28 bg-band text-band-ink">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="text-3xl font-bold tracking-tight">Contact</h2>
        <a
          href={`mailto:${site.email}`}
          className="mt-6 inline-block text-[clamp(1.125rem,4.5vw,2.5rem)] font-medium text-marigold underline decoration-1 underline-offset-8 hover:decoration-2"
        >
          {site.email}
        </a>
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="inline-block py-1 text-band-muted underline underline-offset-4 hover:text-band-ink"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
