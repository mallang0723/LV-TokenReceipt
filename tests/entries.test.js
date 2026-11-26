import { test, expect } from 'bun:test';
import { addEntries } from '../src/entries.js';

test('missing or throwing placement APIs are optional, including cleanup', () => {
  for (const ui of [undefined, {}, {
    registerDrawerTab() { throw new Error('missing'); }, registerInputBarAction() { throw new Error('missing'); },
  }]) {
    const entries = addEntries({ ui }, {}, () => {});
    expect(() => entries.open()).not.toThrow(); expect(() => entries.dispose()).not.toThrow();
  }
  let destroyed = 0;
  const tab = { root: { replaceChildren() {} }, activate() { throw new Error('unloaded'); },
    onActivate() { return () => { throw new Error('unloaded'); }; }, destroy() { destroyed++; } };
  const entries = addEntries({ ui: { registerDrawerTab: () => tab, registerInputBarAction() { throw new Error('missing'); } } }, {}, () => {});
  expect(() => entries.open()).not.toThrow(); entries.dispose(); entries.dispose();
  expect(destroyed).toBe(1);
});

test('entry activation uses drawer handle and unregisters listeners before destroying handles', () => {
  const calls = [];
  let click, activate;
  const entries = addEntries({ ui: {
    registerDrawerTab(options) { return { root: { replaceChildren(panel) { calls.push('mount'); } },
      activate() { calls.push('activate'); activate(); }, onActivate(fn) { activate = fn; return () => calls.push('off-tab'); },
      destroy() { calls.push('destroy-tab'); } }; },
    registerInputBarAction() { return { onClick(fn) { click = fn; return () => calls.push('off-menu'); }, destroy() { calls.push('destroy-menu'); } }; },
  } }, {}, () => calls.push('refresh'));
  click(); expect(calls).toContain('activate'); expect(calls).toContain('refresh');
  entries.dispose();
  expect(calls.slice(-4)).toEqual(['off-tab', 'off-menu', 'destroy-menu', 'destroy-tab']);
  const count = calls.length; click(); activate(); expect(calls.length).toBe(count);
});
