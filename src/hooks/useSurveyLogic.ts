import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getSessionId } from '@/lib/session';
import { SurveyState, SurveyStep, MBTIType } from '@/lib/types';

const STEPS: SurveyStep[] = ['birth', 'mbti', 'cognitive', 'lifestyle', 'review'];

export function useSurveyLogic() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const sessionId = getSessionId();

  const [surveyState, setSurveyState] = useState<SurveyState>({
    currentStep: 'birth',
    birthData: {
      date: '',
      time: '',
      location: '',
      isLunar: false,
    },
    mbtiType: null,
    cognitiveResponses: {},
    lifestyleResponses: {},
  });

  const currentStepIndex = STEPS.indexOf(surveyState.currentStep);

  const goToStep = (step: SurveyStep) => {
    setSurveyState((prev) => ({ ...prev, currentStep: step }));
  };

  const nextStep = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEPS.length) {
      goToStep(STEPS[nextIndex]);
    }
  };

  const prevStep = () => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      goToStep(STEPS[prevIndex]);
    }
  };

  const updateBirthData = (data: Partial<SurveyState['birthData']>) => {
    setSurveyState((prev) => ({
      ...prev,
      birthData: { ...prev.birthData, ...data },
    }));
  };

  const updateMBTI = (mbti: MBTIType) => {
    setSurveyState((prev) => ({ ...prev, mbtiType: mbti }));
  };

  const updateCognitiveResponses = (responses: Record<string, number>) => {
    setSurveyState((prev) => ({
      ...prev,
      cognitiveResponses: { ...prev.cognitiveResponses, ...responses },
    }));
  };

  const updateLifestyleResponses = (responses: Record<string, string>) => {
    setSurveyState((prev) => ({
      ...prev,
      lifestyleResponses: { ...prev.lifestyleResponses, ...responses },
    }));
  };

  const handleSubmit = async () => {
    navigate('/report/generating', {
      state: { surveyData: surveyState, sessionId },
    });
  };

  return {
    user,
    surveyState,
    STEPS,
    currentStepIndex,
    goToStep,
    nextStep,
    prevStep,
    updateBirthData,
    updateMBTI,
    updateCognitiveResponses,
    updateLifestyleResponses,
    handleSubmit
  };
}
