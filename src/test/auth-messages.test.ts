import { describe, it, expect } from "vitest";
import { authErrorMessage, displayName, nicknameError } from "@/lib/auth-messages";

describe("이메일 인증 전 로그인", () => {
  it("인증 안 된 계정은 '이메일 인증이 필요합니다.'", () => {
    expect(authErrorMessage({ code: "email_not_confirmed", message: "Email not confirmed" })).toBe(
      "이메일 인증이 필요합니다.",
    );
  });
});

describe("가입 안내", () => {
  it("메일을 받을 수 없는 주소는 주소 확인 안내", () => {
    expect(
      authErrorMessage({ code: "unknown", message: "This email address is not allowed. Placeholder, reserved..." }),
    ).toBe("이메일 주소를 다시 확인해 주세요. 실제로 메일을 받을 수 있는 주소여야 해요.");
  });
});

describe("닉네임 검사", () => {
  it("비어 있으면 안 됨 (공백만 있어도)", () => {
    expect(nicknameError("   ")).toBe("닉네임을 입력해 주세요.");
  });
  it("12자까지 허용", () => {
    expect(nicknameError("가나다라마바사아자차카타")).toBeNull();
  });
  it("13자는 거절", () => {
    expect(nicknameError("가나다라마바사아자차카타파")).toBe("닉네임은 12자 이하로 써 주세요.");
  });
});

describe("로그인 오류 안내", () => {
  it("잘못된 이메일/비밀번호", () => {
    expect(authErrorMessage({ code: "invalid_credentials" })).toBe("이메일 또는 비밀번호가 맞지 않아요.");
  });
  it("이미 가입된 이메일", () => {
    expect(authErrorMessage({ code: "user_already_exists" })).toBe(
      "이미 가입된 이메일이에요. 로그인 탭에서 로그인해 주세요.",
    );
  });
});

describe("헤더 이름 표시", () => {
  it("닉네임이 있으면 닉네임", () => {
    expect(displayName({ email: "a@b.com", user_metadata: { nickname: "자취9단" } })).toBe("자취9단");
  });
  it("닉네임이 없으면 이메일", () => {
    expect(displayName({ email: "a@b.com", user_metadata: {} })).toBe("a@b.com");
  });
});
