// Automatic exercise generator for French fables
// Generates real, pedagogically-valid exercises from NLP analysis

import { analyzeFable, splitSentences, tokenize, isStopWord, capitalize } from "./nlp";

export type GeneratedExercise = {
  type: string;
  title: string;
  instruction: string;
  content: Record<string, unknown>;
  skill: string;
  difficulty: number;
  xpReward: number;
};

// Simple French synonym dictionary for exercise generation
const SYNONYMS: Record<string, string[]> = {
  beau: ["joli", "magnifique", "superbe"],
  grand: ["immense", "vaste", "haut"],
  petit: ["minuscule", "tout petit", "modeste"],
  gros: ["énorme", "gros", "imposant"],
  bon: ["excellent", "délicieux", "gentil"],
  mauvais: ["méchant", "terrible", "mauvais"],
  rapide: ["vite", "prompt", "léger"],
  lent: ["lentement", "doucement"],
  fort: ["puissant", "robuste", "solide"],
  faible: ["fragile", "délicat"],
  content: ["heureux", "joyeux", "ravi"],
  triste: ["malheureux", "chagriné"],
  rusé: ["malin", "astucieux", "habile"],
  sot: ["bête", "naïf", "idiot"],
  fier: ["orgueilleux", "vaniteux"],
  humble: ["modeste", "simple"],
};

const ANTONYMS: Record<string, string> = {
  beau: "laid",
  grand: "petit",
  gros: "maigre",
  bon: "mauvais",
  fort: "faible",
  rapide: "lent",
  content: "triste",
  rusé: "naïf",
  fier: "humble",
  jour: "nuit",
  haut: "bas",
  chaud: "froid",
  riche: "pauvre",
  ami: "ennemi",
  roi: "sujet",
  maître: "valet",
};

// Common French verb conjugations (simplified)
const CONJUGATIONS: Record<string, Record<string, Record<string, string>>> = {
  être: {
    présent: { je: "suis", tu: "es", "il/elle": "est", nous: "sommes", vous: "êtes", "ils/elles": "sont" },
    imparfait: { je: "étais", tu: "étais", "il/elle": "était", nous: "étions", vous: "étiez", "ils/elles": "étaient" },
    futur: { je: "serai", tu: "seras", "il/elle": "sera", nous: "serons", vous: "serez", "ils/elles": "seront" },
  },
  avoir: {
    présent: { je: "ai", tu: "as", "il/elle": "a", nous: "avons", vous: "avez", "ils/elles": "ont" },
    imparfait: { je: "avais", tu: "avais", "il/elle": "avait", nous: "avions", vous: "aviez", "ils/elles": "avaient" },
    futur: { je: "aurai", tu: "auras", "il/elle": "aura", nous: "aurons", vous: "aurez", "ils/elles": "auront" },
  },
  aller: {
    présent: { je: "vais", tu: "vas", "il/elle": "va", nous: "allons", vous: "allez", "ils/elles": "vont" },
    imparfait: { je: "allais", tu: "allais", "il/elle": "allait", nous: "allions", vous: "alliez", "ils/elles": "allaient" },
    futur: { je: "irai", tu: "iras", "il/elle": "ira", nous: "irons", vous: "irez", "ils/elles": "iront" },
  },
  faire: {
    présent: { je: "fais", tu: "fais", "il/elle": "fait", nous: "faisons", vous: "faites", "ils/elles": "font" },
    imparfait: { je: "faisais", tu: "faisais", "il/elle": "faisait", nous: "faisions", vous: "faisiez", "ils/elles": "faisaient" },
    futur: { je: "ferai", tu: "feras", "il/elle": "fera", nous: "ferons", vous: "ferez", "ils/elles": "feront" },
  },
  manger: {
    présent: { je: "mange", tu: "manges", "il/elle": "mange", nous: "mangeons", vous: "mangez", "ils/elles": "mangent" },
    imparfait: { je: "mangeais", tu: "mangeais", "il/elle": "mangeait", nous: "mangions", vous: "mangiez", "ils/elles": "mangeaient" },
    futur: { je: "mangerai", tu: "mangeras", "il/elle": "mangera", nous: "mangerons", vous: "mangerez", "ils/elles": "mangeront" },
  },
  parler: {
    présent: { je: "parle", tu: "parles", "il/elle": "parle", nous: "parlons", vous: "parlez", "ils/elles": "parlent" },
    imparfait: { je: "parlais", tu: "parlais", "il/elle": "parlait", nous: "parlions", vous: "parliez", "ils/elles": "parlaient" },
    futur: { je: "parlerai", tu: "parleras", "il/elle": "parlera", nous: "parlerons", vous: "parlerez", "ils/elles": "parleront" },
  },
  chanter: {
    présent: { je: "chante", tu: "chantes", "il/elle": "chante", nous: "chantons", vous: "chantez", "ils/elles": "chantent" },
    imparfait: { je: "chantais", tu: "chantais", "il/elle": "chantait", nous: "chantions", vous: "chantiez", "ils/elles": "chantaient" },
    futur: { je: "chanterai", tu: "chanteras", "il/elle": "chantera", nous: "chanterons", vous: "chanterez", "ils/elles": "chanteront" },
  },
  voir: {
    présent: { je: "vois", tu: "vois", "il/elle": "voit", nous: "voyons", vous: "voyez", "ils/elles": "voient" },
    imparfait: { je: "voyais", tu: "voyais", "il/elle": "voyait", nous: "voyions", vous: "voyiez", "ils/elles": "voyaient" },
    futur: { je: "verrai", tu: "verras", "il/elle": "verra", nous: "verrons", vous: "verrez", "ils/elles": "verront" },
  },
  venir: {
    présent: { je: "viens", tu: "viens", "il/elle": "vient", nous: "venons", vous: "venez", "ils/elles": "viennent" },
    imparfait: { je: "venais", tu: "venais", "il/elle": "venait", nous: "venions", vous: "veniez", "ils/elles": "venaient" },
    futur: { je: "viendrai", tu: "viendras", "il/elle": "viendra", nous: "viendrons", vous: "viendrez", "ils/elles": "viendront" },
  },
};

// Pick random element from array
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickN<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

// Generate multiple choice questions from sentences
function generateQCM(
  text: string,
  analysis: ReturnType<typeof analyzeFable>,
  level: string
): GeneratedExercise[] {
  const sentences = analysis.sentences.filter((s) => s.length > 20 && s.length < 150);
  const exercises: GeneratedExercise[] = [];
  const subjects = [...analysis.characters, ...analysis.animals].slice(0, 6);
  if (subjects.length < 2 || sentences.length < 2) return [];

  // Question 1: Who is the main character?
  if (analysis.characters.length > 0 || analysis.animals.length > 0) {
    const mainChar = subjects[0];
    const distractors = shuffle(subjects.filter((s) => s !== mainChar)).slice(0, 3);
    // Add a generic fallback if not enough
    while (distractors.length < 3) {
      distractors.push(pick(["Le chat", "Le chien", "L'écureuil", "Le singe"]));
    }
    const choices = shuffle([mainChar, ...distractors.slice(0, 3)]);
    exercises.push({
      type: "qcm",
      title: "Personnage principal",
      instruction: "Qui est le personnage principal de cette fable ?",
      skill: "compréhension",
      difficulty: level === "3" ? 1 : 2,
      xpReward: 15,
      content: {
        question: "Qui est le personnage principal de cette fable ?",
        choices,
        correctIndex: choices.indexOf(mainChar),
        explanation: `Le personnage principal est ${mainChar}, celui dont on parle le plus dans l'histoire.`,
      },
    });
  }

  // Question 2-N: "Que fait X?" based on sentences mentioning characters
  for (const sentence of sentences.slice(0, 4)) {
    const mentionedChar = subjects.find((c) =>
      new RegExp(`\\b${c.toLowerCase()}\\b`, "i").test(sentence)
    );
    if (!mentionedChar) continue;
    const otherSentences = sentences.filter(
      (s) => s !== sentence && !new RegExp(`\\b${mentionedChar.toLowerCase()}\\b`, "i").test(s)
    );
    const distractorSentences = pickN(otherSentences, 3);
    if (distractorSentences.length < 3) continue;
    const choices = shuffle([sentence, ...distractorSentences]);
    exercises.push({
      type: "qcm",
      title: `Que fait ${mentionedChar} ?`,
      instruction: `Quelle phrase décrit une action de ${mentionedChar} ?`,
      skill: "compréhension",
      difficulty: 2,
      xpReward: 15,
      content: {
        question: `Que fait ${mentionedChar} dans la fable ?`,
        choices,
        correctIndex: choices.indexOf(sentence),
        explanation: `La bonne réponse est : "${sentence}"`,
      },
    });
  }

  return exercises.slice(0, 4);
}

// Generate true/false statements
function generateTrueFalse(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>,
  level: string
): GeneratedExercise[] {
  const exercises: GeneratedExercise[] = [];
  const sentences = analysis.sentences.filter((s) => s.length > 15 && s.length < 120);
  const subjects = [...analysis.characters, ...analysis.animals];

  // True statements (verbatim from text)
  for (const s of pickN(sentences, 2)) {
    exercises.push({
      type: "true_false",
      title: "Vrai ou faux ?",
      instruction: "Cette phrase est-elle vraie selon la fable ?",
      skill: "compréhension",
      difficulty: level === "3" ? 1 : 2,
      xpReward: 10,
      content: {
        statement: s,
        correct: true,
        explanation: "Cette phrase est tirée directement de la fable.",
      },
    });
  }

  // False statements: replace subject with another character
  for (const s of pickN(sentences, 2)) {
    const originalSubject = subjects.find((c) =>
      new RegExp(`\\b${c}\\b`, "i").test(s)
    );
    if (!originalSubject) continue;
    const replacement = subjects.find((c) => c !== originalSubject) || "Le chat";
    const falseStatement = s.replace(
      new RegExp(`\\b${originalSubject}\\b`, "i"),
      replacement
    );
    if (falseStatement === s) continue;
    exercises.push({
      type: "true_false",
      title: "Vrai ou faux ?",
      instruction: "Cette phrase est-elle vraie selon la fable ?",
      skill: "compréhension",
      difficulty: 2,
      xpReward: 10,
      content: {
        statement: falseStatement,
        correct: false,
        explanation: `La phrase correcte parle de ${originalSubject}, pas de ${replacement}.`,
      },
    });
  }

  return exercises.slice(0, 4);
}

// Fill-in-the-blank
function generateFillBlank(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>,
  level: string
): GeneratedExercise[] {
  const exercises: GeneratedExercise[] = [];
  const sentences = analysis.sentences.filter(
    (s) => s.length > 30 && s.length < 120
  );
  const pool = [...analysis.nouns, ...analysis.adjectives, ...analysis.verbs].filter(
    (w) => w.length > 3 && !isStopWord(w)
  );

  for (const s of pickN(sentences, 4)) {
    // Find a word from pool that appears in sentence
    const lower = s.toLowerCase();
    const candidates = pool.filter((w) =>
      new RegExp(`\\b${w.toLowerCase()}\\b`, "i").test(lower)
    );
    if (candidates.length === 0) continue;
    const target = pick(candidates);
    const blanked = s.replace(
      new RegExp(`\\b${target}\\b`, "i"),
      "________"
    );
    if (blanked === s) continue;
    // Generate distractors from same pool
    const distractors = pickN(
      pool.filter((w) => w.toLowerCase() !== target.toLowerCase()),
      3
    );
    exercises.push({
      type: "fill_blank",
      title: "Texte à trous",
      instruction: "Choisis le mot qui complète correctement la phrase.",
      skill: "vocabulaire",
      difficulty: level === "3" || level === "4" ? 2 : 3,
      xpReward: 15,
      content: {
        sentence: blanked,
        correctAnswer: target,
        choices: shuffle([target, ...distractors]),
        explanation: `Le mot manquant est "${target}".`,
      },
    });
  }
  return exercises;
}

// Reorder: put sentences in chronological order
function generateReorder(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>
): GeneratedExercise[] {
  const sentences = analysis.sentences.filter(
    (s) => s.length > 20 && s.length < 150
  );
  if (sentences.length < 4) return [];
  const selected = sentences.slice(0, Math.min(5, sentences.length));
  const shuffledItems = shuffle(selected);
  return [
    {
      type: "reorder",
      title: "Ordre chronologique",
      instruction:
        "Remets les phrases dans l'ordre de l'histoire. Glisse-les pour les réorganiser.",
      skill: "chronologie",
      difficulty: 3,
      xpReward: 25,
      content: {
        items: shuffledItems,
        correctOrder: selected,
      },
    },
  ];
}

// Match characters to their actions
function generateMatch(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>
): GeneratedExercise[] {
  const subjects = [...analysis.characters, ...analysis.animals].slice(0, 4);
  if (subjects.length < 2) return [];
  const sentences = analysis.sentences.filter(
    (s) => s.length > 15 && s.length < 100
  );
  const pairs: Array<{ left: string; right: string }> = [];
  for (const sub of subjects) {
    const matching = sentences.find((s) =>
      new RegExp(`\\b${sub.toLowerCase()}\\b`, "i").test(s)
    );
    if (matching) {
      // Truncate long sentences for readability
      const trimmed = matching.length > 80 ? matching.slice(0, 77) + "..." : matching;
      pairs.push({ left: sub, right: trimmed });
    }
  }
  if (pairs.length < 2) return [];
  return [
    {
      type: "match",
      title: "Relier personnages et actions",
      instruction: "Relie chaque personnage à l'action qu'il fait dans la fable.",
      skill: "compréhension",
      difficulty: 2,
      xpReward: 20,
      content: {
        left: pairs.map((p) => p.left),
        right: shuffle(pairs.map((p) => p.right)),
        pairs,
      },
    },
  ];
}

// Scrambled words
function generateScrambled(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>
): GeneratedExercise[] {
  const words = [...analysis.nouns, ...analysis.characters, ...analysis.animals].filter(
    (w) => w.length >= 4 && w.length <= 10
  );
  const selected = pickN(words, Math.min(4, words.length));
  const items = selected.map((word) => {
    const letters = shuffle(word.toLowerCase().split(""));
    return {
      word,
      scrambled: letters.join(""),
      hint: `Commence par la lettre "${word[0].toUpperCase()}"`,
    };
  });
  if (items.length === 0) return [];
  return [
    {
      type: "scrambled",
      title: "Mots mélangés",
      instruction:
        "Remets les lettres dans l'ordre pour retrouver les mots de la fable.",
      skill: "orthographe",
      difficulty: 2,
      xpReward: 15,
      content: { items },
    },
  ];
}

// Grammar: identify word type
function generateGrammar(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>
): GeneratedExercise[] {
  const exercises: GeneratedExercise[] = [];
  // Pick a noun, a verb, an adjective from the fable
  const candidates: Array<{ word: string; type: string }> = [];
  for (const n of pickN(analysis.nouns, 2)) candidates.push({ word: n, type: "nom" });
  for (const v of pickN(analysis.verbs, 2)) candidates.push({ word: v, type: "verbe" });
  for (const a of pickN(analysis.adjectives, 2)) candidates.push({ word: a, type: "adjectif" });

  for (const c of pickN(candidates, 4)) {
    const wrongTypes = ["nom", "verbe", "adjectif", "pronom", "déterminant"].filter(
      (t) => t !== c.type
    );
    exercises.push({
      type: "grammar",
      title: "Nature du mot",
      instruction: `Quelle est la nature du mot "${c.word}" ?`,
      skill: "grammaire",
      difficulty: 2,
      xpReward: 15,
      content: {
        word: c.word,
        correctType: c.type,
        choices: shuffle([c.type, ...pickN(wrongTypes, 2)]),
        explanation: `"${c.word}" est un ${c.type}.`,
      },
    });
  }
  return exercises;
}

// Conjugation exercises
function generateConjugation(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>,
  level: string
): GeneratedExercise[] {
  const exercises: GeneratedExercise[] = [];
  // Find verbs from the fable that we have conjugation tables for
  const lower = analysis.verbs.map((v) => v.toLowerCase());
  const available = Object.keys(CONJUGATIONS).filter(
    (v) => lower.includes(v) || analysis.verbs.some((x) => x.toLowerCase().startsWith(v.slice(0, 3)))
  );
  const verbsToUse = available.length > 0 ? available : ["être", "avoir", "aller"];
  const tenses: Array<"présent" | "imparfait" | "futur"> =
    level === "3" ? ["présent"] : level === "4" ? ["présent", "imparfait"] : ["présent", "imparfait", "futur"];

  for (const verb of pickN(verbsToUse, 2)) {
    const tense = pick(tenses);
    const conj = CONJUGATIONS[verb]?.[tense];
    if (!conj) continue;
    const pronouns = Object.keys(conj);
    const pronoun = pick(pronouns);
    const correct = conj[pronoun];
    const distractors = pickN(
      pronouns.filter((p) => p !== pronoun).map((p) => conj[p]),
      3
    );
    exercises.push({
      type: "conjugation",
      title: `Conjuguer "${verb}"`,
      instruction: `Conjugue le verbe "${verb}" au ${tense}.`,
      skill: "conjugaison",
      difficulty: level === "3" ? 2 : 3,
      xpReward: 20,
      content: {
        verb,
        tense,
        pronoun,
        sentence: `${capitalize(pronoun)} ______`,
        correctAnswer: correct,
        choices: shuffle([correct, ...distractors]),
        explanation: `${capitalize(pronoun)} ${correct} (${verb} au ${tense})`,
      },
    });
  }
  return exercises;
}

// Vocabulary: synonyms and antonyms
function generateVocabulary(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>
): GeneratedExercise[] {
  const exercises: GeneratedExercise[] = [];
  const allWords = [...analysis.adjectives, ...analysis.nouns].map((w) =>
    w.toLowerCase()
  );

  // Synonym exercises
  const synWords = Object.keys(SYNONYMS).filter((w) => allWords.includes(w));
  for (const w of pickN(synWords, 2)) {
    const correctSyn = pick(SYNONYMS[w]);
    const distractors = pickN(
      Object.values(SYNONYMS).flat().filter((x) => x !== correctSyn && x !== w),
      3
    );
    exercises.push({
      type: "vocabulary",
      title: "Synonymes",
      instruction: `Quel est le synonyme de "${w}" ?`,
      skill: "vocabulaire",
      difficulty: 2,
      xpReward: 15,
      content: {
        word: w,
        kind: "synonym",
        correctAnswer: correctSyn,
        choices: shuffle([correctSyn, ...distractors]),
        explanation: `"${correctSyn}" est un synonyme de "${w}".`,
      },
    });
  }

  // Antonym exercises
  const antWords = Object.keys(ANTONYMS).filter((w) => allWords.includes(w));
  for (const w of pickN(antWords, 2)) {
    const correct = ANTONYMS[w];
    const distractors = pickN(
      Object.values(ANTONYMS).filter((x) => x !== correct),
      3
    );
    exercises.push({
      type: "vocabulary",
      title: "Contraires",
      instruction: `Quel est le contraire de "${w}" ?`,
      skill: "vocabulaire",
      difficulty: 2,
      xpReward: 15,
      content: {
        word: w,
        kind: "antonym",
        correctAnswer: correct,
        choices: shuffle([correct, ...distractors]),
        explanation: `Le contraire de "${w}" est "${correct}".`,
      },
    });
  }

  return exercises;
}

// Dictation: pick a sentence, student will write it
function generateDictation(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>
): GeneratedExercise[] {
  const sentence = analysis.sentences.find(
    (s) => s.length > 25 && s.length < 90
  );
  if (!sentence) return [];
  return [
    {
      type: "dictation",
      title: "Dictée",
      instruction:
        "Écoute la phrase puis écris-la exactement. Utilise le bouton 🔊 pour réécouter.",
      skill: "orthographe",
      difficulty: 3,
      xpReward: 25,
      content: {
        sentence,
        hint: sentence
          .split(" ")
          .map((w, i) => (i % 2 === 0 ? w[0] + "..." : "___"))
          .join(" "),
      },
    },
  ];
}

// Morale question
function generateMorale(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>
): GeneratedExercise[] {
  if (!analysis.morale) return [];
  return [
    {
      type: "morale",
      title: "La morale de la fable",
      instruction:
        "Parmi les phrases suivantes, laquelle représente la morale de la fable ?",
      skill: "compréhension",
      difficulty: 3,
      xpReward: 20,
      content: {
        correctMorale: analysis.morale,
        choices: shuffle([
          analysis.morale,
          "Il faut toujours écouter les conseils des autres.",
          "La ruse finit toujours par être punie.",
          "Le plus fort a toujours raison.",
        ]),
        correctIndex: -1, // computed at render time
      },
    },
  ];
}

// Pronunciation exercise
function generatePronunciation(
  _text: string,
  analysis: ReturnType<typeof analyzeFable>
): GeneratedExercise[] {
  const sentence = analysis.sentences.find(
    (s) => s.length > 20 && s.length < 80
  );
  if (!sentence) return [];
  return [
    {
      type: "pronunciation",
      title: "Lecture à voix haute",
      instruction:
        "Clique sur le micro et lis la phrase à voix haute. Le système évaluera ta prononciation.",
      skill: "lecture",
      difficulty: 2,
      xpReward: 20,
      content: { sentence },
    },
  ];
}

// Main generator
export function generateExercisesForFable(
  text: string,
  level: string
): GeneratedExercise[] {
  const analysis = analyzeFable(text);
  const all: GeneratedExercise[] = [];
  all.push(...generateQCM(text, analysis, level));
  all.push(...generateTrueFalse(text, analysis, level));
  all.push(...generateFillBlank(text, analysis, level));
  all.push(...generateReorder(text, analysis));
  all.push(...generateMatch(text, analysis));
  all.push(...generateScrambled(text, analysis));
  all.push(...generateGrammar(text, analysis));
  all.push(...generateConjugation(text, analysis, level));
  all.push(...generateVocabulary(text, analysis));
  all.push(...generateDictation(text, analysis));
  all.push(...generateMorale(text, analysis));
  all.push(...generatePronunciation(text, analysis));
  return all;
}

// Re-export for convenience
export { analyzeFable, splitSentences, tokenize };
