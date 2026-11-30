import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { RecipeCard } from "@/components/RecipeCard";
import type { Recipe } from "@/lib/recipes.functions";

const sampleRecipe: Recipe = {
  name: "계란볶음밥",
  emoji: "🍳",
  description: "간단한 한 그릇",
  difficulty: "쉬움",
  timeMinutes: 10,
  categories: ["한식"],
  usedIngredients: ["계란", "밥"],
  extraIngredients: ["대파", "참기름"],
  extraTip: "대파를 볶아 파기름을 내세요.",
  steps: ["팬에 기름을 두르고 대파를 볶아요."],
};

describe("부족한 재료 쿠팡 장보기 링크", () => {
  it("부족한 재료 태그가 새 탭 쿠팡 검색 링크로 연결된다", () => {
    render(<RecipeCard recipe={sampleRecipe} index={0} saved={false} onToggleSave={vi.fn()} />);

    const link = screen.getByRole("link", { name: "대파 쿠팡에서 검색" });
    expect(link).toHaveAttribute("href", `https://www.coupang.com/np/search?q=${encodeURIComponent("대파")}`);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveTextContent("🛒");
  });
});