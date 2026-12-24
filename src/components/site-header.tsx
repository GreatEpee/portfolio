import Link from "next/link";
import { navLinks, site } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pt-6">
      <Link href="/" className="py-2 text-lg font-bold">
        {site.name}
      </Link>
      <nav aria-label="Main">
        <ul className="flex gap-6">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-block py-2 text-band-muted hover:text-band-ink"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
