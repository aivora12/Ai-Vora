import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const conversations = {}; // memory store

app.get("/", (req, res) => {
  res.send("EduChat-AI is live 🚀");
});

app.post("/ask", async (req, res) => {
  try {
    const { question, userId = "guest" } = req.body;
    if (!question) return res.json({ answer: "Please ask a question." });

    // Memory init
    if (!conversations[userId]) conversations[userId] = [];

    // Fast fixed replies
    if (/^(hi|hello|hey)$/i.test(question))
      return res.json({ answer: "Hello 👋 I am EduChat-AI. How can I help you?" });

    if (/what is your name/i.test(question))
      return res.json({ answer: "My name is EduChat-AI 🤖" });

    // Add user message to memory
    conversations[userId].push({ role: "user", content: question });

    // Limit memory (last 10 messages)
    if (conversations[userId].length > 10)
      conversations[userId] = conversations[userId].slice(-10);

    // OpenAI API call
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        messages: [
          { role: "system", content: "You are EduChat-AI, a powerful helpful assistant. Always give accurate, clear answers. Remember previous questions and reply based on context." },
          ...conversations[userId]
        ]
      })
    });

    const data = await response.json();
    const answer =
      data.choices?.[0]?.message?.content || "Sorry, I could not answer that.";

    // Save bot reply to memory
    conversations[userId].push({ role: "assistant", content: answer });

    res.json({ answer });

  } catch (err) {
    console.error(err);
    res.json({ answer: "Server error. Try again later." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`EduChat-AI server running on port ${PORT}`)
);