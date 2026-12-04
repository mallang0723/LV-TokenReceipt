# Token Cost Receipt — Lumiverse port

Unofficial Lumiverse/Spindle port of [minikkeuen/Marinara-token-cost-receipt](https://github.com/minikkeuen/Marinara-token-cost-receipt), original **3.2.3**, commit `3ffcf613f8b26cba82bbd60323bc2871229328d1`.

Port version: **3.2.3-lv.2-v1**. Minimum Lumiverse: **1.2.5**.

The original receipt, help, source settings, model prices, 48 dated presets, exchange rates and pricing rules run from the preserved original source. The receipt icon appears in each assistant message footer. Both displays prefer stored metadata. Minimal display uses RP fallback settings; bubble display uses the conversation Peek fallback setting. The backend stores per-user settings and cooperative extension usage reports; the frontend adapts saved usage and runs the original UI. No new model requests are made.

Google-native and Vertex Gemini-native connections in Lumiverse 1.2.5 lose cache and thinking counters. Cache-read deduction is disabled for these receipts. Stored usage estimates thinking from positive `total − prompt − completion`; RP screen usage uses only the screen output count and shows the original unknown-provider/reasoning warning. Cache read/write token and cost cells show `미확인` on both paths. An inline note inside the original receipt popup explains unknown cache counts and, for stored usage, estimated thinking. Compatible transports with measured zero cache tokens still show `0 tok`. OpenAI-compatible transports retain raw cache/reasoning fields and do not add reasoning to completion a second time. Vertex Anthropic and OpenAI modes are distinguished from native Gemini.

The original price-settings TTL note and all four choices are preserved: Claude/Kimi 5m/1h and OpenAI 30m/12h. The receipt selector controls pricing only; actual host cache duration may be unavailable.

See the [complete parity table, seven active patches and one stopped patch](docs/token-cost-receipt-3.2.3-parity.md). All 26 vendor files, including the original screenshots and eight test suites, remain byte-identical. LICENSE is retained unchanged.

## Use and verification

> **필수:** 생성 프리셋의 **Include Usage**(사용량 포함)를 켜야 합니다. 루미버스 기본값은 꺼져 있고, 꺼져 있으면 응답에 사용량이 저장되지 않아 영수증에 「현재 응답의 저장된 사용량을 확인하지 못했습니다」가 뜹니다. 켠 뒤 새로 생성한 메시지부터 영수증이 나옵니다.

Install this directory using the host's Spindle extension installation workflow. `spindle.json` points to the included `dist/frontend.js` and `dist/backend.js`; no build dependencies are needed on the host.

For development (tested with Bun **1.4.5**, Node **26.12.0**):

```sh
bun install
bun run verify:original
bun run build
bun run test
bun run verify:dist
```

`verify:original` requires a read-only clone of the original repository; set `UPSTREAM_RECEIPT` to its location. It checks SHA-256 pins and original commit bytes, and fails if the source is unavailable. It runs in the package pretest and as a Bun test. Host compatibility tests use synthetic saved-message contracts. Original CJS suites run unchanged inside isolated module wrappers. `verify:dist` rebuilds in memory and compares both artifacts byte for byte.

The build uses only Bun. The DOM tests use `happy-dom@20.14.6`.

## Limits and remaining host checks

Only small message reads are used: at most 50 recent stored messages, or a 50-row tail and at most 24 single-row probes for an older visible message. Source settings retain their original defaults, including stored metadata preference. Stored usage preserves provider identity and active swipe metadata; RP screen usage uses `unknown` for the provider, as in the original. Peek is emulated with saved message usage, without downloading a prompt or whole conversation. Missing usage produces the original error rather than invented counts.

Host/browser QA passed receipt checks 1–6 on Lumiverse 1.3.0 on 2026-12-01. Host restarts, phone rendering and live exchange-rate access need separate validation. Automated HTTP-window DOM tests cover the original UI and built frontend, but do not measure real browser layout.

## 우리 기능: 확장 호출 · 턴당 가격

확장 서랍의 **「토큰 영수증」** 탭(짧은 이름 「영수증」) 또는 입력창 메뉴의 **「토큰 영수증」** 항목으로 엽니다. 허브는 서랍 탭 내부에 표시됩니다. 3.1.0-lv.2-v2에서는 입력창을 가리던 상시 고정 버튼을 제거했습니다. 서랍·메뉴 API가 없는 환경에서도 떠 있는 대체 버튼을 만들지 않습니다.

- **확장 호출:** 현재 채팅 또는 전체 채팅과 시작일·종료일을 선택하면 확장/기능별 호출 수·토큰·예상 비용을 볼 수 있습니다. 새 보고는 열기/새로고침으로 읽습니다. 원작 계산기로 저장 단가를 우선 사용하고, 없으면 보고 시각의 모델 공식 Standard 요율을 적용합니다. 단가가 없는 모델은 0원 대신 미확인으로 표시하며, 일부만 확인된 집계는 확인된 소계와 미확인 호출 수를 나눠 표시합니다. native Gemini 캐시는 「미확인」이며 읽기 차감을 하지 않습니다.
- **턴당 가격:** 서랍의 모델 선택기에서 입력합니다. 팝업을 열기 전에도 현재 채팅의 최근 assistant 사용량과 저장된 가격 프로필로 목록을 채웁니다. 빈칸은 끔, 숫자 0은 유효한 값입니다. 기본은 토큰 비용에 턴당 가격을 더하며, **「토큰 요금 대신 턴당만」**을 켜면 턴당 가격만 적용합니다. 메시지와 확장 호출에 공통 적용합니다. 원작 「턴 합계」는 토큰 비용 그대로이고 턴당 가격이 설정된 모델만 원작 팝업의 「턴 합계」 바로 아래에 **턴당·적용 합계·원화 예상액**과 「턴당 가격 설정」 서랍 링크를 표시합니다. 꺼져 있으면 추가 줄과 링크가 없습니다. Gemini 캐시 미확인 안내도 팝업 내부에 표시합니다. 별도 companion은 제거했고 원작 팝업의 위치·크기 CSS는 유지합니다. 설정 링크는 원작 닫기 버튼을 통해 팝업을 먼저 닫고 서랍을 엽니다. 저장 실패는 해당 사용자에게 호스트 toast로 알리고, 서랍 저장 버튼 근처와 해당 팝업의 턴당 줄에도 오류를 표시합니다. toast API가 없어도 inline 오류를 유지합니다.
- **통화:** 원작의 모델 통화와 저장 환율을 사용합니다. 통화가 다르면 별도로 합산합니다. 설정 변경은 보존된 보고를 현재 설정으로 다시 계산하므로 확정 청구 내역은 아닙니다.
- **보존:** 사용자별 최근 2,000개 / 90일이 기본이며 설정에서 바꿀 수 있습니다. 보존을 줄이면 오래된 보고가 삭제됩니다. 지출이나 생성 횟수 제한이 아니며, 합계에는 보존된 보고만 포함됩니다.

**신뢰 모델:** Lumiverse RPC는 호출 확장의 ID만 보증합니다. 보고서의 `userId`와 `chatId`는 호스트 인증값이 아니며 **허용된 생산자를 신뢰**합니다. 기본 허용 식별자는 `st_translator`, `anon_memory_lv`, `anon_world_lv`, `lumi_books_ko`입니다. 저장된 `usage-allowlist.json`이 있으면 기본값보다 우선하며 자동 변경하지 않습니다. 허용 목록은 **모든 사용자 공통 설정**으로 **관리자·운영자만 저장**할 수 있습니다. 일반 사용자는 값을 읽을 수 있지만 「관리자만 바꿀 수 있습니다」 안내와 함께 편집이 잠깁니다. backend가 호스트의 `spindle.users.getRole(userId)`로 저장 직전에 권한을 확인합니다. 역할 API가 없거나 실패하면 공유 설정 저장을 거부합니다. 이와 별도로 보고·보존·턴당 가격은 사용자별 저장입니다. outbox는 공유 메모리에서 추가 권한 없이 읽을 수 있으므로 본문·비밀값을 보내지 않아야 합니다.

다른 확장에는 [생산자 도우미](src/sdk/report-usage.js)를 복사하고 실제 생성 결과와 알려진 모델/공급자로 호출해야 합니다. 허용 목록에 있다고 자동 수집되지 않습니다. 도우미는 수신 확장이 꺼져 있거나 오류가 나도 생성 호출자에게 throw하지 않습니다. [RPC 계약·스키마·보존·신뢰 경계](docs/extension-usage-hook-design.md)에 연동 예제가 있습니다.

Original author: **minikkeuen**. License: original [AGPL-3.0](LICENSE). Pricing presets are preserved source data, not an independent price update.

## 변경 이력 — 3.2.3-lv.2-v1

- 밝은 테마 글자색을 호스트 색상 변수에 맞추고 입력·버튼·표·안내문과 원작 팝업의 가독성을 개선했습니다.
- 기본 허용 확장을 `st_translator`, `anon_memory_lv`, `anon_world_lv`, `lumi_books_ko`로 변경했습니다. 저장된 허용 목록은 유지합니다.

### 3.2.3-lv.1

- RP 화면 정보는 원작대로 화면 출력 토큰만 계산하며 추론 추정 안내를 표시하지 않습니다. 공급자·추론 미확인 경고와 Gemini 캐시 미확인 표시는 유지합니다.
- 전체 변경 이력은 [CHANGELOG](CHANGELOG.md)를 참고하세요.

### 3.2.3-lv.1-v1

- 원작 3.2.3의 새 모델·가격과 역사적 요율을 반영했습니다. GPT-6.2 Astra/Sol, Gemini 4 Neon, Sonnet 5.5 캐시 읽기 인하와 OpenAI 30m/12h 캐시 쓰기를 포함합니다.
- 메시지 영수증과 「확장 호출」 모두 저장 단가가 없으면 메시지/보고 날짜의 공식 Standard 요율을 자동 적용합니다. 모르는 단가는 미확인으로 표시합니다.
- 공식 프리셋을 그대로 저장하면 날짜별 공식 요율을 따르고, 직접 수정한 단가는 고정으로 저장합니다. 기존 저장값은 덮어쓰지 않습니다. 「턴당 가격」의 더하기/턴당만 동작을 유지합니다.
- 저장 metadata 우선 조회와 오래된 Swipe 응답 차단을 연결했습니다. 자세한 변경 및 중단한 TTL 패치는 [CHANGELOG](CHANGELOG.md)와 동등성 표를 참고하세요.
