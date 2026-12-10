import type { Metadata } from "next";
import { Suspense } from "react";
import { WageStatusPage } from "../wage-status/WageStatusPage";

export const metadata: Metadata = {
  title: "2026年10月工资条 · 接龙大师",
  description: "2026年10月工资条发放状态与已读统计",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WageStatusPage batchId="wage-2026-10" defaultTitle="2026年10月工资条" />
    </Suspense>
  );
}
