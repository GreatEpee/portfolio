// Sentences and reference translations copied from the translator's own test set:
// github.com/GreatEpee/roman-urdu-translator/blob/main/evaluate_translator.py
//
// Each sentence is split into chunks. Chunks with the same link mean the same thing,
// so the page can move each Urdu chunk to where its meaning lands in English.
export type Token = { text: string; link?: string };
export type Phrase = { id: string; urdu: Token[]; english: Token[] };

export const phrases: Phrase[] = [
  {
    id: "jugaad",
    urdu: [
      { text: "Chalo", link: "lets" },
      { text: "koi", link: "a" },
      { text: "jugaad", link: "workaround" },
      { text: "lagate hain", link: "do" },
      { text: "is", link: "this" },
      { text: "masle", link: "problem" },
      { text: "ka.", link: "for" },
    ],
    english: [
      { text: "Let's", link: "lets" },
      { text: "figure out", link: "do" },
      { text: "a", link: "a" },
      { text: "workaround", link: "workaround" },
      { text: "for", link: "for" },
      { text: "this", link: "this" },
      { text: "problem.", link: "problem" },
    ],
  },
  {
    id: "requirements",
    urdu: [
      { text: "Client", link: "client" },
      { text: "ne" },
      { text: "requirements", link: "requirements" },
      { text: "change kar di hain", link: "changed" },
      { text: "last", link: "last" },
      { text: "moment", link: "moment" },
      { text: "pe.", link: "at" },
    ],
    english: [
      { text: "The" },
      { text: "client", link: "client" },
      { text: "changed", link: "changed" },
      { text: "the requirements", link: "requirements" },
      { text: "at the", link: "at" },
      { text: "last", link: "last" },
      { text: "moment.", link: "moment" },
    ],
  },
  {
    id: "accuracy",
    urdu: [
      { text: "Model ki", link: "model" },
      { text: "accuracy", link: "accuracy" },
      { text: "drop ho gayi hai", link: "dropped" },
      { text: "naye", link: "new" },
      { text: "data", link: "data" },
      { text: "pe.", link: "on" },
    ],
    english: [
      { text: "The model's", link: "model" },
      { text: "accuracy", link: "accuracy" },
      { text: "has dropped", link: "dropped" },
      { text: "on the", link: "on" },
      { text: "new", link: "new" },
      { text: "data.", link: "data" },
    ],
  },
  {
    id: "brick-wall",
    urdu: [
      { text: "Yara" },
      { text: "usko", link: "him" },
      { text: "samjhana", link: "explaining" },
      { text: "deewar se", link: "wall" },
      { text: "sar", link: "head" },
      { text: "phorne", link: "banging" },
      { text: "wali baat", link: "like" },
      { text: "hai.", link: "is" },
    ],
    english: [
      { text: "Explaining", link: "explaining" },
      { text: "it to him", link: "him" },
      { text: "is", link: "is" },
      { text: "like", link: "like" },
      { text: "banging", link: "banging" },
      { text: "your head", link: "head" },
      { text: "against a brick wall.", link: "wall" },
    ],
  },
  {
    id: "deadline",
    urdu: [
      { text: "Is", link: "this" },
      { text: "feature ko", link: "feature" },
      { text: "jaldi", link: "quickly" },
      { text: "push karo,", link: "push" },
      { text: "deadline", link: "deadline" },
      { text: "kal ki", link: "tomorrow" },
      { text: "hai.", link: "is" },
    ],
    english: [
      { text: "Push", link: "push" },
      { text: "this", link: "this" },
      { text: "feature", link: "feature" },
      { text: "quickly,", link: "quickly" },
      { text: "the deadline", link: "deadline" },
      { text: "is", link: "is" },
      { text: "tomorrow.", link: "tomorrow" },
    ],
  },
];

export function toText(tokens: Token[]): string {
  return tokens.map((token) => token.text).join(" ");
}
