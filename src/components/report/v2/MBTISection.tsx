import { MbtiSummarySection } from "@/lib/types";
import { Brain, Check, Zap, Lightbulb, BrainCircuit, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface MBTISectionProps {
  mbtiSummary: MbtiSummarySection | undefined;
}

export function MBTISection({ mbtiSummary }: MBTISectionProps) {
  if (!mbtiSummary) return null;

  return (
    <section id="mbti" className="w-full max-w-7xl mx-auto px-6 md:px-20 py-12 md:py-20 flex flex-col items-center relative">
        {/* Abstract Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
        
        <div className="z-10 w-full flex flex-col md:flex-row gap-12 md:gap-24 items-start justify-center">
            {/* Left Column: Type */}
            <div className="flex flex-col flex-1 items-center md:items-start text-center md:text-left">
       {/* Decorative Elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/5 rounded-full blur-[120px] -z-10 pointer-events-none"></div>

      <div className="text-center mb-12 animate-fade-in-up">
        <Badge variant="outline" className="mb-4 border-primary/20 text-primary bg-primary/5 px-4 py-1.5 text-sm uppercase tracking-widest backdrop-blur-sm">
          심리적 원형 (Psychological Archetype)
        </Badge>
        
        {/* Giant Typography */}
        <h1 className="text-[100px] md:text-[180px] font-bold leading-[0.85] tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-slate-900 via-slate-800 to-slate-500 drop-shadow-sm select-none">
          {mbtiSummary.type}
        </h1>
        <h2 className="text-3xl md:text-4xl font-bold mt-4 mb-2 text-slate-900">{mbtiSummary.title}</h2>
        <p className="text-slate-600 max-w-2xl mx-auto text-lg leading-relaxed">
           당신의 성격 유형은 세상과 상호작용하는 방식을 보여줍니다.
        </p>
      </div>

       {/* Traits Grid */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full animate-fade-in-up delay-200">
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-2 items-center text-center bg-white/40 backdrop-blur-md border border-white/20 shadow-sm hover:border-primary/30 transition-colors">
              <div className="p-3 rounded-full bg-blue-500/10 text-blue-600 mb-2">
                  <BrainCircuit className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">정신 (Mind)</span>
              <h3 className="text-xl font-bold text-slate-900">분석적</h3>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-2 items-center text-center bg-white/40 backdrop-blur-md border border-white/20 shadow-sm hover:border-primary/30 transition-colors">
               <div className="p-3 rounded-full bg-purple-500/10 text-purple-600 mb-2">
                  <Zap className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">에너지 (Energy)</span>
              <h3 className="text-xl font-bold text-slate-900">직관적</h3>
          </div>
           <div className="glass-panel p-6 rounded-2xl flex flex-col gap-2 items-center text-center bg-white/40 backdrop-blur-md border border-white/20 shadow-sm hover:border-primary/30 transition-colors">
               <div className="p-3 rounded-full bg-green-500/10 text-green-600 mb-2">
                  <Heart className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">본성 (Nature)</span>
              <h3 className="text-xl font-bold text-slate-900">감정형</h3>
          </div>
           <div className="glass-panel p-6 rounded-2xl flex flex-col gap-2 items-center text-center bg-white/40 backdrop-blur-md border border-white/20 shadow-sm hover:border-primary/30 transition-colors">
               <div className="p-3 rounded-full bg-orange-500/10 text-orange-600 mb-2">
                  <Lightbulb className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">전술 (Tactics)</span>
              <h3 className="text-xl font-bold text-slate-900">탐색형</h3>
          </div>
       </div>

      {/* Core Traits List */}
      <div className="mt-12 max-w-4xl w-full glass-panel p-8 rounded-3xl bg-white/40 backdrop-blur-md border border-white/20 shadow-sm animate-fade-in-up delay-300">
         <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <span className="w-1.5 h-8 bg-primary rounded-full"></span>
            핵심 특징
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-12">
            {mbtiSummary.traits.map((trait, index) => (
                <div key={index} className="flex items-start gap-4 p-4 rounded-xl hover:bg-white/50 transition-colors">
                    <div className="mt-1 p-1 rounded-full bg-primary/10 text-primary">
                        <Check className="w-4 h-4" />
                    </div>
                    <p className="text-slate-700 font-medium leading-relaxed">{trait}</p>
                </div>
            ))}
         </div>
      </div>
            </div>

            {/* Right Column: Traits */}
            <div className="flex-1 w-full max-w-md">
                <div className="bg-[#1e1a26] border border-[#2d2839] rounded-2xl p-8 shadow-2xl relative overflow-hidden group bg-white/5 backdrop-blur-md">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-primary/20 transition-all duration-700"></div>
                     <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-primary" />
                        주요 특성
                     </h3>
                     <ul className="flex flex-col gap-5">
                        {mbtiSummary.traits.map((trait, index) => (
                            <li key={index} className="flex items-start gap-4 group/item">
                                <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center border border-primary/30 group-hover/item:border-primary transition-colors">
                                    <Check className="w-3 h-3 text-primary" />
                                </div>
                                <div>
                                    <h4 className="text-white font-semibold text-lg">{trait}</h4>
                                </div>
                            </li>
                        ))}
                     </ul>
                </div>
            </div>
        </div>
    </section>
  );
}
