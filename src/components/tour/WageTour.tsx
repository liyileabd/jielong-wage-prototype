"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { setDecisionOn, useDecisionOn } from "@/lib/decision";
import { WAGE_TOUR_STEPS, stepMatchesPage, type WageTourStep } from "./wage-tour-steps";
import styles from "./TourLayer.module.css";

const BUBBLE_W = 300;
const GAP = 14;
const BUBBLE_H = 178;
const EDGE = 12;
/** 目标一直找不到时，多久后降级成居中气泡 */
const FIND_TIMEOUT = 1500;
/** 引导开关「关掉过」的标记：只存当前标签页，刷新即清 */
const GUIDE_OFF_KEY = "wage_guide_off";
/**
 * 引导进度。静态导出版里跳页是整页加载（router.push 到 xxx.html 会重载文档），
 *组件重新挂载、内存状态全丢；把「进行中 + 第几步」存进 sessionStorage，
 *整页加载后恢复，引导才能跨页继续。
 */
const TOUR_INDEX_KEY = "wage_tour_idx";
const TOUR_ACTIVE_KEY = "wage_tour_active";

function readGuideOff() {
  try {
    return window.sessionStorage.getItem(GUIDE_OFF_KEY) === "1";
  } catch {
    return false;
  }
}

function writeGuideOff(off: boolean) {
  try {
    if (off) window.sessionStorage.setItem(GUIDE_OFF_KEY, "1");
    else window.sessionStorage.removeItem(GUIDE_OFF_KEY);
  } catch {
    /* 隐私模式忽略 */
  }
}

function readTourProgress(): { index: number; active: boolean } {
  try {
    const active = window.sessionStorage.getItem(TOUR_ACTIVE_KEY) === "1";
    const raw = Number(window.sessionStorage.getItem(TOUR_INDEX_KEY) ?? "0");
    return { index: Number.isFinite(raw) && raw >= 0 ? raw : 0, active };
  } catch {
    return { index: 0, active: false };
  }
}

function writeTourProgress(index: number, active: boolean) {
  try {
    window.sessionStorage.setItem(TOUR_INDEX_KEY, String(index));
    if (active) window.sessionStorage.setItem(TOUR_ACTIVE_KEY, "1");
    else window.sessionStorage.removeItem(TOUR_ACTIVE_KEY);
  } catch {
    /* 隐私模式忽略 */
  }
}

type Side = "top" | "bottom" | "left" | "right";

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Arrow {
  side: Side;
  offset: number;
}

interface Layout {
  hole: Box | null;
  bubble: { left: number; top: number };
  /** null = 不画箭头（气泡钉在顶部时） */
  arrow: Arrow | null;
}

/** 广播给群详情页：展开 / 收起应用面板（工资条藏在面板里） */
export const WAGE_TOUR_SHEET_EVENT = "wage-tour:sheet";

/** 由目标矩形算出镂空框 + 气泡位置；空间不够自动翻面 */
function computeLayout(fr: DOMRect, r: DOMRect, prefer: Side, bh: number, bw: number): Layout {
  const vw = fr.width;
  const vh = fr.height;
  const hole = holeOf(fr, r);
  const cx = hole.left + hole.width / 2;
  const cy = hole.top + hole.height / 2;

  let side: Side = prefer;
  if (side === "bottom" && hole.top + hole.height + GAP + bh > vh - EDGE) side = "top";
  if (side === "top" && hole.top - GAP - bh < EDGE) side = "bottom";
  if (side === "right" && hole.left + hole.width + GAP + bw > vw - EDGE) side = "left";
  if (side === "left" && hole.left - GAP - bw < EDGE) side = "right";

  let left = cx - bw / 2;
  let top = hole.top + hole.height + GAP;
  let arrow: Arrow = { side: "top", offset: bw / 2 - 6 };
  if (side === "top") {
    top = hole.top - GAP - bh;
    arrow = { side: "bottom", offset: bw / 2 - 6 };
  }
  if (side === "right") {
    left = hole.left + hole.width + GAP;
    top = cy - bh / 2;
    arrow = { side: "left", offset: bh / 2 - 6 };
  }
  if (side === "left") {
    left = hole.left - GAP - bw;
    top = cy - bh / 2;
    arrow = { side: "right", offset: bh / 2 - 6 };
  }

  left = Math.max(EDGE, Math.min(left, vw - bw - EDGE));
  top = Math.max(EDGE, Math.min(top, vh - bh - EDGE));

  if (arrow.side === "top" || arrow.side === "bottom") {
    arrow = { ...arrow, offset: Math.max(24, Math.min(cx - left - 6, bw - 40)) };
  } else {
    arrow = { ...arrow, offset: Math.max(18, Math.min(cy - top - 6, bh - 34)) };
  }

  return { hole, bubble: { left: Math.round(left), top: Math.round(top) }, arrow };
}

/** 目标找不到时的兜底：只居中放气泡，不指位置 */
function centeredLayout(fr: DOMRect, bh: number): Layout {
  return {
    hole: null,
    bubble: {
      left: Math.round((fr.width - BUBBLE_W) / 2),
      top: Math.round(fr.height / 2 - bh / 2),
    },
    arrow: null,
  };
}

/** 气泡钉在顶部：面板铺满下半屏时用，把面板整块留出来 */
function pinnedLayout(fr: DOMRect, r: DOMRect, bw: number): Layout {
  return {
    hole: holeOf(fr, r),
    bubble: { left: Math.round((fr.width - bw) / 2), top: EDGE },
    arrow: null,
  };
}

/** 目标矩形 → 镂空框（四周留 4px） */
function holeOf(fr: DOMRect, r: DOMRect): Box {
  return {
    left: r.left - fr.left - 4,
    top: r.top - fr.top - 4,
    width: r.width + 8,
    height: r.height + 8,
  };
}

/** 多个锚点合成一个包围盒：一步要同时框住几块相关的东西时用 */
function unionRect(els: HTMLElement[]): DOMRect | null {
  const rects = els
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0);
  if (rects.length === 0) return null;
  const left = Math.min(...rects.map((r) => r.left));
  const top = Math.min(...rects.map((r) => r.top));
  const right = Math.max(...rects.map((r) => r.right));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  return new DOMRect(left, top, right - left, bottom - top);
}

/** 找到最近的可滚动祖先：内容比一屏高时要手算滚动量，不能只靠 scrollIntoView */
function scrollParent(el: HTMLElement | undefined): HTMLElement | null {
  let node = el?.parentElement ?? null;
  while (node) {
    const style = window.getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight) return node;
    node = node.parentElement;
  }
  return null;
}

/** 位置没变就不重渲染，避免每帧刷状态 */
function sameLayout(a: Layout | null, b: Layout) {
  if (!a) return false;
  if (Boolean(a.hole) !== Boolean(b.hole)) return false;
  if (a.hole && b.hole) {
    if (
      a.hole.left !== b.hole.left ||
      a.hole.top !== b.hole.top ||
      a.hole.width !== b.hole.width ||
      a.hole.height !== b.hole.height
    ) {
      return false;
    }
  }
  if (Boolean(a.arrow) !== Boolean(b.arrow)) return false;
  const arrowSame =
    !a.arrow || !b.arrow
      ? a.arrow === b.arrow
      : a.arrow.side === b.arrow.side && a.arrow.offset === b.arrow.offset;
  return a.bubble.left === b.bubble.left && a.bubble.top === b.bubble.top && arrowSame;
}

/**
 * 「工资条」新功能跨页引导。
 * 全局挂在 PhoneFrame 里，切路由不卸载；每一步自动跳到所在页并高亮目标。
 *
 * 定位策略：目标出现后逐帧跟随（rAF），面板上滑动画 / 页面切换 / 滚动过程中
 * 高亮框一直贴着目标走，不会先指错地方再跳一下。位置稳定后不再重渲染。
 */
export function WageTour() {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const steps = WAGE_TOUR_STEPS;

  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  /** 页面上「决策点」黄标的显示开关，和引导条上的开关共用 */
  const decisionOn = useDecisionOn();
  /** 引导开关：关掉后不再自动弹（跳过也算关掉），刷新页面才重置 */
  const [guideOff, setGuideOff] = useState(false);
  const [index, setIndex] = useState(0);
  const [layout, setLayout] = useState<Layout | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const layoutRef = useRef<Layout | null>(null);
  /** 是否已经弹过（含跳过），避免引导过程中跳页回来又自动重播 */
  const settledRef = useRef(false);

  const step: WageTourStep | undefined = steps[index];

  useEffect(() => {
    setFrame(document.querySelector<HTMLElement>("[data-app-frame]"));
  }, []);

  /**
   * 启动时同步一次开关状态。
   * 「关掉过」只记在当前标签页（sessionStorage）：点链接跳页仍然关着，
   * 按刷新才清掉，回到「一进来就播」的演示状态。
   */
  useEffect(() => {
    const nav = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav?.type === "reload") {
      // 真刷新：清掉「关掉过」标记和进度，回到「一进来从头播」的演示状态
      writeGuideOff(false);
      writeTourProgress(0, false);
      setGuideOff(false);
      return;
    }
    // 整页跳页（静态导出的 xxx.html）或 SPA 切页：恢复引导进度继续播
    const progress = readTourProgress();
    if (progress.active && !readGuideOff()) {
      settledRef.current = true;
      setIndex(progress.index);
      setOpen(true);
    }
    setGuideOff(readGuideOff());
  }, []);

  /** 引导播放期间给 body 打个标记，决策点标注先让位（见 DecisionPoint.module.css） */
  useEffect(() => {
    if (open) document.body.dataset.tourOpen = "1";
    else delete document.body.dataset.tourOpen;
    return () => {
      delete document.body.dataset.tourOpen;
    };
  }, [open]);

  /**
   * 进群组页自动播一次；跳过 / 关掉之后本标签页内不再弹，刷新才重来。
   * ?tour=1 强制播；?tour=0 不播。
   */
  useEffect(() => {
    if (settledRef.current || open) return;
    // 引导第一步在群组页；从首页点 tab 切过来、或直接打开 URL，都覆盖
    if (!stepMatchesPage(steps[0], pathname)) return;
    const q = new URLSearchParams(window.location.search);
    if (q.get("tour") === "0") return;
    if (q.get("tour") === "1") {
      writeGuideOff(false);
      setGuideOff(false);
    } else if (readGuideOff()) {
      settledRef.current = true;
      return;
    }
    settledRef.current = true;
    const timer = window.setTimeout(() => {
      writeTourProgress(0, true);
      setIndex(0);
      setOpen(true);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [pathname, open, steps]);

  const finish = useCallback(() => {
    writeGuideOff(true);
    writeTourProgress(0, false);
    setGuideOff(true);
    window.dispatchEvent(new CustomEvent(WAGE_TOUR_SHEET_EVENT, { detail: { open: false } }));
    setOpen(false);
    layoutRef.current = null;
    setLayout(null);
  }, []);

  const start = useCallback(() => {
    writeGuideOff(false);
    writeTourProgress(0, true);
    setGuideOff(false);
    // 引导固定从群组页起步
    if (!stepMatchesPage(steps[0], window.location.pathname)) {
      router.push(steps[0].href);
    }
    setIndex(0);
    setOpen(true);
  }, [router, steps]);

  /** 翻到第 i 步：同步写盘，整页加载后能准确恢复 */
  const goTo = useCallback((i: number) => {
    writeTourProgress(i, true);
    setIndex(i);
  }, []);

  /** 路由不在这一步所在页 → 自动跳页；面板步骤广播展开 */
  useEffect(() => {
    if (!open || !step) return;
    if (!stepMatchesPage(step, pathname)) {
      layoutRef.current = null;
      setLayout(null);
      router.push(step.href);
      return;
    }
    window.dispatchEvent(
      new CustomEvent(WAGE_TOUR_SHEET_EVENT, { detail: { open: Boolean(step.openSheet) } }),
    );
  }, [open, step, pathname, router]);

  /** 离开面板步骤时收起面板，避免高亮被弹层挡住 */
  useEffect(() => {
    if (!open) return;
    if (!step?.openSheet) {
      window.dispatchEvent(new CustomEvent(WAGE_TOUR_SHEET_EVENT, { detail: { open: false } }));
    }
  }, [open, step]);

  /**
   * 逐帧跟随目标：面板上滑、页面跳转、目标晚渲染，都能贴着走。
   * 目标还没出现时先不画遮罩，等量到了再淡入，避免先指错再跳。
   */
  useEffect(() => {
    if (!open || !step) return;
    const host = document.querySelector<HTMLElement>("[data-app-frame]");
    if (!host) return;

    layoutRef.current = null;
    setLayout(null);

    let raf = 0;
    let cancelled = false;
    let lastScroll = 0;
    let tallScrolled = false;
    const startedAt = performance.now();
    /** 一步可以框好几块（比如「导入」和「沿用上月」两个按钮） */
    const keys = step.targets?.length ? step.targets : [step.target];

    const tick = () => {
      if (cancelled) return;
      const fr = host.getBoundingClientRect();
      const els = keys
        .map((key) => document.querySelector<HTMLElement>(`[data-tour="${key}"]`))
        .filter((el): el is HTMLElement => Boolean(el));
      const r = unionRect(els) ?? undefined;
      const bh = bubbleRef.current?.offsetHeight || BUBBLE_H;
      const bw = bubbleRef.current?.offsetWidth || BUBBLE_W;
      const now = performance.now();

      if (r && r.width > 0 && r.height > 0) {
        /** 目标比一屏还高（比如整份工资条明细）：让内容自己滑，气泡别乱跑 */
        const tooTall = r.height > fr.height * 0.72;
        if (tooTall) {
          if (!tallScrolled) {
            tallScrolled = true;
            if (step.pinTop) {
              /** 钉顶气泡下面还要放内容，先把框顶滚到气泡底下 */
              const wantTop = fr.top + EDGE + bh + 12;
              if (r.top < wantTop - 2) {
                const scroller = scrollParent(els[0]);
                const delta = r.top - wantTop;
                if (scroller) scroller.scrollTo({ top: scroller.scrollTop + delta, behavior: "smooth" });
                else els[0]?.scrollIntoView({ block: "start", behavior: "smooth" });
              }
            }
          }
        } else {
          const outside = r.top < fr.top + 8 || r.bottom > fr.bottom - 8;
          if (outside && now - lastScroll > 600) {
            lastScroll = now;
            els[0]?.scrollIntoView({ block: "center", behavior: "smooth" });
          }
        }
        const next = step.pinTop
          ? pinnedLayout(fr, r, bw)
          : computeLayout(fr, r, step.place, bh, bw);
        if (!sameLayout(layoutRef.current, next)) {
          layoutRef.current = next;
          setLayout(next);
        }
      } else if (now - startedAt > FIND_TIMEOUT && !layoutRef.current) {
        const next = centeredLayout(fr, bh);
        layoutRef.current = next;
        setLayout(next);
      }

      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [open, step, pathname]);

  /** 引导期间禁止底层滚动（气泡自身不拦）；内容比一屏高的步骤放行，让人自己滑 */
  useEffect(() => {
    const root = rootRef.current;
    if (!open || !root || step?.scrollable) return;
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
  }, [open, step]);

  if (!frame) return null;

  const hole = layout?.hole;
  const bubble = layout?.bubble ?? {
    left: Math.round((frame.clientWidth - BUBBLE_W) / 2),
    top: Math.round(frame.clientHeight / 2 - BUBBLE_H / 2),
  };
  const arrow = layout?.arrow ?? null;

  /** 右下角浮标：决策点开关 + 新功能指引 */
  const corner = (
    <div className={styles.corner} data-float-ui="1">
      <button
        type="button"
        className={`${styles.decisionBtn} ${decisionOn ? styles.decisionBtnOn : ""}`}
        onClick={() => setDecisionOn(!decisionOn)}
        aria-pressed={decisionOn}
        title="显示 / 隐藏页面上的决策点标注"
      >
        <span className={styles.decisionDot} aria-hidden="true" />
        决策点
      </button>
      <button
        type="button"
        className={`${styles.guideBtn} ${guideOff ? "" : styles.guideBtnOn}`}
        onClick={() => (guideOff ? start() : finish())}
        aria-pressed={!guideOff}
        title={guideOff ? "打开新功能指引" : "关闭新功能指引（刷新后恢复）"}
      >
        <span className={styles.decisionDot} aria-hidden="true" />
        新功能指引
      </button>
    </div>
  );

  if (!open) return frame ? createPortal(corner, frame) : null;

  return createPortal(
    <>
      <div className={styles.root} ref={rootRef} data-tour-layer="wage">
        {hole ? (
          <>
            <div className={styles.mask} style={{ left: 0, top: 0, right: 0, height: hole.top }} />
            <div
              className={styles.mask}
              style={{ left: 0, top: hole.top + hole.height, right: 0, bottom: 0 }}
            />
            <div
              className={styles.mask}
              style={{ left: 0, top: hole.top, width: hole.left, height: hole.height }}
            />
            <div
              className={styles.mask}
              style={{
                left: hole.left + hole.width,
                top: hole.top,
                right: 0,
                height: hole.height,
              }}
            />
            <div
              className={styles.ring}
              style={{
                left: hole.left,
                top: hole.top,
                width: hole.width,
                height: hole.height,
              }}
            />
          </>
        ) : (
          /** 还在量位置：整屏压暗，不画框，避免先指错再跳 */
          <div className={styles.fullMask} />
        )}

        <div
          className={`${styles.bubble} ${layout ? styles.popIn : ""}`}
          ref={bubbleRef}
          style={{
            left: bubble.left,
            top: bubble.top,
            /** 量位阶段先占位不显示，量准了再淡入，避免先从中间跳过来 */
            visibility: layout ? "visible" : "hidden",
          }}
          role="dialog"
          aria-modal="true"
        >
          {arrow && (
            <span
              className={`${styles.arrow} ${styles[`arrow_${arrow.side}` as keyof typeof styles]}`}
              style={
                arrow.side === "top" || arrow.side === "bottom"
                  ? ({ left: arrow.offset } as React.CSSProperties)
                  : ({ top: arrow.offset } as React.CSSProperties)
              }
            />
          )}
          <div className={styles.head}>
            <span className={styles.count}>
              第 {index + 1} / {steps.length} 步 · 新功能
            </span>
            <button type="button" className={styles.skip} onClick={finish}>
              跳过
            </button>
          </div>
          <h3 className={styles.title}>{step.title}</h3>
          {step.desc && <p className={styles.desc}>{step.desc}</p>}
          <div className={styles.foot}>
            <button
              type="button"
              className={`${styles.btn} ${styles.ghost}`}
              onClick={() => goTo(Math.max(0, index - 1))}
              disabled={index === 0}
              style={index === 0 ? { visibility: "hidden" } : undefined}
            >
              上一步
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.main}`}
              onClick={() => {
                if (index === steps.length - 1) finish();
                else goTo(index + 1);
              }}
            >
              {index === steps.length - 1 ? "开始体验" : "下一步"}
            </button>
          </div>
        </div>
      </div>
    </>,
    frame,
  );
}
