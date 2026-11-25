// Applied only to a build-time copy. Vendor bytes never change.
export const PATCHES = [
  {
    id: 'active-chat',
    anchor: '    return activeSidebarChatId()||latestRequestedChatId();',
    replacement: '    return marinara.receipt.currentChatId();',
  },
  {
    id: 'screen-usage',
    anchor: 'usage=usageFromScreen(messageElement);',
    replacement: 'usage=await marinara.receipt.screenUsage(messageElement);',
  },
  {
    id: 'custom-provider-provenance',
    anchor: "if(!usage.provider||usage.provider==='custom'||usage.provider==='unknown') usage.provider=inferProvider(usage.model);",
    replacement: "if(!usage.provider||usage.provider==='unknown') usage.provider=inferProvider(usage.model);",
  },
  {
    id: 'swipe-metadata-invalidation',
    anchor: '    let cache=chatMessageCaches.get(chatId);',
    replacement: '    if(marinara.receipt.consumeRevision(chatId)) chatMessageCaches.delete(chatId);\n    let cache=chatMessageCaches.get(chatId);',
  },
];
export function applyPatches(source) {
  let result = source;
  for (const p of PATCHES) {
    if (result.split(p.anchor).length !== 2) throw new Error(`patch ${p.id}: anchor must occur exactly once`);
    result = result.replace(p.anchor, p.replacement);
  }
  return result;
}
