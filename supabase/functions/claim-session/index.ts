import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    console.log("Auth header missing");
    return null;
  }
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1] ?? null;
  console.log("Auth header present. Token extracted:", !!token);
  return token;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: "Server is not configured" }, 500);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const token = extractBearerToken(req);

    if (!token) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    const { data: authData, error: authError } = await adminClient.auth.getUser(token);
    if (authError || !authData.user) {
      console.error("Auth validation failed:", authError);
      return jsonResponse({ error: "Unauthorized", details: authError?.message }, 401);
    }
    console.log("User authenticated:", authData.user.id);

    const { sessionId } = await req.json();

    if (!sessionId || typeof sessionId !== "string") {
      return jsonResponse({ error: "sessionId is required" }, 400);
    }

    const userId = authData.user.id;

    const [surveyUpdate, reportUpdate] = await Promise.all([
      adminClient
        .from("survey_responses")
        .update({ user_id: userId })
        .eq("session_id", sessionId)
        .is("user_id", null)
        .select("id"),
      adminClient
        .from("reports")
        .update({ user_id: userId })
        .eq("session_id", sessionId)
        .is("user_id", null)
        .select("id"),
    ]);

    if (surveyUpdate.error) {
      console.error("Failed to claim survey responses:", surveyUpdate.error);
      return jsonResponse({ error: "Failed to claim survey responses" }, 500);
    }

    if (reportUpdate.error) {
      console.error("Failed to claim reports:", reportUpdate.error);
      return jsonResponse({ error: "Failed to claim reports" }, 500);
    }

    return jsonResponse({
      claimedSurveys: surveyUpdate.data?.length ?? 0,
      claimedReports: reportUpdate.data?.length ?? 0,
    });
  } catch (error) {
    console.error("claim-session failed:", error);
    return jsonResponse(
      { error: error instanceof Error ? error.message : "Unknown error" },
      500,
    );
  }
});
