import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ingredientsFromPhoto } from "@/lib/photo-ingredients.functions";

// Shrinks the photo in the browser so uploads stay small and fast.
async function toDataUrl(file: File, max = 1600): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function PhotoIngredientButton({ onFound }: { onFound: (names: string[]) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const analyze = useServerFn(ingredientsFromPhoto);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("사진 파일만 올릴 수 있어요.");
      return;
    }
    setBusy(true);
    try {
      const image = await toDataUrl(file);
      const res = await analyze({ data: { image } });
      if (res.error) toast.error(res.error);
      else if (!res.ingredients.length) toast("사진에서 식재료를 찾지 못했어요.");
      else {
        onFound(res.ingredients);
        toast.success(`재료 ${res.ingredients.length}개를 추가했어요: ${res.ingredients.join(", ")}`);
      }
    } catch {
      toast.error("사진을 분석하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        data-testid="photo-input"
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => fileRef.current?.click()}
        className="shrink-0 whitespace-nowrap rounded-2xl border border-input bg-background px-3 py-3 text-sm font-medium text-foreground transition hover:bg-accent disabled:opacity-60"
      >
        {busy ? "🔍 분석 중..." : "📷 사진으로 추가"}
      </button>
    </>
  );
}
