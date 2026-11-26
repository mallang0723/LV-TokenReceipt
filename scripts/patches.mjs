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
    replacement: 'usage=await marinara.receipt.screenUsage(messageElement,inferProvider);',
  },
  {
    id: 'swipe-metadata-invalidation',
    anchor: '    let cache=chatMessageCaches.get(chatId);',
    replacement: '    if(marinara.receipt.consumeRevision(chatId)) chatMessageCaches.delete(chatId);\n    let cache=chatMessageCaches.get(chatId);',
  },
  {
    id: 'lumiverse-cache-ttl-note',
    anchor: '실제 TTL은 Marinara의 Anthropic 연결 설정에서 별도로 선택합니다.',
    replacement: '실제 TTL은 루미버스의 Anthropic 연결 설정에서 프롬프트 캐싱을 켠 뒤 별도로 선택합니다.',
  },
  {
    id: 'gemini-native-cache-read-display',
    anchor: '${c.read.toLocaleString()} tok</span><b>${money(c.parts.read,currency)}',
    replacement: '${g.geminiDirectApi===true?"미확인":c.read.toLocaleString()+" tok"}</span><b>${g.geminiDirectApi===true?"미확인":money(c.parts.read,currency)}',
  },
  {
    id: 'gemini-native-cache-write-display',
    anchor: '${c.write.toLocaleString()} tok</span><b>${money(c.parts.write,currency)}',
    replacement: '${g.geminiDirectApi===true?"미확인":c.write.toLocaleString()+" tok"}</span><b>${g.geminiDirectApi===true?"미확인":money(c.parts.write,currency)}',
  },
  {
    id: 'pricing-bridge',
    anchor: '    updateAllFx(false).catch(()=>{});',
    replacement: `    marinara.receipt.pricing?.({compute,profileFor,currentPreset,effectivePreset,profileCurrency,money,won,supportsFx,inferProvider,
      profiles:()=>Object.entries(cfg.profiles||{}).map(([key,p])=>({key,currency:profileCurrency(p)})),
      hasProfile:g=>Object.keys(cfg.profiles||{}).some(key=>key.endsWith('::'+g.model))});
    updateAllFx(false).catch(()=>{});`,
  },
  {
    id: 'receipt-inline',
    anchor: "    const selectedPreset=()=>PRESETS.find(item=>item.id===body.querySelector('[name=preset]').value);",
    replacement: "    marinara.receipt.rendered?.(g,{total:c.total,currency},body);\n    const selectedPreset=()=>PRESETS.find(item=>item.id===body.querySelector('[name=preset]').value);",
  },
  {
    id: 'companion-pointer',
    anchor: '!root.contains(event.target)&&!event.target.closest?.(`.${MESSAGE_BUTTON}`)',
    replacement: '!root.contains(event.target)&&!event.target.closest?.(`.${MESSAGE_BUTTON}, .lv-receipt-extras`)',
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
