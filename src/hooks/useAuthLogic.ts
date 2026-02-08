import { useState, useMemo, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/lib/session";

const authSchema = z.object({
  email: z.string().email("올바른 이메일 주소를 입력해 주세요."),
  password: z.string().min(6, "비밀번호는 최소 6자 이상이어야 합니다."),
});

export function useAuthLogic() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const redirectTo = useMemo(() => {
    const state = location.state as { redirectTo?: string } | null;
    return state?.redirectTo || "/";
  }, [location.state]);

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  const validateForm = () => {
    try {
      authSchema.parse({ email, password });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: { email?: string; password?: string } = {};
        for (const issue of error.errors) {
          if (issue.path[0] === "email") fieldErrors.email = issue.message;
          if (issue.path[0] === "password") fieldErrors.password = issue.message;
        }
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const claimGuestSession = async () => {
    const sessionId = getSessionId();
    if (!sessionId) return;

    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    
    if (!token) {
      console.warn("claim-session: No active session token found");
      return;
    }

    const { data, error } = await supabase.functions.invoke("claim-session", {
      body: { sessionId },
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (error) {
      console.warn("claim-session failed:", error.message);
      return;
    }

    const payload = data as { claimedReports?: number; claimedSurveys?: number } | null;
    const claimedReports = payload?.claimedReports ?? 0;
    const claimedSurveys = payload?.claimedSurveys ?? 0;
    if (claimedReports > 0 || claimedSurveys > 0) {
      toast({
        title: "리포트 저장 완료",
        description: `게스트 기록 ${claimedReports}건의 리포트와 ${claimedSurveys}건의 설문이 계정에 저장되었습니다.`,
      });
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    const { error } = await signIn(email, password);

    if (error) {
      setIsLoading(false);
      toast({
        variant: "destructive",
        title: "로그인 실패",
        description: error.message.includes("Invalid login credentials")
          ? "이메일 또는 비밀번호가 올바르지 않습니다."
          : error.message,
      });
      return;
    }

    await claimGuestSession();

    toast({
      title: "로그인 성공",
      description: "환영합니다.",
    });
    setIsLoading(false);
    navigate(redirectTo, { replace: true });
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    const { error } = await signUp(email, password);

    if (error) {
      setIsLoading(false);
      toast({
        variant: "destructive",
        title: "회원가입 실패",
        description: error.message.includes("already registered")
          ? "이미 등록된 이메일입니다."
          : error.message,
      });
      return;
    }

    await claimGuestSession();

    toast({
      title: "회원가입 완료",
      description: "이메일 인증 후 로그인하면 기존 게스트 리포트가 자동 연결됩니다.",
    });
    setIsLoading(false);
  };

  const handleSocialLogin = async (provider: 'naver' | 'kakao') => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: provider as any,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
        },
      });

      if (error) throw error;
    } catch (error) {
      toast({
        variant: "destructive",
        title: "로그인 실패",
        description: "소셜 로그인 중 문제가 발생했습니다.",
      });
    }
  };

  return {
    email, setEmail,
    password, setPassword,
    errors, 
    isLoading,
    handleSignIn,
    handleSignUp,
    handleSocialLogin
  };
}
