# 확장 호출 사용량 허브 — 3.2.3-lv.2-v1

Lumiverse 1.2.5의 협력형 mailbox로 구현했다. 원작 영수증과 별개인 서랍 탭 패널이며, 다른 확장의 생성을 가로채지 않는다. 생산자가 도우미를 붙여 보고한 호출만 집계한다.

## 확인한 호스트 계약

- `src/spindle/worker-runtime.ts:3834`의 `spindle.rpcPool.sync/handle/read/unregister`를 사용한다. `read(endpoint)`에는 payload 인자가 없다. 짧은 endpoint 이름은 자신의 확장 식별자로 정규화된다(`src/spindle/shared-rpc.ts`).
- handler context의 `requesterExtensionId`는 호스트가 채우는 신뢰 가능한 **호출 확장 ID**다. 사용자 ID는 주어지지 않는다. pool은 전역 메모리에 있으며 재시작하면 등록/게시값이 사라진다(`src/spindle/shared-rpc-pool.service.ts`).
- 수신 endpoint가 없으면 `read()`는 `is not registered` 오류로 거부된다. handler 응답 제한은 10초다(`src/spindle/worker-host.ts`, `SHARED_RPC_REQUEST_TIMEOUT_MS`).
- `{requires: []}` 정책은 추가 권한 없이 읽기를 허용한다. 이것은 사용자 인증이나 호출 확장 allowlist를 대신하지 않는다.
- 호출 순서: 자신의 request channel에 sync → 상대 endpoint read → 상대가 requesterExtensionId allowlist 검사 → 호출자의 request를 read → nonce를 돌려주고 검증. 생산자는 호출을 직렬화해야 한다.
- `generate.raw/quiet`는 `usage: {prompt_tokens, completion_tokens, total_tokens, provider_raw?}`를 반환하지만 model/provider는 포함하지 않는다. 생산자는 실제 생성에 사용한 모델·공급자를 별도로 전달해야 한다. 현재 선택된 연결로 과거 호출을 추측하면 안 된다.
- Google native의 캐시 정보는 parser에서 유실된다(`src/llm/providers/google-response.ts`). Vertex native도 같은 방식으로 취급한다. Anthropic의 정규화 prompt에는 cache read/creation이 이미 포함되고 세부값은 `provider_raw`에 있다(`src/llm/providers/anthropic.ts:225`).

## 요청과 응답

1. 생산자가 `<producer>.usage-outbox`에 report를 `sync(..., {requires: []})`로 게시한다.
2. 생산자가 `read('token_cost_receipt_lv.report')`를 호출한다. 인자를 추가하지 않는다.
3. 영수증 handler는 **먼저** 호스트의 `requesterExtensionId`를 공유 허용 목록과 비교한다. 거부된 확장의 outbox는 읽지 않는다.
4. 허용된 경우 정확히 `<requesterExtensionId>.usage-outbox`를 읽고 UTF-8 크기와 스키마를 검사한다. 보고서가 주장하는 source/extensionId는 받지 않으며 저장 시 확장 ID를 호스트 context에서 붙인다.
5. 보고된 userId의 저장 큐에서 중복을 확인하고 저장한다. 저장 성공 후에만 accepted를 반환한다.
6. 응답 `{reportId,status:'accepted'|'duplicate'|'rejected',reason?}`의 reportId를 생산자가 검사한다. reportId가 nonce를 겸한다. outbox를 읽기 전 거부하거나 ID가 잘못된 경우 reportId는 null이다.

```js
{
  v: 1,
  reportId: 'unique-call-id',
  userId: 'opaque-user-id',
  chatId: 'opaque-chat-id', // 선택
  feature: '번역', // 예: 기억 정리
  model: 'gpt-5.5',
  provider: 'openai',
  connectionId: 'opaque-connection-id', // 선택
  usage: {
    prompt: 1000, completion: 200, total: 1200,
    cacheRead: 500, cacheWrite: 0, reasoning: 0, // 선택
    cacheUnknown: false // 선택
  },
  providerRaw: { prompt_tokens_details: { cached_tokens: 500 } }, // 선택
  at: '2026-11-26T00:00:00.000Z'
}
```

- `prompt`는 호스트의 정규화 prompt 값이다. Anthropic cache를 생산자가 미리 빼지 않는다. 어댑터가 한 번만 차감하여 원작의 순수 입력 계약으로 변환한다.
- usage 카운터는 음수가 아닌 안전한 정수다. 누락과 실제 0을 구분한다. native Gemini의 전체−입력−출력 양수 차이는 추론 추정으로 표시하며 원작의 출력 합산 경로를 사용한다. 호환 API의 reasoning은 출력에 다시 더하지 않는다.
- report 전체는 16 KiB, providerRaw는 4 KiB 이하 UTF-8 JSON이다. providerRaw는 깊이 4 이하의 숫자 카운터 객체만 허용한다. 임의 문자열·배열·본문·키·응답 텍스트는 수집하지 않는다. 미지의 top-level/usage 필드도 거부한다.
- 필수 문자열은 비어 있으면 안 된다. reportId/userId/chatId/connectionId 최대 128자, feature/provider 80자, model 256자. at는 ISO 날짜 문자열이며 미래 5분 초과와 유효하지 않은 시각을 거부한다.
- 거부 reason: `allowlist`, `schema`, `size-limit`, `provider-raw`, `expired`, `unavailable`. 내부 저장 경로나 예외 원문은 RPC 응답에 싣지 않는다.

## 허용 목록과 신뢰 경계

공유 허용 목록을 저장한 적이 없을 때 사용하는 기본값:

| 확장 | identifier |
|---|---|
| 번역 | `st_translator` |
| 기억 라이브러리 | `anon_memory_lv` |
| 세계 라이브러리 | `anon_world_lv` |
| 책 | `lumi_books_ko` |

저장된 `usage-allowlist.json`은 빈 목록도 기본값보다 우선하며 자동 변경하지 않는다. 패널의 수신·보존 설정에서 목록을 편집할 수 있고 빈 목록은 모두 거부한다. `spindle.storage`의 `usage-allowlist.json`에 저장되는 **공유 설정**으로 모든 사용자에게 적용되며 **operator/admin만 수정**할 수 있다. 일반 사용자는 읽기 전용이며 「관리자만 바꿀 수 있습니다」를 표시한다. 권한이 확인되기 전에도 편집은 잠겨 있다. 로드 실패 시 임의의 기본값으로 열지 않고 수신을 거부한다.


공유 설정 권한은 보고서 userId가 아니라 `onFrontendMessage`가 제공한 **인증된 프런트 사용자 ID**로 확인한다. 클라이언트의 role/userId/canEditShared 주장은 권한 근거로 사용하지 않는다. `src/usage-hub.js`가 전역 저장 큐 내부에서 매번 `spindle.users.getRole(userId)`를 조회한 뒤 operator/admin만 저장한다. 프런트에는 backend가 산출한 `canEditShared`를 보내 읽기 전용 상태를 결정한다. 보존과 턴당 가격은 사용자별 파일에 있으므로 해당 사용자가 변경할 수 있다. 그 외 공유 hub 설정은 없다.

호스트 소스 근거(읽기 전용 확인):

| 호스트 | API / 구현 |
|---|---|
| 1.2.5 생산 동등 빌드 `3d741483` | `src/spindle/worker-runtime.ts:4134`: `users.getRole(userId?)` → `user_get_role` 요청. 같은 파일 `:1033`에 확장 타입 선언 |
| 1.2.5 역할 판정 | `src/spindle/worker-host-presentation-api.ts:373`: DB user.role 조회, `:385`에서 owner→operator, admin→admin, 나머지→user |
| 1.3.0 | `src/spindle/worker-runtime.ts:4237`, `src/spindle/worker-host-presentation-api.ts:394`: 동일 계약 |

생산 동등 빌드에도 역할 API가 존재하므로 최초/소유자 계정 추정 fallback은 사용하지 않는다. 기능 탐지에서 API가 없거나 역할 조회가 실패/미확인 값을 반환하면 공유 저장을 거부한다. 최초 요청자를 소유자로 등록하는 동작은 없다.

**userId와 chatId는 호스트가 인증하지 않는다.** 허용된 생산자가 올바른 사용자·채팅을 제공한다고 신뢰한다. 악의적이거나 버그가 있는 허용 생산자는 다른 사용자의 ID로 보고할 수 있다. 이 기능은 결제 원장이나 인증 경계가 아니다. outbox도 `{requires: []}`인 공유 메모리이므로 다른 확장이 읽을 수 있다. 비밀값이나 본문을 보내지 않아야 한다. 도우미는 응답 후 outbox를 unregister하지만 프로세스 중단 시 즉시 정리를 보장하지 않는다.

프런트의 목록/설정 요청은 기존 `onFrontendMessage`의 호스트 userId로 격리하고 응답은 요청 세션으로만 보낸다. 허용 목록을 제외한 보고·턴당 설정·보존 설정은 사용자별 `extension-usage/<userId>.json`에 보관한다. 원작 `settings.json`과 섞지 않는다. 사용자 범위 설치에서는 호스트가 userStorage의 사용자 인자를 설치 소유자로 고정한다(`src/spindle/worker-host-storage-api.ts:249`). 이때도 논리적 사용자 분리를 유지하도록 파일도 userId별로 나눈다. userId는 영문·숫자·밑줄·하이픈 1–128자로 제한해 경로 요소 주입을 막는다. 파일 존재 여부를 먼저 확인하고, 기존 파일의 읽기/JSON 오류는 빈 기록으로 덮어쓰지 않는다.

## 중복과 보존

- 중복 키는 `(userId, requesterExtensionId, reportId)`다. producer 간 우연히 같은 ID와 다른 사용자의 ID를 서로 중복 처리하지 않는다.
- 사용자별 직렬 큐가 동시 보고·프런트 설정 저장을 조정한다. 저장 후 재시작해도 보존된 보고는 중복 처리한다.
- 기본 최근 2,000개 / 90일. 개수·일수는 양의 정수로 설정한다. 보고 수신, 목록 조회, 설정 저장 시 만료/초과 기록을 정리한다. 비활성 상태의 파일을 주기적으로 삭제하는 작업은 없다.
- 보존을 줄이면 오래된 기록을 삭제한다. 삭제/만료된 ID의 중복 기억도 사라진다. 보존 기간 밖의 재전송은 expired로 거부한다. 개수 제한으로 지워진 기간 내 기록을 다시 보내면 새 보고로 취급될 수 있다.
- 이는 저장량 제한이며 사용자 지출·토큰 소비·생성 횟수를 막는 한도가 아니다. 합계는 보존된 기록만 대상으로 한다.

## 원작 가격 엔진과 턴당 가격

`pricing-bridge` 앵커 패치로 원작 `compute/profileFor/currentPreset/effectivePreset/profileCurrency/money/won` 등을 연결합니다. `presets.js → calculator.js → extension.js` 순서로 로드하며 가격표·계산식을 복제하지 않습니다. `profileFor`는 원작 `resolveProfile`을 사용합니다. 공급자·모델별 저장 단가 → 보고 시각의 모델 공식 Standard 프리셋 → 미확인 순서입니다. 원작의 기존 전역 단가·일치 별칭·충돌 없는 legacy 단가 복구도 그대로 유지합니다. 모델 이름으로 실제 provider를 덮어쓰지 않습니다. 다른 경로나 처리 등급의 공식 가격은 참고 예상액으로 표시합니다.

`pricingMode: fixed`는 고정 단가이고 `preset`은 보고 시각의 공식 요율을 따릅니다. mode가 없는 옛 저장값은 원작처럼 완전한 날짜별 프리셋 snapshot과 정확히 일치할 때만 자동 요율로 해석합니다. 저장 내용을 다시 쓰지 않습니다. `at`가 역사적 요율·DeepSeek 시간대 판단의 기준이며 생산자는 원래 호출 시각을 보존해야 합니다. 과거 실제 청구액을 확정하지 않습니다.

미확인 모델의 tokenCost/total은 null로 전달합니다. 합계는 확인된 소계와 미확인 호출 수를 표시하며 미확인만 있는 범위를 0원으로 표시하지 않습니다. 미확인 토큰 비용에 턴당 금액을 더해도 적용 합계는 미확인입니다. 명시적인 「턴당만」은 토큰 비용을 제외하므로 그 금액(0 포함)은 확정된 설정값으로 표시합니다. 서로 다른 통화는 분리합니다. 현재/전체 채팅과 시작/종료일 필터는 보존된 보고에 적용합니다.

v1 보고 스키마는 그대로 유지합니다. 요청별 입력·요청 수·서비스 등급은 보고 필드에 없으므로 추정해서 추가하지 않습니다. 메시지 metadata에서는 해당 generationMetrics 필드가 실제 제공될 때만 전달합니다. native Gemini 캐시는 명시적인 보고 카운터가 있어도 미확인으로 유지하며 차감하지 않습니다.

턴당 가격은 실제 transport provider와 정규화 모델별로 사용자 저장한다. 빈칸=null이면 꺼짐이며 체크 상태도 적용하지 않는다. 0은 유효한 가격이다. 적용 합계는 `턴당 가격 + 토큰 비용`, 「토큰 요금 대신 턴당만」을 켜면 `턴당 가격`이다. 각 메시지의 선택된 생성/스와이프와 각 확장 보고를 한 번의 호출로 간주한다. 생산자의 재시도·배치에 여러 청구가 생겼다면 청구 단위마다 서로 다른 reportId로 보고해야 한다.

통화는 원작 모델 프로필/프리셋을 따르고 환율은 원작 저장 설정과 포맷 함수를 사용한다. 다른 통화끼리 원금 합산을 하지 않는다. 원작 DOM의 「턴 합계」는 보존된 토큰 합계다. `receipt-inline` 패치는 원작 body 생성 직후 렌더 훅에 body를 전달한다. 어댑터가 「턴 합계」 바로 아래에 「턴당」「적용 합계」「원화 예상액」을 표시하며 단독 과금일 때 「토큰 요금 제외」를 명시한다. 작은 「턴당 가격 설정」 링크는 원작의 `[data-act="close"]` 버튼을 클릭하여 focus/aria/request 정리를 거친 다음 같은 서랍 탭을 연다. 서랍 첫 pointerdown도 원작처럼 팝업을 닫는다. 가격이 꺼져 있으면 줄과 링크를 DOM에 넣지 않고, 0은 설정된 값으로 취급한다. Gemini 캐시 미확인 안내도 같은 훅에서 팝업 내부에 삽입한다. RP 화면 정보 경로는 추론 필드·합산·추정 안내를 제외하고 원작의 공급자·추론 미확인 경고를 표시한다. 별도 `.lv-turn-companion`은 제거했다. 원작의 위치/크기 CSS·placePanel·토큰 합계·가격표·계산식은 바꾸지 않는다.

서랍을 열면 현재 채팅의 최근 50개 store 메시지 중 마지막으로 사용량이 있는 assistant(`is_user === false`, system 제외)의 모델을 먼저 넣고, 원작 저장 프로필·확장 보고·저장된 턴당 설정의 모델도 함께 표시한다. 현재 채팅을 벗어난 메시지나 사용자 메시지는 제외한다. 원작 `pricing-bridge`는 프로필의 키/통화 목록도 제공한다. 팝업을 한 번도 열지 않아도 모델 설정이 가능하며 메시지 본문·전체 채팅 다운로드는 하지 않는다.

## 생산자 도우미

`src/sdk/report-usage.js`는 외부 import 없이 복사해서 쓸 수 있다.

```js
import { createUsageReporter } from './report-usage.js';
const reportUsage = createUsageReporter(spindle);

const result = await spindle.generate.raw(request);
await reportUsage(result, {
  userId, chatId, feature: '번역', model, provider, connectionId,
  // 재전송할 때는 같은 reportId와 원래 at를 유지한다.
});
// 원래 result를 그대로 사용한다.
```

호스트 결과에는 모델/공급자가 없으므로 생성에 실제 사용한 값을 넘긴다. 본문을 넘기지 않는다. 도우미는 raw 숫자 카운터만 추려 크기가 넘으면 raw를 생략한다. 같은 모듈의 같은 rpcPool에 대한 여러 reporter도 직렬화하며 대기 호출은 32개까지다. endpoint 부재·타임아웃·잘못된 결과·동기 예외는 호출자에게 throw하지 않고 건너뛴다. 응답 reportId 불일치도 무시한다. 자동 재시도나 영속 큐는 없으므로 비활성 기간의 사용량을 소급 수집하지 않는다. 서로 다른 도우미 복사본이 같은 outbox를 공유하지 않도록 생산자당 하나의 모듈을 사용해야 한다.

## 화면과 검증 범위

확장 서랍의 「토큰 영수증」 탭과 입력창 메뉴의 「토큰 영수증」 항목으로 접근한다. `src/entries.js`는 `ctx.ui.registerDrawerTab({id: 'token-receipt', title: '토큰 영수증', shortName: '영수증', keywords: [...]})`의 root에 허브를 넣고 메뉴에서는 handle의 `activate()`를 호출한다. 한국어·영어 검색어를 등록한다. `onActivate()`로 사용량을 갱신하며 종료 시 구독 해제 후 메뉴·탭 handle을 destroy한다. 기능 탐지와 예외 처리를 적용하고 API가 없으면 고정 UI로 대체하지 않는다. 1.2.5와 1.3.0의 `frontend/src/lib/spindle/loader.ts`, `placement-helper.ts`에서 같은 계약을 확인했다. 현재 채팅/전체 채팅, 시작일/종료일(브라우저 현지 날짜)로 집계하며 전체 범위는 chatId 없는 보고도 포함한다. 확장·기능별 호출 수, 입력/출력/전체 토큰, 통화별 예상액, 턴당 부분, 캐시 미확인과 모델별 산정 근거를 표시한다. 새 보고는 열기/새로고침으로 읽는다.

수신·중복·유효성·크기·사용자/세션 격리·보존·도우미 부재/직렬화·Gemini/Anthropic·턴당 계산을 자동 검증한다. source/dist DOM 시험에서 원작 가격·환율, 팝업 내부 추가 줄과 서랍 UI, 기간/채팅 필터, 통화 분리, 저장·재계산·종료 정리를 확인한다. 360/390/1280 폭의 source/dist DOM 시험에서 idle 고정 UI 부재, 허브가 drawer root 내부에 있음, 메뉴·탭·팝업 링크의 열기, 닫기·해제·API 부재를 확인한다. 우리 UI의 fixed/absolute/sticky 배치를 사용하지 않으며 캐시 안내·턴당 안내는 원작 팝업 본문, 오류는 서랍 저장 버튼 근처와 현재 모델의 팝업 inline 영역에 둔다. backend의 시작/저장 오류는 기능 탐지한 `spindle.toast.error(message,{userId,title})`로도 해당 사용자에게 알린다(1.2.5 `src/spindle/worker-runtime.ts:4433`, 1.3.0 `:4538`). 프런트 ctx에는 같은 toast API가 확인되지 않아 backend API를 사용한다. toast 부재/오류나 서버 응답 실패에도 inline 안내를 유지하며 오류 원문을 toast에 노출하지 않는다. 턴당 꺼짐 시 기존 본문과 동일함, 켬/단독/0 요금, 설정 링크, 팝업 style 유지, 최초 서랍 열기 및 빈 채팅의 저장 프로필 목록도 검증한다. Lumiverse 1.3.0의 실호스트·실브라우저 QA는 영수증 항목 1–6을 통과했다(2026-12-01). 생산자 도우미 연결은 별도 연동 확인이 필요하다.
