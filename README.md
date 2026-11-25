# Token Cost Receipt — Lumiverse port

Private personal Lumiverse/Spindle port of [minikkeuen/Marinara-token-cost-receipt](https://github.com/minikkeuen/Marinara-token-cost-receipt), original **3.1.0**, commit `6208dccbed669b417e4160675d486a02645895c8`.

Port version: **3.1.0-lv.1-v3**. Minimum Lumiverse: **1.2.5**.

The original receipt, help, source settings, model prices, 42 presets, exchange rates and pricing rules run from the preserved original source. The receipt icon appears in each assistant message footer. Minimal display uses the RP settings; bubble display uses the conversation setting. The backend stores per-user settings; the frontend adapts saved usage and runs the original UI. No new model requests are made.

Google-native and Vertex Gemini-native connections in Lumiverse 1.2.5 lose cache and thinking counters. As approved for this port, cache-read deduction is disabled for these receipts, and positive `total − prompt − completion` is treated as estimated thinking. Cache read/write token and cost cells show `미확인` using the existing native-usage flag. A separate note beside the receipt explains the unknown cache counts and estimated thinking. Compatible transports with measured zero cache tokens still show `0 tok`. OpenAI-compatible transports retain raw cache/reasoning fields and do not add reasoning to completion a second time. Vertex Anthropic and OpenAI modes are distinguished from native Gemini.

The price-settings TTL note points to Lumiverse’s Anthropic connection settings, where enabling prompt caching reveals the 5-minute/1-hour selector. The receipt selector controls pricing only. Source evidence is recorded in the parity table.

See the [complete parity table and six anchor patches](docs/token-cost-receipt-3.1.0-parity.md). All 23 vendor files, including the original screenshots and seven test suites, remain byte-identical. LICENSE is retained unchanged. The original repository instruction documents are not extension assets and are excluded.

## Use and verification

> **필수:** 생성 프리셋의 **Include Usage**(사용량 포함)를 켜야 합니다. 루미버스 기본값은 꺼져 있고, 꺼져 있으면 응답에 사용량이 저장되지 않아 영수증에 「저장된 generationInfo가 없습니다」가 뜹니다. 켠 뒤 새로 생성한 메시지부터 영수증이 나옵니다.

Install this directory using the host's Spindle extension installation workflow. `spindle.json` points to the included `dist/frontend.js` and `dist/backend.js`; no build dependencies are needed on the host.

For development (tested with Bun **1.4.4**, Node **26.12.0**):

```sh
bun install
bun run verify:original
bun run build
bun test
bun run verify:dist
```

`verify:original` requires the read-only source clone at `../token-cost-receipt-src`, or `UPSTREAM_RECEIPT`. It checks SHA-256 pins and original commit bytes, and fails if the source is unavailable. It runs in the package pretest and as a Bun test. The host compatibility test reads the Lumiverse 1.2.5 source at tag `v1.2.5`; `LUMIVERSE_SOURCE` can select the local source clone. It never checks out the tag. Original CJS suites run unchanged inside isolated module wrappers. `verify:dist` rebuilds in memory and compares both artifacts byte for byte.

The build uses only Bun. The DOM tests use `happy-dom@20.14.6`. In the constrained preparation environment dependency installation could not write its temporary directory, so tests used the same installed package from the neighboring port via an ignored relative `node_modules` link. No dependency code is vendored or shipped in dist.

## Limits and remaining host checks

Only small message reads are used: at most 50 recent stored messages, or a 50-row tail and at most 24 single-row probes for an older visible message. Source settings retain their original defaults. Peek is emulated with saved message usage, without downloading a prompt or whole conversation. Missing usage produces the original error rather than invented counts.

Live installation, real swipe/virtualization behavior, settings across host restarts, phone rendering, nonsecure Tailscale browser behavior and live exchange-rate access still need host validation. Automated HTTP-window DOM tests cover the original UI and built frontend, but do not measure real browser layout.

The future [extension usage reporting hook](docs/extension-usage-hook-design.md) is design only, with no runtime implementation.

Original author: **minikkeuen**. License: original [AGPL-3.0](LICENSE). Pricing presets are preserved source data, not an independent price update.
