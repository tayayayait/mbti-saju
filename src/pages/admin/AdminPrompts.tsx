import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';

interface AdminPrompt {
  id: string;
  name: string;
  description: string | null;
  system_prompt: string;
  user_prompt_template: string | null;
  is_active: boolean;
  version: number;
}

export default function AdminPrompts() {
  const [prompts, setPrompts] = useState<AdminPrompt[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<AdminPrompt | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchPrompts();
  }, []);

  const fetchPrompts = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_prompts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setPrompts(data || []);
      if (data && data.length > 0 && !selectedPrompt) {
        setSelectedPrompt(data[0]);
      }
    } catch (error) {
      console.error('Error fetching prompts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedPrompt) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('admin_prompts')
        .update({
          name: selectedPrompt.name,
          description: selectedPrompt.description,
          system_prompt: selectedPrompt.system_prompt,
          user_prompt_template: selectedPrompt.user_prompt_template,
          is_active: selectedPrompt.is_active,
          version: selectedPrompt.version + 1,
        })
        .eq('id', selectedPrompt.id);

      if (error) throw error;

      toast({
        title: '저장 완료',
        description: '프롬프트가 성공적으로 저장되었습니다.',
      });

      fetchPrompts();
    } catch (error) {
      console.error('Error saving prompt:', error);
      toast({
        variant: 'destructive',
        title: '저장 실패',
        description: '프롬프트 저장에 실패했습니다.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">프롬프트 편집</h2>
        <p className="text-muted-foreground">AI 리포트 생성에 사용되는 프롬프트를 관리합니다.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Prompt list */}
        <div className="space-y-2">
          {prompts.map((prompt) => (
            <button
              key={prompt.id}
              onClick={() => setSelectedPrompt(prompt)}
              className={`w-full text-left p-3 rounded-lg border transition-colors ${
                selectedPrompt?.id === prompt.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:bg-secondary/50'
              }`}
            >
              <div className="font-medium">{prompt.name}</div>
              <div className="text-xs text-muted-foreground">v{prompt.version}</div>
            </button>
          ))}
        </div>

        {/* Prompt editor */}
        <div className="lg:col-span-3">
          {selectedPrompt ? (
            <Card className="border-0 shadow-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{selectedPrompt.name}</CardTitle>
                    <CardDescription>버전 {selectedPrompt.version}</CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={selectedPrompt.is_active}
                        onCheckedChange={(checked) =>
                          setSelectedPrompt({ ...selectedPrompt, is_active: checked })
                        }
                      />
                      <Label>활성화</Label>
                    </div>
                    <Button onClick={handleSave} disabled={isSaving}>
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Save className="h-4 w-4 mr-2" />
                      )}
                      저장
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>설명</Label>
                  <Input
                    value={selectedPrompt.description || ''}
                    onChange={(e) =>
                      setSelectedPrompt({ ...selectedPrompt, description: e.target.value })
                    }
                    placeholder="프롬프트 설명"
                  />
                </div>

                <div className="space-y-2">
                  <Label>시스템 프롬프트</Label>
                  <Textarea
                    value={selectedPrompt.system_prompt}
                    onChange={(e) =>
                      setSelectedPrompt({ ...selectedPrompt, system_prompt: e.target.value })
                    }
                    placeholder="AI에게 전달할 시스템 프롬프트"
                    className="min-h-[200px] font-mono text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label>사용자 프롬프트 템플릿</Label>
                  <Textarea
                    value={selectedPrompt.user_prompt_template || ''}
                    onChange={(e) =>
                      setSelectedPrompt({
                        ...selectedPrompt,
                        user_prompt_template: e.target.value,
                      })
                    }
                    placeholder="사용자 입력을 포함한 프롬프트 템플릿 (변수: {{birth_datetime}}, {{mbti_type}} 등)"
                    className="min-h-[300px] font-mono text-sm"
                  />
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-0 shadow-card">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">프롬프트를 선택하세요</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
