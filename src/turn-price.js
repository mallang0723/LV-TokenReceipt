export const modelKey = g => `${g.transportProvider || g.provider}::${g.model}`;
export function turnSetting(value = {}) {
  const price = value.price === '' || value.price == null ? null : Number(value.price);
  if (price !== null && (!Number.isFinite(price) || price < 0)) throw new Error('턴당 가격은 0 이상의 숫자여야 합니다.');
  return { price, only: value.only === true };
}
export function withTurn(tokenCost, setting) {
  const { price, only } = turnSetting(setting);
  const enabled = price !== null;
  return { tokenCost, turnCost: enabled ? price : 0, enabled, only: enabled && only,
    total: tokenCost === null && !(enabled && only) ? null : (enabled && only ? 0 : tokenCost) + (enabled ? price : 0) };
}
