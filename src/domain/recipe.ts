export type RecipeForm = {
  mood: string;
  minutes: string;
  dietary: string;
  ingredients: string;
};

export type RecipePayload = {
  title?: string;
  subtitle?: string;
  cookTime?: string;
  difficulty?: string;
  moodReason?: string;
  ingredients?: string[];
  steps?: string[];
  platingTip?: string;
  nutritionNote?: string;
};

export type Recipe = Required<RecipePayload>;

export type ValidationResult = {
  ok: boolean;
  message?: string;
};

const fallbackRecipe: Recipe = {
  title: "随手小炒",
  subtitle: "把现有食材变成一顿顺手的饭",
  cookTime: "20分钟",
  difficulty: "简单",
  moodReason: "用熟悉食材降低做饭决策成本，先让自己吃上一顿热饭。",
  ingredients: ["按你的冰箱食材灵活调整"],
  steps: ["把食材洗净切好。", "先炒香耐熟的食材，再加入容易熟的食材。", "用盐、酱油或黑胡椒调味，趁热装盘。"],
  platingTip: "用浅盘装盛，留一点空白，会更像餐厅出品。",
  nutritionNote: "尽量补足蛋白质、蔬菜和主食，不必追求复杂。"
};

function normalizeText(value: unknown, fallback: string): string {
  if (value === null || value === undefined) {
    return fallback;
  }

  const text = String(value).trim();
  return text || fallback;
}

export function validateRecipeForm(form: RecipeForm): ValidationResult {
  if (!form.ingredients.trim()) {
    return { ok: false, message: "先写下冰箱里有什么食材。" };
  }

  return { ok: true };
}

export function normalizeRecipe(payload: RecipePayload): Recipe {
  return {
    title: normalizeText(payload.title, fallbackRecipe.title),
    subtitle: normalizeText(payload.subtitle, fallbackRecipe.subtitle),
    cookTime: normalizeText(payload.cookTime, fallbackRecipe.cookTime),
    difficulty: normalizeText(payload.difficulty, fallbackRecipe.difficulty),
    moodReason: normalizeText(payload.moodReason, fallbackRecipe.moodReason),
    ingredients: payload.ingredients?.length ? payload.ingredients : fallbackRecipe.ingredients,
    steps: payload.steps?.length ? payload.steps : fallbackRecipe.steps,
    platingTip: normalizeText(payload.platingTip, fallbackRecipe.platingTip),
    nutritionNote: normalizeText(payload.nutritionNote, fallbackRecipe.nutritionNote)
  };
}
