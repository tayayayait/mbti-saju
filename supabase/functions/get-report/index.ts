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
  if (!authHeader) return null;

  const matched = authHeader.match(/^Bearer\s+(.+)$/i);
  return matched?.[1] ?? null;
}

async function getRequesterUserId(
  adminClient: ReturnType<typeof createClient>,
  req: Request,
): Promise<string | null> {
  const token = extractBearerToken(req);
  if (!token) return null;

  const { data, error } = await adminClient.auth.getUser(token);
  if (error || !data.user) return null;

  return data.user.id;
}

async function checkAdminRole(
  adminClient: ReturnType<typeof createClient>,
  userId: string,
): Promise<boolean> {
  const { data, error } = await adminClient.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });

  if (error) {
    console.error("Failed to check admin role:", error);
    return false;
  }

  return Boolean(data);
}

serve(async (req) => {
  console.log(`[DEBUG] get-report: Handling request: ${req.method} ${req.url}`);
  console.log(`[DEBUG] get-report: Auth Header:`, req.headers.get("Authorization")?.substring(0, 20) + "...");

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { reportId, sessionId } = await req.json();

    if (!reportId || typeof reportId !== "string") {
      return jsonResponse({ error: "reportId is required" }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: "Server is not configured" }, 500);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const requesterUserId = await getRequesterUserId(adminClient, req);

    const { data: report, error: reportError } = await adminClient
      .from("reports")
      .select("*")
      .eq("id", reportId)
      .maybeSingle();

    if (reportError) {
      console.error("Failed to load report:", reportError);
      return jsonResponse({ error: "Failed to load report" }, 500);
    }

    if (!report) {
      return jsonResponse({ error: "Report not found" }, 404);
    }

    let isAllowed = false;

    if (requesterUserId) {
      if (report.user_id === requesterUserId) {
        isAllowed = true;
      } else {
        isAllowed = await checkAdminRole(adminClient, requesterUserId);
      }
    } else if (typeof sessionId === "string" && sessionId.length > 0) {
      // Guest access must be scoped by session_id.
      isAllowed = report.session_id === sessionId;
    }

    if (!isAllowed) {
      return jsonResponse({ error: "Forbidden" }, 403);
    }

    const { data: surveyResponse, error: surveyError } = await adminClient
      .from("survey_responses")
      .select("*")
      .eq("id", report.survey_response_id)
      .maybeSingle();

    if (surveyError) {
      console.error("Failed to load survey response:", surveyError);
      return jsonResponse({ error: "Failed to load report context" }, 500);
    }

    return jsonResponse({ report, surveyResponse: surveyResponse ?? null });
  } catch (error) {
    console.error("get-report failed:", error);
    return jsonResponse(
      { error: error instanceof Error ? error.message : "Unknown error" },
      500,
    );
  }
});
