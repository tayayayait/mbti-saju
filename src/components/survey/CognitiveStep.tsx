import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ArrowRight, ArrowLeft, Lightbulb, BrainCircuit } from 'lucide-react';

const COGNITIVE_QUESTIONS = [
  {
    id: 'decision_style',
    question: '중요한 결정을 내릴 때, 당신은 어떤 경향이 있나요?',
    left: '직관과 감정을 따른다',
    right: '논리와 데이터를 분석한다',
  },
  {
    id: 'information_processing',
    question: '새로운 정보를 받아들일 때, 어떤 방식을 선호하나요?',
    left: '큰 그림을 먼저 본다',
    right: '세부사항부터 파악한다',
  },
  {
    id: 'problem_solving',
    question: '문제에 직면했을 때, 어떻게 접근하나요?',
    left: '창의적이고 새로운 방법을 찾는다',
    right: '검증된 방법을 따른다',
  },
  {
    id: 'communication_style',
    question: '타인과 소통할 때, 어떤 스타일인가요?',
    left: '감정과 관계에 초점을 맞춘다',
    right: '사실과 결과에 초점을 맞춘다',
  },
  {
    id: 'work_preference',
    question: '업무나 프로젝트를 진행할 때, 어떤 방식을 선호하나요?',
    left: '유연하게 즉흥적으로 진행한다',
    right: '계획을 세우고 체계적으로 진행한다',
  },
];

interface CognitiveStepProps {
  responses: Record<string, number>;
  onUpdate: (responses: Record<string, number>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function CognitiveStep({ responses, onUpdate, onNext, onPrev }: CognitiveStepProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const handleSliderChange = (id: string, value: number[]) => {
    onUpdate({ [id]: value[0] });
  };

  const isComplete = COGNITIVE_QUESTIONS.every(
    (q) => responses[q.id] !== undefined
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isComplete) {
      onNext();
    }
  };

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-indigo-900">
          <BrainCircuit className="h-6 w-6 text-indigo-600" />
          인지 패턴 분석
        </CardTitle>
        <CardDescription className="text-slate-500">
          각 질문에 대해 슬라이더를 움직여 자신의 성향을 표시해주세요.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="space-y-8 mb-8">
            {COGNITIVE_QUESTIONS.map((q, index) => (
              <div key={q.id} className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-sm font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <p className="font-medium text-slate-800">{q.question}</p>
                </div>
                <div className="px-2">
                  <Slider
                    value={[responses[q.id] ?? 50]}
                    onValueChange={(value) => handleSliderChange(q.id, value)}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                    <span className="max-w-[40%]">{q.left}</span>
                    <span className="max-w-[40%] text-right">{q.right}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-4 border-t">
            <Button type="button" variant="outline" onClick={onPrev}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              이전
            </Button>
            <Button
              type="submit"
              className="bg-gradient-primary hover:opacity-90"
              disabled={!isComplete}
            >
              다음 단계
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
