import { useSavings } from "@/hooks/use-savings";

export function SavingsBanner() {
  const { total, meals } = useSavings();

  return (
    <section aria-live="polite" className="mb-6 rounded-3xl border border-border bg-secondary/60 px-6 py-5 text-center shadow-soft">
      <p className="font-display text-lg font-bold text-secondary-foreground sm:text-xl">
        💰 지금까지 냉장고 파먹기로 약 {total.toLocaleString("ko-KR")}원을 아꼈어요!
      </p>
      <p className="mt-1 text-xs text-muted-foreground">요리 완료 {meals}회 · 1회당 약 12,000원 기준</p>
    </section>
  );
}
