import express from "express";
import cors from "cors";
import Groq from "groq-sdk";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/generate", async (req, res) => {
  try {
    const { to, from, purpose, tone, details } = req.body;

    if (!to || !from || !purpose) {
      return res.status(400).json({ error: "To, From, and Purpose are required." });
    }

    const response = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a professional email writer. Write clear, concise, and effective emails. Only return the email content — no explanations, no subject line label, just the email starting from subject line to sign off.`,
        },
        {
          role: "user",
          content: `Write a professional email with the following details:
- From: ${from}
- To: ${to}
- Purpose: ${purpose}
- Tone: ${tone || "professional"}
- Additional details: ${details || "none"}

Write the complete email including subject line, greeting, body, and sign off.`,
        },
      ],
      model: "llama-3.3-70b-versatile",
    });

    const email = response.choices[0].message.content;
    res.json({ email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Something went wrong" });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Server running on port", process.env.PORT || 3000);
});
