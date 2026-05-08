const express = require("express");
const router = express.Router();
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const Tesseract = require("tesseract.js");

// storage config (VERY IMPORTANT)
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("FILE RECEIVED:", req.file);

    const filePath = req.file.path;
    let text = "";

    // 🛑 CHECK FILE EXISTS
    if (!fs.existsSync(filePath)) {
      return res.status(500).json({ error: "File not saved properly" });
    }

    // ✅ PDF
    if (req.file.mimetype === "application/pdf") {
      const buffer = fs.readFileSync(filePath);
      const data = await pdfParse(buffer);
      text = data.text || "No text found in PDF";
    }

    // ✅ IMAGE (OCR)
    else if (req.file.mimetype.startsWith("image/")) {
      const result = await Tesseract.recognize(filePath, "eng");
      text = result.data.text || "No text detected in image";
    }

    // ❌ INVALID TYPE
    else {
      return res.status(400).json({
        error: "Only PDF and image files allowed"
      });
    }

    // 🧹 DELETE FILE AFTER USE (important)
    fs.unlinkSync(filePath);

    res.json({ text });

  } catch (err) {
    console.error("❌ FULL UPLOAD ERROR:", err);
    res.status(500).json({
      error: "Could not read file"
    });
  }
});

module.exports = router;