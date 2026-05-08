window.run = run;
window.uploadFile = uploadFile;
window.saveNote = saveNote;
window.loadNotes = loadNotes;
window.deleteNote = deleteNote;

// =====================
// MAIN FUNCTION
// =====================
async function run(type) {
  const text = document.getElementById("input").value;

  if (!text.trim()) {
    alert("⚠️ Please enter some text first");
    return;
  }

  try {
    const res = await fetch("/api/" + type, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    const data = await res.json();

    console.log("TYPE:", type);
    console.log("DATA:", data);

    if (!data.result) throw new Error("No response");

    document.getElementById("notesList").innerHTML = "";

    if (type === "flashcards") {
      document.getElementById("output").innerHTML = "";
      createFlashcards(data.result);
    } else {
      document.getElementById("flashcards").innerHTML = "";
      typeWriter(data.result);
    }

  } catch (err) {
    console.error(err);
    document.getElementById("output").innerHTML =
      "❌ Backend error or route missing";
  }
}

// =====================
// TYPEWRITER
// =====================
function typeWriter(text) {
  let i = 0;
  const output = document.getElementById("output");
  output.innerHTML = "";

  function typing() {
    if (i < text.length) {
      output.innerHTML += text[i];
      i++;
      requestAnimationFrame(typing);
    }
  }

  typing();
}

// =====================
// FLASHCARDS (FIXED)
// =====================
function createFlashcards(cards) {
  const container = document.getElementById("flashcards");
  container.innerHTML = "";

  cards.forEach((card, index) => {
    const div = document.createElement("div");
    div.className = "card";

    const question = (card.question || "").replace(/^\d+\.\s*/, "");
    const answer = card.answer || "No answer";

    div.innerHTML = `
      <div class="inner">
        <div class="front">
          ${index + 1}. ${question}
        </div>
        <div class="back">
          ${answer}
        </div>
      </div>
    `;

    div.onclick = () => div.classList.toggle("flip");

    container.appendChild(div);
  });
}

// =====================
// FILE UPLOAD
// =====================
async function uploadFile(e) {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/upload", {
    method: "POST",
    body: formData
  });

  const data = await res.json();
  document.getElementById("input").value = data.text || "";
}

// =====================
// SAVE NOTE
// =====================
async function saveNote() {
  const text = document.getElementById("output").innerText;

  if (!text.trim()) return alert("Nothing to save");

  await fetch("/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      date: new Date().toLocaleString()
    })
  });

  loadNotes();
}

// =====================
// LOAD NOTES
// =====================
async function loadNotes() {
  const res = await fetch("/notes");
  const notes = await res.json();

  const list = document.getElementById("notesList");

  if (!notes.length) {
    list.innerHTML = "<p>No saved notes</p>";
    return;
  }

  list.innerHTML = notes.map((n, i) => `
    <div class="note">
      <b>${n.date}</b><br>
      ${n.text}
      <button class="delete-btn" onclick="deleteNote(${i})">Delete</button>
    </div>
  `).join("");
}

// =====================
// DELETE NOTE
// =====================
async function deleteNote(index) {
  await fetch("/notes/" + index, { method: "DELETE" });
  loadNotes();
}

// =====================
// AUTO LOAD
// =====================
window.onload = () => {
  loadNotes();
};