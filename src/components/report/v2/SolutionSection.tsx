import { useState } from "react";
import { PersonalizedSolutionsSection, Recommendation } from "@/lib/types";
import { CheckCircle2, Home, MessageSquare, Info, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SolutionSectionProps {
  solutions?: PersonalizedSolutionsSection;
}

export function SolutionSection({ solutions }: SolutionSectionProps) {
  const [activeTab, setActiveTab] = useState<'habits' | 'environment' | 'communication'>('habits');

  if (!solutions) return null;

  const currentRecommendations: Recommendation[] = solutions[activeTab] || [];

  return (
    <section id="solutions" className="flex-1 flex flex-col relative overflow-hidden min-h-screen py-12 px-4 lg:px-20 max-w-[1400px] mx-auto w-full">
         <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
         
         <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 z-10 shrink-0">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-primary/80 text-sm font-medium tracking-wider uppercase mb-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>솔루션 아키타입</span>
                </div>
                <h1 className="text-slate-900 text-4xl md:text-5xl font-bold font-display tracking-tight leading-tight">
                    {solutions.title}
                </h1>
                <p className="text-slate-600 text-base md:text-lg max-w-2xl mt-1">
                   당신의 고유한 구성에 맞춘 실천적 전략.
                </p>
            </div>
         </div>

         {/* Tabs */}
         <div className="border-b border-slate-200 z-10 shrink-0 mb-8">
            <div className="flex gap-8 overflow-x-auto">
                <button 
                    onClick={() => setActiveTab('habits')}
                    className={cn(
                        "flex items-center gap-2 px-4 py-3 text-sm font-bold font-display tracking-wide transition-all border-b-2 whitespace-nowrap",
                        activeTab === 'habits' ? "text-primary border-primary bg-primary/5" : "text-slate-500 border-transparent hover:text-slate-900 hover:bg-white/50"
                    )}
                >
                    <CheckCircle2 className="w-5 h-5" />
                    데일리 습관
                </button>
                 <button 
                    onClick={() => setActiveTab('environment')}
                    className={cn(
                        "flex items-center gap-2 px-4 py-3 text-sm font-bold font-display tracking-wide transition-all border-b-2 whitespace-nowrap",
                        activeTab === 'environment' ? "text-primary border-primary bg-primary/5" : "text-slate-500 border-transparent hover:text-slate-900 hover:bg-white/50"
                    )}
                >
                    <Home className="w-5 h-5" />
                    환경 조성
                </button>
                 <button 
                    onClick={() => setActiveTab('communication')}
                    className={cn(
                        "flex items-center gap-2 px-4 py-3 text-sm font-bold font-display tracking-wide transition-all border-b-2 whitespace-nowrap",
                        activeTab === 'communication' ? "text-primary border-primary bg-primary/5" : "text-slate-500 border-transparent hover:text-slate-900 hover:bg-white/50"
                    )}
                >
                    <MessageSquare className="w-5 h-5" />
                    의사소통
                </button>
            </div>
         </div>

         {/* Content */}
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 z-10">
            {currentRecommendations.map((item, index) => (
                <div key={index} className="glass-panel flex flex-col group hover:border-primary/40 transition-all duration-300 bg-white/60 backdrop-blur-md border border-white/40 rounded-xl overflow-hidden shadow-sm">
                    <div className="h-32 w-full bg-gradient-to-br from-primary/10 to-purple-500/10 relative">
                         <div className="absolute bottom-3 left-4 flex items-center gap-2">
                            <span className={cn(
                                "text-xs px-2 py-1 rounded border",
                                item.difficulty === 'easy' ? "bg-green-500/10 text-green-700 border-green-500/20" : 
                                item.difficulty === 'medium' ? "bg-yellow-500/10 text-yellow-700 border-yellow-500/20" :
                                "bg-red-500/10 text-red-700 border-red-500/20"
                            )}>
                                {item.difficulty === 'easy' ? '쉬움' : item.difficulty === 'medium' ? '보통' : '어려움'}
                            </span>
                             <span className="bg-white/50 text-slate-700 text-xs px-2 py-1 rounded backdrop-blur-sm shadow-sm">{item.time_to_start}</span>
                         </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-xl font-bold text-slate-900 font-display">{item.title}</h3>
                             <div className="text-primary hover:text-slate-900 transition-colors">
                                <Info className="w-5 h-5" />
                            </div>
                        </div>
                        <p className="text-slate-600 text-sm mb-4 line-clamp-3">{item.expected_effect}</p>
                        
                        <div className="mt-auto pt-4 border-t border-slate-100">
                             <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">실천 방법:</h4>
                             <ul className="space-y-2">
                                {item.how_to.slice(0, 3).map((step, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                                        <ArrowRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                        <span>{step}</span>
                                    </li>
                                ))}
                             </ul>
                        </div>
                    </div>
                </div>
            ))}
         </div>
    </section>
  );
}
