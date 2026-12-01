import { createdAt, mapUsage, revision } from './usage.js';
export const LIMIT = 50;
const TTL = 15_000;

export function messageSource(ctx, fetchImpl, now = Date.now) {
  const cache = new Map();
  const signatures = new Map();
  let revisionPending = false;
  let stopped = false;
  let epoch = 0;
  const controllers = new Set();
  const chat = () => ctx.getActiveChat().chatId || null;
  let lastChat = chat();
  function recent() {
    const current = chat();
    if (current !== lastChat) { cache.clear(); signatures.clear(); revisionPending = true; lastChat = current; }
    return (ctx.messages.getRecent(LIMIT) || []).filter(m => m.chat_id === current).slice(-LIMIT);
  }
  function remember(message) {
    const key = `${message.chat_id}:${message.id}`;
    const stamp = revision(message);
    if (signatures.get(key) !== stamp) { signatures.set(key, stamp); revisionPending = true; }
    // Bound retention even after walking through a long conversation.
    if (signatures.size > 100) signatures.delete(signatures.keys().next().value);
    return message;
  }
  async function page(chatId, query, signal) {
    if (stopped || chat() !== chatId) throw new DOMException('Aborted', 'AbortError');
    const response = await fetchImpl(`/api/v1/chats/${encodeURIComponent(chatId)}/messages?${query}`, {
      credentials: 'same-origin', cache: 'no-store', signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(`메시지 조회 실패 (${response.status})`);
    const result = await response.json();
    if (!Array.isArray(result.data) || result.data.length > LIMIT) throw new Error('Invalid bounded message response');
    if (stopped || chat() !== chatId) throw new DOMException('Aborted', 'AbortError');
    return result;
  }
  async function locate(chatId, id, index, signal) {
    const tail = await page(chatId, `tail=true&limit=${LIMIT}`, signal);
    const found = tail.data.find(m => m.id === id && m.chat_id === chatId);
    if (found) return found;
    if (!Number.isInteger(index) || index < 0) throw new Error('메시지 위치를 찾지 못했습니다. 해당 메시지를 다시 표시해 주세요.');
    // index_in_chat need not equal the pagination offset after deletions.
    // At most 24 single-row probes; never enumerate the conversation.
    let low = 0, high = Math.max(0, Number(tail.total) - tail.data.length - 1);
    for (let probes = 0; low <= high && probes < 24; probes++) {
      const offset = Math.floor((low + high) / 2);
      const result = await page(chatId, `limit=1&offset=${offset}`, signal);
      const m = result.data[0];
      if (!m) break;
      if (m.id === id && m.chat_id === chatId) return m;
      if (m.index_in_chat < index) low = offset + 1; else high = offset - 1;
    }
    throw new Error('메시지가 변경되었거나 삭제되었습니다. 다시 열어 주세요.');
  }
  async function read(chatId, id, index, signal) {
    const startedAt = epoch;
    if (!chatId || chatId !== chat() || stopped) throw new DOMException('Aborted', 'AbortError');
    const live = recent().find(m => m.id === id);
    if (live) return remember(live);
    const key = `${chatId}:${id}`;
    let entry = cache.get(key);
    if (!entry || (!entry.pending && now() - entry.time >= TTL)) {
      const controller = new AbortController(); controllers.add(controller);
      const timer = setTimeout(() => controller.abort(), 15_000);
      entry = { time: now(), pending: true };
      entry.promise = locate(chatId, id, index, controller.signal).then(remember).finally(() => {
        entry.time = now(); entry.pending = false;
        clearTimeout(timer); controllers.delete(controller);
      });
      cache.set(key, entry);
      if (cache.size > 50) cache.delete(cache.keys().next().value);
    }
    const value = await entry.promise;
    if (signal?.aborted || chat() !== chatId || stopped || epoch !== startedAt) throw new DOMException('Aborted', 'AbortError');
    return recent().find(m => m.id === id) || value;
  }
  return {
    chat, recent,
    read,
    peekCached(id) { const m = recent().find(m => m.id === id); return m ? remember(m) : null; },
    metadata(selected) {
      const rows = recent().filter(m => m.id !== selected?.id).slice(-(LIMIT - 1));
      if (selected?.chat_id === chat()) rows.push(selected);
      return rows.map(m => ({ id: m.id, activeSwipeIndex: m.swipe_id ?? 0, createdAt: createdAt(m), extra: { generationInfo: mapUsage(m) } }));
    },
    consumeRevision() { const changed = revisionPending; revisionPending = false; return changed; },
    invalidate() { epoch++; cache.clear(); signatures.clear(); revisionPending = true; },
    dispose() { stopped = true; for (const c of controllers) c.abort(); cache.clear(); signatures.clear(); },
  };
}
