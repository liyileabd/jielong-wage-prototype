import { Suspense } from "react";
import { ClassDetail } from "./ClassDetail";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ClassDetail />
    </Suspense>
  );
}
