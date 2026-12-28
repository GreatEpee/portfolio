import { ToolMap } from "@/components/tool-map";

export function ToolsSection() {
  return (
    <section
      id="tools"
      aria-labelledby="tools-title"
      className="mt-28 overflow-hidden bg-band text-band-ink sm:mt-40"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <h2 id="tools-title" className="stretch-in section-title">
            Tools
          </h2>
          <p className="mt-6 max-w-[34ch] text-xl leading-snug text-band-muted">
            Pick a tool to see where I&apos;ve used it, or a project to see what it&apos;s built with.
          </p>
        </div>
        <ToolMap />
      </div>
    </section>
  );
}
