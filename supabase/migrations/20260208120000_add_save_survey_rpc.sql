-- Create a secure function to save survey responses
-- This bypasses RLS for the specific use case of saving a survey and returning its ID
-- It is marked SECURITY DEFINER to run with the privileges of the creator (postgres/admin)
-- preventing the "new row violates row-level security policy" error for anon users who can't SELECT their own rows by default

CREATE OR REPLACE FUNCTION public.save_survey_response(
  p_session_id TEXT,
  p_birth_date DATE,
  p_birth_time TIME DEFAULT NULL,
  p_birth_location TEXT DEFAULT NULL,
  p_is_lunar BOOLEAN DEFAULT FALSE,
  p_mbti_type TEXT DEFAULT NULL,
  p_cognitive_responses JSONB DEFAULT '{}'::jsonb,
  p_lifestyle_responses JSONB DEFAULT '{}'::jsonb,
  p_user_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_new_id UUID;
BEGIN
  INSERT INTO public.survey_responses (
    session_id,
    user_id,
    birth_date,
    birth_time,
    birth_location,
    is_lunar,
    mbti_type,
    cognitive_responses,
    lifestyle_responses,
    status
  ) VALUES (
    p_session_id,
    p_user_id,
    p_birth_date,
    p_birth_time,
    p_birth_location,
    p_is_lunar,
    p_mbti_type,
    p_cognitive_responses,
    p_lifestyle_responses,
    'processing'
  )
  RETURNING id INTO v_new_id;

  RETURN v_new_id;
END;
$$;
