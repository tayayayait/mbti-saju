import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MBTI_TYPES, MBTIType } from '@/lib/types';
import { Brain, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const MBTI_DESCRIPTIONS: Record<MBTIType, string> = {
  INTJ: '전략가 - 상상력이 풍부하고 전략적인 사고가',
  INTP: '논리술사 - 지식에 대한 끝없는 갈망',
  ENTJ: '통솔자 - 대담하고 상상력이 풍부한 지도자',
  ENTP: '변론가 - 논쟁을 즐기는 척척박사',
  INFJ: '옹호자 - 조용하고 신비로운 이상주의자',
  INFP: '중재자 - 시적이고 친절하며 이타적인',
  ENFJ: '선도자 - 카리스마 넘치는 영감을 주는 리더',
  ENFP: '활동가 - 열정적이고 창의적인 자유로운 영혼',
  ISTJ: '현실주의자 - 실용적이고 사실에 입각한',
  ISFJ: '수호자 - 헌신적이고 따뜻한 보호자',
  ESTJ: '경영자 - 훌륭한 관리자로 일을 처리하는',
  ESFJ: '집정관 - 배려심 많고 사교적이며 인기 있는',
  ISTP: '장인 - 대담하고 현실적인 실험가',
  ISFP: '모험가 - 유연하고 매력적인 예술가',
  ESTP: '사업가 - 영리하고 에너지 넘치는 자극 추구자',
  ESFP: '연예인 - 자발적이고 에너지 넘치는 즐거운 사람',
};

interface MBTIStepProps {
  selectedType: MBTIType | null;
  onSelect: (type: MBTIType) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function MBTIStep({ selectedType, onSelect, onNext, onPrev }: MBTIStepProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedType) {
      onNext();
    }
  };

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-indigo-900">
          <Brain className="h-6 w-6 text-indigo-600" />
          심리 유형 & MBTI
        </CardTitle>
        <CardDescription className="text-slate-500">
          자신의 MBTI 유형을 선택해주세요. 모르신다면{' '}
          <a
            href="https://www.16personalities.com/ko"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 hover:text-indigo-700 hover:underline font-medium"
          >
            무료 테스트
          </a>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {MBTI_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => onSelect(type)}
                className={cn(
                  'relative p-4 rounded-xl border-2 text-left transition-all duration-200 hover:border-indigo-400/50 hover:shadow-lg',
                  selectedType === type
                    ? 'border-indigo-500 bg-indigo-50/80 shadow-md ring-2 ring-indigo-500/20'
                    : 'border-white/40 bg-white/40 hover:bg-white/60'
                )}
              >
                {selectedType === type && (
                  <div className="absolute top-2 right-2">
                    <Check className="h-4 w-4 text-primary" />
                  </div>
                )}
                <div className="font-bold text-lg mb-1">{type}</div>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {MBTI_DESCRIPTIONS[type]}
                </p>
              </button>
            ))}
          </div>

          {!selectedType && (
            <p className="text-sm text-muted-foreground text-center mb-6">
              위에서 자신의 MBTI 유형을 선택해주세요
            </p>
          )}

          <div className="flex justify-between pt-4">
            <Button type="button" variant="outline" onClick={onPrev}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              이전
            </Button>
            <Button
              type="submit"
              className="bg-gradient-primary hover:opacity-90"
              disabled={!selectedType}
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
