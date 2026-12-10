import { Suspense } from "react";
import { WipContent } from "./WipContent";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WipContent />
    </Suspense>
  );
}
