
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.status(200).send("Cine-Stream Backend is Running!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend is working"
  });
});

// AI Mood Matcher
app.post("/api/mood", async (req, res) => {
  try {
    const { mood } = req.body || {};

    if (!mood || typeof mood !== "string" || !mood.trim()) {
      return res.status(400).json({
        success: false,
        error: "Please enter your mood"
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        error: "Gemini API key is missing"
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a movie recommendation assistant.
                  User mood: "${mood}".
                  Recommend exactly ONE movie.
                  Return only the movie title.
                  Do not include explanations or quotation marks.`
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API Error:", data);

      return res.status(502).json({
        success: false,
        error: data.error?.message || "Gemini API request failed"
      });
    }

    const title = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!title) {
      return res.status(502).json({
        success: false,
        error: "Gemini did not return a movie title"
      });
    }

    return res.status(200).json({
      success: true,
      title
    });

  } catch (error) {
    console.error("Mood API Error:", error);

    return res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

// Invalid routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found"
  });
});

// Start server
app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("CINE-STREAM BACKEND STARTED");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
  console.log(`AI API: http://localhost:${PORT}/api/mood`);
  console.log("--------------------------------");
});
