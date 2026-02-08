import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { buildIntegratedReportXml, ReportContent, SajuData, Pillar, FiveElement, Recommendation } from "../_shared/integratedReportXml.ts";
import { calculateSajuDataFromBirth } from "../_shared/saju_calculator.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const REPORT_TITLE = "Saju x MBTI Integrated Report";

class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}



const STEM_TO_ELEMENT: Record<string, FiveElement> = {
  甲: "wood",
  乙: "wood",
  丙: "fire",
  丁: "fire",
  戊: "earth",
  己: "earth",
  庚: "metal",
  辛: "metal",
  壬: "water",
  癸: "water",
};

const BRANCH_TO_ELEMENT: Record<string, FiveElement> = {
  子: "water",
  丑: "earth",
  寅: "wood",
  卯: "wood",
  辰: "earth",
  巳: "fire",
  午: "fire",
  未: "earth",
  申: "metal",
  酉: "metal",
  戌: "earth",
  亥: "water",
};



interface BirthData {
  date: string;
  time?: string | null;
  location?: string | null;
  isLunar?: boolean;
}

interface GenerateReportPayload {
  surveyResponseId: string;
  sessionId: string;
  birthData: BirthData;
  mbtiType?: string | null;
  cognitiveResponses?: Record<string, unknown>;
  lifestyleResponses?: Record<string, unknown>;
}

interface PromptRow {
  system_prompt: string;
  user_prompt_template: string | null;
  version: number | null;
  updated_at: string;
}

interface ActionItem {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
}





const REPORT_SHAPE_INSTRUCTION = `
You must return a pure JSON object with exactly these top-level keys:
- summary
- saju_temperament
- mbti_summary
- integrated_interpretation
- stress_and_cognitive
- personalized_solutions
- coaching_questions
- disclaimer
- appendix

Required nested fields structure:
summary: { headline: string, one_liner: string, key_insights: string[] }
saju_temperament: { title: string, overview: string, strengths: string[], weaknesses: string[] }
mbti_summary: { title: string, type: string, confidence: number (0.0-1.0), traits: string[] }
integrated_interpretation: { title: string, synergies: string[], conflicts: string[], operating_principles: string[] }
stress_and_cognitive: { 
  title: string, 
  warning_signs: string[], 
  cognitive_patterns: [{ pattern: string, description: string, alternative_thought: string }], 
  reset_routine: string 
}
personalized_solutions: {
  title: string,
  habits: Recommendation[],
  environment: Recommendation[],
  communication: Recommendation[]
}
Recommendation object: {
  id: string,
  title: string,
  difficulty: "easy"|"medium"|"hard",
  time_to_start: string,
  how_to: string[],
  expected_effect: string
}
coaching_questions: string[]
disclaimer: string[]
appendix: { data_summary: string[], glossary: { term: definition } }

No markdown, no code block, JSON only.
`.trim();

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function safeString(value: unknown, fallback: string): string {
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }
  return fallback;
}

function safeStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const values = value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0);
  return values.length > 0 ? values : fallback;
}

function parseNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function safeRecommendationArray(value: unknown): Recommendation[] {
  if (!Array.isArray(value)) return [];
  return value.map((item: any, i) => ({
    id: safeString(item.id, `rec_${i}`),
    title: safeString(item.title, "Recommendation"),
    difficulty: ["easy", "medium", "hard"].includes(item.difficulty) ? item.difficulty : "medium",
    time_to_start: safeString(item.time_to_start, "Immediately"),
    how_to: safeStringArray(item.how_to, ["Start small."]),
    expected_effect: safeString(item.expected_effect, "Improvement."),
  }));
}

function safeCognitivePatterns(value: unknown): Array<{ pattern: string; description: string; alternative_thought: string }> {
  if (!Array.isArray(value)) return [];
  return value.map((item: any) => ({
    pattern: safeString(item.pattern, "Pattern"),
    description: safeString(item.description, "Description"),
    alternative_thought: safeString(item.alternative_thought, "Alternative thought"),
  }));
}

function normalizeReportContent(raw: unknown): {
  reportContent: ReportContent;
  missingPaths: string[];
} {
  const root = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  
  // Safe extraction helpers
  const getObj = (key: string) => (root[key] && typeof root[key] === "object" ? root[key] : {}) as Record<string, unknown>;
  
  const summary = getObj("summary");
  const saju = getObj("saju_temperament");
  const mbti = getObj("mbti_summary");
  const integrated = getObj("integrated_interpretation");
  const stress = getObj("stress_and_cognitive");
  const solutions = getObj("personalized_solutions");
  const appendix = getObj("appendix");

  const reportContent: ReportContent = {
    summary: {
      headline: safeString(summary.headline, "Analysis Summary"),
      one_liner: safeString(summary.one_liner, "Key insights for your temperament."),
      key_insights: safeStringArray(summary.key_insights, []),
    },
    saju_temperament: {
      title: safeString(saju.title, "Saju Temperament"),
      overview: safeString(saju.overview, "We could not generate a detailed overview. Please try regenerating the report."),
      strengths: safeStringArray(saju.strengths, []),
      weaknesses: safeStringArray(saju.weaknesses, []),
    },
    mbti_summary: {
      title: safeString(mbti.title, "MBTI Summary"),
      type: safeString(mbti.type, "UNKNOWN"),
      confidence: parseNumber(mbti.confidence, 0.0),
      traits: safeStringArray(mbti.traits, []),
    },
    integrated_interpretation: {
      title: safeString(integrated.title, "Integrated Insights"),
      synergies: safeStringArray(integrated.synergies, []),
      conflicts: safeStringArray(integrated.conflicts, []),
      operating_principles: safeStringArray(integrated.operating_principles, []),
    },
    stress_and_cognitive: {
      title: safeString(stress.title, "Stress & Cognitive Patterns"),
      warning_signs: safeStringArray(stress.warning_signs, []),
      cognitive_patterns: safeCognitivePatterns(stress.cognitive_patterns),
      reset_routine: safeString(stress.reset_routine, "Take a moment to center yourself."),
    },
    personalized_solutions: {
      title: safeString(solutions.title, "Personalized Solutions"),
      habits: safeRecommendationArray(solutions.habits),
      environment: safeRecommendationArray(solutions.environment),
      communication: safeRecommendationArray(solutions.communication),
    },
    coaching_questions: safeStringArray(root.coaching_questions, [
      "What is one small step you can take today?",
    ]),
    disclaimer: safeStringArray(root.disclaimer, [
      "This report is for entertainment and self-reflection purposes only.",
    ]),
    appendix: {
      data_summary: safeStringArray(appendix.data_summary, []),
      glossary: (appendix.glossary && typeof appendix.glossary === "object" ? appendix.glossary : {}) as Record<string, string>,
    },
  };

  const required: Array<[string, unknown]> = [
    ["summary.one_liner", summary.one_liner],
    ["saju_temperament.overview", saju.overview],
    ["stress_and_cognitive.reset_routine", stress.reset_routine],
  ];

  const missingPaths = required
    .filter(([, value]) => {
      if (value === undefined || value === null) return true;
      if (typeof value === "string") return value.trim().length === 0;
      if (Array.isArray(value)) return value.length === 0;
      return false;
    })
    .map(([path]) => path);

  return { reportContent, missingPaths };
}

function formatSajuPillars(sajuData: SajuData): string {
  const year = `${sajuData.year_pillar.heavenly_stem}${sajuData.year_pillar.earthly_branch}`;
  const month = `${sajuData.month_pillar.heavenly_stem}${sajuData.month_pillar.earthly_branch}`;
  const day = `${sajuData.day_pillar.heavenly_stem}${sajuData.day_pillar.earthly_branch}`;
  const hour = sajuData.hour_pillar
    ? `${sajuData.hour_pillar.heavenly_stem}${sajuData.hour_pillar.earthly_branch}`
    : "unknown";
  return `year:${year}, month:${month}, day:${day}, hour:${hour}`;
}

function formatFiveElements(sajuData: SajuData): string {
  const five = sajuData.five_elements;
  return `wood ${five.wood}%, fire ${five.fire}%, earth ${five.earth}%, metal ${five.metal}%, water ${five.water}%`;
}

function buildCombinedFeatures(input: {
  mbtiType: string | null;
  cognitiveResponses: Record<string, unknown>;
  lifestyleResponses: Record<string, unknown>;
  sajuData: SajuData;
}): Record<string, string> {
  const mbti = input.mbtiType ?? "unknown";
  const dominantElement = (Object.entries(input.sajuData.five_elements) as Array<[FiveElement, number]>)
    .sort((a, b) => b[1] - a[1])[0]?.[0] ?? "earth";
  const stressTrigger = Object.entries(input.cognitiveResponses)
    .sort((a, b) => parseNumber(b[1]) - parseNumber(a[1]))[0]?.[0] ?? "general";
  const copingStyle = safeString(input.lifestyleResponses.stress_response, "general");

  return {
    temperament_axis: `${mbti}_${dominantElement}`,
    stress_trigger: stressTrigger,
    coping_style: copingStyle,
  };
}

async function updateSurveyStatus(
  supabase: ReturnType<typeof createClient>,
  surveyResponseId: string,
  status: "processing" | "completed" | "failed",
): Promise<void> {
  await supabase.from("survey_responses").update({ status }).eq("id", surveyResponseId);
}

async function fetchSajuData(birthData: BirthData): Promise<SajuData> {
  return calculateSajuDataFromBirth(birthData);
}

function extractJsonPayload(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }

  const fenceMatch = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  if (fenceMatch?.[1]) {
    return fenceMatch[1].trim();
  }

  return raw;
}

async function callGeminiApi(input: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${
    encodeURIComponent(input.model)
  }:generateContent?key=${encodeURIComponent(input.apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: input.systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: input.userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    const details = await response.text();
    console.error("Gemini API error:", response.status, details);

    if (response.status === 429) {
      throw new HttpError(429, "Rate limit exceeded. Please try again later.");
    }
    if (response.status === 401 || response.status === 403) {
      throw new HttpError(403, "Gemini API key is invalid or lacks required permissions.");
    }
    throw new HttpError(502, "Gemini generation failed");
  }

  const geminiData = await response.json();
  const parts = geminiData?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) {
    return "{}";
  }

  const text = parts
    .map((part) => (part && typeof part.text === "string" ? part.text : ""))
    .join("")
    .trim();

  if (text.length === 0) {
    return "{}";
  }

  return extractJsonPayload(text);
}

async function generateReportContent(input: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
}): Promise<{
  reportContent: ReportContent;
  status: "generated" | "draft";
  missingPaths: string[];
}> {
  let fallback = normalizeReportContent({}).reportContent;
  let workingPrompt = `${input.userPrompt}\n\n${REPORT_SHAPE_INSTRUCTION}`;
  let lastMissing: string[] = [];

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const raw = await callGeminiApi({
      apiKey: input.apiKey,
      model: input.model,
      systemPrompt: input.systemPrompt,
      userPrompt: workingPrompt,
    });

    let parsed: unknown = {};
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      console.error("Failed to parse AI json:", error);
      const extracted = extractJsonPayload(raw);
      try {
        parsed = JSON.parse(extracted);
      } catch {
        parsed = {};
      }
    }

    const normalized = normalizeReportContent(parsed);
    fallback = normalized.reportContent;
    lastMissing = normalized.missingPaths;

    if (normalized.missingPaths.length === 0) {
      return {
        reportContent: normalized.reportContent,
        status: "generated",
        missingPaths: [],
      };
    }

    workingPrompt = [
      workingPrompt,
      "",
      `Missing fields in previous response: ${normalized.missingPaths.join(", ")}`,
      "Return a corrected JSON object only.",
    ].join("\n");
  }

  return {
    reportContent: fallback,
    status: "draft",
    missingPaths: lastMissing,
  };
}

serve(async (req) => {
  console.log(`[DEBUG] Handling request: ${req.method} ${req.url}`);
  console.log(`[DEBUG] Auth Header:`, req.headers.get("Authorization")?.substring(0, 20) + "...");

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  let surveyResponseIdForFailure: string | null = null;

  try {
    const payload = (await req.json()) as GenerateReportPayload;
    const {
      surveyResponseId,
      sessionId,
      birthData,
      mbtiType = null,
      cognitiveResponses = {},
      lifestyleResponses = {},
    } = payload;

    surveyResponseIdForFailure = surveyResponseId ?? null;

    if (!surveyResponseId || !sessionId || !birthData?.date) {
      throw new HttpError(400, "Missing required request fields");
    }

    const geminiApiKey = Deno.env.get("GEMINI_API_KEY") ?? Deno.env.get("GOOGLE_API_KEY");
    if (!geminiApiKey) {
      throw new HttpError(500, "GEMINI_API_KEY is not configured");
    }
    const geminiModel = Deno.env.get("GEMINI_MODEL") ?? "gemini-3-flash";

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new HttpError(500, "Supabase service role credentials are missing");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const requestId = `req_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;

    await updateSurveyStatus(supabase, surveyResponseId, "processing");

    const { data: surveyRow, error: surveyError } = await supabase
      .from("survey_responses")
      .select("id, user_id")
      .eq("id", surveyResponseId)
      .single();

    if (surveyError || !surveyRow) {
      console.error("Failed to load survey response:", surveyError);
      throw new HttpError(404, "Survey response not found");
    }

    const { data: promptData, error: promptError } = await supabase
      .from("admin_prompts")
      .select("system_prompt, user_prompt_template, version, updated_at")
      .eq("name", "saju_mbti_report")
      .eq("is_active", true)
      .single();

    if (promptError || !promptData) {
      console.error("Failed to load prompt:", promptError);
      throw new HttpError(500, "Failed to load prompt template");
    }

    const promptRow = promptData as PromptRow;

    const sajuData = await fetchSajuData(birthData);
    const { error: sajuSaveError } = await supabase
      .from("survey_responses")
      .update({ saju_data: sajuData })
      .eq("id", surveyResponseId);

    if (sajuSaveError) {
      console.error("Failed to save saju data:", sajuSaveError);
      throw new HttpError(500, "Failed to save saju data");
    }

    let userPrompt = promptRow.user_prompt_template ?? "";
    userPrompt = userPrompt
      .replace("{{birth_datetime}}", `${birthData.date} ${birthData.time || "time_unknown"}`)
      .replace("{{mbti_type}}", mbtiType || "unknown")
      .replace("{{cognitive_responses}}", JSON.stringify(cognitiveResponses, null, 2))
      .replace("{{lifestyle_responses}}", JSON.stringify(lifestyleResponses, null, 2))
      .replace("{{saju_pillars}}", formatSajuPillars(sajuData))
      .replace("{{five_elements}}", formatFiveElements(sajuData))
      .replace("{{day_master}}", sajuData.day_master);

    // [VERIFICATION LOG]
    console.log("--- PROMPT VERIFICATION START ---");
    console.log("Birth Data:", JSON.stringify(birthData));
    console.log("Saju Data (Calculated):", JSON.stringify(sajuData));
    console.log("Generated User Prompt (Truncated):", userPrompt.substring(0, 500) + "...");
    console.log("--- PROMPT VERIFICATION END ---");

    const generation = await generateReportContent({
      apiKey: geminiApiKey,
      model: geminiModel,
      systemPrompt: promptRow.system_prompt,
      userPrompt,
    });

    if (generation.status === "draft") {
      console.warn("Saving report as draft due to missing keys:", generation.missingPaths);
    }

    const combinedFeatures = buildCombinedFeatures({
      mbtiType,
      cognitiveResponses,
      lifestyleResponses,
      sajuData,
    });

    const reportId = crypto.randomUUID();
    const generatedAt = new Date().toISOString();
    const promptVersion = promptRow.version
      ? `admin_prompt_v${promptRow.version}`
      : `admin_prompt_updated_${promptRow.updated_at}`;

    const xmlContent = buildIntegratedReportXml({
      reportId,
      requestId,
      sessionId,
      generatedAt,
      title: REPORT_TITLE,
      provider: "google_gemini_api",
      model: geminiModel,
      promptVersion,
      user: {
        userId: surveyRow.user_id,
        authState: surveyRow.user_id ? "authenticated" : "guest",
      },
      input: {
        birth: {
          calendar: birthData.isLunar ? "lunar" : "solar",
          date: birthData.date,
          time: birthData.time || null,
          location: birthData.location || null,
        },
        mbtiType,
        cognitiveResponses,
        lifestyleResponses,
      },
      derived: {
        saju: sajuData,
        combinedFeatures,
      },
      reportContent: generation.reportContent,
    });

    const { data: report, error: reportSaveError } = await supabase
      .from("reports")
      .insert({
        id: reportId,
        survey_response_id: surveyResponseId,
        user_id: surveyRow.user_id,
        session_id: sessionId,
        title: REPORT_TITLE,
        report_content: generation.reportContent,
        xml_content: xmlContent,
        summary: generation.reportContent.summary?.one_liner ?? null,
        status: generation.status,
      })
      .select()
      .single();

    if (reportSaveError || !report) {
      console.error("Failed to save report:", reportSaveError);
      throw new HttpError(500, "Failed to save report");
    }

    await updateSurveyStatus(supabase, surveyResponseId, "completed");

    return jsonResponse({
      reportId: report.id,
      status: generation.status,
      requestId,
    });
  } catch (error) {
    console.error("Error generating report:", error);

    if (surveyResponseIdForFailure) {
      try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        if (supabaseUrl && supabaseServiceKey) {
          const supabase = createClient(supabaseUrl, supabaseServiceKey);
          await updateSurveyStatus(supabase, surveyResponseIdForFailure, "failed");
        }
      } catch (statusError) {
        console.error("Failed to update survey status:", statusError);
      }
    }

    if (error instanceof HttpError) {
      return jsonResponse({ error: error.message }, error.status);
    }

    return jsonResponse(
      { error: error instanceof Error ? error.message : "Unknown error" },
      500,
    );
  }
});
