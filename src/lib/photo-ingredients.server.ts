import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { parseIngredientNames } from "@/lib/photo-ingredients";

export async function extractIngredientsFromImage(
  imageDataUrl: string,
): Promise<{ ingredients: string[]; error?: string }> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "사진(영수증 또는 냉장고 속)에 보이는 식재료 이름만 한국어 일반명으로 추출하세요. 브랜드명, 가격, 수량, 비식품은 빼세요. 예: '서울우유 1L' → '우유'.",
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: "이 사진 속 식재료 이름을 알려주세요." },
            { type: "input_image", image_url: imageDataUrl, detail: "auto" },
          ],
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "ingredients",
          strict: true,
          schema: {
            type: "object",
            properties: { ingredients: { type: "array", items: { type: "string" } } },
            required: ["ingredients"],
            additionalProperties: false,
          },
        },
      },
    });
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
    return { ingredients: parseIngredientNames(text) };
  } catch (e) {
    if (e instanceof GatewayError) console.error("photo ingredients failed", e.code, e.httpStatus);
    else console.error("photo ingredients failed", e);
    return { ingredients: [], error: "사진을 분석하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
