import { IntegratedInterpretationSection, FiveElementsDistribution } from "@/lib/types";
import { Star, AlertTriangle, Mountain, Flame, Droplets, Hammer, TreeDeciduous } from "lucide-react";

interface IntegratedSectionProps {
  integrated?: IntegratedInterpretationSection;
  fiveElements: FiveElementsDistribution | null;
}

const ELEMENT_CONFIG = {
  wood: { color: "text-emerald-500", bg: "bg-emerald-500", label: "목(Wood)", icon: TreeDeciduous },
  fire: { color: "text-rose-500", bg: "bg-rose-500", label: "화(Fire)", icon: Flame },
  earth: { color: "text-amber-500", bg: "bg-amber-500", label: "토(Earth)", icon: Mountain },
  metal: { color: "text-slate-400", bg: "bg-slate-400", label: "금(Metal)", icon: Hammer },
  water: { color: "text-blue-500", bg: "bg-blue-500", label: "수(Water)", icon: Droplets },
} as const;

export function IntegratedSection({ integrated, fiveElements }: IntegratedSectionProps) {
  if (!integrated) return null;

  return (
    <section id="integrated" className="w-full max-w-[1400px] mx-auto px-4 py-8 lg:px-20 lg:py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
            <div className="flex flex-col gap-3 max-w-2xl">
                <div className="flex items-center gap-2 text-primary/80 text-sm font-medium tracking-wider uppercase">
                    <Star className="w-4 h-4" />
                    <span>심리학 x 운명 매트릭스</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1]">
                    {integrated.title}
                </h1>
                <p className="text-slate-600 text-lg max-w-xl leading-relaxed mt-2">
                    당신의 심리 프로필과 우주적 설계도를 결합한 심층 분석.
                </p>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
            {/* Synergies */}
            <div className="glass-panel rounded-2xl p-8 flex flex-col h-full relative group hover:border-emerald-500/30 transition-all duration-300 bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500/50 to-emerald-500/0 opacity-50"></div>
                <div className="flex items-center justify-between mb-8">
                     <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                            <Star className="w-6 h-6" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">타고난 강점</h2>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-bold uppercase tracking-wider border border-emerald-500/20">시너지</span>
                </div>
                
                <div className="flex-grow space-y-8">
                    {integrated.synergies.map((synergy, index) => (
                         <div key={index} className="flex gap-4">
                            <div className="flex-shrink-0 mt-1">
                                <div className="w-1.5 h-full min-h-[60px] bg-gradient-to-b from-emerald-500 to-transparent rounded-full opacity-40"></div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">시너지 포인트 {index + 1}</h3>
                                <p className="text-slate-600 leading-relaxed">{synergy}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

             {/* Conflicts */}
             <div className="glass-panel rounded-2xl p-8 flex flex-col h-full relative group hover:border-rose-500/30 transition-all duration-300 bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500/0 via-rose-500/50 to-rose-500/0 opacity-50"></div>
                 <div className="flex items-center justify-between mb-8">
                     <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-600 border border-rose-500/20">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900">성장 영역</h2>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-rose-500/10 text-rose-600 text-xs font-bold uppercase tracking-wider border border-rose-500/20">내면의 갈등</span>
                </div>

                <div className="flex-grow space-y-8">
                     {integrated.conflicts.map((conflict, index) => (
                         <div key={index} className="flex gap-4">
                             <div className="flex-shrink-0 mt-1">
                                <div className="w-1.5 h-full min-h-[60px] bg-gradient-to-b from-rose-500 to-transparent rounded-full opacity-40"></div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">갈등 포인트 {index + 1}</h3>
                                <p className="text-slate-600 leading-relaxed">{conflict}</p>
                            </div>
                        </div>
                     ))}
                </div>
             </div>
        </div>

        {/* Detailed Element Breakdown (Based on Five Elements) */}
        {fiveElements && (
            <div className="mt-12">
                <h2 className="text-slate-900 text-2xl font-bold mb-6">오행의 영향력</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {Object.entries(fiveElements).map(([key, value]) => {
                         const config = ELEMENT_CONFIG[key as keyof typeof ELEMENT_CONFIG];
                         const Icon = config.icon;
                         return (
                            <div key={key} className="glass-panel p-5 rounded-xl border border-white/20 flex flex-col gap-3 bg-white/40 backdrop-blur-md shadow-sm">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-2">
                                        <Icon className={`w-5 h-5 ${config.color}`} />
                                        <span className="text-slate-900 font-medium">{config.label}</span>
                                    </div>
                                    <span className="text-xs text-slate-500">{value}%</span>
                                </div>
                                <div className="h-24 w-full rounded-lg bg-white/50 relative overflow-hidden flex items-end">
                                    <div className={`absolute inset-0 opacity-20 ${config.bg}`}></div>
                                    <div className={`w-full ${config.bg}`} style={{ height: `${value}%` }}></div>
                                </div>
                            </div>
                         );
                    })}
                </div>
            </div>
        )}
    </section>
  );
}
