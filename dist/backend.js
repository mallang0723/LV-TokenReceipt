// @bun
// src/extension-usage.js
var DEFAULT_ALLOWLIST = ["st_translator", "anon_memory_lv", "chronicle_lv", "memory_autoinject_lv"];
var DEFAULT_RETENTION = { maxReports: 2000, days: 90 };
var REPORT_BYTES = 16 * 1024;
var RAW_BYTES = 4096;
var ENDPOINT = "token_cost_receipt_lv.report";
var OUTBOX = "usage-outbox";
var object = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var str = (v, max = 128) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
var count = (v) => Number.isSafeInteger(v) && v >= 0;
var bytes = (v) => new TextEncoder().encode(JSON.stringify(v)).length;
var keys = (v, allowed) => Object.keys(v).every((k) => allowed.includes(k));
function counterTree(v, depth = 0) {
  return depth <= 4 && object(v) && Object.entries(v).every(([k, n]) => /^[a-zA-Z0-9_]{1,80}$/.test(k) && (count(n) || counterTree(n, depth + 1)));
}
function validateReport(r, now = Date.now()) {
  try {
    if (bytes(r) > REPORT_BYTES)
      return "size-limit";
    if (!object(r) || !keys(r, ["v", "reportId", "userId", "chatId", "feature", "model", "provider", "connectionId", "usage", "providerRaw", "at"]) || r.v !== 1 || !str(r.reportId) || !str(r.userId) || !/^[a-zA-Z0-9_-]{1,128}$/.test(r.userId) || !str(r.feature, 80) || !str(r.model, 256) || !str(r.provider, 80) || ["chatId", "connectionId"].some((k) => r[k] !== undefined && !str(r[k])) || !str(r.at, 40) || !/^\d{4}-\d\d-\d\dT/.test(r.at) || !Number.isFinite(Date.parse(r.at)) || Date.parse(r.at) > now + 300000)
      return "schema";
    const u = r.usage;
    if (!object(u) || !keys(u, ["prompt", "completion", "total", "cacheRead", "cacheWrite", "reasoning", "cacheUnknown"]) || !["prompt", "completion", "total"].every((k) => count(u[k])) || ["cacheRead", "cacheWrite", "reasoning"].some((k) => u[k] !== undefined && !count(u[k])) || u.cacheUnknown !== undefined && typeof u.cacheUnknown !== "boolean")
      return "schema";
    if (r.providerRaw !== undefined && (!counterTree(r.providerRaw) || bytes(r.providerRaw) > RAW_BYTES))
      return "provider-raw";
    return null;
  } catch {
    return "schema";
  }
}
function retention(value = {}) {
  const maxReports = value.maxReports ?? DEFAULT_RETENTION.maxReports, days = value.days ?? DEFAULT_RETENTION.days;
  if (!Number.isSafeInteger(maxReports) || maxReports < 1 || !Number.isSafeInteger(days) || days < 1)
    throw new Error("\uBCF4\uC874 \uAC1C\uC218\uC640 \uC77C\uC218\uB294 \uC591\uC758 \uC815\uC218\uC5EC\uC57C \uD569\uB2C8\uB2E4.");
  return { maxReports, days };
}
function prune(reports, config, now = Date.now()) {
  const { maxReports, days } = retention(config);
  return reports.filter((r) => Date.parse(r.at) >= now - days * 86400000).sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).slice(-maxReports);
}

// src/turn-price.js
function turnSetting(value = {}) {
  const price = value.price === "" || value.price == null ? null : Number(value.price);
  if (price !== null && (!Number.isFinite(price) || price < 0))
    throw new Error("\uD134\uB2F9 \uAC00\uACA9\uC740 0 \uC774\uC0C1\uC758 \uC22B\uC790\uC5EC\uC57C \uD569\uB2C8\uB2E4.");
  return { price, only: value.only === true };
}

// src/usage-hub.js
var fileFor = (userId) => `extension-usage/${userId}.json`;
var GLOBAL_QUEUE = Symbol("allowlist");
var SETTINGS = "usage-allowlist.json";
function createUsageHub(api, enqueue) {
  let allowed = [...DEFAULT_ALLOWLIST], stopped = false;
  const ready = (async () => {
    if (api.storage && await api.storage.exists(SETTINGS))
      allowed = checkAllowlist(JSON.parse(await api.storage.read(SETTINGS)));
  })();
  ready.catch(() => {});
  function checkAllowlist(value) {
    if (!Array.isArray(value) || value.length > 100 || !value.every((v) => typeof v === "string" && /^[a-z0-9][a-z0-9_-]{0,127}$/.test(v)))
      throw new Error("\uD5C8\uC6A9 \uD655\uC7A5 \uC2DD\uBCC4\uC790\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    return [...new Set(value)];
  }
  async function load(userId) {
    const file = fileFor(userId);
    const value = await api.userStorage.exists(file, userId) ? await api.userStorage.getJson(file, { userId }) : {};
    if (!value || typeof value !== "object" || Array.isArray(value) || value.reports !== undefined && !Array.isArray(value.reports))
      throw new Error("\uC0AC\uC6A9\uB7C9 \uC800\uC7A5 \uB0B4\uC6A9\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.");
    return { reports: [], turns: {}, ...value, retention: retention(value.retention) };
  }
  async function save(userId, value) {
    await api.userStorage.setJson(fileFor(userId), value, { userId });
  }
  async function answer(ctx) {
    let reportId = null;
    try {
      await ready;
      const extensionId = ctx?.requesterExtensionId;
      if (stopped || !allowed.includes(extensionId))
        return { reportId, status: "rejected", reason: "allowlist" };
      const report = await api.rpcPool.read(`${extensionId}.${OUTBOX}`);
      if (typeof report?.reportId === "string" && report.reportId.length <= 128)
        reportId = report.reportId;
      const reason = validateReport(report);
      if (reason)
        return { reportId, status: "rejected", reason };
      return await enqueue(report.userId, async () => {
        if (stopped || !allowed.includes(extensionId))
          return { reportId, status: "rejected", reason: "allowlist" };
        const data = await load(report.userId);
        data.reports = prune(data.reports, data.retention);
        if (data.reports.some((r) => r.extensionId === extensionId && r.reportId === reportId))
          return { reportId, status: "duplicate" };
        if (Date.parse(report.at) < Date.now() - data.retention.days * 86400000)
          return { reportId, status: "rejected", reason: "expired" };
        data.reports = prune([...data.reports, { ...report, extensionId }], data.retention);
        await save(report.userId, data);
        return { reportId, status: "accepted" };
      });
    } catch {
      return { reportId, status: "rejected", reason: "unavailable" };
    }
  }
  async function canEditShared(userId) {
    try {
      if (typeof api.users?.getRole !== "function")
        return false;
      const role = await api.users.getRole(userId);
      return role === "operator" || role === "admin";
    } catch {
      return false;
    }
  }
  async function frontend(frame, userId) {
    await ready;
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(userId))
      throw new Error("\uC0AC\uC6A9\uC790 \uC2DD\uBCC4\uC790\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    if (frame.action === "allowlist") {
      await enqueue(GLOBAL_QUEUE, async () => {
        if (!await canEditShared(userId))
          throw new Error("\uAD00\uB9AC\uC790\uB9CC \uBC14\uAFC0 \uC218 \uC788\uC2B5\uB2C8\uB2E4");
        const next = checkAllowlist(frame.value);
        if (!api.storage)
          throw new Error("\uACF5\uC720 \uC124\uC815 \uC800\uC7A5\uC18C\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.");
        await api.storage.write(SETTINGS, JSON.stringify(next));
        allowed = next;
      });
    }
    const data = await load(userId);
    if (frame.action === "retention")
      data.retention = retention(frame.value);
    else if (frame.action === "turn") {
      const { key, ...setting } = frame.value || {};
      if (typeof key !== "string" || !key.includes("::") || key.length > 400)
        throw new Error("\uBAA8\uB378 \uC2DD\uBCC4\uC790\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
      data.turns = { ...data.turns, [key]: turnSetting(setting) };
    } else if (!["list", "allowlist"].includes(frame.action))
      throw new Error("\uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uC694\uCCAD\uC785\uB2C8\uB2E4.");
    data.reports = prune(data.reports, data.retention);
    await save(userId, data);
    return { ...data, allowlist: [...allowed], canEditShared: await canEditShared(userId) };
  }
  if (api.rpcPool?.handle)
    api.rpcPool.handle(ENDPOINT, answer, { requires: [] });
  return { frontend, answer, dispose() {
    stopped = true;
    api.rpcPool?.unregister?.(ENDPOINT);
  } };
}

// src/backend.js
var KIND = "token-receipt-settings";
function start(api) {
  const queues = new Map;
  function enqueue(key, run) {
    const task = (queues.get(key) || Promise.resolve()).catch(() => {}).then(run);
    queues.set(key, task);
    task.finally(() => {
      if (queues.get(key) === task)
        queues.delete(key);
    }).catch(() => {});
    return task;
  }
  const hub = createUsageHub(api, enqueue);
  const off = api.onFrontendMessage((frame, userId, frontendSessionId) => {
    if (![KIND, "token-receipt-hub"].includes(frame?.type) || typeof frame.requestId !== "string")
      return;
    if (typeof userId !== "string" || !userId)
      return;
    const run = async () => {
      try {
        if (frame.type === "token-receipt-hub") {
          const data = await hub.frontend(frame, userId);
          api.sendToFrontend({ type: frame.type, requestId: frame.requestId, ok: true, data }, userId, { frontendSessionId });
          return;
        }
        const value = await api.userStorage.getJson("settings.json", { fallback: {}, userId });
        let data = value;
        if (frame.action === "patch") {
          if (!frame.value || typeof frame.value !== "object" || Array.isArray(frame.value) || JSON.stringify(frame.value).length > 1e6)
            throw new Error("Invalid settings");
          data = { ...value, ...frame.value };
          await api.userStorage.setJson("settings.json", data, { userId });
        } else if (frame.action !== "get")
          throw new Error("Unsupported settings action");
        api.sendToFrontend({ type: KIND, requestId: frame.requestId, ok: true, data }, userId, { frontendSessionId });
      } catch (error) {
        try {
          api.toast?.error?.(frame.action === "turn" ? "\uD134\uB2F9 \uAC00\uACA9\uC744 \uC800\uC7A5\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694." : "\uC601\uC218\uC99D \uC124\uC815\uC744 \uC77D\uAC70\uB098 \uC800\uC7A5\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694.", { userId, title: "\uD1A0\uD070 \uC601\uC218\uC99D" });
        } catch {}
        api.sendToFrontend({ type: frame.type, requestId: frame.requestId, ok: false, error: String(error?.message || error) }, userId, { frontendSessionId });
      }
    };
    enqueue(userId, run);
  });
  return () => {
    off();
    hub.dispose();
  };
}
if (typeof spindle !== "undefined")
  start(spindle);
export {
  start
};
