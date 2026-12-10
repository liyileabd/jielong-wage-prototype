import type { Metadata } from "next";
import { Suspense } from "react";
import { WageSendPage } from "./WageSendPage";

export const metadata: Metadata = {
  title: "2026年11月工资条 · 接龙大师",
  description: "工资条发送状态与员工列表",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WageSendPage />
    </Suspense>
  );
}
