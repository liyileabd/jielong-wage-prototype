"use client";

import { useSearchParams } from "next/navigation";
import { wageBatches } from "@/mocks/data";
import type { WageBatch } from "@/types";
import { backTo, h } from "@/lib/nav";
import { WageStatus } from "@/modules/wage/WageStatus";
import { createUnsentEmployees } from "@/modules/wage/wage";

interface WageStatusPageProps {
  batchId: string;
  defaultTitle?: string;
}

export function WageStatusPage({ batchId, defaultTitle }: WageStatusPageProps) {
  const params = useSearchParams();
  const from = params.get("from");
  const isReuse = params.get("mode") === "reuse";

  /** 沿用上月：取上月批次的名单，做成一份全新的未发送草稿 */
  const sourceMonth = params.get("source") ?? "";
  const sourceBatch = wageBatches.find((item) => item.month === sourceMonth);

  /** 历史批次按 id 打开（如 9 月），缺省用路由固定的批次 */
  const paramId = params.get("id");
  const baseBatch = wageBatches.find((item) => item.id === (paramId || batchId)) ?? wageBatches[0];
  const batch: WageBatch = isReuse
    ? {
        ...baseBatch,
        // 沿用的是已核对过的上月数据，没有匹配异常
        anomalyCount: 0,
        employees: createUnsentEmployees((sourceBatch ?? baseBatch).employees),
      }
    : baseBatch;

  const title = params.get("title") || defaultTitle || batch.title.replace("条", "");
  /** 从「已撤回」的工资条卡片点进来：只读的发放记录，顶部给出撤回提示 */
  const forceRevoked = params.get("revoked") === "1";
  /** 这份是曾经整份撤回的历史工资条：读它自己的状态，不一定还是撤回态 */
  const sheetRevoked = params.get("sheet") === "revoked";
  const revokedAt = params.get("at") ?? undefined;
  /** 从「定时发送中」的工资条卡片进来：顶部给出定时提示 */
  const scheduled = params.get("scheduled") === "1";
  const scheduledAt = scheduled ? params.get("at") ?? undefined : undefined;
  /** 从工资条页进来的，返回工资条页；直接点群组里的卡片，返回那一页 */
  const backHref =
    params.get("via") === "wage" ? h("wage", { from }) : backTo(from, "wage");
  return (
    <WageStatus
      batch={batch}
      title={title}
      backHref={backHref}
      showWarning={Boolean(batch.anomalyCount)}
      warningHref={h("wage", { from })}
      forceRevoked={forceRevoked}
      sheetRevoked={sheetRevoked}
      revokedAt={revokedAt}
      scheduledAt={scheduledAt}
    />
  );
}
