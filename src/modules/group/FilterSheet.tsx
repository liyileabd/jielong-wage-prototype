"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import styles from "./FilterSheet.module.css";

export const chainTypes = [
  "全部",
  "接龙",
  "打卡",
  "填表",
  "投票",
  "活动",
  "签到",
  "评分",
  "核查",
  "抽签",
  "签名",
];

export const chainStatuses = ["全部", "进行中", "已结束"] as const;

export interface FilterValue {
  /** 空数组表示「全部」 */
  types: string[];
  status: "all" | "ongoing" | "ended";
}

export const emptyFilter: FilterValue = { types: [], status: "all" };

const statusKey: Record<(typeof chainStatuses)[number], FilterValue["status"]> = {
  全部: "all",
  进行中: "ongoing",
  已结束: "ended",
};

interface FilterSheetProps {
  open: boolean;
  value: FilterValue;
  onClose: () => void;
  onConfirm: (next: FilterValue) => void;
}

export function FilterSheet({ open, value, onClose, onConfirm }: FilterSheetProps) {
  const [draft, setDraft] = useState<FilterValue>(value);

  useEffect(() => {
    if (open) setDraft(value);
  }, [open, value]);

  if (!open) return null;

  const toggleType = (label: string) => {
    if (label === "全部") {
      setDraft((d) => ({ ...d, types: [] }));
      return;
    }
    setDraft((d) => ({
      ...d,
      types: d.types.includes(label)
        ? d.types.filter((t) => t !== label)
        : [...d.types, label],
    }));
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="筛选">
      <div className={styles.panel}>
        <div className={styles.body}>
          <p className={styles.groupTitle}>接龙类型</p>
          <div className={styles.grid}>
            {chainTypes.map((label) => {
              const active = label === "全部" ? draft.types.length === 0 : draft.types.includes(label);
              return (
                <button
                  key={label}
                  type="button"
                  className={`${styles.chip} ${active ? styles.chipActive : ""}`}
                  onClick={() => toggleType(label)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <p className={styles.groupTitle}>接龙状态</p>
          <div className={styles.statusRow}>
            {chainStatuses.map((label) => (
              <button
                key={label}
                type="button"
                className={`${styles.chip} ${draft.status === statusKey[label] ? styles.chipActive : ""}`}
                onClick={() => setDraft((d) => ({ ...d, status: statusKey[label] }))}
              >
                {label}
              </button>
            ))}
          </div>

          <p className={styles.groupTitle}>最后更新</p>
          <div className={styles.rangeRow}>
            <button type="button" className={styles.select}>
              全部
              <Icon name="chevron" size={13} className={styles.chev} />
            </button>
            <button type="button" className={styles.range}>
              开始时间
              <em className={styles.tilde}>~</em>
              结束时间
            </button>
          </div>

          <p className={styles.groupTitle}>创建时间</p>
          <div className={styles.rangeRow}>
            <button type="button" className={styles.select}>
              全部
              <Icon name="chevron" size={13} className={styles.chev} />
            </button>
            <button type="button" className={styles.range}>
              开始时间
              <em className={styles.tilde}>~</em>
              结束时间
            </button>
          </div>
        </div>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.reset}
            onClick={() => setDraft({ ...emptyFilter })}
          >
            重置
          </button>
          <button
            type="button"
            className={styles.confirm}
            onClick={() => onConfirm(draft)}
          >
            确定
          </button>
        </div>
      </div>

      <button
        type="button"
        className={styles.mask}
        aria-label="关闭筛选"
        onClick={onClose}
      />
    </div>
  );
}
