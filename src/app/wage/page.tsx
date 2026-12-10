import type { Metadata } from "next";
import { Suspense } from "react";
import { WageHome } from "./WageHome";

export const metadata: Metadata = {
  title: "工资条 · 接龙大师",
  description: "工资条发放入口与历史记录",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WageHome />
    </Suspense>
  );
}
