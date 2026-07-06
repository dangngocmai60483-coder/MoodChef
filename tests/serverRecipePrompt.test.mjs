import { describe, expect, it } from "vitest";
import {
  buildRecipePrompt,
  extractRecipeJson,
  validateGenerateRequest
} from "../server/recipePrompt.mjs";

describe("validateGenerateRequest", () => {
  it("returns a clear message when ingredients are missing", () => {
    const result = validateGenerateRequest({
      mood: "轻松",
      minutes: "20分钟",
      dietary: "不辣",
      ingredients: " "
    });

    expect(result.ok).toBe(false);
    expect(result.message).toBe("先写下冰箱里有什么食材。");
  });
});

describe("buildRecipePrompt", () => {
  it("includes all user constraints and requires JSON only", () => {
    const prompt = buildRecipePrompt({
      mood: "想被治愈",
      minutes: "30分钟",
      dietary: "高蛋白",
      ingredients: "鸡蛋、番茄、青菜"
    });

    expect(prompt).toContain("想被治愈");
    expect(prompt).toContain("30分钟");
    expect(prompt).toContain("高蛋白");
    expect(prompt).toContain("鸡蛋、番茄、青菜");
    expect(prompt).toContain("只返回 JSON");
  });
});

describe("extractRecipeJson", () => {
  it("parses raw JSON text from the model", () => {
    const parsed = extractRecipeJson(
      '{"title":"番茄抱蛋饭","steps":["炒番茄","加蛋"]}'
    );

    expect(parsed.title).toBe("番茄抱蛋饭");
    expect(parsed.steps).toEqual(["炒番茄", "加蛋"]);
  });

  it("parses JSON wrapped in markdown fences", () => {
    const parsed = extractRecipeJson(
      '```json\n{"title":"青菜鸡蛋面","ingredients":["面","蛋"]}\n```'
    );

    expect(parsed.title).toBe("青菜鸡蛋面");
    expect(parsed.ingredients).toEqual(["面", "蛋"]);
  });
});
