"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { wageBatches } from "@/mocks/data";
import { backTo } from "@/lib/nav";
import styles from "./page.module.css";

const DOWNLOAD_URL = "https://jielongai.oss-cn-hangzhou.aliyuncs.com/wage/2026-10.xlsx";

function nowText() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function WageExport() {
  const params = useSearchParams();
  const batchId = params.get("id") ?? "wage-2026-10";
  const batch = wageBatches.find((item) => item.id === batchId) ?? wageBatches[1];
  const title = params.get("title") || batch.title;
  const from = params.get("from");

  const [generated, setGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generatedAt, setGeneratedAt] = useState("");
  const [remaining, setRemaining] = useState(20);
  const [actionTip, setActionTip] = useState<"share" | "open" | "">("");
  const [refreshing, setRefreshing] = useState(false);
  const [readCount, setReadCount] = useState(
    () => batch.employees.filter((employee) => employee.state === "read").length,
  );

  const generate = () => {
    if (loading) return;
    setLoading(true);
    window.setTimeout(() => {
      setGenerated(true);
      setGeneratedAt(nowText());
      setRemaining((n) => (n > 0 ? n - 1 : 0));
      setLoading(false);
    }, 1200);
  };

  const tip = (kind: "share" | "open") => {
    setActionTip(kind);
    window.setTimeout(() => setActionTip(""), 1500);
  };

  const refresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    setReadCount(batch.employees.filter((employee) => employee.state === "read").length);
    window.setTimeout(() => setRefreshing(false), 700);
  };

  return (
    <div className={styles.page}>
      <header className={styles.nav}>
        <a href={backTo(from, "groups")} className={styles.back} aria-label="返回">
          <Icon name="back" size={19} strokeWidth={2.3} />
        </a>
        <h1 className={styles.title}>{title}</h1>

        <div className={styles.pill}>
          <button type="button" className={styles.pillBtn} aria-label="更多">
            <Icon name="more" size={17} strokeWidth={2.4} />
          </button>
          <span className={styles.pillDivider} />
          <button type="button" className={styles.pillBtn} aria-label="说明">
            <Icon name="circle" size={16} strokeWidth={1.7} />
          </button>
        </div>
      </header>

      <div className={styles.stat}>
        <span className={styles.statText}>
          当前已查看 <strong className={styles.statNum}>{readCount}</strong> 人
        </span>
        <button type="button" className={styles.refresh} onClick={refresh}>
          {refreshing ? "刷新中…" : "刷新"}
        </button>
      </div>

      <section className={styles.export}>
        <div className={styles.card}>
          <div className={styles.head}>
            <span className={styles.xls} aria-hidden="true">
              <svg viewBox="0 0 22 24" width="20" height="22">
                <path
                  d="M0 2.4A2.4 2.4 0 0 1 2.4 0h10.9L22 7.9v13.7A2.4 2.4 0 0 1 19.6 24H2.4A2.4 2.4 0 0 1 0 21.6z"
                  fill="#1a4ff0"
                />
                <path d="M13.3 0v5.5a2.4 2.4 0 0 0 2.4 2.4H22z" fill="#fff" />
                <text
                  x="11"
                  y="18.2"
                  textAnchor="middle"
                  fill="#fff"
                  fontSize="6.4"
                  fontWeight="700"
                  fontFamily="Arial, sans-serif"
                >
                  XLS
                </text>
              </svg>
            </span>
            <span className={styles.exportMain}>
              <h2 className={styles.exportTitle}>导出Excel表格</h2>
              <span className={styles.meta}>
                {generated ? `生成时间:${generatedAt}` : `20次/天 · 今日剩余${remaining}次`}
              </span>
            </span>
          </div>

          {generated && (
            <div className={styles.result}>
              <p className={styles.link}>导出链接: {DOWNLOAD_URL}</p>
              <div className={styles.btnRow}>
                <button type="button" className={styles.outlineBtn} onClick={() => tip("share")}>
                  {actionTip === "share" ? "已转发到微信" : "转发文件到微信"}
                </button>
                <button type="button" className={styles.outlineBtn} onClick={() => tip("open")}>
                  {actionTip === "open" ? "已打开链接" : "直接打开"}
                </button>
              </div>
              <button
                type="button"
                className={`${styles.outlineBtn} ${styles.regen}`}
                disabled={loading}
                onClick={generate}
              >
                {loading ? "生成中…" : "重新生成下载链接"}
              </button>
            </div>
          )}
        </div>

        {!generated && (
          <button
            type="button"
            className={styles.cta}
            disabled={loading}
            onClick={generate}
            data-tour="wage-export-btn"
          >
            {loading ? "生成中…" : "生成下载链接"}
          </button>
        )}
      </section>
    </div>
  );
}
