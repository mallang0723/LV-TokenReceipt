const record = value => {
  if (typeof value === 'string') { try { value = JSON.parse(value); } catch { return {}; } }
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
};
const count = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined;
const first = (...values) => values.map(count).find(value => value !== undefined);

// Match 1.2.5 Vertex protocol routing without consulting the current connection.
export function vertexRoute(input) {
  let model = String(input || '').trim().replace(/^\/+|\/+$/g, '');
  let publisher;
  const resource = model.match(/(?:^|\/)publishers\/([^/]+)\/models\/(.+)$/i);
  if (resource) { publisher = resource[1].toLowerCase(); model = resource[2]; }
  else {
    model = model.replace(/^models\//i, '');
    if (model.includes('/')) { const at = model.indexOf('/'); publisher = model.slice(0, at).toLowerCase(); model = model.slice(at + 1); }
  }
  if (!publisher) {
    if (/^claude(?:-|$)/i.test(model)) publisher = 'anthropic';
    else if (/^(?:mistral|codestral|jamba|grok|llama|deepseek|qwen|kimi|minimax|glm|gpt-oss)(?:-|$)/i.test(model)) publisher = 'partner';
    else if (/^gemma.*-maas(?:$|[-.:@])/i.test(model)) publisher = 'google';
  }
  const protocol = publisher === 'anthropic' ? 'anthropic'
    : !publisher || (publisher === 'google' && !/-maas(?:$|[-.:@])/i.test(model)) ? 'gemini' : 'openai';
  return { protocol, model };
}

export function activeExtra(message) {
  const extra = record(message?.extra);
  const swipe = Number.isInteger(message?.swipe_id) && message.swipe_id >= 0 ? message.swipe_id : 0;
  const field = name => Array.isArray(extra[`${name}BySwipe`])
    ? record(extra[`${name}BySwipe`][swipe]) : record(extra[name]);
  return { usage: field('usage'), metrics: field('generationMetrics'), swipe };
}

export function mapUsage(message) {
  const { usage: u, metrics, swipe } = activeExtra(message);
  const raw = record(u.provider_raw);
  const transport = String(metrics.provider || '').toLowerCase();
  const originalModel = String(metrics.model || '');
  if (!originalModel || count(u.prompt_tokens) === undefined || count(u.completion_tokens) === undefined) return null;
  const vertex = transport === 'google_vertex' ? vertexRoute(originalModel) : null;
  const native = transport === 'google' || vertex?.protocol === 'gemini';
  const anthropic = transport === 'anthropic' || vertex?.protocol === 'anthropic';
  const read = native ? 0 : first(raw.prompt_tokens_details?.cached_tokens, raw.input_tokens_details?.cached_tokens,
    raw.cache_read_input_tokens, raw.prompt_cache_hit_tokens, raw.cachedContentTokenCount) ?? 0;
  const write = native ? 0 : first(raw.cache_creation_input_tokens, raw.cache_write_tokens,
    raw.prompt_tokens_details?.cache_write_tokens, raw.input_tokens_details?.cache_write_tokens) ?? 0;
  // Anthropic's normalized prompt includes cache; Marinara's input excludes it.
  const prompt = anthropic ? first(raw.input_tokens) ?? Math.max(0, u.prompt_tokens - read - write) : u.prompt_tokens;
  const reasoning = native ? Math.max(0, (count(u.total_tokens) ?? (u.prompt_tokens + u.completion_tokens)) - u.prompt_tokens - u.completion_tokens)
    : first(raw.completion_tokens_details?.reasoning_tokens, raw.output_tokens_details?.reasoning_tokens, raw.reasoning_tokens);
  const notes = [];
  if (native) {
    notes.push('Gemini 직접 연결: 캐시 토큰 미확인 · 캐시 읽기 차감 없이 계산');
    if (reasoning > 0) notes.push(`추론 ${reasoning.toLocaleString('ko-KR')} tok 추정 (전체 − 입력 − 출력)`);
    else notes.push('추론 토큰: 양의 차이를 확인하지 못해 추가 합산하지 않음');
  }
  if (vertex) notes.push(`Vertex ${vertex.protocol} 연결 · 원본 모델 ${originalModel}`);
  return {
    provider: native ? 'google' : anthropic ? 'anthropic' : transport || 'unknown',
    model: vertex ? vertex.model : originalModel,
    tokensPrompt: prompt, tokensCompletion: u.completion_tokens,
    tokensCachedPrompt: read, tokensCacheWritePrompt: write,
    ...(reasoning !== undefined ? { tokensReasoning: reasoning } : {}),
    ...(count(metrics.tokensLastRequestInput) !== undefined ? { tokensLastRequestInput: metrics.tokensLastRequestInput } : {}),
    ...(count(metrics.requestCount) !== undefined ? { requestCount: metrics.requestCount } : {}),
    ...(typeof metrics.serviceTier === 'string' ? { serviceTier: metrics.serviceTier } : {}),
    geminiDirectApi: native, transportProvider: transport, notes, swipe,
  };
}

export function createdAt(message) {
  const swipe = Number.isInteger(message?.swipe_id) ? message.swipe_id : 0;
  const date = message?.swipe_dates?.[swipe] ?? message?.send_date ?? message?.created_at;
  if (typeof date !== 'number' || !Number.isFinite(date) || date <= 0) return null;
  return new Date(date < 1e12 ? date * 1000 : date).toISOString();
}

export function revision(message) {
  return JSON.stringify([message?.id, message?.swipe_id, activeExtra(message), createdAt(message)]);
}
