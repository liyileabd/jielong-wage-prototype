import type { Metadata } from "next";
import { Suspense } from "react";
import { WageMinePage } from "./WageMinePage";

export const metadata: Metadata = {
  title: "2026年9月工资条 · 接龙大师",
  description: "员工查看自己的工资条",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WageMinePage />
    </Suspense>
  );
}
