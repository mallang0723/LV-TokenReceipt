import { mountHub } from './hub-ui.js';
import { messageSource } from './messages.js';
import { mapUsage, createdAt, revision } from './usage.js';
import { storageLink } from './storage.js';

const ROOT = 'mari-token-receipt';
export const MANIFEST_NAME = 'Token Cost Receipt (Lumiverse)';
const CARDS = '[data-component="BubbleMessage"], [data-component="MinimalMessage"]';

export function mount(ctx, original, win = window) {
  const doc = win.document;
  const storage = storageLink(ctx);
  const fetchBase = win.fetch.bind(win);
  const source = messageSource(ctx, fetchBase);
  const hub = mountHub(ctx, win, source.chat, () => {
    for (const message of source.recent().slice().reverse()) {
      if (message.is_user !== false || message.is_system === true) continue;
      const usage = mapUsage(message);
      if (usage) return usage;
    }
    return null;
  });
  const disposers = [() => hub.dispose()];
  const wrappers = new Map();
  const requests = new Set();
  const timers = new Set();
  let selectionVersion = 0;
  let stopped = false, started = false, selected = null, selectedElement = null, scheduled = false;
  let observer;
  let chatId = source.chat();

  const style = doc.createElement('style');
  style.textContent = `
.lv-receipt-bridge{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font:11px/1.4 system-ui;color:var(--lumiverse-text,#eee);min-width:0}
.lv-receipt-bridge .mari-message-actions{display:inline-flex;flex:none}
.lv-receipt-bridge button{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:5px;border:0;border-radius:7px;background:transparent;color:inherit;cursor:pointer}
.lv-receipt-bridge button:hover{background:var(--lumiverse-fill-hover,#8882)}.lv-receipt-bridge button:focus-visible{outline:2px solid currentColor}
.lv-receipt-usage{overflow-wrap:anywhere}.lv-receipt-usage,.lv-receipt-time{color:var(--lumiverse-text-muted,#aaa)}
.lv-receipt-status{position:static;max-width:100%;padding:12px;background:var(--lumiverse-bg-elevated,#252525);color:var(--lumiverse-text,#fff);border:1px solid var(--lumiverse-border,#888);border-radius:8px;font:12px/1.5 system-ui}
/* Extra root specificity beats vendor CSS loaded later without changing vendor bytes. */
#mari-token-receipt[id]{color:var(--lumiverse-text,#eee);background:var(--lumiverse-bg,#171717);border-color:var(--lumiverse-border,#444);box-shadow:var(--lumiverse-shadow-xl,0 14px 42px #0503128c)}
#mari-token-receipt[id] .tr-head,#mari-token-receipt[id] .tr-total,#mari-token-receipt[id] details{border-color:var(--lumiverse-border,#444)}
#mari-token-receipt[id] button{color:inherit;background:var(--lumiverse-fill,#292929);border-color:var(--lumiverse-border,#555)}
#mari-token-receipt[id] .tr-icon-btn{background:transparent;border-color:transparent}
#mari-token-receipt[id] button:hover,#mari-token-receipt[id] .tr-icon-btn[aria-pressed="true"]{background:var(--lumiverse-fill-hover,#292929);border-color:var(--lumiverse-border-hover,#555)}
#mari-token-receipt[id] .tr-icon-btn:focus-visible{outline-color:var(--lumiverse-primary,#ffb3d9)}
#mari-token-receipt[id] input,#mari-token-receipt[id] select,#mari-token-receipt[id] textarea{color:inherit;background:var(--lumiverse-fill,#181818);border-color:var(--lumiverse-border,#555)}
#mari-token-receipt[id] input[type="checkbox"]{accent-color:var(--lumiverse-primary,#ffb3d9)}
#mari-token-receipt[id] .tr-muted,#mari-token-receipt[id] .tr-toggle small{color:var(--lumiverse-text-muted,#aaa);opacity:1}
#mari-token-receipt[id] label{opacity:1}
#mari-token-receipt[id] .tr-toggle{border-color:var(--lumiverse-border,#444)}
#mari-token-receipt[id] .tr-help-note{background:var(--lumiverse-fill-subtle,#292929);border-color:var(--lumiverse-border,#444)}
#mari-token-receipt[id] .tr-warn{color:var(--lumiverse-text-muted,#f5b84b)}
#mari-token-receipt[id] .tr-error{color:var(--lumiverse-danger,#ff6b9d)}
#mari-token-receipt[id] .tr-tier{color:var(--lumiverse-text,#f5c66d);background:var(--lumiverse-fill-subtle,#171717);border-color:var(--lumiverse-border,#444)}
`;
  doc.head.append(style);
  const status = doc.createElement('div'); status.className = 'lv-receipt-status'; status.hidden = true; hub.attachStatus(status);

  const close = () => {
    selectionVersion++;
    doc.getElementById(ROOT)?.querySelector('[data-act="close"]')?.click();
    selected = null; selectedElement = null; hub.sync();
  };
  function indexFor(card) {
    const segment = [...card.querySelectorAll('span')].find(el => /^#\d+$/.test(el.textContent.trim()));
    return segment ? Number(segment.textContent.trim().slice(1)) : undefined;
  }
  function createBridge(card, id, live, signature) {
    const wrapper = doc.createElement('div');
    wrapper.dataset.lvReceipt = 'true';
    const bubble = card.dataset.component === 'BubbleMessage';
    if (bubble) wrapper.dataset.component = 'ChatArea.Conversation';
    const bridge = doc.createElement('div'); bridge.className = 'lv-receipt-bridge';
    bridge.dataset.messageId = id; bridge.dataset.messageRole = 'assistant';
    if (card.hasAttribute('aria-busy')) bridge.setAttribute('aria-busy', card.getAttribute('aria-busy'));
    if (Number.isInteger(live?.swipe_id)) {
      const swipes = doc.createElement('span'); swipes.className = 'mari-message-swipes'; swipes.hidden = true;
      const input = doc.createElement('input'); input.value = String(live.swipe_id + 1); swipes.append(input); bridge.append(swipes);
    }
    const index = live?.index_in_chat ?? indexFor(card);
    if (Number.isInteger(index)) bridge.dataset.index = String(index);
    const actions = doc.createElement('span'); actions.className = 'mari-message-actions';
    bridge.append(actions);
    if (!bubble) {
      const name = doc.createElement('span'); name.className = 'mari-message-name'; name.hidden = true;
      const time = doc.createElement('span'); time.className = 'lv-receipt-time';
      if (createdAt(live)) time.textContent = new Date(createdAt(live)).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
      const label = doc.createElement('span'); label.className = 'lv-receipt-usage';
      const usage = live && mapUsage(live);
      if (usage) {
        label.title = `${usage.model} · ${usage.tokensPrompt} → ${usage.tokensCompletion} tok · cache hit ${usage.tokensCachedPrompt} · cache write ${usage.tokensCacheWritePrompt}`;
        label.textContent = `${usage.model} · ${usage.tokensPrompt.toLocaleString()} → ${usage.tokensCompletion.toLocaleString()} tok`;
      }
      bridge.append(name, time, label);
    }
    wrapper.append(bridge);
    // A stable, always reachable footer also works on touch devices.
    const footer = card.querySelector('[data-spindle-mount="message_footer"]');
    (footer || card).append(wrapper);
    wrappers.set(card, { wrapper, bridge, id, signature });
  }
  function sync() {
    scheduled = false;
    if (stopped || !started) return;
    if (chatId !== source.chat()) { close(); source.invalidate(); chatId = source.chat(); for (const e of wrappers.values()) e.wrapper.remove(); wrappers.clear(); }
    for (const [card, entry] of wrappers) {
      if (!card.isConnected || !entry.wrapper.isConnected || card.dataset.messageId !== entry.id) { entry.wrapper.remove(); wrappers.delete(card); }
    }
    const recent = new Map(source.recent().map(m => [m.id, m]));
    for (const card of doc.querySelectorAll(CARDS)) {
      if (!chatId || card.dataset.part === 'user') continue;
      const id = card.dataset.messageId;
      if (!id) continue;
      const live = recent.get(id);
      const signature = `${card.dataset.component}:${card.dataset.part}:${card.getAttribute('aria-busy')}:${live ? revision(live) : 'unloaded'}`;
      const old = wrappers.get(card);
      if (old?.signature === signature) continue;
      if (old) {
        if (old.bridge === selectedElement) close();
        old.wrapper.remove(); wrappers.delete(card);
      }
      createBridge(card, id, live, signature);
    }
    hub.sync();
  }
  function schedule() {
    if (scheduled || stopped) return;
    scheduled = true;
    queueMicrotask(sync);
  }
  async function select(element, signal) {
    const version = ++selectionVersion;
    const current = source.chat();
    const id = element?.dataset.messageId;
    const index = element?.dataset.index !== undefined ? Number(element.dataset.index) : undefined;
    const message = await source.read(current, id, index, signal);
    if (stopped || version !== selectionVersion || current !== source.chat() || !element.isConnected) throw new DOMException('Aborted', 'AbortError');
    selected = message; selectedElement = element;
    return message;
  }
  const receipt = {
    pricing: value => hub.pricing(value),
    rendered: (usage, cost, body) => {
      const mapped = selected && mapUsage(selected);
      hub.rendered({ ...usage, transportProvider: mapped?.transportProvider, notes: usage.notes ?? mapped?.notes }, cost, body);
    },
    currentChatId: source.chat,
    consumeRevision: () => source.consumeRevision(),
    prepare: element => select(element),
    screenUsage: () => {
      const usage = selected && mapUsage(selected);
      if (!usage) return null;
      const { tokensReasoning, geminiDirectApi, notes, ...screen } = usage;
      return { ...screen, provider: 'unknown', providerInferred: true,
        geminiCacheUnknown: geminiDirectApi === true,
        notes: notes.filter(note => !note.startsWith('추론 ')) };
    },
  };
  async function route(input, init = {}) {
    if (stopped) throw new DOMException('Aborted', 'AbortError');
    const path = String(input);
    const match = path.match(/^\/api\/chats\/([^/]+)\/(messages|peek-prompt)$/);
    if (match) {
      const requestedChat = decodeURIComponent(match[1]);
      if (requestedChat !== source.chat()) throw new DOMException('Aborted', 'AbortError');
      if (match[2] === 'messages') return new Response(JSON.stringify(source.metadata(selected)), { headers: { 'Content-Type': 'application/json' } });
      const { messageId } = JSON.parse(init.body || '{}');
      const element = [...wrappers.values()].find(e => e.id === messageId)?.bridge;
      if (!element) throw new Error('메시지가 더 이상 화면에 없습니다.');
      const generationInfo = mapUsage(await select(element, init.signal));
      return new Response(JSON.stringify({ generationInfo }), { headers: { 'Content-Type': 'application/json' } });
    }
    const url = new URL(path, win.location.href);
    if (url.origin !== 'https://api.frankfurter.dev' || url.pathname !== '/v1/latest'
      || !['USD', 'CNY'].includes(url.searchParams.get('from')) || url.searchParams.get('to') !== 'KRW') throw new Error('Unsupported receipt request');
    const controller = new AbortController(); requests.add(controller);
    const timer = setTimeout(() => controller.abort(), 15_000);
    try { return await fetchBase(url.href, { ...init, credentials: 'omit', signal: controller.signal }); }
    finally { clearTimeout(timer); requests.delete(controller); }
  }
  async function begin() {
    try {
      const saved = await storage.get();
      if (stopped) return;
      status.hidden = true;
      if (doc.getElementById(ROOT)) throw new Error('Token Cost Receipt가 이미 실행 중입니다.');
      started = true;
      const marinara = {
        extension: { id: 'token_cost_receipt_lv' }, receipt,
        storage: {
          get: async () => saved,
          patch: async value => {
            try { return await storage.patch(value); }
            catch (error) { if (!stopped) { status.textContent = `영수증 설정 저장 실패: ${error.message}`; status.hidden = false; hub.showFailure('영수증 설정을 저장하지 못했습니다. 다시 시도해 주세요.'); } throw error; }
          },
        },
        onCleanup: fn => disposers.push(fn),
      };
      // Limit metadata decorations to our own message facades. The host's
      // message rows and timestamps remain owned by its renderer.
      const scopedDocument = new Proxy(doc, { get(target, property) {
        if (property === 'querySelectorAll') return selector => selector === '[data-message-id]'
          ? [...wrappers.values()].map(entry => entry.bridge) : target.querySelectorAll(selector);
        const value = Reflect.get(target, property, target);
        return typeof value === 'function' ? value.bind(target) : value;
      } });
      const execute = new win.Function('marinara', 'fetch', 'document', original);
      execute(marinara, route, scopedDocument);
      observer = new win.MutationObserver(schedule);
      observer.observe(doc.body, { childList: true, subtree: true, characterData: true, attributes: true,
        attributeFilter: ['data-part', 'data-message-id', 'data-component', 'aria-busy', 'hidden', 'style'] });
      sync();
    } catch (error) {
      if (stopped) return;
      status.textContent = `Token Cost Receipt 시작 실패: ${error.message} · 확장을 다시 켜 주세요.`;
      status.hidden = false;
      hub.showFailure('영수증 설정을 불러오지 못했습니다. 확장을 다시 켜 주세요.');
    }
  }
  const ready = begin();
  disposers.push(ctx.state.subscribe('chat.active', () => { close(); source.invalidate(); hub.chatChanged(); schedule(); }));
  for (const event of ['MESSAGE_EDITED', 'MESSAGE_SWIPED', 'MESSAGE_DELETED', 'GENERATION_ENDED', 'GENERATION_METRICS_READY']) {
    disposers.push(ctx.events.on(event, payload => {
      if (payload?.chatId && payload.chatId !== source.chat()) return;
      const changedId = payload?.messageId || payload?.message?.id;
      if (!changedId || selected?.id === changedId) close();
      source.invalidate();
      // Host store handlers and extension handlers can run in either order.
      schedule();
      const timer = setTimeout(() => { timers.delete(timer); schedule(); }, 0); timers.add(timer);
    }));
  }
  const cleanup = () => {
    if (stopped) return;
    stopped = true; observer?.disconnect(); source.dispose(); storage.dispose();
    for (const timer of timers) clearTimeout(timer);
    for (const controller of requests) controller.abort();
    for (const dispose of disposers.splice(0).reverse()) { try { dispose(); } catch {} }
    for (const { wrapper } of wrappers.values()) wrapper.remove(); wrappers.clear();
    style.remove(); status.remove();
  };
  cleanup.ready = ready;
  disposers.push(ctx.events.on('SPINDLE_EXTENSION_STATUS', payload => {
    if (payload?.name === MANIFEST_NAME && payload.operation === 'removed') cleanup();
  }));
  return cleanup;
}
