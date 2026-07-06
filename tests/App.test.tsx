import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("MoodChef app", () => {
  it("renders the landing headline and generator controls", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "今天吃点刚好适合你的" })).toBeInTheDocument();
    expect(screen.getByLabelText("冰箱里有什么？")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "生成今日菜单" })).toBeInTheDocument();
  });

  it("shows a validation message when ingredients are empty", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.clear(screen.getByLabelText("冰箱里有什么？"));
    await user.click(screen.getByRole("button", { name: "生成今日菜单" }));

    expect(screen.getByText("先写下冰箱里有什么食材。")).toBeInTheDocument();
  });

  it("renders a generated recipe returned by the API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          recipe: {
            title: "番茄抱蛋饭",
            subtitle: "酸甜热乎的工作日晚餐",
            cookTime: "18分钟",
            difficulty: "简单",
            moodReason: "暖色和酸甜味能快速提振状态。",
            ingredients: ["番茄", "鸡蛋", "米饭"],
            steps: ["炒番茄", "下鸡蛋", "盖在米饭上"],
            platingTip: "撒一点葱花。",
            nutritionNote: "补充蛋白质和碳水。"
          }
        })
      })
    );

    const user = userEvent.setup();
    render(<App />);

    await user.clear(screen.getByLabelText("冰箱里有什么？"));
    await user.type(screen.getByLabelText("冰箱里有什么？"), "番茄、鸡蛋、米饭");
    await user.click(screen.getByRole("button", { name: "生成今日菜单" }));

    expect(await screen.findByRole("heading", { name: "番茄抱蛋饭" })).toBeInTheDocument();
    expect(screen.getByText("撒一点葱花。")).toBeInTheDocument();
  });
});
