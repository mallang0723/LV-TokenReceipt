# Token Cost Receipt 3.2.3 → 3.2.3-lv.1-v2 동등성 표

## 없음 · 대역 (먼저 확인)

| 기능 | 상태 | 구현·한계 |
|---|---|---|
| Gemini native 실제 캐시 읽기·쓰기 | 대역 | 저장 카운터로 확인할 수 없어 0원으로 확정하지 않습니다. 토큰/금액 칸은 「미확인」이며 캐시 차감 없이 계산합니다. Google 및 Vertex Gemini native에 적용합니다. 원작 계산·화면 코드는 보존하고 표시만 앵커로 연결합니다. 유지보수자 승인 2026-12-02. |
| Gemini native 실제 thinking 카운터 | 대역 | 양수인 `total − prompt − completion`만 추정값으로 전달하고 안내합니다. 호환 연결은 저장 raw reasoning을 보존하고 출력에 이중 합산하지 않습니다. 유지보수자 승인 2026-12-02. |
| Marinara 메시지 metadata / Peek API | 대역 | Lumiverse의 저장 usage와 generationMetrics를 원작 generationInfo로 변환합니다. 최근 50개, tail 50개 및 최대 24회 단일 행 탐색만 사용합니다. Peek는 저장 usage 대역이며 prompt·전체 대화를 조회하지 않습니다. 원작 metadata 우선/옵션/15초 캐시/Peek 재시도 제한을 삭제하지 않습니다. 유지보수자 승인 2026-12-02. |
| 화면 토큰·활성 Swipe·생성 상태 | 대역 | 원작 DOM 파서는 그대로 있습니다. 어댑터가 host 저장 usage와 swipe_id를 facade로 연결하고, host가 제공하는 aria-busy를 전달합니다. host 이벤트·revision 변경과 늦은 응답도 차단합니다. 원작의 화면 카운터 불일치 및 busy guards는 남아 있으며 host가 제공하지 않는 독립 화면 증거를 만들지 않습니다. 유지보수자 승인 2026-12-02. |
| 요청별 장문 입력·누적 요청 수·처리 등급 | 대역 | generationMetrics의 tokensLastRequestInput/requestCount/serviceTier가 있을 때만 전달합니다. 없는 값은 추정하지 않습니다. v1 확장 보고에는 해당 필드가 없습니다. 원작 요청 수·처리 등급·장문 로직은 그대로 보존합니다. 유지보수자 승인 2026-12-02. |
| 실제 Swipe 호출 시각 / 전체 청구 내역 | 없음 | swipe_dates가 제공되면 사용하고, 없으면 메시지 작성 시각을 사용합니다. 원작 대체 응답/현재 시각 추정 경고를 보존합니다. API 청구 내역을 가져오거나 생성 요청을 추가하지 않습니다. 유지보수자 승인 2026-12-02. |
| 실제 API 캐시 보관 시간 | 없음 | 5m/1h/30m/12h 계산용 선택은 모두 보존합니다. 실제 보관 시간은 알 수 없는 경우가 있으며 원작 안내를 유지합니다. 유지보수자 승인 2026-12-02. |
| 실호스트·실브라우저 확인 | 있음 | the maintainer 제공 기록: 로컬 Lumiverse 1.3.0 서버에서 실호스트·실브라우저 QA 통과(영수증 항목 1–6, 2026-12-01). 이번 v2 실행에서는 재실행하지 않았으며 자동 시험 결과와 구분합니다. |
| RP 화면 정보 공급자 결정 | 원작대로 복원 | 저장된 사용량 우선 끔 + RP 화면 켬이면 `screenUsage`의 provider는 `unknown`, providerInferred는 true입니다. 원작 「화면 정보 기반 · 실제 공급자 및 추론 토큰 미확인」 경고를 표시합니다. 기본 metadata 우선 및 저장/Peek 공급자는 유지합니다. 유지보수자 승인 2026-12-02. |

## 원본 보존

원작: [minikkeuen/Marinara-token-cost-receipt](https://github.com/minikkeuen/Marinara-token-cost-receipt), 3.2.3, 커밋 `3ffcf613f8b26cba82bbd60323bc2871229328d1`. 비공식 Lumiverse 포트, AGPL-3.0.

`src/vendor/token-cost-receipt-3.2.3/`의 26개 자산은 커밋과 바이트 동일합니다. calculator.js, CHANGELOG.md, CJS 시험 8개, README 2개, PRICING-SOURCES, manifest, LICENSE, 이미지 8개, presets.js, extension.js, .gitignore를 포함합니다. 기존 배포 범위와 같이 저장소 작업 지침 3파일은 확장 자산에서 제외합니다. vendor에는 수정된 파일을 쓰지 않습니다. 빌드 사본에만 아래 7개 앵커를 적용합니다.

`verify:original`은 upstream 트리와 핀의 자산 목록, vendor 전체 파일 목록, SHA-256, `git show` 바이트, 루트 LICENSE 및 앵커 유일성을 검사합니다. 원본 clone이 없으면 실패합니다. package pretest와 원본 시험 모두 이 검사를 실행합니다. 런타임 로드 순서는 **presets.js → calculator.js → extension.js**입니다.

## 모든 화면·버튼·설정·기능

3.1.0 동등성 표의 원작 인벤토리 **80항목 전체**를 같은 번호로 복원하고 3.2.3 동작으로 갱신했습니다. 원작 코드는 vendor에 보존하며 대역의 한계는 위 표를 따릅니다. source/dist 자동 시험과 2026-12-01 실호스트 QA(영수증 항목 1–6)는 별도 검증 기록입니다.

| # | 원작 요소 / 동작 | Lumiverse 상태 | 원작 보존 위치 |
|---|---|---|---|
| 1 | AI 메시지 하단 영수증 SVG 아이콘, title·aria-label | 대역 | `decorateMessage` 유지보수자 승인 2026-12-02. |
| 2 | 같은 아이콘 재클릭으로 닫기, 다른 메시지 영수증으로 전환 | 대역 | 아이콘 click handler 유지보수자 승인 2026-12-02. |
| 3 | 메시지 영수증 dialog, 초기 안내·로딩 표시 | 있음 | ROOT / `openReceipt` |
| 4 | 사용법 `?` 버튼, 눌림 상태·다시 누르면 영수증 복귀 | 있음 | `help` / `renderHelp` |
| 5 | 조회 방식 설정 `⚙` 버튼, 눌림 상태·다시 누르면 복귀 | 있음 | `settings` / `renderSettings` |
| 6 | 닫기 `×` 버튼 | 있음 | `close` / `closePanel` |
| 7 | Escape 닫기 | 있음 | keydown |
| 8 | 외부 영역 클릭 닫기 | 있음 | pointerdown |
| 9 | provider · model 제목 | 있음 | `render` |
| 10 | 일반 입력 토큰 수·금액 | 있음 | `render` / `compute` |
| 11 | 캐시 읽기(hit) 토큰 수·금액 | 대역: Gemini native는 두 셀 모두 미확인 | `render` / `compute` 유지보수자 승인 2026-12-02. |
| 12 | 캐시 쓰기(created) 토큰 수·금액·Claude TTL 표시, OpenAI TTL 안내 | 대역: Gemini native는 두 셀 모두 미확인 | `render` / `compute`; OpenAI 30m/12h 안내 보존 유지보수자 승인 2026-12-02. |
| 13 | 출력(추론 포함) 토큰 수·금액 | 있음 | `render` / `compute` |
| 14 | 턴 합계 | 있음 | `render` |
| 15 | 장문 요금 적용 배너·기준 토큰 수 | 있음 | `tierFor` / `render` |
| 16 | 작성 시각 미확인·현재 요금 추정 경고 | 있음 | `openReceipt` / `render` |
| 17 | DeepSeek 인상 전/피크/오프피크/주말·공휴일 배너·KST 구간 | 있음 | `render` / `deepSeekPricingAt` |
| 18 | USD/CNY 원화 예상액·1단위 환율·시장 기준일·갱신 시각 | 있음 | `won` / `fxTime` / `render` |
| 19 | 환율 갱신 실패 경고·기존 환율 보존 | 있음 | `updateFx` / `render` |
| 20 | 미설정 단가: 공식 Standard 예상액 또는 단가 미확인·— 표시 | 있음 | `render` / `resolveProfile`; 미확인을 0원으로 표시하지 않음 |
| 21 | 기록된 input·메시지 ID | 있음 | `render` |
| 22 | 「이 모델 단가 설정 (1M 토큰당)」 접기/펴기 | 있음 | details / summary |
| 23 | 모델 단가 프리셋 select·공급자 optgroup·현재 모델 표시 | 있음 | `preset` / `PRESET_GROUPS` |
| 24 | 「값 불러오기」 버튼 | 있음 | `load-preset` |
| 25 | 캐시 쓰기 TTL select: Claude/Kimi 5분·1시간, OpenAI 30분·12시간, 조건부 노출·실제 연결 TTL 안내 | 있음 | `cacheTtl` / `syncCacheTtlVisibility`; 원작 공통 안내 보존, 옛 연결 전용 문구 패치 중단 |
| 26 | 일반 입력 단가 number 입력 | 있음 | `input` |
| 27 | 캐시 읽기 단가 number 입력 | 있음 | `read` |
| 28 | 캐시 쓰기 단가 number 입력·TTL 변경 시 write1h/write12h 반영 | 있음 | `write` / `syncPresetWrite` |
| 29 | 출력 단가 number 입력 | 있음 | `output` |
| 30 | 통화 select (USD/CNY) | 있음 | `currency` |
| 31 | input 포함 관계 select (그대로/읽기 차감/읽기+쓰기 차감) | 있음 | `adjustment` |
| 32 | 「저장·재계산」 버튼·공식 preset/직접 수정 fixed 모드 저장 | 있음 | `save` / `saveProfile` |
| 33 | 모델 설정 「현재 환율 갱신」 버튼·갱신 중 표시 | 있음 | `fx` |
| 34 | 사용법: 간단 설정 3단계 | 있음 | `renderHelp` |
| 35 | 사용법: 메시지별 영수증·저장된 사용량 우선·RP·Peek 설명 | 있음 | `renderHelp`; Peek 대역은 저장 usage만 제한 조회 |
| 36 | 사용법: 캐시 0/Claude/OpenAI/DeepSeek/Gemini/GLM/OpenRouter 차감 안내 | 있음 | `renderHelp` |
| 37 | 사용법: OpenRouter 자체 가격표·기존 Gemini/GLM 프로필 갱신 안내·예상액 문구 | 있음 | `renderHelp` |
| 38 | 조회 방식 제목 | 있음 | `renderSettings` |
| 39 | RP 화면 정보 checkbox, 기본 켬 | 대역 | `sources.rpScreen` 유지보수자 승인 2026-12-02. |
| 40 | RP Peek Prompt 보완 checkbox, 기본 끔 | 대역 | `sources.rpPeekFallback` 유지보수자 승인 2026-12-02. |
| 41 | 대화모드 Peek Prompt checkbox, 기본 켬 | 대역 | `sources.conversationPeek` 유지보수자 승인 2026-12-02. |
| 42 | 조회 방식 「저장」 버튼·저장됨 표시 | 있음 | `save-sources` |
| 43 | 「USD·CNY 환율 갱신」 버튼·갱신 중 표시 | 있음 | settings `fx` |
| 44 | 저장된 USD 환율·시각 / 저장된 환율 있음 | 있음 | `renderSettings` |
| 45 | 저장된 CNY 환율·시각 / 저장된 환율 있음 | 있음 | `renderSettings` |
| 46 | 조회 꺼짐·현재 응답 사용량 미확인 오류 및 재생성·Swipe 갱신 안내 | 있음 | `showError` / `openReceipt` |
| 47 | 채팅 ID·generationInfo 누락·API 실패 오류 | 있음 | `apiFetch` / `usageFromPeek`; Peek 실패 시 원작 공통 사용량 미확인 안내 |
| 48 | RP 작성 시각 MM.DD 오전/오후 HH:MM 보강, 대화모드 시간 유지 | 대역 | `applyCreatedAtToMessage` / `formatRpDateTime`; 확장 footer만 보강, 호스트 시간 DOM 유지 유지보수자 승인 2026-12-02. |
| 49 | 폭 520px 이하 하단 고정·safe area·70vh 스크롤 | 있음 | 원작 CSS media query |
| 50 | 데스크톱 아이콘 기준 팝오버 위치·창 크기 변경 대응 | 있음 | `placePanel` |
| 51 | aria-busy·aria-expanded·aria-controls·aria-hidden에 따른 tabIndex·focus 스타일 | 있음 | 원작 DOM/CSS |

## 기능·저장·요금 계산

| # | 원작 기능 | Lumiverse 상태 | 원작 근거 |
|---|---|---|---|
| 52 | RP 화면 title에서 모델·input/output·cache hit/write 파싱 | 대역 | `usageFromScreen` 원본 보존; 어댑터는 저장 usage를 화면 입력으로 연결, provider=unknown 및 원작 경고 복원 유지보수자 승인 2026-12-02. |
| 53 | 저장 metadata 우선, 없으면 RP 화면, 실패 시 설정에 따른 Peek 보완 | 대역 | `openReceipt`; metadata 기본 켬, RP 화면 켬, RP Peek 끔 유지 유지보수자 승인 2026-12-02. |
| 54 | 대화모드는 metadata 우선, 없으면 설정에 따라 클릭한 메시지 Peek 보완 | 대역 | `usageFromPeek`; metadata 캐시 기간 중 메시지별 최대 1회, 실패도 재시도 제한 유지보수자 승인 2026-12-02. |
| 55 | 클릭 시 metadata 조회, DOM 변화로 메시지 네트워크 요청 안 함 | 대역 | `loadChatMessageMetadata` / observer; 최근 50개·tail 50개·최대 24회 단일 행 조회 유지보수자 승인 2026-12-02. |
| 56 | 채팅별 15초 캐시·실패/누락도 TTL 동안 재조회 방지·진행 요청 공유 | 대역 | `CHAT_MESSAGES_TTL` 유지보수자 승인 2026-12-02. |
| 57 | 채팅 전환·닫기·다른 메시지·DOM 분리/재사용·Swipe 변경 후 늦은 응답 무시 | 대역 | `receiptContextIsCurrent` / `metadataFor`; revision·epoch 및 생성 상태 guard 유지보수자 승인 2026-12-02. |
| 58 | 이전 Peek 중단·닫기 중단·aria-busy 정리 | 대역 | `AbortController` 유지보수자 승인 2026-12-02. |
| 59 | timestamp 초/밀리초/절대 날짜 파싱·시각 누락 fallback | 대역 | `parseAbsoluteTimestamp` 보존; `createdAt`은 host 숫자 시각을 ISO로 연결, 활성 swipe_dates → send_date → created_at, 누락 시 원작 현재 시각 경고 유지보수자 승인 2026-12-02. |
| 60 | Google native thinking: 저장 추론 필드 사용 및 host 누락 카운터 보완 | 대역 | `normalizeUsage` / `src/usage.js`; 원작 completeGeminiUsage 대신 3.2.3 metadata 우선 경로, host는 양수 total − prompt − completion 추정 안내 유지보수자 승인 2026-12-02. |
| 61 | OpenRouter·호환 API·Vertex 비Gemini에 Gemini thinking 추측 적용 안 함 | 대역 | `src/usage.js` / `normalizeUsage`; 호환 raw reasoning 보존·중복 합산 방지, Vertex Gemini native만 위 추정 적용 유지보수자 승인 2026-12-02. |
| 62 | 일반 input 차감 3방식·0 하한·1M 단가 산식 | 있음 | `compute` |
| 63 | 모델별 provider::model 프로필·공급자 격리·legacy 단가 호환 | 있음 | `profileFor` / `resolveProfile`; nonlegacy는 공급자 분리, 정확한 모델/별칭 및 충돌 없는 legacy만 복구 |
| 64 | 기존 설정·프로필 보존, 새 프리셋 자동 덮어쓰기 안 함 | 대역 | backend userStorage / 원작 storage startup; fixed/preset 구분, mode 없는 값은 완전한 dated snapshot 일치 시에만 자동 요율 유지보수자 승인 2026-12-02. |
| 65 | 모델 별칭·최장 접두사·명시적 fallback·pro 제외·경로/등급 접미사 정규화 | 있음 | `currentPreset` / `canonicalModel` / `pricingModel` |
| 66 | 프리셋 activeFrom/activeUntil·프로모션 경계·보장일 | 있음 | `presetIsActive` |
| 67 | Gemini 3.1 Pro >200K 장문 요금 | 있음 | `tierFor` |
| 68 | GPT-6/6.1/6.2·5.4/5.5/5.6 >272K 장문 요금·write 배율 차이 | 있음 | `tierFor`; GPT-6 Sol/Luna 및 6.2 포함, 요청별 입력 조건 유지 |
| 69 | Claude Haiku 5.5 >100K 장문 5배·캐시 포함 요청 입력 기준 | 있음 | `tierFor`; 여러 요청 합산 시 할증 억제, 단일 요청은 last-request 입력 등 원작 조건 적용 |
| 70 | DeepSeek V4 인상 전 고정 요금 | 있음 | `DEEPSEEK_V4_LEGACY_RATES` |
| 71 | DeepSeek UTC 01–04/06–10 피크·그 외 오프피크 | 있음 | `deepSeekPricingAt` |
| 72 | 2026-08-22 16:00 UTC 이후 베이징 토/일 및 2027 공휴일 종일 오프피크 | 있음 | `DEEPSEEK_WEEKEND_RULE_START` / `deepSeekPricingAt` |
| 73 | V4 Flash 별칭의 V4.1 전환 시점·Pro 과거 가격 | 있음 | `DEEPSEEK_V41_FLASH_START` |
| 74 | 메시지 작성 시각 요금·미확인 시 현재 시각 추정 경고·대체 응답 시각 안내 | 있음 | `deepSeekPricingForUsage` / `openReceipt`; dated 공식 가격에도 메시지 시각 적용 |
| 75 | Frankfurter USD/CNY→KRW·6시간 TTL·수동 강제 갱신 | 있음 | `updateFx` / `updateAllFx` |
| 76 | 시작 시와 단가 저장 시 만료 환율 자동 갱신 | 있음 | storage startup / `saveProfile` |
| 77 | 환율별 저장·legacy fx 호환·실패 시 이전 rate 보존 | 있음 | `fxFor` / `updateFx` |
| 78 | 숫자 자릿수·한국어 통화/날짜 형식·HTML escape | 있음 | `money` / `won` / `esc` |
| 79 | 중복 ROOT 방지·MutationObserver 자동 장식·종료 시 스타일/패널/버튼/리스너 정리 | 있음 | startup / `onCleanup` |
| 80 | manifest 스크립트 순서 presets.js → calculator.js → extension.js | 있음 | 원작 manifest 보존; 빌드에서 동일 순서로 실행 |

## 3.2.x 기능 및 기존 기능

| 기능 | 상태 | 구현 / 검증 |
|---|---|---|
| calculator 분리 (3.2.0) | 있음 | 원작 순수 factory를 빌드에 그대로 포함합니다. hub는 profileFor/compute를 연결하여 같은 계산 경로를 사용합니다. 가격표·공식 복제 없음. |
| metadata 우선 (3.2.0) | 있음·입력 대역 | 기본 metadata=true 보존. RP·conversation 보완 옵션과 원작 설정 UI 보존. metadata만 켠 source/dist 영수증 시험. 유지보수자 승인 2026-12-02. |
| stale Swipe guard (3.2.0) | 있음·입력 대역 | activeSwipeIndex, facade swipe, host busy, revision·epoch를 연결합니다. 빈 새 Swipe가 과거 usage를 계승하지 않고 pending 조회도 무효화합니다. 원작 stale/Peek guards와 원작 suite 보존. 유지보수자 승인 2026-12-02. |
| provider isolation (3.2.0–3.2.2) | 있음 | 원작 provider를 유지하며 모델명으로 덮어쓰지 않습니다. nonlegacy provider별 단가 분리, 정확한 모델/별칭·충돌 없는 legacy 저장값 복구를 원작 resolveProfile에 맡깁니다. |
| 공식 Standard 자동 요율 (3.2.2) | 있음 | 저장 단가가 없으면 경로·처리 등급과 관계없이 모델의 공식 Standard 예상액. 경로/등급이 다르면 참고 예상액 안내. 미확인 단가는 —/미확인으로 표시. 원작 전역 legacy 단가 fallback 보존. |
| 역사적 가격 (3.2.1) | 있음 | 메시지/보고 시각 사용. Sonnet 5.5 2026-10-07 경계 양쪽을 source/dist 메시지 및 hub 계산에서 검증. GPT-5.6 할인 기간과 이후 미확인, Gemini 기간 전환은 원작 suite로 검증. |
| 고정 vs 공식 저장 모드 (3.2.3) | 있음 | 직접 수정=fixed, 일치 공식 프리셋=preset. mode 없는 옛 값은 완전한 dated snapshot 일치 시에만 자동. 저장값 덮어쓰기 없음. 실제 UI 저장 및 hub 회귀 시험. |
| 장문 tiers (3.2.0–3.2.1) | 있음 | Anthropic 캐시 포함 임계값, 요청 수/last-request 입력 조건, GPT-6 Sol/Luna/6.2 >272K 보존. 공식 참고 요율도 원작 규칙 사용. metadata가 없는 경우 위 대역 한계 적용. |
| DeepSeek 동적·공휴일 (3.2.1–3.2.2) | 있음 | 보고/메시지 시각, BJT 피크·주말·2027 공휴일, 과거 단가 및 모델 전환 보존. fixed는 동적 가격에 덮이지 않음. 원작 suite 및 hub 시험. |
| 신규 프리셋 (3.2.1) | 있음 | 48개 기간별 정의 전체 보존. GPT-6.2 Astra/Sol, Gemini 4 Neon, Sonnet 5.5 인하 전후, GPT-5.6 Sol 이전/할인 요율 추가. |
| OpenAI 캐시 TTL (3.2.1) | 있음 | 30m/12h 선택 및 write12h, Claude/Kimi 5m/1h 옵션 모두 보존. 원작 공통 안내 문구 유지. |
| 원작 receipt/help/settings/아이콘/CSS | 있음 | 원본 파일·화면·버튼·표시 방식 보존. Gemini 미확인 셀만 허용된 표시 패치. source/dist 클릭·저장·환율·닫기·해제 시험. |
| 환율·통화 | 있음 | 원작 USD/CNY, 저장 환율·갱신·포맷 재사용. 시험은 모의 fetch만 사용합니다. |
| 확장 호출 | 우리 기능 | 동일 profileFor/compute, 보고 시각, 공급자 구분, 미확인 보존, 통화 분리, 현재/전체 채팅·기간 필터 검증. |
| 턴당 가격 | 우리 기능 | 빈칸 끔/더하기/턴당만/0 및 transport별 설정 유지. 미확인 토큰에 더하면 미확인, 턴당만이면 설정 금액. 원작 토큰 합계는 그대로. |
| 수신·보존·SDK | 우리 기능 | mailbox 허용 목록, 중복, 크기 제한, 사용자·세션 분리, 관리자 설정, per-user 보존 및 도우미 no-throw 계약 유지. 생산자 코드 변경 없음. |
| 서랍·모바일·정리 | 우리 기능 | 고정 버튼 없이 drawer 탭/입력 메뉴, 팝업 내 턴당 줄/캐시 안내, optional placement API, hidden·오류 안내·정리 유지. source/dist DOM 폭 360/390/1280 시험. |

## 앵커 재검토: 기존 8개 → 활성 7개 + STOP 1개

**STOP — lumiverse-cache-ttl-note:** 이전 앵커 `실제 TTL은 Marinara의 Anthropic 연결 설정에서 별도로 선택합니다.`는 없어졌습니다. 원작의 새 문구는 `실제 연결의 캐시 보관 시간과 맞춰 선택하세요. 이 설정은 비용 계산용이며 API 설정을 변경하지 않습니다.`입니다. OpenAI TTL까지 포함하는 새 동작에 Anthropic 전용 문구는 맞지 않으므로 이 패치는 중단하고 원작 문구를 유지합니다. 기능 중단은 없습니다.

기존 앵커와의 변화:

| 패치 | 이전 앵커 → 3.2.3 앵커 / 처리 |
|---|---|
| active-chat | `return activeSidebarChatId()\|\|latestRequestedChatId();` 동일 |
| screen-usage | `usage=usageFromScreen(messageElement);` → `const screen=!isConversation?usageFromScreen(messageElement):null;`. metadata 전에 선택 메시지를 제한 조회하고 저장 usage를 공급합니다. 옛 inferProvider 덮어쓰기는 제거합니다. 화면 입력은 provider=unknown 및 providerInferred=true로 원작 경고를 복원합니다. |
| swipe-metadata-invalidation | `let cache=chatMessageCaches.get(chatId);` 동일 |
| gemini-native-cache-read-display | `${money(c.parts.read,currency)}` → `${moneyOrUnknown(c.parts.read)}`. 원작 미확인 가격 의미 보존. |
| gemini-native-cache-write-display | `${money(c.parts.write,currency)}` → `${moneyOrUnknown(c.parts.write)}`. 원작 미확인 가격 의미 보존. |
| pricing-bridge | `updateAllFx(false).catch(()=>{});` 동일. 옛 inferProvider/hasProfile 연결은 제거하고 원작 profileFor가 저장/자동/미확인을 결정합니다. |
| receipt-inline | `const selectedPreset=()=>PRESETS.find(...)` 동일. 원작 가격 미확인일 때 null을 전달하여 추가 턴 합계가 0원으로 보이지 않게 합니다. |

다음은 scripts/patches.mjs의 최종 **before/after 전체 앵커**입니다. 각 before는 extension.js에 정확히 한 번 존재해야 합니다.

### active-chat

Before:

```js
    return activeSidebarChatId()||latestRequestedChatId();
```

After:

```js
    return marinara.receipt.currentChatId();
```

### screen-usage

Before:

```js
      const screen=!isConversation?usageFromScreen(messageElement):null;
```

After:

```js
      if(sources.metadata||(!isConversation&&sources.rpScreen)||(isConversation?sources.conversationPeek:sources.rpPeekFallback)) await marinara.receipt.prepare(messageElement);
      const screen=!isConversation?marinara.receipt.screenUsage(messageElement):null;
```

### swipe-metadata-invalidation

Before:

```js
    let cache=chatMessageCaches.get(chatId);
```

After:

```js
    if(marinara.receipt.consumeRevision(chatId)) chatMessageCaches.delete(chatId);
    let cache=chatMessageCaches.get(chatId);
```

### gemini-native-cache-read-display

Before:

```js
${c.read.toLocaleString()} tok</span><b>${moneyOrUnknown(c.parts.read)}
```

After:

```js
${g.geminiDirectApi===true?"미확인":c.read.toLocaleString()+" tok"}</span><b>${g.geminiDirectApi===true?"미확인":moneyOrUnknown(c.parts.read)}
```

### gemini-native-cache-write-display

Before:

```js
${c.write.toLocaleString()} tok</span><b>${moneyOrUnknown(c.parts.write)}
```

After:

```js
${g.geminiDirectApi===true?"미확인":c.write.toLocaleString()+" tok"}</span><b>${g.geminiDirectApi===true?"미확인":moneyOrUnknown(c.parts.write)}
```

### pricing-bridge

Before:

```js
    updateAllFx(false).catch(()=>{});
```

After:

```js
    marinara.receipt.pricing?.({compute,profileFor,currentPreset,effectivePreset,profileCurrency,money,won,supportsFx,
      profiles:()=>Object.entries(cfg.profiles||{}).map(([key,p])=>({key,currency:profileCurrency(p)}))});
    updateAllFx(false).catch(()=>{});
```

### receipt-inline

Before:

```js
    const selectedPreset=()=>PRESETS.find(item=>item.id===body.querySelector('[name=preset]').value);
```

After:

```js
    marinara.receipt.rendered?.(g,{total:configured?c.total:null,currency},body);
    const selectedPreset=()=>PRESETS.find(item=>item.id===body.querySelector('[name=preset]').value);
```

## 최종 검증 및 변경 파일

- Bun 1.4.5, `bun run test` (pretest 포함): **148 통과 / 0 실패 / 2,951 assertions / 9 파일**. 원작 CJS **8 suite**는 수정 없이 각각 실행했습니다. suite 내부 assert는 Bun assertion 수에 포함되지 않습니다.
- `verify:original`: **26 파일 / 바이트 동일 26 / 원작 commit 비교 26 / 활성 앵커 7 / 문제 0**. STOP 1개는 위 TTL 안내 패치입니다.
- `bun run build`로 dist 두 파일을 생성했습니다. backend는 이전과 바이트 동일하며 frontend만 변경되었습니다. **`verify:dist` 통과**: 두 산출물의 메모리 재빌드 결과가 바이트 동일합니다.
- v2 신규 회귀 4개: source/dist에서 RP 화면 전용 provider=unknown·원작 경고·저장 키 및 기본 metadata 공급자·조회 설정 유지 확인. 기존 회귀도 모두 통과: 저장 fixed, dated 공식 요율(경계 양쪽), 저장 preset/옛 snapshot, unknown/null, 턴 더하기/턴당만, 통화 분리, 현재/전체 채팅·시작/종료일, Gemini native 미확인, DeepSeek fixed/공휴일, metadata 우선, active Swipe와 pending 응답 무효화, busy state를 검증했습니다.
- 네트워크·호스트 버전 잠금 추가·커밋 없음. 기존 minimum_lumiverse_version은 변경하지 않았습니다. 원작 저작자·라이선스 및 기존 원작 보존형 크레딧을 유지했습니다. package.json과 spindle.json의 author 필드는 변경하지 않았습니다. 새 코드·시험·문서에는 개인 식별 정보를 추가하지 않았습니다.

동등성 행 수(v1 → v2, 헤더·구분선 제외): **기능·차이·결정 25 → 106행**, 앵커 표 포함 **32 → 113행**. 원작 상세 인벤토리 **0 → 80행**을 복원했고, 기존 3.2.x 및 포트 기능 17행을 모두 유지했으며, 화면 공급자 결정 1행을 추가했습니다. 첫 차이 표의 대역 5개·없음 2개와 상세 표의 모든 대역 행에 「유지보수자 승인 2026-12-02」를 기록했습니다.

v2 변경 파일 7개:

- `src/runtime.js`: 화면 공급자·경고 복원.
- `tests/runtime.test.js`: 화면 전용 및 기본 설정의 source/dist 회귀.
- `docs/token-cost-receipt-3.2.3-parity.md`: 전체 기능 행·결정·QA·검증 기록.
- `package.json`, `spindle.json`: 3.2.3-lv.1-v2 버전.
- `CHANGELOG.md`: 짧은 한국어 변경 이력.
- `dist/frontend.js`: 어댑터 수정 재빌드. `dist/backend.js`는 재빌드 후 기존과 바이트 동일합니다.
