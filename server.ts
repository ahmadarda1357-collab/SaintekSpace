import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const apiKey = process.env.GEMINI_API_KEY || "";

  const ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  app.post("/api/generate-reply", async (req, res) => {
    const { profile, customerMessage } = req.body;

    if (!profile || !customerMessage) {
      return res.status(400).json({ error: "Missing profile or message" });
    }

    const prompt = `
You are an AI assistant for a small business in Indonesia. 
Your job is to draft a WhatsApp reply to a customer message based on the business profile provided.

Business Profile:
- Name: ${profile.name}
- Type: ${profile.type}
- Location: ${profile.location}
- Opening Hours: ${profile.hours}
- Services & Prices: ${profile.services}
- WhatsApp Contact: ${profile.waNumber}

Customer Message: "${customerMessage}"

Guidelines for the reply:
1. Use Indonesian language.
2. Tone: "Santai tapi sopan" (Casual but polite/professional). Use friendly greetings like "Halo Kak" or "Selamat siang Kak".
3. Accuracy: Base the info (prices, services, location, hours) strictly on the profile.
4. Structure: Acknowledge the message, answer clearly, and end with a friendly closing.
5. Emoticons: Use a few relevant emojis (e.g., 👋, 🚗, 🧼, 💇).
6. Provide ONLY the final draft message text. No extra explanations.

Reply Draft:`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      res.json({ text: response.text });
    } catch (error) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "Terjadi kesalahan saat menghubungi layanan AI." });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
