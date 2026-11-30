import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Camera, ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { analyzeSnsRecipePhoto } from "@/lib/sns-recipe.functions";
import { coupangSearchUrl, type SnsRecipeAnalysis } from "@/lib/sns-recipe";

async function toCompressedDataUrl(file: File, max = 1600): Promise<string> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.85);
    } catch {
      // Fallback to FileReader below
    }
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

export function SnsRecipeResultCard({ analysis }: { analysis: SnsRecipeAnalysis }) {
  return (
    <article className="rounded-3xl border border-border bg-card p-6 shadow-soft">
      <h3 className="font-display text-2xl font-bold text-card-foreground">{analysis.name}</h3>
      {analysis.description && (
        <p className="mt-1.5 text-sm text-muted-foreground">{analysis.description}</p>
      )}

      <div className="mt-6">
        <h4 className="mb-3 text-sm font-semibold text-card-foreground">필요한 재료 목록</h4>
        <div className="flex flex-wrap gap-2">
          {analysis.ingredients.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 rounded-full bg-tag py-1 pl-3 pr-1.5 text-sm font-medium text-tag-foreground"
            >
              <span>{item}</span>
              <a
                href={coupangSearchUrl(item)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${item} 쿠팡에서 검색`}
                className="inline-flex items-center gap-0.5 rounded-full bg-missing px-2 py-0.5 text-xs font-semibold text-missing-foreground transition hover:opacity-85"
              >
                🛒 쿠팡
              </a>
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <h4 className="mb-3 text-sm font-semibold text-card-foreground">간단한 조리 순서</h4>
        <ol className="space-y-3">
          {analysis.steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-sm text-foreground">
              <span className="h-fit shrink-0 whitespace-nowrap rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                Step {i + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}

export function SnsCaptureSection() {
  const fileRef = useRef<HTMLInputElement>(null);
  const analyze = useServerFn(analyzeSnsRecipePhoto);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<SnsRecipeAnalysis | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("사진 파일만 올릴 수 있어요.");
      return;
    }
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const dataUrl = await toCompressedDataUrl(file);
      setPreview(dataUrl);
      const res = await analyze({ data: { image: dataUrl } });
      if (res.error) setError(res.error);
      else if (res.analysis) setAnalysis(res.analysis);
    } catch {
      setError("요리 사진을 분석하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
        <h2 className="font-display text-2xl font-bold text-card-foreground">📸 SNS 요리 캡처 분석</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          유튜브나 인스타그램에서 본 요리 캡처 사진을 올리면 요리 이름, 필요한 재료, 조리 순서를 알려드려요.
        </p>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          data-testid="sns-photo-input"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />

        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background/60 p-6 text-center">
          {preview ? (
            <img
              src={preview}
              alt="업로드한 요리 사진"
              className="mb-4 max-h-72 rounded-2xl object-contain shadow-soft"
            />
          ) : (
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Camera className="h-7 w-7" />
            </div>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> 요리 사진 분석 중…
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" /> {preview ? "다른 요리 사진 올리기" : "요리 캡처 사진 올리기"}
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl bg-destructive/10 p-4 text-center text-sm text-destructive">
          {error}
        </p>
      )}

      {analysis && <SnsRecipeResultCard analysis={analysis} />}
    </section>
  );
}