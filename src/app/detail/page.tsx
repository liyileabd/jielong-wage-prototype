import { Suspense } from "react";
import { ChainDetail } from "./ChainDetail";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ChainDetail />
    </Suspense>
  );
}
