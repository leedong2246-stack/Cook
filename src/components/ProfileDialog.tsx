import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { authErrorMessage, displayName, nicknameError, NICKNAME_MAX } from "@/lib/auth-messages";

const FIELD =
  "w-full rounded-2xl border border-input bg-background px-4 py-3 text-foreground outline-none focus:ring-2 focus:ring-info";

/** 로그인한 사용자가 닉네임을 바꾸는 '프로필 수정' 팝업 */
export function ProfileDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { user, updateNickname } = useAuth();
  const [nickname, setNickname] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      const current = user?.user_metadata?.["nickname"];
      setNickname(typeof current === "string" ? current : "");
      setError(null);
      setSaving(false);
    }
  }, [open, user]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const problem = nicknameError(nickname);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateNickname(nickname);
      toast.success(`닉네임을 '${nickname.trim()}'(으)로 바꿨어요.`);
      onOpenChange(false);
    } catch (err) {
      setError(authErrorMessage(err as { code?: string; message?: string }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">프로필 수정</DialogTitle>
          <DialogDescription>
            {user?.email} 계정의 닉네임이에요. 헤더에 "👋 {displayName(user)}님"으로 보여요.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-foreground">닉네임</span>
            <input
              type="text"
              required
              maxLength={NICKNAME_MAX}
              autoComplete="nickname"
              placeholder={`${NICKNAME_MAX}자 이하`}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className={FIELD}
            />
          </label>
          {error && (
            <p role="alert" className="rounded-2xl bg-urgent-soft px-4 py-2.5 text-sm text-urgent">
              {error}
            </p>
          )}
          <Button type="submit" variant="info" size="lg" className="mt-2 w-full" disabled={saving}>
            {saving ? "저장 중…" : "저장"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
