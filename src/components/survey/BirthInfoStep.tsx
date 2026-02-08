import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Calendar, Clock, MapPin, ArrowRight } from 'lucide-react';

interface BirthInfoStepProps {
  data: {
    date: string;
    time: string;
    location: string;
    isLunar: boolean;
  };
  onUpdate: (data: Partial<BirthInfoStepProps['data']>) => void;
  onNext: () => void;
}

export function BirthInfoStep({ data, onUpdate, onNext }: BirthInfoStepProps) {
  const [errors, setErrors] = useState<{ date?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!data.date) {
      setErrors({ date: '생년월일을 입력해주세요' });
      return;
    }
    
    setErrors({});
    onNext();
  };

  return (
    <Card className="border-0 shadow-none bg-transparent">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-indigo-900">
          <Calendar className="h-6 w-6 text-indigo-600" />
          기본 정보 입력
        </CardTitle>
        <CardDescription className="text-slate-500">
          정확한 생년월일시를 입력하면 더 정밀한 사주 분석이 가능합니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="birth-date" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              생년월일 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="birth-date"
              type="date"
              value={data.date}
              onChange={(e) => onUpdate({ date: e.target.value })}
              max={new Date().toISOString().split('T')[0]}
              className="w-full"
            />
            {errors.date && (
              <p className="text-sm text-destructive">{errors.date}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="birth-time" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              태어난 시간 (선택)
            </Label>
            <Input
              id="birth-time"
              type="time"
              value={data.time}
              onChange={(e) => onUpdate({ time: e.target.value })}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              시간을 모르시면 비워두셔도 됩니다. 시주 분석이 제외됩니다.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="birth-location" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              태어난 장소 (선택)
            </Label>
            <Input
              id="birth-location"
              type="text"
              placeholder="예: 서울, 부산 등"
              value={data.location}
              onChange={(e) => onUpdate({ location: e.target.value })}
              className="w-full"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
            <div className="space-y-0.5">
              <Label htmlFor="is-lunar">음력 생일인가요?</Label>
              <p className="text-xs text-muted-foreground">
                음력 생일이면 자동으로 양력으로 변환됩니다.
              </p>
            </div>
            <Switch
              id="is-lunar"
              checked={data.isLunar}
              onCheckedChange={(checked) => onUpdate({ isLunar: checked })}
            />
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" className="bg-gradient-primary hover:opacity-90">
              다음 단계
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
