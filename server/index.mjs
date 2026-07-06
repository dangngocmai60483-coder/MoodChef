import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import OpenAI from "openai";
import {
  buildChatMessages,
  buildOpenAIClientOptions,
  getChatCompletionText,
  getOpenAIRuntimeMode
} from "./openaiRuntime.mjs";
import {
  buildRecipePrompt,
  extractRecipeJson,
  validateGenerateRequest
} from "./recipePrompt.mjs";

dotenv.config();

const app = express();
const port = Number(process.env.PORT ?? 8787);
const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";
const runtimeMode = getOpenAIRuntimeMode(process.env);

app.use(cors({ origin: "http://127.0.0.1:5173" }));
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, model, runtimeMode });
});

app.post("/api/generate-recipe", async (request, response) => {
  const validation = validateGenerateRequest(request.body);
  if (!validation.ok) {
    response.status(400).json({ message: validation.message });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    response.status(503).json({
      message: "没有检测到 OPENAI_API_KEY。请复制 .env.example 为 .env，并填入你的 API key。"
    });
    return;
  }

  try {
    const client = new OpenAI(buildOpenAIClientOptions(process.env));
    const prompt = buildRecipePrompt(validation.data);
    let modelText = "";

    if (runtimeMode === "chat-completions") {
      const completion = await client.chat.completions.create({
        model,
        messages: buildChatMessages(prompt),
        temperature: 0.7
      });
      modelText = getChatCompletionText(completion);
    } else {
      const result = await client.responses.create({
        model,
        instructions: "你是 MoodChef 的中文 AI 私厨，回答必须温暖、具体、可执行。",
        input: prompt,
        text: {
          verbosity: "low"
        }
      });
      modelText = result.output_text;
    }

    const recipe = extractRecipeJson(modelText);

    response.json({ recipe });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    console.error("[MoodChef] OpenAI request failed:", detail);
    response.status(502).json({
      message: "AI 菜谱生成失败。请检查 API key、兼容地址、模型名称或网络后重试。"
    });
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`MoodChef API running at http://127.0.0.1:${port}`);
});
