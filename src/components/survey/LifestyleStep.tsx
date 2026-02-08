import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { ArrowRight, ArrowLeft, Compass } from 'lucide-react';

const LIFESTYLE_QUESTIONS = [
  {
    id: 'stress_response',
    question: '스트레스를 받았을 때 주로 어떻게 대처하나요?',
    options: [
      { value: 'alone', label: '혼자만의 시간을 갖는다' },
      { value: 'social', label: '친구나 가족과 이야기한다' },
      { value: 'active', label: '운동이나 활동을 한다' },
      { value: 'creative', label: '취미나 창작 활동에 몰두한다' },
    ],
  },
  {
    id: 'energy_source',
    question: '에너지를 충전하는 가장 좋은 방법은?',
    options: [
      { value: 'rest', label: '충분한 휴식과 수면' },
      { value: 'nature', label: '자연 속에서 시간 보내기' },
      { value: 'learning', label: '새로운 것 배우기' },
      { value: 'people', label: '사람들과 어울리기' },
    ],
  },
  {
    id: 'ideal_environment',
    question: '이상적인 생활/업무 환경은?',
    options: [
      { value: 'quiet', label: '조용하고 정돈된 공간' },
      { value: 'dynamic', label: '활기차고 변화가 많은 환경' },
      { value: 'collaborative', label: '팀과 협업하는 환경' },
      { value: 'independent', label: '독립적으로 일할 수 있는 환경' },
    ],
  },
  {
    id: 'success_definition',
    question: '당신에게 성공이란?',
    options: [
      { value: 'achievement', label: '목표 달성과 성취' },
      { value: 'balance', label: '일과 삶의 균형' },
      { value: 'impact', label: '타인에게 긍정적 영향 주기' },
      { value: 'growth', label: '지속적인 성장과 발전' },
    ],
  },
  {
    id: 'challenge_approach',
    question: '새로운 도전에 대한 태도는?',
    options: [
      { value: 'eager', label: '적극적으로 도전한다' },
      { value: 'careful', label: '신중하게 준비한 후 도전한다' },
      { value: 'supported', label: '지원이 있을 때 도전한다' },
      { value: 'forced', label: '필요할 때만 도전한다' },
    ],
  },
];

interface LifestyleStepProps {
  responses: Record<string, string>;
  onUpdate: (responses: Record<string, string>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function LifestyleStep({ responses, onUpdate, onNext, onPrev }: LifestyleStepProps) {
  const handleChange = (questionId: string, value: string) => {
    onUpdate({ [questionId]: value });
  };

  const isComplete = LIFESTYLE_QUESTIONS.every(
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
          <Compass className="h-6 w-6 text-indigo-600" />
          라이프스타일 분석
        </CardTitle>
        <CardDescription className="text-slate-500">
          일상에서의 선호와 태도에 대한 질문입니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="space-y-8 mb-8">
            {LIFESTYLE_QUESTIONS.map((q, index) => (
              <div key={q.id} className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-sm font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <p className="font-medium text-slate-800">{q.question}</p>
                </div>
                <RadioGroup
                  value={responses[q.id] || ''}
                  onValueChange={(value) => handleChange(q.id, value)}
                  className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-8"
                >
                  {q.options.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.value} id={`${q.id}-${option.value}`} />
                      <Label
                        htmlFor={`${q.id}-${option.value}`}
                        className="text-sm cursor-pointer"
                      >
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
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
