import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { registerBackendRoutes } from "./src/server/backendRoutes";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  registerBackendRoutes(app);

  // Initialize Gemini AI Client lazily/safely
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Route: AI Meeting Summarizer
  app.post("/api/gemini/summarize-meeting", async (req, res) => {
    try {
      const { rawNotes } = req.body;
      if (!rawNotes) {
        return res.status(400).json({ error: "rawNotes is required" });
      }

      const ai = getGeminiClient();
      if (!ai) {
        // Mock fallback if key missing
        return res.json({
          summary: "• Agreed on dynamic 30s rotating QR code for attendance.\n• Finalized Shaastra poster color tokens and typography scale.\n• Action: Paardheev to complete API permission middleware by Friday.",
          actionItems: [
            { owner: "Paardheev", task: "Complete API Gateway Middleware", deadline: "Friday 5 PM" },
            { owner: "Gunja Tejaswi", task: "Export Figma logo pack SVG", deadline: "Thursday" }
          ]
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Summarize the following student club meeting notes or discussion thread into high-level bullet points and clear actionable assignments:\n\n${rawNotes}`,
        config: {
          systemInstruction: "You are an expert AI Product Manager for student club operations at IIT Madras."
        }
      });

      res.json({ result: response.text });
    } catch (err: any) {
      console.error("Gemini Error:", err);
      res.status(500).json({ error: err.message || "Failed to generate AI summary" });
    }
  });

  // API Route: AI Task Breakdown
  app.post("/api/gemini/task-breakdown", async (req, res) => {
    try {
      const { taskTitle, taskDescription } = req.body;
      const ai = getGeminiClient();
      if (!ai) {
        return res.json({
          checkpoints: [
            { title: "Define Requirements & Scope", estimatedHours: 4 },
            { title: "Initial Prototype & Design Review", estimatedHours: 8 },
            { title: "Implementation & Integration", estimatedHours: 12 },
            { title: "Quality Assurance & Proof Submission", estimatedHours: 4 }
          ]
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Break down the high-level club task titled "${taskTitle}" (${taskDescription || ''}) into 4-6 sequential actionable checkpoints with estimated hours.`,
      });

      res.json({ result: response.text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API Route: AI Event Planner
  app.post("/api/gemini/event-planner", async (req, res) => {
    try {
      const { eventTitle, category, capacity } = req.body;
      const ai = getGeminiClient();
      if (!ai) {
        return res.json({
          plan: `### Event Plan for ${eventTitle}\n- **Phase 1**: Booking CRC Hall 101 & Dean clearance\n- **Phase 2**: Social Media Poster Release\n- **Phase 3**: Volunteer Allocation & Sound Check\n- **Phase 4**: Event Execution & Dynamic QR Attendance\n- **Phase 5**: Post-Event Expenditure Report Upload`
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Generate a comprehensive event plan, timeline, volunteer allocation requirements, and budget template for a college club event titled "${eventTitle}" (Category: ${category}, Target Capacity: ${capacity}).`,
      });

      res.json({ result: response.text });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Catch unmatched API routes and return proper 404 JSON (security & correctness)
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: "Endpoint not found" });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
