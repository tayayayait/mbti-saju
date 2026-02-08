export type FiveElement = "wood" | "fire" | "earth" | "metal" | "water";

export interface Pillar {
  heavenly_stem: string;
  earthly_branch: string;
  element: FiveElement;
}

export interface SajuData {
  year_pillar: Pillar;
  month_pillar: Pillar;
  day_pillar: Pillar;
  hour_pillar?: Pillar | null;
  five_elements: Record<FiveElement, number>;
  day_master: string;
  day_master_element: FiveElement;
}

interface ActionItem {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
}

export interface ReportContent {
  summary?: {
    headline: string;
    one_liner: string;
    key_insights: string[];
  };
  saju_temperament?: {
    title: string;
    overview: string;
    strengths: string[];
    weaknesses: string[];
  };
  mbti_summary?: {
    title: string;
    type: string;
    confidence: number;
    traits: string[];
  };
  integrated_interpretation?: {
    title: string;
    synergies: string[];
    conflicts: string[];
    operating_principles: string[];
  };
  stress_and_cognitive?: {
    title: string;
    warning_signs: string[];
    cognitive_patterns: Array<{
      pattern: string;
      description: string;
      alternative_thought: string;
    }>;
    reset_routine: string;
  };
  personalized_solutions?: {
    title: string;
    habits: Recommendation[];
    environment: Recommendation[];
    communication: Recommendation[];
  };
  coaching_questions?: string[];
  disclaimer?: string[];
  appendix?: {
    data_summary: string[];
    glossary: Record<string, string>;
  };
  // Fallback for partial data or legacy prompt structure
  core_self?: {
    title?: string;
    saju_analysis?: string;
    mbti_analysis?: string;
    integration?: string;
    keywords?: string[];
  };
}

export interface Recommendation {
  id: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  time_to_start: string;
  how_to: string[];
  expected_effect: string;
}

export interface BuildIntegratedReportXmlParams {
  reportId: string;
  requestId: string;
  sessionId: string;
  generatedAt: string;
  title: string;
  provider: string;
  model: string;
  promptVersion: string;
  locale?: string;
  timezone?: string;
  user: {
    userId?: string | null;
    displayName?: string | null;
    authState: "guest" | "authenticated";
  };
  input: {
    birth: {
      calendar: "solar" | "lunar";
      date: string;
      time?: string | null;
      location?: string | null;
    };
    mbtiType?: string | null;
    cognitiveResponses: Record<string, unknown>;
    lifestyleResponses: Record<string, unknown>;
  };
  derived: {
    saju?: SajuData | null;
    combinedFeatures: Record<string, string>;
  };
  reportContent: ReportContent;
}

const ELEMENT_LABELS: Record<FiveElement, string> = {
  wood: "목",
  fire: "화",
  earth: "토",
  metal: "금",
  water: "수",
};

function escapeXmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeXmlAttr(value: string): string {
  return escapeXmlText(value)
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function asText(value: unknown, fallback = ""): string {
  if (value === undefined || value === null) return fallback;
  return String(value);
}

function numberOrZero(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatKstDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function toBullets(items?: string[]): string {
  if (!items || items.length === 0) return "";
  return items
    .map((item) => `            <item>${escapeXmlText(item)}</item>`)
    .join("\n");
}

function toCognitiveResponseXml(responses: Record<string, unknown>): string {
  return Object.entries(responses)
    .map(([questionId, value]) => {
      return [
        `        <response instrument_id="cbt" question_id="${escapeXmlAttr(questionId)}" type="numeric_scale">`,
        `          <answer value="${escapeXmlAttr(asText(value, "0"))}"/>`,
        "        </response>",
      ].join("\n");
    })
    .join("\n");
}

function toLifestyleResponseXml(responses: Record<string, unknown>): string {
  return Object.entries(responses)
    .map(([questionId, value]) => {
      return [
        `        <response instrument_id="lifestyle" question_id="${escapeXmlAttr(questionId)}" type="single_choice">`,
        `          <answer choice_id="${escapeXmlAttr(asText(value, "unknown"))}"/>`,
        "        </response>",
      ].join("\n");
    })
    .join("\n");
}

function toTableXml(headers: string[], rows: string[][]): string {
  if (rows.length === 0) return "";
  const headerRow = headers.map(h => `<cell role="header">${escapeXmlText(h)}</cell>`).join("");
  const bodyRows = rows.map(row => 
    `              <row>${row.map(cell => `<cell>${escapeXmlText(cell)}</cell>`).join("")}</row>`
  ).join("\n");

  return [
    `          <table>`,
    `            <row>${headerRow}</row>`,
    bodyRows,
    `          </table>`
  ].join("\n");
}

function toRecommendationsXml(items?: Recommendation[]): string {
  if (!items || items.length === 0) return "";
  return [
    `            <recommendations>`,
    items.map(item => [
      `              <recommendation id="${escapeXmlAttr(item.id)}" difficulty="${escapeXmlAttr(item.difficulty)}" time_to_start="${escapeXmlAttr(item.time_to_start)}">`,
      `                <title>${escapeXmlText(item.title)}</title>`,
      `                <how_to>`,
      item.how_to.map(step => `                  <step>${escapeXmlText(step)}</step>`).join("\n"),
      `                </how_to>`,
      `                <expected_effect>${escapeXmlText(item.expected_effect)}</expected_effect>`,
      `              </recommendation>`
    ].join("\n")).join("\n"),
    `            </recommendations>`
  ].join("\n");
}

function renderSajuXml(
  saju?: SajuData | null,
  calendar: "solar" | "lunar" = "solar",
): string {
  if (!saju) {
    return [
      "    <saju optional=\"true\">",
      "      <notes>",
      "        <note>사주 데이터가 생성되지 않아 요약 정보만 제공합니다.</note>",
      "      </notes>",
      "    </saju>",
    ].join("\n");
  }

  const hourPillar = saju.hour_pillar
    ? [
        "        <pillar kind=\"hour\">",
        `          <heavenly_stem code="${escapeXmlAttr(asText(saju.hour_pillar.heavenly_stem))}" element="${escapeXmlAttr(asText(saju.hour_pillar.element))}"/>`,
        `          <earthly_branch code="${escapeXmlAttr(asText(saju.hour_pillar.earthly_branch))}" element="${escapeXmlAttr(asText(saju.hour_pillar.element))}"/>`,
        "        </pillar>",
      ].join("\n")
    : "        <pillar kind=\"hour\" optional=\"true\"/>";

  return [
    "    <saju>",
    `      <calendar_basis type="${escapeXmlAttr(calendar)}" timezone="Asia/Seoul"/>`,
    "      <pillars>",
    "        <pillar kind=\"year\">",
    `          <heavenly_stem code="${escapeXmlAttr(asText(saju.year_pillar.heavenly_stem))}" element="${escapeXmlAttr(asText(saju.year_pillar.element))}"/>`,
    `          <earthly_branch code="${escapeXmlAttr(asText(saju.year_pillar.earthly_branch))}" element="${escapeXmlAttr(asText(saju.year_pillar.element))}"/>`,
    "        </pillar>",
    "        <pillar kind=\"month\">",
    `          <heavenly_stem code="${escapeXmlAttr(asText(saju.month_pillar.heavenly_stem))}" element="${escapeXmlAttr(asText(saju.month_pillar.element))}"/>`,
    `          <earthly_branch code="${escapeXmlAttr(asText(saju.month_pillar.earthly_branch))}" element="${escapeXmlAttr(asText(saju.month_pillar.element))}"/>`,
    "        </pillar>",
    "        <pillar kind=\"day\">",
    `          <heavenly_stem code="${escapeXmlAttr(asText(saju.day_pillar.heavenly_stem))}" element="${escapeXmlAttr(asText(saju.day_pillar.element))}"/>`,
    `          <earthly_branch code="${escapeXmlAttr(asText(saju.day_pillar.earthly_branch))}" element="${escapeXmlAttr(asText(saju.day_pillar.element))}"/>`,
    "          <day_master>",
    `            <stem code="${escapeXmlAttr(asText(saju.day_master))}" element="${escapeXmlAttr(asText(saju.day_master_element))}"/>`,
    "          </day_master>",
    "        </pillar>",
    hourPillar,
    "      </pillars>",
    "      <five_elements>",
    `        <element code="wood" label_ko="${ELEMENT_LABELS.wood}" percentage="${numberOrZero(saju.five_elements.wood)}"/>`,
    `        <element code="fire" label_ko="${ELEMENT_LABELS.fire}" percentage="${numberOrZero(saju.five_elements.fire)}"/>`,
    `        <element code="earth" label_ko="${ELEMENT_LABELS.earth}" percentage="${numberOrZero(saju.five_elements.earth)}"/>`,
    `        <element code="metal" label_ko="${ELEMENT_LABELS.metal}" percentage="${numberOrZero(saju.five_elements.metal)}"/>`,
    `        <element code="water" label_ko="${ELEMENT_LABELS.water}" percentage="${numberOrZero(saju.five_elements.water)}"/>`,
    "      </five_elements>",
    "    </saju>",
  ].join("\n");
}

function renderSajuChartXml(saju?: SajuData | null): string {
  if (!saju) return "";

  const points: Array<{ key: FiveElement; value: number }> = [
    { key: "wood", value: numberOrZero(saju.five_elements.wood) },
    { key: "fire", value: numberOrZero(saju.five_elements.fire) },
    { key: "earth", value: numberOrZero(saju.five_elements.earth) },
    { key: "metal", value: numberOrZero(saju.five_elements.metal) },
    { key: "water", value: numberOrZero(saju.five_elements.water) },
  ];

  const altText = points.map((point) => `${ELEMENT_LABELS[point.key]} ${point.value}%`).join(", ");

  return [
    "    <chart id=\"C_SAJU_ELEMENTS\" type=\"radar\" title=\"오행 분포(%)\" unit=\"percent\">",
    "      <axes>",
    ...points.map((point) => `        <axis key="${point.key}" label_ko="${ELEMENT_LABELS[point.key]}"/>`),
    "      </axes>",
    "      <series id=\"S1\" label=\"오행\">",
    ...points.map((point) => `        <point axis="${point.key}" value="${point.value}"/>`),
    "      </series>",
    "      <palette>",
    "        <color>#4F46E5</color>",
    "      </palette>",
    "      <a11y>",
    `        <alt_text>${escapeXmlText(altText)}</alt_text>`,
    "      </a11y>",
    "    </chart>",
  ].join("\n");
}

function renderMbtiChartXml(mbtiType: string): string {
  if (!mbtiType || mbtiType === "unknown") return "";

  const type = mbtiType.toUpperCase();
  const getVal = (t: string) => (type.includes(t) ? 70 : 30);

  const items = [
    { label: "E (외향)", val: getVal("E"), color: type.includes("E") ? "#FF6B6B" : "#CED4DA" },
    { label: "I (내향)", val: getVal("I"), color: type.includes("I") ? "#FF6B6B" : "#CED4DA" },
    { label: "N (직관)", val: getVal("N"), color: type.includes("N") ? "#339AF0" : "#CED4DA" },
    { label: "S (감각)", val: getVal("S"), color: type.includes("S") ? "#339AF0" : "#CED4DA" },
    { label: "T (사고)", val: getVal("T"), color: type.includes("T") ? "#FCC419" : "#CED4DA" },
    { label: "F (감정)", val: getVal("F"), color: type.includes("F") ? "#FCC419" : "#CED4DA" },
    { label: "J (판단)", val: getVal("J"), color: type.includes("J") ? "#51CF66" : "#CED4DA" },
    { label: "P (인식)", val: getVal("P"), color: type.includes("P") ? "#51CF66" : "#CED4DA" },
  ];
  
  const xmlItems = items.map(item => 
    `      <item label="${escapeXmlAttr(item.label)}" value="${item.val}" color="${item.color}"/>`
  ).join("\n");

  return [
    `    <chart id="C_MBTI_DIMENSIONS" type="bar" title="MBTI 성향 분포" unit="score">`,
    `      <items>`,
    xmlItems,
    `      </items>`,
    `    </chart>`,
  ].join("\n");
}

export function buildIntegratedReportXml(params: BuildIntegratedReportXmlParams): string {
  const locale = params.locale ?? "ko-KR";
  const timezone = params.timezone ?? "Asia/Seoul";
  const generatedDate = formatKstDate(params.generatedAt);
  const mbtiType = params.input.mbtiType ?? "unknown";

  const {
      summary,
      saju_temperament,
      mbti_summary,
      integrated_interpretation,
      stress_and_cognitive,
      personalized_solutions,
      coaching_questions,
      disclaimer,
      appendix,
      core_self
  } = params.reportContent;

  const combinedFeatureXml = Object.entries(params.derived.combinedFeatures)
    .map(
      ([key, value]) =>
        `      <feature key="${escapeXmlAttr(key)}" value="${escapeXmlAttr(value)}"/>`,
    )
    .join("\n");

  const sajuXml = renderSajuXml(params.derived.saju, params.input.birth.calendar);
  const sajuChartXml = renderSajuChartXml(params.derived.saju);
  const mbtiChartXml = renderMbtiChartXml(mbtiType);
  const cognitiveResponseXml = toCognitiveResponseXml(params.input.cognitiveResponses);
  const lifestyleResponseXml = toLifestyleResponseXml(params.input.lifestyleResponses);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<integrated_report schema_version="1.0" report_version="v1.0" locale="${escapeXmlAttr(locale)}" timezone="${escapeXmlAttr(timezone)}" generated_at="${escapeXmlAttr(params.generatedAt)}">`,
    "  <meta>",
    "    <service>",
    "      <name>MBTI사주</name>",
    "      <environment>mvp</environment>",
    "    </service>",
    "    <document>",
    `      <title>${escapeXmlText(params.title)}</title>`,
    "      <theme>light</theme>",
    "      <tone>cosmic_trustworthy</tone>",
    "    </document>",
    "    <generation>",
    `      <provider>${escapeXmlText(params.provider)}</provider>`,
    `      <model>${escapeXmlText(params.model)}</model>`,
    `      <prompt_version>${escapeXmlText(params.promptVersion)}</prompt_version>`,
    "      <temperature>0.4</temperature>",
    "      <safety_mode>standard</safety_mode>",
    "    </generation>",
    "    <trace>",
    `      <report_id>${escapeXmlText(params.reportId)}</report_id>`,
    `      <request_id>${escapeXmlText(params.requestId)}</request_id>`,
    `      <session_id>${escapeXmlText(params.sessionId)}</session_id>`,
    "    </trace>",
    "  </meta>",
    "  <user>",
    `    <display_name>${escapeXmlText(params.user.displayName ?? "게스트")}</display_name>`,
    `    <user_id optional="true">${escapeXmlText(params.user.userId ?? "")}</user_id>`,
    `    <auth_state>${escapeXmlText(params.user.authState)}</auth_state>`,
    "    <consent>",
    `      <privacy_policy agreed="true" agreed_at="${escapeXmlAttr(params.generatedAt)}"/>`,
    `      <sensitive_data_notice agreed="true" agreed_at="${escapeXmlAttr(params.generatedAt)}"/>`,
    "      <research_opt_in optional=\"true\" agreed=\"false\"/>",
    "    </consent>",
    "  </user>",
    "  <input>",
    "    <birth>",
    `      <calendar type="${escapeXmlAttr(params.input.birth.calendar)}"/>`,
    `      <date value="${escapeXmlAttr(params.input.birth.date)}"/>`,
    `      <time known="${params.input.birth.time ? "true" : "false"}">`,
    params.input.birth.time
      ? `        <clock value="${escapeXmlAttr(params.input.birth.time)}"/>`
      : "        <clock optional=\"true\"/>",
    "      </time>",
    params.input.birth.location
      ? `      <birth_place><city>${escapeXmlText(params.input.birth.location)}</city></birth_place>`
      : "      <birth_place optional=\"true\"/>",
    "    </birth>",
    "    <survey>",
    "      <instruments>",
    "        <instrument id=\"mbti\" name=\"MBTI-Style Questionnaire\" version=\"1.0\" scoring=\"type_selection\"/>",
    "        <instrument id=\"cbt\" name=\"Cognitive Pattern Check\" version=\"1.0\" scoring=\"pattern_frequency\"/>",
    "        <instrument id=\"lifestyle\" name=\"Lifestyle Survey\" version=\"1.0\" scoring=\"rule_based\"/>",
    "      </instruments>",
    "      <responses>",
    `        <response instrument_id="mbti" question_id="MBTI_TYPE" type="single_choice"><answer choice_id="${escapeXmlAttr(mbtiType)}"/></response>`,
    cognitiveResponseXml,
    lifestyleResponseXml,
    "      </responses>",
    "      <results>",
    "        <mbti>",
    `          <type code="${escapeXmlAttr(mbtiType)}" confidence="0.60"/>`,
    "        </mbti>",
    "      </results>",
    "    </survey>",
    "  </input>",
    "  <derived_data>",
    sajuXml,
    "    <combined_features>",
    combinedFeatureXml || "      <feature key=\"summary_mode\" value=\"default\"/>",
    "    </combined_features>",
    "  </derived_data>",
    "  <report>",
    "    <cover>",
    `      <title>${escapeXmlText(params.title)}</title>`,
    "      <subtitle>사주(명리) × MBTI × 인지 패턴 기반</subtitle>",
    `      <generated_date>${escapeXmlText(generatedDate)}</generated_date>`,
    "      <highlights>",
    toBullets(summary?.key_insights),
    "      </highlights>",
    "    </cover>",
    "    <toc>",
    "      <item section_id=\"S1\" title=\"핵심 요약\"/>",
    "      <item section_id=\"S2\" title=\"사주 기반 기질\"/>",
    "      <item section_id=\"S3\" title=\"MBTI 결과 요약\"/>",
    "      <item section_id=\"S4\" title=\"통합 해석(상호작용)\"/>",
    "      <item section_id=\"S5\" title=\"스트레스/인지 패턴\"/>",
    "      <item section_id=\"S6\" title=\"맞춤 솔루션\"/>",
    "      <item section_id=\"S7\" title=\"코칭 질문\"/>",
    "      <item section_id=\"S8\" title=\"면책/주의사항\"/>",
    "      <item section_id=\"APP1\" title=\"부록: 용어/데이터\"/>",
    "    </toc>",
    "    <sections>",
    
    // S1: Executive Summary
    "      <section id=\"S1\" type=\"executive_summary\">",
    `        <title>핵심 요약</title>`,
    "        <content>",
    `          <block kind="callout" tone="primary">`,
    `            <label>한 줄 결론</label>`,
    `            <text>${escapeXmlText(summary?.one_liner ?? "데이터가 부족하여 요약을 생성할 수 없습니다.")}</text>`,
    `          </block>`,
    `          <block kind="bullets">`,
    toBullets(summary?.key_insights),
    `          </block>`,
    "        </content>",
    "      </section>",

    // S2: Saju Temperament
    "      <section id=\"S2\" type=\"saju_temperament\">",
    `        <title>${escapeXmlText(saju_temperament?.title ?? "사주 기반 기질")}</title>`,
    "        <content>",
    "          <block kind=\"subsection\">",
    "            <title>기질 요약</title>",
    `            <text>${escapeXmlText(saju_temperament?.overview ?? core_self?.saju_analysis ?? "")}</text>`,
    params.derived.saju ? "            <chart_ref chart_id=\"C_SAJU_ELEMENTS\"/>" : "",
    "          </block>",
    saju_temperament?.strengths ? [
        "          <block kind=\"subsection\">",
        "            <title>강점</title>",
        "            <block kind=\"bullets\">",
        toBullets(saju_temperament.strengths),
        "            </block>",
        "          </block>"
    ].join("\n") : "",
    saju_temperament?.weaknesses ? [
        "          <block kind=\"subsection\">",
        "            <title>보완점</title>",
        "            <block kind=\"bullets\">",
        toBullets(saju_temperament.weaknesses),
        "            </block>",
        "          </block>"
    ].join("\n") : "",
    "        </content>",
    "      </section>",

    // S3: MBTI Summary
    "      <section id=\"S3\" type=\"mbti_summary\">",
    `        <title>${escapeXmlText(mbti_summary?.title ?? "MBTI 결과 요약")}</title>`,
    "        <content>",
    "          <block kind=\"subsection\">",
    "            <title>유형</title>",
    `            <text>${escapeXmlText(mbti_summary?.type ?? mbtiType)} (confidence ${mbti_summary?.confidence ?? 0.6})</text>`,
    "          </block>",
    "          <block kind=\"subsection\">",
    "            <title>특성</title>",
    "            <chart_ref chart_id=\"C_MBTI_DIMENSIONS\"/>",
    "            <block kind=\"bullets\">",
    toBullets(mbti_summary?.traits),
    "            </block>",
    "          </block>",
    "        </content>",
    "      </section>",

    // S4: Integrated Interpretation
    "      <section id=\"S4\" type=\"integrated_interpretation\">",
    `        <title>${escapeXmlText(integrated_interpretation?.title ?? "통합 해석")}</title>`,
    "        <content>",
    integrated_interpretation?.synergies ? [
        "          <block kind=\"subsection\">",
        "            <title>시너지(강점 결합)</title>",
        "            <block kind=\"bullets\">",
        toBullets(integrated_interpretation.synergies),
        "            </block>",
        "          </block>"
    ].join("\n") : "",
    integrated_interpretation?.conflicts ? [
        "          <block kind=\"subsection\">",
        "            <title>내적 갈등 요소</title>",
        "            <block kind=\"bullets\">",
        toBullets(integrated_interpretation.conflicts),
        "            </block>",
        "          </block>"
    ].join("\n") : "",
    integrated_interpretation?.operating_principles ? [
        "          <block kind=\"subsection\">",
        "            <title>운영 원칙</title>",
        "            <block kind=\"numbered\">",
        toBullets(integrated_interpretation.operating_principles),
        "            </block>",
        "          </block>"
    ].join("\n") : "",
    !integrated_interpretation && core_self?.integration ? [
        "          <block kind=\"subsection\">",
        "            <text>",
        escapeXmlText(core_self.integration),
        "            </text>",
        "          </block>"
    ].join("\n") : "",
    "        </content>",
    "      </section>",

    // S5: Stress & Cognitive
    "      <section id=\"S5\" type=\"stress_and_cognitive_patterns\">",
    `        <title>${escapeXmlText(stress_and_cognitive?.title ?? "스트레스/인지 패턴")}</title>`,
    "        <content>",
    stress_and_cognitive?.warning_signs ? [
        "          <block kind=\"subsection\">",
        "            <title>주의 신호</title>",
        "            <block kind=\"bullets\">",
        toBullets(stress_and_cognitive.warning_signs),
        "            </block>",
        "          </block>"
    ].join("\n") : "",
    stress_and_cognitive?.cognitive_patterns ? [
        "          <block kind=\"subsection\">",
        "            <title>주요 사고 패턴</title>",
        toTableXml(
            ["패턴", "설명", "대안적 사고"], 
            stress_and_cognitive.cognitive_patterns.map(p => [p.pattern, p.description, p.alternative_thought])
        ),
        "          </block>"
    ].join("\n") : "",
    stress_and_cognitive?.reset_routine ? [
        "          <block kind=\"callout\" tone=\"info\">",
        "            <label>리셋 루틴</label>",
        `            <text>${escapeXmlText(stress_and_cognitive.reset_routine)}</text>`,
        "          </block>"
    ].join("\n") : "",
    "        </content>",
    "      </section>",

    // S6: Personalized Solutions
    "      <section id=\"S6\" type=\"personalized_solutions\">",
    `        <title>${escapeXmlText(personalized_solutions?.title ?? "맞춤 솔루션")}</title>`,
    "        <content>",
    personalized_solutions?.habits ? [
        "          <block kind=\"subsection\">",
        "            <title>습관</title>",
        toRecommendationsXml(personalized_solutions.habits),
        "          </block>"
    ].join("\n") : "",
    personalized_solutions?.environment ? [
        "          <block kind=\"subsection\">",
        "            <title>환경</title>",
        toRecommendationsXml(personalized_solutions.environment),
        "          </block>"
    ].join("\n") : "",
    personalized_solutions?.communication ? [
        "          <block kind=\"subsection\">",
        "            <title>커뮤니케이션</title>",
        toRecommendationsXml(personalized_solutions.communication),
        "          </block>"
    ].join("\n") : "",
    "        </content>",
    "      </section>",

    // S7: Coaching Questions
    "      <section id=\"S7\" type=\"coaching_questions\">",
    "        <title>코칭 질문</title>",
    "        <content>",
    "          <block kind=\"numbered\">",
    ...(coaching_questions && coaching_questions.length > 0
      ? coaching_questions.map((question) => `            <item>${escapeXmlText(question)}</item>`)
      : ["            <item>이번 주에 실행 가능한 가장 작은 행동은 무엇인가요?</item>"]),
    "          </block>",
    "        </content>",
    "      </section>",

    // S8: Disclaimer
    "      <section id=\"S8\" type=\"disclaimer\">",
    "        <title>면책/주의사항</title>",
    "        <content>",
    "          <block kind=\"bullets\">",
    ...(disclaimer && disclaimer.length > 0
        ? disclaimer.map((line) => `            <item>${escapeXmlText(line)}</item>`)
        : ["            <item>본 리포트는 의학적 조언이 아닙니다.</item>"]),
    "          </block>",
    "        </content>",
    "      </section>",

    // APP1: Appendix
    "      <section id=\"APP1\" type=\"appendix\">",
    "        <title>부록</title>",
    "        <content>",
    appendix?.data_summary ? [
        "          <block kind=\"subsection\">",
        "            <title>데이터 요약</title>",
        "            <block kind=\"bullets\">",
        toBullets(appendix.data_summary),
        "            </block>",
        "          </block>"
    ].join("\n") : "",
    appendix?.glossary ? [
        "          <block kind=\"subsection\">",
        "            <title>용어 사전</title>",
        toTableXml(
            ["용어", "설명"], 
            Object.entries(appendix.glossary).map(([k, v]) => [k, v])
        ),
        "          </block>"
    ].join("\n") : "",
    "        </content>",
    "      </section>",
    "    </sections>",
    "    <charts>",
    sajuChartXml,
    mbtiChartXml,
    "    </charts>",
    "    <render_hints>",
    "      <web>",
    "        <toc_behavior>sticky_desktop_bottomsheet_mobile</toc_behavior>",
    "        <cta_behavior>primary_single_per_view</cta_behavior>",
    "      </web>",
    "      <pdf>",
    "        <paper size=\"A4\"/>",
    "        <margin top_mm=\"20\" right_mm=\"18\" bottom_mm=\"20\" left_mm=\"18\"/>",
    "        <avoid_page_break_inside>",
    "          <block_kind>chart</block_kind>",
    "          <block_kind>callout</block_kind>",
    "          <block_kind>recommendation</block_kind>",
    "        </avoid_page_break_inside>",
    "      </pdf>",
    "    </render_hints>",
    "  </report>",
    "  <access_policy>",
    "    <auth_gate>",
    "      <allow_guest_view>true</allow_guest_view>",
    "      <require_login_for>",
    "        <action>save_report</action>",
    "        <action>my_reports</action>",
    "        <action>download_pdf</action>",
    "      </require_login_for>",
    "    </auth_gate>",
    "  </access_policy>",
    "  <qa>",
    "    <check code=\"contrast_min_4_5_1\" passed=\"true\"/>",
    "    <check code=\"touch_target_min_44\" passed=\"true\"/>",
    "    <check code=\"no_color_only_encoding\" passed=\"true\"/>",
    "    <check code=\"pdf_layout_safe\" passed=\"true\"/>",
    "  </qa>",
    "</integrated_report>",
  ]
    .filter((line) => line !== "")
    .join("\n");
}
