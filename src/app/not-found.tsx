import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <div className="-mb-32 bg-band text-band-ink">
      <div className="mx-auto max-w-7xl px-5 pb-40 sm:px-8">
        <SiteHeader />
        <main id="main" className="mt-20">
          <h1 className="text-[clamp(3rem,9vw,7.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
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
