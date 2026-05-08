const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

// ✅ DEFINE DATABASE PATH (FIX)
const DB = path.join(__dirname, "../database/notes.json");

// ✅ ensure file exists (IMPORTANT)
if (!fs.existsSync(DB)) {
  fs.mkdirSync(path.dirname(DB), { recursive: true });
  fs.writeFileSync(DB, "[]");
}

// GET ALL NOTES

router.get("/", (req, res) => {
  const notes = JSON.parse(fs.readFileSync(DB, "utf-8"));
  res.json(notes);
});

// SAVE A NOTE
router.post("/", (req, res) => {
  const notes = JSON.parse(fs.readFileSync(DB, "utf-8"));

  notes.push(req.body);

  fs.writeFileSync(DB, JSON.stringify(notes, null, 2));

  res.json({ success: true });
});

// DELETE ALL NOTES
router.delete("/:index", (req, res) => {
  const notes = JSON.parse(fs.readFileSync(DB, "utf-8"));

  const index = parseInt(req.params.index);

  if (isNaN(index)) {
    return res.status(400).json({ error: "Invalid index" });
  }

  notes.splice(index, 1);

  fs.writeFileSync(DB, JSON.stringify(notes, null, 2));

  res.json({ success: true });
});

module.exports = router;