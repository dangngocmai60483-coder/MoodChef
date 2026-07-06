import { describe, expect, it } from "vitest";
import {
  normalizeRecipe,
  validateRecipeForm,
  type RecipePayload
} from "../src/domain/recipe";

describe("validateRecipeForm", () => {
  it("rejects empty ingredient input", () => {
    const result = validateRecipeForm({
      mood: "疲惫",
      minutes: "20分钟",
      dietary: "清淡",
      ingredients: "   "
    });

    expect(result.ok).toBe(false);
    expect(result.message).toBe("先写下冰箱里有什么食材。");
  });

  it("accepts complete recipe input", () => {
    const result = validateRecipeForm({
      mood: "想被治愈",
      minutes: "30分钟",
      dietary: "高蛋白",
      ingredients: "鸡蛋、番茄、青菜"
    });

    expect(result.ok).toBe(true);
  });
});

describe("normalizeRecipe", () => {
  it("fills missing list fields and preserves model text", () => {
    const recipe = normalizeRecipe({
      title: "番茄抱蛋饭",
      subtitle: "酸甜热乎的工作日晚餐",
      cookTime: "18分钟",
      difficulty: "简单",
      moodReason: "暖色和酸甜味能快速提振状态。",
      ingredients: ["番茄", "鸡蛋", "米饭"],
      steps: ["炒番茄", "下鸡蛋", "盖在米饭上"],
      platingTip: "撒一点葱花。",
      nutritionNote: "补充蛋白质和碳水。"
    } satisfies RecipePayload);

    expect(recipe.title).toBe("番茄抱蛋饭");
    expect(recipe.ingredients).toHaveLength(3);
    expect(recipe.steps[0]).toBe("炒番茄");
  });

  it("returns a friendly fallback when the model response is incomplete", () => {
    const recipe = normalizeRecipe({ title: "随手小炒" });

    expect(recipe.subtitle).toBe("把现有食材变成一顿顺手的饭");
    expect(recipe.ingredients).toEqual(["按你的冰箱食材灵活调整"]);
    expect(recipe.steps).toHaveLength(3);
  });

  it("normalizes non-string scalar values returned by compatible models", () => {
    const recipe = normalizeRecipe({
      title: "暖光番茄蛋盖饭",
      cookTime: 30,
      difficulty: "简单"
    } as unknown as RecipePayload);

    expect(recipe.cookTime).toBe("30");
    expect(recipe.difficulty).toBe("简单");
  });
});
