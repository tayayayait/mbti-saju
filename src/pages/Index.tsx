import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { MainLayout } from '@/components/layout/MainLayout';
import { useAuth } from '@/hooks/useAuth';
import { Sparkles, Brain, Users, TrendingUp, ArrowRight, Star, Activity, ArrowUpRight } from 'lucide-react';

export default function Index() {
  const { user } = useAuth();

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#1a1b2e] text-white pt-20">
         {/* Constellation Background */}
         <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-[20%] left-[20%] w-2 h-2 bg-purple-400 rounded-full shadow-[0_0_10px_#c084fc] animate-pulse" />
            <div className="absolute top-[30%] right-[30%] w-1.5 h-1.5 bg-indigo-400 rounded-full shadow-[0_0_10px_#818cf8] animate-pulse delay-75" />
            <div className="absolute bottom-[20%] left-[40%] w-2.5 h-2.5 bg-violet-400 rounded-full shadow-[0_0_15px_#a78bfa] animate-pulse delay-150" />
            {/* Connecting Lines (SVG overlay could replace this for real lines) */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-violet-600/20 to-indigo-600/20 rounded-full blur-[120px]" />
         </div>

         <div className="container relative z-10 text-center px-4">
             <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-sm font-medium mb-8 text-violet-300">
                <Sparkles className="h-4 w-4" />
                <span>AI 기반 통합 분석</span>
             </div>

             <h1 className="text-5xl md:text-7xl font-bold font-space-grotesk tracking-tight leading-[1.1] mb-6">
                데이터 + 운명 <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-amber-200">당신의 과학</span>
             </h1>

             <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                사주, MBTI, 그리고 인지 패턴 분석의 융합을 통해 당신의 숨겨진 잠재력을 발견하세요.
             </p>

             <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="h-14 px-8 text-lg rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:scale-105 transition-transform shadow-[0_0_30px_rgba(124,58,237,0.4)] border-none">
                    <Link to="/survey">
                        분석 시작하기
                        <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
                {!user && (
                    <Button asChild variant="outline" size="lg" className="h-14 px-8 text-lg rounded-full border-white/20 bg-white/5 hover:bg-white/10 text-white backdrop-blur-md">
                        <Link to="/auth">로그인</Link>
                    </Button>
                )}
             </div>
         </div>

         {/* Scroll Indicator */}
         <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-slate-500">
            <div className="w-6 h-10 rounded-full border-2 border-slate-700 flex justify-center p-1">
                <div className="w-1 h-3 bg-slate-500 rounded-full" />
            </div>
         </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-[#1a1b2e] relative">
         <div className="container px-4">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 {/* Card 1: Saju */}
                 <div className="group relative p-[1px] rounded-3xl bg-gradient-to-b from-white/10 to-transparent hover:from-violet-500/50 transition-all duration-500">
                     <div className="relative h-full bg-[#131421] rounded-[23px] p-8 overflow-hidden">
                         <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 transition-transform">
                             <Star className="w-6 h-6" />
                         </div>
                         <h3 className="text-xl font-bold text-white mb-3">정밀 사주 분석</h3>
                         <p className="text-slate-400 leading-relaxed">
                             생년월일시를 분 단위까지 분석하여 당신의 타고난 에너지 흐름과 오행의 균형을 밝혀냅니다.
                         </p>
                         <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl group-hover:bg-amber-500/20 transition-colors" />
                     </div>
                 </div>

                 {/* Card 2: MBTI */}
                 <div className="group relative p-[1px] rounded-3xl bg-gradient-to-b from-white/10 to-transparent hover:from-indigo-500/50 transition-all duration-500">
                     <div className="relative h-full bg-[#131421] rounded-[23px] p-8 overflow-hidden">
                         <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                             <Users className="w-6 h-6" />
                         </div>
                         <h3 className="text-xl font-bold text-white mb-3">MBTI 시너지</h3>
                         <p className="text-slate-400 leading-relaxed">
                             당신의 심리 유형과 사주 운명을 연결하여 진정한 행동 양식을 찾아냅니다.
                         </p>
                         <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors" />
                     </div>
                 </div>

                 {/* Card 3: Cognitive */}
                 <div className="group relative p-[1px] rounded-3xl bg-gradient-to-b from-white/10 to-transparent hover:from-emerald-500/50 transition-all duration-500">
                     <div className="relative h-full bg-[#131421] rounded-[23px] p-8 overflow-hidden">
                         <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-6 group-hover:scale-110 transition-transform">
                             <Brain className="w-6 h-6" />
                         </div>
                         <h3 className="text-xl font-bold text-white mb-3">인지 패턴</h3>
                         <p className="text-slate-400 leading-relaxed">
                             당신의 사고 과정을 해독하여 나쁜 습관을 끊고 의사결정을 최적화하도록 돕습니다.
                         </p>
                         <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-colors" />
                     </div>
                 </div>
             </div>
         </div>
      </section>

      {/* How It Works */}
      <section className="py-32 bg-slate-50 relative overflow-hidden">
          <div className="container px-4">
              <div className="text-center max-w-2xl mx-auto mb-20">
                  <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6">분석 프로세스</h2>
                  <p className="text-slate-500 text-lg">단 4단계로 완성되는 자아 발견의 여정</p>
              </div>

              <div className="relative">
                  {/* Conf Line */}
                  <div className="hidden md:block absolute top-[60px] left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-200 to-transparent dashed-line" />

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                      {[
                          { step: "01", title: "생년월일", desc: "정확한 태어난 시간과 장소를 입력합니다." },
                          { step: "02", title: "MBTI 유형", desc: "당신의 성격 유형을 선택합니다." },
                          { step: "03", title: "설문", desc: "인지 패턴 질문에 답변합니다." },
                          { step: "04", title: "리포트", desc: "통합 분석 리포트를 확인합니다." }
                      ].map((item, i) => (
                          <div key={i} className="relative flex flex-col items-center text-center group">
                              <div className="w-24 h-8 bg-white rounded-full border border-indigo-100 flex items-center justify-center mb-8 shadow-sm z-10 group-hover:scale-110 transition-transform">
                                  <span className="text-sm font-bold text-indigo-600">{item.step}</span>
                              </div>
                              <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                              <p className="text-slate-500">{item.desc}</p>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 bg-[#1a1b2e] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-violet-900/20 to-transparent" />
          <div className="container relative z-10 text-center">
              <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 tracking-tight">당신의 운명을 해석할 준비가 되셨나요?</h2>
              <p className="text-slate-400 text-lg mb-12 max-w-2xl mx-auto">
                  과학적인 사주 접근법을 통해 진정한 잠재력을 발견한 수천 명의 사람들과 함께하세요.
              </p>
              <Button asChild size="lg" className="h-16 px-12 text-xl rounded-full bg-white text-indigo-900 hover:bg-slate-100 hover:scale-105 transition-all shadow-2xl">
                  <Link to="/survey">
                      무료 분석 시작하기
                      <ArrowRight className="ml-2 h-6 w-6" />
                  </Link>
              </Button>
          </div>
      </section>
    </MainLayout>
  );
}
