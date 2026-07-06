# MoodChef

MoodChef 是一个本地运行的中文 AI 食谱 Demo。它会根据心情、可用时间、饮食偏好和冰箱食材，生成一张适合截图展示的今日菜单。

## 技术栈

- Vite + React + TypeScript
- Node.js + Express 本地 API
- OpenAI JavaScript SDK + Responses API
- Vitest + Testing Library

## 本地运行

```bash
npm install
copy .env.example .env
npm run dev
```

把 `.env` 里的 `OPENAI_API_KEY` 填成你的 API key。默认官方 OpenAI 模型是 `gpt-5.4-mini`，可以通过 `OPENAI_MODEL` 修改。

如果使用 OpenAI 兼容接口，再配置：

```bash
OPENAI_BASE_URL=https://your-compatible-endpoint/v1
OPENAI_MODEL=qwen-plus
```

运行后打开：

- 前端：http://127.0.0.1:5173
- 后端：http://127.0.0.1:8787/api/health

## 验证命令

```bash
npm test
npm run build
```

## 截图

截图建议保存到 `screenshots/`：

- `screenshots/moodchef-desktop.png`：桌面版首屏和生成器
- `screenshots/moodchef-mobile.png`：移动端布局

## 说明

OpenAI API key 只在本地 `.env` 中使用，不会暴露给前端。前端通过 Vite proxy 请求本地 Express API，再由后端调用 OpenAI Responses API。
