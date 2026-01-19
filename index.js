// index.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import 'dotenv/config'; // dotenv load kare .env se

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public")); // frontend files: index.html, script.js, style.css

const OPENAI_KEY = process.env.OPENAI_KEY;
const PORT = process.env.PORT || 3000;

// Root route
app.get("/", (req, res) => {
  res.send("EduChat-AI is live 🚀");
});

// Ask endpoint
app.post("/ask", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.json({ answer: "Please ask a question." });

    // Quick replies
    if (/^(hi|hello|hey)$/i.test(question)) return res.json({ answer: "Hello 👋 How can I help you?" });
    if (/what is your name/i.test(question)) return res.json({ answer: "I am EduChat 🤖" });

    // OpenAI API call
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        messages: [{ role: "user", content: question }]
      })
    });

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content || "Sorry, I don't know that.";

    res.json({ answer });

  } catch (err) {
    console.error(err);
    res.json({ answer: "Something went wrong. Try again." });
  }
});

// Start server
app.listen(PORT, () => console.log(`EduChat-AI server running on port ${PORT}`));