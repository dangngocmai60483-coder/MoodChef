import { FormEvent, useState } from "react";
import {
  normalizeRecipe,
  type Recipe,
  type RecipeForm,
  type RecipePayload,
  validateRecipeForm
} from "./domain/recipe";
import "./styles.css";

const moodOptions = ["想被治愈", "需要提神", "想吃清爽", "想奖励自己"];
const minuteOptions = ["15分钟", "30分钟", "45分钟"];
const dietaryOptions = ["不辣", "高蛋白", "轻食", "素食友好"];

const initialForm: RecipeForm = {
  mood: moodOptions[0],
  minutes: minuteOptions[1],
  dietary: dietaryOptions[0],
  ingredients: "鸡蛋、番茄、米饭、青菜"
};

const sampleIngredients = [
  "鸡胸肉、蘑菇、菠菜、意面",
  "豆腐、青菜、米饭、鸡蛋",
  "虾仁、玉米、牛油果、吐司"
];

function ChoiceGroup({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="choice-group">
      <legend>{label}</legend>
      <div className="choice-list">
        {options.map((option) => (
          <button
            className={value === option ? "choice is-active" : "choice"}
            key={option}
            onClick={() => onChange(option)}
            type="button"
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function RecipeResult({ recipe }: { recipe: Recipe }) {
  return (
    <article className="recipe-card" aria-live="polite">
      <div className="recipe-card__header">
        <p className="eyebrow">Mood matched menu</p>
        <h2>{recipe.title}</h2>
        <p>{recipe.subtitle}</p>
        <div className="recipe-meta" aria-label="菜谱信息">
          <span>{recipe.cookTime}</span>
          <span>{recipe.difficulty}</span>
        </div>
      </div>

      <section className="recipe-section">
        <h3>为什么适合今天</h3>
        <p>{recipe.moodReason}</p>
      </section>

      <section className="recipe-grid">
        <div>
          <h3>食材</h3>
          <ul>
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient}>{ingredient}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>步骤</h3>
          <ol>
            {recipe.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="recipe-notes">
        <p>
          <strong>摆盘建议：</strong>
          {recipe.platingTip}
        </p>
        <p>
          <strong>营养提示：</strong>
          {recipe.nutritionNote}
        </p>
      </footer>
    </article>
  );
}

export default function App() {
  const [form, setForm] = useState<RecipeForm>(initialForm);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function updateForm<Key extends keyof RecipeForm>(key: Key, value: RecipeForm[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) {
      setError("");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateRecipeForm(form);
    if (!validation.ok) {
      setError(validation.message ?? "请先补全菜单线索。");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/generate-recipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });
      const data = (await response.json()) as { recipe?: RecipePayload; message?: string };

      if (!response.ok) {
        throw new Error(data.message || "生成失败，请稍后再试。");
      }

      setRecipe(normalizeRecipe(data.recipe ?? {}));
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "生成失败，请稍后再试。";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__copy">
          <p className="eyebrow">MoodChef AI 私厨</p>
          <h1 id="hero-title">今天吃点刚好适合你的</h1>
          <p className="hero__lead">
            输入心情、时间和冰箱食材，让 AI 把“随便吃点”变成一张可以马上执行的今日菜单。
          </p>
          <div className="hero__actions">
            <a className="primary-link" href="#generator">
              开始生成
            </a>
            <span className="soft-badge">本地运行 · OpenAI API</span>
          </div>
        </div>
        <div className="hero__visual" aria-label="清爽厨房食材图">
          <img
            alt="餐桌上的新鲜蔬菜、面包和厨房食材"
            src="/moodchef-hero.jpg"
          />
          <div className="menu-ticket">
            <span>Tonight</span>
            <strong>番茄抱蛋饭</strong>
            <small>18 分钟 · 简单 · 治愈</small>
          </div>
        </div>
      </section>

      <section className="generator-shell" id="generator" aria-labelledby="generator-title">
        <div className="section-heading">
          <p className="eyebrow">AI recipe generator</p>
          <h2 id="generator-title">把冰箱里的零散食材，变成一顿有情绪价值的饭。</h2>
        </div>

        <div className="workspace">
          <form className="generator-panel" onSubmit={handleSubmit}>
            <ChoiceGroup
              label="今天的状态"
              onChange={(value) => updateForm("mood", value)}
              options={moodOptions}
              value={form.mood}
            />
            <ChoiceGroup
              label="可用时间"
              onChange={(value) => updateForm("minutes", value)}
              options={minuteOptions}
              value={form.minutes}
            />
            <ChoiceGroup
              label="饮食偏好"
              onChange={(value) => updateForm("dietary", value)}
              options={dietaryOptions}
              value={form.dietary}
            />

            <label className="ingredient-field" htmlFor="ingredients">
              <span>冰箱里有什么？</span>
              <textarea
                id="ingredients"
                onChange={(event) => updateForm("ingredients", event.target.value)}
                placeholder="例如：鸡蛋、番茄、米饭、青菜"
                value={form.ingredients}
              />
            </label>

            <div className="sample-row" aria-label="示例食材">
              {sampleIngredients.map((sample) => (
                <button
                  key={sample}
                  onClick={() => updateForm("ingredients", sample)}
                  type="button"
                >
                  {sample}
                </button>
              ))}
            </div>

            {error ? <p className="error-message">{error}</p> : null}

            <button className="generate-button" disabled={isLoading} type="submit">
              {isLoading ? "正在生成菜单..." : "生成今日菜单"}
            </button>
          </form>

          <div className="result-panel">
            {recipe ? (
              <RecipeResult recipe={recipe} />
            ) : (
              <div className="empty-state">
                <p className="eyebrow">Preview</p>
                <h2>你的今日菜单会出现在这里</h2>
                <p>
                  结果会包含菜名、心情匹配理由、食材、步骤、摆盘建议和营养提示，适合直接截图展示。
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
