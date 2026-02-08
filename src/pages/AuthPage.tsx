import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useAuthLogic } from "@/hooks/useAuthLogic";

export default function AuthPage() {
  const {
    email, setEmail,
    password, setPassword,
    errors,
    isLoading,
    handleSignIn,
    handleSignUp,
    handleSocialLogin
  } = useAuthLogic();

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#1a1b2e] relative overflow-hidden font-space-grotesk">
      {/* Ambient Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-purple-900/40 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-900/30 blur-[100px] pointer-events-none" />
      
      {/* Back to Home */}
      <div className="absolute top-6 left-6 z-20">
        <Button variant="ghost" size="sm" asChild className="text-white hover:bg-white/10 hover:text-white">
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              홈으로 돌아가기
            </Link>
        </Button>
      </div>

      <div className="w-full max-w-md z-10 relative animate-fade-in">
        {/* Glass Card */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-8 pb-6 text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(124,58,237,0.5)]">
              <span className="text-white font-bold text-xl">D</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">어낼리시스 히어로</h1>
            <p className="text-slate-400 text-sm">당신의 운명 데이터에 연결하세요</p>
          </div>

          <div className="px-8 pb-8">
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-white/5 p-1 rounded-xl mb-6">
                <TabsTrigger 
                  value="signin" 
                  className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white text-slate-400 transition-all"
                >
                  로그인
                </TabsTrigger>
                <TabsTrigger 
                  value="signup" 
                  className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white text-slate-400 transition-all"
                >
                  회원가입
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="space-y-4">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email" className="text-slate-300 text-xs uppercase tracking-wider">이메일</Label>
                    <div className="relative group">
                        <Input
                        id="signin-email"
                        type="email"
                        placeholder="example@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoading}
                        className="bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50 focus:ring-violet-500/20 transition-all rounded-xl pl-4"
                        />
                    </div>
                    {errors.email && <p className="text-xs text-red-400">{errors.email}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signin-password" className="text-slate-300 text-xs uppercase tracking-wider">비밀번호</Label>
                    <Input
                      id="signin-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      className="bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50 focus:ring-violet-500/20 transition-all rounded-xl pl-4"
                    />
                    {errors.password && <p className="text-xs text-red-400">{errors.password}</p>}
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-90 text-white font-medium py-6 rounded-xl shadow-[0_0_20px_rgba(124,58,237,0.3)] transition-all hover:scale-[1.02]" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        처리 중...
                      </>
                    ) : (
                      "분석 시작"
                    )}
                  </Button>
                </form>

                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-white/10" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#1a1b2e] px-2 text-slate-500">또는 소셜 계정으로 계속하기</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className="w-full bg-[#03C75A] hover:bg-[#03C75A]/90 text-white border-none h-12 rounded-xl"
                    onClick={() => handleSocialLogin('naver')}
                    disabled={isLoading}
                  >
                    네이버
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full bg-[#FEE500] hover:bg-[#FEE500]/90 text-black border-none h-12 rounded-xl"
                    onClick={() => handleSocialLogin('kakao')}
                    disabled={isLoading}
                  >
                    카카오
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="signup" className="space-y-4">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-slate-300 text-xs uppercase tracking-wider">이메일</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="example@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      className="bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50 focus:ring-violet-500/20 transition-all rounded-xl pl-4"
                    />
                    {errors.email && <p className="text-xs text-red-400">{errors.email}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-slate-300 text-xs uppercase tracking-wider">비밀번호</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="6자 이상 입력"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      className="bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-violet-500/50 focus:ring-violet-500/20 transition-all rounded-xl pl-4"
                    />
                    {errors.password && <p className="text-xs text-red-400">{errors.password}</p>}
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-90 text-white font-medium py-6 rounded-xl shadow-[0_0_20px_rgba(124,58,237,0.3)] transition-all hover:scale-[1.02]" 
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        계정 생성 중...
                      </>
                    ) : (
                      "계정 생성"
                    )}
                  </Button>
                </form>

                <div className="text-center mt-6">
                    <p className="text-slate-500 text-xs">가입 시 서비스 이용약관에 동의하게 됩니다.</p>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
