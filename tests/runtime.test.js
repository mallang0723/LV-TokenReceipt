import { test, expect } from 'bun:test';
import { Window } from 'happy-dom';
import { readFileSync } from 'node:fs';
import { applyPatches } from '../scripts/patches.mjs';
import { mount } from '../src/runtime.js';
import { start } from '../src/backend.js';
import { uid } from '../src/storage.js';

const vendor = 'src/vendor/token-cost-receipt-3.2.3/';
const original = readFileSync(vendor + 'presets.js', 'utf8') + '\n' + readFileSync(vendor + 'calculator.js', 'utf8') + '\n' + applyPatches(readFileSync(vendor + 'extension.js', 'utf8'));
const tick = () => new Promise(resolve => setTimeout(resolve, 20));
const msg = (id = 'm1', provider = 'google', model = 'gemini-4-argon') => ({ id, chat_id: 'chat1', is_user: false, swipe_id: 0,
  send_date: 1794000000, index_in_chat: 1, extra: { generationMetrics: { provider, model },
    usage: { prompt_tokens: 1000, completion_tokens: 200, total_tokens: 1700 } } });

async function harness({ bubble = false, rows = [msg()], sources, failStorage = false, compiled = false, hubState = {}, width = 390, missingUI = false, profiles = {}, role = 'admin', hostToast = false } = {}) {
  const win = new Window({ url: 'http://tailscale.test', width, height: 844,
    settings: { enableJavaScriptEvaluation: true, suppressInsecureJavaScriptEnvironmentWarning: true } });
  const net = [], writes = [], events = new Map(), backendListeners = new Set();
  let activeChat = 'chat1', stateHandler;
  let saved = { config: { sources, profiles, fxRates: {
    USD: { rate: 1300, updatedAt: Date.now() }, CNY: { rate: 180, updatedAt: Date.now() },
  } } };
  win.fetch = async (url, init) => {
    net.push({ url, init });
    return new Response(JSON.stringify({ rates: { KRW: 1400 }, date: '2026-11-25' }));
  };
  let savedHub = structuredClone(hubState), failHubSave = false;
  const toasts = [];
  let backend;
  const off = start({
    users: { async getRole() { return role; } },
    toast: hostToast ? { error(message, options) { toasts.push([message, options]); } } : undefined,
    onFrontendMessage(fn) { backend = fn; return () => {}; },
    userStorage: {
      async exists() { return true; },
      async getJson(path) { if (failStorage) throw new Error('offline'); return path.startsWith('extension-usage/') ? savedHub : saved; },
      async setJson(path, value, options) { if (failHubSave && path.startsWith('extension-usage/')) throw new Error('save offline'); writes.push({ path, value, options }); if (path.startsWith('extension-usage/')) savedHub = structuredClone(value); else saved = structuredClone(value); },
    },
    sendToFrontend(frame, userId, options) { for (const listener of backendListeners) listener(frame); },
  });
  const drawerRoot = win.document.createElement('div'); drawerRoot.hidden = true;
  const inputBar = win.document.createElement('div'); inputBar.dataset.component = 'InputBar';
  const input = win.document.createElement('textarea'); inputBar.append(input);
  const menu = win.document.createElement('button'); menu.textContent = 'host menu'; inputBar.append(menu);
  win.document.body.append(inputBar, drawerRoot);
  const activated = new Set(), entryClicks = new Set();
  let tabOptions, actionOptions, tabDestroyed = false, actionDestroyed = false;
  const activationPopupHidden = [];
  const activateTab = () => { activationPopupHidden.push(win.document.getElementById('mari-token-receipt')?.hidden); drawerRoot.hidden = false; for (const fn of activated) fn(); };
  menu.onclick = () => { for (const fn of entryClicks) fn(); };
  const ui = {
    registerDrawerTab(options) {
      tabOptions = options;
      return { root: drawerRoot, activate: activateTab,
        onActivate(fn) { activated.add(fn); return () => activated.delete(fn); },
        destroy() { tabDestroyed = true; drawerRoot.remove(); } };
    },
    registerInputBarAction(options) {
      actionOptions = options;
      return { onClick(fn) { entryClicks.add(fn); return () => entryClicks.delete(fn); },
        destroy() { actionDestroyed = true; menu.remove(); } };
    },
  };
  const ctx = {
    ui: missingUI ? undefined : ui,
    getActiveChat: () => ({ chatId: activeChat }),
    messages: { getRecent(limit) { expect(limit).toBe(50); return rows.slice(-limit); } },
    state: { subscribe(id, fn) { expect(id).toBe('chat.active'); stateHandler = fn; return () => {}; } },
    events: { on(name, fn) { events.set(name, fn); return () => events.delete(name); } },
    onBackendMessage(fn) { backendListeners.add(fn); return () => backendListeners.delete(fn); },
    sendToBackend(frame) { backend(frame, 'user1', 'session1'); },
  };
  const card = win.document.createElement('div'); card.dataset.component = bubble ? 'BubbleMessage' : 'MinimalMessage';
  card.dataset.messageId = 'm1'; card.dataset.part = 'character';
  card.innerHTML = '<span>#1</span><span data-spindle-mount="message_footer"></span>';
  win.document.body.append(card);
  const cleanup = compiled
    ? new win.Function('ctx', readFileSync('dist/frontend.js', 'utf8').replace(/export\s*\{[^}]*\};?/g, '') + '\nreturn setup(ctx);')(ctx)
    : mount(ctx, original, win);
  await cleanup.ready; await tick();
  return { win, card, rows, net, writes, events, drawerRoot, input, inputBar, toasts, activationPopupHidden,
    failHubSave(value) { failHubSave = value; },
    entries: () => ({ tabOptions, actionOptions, tabDestroyed, actionDestroyed, listeners: activated.size + entryClicks.size }),
    async openHub() { menu.click(); await tick(); },
    async activateTab() { activateTab(); await tick(); },
    root: () => win.document.getElementById('mari-token-receipt'),
    button: () => card.querySelector('.mari-token-receipt-message-button'),
    async click(selector) { const el = selector ? win.document.querySelector(selector) : this.button(); expect(el).toBeTruthy(); el.click(); await tick(); },
    async switchChat(value) { activeChat = value; stateHandler(); await tick(); },
    async stop() { cleanup(); off(); await tick(); await win.happyDOM.close(); },
  };
}

test('original receipt, help, settings, dated presets, save/recalculate and inline native note', async () => {
  const h = await harness();
  try {
    expect(h.button()).toBeTruthy(); expect(h.net).toHaveLength(0);
    await h.click();
    expect(h.root().hidden).toBe(false);
    expect(h.root().textContent).toContain('700 tok');
    expect(h.root().querySelectorAll('.tr-usage')[1].textContent).toContain('미확인');
    expect(h.root().textContent).toContain('Gemini 직접 연결');
    const note = h.win.document.querySelector('.lv-receipt-note');
    expect(note.hidden).toBe(false); expect(note.textContent).toContain('캐시 토큰 미확인');
    expect(note.parentElement).toBe(h.root().querySelector('.tr-body'));
    expect(h.root().querySelector('.tr-total').nextElementSibling).toBe(note);
    await h.click('[data-act="help"]'); expect(h.root().textContent).toContain('간단 설정'); expect(note.isConnected).toBe(false);
    await h.click('[data-act="settings"]');
    expect(h.root().querySelector('[name="rpScreen"]').checked).toBe(true);
    expect(h.root().querySelector('[name="rpPeekFallback"]').checked).toBe(false);
    expect(h.root().querySelector('[name="conversationPeek"]').checked).toBe(true);
    await h.click('[data-act="save-sources"]'); expect(h.writes.at(-1).options.userId).toBe('user1');
    await h.click('[data-act="settings"]');
    await h.click('[data-act="load-preset"]');
    await h.click('[data-act="save"]');
    expect(h.writes.at(-1).value.config.profiles['google::gemini-4-argon']).toBeTruthy();
    expect(h.root().textContent).not.toContain('단가가 0입니다');
    expect(h.net).toHaveLength(0);
    await h.click('[data-act="fx"]'); expect(h.net).toHaveLength(1);
    expect(h.net[0].url).toContain('frankfurter');
    expect(h.net[0].init.credentials).toBe('omit');
    await h.click('[data-act="close"]'); expect(h.root().hidden).toBe(true); expect(note.isConnected).toBe(false);
  } finally { await h.stop(); }
});

test('bubble conversation Peek uses stored usage; raw compatible counters do not add reasoning twice', async () => {
  const m = msg('m1', 'custom', 'gemini-4-argon');
  m.extra.usage.provider_raw = { prompt_tokens_details: { cached_tokens: 800 }, completion_tokens_details: { reasoning_tokens: 500 } };
  const h = await harness({ bubble: true, rows: [m] });
  try {
    await h.click();
    expect(h.root().textContent).toContain('custom · gemini-4-argon');
    expect(h.root().textContent).toContain('800 tok'); expect(h.root().textContent).toContain('200 tok');
    expect(h.root().textContent).not.toContain('700 tok'); expect(h.net).toHaveLength(0);
  } finally { await h.stop(); }
});

for (const compiled of [false, true]) {
  for (const bubble of [false, true]) {
    for (const [provider, model, unknown] of [
      ['google', 'gemini-4-argon', true],
      ['google_vertex', 'google/gemini-4-argon', true],
      ['openrouter', 'google/gemini-4-argon', false],
      ['google_vertex', 'anthropic/claude-haiku-5-5', false],
      ['google_vertex', 'deepseek/deepseek-v4-pro', false],
    ]) {
      test(`cache cells: ${compiled ? 'dist' : 'source'} ${bubble ? 'Peek' : 'RP'} ${provider} ${model}`, async () => {
        const m = msg('m1', provider, model);
        m.extra.usage.provider_raw = { prompt_tokens_details: { cached_tokens: 0 } };
        const h = await harness({ compiled, bubble, rows: [m] });
        const check = () => {
          const rows = h.root().querySelectorAll('.tr-usage');
          expect(rows).toHaveLength(4);
          for (const row of [rows[1], rows[2]]) {
            expect(row.querySelector('.tr-tokens').textContent).toBe(unknown ? '미확인' : '0 tok');
            expect(row.querySelector('b').textContent).toBe(unknown ? '미확인' : 'USD 0.000000');
          }
          expect(rows[0].textContent).toContain('1,000 tok');
          expect(rows[3].textContent).toContain(unknown ? '700 tok' : '200 tok');
        };
        try {
          await h.click(); check();
          await h.click('[data-act="load-preset"]');
          await h.click('[data-act="save"]'); check();
          expect(h.net).toHaveLength(0);
        } finally { await h.stop(); }
      });
    }
  }
  test(`Anthropic TTL guidance: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled, rows: [msg('m1', 'anthropic', 'claude-haiku-5-5')] });
    try {
      await h.click();
      const note = h.root().querySelector('[data-field="cache-ttl-note"]');
      expect(note.hidden).toBe(false);
      expect(note.textContent).toBe('실제 연결의 캐시 보관 시간과 맞춰 선택하세요. 이 설정은 비용 계산용이며 API 설정을 변경하지 않습니다.');
    } finally { await h.stop(); }
  });
  for (const [provider, bubble] of [['custom', false], ['openrouter', false], ['custom', true]]) {
    for (const [model, threshold, total] of [
      ['gpt-5.5', 272000, '3.0090'],
      ['claude-haiku-5-5', 100000, '0.1505'],
      ['gemini-3.1-pro-preview', 200000, '1.2036'],
    ]) {
      test(`provider isolation with official reference rates: ${compiled ? 'dist' : 'source'} ${bubble ? 'Peek' : 'RP'} ${provider} + ${model} at 300K`, async () => {
        const m = msg('m1', provider, model);
        m.extra.usage = { prompt_tokens: 300000, completion_tokens: 200, total_tokens: 300200 };
        const h = await harness({ compiled, bubble, rows: [m] });
        try {
          await h.click();
          expect(h.root().querySelector('.tr-title').textContent).toBe(`${provider} · ${model}`);
          h.root().querySelector('[name="preset"]').value = model;
          await h.click('[data-act="load-preset"]');
          await h.click('[data-act="save"]');
          expect(h.root().querySelector('.tr-tier').textContent).toBe(`장문 요금 적용: 요청 입력 ${threshold.toLocaleString()}토큰 초과`);
          expect(h.root().querySelector('.tr-total').textContent).toContain(`USD ${total}`);
          expect(h.writes.at(-1).value.config.profiles[`${provider}::${model}`]).toBeTruthy();
          expect(h.net).toHaveLength(0);
        } finally { await h.stop(); }
      });
    }
  }
}

test('conversation checkbox remains effective and has original error text', async () => {
  const h = await harness({ bubble: true, sources: { metadata: false, conversationPeek: false } });
  try { await h.click(); expect(h.root().textContent).toContain('현재 응답의 저장된 사용량을 확인하지 못했습니다.'); }
  finally { await h.stop(); }
});

test('Escape, outside pointer and repeated icon click close the original dialog', async () => {
  const h = await harness();
  try {
    await h.click(); await h.click(); expect(h.root().hidden).toBe(true);
    await h.click(); h.win.document.dispatchEvent(new h.win.KeyboardEvent('keydown', { key: 'Escape' })); await tick();
    expect(h.root().hidden).toBe(true);
    await h.click(); h.win.document.body.dispatchEvent(new h.win.PointerEvent('pointerdown', { bubbles: true })); await tick();
    expect(h.root().hidden).toBe(true); expect(h.net).toHaveLength(0);
    for (let n = 0; n < 30; n++) { const span = h.win.document.createElement('span'); h.card.append(span); span.remove(); }
    await tick(); expect(h.net).toHaveLength(0);
  } finally { await h.stop(); }
});

test('native cache deduction stays zero even with a saved subtract-both profile', async () => {
  const h = await harness();
  try {
    await h.click();
    for (const [name, value] of Object.entries({ input: '2', read: '100', write: '100', output: '10', adjustment: 'subtract-both' })) {
      h.root().querySelector(`[name="${name}"]`).value = value;
    }
    await h.click('[data-act="save"]');
    expect(h.root().querySelector('.tr-total').textContent).toContain('USD 0.009000');
    expect(h.root().querySelector('.tr-usage').textContent).toContain('1,000 tok');
  } finally { await h.stop(); }
});

test('RP source controls, missing usage, swipes and chat switching keep original flows', async () => {
  const h = await harness({ sources: { metadata: false, rpScreen: false, rpPeekFallback: false } });
  try {
    await h.click(); expect(h.root().textContent).toContain('현재 응답의 저장된 사용량을 확인하지 못했습니다.');
    await h.click('[data-act="settings"]');
    h.root().querySelector('[name="rpPeekFallback"]').checked = true;
    await h.click('[data-act="save-sources"]'); await h.click('[data-act="close"]'); await h.click();
    expect(h.root().textContent).toContain('700 tok');
    h.rows[0].swipe_id = 1; h.rows[0].extra.usage = { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 };
    h.events.get('MESSAGE_SWIPED')({ chatId: 'chat1' }); await tick();
    expect(h.root().hidden).toBe(true); await h.click(); expect(h.root().textContent).toContain('20 tok');
    await h.switchChat('chat2'); expect(h.root().hidden).toBe(true);
    expect(h.win.document.querySelector('.lv-receipt-note:not([hidden])')).toBeNull();
  } finally { await h.stop(); }
});

test('disable removes original and adapter UI, subscriptions and buttons', async () => {
  const h = await harness(); await h.click(); await h.stop();
  expect(h.win.document.querySelector('#mari-token-receipt')).toBeNull();
  expect(h.win.document.querySelector('.lv-receipt-bridge')).toBeNull(); expect(h.events.size).toBe(0);
});

test('host extension removal runs the same complete teardown', async () => {
  const h = await harness();
  try {
    const manifest = JSON.parse(readFileSync('spindle.json', 'utf8'));
    h.events.get('SPINDLE_EXTENSION_STATUS')({ name: manifest.name, operation: 'removed' }); await tick();
    expect(h.root()).toBeNull(); expect(h.button()).toBeNull(); expect(h.events.size).toBe(0);
  } finally { await h.stop(); }
});

test('nonsecure request IDs work with and without getRandomValues', () => {
  expect(uid({ getRandomValues: x => { x.fill(123); return x; } })).toBeTruthy();
  expect(uid({})).not.toBe(uid({}));
});

test('startup storage failure is visible and does not overwrite saved settings', async () => {
  const h = await harness({ failStorage: true });
  try { expect(h.root()).toBeNull(); expect(h.win.document.querySelector('.lv-receipt-status').hidden).toBe(false); expect(h.writes).toHaveLength(0); }
  finally { await h.stop(); }
});

test('built frontend entry executes the original in an HTTP window and cleans up', async () => {
  const h = await harness({ compiled: true });
  try { await h.click(); expect(h.root().textContent).toContain('700 tok'); expect(h.card.dataset.tokenReceiptTimestamp).toBeUndefined(); }
  finally { await h.stop(); }
});

for (const compiled of [false, true]) {
  test(`inline turn price and extension hub use original prices and FX: ${compiled ? 'dist' : 'source'}`, async () => {
    const base = { v: 1, reportId: 'r1', userId: 'user1', chatId: 'chat1', extensionId: 'st_translator', feature: '번역',
      model: 'gpt-5.5', provider: 'openai', usage: { prompt: 1000, completion: 200, total: 1200 }, at: new Date().toISOString() };
    const h = await harness({ compiled, rows: [msg('m1', 'openai', 'gpt-5.5')], hubState: {
      reports: [base, { ...base, reportId: 'r2', chatId: 'chat2', at: new Date(Date.now() - 5 * 86400000).toISOString() },
        { ...base, reportId: 'r3', chatId: undefined, model: 'gemini-3.1-pro-preview', provider: 'google', usage: { prompt: 1000, completion: 200, total: 1700 } }],
    } });
    const field = name => h.win.document.querySelector(`[data-hub="${name}"]`);
    const turnLine = () => h.root().querySelector('.lv-turn-line');
    try {
      await h.click();
      expect(turnLine()).toBeNull();
      h.root().querySelector('[name="preset"]').value = 'gpt-5.5';
      await h.click('[data-act="load-preset"]'); await h.click('[data-act="save"]');
      expect(h.root().querySelector('.tr-total').textContent).toContain('USD 0.0110');
      await h.openHub();
      expect(field('rows').textContent).toContain('1회'); expect(field('rows').textContent).toContain('1,200 tok');
      expect(field('summary').textContent).toContain('USD 0.0110'); expect(field('summary').textContent).toContain('14.30');
      field('price').value = '0.5'; await h.click('[data-hub="save-turn"]');
      expect(turnLine().textContent).toContain('USD 0.5110');
      expect(field('summary').textContent).toContain('USD 0.5110');
      // The original total stays token-only; the following line names the combined amount.
      expect(h.root().querySelector('.tr-total').textContent).toContain('USD 0.0110');
      expect(h.root().querySelector('.tr-total').nextElementSibling).toBe(turnLine());
      field('only').checked = true; await h.click('[data-hub="save-turn"]');
      expect(turnLine().textContent).toContain('토큰 요금 제외'); expect(turnLine().textContent).toContain('USD 0.5000');
      expect(field('summary').textContent).toContain('USD 0.5000');
      field('price').value = ''; await h.click('[data-hub="save-turn"]');
      expect(turnLine()).toBeNull(); expect(field('summary').textContent).toContain('USD 0.0110');
      field('scope').value = 'all'; field('scope').dispatchEvent(new h.win.Event('change'));
      expect(field('rows').textContent).toContain('3회'); expect(field('rows').textContent).toContain('캐시 미확인');
      expect(field('summary').textContent).toContain('USD 0.0324');
      const date = new Date(Date.now() - 2 * 86400000);
      field('from').value = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
      field('from').dispatchEvent(new h.win.Event('change'));
      expect(field('rows').textContent).toContain('2회'); expect(field('summary').textContent).toContain('USD 0.0214');
      // A model price/currency update in the original immediately updates both sibling views.
      h.root().querySelector('[name="currency"]').value = 'CNY';
      await h.click('[data-act="save"]');
      expect(field('summary').textContent).toContain('CNY 0.0110'); expect(field('summary').textContent).toContain('USD 0.0104');
      expect(field('summary').textContent).toContain('1.98');
      await h.switchChat('chat2'); expect(h.win.document.querySelector('.lv-turn-companion:not([hidden])')).toBeNull();
      field('scope').value = 'chat'; field('scope').dispatchEvent(new h.win.Event('change'));
      expect(field('rows').textContent).toContain('없습니다');
      expect(h.net).toHaveLength(0);
    } finally { await h.stop(); }
    expect(h.win.document.querySelector('.lv-usage-panel')).toBeNull();
  });
}

for (const compiled of [false, true]) {
  for (const width of [360, 390, 1280]) {
    test(`drawer hub never floats over input: ${compiled ? 'dist' : 'source'} width ${width}`, async () => {
      const h = await harness({ compiled, width, hubState: { turns: { 'google::gemini-4-argon': { price: 0.5, only: false } } } });
      const own = () => [...h.win.document.querySelectorAll('[class*="lv-"]')];
      const noFloatingUI = () => {
        for (const node of own()) expect(['fixed', 'absolute', 'sticky']).not.toContain(h.win.getComputedStyle(node).position);
      };
      try {
        expect(h.win.document.querySelector('.lv-usage-open')).toBeNull();
        expect(h.drawerRoot.hidden).toBe(true);
        expect(own().filter(node => !node.closest('[hidden]') && h.win.getComputedStyle(node).position === 'fixed')).toHaveLength(0);
        noFloatingUI();
        const panel = h.drawerRoot.querySelector('.lv-usage-panel');
        expect(panel).toBeTruthy(); expect(panel.parentElement).toBe(h.drawerRoot);
        expect(panel.textContent).toContain('확장 호출'); expect(panel.textContent).toContain('턴당 가격');
        expect(h.entries().tabOptions).toMatchObject({ id: 'token-receipt', title: '토큰 영수증', shortName: '영수증' });
        expect(h.entries().tabOptions.keywords).toContain('receipt'); expect(h.entries().tabOptions.keywords).toContain('영수증');
        expect(h.entries().actionOptions.id).toBe('token-receipt-open');
        await h.activateTab(); expect(h.drawerRoot.hidden).toBe(false);
        h.drawerRoot.hidden = true;
        await h.openHub(); expect(h.drawerRoot.hidden).toBe(false);
        noFloatingUI(); h.drawerRoot.hidden = true;
        await h.click();
        const line = h.root().querySelector('.lv-turn-line');
        expect(line).toBeTruthy();
        expect(line.parentElement).toBe(h.root().querySelector('.tr-body'));
        expect(h.root().querySelector('.tr-total').nextElementSibling).toBe(line);
        expect(h.root().querySelector('.lv-receipt-note')).toBeTruthy();
        expect(h.win.document.querySelector('.lv-turn-companion')).toBeNull();
        expect(h.inputBar.contains(line)).toBe(false);
        noFloatingUI();
        await h.click('.lv-turn-line button'); expect(h.drawerRoot.hidden).toBe(false);
        expect(h.root().hidden).toBe(true); expect(h.activationPopupHidden.at(-1)).toBe(true);
        await h.click('[data-act="close"]'); expect(line.isConnected).toBe(false);
        h.drawerRoot.hidden = true;
        h.input.focus(); h.input.value = '입력 가능'; expect(h.win.document.activeElement).toBe(h.input);
        noFloatingUI();
      } finally { await h.stop(); }
      expect(h.entries()).toMatchObject({ tabDestroyed: true, actionDestroyed: true, listeners: 0 });
      expect(h.win.document.querySelector('.lv-usage-panel')).toBeNull();
    });
  }
  test(`missing placement APIs never create a floating fallback: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled, missingUI: true, hubState: { turns: { 'google::gemini-4-argon': { price: 0.5 } } } });
    try {
      expect(h.win.document.querySelector('.lv-usage-panel')).toBeNull();
      expect(h.win.document.querySelector('.lv-usage-open')).toBeNull();
      await h.click(); expect(h.root().hidden).toBe(false);
      await h.click('.lv-turn-line button');
      expect(h.win.document.querySelector('.lv-usage-panel')).toBeNull();
    } finally { await h.stop(); }
  });
}

for (const compiled of [false, true]) {
  test(`drawer seeds latest assistant usage and saved profiles before opening a receipt: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled, rows: [msg('m1', 'openai', 'gpt-5.5'),
      msg('m2', 'custom', 'gpt-5.4'), { ...msg('m3', 'google', 'gemini-4-argon'), is_user: true },
      { ...msg('m4', 'anthropic', 'claude-haiku-5-5'), chat_id: 'foreign-chat' }],
      profiles: { 'anthropic::claude-haiku-5-5': { currency: 'CNY', input: 1, output: 2 } } });
    try {
      expect(h.root().hidden).toBe(true);
      await h.openHub();
      const model = h.drawerRoot.querySelector('[data-hub="model"]');
      expect([...model.options].map(o => o.value)).toEqual(['custom::gpt-5.4', 'anthropic::claude-haiku-5-5']);
      expect(model.value).toBe('custom::gpt-5.4');
      expect(h.root().hidden).toBe(true); expect(h.net).toHaveLength(0);
      // Refresh takes current chat/swipe usage, never the last-opened popup or a user message.
      h.rows[1].extra.generationMetrics.model = 'gpt-5.5';
      await h.openHub(); expect([...model.options].map(o => o.value)).toContain('custom::gpt-5.5');
      await h.switchChat('empty-chat'); await h.openHub();
      expect([...model.options].map(o => o.value)).toEqual(['anthropic::claude-haiku-5-5']);
      expect(h.drawerRoot.querySelector('[data-hub="currency"]').textContent).toContain('CNY');
    } finally { await h.stop(); }
  });

  test(`popup turn row is conditional, inline, and removable without changing original markup: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled, rows: [msg('m1', 'openai', 'gpt-5.5')],
      profiles: { 'openai::gpt-5.5': { input: 0.2, output: 0, currency: 'USD' } } });
    const field = key => h.drawerRoot.querySelector(`[data-hub="${key}"]`);
    try {
      await h.openHub();
      expect(field('model').value).toBe('openai::gpt-5.5');
      await h.click();
      const body = h.root().querySelector('.tr-body');
      const before = body.innerHTML, geometry = h.root().getAttribute('style');
      expect(h.root().querySelector('.lv-turn-line')).toBeNull();
      for (const only of [false, true]) {
        field('price').value = '0.5'; field('only').checked = only;
        await h.click('[data-hub="save-turn"]');
        const line = h.root().querySelector('.tr-total').nextElementSibling;
        expect(line.className).toBe('lv-turn-line');
        expect(line.textContent).toContain('턴당 USD 0.5000');
        expect(line.textContent).toContain(only ? '적용 합계 USD 0.5000' : '적용 합계 USD 0.5002');
        expect(line.textContent).toContain('약 ₩650');
        expect(line.textContent.includes('토큰 요금 제외')).toBe(only);
        expect(h.root().getAttribute('style')).toBe(geometry);
        expect(h.win.document.querySelector('.lv-turn-companion')).toBeNull();
        h.drawerRoot.hidden = true;
        await h.click('.lv-turn-line button'); expect(h.drawerRoot.hidden).toBe(false);
        expect(h.root().hidden).toBe(true); expect(h.activationPopupHidden.at(-1)).toBe(true);
        await h.click();
      }
      field('price').value = ''; await h.click('[data-hub="save-turn"]');
      expect(body.querySelector('.lv-turn-line')).toBeNull();
      expect(body.innerHTML).toBe(before);
      expect(h.root().getAttribute('style')).toBe(geometry);
      // Zero remains an enabled price; turning it off must not leave even a settings link.
      field('price').value = '0'; field('only').checked = true; await h.click('[data-hub="save-turn"]');
      expect(body.querySelector('.lv-turn-line').textContent).toContain('적용 합계 USD 0.000000');
      await h.click('[data-act="help"]'); expect(h.root().querySelector('.lv-turn-line')).toBeNull();
      await h.click('[data-act="help"]'); expect(h.root().querySelectorAll('.lv-turn-line')).toHaveLength(1);
    } finally { await h.stop(); }
  });
}

for (const compiled of [false, true]) {
  for (const role of ['user', 'admin']) {
    test(`shared settings read-only UI survives refresh: ${compiled ? 'dist' : 'source'} ${role}`, async () => {
      const h = await harness({ compiled, role });
      try {
        await h.openHub();
        const check = () => {
          expect(h.drawerRoot.querySelector('[data-hub="allowlist"]').readOnly).toBe(role === 'user');
          expect(h.drawerRoot.querySelector('[data-hub="save-allowlist"]').disabled).toBe(role === 'user');
          expect(h.drawerRoot.querySelector('[data-hub="shared-note"]').hidden).toBe(role === 'admin');
          expect(h.win.getComputedStyle(h.drawerRoot.querySelector('[data-hub="shared-note"]')).display).toBe(role === 'admin' ? 'none' : 'block');
          expect(h.drawerRoot.querySelector('[data-hub="shared-note"]').textContent).toBe('관리자만 바꿀 수 있습니다');
          expect(h.drawerRoot.querySelector('[data-hub="save-retention"]').disabled).toBe(false);
        };
        check(); await h.click('[data-hub="refresh"]'); check();
      } finally { await h.stop(); }
    });
  }
  test(`drawer pointer restores original close behavior: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled });
    try {
      await h.click(); expect(h.root().hidden).toBe(false);
      await h.openHub();
      h.drawerRoot.querySelector('[data-hub="price"]').dispatchEvent(new h.win.PointerEvent('pointerdown', { bubbles: true }));
      await tick(); expect(h.root().hidden).toBe(true); expect(h.button().getAttribute('aria-expanded')).toBe('false');
    } finally { await h.stop(); }
  });
  for (const hostToast of [false, true]) {
    test(`turn save failure remains visible after closing popup for drawer: ${compiled ? 'dist' : 'source'} toast ${hostToast}`, async () => {
      const h = await harness({ compiled, hostToast, hubState: { turns: { 'google::gemini-4-argon': { price: 0.5 } } } });
      const field = key => h.drawerRoot.querySelector(`[data-hub="${key}"]`);
      try {
        await h.click(); await h.click('.lv-turn-line button');
        expect(h.root().hidden).toBe(true); expect(h.activationPopupHidden.at(-1)).toBe(true);
        h.failHubSave(true); field('price').value = '0.9'; await h.click('[data-hub="save-turn"]');
        expect(field('turn-error').hidden).toBe(false);
        expect(field('turn-error').textContent).toContain('턴당 가격을 저장하지 못했습니다');
        expect(h.drawerRoot.hidden).toBe(false);
        if (hostToast) expect(h.toasts.at(-1)).toEqual(['턴당 가격을 저장하지 못했습니다. 다시 시도해 주세요.', { userId: 'user1', title: '토큰 영수증' }]);
        await h.click();
        expect(h.root().querySelector('.lv-turn-line').textContent).toContain('USD 0.5000');
        expect(h.root().querySelector('.lv-turn-line .lv-receipt-error').textContent).toContain('저장하지 못했습니다');
        h.failHubSave(false); field('price').value = '0.9'; await h.click('[data-hub="save-turn"]');
        expect(field('turn-error').hidden).toBe(true);
        expect(h.root().querySelector('.lv-receipt-error')).toBeNull();
        expect(h.root().querySelector('.lv-turn-line').textContent).toContain('USD 0.9000');
      } finally { await h.stop(); }
    });
  }
}

for (const compiled of [false, true]) {
  test(`startup storage failure sends a targeted toast and keeps inline fallback: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled, failStorage: true, hostToast: true });
    try {
      expect(h.root()).toBeNull(); expect(h.writes).toHaveLength(0);
      expect(h.toasts).toHaveLength(1);
      expect(h.toasts[0][1]).toEqual({ userId: 'user1', title: '토큰 영수증' });
      expect(h.drawerRoot.querySelector('[data-hub="turn-error"]').textContent).toContain('불러오지 못했습니다');
      expect(h.drawerRoot.querySelector('[data-hub="turn-error"]').hidden).toBe(false);
      expect(h.drawerRoot.querySelector('[data-hub="save-allowlist"]').disabled).toBe(true);
    } finally { await h.stop(); }
  });
}

for (const compiled of [false, true]) {
  test(`empty pricing basis shows one muted explanation: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled, hubState: { reports: [] } });
    try {
      await h.openHub();
      const basis = h.drawerRoot.querySelector('[data-hub="basis"]');
      const details = basis.closest('details');
      expect(details.querySelector('summary').textContent).toBe('모델별 산정 근거');
      details.open = true;
      for (const muted of ['rgb(90, 90, 90)', 'rgb(180, 180, 180)']) {
        h.win.document.documentElement.style.setProperty('--lumiverse-text-muted', muted);
        expect(basis.children).toHaveLength(1);
        const paragraph = basis.firstElementChild;
        expect(paragraph.tagName).toBe('P');
        expect(paragraph.textContent).toBe('선택한 범위에 보고된 확장 호출이 없어 산정 근거가 없습니다. 단가는 메시지 영수증의 「이 모델 단가 설정」에서 저장한 값 → 공식 프리셋 순으로 적용됩니다.');
        expect(h.win.getComputedStyle(paragraph).color).toBe(muted);
        await h.click('[data-hub="refresh"]');
      }
      expect(basis.children).toHaveLength(1);
      expect(details.open).toBe(true);
      expect(h.net).toHaveLength(0);
    } finally { await h.stop(); }
  });

  test(`host theme colors reach drawer and vendor popup without leaking: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled, hubState: {
      reports: [{ extensionId: 'st_translator', feature: '번역', model: 'gpt-5.5', provider: 'openai',
        usage: { prompt: 1000, completion: 200, total: 1200 }, at: new Date().toISOString() }],
      turns: { 'google::gemini-4-argon': { price: 0.5, only: false } },
    } });
    try {
      await h.openHub();
      const panel = h.drawerRoot.querySelector('.lv-usage-panel');
      panel.querySelector('[data-hub="scope"]').value = 'all';
      panel.querySelector('[data-hub="scope"]').dispatchEvent(new h.win.Event('change'));
      const outside = h.win.document.createElement('div');
      outside.className = 'tr-error'; h.win.document.body.style.color = 'rgb(12, 34, 56)';
      h.win.document.body.append(outside);
      const computed = node => h.win.getComputedStyle(node);
      for (const [text, muted, background, fill] of [
        ['rgb(30, 30, 30)', 'rgb(90, 90, 90)', 'rgb(250, 250, 250)', 'rgb(230, 230, 230)'],
        ['rgb(240, 240, 240)', 'rgb(180, 180, 180)', 'rgb(25, 25, 25)', 'rgb(50, 50, 50)'],
      ]) {
        const border = 'rgb(120, 120, 120)', danger = 'rgb(190, 25, 35)';
        for (const [name, value] of Object.entries({ text, 'text-muted': muted, 'text-dim': muted,
          bg: background, 'bg-elevated': background, fill, 'fill-subtle': fill, border, danger })) {
          h.win.document.documentElement.style.setProperty(`--lumiverse-${name}`, value);
        }
        for (const node of [panel, ...panel.querySelectorAll('h3, label, input, textarea, select, button, th, td, summary, [data-hub="basis"] p')]) {
          expect(computed(node).color).toBe(text);
        }
        expect(panel.querySelectorAll('td').length).toBeGreaterThan(0);
        for (const node of panel.querySelectorAll('input, textarea, select, button')) {
          expect(computed(node).backgroundColor).toBe(fill);
          expect(computed(node).borderTopColor).toBe(border);
        }
        for (const node of panel.querySelectorAll('small')) expect(computed(node).color).toBe(muted);
        expect(computed(panel.querySelector('[data-hub="turn-error"]')).color).toBe(danger);
        const status = panel.querySelector('.lv-receipt-status');
        expect(computed(status).color).toBe(text);
        expect(computed(status).backgroundColor).toBe(background);
        await h.click();
        expect(computed(h.root()).color).toBe(text);
        expect(computed(h.root()).backgroundColor).toBe(background);
        expect(computed(h.root().querySelector('.lv-receipt-note')).color).toBe(muted);
        expect(computed(h.root().querySelector('.lv-turn-line button')).color).toBe(text);
        expect(computed(h.root().querySelector('.lv-turn-line button')).borderTopWidth).toBe('0px');
        for (const node of h.root().querySelectorAll('input, select, button')) {
          if (node.classList.contains('tr-icon-btn') || node.closest('.lv-turn-line')) continue;
          expect(computed(node).color).toBe(text);
          expect(computed(node).backgroundColor).toBe(fill);
        }
        await h.click('[data-act="settings"]');
        for (const node of h.root().querySelectorAll('.tr-toggle small')) expect(computed(node).color).toBe(muted);
        expect(computed(outside).color).toBe('rgb(12, 34, 56)');
        await h.click('[data-act="close"]');
      }
      expect(h.net).toHaveLength(0);
    } finally { await h.stop(); }
  });

  test(`hidden hub elements override display rules and restore when revealed: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled, role: 'admin' });
    try {
      await h.openHub();
      const panel = h.drawerRoot.querySelector('.lv-receipt-extras');
      const note = panel.querySelector('[data-hub="shared-note"]');
      const error = panel.querySelector('[data-hub="turn-error"]');
      const nested = h.win.document.createElement('small');
      nested.style.display = 'inline-block'; nested.hidden = true; panel.querySelector('details').append(nested);
      for (const node of [note, error, nested, panel]) {
        node.hidden = true;
        expect(h.win.getComputedStyle(node).display).toBe('none');
        node.hidden = false;
        expect(h.win.getComputedStyle(node).display).not.toBe('none');
        node.hidden = true;
      }
      panel.hidden = false;
      await h.click('[data-hub="refresh"]');
      expect(h.win.getComputedStyle(note).display).toBe('none');
    } finally { await h.stop(); }
  });
}

for (const compiled of [false, true]) {
  for (const screenOnly of [true, false]) {
    test(`RP provider and warning with ${screenOnly ? 'screen info only' : 'default settings'}: ${compiled ? 'dist' : 'source'}`, async () => {
      const h = await harness({ compiled,
        sources: screenOnly ? { metadata: false, rpScreen: true, rpPeekFallback: false } : undefined });
      const provider = screenOnly ? 'unknown' : 'google';
      const warning = '화면 정보 기반 · 실제 공급자 및 추론 토큰 미확인';
      try {
        await h.click();
        expect(h.root().querySelector('.tr-title').textContent).toBe(`${provider} · gemini-4-argon`);
        expect(h.root().textContent.includes(warning)).toBe(screenOnly);
        expect(h.root().querySelectorAll('.tr-usage .tr-tokens')[3].textContent).toBe(`${screenOnly ? 200 : 700} tok`);
        expect(h.root().querySelector('.lv-receipt-note').textContent.includes('추론 500 tok 추정')).toBe(!screenOnly);
        await h.click('[data-act="save"]');
        expect(Object.keys(h.writes.at(-1).value.config.profiles)).toEqual([`${provider}::gemini-4-argon`]);
        expect(h.root().textContent.includes(warning)).toBe(screenOnly);
        await h.click('[data-act="settings"]');
        expect(h.root().querySelector('[name="metadata"]').checked).toBe(!screenOnly);
        expect(h.root().querySelector('[name="rpScreen"]').checked).toBe(true);
        expect(h.root().querySelector('[name="rpPeekFallback"]').checked).toBe(false);
        expect(h.root().querySelector('[name="conversationPeek"]').checked).toBe(true);
        expect(h.net).toHaveLength(0);
      } finally { await h.stop(); }
    });
  }

  for (const provider of ['google', 'google_vertex', 'openrouter']) {
    test(`RP screen output excludes reasoning and preserves cache display for ${provider}: ${compiled ? 'dist' : 'source'}`, async () => {
      for (const total of [1700, 1200]) {
        const m = msg('m1', provider);
        m.extra.usage.total_tokens = total;
        m.extra.usage.provider_raw = { completion_tokens_details: { reasoning_tokens: 500 } };
        const native = provider !== 'openrouter';
        const h = await harness({ compiled, rows: [m],
          sources: { metadata: false, rpScreen: true, rpPeekFallback: false } });
        const checkReceipt = () => {
          expect(h.root().querySelector('.tr-title').textContent).toBe('unknown · gemini-4-argon');
          expect(h.root().textContent).toContain('화면 정보 기반 · 실제 공급자 및 추론 토큰 미확인');
          const rows = h.root().querySelectorAll('.tr-usage');
          expect(rows[0].querySelector('.tr-tokens').textContent).toBe('1,000 tok');
          expect(rows[3].querySelector('.tr-tokens').textContent).toBe('200 tok');
          for (const index of [1, 2]) {
            expect(rows[index].querySelector('.tr-tokens').textContent).toBe(native ? '미확인' : '0 tok');
            expect(rows[index].querySelector('b').textContent.includes('미확인')).toBe(native);
          }
          const note = h.root().querySelector('.lv-receipt-note');
          expect(note?.textContent || '').not.toContain('추론');
          if (native) expect(note.textContent).toContain('캐시 토큰 미확인');
        };
        try {
          await h.click(); checkReceipt();
          await h.click('[data-act="save"]'); checkReceipt();
          await h.click('[data-act="close"]');
          await h.click(); checkReceipt();
          expect(h.net).toHaveLength(0);
        } finally { await h.stop(); }
      }
    });
  }

  test(`dated official receipt, metadata preference and fixed/preset saves: ${compiled ? 'dist' : 'source'}`, async () => {
    const m = msg('m1', 'anthropic', 'claude-sonnet-5-5');
    m.send_date = Date.parse('2026-10-06T23:59:59.999Z');
    m.extra.usage = { prompt_tokens: 1000000, completion_tokens: 0, total_tokens: 1000000,
      provider_raw: { cache_read_input_tokens: 1000000 } };
    const h = await harness({ compiled, bubble: true, rows: [m], sources: { rpScreen: false, conversationPeek: false } });
    try {
      await h.click();
      expect(h.root().querySelector('.tr-total').textContent).toContain('USD 0.2000');
      await h.click('[data-act="save"]');
      expect(h.writes.at(-1).value.config.profiles['anthropic::claude-sonnet-5-5'].pricingMode).toBe('preset');
      m.swipe_id = 1; m.swipe_dates = [m.send_date, Date.parse('2026-10-07T00:00:00Z')];
      h.events.get('MESSAGE_SWIPED')({ chatId: 'chat1', messageId: 'm1' }); await tick();
      expect(h.root().hidden).toBe(true); await h.click();
      expect(h.root().querySelector('.tr-total').textContent).toContain('USD 0.1000');
      h.root().querySelector('[name="read"]').value = '3'; await h.click('[data-act="save"]');
      expect(h.writes.at(-1).value.config.profiles['anthropic::claude-sonnet-5-5'].pricingMode).toBe('fixed');
      expect(h.root().querySelector('.tr-total').textContent).toContain('USD 3.0000');
      expect(h.net).toHaveLength(0);
    } finally { await h.stop(); }
  });

  test(`unknown hub and message totals never render zero; turn-only remains usable: ${compiled ? 'dist' : 'source'}`, async () => {
    const r = { v: 1, reportId: 'test-report', userId: 'test-user', chatId: 'chat1', extensionId: 'test_extension',
      feature: 'test feature', model: 'unknown-model', provider: 'custom',
      usage: { prompt: 1000, completion: 200, total: 1200 }, at: new Date().toISOString() };
    const h = await harness({ compiled, rows: [msg('m1', 'custom', 'unknown-model')], hubState: { reports: [r] } });
    const field = key => h.drawerRoot.querySelector(`[data-hub="${key}"]`);
    try {
      await h.click(); expect(h.root().querySelector('.tr-total').textContent).toContain('—');
      await h.openHub();
      expect(field('summary').textContent).toContain('단가 미확인');
      expect(field('summary').textContent).not.toContain('0.000');
      field('price').value = '0.5'; await h.click('[data-hub="save-turn"]');
      expect(field('summary').textContent).toContain('단가 미확인');
      expect(h.root().querySelector('.lv-turn-line').textContent).toContain('적용 합계 단가 미확인');
      field('only').checked = true; await h.click('[data-hub="save-turn"]');
      expect(field('summary').textContent).toContain('USD 0.5000');
      expect(h.root().querySelector('.lv-turn-line').textContent).toContain('적용 합계 USD 0.5000');
    } finally { await h.stop(); }
  });

  test(`host busy state suppresses receipt and swipe changes close stale display: ${compiled ? 'dist' : 'source'}`, async () => {
    const h = await harness({ compiled });
    try {
      h.card.setAttribute('aria-busy', 'true'); await tick(); await h.click();
      expect(h.root().textContent).toContain('응답 생성이 끝난 후 조회해 주세요');
      h.card.removeAttribute('aria-busy'); await tick(); await h.click();
      expect(h.root().querySelector('.tr-total')).toBeTruthy();
      h.rows[0].swipe_id = 1;
      h.rows[0].extra.usageBySwipe = [h.rows[0].extra.usage, null];
      h.rows[0].extra.generationMetricsBySwipe = [h.rows[0].extra.generationMetrics, null];
      h.events.get('MESSAGE_SWIPED')({ chatId: 'chat1', messageId: 'm1' }); await tick(); await h.click();
      expect(h.root().querySelector('.tr-total')).toBeNull();
      expect(h.root().textContent).toContain('현재 응답의 저장된 사용량을 확인하지 못했습니다');
    } finally { await h.stop(); }
  });
}
