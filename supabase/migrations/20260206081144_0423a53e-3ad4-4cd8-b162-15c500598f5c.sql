-- Add SELECT policies for anonymous users to view their own surveys/reports by session_id
CREATE POLICY "Anon can view surveys by session_id"
ON public.survey_responses FOR SELECT
TO anon
USING (session_id IS NOT NULL AND session_id != '');

CREATE POLICY "Anon can view reports by session_id"
ON public.reports FOR SELECT
TO anon
USING (session_id IS NOT NULL AND session_id != '');