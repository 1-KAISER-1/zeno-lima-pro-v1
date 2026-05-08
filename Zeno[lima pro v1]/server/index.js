const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "../client")));

// =====================
// ROUTES (IMPORTANT FIX)
// =====================
app.use("/api", require("./routes/ai"));
app.use("/upload", require("./routes/upload"));
app.use("/notes", require("./routes/notes"));

// =====================
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`
=====================================
🚀 AI NOTES PRO RUNNING
🌐 http://localhost:${PORT}
=====================================
  `);
});