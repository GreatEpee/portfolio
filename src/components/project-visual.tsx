import { CallVisual } from "@/components/visuals/call-visual";
import { ChatVisual } from "@/components/visuals/chat-visual";
import { DemuraVisual } from "@/components/visuals/demura-visual";
import { RoutingVisual } from "@/components/visuals/routing-visual";

const visuals: Record<string, () => React.JSX.Element> = {
  demura: DemuraVisual,
  "agentic-rag": RoutingVisual,
  "roman-urdu-translator": ChatVisual,
  "voice-intake": CallVisual,
};

export function ProjectVisual({ slug }: { slug: string }) {
  const Visual = visuals[slug];
  return Visual ? <Visual /> : null;
}
