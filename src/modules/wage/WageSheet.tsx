"use client";

import { useEffect, useMemo, useState } from "react";
import type { WageEmployee } from "@/types";
import { formatMoney, grossPay } from "./wage";
import { formatRevokeAt } from "@/lib/revoked";
import { Icon } from "@/components/ui/Icon";
import styles from "./WageSheet.module.css";

/** 这条工资条的发放记录：撤回 / 重新发送的时间，撤回后不丢 */
export interface WageLogEntry {
  type: "revoke" | "resend";
  at: string;
}

interface WageSheetProps {
  employee: WageEmployee | null;
  /** 整份已撤回的批次：只能看，不能改 */
  readOnly?: boolean;
  /** 这条是撤回来的（状态为未发送）：提示改完点「重发」 */
  resend?: boolean;
  /** 单条撤回 / 重发的时间线 */
  log?: WageLogEntry[];
  onClose: () => void;
  onSave: (employee: WageEmployee) => void;
}

type FieldKey =
  | "baseSalary"
  | "positionAllowance"
  | "attendanceDays"
  | "personalLeave"
  | "sickLeave"
  | "personalLeaveDeduction"
  | "sickLeaveDeduction"
  | "socialSecurity"
  | "housingFund";

const EDITABLE_FIELDS: { key: FieldKey; label: string; integer?: boolean }[] = [
  { key: "baseSalary", label: "基本工资" },
  { key: "positionAllowance", label: "岗位补贴" },
  { key: "attendanceDays", label: "应出勤天数", integer: true },
  { key: "personalLeave", label: "事假", integer: true },
  { key: "sickLeave", label: "病假", integer: true },
  { key: "personalLeaveDeduction", label: "事假扣款" },
  { key: "sickLeaveDeduction", label: "病假扣款" },
  { key: "socialSecurity", label: "个人社保" },
  { key: "housingFund", label: "个人公积金" },
];

function valueOf(employee: WageEmployee, key: FieldKey) {
  return employee[key];
}

/** 是否有可编辑字段被改动（用于外层列表判断要不要打「已修改」） */
export function hasWageChanges(before: WageEmployee, after: WageEmployee) {
  return EDITABLE_FIELDS.some((field) => before[field.key] !== after[field.key]);
}

export function WageSheet({ employee, readOnly = false, resend = false, log, onClose, onSave }: WageSheetProps) {
  const [draft, setDraft] = useState<WageEmployee | null>(employee);
  /** 打开弹层时的原始值，作为「是否已修改」的对比基准 */
  const [baseline, setBaseline] = useState<WageEmployee | null>(employee);
  const [editing, setEditing] = useState<FieldKey | null>(null);

  useEffect(() => {
    setDraft(employee);
    setBaseline(employee);
    setEditing(null);
    // 只在切换员工（含关闭再打开）时重置基准；保存后 id 不变，标记要留着供核对
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employee?.id]);

  const total = useMemo(() => (draft ? grossPay(draft) : 0), [draft]);
  const changedKeys = useMemo(
    () =>
      draft && baseline
        ? EDITABLE_FIELDS.filter((field) => draft[field.key] !== baseline[field.key]).map((field) => field.key)
        : [],
    [draft, baseline],
  );
  if (!employee || !draft || !baseline) return null;

  /** 未发送可编辑；撤回来的也是未发送，先改金额再点「重发」 */
  const editable = !readOnly && (draft.state === "unsent" || draft.state === "revoked");
  const update = (key: FieldKey, value: string) => {
    const field = EDITABLE_FIELDS.find((item) => item.key === key);
    const number = Number(value);
    setDraft({
      ...draft,
      [key]: field?.integer ? Math.max(0, Math.round(number || 0)) : Math.max(0, number || 0),
    });
  };

  const commit = () => {
    if (editing) onSave(draft);
    setEditing(null);
  };

  const cancel = () => {
    setDraft(employee);
    setEditing(null);
  };

  return (
    <div className={styles.root} role="dialog" aria-modal="true" aria-label={`${employee.name}工资条`}>
      <button type="button" className={styles.mask} aria-label="关闭" onClick={onClose} />
      <div className={styles.panel}>
        <header className={styles.head}>
          <span className={styles.avatar}>{employee.name.slice(0, 1)}</span>
          <div className={styles.headMain}>
            <strong>{employee.name}</strong>
            <span>{employee.dept} · {employee.job}</span>
          </div>
          <button type="button" className={styles.close} aria-label="关闭" onClick={onClose}>
            <Icon name="plusBare" size={19} />
          </button>
        </header>

        <div className={styles.body}>
          <div className={styles.card}>
            {[
              ["工号", employee.no, false],
              ["部门", employee.dept, false],
              ["职位", employee.job, false],
            ].map(([label, value]) => (
              <div className={styles.row} key={label as string}>
                <span>{label}</span>
                <span>{value}</span>
              </div>
            ))}
            {EDITABLE_FIELDS.map((field) => {
              const isEditing = editing === field.key;
              const canEdit = editable;
              const value = valueOf(draft, field.key);
              const changed = changedKeys.includes(field.key);
              return (
                <div
                  className={`${styles.row} ${canEdit ? styles.rowEditable : ""} ${changed ? styles.rowChanged : ""}`}
                  key={field.key}
                  onClick={() => canEdit && setEditing(field.key)}
                >
                  <span>
                    {field.label}
                    {changed && <i className={styles.dot} />}
                  </span>
                  {isEditing ? (
                    <input
                      autoFocus
                      className={styles.input}
                      inputMode="decimal"
                      value={String(value)}
                      onChange={(event) => update(field.key, event.target.value)}
                    />
                  ) : (
                    <span className={changed ? styles.changedValue : undefined}>
                      {field.integer ? value : formatMoney(value)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className={styles.total}>
            <span>应发合计</span>
            <strong>{formatMoney(total)}</strong>
          </div>
          {log && log.length > 0 && (
            <div className={styles.log}>
              <span className={styles.logTitle}>发放记录</span>
              <ul>
                {log.map((item, index) => (
                  <li key={`${item.type}-${item.at}-${index}`}>
                    <span>{formatRevokeAt(item.at)}</span>
                    <em>{item.type === "revoke" ? "撤回" : "重新发送"}</em>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!editable && (
            <p className={styles.hint}>
              {readOnly ? "数据仅供查看" : "工资条已发送，如需修改请先撤回"}
            </p>
          )}
          {editable && resend && (
            <p className={styles.hint}>可修改金额后点「重发」再次发送给员工</p>
          )}
        </div>

        {editing && (
          <footer className={styles.foot}>
            <button type="button" onClick={cancel}>取消</button>
            <button type="button" className={styles.ok} onClick={commit}>确定</button>
          </footer>
        )}
      </div>
    </div>
  );
}
