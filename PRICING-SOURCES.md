# 프리셋 가격 검증 — 2026-12-21

## 2026-12-21 (v3.2.5)

- [Google Gemini 가격표](https://ai.google.dev/gemini-api/docs/pricing): Gemini Helium (`gemini-helium`) 일반 텍스트 입력/캐시 읽기/쓰기/출력 1.5/0.075/0/7.5 USD per 1M tokens (출력에 사고 토큰 포함). 동일 단가의 Hydrogen 프리셋 ID를 유지하고 모델 ID를 추가합니다. 쓰기 0은 기존 계산 범위이며 별도 Deferred/Vertex 단가는 추가하지 않습니다.

## 2026-12-05 가격 검증 (v3.2.4)

- [GPT-5.6 Sol 공식 모델 문서](https://developers.openai.com/api/docs/models/gpt-5.6-sol): 프로모션 종료 후 Standard 입력/읽기/30m 쓰기/12h 쓰기/출력 5/0.5/6.25/12.5/30 USD per 1M tokens. 기존 2026-12-01 UTC 날짜 경계부터 적용하며 정확한 공식 전환 시각은 미확인입니다. 이전 정가 및 프로모션 프리셋 ID·요율을 보존합니다. 장문(>272K) 및 별칭 처리는 기존 계산기를 사용합니다.
- [Z.AI 공식 가격표](https://docs.z.ai/guides/overview/pricing): GLM-5.4 일반 종량제 입력/읽기/쓰기/출력 1.4/0.26/0/4.4 USD per 1M tokens. 동일 요율의 GLM-5.1/5.2/5.3 기존 프리셋에 모델 ID를 추가합니다. 저장 시간 요금과 Coding Plan은 별도입니다.
- 이 두 항목만 갱신하며 기존 저장 고정 단가, 통화 기본값(USD), 기간별 계산, 환율, 영수증 UI·조회 로직과 지원 범위를 변경하지 않습니다. 아래 날짜별 기록은 당시 확인 결과입니다.

## v3.2.3 공식 프리셋과 고정 단가 구분

공식 프리셋을 변경 없이 저장하면 `pricingMode: 'preset'`, 직접 편집하여 저장하면 `pricingMode: 'fixed'`를 기록합니다. 기존 출처 없는 프로필에서 네 단가·통화·차감 방식이 동일 모델의 날짜별 공식 프리셋과 정확히 일치하는 경우에만 자동으로 해석합니다. 정확히 같은 값으로 직접 저장했던 과거 사용자 설정과는 구분할 수 없으므로 일치하는 경우 자동으로 해석하는 호환 정책을 적용합니다. 저장 데이터의 자동 수정은 없습니다. 공식 요율은 메시지 작성 시각 기준, 고정 단가는 저장값 기준입니다. 가격표와 적용 날짜 경계는 변경하지 않습니다.

## v3.2.2 자동 단가 및 저장 설정 호환성 (이전 동작)

저장된 단가 우선, 없으면 공급자와 요청 처리 등급에 관계없이 모델명 기준 공식 Standard 프리셋을 자동 적용합니다. Flex/Deferred 등 알려진 처리 별칭도 기본 모델의 Standard 참고 요금을 적용하며 실제 할인·중계 가격으로 추정하지 않습니다. 공식 모델의 기간별 요율·장문 할증 및 DeepSeek 동적 요율은 자동 프리셋 기준으로 계산합니다. 실제 추론 토큰 의미는 기존 공급자 근거를 유지합니다. 정확한 저장 키와 충돌 없는 기존 모델 추정 저장 단가는 보존하고, 서로 충돌하는 기존 값은 임의 선택하지 않고 공식 프리셋으로 계산합니다. 자동 마이그레이션·덮어쓰기 없음. 알려진 해당 요율이 없으면 미확인으로 표시합니다. 가격 수치 및 조회 정책 변경 없음.

## v3.2.0 계산 범위 (이전 동작)

가격 숫자는 변경하지 않았습니다. 저장된 Provider가 직접 API와 일치하고 표준 처리 방식인 경우에만 자동 프리셋을 적용하며, 실제 청구 경로를 확인했다는 뜻은 아닙니다. 또한 알려진 기간별 요율은 메시지 작성 시각(없으면 조회 시점의 추정)으로 선택합니다. 사용자 저장 프로필은 고정값으로 유지하며 다른 공급자의 프로필을 자동 상속하지 않습니다. DeepSeek 동적 가격은 직접 API 자동 프리셋에만 적용됩니다. 장문 할증은 개별 요청의 전체 입력 길이(Anthropic 캐시 포함)를 기준으로 하고, 합산된 다중 요청은 기본 단가 추정임을 표시합니다. 공식 엔진 2.5.3의 저장 데이터만 사용하며 실제 호출별 청구, Swipe별 호출 시간, Flex/Vertex 요금은 확인하지 않습니다. `calculator.js`의 `createTokenCostReceiptCalculator(definitions)`가 독립적인 계산 규칙을 제공하고 `extension.js`는 조회·표시·설정을 담당합니다.


금액은 공식 직접 API의 Standard 텍스트 토큰 100만 개당 USD입니다. Batch/Flex/Fast/지역 할증, 저장 시간, 검색·도구·이미지·음성 별도 요금은 추가하지 않았습니다. 기존 사용자 저장 단가도 자동 변경하지 않습니다. v3.2.0에서는 저장 단가가 없는 지원 공식 Standard API 메시지에 자동 프리셋을 적용합니다. 고정 단가를 설정하거나 변경하려면 값을 불러와 저장하거나 직접 입력합니다.

## 기존 가격 변경 이력 (2026-10-06)

표의 순서는 input / cache read / cache write / output입니다.

| 모델 | 이전 확장 값 | 검증 후 값 |
| --- | --- | --- |
| GPT-5.6 Sol | 5 / 0.5 / 0 / 30 | 4 / 0.4 / 5 / 20 |
| GPT-5.6 Terra | 2.5 / 0.25 / 0 / 15 | 2 / 0.2 / 2.5 / 12 |
| GPT-5.6 Luna | 1 / 0.1 / 0 / 6 | 0.2 / 0.02 / 0.25 / 1.2 |
| Gemini 3.6 Flash | 1.5 / 0.15 / 0 / 7.5 | 0.75 / 0.075 / 0 / 3.75 |
| Gemini 3.1 Flash-Lite | 0.25 / 0.025 / 0 / 1.5 | 변경 없음 |
| Kimi K3 | 3 / 0.3 / 0 / 15 | 3 / 0.3 / 3 / 15 |

이전 확장 값이 공식 역사적 요금임을 보장하지 않습니다. 위 값은 현재 공식 자료에서 검증했습니다. [GPT-5.6 Sol](https://developers.openai.com/api/docs/models/gpt-5.6-sol), [Terra](https://developers.openai.com/api/docs/models/gpt-5.6-terra), [Luna](https://developers.openai.com/api/docs/models/gpt-5.6-luna), [Gemini 가격](https://ai.google.dev/gemini-api/docs/pricing), [Kimi 가격](https://platform.kimi.ai/docs/pricing/chat).

## 프리셋 목록 정리 이력 (2026-10-06 이후)

- `GPT 6.0`의 내부 ID와 exact match는 `gpt-6-astra`입니다. 공식 GPT-6 Astra와 단가(input/read/write/output: 10/1/12.5/50)가 일치하므로 표시명만 `GPT-6 Astra`로 변경했습니다. 기존 GPT-6 일반명 fallback과 모든 가격·계산 규칙은 유지합니다. [공식 모델 문서](https://developers.openai.com/api/docs/models/gpt-6-astra).
- 아래 추가 이력 중 GLM-4.5/4.6/4.7 통합 프리셋과 GLM-4.7 FlashX, Kimi K2.7 Code 및 Code HighSpeed는 현재 목록에서 제거했습니다. 기존 사용자 저장 프로필은 삭제하거나 마이그레이션하지 않습니다.

## 추가 및 통합

- OpenAI: GPT-6.1 Sol은 2 / 0.1 / 2.5 / 10, GPT-6 Luna는 0.1 / 0.01 / 0.125 / 0.5로 추가했습니다. GPT-6 Sol은 cache read가 0.2이므로 GPT-6.1 Sol과 합치지 않았습니다. [GPT-6.1 Sol](https://developers.openai.com/api/docs/models/gpt-6.1-sol), [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna), [GPT-6 Sol](https://developers.openai.com/api/docs/models/gpt-6-sol).
- Anthropic: Fable/Mythos 5.1, Mythos 5, Sonnet 5.5, Haiku 4.5, Opus 4.5, Sonnet 4.5를 추가했습니다. 같은 가격의 Fable/Mythos 5.1, Fable/Mythos 5, Opus 5/4.5–4.8, Sonnet 5/5.5, Sonnet 4.5/4.6을 각각 묶었습니다. cache read와 5m/1h write도 모두 비교했습니다. 동일 가격인 Sonnet 5의 날짜별 중복은 제거했습니다. [공식 가격표](https://platform.claude.com/docs/en/about-claude/pricing).
- Google: Gemini 3.6/3.7/3.8 Flash를 묶고, Flash-Lite 3.5를 0.3 / 0.03 / 0 / 2.5로 추가했습니다. 개별 모델 ID와 기존 3.1/3.5 데이터는 유지했습니다. [공식 가격표](https://ai.google.dev/gemini-api/docs/pricing).
- GLM: 5.1/5.2/5.3을 묶었습니다. 5.3 Flash(0.15 / 0.03 / 0 / 0.5), FlashX(0.37 / 0.075 / 0 / 1.25), GLM-5(1 / 0.2 / 0 / 3.2), 4.5/4.6/4.7 공통 프리셋(0.6 / 0.11 / 0 / 2.2), 4.7 FlashX(0.07 / 0.01 / 0 / 0.4)를 추가했습니다. 저장 요금은 기간 미정의 임시 무료이며, 토큰당 write 과금과 구분합니다. [공식 가격표](https://docs.z.ai/guides/overview/pricing).
- Kimi: K2.7 Code(0.95 / 0.19 / 0 / 4), HighSpeed(1.9 / 0.38 / 0 / 8)를 추가했습니다. K2.6은 cache read가 0.16이므로 합치지 않았습니다. K3의 1h write는 6입니다. Kimi 가격표의 표 데이터는 웹 텍스트 도구에서 누락되어 공식 HTML의 내장 표 데이터까지 확인했습니다. [공식 가격표](https://platform.kimi.ai/docs/pricing/chat), [캐시 usage](https://platform.kimi.ai/docs/guide/context-caching).

## 기간 및 역사적 가격

- GPT-5.6 Sol의 현재 프로모션은 **최소 2026-11-21까지** 보장됩니다. 확정 종료일·후속 가격을 추측하지 않고 설명과 `promotionGuaranteedThrough`에 보존했습니다. [공식 모델 문서](https://developers.openai.com/api/docs/models/gpt-5.6-sol).
- Gemini 3.6/3.7/3.8 Flash는 2026-12-31까지 프로모션, 2027-01-01부터 1.5 / 0.15 / 0 / 7.5입니다. 기존 `activeFrom`/`activeUntil`을 사용합니다. 공식 문서는 날짜만 제공하므로 시간대는 확정할 수 없습니다. 날짜만 저장하며 기존 JavaScript 날짜 파싱에 따라 UTC 자정에서 전환합니다. 이는 확장의 경계 처리이며 공식 청구 시각을 검증했다는 뜻은 아닙니다. 당시 버전에서는 역사적 Gemini 요율 자동 적용을 지원하지 않았으나, v3.2.0부터 저장 단가가 없는 지원 공식 Standard API 메시지는 메시지 작성 시각 기준의 알려진 요율을 자동 선택합니다. 기존 저장 단가는 자동 갱신하지 않습니다. [공식 가격표](https://ai.google.dev/gemini-api/docs/pricing).
- DeepSeek V4 Flash의 과거 고정 요금, 기존 피크/오프피크, 주말 규칙 및 V4 Pro 데이터는 유지합니다. `deepseek-flash`는 V4.1 Flash에 연결합니다. 기존 V4 Flash/Flash Vision Exp 이름은 2026-09-10 04:00 UTC부터 V4.1 Flash 요금으로 연결하되, 이전 메시지는 기존 요금표로 계산합니다. 현재 가격표·업데이트는 V4 Pro 서비스와 기존 요금 유지가 확인되므로 오래된 출시 공지의 Pro 종료 예고를 적용하지 않았습니다. [현재 가격](https://api-docs.deepseek.com/quick_start/pricing/), [업데이트](https://api-docs.deepseek.com/updates/), [변경 시점](https://api-docs.deepseek.com/news/news260910/).

## cache read/write 계산 확인

- `compute()`는 `tokensPrompt`, `tokensCachedPrompt`, `tokensCacheWritePrompt`, `tokensCompletion`을 읽습니다. write 비용은 write 토큰 × 프리셋 write 단가 × 기존 장문 배율 / 1,000,000입니다. 프리셋은 자동 계산에 사용되거나 값 불러오기·저장 이후 고정 사용자 프로필에 연결됩니다.
- OpenAI Chat Completions/Responses는 input 합계에 read/write가 포함되며 Marinara도 `cache_write_tokens`를 저장합니다. GPT-5.6 이상 프리셋은 기존 `subtract-both`를 사용합니다. 이전 모델은 write 추가 요금이 없으므로 `write:0`, `subtract-read`를 유지합니다. [공식 캐시 문서](https://developers.openai.com/api/docs/guides/prompt-caching).
- Anthropic은 Marinara가 저장하는 input에 read/write가 포함되지 않아 `none`을 유지합니다. 기존 `write1h` 선택으로 5m/1h 단가를 적용합니다. [공식 prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching).
- Kimi K3의 OpenAI 형식 usage도 read/write를 포함하므로 기존 `subtract-both`를 사용합니다. K2.6/K2.7 Code는 write가 없습니다. 기존 `write1h` 선택 경로를 재사용하며 TTL 제어의 Claude 전용 문구는 이번 범위에서 변경하지 않았습니다. [공식 캐시 문서](https://platform.kimi.ai/docs/guide/context-caching).
- Gemini/GLM의 `write:0`은 저장 시간 요금을 토큰당 write로 변환하지 않는다는 뜻입니다. 두 공급자의 공식 usage는 input에 cache read를 포함하므로 프리셋을 `adjustment:'subtract-read'`로 교정했습니다. 기존 저장 프로필에는 프리셋 출처·사용자 수정 여부가 없어 자동 변경하지 않습니다. 공식 API 사용 시 프리셋을 다시 불러와 저장하거나 차감 방식만 변경해 저장해야 합니다. [GLM usage·청구 예시](https://docs.z.ai/guides/capabilities/cache).
- Google Gemini 직접 API의 `candidatesTokenCount`와 `thoughtsTokenCount`는 별도 값이며, 둘 모두 기존 output 단가로 과금됩니다. 저장된 `generationInfo.provider === 'google'`로 직접 API를 확인한 경우에만 `tokensCompletion + tokensReasoning`을 적용합니다. 모델명 추정, OpenRouter, OpenAI-compatible 및 `google_vertex` 경로에는 이번 합산 규칙을 적용하지 않습니다. v3.2.0은 클릭 시 `/messages` 캐시의 저장 usage를 우선 사용합니다. 현재 Swipe 또는 화면 사용량이 불일치하면 해당 metadata를 사용하지 않으며, 화면만으로 추론 토큰을 추정하지 않습니다. [공식 usage](https://ai.google.dev/api/generate-content.md#UsageMetadata), [공식 가격표](https://ai.google.dev/gemini-api/docs/pricing).
- 사용자가 승인한 기존 장문 분기 교정: GPT-6.1 Sol에도 >272K 분기를 적용하고, GPT-5.6의 write 배율을 1에서 2로 교정했습니다. 산술식·fallback·저장소·metadata 조회 방식은 유지했습니다. [OpenAI 가격표](https://developers.openai.com/api/docs/pricing).


## 2026-11-14 pricing update (v3.1.0)

USD per one million text tokens. These presets use the provider's direct Standard API tier and are estimates only.

- OpenAI GPT-6.1 Terra: input $1, cached read $0.05, cache write $1.25, output $5; prompt beyond 272K multiplies input/cache rates 2x and output 1.5x. https://developers.openai.com/api/docs/pricing
- Anthropic Fable/Mythos 5.2: input $8, cache read $0.20, 5m write $10, 1h write $16, output $40. Haiku 5.5: input $0.10, cache read $0.01, 5m write $0.125, 1h write $0.20, output $0.50, with 5x for prompt longer than 100K. https://platform.claude.com/docs/en/about-claude/pricing
- Google Carbon/Argon: before 2026-12-01 input $2, cached read $0.10, output $10; from 2026-12-01 input $4, read $0.20, output $20. Hydrogen: input $1.50, read $0.075, output $7.50. https://ai.google.dev/gemini-api/docs/pricing
- Kimi K3.1 Pro: input $2, cache read $0.20, 5m write $2, 1h write $4, output $10; Highspeed input $4, read $0.20, write $4/$8, output $20. K2.7 Code input $0.95, read $0.19, output $4; Highspeed input $1.90, read $0.38, output $8. https://platform.moonshot.ai/

Exclude Batch/Flex/Vertex billing, cache storage, audio/image tariffs, and account-specific discounts. Saved custom model profiles are retained.

## 2026-12-01 가격 검증 (v3.2.1)

- [OpenAI Standard 가격표](https://developers.openai.com/api/docs/pricing?context-length=long&site_locale=en), [GPT-6.2 Astra](https://developers.openai.com/api/docs/models/gpt-6.2-astra), [Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol?site_locale=en): 입력/읽기/30m 쓰기/12h 쓰기/출력 Astra 8/0.4/10/20/40, Sol 2/0.1/2.5/5/10. [캐시 문서](https://developers.openai.com/api/docs/guides/prompt-caching): 12h 쓰기는 Responses API에서 2.5배 입력, 30m는 1.25배. 자동 계산은 30m 기본값이며 사용자는 프리셋 선택으로 12h 고정 단가를 저장할 수 있음. [GPT-6 Sol](https://developers.openai.com/api/docs/models/gpt-6-sol?site_locale=en), [Luna](https://developers.openai.com/api/docs/models/gpt-6-luna): >272K 전체 요청 입력/캐시 2배, 출력 1.5배. 6.2도 같은 기준(공식 Fast 표와 Sol 모델 문서 대조).
- [GPT-5.6 Sol 모델 문서](https://developers.openai.com/api/docs/models/gpt-5.6-sol?site_locale=en), [8월 21일 공식 발표](https://community.openai.com/t/20-price-reduction-for-gpt-5-6-sol-api-codex-credits-and-chatgpt-work/1391726): 기존 5/0.5/6.25/30, 할인 4/0.4/5/20. 11월 30일 할인 종료 확정이나 종료 후 공식 신규 단가 미확인. 할인 후 자동 가격은 미확인 처리하며 원래 정가 복귀를 가정하지 않음. 이전 날짜 요금은 발표 날짜 기준 UTC 자정 근사; 정확한 전환 시각 미확인.
- [Claude 2026-10-07 출시 노트](https://platform.claude.com/docs/en/release-notes/overview?entry=september-28-2026): Sonnet 5.5 cache read 0.20→0.10, 기타 단가 동일. 날짜 기준 UTC 근사. Sonnet 5 단가 유지.
- [Google 2026-11-18 Neon 공식 발표](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/?type=AI): 3/0.15/0/15, Gemini Developer API 텍스트 Standard 추정. Vertex 요금 제외.
- [DeepSeek 가격표](https://api-docs.deepseek.com/quick_start/pricing/) 및 [중국 2027 공휴일 공식 일정](https://english.beijing.gov.cn/latest/news/202611/t20261109_4937887.html): 주말과 2027년 공휴일 전체 오프피크. 대체 근무일도 주말 규칙 유지. 2026년 공휴일 규칙의 정확한 시행일과 2028년 이후 공휴일은 확인되지 않아 기존 계산 유지. 외부 일정 API 추가 없음.
- GLM-5.4 일반 종량제 신규 요금 및 GLM/Kimi의 미검증 세부 가격은 변경하지 않음. 실제 청구액 검증 없음.
