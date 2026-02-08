# XML 예시: 사주 × MBTI 통합 분석 리포트 (MVP)

- 목적: 생성형 AI가 “리포트 구조”를 명확히 이해/생성할 수 있도록, **출력(리포트) + 입력/산출 데이터 + 렌더링 힌트**를 한 번에 담은 예시 XML
- 주의: 아래 값은 **가상의 예시 데이터**이며, 실제 개인정보가 아닙니다.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<integrated_report schema_version="1.0"
                  report_version="v1.0"
                  locale="ko-KR"
                  timezone="Asia/Seoul"
                  generated_at="2026-02-06T16:55:00+09:00">

  <!-- 1) 메타데이터: 생성/버전/추적 -->
  <meta>
    <service>
      <name>MBTI사주</name>
      <environment>mvp</environment>
    </service>

    <document>
      <title>생성형 AI 기반 사주 × MBTI 통합 분석 리포트</title>
      <theme>light</theme>
      <tone>cosmic_trustworthy</tone>
    </document>

    <generation>
      <provider>openai</provider>
      <model>gpt-5</model>
      <prompt_version>report_prompt@2026-02-06</prompt_version>
      <temperature>0.4</temperature>
      <safety_mode>standard</safety_mode>
    </generation>

    <trace>
      <report_id>rpt_20260206_000123</report_id>
      <request_id>req_8f1f0c2b</request_id>
      <session_id>ses_3c9b</session_id>
    </trace>
  </meta>

  <!-- 2) 사용자/입력: 개인정보 최소화(표시명은 선택), 동의/고지 포함 -->
  <user>
    <display_name>홍길동</display_name>
    <user_id optional="true"></user_id>
    <auth_state>guest</auth_state>
    <consent>
      <privacy_policy agreed="true" agreed_at="2026-02-06T16:40:00+09:00"/>
      <sensitive_data_notice agreed="true" agreed_at="2026-02-06T16:40:00+09:00"/>
      <research_opt_in optional="true" agreed="false"/>
    </consent>
  </user>

  <!-- 3) 원천 입력 데이터 -->
  <input>
    <birth>
      <calendar type="solar"/> <!-- enum: solar | lunar -->
      <date year="1996" month="7" day="12"/>
      <time known="true">
        <!-- time 입력은 (1) 시각 (2) 12지지 시각 중 택1 가능 -->
        <clock hour="14" minute="30"/>
        <earthly_branch optional="true" code="未" label_ko="미" range="13:00~14:59"/>
      </time>
      <leap_month enabled="false"/> <!-- lunar일 때만 true 가능 -->
      <sex optional="true">male</sex> <!-- enum 예시: female | male | undisclosed -->
      <birth_place optional="true">
        <country>KR</country>
        <city>Seoul</city>
      </birth_place>
    </birth>

    <survey>
      <instruments>
        <instrument id="mbti" name="MBTI-Style Questionnaire" version="1.0" scoring="dimension_sum"/>
        <instrument id="cbt" name="Cognitive Pattern Check" version="1.0" scoring="pattern_frequency"/>
      </instruments>

      <!-- 설문 문항/응답: 객관식/주관식 혼합 구조 예시 -->
      <responses>
        <response instrument_id="mbti" question_id="E01" type="likert_1_7">
          <question_text>사람들과 함께 있을 때 에너지가 차오르는 편이다.</question_text>
          <answer value="6"/>
          <scoring dimension="E" weight="1.0" points="6"/>
        </response>
        <response instrument_id="mbti" question_id="I01" type="likert_1_7">
          <question_text>혼자 있는 시간이 꼭 필요하다.</question_text>
          <answer value="3"/>
          <scoring dimension="I" weight="1.0" points="3"/>
        </response>
        <response instrument_id="mbti" question_id="JP01" type="single_choice">
          <question_text>업무 방식에 더 가까운 것은?</question_text>
          <choices>
            <choice id="A">계획을 세우고 진행</choice>
            <choice id="B">상황에 맞춰 유연하게 진행</choice>
          </choices>
          <answer choice_id="A"/>
          <scoring dimension="J" weight="1.0" points="1"/>
        </response>
        <response instrument_id="cbt" question_id="CBT_O01" type="multi_choice">
          <question_text>최근 자주 느끼는 생각 패턴을 모두 선택해 주세요.</question_text>
          <choices>
            <choice id="all_or_nothing">흑백 사고</choice>
            <choice id="mind_reading">독심술(상대가 나를 부정적으로 볼 거라 확신)</choice>
            <choice id="catastrophizing">파국화(최악을 단정)</choice>
          </choices>
          <answer>
            <selected choice_id="mind_reading"/>
            <selected choice_id="catastrophizing"/>
          </answer>
          <scoring pattern="mind_reading" count="1"/>
          <scoring pattern="catastrophizing" count="1"/>
        </response>
        <response instrument_id="cbt" question_id="CBT_T01" type="free_text">
          <question_text>스트레스를 받을 때 반복되는 생각/상황을 적어주세요(최대 300자).</question_text>
          <answer>중요한 순간에 실수하면 관계나 평가가 끝장날 것 같다는 생각이 자주 듭니다.</answer>
        </response>
      </responses>

      <!-- MBTI/심리 점수 산출 결과(요약) -->
      <results>
        <mbti>
          <dimensions>
            <dimension code="E" score="28" max="42"/>
            <dimension code="I" score="14" max="42"/>
            <dimension code="S" score="18" max="42"/>
            <dimension code="N" score="24" max="42"/>
            <dimension code="T" score="22" max="42"/>
            <dimension code="F" score="20" max="42"/>
            <dimension code="J" score="30" max="42"/>
            <dimension code="P" score="12" max="42"/>
          </dimensions>
          <type code="ENFJ" confidence="0.72"/>
          <notes>
            <note>점수는 문항 구성/가중치에 따라 변동될 수 있습니다.</note>
          </notes>
        </mbti>

        <cognitive_patterns model="cbt">
          <pattern code="mind_reading" label_ko="독심술" frequency="high"/>
          <pattern code="catastrophizing" label_ko="파국화" frequency="medium"/>
        </cognitive_patterns>
      </results>
    </survey>
  </input>

  <!-- 4) 파생 데이터: 만세력/사주 데이터 + 통합 특징(내부 피처) -->
  <derived_data>
    <saju>
      <calendar_basis type="solar" timezone="Asia/Seoul"/>
      <pillars>
        <pillar kind="year">
          <heavenly_stem code="丙" label_ko="병" element="fire" yin_yang="yang"/>
          <earthly_branch code="子" label_ko="자" element="water" yin_yang="yang"/>
          <hidden_stems>
            <stem code="癸" element="water" ratio="1.0"/>
          </hidden_stems>
        </pillar>
        <pillar kind="month">
          <heavenly_stem code="己" label_ko="기" element="earth" yin_yang="yin"/>
          <earthly_branch code="未" label_ko="미" element="earth" yin_yang="yin"/>
          <hidden_stems>
            <stem code="己" element="earth" ratio="0.6"/>
            <stem code="丁" element="fire" ratio="0.25"/>
            <stem code="乙" element="wood" ratio="0.15"/>
          </hidden_stems>
        </pillar>
        <pillar kind="day">
          <heavenly_stem code="乙" label_ko="을" element="wood" yin_yang="yin"/>
          <earthly_branch code="巳" label_ko="사" element="fire" yin_yang="yin"/>
          <hidden_stems>
            <stem code="丙" element="fire" ratio="0.7"/>
            <stem code="戊" element="earth" ratio="0.2"/>
            <stem code="庚" element="metal" ratio="0.1"/>
          </hidden_stems>
          <day_master>
            <stem code="乙" element="wood" yin_yang="yin"/>
          </day_master>
        </pillar>
        <pillar kind="hour" optional="true">
          <heavenly_stem code="辛" label_ko="신" element="metal" yin_yang="yin"/>
          <earthly_branch code="未" label_ko="미" element="earth" yin_yang="yin"/>
          <hidden_stems>
            <stem code="己" element="earth" ratio="0.6"/>
            <stem code="丁" element="fire" ratio="0.25"/>
            <stem code="乙" element="wood" ratio="0.15"/>
          </hidden_stems>
        </pillar>
      </pillars>

      <five_elements>
        <element code="wood" label_ko="목" percentage="24"/>
        <element code="fire" label_ko="화" percentage="28"/>
        <element code="earth" label_ko="토" percentage="32"/>
        <element code="metal" label_ko="금" percentage="10"/>
        <element code="water" label_ko="수" percentage="6"/>
      </five_elements>

      <strength>
        <day_master_strength level="balanced" score="0.52"/>
        <seasonal_influence branch="未" effect="earth_strong"/>
      </strength>

      <ten_gods>
        <!-- 십성은 일간 기준 상대 관계로 산출 -->
        <god code="friend" label_ko="비견" weight="0.12"/>
        <god code="rob_wealth" label_ko="겁재" weight="0.08"/>
        <god code="output" label_ko="식신/상관" weight="0.22"/>
        <god code="wealth" label_ko="정재/편재" weight="0.18"/>
        <god code="power" label_ko="정관/편관" weight="0.15"/>
        <god code="resource" label_ko="정인/편인" weight="0.25"/>
      </ten_gods>

      <useful_elements>
        <primary code="water" rationale="건조/토 과다 균형, 정서적 완충 및 회복력 강화"/>
        <secondary code="metal" rationale="사고 정리/구조화, 과도한 감정 소모를 지적 정리로 전환"/>
      </useful_elements>

      <notes>
        <note>시(時) 정보가 불확실한 경우, hour pillar는 제외하거나 복수 시나리오로 계산할 수 있습니다.</note>
      </notes>
    </saju>

    <combined_features>
      <!-- 사주/MBTI/설문에서 공통으로 사용되는 내부 피처(모델 입력) -->
      <feature key="temperament_axis" value="warm_organized"/>
      <feature key="stress_trigger" value="evaluation_and_relationship_loss"/>
      <feature key="coping_style" value="plan_then_overthink"/>
    </combined_features>
  </derived_data>

  <!-- 5) 최종 리포트 본문(사용자에게 보여줄 구조) -->
  <report>

    <!-- 5-1) 커버/헤더 -->
    <cover>
      <title>통합 기질 리포트</title>
      <subtitle>사주(명리) × MBTI × 인지 패턴 기반</subtitle>
      <generated_date>2026-02-06</generated_date>
      <highlights>
        <highlight>핵심 강점 3가지</highlight>
        <highlight>주의 신호(스트레스) 2가지</highlight>
        <highlight>바로 적용 가능한 솔루션 5가지</highlight>
      </highlights>
    </cover>

    <!-- 5-2) 목차(ToC): 섹션 이동/앵커용 -->
    <toc>
      <item section_id="S1" title="핵심 요약"/>
      <item section_id="S2" title="사주 기반 기질"/>
      <item section_id="S3" title="MBTI 결과 요약"/>
      <item section_id="S4" title="통합 해석(상호작용)"/>
      <item section_id="S5" title="스트레스/인지 패턴"/>
      <item section_id="S6" title="맞춤 솔루션"/>
      <item section_id="S7" title="코칭 질문"/>
      <item section_id="S8" title="면책/주의사항"/>
      <item section_id="APP1" title="부록: 용어/데이터"/>
    </toc>

    <!-- 5-3) 리포트 섹션 -->
    <sections>
      <section id="S1" type="executive_summary">
        <title>핵심 요약</title>
        <content>
          <block kind="bullets">
            <item>관계/평가 상황에서 책임감이 올라가며, 계획을 세우면 실행이 빨라집니다.</item>
            <item>불확실성이 길어지면 파국화·독심술 사고가 강화되어 체력/감정 소모가 커질 수 있습니다.</item>
            <item>회복 키워드: “과정 분해(작게)” + “기준 합의(명확히)” + “휴식의 예약(선제)”</item>
          </block>
          <block kind="callout" tone="primary">
            <label>한 줄 결론</label>
            <text>따뜻한 추진력은 강점이지만, 불확실성에 오래 노출되면 과잉 책임감이 불안을 키울 수 있어 “기준·경계·회복 루틴”이 핵심입니다.</text>
          </block>
        </content>
        <evidence>
          <source ref="/input/survey/results/mbti/type/@code" weight="0.4"/>
          <source ref="/input/survey/results/cognitive_patterns" weight="0.3"/>
          <source ref="/derived_data/saju/five_elements" weight="0.3"/>
        </evidence>
      </section>

      <section id="S2" type="saju_temperament">
        <title>사주 기반 기질</title>
        <content>
          <block kind="subsection">
            <title>오행 분포 요약</title>
            <text>토·화의 비중이 높아 추진력/책임감이 강하고, 수 기운이 약하면 회복(유연한 감정 완충)이 부족해질 수 있습니다.</text>
            <chart_ref chart_id="C_SAJU_ELEMENTS"/>
          </block>
          <block kind="subsection">
            <title>강점으로 작동할 때</title>
            <block kind="bullets">
              <item>기준을 세우고 일정/구조를 잡아 팀을 안정시키는 역할</item>
              <item>관계 조율 + 실행을 동시에 가져가는 추진</item>
            </block>
          </block>
          <block kind="subsection">
            <title>주의 신호(불균형)</title>
            <block kind="bullets">
              <item>과로·긴장 누적 시 “통제/완벽”으로 치우치며 피로가 쌓임</item>
              <item>회복을 뒤로 미뤄 체력 저하 → 감정 민감도 증가</item>
            </block>
          </block>
        </content>
      </section>

      <section id="S3" type="mbti_summary">
        <title>MBTI 결과 요약</title>
        <content>
          <block kind="subsection">
            <title>유형 및 신뢰도</title>
            <text>ENFJ (confidence 0.72)</text>
          </block>
          <block kind="subsection">
            <title>차원 점수</title>
            <chart_ref chart_id="C_MBTI_DIMENSIONS"/>
            <block kind="bullets">
              <item>E가 높아 대인 상호작용에서 동기/에너지가 올라가는 경향</item>
              <item>J가 높아 계획/구조화가 안정감을 제공</item>
              <item>N 성향이 있어 의미/패턴을 찾는 해석이 강점이 될 수 있음</item>
            </block>
          </block>
        </content>
        <evidence>
          <source ref="/input/survey/results/mbti/dimensions" weight="1.0"/>
        </evidence>
      </section>

      <section id="S4" type="integrated_interpretation">
        <title>통합 해석(상호작용)</title>
        <content>
          <block kind="subsection">
            <title>서로 보완되는 지점</title>
            <block kind="bullets">
              <item>관계 중심의 동기(ENFJ) + 책임감/구조화 성향(사주 토·화) → 리더십/조율에 강점</item>
              <item>의미를 찾는 해석(N) + 자원(인성) 비중 → 학습/코칭/상담형 역량 강화</item>
            </block>
          </block>
          <block kind="subsection">
            <title>충돌/과부하 지점</title>
            <block kind="bullets">
              <item>대인 책임이 커질수록 “내가 해결해야 한다”로 과잉 부담</item>
              <item>불확실한 피드백 상황에서 독심술·파국화가 함께 올라갈 수 있음</item>
            </block>
          </block>
          <block kind="subsection">
            <title>권장 운영 원칙(개인 룰)</title>
            <block kind="numbered">
              <item>기준 합의: 시작 전에 “성공 기준/역할/마감”을 문장으로 합의</item>
              <item>과정 분해: 큰 목표를 30~60분 단위 행동으로 쪼개기</item>
              <item>회복 예약: 일정표에 휴식/운동/수면을 ‘선약’으로 고정</item>
            </block>
          </block>
        </content>
      </section>

      <section id="S5" type="stress_and_cognitive_patterns">
        <title>스트레스/인지 패턴</title>
        <content>
          <block kind="subsection">
            <title>주의 신호</title>
            <block kind="bullets">
              <item>반복 재확인/메신저 과확인, 최악의 시나리오를 자동으로 떠올림</item>
              <item>작은 실수를 “관계/평가의 붕괴”로 확대 해석</item>
            </block>
          </block>
          <block kind="subsection">
            <title>자주 나타나는 사고 패턴</title>
            <table>
              <row>
                <cell role="header">패턴</cell>
                <cell role="header">설명</cell>
                <cell role="header">대체 문장 예시</cell>
              </row>
              <row>
                <cell>독심술</cell>
                <cell>상대가 나를 부정적으로 볼 것이라 단정</cell>
                <cell>“증거가 있나? 확인 가능한 질문으로 바꿀 수 있나?”</cell>
              </row>
              <row>
                <cell>파국화</cell>
                <cell>최악의 결과를 확정적으로 상정</cell>
                <cell>“가능한 결과를 3단계로 나누고, 확률을 적어보자.”</cell>
              </row>
            </table>
          </block>
          <block kind="callout" tone="info">
            <label>리셋 루틴(5분)</label>
            <text>호흡 60초 → 지금 할 수 있는 ‘다음 한 행동’ 1개 쓰기 → 메시지/행동으로 전환</text>
          </block>
        </content>
        <evidence>
          <source ref="/input/survey/results/cognitive_patterns" weight="0.7"/>
          <source ref="/input/survey/responses/response[@question_id='CBT_T01']" weight="0.3"/>
        </evidence>
      </section>

      <section id="S6" type="personalized_solutions">
        <title>맞춤 솔루션</title>
        <content>
          <block kind="subsection">
            <title>습관(개인)</title>
            <recommendations>
              <recommendation id="R1" difficulty="easy" time_to_start="today">
                <title>기준 문장 1줄 만들기</title>
                <how_to>
                  <step>오늘의 핵심 목표를 1문장으로 적기</step>
                  <step>성공 조건(완료 기준)을 1문장으로 적기</step>
                  <step>‘지금 할 수 있는 다음 행동’을 1개만 선택</step>
                </how_to>
                <expected_effect>불확실성 감소 → 파국화/독심술 완화</expected_effect>
                <evidence>
                  <source ref="/derived_data/combined_features/feature[@key='coping_style']/@value" weight="0.6"/>
                  <source ref="/input/survey/results/cognitive_patterns" weight="0.4"/>
                </evidence>
              </recommendation>
              <recommendation id="R2" difficulty="medium" time_to_start="this_week">
                <title>회복 예약(수면/운동/산책) 캘린더 고정</title>
                <how_to>
                  <step>주 3회 30분 산책을 ‘약속’으로 캘린더에 고정</step>
                  <step>야간 루틴 20분(샤워/스트레칭/스크린 끊기) 지정</step>
                </how_to>
                <expected_effect>회복력 상승 → 감정 완충(수 기운 보완) 역할</expected_effect>
              </recommendation>
            </recommendations>
          </block>

          <block kind="subsection">
            <title>환경(업무/학습)</title>
            <recommendations>
              <recommendation id="R3" difficulty="easy" time_to_start="today">
                <title>작업을 45분 블록으로 쪼개기</title>
                <how_to>
                  <step>45분 집중 + 10분 휴식</step>
                  <step>휴식 중 메시지 확인 금지(회복)</step>
                </how_to>
                <expected_effect>과부하 예방, 실행력 유지</expected_effect>
              </recommendation>
            </recommendations>
          </block>

          <block kind="subsection">
            <title>대화법(관계)</title>
            <recommendations>
              <recommendation id="R4" difficulty="medium" time_to_start="next_meeting">
                <title>요구/기대 확인 질문 2개</title>
                <how_to>
                  <step>“이번 작업의 가장 중요한 기준은 무엇인가요?”</step>
                  <step>“어느 정도가 ‘충분히 좋은’ 수준인가요?”</step>
                </how_to>
                <expected_effect>독심술 감소, 협업 마찰 감소</expected_effect>
              </recommendation>
            </recommendations>
          </block>
        </content>
      </section>

      <section id="S7" type="coaching_questions">
        <title>코칭 질문</title>
        <content>
          <block kind="numbered">
            <item>지금 가장 두려운 결과는 무엇이고, 그 확률을 0~100으로 매기면 몇 점인가요?</item>
            <item>오늘의 “충분히 좋은 기준”은 무엇인가요? (완벽 금지)</item>
            <item>내가 통제할 수 있는 것/없는 것을 3개씩 나눠 적어보면?</item>
            <item>이번 주 회복을 위해 반드시 지킬 1가지는 무엇인가요?</item>
            <item>관계에서 ‘좋은 사람’이기 위해 놓치고 있는 내 경계는 무엇인가요?</item>
          </block>
        </content>
      </section>

      <section id="S8" type="disclaimer">
        <title>면책/주의사항</title>
        <content>
          <block kind="bullets">
            <item>본 리포트는 자기이해를 돕기 위한 정보이며, 의학적/법적/재정적 조언이 아닙니다.</item>
            <item>사주/심리 설문 해석은 개인의 맥락에 따라 달라질 수 있습니다.</item>
            <item>극심한 불안/우울/자해 위험 등이 있다면 전문가의 도움을 우선 권장합니다.</item>
          </block>
        </content>
      </section>

      <section id="APP1" type="appendix">
        <title>부록: 용어/데이터</title>
        <content>
          <block kind="subsection">
            <title>데이터 요약</title>
            <block kind="bullets">
              <item>사주 기준: solar, timezone Asia/Seoul</item>
              <item>MBTI 유형: ENFJ (confidence 0.72)</item>
              <item>인지 패턴: 독심술(high), 파국화(medium)</item>
            </block>
          </block>
          <block kind="subsection">
            <title>용어 간단 정의</title>
            <table>
              <row><cell role="header">용어</cell><cell role="header">설명</cell></row>
              <row><cell>오행</cell><cell>목·화·토·금·수의 상징 체계(균형 관점)</cell></row>
              <row><cell>십성</cell><cell>일간 기준 관계(비견/식신/재성/관성/인성 등)로 보는 해석 틀</cell></row>
              <row><cell>파국화</cell><cell>최악의 결과를 확정적으로 가정하는 사고 패턴</cell></row>
            </table>
          </block>
        </content>
      </section>
    </sections>

    <!-- 5-4) 차트 데이터: 웹/앱/PDF에서 재사용 가능하도록 값/라벨/단위 포함 -->
    <charts>
      <chart id="C_SAJU_ELEMENTS" type="radar" title="오행 분포(%)" unit="percent">
        <axes>
          <axis key="wood" label_ko="목"/>
          <axis key="fire" label_ko="화"/>
          <axis key="earth" label_ko="토"/>
          <axis key="metal" label_ko="금"/>
          <axis key="water" label_ko="수"/>
        </axes>
        <series id="S1" label="오행">
          <point axis="wood" value="24"/>
          <point axis="fire" value="28"/>
          <point axis="earth" value="32"/>
          <point axis="metal" value="10"/>
          <point axis="water" value="6"/>
        </series>
        <palette>
          <color>#4F46E5</color>
        </palette>
        <a11y>
          <alt_text>목 24%, 화 28%, 토 32%, 금 10%, 수 6%</alt_text>
        </a11y>
      </chart>

      <chart id="C_MBTI_DIMENSIONS" type="bar" title="MBTI 차원 점수" unit="score">
        <x_axis label="차원"/>
        <y_axis label="점수" min="0" max="42"/>
        <series id="mbti" label="점수">
          <bar key="E" label="E" value="28" color="#4F46E5"/>
          <bar key="I" label="I" value="14" color="#64748B"/>
          <bar key="S" label="S" value="18" color="#14B8A6"/>
          <bar key="N" label="N" value="24" color="#7C3AED"/>
          <bar key="T" label="T" value="22" color="#0EA5E9"/>
          <bar key="F" label="F" value="20" color="#EC4899"/>
          <bar key="J" label="J" value="30" color="#F59E0B"/>
          <bar key="P" label="P" value="12" color="#64748B"/>
        </series>
        <a11y>
          <alt_text>E 28, I 14, S 18, N 24, T 22, F 20, J 30, P 12 (max 42)</alt_text>
        </a11y>
      </chart>
    </charts>

    <!-- 5-5) 렌더링 힌트: 웹 뷰/ PDF 내보내기에서 레이아웃 깨짐 방지 -->
    <render_hints>
      <web>
        <toc_behavior>sticky_desktop_bottomsheet_mobile</toc_behavior>
        <cta_behavior>primary_single_per_view</cta_behavior>
      </web>
      <pdf>
        <paper size="A4"/>
        <margin top_mm="20" right_mm="18" bottom_mm="20" left_mm="18"/>
        <avoid_page_break_inside>
          <block_kind>chart</block_kind>
          <block_kind>callout</block_kind>
          <block_kind>recommendation</block_kind>
        </avoid_page_break_inside>
        <header_footer>
          <header_text>통합 기질 리포트</header_text>
          <footer_text>생성일 2026-02-06 · 페이지 {page}/{pages}</footer_text>
        </header_footer>
      </pdf>
    </render_hints>
  </report>

  <!-- 6) 권한/가시성 규칙(게스트/로그인 유도 시점 정의) -->
  <access_policy>
    <auth_gate>
      <allow_guest_view>true</allow_guest_view>
      <require_login_for>
        <action>save_report</action>
        <action>my_reports</action>
        <action>download_pdf</action>
      </require_login_for>
    </auth_gate>
    <payment optional="true">
      <enabled>false</enabled>
      <model>none</model>
    </payment>
  </access_policy>

  <!-- 7) 품질/검증 체크(선택): 생성 파이프라인에서 내부적으로 사용 가능 -->
  <qa>
    <check code="contrast_min_4_5_1" passed="true"/>
    <check code="touch_target_min_44" passed="true"/>
    <check code="no_color_only_encoding" passed="true"/>
    <check code="pdf_layout_safe" passed="true"/>
  </qa>

</integrated_report>
```
