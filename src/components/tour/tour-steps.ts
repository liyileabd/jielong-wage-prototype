/**
 * 新手引导步骤配置 —— 唯一数据源。
 * 改流程只改这个文件：增删步骤、改文案、调出现顺序。
 *
 * target：页面上被高亮的元素，用 data-tour="xxx" 标记
 * place ：气泡默认在哪一侧（空间不够会自动翻面）
 * page  ：这一步属于哪个页（目前只做首页单页，跨页留第二版）
 */
export interface TourStep {
  page: string;
  target: string;
  place: "top" | "bottom" | "left" | "right";
  title: string;
  desc: string;
}

/** 缓存键：走完或跳过后写一次，下次不再自动弹；改版本号可重新引导（tour_v2_done） */
export const TOUR_KEY = "tour_v1_done";

const STEPS: TourStep[] = [
  {
    page: "home",
    target: "tabs",
    place: "bottom",
    title: "先按分类找接龙",
    desc: "发布的 / 参与的 / 收藏的 / 管理的，点一下就能切换。",
  },
  {
    page: "home",
    target: "publish",
    place: "bottom",
    title: "从这里发起接龙",
    desc: "选一种类型、填好内容，两步就能发出去。",
  },
  {
    page: "home",
    target: "card",
    place: "bottom",
    title: "接龙都在列表里",
    desc: "点卡片看详情；卡片右下「···」可以管理、撤回。",
  },
  {
    page: "home",
    target: "tabbar",
    place: "top",
    title: "底部四个常用入口",
    desc: "班级群组、创建发布、模板中心、个人中心，随时切。",
  },
];

export function tourStepsFor(page: string) {
  return STEPS.filter((step) => step.page === page);
}
