# Token Cost Receipt 3.1.0 → Lumiverse 3.1.0-lv.2-v5 동등성 표

## 없음 / 대역 (먼저 보고)

**없음: 원작 기능·버튼·화면에서 의도적으로 제외한 항목 없음.** 실호스트 검증은 아직 하지 않았으며 아래 있음은 코드와 자동 시험 기준이다. 확장 호출 허브와 턴당 가격은 아래에 **우리 기능**으로 구분하며 원작 기능 표를 대체하지 않는다.

| 원작 의존성 / 차이 | 상태 | 구현한 대역 |
|---|---|---|
| Google·Vertex Gemini native의 캐시 읽기/쓰기·thinking | **대역 — 사용자 승인** | `src/usage.js`: 캐시 읽기/쓰기 0으로 원작에 전달하여 input 차감하지 않음. `total_tokens - prompt_tokens - completion_tokens`가 양수이면 thinking으로 추정, 원작의 출력 합산 경로 재사용. 0 이하·누락·비수치는 추가 합산 안 함. 원작 팝업 본문의 inline 안내에 「Gemini 직접 연결: 캐시 토큰 미확인」과 추정 근거 표시. 기존 `geminiDirectApi` 플래그로 영수증 캐시 읽기/쓰기의 토큰·금액 셀을 모두 「미확인」으로 표시. 저장된 프로필·계산식은 유지하고, OpenRouter 등 호환 API의 실제 0은 `0 tok`와 0 금액 유지. |
| Vertex 프로토콜 | **대역** | 1.2.5 모델 경로의 publisher 판정에 맞춰 Gemini / Anthropic / OpenAI 방식 분리. native는 원작 Google 공급자, Anthropic 방식은 원작 Anthropic 공급자로 정규화하여 원작 장문 분기 사용. Vertex 원래 경로와 방식은 외부 안내에 표시. 현재 연결 프로필로 과거 메시지 공급자를 추측하지 않음. |
| 호환 API usage | **대역** | OpenRouter·NanoGPT·custom·Vertex OpenAI는 `usage.provider_raw.prompt_tokens_details.cached_tokens`, `completion_tokens_details.reasoning_tokens`, `cache_read_input_tokens`, `cache_creation_input_tokens` 등을 원작 필드로 전달. completion에 reasoning을 다시 더하지 않음. 원작 공급자 추론을 그대로 사용: RP 화면은 모델명으로 항상 추론하고, Peek은 provider가 누락·custom·unknown일 때만 추론. 따라서 해당 장문 요금과 공급자 표기도 원작과 동일. Peek의 명시적 openrouter는 원작대로 유지. |
| Anthropic input | **대역** | Lumiverse 정규화 prompt는 read/write 포함. `provider_raw.input_tokens` 우선, 없으면 합계에서 read/write를 빼서 원작 `adjustment:none`이 기대하는 순수 input으로 변환. Vertex Anthropic도 동일. |
| RP / 대화모드 | **대역** | Lumiverse MinimalMessage를 RP, BubbleMessage를 대화모드로 대응. 원작 영수증 SVG·클릭 handler를 메시지 footer의 확장 소유 DOM에 그대로 생성. RP 화면 정보는 최근 50개 host store의 `extra.usage`/`extra.generationMetrics`를 화면 대역으로 사용. 오래된 메시지는 클릭할 때만 작은 제한 조회. |
| Peek Prompt | **대역** | 해당 메시지의 저장 usage만 조회. 원작에는 전체 prompt 응답이지만 영수증이 사용하는 `generationInfo`만 같은 모양으로 제공. 전체 프롬프트나 대화 전체를 내려받지 않음. 세 개 조회 checkbox와 기본값은 모두 유지. |
| 메시지 metadata·오래된 메시지 | **대역** | store `getRecent(50)` 또는 `messages?tail=true&limit=50`. 오래된 메시지는 화면의 실제 `#index_in_chat`과 정렬된 `limit=1&offset=N` 응답으로 최대 24회 이진 탐색. 순차 페이지 순회·전체 대화 API 없음. 최악 한 클릭 74행 이하, 최근 store 메시지는 추가 HTTP 0회. ID·chat 일치 확인, 실패/누락도 15초 캐시, 진행 요청 공유. |
| 스와이프·시각 | **대역** | 현재 swipe의 `usageBySwipe`/`generationMetricsBySwipe`가 있으면 그 슬롯 우선, light 응답은 투영된 `extra.usage`/`extra.generationMetrics` 사용. 새 swipe가 비어 있으면 이전 값을 물려주지 않음. 시간은 활성 `swipe_dates` → `send_date` → `created_at`. 원작 metadata 캐시는 revision 변경 시 폐기. RP 날짜 형식은 확장 footer에 표시, host 시간 DOM은 수정하지 않음. |
| 저장소 | **대역** | Marinara storage 대신 backend `userStorage`의 `settings.json`. 원작 config schema 유지, 유저별 직렬 쓰기, RPC 응답은 요청 사용자·프런트 세션으로 제한. 원작 Marinara 서버 저장 설정을 자동 가져오는 기능은 원작에 없으며 이식판도 추가하지 않음. |
| 조회 중 채팅 전환·늦은 응답 | **대역** | 원작 context 검사에 어댑터 선택 순번·chat 검사 추가. 변경/삭제/스와이프 알림에서 관련 receipt 닫고 캐시 무효화. 오래된 메시지/환율 HTTP 15초 timeout 및 해제 시 abort. |
| 시작/저장 실패 | **대역 추가** | 인증된 사용자 대상 backend toast + 서랍/팝업 inline 오류. 우리 화면 고정 배치 없음. 설정 시작 조회 실패 시 빈 설정으로 덮어쓰지 않음. |
| Spindle 배포 | **대역** | `spindle.json`, `dist/backend.js`, `dist/frontend.js`. backend=설정+협력형 사용량 수신, frontend=원작 전체 실행+호스트 어댑터+형제 패널. 추가 유료/변경 권한 API 사용 없음, permissions 빈 배열. |

원작: [minikkeuen/Marinara-token-cost-receipt](https://github.com/minikkeuen/Marinara-token-cost-receipt) 3.1.0, 커밋 `6208dccbed669b417e4160675d486a02645895c8`. 개인용 비공개 포트. 초기의 중단 사유를 사용자가 위 Gemini 대역으로 해결하도록 승인했다. Git 초기화·커밋·push는 하지 않는다.

## 원본 보존 / 앵커 패치

- `src/vendor/token-cost-receipt-3.1.0/` **23개 전부 바이트 동일**, SHA-256 핀 + 원작 커밋 `git show` 비교. 루트 LICENSE도 원작과 동일. 원작 저장소 안내 3파일만 제외(AGENTS.md, CLAUDE.md, GEMINI.md); 나머지 트리 전부 보존.
- `verify:original`은 누락·추가·변경과 패치 앵커 중복/누락 시 실패. `pretest`와 Bun 시험에 연결. 원작 저장소가 없으면 byte 비교를 생략하지 않고 실패.
- `scripts/patches.mjs`가 빌드 사본에만 아래 8개 앵커 패치를 적용. vendor는 수정하지 않음. 기존 6개 대역에 가격 함수 연결·렌더 알림 2개를 추가한다. v4에서 companion-pointer를 제거하여 원작 바깥 클릭 닫기를 복원한다. 원작 위치·크기 CSS·기존 버튼·가격 계산식·가격표는 그대로다. 허브는 서랍에 두고, 사용자 요청에 따라 턴당 줄·설정 링크와 캐시 안내는 원작 팝업 본문에만 추가한다. 턴당 꺼짐 시 해당 줄·링크는 추가하지 않는다.

| 패치 ID | 앵커 / 변경 |
|---|---|
| active-chat | `return activeSidebarChatId()||latestRequestedChatId();` → 어댑터 `currentChatId()` |
| screen-usage | `usage=usageFromScreen(messageElement);` → `await marinara.receipt.screenUsage(messageElement,inferProvider)`; 저장 usage 스키마·제한 조회 대응, 원작 `inferProvider`로 화면 공급자 추론 |
| swipe-metadata-invalidation | `let cache=chatMessageCaches.get(chatId);` 앞에 revision 검사·이전 cache 폐기 추가 |
| lumiverse-cache-ttl-note | 가격 설정의 실제 TTL 안내를 루미버스 Anthropic 연결 설정·프롬프트 캐싱 활성화 안내로 교체 |
| gemini-native-cache-read-display | 읽기 토큰과 금액 출력 앵커: `g.geminiDirectApi===true`이면 두 셀 모두 「미확인」, 그 외 원작 출력 |
| gemini-native-cache-write-display | 쓰기 토큰과 금액 출력 앵커: `g.geminiDirectApi===true`이면 두 셀 모두 「미확인」, 그 외 원작 출력 |
| pricing-bridge | `updateAllFx(false).catch(()=>{});` 앞에서 원작 계산·프로필·프리셋·통화·환율 함수 및 저장 프로필 키/통화 목록을 포트에 전달. 가격표/계산식 복제 없음 |
| receipt-inline | 기존 receipt-companion을 대체. body HTML 생성 직후의 `const selectedPreset=()=>PRESETS.find(...)` 앞에서 usage·원작 토큰 합계·통화·body를 전달. 어댑터가 `.tr-total` 직후에 설정된 경우만 턴당 금액·적용 합계·원화·서랍 링크를 삽입하고 그 아래에 캐시/추론 안내를 배치. 꺼짐 시 턴당 줄/링크 DOM 없음. 원작 합계·위치·크기 규칙 유지 |

### TTL 안내 근거 — Lumiverse 1.2.5 source

선택 문구: 「실제 TTL은 루미버스의 Anthropic 연결 설정에서 프롬프트 캐싱을 켠 뒤 별도로 선택합니다.」 생성 프리셋/샘플러의 `prompt_caching`은 불리언(`src/llm/param-schema.ts:100`)이며 TTL 선택 위치는 연결 설정이다.

- `frontend/src/components/panels/connection-manager/ConnectionForm.tsx:798`: 캐싱 활성화 시에만 TTL 선택 표시. `:800`의 필드와 `:803`의 변경 처리에서 `5m` / `1h` 선택.
- 같은 파일 `:464`: 선택값을 연결의 `metadata.prompt_caching`으로 저장.
- `frontend/src/lib/anthropic-prompt-caching.ts:19`: 기본 TTL은 `5m`. `:63`에서 `1h`를 선택한 경우에만 TTL 값을 명시.
- `src/services/caching/anthropic.ts:30` 및 `:44`: 저장된 연결 메타데이터를 읽어 1시간 캐시 제어에 반영. 영수증의 TTL 선택은 요금 계산용이며 연결 설정을 변경하지 않는다.

## 모든 화면·버튼·설정·기능

원작 인벤토리 80항목. 원작 코드는 전부 vendor에 있고, 대역의 구체적인 차이는 위 표를 따른다. 자동 시험은 실제 원작 본문·실제 번들 DOM으로 주요 흐름을 검증한다. 실호스트 화면 검증 결과로 오해하면 안 된다.

| # | 원작 요소 / 동작 | Lumiverse 상태 | 원작 보존 위치 |
|---|---|---|---|
| 1 | AI 메시지 하단 영수증 SVG 아이콘, title·aria-label | 대역 | `decorateMessage` |
| 2 | 같은 아이콘 재클릭으로 닫기, 다른 메시지 영수증으로 전환 | 대역 | 아이콘 click handler |
| 3 | 메시지 영수증 dialog, 초기 안내·로딩 표시 | 있음 | ROOT / `openReceipt` |
| 4 | 사용법 `?` 버튼, 눌림 상태·다시 누르면 영수증 복귀 | 있음 | `help` / `renderHelp` |
| 5 | 조회 방식 설정 `⚙` 버튼, 눌림 상태·다시 누르면 복귀 | 있음 | `settings` / `renderSettings` |
| 6 | 닫기 `×` 버튼 | 있음 | `close` / `closePanel` |
| 7 | Escape 닫기 | 있음 | keydown |
| 8 | 외부 영역 클릭 닫기 | 있음 | pointerdown |
| 9 | provider · model 제목 | 있음 | `render` |
| 10 | 일반 입력 토큰 수·금액 | 있음 | `render` / `compute` |
| 11 | 캐시 읽기(hit) 토큰 수·금액 | 대역: Gemini native는 두 셀 모두 미확인 | `render` / `compute` |
| 12 | 캐시 쓰기(created) 토큰 수·금액·Claude TTL 표시 | 대역: Gemini native는 두 셀 모두 미확인 | `render` / `compute` |
| 13 | 출력(추론 포함) 토큰 수·금액 | 있음 | `render` / `compute` |
| 14 | 턴 합계 | 있음 | `render` |
| 15 | 장문 요금 적용 배너·기준 토큰 수 | 있음 | `tierFor` / `render` |
| 16 | 작성 시각 미확인·현재 요금 추정 경고 | 있음 | `openReceipt` / `render` |
| 17 | DeepSeek 인상 전/피크/오프피크/주말 배너·KST 구간 | 있음 | `render` |
| 18 | USD/CNY 원화 예상액·1단위 환율·시장 기준일·갱신 시각 | 있음 | `won` / `fxTime` / `render` |
| 19 | 환율 갱신 실패 경고·기존 환율 보존 | 있음 | `updateFx` / `render` |
| 20 | 미설정 단가 0 경고 | 있음 | `render` |
| 21 | 기록된 input·메시지 ID | 있음 | `render` |
| 22 | 「이 모델 단가 설정 (1M 토큰당)」 접기/펴기 | 있음 | details / summary |
| 23 | 모델 단가 프리셋 select·공급자 optgroup·현재 모델 표시 | 있음 | `preset` / `PRESET_GROUPS` |
| 24 | 「값 불러오기」 버튼 | 있음 | `load-preset` |
| 25 | Claude 캐시 쓰기 TTL select (5분/1시간), 조건부 노출·실제 연결 TTL 안내 | 대역: Lumiverse 연결 설정 안내 | `cacheTtl` / `syncCacheTtlVisibility` |
| 26 | 일반 입력 단가 number 입력 | 있음 | `input` |
| 27 | 캐시 읽기 단가 number 입력 | 있음 | `read` |
| 28 | 캐시 쓰기 단가 number 입력·TTL 변경 시 프리셋 write 변경 | 있음 | `write` / `syncPresetWrite` |
| 29 | 출력 단가 number 입력 | 있음 | `output` |
| 30 | 통화 select (USD/CNY) | 있음 | `currency` |
| 31 | input 포함 관계 select (그대로/읽기 차감/읽기+쓰기 차감) | 있음 | `adjustment` |
| 32 | 「저장·재계산」 버튼 | 있음 | `save` / `saveProfile` |
| 33 | 모델 설정 「현재 환율 갱신」 버튼·갱신 중 표시 | 있음 | `fx` |
| 34 | 사용법: 간단 설정 3단계 | 있음 | `renderHelp` |
| 35 | 사용법: 메시지별 영수증·RP·Peek 설명 | 있음 | `renderHelp` |
| 36 | 사용법: 캐시 0/Claude/OpenAI/DeepSeek/Gemini/GLM/OpenRouter 차감 안내 | 있음 | `renderHelp` |
| 37 | 사용법: OpenRouter 자체 가격표·기존 Gemini/GLM 프로필 갱신 안내·예상액 문구 | 있음 | `renderHelp` |
| 38 | 조회 방식 제목 | 있음 | `renderSettings` |
| 39 | RP 화면 정보 checkbox, 기본 켬 | 대역 | `sources.rpScreen` |
| 40 | RP Peek Prompt 보완 checkbox, 기본 끔 | 대역 | `sources.rpPeekFallback` |
| 41 | 대화모드 Peek Prompt checkbox, 기본 켬 | 대역 | `sources.conversationPeek` |
| 42 | 조회 방식 「저장」 버튼·저장됨 표시 | 있음 | `save-sources` |
| 43 | 「USD·CNY 환율 갱신」 버튼·갱신 중 표시 | 있음 | settings `fx` |
| 44 | 저장된 USD 환율·시각 / 저장된 환율 있음 | 있음 | `renderSettings` |
| 45 | 저장된 CNY 환율·시각 / 저장된 환율 있음 | 있음 | `renderSettings` |
| 46 | 조회 꺼짐·화면 토큰 있음 오류 및 해결 안내 | 있음 | `showError` / `openReceipt` |
| 47 | 채팅 ID 있음·generationInfo 있음·API 실패 오류 | 있음 | `apiFetch` / `usageFromPeek` |
| 48 | RP 작성 시각 MM.DD 오전/오후 HH:MM 보강, 대화모드 시간 유지 | 대역 | `applyCreatedAtToMessage` |
| 49 | 폭 520px 이하 하단 고정·safe area·70vh 스크롤 | 있음 | 원작 CSS media query |
| 50 | 데스크톱 아이콘 기준 팝오버 위치·창 크기 변경 대응 | 있음 | `placePanel` |
| 51 | aria-busy·aria-expanded·aria-controls·aria-hidden에 따른 tabIndex·focus 스타일 | 있음 | 원작 DOM/CSS |

## 기능·저장·요금 계산

| # | 원작 기능 | Lumiverse 상태 | 원작 근거 |
|---|---|---|---|
| 52 | RP 화면 title에서 모델·input/output·cache hit/write 파싱 | 대역 | `usageFromScreen` |
| 53 | RP 화면 우선, 실패 시 설정에 따른 Peek 보완 | 대역 | `openReceipt` |
| 54 | 대화모드는 설정에 따라 클릭한 메시지 ID로 Peek 1회 | 대역 | `usageFromPeek` |
| 55 | 클릭 시 metadata 조회, DOM 변화로 메시지 네트워크 요청 안 함 | 대역 | `loadChatMessageMetadata` / observer |
| 56 | 채팅별 15초 캐시·실패/누락도 TTL 동안 재조회 방지·진행 요청 공유 | 대역 | `CHAT_MESSAGES_TTL` |
| 57 | 채팅 전환·닫기·다른 메시지·DOM 분리/재사용 후 늦은 응답 무시 | 대역 | `receiptContextIsCurrent` |
| 58 | 이전 Peek 중단·닫기 중단·aria-busy 정리 | 대역 | `AbortController` |
| 59 | timestamp 초/밀리초/절대 날짜 파싱·시각 누락 fallback | 대역 | `parseAbsoluteTimestamp` |
| 60 | 실제 Google provider 및 동일 모델/usage 검증 후 thinking 보강 | 대역 | `completeGeminiUsage` |
| 61 | OpenRouter·호환 API·Vertex에 Gemini thinking 추측 적용 안 함 | 대역 | `completeGeminiUsage` / tests |
| 62 | 일반 input 차감 3방식·0 하한·1M 단가 산식 | 있음 | `compute` |
| 63 | 모델별 provider::model 프로필, 같은 모델 다른 provider fallback | 대역 | `profileFor` |
| 64 | 기존 설정·프로필 보존, 새 프리셋 자동 덮어쓰기 안 함 | 대역 | storage startup / tests |
| 65 | 모델 별칭·최장 접두사·일부 명시적 fallback·pro 제외 | 있음 | `currentPreset` |
| 66 | 프리셋 activeFrom/activeUntil·프로모션 경계·보장일 | 있음 | `presetIsActive` |
| 67 | Gemini 3.1 Pro >200K 장문 요금 | 있음 | `tierFor` |
| 68 | GPT-6/6.1·5.4/5.5/5.6 >272K 장문 요금·write 배율 차이 | 있음 | `tierFor` |
| 69 | Claude Haiku 5.5 >100K 장문 5배 | 있음 | `tierFor` |
| 70 | DeepSeek V4 인상 전 고정 요금 | 있음 | `DEEPSEEK_V4_LEGACY_RATES` |
| 71 | DeepSeek UTC 01–04/06–10 피크·그 외 오프피크 | 있음 | `deepSeekPricingAt` |
| 72 | 2026-08-22 16:00 UTC 이후 베이징 토/일 종일 오프피크 | 있음 | `DEEPSEEK_WEEKEND_RULE_START` |
| 73 | V4 Flash 별칭의 V4.1 전환 시점·Pro 과거 가격 | 있음 | `DEEPSEEK_V41_FLASH_START` |
| 74 | 메시지 작성 시각 요금·미확인 시 현재 시각 추정 경고 | 있음 | `deepSeekPricingForUsage` / `openReceipt` |
| 75 | Frankfurter USD/CNY→KRW·6시간 TTL·수동 강제 갱신 | 있음 | `updateFx` / `updateAllFx` |
| 76 | 시작 시와 단가 저장 시 만료 환율 자동 갱신 | 있음 | storage startup / `saveProfile` |
| 77 | 환율별 저장·legacy fx 호환·실패 시 이전 rate 보존 | 있음 | `fxFor` / `updateFx` |
| 78 | 숫자 자릿수·한국어 통화/날짜 형식·HTML escape | 있음 | `money` / `won` / `esc` |
| 79 | 중복 ROOT 방지·MutationObserver 자동 장식·종료 시 스타일/패널/버튼/리스너 정리 | 있음 | startup / `onCleanup` |
| 80 | manifest 스크립트 순서 presets.js → extension.js | 대역 | 원작 manifest 보존 |



## 우리 기능 — 3.1.0-lv.2-v1

| 기능 | 상태 | 구현 / 검증 |
|---|---|---|
| 협력형 확장 호출 mailbox | **우리 기능** | `src/usage-hub.js`, `src/extension-usage.js`: 호스트 확장 ID allowlist 검사 후 outbox read, 16 KiB 보고/4 KiB raw 검증, reportId 중복 방지 |
| 사용자별 보고·보존 | **우리 기능** | `extension-usage/<userId>.json`, 기본 2,000개/90일, 양의 정수 설정. 사용자별 직렬 큐. userId는 생산자 신뢰값이며 호스트 인증 아님 |
| 공유 허용 목록 | **우리 기능** | `usage-allowlist.json`, 기본 식별자 4개 모두 각 manifest에서 확인. 모든 사용자 공통 설정, operator/admin만 backend 역할 확인 후 저장. 일반 사용자는 읽기 전용. 상세 신뢰 경계는 hook 설계 문서 |
| 확장 호출 집계 화면 | **우리 기능** | `src/hub-ui.js`, `src/hub-pricing.js`: 원작 밖 서랍 탭 내부 패널. 채팅/기간/확장/기능, 호출·토큰·통화별 예상 비용·캐시 미확인 |
| 원작 가격 재사용 | **우리 기능** | 저장 프로필 우선, 없으면 원작 프리셋. compute·장문·DeepSeek 시각·통화·환율 함수 연결. 별도 가격표 없음 |
| 생산자 복사 도우미 | **우리 기능** | `src/sdk/report-usage.js`: 결과+모델/공급자에서 보고 생성, 직렬화, reportId 응답 확인, absent/error no-throw, 대기 32개 제한, 자동 재시도 없음 |
| 턴당 가격 | **우리 기능** | `src/turn-price.js`: 사용자·transport/model별 설정, 빈칸 끔 / 토큰+턴당 / 턴당만. 메시지와 확장 호출에 적용 |
| 원작 영수증 턴당 줄 | **우리 기능** | 원작 토큰 합계 보존. v3에서 본문 합계 바로 아래에 설정된 경우만 「턴당」「적용 합계」 및 서랍 열기 링크. 별도 companion 제거. 원작 모델 단가·환율 변경 즉시 반영 |

기본 허용 ID: `st_translator`, `anon_memory_lv`, `chronicle_lv`, `memory_autoinject_lv`. 자동 가로채기나 생산자 저장소 변경은 없다. 연동은 [hook 계약](extension-usage-hook-design.md)의 도우미 호출을 생산자가 추가해야 한다.

## 우리 기능 — 3.1.0-lv.2-v2 입력창 가림 수정 (당시 구현)

| 기능 | 상태 | 구현 / 검증 |
|---|---|---|
| 상시 고정 버튼 제거 | **우리 기능** | `.lv-usage-open` 생성·CSS 삭제. API가 없어도 floating fallback 없음 |
| 서랍 탭 / 입력창 메뉴 | **우리 기능** | `src/entries.js`: `token-receipt`, 토큰 영수증 / 영수증, 한·영 검색어. 허브는 tab.root 내부에 렌더, 메뉴는 tab.activate() 호출 |
| 비고정 안내 | **우리 기능** | 턴당 안내·링크 및 캐시 안내는 선택 메시지 footer의 일반 흐름. 팝업 열림/메시지 연결 시에만 표시. 오류는 서랍 내부 |
| 호스트 호환·해제 | **우리 기능** | 1.2.5 및 1.3.0 `loader.ts` / `placement-helper.ts`의 registerDrawerTab, activate, onActivate, registerInputBarAction 계약 확인. 기능 탐지·예외 삼킴·구독 해제·handle destroy |

## 우리 기능 — 3.1.0-lv.2-v3 팝업 내부 표시

v2 실화면 QA: idle·서랍·입력 메뉴는 통과했으나 메시지 footer의 companion이 원작 팝업에 가려졌다. v3는 별도 companion을 제거하고 팝업 내부로 옮긴다.

| 기능 | 상태 | 구현 / 검증 |
|---|---|---|
| 조건부 턴당 줄 | **우리 기능** | `.tr-total` 직후 `.lv-turn-line`, 설정된 가격이 있을 때만 생성. 토큰+턴당 / 턴당만 / 0 / off, 원작 통화·환율, 서랍 설정 링크 |
| 팝업 내부 캐시 안내 | **우리 기능** | `.lv-receipt-note`도 같은 렌더 훅으로 팝업 body 안에 배치. 별도 고정/외부 안내 없음 |
| 최초 모델 목록 | **우리 기능** | 현재 채팅의 최근 assistant 사용량과 저장된 원작 프로필을 표시. 팝업 미개봉·사용자 메시지 제외·채팅 변경·빈 채팅 fallback 검증 |
| 원작 팝업 기하 보존 | **우리 기능** | 위치/크기 CSS·placePanel 변경 없음. source/dist에서 설정 전후 style 동일, 꺼짐 시 원작 본문 HTML 복원 확인 |

## 우리 기능 — 3.1.0-lv.2-v4 권한·닫기·실패 표시

| 기능 | 상태 | 구현 / 검증 |
|---|---|---|
| 공유 설정 관리자 제한 (C1) | **우리 기능** | `spindle.users.getRole(authenticatedUserId)` 기능 탐지 및 저장 큐 내부 조회. operator/admin 허용, user/미지원/실패/알 수 없는 역할 거부. 프런트 주장 role/userId 무시. 읽기 전용 안내 「관리자만 바꿀 수 있습니다」 |
| 사용자별 설정 | **우리 기능** | 보존·턴당 가격은 사용자별 저장이므로 일반 사용자도 자신의 설정 변경 가능. 공유 설정은 허용 목록뿐 |
| 설정 링크 닫기 (R6) | **우리 기능** | 원작 `[data-act="close"]` 클릭 후 drawer.activate(). companion-pointer 앵커 삭제. 바깥 pointerdown 원작 동작 복원 |
| 실패 알림 (R5) | **우리 기능** | backend `spindle.toast.error`로 인증된 사용자에게만 전송. toast 부재/오류에도 backend 응답·프런트 inline 오류 유지. 닫힌 팝업 대신 서랍 저장 버튼 근처에도 표시, 팝업을 다시 열면 해당 모델 줄에도 표시 |

**역할 API 근거:** 1.2.5 생산 동등 `3d741483`의 `src/spindle/worker-runtime.ts:4134`, `src/spindle/worker-host-presentation-api.ts:373`(owner→operator 변환 `:385`). 1.3.0은 각각 `:4237`, `:394`. 생산 빌드에서 API가 확인되어 최초/소유자 계정 추정 fallback은 불필요하며, 미지원 호스트에서는 공유 저장을 거부한다. 최초 요청자를 관리자로 승격하지 않는다.

## 우리 기능 — 3.1.0-lv.2-v5 hidden 표시 수정

`.lv-receipt-extras[hidden], .lv-receipt-extras [hidden] { display:none!important }`를 적용해 확장 루트와 모든 하위 hidden 요소가 display 규칙에 덮이지 않게 했다. 관리자 안내·오류·중첩 요소와 루트의 computed display 및 hidden 해제 후 표시 복원을 source/dist DOM 시험으로 검증한다. 관리자 권한 판정·원작 팝업·앵커 패치는 변경하지 않았다.

## 호스트 API 근거 (모두 `git show v1.2.5:<path>` 확인, checkout 안 함)

| 사용한 API/구조 | 태그 파일과 확인 내용 |
|---|---|
| `ctx.getActiveChat`, `sendToBackend`, `onBackendMessage`, `events.on` | `frontend/src/lib/spindle/loader.ts`: 2011/2020/2029/1478행 |
| `ctx.messages.getRecent(50)` | `frontend/src/lib/spindle/frontend-domain-api.ts:434`; store의 마지막 N개 clone. `ctx-domain-api.test.ts:213` |
| `ctx.state.subscribe('chat.active')` | `frontend/src/lib/spindle/state-selectors.ts:173,386`; `frontend-authority-map.ts`의 무료 selector |
| 직접 session REST `GET /api/v1/chats/:id/messages?tail=true&limit=50`, `?limit=1&offset=N` | `src/routes/chats.routes.ts:784–804`; `src/services/chats.service.ts:2149–2175` |
| 현재 swipe 투영과 light 응답 | `src/services/chats.service.ts:400–457,564–645`; `chats.service.test.ts:695–746` 빈 새 swipe / 왕복 복원 시험. light는 BySwipe 배열만 제거하고 현재 usage를 유지 |
| footer DOM·표시 index | `frontend/src/components/chat/BubbleMessageDefault.tsx`, `MinimalMessageDefault.tsx`, `MessageList.tsx`; MetaPill의 `#index`가 실제 index_in_chat. virtual row의 data-message-index는 화면 인덱스라 DB 탐색에 사용하지 않음 |
| 저장 usage의 provider·model | `src/services/generate.service.ts:4128,4243–4250`; `extra.usage`와 `extra.generationMetrics` |
| `onFrontendMessage`, `sendToFrontend(payload,userId,{frontendSessionId})` | `src/spindle/worker-runtime.ts:4061–4068`; `worker-host.ts:1927` 사용자 범위 전달 |
| `userStorage.getJson/setJson` | `src/spindle/worker-runtime.ts:1996–2021`; `worker-host-storage-api.ts:264–277` 사용자 폴더·JSON. 별도 권한 요구 없음 |
| 알림 이벤트 | `src/ws/events.ts`: MESSAGE_EDITED, MESSAGE_SWIPED, MESSAGE_DELETED, GENERATION_ENDED, GENERATION_METRICS_READY |
| RPC pool | `src/spindle/worker-runtime.ts:3834`, `shared-rpc.ts`, `shared-rpc-pool.service.ts`, `worker-host.ts`: sync/handle/read/unregister, payload 없는 read, 호스트 확장 ID, 사용자 ID 없음, 전역 메모리, 미등록 오류, handler 10초, requires 빈 배열 |
| 확장 삭제 후 정리 | `src/routes/spindle.routes.ts:337`: SPINDLE_EXTENSION_STATUS의 name·operation=removed 확인 후 프런트 정리 |
| Google native 누락 | `src/llm/providers/google-response.ts:35–48`; native response와 stream 모두 같은 parser. `tests/host-blocker.test.js`가 태그의 실제 parser로 손실 재현 |
| Vertex 구분 | `src/llm/providers/google-vertex.ts:260–320,488–512` |
| 호환 raw usage | `src/llm/providers/openai-compatible.ts:208–212,269–274`; NanoGPT는 이를 상속 |
| Anthropic 순수 input | `src/llm/providers/anthropic.ts:225–251` |

호스트 전체 대화 API, 메시지 내용 변경, 새 생성 요청은 사용하지 않는다. `messagesApi.get` 프런트 선언은 존재하지만 1.2.5 서버에 대응 GET route를 확인할 수 없어 사용하지 않았다. 세션 REST read·getRecent·chat.active는 host authority map에서 추가 변경 권한을 요구하지 않는다.

## 검증 / 제한

- **3.1.0-lv.2-v5:** 전체 테스트 126개 통과 / 실패 0 / assertion 2,654개. 수정 전 source/dist에서 관리자 안내의 computed display가 block인 실패를 재현했고, 수정 후 hidden 요소의 display:none 및 표시 복원을 확인했다. `build`, `verify:original`, `verify:dist` 통과. vendor 23/23 동일, 앵커 8개 유지.

- **3.1.0-lv.2-v4:** 전체 테스트 124개 통과 / 실패 0 / assertion 2,604개. 일반 사용자 공유 저장 거부·admin/operator 허용·역할 변경 재확인·payload 역할 위조 무시·역할 API 부재/실패 시 거부·사용자별 보존 편집을 검증했다. source/dist 읽기 전용 UI, 원작 닫기 후 서랍 활성화 순서, 바깥 pointerdown 닫기, 사용자 대상 실패 toast, toast 부재/예외의 inline fallback, 시작 실패와 실패 후 재저장 복구도 검증했다.
- v4 `build`, `verify:original`, `verify:dist` 통과. vendor 23/23 바이트 동일, 앵커 8개. 실기기 화면 재확인은 남아 있다.

- **3.1.0-lv.2-v3:** 전체 테스트 108개 통과 / 실패 0 / assertion 2,240개. 턴 합계 직후 조건부 줄, off 시 본문 HTML 복원, 토큰+턴당/단독/0원, 원작 환율·서랍 링크, 팝업 style 유지, Gemini 안내 내부 배치, 최초 모델 목록 및 저장 프로필 fallback을 source/dist에서 검증했다.
- v3 `build`, `verify:original`, `verify:dist` 통과. vendor 23/23 바이트 동일, 앵커 9개(기존 렌더 훅 재사용). 실기기 화면 재확인은 남아 있다.

- **3.1.0-lv.2-v2:** 전체 테스트 104개 통과 / 실패 0 / assertion 1,919개. source/dist × 360/390/1280에서 idle 고정 UI 부재, drawer root 내부 허브, 메뉴·탭·형제 링크, 팝업 닫기 후 숨김, 입력창 포커스, unload 정리를 검증. API 부재·등록/해제 예외도 검증했다. DOM 시험은 실기기 레이아웃 검증을 대신하지 않는다.
- v2 `build`, `verify:original`, `verify:dist` 통과. vendor 23/23 동일·앵커 9개 유지. mailbox·허용 목록·중복 방지·턴당 산식 변경 없음.

- **3.1.0-lv.2-v1 최종:** `bun run test` 94개 통과 / 실패 0 / assertion 1,479개. 기존 80개와 신규 14개를 포함한다. 허용 목록 거부·수정·재시작, 동시 중복, 크기/스키마/raw 제한, 사용자·세션·소유자 고정 저장소 격리, 보존, 손상 저장 실패, 생산자 부재/직렬화/nonce, 턴당 off/add/only/0, Gemini/Anthropic를 검증했다.
- 신규 source/dist UI 통합: 원작 모델 단가·환율 재사용, 턴당 저장과 재계산, 현재/전체 채팅·기간 필터, Gemini 캐시 미확인, 통화별 집계, DOM 형제 관계·정리를 확인했다. 모의 fetch만 사용했다.
- `bun run build`, `bun run verify:original`, `bun run verify:dist` 통과. vendor 23/23 바이트 동일, 원작 커밋 대조 23/23, 앵커 9개. 네트워크 사용 및 생산자 저장소 변경 없음. 실제 호스트 UI/생산자 연동은 실행하지 않았다.

- `bun run verify:original`: 파일 23 / 동일 23 / 커밋 비교 23 / 앵커 패치 8.
- `bun run test` (pretest + `bun test`): **lv.1-v3 당시 80개 통과, 실패 0, assertion 1,159개** (새 버전 결과는 아래 별도 기록). 원작 7 suite, byte·변조 검증, 실제 호스트 parser, native/compatible/Vertex usage, swipe/light, bounded lookup·TTL·실패·늦은 응답, backend 사용자/세션 격리, 원작 DOM·저장·help/settings·해제·HTTP 번들 실행 포함. 호스트 parser 검증에는 `LUMIVERSE_SOURCE`로 Lumiverse 1.2.5 source를 지정했다.
- v3 회귀: 수정 전 Gemini native RP/Peek 4건 및 TTL 안내 1건 실패 확인, OpenRouter 및 Vertex 비Gemini 6건 통과. 수정 후 source/dist 양쪽의 RP/Peek에서 캐시 읽기·쓰기 토큰/금액 표시와 단가 저장·재계산 후 표시를 검증.
- 공급자 추론 회귀: source/dist 양쪽에서 custom·OpenRouter RP와 custom Peek의 300K 입력을 검증. GPT-5.5는 `openai` 표기, 입력 USD 3.000000 + 출력 200 tok USD 0.009000 = **USD 3.009000**, >272K 장문 요금 적용. Haiku 5.5·Gemini 3.1 Pro의 장문 요금과 추론 공급자 표기도 검증.
- `bun run build` 및 `bun run verify:dist`: 추적 대상 dist 두 파일의 byte 재현 검사. JavaScript 소스만 사용하므로 tsc 대상 없음.
- 비보안 문맥: `randomUUID` → `getRandomValues` → 시각/순번/난수 fallback. 테스트에 HTTP window와 UUID 부재 포함.
- 폰: 원작 520px media query·safe-area·70vh 유지. 추가 안내는 원작 팝업 본문 안에 배치하며 별도 고정 UI 없음. 팝업 자체의 원작 위치·크기 규칙은 유지. 390×844 DOM 실행 시험은 실제 브라우저 레이아웃 시험을 대신하지 않는다.
- **실호스트 필요:** 1.2.5 설치·활성화·재시작 후 설정 유지, 실제 usage/스와이프·가상화된 오래된 메시지, theme/폰 팝오버와 안내 위치, Tailscale HTTP 실제 브라우저, Frankfurter CORS/외부 접속. 호스트 프로세스/실제 채팅에는 접근하지 않았다.
- 원작 README-KO의 수동 환율 설명과 달리, 실제 코드는 시작·단가 저장 시 만료된 환율도 갱신한다. 이 동작도 보존했다.
- 가격 프리셋은 원작 값 그대로이며 가격을 새로 조사·수정하지 않았다.

## 프리셋별 인벤토리

42개 원작 항목 모두 있음. 단가 순서는 input / read / write / output (1M 토큰당 USD), 기간·별칭·1h write도 원작 그대로.

| 원작 ID / 표시명 | 모델 ID·별칭 | 단가 / 1h write | 차감·기간·동적 가격 | 상태 |
|---|---|---|---|---|
| gpt-6-astra — GPT-6 Astra | gpt-6-astra | 10 / 1 / 12.5 / 50 | subtract-both | 있음 |
| gpt-6.1-terra — GPT-6.1 Terra | gpt-6.1-terra | 1 / 0.05 / 1.25 / 5 | subtract-both | 있음 |
| gpt-6.1-sol — GPT-6.1 Sol | gpt-6.1-sol | 2 / 0.1 / 2.5 / 10 | subtract-both | 있음 |
| gpt-6-sol — GPT-6 Sol | gpt-6-sol | 2 / 0.2 / 2.5 / 10 | subtract-both | 있음 |
| gpt-6-luna — GPT-6 Luna | gpt-6-luna | 0.1 / 0.01 / 0.125 / 0.5 | subtract-both | 있음 |
| gpt-5.6-terra — GPT-5.6 Terra | gpt-5.6-terra | 2 / 0.2 / 2.5 / 12 | subtract-both | 있음 |
| gpt-5.6-sol — GPT-5.6 Sol (프로모션: 최소 2026-11-21까지) | gpt-5.6-sol | 4 / 0.4 / 5 / 20 | subtract-both; guaranteed 2026-11-21 | 있음 |
| gpt-5.6-luna — GPT-5.6 Luna | gpt-5.6-luna | 0.2 / 0.02 / 0.25 / 1.2 | subtract-both | 있음 |
| gpt-5.5 — GPT-5.5 | gpt-5.5 | 5 / 0.5 / 0 / 30 | subtract-read | 있음 |
| gpt-5.4 — GPT-5.4 | gpt-5.4 | 2.5 / 0.25 / 0 / 15 | subtract-read | 있음 |
| gpt-5.4-mini — GPT-5.4 mini | gpt-5.4-mini | 0.75 / 0.075 / 0 / 4.5 | subtract-read | 있음 |
| gpt-5.4-nano — GPT-5.4 nano | gpt-5.4-nano | 0.2 / 0.02 / 0 / 1.25 | subtract-read | 있음 |
| claude-fable-5-2 — Claude Fable / Mythos 5.2 | claude-fable-5-2, claude-mythos-5-2 | 8 / 0.2 / 10 / 40; 1h 16 | none | 있음 |
| claude-fable-5-1 — Claude Fable / Mythos 5.1 | claude-fable-5-1, claude-mythos-5-1 | 10 / 0.25 / 12.5 / 50; 1h 20 | none | 있음 |
| claude-fable-5 — Claude Fable / Mythos 5 | claude-fable-5, claude-mythos-5 | 10 / 1 / 12.5 / 50; 1h 20 | none | 있음 |
| claude-opus-5-5 — Claude Opus 5.5 | claude-opus-5-5 | 4 / 0.2 / 5 / 20; 1h 8 | none | 있음 |
| claude-opus-5 — Claude Opus 5 / 4.5–4.8 | claude-opus-5, claude-opus-4-8, claude-opus-4-7, claude-opus-4-6, claude-opus-4-5 | 5 / 0.5 / 6.25 / 25; 1h 10 | none | 있음 |
| claude-sonnet-5 — Claude Sonnet 5 / 5.5 | claude-sonnet-5, claude-sonnet-5-5 | 2 / 0.2 / 2.5 / 10; 1h 4 | none | 있음 |
| claude-sonnet-4-6 — Claude Sonnet 4.5 / 4.6 | claude-sonnet-4-6, claude-sonnet-4-5 | 3 / 0.3 / 3.75 / 15; 1h 6 | none | 있음 |
| claude-haiku-5-5 — Claude Haiku 5.5 | claude-haiku-5-5 | 0.1 / 0.01 / 0.125 / 0.5; 1h 0.2 | none | 있음 |
| claude-haiku-4-5 — Claude Haiku 4.5 | claude-haiku-4-5 | 1 / 0.1 / 1.25 / 5; 1h 2 | none | 있음 |
| gemini-4-carbon-argon — Gemini 4 Carbon / Argon (2026-11-30까지) | gemini-4-carbon, gemini-4-argon | 2 / 0.1 / 0 / 10 | subtract-read; until 2026-12-01 | 있음 |
| gemini-4-carbon-argon-standard — Gemini 4 Carbon / Argon (2026-12-01부터) | gemini-4-carbon, gemini-4-argon | 4 / 0.2 / 0 / 20 | subtract-read; from 2026-12-01 | 있음 |
| gemini-4-hydrogen — Gemini 4 Hydrogen | gemini-4-hydrogen | 1.5 / 0.075 / 0 / 7.5 | subtract-read | 있음 |
| gemini-3.8-flash — Gemini 3.6 / 3.7 / 3.8 Flash (2026-12-31까지) | gemini-3.8-flash, gemini-3.7-flash, gemini-3.6-flash | 0.75 / 0.075 / 0 / 3.75 | subtract-read; until 2027-01-01 | 있음 |
| gemini-3.8-flash-standard — Gemini 3.6 / 3.7 / 3.8 Flash (2027-01-01부터) | gemini-3.8-flash, gemini-3.7-flash, gemini-3.6-flash | 1.5 / 0.15 / 0 / 7.5 | subtract-read; from 2027-01-01 | 있음 |
| gemini-3.5-flash — Gemini 3.5 Flash | gemini-3.5-flash | 1.5 / 0.15 / 0 / 9 | subtract-read | 있음 |
| gemini-3.1-pro-preview — Gemini 3.1 Pro Preview | gemini-3.1-pro-preview | 2 / 0.2 / 0 / 12 | subtract-read | 있음 |
| gemini-3.5-flash-lite — Gemini 3.5 Flash-Lite | gemini-3.5-flash-lite | 0.3 / 0.03 / 0 / 2.5 | subtract-read | 있음 |
| gemini-3.1-flash-lite — Gemini 3.1 Flash-Lite | gemini-3.1-flash-lite | 0.25 / 0.025 / 0 / 1.5 | subtract-read | 있음 |
| deepseek-v4.1-flash — DeepSeek 4.1 Flash | deepseek-v4.1-flash, deepseek-v4-1-flash, deepseek-flash, deepseek-v4-flash, deepseek-v4-flash-vision-exp | 0.15 / 0.003 / 0 / 0.6 | subtract-read; deepseek-v4.1 | 있음 |
| deepseek-v4-pro — DeepSeek V4 Pro | deepseek-v4-pro | 0.66 / 0.022 / 0 / 1.98 | subtract-read; deepseek-v4 | 있음 |
| glm-5.3 — GLM-5.1 / 5.2 / 5.3 | glm-5.3, glm-5.2, glm-5.1 | 1.4 / 0.26 / 0 / 4.4 | subtract-read | 있음 |
| glm-5.3-flash — GLM-5.3 Flash | glm-5.3-flash | 0.15 / 0.03 / 0 / 0.5 | subtract-read | 있음 |
| glm-5.3-flashx — GLM-5.3 FlashX | glm-5.3-flashx | 0.37 / 0.075 / 0 / 1.25 | subtract-read | 있음 |
| glm-5 — GLM-5 | glm-5 | 1 / 0.2 / 0 / 3.2 | subtract-read | 있음 |
| kimi-k3.1-pro — Kimi K3.1 Pro | kimi-k3.1-pro | 2 / 0.2 / 2 / 10; 1h 4 | subtract-both | 있음 |
| kimi-k3.1-pro-highspeed — Kimi K3.1 Pro Highspeed | kimi-k3.1-pro-highspeed | 4 / 0.2 / 4 / 20; 1h 8 | subtract-both | 있음 |
| kimi-k2.7-code — Kimi K2.7 Code | kimi-k2.7-code | 0.95 / 0.19 / 0 / 4 | subtract-read | 있음 |
| kimi-k2.7-code-highspeed — Kimi K2.7 Code Highspeed | kimi-k2.7-code-highspeed | 1.9 / 0.38 / 0 / 8 | subtract-read | 있음 |
| kimi-k3 — Kimi K3 | kimi-k3 | 3 / 0.3 / 3 / 15; 1h 6 | subtract-both | 있음 |
| kimi-k2.6 — Kimi K2.6 | kimi-k2.6 | 0.95 / 0.16 / 0 / 4 | subtract-read | 있음 |
