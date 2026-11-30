import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { addSaving, MEAL_SAVING_AMOUNT } from "@/lib/savings";
import { LOCAL_KEYS } from "@/lib/local-store";
import { clearGuestData } from "@/lib/kitchen";
import { useSavings } from "@/hooks/use-savings";

beforeEach(() => window.localStorage.clear());

describe("식비 절약 기록", () => {
  it("요리 완료 1회는 12,000원으로 계산한다", () => {
    expect(MEAL_SAVING_AMOUNT).toBe(12_000);
    expect(addSaving(0)).toBe(12_000);
  });

  it("완료할 때마다 기존 금액에 12,000원을 누적한다", () => {
    expect(addSaving(12_000)).toBe(24_000);
  });

  it("누적 금액을 localStorage에 저장하고 다시 열 때 복원한다", async () => {
    const first = renderHook(() => useSavings());
    act(() => first.result.current.recordSaving());
    expect(JSON.parse(window.localStorage.getItem(LOCAL_KEYS.savings)!)).toBe(12_000);
    first.unmount();

    const again = renderHook(() => useSavings());
    await waitFor(() => expect(again.result.current.total).toBe(12_000));
  });

  it("완료 버튼의 기록을 다른 화면의 금액에도 바로 반영한다", () => {
    const banner = renderHook(() => useSavings());
    const button = renderHook(() => useSavings());
    act(() => button.result.current.recordSaving());
    expect(banner.result.current.total).toBe(12_000);
    expect(banner.result.current.meals).toBe(1);
  });

  it("로그인 후 게스트 데이터를 가져와도 절약 금액은 지우지 않는다", () => {
    window.localStorage.setItem(LOCAL_KEYS.savings, "24000");
    clearGuestData();
    expect(JSON.parse(window.localStorage.getItem(LOCAL_KEYS.savings)!)).toBe(24_000);
  });
});
