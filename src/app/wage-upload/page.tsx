import type { Metadata } from "next";
import { Suspense } from "react";
import { WageUpload } from "./WageUpload";

export const metadata: Metadata = {
  title: "上传工资表 · 接龙大师",
  description: "上传工资表，填写所属月份与标题",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WageUpload />
    </Suspense>
  );
}
