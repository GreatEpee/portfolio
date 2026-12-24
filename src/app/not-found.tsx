import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <div className="bg-band text-band-ink">
      <div className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <SiteHeader />
        <main id="main" className="mt-20">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            There&apos;s no page here
          </h1>
          <p className="mt-5 text-xl text-band-muted">
            The link may be old.{" "}
            <Link href="/" className="text-marigold underline underline-offset-4">
              Go to the home page
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
