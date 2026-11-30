import { LOCAL_KEYS, readLocal, replaceLocal, type Validator } from "@/lib/local-store";

export const MEAL_SAVING_AMOUNT = 12_000;

export const savingsValidator: Validator<number> = (value) =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;

export function addSaving(current: number): number {
  return (savingsValidator(current) ?? 0) + MEAL_SAVING_AMOUNT;
}

export function completedMeals(total: number): number {
  return Math.floor(total / MEAL_SAVING_AMOUNT);
}

/** 가장 최근 저장값에 1회 절약액을 더하고, 열린 화면들에도 변경을 알려요. */
export function recordMealSaving(): number {
  const next = addSaving(readLocal(LOCAL_KEYS.savings, savingsValidator, 0));
  replaceLocal(LOCAL_KEYS.savings, next);
  return next;
}
