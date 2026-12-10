"use client";

import { Icon } from "@/components/ui/Icon";
import styles from "./ManageSheet.module.css";

type IconName = React.ComponentProps<typeof Icon>["name"];

export interface ManageItem {
  key: string;
  label: string;
  icon: IconName;
  color: string;
}

export const manageItems: ManageItem[] = [
  { key: "编辑", label: "修改内容", icon: "edit", color: "#f5a623" },
  { key: "统计", label: "数据统计", icon: "chart", color: "#9b6fea" },
  { key: "导出", label: "导出数据", icon: "download", color: "#8a8f99" },
  { key: "文件夹", label: "加入文件夹", icon: "folder", color: "#4b8ef4" },
  { key: "结束", label: "提前结束", icon: "power", color: "var(--brand)" },
  { key: "删除", label: "删除接龙", icon: "trash", color: "#8a8f99" },
  { key: "收藏", label: "收藏", icon: "star", color: "#ffc247" },
  { key: "邀请", label: "邀请填写", icon: "share", color: "var(--brand)" },
  { key: "清空", label: "清空数据", icon: "eraser", color: "var(--brand)" },
];

interface ManageSheetProps {
  open: boolean;
  saved?: boolean;
  onClose: () => void;
  onPick: (key: string) => void;
}

export function ManageSheet({ open, saved, onClose, onPick }: ManageSheetProps) {
  if (!open) return null;

  return (
    <div className={styles.root} role="dialog" aria-modal="true">
      <button type="button" className={styles.mask} aria-label="关闭" onClick={onClose} />

      <div className={styles.sheet}>
        <div className={styles.grid}>
          {manageItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={styles.item}
              onClick={() => onPick(item.key)}
            >
              <span className={styles.icon} style={{ color: item.color }}>
                <Icon name={item.icon} size={24} strokeWidth={1.7} filled={item.key === "收藏" && saved} />
              </span>
              <span className={styles.label}>{item.label}</span>
            </button>
          ))}
        </div>

        <button type="button" className={styles.cancel} onClick={onClose}>
          取消
        </button>
      </div>
    </div>
  );
}
