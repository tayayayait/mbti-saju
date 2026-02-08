// Core types for the application

export interface SurveyResponse {
  id?: string;
  user_id?: string;
  session_id: string;
  birth_date: string;
  birth_time?: string;
  birth_location?: string;
  is_lunar: boolean;
  mbti_type?: string;
  cognitive_responses: Record<string, unknown>;
  lifestyle_responses: Record<string, unknown>;
  saju_data?: SajuData;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at?: string;
  updated_at?: string;
}

export interface SajuData {
  year_pillar: Pillar;
  month_pillar: Pillar;
  day_pillar: Pillar;
  hour_pillar?: Pillar | null;
  five_elements: FiveElementsDistribution;
  day_master: string;
  day_master_element: FiveElement;
}

export interface Pillar {
  heavenly_stem: string;
  earthly_branch: string;
  element: FiveElement;
}

export type FiveElement = 'wood' | 'fire' | 'earth' | 'metal' | 'water';

export interface FiveElementsDistribution {
  wood: number;
  fire: number;
  earth: number;
  metal: number;
  water: number;
}

export interface Report {
  id?: string;
  survey_response_id: string;
  user_id?: string;
  session_id: string;
  title: string;
  report_content: ReportContent;
  xml_content?: string;
  summary?: string;
  status: 'draft' | 'generated' | 'published';
  created_at?: string;
  updated_at?: string;
}

export interface ReportContent {
  summary?: ExecutiveSummarySection; // S1
  saju_temperament?: SajuTemperamentSection; // S2
  mbti_summary?: MbtiSummarySection; // S3
  integrated_interpretation?: IntegratedInterpretationSection; // S4
  stress_and_cognitive?: StressAndCognitiveSection; // S5
  personalized_solutions?: PersonalizedSolutionsSection; // S6
  coaching_questions?: string[]; // S7
  disclaimer?: string[]; // S8
  appendix?: AppendixSection; // APP1
  // Legacy support or shared data
  core_self?: {
      saju_analysis?: string;
      mbti_analysis?: string; // Kept for backward compat if needed during transition
      integration?: string;
      keywords?: string[];
  };
}

export interface ExecutiveSummarySection {
  headline: string;
  one_liner: string;
  key_insights: string[];
}

export interface SajuTemperamentSection {
  title: string;
  overview: string;
  strengths: string[];
  weaknesses: string[];
}

export interface MbtiSummarySection {
  title: string;
  type: string;
  confidence: number;
  traits: string[];
}

export interface IntegratedInterpretationSection {
  title: string;
  synergies: string[];
  conflicts: string[];
  operating_principles: string[];
}

export interface StressAndCognitiveSection {
  title: string;
  warning_signs: string[];
  cognitive_patterns: CognitivePattern[];
  reset_routine: string;
}

export interface CognitivePattern {
  pattern: string;
  description: string;
  alternative_thought: string;
}

export interface PersonalizedSolutionsSection {
  title: string;
  habits: Recommendation[];
  environment: Recommendation[];
  communication: Recommendation[];
}

export interface Recommendation {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  time_to_start: string;
  how_to: string[];
  expected_effect: string;
}

export interface AppendixSection {
  data_summary: string[];
  glossary: Record<string, string>;
}

export interface ActionItem {
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

// MBTI Types
export const MBTI_TYPES = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP'
] as const;

export type MBTIType = typeof MBTI_TYPES[number];

// Survey Step Types
export type SurveyStep = 'birth' | 'mbti' | 'cognitive' | 'lifestyle' | 'review';

export interface SurveyState {
  currentStep: SurveyStep;
  birthData: {
    date: string;
    time: string;
    location: string;
    isLunar: boolean;
  };
  mbtiType: MBTIType | null;
  cognitiveResponses: Record<string, number>;
  lifestyleResponses: Record<string, string>;
}
