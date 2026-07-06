# MoodChef 测试题提交说明

## 最后结果

我做了一个本地可运行的 AI 食谱小工具：MoodChef。用户输入今天的心情、可用时间、饮食偏好和冰箱食材后，系统会调用 OpenAI API 生成一张中文食谱卡片，包含菜名、心情匹配理由、食材、步骤、摆盘建议和营养提示。

本地运行：

```bash
cd moodchef
npm install
copy .env.example .env
npm run dev
```

截图位置：

- `screenshots/moodchef-desktop.png`
- `screenshots/moodchef-mobile.png`

## 用了哪些 AI 工具

- Codex：用于产品方向拆解、React/Node 代码生成、测试补齐和文档整理。
- OpenAI API：作为 MoodChef 的真实菜谱生成能力。
- OpenAI 官方文档：确认 JavaScript SDK、Responses API 和服务端读取 `OPENAI_API_KEY` 的集成方式。

## 几个关键 prompt

### 1. 产品构思

```text
我在做 AI 产品实习测试题，需要用 AI 工具做一个能跑的小东西。请给我 3 个适合截图展示、生活化、有产品感的 demo 方向，并说明每个方向的交互和亮点。
```

### 2. UI 风格

```text
把 MoodChef 设计成清爽食谱杂志风：奶油白、番茄红、鼠尾草绿，有真实食材图，页面一屏内能看出产品价值。不要做深色科技模板。
```

### 3. 菜谱生成

```text
你是 MoodChef，一位懂生活节奏的中文 AI 私厨。请根据用户心情、可用时间、饮食偏好和冰箱食材，生成一道今晚可以执行的菜。只返回 JSON，字段包括 title、subtitle、cookTime、difficulty、moodReason、ingredients、steps、platingTip、nutritionNote。
```

### 4. 调试与收敛

```text
帮我把 OpenAI API 调用放到本地 Node/Express 后端，前端不要暴露 API key。需要处理空食材、缺少 OPENAI_API_KEY、模型返回 markdown 包裹 JSON 的情况，并补充测试。
```

## 踩过什么坑

- API key 不能放前端：最开始如果直接在 React 里调 OpenAI，会暴露密钥，所以改成本地 Express API 代理。
- 模型不一定只返回裸 JSON：即使 prompt 写了“只返回 JSON”，模型也可能包一层 ```json，所以后端加了清洗逻辑。
- 本地需要两个服务：Vite 前端和 Express 后端端口不同，最后用 Vite proxy 把 `/api` 转到 `127.0.0.1:8787`。
- 空输入要在前后端都校验：前端给即时提示，后端也做兜底，避免接口被错误调用。

## 我认为这个 demo 的亮点

- 不是只做静态落地页，而是有真实 AI API 调用和可操作流程。
- 页面适合截图：首屏能看到产品名、价值主张、真实食材图和可交互生成器。
- 代码里保留了测试，能证明输入校验、prompt 构造、JSON 解析和 UI 生成流程是可回归的。
