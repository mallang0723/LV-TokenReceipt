// Applied only to a build-time copy. Vendor bytes never change.
export const PATCHES = [
  {
    id: 'active-chat',
    anchor: '    return activeSidebarChatId()||latestRequestedChatId();',
    replacement: '    return marinara.receipt.currentChatId();',
  },
  {
    id: 'screen-usage',
    anchor: '      const screen=!isConversation?usageFromScreen(messageElement):null;',
    replacement: '      if(sources.metadata||(!isConversation&&sources.rpScreen)||(isConversation?sources.conversationPeek:sources.rpPeekFallback)) await marinara.receipt.prepare(messageElement);\n      const screen=!isConversation?marinara.receipt.screenUsage(messageElement):null;',
  },
  {
    id: 'swipe-metadata-invalidation',
    anchor: '    let cache=chatMessageCaches.get(chatId);',
    replacement: '    if(marinara.receipt.consumeRevision(chatId)) chatMessageCaches.delete(chatId);\n    let cache=chatMessageCaches.get(chatId);',
  },
  {
    id: 'gemini-native-cache-read-display',
    anchor: '${c.read.toLocaleString()} tok</span><b>${moneyOrUnknown(c.parts.read)}',
    replacement: '${(g.geminiDirectApi===true||g.geminiCacheUnknown===true)?"미확인":c.read.toLocaleString()+" tok"}</span><b>${(g.geminiDirectApi===true||g.geminiCacheUnknown===true)?"미확인":moneyOrUnknown(c.parts.read)}',
  },
  {
    id: 'gemini-native-cache-write-display',
    anchor: '${c.write.toLocaleString()} tok</span><b>${moneyOrUnknown(c.parts.write)}',
    replacement: '${(g.geminiDirectApi===true||g.geminiCacheUnknown===true)?"미확인":c.write.toLocaleString()+" tok"}</span><b>${(g.geminiDirectApi===true||g.geminiCacheUnknown===true)?"미확인":moneyOrUnknown(c.parts.write)}',
  },
  {
    id: 'pricing-bridge',
    anchor: '    updateAllFx(false).catch(()=>{});',
    replacement: `    marinara.receipt.pricing?.({compute,profileFor,currentPreset,effectivePreset,profileCurrency,money,won,supportsFx,
      profiles:()=>Object.entries(cfg.profiles||{}).map(([key,p])=>({key,currency:profileCurrency(p)}))});
    updateAllFx(false).catch(()=>{});`,
  },
  {
    id: 'receipt-inline',
    anchor: "    const selectedPreset=()=>PRESETS.find(item=>item.id===body.querySelector('[name=preset]').value);",
    replacement: "    marinara.receipt.rendered?.(g,{total:configured?c.total:null,currency},body);\n    const selectedPreset=()=>PRESETS.find(item=>item.id===body.querySelector('[name=preset]').value);",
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
