-- Create app_role enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create profiles table for user information
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    email TEXT,
    display_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create user_roles table for role management
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE (user_id, role)
);

-- Create survey_responses table for storing user survey data
CREATE TABLE public.survey_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    session_id TEXT NOT NULL,
    birth_date DATE NOT NULL,
    birth_time TIME,
    birth_location TEXT,
    is_lunar BOOLEAN DEFAULT false,
    mbti_type TEXT,
    cognitive_responses JSONB DEFAULT '{}'::jsonb,
    lifestyle_responses JSONB DEFAULT '{}'::jsonb,
    saju_data JSONB DEFAULT '{}'::jsonb,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create reports table for AI-generated reports
CREATE TABLE public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    survey_response_id UUID REFERENCES public.survey_responses(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    session_id TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '통합 분석 리포트',
    report_content JSONB NOT NULL DEFAULT '{}'::jsonb,
    xml_content TEXT,
    summary TEXT,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'generated', 'published')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create admin_prompts table for managing AI prompts
CREATE TABLE public.admin_prompts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    system_prompt TEXT NOT NULL,
    user_prompt_template TEXT,
    is_active BOOLEAN DEFAULT true,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_prompts ENABLE ROW LEVEL SECURITY;

-- Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- User roles policies
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
ON public.user_roles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Survey responses policies
CREATE POLICY "Anyone can insert survey responses"
ON public.survey_responses FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Users can view their own surveys"
ON public.survey_responses FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Guest can view by session_id"
ON public.survey_responses FOR SELECT
TO anon
USING (true);

CREATE POLICY "Users can update their own surveys"
ON public.survey_responses FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all surveys"
ON public.survey_responses FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage all surveys"
ON public.survey_responses FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Reports policies
CREATE POLICY "Anyone can insert reports"
ON public.reports FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Users can view their own reports"
ON public.reports FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Guest can view by session_id"
ON public.reports FOR SELECT
TO anon
USING (true);

CREATE POLICY "Admins can manage all reports"
ON public.reports FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admin prompts policies (only admins can access)
CREATE POLICY "Admins can manage prompts"
ON public.admin_prompts FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Edge functions can read active prompts"
ON public.admin_prompts FOR SELECT
TO anon
USING (is_active = true);

-- Create function to automatically update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_survey_responses_updated_at
    BEFORE UPDATE ON public.survey_responses
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reports_updated_at
    BEFORE UPDATE ON public.reports
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_admin_prompts_updated_at
    BEFORE UPDATE ON public.admin_prompts
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, email)
    VALUES (NEW.id, NEW.email);
    
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'user');
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Insert default admin prompt for report generation
INSERT INTO public.admin_prompts (name, description, system_prompt, user_prompt_template, is_active)
VALUES (
    'saju_mbti_report',
    '사주 × MBTI × 인지 패턴 통합 분석 리포트 생성 프롬프트',
    '당신은 사주명리학, MBTI 성격유형론, 인지심리학을 통합하여 분석하는 전문가입니다.
사용자의 생년월일시 기반 사주 데이터, MBTI 유형, 인지 패턴 설문 결과를 분석하여
개인 맞춤형 통합 분석 리포트를 작성합니다.

분석 시 다음 원칙을 따르세요:
1. 사주의 오행 에너지와 MBTI 기능 스택의 상관관계를 분석
2. 인지 패턴과 사주/MBTI 특성의 일관성 및 차이점 도출
3. 실용적이고 구체적인 조언 제공
4. 긍정적이고 성장 지향적인 어조 유지',
    '## 분석 대상 정보

### 사주 정보
- 생년월일시: {{birth_datetime}}
- 사주팔자: {{saju_pillars}}
- 오행 분포: {{five_elements}}
- 일간: {{day_master}}

### MBTI 정보
- 유형: {{mbti_type}}

### 인지 패턴 설문
{{cognitive_responses}}

### 라이프스타일 설문
{{lifestyle_responses}}

위 정보를 바탕으로 통합 분석 리포트를 작성해주세요.',
    true
);