import { useState, useCallback, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getSessionId } from "@/lib/session";
import { Report, SurveyResponse } from "@/lib/types";

type FiveElementKey = "wood" | "fire" | "earth" | "metal" | "water";
type FiveElementsDistribution = Record<FiveElementKey, number>;

interface GetReportResponse {
  report: Report;
  surveyResponse: SurveyResponse | null;
}

function isFiveElementDistribution(value: unknown): value is FiveElementsDistribution {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.wood === "number" &&
    typeof candidate.fire === "number" &&
    typeof candidate.earth === "number" &&
    typeof candidate.metal === "number" &&
    typeof candidate.water === "number"
  );
}

export function useReport(reportId: string | undefined) {
  const [report, setReport] = useState<Report | null>(null);
  const [surveyResponse, setSurveyResponse] = useState<SurveyResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const sessionId = getSessionId();
      
      console.log('[DEBUG] fetchReport: invoking get-report');
      console.log('[DEBUG] sessionId:', sessionId);
      console.log('[DEBUG] reportId:', id);

      const { data, error: functionError } = await supabase.functions.invoke("get-report", {
        body: { reportId: id, sessionId },
      });

      if (functionError) {
        throw functionError;
      }

      const payload = data as GetReportResponse | null;
      if (!payload?.report) {
        throw new Error("리포트 응답이 비어 있습니다.");
      }

      setReport(payload.report);
      setSurveyResponse(payload.surveyResponse ?? null);
    } catch (err) {
      console.error("Error fetching report:", err);
      setError("리포트를 불러오지 못했습니다. 링크 또는 권한을 확인해 주세요.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!reportId) {
      setError("잘못된 리포트 주소입니다.");
      setIsLoading(false);
      return;
    }

    void fetchReport(reportId);
  }, [reportId, fetchReport]);

  const fiveElements = useMemo(() => {
    const rawSajuData = surveyResponse?.saju_data as
      | { five_elements?: FiveElementsDistribution }
      | undefined
      | null;

    const distribution = rawSajuData?.five_elements;
    if (!isFiveElementDistribution(distribution)) return null;

    return distribution;
  }, [surveyResponse]);

  const fiveElementChartData = useMemo(() => {
    if (!fiveElements) return [];
    return [
      { element: "목", value: fiveElements.wood },
      { element: "화", value: fiveElements.fire },
      { element: "토", value: fiveElements.earth },
      { element: "금", value: fiveElements.metal },
      { element: "수", value: fiveElements.water },
    ];
  }, [fiveElements]);

  const fiveElementAltText = useMemo(() => {
    if (!fiveElements) return "";
    return `오행 분포: 목 ${fiveElements.wood}%, 화 ${fiveElements.fire}%, 토 ${fiveElements.earth}%, 금 ${fiveElements.metal}%, 수 ${fiveElements.water}%`;
  }, [fiveElements]);

  return {
    report,
    surveyResponse,
    isLoading,
    error,
    fiveElements,
    fiveElementChartData,
    fiveElementAltText,
  };
}
