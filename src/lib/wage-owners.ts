/** 工资条负责人：按群持久化多选名单，整页跳转后仍保留 */

const KEY_PREFIX = "wage_owners_";
const keyOf = (groupId: string) => `${KEY_PREFIX}${groupId}`;

/** 读取已选负责人；没有记录时回退到默认名单 */
export function getWageOwners(groupId: string, fallback: string[]): string[] {
  try {
    const raw = window.localStorage.getItem(keyOf(groupId));
    if (!raw) return fallback;
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : fallback;
  } catch {
    return fallback;
  }
}

/** 保存已选负责人 */
export function setWageOwners(groupId: string, names: string[]) {
  try {
    window.localStorage.setItem(keyOf(groupId), JSON.stringify(names));
  } catch {
    /* 隐私模式忽略 */
  }
}
