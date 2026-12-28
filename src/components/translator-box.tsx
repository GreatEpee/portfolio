"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_LENGTH, translate, wakeUp, type Answer } from "@/lib/translator";

type State = Answer | { kind: "idle" } | { kind: "working" } | { kind: "waking" };

const messages = {
  idle: "Tap a message to translate it, or type your own. Yours goes to my demo on Hugging Face, which runs the model on Groq.",
  working: "Translating",
  waking: "Still working. If the demo was asleep, waking it takes about 20 seconds.",
  "not-urdu": "I can't find any Urdu in that. Try something like \"Kal office mein milte hain\".",
  unavailable: "The demo isn't answering right now. Try again in a minute.",
};

/** Lets a visitor send their own sentence to the real translator. */
export function TranslatorBox() {
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const request = useRef<AbortController | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const busy = state.kind === "working" || state.kind === "waking";

  useEffect(() => () => request.current?.abort(), []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const sentence = text.trim();
    if (busy) return;
    if (!sentence) {
      field.current?.focus();
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setState({ kind: "working" });
    const slow = setTimeout(() => setState({ kind: "waking" }), 6000);
    const answer = await translate(sentence, controller.signal);
    clearTimeout(slow);
    if (!controller.signal.aborted) setState(answer);
  }

  return (
    <div className="mt-6">
      <form onSubmit={submit} className="flex gap-2 rounded-full bg-surface p-1.5 focus-within:ring-3 focus-within:ring-ink">
        <label className="min-w-0 grow">
          <span className="sr-only">Your sentence in Roman Urdu</span>
          <input
            ref={field}
            value={text}
            maxLength={MAX_LENGTH}
            onFocus={wakeUp}
            onChange={(event) => setText(event.target.value)}
            placeholder="Type in Roman Urdu"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="send"
            className="w-full rounded-full bg-transparent px-3 py-2.5 text-base placeholder:text-muted focus:outline-none sm:px-4 sm:text-lg"
          />
        </label>
        <button
          type="submit"
          aria-disabled={busy}
          className="sweep shrink-0 cursor-pointer rounded-full bg-ink px-4 py-2.5 font-bold sm:px-5 text-ground aria-disabled:cursor-default aria-disabled:opacity-60"
        >
          Translate
        </button>
      </form>
      <div aria-live="polite" className="mt-4 min-h-[5.5rem]">
        {state.kind === "translated" ? (
          <p className="pop w-fit rounded-3xl rounded-tl-md bg-ink px-5 py-4 text-lg font-medium leading-snug text-ground sm:text-xl">
            {state.text}
          </p>
        ) : (
          <p className={state.kind === "idle" ? "text-sm text-muted" : "text-lg"}>
            {messages[state.kind]}
            {state.kind === "working" ? (
              <span aria-hidden="true" className="dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            ) : null}
          </p>
        )}
      </div>
    </div>
  );
}
