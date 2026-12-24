// Results copied from the live demo on 25 December 2026.
const results = [
  { text: "I am so glad I came here!", emotion: "Joy", confidence: 1.0, color: "#f5b83d" },
  { text: "This is the worst day of my life.", emotion: "Sadness", confidence: 0.97, color: "#7fb0ea" },
  { text: "Omg, I'm so afraid of my sir!", emotion: "Fear", confidence: 1.0, color: "#c79be8" },
];

export function EmotionVisual() {
  return (
    <ul className="flex h-full flex-col justify-center gap-[5%] bg-band p-[6%] text-band-ink">
      {results.map((result) => (
        <li key={result.text}>
          <p className="flex items-baseline justify-between gap-3 leading-tight">
            <span className="text-sm sm:text-base">{result.text}</span>
            <span className="font-bold" style={{ color: result.color }}>
              {result.emotion}
            </span>
          </p>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/15">
            <div className="fill-bar h-full rounded-full" style={{ width: `${result.confidence * 100}%`, background: result.color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
