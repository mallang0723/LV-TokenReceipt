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
  const hub = mountHub(ctx, win, source.chat);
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
.lv-receipt-bridge{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font:11px/1.4 system-ui;color:inherit;min-width:0}
.lv-receipt-bridge .mari-message-actions{display:inline-flex;flex:none}
.lv-receipt-bridge button{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:5px;border:0;border-radius:7px;background:transparent;color:inherit;cursor:pointer}
.lv-receipt-bridge button:hover{background:#8882}.lv-receipt-bridge button:focus-visible{outline:2px solid currentColor}
.lv-receipt-usage{opacity:.65;overflow-wrap:anywhere}.lv-receipt-time{opacity:.65}
.lv-receipt-note{position:fixed;z-index:9999;box-sizing:border-box;max-width:calc(100vw - 24px);padding:8px 10px;border:1px solid #b8954b;border-radius:8px;background:#252116;color:#ffe4a2;font:11px/1.4 system-ui;overflow-wrap:anywhere;pointer-events:none}
.lv-receipt-note[hidden]{display:none}.lv-receipt-status{position:fixed;z-index:9999;right:12px;bottom:12px;max-width:calc(100vw - 24px);padding:12px;background:#252525;color:#fff;border:1px solid #888;border-radius:8px;font:12px/1.5 system-ui}
`;
  doc.head.append(style);
  const note = doc.createElement('aside'); note.className = 'lv-receipt-note'; note.hidden = true;
  note.setAttribute('role', 'note'); doc.body.append(note);
  const status = doc.createElement('div'); status.className = 'lv-receipt-status'; status.hidden = true; doc.body.append(status);

  const close = () => {
    selectionVersion++;
    doc.getElementById(ROOT)?.querySelector('[data-act="close"]')?.click();
    selected = null; selectedElement = null; note.hidden = true;
  };
  function showNote() {
    hub.sync();
    const root = doc.getElementById(ROOT);
    const notes = selected && mapUsage(selected)?.notes;
    const visible = !!(root && !root.hidden && selectedElement?.isConnected && notes?.length && root.querySelector('.tr-title'));
    if (note.hidden === visible) note.hidden = !visible;
    if (!visible) return;
    const text = notes.join(' · ');
    if (note.textContent !== text) note.textContent = text;
    const rect = root.getBoundingClientRect();
    const width = Math.min(rect.width || 360, win.innerWidth - 24);
    const left = Math.min(Math.max(12, rect.left), Math.max(12, win.innerWidth - width - 12));
    const top = rect.top >= note.offsetHeight + 16 ? rect.top - note.offsetHeight - 8 : rect.bottom + 8;
    // Compare before writes: our observer also sees style attribute mutations.
    for (const [key, value] of Object.entries({ width: `${width}px`, left: `${left}px`, top: `${top}px` })) {
      if (note.style[key] !== value) note.style[key] = value;
    }
  }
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
      const signature = `${card.dataset.component}:${card.dataset.part}:${live ? revision(live) : 'unloaded'}`;
      const old = wrappers.get(card);
      if (old?.signature === signature) continue;
      if (old) {
        if (old.bridge === selectedElement) close();
        old.wrapper.remove(); wrappers.delete(card);
      }
      createBridge(card, id, live, signature);
    }
    showNote();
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
    rendered: (usage, cost) => hub.rendered(usage, cost),
    currentChatId: source.chat,
    consumeRevision: () => source.consumeRevision(),
    async screenUsage(element, inferProvider) {
      const usage = mapUsage(await select(element));
      // Original screen usage infers every provider from the displayed model.
      if (usage) usage.provider = inferProvider(usage.model);
      return usage;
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
            catch (error) { if (!stopped) { status.textContent = `영수증 설정 저장 실패: ${error.message}`; status.hidden = false; } throw error; }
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
        attributeFilter: ['data-part', 'data-message-id', 'data-component', 'hidden', 'style'] });
      sync();
    } catch (error) {
      if (stopped) return;
      status.textContent = `Token Cost Receipt 시작 실패: ${error.message} · 확장을 다시 켜 주세요.`;
      status.hidden = false;
    }
  }
  const ready = begin();
  const onResize = () => showNote(); win.addEventListener('resize', onResize);
  disposers.push(() => win.removeEventListener('resize', onResize));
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
    note.remove(); style.remove(); status.remove();
  };
  cleanup.ready = ready;
  disposers.push(ctx.events.on('SPINDLE_EXTENSION_STATUS', payload => {
    if (payload?.name === MANIFEST_NAME && payload.operation === 'removed') cleanup();
  }));
  return cleanup;
}
