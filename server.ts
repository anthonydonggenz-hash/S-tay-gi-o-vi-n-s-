import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // AI Assistant endpoint (Server-side Gemini proxy with built-in privacy protection)
  app.post("/api/ai/generate", async (req, res) => {
    try {
      const { prompt, systemInstruction, temperature } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Thiếu prompt yêu cầu" });
      }

      const ai = getAI();
      if (!ai) {
        return res.status(503).json({
          error: "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Bạn vẫn có thể sử dụng các mẫu prompt và tạo prompt tự động offline!",
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction:
            systemInstruction ||
            "Bạn là một chuyên gia sư phạm Việt Nam nhiều năm kinh nghiệm. Bạn hỗ trợ giáo viên soạn bài, thiết kế hoạt động, viết mẫu nhận xét tích cực, hướng dẫn tình huống sư phạm và lập kế hoạch dạy học theo định hướng đổi mới giáo dục và các thông tư của Bộ Giáo dục và Đào tạo.",
          temperature: typeof temperature === "number" ? temperature : 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("AI Generate Error:", error);
      res.status(500).json({
        error: error.message || "Lỗi xử lý yêu cầu AI trên máy chủ",
      });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
