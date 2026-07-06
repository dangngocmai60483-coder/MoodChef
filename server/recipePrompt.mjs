const requiredFields = ["mood", "minutes", "dietary", "ingredients"];

export function validateGenerateRequest(body) {
  const normalized = Object.fromEntries(
    requiredFields.map((field) => [field, String(body?.[field] ?? "").trim()])
  );

  if (!normalized.ingredients) {
    return { ok: false, message: "先写下冰箱里有什么食材。" };
  }

  return { ok: true, data: normalized };
}

export function buildRecipePrompt({ mood, minutes, dietary, ingredients }) {
  return [
    "你是 MoodChef，一位懂生活节奏的中文 AI 私厨。",
    "请根据用户的心情、时间、饮食偏好和冰箱食材，生成一道今晚可以执行的菜。",
    "",
    "用户输入：",
    `- 心情：${mood}`,
    `- 可用时间：${minutes}`,
    `- 饮食偏好：${dietary}`,
    `- 冰箱食材：${ingredients}`,
    "",
    "输出要求：",
    "只返回 JSON，不要 markdown，不要解释。",
    "JSON 字段必须是：title, subtitle, cookTime, difficulty, moodReason, ingredients, steps, platingTip, nutritionNote。",
    "ingredients 和 steps 必须是中文字符串数组；steps 控制在 3-5 步；菜谱要具体、温暖、可执行。"
  ].join("\n");
}

export function extractRecipeJson(text) {
  const cleaned = String(text)
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  return JSON.parse(cleaned);
}
