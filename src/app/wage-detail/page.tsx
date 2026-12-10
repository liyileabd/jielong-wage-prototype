import type { Metadata } from "next";
import { Suspense } from "react";
import { WageDetailPage } from "./WageDetailPage";

export const metadata: Metadata = {
  title: "薪资明细 · 接龙大师",
  description: "单个员工的工资明细",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WageDetailPage />
    </Suspense>
  );
}
