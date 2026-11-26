import { DEFAULT_ALLOWLIST, ENDPOINT, OUTBOX, validateReport, retention, prune } from './extension-usage.js';
import { turnSetting } from './turn-price.js';
// User-scoped installs pin userStorage to the owner; keep logical users in separate files too.
const fileFor = userId => `extension-usage/${userId}.json`;
const GLOBAL_QUEUE = Symbol('allowlist');
const SETTINGS = 'usage-allowlist.json';
export function createUsageHub(api, enqueue) {
  let allowed = [...DEFAULT_ALLOWLIST], stopped = false;
  const ready = (async () => {
    if (api.storage && await api.storage.exists(SETTINGS)) allowed = checkAllowlist(JSON.parse(await api.storage.read(SETTINGS)));
  })();
  // Attach a rejection observer immediately; requests still fail closed on load failure.
  void ready.catch(() => {});
  function checkAllowlist(value) {
    if (!Array.isArray(value) || value.length > 100 || !value.every(v => typeof v === 'string' && /^[a-z0-9][a-z0-9_-]{0,127}$/.test(v))) throw new Error('허용 확장 식별자를 확인해 주세요.');
    return [...new Set(value)];
  }
  async function load(userId) {
    const file = fileFor(userId);
    const value = await api.userStorage.exists(file, userId) ? await api.userStorage.getJson(file, { userId }) : {};
    if (!value || typeof value !== 'object' || Array.isArray(value) || (value.reports !== undefined && !Array.isArray(value.reports))) throw new Error('사용량 저장 내용을 확인할 수 없습니다.');
    return { reports: [], turns: {}, ...value, retention: retention(value.retention) };
  }
  async function save(userId, value) { await api.userStorage.setJson(fileFor(userId), value, { userId }); }
  async function answer(ctx) {
    let reportId = null;
    try {
      await ready;
      const extensionId = ctx?.requesterExtensionId;
      if (stopped || !allowed.includes(extensionId)) return { reportId, status: 'rejected', reason: 'allowlist' };
      const report = await api.rpcPool.read(`${extensionId}.${OUTBOX}`);
      if (typeof report?.reportId === 'string' && report.reportId.length <= 128) reportId = report.reportId;
      const reason = validateReport(report);
      if (reason) return { reportId, status: 'rejected', reason };
      return await enqueue(report.userId, async () => {
        if (stopped || !allowed.includes(extensionId)) return { reportId, status: 'rejected', reason: 'allowlist' };
        const data = await load(report.userId);
        data.reports = prune(data.reports, data.retention);
        if (data.reports.some(r => r.extensionId === extensionId && r.reportId === reportId)) return { reportId, status: 'duplicate' };
        if (Date.parse(report.at) < Date.now() - data.retention.days * 86400000) return { reportId, status: 'rejected', reason: 'expired' };
        data.reports = prune([...data.reports, { ...report, extensionId }], data.retention);
        await save(report.userId, data);
        return { reportId, status: 'accepted' };
      });
    } catch { return { reportId, status: 'rejected', reason: 'unavailable' }; }
  }
  async function canEditShared(userId) {
    try {
      if (typeof api.users?.getRole !== 'function') return false;
      const role = await api.users.getRole(userId);
      return role === 'operator' || role === 'admin';
    } catch { return false; }
  }
  async function frontend(frame, userId) {
    await ready;
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(userId)) throw new Error('사용자 식별자를 확인해 주세요.');
    if (frame.action === 'allowlist') {
      await enqueue(GLOBAL_QUEUE, async () => {
        // Check the authenticated frontend user at write time, never a role/user in the payload.
        if (!await canEditShared(userId)) throw new Error('관리자만 바꿀 수 있습니다');
        const next = checkAllowlist(frame.value);
        if (!api.storage) throw new Error('공유 설정 저장소를 사용할 수 없습니다.');
        await api.storage.write(SETTINGS, JSON.stringify(next)); allowed = next;
      });
    }
    const data = await load(userId);
    if (frame.action === 'retention') data.retention = retention(frame.value);
    else if (frame.action === 'turn') {
      const { key, ...setting } = frame.value || {};
      if (typeof key !== 'string' || !key.includes('::') || key.length > 400) throw new Error('모델 식별자를 확인해 주세요.');
      data.turns = { ...data.turns, [key]: turnSetting(setting) };
    } else if (!['list', 'allowlist'].includes(frame.action)) throw new Error('지원하지 않는 요청입니다.');
    data.reports = prune(data.reports, data.retention);
    await save(userId, data);
    return { ...data, allowlist: [...allowed], canEditShared: await canEditShared(userId) };
  }
  if (api.rpcPool?.handle) api.rpcPool.handle(ENDPOINT, answer, { requires: [] });
  return { frontend, answer, dispose() { stopped = true; api.rpcPool?.unregister?.(ENDPOINT); } };
}
