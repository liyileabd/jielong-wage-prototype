"use client";

import type { ReactNode } from "react";
import { Icon } from "./Icon";
import styles from "./Cell.module.css";

interface CellProps {
  label: ReactNode;
  value?: ReactNode;
  hint?: string;
  arrow?: boolean;
  switchSlot?: ReactNode;
  danger?: boolean;
  onClick?: () => void;
}

export function Cell({
  label,
  value,
  hint,
  arrow = false,
  switchSlot,
  danger = false,
  onClick,
}: CellProps) {
  const interactive = Boolean(onClick);
  return (
    <div
      className={`${styles.cell} ${interactive ? styles.interactive : ""}`}
      onClick={onClick}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
    >
      <span className={`${styles.label} ${danger ? styles.danger : ""}`}>{label}</span>
      <span className={styles.right}>
        {hint && <span className={styles.hint}>{hint}</span>}
        {value && <span className={styles.value}>{value}</span>}
        {switchSlot}
        {arrow && <Icon name="chevron" size={16} className={styles.chevron} />}
      </span>
    </div>
  );
}
