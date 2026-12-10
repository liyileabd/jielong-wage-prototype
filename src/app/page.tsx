"use client";

import { useEffect } from "react";
import { h } from "@/lib/nav";

/**
 * 根路径直接落到「群组」页。
 * 新增的工资条挂在群组里，一打开就该看见入口，而不是停在接龙首页。
 *
 * - 不做客户端路由替换，直接整页跳：dev / 静态导出 / file:// 都绝对跳得动
 * - 引导本身「刷新就重播」，这里不用再带参数
 * 首页仍在 /home（底部「我的接龙」进得去）。
 */
export default function RootRedirect() {
  useEffect(() => {
    window.location.replace(h("groups", { tab: "group" }));
  }, []);

  return null;
}
