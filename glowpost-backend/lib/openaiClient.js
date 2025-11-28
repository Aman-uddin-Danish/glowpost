require('dotenv').config();
const fetch = require('node-fetch');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.warn("⚠️ No GEMINI_API_KEY found in .env. AI generation will not work.");
}

// Gemini models to try
const GEMINI_MODELS = [
  "gemini-1.5-flash",
  "gemini-pro",
  "gemini-1.5-pro",
  "gemini-1.0-pro"
];

// Generate text using Gemini API
async function generateWithGemini(prompt) {
  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.log(`⚠️ Gemini model failed (${model}):`, errorData.error?.message);
        continue;
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (text) {
        console.log(`✅ Generated using Gemini model: ${model}`);
        return text;
      }
    } catch (error) {
      console.log(`⚠️ Error using model ${model}:`, error.message);
      continue;
    }
  }

  throw new Error("All Gemini models failed. Check your API key or quota.");
}

async function generateText({ prompt }) {
  if (!GEMINI_API_KEY) {
    return `⚠️ Missing GEMINI_API_KEY — add it to .env.\n\nMock preview:\n${prompt}`;
  }

  try {
    const result = await generateWithGemini(prompt);
    return { text: result };
  } catch (err) {
    console.error("❌ Gemini error:", err.message);
    throw err;
  }
}

module.exports = { generateText };
