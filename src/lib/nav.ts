export type Query = Record<string, string | number | null | undefined>;

export type RouteKey =
  | "home"
  | "groups"
  | "group-detail"
  | "class-detail"
  | "create-group"
  | "join-group"
  | "group-manage"
  | "invite"
  | "publish"
  | "detail"
  | "templates"
  | "me"
  | "coupons"
  | "wage"
  | "wage-upload"
  | "wage-match"
  | "wage-status"
  | "wage-status-oct"
  | "wage-detail"
  | "wage-mine"
  | "wage-export"
  | "wage-owner"
  | "wip";

/**
 * 开发服务使用 App Router 路径，静态导出使用同目录的 xxx.html。
 * 统一从这里生成，避免各页面自行判断运行模式。
 */
export function h(path: RouteKey, query?: Query): string {
  const isStaticExport = process.env.NEXT_PUBLIC_REL_EXPORT === "1";
  // 根路径现在是「跳到群组页」的入口，首页单独占 /home
  const file = isStaticExport
    ? path === "home"
      ? "home.html"
      : `${path}.html`
    : path === "home"
      ? "/home"
      : `/${path}`;

  const pairs = query
    ? Object.entries(query)
        .filter(([, value]) => value !== undefined && value !== null && value !== "")
        .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    : [];

  const search = pairs.length > 0 ? `?${pairs.join("&")}` : "";
  return `${file}${search}`;
}

/**
 * 二级页的返回目标。
 * from 记录来源，形如 group:g1 / class:cl1；缺省回列表页。
 * 不能用 router.back()：href 跳转会压历史栈，来回点会转圈退不出去。
 */
export function backTo(from: string | null | undefined, fallback: RouteKey = "groups"): string {
  const [kind, id] = (from ?? "").split(":");
  if (kind === "home") return h("home");
  if (kind === "wage") return h("wage");
  if (id && kind === "group") return h("group-detail", { id });
  if (id && kind === "class") return h("class-detail", { id });
  return h(fallback);
}
