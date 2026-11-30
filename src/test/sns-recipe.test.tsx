import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { coupangSearchUrl, parseSnsRecipeAnalysis } from "@/lib/sns-recipe";
import { SnsRecipeResultCard } from "@/components/SnsCaptureSection";

describe("SNS 요리 캡처 분석 파서 및 쿠팡 링크", () => {
  it("JSON 응답을 정리하고 중복 재료와 Step 접두사를 정규화한다", () => {
    const parsed = parseSnsRecipeAnalysis(
      JSON.stringify({
        name: "  김치볶음밥 ",
        description: "매콤하고 고소한 한 그릇 요리예요.",
        ingredients: ["김치", "밥", "김치", " ", "계란"],
        steps: ["Step 1: 김치를 잘게 썰어요.", "팬에 볶아주세요."],
      }),
    );
    expect(parsed).toEqual({
      name: "김치볶음밥",
      description: "매콤하고 고소한 한 그릇 요리예요.",
      ingredients: ["김치", "밥", "계란"],
      steps: ["김치를 잘게 썰어요.", "팬에 볶아주세요."],
    });
  });

  it("잘못된 JSON이면 null을 반환한다", () => {
    expect(parseSnsRecipeAnalysis("not-json")).toBeNull();
    expect(parseSnsRecipeAnalysis(JSON.stringify({ name: "", steps: [] }))).toBeNull();
  });

  it("결과 카드에 요리 이름, 설명, 조리 순서, 각 재료의 쿠팡 새 탭 링크를 표시한다", () => {
    render(
      <SnsRecipeResultCard
        analysis={{
          name: "명란 크림 파스타",
          description: "짭조름한 명란과 고소한 크림이 어우러진 파스타예요.",
          ingredients: ["파스타면", "명란젓", "생크림"],
          steps: ["면을 8분간 삶아요.", "생크림과 명란을 넣고 버무려요."],
        }}
      />,
    );

    expect(screen.getByText("명란 크림 파스타")).toBeInTheDocument();
    expect(screen.getByText("짭조름한 명란과 고소한 크림이 어우러진 파스타예요.")).toBeInTheDocument();
    expect(screen.getByText("Step 1")).toBeInTheDocument();
    expect(screen.getByText("Step 2")).toBeInTheDocument();

    const link = screen.getByRole("link", { name: "명란젓 쿠팡에서 검색" });
    expect(link).toHaveAttribute("href", coupangSearchUrl("명란젓"));
    expect(link).toHaveAttribute("href", `https://www.coupang.com/np/search?q=${encodeURIComponent("명란젓")}`);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveTextContent("🛒 쿠팡");
  });
});