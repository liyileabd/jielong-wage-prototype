"use client";

import { Icon } from "@/components/ui/Icon";
import styles from "./CardSheet.module.css";

type IconName = React.ComponentProps<typeof Icon>["name"];

export interface CardSheetItem {
  key: string;
  label: string;
  icon: IconName;
  color: string;
}

/** 工资条卡片的「···」菜单 */
export const wageSheetItems: CardSheetItem[] = [
  { key: "撤回", label: "撤回", icon: "edit", color: "#f5a623" },
  { key: "查看数据", label: "查看数据", icon: "chart", color: "#9b6fea" },
  { key: "导出数据", label: "导出数据", icon: "upload", color: "#8a8f99" },
  { key: "加入文件夹", label: "加入文件夹", icon: "folder", color: "#4b8ef4" },
];

/** 已撤回卡片的「···」菜单：只剩「删除」 */
export const revokedSheetItems: CardSheetItem[] = [
  { key: "删除", label: "删除", icon: "trash", color: "#e5484d" },
];

interface CardSheetProps {
  open: boolean;
  items?: CardSheetItem[];
  /** 员工视角（如九月的张三）没有撤回权限，菜单里不显示撤回 */
  allowRevoke?: boolean;
  onClose: () => void;
  onPick: (key: string) => void;
}

export function CardSheet({
  open,
  items,
  allowRevoke = true,
  onClose,
  onPick,
}: CardSheetProps) {
  if (!open) return null;
  const list = allowRevoke ? (items ?? wageSheetItems) : (items ?? wageSheetItems).filter((item) => item.key !== "撤回");

  return (
    <div className={styles.root} role="dialog" aria-modal="true">
      <button type="button" className={styles.mask} aria-label="关闭" onClick={onClose} />

      <div className={styles.card}>
        <div className={styles.grid} style={{ gridTemplateColumns: `repeat(${list.length}, 1fr)` }}>
          {list.map((item) => (
            <button
              key={item.key}
              type="button"
              className={styles.item}
              onClick={() => onPick(item.key)}
            >
              <span className={styles.icon} style={{ color: item.color }}>
                <Icon name={item.icon} size={25} strokeWidth={1.7} />
              </span>
              <span className={styles.label}>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <button type="button" className={styles.cancel} onClick={onClose}>
        取消
      </button>
    </div>
  );
}
