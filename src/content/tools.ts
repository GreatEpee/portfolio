// Every pairing here can be checked in the project's own code or in the experience list.
export type Place = { id: string; label: string; href?: string };
export type Tool = { name: string; usedIn: string[] };

export const places: Place[] = [
  { id: "agentic-rag", label: "Agentic RAG", href: "/work/agentic-rag" },
  { id: "roman-urdu-translator", label: "Urdu translator", href: "/work/roman-urdu-translator" },
  { id: "voice-intake", label: "Voice agent", href: "/work/voice-intake" },
  { id: "emotion", label: "Emotion model" },
  { id: "demura", label: "Demura", href: "/work/demura" },
  { id: "allure", label: "Allure Digital" },
  { id: "muhaimin", label: "Muhaimin Tech" },
];

export const tools: Tool[] = [
  { name: "LangGraph", usedIn: ["agentic-rag"] },
  { name: "Pinecone", usedIn: ["agentic-rag"] },
  { name: "Docker", usedIn: ["agentic-rag", "emotion"] },
  { name: "GPT-OSS on Groq", usedIn: ["agentic-rag", "roman-urdu-translator"] },
  { name: "Hugging Face", usedIn: ["agentic-rag", "roman-urdu-translator", "emotion"] },
  { name: "Streamlit", usedIn: ["agentic-rag", "emotion"] },
  { name: "sacreBLEU", usedIn: ["roman-urdu-translator"] },
  { name: "Vapi", usedIn: ["voice-intake"] },
  { name: "FastAPI", usedIn: ["voice-intake"] },
  { name: "SQLite", usedIn: ["voice-intake"] },
  { name: "PyTorch", usedIn: ["emotion"] },
  { name: "DistilBERT", usedIn: ["emotion"] },
  { name: "Flask", usedIn: ["demura"] },
  { name: "FASHN-VTON", usedIn: ["demura"] },
  { name: "Next.js", usedIn: ["allure"] },
  { name: "React", usedIn: ["allure", "muhaimin"] },
  { name: "Spring Boot", usedIn: ["muhaimin"] },
  { name: "MySQL", usedIn: ["muhaimin"] },
];
