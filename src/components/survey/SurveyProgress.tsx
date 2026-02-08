import { SurveyStep } from '@/lib/types';
import { CheckCircle, Circle } from 'lucide-react';

const STEP_LABELS: Record<SurveyStep, string> = {
  birth: '기본 정보',
  mbti: 'MBTI',
  cognitive: '인지 패턴',
  lifestyle: '라이프스타일',
  review: '검토',
};

interface SurveyProgressProps {
  currentStep: SurveyStep;
  steps: SurveyStep[];
}

export function SurveyProgress({ currentStep, steps }: SurveyProgressProps) {
  const currentIndex = steps.indexOf(currentStep);

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step} className="flex-1 flex flex-col items-center">
              <div className="relative flex items-center justify-center w-full">
                {/* Connection line */}
                {index > 0 && (
                  <div
                    className={`absolute left-0 right-1/2 h-0.5 -translate-y-0 ${
                      isCompleted ? 'bg-primary' : 'bg-border'
                    }`}
                  />
                )}
                {index < steps.length - 1 && (
                  <div
                    className={`absolute left-1/2 right-0 h-0.5 -translate-y-0 ${
                      isCompleted ? 'bg-primary' : 'bg-border'
                    }`}
                  />
                )}
                
                {/* Step indicator */}
                <div
                  className={`relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                    isCompleted
                      ? 'bg-primary border-primary text-primary-foreground'
                      : isCurrent
                      ? 'bg-background border-primary text-primary'
                      : 'bg-background border-border text-muted-foreground'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <span className="text-sm font-medium">{index + 1}</span>
                  )}
                </div>
              </div>
              <span
                className={`mt-2 text-xs font-medium text-center ${
                  isCurrent ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {STEP_LABELS[step]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
