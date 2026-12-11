/**
 * 「工资条」新功能指引 —— 步骤配置（唯一数据源）。
 *
 * 目的：原型在原有接龙基础上新增了工资条，这套引导负责把人从群组带到新功能，
 * 并把文档里新增的能力逐个走一遍：
 * 入口 → 任命负责人 → 导入 → 发布设置 → 重名匹配 → 逐人编辑/发送
 * → 撤回与重发 → 已读统计 → 整份撤回 → 导出 → 员工只看自己那条。
 * 文案以文档原文为准，尽量不自己发挥（见 5.8 撤回与重发等）。
 * 首页那套老的接龙引导不动。
 *
 * 每一步字段：
 *  page   ：这一步所在页的标识（WageTour 用它判断当前路由是否匹配、是否需要跳页）
 *  href   ：这一步要跳到的地址（用 h() 生成，兼容 dev / 静态导出）
 *  target ：被高亮的元素，页面上用 data-tour="xxx" 标记
 *  place  ：气泡默认方位（空间不够自动翻面）
 *  openSheet：到这一步时自动展开群应用面板（工资条藏在里面）
 *  title / desc：气泡文案
 */
import { h } from "@/lib/nav";

export interface WageTourStep {
  page: string;
  href: string;
  target: string;
  /** 一步要同时框住几块相关区域时列出全部锚点，高亮框取它们的并集 */
  targets?: string[];
  place: "top" | "bottom" | "left" | "right";
  title: string;
  desc: string;
  openSheet?: boolean;
  /** 气泡钉在顶部、不画箭头：目标所在的面板铺满下半屏时用，别把面板盖住 */
  pinTop?: boolean;
  /**
   * 允许用户自己滑动：目标比一屏还高时（整份工资条明细）用。
   * 气泡钉在顶部不动，高亮框随内容走，用户能滑着看完整份。
   */
  scrollable?: boolean;
}

const STEPS: WageTourStep[] = [
  {
    page: "groups",
    href: h("groups", { tab: "group" }),
    target: "group-card",
    place: "bottom",
    title: "从「工作群」开始",
    desc: "工资条是群组里的新工具，和接龙、打卡并列，只挂在「工作群」下，班级里没有。先点开这个工作群。",
  },
  {
    page: "group-detail",
    href: h("group-detail", { id: "g1" }),
    target: "group-fab",
    place: "top",
    title: "群里的工具都在 + 里",
    desc: "进群后，接龙、打卡、工资条这些小工具，都收在右下角的「+」里。点开它。",
  },
  {
    page: "group-detail",
    href: h("group-detail", { id: "g1" }),
    target: "wage-app",
    /** 面板铺满下半屏，气泡放上面会把面板盖空，改钉在顶部、只留高亮框 */
    place: "top",
    pinTop: true,
    title: "新增的「工资条」在这里",
    desc: "应用面板里多了一个「工资条」——这就是本次新增的功能。点它进入工资条。",
    openSheet: true,
  },
  {
    page: "group-manage",
    href: h("group-manage", { id: "g1" }),
    target: "wage-owner-entry",
    place: "bottom",
    title: "谁能发工资条，由群主点名",
    desc: "工资条权限不跟群角色走，只发给被点名的人。群管理里新增了「工资条负责人」：点进去勾人即可，可多选、带搜索框，默认群主本人；负责人也能自己辞任。",
  },
  {
    page: "wage",
    href: h("wage", { from: "group:g1" }),
    target: "wage-import",
    /** 「导入工资表」和「沿用上月」是两个并列入口，一起框住 */
    targets: ["wage-import", "wage-carry"],
    place: "bottom",
    title: "导入工资表就能发",
    desc: "负责人上传 Excel / WPS 表格，系统读第一个工作表、自动识别表头。也可以「沿用上月」，直接复用上次的工资数据。",
  },
  {
    page: "wage-upload",
    href: h("wage-upload", { from: "group:g1" }),
    target: "wage-setting",
    /** 上传的文件 + 发布设置 + 「只看自己」开关是一整段，别只框下半截 */
    targets: ["wage-file", "wage-setting", "wage-privacy"],
    place: "bottom",
    title: "发布设置：月份、标题、只看自己",
    desc: "导入后确认所属月份和标题。「员工只能查看自己的工资条」默认开启、不能关——这是工资条和接龙最不一样的地方，每人只拿到自己那一行。",
  },
  {
    page: "wage-match",
    href: h("wage-match", { from: "group:g1", month: "2026-11", title: "2026年11月工资条" }),
    target: "wage-warning",
    place: "bottom",
    title: "先核一遍匹配结果",
    desc: "系统按群成员的「群内名」去对工资表里的姓名。重名、对不上的人会在这一条里提示，去电脑端手动配对或按工号配对；没配上的不会发出去。",
  },
  {
    page: "wage-status",
    href: h("wage-status", { from: "group:g1", id: "wage-2026-11", title: "2026年11月工资条" }),
    target: "wage-row",
    place: "bottom",
    title: "点开一个人就能改，改完就发",
    desc: "名单里每一行就是一条工资条。点某一行，从底部弹出这个人的全部明细，再点单条金额就能改——不用改 Excel 重传。改完点这一行的「发送」发给他；没发的可以底部「全部发送」一次发完。",
  },
  {
    page: "wage-status",
    href: h("wage-status", { from: "group:g1", id: "wage-2026-11", title: "2026年11月工资条" }),
    target: "wage-row-action",
    place: "top",
    title: "撤回与重发",
    desc: "1、不支持修改；2、可以单条撤回；3、在发布24小时内可以整份撤回。",
  },
  {
    page: "wage-status",
    href: h("wage-status", { from: "group:g1", id: "wage-2026-11", title: "2026年11月工资条" }),
    target: "wage-tabs",
    place: "bottom",
    title: "已读统计就在这几个 tab",
    desc: "「未发送 / 未查看 / 已查看」已经分好，谁还没看一目了然。员工点开工资条，状态就自动变成已查看。",
  },
  {
    page: "wage-status-oct",
    href: h("wage-status-oct", {
      from: "group:g1",
      title: "2026年8月工资条",
      sheet: "revoked",
      revoked: 1,
    }),
    target: "wage-revoked",
    place: "bottom",
    title: "整份撤回（发布 24 小时内）",
    desc: "卡片「···」里可以整份撤回，24 小时内有效。撤回后就是这一屏：全员退回未发送、按钮都是「重发」，顶部标着「该工资条已全部撤回」；只要重发出去一个人，这条提示就消失。",
  },
  {
    page: "wage-export",
    href: h("wage-export", {
      from: "group:g1",
      id: "wage-2026-11",
      title: "2026年11月工资条",
    }),
    target: "wage-export-btn",
    place: "top",
    title: "导出发放与已读记录",
    desc: "卡片「···」→「导出数据」：生成 Excel 下载链接，页面上还带着当前已查看人数。负责人和群主都能导。",
  },
  {
    page: "wage-mine",
    href: h("wage-mine", { from: "group:g1", title: "2026年10月工资条" }),
    target: "wage-mine-body",
    place: "bottom",
    /** 整份明细比一屏高，允许滑动；气泡放底部，别压住页头和姓名 */
    scrollable: true,
    title: "员工这边：整份都只属于他",
    desc: "整份只有他一个人，看不到别人的。",
  },
];

export const WAGE_TOUR_STEPS = STEPS;

/** 判断当前路由是否已是这一步所在页（dev 路径 /groups 与静态导出 groups.html 都认） */
export function stepMatchesPage(step: WageTourStep, pathname: string): boolean {
  const p = pathname.toLowerCase();
  switch (step.page) {
    /** 带连字符的页要排在前面判断，否则 wage-status 会吃掉 wage-status-oct */
    case "wage-status-oct":
      return p.includes("wage-status-oct");
    case "wage-status":
      return p.includes("wage-status") && !p.includes("wage-status-oct");
    case "wage-upload":
      return p.includes("wage-upload");
    case "wage-match":
      return p.includes("wage-match");
    case "wage-export":
      return p.includes("wage-export");
    case "wage-mine":
      return p.includes("wage-mine");
    case "group-manage":
      return p.includes("group-manage");
    case "groups":
      return p.includes("groups");
    case "group-detail":
      return p.includes("group-detail");
    /** 工资条首页：精确匹配，不能把 wage-xxx 也认成它 */
    case "wage":
      return /\/wage(?:\.html)?$/.test(p) || p.endsWith("/wage/index.html");
    default:
      return false;
  }
}
