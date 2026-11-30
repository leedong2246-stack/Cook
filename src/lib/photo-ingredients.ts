// Pure helpers shared by the server function and tests.
export const MAX_IMAGE_DATA_URL = 7_000_000; // ~5MB image after base64

export function parseIngredientNames(json: string): string[] {
  try {
    const raw = (JSON.parse(json) as { ingredients?: unknown }).ingredients;
    if (!Array.isArray(raw)) return [];
    const seen = new Set<string>();
    for (const v of raw) {
      if (typeof v !== "string") continue;
      const name = v.trim().slice(0, 40);
      if (name) seen.add(name);
    }
    return [...seen].slice(0, 60);
  } catch {
    return [];
  }
}
