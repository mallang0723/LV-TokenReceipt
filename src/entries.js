// Optional host entry points shared by Lumiverse 1.2.5 and 1.3.0.
const ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 7h6M9 11h6M9 15h3"/></svg>';
export function addEntries(ctx, panel, refresh) {
  const handles = [], offs = [];
  let tab, stopped = false;
  const open = () => {
    if (stopped) return;
    try { tab?.activate?.(); refresh(); } catch { /* Host placement unavailable. */ }
  };
  try {
    if (typeof ctx.ui?.registerDrawerTab === 'function') {
      tab = ctx.ui.registerDrawerTab({ id: 'token-receipt', title: '토큰 영수증', shortName: '영수증',
        headerTitle: '토큰 영수증', description: '확장 호출 사용량과 턴당 가격',
        keywords: ['토큰', '영수증', '확장 호출', '턴당 가격', 'token', 'receipt', 'usage', 'cost', 'price'], iconSvg: ICON });
      handles.push(tab);
      tab.root.replaceChildren(panel);
      if (typeof tab.onActivate === 'function') offs.push(tab.onActivate(() => { if (!stopped) refresh(); }));
    }
  } catch { /* Older or unavailable drawer API: never create a floating fallback. */ }
  try {
    if (typeof tab?.activate === 'function' && typeof ctx.ui?.registerInputBarAction === 'function') {
      const action = ctx.ui.registerInputBarAction({ id: 'token-receipt-open', label: '토큰 영수증', iconSvg: ICON });
      handles.push(action);
      if (typeof action.onClick === 'function') offs.push(action.onClick(open));
    }
  } catch { /* The drawer remains usable without an input menu API. */ }
  return {
    open,
    dispose() {
      if (stopped) return;
      stopped = true;
      for (const off of offs) { try { off?.(); } catch {} }
      for (const handle of handles.reverse()) { try { handle?.destroy?.(); } catch {} }
    },
  };
}
