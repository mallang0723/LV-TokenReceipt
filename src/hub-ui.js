import { addEntries } from './entries.js';
import { storageLink } from './storage.js';
import { modelKey, withTurn } from './turn-price.js';
import { aggregateReports, quoteReport } from './hub-pricing.js';

export function mountHub(ctx, win, currentChat, recentUsage = () => null) {
  const doc = win.document, link = storageLink(ctx, 15000, 'token-receipt-hub');
  let data, engine, current, stopped = false, busy = false, loadVersion = 0, failure = '', failureKey = null;
  const style = doc.createElement('style');
  style.textContent = `.lv-receipt-extras{font:12px/1.5 system-ui;color:var(--lumiverse-text,#eee);box-sizing:border-box}
.lv-receipt-extras[hidden],.lv-receipt-extras [hidden]{display:none!important}
.lv-usage-panel{position:static;width:100%;min-width:0;max-width:100%;padding:12px;overflow-wrap:anywhere}
.lv-usage-panel table{table-layout:fixed}
.lv-usage-panel[hidden]{display:none}.lv-usage-panel h3{margin:0 0 8px}.lv-usage-panel label{display:block;margin:6px 0}.lv-usage-panel input,.lv-usage-panel select,.lv-usage-panel textarea{color:inherit;background:var(--lumiverse-fill,#333);border:1px solid var(--lumiverse-border,#777)}
.lv-usage-panel input:not([type=checkbox]),.lv-usage-panel select,.lv-usage-panel textarea{box-sizing:border-box;width:100%;padding:5px;border-radius:4px}.lv-usage-panel button{cursor:pointer;color:inherit;background:var(--lumiverse-fill,#333);border:1px solid var(--lumiverse-border,#777);border-radius:5px;padding:5px}.lv-usage-panel button:hover{background:var(--lumiverse-fill-hover,#333);border-color:var(--lumiverse-border-hover,#777)}
.lv-usage-panel input::placeholder,.lv-usage-panel textarea::placeholder{color:var(--lumiverse-text-dim,#777)}
.lv-usage-panel table{width:100%;border-collapse:collapse}.lv-usage-panel td,.lv-usage-panel th{border-bottom:1px solid var(--lumiverse-border,#7775);text-align:left;padding:5px;overflow-wrap:anywhere}.lv-usage-panel small,.lv-usage-panel .lv-basis-empty{display:block;color:var(--lumiverse-text-muted,#eee)}
.lv-turn-line,.lv-receipt-note{position:static;overflow-wrap:anywhere;font:11px/1.4 system-ui;margin-top:5px}
#mari-token-receipt[id] .lv-turn-line button{border:0;padding:0 0 0 6px;text-decoration:underline;background:transparent;color:inherit;font:inherit;cursor:pointer}
.lv-receipt-note{color:var(--lumiverse-text-muted,#f5b84b)}.lv-receipt-error,.lv-usage-panel [data-hub="turn-error"]{display:block;color:var(--lumiverse-danger,#ff6b9d);font:11px/1.4 system-ui;overflow-wrap:anywhere}
`;
  const panel = doc.createElement('section'); panel.id = 'lv-usage-panel'; panel.className = 'lv-receipt-extras lv-usage-panel'; panel.hidden = false;
  panel.setAttribute('aria-label', '확장 호출 및 턴당 가격');
  // Only static markup. All producer-supplied values go through textContent/value.
  panel.innerHTML = `<h3>확장 호출</h3><button data-hub="refresh">새로고침</button>
    <p data-hub="status" role="status"></p><small>허용된 확장이 보고한 사용량의 예상액입니다. 보존된 기록만 집계합니다.</small>
    <label>채팅 범위<select data-hub="scope"><option value="chat">현재 채팅</option><option value="all">전체 채팅 (미지정 포함)</option></select></label>
    <label>시작일<input data-hub="from" type="date"></label><label>종료일<input data-hub="to" type="date"></label>
    <div data-hub="summary"></div><div data-hub="rows"></div><details><summary>모델별 산정 근거</summary><div data-hub="basis"></div></details>
    <h3>턴당 가격</h3><small>원작 단가 설정에서 저장한 통화를 따릅니다. 저장 단가가 없으면 보고 시각의 공식 Standard 프리셋을 사용하며, 모델 단가가 없으면 미확인으로 표시합니다.</small>
    <label>모델<select data-hub="model"></select></label><p data-hub="currency"></p>
    <label>턴당 가격<input data-hub="price" type="number" min="0" step="any" placeholder="비워 두면 끔"></label>
    <label><input data-hub="only" type="checkbox"> 토큰 요금 대신 턴당만</label><button data-hub="save-turn">턴당 가격 저장</button><p data-hub="turn-error" role="alert" tabindex="-1" hidden></p>
    <details><summary>수신·보존 설정</summary>
      <label>허용 확장 식별자 (쉼표 또는 줄바꿈)<textarea data-hub="allowlist" rows="4" readonly></textarea></label>
      <small>이 허용 목록은 모든 사용자에게 적용되는 공유 설정입니다. 호스트는 확장 ID만 보증하며, 사용자 귀속은 생산자가 보고한 userId를 신뢰합니다.</small>
      <small data-hub="shared-note">관리자만 바꿀 수 있습니다</small><button data-hub="save-allowlist" disabled>공유 허용 목록 저장</button>
      <label>사용자별 보존 개수<input data-hub="maxReports" type="number" min="1" step="1"></label>
      <label>보존 일수<input data-hub="days" type="number" min="1" step="1"></label>
      <small>보존 범위를 줄이면 오래된 보고가 삭제됩니다. 지출이나 호출 횟수를 제한하지 않습니다.</small>
      <button data-hub="save-retention">보존 설정 저장</button>
    </details>`;
  const turnLine = doc.createElement('div'); turnLine.className = 'lv-turn-line';
  const messageCost = doc.createElement('span'), edit = doc.createElement('button');
  edit.type = 'button'; edit.textContent = '턴당 가격 설정'; turnLine.append(messageCost, edit);
  const note = doc.createElement('div'); note.className = 'lv-receipt-note'; note.setAttribute('role', 'note');
  const popupError = doc.createElement('span'); popupError.className = 'lv-receipt-error'; popupError.setAttribute('role', 'alert');
  doc.head.append(style);
  const el = key => panel.querySelector(`[data-hub="${key}"]`);
  const text = (tag, value) => { const node = doc.createElement(tag); node.textContent = value; return node; };
  const amount = (v, currency) => v === null ? '단가 미확인' : `${engine.money(v, currency)}${engine.supportsFx(currency) ? ` · ${engine.won(v, currency)}` : ''}`;
  function status(value) { el('status').textContent = value; }
  function sharedAccess() {
    const editable = data?.canEditShared === true;
    el('allowlist').readOnly = !editable;
    el('save-allowlist').disabled = busy || !editable;
    el('shared-note').hidden = editable;
  }
  function clearFailure() {
    failure = ''; failureKey = null; popupError.remove();
    el('turn-error').hidden = true; el('turn-error').textContent = '';
  }
  function showFailure(message, key = current?.key) {
    failure = message; failureKey = key || null;
    status(message); sync();
    el('turn-error').textContent = message; el('turn-error').hidden = false;
    // The link closes the popup before opening the drawer; keep the fallback visible there too.
    if (panel.isConnected) {
      try { el('turn-error').scrollIntoView?.({ block: 'nearest' }); } catch {}
    }
  }
  function options() {
    const selected = el('model').value;
    const models = new Map();
    const recent = recentUsage();
    if (recent) {
      const key = modelKey(recent);
      const profile = engine.profileFor(recent);
      models.set(key, { label: key, currency: engine.profileCurrency(profile) });
    }
    for (const profile of engine.profiles()) if (!models.has(profile.key)) {
      models.set(profile.key, { label: profile.key, currency: profile.currency });
    }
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
        text('td', `${group.unknownCalls ? (group.unknownCalls === group.calls ? '단가 미확인' : `확인된 소계 ${amount(group.cost, group.currency)}`) + ` · 미확인 ${group.unknownCalls}회` : amount(group.cost, group.currency)} · 턴당 ${engine.money(group.turnCost, group.currency)}`));
      table.append(row);
      const sum = totals.get(group.currency) || { cost: 0, calls: 0, unknownCalls: 0 };
      sum.cost += group.cost; sum.calls += group.calls; sum.unknownCalls += group.unknownCalls;
      totals.set(group.currency, sum);
    }
    el('rows').replaceChildren(groups.length ? table : text('p', '선택한 범위에 보고된 확장 호출이 없습니다.'));
    el('summary').replaceChildren(...[...totals].map(([currency, sum]) => text('p', sum.unknownCalls ? `${currency} · ${sum.unknownCalls === sum.calls ? '단가 미확인' : `확인된 소계: ${amount(sum.cost, currency)}`} · 미확인 ${sum.unknownCalls}회` : `범위 합계: ${amount(sum.cost, currency)}`)));
    const basis = new Map();
    for (const report of data.reports) {
      const q = quoteReport(report, engine, data.turns);
      basis.set(q.key, `${q.key}: ${q.basis} · ${q.currency}${q.g.cacheUnknown ? ' · 캐시 미확인, 차감 없음' : ''}`);
    }
    el('basis').replaceChildren(...[...basis.values()].map(value => text('p', value)));
    if (!basis.size) {
      const empty = text('p', '선택한 범위에 보고된 확장 호출이 없어 산정 근거가 없습니다. 단가는 메시지 영수증의 「이 모델 단가 설정」에서 저장한 값 → 공식 프리셋 순으로 적용됩니다.');
      empty.className = 'lv-basis-empty';
      el('basis').append(empty);
    }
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
      clearFailure(); status(action === 'list' ? '' : '저장되었습니다.'); render();
    } catch {
      if (!stopped && version === loadVersion) {
        if (action === 'allowlist' && data) data.canEditShared = false;
        showFailure(action === 'turn' ? '턴당 가격을 저장하지 못했습니다. 다시 시도해 주세요.'
          : '설정을 읽거나 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.', value?.key);
      }
    }
    finally { busy = false; if (!stopped) { panel.querySelectorAll('button').forEach(b => { b.disabled = false; }); fillTurn(); sharedAccess(); } }
  }
  edit.onclick = () => {
    // Use the original close handler (focus, aria, request cleanup), before host drawer activation.
    doc.getElementById('mari-token-receipt')?.querySelector('[data-act="close"]')?.click();
    entries.open();
    if (current) { el('model').value = current.key; fillTurn(); }
  };
  el('refresh').onclick = () => { if (!busy) void request(); };
  for (const name of ['scope', 'from', 'to']) el(name).onchange = render;
  el('model').onchange = fillTurn;
  el('save-turn').onclick = () => void request('turn', { key: el('model').value, price: el('price').value, only: el('only').checked });
  el('save-allowlist').onclick = () => void request('allowlist', el('allowlist').value.split(/[\s,]+/).filter(Boolean));
  el('save-retention').onclick = () => void request('retention', { maxReports: Number(el('maxReports').value), days: Number(el('days').value) });
  function sync() {
    if (stopped) return;
    const root = doc.getElementById('mari-token-receipt');
    const total = current?.body?.querySelector('.tr-total');
    if (!root || root.hidden || !total?.isConnected || !root.contains(total)) {
      turnLine.remove(); note.remove(); popupError.remove(); return;
    }
    let after = total;
    const q = data && engine ? withTurn(current.total, data.turns[current.key]) : null;
    if (q?.enabled) {
      const value = `턴당 ${engine.money(q.turnCost, current.currency)}${q.only ? ' · 토큰 요금 제외' : ''} · 적용 합계 ${amount(q.total, current.currency)}`;
      if (messageCost.textContent !== value) messageCost.textContent = value;
      if (total.nextElementSibling !== turnLine) total.after(turnLine);
      after = turnLine;
    } else turnLine.remove();
    const notes = current.notes?.join(' · ');
    if (notes) {
      if (note.textContent !== notes) note.textContent = notes;
      if (after.nextElementSibling !== note) after.after(note);
      after = note;
    } else note.remove();
    if (failure && (!failureKey || failureKey === current.key)) {
      if (popupError.textContent !== failure) popupError.textContent = failure;
      if (q?.enabled) { if (popupError.parentElement !== turnLine) turnLine.append(popupError); }
      else if (after.nextElementSibling !== popupError) after.after(popupError);
    } else popupError.remove();
  }
  const entries = addEntries(ctx, panel, () => { if (!busy && !stopped) void request(); });

  return {
    pricing(value) { engine = value; void request(); },
    rendered(g, cost, body) { current = { ...cost, key: modelKey(g), body, notes: g.notes }; if (data && engine) render(); else sync(); },
    sync, showFailure, chatChanged() { current = null; clearFailure(); render(); },
    attachStatus(node) { panel.prepend(node); },
    dispose() { stopped = true; entries.dispose(); link.dispose(); panel.remove(); turnLine.remove(); note.remove(); popupError.remove(); style.remove(); },
  };
}
