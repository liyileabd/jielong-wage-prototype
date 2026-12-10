"use client";

import styles from "./ConfirmDialog.module.css";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  /** 危险操作，确认按钮显示为红色 */
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** 微信风格确认弹窗：居中、两键、确认在右 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "确定",
  cancelText = "取消",
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className={styles.root} role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className={styles.mask} aria-label="关闭" onClick={onCancel} />
      <div className={styles.dialog}>
        <h2 className={styles.title}>{title}</h2>
        {message && <p className={styles.message}>{message}</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.action} onClick={onCancel}>
            {cancelText}
          </button>
          <button
            type="button"
            className={`${styles.action} ${danger ? styles.danger : styles.primary}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
