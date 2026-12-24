// Sentences and reference translations copied from the translator's own test set:
// github.com/GreatEpee/roman-urdu-translator/blob/main/evaluate_translator.py
export type Phrase = { romanUrdu: string; english: string };

export const phrases: Phrase[] = [
  {
    romanUrdu: "Chalo koi jugaad lagate hain is masle ka.",
    english: "Let's figure out a workaround for this problem.",
  },
  {
    romanUrdu: "Client ne requirements change kar di hain last moment pe.",
    english: "The client changed the requirements at the last moment.",
  },
  {
    romanUrdu: "Model ki accuracy drop ho gayi hai naye data pe.",
    english: "The model's accuracy has dropped on the new data.",
  },
  {
    romanUrdu: "Yara usko samjhana deewar se sar phorne wali baat hai.",
    english:
      "Explaining it to him is like banging your head against a brick wall.",
  },
  {
    romanUrdu: "Is feature ko jaldi push karo, deadline kal ki hai.",
    english: "Push this feature quickly, the deadline is tomorrow.",
  },
];
