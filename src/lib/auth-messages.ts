/** 로그인/회원가입 오류를 사용자에게 보여줄 한국어 문장으로 바꿔요. */
export function authErrorMessage(err: { code?: string; message?: string } | null | undefined): string {
  const code = err?.code ?? "";
  const msg = (err?.message ?? "").toLowerCase();
  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) return EMAIL_NOT_CONFIRMED;
  if (code === "invalid_credentials" || msg.includes("invalid login credentials"))
    return "이메일 또는 비밀번호가 맞지 않아요.";
  if (code === "user_already_exists" || code === "email_exists" || msg.includes("already registered"))
    return "이미 가입된 이메일이에요. 로그인 탭에서 로그인해 주세요.";
  if (code === "weak_password" || msg.includes("password"))
    return "비밀번호가 너무 쉽거나 유출된 적이 있어요. 6자 이상의 다른 비밀번호를 써 주세요.";
  if (code === "email_address_invalid" || msg.includes("invalid email") || msg.includes("email address is not allowed"))
    return "이메일 주소를 다시 확인해 주세요. 실제로 메일을 받을 수 있는 주소여야 해요.";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || msg.includes("rate limit"))
    return "요청이 많아요. 잠시 후 다시 시도해 주세요.";
  return "잠시 문제가 생겼어요. 다시 시도해 주세요.";
}

/** 인증 전 로그인 시도 시 보여줄 문구 */
export const EMAIL_NOT_CONFIRMED = "이메일 인증이 필요합니다.";

/** 가입 직후 안내 팝업 문구 */
export const SIGNUP_EMAIL_SENT =
  "📧 입력하신 이메일로 인증 메일이 발송되었습니다. 이메일함(스팸함 포함)을 확인하여 인증을 완료해 주세요!";

export const NICKNAME_MAX = 12;

/** 닉네임 검사: 문제가 있으면 안내 문장, 괜찮으면 null (앞뒤 공백은 빼고 셈) */
export function nicknameError(raw: string): string | null {
  const nick = raw.trim();
  if (!nick) return "닉네임을 입력해 주세요.";
  if ([...nick].length > NICKNAME_MAX) return `닉네임은 ${NICKNAME_MAX}자 이하로 써 주세요.`;
  return null;
}

/** 헤더에 보여줄 이름: 닉네임이 있으면 닉네임, 없으면 이메일 */
export function displayName(user: { email?: string | null; user_metadata?: Record<string, unknown> } | null): string {
  const nick = user?.user_metadata?.["nickname"];
  if (typeof nick === "string" && nick.trim()) return nick.trim();
  return user?.email ?? "";
}
