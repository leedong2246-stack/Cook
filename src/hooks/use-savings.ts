import { useCallback, useEffect, useState } from "react";
import { LOCAL_KEYS, readLocal, subscribeLocal } from "@/lib/local-store";
import { completedMeals, recordMealSaving, savingsValidator } from "@/lib/savings";

/** 이 브라우저에 누적되는 식비 절약 금액. 다른 탭과 완료 버튼의 변경도 바로 반영해요. */
export function useSavings() {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const sync = () => setTotal(readLocal(LOCAL_KEYS.savings, savingsValidator, 0));
    sync();
    return subscribeLocal(LOCAL_KEYS.savings, sync);
  }, []);

  const recordSaving = useCallback(() => {
    const next = recordMealSaving();
    setTotal(next);
    return next;
  }, []);

  return { total, meals: completedMeals(total), recordSaving };
}
