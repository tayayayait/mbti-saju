import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useReport } from "@/hooks/useReport";
import { useReportActions } from "@/hooks/useReportActions";
import { useReportScrollSpy } from "@/hooks/useReportScrollSpy";
import { useAuth } from "@/hooks/useAuth";
import { ReportLayout } from "@/components/report/v2/ReportLayout";
import { SummarySection } from "@/components/report/v2/SummarySection";
import { SajuSection } from "@/components/report/v2/SajuSection";
import { MBTISection } from "@/components/report/v2/MBTISection";
import { IntegratedSection } from "@/components/report/v2/IntegratedSection";
import { SolutionSection } from "@/components/report/v2/SolutionSection";
import { CognitiveSection } from "@/components/report/v2/CognitiveSection";
import { TableOfContents, TableOfContentsToggle } from "@/components/report/v2/TableOfContents";
import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  
  // Custom Hooks
  const { 
    report, 
    surveyResponse, 
    isLoading, 
    error, 
    fiveElements, 
    fiveElementChartData 
  } = useReport(id);

  const { handlePrint, handleShare } = useReportActions({ 
    report, 
    user, 
    reportId: id 
  });

  const { activeSection, scrollToSection } = useReportScrollSpy(isLoading);
  
  // Local UI State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Loading State
  if (isLoading) {
    return (
      <MainLayout>
        <div className="container py-20 text-center flex flex-col items-center justify-center min-h-[60vh]">
          <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground text-lg">AI가 리포트를 분석하고 있습니다...</p>
        </div>
      </MainLayout>
    );
  }

  // Error State
  if (error || !report) {
    return (
      <MainLayout>
        <div className="container py-20 text-center flex flex-col items-center justify-center min-h-[60vh]">
          <h2 className="text-2xl font-bold text-destructive mb-2">리포트를 불러올 수 없습니다</h2>
          <p className="text-muted-foreground mb-6">{error || "잘못된 접근이거나 리포트가 존재하지 않습니다."}</p>
          <Button asChild>
            <Link to="/survey">새로운 분석 시작하기</Link>
          </Button>
        </div>
      </MainLayout>
    );
  }

  // Main Content
  return (
    <ReportLayout 
      sidebar={
        <TableOfContents 
          activeSection={activeSection} 
          onSectionClick={scrollToSection}
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
      }
      header={
        <TableOfContentsToggle onClick={() => setIsMobileMenuOpen(true)} />
      }
    >
      <SummarySection 
        report={report} 
        surveyResponse={surveyResponse}
        onShare={handleShare}
        onStartReading={() => scrollToSection('saju')}
        dayMasterElement={surveyResponse?.saju_data?.day_master_element}
      />
      
      <SajuSection 
        fiveElements={fiveElements}
        fiveElementChartData={fiveElementChartData}
        sajuTemperament={report.report_content.saju_temperament}
        dayMasterElement={surveyResponse?.saju_data?.day_master_element}
      />
      
      <MBTISection 
        mbtiSummary={report.report_content.mbti_summary}
      />
      
      <IntegratedSection 
        integrated={report.report_content.integrated_interpretation}
        fiveElements={fiveElements}
      />
      
      <CognitiveSection 
        cognitive={report.report_content.stress_and_cognitive}
      />
      
      <SolutionSection 
        solutions={report.report_content.personalized_solutions}
      />

      {/* Footer / Actions Area */}
      <div className="w-full max-w-4xl mx-auto px-6 py-20 flex flex-col items-center gap-6 border-t border-white/10 mt-12 bg-white/5 rounded-t-3xl backdrop-blur-md">
           <h3 className="text-2xl font-bold text-white mb-2">당신의 잠재력을 더 확인해보세요</h3>
           <p className="text-slate-400 text-center max-w-lg mb-4">
              이 리포트는 시작일 뿐입니다. 주기적인 분석을 통해 변화하는 운의 흐름을 확인하세요.
           </p>
           <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <Button onClick={handlePrint} variant="outline" className="h-12 px-8 border-white/10 text-slate-800 hover:bg-white/10 hover:text-white">
                    PDF 저장하기
                </Button>
                 <Button onClick={handleShare} className="h-12 px-8 bg-primary hover:bg-primary/90 text-white">
                    리포트 공유하기
                </Button>
           </div>
           <Button asChild variant="link" className="text-slate-500 hover:text-white mt-4">
              <Link to="/">홈으로 돌아가기</Link>
           </Button>
      </div>
    </ReportLayout>
  );
}
