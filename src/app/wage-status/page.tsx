import type { Metadata } from "next";
import { Suspense } from "react";
import { WageStatusPage } from "./WageStatusPage";

export const metadata: Metadata = {
  title: "2026年11月工资 · 接龙大师",
  description: "工资条发放状态与已读统计",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WageStatusPage batchId="wage-2026-11" />
    </Suspense>
  );
}
