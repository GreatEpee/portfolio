import Link from "next/link";
import { MotionToggle } from "@/components/motion-toggle";
import { navLinks, site } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-center gap-x-8 gap-y-1 pt-6">
      <Link href="/" className="mr-auto py-2 text-lg font-bold">
        {site.name}
      </Link>
      <nav aria-label="Main" className="order-last w-full sm:order-none sm:w-auto">
        <ul className="flex gap-6">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="nav-link inline-block py-2">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <MotionToggle />
    </header>
  );
}
