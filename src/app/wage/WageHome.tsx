"use client";

import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { NavBar } from "@/components/layout/NavBar";
import { wageBatches } from "@/mocks/data";
import { backTo, h } from "@/lib/nav";
import { formatMoney, netPay } from "@/modules/wage/wage";
import styles from "./page.module.css";

export function WageHome() {
  const params = useSearchParams();
  /** 从群组/班级进来，返回就回那一页；否则回群组列表 */
  const from = params.get("from");
  const backHref = backTo(from);

  return (
    <div className={styles.page}>
      <NavBar title="工资条" backHref={backHref} />

      <div className={styles.scroll}>
        <div className={styles.actions}>
          <a href={h("wage-upload", { from })} className={`${styles.action} ${styles.actionMain}`} data-tour="wage-import">
            <Icon name="download" size={19} strokeWidth={1.9} />
            导入工资表
          </a>
          <a
            href={h("wage-upload", {
              mode: "reuse",
              /** 沿用哪个月的数据 */
              source: "2026-10",
              /** 新工资条所属月份：上月 +1 */
              month: "2026-11",
              from,
            })}
            className={`${styles.action} ${styles.actionGhost}`}
            data-tour="wage-carry"
          >
            <Icon name="copy" size={18} />
            沿用上月
          </a>
        </div>

        <p className={styles.description}>
          导入工资表后，成员只能看到自己那一条，看不到别人的。发布后，你可以查看谁已读、谁还没看。
        </p>

        <p className={styles.sectionTitle}>场景示例</p>
        <div className={styles.examples}>
          <div className={styles.example}>
            <span className={styles.exampleIcon}>
              <Icon name="chart" size={34} />
            </span>
            <span className={styles.exampleLabel}>负责人看已读情况</span>
          </div>
          <div className={styles.example}>
            <span className={styles.exampleIcon}>
              <Icon name="report" size={34} />
            </span>
            <span className={styles.exampleLabel}>成员看自己的工资条</span>
          </div>
        </div>

        <section className={styles.records}>
          <div className={styles.recordHead}>
            <p className={styles.sectionTitle}>发放记录</p>
            <span className={styles.recordCount}>{wageBatches.length} 份</span>
          </div>
          {wageBatches.map((batch) => {
            const sent = batch.employees.filter((person) => person.state !== "unsent").length;
            const total = batch.employees.length;
            const sample = batch.employees[0];
            return (
              <a
                href={h(batch.month === "2026-10" ? "wage-status-oct" : "wage-status", {
                  from,
                  via: "wage",
                  title: batch.title,
                  /** 10 月有独立页面，其余按 id 打开对应批次 */
                  id: batch.month === "2026-10" ? undefined : batch.id,
                })}
                className={styles.record}
                key={batch.id}
              >
                <span className={styles.recordIcon}>
                  <Icon name="doc" size={20} />
                </span>
                    <span className={styles.recordMain}>
                      <span className={styles.recordTitle}>{batch.title}</span>
                      <span className={styles.recordMeta}>
                        {`${sent}/${total} 人已发送 · ${sample ? formatMoney(netPay(sample)) : "0.00"} 起`}
                      </span>
                    </span>
                <Icon name="chevron" size={16} className={styles.recordArrow} />
              </a>
            );
          })}
        </section>
      </div>
    </div>
  );
}
