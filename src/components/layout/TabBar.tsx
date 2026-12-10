"use client";

import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { h, type RouteKey } from "@/lib/nav";
import styles from "./TabBar.module.css";

type TabIcon = "home" | "grid" | "plus" | "template" | "person";

const items: { key: RouteKey; label: string; icon: TabIcon }[] = [
  { key: "home", label: "我的接龙", icon: "home" },
  { key: "groups", label: "班级·群组", icon: "grid" },
  { key: "publish", label: "创建发布", icon: "plus" },
  { key: "templates", label: "模板中心", icon: "template" },
  { key: "me", label: "个人中心", icon: "person" },
];

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav className={styles.bar} data-tour="tabbar">
      {items.map((item) => {
        const active =
          pathname.includes(`/${item.key}`) ||
          (item.key === "home" && pathname.endsWith("home.html"));
        const isCenter = item.key === "publish";

        return (
          <a
            key={item.key}
            href={h(item.key)}
            className={`${styles.item} ${active ? styles.active : ""}`}
          >
            {isCenter ? (
              <span className={styles.centerBox}>
                <Icon name="plusBare" size={22} />
              </span>
            ) : (
              <Icon name={item.icon} size={23} filled={active} strokeWidth={active ? 0 : 1.6} />
            )}
            <span className={styles.label}>{item.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
