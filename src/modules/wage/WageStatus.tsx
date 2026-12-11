"use client";

import { useEffect, useMemo, useState } from "react";
import type { WageBatch, WageDeliveryState, WageEmployee } from "@/types";
import { Empty } from "@/components/ui/Empty";
import { Icon } from "@/components/ui/Icon";
import { NavBar } from "@/components/layout/NavBar";
import { WageSheet, hasWageChanges, type WageLogEntry } from "./WageSheet";
import { readBatchRows, saveRow, isSheetRevived, markSheetRevived, revokedSheetKey, useRevokedBatches } from "@/lib/revoked";
import { stateLabel } from "./wage";
import styles from "./WageStatus.module.css";

type Filter = "all" | "unsent" | "unread" | "read";

/** 发放列表的一行：工资条数据 + 这条的撤回 / 重发记录 */
type WageRow = WageEmployee & {
  log?: WageLogEntry[];
  /** 撤回来的那条：状态是「未发送」，操作是「重发」 */
  resend?: boolean;
};

interface WageStatusProps {
  batch: WageBatch;
  title?: string;
  backHref: string;
  showWarning?: boolean;
  /** 兼容旧调用：橙条现在只是提示，不再跳转 */
  warningHref?: string;
  /** 从「已撤回」的卡片进来：整份已撤回，每行操作是「重发」，不留独立的已撤回记录 */
  forceRevoked?: boolean;
  /** 这是那份曾经整份撤回的历史工资条：读独立的状态，不一定是撤回态 */
  sheetRevoked?: boolean;
  /** 撤回时间（forceRevoked 时记进这一行的发放记录） */
  revokedAt?: string;
  /** 定时发送时间：给了就在顶部显示灰色定时提示条 */
  scheduledAt?: string;
}

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "unsent", label: "未发送" },
  { key: "unread", label: "未查看" },
  { key: "read", label: "已查看" },
];

export function WageStatus({
  batch,
  title,
  backHref,
  showWarning = false,
  forceRevoked = false,
  sheetRevoked = false,
  revokedAt,
  scheduledAt,
}: WageStatusProps) {
  /** 整份撤回的那份用独立 key：同月两条工资条各存各的状态，重发不会冲到有效那份 */
  const storeKey = forceRevoked || sheetRevoked ? revokedSheetKey(batch.id) : batch.id;
  /** 撤回态是否已被「重发」解除：按批次记，卡片和状态页共用同一个判断 */
  const reviveKey = revokedSheetKey(batch.id);
  /** 发送状态和发放记录都存在 sessionStorage 里，离开页面再回来还在；只有整页刷新才清空 */
  const [people, setPeople] = useState<WageRow[]>(() => {
    const saved = readBatchRows(storeKey);
    return batch.employees.map((employee) => {
      const record = saved[employee.id];
      /**
       * 整份撤回的这份：所有行都退回「未发送」，只是按钮叫「重发」。
       * 撤回不是一种状态，它就是把这条收回来，等负责人改完再发。
       */
      if (forceRevoked) {
        /** 已经重发过的那条按存下来的状态走，别被重新铺成「未发送」 */
        const savedState = record?.state as WageDeliveryState | undefined;
        return {
          ...employee,
          state: savedState ?? ("unsent" as WageDeliveryState),
          resend: record ? record.resend ?? true : true,
          log: record?.log?.length
            ? record.log
            : [{ type: "revoke" as const, at: revokedAt ?? new Date().toISOString() }],
        };
      }
      /** 旧数据里存过 revoked，兼容成「未发送 + 重发」 */
      const savedState = record?.state === "revoked" ? "unsent" : record?.state;
      return {
        ...employee,
        state: (savedState as WageDeliveryState) ?? employee.state,
        resend: record?.resend ?? record?.state === "revoked",
        log: record?.log ?? [],
      };
    });
  });
  /** 进入页面时的原始数据，用来判断哪些员工本次被改过（仅本次会话有效，离开页面即清空） */
  const [origin] = useState(() => batch.employees.map((employee) => ({ ...employee })));
  /**
   * 整份撤回的这份：把「全员未发送、等重发」落盘一次。
   * 这样重发一条让整份恢复正常后，其他人仍是「未发送 + 重发」，
   * 不会变回发放当时的旧状态。
   */
  useEffect(() => {
    if (!forceRevoked) return;
    const saved = readBatchRows(storeKey);
    batch.employees.forEach((employee) => {
      if (saved[employee.id]) return;
      saveRow(storeKey, employee.id, { state: "unsent", resend: true });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /** 本次编辑过的员工 id 集合，用于外层列表打「已修改」 */
  const [changedIds, setChangedIds] = useState<string[]>([]);
  /** 默认停在「全部」：各状态的人都在，单条「撤回 / 重发」按钮一进来就能看到 */
  const [filter, setFilter] = useState<Filter>("all");
  const [keyword, setKeyword] = useState("");
  const [selected, setSelected] = useState<WageRow | null>(null);
  /** 整份撤回过的批次：整份作废，但每一行都能改完单独重发 */
  const { findRevoked } = useRevokedBatches();
  const batchRevoked = findRevoked(batch.id);
  /**
   * 撤回态只到「有一条被重发」为止：重发出去就代表已经有员工能重新看到，
   * 这份工资条恢复成正常的「进行中」，卡片和顶部提示都跟着回到正常。
   */
  const [revived, setRevived] = useState(() => isSheetRevived(reviveKey));
  /** 整份撤回（含从「已撤回」卡片点进来的视图）：顶部提示，每行操作变成「重发」 */
  const isRevoked = (Boolean(batchRevoked) || forceRevoked) && !revived;
  /**
   * 页面内的撤回提示：只有「全员都是撤回状态」才出现。
   * 撤回状态 = 未发送 + 待重发；只要重发出一个人，这个人就不再是撤回态，提示随之消失。
   */
  const allRevoked =
    people.length > 0 && people.every((person) => person.state === "unsent" && person.resend);
  const rows = useMemo(() => {
    return people.filter((person) => {
      const matchesFilter = filter === "all" || person.state === filter;
      const search = keyword.trim();
      const matchesSearch = !search || person.name.includes(search) || person.dept.includes(search);
      return matchesFilter && matchesSearch;
    });
  }, [filter, keyword, people]);
  /**
   * 新功能引导的锚点：
   * 第一行用来演示「点开一个人改金额」；第一个已发送的行用来演示「撤回」按钮
   * （未发送的行按钮是「发送」，指它讲不了撤回）。
   */
  const tourRowId = rows[0]?.id;
  /** 没有已发送行时（如 11 月全员未发送），锚点退回第一行，保证引导仍能框住按钮 */
  const tourSentId = rows.find((person) => person.state !== "unsent")?.id ?? rows[0]?.id;

  /**
   * 一行的发送 / 撤回。
   * 撤回不是「已撤回」这个状态——撤回就是把这条收回成「未发送」，
   * 只是按钮记着它发过，叫「重发」；这样 tab 里它就落在「未发送」。
   */
  const toggleRow = (id: string) => {
    const at = new Date().toISOString();
    const person = people.find((item) => item.id === id);
    if (!person) return;
    const sending = person.state === "unsent";
    /**
     * 撤回态下发出去一条，这份工资条就不再是「已撤回」——
     * 已经有员工能重新看到，卡片恢复进行中，顶部提示也撤掉。
     */
    if (sending && isRevoked) {
      markSheetRevived(reviveKey);
      setRevived(true);
    }
    const nextState: WageDeliveryState = sending ? "unread" : "unsent";
    const logEntry = sending
      ? person.resend
        ? ({ type: "resend", at } as const)
        : undefined
      : ({ type: "revoke", at } as const);
    saveRow(storeKey, id, { state: nextState, resend: !sending, logEntry });
    setPeople((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          state: nextState,
          resend: !sending,
          log: logEntry ? [...(item.log ?? []), logEntry] : item.log ?? [],
        };
      }),
    );
  };

  /** 把所有「未发送」一次发出去（整份撤回的这份就是「全部重发」） */
  const sendAll = () => {
    const at = new Date().toISOString();
    const targets = people.filter((person) => person.state === "unsent");
    /** 整份重发出去，同样不再是「已撤回」 */
    if (targets.length && isRevoked) {
      markSheetRevived(reviveKey);
      setRevived(true);
    }
    targets.forEach((person) =>
      saveRow(storeKey, person.id, {
        state: "unread",
        resend: false,
        logEntry: person.resend ? { type: "resend", at } : undefined,
      }),
    );
    setPeople((current) =>
      current.map((person) =>
        person.state === "unsent"
          ? {
              ...person,
              state: "unread",
              resend: false,
              log: person.resend ? [...(person.log ?? []), { type: "resend", at }] : person.log ?? [],
            }
          : person,
      ),
    );
  };

  const updateEmployee = (next: WageEmployee) => {
    /** 编辑保存时把发放记录带上，不能被覆盖掉 */
    const existing = people.find((person) => person.id === next.id);
    const merged: WageRow = { ...existing, ...next, log: existing?.log };
    setPeople((current) => current.map((person) => person.id === next.id ? merged : person));
    setSelected(merged);
    // 和进入页面时的原值比较：改回原样就撤掉外层标记
    const before = origin.find((person) => person.id === next.id);
    const changed = before ? hasWageChanges(before, next) : false;
    setChangedIds((current) => {
      if (!changed) return current.filter((id) => id !== next.id);
      return current.includes(next.id) ? current : [...current, next.id];
    });
  };

  return (
    <div className={styles.page}>
      <NavBar title={title ?? batch.title.replace("条", "")} backHref={backHref} />

      {scheduledAt && (
        <div className={styles.scheduledBanner} data-tour="wage-scheduled">
          <Icon name="clock" size={15} />
          <span>该工资条定时 {scheduledAt} 发送。</span>
        </div>
      )}

      {allRevoked && (
        <div className={styles.revokedBanner} data-tour="wage-revoked">
          <strong>该工资条已全部撤回</strong>
        </div>
      )}

      {showWarning && !isRevoked && (
        <div
          className={styles.warning}
          data-tour="wage-warning"
          role="note"
        >
          <span>有{batch.anomalyCount ?? 0}条数据异常，请去电脑上处理</span>
          <Icon name="chevron" size={16} />
        </div>
      )}

      <div className={styles.head}>
        <div className={styles.tabs} data-tour="wage-tabs">
          {FILTERS.map((item) => (
            <button
              type="button"
              key={item.key}
              className={`${styles.tab} ${filter === item.key ? styles.tabOn : ""}`}
              onClick={() => setFilter(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label className={styles.search}>
          <Icon name="search" size={15} />
          <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="选择员工" />
        </label>
      </div>

      <div className={styles.body}>
        <div className={styles.groupLabel}>{FILTERS.find((item) => item.key === filter)?.label} {rows.length} 人</div>
        {rows.length ? (
          <section className={styles.list}>
            {rows.map((person) => {
              const unsent = person.state === "unsent";
              /** 撤回来的那条仍然是「未发送」，只是操作叫「重发」 */
              const actionLabel = unsent ? (person.resend ? "重发" : "发送") : "撤回";
              return (
                <div
                  className={styles.row}
                  key={person.id}
                  onClick={() => setSelected(person)}
                  data-tour={person.id === tourRowId ? "wage-row" : undefined}
                >
                  <span className={styles.avatar}>{person.name.slice(0, 1)}</span>
                  <div className={styles.main}>
                    <strong>{person.name}</strong>
                    <span>{person.dept}</span>
                    <em
                      className={
                        person.state === "read" ? styles.read : unsent ? styles.unsent : ""
                      }
                    >
                      {stateLabel(person.state)}
                    </em>
                    {changedIds.includes(person.id) && (
                      <em className={styles.changed}>已修改</em>
                    )}
                  </div>
                  <button
                    type="button"
                    className={`${styles.rowAction} ${
                      unsent ? (person.resend ? styles.resend : styles.send) : styles.revoke
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleRow(person.id);
                    }}
                    data-tour={person.id === tourSentId ? "wage-row-action" : undefined}
                  >
                    {actionLabel}
                  </button>
                </div>
              );
            })}
          </section>
        ) : (
          <Empty title="这里没有人" />
        )}
      </div>

      {people.some((person) => person.state === "unsent") && (isRevoked || filter === "unsent") && (
        <div className={styles.foot}>
          <button type="button" onClick={sendAll}>
            {isRevoked ||
            people
              .filter((person) => person.state === "unsent")
              .every((person) => person.resend)
              ? "全部重发"
              : "全部发送"}
          </button>
        </div>
      )}

      <WageSheet
        employee={selected}
        resend={selected?.resend}
        log={selected?.log}
        onClose={() => setSelected(null)}
        onSave={updateEmployee}
      />
    </div>
  );
}
