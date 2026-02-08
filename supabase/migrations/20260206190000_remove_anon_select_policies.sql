-- Restrict anonymous direct reads. Guests must use validated edge functions.
DROP POLICY IF EXISTS "Anon can view surveys by session_id" ON public.survey_responses;
DROP POLICY IF EXISTS "Guest can view by session_id" ON public.survey_responses;

DROP POLICY IF EXISTS "Anon can view reports by session_id" ON public.reports;
DROP POLICY IF EXISTS "Guest can view by session_id" ON public.reports;
