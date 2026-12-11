"use client";

import { useRouter } from "next/navigation";
import { Tag } from "@/components/ui/Tag";
import { Icon } from "@/components/ui/Icon";
import { h } from "@/lib/nav";
import { batchIdOfTitle } from "@/lib/revoked";
import type { Chain } from "@/types";
import styles from "./ChainCard.module.css";

interface ChainCardProps {
  chain: Chain;
  /** 来源，形如 group:g1 / class:cl1，二级页据此返回上一页 */
  from?: string;
  /** 工资条卡片的「···」，有就让页面弹操作面板 */
  onMore?: () => void;
}

export function ChainCard({ chain, from, onMore }: ChainCardProps) {
  const router = useRouter();
  /** 工资条不是接龙：9 月那条按员工视角，只看自己的；其余进负责人状态页 */
  const isWage = chain.typeName === "工资条";
  const isEmployeeView = isWage && chain.title.includes("9月");
  /** 批次 id 优先取卡片上显式指定的（历史卡的标题月份和它的数据不一定同月） */
  const batchId = isWage ? chain.wageBatchId ?? batchIdOfTitle(chain.title) : null;
  /**
   * 撤回过的那份读它自己的那份数据，不跟同月的有效那份串；
   * 卡片外观不区分，和正常卡一模一样。
   */
  const sheetQuery = chain.wageRevoked ? { sheet: "revoked" } : {};
  /**
   * 这份是「整份撤回」的那条：点进去按全部撤回展示——
   * 顶部「该工资条已全部撤回」，名单里每个人都是「重发」。
   */
  const revokedQuery = chain.wageRevoked ? { revoked: 1, at: chain.wageRevokedAt } : {};
  /** 定时发送中的卡片：把定时时间带给详情页，顶部渲染灰色定时提示 */
  const scheduledQuery = chain.wageScheduled
    ? { scheduled: 1, at: chain.wageScheduledAt }
    : {};
  const detailHref = isEmployeeView
    ? h("wage-mine", { from, title: chain.title })
    : isWage
      ? batchId === "wage-2026-10"
        ? h("wage-status-oct", { from, title: chain.title, ...sheetQuery, ...revokedQuery })
        : h("wage-status", {
            from,
            title: chain.title,
            id: batchId ?? undefined,
            ...sheetQuery,
            ...revokedQuery,
            ...scheduledQuery,
          })
      : h("detail", { id: chain.id });

  return (
    <article className={styles.card}>
      <a href={detailHref} className={styles.main}>
        <div className={styles.head}>
          <Tag tone={chain.typeTone}>{chain.typeName}</Tag>
          <h3 className={styles.title}>{chain.title}</h3>
        </div>

        <div className={styles.meta}>
          <span className={styles.avatar} aria-hidden="true" />
          <span className={styles.owner}>{chain.owner}</span>
          <span className={styles.time}>{chain.timeAgo}</span>
          <span className={styles.count}>参与{chain.participantCount}</span>
        </div>

        {chain.desc && <p className={styles.desc}>{chain.desc}</p>}
      </a>

      <div className={styles.foot}>
        <Tag
          tone={
            isWage && (chain.wageRevoked || chain.wageScheduled)
              ? "gray"
              : chain.status === "ongoing"
                ? "blue"
                : "gray"
          }
        >
          {isWage && chain.wageScheduled
            ? "待发送"
            : isWage && chain.wageRevoked
              ? "已撤回"
              : chain.status === "ongoing"
                ? "进行中"
                : "已结束"}
        </Tag>
        <div className={styles.actions}>
          <button
            className={styles.action}
            type="button"
            onClick={() =>
              chain.groupId
                ? router.push(h("invite", { id: chain.groupId }))
                : router.push(h("wip", { name: isWage ? "邀请查看" : "邀请填写" }))
            }
          >
            <Icon name="share" size={16} />
            <span>{isWage ? "邀请查看" : "邀请填写"}</span>
          </button>
          <button
            className={styles.more}
            type="button"
            aria-label="更多"
            onClick={() => {
              if (isWage && onMore) {
                onMore();
                return;
              }
              router.push(isWage ? h("wage-status-oct") : h("detail", { id: chain.id, more: 1 }));
            }}
          >
            <Icon name="more" size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
