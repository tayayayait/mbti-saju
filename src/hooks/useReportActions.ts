import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Report, ReportContent } from "@/lib/types";
import { User } from "@supabase/supabase-js"; // Or import from your auth context type

interface UseReportActionsProps {
  report: Report | null;
  user: User | null;
  reportId: string | undefined;
}

export function useReportActions({ report, user, reportId }: UseReportActionsProps) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handlePrint = () => {
    if (!user) {
      toast({
        title: "로그인이 필요합니다",
        description: "PDF 저장은 로그인 후 사용할 수 있습니다.",
      });
      navigate("/auth", { state: { redirectTo: reportId ? `/report/${reportId}` : "/" } });
      return;
    }

    window.print();
  };

  const handleShare = async () => {
    if (!report) return;

    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: report.title,
          text: (report.report_content as ReportContent)?.summary?.one_liner ?? report.summary ?? "",
          url: shareUrl,
        });
        return;
      }

      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "링크 복사 완료",
        description: "리포트 링크가 클립보드에 복사되었습니다.",
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      toast({
        variant: "destructive",
        title: "공유 실패",
        description: "링크 공유 중 문제가 발생했습니다.",
      });
    }
  };

  return { handlePrint, handleShare };
}
