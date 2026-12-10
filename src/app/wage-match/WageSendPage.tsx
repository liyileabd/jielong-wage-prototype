"use client";

import { useSearchParams } from "next/navigation";
import { h } from "@/lib/nav";
import { wageEmployees } from "@/mocks/data";
import { WageStatus } from "@/modules/wage/WageStatus";
import { createUnsentEmployees, titleForMonth } from "@/modules/wage/wage";
import type { WageBatch } from "@/types";

/** 上传工资表后的发送页。路由名称暂时保留 wage-match，兼容已有链接。 */
export function WageSendPage() {
  const params = useSearchParams();
  const from = params.get("from");
  const month = params.get("month") ?? "2026-11";
  const title = params.get("title") ?? titleForMonth(month);

  const batch: WageBatch = {
    id: `draft-${month}`,
    month,
    title,
    anomalyCount: 2,
    employees: createUnsentEmployees(wageEmployees),
  };

  return (
    <WageStatus
      batch={batch}
      title={title}
      backHref={h("wage-upload", { from, month, title })}
      showWarning
      warningHref={h("wage", { from })}
    />
  );
}
