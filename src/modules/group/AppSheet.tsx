"use client";

import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { h } from "@/lib/nav";
import styles from "@/modules/group/AppSheet.module.css";

type IconName = ComponentProps<typeof Icon>["name"];

export interface AppEntry {
  key: string;
  label: string;
  tone: string;
  icon: IconName;
}

interface AppSheetProps {
  open: boolean;
  title: string;
  apps: AppEntry[];
  onClose: () => void;
  /** 面板底部额外插入的占位项，用来锁定还没设计的功能位置 */
  extra?: ReactNode;
  /** 工资条的入口地址，带上来源，方便工资条页返回上一页 */
  payrollHref?: string;
}

const toneClass: Record<string, string> = {
  mint: styles.toneMint,
  lilac: styles.toneLilac,
  sky: styles.toneSky,
  sand: styles.toneSand,
  rose: styles.toneRose,
  blue: styles.toneBlue,
  violet: styles.toneViolet,
  teal: styles.toneTeal,
  amber: styles.toneAmber,
  gray: styles.toneGray,
};

export function AppSheet({ open, title, apps, onClose, extra, payrollHref }: AppSheetProps) {
  if (!open) return null;

  return (
    <div className={styles.root} role="dialog" aria-modal="true">
      <button type="button" className={styles.mask} aria-label="关闭" onClick={onClose} />
      <div className={styles.sheet}>
        <div className={styles.head}>
          <span className={styles.title}>{title}</span>
          <a href={h("wip", { name: "应用管理" })} className={styles.manage}>
            管理
          </a>
        </div>

        <div className={styles.grid}>
          {apps.map((app) => (
            <a
              key={app.key}
              href={
                app.key === "payroll" ? (payrollHref ?? h("wage")) : h("wip", { name: app.label })
              }
              className={styles.item}
              data-tour={app.key === "payroll" ? "wage-app" : undefined}
            >
              <span className={`${styles.icon} ${toneClass[app.tone] ?? ""}`}>
                <Icon name={app.icon} size={24} strokeWidth={1.7} />
              </span>
              <span className={styles.label}>{app.label}</span>
            </a>
          ))}
          {extra}
        </div>
      </div>
    </div>
  );
}
