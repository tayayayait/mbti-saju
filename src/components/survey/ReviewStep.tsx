import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SurveyState, SurveyStep } from '@/lib/types';
import { ArrowLeft, Send, Edit, Calendar, Brain, Lightbulb, Compass } from 'lucide-react';

interface ReviewStepProps {
  surveyState: SurveyState;
  onSubmit: () => void;
  onPrev: () => void;
  onEdit: (step: SurveyStep) => void;
}

export function ReviewStep({ surveyState, onSubmit, onPrev, onEdit }: ReviewStepProps) {
  const { birthData, mbtiType, cognitiveResponses, lifestyleResponses } = surveyState;

  const formatDate = (date: string) => {
    if (!date) return '미입력';
    return new Date(date).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-indigo-900">
          <Send className="h-6 w-6 text-indigo-600" />
          입력 정보 확인
        </CardTitle>
        <CardDescription className="text-slate-500">
          입력하신 정보를 확인해주세요.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Birth Info */}
        <div className="p-4 bg-secondary/30 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-600" />
              <h3 className="font-semibold text-slate-900">기본 정보</h3>
            </div>
            <Button size="sm" variant="ghost" onClick={() => onEdit('birth')}>
              <Edit className="h-4 w-4 mr-1" />
              수정
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">생년월일</span>
              <p className="font-medium">{formatDate(birthData.date)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">시간</span>
              <p className="font-medium">{birthData.time || '미입력'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">장소</span>
              <p className="font-medium">{birthData.location || '미입력'}</p>
            </div>
            <div>
              <span className="text-muted-foreground">음력 여부</span>
              <p className="font-medium">{birthData.isLunar ? '음력' : '양력'}</p>
            </div>
          </div>
        </div>

        {/* MBTI */}
        <div className="p-4 bg-secondary/30 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">MBTI 유형</h3>
            </div>
            <Button size="sm" variant="ghost" onClick={() => onEdit('mbti')}>
              <Edit className="h-4 w-4 mr-1" />
              수정
            </Button>
          </div>
          <p className="text-2xl font-bold text-primary">{mbtiType || '미선택'}</p>
        </div>

        {/* Cognitive Responses */}
        <div className="p-4 bg-secondary/30 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">인지 패턴</h3>
            </div>
            <Button size="sm" variant="ghost" onClick={() => onEdit('cognitive')}>
              <Edit className="h-4 w-4 mr-1" />
              수정
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {Object.keys(cognitiveResponses).length}개 항목 응답 완료
          </p>
        </div>

        {/* Lifestyle Responses */}
        <div className="p-4 bg-secondary/30 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">라이프스타일</h3>
            </div>
            <Button size="sm" variant="ghost" onClick={() => onEdit('lifestyle')}>
              <Edit className="h-4 w-4 mr-1" />
              수정
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {Object.keys(lifestyleResponses).length}개 항목 응답 완료
          </p>
        </div>

        <div className="flex justify-between pt-4 border-t">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            이전
          </Button>
          <Button
            onClick={onSubmit}
            className="bg-gradient-primary hover:opacity-90"
          >
            분석 시작하기
            <Send className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
