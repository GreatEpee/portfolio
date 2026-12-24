import { LineBackdrop } from "@/components/line-backdrop";
import { PhraseCard } from "@/components/phrase-card";
import { SiteHeader } from "@/components/site-header";
import { phrases } from "@/content/phrases";
import { site } from "@/content/site";

export function Hero() {
  return (
    <div className="relative isolate overflow-hidden bg-band text-band-ink">
      <LineBackdrop className="hero-lines" />
      <div className="mx-auto flex min-h-dvh max-w-7xl flex-col px-5 pb-12 sm:px-8 sm:pb-16">
        <SiteHeader />
        <h1 className="my-auto max-w-[17ch] py-14 text-[clamp(2.75rem,8vw,7rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
          {site.headline.split(" ").map((word, index) => (
            <span key={index} className="word" style={{ animationDelay: `${120 + index * 70}ms` }}>
              {word}{" "}
            </span>
          ))}
        </h1>
        <div className="grid items-end gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            {site.intro.map((paragraph) => (
              <p key={paragraph} className="mb-4 max-w-[54ch] text-lg text-band-muted">
                {paragraph}
              </p>
            ))}
            <a
              href={site.resume}
              className="sweep mt-3 inline-block rounded-full bg-glow px-6 py-3 font-bold text-band"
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
