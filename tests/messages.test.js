import { test, expect } from 'bun:test';
import { messageSource } from '../src/messages.js';

const row = n => ({ id: `m${n}`, chat_id: 'chat1', index_in_chat: n * 2, swipe_id: 0, send_date: 1000 + n,
  extra: { generationMetrics: { provider: 'openai', model: 'gpt-6-sol' }, usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 } } });

test('recent store projection never fetches and metadata remains bounded', async () => {
  const rows = Array.from({ length: 100 }, (_, n) => row(n));
  const source = messageSource({ getActiveChat: () => ({ chatId: 'chat1' }), messages: {
    getRecent(limit) { expect(limit).toBe(50); return rows.slice(-limit); },
  } }, () => { throw new Error('unexpected fetch'); });
  expect((await source.read('chat1', 'm99')).id).toBe('m99');
  expect(source.metadata(row(2))).toHaveLength(50);
  expect(source.metadata(row(2)).at(-1).id).toBe('m2');
  source.dispose();
});

test('older messages use a 50-row tail then bounded single-row binary probes across index gaps', async () => {
  const rows = Array.from({ length: 1000 }, (_, n) => row(n));
  const calls = [];
  const source = messageSource({ getActiveChat: () => ({ chatId: 'chat1' }), messages: { getRecent: () => [] } }, async url => {
    const p = new URL(url, 'http://example.test').searchParams; calls.push(p);
    expect(Number(p.get('limit'))).toBeLessThanOrEqual(50);
    const data = p.get('tail') === 'true' ? rows.slice(-50) : rows.slice(Number(p.get('offset')), Number(p.get('offset')) + 1);
    return new Response(JSON.stringify({ data, total: rows.length }));
  });
  try {
    const [a, b] = await Promise.all([source.read('chat1', 'm42', 84), source.read('chat1', 'm42', 84)]);
    expect(a.id).toBe('m42'); expect(b.id).toBe('m42'); expect(calls.length).toBeLessThanOrEqual(25);
    const before = calls.length; await source.read('chat1', 'm42', 84); expect(calls.length).toBe(before);
    expect(calls.filter(p => p.get('tail') === 'true')).toHaveLength(1);
  } finally { source.dispose(); }
});

test('failed requests observe TTL; invalidation permits retry without a background fetch', async () => {
  let clock = 0, calls = 0;
  const source = messageSource({ getActiveChat: () => ({ chatId: 'chat1' }), messages: { getRecent: () => [] } }, async () => {
    calls++; throw new Error('offline');
  }, () => clock);
  try {
    await expect(source.read('chat1', 'm1', 2)).rejects.toThrow('offline');
    await expect(source.read('chat1', 'm1', 2)).rejects.toThrow('offline'); expect(calls).toBe(1);
    clock = 15001; await expect(source.read('chat1', 'm1', 2)).rejects.toThrow('offline'); expect(calls).toBe(2);
    source.invalidate(); expect(calls).toBe(2);
    await expect(source.read('chat1', 'm1', 2)).rejects.toThrow('offline'); expect(calls).toBe(3);
  } finally { source.dispose(); }
});

test('chat switch rejects late requests and active swipe changes invalidate metadata', async () => {
  let chat = 'chat1', resolve;
  const rows = [];
  const source = messageSource({ getActiveChat: () => ({ chatId: chat }), messages: { getRecent: () => rows } },
    () => new Promise(r => { resolve = r; }));
  try {
    const pending = source.read('chat1', 'm1', 2);
    chat = 'chat2'; resolve(new Response(JSON.stringify({ data: [row(1)], total: 1 })));
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    chat = 'chat1'; rows.push(row(1)); await source.read('chat1', 'm1', 2);
    expect(source.consumeRevision()).toBe(true); expect(source.consumeRevision()).toBe(false);
    rows[0].swipe_id = 1; await source.read('chat1', 'm1', 2); expect(source.consumeRevision()).toBe(true);
  } finally { source.dispose(); }
});

test('in-flight reads stay shared and TTL starts when the response finishes', async () => {
  let clock = 0, calls = 0, resolve;
  const source = messageSource({ getActiveChat: () => ({ chatId: 'chat1' }), messages: { getRecent: () => [] } },
    () => { calls++; return new Promise(r => { resolve = r; }); }, () => clock);
  try {
    const first = source.read('chat1', 'm1', 2); clock = 16000;
    const second = source.read('chat1', 'm1', 2); expect(calls).toBe(1);
    resolve(new Response(JSON.stringify({ data: [row(1)], total: 1 }))); await Promise.all([first, second]);
    clock = 30000; await source.read('chat1', 'm1', 2); expect(calls).toBe(1);
  } finally { source.dispose(); }
});

test('invalidation rejects a pending old-swipe response even within the same chat', async () => {
  let resolve;
  const source = messageSource({ getActiveChat: () => ({ chatId: 'chat1' }), messages: { getRecent: () => [] } },
    () => new Promise(r => { resolve = r; }));
  try {
    const pending = source.read('chat1', 'm1', 2);
    source.invalidate();
    resolve(new Response(JSON.stringify({ data: [row(1)], total: 1 })));
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    const selected = { ...row(1), swipe_id: 2 };
    expect(source.metadata(selected)[0].activeSwipeIndex).toBe(2);
  } finally { source.dispose(); }
});
