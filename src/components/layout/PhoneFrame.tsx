"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { StatusBar } from "./StatusBar";
import { TabBar } from "./TabBar";
import { WageTour } from "@/components/tour/WageTour";
import { h } from "@/lib/nav";
import styles from "./PhoneFrame.module.css";

interface PhoneFrameProps {
  children: ReactNode;
  tabBar?: boolean;
}

/** 二级页不显示底部 tab */
const SECOND_LEVEL = [
  "/wage",
  "/group-detail",
  "/group-manage",
  "/wage-owner",
  "/class-detail",
  "/create-group",
  "/join-group",
  "/invite",
  "/wage-upload",
  "/wage-match",
  "/wage-status",
  "/wage-status-oct",
  "/wage-detail",
  "/wage-mine",
  "/wage-export",
];

/**
 * 「按刷新」时把落点拉回群组页。
 *
 * 关键：这个原型全是 `<a href>`，点链接本身就是一次整页加载，
 * 不能拿「本次是不是整页加载」当刷新判断，否则点哪儿都被弹回群组页。
 * 只能用 Navigation Timing 的 type === "reload" 认真正的刷新（Cmd+R / F5）。
 * ?tour=0 / ?stay=1 可跳过这次拉回。
 */
function useBackToGroupsOnReload() {
  useEffect(() => {
    const nav = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (!nav || nav.type !== "reload") return;

    const q = new URLSearchParams(window.location.search);
    if (q.get("tour") === "0" || q.get("stay") === "1") return;

    const full = window.location.pathname.replace(/\.html$/, "");
    const tail = full.substring(full.lastIndexOf("/")) || "/";
    // 已经在群组页 / 首页（含根路径，根页自己会跳）就不要再动了
    const stay =
      tail === "/" || tail === "" || tail === "/index" || tail === "/home" || tail.startsWith("/groups");
    if (stay) return;

    window.location.replace(h("groups", { tab: "group" }));
  }, []);
}

export function PhoneFrame({ children, tabBar = true }: PhoneFrameProps) {
  useBackToGroupsOnReload();

  const nextPath = (usePathname() ?? "").replace(/\.html$/, "");
  // 静态导出（file:// 或子路径预览）下 usePathname 不可靠，用浏览器实际地址兜底
  const [browserPath, setBrowserPath] = useState("");
  useEffect(() => {
    const p = window.location.pathname.replace(/\.html$/, "");
    setBrowserPath(p.substring(p.lastIndexOf("/")));
  }, [nextPath]);
  const pathname = browserPath && SECOND_LEVEL.some((p) => browserPath === p || browserPath.startsWith(`${p}/`))
    ? browserPath
    : nextPath;
  const isSecond = SECOND_LEVEL.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  return (
    <div className={styles.stage}>
      <div className={styles.phone} data-app-frame="1">
        <StatusBar />
        <main className={styles.viewport}>{children}</main>
        {tabBar && !isSecond && <TabBar />}
        <WageTour />
      </div>
    </div>
  );
}
