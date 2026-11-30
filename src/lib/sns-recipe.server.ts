import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { parseSnsRecipeAnalysis, type SnsRecipeAnalysis } from "@/lib/sns-recipe";

export async function analyzeSnsDishImage(
  imageDataUrl: string,
): Promise<{ analysis: SnsRecipeAnalysis | null; error?: string }> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "당신은 한국 요리 전문가입니다. 유튜브나 인스타그램 등에서 캡처한 요리 사진을 보고 다음 정보를 한국어 JSON으로 분석하세요. " +
        "name: 사진 속 추측되는 요리 이름. " +
        "description: 요리의 특징을 담은 친근한 한 줄 설명. " +
        "ingredients: 이 요리를 만들 때 필요한 핵심 재료 목록(쇼핑몰에서 바로 검색할 수 있도록 수량·브랜드 없이 '삼겹살', '김치', '대파' 같은 일반 재료명만 3~12개). " +
        "steps: 집에서 따라 만들기 쉬운 간단한 단계별 조리 순서 3~6단계('Step 1' 같은 번호 접두사 없이 내용만 작성).",
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: "이 요리 사진을 분석해서 요리 이름, 한 줄 설명, 필요한 재료 목록, 단계별 조리 순서를 알려주세요." },
            { type: "input_image", image_url: imageDataUrl, detail: "auto" },
          ],
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "sns_recipe_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              name: { type: "string" },
              description: { type: "string" },
              ingredients: { type: "array", items: { type: "string" } },
              steps: { type: "array", items: { type: "string" } },
            },
            required: ["name", "description", "ingredients", "steps"],
            additionalProperties: false,
          },
        },
      },
    });

    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }

    const analysis = parseSnsRecipeAnalysis(text);
    if (!analysis) {
      return { analysis: null, error: "사진에서 요리 정보를 읽어내지 못했어요. 요리가 잘 보이는 사진으로 다시 올려 주세요." };
    }
    return { analysis };
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("sns dish analysis failed", e.code, e.httpStatus);
      if (e.httpStatus === 429) return { analysis: null, error: "요청이 많아요. 잠시 후 다시 시도해 주세요." };
      if (e.httpStatus === 402) return { analysis: null, error: "AI 사용 크레딧이 부족해요." };
    } else {
      console.error("sns dish analysis failed", e);
    }
    return { analysis: null, error: "요리 사진을 분석하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}