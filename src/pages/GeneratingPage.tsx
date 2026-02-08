import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { SurveyState } from '@/lib/types';
import { Loader2, Sparkles } from 'lucide-react';

const GENERATION_STEPS = [
  { label: '사주팔자 계산 중...', duration: 2000 },
  { label: '오행 분석 중...', duration: 2000 },
  { label: 'MBTI 연계 분석 중...', duration: 2000 },
  { label: '인지 패턴 분석 중...', duration: 2000 },
  { label: 'AI 리포트 생성 중...', duration: 3000 },
];

export default function GeneratingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const surveyData = location.state?.surveyData as SurveyState | undefined;
  const sessionId = location.state?.sessionId as string | undefined;

  useEffect(() => {
    if (!surveyData || !sessionId) {
      navigate('/survey');
      return;
    }

    generateReport();
  }, []);

  useEffect(() => {
    // Animate progress
    const totalDuration = GENERATION_STEPS.reduce((acc, step) => acc + step.duration, 0);
    let elapsed = 0;
    
    GENERATION_STEPS.forEach((step, index) => {
      setTimeout(() => {
        setCurrentStep(index);
      }, elapsed);
      elapsed += step.duration;
    });

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + 1;
      });
    }, totalDuration / 100);

    return () => clearInterval(interval);
  }, []);

  const generateReport = async () => {
    if (!surveyData || !sessionId) return;

    try {
      // Use RPC to save survey response (bypasses RLS issues for anon inserts)
      // @ts-ignore - RPC type not yet generated
      const { data: surveyResponseId, error: surveyError } = await supabase.rpc('save_survey_response', {
        p_session_id: sessionId,
        p_user_id: user?.id || null,
        p_birth_date: surveyData.birthData.date,
        p_birth_time: surveyData.birthData.time || null,
        p_birth_location: surveyData.birthData.location || null,
        p_is_lunar: surveyData.birthData.isLunar,
        p_mbti_type: surveyData.mbtiType,
        p_cognitive_responses: surveyData.cognitiveResponses,
        p_lifestyle_responses: surveyData.lifestyleResponses,
      });

      if (surveyError || !surveyResponseId) {
        console.error('Survey save error:', surveyError);
        throw new Error('설문 저장에 실패했습니다.');
      }

      // Get current session for token, fallback to Anon key for guests
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      
      console.log('[DEBUG] Session User ID:', user?.id);
      console.log('[DEBUG] Token (first 20 chars):', token?.substring(0, 20));
      console.log('[DEBUG] Using Anon Key as token:', !session?.access_token);
      
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
      console.log('[DEBUG] Request Headers:', headers);

      // Call the AI report generation edge function
      const { data: reportData, error: reportError } = await supabase.functions.invoke('generate-report', {
        body: {
          surveyResponseId: surveyResponseId,
          sessionId,
          birthData: surveyData.birthData,
          mbtiType: surveyData.mbtiType,
          cognitiveResponses: surveyData.cognitiveResponses,
          lifestyleResponses: surveyData.lifestyleResponses,
        },
        headers
      });

      if (reportError) {
        console.error('Report generation error:', reportError);
        throw new Error('리포트 생성에 실패했습니다.');
      }

      // Update progress and navigate to report
      setProgress(100);
      
      setTimeout(() => {
        navigate(`/report/${reportData.reportId}`, {
          state: { sessionId },
        });
      }, 500);

    } catch (err) {
      console.error('Generation error:', err);
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
    }
  };

  if (error) {
    return (
      <MainLayout showFooter={false}>
        <div className="container max-w-2xl py-20">
          <Card className="border-0 shadow-card">
            <CardContent className="pt-6 text-center">
              <div className="text-destructive mb-4">
                <p className="text-lg font-semibold">오류가 발생했습니다</p>
                <p className="text-sm text-muted-foreground mt-2">{error}</p>
              </div>
              <button
                onClick={() => navigate('/survey')}
                className="text-primary hover:underline"
              >
                다시 시도하기
              </button>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout showFooter={false}>
      <div className="container max-w-2xl py-20">
        <Card className="border-0 shadow-card overflow-hidden">
          <div className="h-2 bg-gradient-primary" style={{ width: `${progress}%` }} />
          <CardContent className="pt-12 pb-12">
            <div className="text-center space-y-8">
              <div className="relative mx-auto w-24 h-24">
                <div className="absolute inset-0 rounded-full bg-gradient-primary opacity-20 animate-pulse-soft" />
                <div className="absolute inset-2 rounded-full bg-gradient-primary flex items-center justify-center animate-spin-slow">
                  <Sparkles className="h-10 w-10 text-primary-foreground" />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-bold">리포트 생성 중</h2>
                <p className="text-muted-foreground flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {GENERATION_STEPS[currentStep]?.label || '완료 중...'}
                </p>
              </div>

              <Progress value={progress} className="h-2" />

              <p className="text-sm text-muted-foreground">
                AI가 당신만을 위한 맞춤형 분석 리포트를 생성하고 있습니다.
                <br />
                잠시만 기다려주세요.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
