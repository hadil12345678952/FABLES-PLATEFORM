// French NLP utilities for extracting linguistic features from fable text
// No external API dependency — pure heuristics + dictionaries.

export const FRENCH_STOP_WORDS = new Set([
  "le","la","les","un","une","des","de","du","au","aux","à","et","ou","mais",
  "donc","or","ni","car","que","qui","quoi","dont","où","en","y","ne","pas",
  "plus","moins","très","trop","peu","beaucoup","bien","mal","aussi","encore",
  "déjà","toujours","jamais","souvent","parfois","ici","là","ce","cet","cette",
  "ces","mon","ma","mes","ton","ta","tes","son","sa","ses","notre","nos",
  "votre","vos","leur","leurs","je","tu","il","elle","nous","vous","ils","elles",
  "me","te","se","lui","leur","on","est","sont","a","ont","être","avoir",
  "dans","sur","sous","avec","sans","pour","par","entre","vers","chez","après",
  "avant","pendant","depuis","durant","lors","alors","puis","ensuite","enfin",
  "si","comme","quand","lorsque","parce","puisque","afin","afin que","tout",
  "toute","tous","toutes","même","autre","autres","tel","telle","chaque",
]);

const VERB_ENDINGS = [
  "er","ir","re","ait","aient","ais","ions","iez","ent","ant","é","ée","és",
  "ées","âmes","âtes","èrent","irent","urent","inrent",
];

const COMMON_ANIMALS = [
  "lion","renard","corbeau","loup","agneau","cigale","fourmi","lièvre","tortue",
  "rat","souris","chat","chien","ours","cerf","biche","lapin","grenouille",
  "bœuf","boeuf","âne","cheval","mouton","chèvre","coq","poule","pigeon",
  "hirondelle","aigle","serpent","héron","grue","geai","paon","écureuil",
  "singe","perroquet","colombe","berger","bergeronnette",
];

const COMMON_CHARACTERS = [
  "maître","monsieur","madame","roi","reine","prince","princesse","berger",
  "bergère","paysan","bûcheron","meunier","vieillard","jeune homme","enfant",
];

// Simple sentence splitter that respects abbreviations
export function splitSentences(text: string): string[] {
  const raw = text.replace(/\s+/g, " ").trim();
  // Split on punctuation followed by space and uppercase
  const parts = raw.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý])/);
  return parts
    .map((s) => s.trim())
    .filter((s) => s.length > 3);
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'\-\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

export function isStopWord(w: string): boolean {
  return FRENCH_STOP_WORDS.has(w.toLowerCase());
}

// Detect verbs by their endings and presence of known infinitives or conjugated forms
const KNOWN_VERBS = new Set([
  "être","avoir","aller","faire","dire","pouvoir","voir","savoir","vouloir",
  "venir","devoir","prendre","trouver","donner","falloir","parler","aimer",
  "penser","croire","regarder","sembler","demander","rester","répondre",
  "entendre","attendre","sortir","partir","dormir","courir","manger","boire",
  "lire","écrire","chanter","danser","jouer","tomber","monter","descendre",
  "ouvrir","fermer","tenir","perdre","recevoir","apercevoir","mettre","naître",
  "mourir","vivre","sentir","servir","suivre","fuir","connaître","paraître",
  "appeler","raconter","crier","rencontrer","attraper","tromper","flatter",
  "laisser","tenir","jurer","promettre","tenir","apprendre","comprendre",
  "était","sont","est","suis","es","sommes","êtes","étaient","fut","furent",
  "sera","seront","serait","seraient","avait","avaient","eut","eurent",
  "aura","auront","aurait","auraient","dit","fit","vit","vint","prit",
  "tenait","tenaient","montra","montrait","jeta","jette","lâcha","lâche",
  "attrapa","attrape","trompe","trompa","flatte","flatta","chantait","chante",
]);

export function isVerb(word: string): boolean {
  const w = word.toLowerCase();
  if (KNOWN_VERBS.has(w)) return true;
  // Heuristic: ends with common conjugation endings AND is >= 4 chars
  if (w.length < 4) return false;
  return VERB_ENDINGS.some((e) => w.endsWith(e));
}

// Detect adjectives by common endings
const ADJ_ENDINGS = ["eux","euse","if","ive","able","ible","al","ale","el","elle","in","ine","ant","ante","ent","ente","i","ie","u","ue","ais","aise","ois","oise"];
export function isAdjective(word: string): boolean {
  const w = word.toLowerCase();
  if (isStopWord(w) || isVerb(w)) return false;
  if (w.length < 4) return false;
  return ADJ_ENDINGS.some((e) => w.endsWith(e));
}

export function isNoun(word: string): boolean {
  const w = word.toLowerCase();
  if (isStopWord(w) || isVerb(w) || w.length < 3) return false;
  // A word is likely a noun if it's not a stop word and not a verb
  // and doesn't end with typical adjective endings strongly
  if (isAdjective(w)) return false;
  return true;
}

// Extract proper nouns / characters: capitalized words (not sentence-initial stop words)
export function extractCharacters(text: string): string[] {
  const found = new Set<string>();
  // Match capitalized words (excluding first word of each sentence if stop word)
  const sentences = splitSentences(text);
  for (const s of sentences) {
    const words = s.split(/\s+/);
    for (let i = 0; i < words.length; i++) {
      const w = words[i].replace(/[^\p{L}'\-]/gu, "");
      if (!w) continue;
      // Skip first word of sentence (always capitalized)
      if (i === 0) continue;
      if (/^\p{Lu}/u.test(w) && w.length > 1) {
        found.add(w);
      }
    }
  }
  // Also include known animals mentioned (case insensitive)
  const lower = text.toLowerCase();
  for (const a of COMMON_ANIMALS) {
    if (new RegExp(`\\b${a}\\b`, "i").test(lower)) {
      found.add(capitalize(a));
    }
  }
  // Common characters
  for (const c of COMMON_CHARACTERS) {
    const regex = new RegExp(`\\b${c}\\b`, "i");
    const match = text.match(regex);
    if (match) {
      found.add(match[0]);
    }
  }
  return Array.from(found).slice(0, 20);
}

export function extractAnimals(text: string): string[] {
  const lower = text.toLowerCase();
  const result: string[] = [];
  for (const a of COMMON_ANIMALS) {
    if (new RegExp(`\\b${a}\\b`, "i").test(lower)) {
      result.push(capitalize(a));
    }
  }
  return result;
}

export function extractPlaces(text: string): string[] {
  // Simple heuristic: words after prepositions like "dans", "sur", "sous", "vers", "à", "en"
  const places = new Set<string>();
  const patterns = [
    /\b(?:dans|sur|sous|vers|près de|loin de|au milieu de|au bord de|à côté de|au fond de)\s+(?:le|la|les|l'|un|une|des|son|sa|ses|leur|leurs)?\s*([\p{L}'\-]+(?:\s+[\p{L}'\-]+)?)/gui,
  ];
  for (const p of patterns) {
    let m;
    while ((m = p.exec(text)) !== null) {
      const place = m[1].trim();
      if (place.length > 2 && place.length < 40 && !isStopWord(place)) {
        places.add(capitalize(place));
      }
    }
  }
  return Array.from(places).slice(0, 10);
}

export function extractVerbs(text: string): string[] {
  const tokens = tokenize(text);
  const verbs = new Set<string>();
  for (const t of tokens) {
    if (isVerb(t) && t.length > 3 && !isStopWord(t)) {
      verbs.add(t);
    }
  }
  return Array.from(verbs).slice(0, 40);
}

export function extractAdjectives(text: string): string[] {
  const tokens = tokenize(text);
  const adjs = new Set<string>();
  for (const t of tokens) {
    if (isAdjective(t) && t.length > 3 && !isStopWord(t)) {
      adjs.add(t);
    }
  }
  return Array.from(adjs).slice(0, 30);
}

export function extractNouns(text: string): string[] {
  // Nouns often follow determiners: le, la, les, un, une, des, mon, ton, son, etc.
  const nouns = new Set<string>();
  const regex =
    /\b(?:le|la|les|un|une|des|mon|ma|mes|ton|ta|tes|son|sa|ses|ce|cet|cette|ces|leur|leurs)\s+([\p{L}'\-]{3,})/gui;
  let m;
  while ((m = regex.exec(text)) !== null) {
    const w = m[1].toLowerCase();
    if (!isStopWord(w) && !isVerb(w) && !isAdjective(w)) {
      nouns.add(capitalize(w));
    }
  }
  return Array.from(nouns).slice(0, 40);
}

export function capitalize(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Try to detect morale: usually the last sentence(s) or sentences with keywords
export function extractMorale(text: string): string | null {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return null;
  const moraleKeywords = [
    "morale","leçon","apprend","fable","enseigne","retient","conclusion",
    "tout","rien","ne sert","il vaut","mieux vaut",
  ];
  // Search for explicit morale line
  for (const s of sentences) {
    const lower = s.toLowerCase();
    if (moraleKeywords.some((k) => lower.includes(k))) {
      return s;
    }
  }
  // Fallback: last 1-2 sentences
  return sentences.slice(-1).join(" ");
}

export function analyzeFable(text: string) {
  return {
    characters: extractCharacters(text),
    animals: extractAnimals(text),
    places: extractPlaces(text),
    verbs: extractVerbs(text),
    adjectives: extractAdjectives(text),
    nouns: extractNouns(text),
    morale: extractMorale(text),
    sentences: splitSentences(text),
    wordCount: tokenize(text).length,
  };
}
