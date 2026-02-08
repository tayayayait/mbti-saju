-- Drop overly permissive policies and replace with more secure ones

-- Fix survey_responses policies
DROP POLICY IF EXISTS "Anyone can insert survey responses" ON public.survey_responses;
DROP POLICY IF EXISTS "Guest can view by session_id" ON public.survey_responses;

-- Allow inserts only with valid session_id (must be non-empty)
CREATE POLICY "Allow insert with valid session_id"
ON public.survey_responses FOR INSERT
TO anon, authenticated
WITH CHECK (session_id IS NOT NULL AND session_id != '');

-- Fix reports policies
DROP POLICY IF EXISTS "Anyone can insert reports" ON public.reports;
DROP POLICY IF EXISTS "Guest can view by session_id" ON public.reports;

-- Allow inserts only with valid session_id
CREATE POLICY "Allow insert with valid session_id"
ON public.reports FOR INSERT
TO anon, authenticated
WITH CHECK (session_id IS NOT NULL AND session_id != '');