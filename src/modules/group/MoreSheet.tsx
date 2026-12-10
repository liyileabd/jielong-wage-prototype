"use client";

import styles from "./MoreSheet.module.css";

export type MoreKey = "fav" | "managed";

interface MoreSheetProps {
  open: boolean;
  active?: MoreKey;
  onClose: () => void;
  onPick: (key: MoreKey) => void;
}

const items: { key: MoreKey; label: string }[] = [
  { key: "fav", label: "收藏的" },
  { key: "managed", label: "管理的" },
];

export function MoreSheet({ open, active, onClose, onPick }: MoreSheetProps) {
  if (!open) return null;

  return (
    <div className={styles.root} role="dialog" aria-modal="true">
      <button type="button" className={styles.mask} aria-label="关闭" onClick={onClose} />

      <div className={styles.wrap}>
        <div className={styles.card}>
          <p className={styles.title}>选择内容</p>
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`${styles.item} ${active === item.key ? styles.itemActive : ""}`}
              onClick={() => onPick(item.key)}
            >
              {item.label}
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
