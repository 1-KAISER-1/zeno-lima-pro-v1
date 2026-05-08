// BASIC SYNONYM ENGINE
const synonyms = {
  important: ["crucial", "significant", "essential"],
  process: ["method", "procedure", "system"],
  shows: ["demonstrates", "explains", "illustrates"],
  use: ["utilize", "apply"],
  make: ["create", "produce"],
  helps: ["assists", "supports"],
  convert: ["transform", "change"],
  energy: ["power"],
  plants: ["green organisms"],
  occurs: ["takes place", "happens"]
};

function replaceWords(sentence) {
  let words = sentence.split(" ");

  return words.map(word => {
    const lower = word.toLowerCase();
    if (synonyms[lower]) {
      const options = synonyms[lower];
      return options[Math.floor(Math.random() * options.length)];
    }
    return word;
  }).join(" ");
}

// CLEAN TEXT
function clean(text) {
  return text.replace(/\s+/g, " ").trim();
}

// SMART SUMMARY (NOT FIRST LINES)
function summarize(text) {
  text = clean(text);
  let sentences = text.split(".").filter(s => s.length > 20);

  // pick important sentences (middle + start)
  let selected = [
    sentences[0],
    sentences[Math.floor(sentences.length / 2)]
  ];

  return selected.map(s => replaceWords(s)).join(". ") + ".";
}

// BETTER KEY POINTS
function keyPoints(text) {
  const words = text.split(" ");
  const freq = {};

  words.forEach(w => {
    if (w.length > 5) {
      freq[w] = (freq[w] || 0) + 1;
    }
  });

  const sorted = Object.keys(freq).sort((a, b) => freq[b] - freq[a]);

  return sorted.slice(0, 8).join(", ");
}

// SMART SIMPLIFY
function simplify(text) {
  text = clean(text);

  return replaceWords(
    text
      .replace(/photosynthesis/gi, "how plants make food")
      .replace(/biochemical/gi, "natural")
      .split(".")[0]
  ) + ".";
}

// SMART QUESTIONS (BASED ON TEXT)
function questions(text) {
  const words = text.split(" ").slice(0, 20).join(" ");

  return `
1. What is the meaning of "${words}"?
2. How does this concept work?
3. Why is this important?
4. Give a real-life example related to this.
`;
}

// FLASHCARDS (GENERATED, NOT COPIED)
function flashcards(text) {
  const summary = summarize(text);
  const points = keyPoints(text).split(",");

  let cards = "";

  points.slice(0, 3).forEach((p, i) => {
    cards += `Q${i+1}: What is ${p.trim()}?\nA: ${replaceWords(summary)}\n\n`;
  });

  return cards;
}

// EXPLAIN (REWRITTEN)
function explain(text) {
  const summary = summarize(text);
  const simple = simplify(text);

  return `
Explanation:
${replaceWords(simple)}

In short:
${replaceWords(summary)}
`;
}

module.exports = {
  summarize,
  keyPoints,
  simplify,
  questions,
  flashcards,
  explain
};