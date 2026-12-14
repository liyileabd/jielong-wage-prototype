"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent, type UIEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { NavBar } from "@/components/layout/NavBar";
import { h } from "@/lib/nav";
import { wageBatches } from "@/mocks/data";
import { titleForMonth } from "@/modules/wage/wage";
import styles from "./page.module.css";

/** 月份选择：年和月各一列，各自滑动 */
const YEARS = [2026, 2025, 2024, 2023, 2022];
const MONTH_NUMBERS = Array.from({ length: 12 }, (_, i) => i + 1);
const ITEM_H = 36;
/** 上下留白，让首尾项也能停在中间 */
const WHEEL_PAD = 72;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** 没有查询串时的默认月份 */
const DEFAULT_MONTH = "2026-11";

export function WageUpload() {
  const params = useSearchParams();
  /**
   * 静态导出是预渲染的骨架，查询串要等挂载后才读得到。
   * 先按默认值渲染、挂载后再套用 URL 参数，避免 hydration 不一致
   * 把整棵树重建（重建会把正在输入的标题冲掉，表现为「点不进去 / 改不了」）。
   */
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  /** 来源，从工资条页带过来，返回时带回去 */
  const from = ready ? params.get("from") : null;
  /** 沿用上月：复用上月工资表数据，不走文件上传 */
  const reuseParam = ready && params.get("mode") === "reuse";
  const paramSource = ready ? params.get("source") ?? "" : "";
  const [reused, setReused] = useState(false);
  /** 沿用的来源月份，可在「选择数据来源」里切换 */
  const [source, setSource] = useState("");
  /** 2026-10 → 2026年10月 */
  const sourceLabel = /^\d{4}-\d{2}$/.test(source)
    ? `${source.slice(0, 4)}年${Number(source.slice(5))}月`
    : "";
  /** 沿用的来源：历史发放记录（含手动改过的数据），不是原始 Excel */
  const sourceBatch = wageBatches.find((item) => item.month === source);
  const sourceTotal = sourceBatch ? sourceBatch.employees.length : 0;
  const sourceSent = sourceBatch
    ? sourceBatch.employees.filter((person) => person.state !== "unsent").length
    : 0;
  const paramMonth = ready ? params.get("month") ?? "" : "";
  const [month, setMonth] = useState(DEFAULT_MONTH);
  /** 可选来源：早于当前月份的发放记录 */
  const sourceOptions = wageBatches.filter((item) => item.month < month);
  const [title, setTitle] = useState(titleForMonth(DEFAULT_MONTH));
  /** 用户手动改过标题后，切月份不再自动覆盖 */
  const titleTouched = useRef(false);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [draftYear, setDraftYear] = useState(2026);
  const [draftMonth, setDraftMonth] = useState(11);
  const [fileName, setFileName] = useState("员工信息 (5).xlsx");
  const [error, setError] = useState("");

  const yearRef = useRef<HTMLDivElement>(null);
  const monthRef = useRef<HTMLDivElement>(null);
  const yearTimer = useRef<number>(0);
  const monthTimer = useRef<number>(0);

  /** 挂载后再套用 URL 参数（沿用上月 / 来源 / 月份） */
  useEffect(() => {
    if (!ready) return;
    const next = /^\d{4}-\d{2}$/.test(paramMonth) ? paramMonth : DEFAULT_MONTH;
    setMonth(next);
    setTitle((prev) => (titleTouched.current ? prev : titleForMonth(next)));
    setReused(reuseParam);
    setSource(paramSource);
    // 只在挂载后应用一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const openSheet = () => {
    const [year, mon] = month.split("-").map(Number);
    setDraftYear(year);
    setDraftMonth(mon);
    setSheetOpen(true);
  };

  /** 打开时滚到当前选中的年 / 月 */
  useEffect(() => {
    if (!sheetOpen) return;
    const yearIndex = Math.max(0, YEARS.indexOf(draftYear));
    if (yearRef.current) yearRef.current.scrollTop = yearIndex * ITEM_H;
    if (monthRef.current) monthRef.current.scrollTop = (draftMonth - 1) * ITEM_H;
    // 只在打开时定位一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen]);

  const onYearScroll = (event: UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const index = clamp(Math.round(el.scrollTop / ITEM_H), 0, YEARS.length - 1);
    setDraftYear(YEARS[index]);
    window.clearTimeout(yearTimer.current);
    yearTimer.current = window.setTimeout(() => {
      if (Math.abs(el.scrollTop - index * ITEM_H) > 1) {
        el.scrollTo({ top: index * ITEM_H, behavior: "smooth" });
      }
    }, 160);
  };

  const onMonthScroll = (event: UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const index = clamp(Math.round(el.scrollTop / ITEM_H), 0, MONTH_NUMBERS.length - 1);
    setDraftMonth(MONTH_NUMBERS[index]);
    window.clearTimeout(monthTimer.current);
    monthTimer.current = window.setTimeout(() => {
      if (Math.abs(el.scrollTop - index * ITEM_H) > 1) {
        el.scrollTo({ top: index * ITEM_H, behavior: "smooth" });
      }
    }, 160);
  };

  const applyMonth = () => {
    const next = `${draftYear}-${String(draftMonth).padStart(2, "0")}`;
    if (!title || title === titleForMonth(month)) setTitle(titleForMonth(next));
    setMonth(next);
    setSheetOpen(false);
  };

  const nextHref = useMemo(
    () =>
      reused
        ? h("wage-status", {
            from,
            via: "wage",
            month,
            title,
            mode: "reuse",
            source,
          })
        : /** 导入的工资表要先和群成员配对，配对完才能发 */
          h("wage-match", { from, month, title }),
    [from, month, title, reused, source],
  );

  const continueToStatus = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!title.trim()) {
      event.preventDefault();
      setError("请输入工资条标题");
      return;
    }
    setError("");
  };

  return (
    <div className={styles.page}>
      <NavBar title={reused ? "沿用上月工资条" : "上传工资表"} backHref={h("wage", { from })} />

      <div className={styles.scroll}>
        {reused ? (
          <section className={styles.reuseCard}>
            <button
              type="button"
              className={styles.reuseRecord}
              onClick={() => setSourceOpen(true)}
              aria-label="选择数据来源"
            >
              <span className={styles.reuseIcon} aria-hidden="true">
                <Icon name="doc" size={20} />
              </span>
              <span className={styles.reuseMain}>
                <span className={styles.reuseTitle}>
                  {sourceBatch?.title ?? `${sourceLabel}工资条`}
                </span>
                <span className={styles.reuseMeta}>
                  {sourceTotal} 人 · 已发送 {sourceSent} 人
                </span>
              </span>
              <Icon name="chevron" size={16} className={styles.reuseArrow} />
            </button>
          </section>
        ) : (
          <section className={styles.fileCard} data-tour="wage-file">
            <span className={styles.fileIcon} aria-hidden="true">
              X
            </span>
            <span className={styles.fileName}>{fileName}</span>
            <button
              type="button"
              className={styles.reupload}
              onClick={() => setFileName("员工信息 (5).xlsx")}
            >
              重新上传
            </button>
          </section>
        )}

        <section className={styles.formCard} data-tour="wage-setting">
          <button type="button" className={styles.cell} onClick={openSheet}>
            <span className={styles.cellMain}>
              <span className={styles.label}>
                <i>*</i>所属月份
              </span>
              <span className={styles.value}>{month}</span>
            </span>
            <Icon name="chevron" size={16} className={styles.chevron} />
          </button>

          <div
            className={`${styles.cell} ${styles.titleCell}`}
            onClick={() => titleInputRef.current?.focus()}
          >
            <span className={styles.cellMain}>
              <span className={styles.label}>
                <i>*</i>标题
              </span>
              <input
                ref={titleInputRef}
                className={styles.titleInput}
                value={title}
                placeholder="填写工资条标题"
                onChange={(event) => {
                  titleTouched.current = true;
                  setTitle(event.target.value);
                }}
                aria-label="工资条标题"
              />
            </span>
          </div>
        </section>

        <section className={styles.settingCard} data-tour="wage-privacy">
          <div className={styles.switchRow}>
            <span>员工只能查看自己的工资条</span>
            <button
              type="button"
              role="switch"
              aria-checked="true"
              aria-disabled="true"
              className={`${styles.toggle} ${styles.toggleOn}`}
            >
              <span />
            </button>
          </div>
        </section>

        <p className={styles.safe}>
          <Icon name="check" size={13} strokeWidth={1.8} />
          您提交的信息将由平台加密保护
        </p>

        {error && <p className={styles.error}>{error}</p>}
      </div>

      <div className={styles.foot}>
        <a href={nextHref} className={styles.next} onClick={continueToStatus}>
          下一步
        </a>
      </div>

      {sourceOpen && (
        <div className={styles.sheetRoot} role="dialog" aria-modal="true" aria-label="选择数据来源">
          <button type="button" className={styles.mask} aria-label="关闭" onClick={() => setSourceOpen(false)} />
          <div className={styles.sheet}>
            <div className={styles.sheetTitle}>选择数据来源</div>

            <div className={styles.sourceList}>
              {sourceOptions.map((item) => {
                const total = item.employees.length;
                const sent = item.employees.filter((person) => person.state !== "unsent").length;
                const active = item.month === source;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={styles.sourceItem}
                    onClick={() => {
                      setSource(item.month);
                      setSourceOpen(false);
                    }}
                  >
                    <span className={styles.sourceMain}>
                      <span className={styles.sourceTitle}>{item.title}</span>
                      <span className={styles.sourceMeta}>
                        {total} 人 · 已发送 {sent} 人
                      </span>
                    </span>
                    {active && <Icon name="check" size={18} className={styles.sourceCheck} />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className={styles.sourceImport}
              onClick={() => {
                setReused(false);
                setSourceOpen(false);
              }}
            >
              改为导入工资表
            </button>
          </div>
        </div>
      )}

      {sheetOpen && (
        <div className={styles.sheetRoot} role="dialog" aria-modal="true" aria-label="所属月份">
          <button type="button" className={styles.mask} aria-label="关闭" onClick={() => setSheetOpen(false)} />
          <div className={styles.sheet}>
            <div className={styles.sheetTitle}>所属月份</div>

            <div className={styles.picker}>
              <div className={styles.band} aria-hidden="true" />
              <div className={styles.wheel} ref={yearRef} onScroll={onYearScroll}>
                {YEARS.map((year) => (
                  <div
                    key={year}
                    className={`${styles.wheelItem} ${year === draftYear ? styles.wheelActive : ""}`}
                  >
                    {year}年
                  </div>
                ))}
              </div>
              <div className={styles.wheel} ref={monthRef} onScroll={onMonthScroll}>
                {MONTH_NUMBERS.map((mon) => (
                  <div
                    key={mon}
                    className={`${styles.wheelItem} ${mon === draftMonth ? styles.wheelActive : ""}`}
                  >
                    {mon}月
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.sheetActions}>
              <button type="button" className={styles.sheetCancel} onClick={() => setSheetOpen(false)}>
                取消
              </button>
              <button type="button" className={styles.sheetConfirm} onClick={applyMonth}>
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
