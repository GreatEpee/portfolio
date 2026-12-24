import { PhraseCard } from "@/components/phrase-card";
import { SiteHeader } from "@/components/site-header";
import { phrases } from "@/content/phrases";
import { site } from "@/content/site";

export function Hero() {
  return (
    <div className="bg-band text-band-ink">
      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-24">
        <SiteHeader />
        <div className="mt-16 grid items-end gap-x-16 gap-y-14 sm:mt-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[1.02] tracking-tight">
              {site.headline}
            </h1>
            {site.intro.map((paragraph) => (
              <p key={paragraph} className="mt-6 max-w-[56ch] text-lg text-band-muted">
                {paragraph}
              </p>
            ))}
            <a
              href={site.resume}
              className="mt-8 inline-block rounded-md bg-marigold px-5 py-2.5 font-bold text-band hover:bg-band-ink"
            >
              Resume (PDF)
            </a>
          </div>
          <PhraseCard phrases={phrases} />
        </div>
      </div>
    </div>
  );
}
