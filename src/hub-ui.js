import { storageLink } from './storage.js';
import { modelKey, withTurn } from './turn-price.js';
import { aggregateReports, quoteReport } from './hub-pricing.js';

export function mountHub(ctx, win, currentChat) {
  const doc = win.document, link = storageLink(ctx, 15000, 'token-receipt-hub');
  let data, engine, current, open = false, stopped = false, busy = false, loadVersion = 0;
  const style = doc.createElement('style');
  style.textContent = `.lv-receipt-extras{font:12px/1.5 system-ui;color:var(--foreground,#eee);box-sizing:border-box}
.lv-usage-open{position:fixed;bottom:12px;left:12px;z-index:9998;border:1px solid #777;border-radius:8px;padding:8px;background:var(--background,#222);cursor:pointer}
.lv-usage-panel{position:fixed;right:12px;top:12px;z-index:10000;width:430px;max-width:calc(100vw - 24px);max-height:70vh;overflow:auto;padding:12px;border:1px solid #777;border-radius:10px;background:var(--background,#222);box-shadow:0 4px 18px #0005}
.lv-usage-panel[hidden],.lv-turn-companion[hidden]{display:none}.lv-usage-panel h3{margin:0 0 8px}.lv-usage-panel label{display:block;margin:6px 0}.lv-usage-panel input:not([type=checkbox]),.lv-usage-panel select,.lv-usage-panel textarea{box-sizing:border-box;width:100%;padding:5px;color:inherit;background:var(--secondary,#333);border:1px solid #777;border-radius:4px}.lv-usage-panel button,.lv-turn-companion button{cursor:pointer;color:inherit;background:var(--secondary,#333);border:1px solid #777;border-radius:5px;padding:5px}.lv-usage-panel table{width:100%;border-collapse:collapse}.lv-usage-panel td,.lv-usage-panel th{border-bottom:1px solid #7775;text-align:left;padding:5px;overflow-wrap:anywhere}.lv-usage-panel small{display:block;opacity:.8}
.lv-turn-companion{position:fixed;z-index:9999;max-width:calc(100vw - 24px);max-height:25vh;overflow:auto;box-sizing:border-box;padding:8px;border:1px solid #777;border-radius:8px;background:var(--background,#222)}
`;
  const button = doc.createElement('button'); button.className = 'lv-receipt-extras lv-usage-open'; button.textContent = '확장 호출 · 턴당 가격';
  button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', 'lv-usage-panel');
  const panel = doc.createElement('section'); panel.id = 'lv-usage-panel'; panel.className = 'lv-receipt-extras lv-usage-panel'; panel.hidden = true;
  panel.setAttribute('aria-label', '확장 호출 및 턴당 가격');
  // Only static markup. All producer-supplied values go through textContent/value.
  panel.innerHTML = `<h3>확장 호출</h3><button data-hub="close">닫기</button> <button data-hub="refresh">새로고침</button>
    <p data-hub="status" role="status"></p><small>허용된 확장이 보고한 사용량의 예상액입니다. 보존된 기록만 집계합니다.</small>
    <label>채팅 범위<select data-hub="scope"><option value="chat">현재 채팅</option><option value="all">전체 채팅 (미지정 포함)</option></select></label>
    <label>시작일<input data-hub="from" type="date"></label><label>종료일<input data-hub="to" type="date"></label>
    <div data-hub="summary"></div><div data-hub="rows"></div><details><summary>모델별 산정 근거</summary><div data-hub="basis"></div></details>
    <h3>턴당 가격</h3><small>원작 단가 설정에서 저장한 통화를 따릅니다. 확장 호출에 저장 단가가 없으면 원작 프리셋을 사용합니다.</small>
    <label>모델<select data-hub="model"></select></label><p data-hub="currency"></p>
    <label>턴당 가격<input data-hub="price" type="number" min="0" step="any" placeholder="비워 두면 끔"></label>
    <label><input data-hub="only" type="checkbox"> 토큰 요금 대신 턴당만</label><button data-hub="save-turn">턴당 가격 저장</button>
    <details><summary>수신·보존 설정</summary>
      <label>허용 확장 식별자 (쉼표 또는 줄바꿈)<textarea data-hub="allowlist" rows="4"></textarea></label>
      <small>이 허용 목록은 모든 사용자에게 적용되는 공유 설정입니다. 호스트는 확장 ID만 보증하며, 사용자 귀속은 생산자가 보고한 userId를 신뢰합니다.</small>
      <button data-hub="save-allowlist">공유 허용 목록 저장</button>
      <label>사용자별 보존 개수<input data-hub="maxReports" type="number" min="1" step="1"></label>
      <label>보존 일수<input data-hub="days" type="number" min="1" step="1"></label>
      <small>보존 범위를 줄이면 오래된 보고가 삭제됩니다. 지출이나 호출 횟수를 제한하지 않습니다.</small>
      <button data-hub="save-retention">보존 설정 저장</button>
    </details>`;
  const companion = doc.createElement('aside'); companion.className = 'lv-receipt-extras lv-turn-companion'; companion.hidden = true;
  const messageCost = doc.createElement('div'), edit = doc.createElement('button'); edit.textContent = '턴당 가격 설정'; companion.append(messageCost, edit);
  doc.head.append(style); doc.body.append(button, panel, companion);
  const el = key => panel.querySelector(`[data-hub="${key}"]`);
  const text = (tag, value) => { const node = doc.createElement(tag); node.textContent = value; return node; };
  const amount = (v, currency) => `${engine.money(v, currency)}${engine.supportsFx(currency) ? ` · ${engine.won(v, currency)}` : ''}`;
  function status(value) { el('status').textContent = value; }
  function options() {
    const selected = el('model').value;
    const models = new Map();
    if (current) models.set(current.key, { label: current.key, currency: current.currency });
    for (const report of data?.reports || []) {
      const q = quoteReport(report, engine, data.turns);
      models.set(q.key, { label: q.key, currency: q.currency });
    }
    // Retain controls for models whose reports have expired.
    for (const key of Object.keys(data?.turns || {})) if (!models.has(key)) {
      const [provider, ...model] = key.split('::');
      const profile = engine.profileFor({ provider, model: model.join('::') });
      models.set(key, { label: key, currency: engine.profileCurrency(profile) });
    }
    el('model').replaceChildren(...[...models].map(([key, value]) => { const o = text('option', value.label); o.value = key; o.dataset.currency = value.currency; return o; }));
    if (models.has(selected)) el('model').value = selected;
    fillTurn();
  }
  function fillTurn() {
    const setting = data?.turns?.[el('model').value];
    el('price').value = setting?.price == null ? '' : String(setting.price);
    el('only').checked = setting?.only === true;
    el('currency').textContent = `통화: ${el('model').selectedOptions[0]?.dataset.currency || '모델을 먼저 선택해 주세요'}`;
    el('save-turn').disabled = !el('model').value || busy;
  }
  function render() {
    if (!engine || !data || stopped) return;
    const from = el('from').value ? new Date(`${el('from').value}T00:00:00`).getTime() : -Infinity;
    const to = el('to').value ? new Date(`${el('to').value}T23:59:59.999`).getTime() : Infinity;
    const groups = aggregateReports(data.reports, engine, data.turns, {
      chatId: el('scope').value === 'chat' ? currentChat() || '' : undefined, from, to,
    });
    const table = doc.createElement('table');
    const header = doc.createElement('tr'); ['확장 / 기능', '호출 / 토큰', '예상액'].forEach(v => header.append(text('th', v))); table.append(header);
    const totals = new Map();
    for (const group of groups) {
      const row = doc.createElement('tr');
      row.append(text('td', `${group.extensionId} / ${group.feature}`),
        text('td', `${group.calls}회 · ${group.total.toLocaleString()} tok (입력 ${group.prompt.toLocaleString()} / 출력 ${group.completion.toLocaleString()})${group.cacheUnknown ? ' · 캐시 미확인' : ''}`),
        text('td', `${amount(group.cost, group.currency)} · 턴당 ${engine.money(group.turnCost, group.currency)}`));
      table.append(row); totals.set(group.currency, (totals.get(group.currency) || 0) + group.cost);
    }
    el('rows').replaceChildren(groups.length ? table : text('p', '선택한 범위에 보고된 확장 호출이 없습니다.'));
    el('summary').replaceChildren(...[...totals].map(([currency, cost]) => text('p', `범위 합계: ${amount(cost, currency)}`)));
    const basis = new Map();
    for (const report of data.reports) {
      const q = quoteReport(report, engine, data.turns);
      basis.set(q.key, `${q.key}: ${q.basis} · ${q.currency}${q.g.cacheUnknown ? ' · 캐시 미확인, 차감 없음' : ''}`);
    }
    el('basis').replaceChildren(...[...basis.values()].map(value => text('p', value)));
    options(); sync();
  }
  async function request(action = 'list', value) {
    const version = ++loadVersion; busy = true;
    panel.querySelectorAll('button').forEach(b => { b.disabled = true; });
    try {
      const next = await link.call(action, value);
      if (stopped || version !== loadVersion) return;
      data = next;
      el('allowlist').value = next.allowlist.join('\n');
      el('maxReports').value = String(next.retention.maxReports); el('days').value = String(next.retention.days);
      status(action === 'list' ? '' : '저장되었습니다.'); render();
    } catch { if (!stopped) status('설정을 읽거나 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.'); }
    finally { busy = false; if (!stopped) { panel.querySelectorAll('button').forEach(b => { b.disabled = false; }); fillTurn(); } }
  }
  function show() { open = true; panel.hidden = false; button.setAttribute('aria-expanded', 'true'); void request(); }
  function hide() { open = false; panel.hidden = true; button.setAttribute('aria-expanded', 'false'); button.focus(); }
  button.onclick = () => open ? hide() : show(); edit.onclick = () => { show(); if (current) { el('model').value = current.key; fillTurn(); } };
  el('close').onclick = hide; el('refresh').onclick = () => void request();
  for (const name of ['scope', 'from', 'to']) el(name).onchange = render;
  el('model').onchange = fillTurn;
  el('save-turn').onclick = () => void request('turn', { key: el('model').value, price: el('price').value, only: el('only').checked });
  el('save-allowlist').onclick = () => void request('allowlist', el('allowlist').value.split(/[\s,]+/).filter(Boolean));
  el('save-retention').onclick = () => void request('retention', { maxReports: Number(el('maxReports').value), days: Number(el('days').value) });
  const keydown = e => { if (e.key === 'Escape' && open) hide(); }; doc.addEventListener('keydown', keydown);
  function sync() {
    if (stopped) return;
    const root = doc.getElementById('mari-token-receipt');
    const visible = !!(current && engine && data && root && !root.hidden && root.querySelector('.tr-title'));
    if (companion.hidden === visible) companion.hidden = !visible;
    if (!visible) return;
    const q = withTurn(current.total, data.turns[current.key]);
    const value = q.enabled ? `턴당 ${engine.money(q.turnCost, current.currency)}${q.only ? ' · 토큰 요금 제외' : ' + 토큰 요금'} · 적용 합계 ${amount(q.total, current.currency)} (원작 턴 합계는 토큰 요금)` : '턴당 가격: 꺼짐 · 원작 토큰 요금 적용';
    if (messageCost.textContent !== value) messageCost.textContent = value;
    const rect = root.getBoundingClientRect();
    const left = rect.left >= 340 ? rect.left - 328 : 12;
    const top = rect.left >= 340 ? Math.max(12, rect.top) : 12;
    for (const [key, value] of Object.entries({ left: `${left}px`, top: `${top}px`, width: '316px' })) if (companion.style[key] !== value) companion.style[key] = value;
  }
  return {
    pricing(value) { engine = value; void request(); },
    rendered(g, cost) { current = { ...cost, key: modelKey(g) }; if (data && engine) { if (open) render(); else { options(); sync(); } } },
    sync, chatChanged() { if (open) render(); },
    dispose() { stopped = true; link.dispose(); doc.removeEventListener('keydown', keydown); button.remove(); panel.remove(); companion.remove(); style.remove(); },
  };
}
