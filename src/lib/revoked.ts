"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * 整份撤回是「作废留痕」，不是删数据：
 * 卡片还在，只是打上灰色「已撤回」，成员不能再查看；发放记录里也保留这一份，可查可导出。
 * 原型不连后端，这里用 sessionStorage 存撤回记录：
 * 页面之间跳转还在，手动刷新页面就回到初始状态，方便反复演示。
 */
export interface RevokeRecord {
  batchId: string;
  /** 撤回时间（ISO） */
  at: string;
  /** 谁撤的（负责人姓名） */
  by?: string;
  /** 这次撤回作废了多少条工资条 */
  count?: number;
}

const KEY = "jielong.wage.revoked";
/** 单条撤回 / 重发的时间线：batchId:employeeId → 记录数组 */
const ROW_KEY = "jielong.wage.rowLogs";
/** 被删掉的工资条卡片 id：只从群组列表移除这张卡，工资数据和发放记录都不删 */
const CARD_KEY = "jielong.wage.deletedCards";
/**
 * 整份撤回的那份，只要重发过任意一条，就不再算「已撤回」——
 * 因为已经有员工能重新看到了，这份工资条等于恢复成「进行中」。
 * 存的 key 是这份的独立存储键：`${batchId}-revoked`。
 */
const REVIVE_KEY = "jielong.wage.revivedSheets";

export interface RowLogEntry {
  type: "revoke" | "resend";
  at: string;
}

/** 只在「刷新」时清空；站内跳转保留，这样切页面还能看到已撤回标记 */
let freshChecked = false;
function resetOnReload() {
  if (freshChecked || typeof window === "undefined") return;
  freshChecked = true;
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (entry?.type === "reload") {
    window.sessionStorage.removeItem(KEY);
    window.sessionStorage.removeItem(ROW_KEY);
    window.sessionStorage.removeItem(CARD_KEY);
    window.sessionStorage.removeItem(REVIVE_KEY);
  }
}

/** 整份撤回的那份用独立存储键，和同月的有效那份分开存 */
export function revokedSheetKey(batchId: string) {
  return `${batchId}-revoked`;
}

/** 2026年10月工资条 → wage-2026-10 */
export function batchIdOfTitle(title: string): string | null {
  const matched = /(\d{4})年(\d{1,2})月/.exec(title);
  if (!matched) return null;
  return `wage-${matched[1]}-${matched[2].padStart(2, "0")}`;
}

function readRecords(): RevokeRecord[] {
  if (typeof window === "undefined") return [];
  resetOnReload();
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as RevokeRecord[]) : [];
  } catch {
    return [];
  }
}

/** 2026-12-04T08:40:00.000Z → 12-04 16:40 */
export function formatRevokeAt(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function useRevokedBatches() {
  const [records, setRecords] = useState<RevokeRecord[]>([]);

  useEffect(() => {
    setRecords(readRecords());
  }, []);

  const markRevoked = useCallback((batchId: string, meta?: { by?: string; count?: number }) => {
    const next = [
      ...readRecords().filter((item) => item.batchId !== batchId),
      { batchId, at: new Date().toISOString(), ...meta },
    ];
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
    setRecords(next);
  }, []);

  const findRevoked = useCallback(
    (batchId: string | null) => (batchId ? records.find((item) => item.batchId === batchId) : undefined),
    [records],
  );

  return { records, markRevoked, findRevoked };
}

/* ---------------- 单条撤回 / 重发的发放记录 ---------------- */

/** 一名员工的发放痕迹：当前发送状态 + 撤回/重发时间线 */
export interface RowRecord {
  /** 覆盖 mock 的初始状态，保证「状态」和「记录」一致 */
  state?: string;
  /** 这条是撤回来的：状态算「未发送」，操作按钮是「重发」 */
  resend?: boolean;
  log: RowLogEntry[];
}

function rowKey(batchId: string, employeeId: string) {
  return `${batchId}:${employeeId}`;
}

function readRows(): Record<string, RowRecord> {
  if (typeof window === "undefined") return {};
  resetOnReload();
  try {
    const raw = window.sessionStorage.getItem(ROW_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as Record<string, RowRecord>) : {};
  } catch {
    return {};
  }
}

/** 读取某个批次里所有员工的发送状态与发放记录 */
export function readBatchRows(batchId: string): Record<string, RowRecord> {
  const all = readRows();
  const prefix = `${batchId}:`;
  const picked: Record<string, RowRecord> = {};
  for (const [key, value] of Object.entries(all)) {
    if (key.startsWith(prefix)) picked[key.slice(prefix.length)] = value;
  }
  return picked;
}

/**
 * 保存某名员工的发送状态，并可选追加一条发放记录。
 * 重发只追加「重新发送」，原来的「撤回」不删——所以重发后撤回记录仍在。
 */
export function saveRow(
  batchId: string,
  employeeId: string,
  patch: { state?: string; resend?: boolean; logEntry?: RowLogEntry },
) {
  const all = readRows();
  const key = rowKey(batchId, employeeId);
  const prev = all[key] ?? { log: [] };
  all[key] = {
    state: patch.state ?? prev.state,
    resend: patch.resend ?? prev.resend,
    log: patch.logEntry ? [...prev.log, patch.logEntry] : prev.log,
  };
  window.sessionStorage.setItem(ROW_KEY, JSON.stringify(all));
}

/**
 * 整份撤回 = 把全员退回「未发送」，之后可以改完再点「重发」。
 * 撤回不是一种状态：卡片、列表、发放记录里都不出现「已撤回」。
 */
export function revokeBatchRows(batchId: string, employees: { id: string }[]) {
  if (typeof window === "undefined") return;
  const at = new Date().toISOString();
  employees.forEach((employee) => {
    saveRow(batchId, employee.id, { state: "unsent", resend: true, logEntry: { type: "revoke", at } });
  });
}

/* ---------------- 已撤回卡片的「删除」 ---------------- */

function readDeletedCards(): string[] {
  if (typeof window === "undefined") return [];
  resetOnReload();
  try {
    const raw = window.sessionStorage.getItem(CARD_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

/**
 * 删掉一张已撤回的工资条卡片。
 * 只是把这张卡从群组列表移走——工资数据和发放记录都还在，后端语义是「归档/隐藏」。
 */
export function useDeletedChains() {
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  useEffect(() => {
    setDeletedIds(readDeletedCards());
  }, []);

  const removeChain = useCallback((id: string) => {
    const next = Array.from(new Set([...readDeletedCards(), id]));
    window.sessionStorage.setItem(CARD_KEY, JSON.stringify(next));
    setDeletedIds(next);
  }, []);

  return { deletedIds, removeChain };
}

/* ---------------- 重发一条即恢复：整份不再是「已撤回」 ---------------- */

function readRevivedSheets(): string[] {
  if (typeof window === "undefined") return [];
  resetOnReload();
  try {
    const raw = window.sessionStorage.getItem(REVIVE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

/** 某一份重发过：标记它已恢复正常，卡片和状态页顶部提示都跟着撤掉 */
export function markSheetRevived(sheetKey: string) {
  if (typeof window === "undefined") return;
  const next = Array.from(new Set([...readRevivedSheets(), sheetKey]));
  window.sessionStorage.setItem(REVIVE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent("wage-sheet-revived"));
}

export function isSheetRevived(sheetKey: string) {
  return readRevivedSheets().includes(sheetKey);
}

/** 订阅恢复事件：群组页的卡片和状态页要同时变回正常 */
export function useRevivedSheets() {
  const [keys, setKeys] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setKeys(readRevivedSheets());
    sync();
    window.addEventListener("wage-sheet-revived", sync);
    return () => window.removeEventListener("wage-sheet-revived", sync);
  }, []);

  const isRevived = useCallback((sheetKey: string) => keys.includes(sheetKey), [keys]);
  return { isRevived };
}

