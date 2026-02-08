import { Link } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { BirthInfoStep } from '@/components/survey/BirthInfoStep';
import { MBTIStep } from '@/components/survey/MBTIStep';
import { CognitiveStep } from '@/components/survey/CognitiveStep';
import { LifestyleStep } from '@/components/survey/LifestyleStep';
import { ReviewStep } from '@/components/survey/ReviewStep';
import { SurveyProgress } from '@/components/survey/SurveyProgress';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';
import { useSurveyLogic } from '@/hooks/useSurveyLogic';

export default function SurveyPage() {
  const {
    user,
    surveyState,
    STEPS,
    goToStep,
    nextStep,
    prevStep,
    updateBirthData,
    updateMBTI,
    updateCognitiveResponses,
    updateLifestyleResponses,
    handleSubmit
  } = useSurveyLogic();

  // No longer extracting steps/state manually here, use hook return values
  const currentStepIndex = STEPS.indexOf(surveyState.currentStep);

  return (
    <MainLayout showFooter={false}>
      <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-[#eff6ff] to-[#f5f3ff] relative overflow-hidden font-space-grotesk">
        {/* Decorative Orbs */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-200/20 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-violet-200/20 rounded-full blur-[100px] pointer-events-none translate-y-1/3 -translate-x-1/3" />

        <div className="container max-w-4xl py-12 relative z-10">
            {/* Header / Progress */}
            <div className="mb-12">
                <div className="flex justify-between items-center relative mb-8 px-4">
                    {/* Progress Bar Background */}
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 rounded-full -z-10" />
                    <div 
                        className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full -z-10 transition-all duration-500"
                        style={{ width: `${(currentStepIndex / (STEPS.length - 1)) * 100}%` }}
                    />

                    {STEPS.map((step, index) => {
                        const isActive = index <= currentStepIndex;
                        const isCurrent = index === currentStepIndex;
                        return (
                            <div key={step} className="flex flex-col items-center gap-2">
                                <div 
                                    className={`w-4 h-4 rounded-full border-2 transition-all duration-300 z-10 ${
                                        isActive 
                                            ? 'bg-indigo-600 border-indigo-600 scale-110 shadow-[0_0_10px_rgba(79,70,229,0.4)]' 
                                            : 'bg-white border-slate-300'
                                    }`}
                                />
                                <span className={`text-xs font-medium uppercase tracking-wider transition-colors duration-300 ${
                                    isCurrent ? 'text-indigo-900' : 'text-slate-400'
                                }`}>
                                    {step}
                                </span>
                            </div>
                        )
                    })}
                </div>
                <h1 className="text-3xl font-bold text-center text-slate-800">
                    {surveyState.currentStep === 'birth' && "기본 정보 입력"}
                    {surveyState.currentStep === 'mbti' && "심리 유형 & MBTI"}
                    {surveyState.currentStep === 'cognitive' && "인지 패턴 분석"}
                    {surveyState.currentStep === 'lifestyle' && "라이프스타일 분석"}
                    {surveyState.currentStep === 'review' && "입력 정보 확인"}
                </h1>
                <p className="text-center text-slate-500 mt-2">
                    단계 {currentStepIndex + 1} / {STEPS.length}
                </p>
            </div>

            {/* Main Content Card */}
            <div className="backdrop-blur-xl bg-white/60 border border-white/40 rounded-3xl p-8 md:p-12 shadow-xl animate-fade-in-up">
                {/* Guest login prompt */}
                {!user && surveyState.currentStep !== 'birth' && (
                    <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 mb-8 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 text-indigo-900">
                            <UserPlus className="h-5 w-5" />
                            <p className="text-sm font-medium">
                                분석 결과를 안전하게 저장하세요
                            </p>
                        </div>
                        <Button size="sm" variant="outline" asChild className="border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                            <Link to="/auth">로그인</Link>
                        </Button>
                    </div>
                )}

                <div className="min-h-[400px]">
                    {surveyState.currentStep === 'birth' && (
                        <BirthInfoStep
                        data={surveyState.birthData}
                        onUpdate={updateBirthData}
                        onNext={nextStep}
                        />
                    )}
                    {surveyState.currentStep === 'mbti' && (
                        <MBTIStep
                        selectedType={surveyState.mbtiType}
                        onSelect={updateMBTI}
                        onNext={nextStep}
                        onPrev={prevStep}
                        />
                    )}
                    {surveyState.currentStep === 'cognitive' && (
                        <CognitiveStep
                        responses={surveyState.cognitiveResponses}
                        onUpdate={updateCognitiveResponses}
                        onNext={nextStep}
                        onPrev={prevStep}
                        />
                    )}
                    {surveyState.currentStep === 'lifestyle' && (
                        <LifestyleStep
                        responses={surveyState.lifestyleResponses}
                        onUpdate={updateLifestyleResponses}
                        onNext={nextStep}
                        onPrev={prevStep}
                        />
                    )}
                    {surveyState.currentStep === 'review' && (
                        <ReviewStep
                        surveyState={surveyState}
                        onSubmit={handleSubmit}
                        onPrev={prevStep}
                        onEdit={goToStep}
                        />
                    )}
                </div>
            </div>
        </div>
      </div>
    </MainLayout>
  );
}
