import { toast } from "sonner";
import { useSavings } from "@/hooks/use-savings";

export function CookingCompleteButton({ onRecorded, large = false }: { onRecorded?: () => void; large?: boolean }) {
  const { recordSaving } = useSavings();

  const complete = () => {
    const total = recordSaving();
    toast.success(`✅ 요리 완료! 누적 절약 금액은 약 ${total.toLocaleString("ko-KR")}원이에요.`);
    onRecorded?.();
  };

  return (
    <button
      type="button"
      onClick={complete}
      className={`flex w-full items-center justify-center gap-2 bg-primary font-bold text-primary-foreground shadow-glow transition hover:scale-[1.01] ${
        large ? "h-20 rounded-3xl text-xl sm:text-2xl" : "mt-2 rounded-2xl py-3 text-sm"
      }`}
    >
      ✅ 요리 완료! (식비 절약 기록)
    </button>
  );
}
