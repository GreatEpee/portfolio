import type { Change, CodeExcerpt, Score } from "@/content/projects";

/** Long lines wrap on small screens. This keeps the wrapped part indented under its own line. */
function hangingIndent(line: string) {
  const indent = `${line.length - line.trimStart().length + 2}ch`;
  return { paddingLeft: indent, textIndent: `-${indent}` };
}

/** A few real lines from the project, with the ones that matter picked out. */
export function CodeFigure({ excerpt }: { excerpt: CodeExcerpt }) {
  return (
    <figure className="reveal mt-8 overflow-hidden rounded-2xl bg-band text-band-muted">
      <pre className="overflow-x-auto px-5 py-6 text-[0.9rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] sm:px-7">
        <code className="font-mono">
          {excerpt.code.split("\n").map((line, index) => (
            <span
              key={index}
              style={hangingIndent(line)}
              className={`block ${excerpt.focus.includes(index + 1) ? "text-glow" : ""}`}
            >
              {line || " "}
            </span>
          ))}
        </code>
      </pre>
      <figcaption className="border-t border-band-muted/25 px-5 py-3 text-sm sm:px-7">
        <a href={excerpt.href} className="underline underline-offset-4 hover:text-band-ink">
          {excerpt.file}
        </a>
      </figcaption>
    </figure>
  );
}

export function ChangeFigure({ change }: { change: Change }) {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      {[change.before, change.after].map((side, index) => (
        <figure
          key={side.label}
          className={`reveal flex flex-col rounded-2xl p-6 ${index === 0 ? "border border-line" : "bg-band text-band-ink"}`}
        >
          <figcaption className={`text-sm ${index === 0 ? "text-muted" : "text-band-muted"}`}>{side.label}</figcaption>
          <blockquote className="mt-3 grow leading-relaxed">{side.text}</blockquote>
          <p className={`mt-6 text-2xl font-bold tracking-tight ${index === 0 ? "" : "text-glow"}`}>{side.result}</p>
        </figure>
      ))}
    </div>
  );
}

export function ScoreFigure({ scores }: { scores: Score[] }) {
  return (
    <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {scores.map((score) => (
        <div key={score.name} className="reveal border-t border-line pt-4">
          <dt>{score.name}</dt>
          <dd className="mt-2 flex items-baseline gap-4 tracking-tight">
            <span className="narrow text-3xl text-muted">
              <span className="sr-only">Before: </span>
              {score.before}
            </span>
            <span className="grow-wide text-5xl font-extrabold text-accent sm:text-6xl">
              <span className="sr-only">Now: </span>
              {score.after}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
