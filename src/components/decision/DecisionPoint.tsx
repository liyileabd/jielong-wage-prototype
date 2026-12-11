"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDecisionOn } from "@/lib/decision";
import styles from "./DecisionPoint.module.css";

interface DecisionOption {
  /** 做 / 不做 */
  name: string;
  /** 好处 */
  gain: string;
  /** 代价 */
  cost: string;
}

interface DecisionPointProps {
  /** 决策点序号，对应文档「待决策事项」 */
  index: number;
  /** 短标签，贴在浮层顶部 */
  label: string;
  /** 决策问题本身，一句话说完；只传 title 就是最简形态 */
  title: string;
  /** 现状：一句话讲清现在是怎么处理的（可选） */
  current?: string;
  options?: DecisionOption[];
  /** 倾向 / 待定说明（可选） */
  suggest?: string;
  /** 会影响哪些模块（可选） */
  impact?: string;
  /**
   * 传了 children：把这块区域用黄框圈起来，右上角挂「决策点 01」；
   * 不传：就是一枚独立的黄标。
   */
  children?: ReactNode;
  /** 角标位置：默认右上角；贴页面右边缘的元素用 left（挂左侧），顶部空间被占时用 start（挂左上），标题这类窄元素用 right（挂右侧） */
  tagPlace?: "top" | "left" | "start" | "right";
  /** 黄框贴合文字宽度（如页头标题），默认按块级占满 */
  inline?: boolean;
}

const POP_W = 304;
const GAP = 12;

/**
 * 原型里的「决策点」标注。
 * 黄框 / 黄标贴在被讨论的位置，鼠标移上去（触屏点一下）弹出决策说明：
 * 现状 → 做 / 不做的代价 → 倾向 → 影响范围。
 * 浮层挂到 body 上，避免被手机框的滚动容器裁掉。
 */
export function DecisionPoint({
  index,
  label,
  title,
  current,
  options,
  suggest,
  impact,
  children,
  tagPlace = "top",
  inline = false,
}: DecisionPointProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; side: "top" | "bottom" } | null>(null);
  const showDecision = useDecisionOn();
  const markRef = useRef<HTMLElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const place = useCallback(() => {
    const el = markRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    // 浮层首次挂载时量不到高度，用上限兜底，第二帧再校准
    const h = popRef.current?.offsetHeight ?? 320;
    const spaceAbove = r.top - GAP * 2;
    const spaceBelow = vh - r.bottom - GAP * 2;
    let side: "top" | "bottom";
    if (h + GAP <= spaceAbove) side = "top";
    else if (h + GAP <= spaceBelow) side = "bottom";
    else side = spaceAbove >= spaceBelow ? "top" : "bottom";

    const left = Math.min(Math.max(GAP, r.left + r.width / 2 - POP_W / 2), window.innerWidth - POP_W - GAP);
    const rawTop = side === "top" ? r.top - GAP - h : r.bottom + GAP;
    const top = Math.max(GAP, Math.min(rawTop, vh - h - GAP));
    setPos({ left: Math.round(left), top: Math.round(top), side });
  }, []);

  const show = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  }, []);

  const hide = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  }, []);

  // 打开后先按估算高度摆一次，下一帧拿到真实高度再校准，避免压到页头
  useEffect(() => {
    if (!open) return;
    place();
    const raf = window.requestAnimationFrame(place);
    const onScroll = () => setOpen(false);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
    };
  }, [open, place]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // 关掉标注时只收起框和黄标，被框住的内容要照常渲染
  if (!showDecision) return children ? <>{children}</> : null;

  const flag = (
    <svg className={styles.flag} viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2.3 1.3v9.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M2.7 1.7h6.1L7.4 3.9l1.4 2.2H2.7z" fill="currentColor" />
    </svg>
  );

  // 只有一句话时不摆「现状 / 做不做 / 倾向」，浮层收到最小
  const compact = !current && !options?.length && !suggest && !impact;
  const width = compact ? 236 : POP_W;

  const popup =
    open &&
    pos &&
    createPortal(
      <div
        ref={popRef}
        className={`${styles.pop} ${compact ? styles.popCompact : ""} ${
          pos.side === "top" ? styles.popTop : styles.popBottom
        }`}
        style={{ left: pos.left, top: pos.top, width }}
        role="dialog"
        aria-label={`决策点 ${index}：${title}`}
        onMouseEnter={show}
        onMouseLeave={hide}
      >
        <div className={styles.kicker}>待决策 · {label}</div>
        <div className={styles.title}>{title}</div>

        {current && <p className={styles.current}>{current}</p>}

        {!!options?.length && (
          <div className={styles.options}>
            {options.map((opt) => (
              <div key={opt.name} className={styles.option}>
                <div className={styles.optionName}>{opt.name}</div>
                <p className={styles.line}>
                  <span className={styles.gain}>得</span>
                  {opt.gain}
                </p>
                <p className={styles.line}>
                  <span className={styles.cost}>舍</span>
                  {opt.cost}
                </p>
              </div>
            ))}
          </div>
        )}

        {suggest && (
          <div className={styles.suggest}>
            <span className={styles.suggestTag}>倾向</span>
            {suggest}
          </div>
        )}
        {impact && <div className={styles.impact}>影响范围：{impact}</div>}
      </div>,
      document.body,
    );

  if (children) {
    return (
      <>
        <div
          className={`${styles.boxWrap} ${inline ? styles.boxWrapInline : ""}`}
          onMouseEnter={show}
          onMouseLeave={hide}
        >
          {children}
          <button
            ref={markRef as React.RefObject<HTMLButtonElement>}
            type="button"
            data-float-ui="1"
            className={`${styles.boxTag} ${
              tagPlace === "left"
                ? styles.boxTagLeft
                : tagPlace === "start"
                  ? styles.boxTagStart
                  : tagPlace === "right"
                    ? styles.boxTagRight
                    : ""
            }`}
            onMouseEnter={show}
            onMouseLeave={hide}
            onFocus={show}
            onBlur={hide}
            onClick={() => (open ? setOpen(false) : show())}
            aria-expanded={open}
            aria-label={`决策点 ${index}：${label}`}
          >
            {flag}
            决策点 {String(index).padStart(2, "0")}
          </button>
        </div>
        {popup}
      </>
    );
  }

  return (
    <>
      <button
        ref={markRef as React.RefObject<HTMLButtonElement>}
        type="button"
        className={styles.mark}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={() => (open ? setOpen(false) : show())}
        aria-expanded={open}
        aria-label={`决策点 ${index}：${label}`}
      >
        {flag}
        决策点 {String(index).padStart(2, "0")}
      </button>
      {popup}
    </>
  );
}
