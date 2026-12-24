import { LineBackdrop } from "@/components/line-backdrop";
import { MagneticLink } from "@/components/magnetic-link";
import { profileLinks, site } from "@/content/site";

const links = [...profileLinks, { label: "Resume (PDF)", href: site.resume }];

export function SiteFooter() {
  return (
    <footer id="contact" className="relative isolate mt-32 overflow-hidden bg-band text-band-ink">
      <LineBackdrop className="footer-lines" />
      <div className="mx-auto flex max-w-7xl flex-col justify-end px-5 pb-16 pt-28 sm:px-8 sm:pt-44">
        <h2 className="text-[clamp(3rem,10vw,8.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
          Contact
        </h2>
        <div className="mt-10">
          <MagneticLink href={`mailto:${site.email}`}>{site.email}</MagneticLink>
        </div>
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
