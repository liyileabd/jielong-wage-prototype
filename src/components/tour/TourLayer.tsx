"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TOUR_KEY, tourStepsFor } from "./tour-steps";
import styles from "./TourLayer.module.css";

const BUBBLE_W = 300;
const GAP = 14;
/** 气泡估算高度：真实高度量到之前先用它摆位，量到后立刻纠正 */
const BUBBLE_H = 172;

type Side = "top" | "bottom" | "left" | "right";

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Layout {
  hole: Box | null;
  bubble: { left: number; top: number };
  arrow: { side: Side; offset: number };
}

/**
 * 新手指引层。
 * 遮罩用「四块拼」的方式挖空（不用 mask-image / clip-path，真机不稳）。
 * 定位用 getBoundingClientRect（和 position:absolute/fixed 同一坐标系），
 * 只减去手机外壳的左上角偏移，绝不叠加 scrollTop —— 叠加会每滚一次偏一次。
 */
export function TourLayer({ page }: { page: string }) {
  const steps = useMemo(() => tourStepsFor(page), [page]);

  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [layout, setLayout] = useState<Layout | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  /** 手机外壳：引导层挂到它里面，坐标系就和它对齐 */
  useEffect(() => {
    setFrame(document.querySelector<HTMLElement>("[data-app-frame]"));
  }, []);

  /** 首次进入自动播；?tour=1 强制播（调试 / 重播入口） */
  useEffect(() => {
    if (!steps.length) return;
    const forced = new URLSearchParams(window.location.search).get("tour") === "1";
    let done = false;
    try {
      done = Boolean(window.localStorage.getItem(TOUR_KEY));
    } catch {
      done = false;
    }
    if (forced) {
      try {
        window.localStorage.removeItem(TOUR_KEY);
      } catch {
        /* 隐私模式忽略 */
      }
    }
    if (!forced && done) return;
    const timer = window.setTimeout(() => {
      setIndex(0);
      setOpen(true);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [steps.length]);

  const finish = useCallback(() => {
    try {
      window.localStorage.setItem(TOUR_KEY, "1");
    } catch {
      /* 忽略 */
    }
    setOpen(false);
    setLayout(null);
  }, []);

  /** 量目标 + 算高亮框和气泡位置；目标没渲染就重试，最多 2 次 */
  const place = useCallback((stepIndex: number, step: (typeof steps)[number]) => {
    const host = document.querySelector<HTMLElement>("[data-app-frame]");
    if (!host) return;
    const fr = host.getBoundingClientRect();
    const vw = fr.width;
    const vh = fr.height;
    let tries = 0;

    const run = () => {
      const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
      const r = el?.getBoundingClientRect();
      /** 没渲染 / 尺寸为 0：等一帧再量，两轮后放弃，给居中兜底卡 */
      if (!el || !r || r.width === 0 || r.height === 0) {
        if (tries < 2) {
          tries += 1;
          window.setTimeout(run, 200);
          return;
        }
        setLayout({
          hole: null,
          bubble: { left: Math.round((vw - BUBBLE_W) / 2), top: Math.round(vh / 2 - BUBBLE_H / 2) },
          arrow: { side: "top", offset: BUBBLE_W / 2 - 6 },
        });
        return;
      }

      /** 不在舒服的视口范围内：先滚到中间，再重测一次 */
      const tooHigh = r.top < fr.top + 56;
      const tooLow = r.bottom > fr.bottom - 132;
      if ((tooHigh || tooLow) && tries < 2) {
        tries += 1;
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        window.setTimeout(run, 320);
        return;
      }

      const hole: Box = {
        left: r.left - fr.left - 4,
        top: r.top - fr.top - 4,
        width: r.width + 8,
        height: r.height + 8,
      };
      const bh = bubbleRef.current?.offsetHeight || BUBBLE_H;
      const cx = hole.left + hole.width / 2;
      const cy = hole.top + hole.height / 2;

      /** 四方向摆位 + 自动翻面 */
      let side: Side = step.place;
      if (side === "bottom" && hole.top + hole.height + GAP + bh > vh - 12) side = "top";
      if (side === "top" && hole.top - GAP - bh < 12) side = "bottom";
      if (side === "right" && hole.left + hole.width + GAP + BUBBLE_W > vw - 12) side = "left";
      if (side === "left" && hole.left - GAP - BUBBLE_W < 12) side = "right";

      let left = cx - BUBBLE_W / 2;
      let top = hole.top + hole.height + GAP;
      let arrow: Layout["arrow"] = { side: "top", offset: BUBBLE_W / 2 - 6 };
      if (side === "top") {
        top = hole.top - GAP - bh;
        arrow = { side: "bottom", offset: BUBBLE_W / 2 - 6 };
      }
      if (side === "right") {
        left = hole.left + hole.width + GAP;
        top = cy - bh / 2;
        arrow = { side: "left", offset: bh / 2 - 6 };
      }
      if (side === "left") {
        left = hole.left - GAP - BUBBLE_W;
        top = cy - bh / 2;
        arrow = { side: "right", offset: bh / 2 - 6 };
      }

      left = Math.max(12, Math.min(left, vw - BUBBLE_W - 12));
      top = Math.max(12, Math.min(top, vh - bh - 12));

      /** 箭头始终指向高亮框中心 */
      if (arrow.side === "top" || arrow.side === "bottom") {
        arrow = { ...arrow, offset: Math.max(24, Math.min(cx - left - 6, BUBBLE_W - 40)) };
      } else {
        arrow = { ...arrow, offset: Math.max(18, Math.min(cy - top - 6, bh - 34)) };
      }

      setLayout({ hole, bubble: { left: Math.round(left), top: Math.round(top) }, arrow });
    };

    void stepIndex;
    run();
  }, []);

  const step = steps[index];

  /** 内容换了之后再量：气泡此时已经是新文案，高度才是准的 */
  useEffect(() => {
    if (!open || !step) return;
    const raf = window.requestAnimationFrame(() => place(index, step));
    return () => window.cancelAnimationFrame(raf);
  }, [open, index, step, place]);

  /** 引导期间禁止底层滚动（气泡自身不拦） */
  useEffect(() => {
    const root = rootRef.current;
    if (!open || !root) return;
    const block = (event: Event) => {
      if (bubbleRef.current?.contains(event.target as Node)) return;
      event.preventDefault();
    };
    root.addEventListener("wheel", block, { passive: false });
    root.addEventListener("touchmove", block, { passive: false });
    return () => {
      root.removeEventListener("wheel", block);
      root.removeEventListener("touchmove", block);
    };
  }, [open]);

  /** 窗口变化（转屏 / 缩放）重算 */
  useLayoutEffect(() => {
    if (!open || !step) return;
    const onResize = () => place(index, step);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, index, step, place]);

  if (!frame || !open || !step || !layout) return null;

  const total = steps.length;
  const hole = layout.hole;

  return createPortal(
    <div className={styles.root} ref={rootRef} data-tour-layer="1">
      {hole ? (
        <>
          {/* 上 */}
          <div className={styles.mask} style={{ left: 0, top: 0, right: 0, height: Math.max(hole.top, 0) }} />
          {/* 左 */}
          <div
            className={styles.mask}
            style={{ left: 0, top: hole.top, width: Math.max(hole.left, 0), height: hole.height }}
          />
          {/* 右 */}
          <div
            className={styles.mask}
            style={{ left: hole.left + hole.width, top: hole.top, right: 0, height: hole.height }}
          />
          {/* 下 */}
          <div className={styles.mask} style={{ left: 0, top: hole.top + hole.height, right: 0, bottom: 0 }} />
          {/* 只画框，不挡内容 */}
          <div
            className={styles.ring}
            style={{ left: hole.left, top: hole.top, width: hole.width, height: hole.height }}
          />
        </>
      ) : (
        <div className={styles.fullMask} />
      )}

      <div
        className={styles.bubble}
        ref={bubbleRef}
        style={{ left: layout.bubble.left, top: layout.bubble.top, width: BUBBLE_W }}
      >
        <span
          className={`${styles.arrow} ${styles[`arrow_${layout.arrow.side}`]}`}
          style={
            layout.arrow.side === "top" || layout.arrow.side === "bottom"
              ? { left: layout.arrow.offset }
              : { top: layout.arrow.offset }
          }
        />
        <div className={styles.head}>
          <span className={styles.count}>
            第 {index + 1} / {total} 步
          </span>
          <button type="button" className={styles.skip} onClick={finish}>
            跳过
          </button>
        </div>
        <p className={styles.title}>{step.title}</p>
        <p className={styles.desc}>{step.desc}</p>
        <div className={styles.foot}>
          {index > 0 ? (
            <button type="button" className={`${styles.btn} ${styles.ghost}`} onClick={() => setIndex(index - 1)}>
              上一步
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            className={`${styles.btn} ${styles.main}`}
            onClick={() => (index + 1 >= total ? finish() : setIndex(index + 1))}
          >
            {index + 1 >= total ? "我知道了" : "下一步"}
          </button>
        </div>
      </div>
    </div>,
    frame,
  );
}
