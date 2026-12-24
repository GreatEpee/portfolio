import Image from "next/image";
import { phrases } from "@/content/phrases";
import demuraResult from "@/images/demura-result.jpg";

const routes = [
  { question: "What is the policy on vacations?", tool: "Handbook" },
  { question: "What is a cabal?", tool: "Handbook" },
  { question: "What's the weather in Lahore?", tool: "Web search" },
];

const callSteps = [
  "Caller gives their details in any order",
  "Agent checks the phone number for an existing record",
  "Agent reads everything back",
  "Caller says yes",
  "Record is saved",
];

function DemuraVisual() {
  return (
    <figure className="mx-auto w-full max-w-72">
      <Image
        src={demuraResult}
        alt="Try-on result from the app: a man on wooden steps in a white printed T-shirt and dark trousers"
        sizes="18rem"
        className="w-full rounded-lg"
      />
      <figcaption className="mt-3 text-sm text-muted">
        A try-on result from the app
      </figcaption>
    </figure>
  );
}

function RoutingVisual() {
  return (
    <table className="w-full text-left">
      <caption className="mb-3 text-left text-sm text-muted">
        Where the agent is meant to look
      </caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Question</th>
          <th scope="col">Source</th>
        </tr>
      </thead>
      <tbody>
        {routes.map((route) => (
          <tr key={route.question} className="border-t border-line align-top">
            <td className="py-4 pr-4">{route.question}</td>
            <td className="whitespace-nowrap py-4 text-right font-bold text-accent">{route.tool}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PhraseListVisual() {
  return (
    <dl className="space-y-6">
      {phrases.slice(1, 4).map((phrase) => (
        <div key={phrase.romanUrdu}>
          <dt lang="ur-Latn" className="text-xl font-bold leading-snug text-accent">
            {phrase.romanUrdu}
          </dt>
          <dd className="mt-1 text-muted">{phrase.english}</dd>
        </div>
      ))}
    </dl>
  );
}

function CallFlowVisual() {
  return (
    <ol className="space-y-3">
      {callSteps.map((step, index) => (
        <li key={step} className="flex gap-4 rounded-lg bg-surface px-4 py-3">
          <span aria-hidden="true" className="font-bold tabular-nums text-accent">
            {index + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  );
}

const visuals: Record<string, () => React.JSX.Element> = {
  demura: DemuraVisual,
  "agentic-rag": RoutingVisual,
  "roman-urdu-translator": PhraseListVisual,
  "voice-intake": CallFlowVisual,
};

export function ProjectVisual({ slug }: { slug: string }) {
  const Visual = visuals[slug];
  return Visual ? <Visual /> : null;
}
