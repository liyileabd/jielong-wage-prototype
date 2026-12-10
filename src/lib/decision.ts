"use client";

import { useEffect, useState } from "react";

/** 决策点标注的总开关，跨页保持 */
export const DECISION_KEY = "wage_decision_on";
export const DECISION_EVENT = "decision:change";

export function isDecisionOn(): boolean {
  try {
    return window.localStorage.getItem(DECISION_KEY) !== "0";
  } catch {
    return true;
  }
}

export function setDecisionOn(on: boolean) {
  try {
    window.localStorage.setItem(DECISION_KEY, on ? "1" : "0");
  } catch {
    /* 隐私模式忽略 */
  }
  window.dispatchEvent(new CustomEvent(DECISION_EVENT));
}

/** 订阅开关状态：引导条上的开关和页面上的黄标共用一份 */
export function useDecisionOn(): boolean {
  const [on, setOn] = useState(true);

  useEffect(() => {
    setOn(isDecisionOn());
    const sync = () => setOn(isDecisionOn());
    window.addEventListener(DECISION_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(DECISION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return on;
}
