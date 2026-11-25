// @bun
// src/backend.js
var KIND = "token-receipt-settings";
function start(api) {
  const queues = new Map;
  const off = api.onFrontendMessage((frame, userId, frontendSessionId) => {
    if (frame?.type !== KIND || typeof frame.requestId !== "string")
      return;
    if (typeof userId !== "string" || !userId)
      return;
    const run = async () => {
      try {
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
        api.sendToFrontend({ type: KIND, requestId: frame.requestId, ok: false, error: String(error?.message || error) }, userId, { frontendSessionId });
      }
    };
    const task = (queues.get(userId) || Promise.resolve()).catch(() => {}).then(run);
    queues.set(userId, task);
    task.finally(() => {
      if (queues.get(userId) === task)
        queues.delete(userId);
    }).catch(() => {});
  });
  return off;
}
if (typeof spindle !== "undefined")
  start(spindle);
export {
  start
};
