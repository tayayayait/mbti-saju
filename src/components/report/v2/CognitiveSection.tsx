import { StressAndCognitiveSection } from "@/lib/types";
import { AlertCircle, BrainCircuit, RefreshCw } from "lucide-react";

interface CognitiveSectionProps {
  cognitive?: StressAndCognitiveSection;
}

export function CognitiveSection({ cognitive }: CognitiveSectionProps) {
  if (!cognitive) return null;

  return (
    <section id="cognitive" className="w-full max-w-[1400px] mx-auto px-4 py-8 lg:px-20 lg:py-12">
        <div className="flex flex-col gap-3 max-w-2xl mb-12">
             <div className="flex items-center gap-2 text-primary/80 text-sm font-medium tracking-wider uppercase">
                <BrainCircuit className="w-4 h-4" />
                <span>정신적 패턴</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1]">
                {cognitive.title}
            </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Warning Signs */}
            <div className="glass-panel p-6 rounded-xl border border-white/20 bg-white/40 backdrop-blur-md shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
                        <AlertCircle className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">경고 신호</h3>
                </div>
                <ul className="space-y-4">
                    {cognitive.warning_signs.map((sign, i) => (
                        <li key={i} className="flex items-start gap-3">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                            <p className="text-slate-600 leading-relaxed">{sign}</p>
                        </li>
                    ))}
                </ul>
            </div>

             {/* Cognitive Loops */}
             <div className="glass-panel p-6 rounded-xl border border-white/20 bg-white/40 backdrop-blur-md shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-purple-500/10 text-purple-600">
                        <BrainCircuit className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">인지 루프</h3>
                </div>
                <div className="space-y-6">
                    {cognitive.cognitive_patterns.map((pattern, i) => (
                        <div key={i} className="bg-white/60 p-4 rounded-lg border border-white/40 shadow-sm">
                            <h4 className="text-slate-800 font-semibold mb-2">{pattern.pattern}</h4>
                            <p className="text-sm text-slate-500 mb-3">{pattern.description}</p>
                            <div className="flex items-center gap-2 text-xs text-primary font-medium">
                                <RefreshCw className="w-3 h-3" />
                                <span>재구성: {pattern.alternative_thought}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

             {/* Reset Routine */}
             <div className="glass-panel p-6 rounded-xl border border-white/20 bg-white/40 backdrop-blur-md shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-teal-500/10 text-teal-600">
                        <RefreshCw className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">리셋 프로토콜</h3>
                </div>
                <div className="prose prose-invert prose-sm">
                    <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                        {cognitive.reset_routine}
                    </p>
                </div>
            </div>
        </div>
    </section>
  );
}
