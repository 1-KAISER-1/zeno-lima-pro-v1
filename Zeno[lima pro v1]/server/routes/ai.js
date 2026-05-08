const express = require("express");
const router = express.Router();

const stopWords = ["the","is","in","at","of","a","and","to","for","on","with"];

function clean(text){
  return text.toLowerCase().replace(/[^\w\s.]/g,"");
}

function words(text){
  return clean(text).split(/\s+/).filter(w=>!stopWords.includes(w));
}

function sentences(text){
  return text.split(/[.?!]/).map(s=>s.trim()).filter(Boolean);
}

function freq(arr){
  let f={};
  arr.forEach(w=>f[w]=(f[w]||0)+1);
  return f;
}

// SUMMARIZE


router.post("/summarize", (req, res) => {
  const text = req.body.text;

  if (!text) {
    return res.status(400).json({ error: "No text provided" });
  }

  // 1. split into sentences
  let sentencesArr = text
    .split(/[.?!]/)
    .map(s => s.trim())
    .filter(s => s.length > 20);

  if (sentencesArr.length === 0) {
    return res.json({ result: text });
  }

  // 2. remove repetition using similarity check
  function isSimilar(a, b) {
    const aWords = new Set(a.toLowerCase().split(" "));
    const bWords = new Set(b.toLowerCase().split(" "));

    let common = 0;

    aWords.forEach(w => {
      if (bWords.has(w)) common++;
    });

    return common / Math.max(aWords.size, bWords.size) > 0.6;
  }

  let summary = [];

  for (let i = 0; i < sentencesArr.length; i++) {
    let sentence = sentencesArr[i];

    // avoid duplicates / repeated ideas
    let duplicate = summary.some(s => isSimilar(s, sentence));

    if (!duplicate) {
      summary.push(sentence);
    }

    if (summary.length === 3) break;
  }

  // 3. fallback if too short
  if (summary.length < 2) {
    summary = sentencesArr.slice(0, 3);
  }

  res.json({
    result: summary.join(". ") + "."
  });
});



// KEY POINTS
router.post("/keypoints",(req,res)=>{
  let s=sentences(req.body.text);
  res.json({result:s.filter(x=>x.length>40).map(x=>"• "+x).join("\n")});
});

// =====================
// SMART QUESTIONS
// =====================

router.post("/questions", (req, res) => {

  const text = req.body.text || "";

  const sentences = text
    .split(/[.?!]/)
    .map(s => s.trim())
    .filter(s => s.length > 25);

  const questions = [];

  sentences.slice(0, 8).forEach((sentence, index) => {

    const cleanSentence = sentence.replace(/[^\w\s]/g, "");

    const words = cleanSentence.split(" ");

    // find important word
    const keyword =
      words.find(w => w.length > 6) ||
      words.find(w => w.length > 4) ||
      "concept";

    let question = "";

    // intelligent question generation
    if (sentence.toLowerCase().includes("process")) {
      question = `How does ${keyword} work?`;
    }

    else if (
      sentence.toLowerCase().includes("because") ||
      sentence.toLowerCase().includes("important")
    ) {
      question = `Why is ${keyword} important?`;
    }

    else if (
      sentence.toLowerCase().includes("type") ||
      sentence.toLowerCase().includes("kind")
    ) {
      question = `Which types of ${keyword} are mentioned?`;
    }

    else if (
      sentence.toLowerCase().includes("method") ||
      sentence.toLowerCase().includes("steps")
    ) {
      question = `How is ${keyword} used?`;
    }

    else {
      question = `What is ${keyword}?`;
    }

    questions.push(`${index + 1}. ${question}`);
  });

  res.json({
    result: questions.join("\n")
  });
});

// =====================
// SMART FLASHCARDS PRO
// =====================

router.post("/flashcards", (req, res) => {

  const text = req.body.text || "";

  const sentences = text
    .split(/[.?!]/)
    .map(s => s.trim())
    .filter(s => s.length > 25);

  const cards = [];

  sentences.slice(0, 6).forEach((sentence, index) => {

    const cleanSentence = sentence.replace(/[^\w\s]/g, "");

    const words = cleanSentence.split(" ");

    // important keyword
    const keyword =
      words.find(w => w.length > 6) ||
      words.find(w => w.length > 4) ||
      "concept";

    let question = "";

    // smart question generation
    if (sentence.toLowerCase().includes("process")) {
      question = `How does ${keyword} work?`;
    }

    else if (
      sentence.toLowerCase().includes("important") ||
      sentence.toLowerCase().includes("benefit")
    ) {
      question = `Why is ${keyword} important?`;
    }

    else if (
      sentence.toLowerCase().includes("type") ||
      sentence.toLowerCase().includes("kind")
    ) {
      question = `Which types of ${keyword} are discussed?`;
    }

    else if (
      sentence.toLowerCase().includes("used") ||
      sentence.toLowerCase().includes("application")
    ) {
      question = `How is ${keyword} used?`;
    }

    else {
      question = `What is ${keyword}?`;
    }

    // answer
    let answer = sentence;

    if (answer.length > 200) {
      answer = answer.substring(0, 200) + "...";
    }

    cards.push({
      id: index + 1,
      question,
      answer
    });
  });

  // fallback
  if (cards.length === 0) {
    cards.push({
      id: 1,
      question: "What is the main idea?",
      answer: text.substring(0, 150)
    });
  }

  res.json({
    result: cards
  });
});

// SIMPLIFY
router.post("/simplify",(req,res)=>{
  let text=req.body.text;

  let map={
    "utilize":"use",
    "demonstrate":"show",
    "approximately":"about",
    "individuals":"people"
  };

  for(let k in map){
    text=text.replace(new RegExp(k,"gi"),map[k]);
  }

  res.json({result:text});
});



// EXPLAIN ROUTE (FIX)
router.post("/explain", (req, res) => {
  const text = req.body.text;

  if (!text) {
    return res.status(400).json({ error: "No text provided" });
  }

  const sentences = text.split(".").filter(Boolean);

  const simple = sentences.slice(0, 3).join(". ");

  res.json({
    result: "Explanation:\n" + simple
  });
});


module.exports = router;
