// Talks to the Roman Urdu translator running on Hugging Face Spaces.
// Gradio answers in two steps: send the text, get an ID, then read the result by ID.
const ENDPOINT =
  "https://ugabooga-roman-urdu-translator.hf.space/gradio_api/call/roman_urdu_to_english";

export const MAX_LENGTH = 200;

/** A sleeping demo needs about 20 seconds to wake. After this long, give up. */
const PATIENCE = 60_000;
const RETRY_AFTER = 4_000;

export type Answer =
  | { kind: "translated"; text: string }
  | { kind: "not-urdu" }
  | { kind: "unavailable" };

/** Reads the text out of Gradio's event stream. Null means it did not finish properly. */
export function readEvents(stream: string): string | null {
  const match = stream.match(/event: complete\r?\ndata: (.*)/);
  if (!match) return null;
  try {
    const [text] = JSON.parse(match[1]);
    return typeof text === "string" ? text : null;
  } catch {
    return null;
  }
}

/** Turns the demo's own messages into something the page can explain. */
export function toAnswer(text: string | null): Answer {
  const reply = text?.trim();
  if (!reply || /^(critical )?error:|isn't available right now/i.test(reply)) {
    return { kind: "unavailable" };
  }
  if (/^please provide a roman urdu sentence/i.test(reply)) return { kind: "not-urdu" };
  return { kind: "translated", text: reply };
}

function pause(time: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, time);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });
}

async function startJob(text: string, signal: AbortSignal): Promise<string | null> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ data: [text] }),
    signal,
  });
  if (!response.ok) return null;
  const { event_id: id } = await response.json();
  return typeof id === "string" ? id : null;
}

/** Translates one sentence. Keeps trying while the demo wakes up, but never sends a job twice. */
export async function translate(text: string, cancel: AbortSignal): Promise<Answer> {
  const signal = AbortSignal.any([cancel, AbortSignal.timeout(PATIENCE)]);
  while (!signal.aborted) {
    // While the demo sleeps this fails or returns a web page. Both mean "try again soon".
    const id = await startJob(text, signal).catch(() => null);
    if (id) {
      const stream = await fetch(`${ENDPOINT}/${id}`, { signal })
        .then((response) => response.text())
        .catch(() => "");
      return toAnswer(readEvents(stream));
    }
    await pause(RETRY_AFTER, signal);
  }
  return { kind: "unavailable" };
}

let woken = false;

/** Nudges the demo awake as soon as someone starts typing, so the answer comes sooner. */
export function wakeUp() {
  if (woken) return;
  woken = true;
  fetch(new URL("/config", ENDPOINT), { mode: "no-cors" }).catch(() => {});
}
