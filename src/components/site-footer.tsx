import { JaaliBackdrop } from "@/components/jaali-backdrop";
import { profileLinks, site } from "@/content/site";

const links = [...profileLinks, { label: "Resume (PDF)", href: site.resume }];

export function SiteFooter() {
  return (
    <footer id="contact" className="relative isolate mt-32 overflow-hidden bg-band text-band-ink">
      <JaaliBackdrop className="footer-lattice" />
      <div className="mx-auto flex max-w-7xl flex-col justify-end px-5 pb-16 pt-28 sm:px-8 sm:pt-44">
        <h2 className="text-[clamp(3rem,10vw,8.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
          Contact
        </h2>
        <a
          href={`mailto:${site.email}`}
          className="mt-8 w-fit max-w-full text-[clamp(1.125rem,4.6vw,3.25rem)] font-bold tracking-tight text-marigold underline decoration-2 underline-offset-[0.2em] hover:decoration-4"
        >
          {site.email}
        </a>
        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-2">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="nav-link inline-block py-1 text-lg">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
