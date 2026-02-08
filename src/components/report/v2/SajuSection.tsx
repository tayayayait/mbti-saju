import { useRef, useMemo } from "react";
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from "recharts";
import { FiveElementsDistribution, SajuTemperamentSection, FiveElement } from "@/lib/types";
import { TreeDeciduous, Flame, Mountain, Hammer, Droplets, ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface SajuSectionProps {
  fiveElements: FiveElementsDistribution | null;
  fiveElementChartData: { element: string; value: number }[];
  sajuTemperament: SajuTemperamentSection | undefined;
  dayMasterElement?: FiveElement;
}

const ELEMENT_CONFIG = {
  wood: { color: "hsl(var(--wood))", icon: TreeDeciduous, label: "Wood", ko: "목" },
  fire: { color: "hsl(var(--fire))", icon: Flame, label: "Fire", ko: "화" },
  earth: { color: "hsl(var(--earth))", icon: Mountain, label: "Earth", ko: "토" },
  metal: { color: "hsl(var(--metal))", icon: Hammer, label: "Metal", ko: "금" },
  water: { color: "hsl(var(--water))", icon: Droplets, label: "Water", ko: "수" },
} as const;

export function SajuSection({ fiveElements, fiveElementChartData, sajuTemperament, dayMasterElement }: SajuSectionProps) {
  const dominantElement = useMemo(() => {
    if (!fiveElements) return null;
    return Object.entries(fiveElements).reduce((a, b) => (fiveElements[a[0] as keyof FiveElementsDistribution] > fiveElements[b[0] as keyof FiveElementsDistribution] ? a : b))[0] as keyof typeof ELEMENT_CONFIG;
  }, [fiveElements]);

  return (
    <section id="saju" className="w-full max-w-[1280px] mx-auto px-4 md:px-10 py-12">
       {/* Page Title Area */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8 animate-fade-in">
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-accent/10 text-accent-foreground border border-accent/20">프리미엄 리포트</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-2">{sajuTemperament?.title || "오행 구성 분석"}</h1>
                <p className="text-slate-600 text-lg max-w-2xl">사주와 MBTI의 결합 — 당신의 우주적 설계도와 성격 원형에 대한 심층 분석.</p>
            </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in-up delay-100">
            {/* Main Chart Card (Left - 8 cols) */}
            <div className="lg:col-span-8 glass-panel rounded-xl p-1 relative overflow-hidden group bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
                <div className="absolute top-0 right-0 p-32 bg-primary/5 blur-[80px] rounded-full pointer-events-none"></div>
                
                <div className="rounded-[10px] p-6 md:p-8 h-full flex flex-col bg-gradient-to-br from-white/40 to-transparent">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                <span className="p-1 rounded bg-primary/10 text-primary"><Flame className="w-5 h-5"/></span>
                                오행 균형
                            </h3>
                            <p className="text-slate-500 text-sm mt-1">사주 원국의 오행 분포 레이더 분석</p>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-10 grow">
                        {/* Radar Chart */}
                         <div className="relative w-full md:w-1/2 aspect-square max-w-[320px] flex items-center justify-center">
                            {fiveElementChartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={fiveElementChartData}>
                                        <PolarGrid stroke="rgba(0,0,0,0.1)" />
                                        <PolarAngleAxis dataKey="element" tick={{ fill: 'rgba(0,0,0,0.6)', fontSize: 12 }} />
                                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                        <Radar
                                            name="Elements"
                                            dataKey="value"
                                            stroke="hsl(var(--primary))"
                                            fill="hsl(var(--primary))"
                                            fillOpacity={0.4}
                                        />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '8px', color: '#000', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                            itemStyle={{ color: '#000' }}
                                        />
                                    </RadarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="text-slate-400">데이터 없음</p>
                            )}
                         </div>

                         {/* Insight Text */}
                         <div className="w-full md:w-1/2 flex flex-col justify-center gap-4">
                            <div className="bg-white/50 border border-white/20 rounded-lg p-4 relative overflow-hidden shadow-inner">
                                <div className="absolute top-0 right-0 w-16 h-16 bg-accent/10 blur-xl rounded-full -mr-8 -mt-8"></div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Sparkles className="w-4 h-4 text-primary" />
                                    <span className="text-primary text-xs font-bold uppercase tracking-widest">지배 오행</span>
                                </div>
                                <p className="text-slate-800 text-lg font-medium leading-relaxed">
                                    당신의 <span className="text-primary font-bold border-b border-primary/30">{dominantElement ? ELEMENT_CONFIG[dominantElement].ko : "핵심"}</span> 에너지가 핵심 동력을 정의합니다.
                                    {sajuTemperament?.overview && <span className="block mt-2 text-sm text-slate-600">{sajuTemperament.overview.slice(0, 150)}...</span>}
                                </p>
                            </div>

                            <div className="space-y-3">
                                {sajuTemperament?.strengths.slice(0, 2).map((strength, i) => (
                                    <div key={i} className="flex items-start gap-3">
                                        <div className="mt-1 size-1.5 rounded-full bg-accent shadow-sm"></div>
                                        <p className="text-sm text-slate-600">{strength}</p>
                                    </div>
                                ))}
                            </div>
                         </div>
                    </div>
                </div>
            </div>

            {/* Stats Breakdown (Right - 4 cols) */}
            <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="glass-panel rounded-xl p-6 flex flex-col gap-6 h-full bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900">오행 상세 분포</h3>
                    
                    {fiveElements && Object.entries(fiveElements).map(([key, value]) => {
                        const config = ELEMENT_CONFIG[key as keyof typeof ELEMENT_CONFIG];
                        const Icon = config.icon;
                        return (
                            <div key={key} className="group">
                                <div className="flex justify-between items-end mb-1">
                                    <div className="flex items-center gap-2">
                                        <Icon className="w-4 h-4 text-slate-500" style={{ color: config.color }} />
                                        <span className="text-slate-700 font-medium text-sm">{config.ko}</span>
                                    </div>
                                    <span className="text-slate-900 font-bold text-lg">{value}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                    <div 
                                        className="h-full rounded-full transition-all duration-1000" 
                                        style={{ width: `${value}%`, backgroundColor: config.color }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>

        {/* Detailed Grid (Bottom Section) */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up delay-200">
             {/* Dynamic Cards based on temperament data could go here */}
             <div className="glass-panel rounded-xl p-6 flex flex-col gap-3 group hover:bg-white/60 transition bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
                <div className="size-10 rounded-lg bg-white/50 flex items-center justify-center text-slate-700 mb-2 group-hover:bg-primary/10 group-hover:text-primary transition">
                    <TreeDeciduous className="w-5 h-5" />
                </div>
                <h4 className="text-slate-900 font-bold text-lg">성장 잠재력</h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                   {sajuTemperament?.strengths[0] || "성장 패턴을 분석합니다."}
                </p>
            </div>

            <div className="glass-panel rounded-xl p-6 flex flex-col gap-3 group hover:bg-white/60 transition bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
                <div className="size-10 rounded-lg bg-white/50 flex items-center justify-center text-slate-700 mb-2 group-hover:bg-primary/10 group-hover:text-primary transition">
                    <Mountain className="w-5 h-5" />
                </div>
                <h4 className="text-slate-900 font-bold text-lg">안정성 요인</h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                    {sajuTemperament?.strengths[1] || "핵심 안정성을 분석합니다."}
                </p>
            </div>

            <div className="glass-panel rounded-xl p-6 flex flex-col gap-3 group hover:bg-white/60 transition bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
                 <div className="size-10 rounded-lg bg-white/50 flex items-center justify-center text-slate-700 mb-2 group-hover:bg-primary/10 group-hover:text-primary transition">
                    <ArrowRight className="w-5 h-5" />
                </div>
                <h4 className="text-slate-900 font-bold text-lg">보완할 점</h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                    {sajuTemperament?.weaknesses[0] || "발전을 위한 집중 영역."}
                </p>
            </div>
        </div>
    </section>
  );
}
