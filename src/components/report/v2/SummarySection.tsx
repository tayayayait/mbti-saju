import { Report, SurveyResponse } from "@/lib/types";
import { ArrowDown, Share2, TreeDeciduous, Brain, Scale, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SummarySectionProps {
  report: Report;
  surveyResponse: SurveyResponse | null;
  onShare: () => void;
  onStartReading: () => void;
  dayMasterElement?: string;
}

export function SummarySection({ report, surveyResponse, onShare, onStartReading, dayMasterElement }: SummarySectionProps) {
  const content = report.report_content;
  const dayMaster = surveyResponse?.saju_data?.day_master || "Unknown";
  const mbtiType = surveyResponse?.mbti_type || content.mbti_summary?.type || "Unknown";
  // Placeholder for harmony score logic or data
  const harmonyScore = 88; 

  return (
    <section id="summary" className="min-h-screen flex flex-col justify-center px-6 md:px-12 lg:px-20 py-12 lg:py-0 max-w-7xl mx-auto">
      {/* Status Badge */}
      <div className="flex items-center gap-2 mb-8 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          <span className="text-xs font-medium text-primary tracking-wide uppercase">AI 분석 완료 • 방금 전</span>
        </div>
      </div>

      {/* Main Title & Subtitle */}
      <div className="max-w-4xl mb-12">
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-slate-900 leading-[1.1] tracking-tight mb-6 animate-fade-in-up">
          운명 해석: <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">{report.title}</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 font-light max-w-2xl leading-relaxed animate-fade-in-up delay-200">
          {content.summary?.one_liner || "당신의 운명에 숨겨진 구조를 밝혀냅니다. 동양 철학과 현대 심리학을 통합하여 가장 포괄적인 인생 지도를 제공합니다."}
        </p>
      </div>

      {/* Data Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12 animate-fade-in-up delay-300">
        {/* Card 1: Day Master */}
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-primary hover:bg-white/60 transition-all group bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <TreeDeciduous className="w-6 h-6" />
            </div>
            <span className="text-xs font-mono text-slate-500 uppercase">핵심 오행</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium mb-1">일간 (日干)</p>
            <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
               {dayMasterElement || dayMaster}
            </h3>
          </div>
        </div>

        {/* Card 2: MBTI */}
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-pink-500 hover:bg-white/60 transition-all bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-pink-500/10 text-pink-500">
              <Brain className="w-6 h-6" />
            </div>
            <span className="text-xs font-mono text-slate-500 uppercase">심리 분석</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium mb-1">MBTI 유형</p>
            <h3 className="text-2xl font-bold text-slate-900">{mbtiType}</h3>
          </div>
        </div>

        {/* Card 3: Harmony Score (Placeholder) */}
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-teal-500 hover:bg-white/60 transition-all bg-white/40 backdrop-blur-md border border-white/20 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-500">
              <Scale className="w-6 h-6" />
            </div>
            <span className="text-xs font-mono text-slate-500 uppercase">시너지</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium mb-1">내면 조화도</p>
            <h3 className="text-2xl font-bold text-slate-900">{harmonyScore}%</h3>
          </div>
        </div>
      </div>

      {/* CTA Actions */}
      <div className="flex flex-col sm:flex-row items-start gap-4 animate-fade-in-up delay-500">
        <Button 
          onClick={onStartReading}
          className="h-12 px-8 bg-primary hover:bg-primary/90 text-white text-base font-bold rounded-xl shadow-[0_0_20px_rgba(137,90,246,0.3)] transition-all flex items-center gap-2"
        >
          리포트 읽기 시작
          <ArrowDown className="w-5 h-5" />
        </Button>
        <Button 
          variant="outline"
          onClick={onShare}
          className="h-12 px-8 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-base font-medium rounded-xl transition-all flex items-center gap-2"
        >
          <Share2 className="w-5 h-5" />
          결과 공유하기
        </Button>
      </div>
       
       {/* Scroll Indicator */}
       <div className="w-full max-w-5xl mx-auto px-6 lg:px-20 pb-20 opacity-50 mt-12">
            <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent my-12"></div>
            <div className="flex items-center gap-2 text-slate-500 mb-8 justify-center">
                <span className="text-sm font-mono uppercase">상세 분석 내용</span>
            </div>
      </div>
    </section>
  );
}
