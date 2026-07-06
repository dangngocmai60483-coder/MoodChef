export function getOpenAIRuntimeMode(env) {
  return env.OPENAI_BASE_URL?.trim() ? "chat-completions" : "responses";
}

export function buildOpenAIClientOptions(env) {
  const options = {
    apiKey: env.OPENAI_API_KEY
  };
  const baseURL = env.OPENAI_BASE_URL?.trim();

  if (baseURL) {
    options.baseURL = baseURL;
  }

  return options;
}

export function buildChatMessages(prompt) {
  return [
    {
      role: "system",
      content: "你是 MoodChef 的中文 AI 私厨，回答必须温暖、具体、可执行。"
    },
    {
      role: "user",
      content: prompt
    }
  ];
}

export function getChatCompletionText(completion) {
  return completion.choices?.[0]?.message?.content ?? "";
}
