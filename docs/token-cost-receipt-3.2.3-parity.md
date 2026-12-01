# Token Cost Receipt 3.2.3 → 3.2.3-lv.1-v1 동등성 표

## 없음 · 대역 (먼저 확인)

| 기능 | 상태 | 구현·한계 |
|---|---|---|
| Gemini native 실제 캐시 읽기·쓰기 | 대역 | 저장 카운터로 확인할 수 없어 0원으로 확정하지 않습니다. 토큰/금액 칸은 「미확인」이며 캐시 차감 없이 계산합니다. Google 및 Vertex Gemini native에 적용합니다. 원작 계산·화면 코드는 보존하고 표시만 앵커로 연결합니다. |
| Gemini native 실제 thinking 카운터 | 대역 | 양수인 `total − prompt − completion`만 추정값으로 전달하고 안내합니다. 호환 연결은 저장 raw reasoning을 보존하고 출력에 이중 합산하지 않습니다. |
| Marinara 메시지 metadata / Peek API | 대역 | Lumiverse의 저장 usage와 generationMetrics를 원작 generationInfo로 변환합니다. 최근 50개, tail 50개 및 최대 24회 단일 행 탐색만 사용합니다. Peek는 저장 usage 대역이며 prompt·전체 대화를 조회하지 않습니다. 원작 metadata 우선/옵션/15초 캐시/Peek 재시도 제한을 삭제하지 않습니다. |
| 화면 토큰·활성 Swipe·생성 상태 | 대역 | 원작 DOM 파서는 그대로 있습니다. 어댑터가 host 저장 usage와 swipe_id를 facade로 연결하고, host가 제공하는 aria-busy를 전달합니다. host 이벤트·revision 변경과 늦은 응답도 차단합니다. 원작의 화면 카운터 불일치 및 busy guards는 남아 있으며 host가 제공하지 않는 독립 화면 증거를 만들지 않습니다. |
| 요청별 장문 입력·누적 요청 수·처리 등급 | 대역 | generationMetrics의 tokensLastRequestInput/requestCount/serviceTier가 있을 때만 전달합니다. 없는 값은 추정하지 않습니다. v1 확장 보고에는 해당 필드가 없습니다. 원작 요청 수·처리 등급·장문 로직은 그대로 보존합니다. |
| 실제 Swipe 호출 시각 / 전체 청구 내역 | 없음 | swipe_dates가 제공되면 사용하고, 없으면 메시지 작성 시각을 사용합니다. 원작 대체 응답/현재 시각 추정 경고를 보존합니다. API 청구 내역을 가져오거나 생성 요청을 추가하지 않습니다. |
| 실제 API 캐시 보관 시간 | 없음 | 5m/1h/30m/12h 계산용 선택은 모두 보존합니다. 실제 보관 시간은 알 수 없는 경우가 있으며 원작 안내를 유지합니다. |
| 실호스트·실브라우저 확인 | 없음 | 이번 검증은 source/dist DOM과 저장 메시지 계약 시험입니다. 외부 호스트 소스·프로세스·실제 채팅·네트워크에 접근하지 않았습니다. 기존 외부 host parser 실행 시험은 로컬 계약 시험으로 교체했습니다. |

## 원본 보존

원작: [minikkeuen/Marinara-token-cost-receipt](https://github.com/minikkeuen/Marinara-token-cost-receipt), 3.2.3, 커밋 `3ffcf613f8b26cba82bbd60323bc2871229328d1`. 비공식 Lumiverse 포트, AGPL-3.0.

`src/vendor/token-cost-receipt-3.2.3/`의 26개 자산은 커밋과 바이트 동일합니다. calculator.js, CHANGELOG.md, CJS 시험 8개, README 2개, PRICING-SOURCES, manifest, LICENSE, 이미지 8개, presets.js, extension.js, .gitignore를 포함합니다. 기존 배포 범위와 같이 저장소 작업 지침 3파일은 확장 자산에서 제외합니다. vendor에는 수정된 파일을 쓰지 않습니다. 빌드 사본에만 아래 7개 앵커를 적용합니다.

`verify:original`은 upstream 트리와 핀의 자산 목록, vendor 전체 파일 목록, SHA-256, `git show` 바이트, 루트 LICENSE 및 앵커 유일성을 검사합니다. 원본 clone이 없으면 실패합니다. package pretest와 원본 시험 모두 이 검사를 실행합니다. 런타임 로드 순서는 **presets.js → calculator.js → extension.js**입니다.

## 3.2.x 기능 및 기존 기능

| 기능 | 상태 | 구현 / 검증 |
|---|---|---|
| calculator 분리 (3.2.0) | 있음 | 원작 순수 factory를 빌드에 그대로 포함합니다. hub는 profileFor/compute를 연결하여 같은 계산 경로를 사용합니다. 가격표·공식 복제 없음. |
| metadata 우선 (3.2.0) | 있음·입력 대역 | 기본 metadata=true 보존. RP·conversation 보완 옵션과 원작 설정 UI 보존. metadata만 켠 source/dist 영수증 시험. |
| stale Swipe guard (3.2.0) | 있음·입력 대역 | activeSwipeIndex, facade swipe, host busy, revision·epoch를 연결합니다. 빈 새 Swipe가 과거 usage를 계승하지 않고 pending 조회도 무효화합니다. 원작 stale/Peek guards와 원작 suite 보존. |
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
| screen-usage | `usage=usageFromScreen(messageElement);` → `const screen=!isConversation?usageFromScreen(messageElement):null;`. metadata 전에 선택 메시지를 제한 조회하고 저장 usage를 공급합니다. 옛 inferProvider 덮어쓰기는 제거합니다. |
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

- Bun 1.4.5, `bun run test` (pretest 포함): **144 통과 / 0 실패 / 2,851 assertions / 9 파일**. 원작 CJS **8 suite**는 수정 없이 각각 실행했습니다. suite 내부 assert는 Bun assertion 수에 포함되지 않습니다.
- `verify:original`: **26 파일 / 바이트 동일 26 / 원작 commit 비교 26 / 활성 앵커 7 / 문제 0**. STOP 1개는 위 TTL 안내 패치입니다.
- `bun run build`로 dist 두 파일을 생성했습니다. backend는 이전과 바이트 동일하며 frontend만 변경되었습니다. **`verify:dist` 통과**: 두 산출물의 메모리 재빌드 결과가 바이트 동일합니다.
- 신규 회귀: 저장 fixed, dated 공식 요율(경계 양쪽), 저장 preset/옛 snapshot, unknown/null, 턴 더하기/턴당만, 통화 분리, 현재/전체 채팅·시작/종료일, Gemini native 미확인, DeepSeek fixed/공휴일, metadata 우선, active Swipe와 pending 응답 무효화, busy state를 검증했습니다.
- 네트워크·호스트 버전 잠금 추가·커밋 없음. 기존 minimum_lumiverse_version은 변경하지 않았습니다. 원작 저작자·라이선스 표기는 유지하고 포트 저자 표기는 중립 문구로 바꾸었습니다. 로컬 홈 경로·개인 식별 문자열이 배포 파일에 포함되지 않는지 검사했습니다.

변경 파일 묶음:

- `src/vendor/token-cost-receipt-3.1.0/` 제거 → `src/vendor/token-cost-receipt-3.2.3/` 26개 원작 자산.
- `scripts/original-pins.json`, `scripts/verify-original.mjs`, `scripts/patches.mjs`, `scripts/build.mjs`.
- `src/hub-pricing.js`, `src/hub-ui.js`, `src/messages.js`, `src/runtime.js`, `src/usage.js`, `src/turn-price.js`.
- `tests/hub-pricing.test.js` 추가; `tests/runtime.test.js`, `tests/messages.test.js`, `tests/usage.test.js`, `tests/original.test.js`, `tests/host-blocker.test.js` 수정.
- `README.md`, `CHANGELOG.md`, `docs/extension-usage-hook-design.md`, 본 문서 추가 및 이전 parity 교체, `package.json`, `spindle.json`, `dist/frontend.js`.
- `src/usage-hub.js`, `src/extension-usage.js`, `src/sdk/report-usage.js`는 계약을 유지하며 관련 시험으로 연동을 검증했습니다.
