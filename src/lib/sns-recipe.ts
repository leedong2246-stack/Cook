// Pure types and helpers shared by the SNS dish analyzer, UI, and tests.
export interface SnsRecipeAnalysis {
  name: string;
  description: string;
  ingredients: string[];
  steps: string[];
}

export function coupangSearchUrl(ingredient: string): string {
  return `https://www.coupang.com/np/search?q=${encodeURIComponent(ingredient.trim())}`;
}

export function parseSnsRecipeAnalysis(json: string): SnsRecipeAnalysis | null {
  try {
    const raw = JSON.parse(json) as Partial<Record<keyof SnsRecipeAnalysis, unknown>>;
    const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 80) : "";
    const description = typeof raw.description === "string" ? raw.description.trim().slice(0, 200) : "";
    const seen = new Set<string>();
    if (Array.isArray(raw.ingredients)) {
      for (const v of raw.ingredients) {
        if (typeof v !== "string") continue;
        const item = v.trim().slice(0, 40);
        if (item) seen.add(item);
      }
    }
    const steps = Array.isArray(raw.steps)
      ? raw.steps
          .filter((v): v is string => typeof v === "string")
          .map((s) => s.trim().replace(/^step\s*\d+\s*[:.)-]?\s*/i, ""))
          .filter(Boolean)
          .slice(0, 10)
      : [];
    if (!name || steps.length === 0) return null;
    return {
      name,
      description,
      ingredients: [...seen].slice(0, 30),
      steps,
    };
  } catch {
    return null;
  }
}